import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query, queryOne } from "@/lib/db";
import type {
  WritingPart,
  WritingPrompt,
  WritingReview,
  WritingSubmission,
} from "@/lib/types";
import { resolveWritingImageUrl } from "@/lib/writing";

interface RawPromptRow {
  id: number;
  part: number;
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
}

interface RawSubmissionRow {
  id: number;
  prompt_id: number;
  user_id: number;
  display_name: string;
  username: string;
  response_text: string;
  word_count: number;
  duration_seconds: number;
  self_score: number | null;
  checklist_json: string;
  created_at: string;
}

function parseArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseChecklist(raw: string | null | undefined): Record<string, boolean> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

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
    const promptId = Number(id);
    if (!Number.isInteger(promptId) || promptId <= 0) {
      return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
    }

    const row = await queryOne<RawPromptRow>(
      `SELECT id, part, sub_type, title, instructions, prompt_body,
              keywords_json, directions_json, image_url,
              time_limit_minutes, min_words, sample_answer, tips, created_at
       FROM writing_prompts
       WHERE id = ?`,
      [promptId]
    );

    if (!row) {
      return NextResponse.json(
        { error: "Writing prompt not found." },
        { status: 404 }
      );
    }

    const prompt: WritingPrompt = {
      id: Number(row.id),
      part: Number(row.part) as WritingPart,
      sub_type: row.sub_type,
      title: row.title,
      instructions: row.instructions,
      prompt_body: row.prompt_body,
      keywords: parseArray(row.keywords_json),
      directions: parseArray(row.directions_json),
      image_url: resolveWritingImageUrl(row.image_url),
      time_limit_minutes: Number(row.time_limit_minutes),
      min_words: Number(row.min_words),
      sample_answer: row.sample_answer,
      tips: row.tips,
      created_at: row.created_at,
    };

    const submissionRows = await query<RawSubmissionRow>(
      `SELECT ws.id,
              ws.prompt_id,
              ws.user_id,
              u.display_name,
              u.username,
              ws.response_text,
              ws.word_count,
              ws.duration_seconds,
              ws.self_score,
              ws.checklist_json,
              ws.created_at
       FROM writing_submissions ws
       JOIN users u ON u.id = ws.user_id
       WHERE ws.prompt_id = ?
       ORDER BY ws.created_at DESC
       LIMIT 50`,
      [promptId]
    );

    const reviewRows = await query<WritingReview>(
      `SELECT wr.id,
              wr.submission_id,
              wr.reviewer_id,
              u.display_name as reviewer_name,
              u.username as reviewer_username,
              wr.score,
              wr.feedback,
              wr.created_at
       FROM writing_reviews wr
       JOIN writing_submissions ws ON ws.id = wr.submission_id
       JOIN users u ON u.id = wr.reviewer_id
       WHERE ws.prompt_id = ?
       ORDER BY wr.created_at ASC`,
      [promptId]
    );

    const reviewsBySubmission = new Map<number, WritingReview[]>();
    for (const rev of reviewRows) {
      const sid = Number(rev.submission_id);
      const list = reviewsBySubmission.get(sid) ?? [];
      list.push({
        ...rev,
        id: Number(rev.id),
        submission_id: sid,
        reviewer_id: Number(rev.reviewer_id),
        score: Number(rev.score),
      });
      reviewsBySubmission.set(sid, list);
    }

    const submissions: WritingSubmission[] = submissionRows.map((s) => ({
      id: Number(s.id),
      prompt_id: Number(s.prompt_id),
      user_id: Number(s.user_id),
      display_name: s.display_name,
      username: s.username,
      response_text: s.response_text,
      word_count: Number(s.word_count),
      duration_seconds: Number(s.duration_seconds),
      self_score:
        s.self_score !== null && s.self_score !== undefined
          ? Number(s.self_score)
          : null,
      checklist: parseChecklist(s.checklist_json),
      created_at: s.created_at,
      reviews: reviewsBySubmission.get(Number(s.id)) ?? [],
    }));

    return NextResponse.json({ prompt, submissions });
  } catch (err) {
    console.error("GET /api/writing/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load writing prompt." },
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
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only group admins can delete writing prompts." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const promptId = Number(id);
    if (!Number.isInteger(promptId) || promptId <= 0) {
      return NextResponse.json({ error: "Invalid prompt ID." }, { status: 400 });
    }

    await execute("DELETE FROM writing_prompts WHERE id = ?", [promptId]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/writing/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete writing prompt." },
      { status: 500 }
    );
  }
}
