import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";
import type { WritingPart } from "@/lib/types";
import { countWords, WRITING_PARTS } from "@/lib/writing";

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
    const promptId = Number(id);
    if (!Number.isInteger(promptId) || promptId <= 0) {
      return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
    }

    const promptRow = await queryOne<{ id: number; part: number }>(
      "SELECT id, part FROM writing_prompts WHERE id = ?",
      [promptId]
    );
    if (!promptRow) {
      return NextResponse.json(
        { error: "Writing prompt not found." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      response_text?: string;
      duration_seconds?: number;
      self_score?: number | null;
      checklist?: Record<string, boolean>;
    };

    const responseText = (body.response_text ?? "").trim();
    if (!responseText) {
      return NextResponse.json(
        { error: "Please write your response before submitting." },
        { status: 400 }
      );
    }

    const maxScore = WRITING_PARTS[Number(promptRow.part) as WritingPart].maxScore;
    let selfScore: number | null = null;
    if (body.self_score !== undefined && body.self_score !== null) {
      const parsed = Number(body.self_score);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed <= maxScore) {
        selfScore = parsed;
      }
    }

    const wordCount = countWords(responseText);
    const durationSeconds = Math.max(
      0,
      Math.round(Number(body.duration_seconds ?? 0) || 0)
    );
    const checklistJson = JSON.stringify(body.checklist ?? {});

    const res = await execute(
      `INSERT INTO writing_submissions (
         prompt_id, user_id, response_text, word_count,
         duration_seconds, self_score, checklist_json
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        promptId,
        user.id,
        responseText,
        wordCount,
        durationSeconds,
        selfScore,
        checklistJson,
      ]
    );

    return NextResponse.json({
      ok: true,
      id: res.lastRowId,
      word_count: wordCount,
    });
  } catch (err) {
    console.error("POST /api/writing/[id]/submissions error:", err);
    return NextResponse.json(
      { error: "Failed to save writing submission." },
      { status: 500 }
    );
  }
}
