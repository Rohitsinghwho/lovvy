"use client";

// The editor form: names, message, and theme controls. It is "dumb" — it holds
// no state and reports every change up to CardEditor via callbacks.

import type { CardConfig, CardTheme, EditableField, FontKey } from "@/lib/types";
import { FONT_KEYS, LIMITS } from "@/lib/card-config";
import { FONT_LABELS, THEME_PRESETS } from "@/lib/editor-defaults";
import { PhotoUploader } from "./PhotoUploader";

const inputClass =
  "mt-1 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-white/15 dark:bg-zinc-900 dark:focus:border-zinc-500";

export function EditorForm({
  config,
  editableFields,
  userId,
  maxPhotos,
  onField,
  onTheme,
  onPreset,
  onPhotos,
  onRequireAuth,
}: {
  config: CardConfig;
  editableFields: readonly EditableField[];
  userId?: string;
  maxPhotos: number;
  onField: (key: "recipientName" | "senderName" | "message", value: string) => void;
  onTheme: (patch: Partial<CardTheme>) => void;
  onPreset: (theme: CardTheme) => void;
  onPhotos: (photos: string[]) => void;
  onRequireAuth: () => void;
}) {
  const showMessage = editableFields.includes("message");
  const showPhotos = editableFields.includes("photos");
  const showTheme = editableFields.includes("theme");

  return (
    <div className="space-y-5">
      {/* Names */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Recipient&apos;s name
          <input
            className={inputClass}
            value={config.recipientName}
            maxLength={LIMITS.recipientName}
            placeholder="e.g. Aarav"
            onChange={(e) => onField("recipientName", e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Your name
          <input
            className={inputClass}
            value={config.senderName}
            maxLength={LIMITS.senderName}
            placeholder="e.g. Riya"
            onChange={(e) => onField("senderName", e.target.value)}
          />
        </label>
      </div>

      {/* Message */}
      {showMessage && (
        <label className="block text-sm font-medium">
          Message
          <textarea
            className={`${inputClass} min-h-28 resize-y`}
            value={config.message}
            maxLength={LIMITS.message}
            placeholder="Write your wish…"
            onChange={(e) => onField("message", e.target.value)}
          />
          <span className="mt-1 block text-right text-xs text-zinc-400">
            {config.message.length}/{LIMITS.message}
          </span>
        </label>
      )}

      {/* Photos */}
      {showPhotos && (
        <PhotoUploader
          value={config.photos}
          userId={userId}
          max={maxPhotos}
          onChange={onPhotos}
          onRequireAuth={onRequireAuth}
        />
      )}

      {/* Theme */}
      {showTheme && (
        <div className="space-y-3">
          <p className="text-sm font-medium">Theme</p>

          {/* Preset palettes */}
          <div className="flex flex-wrap gap-2">
            {THEME_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                title={p.name}
                aria-label={`Apply ${p.name} theme`}
                onClick={() => onPreset(p.theme)}
                className="h-8 w-8 rounded-full border border-black/10 shadow-sm dark:border-white/20"
                style={{
                  background: `linear-gradient(135deg, ${p.theme.primary}, ${p.theme.secondary})`,
                }}
              />
            ))}
          </div>

          {/* Custom colors + font */}
          <div className="flex flex-wrap items-end gap-4">
            <ColorInput
              label="Primary"
              value={config.theme.primary}
              onChange={(primary) => onTheme({ primary })}
            />
            <ColorInput
              label="Secondary"
              value={config.theme.secondary}
              onChange={(secondary) => onTheme({ secondary })}
            />
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Font
              <select
                className={`${inputClass} py-1.5`}
                value={config.theme.font}
                onChange={(e) => onTheme({ font: e.target.value as FontKey })}
              >
                {FONT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {FONT_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

// A labelled native color picker. Native <input type="color"> only accepts
// 6-digit hex, which matches our theme color format.
function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
      {label}
      <span className="mt-1 flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded border border-black/10 bg-transparent dark:border-white/15"
        />
        <code className="text-xs text-zinc-500 dark:text-zinc-400">{value}</code>
      </span>
    </label>
  );
}
