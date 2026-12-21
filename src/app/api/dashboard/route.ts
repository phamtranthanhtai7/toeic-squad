import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";

function computeStreakDays(dateStrings: string[]): number {
  if (dateStrings.length === 0) return 0;
  const uniqueDates = Array.from(new Set(dateStrings)).sort().reverse();
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  let current = new Date(uniqueDates[0] + "T00:00:00Z");

  for (let i = 1; i < uniqueDates.length; i++) {
    const prevExpected = new Date(current.getTime() - 86400000)
      .toISOString()
      .slice(0, 10);
    if (uniqueDates[i] === prevExpected) {
      streak += 1;
      current = new Date(uniqueDates[i] + "T00:00:00Z");
    } else {
      break;
    }
  }
  return streak;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const personalStats = await queryOne<{
      total_attempts: number;
      correct_attempts: number;
    }>(
      `SELECT COUNT(*) as total_attempts,
              COALESCE(SUM(is_correct), 0) as correct_attempts
       FROM attempts WHERE user_id = ?`,
      [user.id]
    );

    const userDates = await query<{ day: string }>(
      `SELECT DISTINCT substr(created_at, 1, 10) as day
       FROM attempts
       WHERE user_id = ?
       ORDER BY day DESC
       LIMIT 60`,
      [user.id]
    );

    const dueVocabRow = await queryOne<{ due_count: number }>(
      `SELECT COUNT(*) as due_count
       FROM vocab_cards vc
       LEFT JOIN vocab_progress vp
         ON vp.card_id = vc.id AND vp.user_id = ?
       WHERE vp.card_id IS NULL OR vp.next_review_at <= datetime('now')`,
      [user.id]
    );

    const mistakeCountRow = await queryOne<{ count: number }>(
      `SELECT COUNT(DISTINCT q.id) as count
       FROM questions q
       LEFT JOIN attempts a ON a.question_id = q.id AND a.user_id = ? AND a.is_correct = 0
       LEFT JOIN bookmarks b ON b.question_id = q.id AND b.user_id = ?
       WHERE a.id IS NOT NULL OR b.question_id IS NOT NULL`,
      [user.id, user.id]
    );

    const writingCountRow = await queryOne<{
      submission_count: number;
      prompt_count: number;
    }>(
      `SELECT (SELECT COUNT(*) FROM writing_submissions WHERE user_id = ?) as submission_count,
              (SELECT COUNT(*) FROM writing_prompts) as prompt_count`,
      [user.id]
    );

    // Group Weekly Leaderboard
    const leaderboardRows = await query<{
      user_id: number;
      display_name: string;
      username: string;
      target_score: number;
      weekly_attempts: number;
      weekly_correct: number;
      total_attempts: number;
    }>(
      `SELECT u.id as user_id,
              u.display_name,
              u.username,
              u.target_score,
              COALESCE(SUM(CASE WHEN a.created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END), 0) as weekly_attempts,
              COALESCE(SUM(CASE WHEN a.created_at >= datetime('now', '-7 days') THEN a.is_correct ELSE 0 END), 0) as weekly_correct,
              COUNT(a.id) as total_attempts
       FROM users u
       LEFT JOIN attempts a ON a.user_id = u.id
       GROUP BY u.id
       ORDER BY weekly_attempts DESC, weekly_correct DESC, total_attempts DESC
       LIMIT 20`
    );

    // Compute streaks per leaderboard member
    const allRecentDays = await query<{ user_id: number; day: string }>(
      `SELECT DISTINCT user_id, substr(created_at, 1, 10) as day
       FROM attempts
       WHERE created_at >= datetime('now', '-60 days')`
    );
    const daysByUser = new Map<number, string[]>();
    for (const row of allRecentDays) {
      const list = daysByUser.get(row.user_id) ?? [];
      list.push(row.day);
      daysByUser.set(row.user_id, list);
    }

    const leaderboard = leaderboardRows.map((m) => ({
      ...m,
      accuracy:
        Number(m.weekly_attempts) > 0
          ? Math.round((Number(m.weekly_correct) / Number(m.weekly_attempts)) * 100)
          : 0,
      streak: computeStreakDays(daysByUser.get(m.user_id) ?? []),
    }));

    // Top 5 Most-Missed Questions across the whole study group
    const hardestQuestions = await query<{
      question_id: number;
      set_id: number;
      set_title: string;
      part: number;
      prompt: string;
      total_tries: number;
      wrong_tries: number;
    }>(
      `SELECT q.id as question_id,
              q.set_id,
              ps.title as set_title,
              q.part,
              q.prompt,
              COUNT(a.id) as total_tries,
              SUM(CASE WHEN a.is_correct = 0 THEN 1 ELSE 0 END) as wrong_tries
       FROM attempts a
       JOIN questions q ON q.id = a.question_id
       JOIN practice_sets ps ON ps.id = q.set_id
       GROUP BY q.id
       HAVING wrong_tries > 0
       ORDER BY wrong_tries DESC, total_tries DESC
       LIMIT 5`
    );

    const sets = await query<{
      id: number;
      title: string;
      section: string;
      parts: string;
      time_limit_minutes: number;
      question_count: number;
    }>(
      `SELECT ps.id, ps.title, ps.section, ps.parts, ps.time_limit_minutes,
              COUNT(q.id) as question_count
       FROM practice_sets ps
       LEFT JOIN questions q ON q.set_id = ps.id
       GROUP BY ps.id
       ORDER BY ps.created_at DESC
       LIMIT 6`
    );

    const total = Number(personalStats?.total_attempts ?? 0);
    const correct = Number(personalStats?.correct_attempts ?? 0);

    return NextResponse.json({
      user,
      personal: {
        totalAttempts: total,
        correctAttempts: correct,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
        streak: computeStreakDays(userDates.map((d) => d.day)),
        dueVocab: Number(dueVocabRow?.due_count ?? 0),
        mistakeCount: Number(mistakeCountRow?.count ?? 0),
        writingSubmissions: Number(writingCountRow?.submission_count ?? 0),
        writingPrompts: Number(writingCountRow?.prompt_count ?? 0),
      },
      leaderboard,
      hardestQuestions,
      recentSets: sets,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard." },
      { status: 500 }
    );
  }
}
