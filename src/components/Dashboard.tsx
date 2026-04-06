"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KudosComposerModal } from "./KudosComposerModal";
import { KudosFeed } from "./KudosFeed";
import type { KudosItem, SessionUser } from "./types";

type Props = {
  initialUser: SessionUser;
};

export function Dashboard({ initialUser }: Props) {
  const router = useRouter();
  const [user] = useState(initialUser);
  const [items, setItems] = useState<KudosItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [moderatingId, setModeratingId] = useState<string | null>(null);

  const loadFeed = useCallback(async (opts?: { silent?: boolean }) => {
    setError(null);
    if (!opts?.silent) setLoading(true);
    try {
      const res = await fetch("/api/kudos?limit=50");
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setError("Could not load kudos.");
        return;
      }
      const data = await res.json();
      setItems(data.items ?? []);
    } catch {
      setError("Could not load kudos.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  async function onModerate(id: string, action: "hide" | "delete") {
    setModeratingId(id);
    try {
      const res =
        action === "hide"
          ? await fetch(`/api/kudos/${id}/hide`, { method: "PATCH" })
          : await fetch(`/api/kudos/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(typeof data.error === "string" ? data.error : "Action failed");
        return;
      }
      setItems((prev) => prev.filter((k) => k.id !== id));
    } finally {
      setModeratingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-600">
              Signed in as <span className="font-medium">{user.name}</span>
              {user.isAdmin ? (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                  Admin
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
            >
              Give kudos
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <section aria-labelledby="kudos-heading">
          <h2 id="kudos-heading" className="text-lg font-semibold text-slate-900">
            Recent kudos
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Newest recognition across your team.
          </p>
          <div className="mt-6">
            <KudosFeed
              items={items}
              loading={loading}
              error={error}
              currentUser={user}
              onModerate={onModerate}
              moderatingId={moderatingId}
            />
          </div>
        </section>
      </main>

      <KudosComposerModal
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        onSubmitted={() => loadFeed({ silent: true })}
      />
    </div>
  );
}
