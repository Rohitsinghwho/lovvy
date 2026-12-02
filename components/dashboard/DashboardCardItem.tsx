"use client";

// One row in the dashboard list: shows the card and its actions
// (edit, copy link, open, delete). Delete and copy need client interactivity.

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteCard } from "@/lib/card-actions";

export function DashboardCardItem({
  id,
  slug,
  status,
  templateName,
  recipientName,
  createdAt,
}: {
  id: string;
  slug: string | null;
  status: "draft" | "published";
  templateName: string;
  recipientName: string;
  createdAt: string;
}) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    if (!slug) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/c/${slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failures
    }
  }

  function onDelete() {
    if (!window.confirm("Delete this card? This can't be undone.")) return;
    startTransition(() => deleteCard(id));
  }

  return (
    <li
      className={`rounded-xl border border-black/10 p-4 dark:border-white/15 ${pending ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{recipientName || "Untitled card"}</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {templateName} · {createdAt}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
            status === "published"
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link
          href={`/create?id=${id}`}
          className="font-medium text-zinc-700 hover:underline dark:text-zinc-200"
        >
          Edit
        </Link>
        {status === "published" && slug && (
          <>
            <button
              type="button"
              onClick={copyLink}
              className="font-medium text-zinc-700 hover:underline dark:text-zinc-200"
            >
              {copied ? "Copied!" : "Copy link"}
            </button>
            <a
              href={`/c/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-700 hover:underline dark:text-zinc-200"
            >
              Open
            </a>
          </>
        )}
        <button
          type="button"
          onClick={onDelete}
          disabled={pending}
          className="ml-auto font-medium text-red-600 hover:underline disabled:opacity-60"
        >
          Delete
        </button>
      </div>
    </li>
  );
}
