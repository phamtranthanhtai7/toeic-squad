"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, CheckCircle2, XCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { QuestionComments } from "@/components/QuestionComments";
import type { User } from "@/lib/types";

interface MistakeItem {
  id: number;
  set_id: number;
  set_title: string;
  part: number;
  prompt: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation: string;
  wrong_count: number;
  is_bookmarked: number;
}

export default function MistakesPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<MistakeItem[]>([]);
  const [partFilter, setPartFilter] = useState<number | "all">("all");
  const [retrySelection, setRetrySelection] = useState<
    Record<number, "A" | "B" | "C" | "D">
  >({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/mistakes").then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        return r.json();
      }),
    ])
      .then(([meData, mistakesData]) => {
        if (meData?.user) setUser(meData.user);
        if (mistakesData?.items) setItems(mistakesData.items);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleRetry(item: MistakeItem, option: "A" | "B" | "C" | "D") {
    if (retrySelection[item.id]) return;
    setRetrySelection((prev) => ({ ...prev, [item.id]: option }));
    await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers: [{ questionId: item.id, selectedOption: option }],
      }),
    });
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading mistake bank...
      </div>
    );
  }

  const filtered =
    partFilter === "all" ? items : items.filter((i) => i.part === partFilter);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <Navbar user={user} />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mistake Bank &amp; Bookmarks
            </h1>
            <p className="text-sm text-slate-500">
              Retry questions you previously missed or bookmarked during practice.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200 text-xs font-semibold">
            <button
              onClick={() => setPartFilter("all")}
              className={`rounded-lg px-2.5 py-1 ${
                partFilter === "all"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All
            </button>
            {[1, 2, 3, 4, 5, 6, 7].map((p) => (
              <button
                key={p}
                onClick={() => setPartFilter(p)}
                className={`rounded-lg px-2.5 py-1 ${
                  partFilter === p
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                P{p}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No missed or bookmarked questions here yet.
            <div className="mt-3">
              <Link
                href="/practice"
                className="inline-block rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Go to Practice Sets →
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const picked = retrySelection[item.id];
              const options: Array<{ key: "A" | "B" | "C" | "D"; text: string }> = [
                { key: "A", text: item.option_a },
                { key: "B", text: item.option_b },
                { key: "C", text: item.option_c },
                ...(item.option_d
                  ? [{ key: "D" as const, text: item.option_d }]
                  : []),
              ];

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                        Part {item.part}
                      </span>
                      <Link
                        href={`/practice/${item.set_id}`}
                        className="text-slate-500 hover:text-indigo-600"
                      >
                        {item.set_title}
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      {Number(item.wrong_count) > 0 && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                          Missed {item.wrong_count}×
                        </span>
                      )}
                      {Boolean(item.is_bookmarked) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          <Bookmark className="h-3 w-3" fill="currentColor" />
                          Saved
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-2 text-base font-medium text-slate-900">
                    {item.prompt}
                  </p>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {options.map((opt) => {
                      const isPicked = picked === opt.key;
                      const isRight = opt.key === item.correct_option;
                      let style =
                        "border-slate-200 bg-white text-slate-800 hover:border-indigo-300";
                      if (picked && isRight) {
                        style =
                          "border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold";
                      } else if (picked && isPicked && !isRight) {
                        style = "border-rose-400 bg-rose-50 text-rose-900";
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleRetry(item, opt.key)}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${style}`}
                        >
                          <span>
                            <strong className="mr-2">{opt.key}.</strong>
                            {opt.text}
                          </span>
                          {picked && isRight && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          )}
                          {picked && isPicked && !isRight && (
                            <XCircle className="h-4 w-4 text-rose-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {picked && (
                    <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <strong className="text-slate-900">
                        Answer: {item.correct_option}
                      </strong>
                      {item.explanation && (
                        <p className="mt-1">{item.explanation}</p>
                      )}
                    </div>
                  )}

                  {picked && <QuestionComments questionId={item.id} />}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
