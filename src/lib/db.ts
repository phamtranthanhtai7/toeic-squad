import fs from "fs";
import path from "path";
import type { Database as SqlJsDatabase } from "sql.js";
import { seedInitialData, seedWritingPrompts } from "./seed";

export type SqlParam = string | number | null;

export interface ExecuteResult {
  changes: number;
  lastRowId: number | null;
}

interface D1ApiResponse<T> {
  success: boolean;
  errors?: Array<{ code: number; message: string }>;
  result?: Array<{
    results?: T[];
    success: boolean;
    meta?: {
      changes?: number;
      last_row_id?: number;
    };
  }>;
}

export function isD1Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_D1_DATABASE_ID &&
      process.env.CLOUDFLARE_API_TOKEN
  );
}

async function runD1Query<T>(
  sql: string,
  params: SqlParam[] = []
): Promise<{ rows: T[]; changes: number; lastRowId: number | null }> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID!;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID!;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN!;

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sql, params }),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Cloudflare D1 HTTP error (${response.status}): ${body}`);
  }

  const data = (await response.json()) as D1ApiResponse<T>;
  if (!data.success || !data.result || data.result.length === 0) {
    const msg =
      data.errors?.map((e) => `${e.code}: ${e.message}`).join("; ") ||
      "Unknown D1 error";
    throw new Error(`Cloudflare D1 query failed: ${msg}`);
  }

  const first = data.result[0];
  return {
    rows: first.results ?? [],
    changes: first.meta?.changes ?? 0,
    lastRowId: first.meta?.last_row_id ?? null,
  };
}

// =====================================================================
// Local SQLite fallback (via sql.js) when Cloudflare D1 vars aren't set
// =====================================================================
const globalForDb = globalThis as unknown as {
  __toeicLocalDb?: Promise<SqlJsDatabase>;
};

const LOCAL_DB_DIR = path.join(process.cwd(), ".data");
const LOCAL_DB_PATH = path.join(LOCAL_DB_DIR, "local.sqlite");

function persistLocalDb(db: SqlJsDatabase) {
  if (!fs.existsSync(LOCAL_DB_DIR)) {
    fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
  }
  const binary = db.export();
  fs.writeFileSync(LOCAL_DB_PATH, Buffer.from(binary));
}

async function getLocalDb(): Promise<SqlJsDatabase> {
  if (!globalForDb.__toeicLocalDb) {
    globalForDb.__toeicLocalDb = (async () => {
      const initSqlJs = (await import("sql.js")).default;
      const wasmPath = path.join(
        process.cwd(),
        "node_modules",
        "sql.js",
        "dist",
        "sql-wasm.wasm"
      );
      const SQL = await initSqlJs({
        locateFile: () => wasmPath,
      });

      let db: SqlJsDatabase;
      const exists = fs.existsSync(LOCAL_DB_PATH);
      if (exists) {
        const buffer = fs.readFileSync(LOCAL_DB_PATH);
        db = new SQL.Database(buffer);
      } else {
        db = new SQL.Database();
      }

      db.run("PRAGMA foreign_keys = ON;");

      const schemaPath = path.join(process.cwd(), "db", "schema.sql");
      const schemaSql = fs.readFileSync(schemaPath, "utf8");
      db.run(schemaSql);

      const execForSeed = (sql: string, params: SqlParam[] = []) => {
        db.run(sql, params);
        const idStmt = db.prepare("SELECT last_insert_rowid() as id");
        idStmt.step();
        const idRow = idStmt.getAsObject() as { id?: number };
        idStmt.free();
        return Number(idRow.id ?? 0);
      };

      // Seed starter TOEIC sets & vocabulary if empty
      const checkStmt = db.prepare("SELECT COUNT(*) as count FROM practice_sets");
      checkStmt.step();
      const row = checkStmt.getAsObject() as { count?: number };
      checkStmt.free();

      if (!row.count || Number(row.count) === 0) {
        await seedInitialData({ exec: execForSeed });
      } else {
        // Auto-seed starter TOEIC Writing prompts on existing local databases
        const writingStmt = db.prepare(
          "SELECT COUNT(*) as count FROM writing_prompts"
        );
        writingStmt.step();
        const wRow = writingStmt.getAsObject() as { count?: number };
        writingStmt.free();
        if (!wRow.count || Number(wRow.count) === 0) {
          seedWritingPrompts({ exec: execForSeed }, null);
        }
      }

      persistLocalDb(db);
      return db;
    })();
  }
  return globalForDb.__toeicLocalDb;
}

function runLocalQuery<T>(
  db: SqlJsDatabase,
  sql: string,
  params: SqlParam[] = []
): T[] {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as unknown as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function runLocalExecute(
  db: SqlJsDatabase,
  sql: string,
  params: SqlParam[] = []
): ExecuteResult {
  db.run(sql, params);
  const changes = db.getRowsModified();
  const idStmt = db.prepare("SELECT last_insert_rowid() as id");
  idStmt.step();
  const idRow = idStmt.getAsObject() as { id?: number };
  idStmt.free();
  persistLocalDb(db);
  return {
    changes,
    lastRowId: idRow.id !== undefined ? Number(idRow.id) : null,
  };
}

// =====================================================================
// Unified Database API
// =====================================================================
export async function query<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = []
): Promise<T[]> {
  if (isD1Configured()) {
    const res = await runD1Query<T>(sql, params);
    return res.rows;
  }
  const db = await getLocalDb();
  return runLocalQuery<T>(db, sql, params);
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = []
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(
  sql: string,
  params: SqlParam[] = []
): Promise<ExecuteResult> {
  if (isD1Configured()) {
    const res = await runD1Query(sql, params);
    return { changes: res.changes, lastRowId: res.lastRowId };
  }
  const db = await getLocalDb();
  return runLocalExecute(db, sql, params);
}
