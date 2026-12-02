// Card creation flow: template picker + editor with live preview (Phase 2).
// State is client-side only; nothing is saved yet (saving arrives in Phase 3).

import { CardEditor } from "@/components/editor/CardEditor";

export default function CreatePage() {
  return <CardEditor />;
}
