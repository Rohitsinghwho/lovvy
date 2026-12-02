"use client";

// Photo Collage template.
// A scrapbook feel: the photos are the centerpiece, shown as tilted polaroids
// that drop in with a stagger, with the name above and the message on a small
// "sticky note" below. Photo-forward, so it shines when the card has photos.
// Depends only on CardConfig.

import { useEffect } from "react";
import { motion } from "framer-motion";
import type { TemplateProps } from "@/lib/types";
import { withAlpha } from "@/lib/color";
import { TemplateFrame, fireConfetti, CardImage } from "./shared";

// Alternating tilt angles so the polaroids look hand-placed.
const TILTS = [-6, 4, -3, 7, -2];

export function PhotoCollage({ config }: TemplateProps) {
  const { theme } = config;
  // Defensive cap so an older card with extra photos never overflows.
  const photos = config.photos.slice(0, 4);

  // A gentle burst on open.
  useEffect(() => {
    fireConfetti(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <TemplateFrame config={config}>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm font-medium uppercase tracking-[0.2em]"
        style={{ color: theme.secondary }}
      >
        Happy Birthday
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl"
        style={{ color: theme.primary }}
      >
        {config.recipientName || "Friend"}
      </motion.h1>

      {/* Polaroid cluster — the centerpiece. */}
      {photos.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {photos.map((url, i) => (
            <motion.div
              key={url}
              initial={{ opacity: 0, y: 24, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] }}
              transition={{
                delay: 0.25 + i * 0.12,
                type: "spring",
                stiffness: 120,
                damping: 12,
              }}
              whileHover={{ rotate: 0, scale: 1.06, zIndex: 10 }}
              className="rounded-sm bg-white p-2 pb-5 shadow-xl"
            >
              <div className="h-24 w-24 overflow-hidden sm:h-28 sm:w-28">
                <CardImage src={url} className="h-full w-full object-cover" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Message on a little tilted sticky note. */}
      {config.message && (
        <motion.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1, rotate: -2 }}
          transition={{ delay: 0.5 + photos.length * 0.1 }}
          className="mt-8 max-w-xs text-balance rounded-md px-5 py-4 text-base leading-relaxed shadow-sm"
          style={{
            backgroundColor: withAlpha(theme.secondary, 0.12),
            color: "inherit",
          }}
        >
          {config.message}
        </motion.p>
      )}

      {config.senderName && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 + photos.length * 0.1 }}
          className="mt-5 text-sm text-zinc-500 dark:text-zinc-400"
        >
          — {config.senderName}
        </motion.p>
      )}
    </TemplateFrame>
  );
}
