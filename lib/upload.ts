// Pure helpers + limits for image uploads. Tested; used by the PhotoUploader.
// The actual upload goes browser -> Supabase Storage; these guard the client
// side, while the Storage bucket enforces size/type server-side too.

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

/** Max accepted file size BEFORE client-side compression. */
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

/** Max photos per card (UX limit; normalizeCardConfig caps at a higher ceiling). */
export const MAX_PHOTOS = 6;

export type FileLike = { type: string; size: number };

/** Validate a selected file's type and size. Never throws. */
export function validateImageFile(
  file: FileLike,
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as AllowedImageType)) {
    return { ok: false, error: "Only JPG, PNG, or WebP images are allowed." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "That image is too large (max 8 MB)." };
  }
  return { ok: true };
}

/** File extension for a stored object, from its MIME type. */
export function extensionForType(type: string): string {
  switch (type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/jpeg":
    default:
      return "jpg";
  }
}
