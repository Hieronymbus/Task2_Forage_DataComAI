"use client";

import { useEffect, useMemo, useState } from "react";
import { MESSAGE_MAX } from "@/lib/constants";
import type { UserPublic } from "./types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
};

export function KudosComposerModal({ open, onClose, onSubmitted }: Props) {
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [toId, setToId] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    setLoadingUsers(true);
    setError(null);
    fetch("/api/users")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load colleagues");
        return r.json();
      })
      .then((data: { users: UserPublic[] }) => setUsers(data.users))
      .catch(() => setError("Could not load colleagues."))
      .finally(() => setLoadingUsers(false));
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!toId) {
      setError("Choose a colleague.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/kudos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to_user_id: toId, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Could not send kudos");
        return;
      }
      setMessage("");
      setToId("");
      setQuery("");
      onSubmitted();
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kudos-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 id="kudos-title" className="text-lg font-semibold text-slate-900">
            Give kudos
          </h2>
          <p className="text-sm text-slate-600">Pick a colleague and share a short note.</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 px-6 py-4">
          <div>
            <label htmlFor="colleague-search" className="block text-sm font-medium text-slate-700">
              Colleague
            </label>
            <input
              id="colleague-search"
              type="search"
              placeholder="Search by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            {loadingUsers ? (
              <p className="mt-2 text-sm text-slate-500">Loading colleagues…</p>
            ) : (
              <select
                id="colleague"
                required
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                size={Math.min(8, Math.max(3, filtered.length + 1))}
              >
                <option value="">Select someone…</option>
                {filtered.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label htmlFor="kudos-message" className="block text-sm font-medium text-slate-700">
              Message
            </label>
            <textarea
              id="kudos-message"
              required
              rows={4}
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Thanks for…"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="mt-1 text-right text-xs text-slate-500">
              {message.length}/{MESSAGE_MAX}
            </p>
          </div>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loadingUsers}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Submit kudos"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
