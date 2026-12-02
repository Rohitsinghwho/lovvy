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

/** Plain <img> for user photos (already compressed on upload); avoids the
 *  next/image remote-host setup. */
export function CardImage({
  src,
  alt = "",
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" />;
}

/**
 * Renders a card's photos: the first as a circular hero, any extras as a small
 * strip beneath. Renders nothing when there are no photos, so templates can
 * include it unconditionally.
 */
export function CardPhotos({
  photos,
  ringColor,
}: {
  photos: string[];
  ringColor?: string;
}) {
  if (photos.length === 0) return null;
  const [first, ...rest] = photos;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="h-24 w-24 overflow-hidden rounded-full border-4 shadow-md"
        style={{ borderColor: ringColor ?? "rgba(255,255,255,0.7)" }}
      >
        <CardImage src={first} className="h-full w-full object-cover" />
      </div>
      {rest.length > 0 && (
        <div className="flex gap-1.5">
          {rest.slice(0, 4).map((url) => (
            <div
              key={url}
              className="h-9 w-9 overflow-hidden rounded-full border-2 border-white/70"
            >
              <CardImage src={url} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
