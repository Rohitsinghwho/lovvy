// Landing page for WishLink.
// Lives in the (marketing) route group so marketing pages can share a layout
// later without affecting the URL — this file still serves "/".
// Phase 0: a placeholder hero. The real landing (templates showcase, pricing)
// comes in later phases.

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium tracking-wide text-zinc-500 dark:border-white/15 dark:text-zinc-400">
        Lovvy · Phase 0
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

      <p className="text-xs text-zinc-400 dark:text-zinc-500">
        Project scaffold is live. Build in progress.
      </p>
    </main>
  );
}
