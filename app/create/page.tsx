// Card creation flow: template picker + editor with live preview (Phase 2),
// plus save/publish (Phase 3). If ?id=<cardId> is present and owned by the
// signed-in user, the editor loads that card for editing.

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { normalizeCardConfig } from "@/lib/card-config";
import type { CardConfig } from "@/lib/types";
import { CardEditor } from "@/components/editor/CardEditor";

// Reads auth (and maybe a card) per request.
export const instant = false;

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const user = await getCurrentUser();

  let initialConfig: CardConfig | undefined;
  let cardId: string | undefined;

  if (id && user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("cards")
      .select("id, config")
      .eq("id", id)
      .eq("owner_id", user.id)
      .maybeSingle();
    if (data) {
      initialConfig = normalizeCardConfig(data.config);
      cardId = data.id;
    }
  }

  return (
    <CardEditor
      initialConfig={initialConfig}
      cardId={cardId}
      isAuthed={!!user}
      userId={user?.id}
    />
  );
}
