"use client";

// Gift Unwrap template.
// Shows a wrapped gift box. Tapping it lifts the lid, pops confetti, and
// reveals the wish. Depends only on CardConfig.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { TemplateProps } from "@/lib/types";
import { withAlpha } from "@/lib/color";
import { TemplateFrame, fireConfetti, CardPhotos } from "./shared";

export function GiftUnwrap({ config }: TemplateProps) {
  const [opened, setOpened] = useState(false);
  const { theme } = config;

  function open() {
    if (opened) return;
    setOpened(true);
    fireConfetti(config);
  }

  return (
    <TemplateFrame config={config}>
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="box"
            onClick={open}
            aria-label="Open the gift"
            className="flex flex-col items-center gap-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
          >
            {/* Gift box drawn with divs so it needs no assets. */}
            <div className="relative h-36 w-40">
              {/* Lid wiggles to invite a tap. */}
              <motion.div
                className="absolute left-1/2 top-0 h-8 w-44 -translate-x-1/2 rounded-md shadow-md"
                style={{ backgroundColor: theme.secondary }}
                animate={{ rotate: [0, -3, 3, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
              />
              {/* Box body. */}
              <div
                className="absolute bottom-0 left-1/2 h-28 w-36 -translate-x-1/2 rounded-md shadow-lg"
                style={{ backgroundColor: theme.primary }}
              />
              {/* Vertical ribbon. */}
              <div className="absolute bottom-0 left-1/2 h-28 w-5 -translate-x-1/2 bg-white/70" />
            </div>
            <span
              className="text-base font-semibold"
              style={{ color: theme.primary }}
            >
              Tap to open 🎁
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="wish"
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {config.photos.length > 0 && (
              <div className="mb-4">
                <CardPhotos photos={config.photos} ringColor={theme.primary} />
              </div>
            )}
            <p
              className="text-sm font-medium uppercase tracking-[0.2em]"
              style={{ color: theme.secondary }}
            >
              A gift for
            </p>
            <h1
              className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl"
              style={{ color: theme.primary }}
            >
              {config.recipientName || "You"}
            </h1>
            <p className="mt-5 max-w-md text-balance text-lg leading-relaxed text-zinc-700 dark:text-zinc-200">
              {config.message}
            </p>
            {config.senderName && (
              <p
                className="mt-6 rounded-full px-4 py-1.5 text-sm font-medium"
                style={{
                  backgroundColor: withAlpha(theme.secondary, 0.12),
                  color: theme.secondary,
                }}
              >
                With love, {config.senderName}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </TemplateFrame>
  );
}
