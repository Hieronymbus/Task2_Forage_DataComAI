"use client";

import type { KudosItem, SessionUser } from "./types";

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

type Props = {
  items: KudosItem[];
  loading: boolean;
  error: string | null;
  currentUser: SessionUser;
  onModerate: (id: string, action: "hide" | "delete") => void;
  moderatingId: string | null;
};

export function KudosFeed({
  items,
  loading,
  error,
  currentUser,
  onModerate,
  moderatingId,
}: Props) {
  if (loading && items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
        Loading kudos…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
        {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-lg font-medium text-slate-800">No kudos yet</p>
        <p className="mt-2 text-sm text-slate-600">
          Be the first to recognize a colleague — use <strong>Give kudos</strong> above.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((k) => (
        <li
          key={k.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-800">
                <span className="font-semibold">{k.from_user.name}</span>
                <span className="text-slate-500"> gave kudos to </span>
                <span className="font-semibold">{k.to_user.name}</span>
              </p>
              <p className="mt-2 whitespace-pre-wrap text-slate-700">{k.message}</p>
              <p className="mt-2 text-xs text-slate-500">{formatTime(k.created_at)}</p>
            </div>
            {currentUser.isAdmin ? (
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Hide this kudos? It will disappear from the feed but stay in the audit trail."
                      )
                    ) {
                      onModerate(k.id, "hide");
                    }
                  }}
                  disabled={moderatingId === k.id}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                >
                  {moderatingId === k.id ? "…" : "Hide"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      confirm(
                        "Delete this kudos permanently from the feed? (Soft-deleted for audit.)"
                      )
                    ) {
                      onModerate(k.id, "delete");
                    }
                  }}
                  disabled={moderatingId === k.id}
                  className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-medium text-red-900 hover:bg-red-100 disabled:opacity-50"
                >
                  {moderatingId === k.id ? "…" : "Delete"}
                </button>
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
