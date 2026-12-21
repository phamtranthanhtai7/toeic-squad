"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Clock,
  ExternalLink,
  Headphones,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PracticeSetSummary, User } from "@/lib/types";

export default function PracticeListPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [sets, setSets] = useState<PracticeSetSummary[]>([]);
  const [filter, setFilter] = useState<"all" | "listening" | "reading" | "mixed">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/sets").then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        return r.json();
      }),
    ])
      .then(([meData, setsData]) => {
        if (meData?.user) setUser(meData.user);
        if (setsData?.sets) setSets(setsData.sets);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading practice sets...
      </div>
    );
  }

  const filtered =
    filter === "all" ? sets : sets.filter((s) => s.section === filter);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              TOEIC Practice Sets
            </h1>
            <p className="text-sm text-slate-500">
              Choose Study Mode (instant feedback) or Timed Mode on any set.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200">
            {(["all", "reading", "listening", "mixed"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  filter === tab
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* External Test Hub Banner */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50/60 p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                External Test Hub
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                <AlertTriangle className="h-3 w-3" /> Sign in with Google, take
                care of the ads
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Opens external TOEIC mock tests in a new tab (progress is tracked
              on the external site).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://zenlishtoeic.vn/stm-quizzes/test-2-2026/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50"
            >
              Test 2 (2026) <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://zenlishtoeic.vn/stm-quizzes/test-6-2026/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-amber-300 hover:bg-amber-50"
            >
              Test 6 (2026) <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://zenlishtoeic.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
            >
              Open Hub <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No practice sets found for this filter.
            {user.role === "admin" && (
              <div className="mt-3">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Import a set in Admin →
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const total = Number(s.question_count);
              const answered = Number(s.answered_count);
              const correct = Number(s.correct_count);
              const pct = total > 0 ? Math.round((answered / total) * 100) : 0;

              return (
                <Link
                  key={s.id}
                  href={`/practice/${s.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          s.section === "listening"
                            ? "bg-amber-50 text-amber-700"
                            : s.section === "mixed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-indigo-50 text-indigo-700"
                        }`}
                      >
                        {s.section === "listening" ? (
                          <Headphones className="h-3 w-3" />
                        ) : s.section === "mixed" ? (
                          <Sparkles className="h-3 w-3" />
                        ) : (
                          <BookOpen className="h-3 w-3" />
                        )}
                        {s.section.toUpperCase()} · Part {s.parts}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {s.time_limit_minutes}m
                      </span>
                    </div>

                    <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-700">
                      {s.title}
                    </h2>
                    {s.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {s.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">
                        {answered}/{total} practiced
                      </span>
                      {answered > 0 && (
                        <span className="font-semibold text-emerald-700">
                          {correct}/{total} correct
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
