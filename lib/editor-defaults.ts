// Defaults and presets for the card editor (Phase 2). Pure + tested.

import type { CardConfig, CardTheme } from "./types";
import { DEFAULT_THEME } from "./card-config";

/** One-tap color palettes offered in the editor. */
export const THEME_PRESETS: readonly { name: string; theme: CardTheme }[] = [
  { name: "Blush", theme: { primary: "#ec4899", secondary: "#6366f1", font: "display" } },
  { name: "Sunset", theme: { primary: "#f97316", secondary: "#db2777", font: "rounded" } },
  { name: "Ocean", theme: { primary: "#0ea5e9", secondary: "#6366f1", font: "sans" } },
  { name: "Forest", theme: { primary: "#10b981", secondary: "#f59e0b", font: "serif" } },
  { name: "Grape", theme: { primary: "#8b5cf6", secondary: "#ec4899", font: "display" } },
  { name: "Charcoal", theme: { primary: "#f43f5e", secondary: "#38bdf8", font: "sans" } },
] as const;

/** Human-readable labels for the font keys, shown in the font selector. */
export const FONT_LABELS: Record<CardTheme["font"], string> = {
  sans: "Clean",
  serif: "Classic",
  display: "Playful",
  rounded: "Soft",
};

/** A fresh, empty card for a given template (used as the editor's initial state). */
export function blankConfig(templateId: string): CardConfig {
  return {
    templateId,
    recipientName: "",
    senderName: "",
    message: "",
    photos: [],
    theme: { ...DEFAULT_THEME },
  };
}
