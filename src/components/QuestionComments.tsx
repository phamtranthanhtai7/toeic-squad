"use client";

import { useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import type { QuestionComment } from "@/lib/types";

export function QuestionComments({ questionId }: { questionId: number }) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<QuestionComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`/api/questions/${questionId}/comments`)
      .then((res) => res.json())
      .then((data: { comments?: QuestionComment[] }) => {
        setComments(data.comments ?? []);
      })
      .finally(() => setLoading(false));
  }, [open, questionId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/questions/${questionId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (res.ok) {
        const data = (await res.json()) as { comments: QuestionComment[] };
        setComments(data.comments);
        setBody("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        {open ? "Hide group discussion" : "Group discussion & tips"}
        {comments.length > 0 && ` (${comments.length})`}
      </button>

      {open && (
        <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-3">
          {loading ? (
            <p className="text-xs text-slate-500">Loading discussion...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-slate-500">
              No notes yet. Ask a question or share a grammar tip with your group!
            </p>
          ) : (
            <div className="space-y-2">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-semibold text-slate-800">
                      {c.display_name}
                    </span>
                    <span>{c.created_at.slice(0, 16)}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700">
                    {c.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Ask why an option is wrong or share a mnemonic..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting || !body.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-3 w-3" /> Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
