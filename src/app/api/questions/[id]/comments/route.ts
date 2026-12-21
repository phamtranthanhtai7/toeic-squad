import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import type { QuestionComment } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json({ error: "Invalid question ID." }, { status: 400 });
    }

    const comments = await query<QuestionComment>(
      `SELECT c.id, c.question_id, c.user_id, u.display_name, u.username, c.body, c.created_at
       FROM question_comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.question_id = ?
       ORDER BY c.created_at ASC`,
      [questionId]
    );

    return NextResponse.json({ comments });
  } catch (err) {
    console.error("GET comments error:", err);
    return NextResponse.json(
      { error: "Failed to load comments." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const questionId = Number(id);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json({ error: "Invalid question ID." }, { status: 400 });
    }

    const body = (await request.json()) as { body?: string };
    const text = (body.body ?? "").trim();
    if (!text || text.length > 1000) {
      return NextResponse.json(
        { error: "Comment must be 1–1000 characters." },
        { status: 400 }
      );
    }

    await execute(
      "INSERT INTO question_comments (question_id, user_id, body) VALUES (?, ?, ?)",
      [questionId, user.id, text]
    );

    const comments = await query<QuestionComment>(
      `SELECT c.id, c.question_id, c.user_id, u.display_name, u.username, c.body, c.created_at
       FROM question_comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.question_id = ?
       ORDER BY c.created_at ASC`,
      [questionId]
    );

    return NextResponse.json({ ok: true, comments });
  } catch (err) {
    console.error("POST comments error:", err);
    return NextResponse.json(
      { error: "Failed to post comment." },
      { status: 500 }
    );
  }
}
