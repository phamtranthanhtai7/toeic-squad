"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CloudUpload,
  Copy,
  Database,
  FileJson,
  HardDrive,
  PenTool,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { PracticeSetSummary, User, WritingPrompt } from "@/lib/types";
import { getSubTypeLabel } from "@/lib/writing";

interface MemberRow {
  id: number;
  username: string;
  email: string;
  display_name: string;
  role: "admin" | "member";
  target_score: number;
  created_at: string;
  total_attempts: number;
}

const SAMPLE_SET_JSON = JSON.stringify(
  {
    title: "Part 3 Listening — Hotel Reservation Drill",
    description: "Paste your uploaded Cloudflare R2 MP3 URL into audio_url below.",
    section: "listening",
    parts: "3",
    time_limit_minutes: 6,
    passages: [
      {
        part: 3,
        title: "Conversation at Grand Harbor Hotel",
        content: "Listen to the conversation and answer questions 1–2.",
        audio_url: "",
        image_url: null,
        transcript:
          "Receptionist: Good afternoon, Grand Harbor Hotel.\nGuest: Hello, I'd like to extend my stay by two nights.\nReceptionist: Certainly, let me check availability for the executive suite.",
      },
    ],
    questions: [
      {
        part: 3,
        question_number: 1,
        passage_index: 0,
        prompt: "What does the guest want to do?",
        option_a: "Cancel a reservation",
        option_b: "Stay for two additional nights",
        option_c: "Request airport pickup",
        option_d: "Change the payment method",
        correct_option: "B",
        explanation:
          "The guest explicitly asks to extend their stay by two nights.",
      },
    ],
  },
  null,
  2
);

const SAMPLE_WRITING_TEMPLATES = {
  part1: JSON.stringify(
    {
      part: 1,
      sub_type: "conjunction",
      title: "Part 1 (Conjunction Clause) — Warehouse Inventory Check",
      instructions:
        "Write ONE grammatically correct sentence based on the picture using BOTH given words.",
      prompt_body:
        "Scene: A warehouse worker scans barcodes on boxes while holding a clipboard.",
      keywords: ["while", "check"],
      image_url: "",
      time_limit_minutes: 2,
      min_words: 5,
      sample_answer:
        "A worker is scanning boxes while checking the inventory list in the warehouse.",
      tips: "Upload a photo in section 1 above and paste its public URL into image_url.",
    },
    null,
    2
  ),
  part2: JSON.stringify(
    {
      part: 2,
      sub_type: "inquiry",
      title: "Part 2 (Information Inquiry) — Office Space Rental",
      instructions:
        "Respond to the e-mail as a business owner. Ask TWO questions, give ONE piece of information, and make ONE request.",
      prompt_body:
        "From: Leasing Office <leasing@metroplaza.com>\nSubject: Available Office Suites\n\nThank you for your interest in Metro Plaza. We have several flexible suites available starting next month. Please reply with any questions.",
      directions: [
        "Ask TWO questions about rent or amenities",
        "Give ONE piece of information about your team size",
        "Make ONE request to schedule a tour",
      ],
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer:
        "Dear Leasing Team,\n\nThank you for reaching out. Our software team currently has 12 employees looking for a quiet workspace.\n\nCould you let me know the monthly rent and whether high-speed internet is included? Could we also schedule a tour this Thursday afternoon?\n\nBest regards,\nAlex",
      tips: "Cover every direction clearly in 3 concise paragraphs.",
    },
    null,
    2
  ),
  part3: JSON.stringify(
    {
      part: 3,
      sub_type: "agree_disagree",
      title: "Part 3 (Agree / Disagree) — Four-Day Workweek",
      instructions:
        "Write an opinion essay of at least 300 words within 30 minutes.",
      prompt_body:
        'Do you agree or disagree with the following statement?\n\n"Companies should adopt a four-day workweek to improve employee well-being and performance."\n\nUse specific reasons and examples to support your opinion.',
      directions: [
        "State a clear opinion in the introduction",
        "Provide 2–3 body paragraphs with specific examples",
        "Write a clear conclusion (~300+ words)",
      ],
      time_limit_minutes: 30,
      min_words: 300,
      sample_answer: "",
      tips: "Include a brief counter-argument paragraph before your conclusion for a higher score.",
    },
    null,
    2
  ),
};

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [sets, setSets] = useState<PracticeSetSummary[]>([]);
  const [writingPrompts, setWritingPrompts] = useState<WritingPrompt[]>([]);
  const [inviteCode, setInviteCode] = useState("");
  const [storage, setStorage] = useState({ database: "", media: "" });
  const [loading, setLoading] = useState(true);

  // R2 Media upload state
  const [mediaFolder, setMediaFolder] = useState<"audio" | "images">("audio");
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [copied, setCopied] = useState(false);

  // JSON Set import state
  const [jsonText, setJsonText] = useState(SAMPLE_SET_JSON);
  const [importStatus, setImportStatus] = useState<{
    type: "ok" | "error";
    msg: string;
  } | null>(null);
  const [importing, setImporting] = useState(false);

  // Writing Prompt JSON import state
  const [writingJsonText, setWritingJsonText] = useState(
    SAMPLE_WRITING_TEMPLATES.part1
  );
  const [writingImportStatus, setWritingImportStatus] = useState<{
    type: "ok" | "error";
    msg: string;
  } | null>(null);
  const [importingWriting, setImportingWriting] = useState(false);

  async function refreshAll() {
    const [memRes, setsRes, writingRes] = await Promise.all([
      fetch("/api/admin/members"),
      fetch("/api/sets"),
      fetch("/api/writing"),
    ]);
    if (memRes.ok) {
      const mData = await memRes.json();
      setMembers(mData.members ?? []);
      setInviteCode(mData.inviteCode ?? "");
      setStorage(mData.storage ?? { database: "", media: "" });
    }
    if (setsRes.ok) {
      const sData = await setsRes.json();
      setSets(sData.sets ?? []);
    }
    if (writingRes.ok) {
      const wData = await writingRes.json();
      setWritingPrompts(wData.prompts ?? []);
    }
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(async (data: { user: User | null }) => {
        if (!data.user) {
          router.replace("/login");
          return;
        }
        if (data.user.role !== "admin") {
          router.replace("/");
          return;
        }
        setUser(data.user);
        await refreshAll();
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    setUploadedUrl("");

    try {
      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          folder: mediaFolder,
        }),
      });
      const presign = (await presignRes.json()) as {
        mode?: "r2" | "local";
        uploadUrl?: string;
        publicUrl?: string;
        error?: string;
      };
      if (!presignRes.ok || !presign.uploadUrl) {
        setUploadError(presign.error || "Failed to initiate upload.");
        return;
      }

      if (presign.mode === "r2") {
        // Direct browser -> Cloudflare R2 upload (bypasses Vercel 4.5MB limit!)
        const putRes = await fetch(presign.uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
          },
          body: file,
        });
        if (!putRes.ok) {
          setUploadError(
            "Direct upload to R2 failed. Check your R2 bucket CORS rules."
          );
          return;
        }
        setUploadedUrl(presign.publicUrl || "");
      } else {
        // Local dev fallback
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", mediaFolder);
        const localRes = await fetch("/api/uploads/local", {
          method: "POST",
          body: formData,
        });
        const localData = (await localRes.json()) as {
          publicUrl?: string;
          error?: string;
        };
        if (!localRes.ok) {
          setUploadError(localData.error || "Local upload failed.");
          return;
        }
        setUploadedUrl(localData.publicUrl || "");
      }
    } catch {
      setUploadError("Upload failed. Check console or R2 CORS settings.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleImportSet(e: React.FormEvent) {
    e.preventDefault();
    setImportStatus(null);
    setImporting(true);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        setImportStatus({ type: "error", msg: "Invalid JSON syntax." });
        return;
      }

      const res = await fetch("/api/sets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        questionCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setImportStatus({
          type: "error",
          msg: data.error || "Import failed.",
        });
        return;
      }
      setImportStatus({
        type: "ok",
        msg: `Imported set with ${data.questionCount} questions!`,
      });
      await refreshAll();
    } finally {
      setImporting(false);
    }
  }

  async function handleDeleteSet(setId: number) {
    if (!confirm("Delete this practice set and all its questions?")) return;
    await fetch(`/api/sets/${setId}`, { method: "DELETE" });
    await refreshAll();
  }

  async function handleImportWriting(e: React.FormEvent) {
    e.preventDefault();
    setWritingImportStatus(null);
    setImportingWriting(true);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(writingJsonText);
      } catch {
        setWritingImportStatus({
          type: "error",
          msg: "Invalid JSON syntax.",
        });
        return;
      }

      const res = await fetch("/api/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        count?: number;
        error?: string;
      };
      if (!res.ok) {
        setWritingImportStatus({
          type: "error",
          msg: data.error || "Import failed.",
        });
        return;
      }
      setWritingImportStatus({
        type: "ok",
        msg: `Imported ${data.count} TOEIC Writing prompt(s)!`,
      });
      await refreshAll();
    } finally {
      setImportingWriting(false);
    }
  }

  async function handleDeleteWritingPrompt(promptId: number) {
    if (!confirm("Delete this writing prompt and all its submissions?")) return;
    await fetch(`/api/writing/${promptId}`, { method: "DELETE" });
    await refreshAll();
  }

  async function handleToggleRole(member: MemberRow) {
    const nextRole = member.role === "admin" ? "member" : "admin";
    const res = await fetch("/api/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: member.id, role: nextRole }),
    });
    if (res.ok) {
      await refreshAll();
    }
  }

  function copyUrl() {
    if (!uploadedUrl) return;
    navigator.clipboard.writeText(uploadedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading admin studio...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Admin Studio
            </h1>
            <p className="text-sm text-slate-500">
              Upload TOEIC audio/images to Cloudflare R2, import question sets
              into D1, and manage your study group.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700">
              <Database className="h-3.5 w-3.5 text-indigo-600" />
              DB: {storage.database}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700">
              <HardDrive className="h-3.5 w-3.5 text-amber-600" />
              Media: {storage.media}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cloudflare R2 Media Uploader */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <CloudUpload className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                1. Upload Listening Audio / Part 1 Images (R2)
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Uses presigned PUT URLs to upload directly from your browser to
              Cloudflare R2 (supports large MP3s over Vercel&apos;s 4.5MB limit).
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <select
                value={mediaFolder}
                onChange={(e) =>
                  setMediaFolder(e.target.value as "audio" | "images")
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
              >
                <option value="audio">Audio (MP3 / WAV / M4A)</option>
                <option value="images">Images (Part 1 PNG / JPG)</option>
              </select>

              <label className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
                {uploading ? "Uploading..." : "Choose File & Upload"}
                <input
                  type="file"
                  accept={mediaFolder === "audio" ? "audio/*" : "image/*"}
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadError && (
              <div className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {uploadError}
              </div>
            )}

            {uploadedUrl && (
              <div className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs text-emerald-900">
                    {uploadedUrl}
                  </span>
                  <button
                    type="button"
                    onClick={copyUrl}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy URL
                      </>
                    )}
                  </button>
                </div>
                {mediaFolder === "audio" ? (
                  <audio controls src={uploadedUrl} className="w-full" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={uploadedUrl}
                    alt="Uploaded preview"
                    className="max-h-40 rounded-lg object-contain"
                  />
                )}
              </div>
            )}
          </section>

          {/* Group Invite Code + Members */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Study Group Members ({members.length})
                </h2>
              </div>
              <div className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs text-indigo-800">
                Invite Code: <strong className="font-mono">{inviteCode}</strong>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {m.display_name}{" "}
                      <span className="font-normal text-slate-500">
                        (@{m.username})
                      </span>
                    </div>
                    <div className="text-slate-500">
                      {m.email} · {m.total_attempts} answers · Goal{" "}
                      {m.target_score}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={m.id === user.id}
                    onClick={() => handleToggleRole(m)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
                      m.role === "admin"
                        ? "bg-indigo-100 text-indigo-700"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                    } disabled:opacity-60`}
                  >
                    <Shield className="h-3 w-3" /> {m.role}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* JSON Practice Set Importer */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileJson className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                2. Import TOEIC Practice Set (JSON → Cloudflare D1)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setJsonText(SAMPLE_SET_JSON)}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Reset Sample Template
            </button>
          </div>

          <form onSubmit={handleImportSet} className="space-y-3">
            <textarea
              rows={14}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            />

            {importStatus && (
              <div
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  importStatus.type === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {importStatus.msg}
              </div>
            )}

            <button
              type="submit"
              disabled={importing}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {importing ? "Importing into D1..." : "Import Practice Set"}
            </button>
          </form>
        </section>

        {/* Existing Sets */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Existing Practice Sets ({sets.length})
          </h2>
          <div className="divide-y divide-slate-100 text-sm">
            {sets.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <div className="font-semibold text-slate-900">{s.title}</div>
                  <div className="text-xs text-slate-500">
                    {s.section.toUpperCase()} · Part {s.parts} ·{" "}
                    {s.question_count} questions · {s.time_limit_minutes}m
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSet(s.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* TOEIC Writing Prompt Importer */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PenTool className="h-5 w-5 text-violet-600" />
              <h2 className="text-base font-bold text-slate-900">
                3. Import TOEIC Writing Prompts (Part 1–3 JSON)
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setWritingJsonText(SAMPLE_WRITING_TEMPLATES.part1)
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Part 1 Template
              </button>
              <button
                type="button"
                onClick={() =>
                  setWritingJsonText(SAMPLE_WRITING_TEMPLATES.part2)
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Part 2 Template
              </button>
              <button
                type="button"
                onClick={() =>
                  setWritingJsonText(SAMPLE_WRITING_TEMPLATES.part3)
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Part 3 Template
              </button>
            </div>
          </div>

          <p className="mb-3 text-xs text-slate-500">
            Accepts a single prompt object or a JSON array of prompts. Valid{" "}
            <code>sub_type</code> values — Part 1:{" "}
            <code>noun_verb</code>, <code>prep_adverb</code>,{" "}
            <code>adj_noun</code>, <code>conjunction</code> · Part 2:{" "}
            <code>inquiry</code>, <code>request_order</code>,{" "}
            <code>complaint_solution</code>, <code>invitation_event</code>,{" "}
            <code>feedback_application</code> · Part 3:{" "}
            <code>agree_disagree</code>, <code>preference_choice</code>,{" "}
            <code>advantages_disadvantages</code>, <code>open_opinion</code>.
          </p>

          <form onSubmit={handleImportWriting} className="space-y-3">
            <textarea
              rows={12}
              value={writingJsonText}
              onChange={(e) => setWritingJsonText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
            />

            {writingImportStatus && (
              <div
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  writingImportStatus.type === "ok"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {writingImportStatus.msg}
              </div>
            )}

            <button
              type="submit"
              disabled={importingWriting}
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
            >
              {importingWriting ? "Importing..." : "Import Writing Prompt(s)"}
            </button>
          </form>
        </section>

        {/* Existing Writing Prompts */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Existing TOEIC Writing Prompts ({writingPrompts.length})
          </h2>
          <div className="divide-y divide-slate-100 text-sm">
            {writingPrompts.map((wp) => (
              <div
                key={wp.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <div className="font-semibold text-slate-900">{wp.title}</div>
                  <div className="text-xs text-slate-500">
                    PART {wp.part} · {getSubTypeLabel(wp.part, wp.sub_type)} ·{" "}
                    {wp.time_limit_minutes}m ·{" "}
                    {wp.group_submission_count ?? 0} submissions
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteWritingPrompt(wp.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
