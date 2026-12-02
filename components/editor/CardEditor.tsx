"use client";

// The card editor (Phase 2 + 3). Holds the working CardConfig in client state,
// wires the picker/form/preview together, and (Phase 3) saves drafts and
// publishes to a public link via Server Actions.

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CardConfig, CardTheme } from "@/lib/types";
import { getTemplate, listTemplates } from "@/lib/templates";
import { blankConfig } from "@/lib/editor-defaults";
import { MAX_PHOTOS } from "@/lib/upload";
import { saveCard, publishCard } from "@/lib/card-actions";
import { TemplatePicker } from "./TemplatePicker";
import { EditorForm } from "./EditorForm";
import { PhonePreview } from "./PhonePreview";
import { PublishPanel } from "./PublishPanel";

type MobileTab = "edit" | "preview";

export function CardEditor({
  initialConfig,
  cardId: initialCardId,
  isAuthed,
  userId,
}: {
  initialConfig?: CardConfig;
  cardId?: string;
  isAuthed: boolean;
  userId?: string;
}) {
  const router = useRouter();
  const templates = listTemplates();
  const [config, setConfig] = useState<CardConfig>(
    () => initialConfig ?? blankConfig(templates[0].id),
  );
  const [tab, setTab] = useState<MobileTab>("edit");

  // Phase 3 state: the saved card id, the published slug, and status messages.
  const [cardId, setCardId] = useState<string | undefined>(initialCardId);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const template = getTemplate(config.templateId) ?? templates[0];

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
  function setPhotos(photos: string[]) {
    setConfig((c) => ({ ...c, photos }));
  }
  function selectTemplate(id: string) {
    // Trim photos to what the chosen template lays out well, to avoid overflow.
    const limit = getTemplate(id)?.maxPhotos ?? MAX_PHOTOS;
    setConfig((c) => ({
      ...c,
      templateId: id,
      photos: c.photos.slice(0, limit),
    }));
  }

  // Send unauthenticated users to sign in (card state is not persisted yet).
  function requireAuth(): boolean {
    if (isAuthed) return true;
    router.push("/login?next=/create");
    return false;
  }

  function handleSaveDraft() {
    if (!requireAuth()) return;
    setStatus(null);
    startTransition(async () => {
      const res = await saveCard({ id: cardId, config });
      if (res.ok) {
        setCardId(res.id);
        setStatus("Draft saved.");
      } else {
        setStatus(res.error);
      }
    });
  }

  function handlePublish() {
    if (!requireAuth()) return;
    setStatus(null);
    startTransition(async () => {
      // Save first so the latest edits are persisted, then publish.
      const saved = await saveCard({ id: cardId, config });
      if (!saved.ok) {
        setStatus(saved.error);
        return;
      }
      setCardId(saved.id);
      const res = await publishCard(saved.id);
      if (res.ok) {
        setPublishedSlug(res.slug);
      } else {
        setStatus(res.error);
      }
    });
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
            userId={userId}
            maxPhotos={template.maxPhotos}
            onField={setField}
            onTheme={patchTheme}
            onPreset={applyPreset}
            onPhotos={setPhotos}
            onRequireAuth={requireAuth}
          />

          {/* Save / publish actions */}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={pending}
              className="rounded-lg border border-black/15 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/[.03] disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/[.05]"
            >
              {pending ? "Working…" : "Save draft"}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={pending}
              className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {pending ? "Working…" : "Publish & get link"}
            </button>
          </div>

          {status && (
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400" role="status">
              {status}
            </p>
          )}
          {!isAuthed && (
            <p className="mt-2 text-xs text-zinc-400">
              You&apos;ll be asked to sign in to save or publish.
            </p>
          )}

          {publishedSlug && <PublishPanel slug={publishedSlug} />}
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
