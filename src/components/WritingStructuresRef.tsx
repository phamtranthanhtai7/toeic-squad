"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  Layers,
  Mail,
  Sparkles,
} from "lucide-react";
import type { WritingPart } from "@/lib/types";
import { WRITING_PARTS } from "@/lib/writing";
import {
  PART_REFERENCE_OVERVIEWS,
  WRITING_SUBTYPE_GUIDES,
} from "@/lib/writing-structures";

interface WritingStructuresRefProps {
  onPracticeType?: (part: WritingPart, subType: string) => void;
}

export function WritingStructuresRef({
  onPracticeType,
}: WritingStructuresRefProps) {
  const [selectedPart, setSelectedPart] = useState<"all" | WritingPart>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function handleCopy(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  }

  const visibleParts: WritingPart[] =
    selectedPart === "all" ? [1, 2, 3] : [selectedPart];

  return (
    <div className="space-y-6">
      {/* Intro & Part Selector */}
      <section className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
              <BookMarked className="h-3.5 w-3.5" /> Complete TOEIC Writing
              Cheat Sheet
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-slate-900">
              Structures, Formulas & Templates by Part and Type
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              All 3 parts · 13 question sub-types · copyable sentence frames,
              email direction phrases, and 300+ word essay blueprints.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-1 shadow-xs ring-1 ring-slate-200">
            <button
              type="button"
              onClick={() => setSelectedPart("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedPart === "all"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All Parts (13)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPart(1)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedPart === 1
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Part 1 (4)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPart(2)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedPart === 2
                  ? "bg-amber-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Part 2 (5)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPart(3)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedPart === 3
                  ? "bg-violet-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Part 3 (4)
            </button>
          </div>
        </div>
      </section>

      {/* Sections per Part */}
      {visibleParts.map((partNum) => {
        const meta = WRITING_PARTS[partNum];
        const overview = PART_REFERENCE_OVERVIEWS[partNum];
        const guides = WRITING_SUBTYPE_GUIDES.filter((g) => g.part === partNum);

        const Icon =
          partNum === 1 ? ImageIcon : partNum === 2 ? Mail : FileText;
        const badgeStyles =
          partNum === 1
            ? "bg-sky-100 text-sky-800 border-sky-200"
            : partNum === 2
              ? "bg-amber-100 text-amber-800 border-amber-200"
              : "bg-violet-100 text-violet-800 border-violet-200";
        const borderAccent =
          partNum === 1
            ? "border-sky-200"
            : partNum === 2
              ? "border-amber-200"
              : "border-violet-200";

        return (
          <section key={partNum} className="space-y-4">
            {/* Part Overview + Universal Skeleton */}
            <div
              className={`rounded-2xl border ${borderAccent} bg-white p-5 shadow-xs`}
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeStyles}`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {meta.title}
                  </span>
                  <p className="mt-2 text-sm text-slate-700">
                    {overview.headline}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 text-xs">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                    {meta.questionRange}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                    {meta.officialTime}
                  </span>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                    0–{meta.maxScore} pts
                  </span>
                </div>
              </div>

              {/* Universal Skeleton */}
              <div className="mt-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Layers className="h-3.5 w-3.5" /> Universal Part {partNum}{" "}
                  Framework
                </div>
                <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  {overview.universalSkeleton.map((block) => (
                    <div
                      key={block.step}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="text-xs font-bold text-slate-900">
                        {block.step}
                      </div>
                      <div className="mt-1 font-mono text-xs text-indigo-800">
                        {block.formula}
                      </div>
                      {block.note && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {block.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Extra Phrase / Direction / Transition Bank */}
              {overview.extraBank && overview.extraBank.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
                    <Sparkles className="h-3.5 w-3.5" />{" "}
                    {overview.extraBankTitle}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {overview.extraBank.map((group) => (
                      <div
                        key={group.category}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="text-xs font-bold text-slate-800">
                          {group.category}
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                          {group.items.map((item) => (
                            <li key={item} className="leading-snug">
                              • {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Individual Sub-Type Structure Cards */}
            <div className="grid gap-4 lg:grid-cols-2">
              {guides.map((guide, index) => (
                <article
                  key={`${guide.part}_${guide.subType}`}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyles}`}
                        >
                          Part {guide.part} · Type {index + 1} of {guides.length}
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-slate-900">
                          {guide.label}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {guide.goal}
                        </p>
                      </div>
                    </div>

                    {/* Step-by-Step Structure */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Structure / Formula
                      </div>
                      {guide.structures.map((st) => (
                        <div
                          key={st.step}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                        >
                          <div className="text-xs font-bold text-slate-800">
                            {st.step}
                          </div>
                          <div className="mt-1 font-mono text-xs leading-relaxed text-indigo-800">
                            {st.formula}
                          </div>
                          {st.note && (
                            <div className="mt-1 text-[11px] text-slate-500">
                              {st.note}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Copyable Useful Phrases */}
                    <div>
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Ready-to-Use Frames (click to copy)
                      </div>
                      <div className="space-y-1.5">
                        {guide.usefulPhrases.map((phrase, pIdx) => {
                          const key = `${guide.part}_${guide.subType}_${pIdx}`;
                          const copied = copiedKey === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleCopy(key, phrase)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                            >
                              <span>{phrase}</span>
                              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-indigo-600">
                                {copied ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    <span className="text-emerald-700">
                                      Copied
                                    </span>
                                  </>
                                ) : (
                                  <Copy className="h-3.5 w-3.5 opacity-70" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Example */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-950">
                      <div className="font-bold text-emerald-800">Example</div>
                      <p className="mt-1 leading-relaxed">{guide.example}</p>
                    </div>

                    {/* Common Mistake / Watch Out */}
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <span className="font-bold">Watch out: </span>
                        {guide.watchOut}
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  {onPracticeType && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onPracticeType(guide.part, guide.subType)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Practice {guide.label} Prompts
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
