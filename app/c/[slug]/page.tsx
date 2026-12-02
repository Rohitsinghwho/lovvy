// Public, server-rendered card page — the "experience" a recipient opens.
// Reachable at /c/<slug>. Reads the published card from Supabase; RLS allows
// anyone to read a published card, so no session is required.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTemplate } from "@/lib/templates";
import { normalizeCardConfig } from "@/lib/card-config";

// Per-request dynamic (reads from the database by slug).
export const instant = false;

async function loadPublishedCard(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("cards")
    .select("template_id, config")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const card = await loadPublishedCard(slug);
  if (!card) return { title: "Card not found · Lovvy" };
  const config = normalizeCardConfig(card.config);
  const name = config.recipientName || "someone special";
  return {
    title: `A wish for ${name} · Lovvy`,
    description: config.message || "Open your card on Lovvy.",
  };
}

export default async function PublicCardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const card = await loadPublishedCard(slug);
  if (!card) notFound();

  const template = getTemplate(card.template_id);
  if (!template) notFound();

  const Template = template.component;
  const config = normalizeCardConfig(card.config);
  return <Template config={config} />;
}
