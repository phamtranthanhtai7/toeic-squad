"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  CheckCircle2,
  Clock,
  FileText,
  Image as ImageIcon,
  Mail,
  MessageSquare,
  PenTool,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { WritingStructuresRef } from "@/components/WritingStructuresRef";
import type { User, WritingPart, WritingPrompt } from "@/lib/types";
import { getSubTypeLabel, WRITING_PARTS } from "@/lib/writing";

export default function WritingListPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [prompts, setPrompts] = useState<WritingPrompt[]>([]);
  const [activeTab, setActiveTab] = useState<"practice" | "structures">(
    "practice"
  );
  const [partFilter, setPartFilter] = useState<"all" | WritingPart>("all");
  const [subTypeFilter, setSubTypeFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/writing").then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        return r.json();
      }),
    ])
      .then(([meData, writingData]) => {
        if (meData?.user) setUser(meData.user);
        if (writingData?.prompts) setPrompts(writingData.prompts);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filtered = useMemo(() => {
    return prompts.filter((p) => {
      if (partFilter !== "all" && p.part !== partFilter) return false;
      if (subTypeFilter !== "all" && p.sub_type !== subTypeFilter) return false;
      return true;
    });
  }, [prompts, partFilter, subTypeFilter]);

  const stats = useMemo(() => {
    const completed = prompts.filter(
      (p) => (p.my_submission_count ?? 0) > 0
    ).length;
    return {
      total: prompts.length,
      completed,
      part1: prompts.filter((p) => p.part === 1).length,
      part2: prompts.filter((p) => p.part === 2).length,
      part3: prompts.filter((p) => p.part === 3).length,
    };
  }, [prompts]);

  function handleSelectPart(next: "all" | WritingPart) {
    setPartFilter(next);
    setSubTypeFilter("all");
  }

  function handlePracticeFromRef(part: WritingPart, subType: string) {
    setPartFilter(part);
    setSubTypeFilter(subType);
    setActiveTab("practice");
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading TOEIC Writing studio...
      </div>
    );
  }

  const activePartMeta =
    partFilter === "all" ? null : WRITING_PARTS[partFilter];

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
              <PenTool className="h-3 w-3" /> ETS TOEIC Writing · 3 Parts · 60 min
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
              TOEIC Writing Studio
            </h1>
            <p className="text-sm text-slate-500">
              Practice all 3 parts and every prompt sub-type with live keyword
              checks, timers, rubrics, and peer review.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <div className="text-right">
              <div className="text-xs font-medium text-slate-500">
                Your Progress
              </div>
              <div className="text-lg font-bold text-slate-900">
                {stats.completed} / {stats.total}{" "}
                <span className="text-xs font-normal text-slate-500">
                  prompts
                </span>
              </div>
            </div>
            <div className="h-9 w-px bg-slate-200" />
            <div className="text-xs text-slate-600">
              <div>Part 1: {stats.part1}</div>
              <div>Part 2: {stats.part2}</div>
              <div>Part 3: {stats.part3}</div>
            </div>
          </div>
        </div>

        {/* Primary View Tabs: Practice Prompts vs. Structures & Templates Reference */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("practice")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "practice"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            <PenTool className="h-4 w-4" />
            Practice Prompts ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("structures")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "structures"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            <BookMarked className="h-4 w-4" />
            Structures & Templates Reference
          </button>
        </div>

        {activeTab === "structures" ? (
          <WritingStructuresRef onPracticeType={handlePracticeFromRef} />
        ) : (
          <>
        {/* Part Filter Tabs */}
        <div className="grid gap-3 md:grid-cols-4">
          <button
            type="button"
            onClick={() => handleSelectPart("all")}
            className={`rounded-2xl border p-4 text-left transition ${
              partFilter === "all"
                ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" /> All Parts
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {stats.total}
              </span>
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-900">
              Complete Writing Track
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              All 13 sub-types across Parts 1–3
            </p>
          </button>

          {([1, 2, 3] as WritingPart[]).map((partNum) => {
            const meta = WRITING_PARTS[partNum];
            const count =
              partNum === 1
                ? stats.part1
                : partNum === 2
                  ? stats.part2
                  : stats.part3;
            const Icon =
              partNum === 1 ? ImageIcon : partNum === 2 ? Mail : FileText;
            const accent =
              partNum === 1
                ? "text-sky-700"
                : partNum === 2
                  ? "text-amber-700"
                  : "text-violet-700";

            return (
              <button
                key={partNum}
                type="button"
                onClick={() => handleSelectPart(partNum)}
                className={`rounded-2xl border p-4 text-left transition ${
                  partFilter === partNum
                    ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase ${accent}`}
                  >
                    <Icon className="h-3.5 w-3.5" /> Part {partNum}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {count}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">
                  {partNum === 1
                    ? "Picture Sentence"
                    : partNum === 2
                      ? "Email Response"
                      : "Opinion Essay"}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {meta.subTypes.length} types · {meta.officialTime} · 0–
                  {meta.maxScore} pts
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Part Blueprint + Sub-Type Filter Pills */}
        {activePartMeta && (
          <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {activePartMeta.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {activePartMeta.description}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                  {activePartMeta.questionRange}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                  {activePartMeta.officialTime}
                </span>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                  Score: 0–{activePartMeta.maxScore}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubTypeFilter("all")}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  subTypeFilter === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All {activePartMeta.subTypes.length} Types
              </button>
              {activePartMeta.subTypes.map((st) => {
                const subCount = prompts.filter(
                  (p) => p.part === activePartMeta.part && p.sub_type === st.id
                ).length;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSubTypeFilter(st.id)}
                    title={st.description}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      subTypeFilter === st.id
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {st.label}{" "}
                    <span className="ml-1 opacity-75">({subCount})</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Prompt Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No writing prompts match this filter yet.
            {user.role === "admin" && (
              <div className="mt-3">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Add Writing Prompts in Admin →
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const partMeta = WRITING_PARTS[p.part];
              const badgeClass =
                p.part === 1
                  ? "bg-sky-50 text-sky-700"
                  : p.part === 2
                    ? "bg-amber-50 text-amber-700"
                    : "bg-violet-50 text-violet-700";
              const myCount = p.my_submission_count ?? 0;
              const groupCount = p.group_submission_count ?? 0;

              return (
                <Link
                  key={p.id}
                  href={`/writing/${p.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        Part {p.part} · {getSubTypeLabel(p.part, p.sub_type)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" /> {p.time_limit_minutes}
                        m
                      </span>
                    </div>

                    {p.part === 1 && p.image_url && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image_url}
                          alt={p.title}
                          className="h-32 w-full object-cover transition group-hover:scale-[1.02]"
                        />
                      </div>
                    )}

                    <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-700">
                      {p.title}
                    </h3>

                    {p.part === 1 && p.keywords.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-xs font-semibold text-sky-800"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}

                    {p.part === 2 && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                        {p.instructions}
                      </p>
                    )}

                    {p.part === 3 && (
                      <p className="mt-1.5 line-clamp-3 text-xs text-slate-600">
                        {p.prompt_body}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <div className="flex items-center gap-2">
                      {myCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {p.my_best_score !== null &&
                          p.my_best_score !== undefined
                            ? `Best ${p.my_best_score}/${partMeta.maxScore}`
                            : `${myCount} submitted`}
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          {p.part === 3
                            ? `${p.min_words || 300}+ words`
                            : p.part === 2
                              ? `${p.directions.length} directions`
                              : "1 sentence"}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {groupCount} group
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
