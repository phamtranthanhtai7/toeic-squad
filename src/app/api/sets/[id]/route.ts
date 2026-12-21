import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query, queryOne } from "@/lib/db";
import type { Passage, Question } from "@/lib/types";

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
    const setId = Number(id);
    if (!Number.isInteger(setId) || setId <= 0) {
      return NextResponse.json({ error: "Invalid set ID." }, { status: 400 });
    }

    const set = await queryOne<{
      id: number;
      title: string;
      description: string;
      section: "listening" | "reading" | "mixed";
      parts: string;
      time_limit_minutes: number;
      created_at: string;
    }>(
      `SELECT id, title, description, section, parts, time_limit_minutes, created_at
       FROM practice_sets WHERE id = ?`,
      [setId]
    );

    if (!set) {
      return NextResponse.json({ error: "Practice set not found." }, { status: 404 });
    }

    const passages = await query<Passage>(
      `SELECT id, set_id, part, title, content, audio_url, image_url, transcript, order_index
       FROM passages WHERE set_id = ? ORDER BY order_index ASC, id ASC`,
      [setId]
    );

    const rawQuestions = await query<Question>(
      `SELECT id, set_id, passage_id, part, question_number, prompt,
              option_a, option_b, option_c, option_d, correct_option, explanation
       FROM questions WHERE set_id = ? ORDER BY question_number ASC, id ASC`,
      [setId]
    );

    const bookmarks = await query<{ question_id: number }>(
      `SELECT b.question_id
       FROM bookmarks b
       JOIN questions q ON q.id = b.question_id
       WHERE b.user_id = ? AND q.set_id = ?`,
      [user.id, setId]
    );
    const bookmarkSet = new Set(bookmarks.map((b) => b.question_id));

    const latestAttempts = await query<{
      question_id: number;
      selected_option: "A" | "B" | "C" | "D";
      is_correct: number;
    }>(
      `SELECT a.question_id, a.selected_option, a.is_correct
       FROM attempts a
       WHERE a.user_id = ? AND a.set_id = ?
       ORDER BY a.id ASC`,
      [user.id, setId]
    );
    const attemptMap = new Map<
      number,
      { selected: "A" | "B" | "C" | "D"; correct: boolean }
    >();
    for (const row of latestAttempts) {
      attemptMap.set(row.question_id, {
        selected: row.selected_option,
        correct: Boolean(row.is_correct),
      });
    }

    const questions = rawQuestions.map((q) => {
      const prev = attemptMap.get(q.id);
      return {
        ...q,
        bookmarked: bookmarkSet.has(q.id),
        last_selected: prev?.selected ?? null,
        last_correct: prev ? prev.correct : null,
      };
    });

    return NextResponse.json({ set, passages, questions });
  } catch (err) {
    console.error("GET /api/sets/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load practice set." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const setId = Number(id);
    if (!Number.isInteger(setId) || setId <= 0) {
      return NextResponse.json({ error: "Invalid set ID." }, { status: 400 });
    }

    await execute("DELETE FROM practice_sets WHERE id = ?", [setId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/sets/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete practice set." },
      { status: 500 }
    );
  }
}
