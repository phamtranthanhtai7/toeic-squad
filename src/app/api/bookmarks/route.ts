import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as { questionId?: number };
    const questionId = Number(body.questionId);
    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json(
        { error: "Invalid question ID." },
        { status: 400 }
      );
    }

    const existing = await queryOne<{ question_id: number }>(
      "SELECT question_id FROM bookmarks WHERE user_id = ? AND question_id = ?",
      [user.id, questionId]
    );

    if (existing) {
      await execute(
        "DELETE FROM bookmarks WHERE user_id = ? AND question_id = ?",
        [user.id, questionId]
      );
      return NextResponse.json({ ok: true, bookmarked: false });
    }

    await execute(
      "INSERT INTO bookmarks (user_id, question_id) VALUES (?, ?)",
      [user.id, questionId]
    );
    return NextResponse.json({ ok: true, bookmarked: true });
  } catch (err) {
    console.error("POST /api/bookmarks error:", err);
    return NextResponse.json(
      { error: "Failed to update bookmark." },
      { status: 500 }
    );
  }
}
