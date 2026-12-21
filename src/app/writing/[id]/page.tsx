"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquarePlus,
  Pause,
  Play,
  RotateCcw,
  Send,
  Star,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { User, WritingPrompt, WritingSubmission } from "@/lib/types";
import {
  countParagraphs,
  countWords,
  getSubTypeLabel,
  hasKeywordMatch,
  runAutoChecks,
  WRITING_PARTS,
} from "@/lib/writing";
import { getSubTypeGuide } from "@/lib/writing-structures";

function formatClock(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function WritingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const promptId = params.id;

  const [user, setUser] = useState<User | null>(null);
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null);
  const [submissions, setSubmissions] = useState<WritingSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  // Editor state
  const [responseText, setResponseText] = useState("");
  const [checkedDirections, setCheckedDirections] = useState<
    Record<string, boolean>
  >({});
  const [selfScore, setSelfScore] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Timer state
  const [mode, setMode] = useState<"study" | "timed">("study");
  const [remainingSeconds, setRemainingSeconds] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Panels
  const [showSample, setShowSample] = useState(false);
  const [showTips, setShowTips] = useState(true);
  const [showStructure, setShowStructure] = useState(false);
  const [showRubric, setShowRubric] = useState(false);
  const [subTab, setSubTab] = useState<"mine" | "group">("mine");

  // Peer review composer
  const [activeReviewSubId, setActiveReviewSubId] = useState<number | null>(
    null
  );
  const [reviewScore, setReviewScore] = useState<number>(3);
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const loadPrompt = useCallback(async () => {
    const res = await fetch(`/api/writing/${promptId}`);
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    if (!res.ok) {
      router.replace("/writing");
      return;
    }
    const data = (await res.json()) as {
      prompt: WritingPrompt;
      submissions: WritingSubmission[];
    };
    setPrompt(data.prompt);
    setSubmissions(data.submissions ?? []);
    setRemainingSeconds((data.prompt.time_limit_minutes || 10) * 60);
    const maxScore = WRITING_PARTS[data.prompt.part].maxScore;
    setReviewScore(Math.max(1, maxScore - 1));
  }, [promptId, router]);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me").then((r) => r.json()), loadPrompt()])
      .then(([meData]) => {
        if (meData?.user) setUser(meData.user);
      })
      .finally(() => setLoading(false));
  }, [loadPrompt]);

  // Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === "timed") {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, mode]);

  const wordCount = useMemo(() => countWords(responseText), [responseText]);
  const paragraphCount = useMemo(
    () => countParagraphs(responseText),
    [responseText]
  );

  const autoChecks = useMemo(() => {
    if (!prompt) return [];
    return runAutoChecks({
      part: prompt.part,
      text: responseText,
      keywords: prompt.keywords,
      directions: prompt.directions,
      minWords: prompt.min_words,
    });
  }, [prompt, responseText]);

  const mySubmissions = useMemo(
    () => (user ? submissions.filter((s) => s.user_id === user.id) : []),
    [submissions, user]
  );

  function switchMode(nextMode: "study" | "timed") {
    setMode(nextMode);
    setTimerRunning(false);
    setElapsedSeconds(0);
    if (prompt) {
      setRemainingSeconds((prompt.time_limit_minutes || 10) * 60);
    }
    if (nextMode === "timed") {
      setShowSample(false);
      setShowTips(false);
      setShowStructure(false);
      setTimerRunning(true);
    }
  }

  function resetTimer() {
    setTimerRunning(false);
    setElapsedSeconds(0);
    if (prompt) {
      setRemainingSeconds((prompt.time_limit_minutes || 10) * 60);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt || !responseText.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    setTimerRunning(false);

    try {
      const res = await fetch(`/api/writing/${prompt.id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          response_text: responseText,
          duration_seconds: elapsedSeconds,
          self_score: selfScore,
          checklist: checkedDirections,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Could not save submission.",
        });
        return;
      }

      setStatusMsg({
        type: "ok",
        text: "Saved! Compare with the sample answer below or ask your squad for peer feedback.",
      });
      setShowSample(true);
      await loadPrompt();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateSelfScore(subId: number, nextScore: number) {
    const res = await fetch(`/api/writing/submissions/${subId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ self_score: nextScore }),
    });
    if (res.ok) {
      await loadPrompt();
    }
  }

  async function handleDeleteSubmission(subId: number) {
    if (!confirm("Delete this saved writing response?")) return;
    const res = await fetch(`/api/writing/submissions/${subId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadPrompt();
    }
  }

  async function handleSubmitReview(e: React.FormEvent, subId: number) {
    e.preventDefault();
    if (!reviewFeedback.trim()) return;
    setSavingReview(true);
    try {
      const res = await fetch(`/api/writing/submissions/${subId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: reviewScore,
          feedback: reviewFeedback.trim(),
        }),
      });
      if (res.ok) {
        setReviewFeedback("");
        setActiveReviewSubId(null);
        await loadPrompt();
      }
    } finally {
      setSavingReview(false);
    }
  }

  if (loading || !user || !prompt) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading writing prompt...
      </div>
    );
  }

  const partMeta = WRITING_PARTS[prompt.part];
  const structureGuide = getSubTypeGuide(prompt.part, prompt.sub_type);
  const visibleSubmissions =
    subTab === "mine" ? mySubmissions : submissions;

  const placeholderText =
    prompt.part === 1
      ? "Write ONE grammatically correct sentence describing the picture using both keywords..."
      : prompt.part === 2
        ? "Dear ...\n\nThank you for your email...\n\nBest regards,\nYour Name"
        : "Write your introduction with a clear thesis, 2–3 body paragraphs with concrete examples, and a strong conclusion (aim for 300+ words)...";

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Top bar: Back + Mode + Timer */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center">
          <div>
            <Link
              href="/writing"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Writing Studio
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                Part {prompt.part} ·{" "}
                {getSubTypeLabel(prompt.part, prompt.sub_type)}
              </span>
              <h1 className="text-lg font-bold text-slate-900">
                {prompt.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Study vs Timed toggle */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => switchMode("study")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  mode === "study"
                    ? "bg-white text-indigo-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Study Mode
              </button>
              <button
                type="button"
                onClick={() => switchMode("timed")}
                className={`rounded-lg px-3 py-1.5 transition ${
                  mode === "timed"
                    ? "bg-white text-amber-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Timed ({prompt.time_limit_minutes}m)
              </button>
            </div>

            {/* Timer display & controls */}
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-mono font-bold ${
                mode === "timed" && remainingSeconds <= 60
                  ? "border-rose-300 bg-rose-50 text-rose-700"
                  : "border-slate-200 bg-slate-50 text-slate-800"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>
                {mode === "timed"
                  ? formatClock(remainingSeconds)
                  : formatClock(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="ml-1 rounded p-0.5 hover:bg-slate-200"
                title={timerRunning ? "Pause timer" : "Start timer"}
              >
                {timerRunning ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="rounded p-0.5 hover:bg-slate-200"
                title="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-column Workspace */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Prompt Details, Picture / Email / Essay Question, Tips & Sample */}
          <div className="space-y-4 lg:col-span-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Directions
              </div>
              <p className="mt-1.5 text-sm text-slate-700">
                {prompt.instructions}
              </p>

              {/* Part 1: Image + Live Keyword Chips */}
              {prompt.part === 1 && (
                <div className="mt-4 space-y-3">
                  {prompt.image_url && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={prompt.image_url}
                        alt={prompt.prompt_body || prompt.title}
                        className="w-full object-contain"
                      />
                    </div>
                  )}
                  {prompt.prompt_body && (
                    <p className="text-xs italic text-slate-500">
                      {prompt.prompt_body}
                    </p>
                  )}

                  <div>
                    <div className="text-xs font-semibold text-slate-600">
                      Required Keywords (must use both):
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {prompt.keywords.map((kw) => {
                        const used = hasKeywordMatch(responseText, kw);
                        return (
                          <span
                            key={kw}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold transition ${
                              used
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-sky-200 bg-sky-50 text-sky-900"
                            }`}
                          >
                            {used && <Check className="h-4 w-4" />}
                            {kw}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Part 2: Incoming Email Card */}
              {prompt.part === 2 && prompt.prompt_body && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Incoming E-mail
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800">
                    {prompt.prompt_body}
                  </pre>
                </div>
              )}

              {/* Part 3: Essay Prompt Card */}
              {prompt.part === 3 && prompt.prompt_body && (
                <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/50 p-4">
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">
                    Essay Prompt
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed font-medium text-slate-900">
                    {prompt.prompt_body}
                  </p>
                </div>
              )}

              {/* Interactive Directions Checklist (Part 2 & Part 3) */}
              {prompt.directions.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  <div className="text-xs font-bold text-slate-700">
                    Task Checklist (tick as you cover each point):
                  </div>
                  {prompt.directions.map((dir, idx) => {
                    const key = `dir_${idx}`;
                    const checked = Boolean(checkedDirections[key]);
                    return (
                      <label
                        key={key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          checked
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setCheckedDirections((prev) => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                          className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
                        />
                        <span>{dir}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Structure & Formula Quick Reference */}
            {structureGuide && (
              <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
                <button
                  type="button"
                  onClick={() => setShowStructure((s) => !s)}
                  className="flex w-full items-center justify-between text-left text-xs font-bold text-indigo-900"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookMarked className="h-4 w-4 text-indigo-600" />
                    Structure & Frames ({structureGuide.label})
                  </span>
                  <span className="text-indigo-700">
                    {showStructure ? "Hide" : "Show"}
                  </span>
                </button>
                {showStructure && (
                  <div className="mt-3 space-y-2.5 text-xs">
                    {structureGuide.structures.map((st) => (
                      <div
                        key={st.step}
                        className="rounded-xl border border-indigo-100 bg-white p-2.5"
                      >
                        <div className="font-bold text-slate-800">
                          {st.step}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-indigo-800">
                          {st.formula}
                        </div>
                      </div>
                    ))}
                    <div className="rounded-xl bg-white p-2.5">
                      <div className="font-bold text-slate-700">
                        Useful Frames
                      </div>
                      <ul className="mt-1 space-y-1 text-[11px] text-slate-600">
                        {structureGuide.usefulPhrases.map((phrase) => (
                          <li key={phrase}>• {phrase}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Writing Tips */}
            {prompt.tips && (
              <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <button
                  type="button"
                  onClick={() => setShowTips((s) => !s)}
                  className="flex w-full items-center justify-between text-left text-xs font-bold text-amber-900"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4 text-amber-600" />
                    Strategy Tip
                  </span>
                  <span>{showTips ? "Hide" : "Show"}</span>
                </button>
                {showTips && (
                  <p className="mt-2 text-xs leading-relaxed text-amber-950">
                    {prompt.tips}
                  </p>
                )}
              </section>
            )}

            {/* Model Sample Answer */}
            {prompt.sample_answer && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <button
                  type="button"
                  onClick={() => setShowSample((s) => !s)}
                  className="flex w-full items-center justify-between text-left text-xs font-bold text-slate-800"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    Model High-Scoring Answer
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600">
                    {showSample ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Reveal
                      </>
                    )}
                  </span>
                </button>
                {showSample && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {prompt.sample_answer}
                    <div className="mt-2 border-t border-slate-200 pt-2 text-[11px] font-semibold text-slate-500">
                      Sample word count: {countWords(prompt.sample_answer)}{" "}
                      words
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* RIGHT: Writing Editor + Auto-Checks + Rubric + Submit */}
          <div className="space-y-4 lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Your Response
                </h2>
                <div className="flex items-center gap-3 text-xs">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      prompt.min_words > 0 && wordCount >= prompt.min_words
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {wordCount}
                    {prompt.min_words > 0 ? ` / ${prompt.min_words}+` : ""}{" "}
                    words
                  </span>
                  {prompt.part > 1 && (
                    <span className="text-slate-500">
                      {paragraphCount}{" "}
                      {paragraphCount === 1 ? "paragraph" : "paragraphs"}
                    </span>
                  )}
                </div>
              </div>

              <textarea
                rows={prompt.part === 1 ? 4 : prompt.part === 2 ? 11 : 16}
                value={responseText}
                onChange={(e) => {
                  setResponseText(e.target.value);
                  if (!timerRunning && elapsedSeconds === 0 && e.target.value.length === 1) {
                    setTimerRunning(true);
                  }
                }}
                placeholder={placeholderText}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />

              {/* Live Auto-Checks */}
              <div className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div className="text-xs font-bold text-slate-700">
                  Live Quality Checks
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {autoChecks.map((chk) => (
                    <div
                      key={chk.id}
                      title={chk.hint}
                      className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                        chk.passed
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-white text-slate-600"
                      }`}
                    >
                      {chk.passed ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                      <div>
                        <div className="font-semibold">{chk.label}</div>
                        {!chk.passed && responseText.trim().length > 0 && (
                          <div className="text-[11px] text-slate-500">
                            {chk.hint}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Self-Score + Rubric Drawer */}
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Self-Score (optional):
                    </span>
                    {Array.from(
                      { length: partMeta.maxScore + 1 },
                      (_, i) => i
                    ).map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() =>
                          setSelfScore(selfScore === score ? null : score)
                        }
                        className={`h-7 w-7 rounded-lg text-xs font-bold transition ${
                          selfScore === score
                            ? "bg-indigo-600 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                    <span className="text-xs text-slate-400">
                      / {partMeta.maxScore}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowRubric((r) => !r)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    {showRubric ? "Hide ETS Rubric" : "View ETS Rubric"}
                  </button>
                </div>

                {showRubric && (
                  <div className="mt-2 space-y-1.5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs">
                    {partMeta.rubric.map((r) => (
                      <div key={r.score} className="flex gap-2">
                        <span className="shrink-0 font-bold text-indigo-800">
                          {r.label}:
                        </span>
                        <span className="text-slate-700">{r.detail}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {statusMsg && (
                <div
                  className={`mt-4 rounded-xl px-3 py-2 text-xs font-medium ${
                    statusMsg.type === "ok"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setResponseText("");
                    setSelfScore(null);
                    setStatusMsg(null);
                  }}
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Clear Draft
                </button>
                <button
                  type="submit"
                  disabled={submitting || !responseText.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Saving..." : "Save Submission"}
                </button>
              </div>
            </form>

            {/* Submissions & Group Peer Review Section */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Submissions & Peer Review
                  </h2>
                </div>

                <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSubTab("mine")}
                    className={`rounded-lg px-3 py-1 transition ${
                      subTab === "mine"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    My Submissions ({mySubmissions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab("group")}
                    className={`rounded-lg px-3 py-1 transition ${
                      subTab === "group"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    All Group ({submissions.length})
                  </button>
                </div>
              </div>

              {visibleSubmissions.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                  {subTab === "mine"
                    ? "You haven't submitted a response for this prompt yet. Write your draft above and click Save Submission!"
                    : "No group submissions yet. Be the first to submit so your study squad can review it!"}
                </p>
              ) : (
                <div className="space-y-4">
                  {visibleSubmissions.map((sub) => {
                    const isOwner = sub.user_id === user.id;
                    const avgPeer =
                      sub.reviews.length > 0
                        ? (
                            sub.reviews.reduce((a, b) => a + b.score, 0) /
                            sub.reviews.length
                          ).toFixed(1)
                        : null;

                    return (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {sub.display_name}
                            </span>
                            <span className="text-slate-500">
                              @{sub.username} · {sub.word_count} words
                              {sub.duration_seconds > 0
                                ? ` · ${formatClock(sub.duration_seconds)}`
                                : ""}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {sub.self_score !== null && (
                              <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                                Self: {sub.self_score}/{partMeta.maxScore}
                              </span>
                            )}
                            {avgPeer && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                                <Star className="h-3 w-3" /> Peer: {avgPeer}/
                                {partMeta.maxScore}
                              </span>
                            )}
                            {(isOwner || user.role === "admin") && (
                              <button
                                type="button"
                                onClick={() => handleDeleteSubmission(sub.id)}
                                className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                title="Delete submission"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="mt-2.5 whitespace-pre-wrap rounded-lg bg-white p-3 text-sm leading-relaxed text-slate-800">
                          {sub.response_text}
                        </p>

                        {/* Quick self-score buttons for owner */}
                        {isOwner && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                            <span>Update self-score:</span>
                            {Array.from(
                              { length: partMeta.maxScore + 1 },
                              (_, i) => i
                            ).map((sc) => (
                              <button
                                key={sc}
                                type="button"
                                onClick={() =>
                                  handleUpdateSelfScore(sub.id, sc)
                                }
                                className={`rounded px-1.5 py-0.5 font-bold ${
                                  sub.self_score === sc
                                    ? "bg-indigo-600 text-white"
                                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                                }`}
                              >
                                {sc}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Existing Peer Reviews */}
                        {sub.reviews.length > 0 && (
                          <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                            {sub.reviews.map((rev) => (
                              <div
                                key={rev.id}
                                className="rounded-lg bg-white px-3 py-2 text-xs"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-slate-800">
                                    {rev.reviewer_name}{" "}
                                    <span className="font-normal text-slate-400">
                                      (@{rev.reviewer_username})
                                    </span>
                                  </span>
                                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                                    {rev.score}/{partMeta.maxScore}
                                  </span>
                                </div>
                                <p className="mt-1 text-slate-600">
                                  {rev.feedback}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Add Peer Review Toggle / Form */}
                        <div className="mt-3">
                          {activeReviewSubId === sub.id ? (
                            <form
                              onSubmit={(e) => handleSubmitReview(e, sub.id)}
                              className="space-y-2 rounded-lg border border-indigo-200 bg-white p-3"
                            >
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-slate-700">
                                  Score (0–{partMeta.maxScore}):
                                </span>
                                {Array.from(
                                  { length: partMeta.maxScore + 1 },
                                  (_, i) => i
                                ).map((sc) => (
                                  <button
                                    key={sc}
                                    type="button"
                                    onClick={() => setReviewScore(sc)}
                                    className={`h-6 w-6 rounded font-bold ${
                                      reviewScore === sc
                                        ? "bg-emerald-600 text-white"
                                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                    }`}
                                  >
                                    {sc}
                                  </button>
                                ))}
                              </div>
                              <textarea
                                rows={2}
                                value={reviewFeedback}
                                onChange={(e) =>
                                  setReviewFeedback(e.target.value)
                                }
                                placeholder="Give grammar, vocabulary, or organization feedback..."
                                className="w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-indigo-500 focus:outline-none"
                              />
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveReviewSubId(null)}
                                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={
                                    savingReview || !reviewFeedback.trim()
                                  }
                                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  {savingReview ? "Posting..." : "Post Review"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveReviewSubId(sub.id);
                                setReviewFeedback("");
                              }}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                            >
                              <MessageSquarePlus className="h-3.5 w-3.5" /> Add
                              Peer Review / Feedback
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
