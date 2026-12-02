"use client";

// Cake & Candles template.
// A cake with a flickering candle flame. Tap "Blow out the candle" to put the
// flame out, then the birthday message reveals with confetti.
// Depends only on CardConfig.

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { TemplateProps } from "@/lib/types";
import { TemplateFrame, fireConfetti, CardPhotos } from "./shared";

export function CakeAndCandles({ config }: TemplateProps) {
  const [blownOut, setBlownOut] = useState(false);
  const { theme } = config;

  function blowOut() {
    if (blownOut) return;
    setBlownOut(true);
    // Small delay so the flame finishes going out before confetti.
    setTimeout(() => fireConfetti(config), 250);
  }

  return (
    <TemplateFrame config={config}>
      {/* Cake, drawn with divs — no assets required. */}
      <div className="relative mb-8 h-44 w-56">
        {/* Candle */}
        <div className="absolute bottom-24 left-1/2 h-12 w-2.5 -translate-x-1/2 rounded-sm bg-white shadow" />
        {/* Flame (flickers until blown out) */}
        <AnimatePresence>
          {!blownOut && (
            <motion.div
              className="absolute bottom-36 left-1/2 h-5 w-3.5 -translate-x-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 70%, #fde68a, #f59e0b 60%, #ef4444)",
                boxShadow: "0 0 18px 6px rgba(245, 158, 11, 0.6)",
              }}
              initial={{ opacity: 0, scaleY: 0.6 }}
              animate={{ opacity: 1, scaleY: [1, 1.2, 0.95, 1.15, 1] }}
              exit={{ opacity: 0, y: -14, scale: 0.3 }}
              transition={{ repeat: Infinity, duration: 0.9, ease: "easeInOut" }}
            />
          )}
        </AnimatePresence>

        {/* Top tier */}
        <div
          className="absolute bottom-10 left-1/2 h-16 w-44 -translate-x-1/2 rounded-xl shadow-lg"
          style={{ backgroundColor: theme.primary }}
        />
        {/* Icing drips */}
        <div
          className="absolute bottom-[5.25rem] left-1/2 h-4 w-44 -translate-x-1/2 rounded-b-xl"
          style={{ backgroundColor: theme.secondary }}
        />
        {/* Base tier / plate */}
        <div className="absolute bottom-0 left-1/2 h-10 w-52 -translate-x-1/2 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>

      <AnimatePresence mode="wait">
        {!blownOut ? (
          <motion.button
            key="cta"
            onClick={blowOut}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            whileTap={{ scale: 0.96 }}
            className="rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-lg"
            style={{ backgroundColor: theme.primary }}
          >
            Blow out the candle 🕯️
          </motion.button>
        ) : (
          <motion.div
            key="reveal"
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {config.photos.length > 0 && (
              <div className="mb-4">
                <CardPhotos photos={config.photos} ringColor={theme.primary} />
              </div>
            )}
            <h1
              className="text-4xl font-extrabold tracking-tight sm:text-5xl"
              style={{ color: theme.primary }}
            >
              Happy Birthday{config.recipientName ? `, ${config.recipientName}` : ""}!
            </h1>
            <p className="mt-5 max-w-md text-balance text-lg leading-relaxed text-zinc-700 dark:text-zinc-200">
              {config.message}
            </p>
            {config.senderName && (
              <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
                — {config.senderName}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </TemplateFrame>
  );
}
