// Public, server-rendered card page — the "experience" a recipient opens.
// Reachable at /c/<slug>. Placeholder for Phase 3.

// This route is inherently dynamic (it looks up a card by slug), so opt out of
// Cache Components' instant/prerender path and render it as a blocking route.
// Phase 3 will revisit with proper caching for published cards.
export const instant = false;

export default async function PublicCardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Card: {slug}</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Published cards will render here (server-rendered) — Phase 3.
      </p>
    </main>
  );
}
