// Validation and normalization for CardConfig.
//
// Why this exists: a card's config is user-authored and, for published cards,
// comes back from the database and is rendered into a public page (including
// into inline styles via theme colors). We must never trust it blindly. These
// pure functions turn arbitrary `unknown` input into a safe, well-formed
// CardConfig, applying defaults and hard limits. They never throw.

import type { CardConfig, CardTheme, FontKey } from "./types";

// Hard limits keep stored configs small and prevent abuse (huge messages, etc.).
export const LIMITS = {
  recipientName: 60,
  senderName: 60,
  message: 600,
  maxPhotos: 10,
} as const;

export const FONT_KEYS: readonly FontKey[] = [
  "sans",
  "serif",
  "display",
  "rounded",
];

export const DEFAULT_THEME: CardTheme = {
  primary: "#ec4899", // pink-500
  secondary: "#6366f1", // indigo-500
  font: "display",
};

/** True for a safe CSS hex color: #rgb, #rgba, #rrggbb, or #rrggbbaa. */
export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6,8})$/.test(value);
}

/** Coerce to a trimmed string (empty string for non-strings), then cap length. */
function cleanString(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  // Collapse runs of whitespace and trim, then clamp to the limit.
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function normalizeTheme(input: unknown): CardTheme {
  const t = (input ?? {}) as Record<string, unknown>;
  return {
    primary: isHexColor(t.primary) ? t.primary : DEFAULT_THEME.primary,
    secondary: isHexColor(t.secondary) ? t.secondary : DEFAULT_THEME.secondary,
    font: FONT_KEYS.includes(t.font as FontKey)
      ? (t.font as FontKey)
      : DEFAULT_THEME.font,
  };
}

/** Keep only well-formed http(s) photo URLs, capped at the max count. */
function normalizePhotos(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((p): p is string => typeof p === "string")
    .filter((p) => /^https?:\/\//i.test(p))
    .slice(0, LIMITS.maxPhotos);
}

/**
 * Turn arbitrary input into a safe CardConfig. Missing/invalid fields fall
 * back to sensible defaults; strings are trimmed and length-capped. Never throws.
 */
export function normalizeCardConfig(input: unknown): CardConfig {
  const raw = (input ?? {}) as Record<string, unknown>;
  const extras =
    raw.extras && typeof raw.extras === "object" && !Array.isArray(raw.extras)
      ? (raw.extras as Record<string, unknown>)
      : undefined;

  return {
    templateId: cleanString(raw.templateId, 64),
    recipientName: cleanString(raw.recipientName, LIMITS.recipientName),
    senderName: cleanString(raw.senderName, LIMITS.senderName),
    message: cleanString(raw.message, LIMITS.message),
    photos: normalizePhotos(raw.photos),
    musicId:
      typeof raw.musicId === "string" ? raw.musicId.slice(0, 64) : undefined,
    theme: normalizeTheme(raw.theme),
    ...(extras ? { extras } : {}),
  };
}

/**
 * A config is "renderable" if, after normalization, it names a template and has
 * at least a recipient name. (The editor enforces more; this is the floor.)
 */
export function isRenderableConfig(config: CardConfig): boolean {
  return config.templateId.length > 0 && config.recipientName.length > 0;
}
