import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await query<{
      id: number;
      set_id: number;
      set_title: string;
      part: number;
      prompt: string;
      option_a: string;
      option_b: string;
      option_c: string;
      option_d: string;
      correct_option: "A" | "B" | "C" | "D";
      explanation: string;
      wrong_count: number;
      is_bookmarked: number;
    }>(
      `SELECT q.id,
              q.set_id,
              ps.title as set_title,
              q.part,
              q.prompt,
              q.option_a,
              q.option_b,
              q.option_c,
              q.option_d,
              q.correct_option,
              q.explanation,
              COUNT(DISTINCT CASE WHEN a.is_correct = 0 THEN a.id END) as wrong_count,
              CASE WHEN b.question_id IS NOT NULL THEN 1 ELSE 0 END as is_bookmarked
       FROM questions q
       JOIN practice_sets ps ON ps.id = q.set_id
       LEFT JOIN attempts a ON a.question_id = q.id AND a.user_id = ? AND a.is_correct = 0
       LEFT JOIN bookmarks b ON b.question_id = q.id AND b.user_id = ?
       WHERE a.id IS NOT NULL OR b.question_id IS NOT NULL
       GROUP BY q.id
       ORDER BY is_bookmarked DESC, wrong_count DESC, q.id DESC`,
      [user.id, user.id]
    );

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/mistakes error:", err);
    return NextResponse.json(
      { error: "Failed to load mistake bank." },
      { status: 500 }
    );
  }
}
