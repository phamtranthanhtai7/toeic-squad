import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";

interface SubmissionItem {
  questionId: number;
  selectedOption: "A" | "B" | "C" | "D";
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      answers?: SubmissionItem[];
    };

    const answers = body.answers ?? [];
    if (!Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: "No answers provided." },
        { status: 400 }
      );
    }

    const results: Array<{
      questionId: number;
      selectedOption: string;
      correctOption: string;
      isCorrect: boolean;
      explanation: string;
    }> = [];

    for (const item of answers) {
      const selected = String(item.selectedOption ?? "").toUpperCase();
      if (!["A", "B", "C", "D"].includes(selected)) continue;

      const question = await queryOne<{
        id: number;
        set_id: number;
        correct_option: string;
        explanation: string;
      }>(
        "SELECT id, set_id, correct_option, explanation FROM questions WHERE id = ?",
        [Number(item.questionId)]
      );

      if (!question) continue;

      const isCorrect = question.correct_option === selected;
      await execute(
        `INSERT INTO attempts (user_id, question_id, set_id, selected_option, is_correct)
         VALUES (?, ?, ?, ?, ?)`,
        [user.id, question.id, question.set_id, selected, isCorrect ? 1 : 0]
      );

      results.push({
        questionId: question.id,
        selectedOption: selected,
        correctOption: question.correct_option,
        isCorrect,
        explanation: question.explanation,
      });
    }

    return NextResponse.json({
      ok: true,
      results,
      score: results.filter((r) => r.isCorrect).length,
      total: results.length,
    });
  } catch (err) {
    console.error("POST /api/attempts error:", err);
    return NextResponse.json(
      { error: "Failed to record attempts." },
      { status: 500 }
    );
  }
}
