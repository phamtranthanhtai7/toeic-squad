import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { execute, queryOne } from "@/lib/db";
import { calculateNextReview } from "@/lib/srs";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      cardId?: number;
      rating?: number;
    };

    const cardId = Number(body.cardId);
    const rating = Number(body.rating);
    if (
      !Number.isInteger(cardId) ||
      cardId <= 0 ||
      ![0, 1, 2, 3].includes(rating)
    ) {
      return NextResponse.json(
        { error: "Invalid cardId or rating (must be 0..3)." },
        { status: 400 }
      );
    }

    const current = await queryOne<{
      repetitions: number;
      interval_days: number;
      ease_factor: number;
    }>(
      "SELECT repetitions, interval_days, ease_factor FROM vocab_progress WHERE user_id = ? AND card_id = ?",
      [user.id, cardId]
    );

    const next = calculateNextReview(
      {
        repetitions: Number(current?.repetitions ?? 0),
        intervalDays: Number(current?.interval_days ?? 0),
        easeFactor: Number(current?.ease_factor ?? 2.5),
      },
      rating as 0 | 1 | 2 | 3
    );

    if (current) {
      await execute(
        `UPDATE vocab_progress
         SET repetitions = ?, interval_days = ?, ease_factor = ?, next_review_at = ?, last_reviewed_at = datetime('now')
         WHERE user_id = ? AND card_id = ?`,
        [
          next.repetitions,
          next.intervalDays,
          next.easeFactor,
          next.nextReviewAt,
          user.id,
          cardId,
        ]
      );
    } else {
      await execute(
        `INSERT INTO vocab_progress (user_id, card_id, repetitions, interval_days, ease_factor, next_review_at, last_reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
        [
          user.id,
          cardId,
          next.repetitions,
          next.intervalDays,
          next.easeFactor,
          next.nextReviewAt,
        ]
      );
    }

    return NextResponse.json({ ok: true, next });
  } catch (err) {
    console.error("POST /api/vocab/review error:", err);
    return NextResponse.json(
      { error: "Failed to save review." },
      { status: 500 }
    );
  }
}
