import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query } from "@/lib/db";
import type { PracticeSetSummary } from "@/lib/types";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sets = await query<PracticeSetSummary>(
      `SELECT ps.id,
              ps.title,
              ps.description,
              ps.section,
              ps.parts,
              ps.time_limit_minutes,
              ps.created_at,
              COUNT(DISTINCT q.id) as question_count,
              COUNT(DISTINCT a.question_id) as answered_count,
              COUNT(DISTINCT CASE WHEN a.is_correct = 1 THEN a.question_id END) as correct_count
       FROM practice_sets ps
       LEFT JOIN questions q ON q.set_id = ps.id
       LEFT JOIN attempts a ON a.question_id = q.id AND a.user_id = ?
       GROUP BY ps.id
       ORDER BY ps.created_at DESC`,
      [user.id]
    );

    return NextResponse.json({ sets });
  } catch (err) {
    console.error("GET /api/sets error:", err);
    return NextResponse.json(
      { error: "Failed to fetch practice sets." },
      { status: 500 }
    );
  }
}

interface ImportQuestionInput {
  part: number;
  question_number?: number;
  prompt: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d?: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation?: string;
  passage_index?: number | null;
}

interface ImportPassageInput {
  part: number;
  title?: string;
  content?: string;
  audio_url?: string | null;
  image_url?: string | null;
  transcript?: string;
}

interface ImportSetPayload {
  title: string;
  description?: string;
  section: "listening" | "reading" | "mixed";
  parts?: string;
  time_limit_minutes?: number;
  passages?: ImportPassageInput[];
  questions: ImportQuestionInput[];
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only group admins can import practice sets." },
        { status: 403 }
      );
    }

    const payload = (await request.json()) as ImportSetPayload;
    if (!payload.title?.trim()) {
      return NextResponse.json({ error: "Set title is required." }, { status: 400 });
    }
    if (!["listening", "reading", "mixed"].includes(payload.section)) {
      return NextResponse.json(
        { error: "Section must be 'listening', 'reading', or 'mixed'." },
        { status: 400 }
      );
    }
    if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
      return NextResponse.json(
        { error: "At least one question is required." },
        { status: 400 }
      );
    }

    const partsStr =
      payload.parts?.trim() ||
      Array.from(new Set(payload.questions.map((q) => q.part)))
        .sort((a, b) => a - b)
        .join(", ");

    const setRes = await execute(
      `INSERT INTO practice_sets (title, description, section, parts, time_limit_minutes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        payload.title.trim(),
        (payload.description ?? "").trim(),
        payload.section,
        partsStr,
        Math.max(1, Number(payload.time_limit_minutes ?? 15) || 15),
        user.id,
      ]
    );

    const setId = setRes.lastRowId;
    if (!setId) {
      return NextResponse.json(
        { error: "Failed to create practice set." },
        { status: 500 }
      );
    }

    const passageIdMap = new Map<number, number>();
    if (Array.isArray(payload.passages)) {
      for (let i = 0; i < payload.passages.length; i++) {
        const p = payload.passages[i];
        const pRes = await execute(
          `INSERT INTO passages (set_id, part, title, content, audio_url, image_url, transcript, order_index)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            setId,
            Number(p.part) || 7,
            (p.title ?? "").trim(),
            (p.content ?? "").trim(),
            p.audio_url?.trim() || null,
            p.image_url?.trim() || null,
            (p.transcript ?? "").trim(),
            i + 1,
          ]
        );
        if (pRes.lastRowId) {
          passageIdMap.set(i, pRes.lastRowId);
        }
      }
    }

    for (let i = 0; i < payload.questions.length; i++) {
      const q = payload.questions[i];
      const correct = (q.correct_option ?? "A").toUpperCase();
      if (!["A", "B", "C", "D"].includes(correct)) {
        return NextResponse.json(
          { error: `Question ${i + 1} has invalid correct_option.` },
          { status: 400 }
        );
      }

      const passageId =
        q.passage_index !== undefined && q.passage_index !== null
          ? (passageIdMap.get(q.passage_index) ?? null)
          : null;

      await execute(
        `INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          setId,
          passageId,
          Math.min(7, Math.max(1, Number(q.part) || 5)),
          Number(q.question_number ?? i + 1) || i + 1,
          (q.prompt ?? "").trim(),
          (q.option_a ?? "").trim(),
          (q.option_b ?? "").trim(),
          (q.option_c ?? "").trim(),
          (q.option_d ?? "").trim(),
          correct,
          (q.explanation ?? "").trim(),
        ]
      );
    }

    return NextResponse.json({
      ok: true,
      id: setId,
      questionCount: payload.questions.length,
    });
  } catch (err) {
    console.error("POST /api/sets error:", err);
    return NextResponse.json(
      { error: "Failed to import practice set." },
      { status: 500 }
    );
  }
}
