"use client";

// Confetti Burst template.
// On mount it fires a themed confetti burst, then animates the name in with a
// spring, followed by the message and sender. A "Celebrate again" button
// re-fires the confetti. Depends only on CardConfig.

import { useEffect } from "react";
import { motion } from "framer-motion";
import type { TemplateProps } from "@/lib/types";
import { TemplateFrame, fireConfetti, CardPhotos } from "./shared";

export function ConfettiBurst({ config }: TemplateProps) {
  // Fire once when the card first appears.
  useEffect(() => {
    fireConfetti(config);
    // We intentionally run this only on mount; re-firing is user-driven.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { theme } = config;

  return (
    <TemplateFrame config={config}>
      {config.photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="mb-4"
        >
          <CardPhotos photos={config.photos} ringColor={theme.primary} />
        </motion.div>
      )}

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-sm font-medium uppercase tracking-[0.2em]"
        style={{ color: theme.secondary }}
      >
        Happy Birthday
      </motion.p>

      <motion.h1
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
        className="mt-3 text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl"
        style={{ color: theme.primary }}
      >
        {config.recipientName || "Friend"}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6 max-w-md text-balance text-lg leading-relaxed text-zinc-700 dark:text-zinc-200"
      >
        {config.message}
      </motion.p>

      {config.senderName && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-6 text-sm text-zinc-500 dark:text-zinc-400"
        >
          — {config.senderName}
        </motion.p>
      )}

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => fireConfetti(config)}
        className="mt-10 rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-lg"
        style={{ backgroundColor: theme.primary }}
      >
        Celebrate again 🎉
      </motion.button>
    </TemplateFrame>
  );
}
