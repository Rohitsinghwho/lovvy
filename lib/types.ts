// Core data shapes for Lovvy cards.
//
// A card is fully described by a `CardConfig` JSON object. Template components
// receive ONLY a `CardConfig` and nothing else — this keeps templates isolated
// from the editor and from each other (see PLAN.md §5).

/** Occasion categories a template can belong to. */
export type TemplateCategory =
  | "birthday"
  | "anniversary"
  | "festival"
  | "farewell";

/** Fields the editor is allowed to expose for a given template. */
export type EditableField = "message" | "photos" | "music" | "theme";

/** Allowlisted font choices. Keys only — never raw CSS — so a config can't
 * inject arbitrary font-family values. Mapped to real families in the UI. */
export type FontKey = "sans" | "serif" | "display" | "rounded";

/** Visual theme for a card. Colors are validated hex strings (see card-config). */
export type CardTheme = {
  primary: string; // hex, e.g. "#ec4899"
  secondary: string; // hex, e.g. "#6366f1"
  font: FontKey;
};

/**
 * The complete description of a single card. This is what gets stored
 * (as JSONB) and what every template renders from.
 */
export type CardConfig = {
  templateId: string;
  recipientName: string;
  senderName: string;
  message: string;
  photos: string[]; // storage URLs (added in Phase 4)
  musicId?: string;
  theme: CardTheme;
  // Template-specific options. Kept loose on purpose; individual templates
  // read only the keys they understand.
  extras?: Record<string, unknown>;
};

/** Props every template component receives. Templates depend on nothing else. */
export type TemplateProps = {
  config: CardConfig;
};
