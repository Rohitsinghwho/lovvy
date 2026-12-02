"use client";

// Shown after a card is published: the public link with copy + open actions.
// (WhatsApp sharing + nicer post-publish screen arrive in Phase 5.)

import { useState } from "react";

export function PublishPanel({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/c/${slug}`
      : `/c/${slug}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be blocked; the user can still select the text.
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/[.06] p-4">
      <p className="text-sm font-semibold">Your card is live 🎉</p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        Share this link with the birthday person.
      </p>
      <div className="mt-3 flex gap-2">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 rounded-lg border border-black/10 bg-white px-3 py-2 text-xs dark:border-white/15 dark:bg-zinc-900"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-900"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        Open card →
      </a>
    </div>
  );
}
