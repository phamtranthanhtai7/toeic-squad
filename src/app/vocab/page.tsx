"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Plus,
  RotateCw,
  Search,
  Volume2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { User, VocabCard } from "@/lib/types";

export default function VocabPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"review" | "deck">("review");

  // Flashcard state
  const [flipped, setFlipped] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  // Deck search + add modal
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [newPhonetic, setNewPhonetic] = useState("");
  const [newPos, setNewPos] = useState("noun");
  const [newCategory, setNewCategory] = useState("Business");
  const [newMeaning, setNewMeaning] = useState("");
  const [newExample, setNewExample] = useState("");
  const [addError, setAddError] = useState("");
  const [adding, setAdding] = useState(false);

  async function loadVocab() {
    const res = await fetch("/api/vocab");
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    const data = (await res.json()) as { cards?: VocabCard[] };
    setCards(data.cards ?? []);
  }

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/vocab").then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        return r.json();
      }),
    ])
      .then(([meData, vocabData]) => {
        if (meData?.user) setUser(meData.user);
        if (vocabData?.cards) setCards(vocabData.cards);
      })
      .finally(() => setLoading(false));
  }, [router]);

  function speakWord(card: VocabCard) {
    if (card.audio_url) {
      const audio = new Audio(card.audio_url);
      audio.play().catch(() => {});
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(card.word);
      u.lang = "en-US";
      window.speechSynthesis.speak(u);
    }
  }

  async function handleRate(cardId: number, rating: 0 | 1 | 2 | 3) {
    setSubmittingRating(true);
    try {
      await fetch("/api/vocab/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId, rating }),
      });
      setFlipped(false);
      await loadVocab();
    } finally {
      setSubmittingRating(false);
    }
  }

  async function handleAddWord(e: React.FormEvent) {
    e.preventDefault();
    setAddError("");
    setAdding(true);
    try {
      const res = await fetch("/api/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: newWord,
          phonetic: newPhonetic,
          partOfSpeech: newPos,
          category: newCategory,
          meaning: newMeaning,
          example: newExample,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAddError(data.error || "Could not add word.");
        return;
      }
      setNewWord("");
      setNewPhonetic("");
      setNewMeaning("");
      setNewExample("");
      setShowAdd(false);
      await loadVocab();
    } finally {
      setAdding(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading vocabulary deck...
      </div>
    );
  }

  const dueCards = cards.filter((c) => c.is_due);
  const currentCard = dueCards[0] ?? null;
  const filteredDeck = cards.filter(
    (c) =>
      c.word.toLowerCase().includes(search.toLowerCase()) ||
      c.meaning.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={user} />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Group TOEIC Vocabulary
            </h1>
            <p className="text-sm text-slate-500">
              Shared group deck · Individual SM-2 spaced repetition schedule
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200 text-xs font-semibold">
              <button
                onClick={() => setTab("review")}
                className={`rounded-lg px-3 py-1.5 ${
                  tab === "review"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Review ({dueCards.length})
              </button>
              <button
                onClick={() => setTab("deck")}
                className={`rounded-lg px-3 py-1.5 ${
                  tab === "deck"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                All Words ({cards.length})
              </button>
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" /> Add Word
            </button>
          </div>
        </div>

        {/* Review Tab */}
        {tab === "review" && (
          <div className="mx-auto max-w-xl">
            {!currentCard ? (
              <div className="rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-xs">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  All caught up for today!
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  You&apos;ve reviewed all due TOEIC cards. Browse the full deck
                  or add new words from your recent practice tests.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                    {currentCard.category}
                  </span>
                  <span>{dueCards.length} left due</span>
                </div>

                <div className="my-8 text-center">
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                    {currentCard.word}
                  </h2>
                  <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-500">
                    {currentCard.phonetic && (
                      <span className="font-mono">{currentCard.phonetic}</span>
                    )}
                    <span className="italic">({currentCard.part_of_speech})</span>
                    <button
                      type="button"
                      onClick={() => speakWord(currentCard)}
                      className="rounded-full bg-indigo-50 p-1.5 text-indigo-600 hover:bg-indigo-100"
                      title="Pronounce"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {!flipped ? (
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <RotateCw className="h-4 w-4" /> Show Meaning & Example
                  </button>
                ) : (
                  <div className="space-y-5">
                    <div className="rounded-xl bg-slate-50 p-4 text-center">
                      <p className="text-base font-semibold text-slate-900">
                        {currentCard.meaning}
                      </p>
                      {currentCard.example && (
                        <p className="mt-2 text-sm italic text-slate-600">
                          &ldquo;{currentCard.example}&rdquo;
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="mb-2 text-center text-xs font-medium text-slate-500">
                        How well did you remember this word?
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        <button
                          disabled={submittingRating}
                          onClick={() => handleRate(currentCard.id, 0)}
                          className="rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          Again
                          <span className="block text-[10px] font-normal">
                            10 min
                          </span>
                        </button>
                        <button
                          disabled={submittingRating}
                          onClick={() => handleRate(currentCard.id, 1)}
                          className="rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                        >
                          Hard
                          <span className="block text-[10px] font-normal">
                            Soon
                          </span>
                        </button>
                        <button
                          disabled={submittingRating}
                          onClick={() => handleRate(currentCard.id, 2)}
                          className="rounded-xl border border-indigo-200 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          Good
                          <span className="block text-[10px] font-normal">
                            Normal
                          </span>
                        </button>
                        <button
                          disabled={submittingRating}
                          onClick={() => handleRate(currentCard.id, 3)}
                          className="rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          Easy
                          <span className="block text-[10px] font-normal">
                            Longer
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Full Shared Deck Tab */}
        {tab === "deck" && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search words, meanings, or categories..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredDeck.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {c.word}
                        </h3>
                        <span className="text-xs italic text-slate-500">
                          {c.part_of_speech}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakWord(c)}
                          className="text-indigo-600 hover:text-indigo-800"
                          title="Pronounce"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {c.phonetic && (
                        <p className="font-mono text-xs text-slate-400">
                          {c.phonetic}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {c.category}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{c.meaning}</p>
                  {c.example && (
                    <p className="mt-1.5 text-xs italic text-slate-500">
                      &ldquo;{c.example}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Word Modal */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Add TOEIC Word to Group Deck
                </h2>
                <button
                  onClick={() => setShowAdd(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {addError && (
                <div className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {addError}
                </div>
              )}

              <form onSubmit={handleAddWord} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Word *
                    </label>
                    <input
                      required
                      value={newWord}
                      onChange={(e) => setNewWord(e.target.value)}
                      placeholder="e.g. allocate"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Phonetic
                    </label>
                    <input
                      value={newPhonetic}
                      onChange={(e) => setNewPhonetic(e.target.value)}
                      placeholder="/ˈæl.ə.keɪt/"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Part of Speech
                    </label>
                    <select
                      value={newPos}
                      onChange={(e) => setNewPos(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="noun">noun</option>
                      <option value="verb">verb</option>
                      <option value="adjective">adjective</option>
                      <option value="adverb">adverb</option>
                      <option value="phrase">phrase</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Category
                    </label>
                    <input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Finance, HR, Travel..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Meaning *
                  </label>
                  <input
                    required
                    value={newMeaning}
                    onChange={(e) => setNewMeaning(e.target.value)}
                    placeholder="To distribute resources or budget for a specific purpose."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    TOEIC Example Sentence
                  </label>
                  <textarea
                    rows={2}
                    value={newExample}
                    onChange={(e) => setNewExample(e.target.value)}
                    placeholder="Management decided to allocate extra funds to the R&D team."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={adding}
                  className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {adding ? "Saving..." : "Save to Shared Deck"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
