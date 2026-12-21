/**
 * SM-2 Spaced Repetition Algorithm for TOEIC vocabulary flashcards.
 * rating: 0 = Again, 1 = Hard, 2 = Good, 3 = Easy
 */
export interface SrsState {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
}

export interface SrsResult extends SrsState {
  nextReviewAt: string;
}

export function calculateNextReview(
  current: SrsState,
  rating: 0 | 1 | 2 | 3
): SrsResult {
  // Map 4-button UX to SM-2 quality scale (0..5)
  const qualityMap: Record<0 | 1 | 2 | 3, number> = {
    0: 1, // Again
    1: 3, // Hard
    2: 4, // Good
    3: 5, // Easy
  };
  const q = qualityMap[rating];

  let repetitions = current.repetitions;
  let intervalDays = current.intervalDays;
  let easeFactor = current.easeFactor;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 3 ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = rating === 1 ? 3 : rating === 3 ? 8 : 6;
    } else {
      const multiplier = rating === 1 ? 1.2 : rating === 3 ? easeFactor * 1.3 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2))
  );

  const nextDate = new Date();
  if (rating === 0) {
    // Re-show in 10 minutes
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
  }

  const nextReviewAt = nextDate.toISOString().replace("T", " ").slice(0, 19);

  return {
    repetitions,
    intervalDays,
    easeFactor,
    nextReviewAt,
  };
}
