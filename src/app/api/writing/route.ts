import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import type { WritingPart, WritingPrompt } from "@/lib/types";
import { resolveWritingImageUrl, WRITING_PARTS } from "@/lib/writing";

interface RawWritingPromptRow {
  id: number;
  part: WritingPart;
  sub_type: string;
  title: string;
  instructions: string;
  prompt_body: string;
  keywords_json: string;
  directions_json: string;
  image_url: string | null;
  time_limit_minutes: number;
  min_words: number;
  sample_answer: string;
  tips: string;
  created_at: string;
  my_submission_count: number;
  my_best_score: number | null;
  group_submission_count: number;
}

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((v) => String(v)) : [];
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const partParam = searchParams.get("part");
    const subTypeParam = searchParams.get("sub_type");

    const whereClauses: string[] = [];
    const params: (string | number | null)[] = [user.id, user.id];

    if (partParam && ["1", "2", "3"].includes(partParam)) {
      whereClauses.push("wp.part = ?");
      params.push(Number(partParam));
    }
    if (subTypeParam && subTypeParam.trim()) {
      whereClauses.push("wp.sub_type = ?");
      params.push(subTypeParam.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    const rows = await query<RawWritingPromptRow>(
      `SELECT wp.id,
              wp.part,
              wp.sub_type,
              wp.title,
              wp.instructions,
              wp.prompt_body,
              wp.keywords_json,
              wp.directions_json,
              wp.image_url,
              wp.time_limit_minutes,
              wp.min_words,
              wp.sample_answer,
              wp.tips,
              wp.created_at,
              COUNT(DISTINCT CASE WHEN ws.user_id = ? THEN ws.id END) as my_submission_count,
              MAX(CASE WHEN ws.user_id = ? THEN ws.self_score END) as my_best_score,
              COUNT(DISTINCT ws.id) as group_submission_count
       FROM writing_prompts wp
       LEFT JOIN writing_submissions ws ON ws.prompt_id = wp.id
       ${whereSql}
       GROUP BY wp.id
       ORDER BY wp.part ASC, wp.id ASC`,
      params
    );

    const prompts: WritingPrompt[] = rows.map((r) => ({
      id: Number(r.id),
      part: Number(r.part) as WritingPart,
      sub_type: r.sub_type,
      title: r.title,
      instructions: r.instructions,
      prompt_body: r.prompt_body,
      keywords: parseJsonArray(r.keywords_json),
      directions: parseJsonArray(r.directions_json),
      image_url: resolveWritingImageUrl(r.image_url),
      time_limit_minutes: Number(r.time_limit_minutes),
      min_words: Number(r.min_words),
      sample_answer: r.sample_answer,
      tips: r.tips,
      created_at: r.created_at,
      my_submission_count: Number(r.my_submission_count ?? 0),
      my_best_score:
        r.my_best_score !== null && r.my_best_score !== undefined
          ? Number(r.my_best_score)
          : null,
      group_submission_count: Number(r.group_submission_count ?? 0),
    }));

    return NextResponse.json({ prompts });
  } catch (err) {
    console.error("GET /api/writing error:", err);
    return NextResponse.json(
      { error: "Failed to load writing prompts." },
      { status: 500 }
    );
  }
}

interface CreateWritingPromptInput {
  part: number;
  sub_type: string;
  title: string;
  instructions?: string;
  prompt_body?: string;
  keywords?: string[];
  directions?: string[];
  image_url?: string | null;
  time_limit_minutes?: number;
  min_words?: number;
  sample_answer?: string;
  tips?: string;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only group admins can add writing prompts." },
        { status: 403 }
      );
    }

    const rawBody = (await request.json()) as
      | CreateWritingPromptInput
      | { prompts: CreateWritingPromptInput[] }
      | CreateWritingPromptInput[];

    const list: CreateWritingPromptInput[] = Array.isArray(rawBody)
      ? rawBody
      : "prompts" in rawBody && Array.isArray(rawBody.prompts)
        ? rawBody.prompts
        : [rawBody as CreateWritingPromptInput];

    if (list.length === 0) {
      return NextResponse.json(
        { error: "At least one writing prompt is required." },
        { status: 400 }
      );
    }

    const insertedIds: number[] = [];

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const part = Number(item.part) as WritingPart;
      if (![1, 2, 3].includes(part)) {
        return NextResponse.json(
          { error: `Prompt #${i + 1}: part must be 1, 2, or 3.` },
          { status: 400 }
        );
      }
      if (!item.title?.trim()) {
        return NextResponse.json(
          { error: `Prompt #${i + 1}: title is required.` },
          { status: 400 }
        );
      }

      const partMeta = WRITING_PARTS[part];
      const subType =
        item.sub_type?.trim() || partMeta.subTypes[0].id;
      const keywords = Array.isArray(item.keywords)
        ? item.keywords.map((k) => String(k).trim()).filter(Boolean)
        : [];
      const directions = Array.isArray(item.directions)
        ? item.directions.map((d) => String(d).trim()).filter(Boolean)
        : [];

      const res = await execute(
        `INSERT INTO writing_prompts (
           part, sub_type, title, instructions, prompt_body,
           keywords_json, directions_json, image_url,
           time_limit_minutes, min_words, sample_answer, tips, created_by
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          part,
          subType,
          item.title.trim(),
          (item.instructions ?? partMeta.description).trim(),
          (item.prompt_body ?? "").trim(),
          JSON.stringify(keywords),
          JSON.stringify(directions),
          item.image_url?.trim() || null,
          Math.max(
            1,
            Number(item.time_limit_minutes ?? partMeta.defaultMinutes) ||
              partMeta.defaultMinutes
          ),
          Math.max(
            0,
            Number(item.min_words ?? partMeta.recommendedMinWords) || 0
          ),
          (item.sample_answer ?? "").trim(),
          (item.tips ?? "").trim(),
          user.id,
        ]
      );
      if (res.lastRowId) insertedIds.push(res.lastRowId);
    }

    return NextResponse.json({
      ok: true,
      count: insertedIds.length,
      ids: insertedIds,
    });
  } catch (err) {
    console.error("POST /api/writing error:", err);
    return NextResponse.json(
      { error: "Failed to import writing prompts." },
      { status: 500 }
    );
  }
}
