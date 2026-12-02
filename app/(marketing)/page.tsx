// Landing page for Lovvy.
// Lives in the (marketing) route group so marketing pages can share a layout
// later without affecting the URL — this file still serves "/".

import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium tracking-wide text-zinc-500 dark:border-white/15 dark:text-zinc-400">
        Lovvy
      </span>

      <h1 className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-500 bg-clip-text text-4xl leading-tight font-bold tracking-tight text-transparent">
        Wishes worth
        <br />
        opening.
      </h1>

      <p className="text-base leading-relaxed text-balance text-zinc-600 dark:text-zinc-400">
        Create a personalized, animated birthday page in a minute and share it
        on WhatsApp. Group cards, regional languages, and reminders — coming
        together, phase by phase.
      </p>

      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/create"
          className="rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Create a card
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-black/15 px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-black/[.03] dark:border-white/20 dark:hover:bg-white/[.05]"
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}
