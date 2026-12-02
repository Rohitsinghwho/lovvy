// Template registry — the single source of truth for which templates exist.
//
// Adding a template means adding one component file and one entry here. Nothing
// else in the app (editor, preview, public page) needs to change, because every
// consumer goes through these helpers. (See PLAN.md §5.)

import type { ComponentType } from "react";
import type { EditableField, TemplateCategory, TemplateProps } from "./types";
import { ConfettiBurst } from "@/components/templates/ConfettiBurst";
import { GiftUnwrap } from "@/components/templates/GiftUnwrap";
import { CakeAndCandles } from "@/components/templates/CakeAndCandles";
import { PhotoCollage } from "@/components/templates/PhotoCollage";

export type TemplateDef = {
  id: string;
  name: string;
  category: TemplateCategory;
  component: ComponentType<TemplateProps>;
  editableFields: EditableField[];
  isPremium: boolean;
  /** One-line description shown in the template picker. */
  description: string;
  /** How many photos this template lays out well (prevents overflow). */
  maxPhotos: number;
};

// Order here is the order shown in the picker.
const TEMPLATES: readonly TemplateDef[] = [
  {
    id: "confetti-burst",
    name: "Confetti Burst",
    category: "birthday",
    component: ConfettiBurst,
    editableFields: ["message", "photos", "theme"],
    isPremium: false,
    description: "A joyful confetti explosion with the name front and center.",
    maxPhotos: 3,
  },
  {
    id: "gift-unwrap",
    name: "Gift Unwrap",
    category: "birthday",
    component: GiftUnwrap,
    editableFields: ["message", "photos", "theme"],
    isPremium: false,
    description: "Tap the gift box to unwrap the wish inside.",
    maxPhotos: 3,
  },
  {
    id: "cake-candles",
    name: "Cake & Candles",
    category: "birthday",
    component: CakeAndCandles,
    editableFields: ["message", "photos", "theme"],
    isPremium: false,
    description: "Blow out the candles to reveal the birthday message.",
    maxPhotos: 3,
  },
  {
    id: "photo-collage",
    name: "Photo Collage",
    category: "birthday",
    component: PhotoCollage,
    editableFields: ["message", "photos", "theme"],
    isPremium: false,
    description: "A scrapbook of tilted polaroids — your photos take center stage.",
    maxPhotos: 4,
  },
] as const;

/** All templates, in picker order. */
export function listTemplates(): readonly TemplateDef[] {
  return TEMPLATES;
}

/** Look up a template by id, or undefined if it doesn't exist. */
export function getTemplate(id: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

/** True if a template with this id is registered. */
export function templateExists(id: string): boolean {
  return TEMPLATES.some((t) => t.id === id);
}

/** All registered template ids. */
export function getTemplateIds(): string[] {
  return TEMPLATES.map((t) => t.id);
}
