"use client";

// Photo uploader for the editor. Validates + compresses on the client, then
// uploads to the `card-photos` Storage bucket under the user's own folder and
// stores the resulting public URLs in the card config.

import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";
import {
  validateImageFile,
  extensionForType,
  MAX_PHOTOS,
} from "@/lib/upload";

export function PhotoUploader({
  value,
  userId,
  max = MAX_PHOTOS,
  onChange,
  onRequireAuth,
}: {
  value: string[];
  userId?: string;
  /** Per-template photo limit (falls back to the global ceiling). */
  max?: number;
  onChange: (photos: string[]) => void;
  onRequireAuth: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    // Uploading requires a signed-in user (the folder is their user id).
    if (!userId) {
      onRequireAuth();
      return;
    }

    const remaining = max - value.length;
    if (remaining <= 0) {
      setError(`This template fits up to ${max} photo${max === 1 ? "" : "s"}.`);
      return;
    }

    const picked = Array.from(files).slice(0, remaining);
    setBusy(true);
    const supabase = createClient();
    const added: string[] = [];

    try {
      for (const file of picked) {
        const check = validateImageFile(file);
        if (!check.ok) {
          setError(check.error);
          continue;
        }

        // Shrink to a sensible size before upload (also strips most metadata).
        const compressed = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
        });

        const type = compressed.type || file.type;
        const path = `${userId}/${crypto.randomUUID()}.${extensionForType(type)}`;

        const { error: upErr } = await supabase.storage
          .from("card-photos")
          .upload(path, compressed, { contentType: type, upsert: false });
        if (upErr) {
          setError(upErr.message);
          continue;
        }

        const { data } = supabase.storage
          .from("card-photos")
          .getPublicUrl(path);
        added.push(data.publicUrl);
      }

      if (added.length) onChange([...value, ...added]);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeAt(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <p className="text-sm font-medium">
        Photos
        <span className="ml-1 text-xs font-normal text-zinc-400">
          {value.length}/{max}
        </span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {value.map((url, i) => (
          <div
            key={url}
            className="relative h-16 w-16 overflow-hidden rounded-lg border border-black/10 dark:border-white/15"
          >
            {/* User photos are compressed client-side; a plain img is fine. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(i)}
              aria-label="Remove photo"
              className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
            >
              ×
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-black/20 text-2xl text-zinc-400 hover:bg-black/[.03] disabled:opacity-60 dark:border-white/25 dark:hover:bg-white/[.05]"
          >
            {busy ? "…" : "+"}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
      {!userId && (
        <p className="mt-1 text-xs text-zinc-400">Sign in to add photos.</p>
      )}
    </div>
  );
}
