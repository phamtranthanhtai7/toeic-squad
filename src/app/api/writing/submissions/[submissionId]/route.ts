import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";
import type { WritingPart } from "@/lib/types";
import { WRITING_PARTS } from "@/lib/writing";

export async function PATCH(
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

    const existing = await queryOne<{
      id: number;
      user_id: number;
      part: number;
    }>(
      `SELECT ws.id, ws.user_id, wp.part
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
    if (Number(existing.user_id) !== user.id && user.role !== "admin") {
      return NextResponse.json(
        { error: "You can only update your own submission." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      self_score?: number | null;
      checklist?: Record<string, boolean>;
    };

    const maxScore = WRITING_PARTS[Number(existing.part) as WritingPart].maxScore;
    let selfScore: number | null = null;
    if (body.self_score !== undefined && body.self_score !== null) {
      const parsed = Number(body.self_score);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > maxScore) {
        return NextResponse.json(
          { error: `Score must be between 0 and ${maxScore}.` },
          { status: 400 }
        );
      }
      selfScore = parsed;
    }

    if (body.checklist !== undefined) {
      await execute(
        `UPDATE writing_submissions
         SET self_score = ?, checklist_json = ?
         WHERE id = ?`,
        [selfScore, JSON.stringify(body.checklist), subId]
      );
    } else {
      await execute(
        `UPDATE writing_submissions
         SET self_score = ?
         WHERE id = ?`,
        [selfScore, subId]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/writing/submissions/[submissionId] error:", err);
    return NextResponse.json(
      { error: "Failed to update submission." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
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

    const existing = await queryOne<{ id: number; user_id: number }>(
      "SELECT id, user_id FROM writing_submissions WHERE id = ?",
      [subId]
    );
    if (!existing) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }
    if (Number(existing.user_id) !== user.id && user.role !== "admin") {
      return NextResponse.json(
        { error: "You can only delete your own submission." },
        { status: 403 }
      );
    }

    await execute("DELETE FROM writing_submissions WHERE id = ?", [subId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/writing/submissions/[submissionId] error:", err);
    return NextResponse.json(
      { error: "Failed to delete submission." },
      { status: 500 }
    );
  }
}
