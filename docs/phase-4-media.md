# Phase 4 — Media Uploads

**Goal:** add photos to cards — uploaded to Supabase Storage with client-side
compression and size/type limits, validated server-side, and shown in the
editor, live preview, and published page.

## Supabase setup (one-time, manual)
Run **`supabase/migrations/0003_storage.sql`** in the Supabase SQL Editor. It
creates a **public** `card-photos` bucket with a 5 MB file-size limit and
JPEG/PNG/WebP-only MIME allowlist, plus RLS policies so a signed-in user can
write only to their own `<user_id>/…` folder, while anyone can read.

## How it works

### Upload flow (`components/editor/PhotoUploader.tsx`)
1. User picks image(s). `validateImageFile` (in `lib/upload.ts`) rejects
   non-images and files over 8 MB with a clear message.
2. `browser-image-compression` resizes to ≤1600px / ≈1 MB (also strips most
   metadata).
3. The compressed blob is uploaded to `card-photos` at
   `<userId>/<uuid>.<ext>` via the authenticated browser client.
4. The public URL is appended to `config.photos`.
Thumbnails show in the editor; each can be removed. Uploading while signed out
triggers the sign-in redirect.

**Per-template limit:** each template declares `maxPhotos` (how many it lays out
without overflow). The uploader shows an `N/max` count and hides the add button
at the limit; switching to a template that allows fewer trims the extras, and
templates also cap their render defensively. `MAX_PHOTOS` (6) is the global
ceiling.

### Validation — client **and** server
- **Client:** `lib/upload.ts` (`validateImageFile`, type/size limits) — tested.
- **Server:** the Storage bucket enforces `file_size_limit` + `allowed_mime_types`,
  and RLS enforces that the path's first folder is the uploader's user id. On
  save, `normalizeCardConfig` keeps only `http(s)` photo URLs (max 10).

### Display (`components/templates/shared.tsx`)
`CardPhotos` renders the first photo as a circular hero (themed ring) and any
extras as a small strip; it renders nothing when there are no photos, so every
template includes it unconditionally. `CardImage` wraps a plain `<img>` (photos
are pre-compressed, so no `next/image` remote-host setup is needed). All three
templates show photos; `photos` was added to their `editableFields`.

## Security notes
- Users can only write to their own Storage folder (RLS on `storage.objects`).
- Bucket-level MIME + size limits can't be bypassed by the client.
- Public bucket = published cards load images with no auth; drafts' images are
  technically readable by URL too (acceptable — URLs are unguessable UUIDs).

## Tests
`lib/upload.test.ts` covers `validateImageFile` (accept/reject by type + size,
boundary) and `extensionForType`. **42 tests total.**

## Done-when checklist
- [ ] Run `0003_storage.sql` (bucket + policies)
- [ ] Upload a photo in the editor; it appears in the live preview
- [ ] Publish; the photo shows on the public `/c/<slug>` page
- [ ] A non-image or oversized file is rejected with a message
- [x] lint ✓ · typecheck ✓ · test (42) ✓ · build ✓
