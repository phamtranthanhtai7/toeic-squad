"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  Flame,
  Headphones,
  Layers,
  PenTool,
  Trophy,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { User } from "@/lib/types";

interface DashboardData {
  user: User;
  personal: {
    totalAttempts: number;
    correctAttempts: number;
    accuracy: number;
    streak: number;
    dueVocab: number;
    mistakeCount: number;
    writingSubmissions: number;
    writingPrompts: number;
  };
  leaderboard: Array<{
    user_id: number;
    display_name: string;
    username: string;
    target_score: number;
    weekly_attempts: number;
    weekly_correct: number;
    total_attempts: number;
    accuracy: number;
    streak: number;
  }>;
  hardestQuestions: Array<{
    question_id: number;
    set_id: number;
    set_title: string;
    part: number;
    prompt: string;
    total_tries: number;
    wrong_tries: number;
  }>;
  recentSets: Array<{
    id: number;
    title: string;
    section: string;
    parts: string;
    time_limit_minutes: number;
    question_count: number;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        return (await res.json()) as DashboardData;
      })
      .then((json) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading your study hub...
      </div>
    );
  }

  const { user, personal, leaderboard, hardestQuestions, recentSets } = data;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Greeting + Quick Actions */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-sm md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Study Group Hub
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Welcome back, {user.display_name}
            </h1>
            <p className="mt-1 text-sm text-indigo-100">
              Target TOEIC Score: <strong>{user.target_score}</strong> ·{" "}
              {personal.dueVocab} vocab cards due for review today
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              <BookOpen className="h-4 w-4" /> Start Practice
            </Link>
            <Link
              href="/writing"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/40 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-indigo-500/60"
            >
              <PenTool className="h-4 w-4" /> Writing Studio
            </Link>
            <Link
              href="/vocab"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/40 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-indigo-500/60"
            >
              <Layers className="h-4 w-4" /> Review Vocab ({personal.dueVocab})
            </Link>
            <a
              href="https://zenlishtoeic.vn/"
              target="_blank"
              rel="noopener noreferrer"
              title="Sign in with Google, take care of the ads"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400/20 px-4 py-2.5 text-sm font-semibold text-amber-100 ring-1 ring-amber-200/40 transition hover:bg-amber-400/30"
            >
              <ExternalLink className="h-4 w-4" /> External Test Hub
            </a>
          </div>
        </section>

        {/* Personal KPI Cards */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Daily Streak</span>
              <Flame className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {personal.streak} {personal.streak === 1 ? "day" : "days"}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Overall Accuracy</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {personal.accuracy}%
            </div>
            <div className="text-xs text-slate-500">
              {personal.correctAttempts} / {personal.totalAttempts} answered
            </div>
          </div>

          <Link
            href="/writing"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-violet-300"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Writing Studio</span>
              <PenTool className="h-4 w-4 text-violet-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {personal.writingSubmissions}
            </div>
            <div className="text-xs text-violet-600">
              {personal.writingPrompts} prompts (Parts 1–3) →
            </div>
          </Link>

          <Link
            href="/vocab"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Vocab Due Today</span>
              <Layers className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {personal.dueVocab}
            </div>
            <div className="text-xs text-indigo-600">Open flashcards →</div>
          </Link>

          <Link
            href="/mistakes"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-rose-300"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Mistake Bank</span>
              <BookmarkCheck className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {personal.mistakeCount}
            </div>
            <div className="text-xs text-rose-600">Review missed items →</div>
          </Link>
        </section>

        {/* Main 2-column grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Weekly Group Leaderboard */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <h2 className="text-base font-bold text-slate-900">
                  Weekly Group Leaderboard
                </h2>
              </div>
              <span className="text-xs text-slate-500">Last 7 days</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                    <th className="pb-2 font-semibold">#</th>
                    <th className="pb-2 font-semibold">Member</th>
                    <th className="pb-2 text-right font-semibold">Questions</th>
                    <th className="pb-2 text-right font-semibold">Accuracy</th>
                    <th className="pb-2 text-right font-semibold">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaderboard.map((m, idx) => {
                    const isMe = m.user_id === user.id;
                    return (
                      <tr
                        key={m.user_id}
                        className={isMe ? "bg-indigo-50/60" : ""}
                      >
                        <td className="py-3 font-mono text-xs font-bold text-slate-500">
                          {idx === 0
                            ? "🥇"
                            : idx === 1
                              ? "🥈"
                              : idx === 2
                                ? "🥉"
                                : idx + 1}
                        </td>
                        <td className="py-3">
                          <div className="font-semibold text-slate-900">
                            {m.display_name}{" "}
                            {isMe && (
                              <span className="ml-1 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            @{m.username} · Goal {m.target_score}
                          </div>
                        </td>
                        <td className="py-3 text-right font-semibold text-slate-900">
                          {m.weekly_attempts}
                        </td>
                        <td className="py-3 text-right">
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                            {m.accuracy}%
                          </span>
                        </td>
                        <td className="py-3 text-right text-xs font-semibold text-amber-600">
                          {m.streak > 0 ? `🔥 ${m.streak}d` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Group Most-Missed Questions */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-500" />
              <h2 className="text-base font-bold text-slate-900">
                Group&apos;s Hardest Questions
              </h2>
            </div>

            {hardestQuestions.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                Once your group starts answering practice sets, the most
                frequently missed questions will appear here for group review.
              </p>
            ) : (
              <div className="space-y-3">
                {hardestQuestions.map((hq) => (
                  <Link
                    key={hq.question_id}
                    href={`/practice/${hq.set_id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-indigo-700">
                        Part {hq.part}
                      </span>
                      <span className="font-semibold text-rose-600">
                        {hq.wrong_tries}/{hq.total_tries} missed
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-700">
                      {hq.prompt}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Recent Practice Sets */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Practice Sets
            </h2>
            <Link
              href="/practice"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {recentSets.map((s) => (
              <Link
                key={s.id}
                href={`/practice/${s.id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      s.section === "listening"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {s.section === "listening" ? (
                      <Headphones className="h-3 w-3" />
                    ) : (
                      <BookOpen className="h-3 w-3" />
                    )}
                    {s.section.toUpperCase()} · Part {s.parts}
                  </span>
                  <span className="text-xs text-slate-500">
                    {s.time_limit_minutes}m
                  </span>
                </div>
                <h3 className="mt-2 font-bold text-slate-900 group-hover:text-indigo-700">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs text-slate-500">
                  {s.question_count} questions
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
