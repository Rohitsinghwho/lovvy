"use client";

// Horizontal template picker. Selecting a template updates the card's
// templateId; the live preview re-renders with the new template.

import { listTemplates } from "@/lib/templates";

export function TemplatePicker({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const templates = listTemplates();

  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {templates.map((t) => {
        const active = t.id === selectedId;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t.id)}
            aria-pressed={active}
            className={`shrink-0 rounded-xl border px-4 py-2 text-left transition-colors ${
              active
                ? "border-transparent bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "border-black/10 hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.05]"
            }`}
          >
            <span className="block text-sm font-semibold">{t.name}</span>
            <span
              className={`block text-xs ${active ? "opacity-70" : "text-zinc-500 dark:text-zinc-400"}`}
            >
              {t.category}
            </span>
          </button>
        );
      })}
    </div>
  );
}
