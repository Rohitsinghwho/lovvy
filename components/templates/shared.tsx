"use client";

// Shared building blocks for templates. Templates still depend only on
// CardConfig; this module just removes repetition (theme font, background,
// confetti helper) so each template file stays about its animation.

import type { ReactNode } from "react";
import confetti from "canvas-confetti";
import type { CardConfig, FontKey } from "@/lib/types";
import { withAlpha } from "@/lib/color";

/** Allowlisted font families, keyed by the config's FontKey (no raw CSS in). */
export const FONT_FAMILIES: Record<FontKey, string> = {
  sans: "var(--font-geist-sans), system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  display: "'Trebuchet MS', var(--font-geist-sans), system-ui, sans-serif",
  rounded:
    "'Segoe UI Rounded', 'SF Pro Rounded', ui-rounded, var(--font-geist-sans), sans-serif",
};

/**
 * Full-viewport themed container: applies the chosen font and a soft two-color
 * radial-gradient background derived from the theme. Templates render inside it.
 */
export function TemplateFrame({
  config,
  children,
}: {
  config: CardConfig;
  children: ReactNode;
}) {
  const { theme } = config;
  const background = `radial-gradient(1200px circle at 20% 10%, ${withAlpha(
    theme.primary,
    0.18,
  )}, transparent 55%), radial-gradient(1200px circle at 85% 90%, ${withAlpha(
    theme.secondary,
    0.18,
  )}, transparent 55%)`;

  return (
    // Fills its container: min-h-full + flex-1. Hosts that want a full-screen
    // card (the preview route, the public page) give it a full-height parent;
    // the editor renders it inside a fixed-size phone frame.
    <div
      className="relative flex min-h-full w-full flex-1 select-none flex-col items-center justify-center overflow-hidden px-6 py-12 text-center"
      style={{ fontFamily: FONT_FAMILIES[theme.font], background }}
    >
      {children}
    </div>
  );
}

/**
 * Fire a confetti burst themed to the card. Guards against running during SSR
 * and against missing config. Kept here so templates share one tuned call.
 */
export function fireConfetti(config: CardConfig): void {
  if (typeof window === "undefined") return;
  const colors = [config.theme.primary, config.theme.secondary, "#ffffff"];
  const common = { colors, disableForReducedMotion: true } as const;

  confetti({ ...common, particleCount: 80, spread: 70, origin: { y: 0.6 } });
  // Two angled follow-up bursts for a fuller effect.
  confetti({ ...common, particleCount: 40, angle: 60, spread: 55, origin: { x: 0 } });
  confetti({ ...common, particleCount: 40, angle: 120, spread: 55, origin: { x: 1 } });
}
