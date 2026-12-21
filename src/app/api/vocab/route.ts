import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, query, queryOne } from "@/lib/db";
import type { VocabCard } from "@/lib/types";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await query<{
      id: number;
      word: string;
      phonetic: string;
      part_of_speech: string;
      meaning: string;
      example: string;
      category: string;
      audio_url: string | null;
      repetitions: number | null;
      interval_days: number | null;
      ease_factor: number | null;
      next_review_at: string | null;
      is_due: number;
    }>(
      `SELECT vc.id,
              vc.word,
              vc.phonetic,
              vc.part_of_speech,
              vc.meaning,
              vc.example,
              vc.category,
              vc.audio_url,
              COALESCE(vp.repetitions, 0) as repetitions,
              COALESCE(vp.interval_days, 0) as interval_days,
              COALESCE(vp.ease_factor, 2.5) as ease_factor,
              vp.next_review_at,
              CASE
                WHEN vp.card_id IS NULL OR vp.next_review_at <= datetime('now') THEN 1
                ELSE 0
              END as is_due
       FROM vocab_cards vc
       LEFT JOIN vocab_progress vp ON vp.card_id = vc.id AND vp.user_id = ?
       ORDER BY is_due DESC, vp.next_review_at ASC, vc.id ASC`,
      [user.id]
    );

    const cards: VocabCard[] = rows.map((r) => ({
      id: r.id,
      word: r.word,
      phonetic: r.phonetic,
      part_of_speech: r.part_of_speech,
      meaning: r.meaning,
      example: r.example,
      category: r.category,
      audio_url: r.audio_url,
      repetitions: Number(r.repetitions ?? 0),
      interval_days: Number(r.interval_days ?? 0),
      ease_factor: Number(r.ease_factor ?? 2.5),
      next_review_at: r.next_review_at,
      is_due: Boolean(r.is_due),
    }));

    return NextResponse.json({
      cards,
      dueCount: cards.filter((c) => c.is_due).length,
    });
  } catch (err) {
    console.error("GET /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to load vocabulary deck." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      word?: string;
      phonetic?: string;
      partOfSpeech?: string;
      meaning?: string;
      example?: string;
      category?: string;
      audioUrl?: string;
    };

    const word = (body.word ?? "").trim();
    const meaning = (body.meaning ?? "").trim();
    if (!word || !meaning) {
      return NextResponse.json(
        { error: "Word and meaning are required." },
        { status: 400 }
      );
    }

    const exists = await queryOne<{ id: number }>(
      "SELECT id FROM vocab_cards WHERE lower(word) = lower(?)",
      [word]
    );
    if (exists) {
      return NextResponse.json(
        { error: "That word is already in the shared group deck." },
        { status: 409 }
      );
    }

    const res = await execute(
      `INSERT INTO vocab_cards (word, phonetic, part_of_speech, meaning, example, category, audio_url, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        word,
        (body.phonetic ?? "").trim(),
        (body.partOfSpeech ?? "noun").trim(),
        meaning,
        (body.example ?? "").trim(),
        (body.category ?? "Business").trim(),
        body.audioUrl?.trim() || null,
        user.id,
      ]
    );

    return NextResponse.json({ ok: true, id: res.lastRowId });
  } catch (err) {
    console.error("POST /api/vocab error:", err);
    return NextResponse.json(
      { error: "Failed to add vocabulary card." },
      { status: 500 }
    );
  }
}
