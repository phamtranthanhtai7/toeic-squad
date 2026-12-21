import { NextResponse } from "next/server";
import {
  createSession,
  getGroupInviteCode,
  hashPassword,
} from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      email?: string;
      displayName?: string;
      password?: string;
      inviteCode?: string;
      targetScore?: number;
    };

    const username = (body.username ?? "").trim().toLowerCase();
    const email = (body.email ?? "").trim().toLowerCase();
    const displayName = (body.displayName ?? "").trim();
    const password = body.password ?? "";
    const inviteCode = (body.inviteCode ?? "").trim();
    const targetScore = Math.min(
      990,
      Math.max(10, Number(body.targetScore ?? 750) || 750)
    );

    if (!username || !/^[a-z0-9_-]{3,24}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–24 characters (lowercase letters, numbers, - or _).",
        },
        { status: 400 }
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!displayName || displayName.length < 2) {
      return NextResponse.json(
        { error: "Display name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const expectedCode = getGroupInviteCode();
    if (inviteCode !== expectedCode) {
      return NextResponse.json(
        { error: "Invalid group invite code." },
        { status: 403 }
      );
    }

    const existing = await queryOne<{ id: number }>(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username, email]
    );
    if (existing) {
      return NextResponse.json(
        { error: "That username or email is already registered." },
        { status: 409 }
      );
    }

    // First registered user on a fresh D1 database becomes admin automatically
    const countRow = await queryOne<{ count: number }>(
      "SELECT COUNT(*) as count FROM users"
    );
    const role = Number(countRow?.count ?? 0) === 0 ? "admin" : "member";

    const passwordHash = hashPassword(password);
    const result = await execute(
      `INSERT INTO users (username, email, display_name, password_hash, role, target_score)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [username, email, displayName, passwordHash, role, targetScore]
    );

    const userId = result.lastRowId;
    if (!userId) {
      const created = await queryOne<{ id: number }>(
        "SELECT id FROM users WHERE username = ?",
        [username]
      );
      if (!created) {
        return NextResponse.json(
          { error: "Failed to create account." },
          { status: 500 }
        );
      }
      await createSession(created.id);
    } else {
      await createSession(userId);
    }

    return NextResponse.json({
      ok: true,
      role,
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
