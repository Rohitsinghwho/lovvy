// Group-card contribution page — contributors add a wish via an invite link.
// Reachable at /g/<inviteCode>. Placeholder for Phase 7.

// Inherently dynamic (looks up a card by invite code), so render as a blocking
// route rather than trying to prerender under Cache Components.
export const instant = false;

export default async function GroupContributePage({
  params,
}: {
  params: Promise<{ inviteCode: string }>;
}) {
  const { inviteCode } = await params;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Add your wish</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Invite: {inviteCode} — contribution form arrives in Phase 7.
      </p>
    </main>
  );
}
