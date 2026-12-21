"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AudioPlayer } from "@/components/AudioPlayer";
import { QuestionComments } from "@/components/QuestionComments";
import type { Passage, Question, User } from "@/lib/types";

interface PracticeSetDetail {
  id: number;
  title: string;
  description: string;
  section: "listening" | "reading" | "mixed";
  parts: string;
  time_limit_minutes: number;
}

export default function PracticeSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [setInfo, setSetInfo] = useState<PracticeSetDetail | null>(null);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState<"study" | "timed">("study");
  const [selected, setSelected] = useState<Record<number, "A" | "B" | "C" | "D">>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [bookmarks, setBookmarks] = useState<Record<number, boolean>>({});
  const [showTranscript, setShowTranscript] = useState<Record<number, boolean>>({});

  // Timed mode state
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submittedTimed, setSubmittedTimed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch(`/api/sets/${id}`).then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        if (!r.ok) return null;
        return r.json();
      }),
    ])
      .then(([meData, setData]) => {
        if (meData?.user) setUser(meData.user);
        if (setData?.set) {
          setSetInfo(setData.set);
          setPassages(setData.passages ?? []);
          setQuestions(setData.questions ?? []);
          setSecondsLeft((setData.set.time_limit_minutes || 15) * 60);

          const bm: Record<number, boolean> = {};
          for (const q of (setData.questions ?? []) as Question[]) {
            if (q.bookmarked) bm[q.id] = true;
          }
          setBookmarks(bm);
        }
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, secondsLeft]);

  // Group questions by passage_id (null for standalone Part 5/2 items)
  const groupedBlocks = useMemo(() => {
    const passageMap = new Map<number, Passage>();
    for (const p of passages) passageMap.set(p.id, p);

    const blocks: Array<{ passage: Passage | null; questions: Question[] }> = [];
    const blockIndexByPassage = new Map<number, number>();

    for (const q of questions) {
      if (q.passage_id && passageMap.has(q.passage_id)) {
        const existingIdx = blockIndexByPassage.get(q.passage_id);
        if (existingIdx !== undefined) {
          blocks[existingIdx].questions.push(q);
        } else {
          blockIndexByPassage.set(q.passage_id, blocks.length);
          blocks.push({
            passage: passageMap.get(q.passage_id)!,
            questions: [q],
          });
        }
      } else {
        blocks.push({ passage: null, questions: [q] });
      }
    }
    return blocks;
  }, [passages, questions]);

  async function handleSelectOption(
    question: Question,
    option: "A" | "B" | "C" | "D"
  ) {
    if (mode === "study" && checked[question.id]) return;
    if (mode === "timed" && submittedTimed) return;

    setSelected((prev) => ({ ...prev, [question.id]: option }));

    if (mode === "study") {
      setChecked((prev) => ({ ...prev, [question.id]: true }));
      await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: [{ questionId: question.id, selectedOption: option }],
        }),
      });
    }
  }

  async function handleSubmitTimed() {
    setSaving(true);
    setTimerRunning(false);
    try {
      const answers = questions
        .filter((q) => selected[q.id])
        .map((q) => ({ questionId: q.id, selectedOption: selected[q.id] }));

      if (answers.length > 0) {
        await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });
      }

      const allChecked: Record<number, boolean> = {};
      for (const q of questions) allChecked[q.id] = true;
      setChecked(allChecked);
      setSubmittedTimed(true);
    } finally {
      setSaving(false);
    }
  }

  function switchMode(nextMode: "study" | "timed") {
    setMode(nextMode);
    setSelected({});
    setChecked({});
    setSubmittedTimed(false);
    setSecondsLeft((setInfo?.time_limit_minutes || 15) * 60);
    setTimerRunning(nextMode === "timed");
  }

  async function toggleBookmark(questionId: number) {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bookmarked: boolean };
      setBookmarks((prev) => ({ ...prev, [questionId]: data.bookmarked }));
    }
  }

  function formatClock(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading practice session...
      </div>
    );
  }

  if (!setInfo) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar user={user} />
        <div className="mx-auto max-w-3xl p-8 text-center">
          <p className="text-slate-600">Practice set not found.</p>
          <Link
            href="/practice"
            className="mt-4 inline-block text-sm font-semibold text-indigo-600"
          >
            ← Back to practice sets
          </Link>
        </div>
      </div>
    );
  }

  const revealedCount = Object.keys(checked).length;
  const correctCount = questions.filter(
    (q) => checked[q.id] && selected[q.id] === q.correct_option
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <Navbar user={user} />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        {/* Top bar */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div>
            <Link
              href="/practice"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to sets
            </Link>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              {setInfo.title}
            </h1>
            {setInfo.description && (
              <p className="mt-0.5 text-xs text-slate-500">
                {setInfo.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => switchMode("study")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  mode === "study"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                Study Mode
              </button>
              <button
                type="button"
                onClick={() => switchMode("timed")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  mode === "timed"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600"
                }`}
              >
                Timed Mode
              </button>
            </div>

            {mode === "timed" && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-bold ${
                  secondsLeft < 60
                    ? "bg-rose-100 text-rose-700"
                    : "bg-indigo-50 text-indigo-700"
                }`}
              >
                <Clock className="h-4 w-4" />
                {formatClock(secondsLeft)}
              </div>
            )}
          </div>
        </div>

        {/* Score Banner */}
        {revealedCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-900">
            <div>
              <strong>Score:</strong> {correctCount} / {questions.length}{" "}
              correct ({Math.round((correctCount / questions.length) * 100)}%)
            </div>
            <button
              type="button"
              onClick={() => switchMode(mode)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-emerald-800 shadow-xs hover:bg-emerald-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retry Set
            </button>
          </div>
        )}

        {/* Passages + Questions */}
        <div className="space-y-6">
          {groupedBlocks.map((block, bIdx) => (
            <section
              key={block.passage ? `p-${block.passage.id}` : `q-${bIdx}`}
              className="space-y-4"
            >
              {block.passage && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      Part {block.passage.part} Passage
                    </span>
                    {block.passage.title && (
                      <h2 className="text-sm font-bold text-slate-900">
                        {block.passage.title}
                      </h2>
                    )}
                  </div>

                  {block.passage.image_url && (
                    <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={block.passage.image_url}
                        alt={block.passage.title || "TOEIC Listening Visual"}
                        className="max-h-80 w-full object-contain"
                      />
                    </div>
                  )}

                  {(block.passage.part <= 4 || block.passage.audio_url) && (
                    <div className="mb-4">
                      <AudioPlayer
                        audioUrl={block.passage.audio_url}
                        transcript={block.passage.transcript}
                      />
                    </div>
                  )}

                  {block.passage.content && (
                    <div className="whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
                      {block.passage.content}
                    </div>
                  )}

                  {block.passage.transcript && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setShowTranscript((prev) => ({
                            ...prev,
                            [block.passage!.id]: !prev[block.passage!.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        {showTranscript[block.passage.id] ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hide Transcript
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Show Transcript
                          </>
                        )}
                      </button>
                      {showTranscript[block.passage.id] && (
                        <div className="mt-2 whitespace-pre-wrap rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs leading-relaxed text-slate-800">
                          {block.passage.transcript}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {block.questions.map((q) => {
                const userChoice = selected[q.id];
                const isRevealed = Boolean(checked[q.id]);
                const options: Array<{ key: "A" | "B" | "C" | "D"; text: string }> = [
                  { key: "A", text: q.option_a },
                  { key: "B", text: q.option_b },
                  { key: "C", text: q.option_c },
                  ...(q.option_d ? [{ key: "D" as const, text: q.option_d }] : []),
                ];

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wide text-indigo-600">
                          Question {q.question_number} · Part {q.part}
                        </span>
                        <p className="mt-1 text-base font-medium text-slate-900">
                          {q.prompt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(q.id)}
                        className={`rounded-lg p-1.5 transition ${
                          bookmarks[q.id]
                            ? "bg-amber-50 text-amber-600"
                            : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        }`}
                        title="Save to Mistake Bank"
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={bookmarks[q.id] ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {options.map((opt) => {
                        const isPicked = userChoice === opt.key;
                        const isRight = opt.key === q.correct_option;

                        let style =
                          "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40";
                        if (!isRevealed && isPicked) {
                          style =
                            "border-indigo-500 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-500";
                        } else if (isRevealed && isRight) {
                          style =
                            "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                        } else if (isRevealed && isPicked && !isRight) {
                          style =
                            "border-rose-400 bg-rose-50 text-rose-900";
                        }

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleSelectOption(q, opt.key)}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${style}`}
                          >
                            <span>
                              <strong className="mr-2">{opt.key}.</strong>
                              {opt.text}
                            </span>
                            {isRevealed && isRight && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {isRevealed && isPicked && !isRight && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isRevealed && (
                      <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                        <div className="font-bold text-slate-900">
                          Correct Answer: {q.correct_option}
                        </div>
                        {q.explanation && (
                          <p className="mt-1 leading-relaxed">{q.explanation}</p>
                        )}
                      </div>
                    )}

                    {isRevealed && <QuestionComments questionId={q.id} />}
                  </div>
                );
              })}
            </section>
          ))}
        </div>

        {/* Submit button for Timed Mode */}
        {mode === "timed" && !submittedTimed && (
          <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-indigo-200 bg-white/95 p-4 shadow-lg backdrop-blur">
            <span className="text-sm font-medium text-slate-700">
              Answered {Object.keys(selected).length} / {questions.length}
            </span>
            <button
              type="button"
              disabled={saving}
              onClick={handleSubmitTimed}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Grading..." : "Submit Test & Grade"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
