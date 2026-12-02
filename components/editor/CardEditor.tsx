"use client";

// The card editor (Phase 2). Holds the working CardConfig in client state and
// wires the template picker, form, and live preview together. No backend yet —
// nothing is saved; this is purely "customize and see it live".

import { useState } from "react";
import type { CardConfig, CardTheme } from "@/lib/types";
import { getTemplate, listTemplates } from "@/lib/templates";
import { blankConfig } from "@/lib/editor-defaults";
import { TemplatePicker } from "./TemplatePicker";
import { EditorForm } from "./EditorForm";
import { PhonePreview } from "./PhonePreview";

type MobileTab = "edit" | "preview";

export function CardEditor() {
  const templates = listTemplates();
  // Start on the first template with an empty card.
  const [config, setConfig] = useState<CardConfig>(() =>
    blankConfig(templates[0].id),
  );
  // On small screens we show either the form or the preview, toggled here.
  const [tab, setTab] = useState<MobileTab>("edit");

  const template = getTemplate(config.templateId) ?? templates[0];

  // Immutable updates so React re-renders the preview on every change.
  function setField(
    key: "recipientName" | "senderName" | "message",
    value: string,
  ) {
    setConfig((c) => ({ ...c, [key]: value }));
  }
  function patchTheme(patch: Partial<CardTheme>) {
    setConfig((c) => ({ ...c, theme: { ...c.theme, ...patch } }));
  }
  function applyPreset(theme: CardTheme) {
    setConfig((c) => ({ ...c, theme: { ...theme } }));
  }
  function selectTemplate(id: string) {
    setConfig((c) => ({ ...c, templateId: id }));
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your card
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Pick a style, make it yours, watch it come alive.
        </p>
      </header>

      <TemplatePicker selectedId={config.templateId} onSelect={selectTemplate} />

      {/* Mobile-only Edit / Preview toggle. */}
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-black/[.05] p-1 text-sm font-medium md:hidden dark:bg-white/[.08]">
        {(["edit", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className={`rounded-full py-1.5 capitalize transition-colors ${
              tab === t
                ? "bg-white shadow-sm dark:bg-zinc-900"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_320px]">
        {/* Edit panel */}
        <section
          className={`${tab === "edit" ? "block" : "hidden"} md:block`}
          aria-label="Card details"
        >
          <EditorForm
            config={config}
            editableFields={template.editableFields}
            onField={setField}
            onTheme={patchTheme}
            onPreset={applyPreset}
          />
        </section>

        {/* Live preview */}
        <section
          className={`${tab === "preview" ? "block" : "hidden"} md:sticky md:top-6 md:block md:self-start`}
          aria-label="Live preview"
        >
          <PhonePreview config={config} />
          <p className="mt-3 text-center text-xs text-zinc-400">
            Live preview · tap the card to try it
          </p>
        </section>
      </div>
    </div>
  );
}
