// Signed-in dashboard: list my cards with edit / copy link / open / delete.

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getTemplate } from "@/lib/templates";
import { normalizeCardConfig } from "@/lib/card-config";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { DashboardCardItem } from "@/components/dashboard/DashboardCardItem";

// Per-user, reads auth + database.
export const instant = false;

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const supabase = await createClient();
  const { data: cards } = await supabase
    .from("cards")
    .select("id, slug, template_id, config, status, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  const items = cards ?? [];

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">My cards</h1>
        <div className="flex items-center gap-4">
          <SignOutButton />
          <Link
            href="/create"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-zinc-900"
          >
            New card
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-black/15 p-10 text-center dark:border-white/20">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No cards yet.
          </p>
          <Link
            href="/create"
            className="mt-3 inline-block text-sm font-semibold text-pink-600 hover:underline"
          >
            Create your first card →
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((card) => {
            const config = normalizeCardConfig(card.config);
            const template = getTemplate(card.template_id);
            return (
              <DashboardCardItem
                key={card.id}
                id={card.id}
                slug={card.slug}
                status={card.status}
                templateName={template?.name ?? card.template_id}
                recipientName={config.recipientName}
                createdAt={dateFmt.format(new Date(card.created_at))}
              />
            );
          })}
        </ul>
      )}
    </main>
  );
}
