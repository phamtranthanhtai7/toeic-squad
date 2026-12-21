import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";
import type { WritingPart } from "@/lib/types";
import { WRITING_PARTS } from "@/lib/writing";

export async function POST(
  request: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { submissionId } = await context.params;
    const subId = Number(submissionId);
    if (!Number.isInteger(subId) || subId <= 0) {
      return NextResponse.json(
        { error: "Invalid submission ID." },
        { status: 400 }
      );
    }

    const existing = await queryOne<{ id: number; part: number }>(
      `SELECT ws.id, wp.part
       FROM writing_submissions ws
       JOIN writing_prompts wp ON wp.id = ws.prompt_id
       WHERE ws.id = ?`,
      [subId]
    );
    if (!existing) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }

    const maxScore = WRITING_PARTS[Number(existing.part) as WritingPart].maxScore;
    const body = (await request.json()) as {
      score?: number;
      feedback?: string;
    };

    const score = Number(body.score);
    const feedback = (body.feedback ?? "").trim();

    if (!Number.isInteger(score) || score < 0 || score > maxScore) {
      return NextResponse.json(
        { error: `Score must be an integer between 0 and ${maxScore}.` },
        { status: 400 }
      );
    }
    if (!feedback) {
      return NextResponse.json(
        { error: "Please write brief feedback for your teammate." },
        { status: 400 }
      );
    }

    const res = await execute(
      `INSERT INTO writing_reviews (submission_id, reviewer_id, score, feedback)
       VALUES (?, ?, ?, ?)`,
      [subId, user.id, score, feedback]
    );

    return NextResponse.json({ ok: true, id: res.lastRowId });
  } catch (err) {
    console.error(
      "POST /api/writing/submissions/[submissionId]/reviews error:",
      err
    );
    return NextResponse.json(
      { error: "Failed to submit peer review." },
      { status: 500 }
    );
  }
}
