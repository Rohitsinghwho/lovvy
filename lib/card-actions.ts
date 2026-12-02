"use server";

// Server Actions for cards: save a draft, publish (with a unique slug), delete.
// All writes go through the request-scoped Supabase client, so Row Level
// Security enforces ownership — the extra .eq("owner_id", ...) is belt-and-braces.

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { normalizeCardConfig } from "@/lib/card-config";
import { generateCardSlug } from "@/lib/slug";
import type { CardConfig } from "@/lib/types";

export type SaveResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

/** Create a new draft, or update an existing one. Returns the card id. */
export async function saveCard(input: {
  id?: string;
  config: CardConfig;
}): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const config = normalizeCardConfig(input.config);
  if (!config.templateId) return { ok: false, error: "Pick a template first." };

  if (input.id) {
    const { data, error } = await supabase
      .from("cards")
      .update({ template_id: config.templateId, config })
      .eq("id", input.id)
      .eq("owner_id", user.id)
      .select("id")
      .single();
    if (error) return { ok: false, error: error.message };
    revalidatePath("/dashboard");
    return { ok: true, id: data.id };
  }

  const { data, error } = await supabase
    .from("cards")
    .insert({
      owner_id: user.id,
      template_id: config.templateId,
      config,
      status: "draft",
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard");
  return { ok: true, id: data.id };
}

export type PublishResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

/**
 * Publish a card: give it a unique readable slug (if it doesn't have one) and
 * set status = published. The slug column is globally unique; on the rare
 * collision we retry with a fresh random suffix.
 */
export async function publishCard(id: string): Promise<PublishResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in first." };

  const { data: card, error: fetchErr } = await supabase
    .from("cards")
    .select("id, slug, config")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();
  if (fetchErr || !card) {
    return { ok: false, error: fetchErr?.message ?? "Card not found." };
  }

  // Already has a slug: just flip status to published.
  if (card.slug) {
    const { error } = await supabase
      .from("cards")
      .update({ status: "published" })
      .eq("id", id)
      .eq("owner_id", user.id);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/dashboard");
    return { ok: true, slug: card.slug };
  }

  const name = (card.config as CardConfig)?.recipientName ?? "";
  for (let attempt = 0; attempt < 6; attempt++) {
    const slug = generateCardSlug(name);
    const { error } = await supabase
      .from("cards")
      .update({ slug, status: "published" })
      .eq("id", id)
      .eq("owner_id", user.id);
    if (!error) {
      revalidatePath("/dashboard");
      return { ok: true, slug };
    }
    // 23505 = unique_violation → the slug was taken; try a new one.
    if (error.code !== "23505") return { ok: false, error: error.message };
  }
  return { ok: false, error: "Couldn't create a unique link. Try again." };
}

/** Permanently delete one of the current user's cards. */
export async function deleteCard(id: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("cards").delete().eq("id", id).eq("owner_id", user.id);
  revalidatePath("/dashboard");
}
