# Lovvy — Architecture

> Living document. Update this whenever something worth noting changes in the
> architecture of the application. See `PLAN.md` (local only, not in git) for the
> full product roadmap, and `docs/` for per-feature documentation.

## 1. What Lovvy is

Lovvy is a web app for creating **personalized, animated "experience pages"** for
birthdays and other occasions — a shareable link (mainly for WhatsApp) with a
custom message, photos, music, and optional group contributions.

## 2. High-level shape

Lovvy is a **single Next.js application** (App Router). The frontend and the
backend API routes live in the same project; there is no separate backend
server. Persistent state, auth, and file storage are provided by **Supabase**.

```
                       ┌──────────────────────────────────────────┐
         Browser  ───▶ │  Next.js app (Vercel)                      │
                       │                                            │
                       │  app/(marketing)   landing, pricing        │
                       │  app/create        editor + live preview   │
                       │  app/c/[slug]      public card (SSR)       │
                       │  app/g/[inviteCode] group contribution     │
                       │  app/dashboard     my cards                │
                       │  app/api/*         server route handlers   │
                       └───────┬───────────────────────┬────────────┘
                               │                        │
                 server-only   │                        │  (server-only secrets)
                               ▼                        ▼
                   ┌───────────────────┐     ┌────────────────────────┐
                   │  Supabase          │     │  External APIs          │
                   │  Postgres + RLS    │     │  Anthropic (AI messages)│
                   │  Auth              │     │  Razorpay (payments)    │
                   │  Storage (photos)  │     └────────────────────────┘
                   └───────────────────┘
```

## 3. Key decisions (from PLAN.md, not to be re-debated)

| Area | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript (strict) |
| Styling | Tailwind CSS (v4) |
| Animation | Framer Motion, canvas-confetti, Lottie (as needed) |
| Backend / DB / Auth / Storage | Supabase (Postgres, Auth, Storage) |
| AI messages | Anthropic API via a server-side route |
| Payments | Razorpay |
| OG images | Next.js `ImageResponse` |
| Hosting | Vercel |
| Testing | Vitest (unit), Playwright (e2e, later) |

## 4. Core architectural pattern: the template system

Each card template is a React component that takes a **`CardConfig` JSON** and
renders the animated card. Adding a template must never require changing the
editor. (Defined in PLAN.md §5; **implemented in Phase 1.**)

- **`lib/types.ts`** — `CardConfig`, `CardTheme`, `FontKey`, `TemplateProps`.
- **`lib/card-config.ts`** — `normalizeCardConfig(unknown)` turns untrusted
  input into a safe config (defaults, length caps, hex-color + font allowlist,
  http(s)-only photos). Never trusts raw config; never throws.
- **`lib/templates.ts`** — the registry. One entry per template
  (`id`, `name`, `category`, `component`, `editableFields`, `isPremium`,
  `description`) plus helpers: `listTemplates`, `getTemplate`, `templateExists`,
  `getTemplateIds`. **Every consumer goes through these helpers**, so adding a
  template is one component file + one registry entry.
- **`components/templates/*`** — the template components (client components).
  They import only `CardConfig` + shared helpers (`shared.tsx` for the themed
  frame and confetti; `lib/color.ts` for `withAlpha`). Animation via
  `framer-motion` + `canvas-confetti`.
- **`app/preview/[templateId]`** — dev route that renders any template with a
  sample config; `app/preview` lists them.

Templates isolate all per-template logic; the editor and public page stay
generic and only ever hand a template a `CardConfig`.

## 5. Security posture

- **Secrets stay server-side.** Only `NEXT_PUBLIC_*` env vars reach the browser.
  All AI and payment calls go through `app/api/*` route handlers.
- **Row Level Security** on every Supabase table: owners manage their own rows;
  published cards are publicly readable by slug only. (From Phase 3.)
- **Input validation** server-side for uploads and API payloads.
- **Rate limiting / abuse checks** on the AI endpoint. (From Phase 6.)
- Payment webhooks verify the provider signature. (From Phase 10.)

## 6. Current state

**Phase 0 (setup) — done.** Next.js 16 + TypeScript (strict) + Tailwind v4 +
ESLint + Prettier + Vitest; PLAN folder structure with placeholder routes;
`.env.example` committed (secrets in `.env.local`, gitignored).

**Phase 1 (template engine + first templates) — done.**
- `CardConfig` types + `normalizeCardConfig` validation.
- Template registry (`lib/templates.ts`) with helpers.
- 3 animated templates: Confetti Burst, Gift Unwrap, Cake & Candles.
- Dev preview routes (`/preview`, `/preview/[templateId]`).

**Phase 2 (editor with live preview) — done.**
- `/create` editor (`components/editor/*`): template picker, form (names,
  message, theme presets/colors/font), phone-framed live preview.
- Client state only (a single `CardConfig`); mobile-first with an Edit/Preview
  toggle. `lib/editor-defaults.ts` holds presets + the blank config.
- `TemplateFrame` now fills its container, so templates render both full-screen
  and inside the editor's phone frame.

**Phase 3 (auth + saving + public links) — done (needs Supabase project live).**
- **Supabase** wired: clients in `lib/supabase/*`, session refresh via
  `middleware.ts`, typed `Database` schema.
- **Auth**: `/login` (email magic link + Google), `/auth/callback`,
  `/auth/signout`; `lib/auth.ts#getCurrentUser`.
- **Data**: `profiles` + `cards` tables with **Row Level Security**
  (`supabase/migrations/0001_init.sql`) — owners manage their own; published
  cards publicly readable.
- **Actions** (`lib/card-actions.ts`): `saveCard`, `publishCard` (unique slug),
  `deleteCard`. Editor gained save/publish + share panel.
- **Public page** `/c/[slug]` server-renders published cards; `/dashboard`
  lists the user's cards.
- 36 unit tests; build + render verified. Full flow needs the migration run and
  a sign-in (manual).

**Phase 4 (media uploads) — done (needs Storage bucket live).**
- `card-photos` public Storage bucket + RLS (`supabase/migrations/0003_storage.sql`):
  users write only their own folder; size/type limits enforced by the bucket.
- `components/editor/PhotoUploader.tsx`: validate (`lib/upload.ts`) → compress
  (`browser-image-compression`) → upload → store public URLs in `config.photos`.
- Templates render photos via `CardPhotos`/`CardImage` in `shared.tsx`; `photos`
  added to editable fields.
- 42 unit tests. Upload flow needs the Storage migration run (manual).

External APIs still pending: Anthropic (AI messages, Phase 6), Razorpay
(payments, Phase 10).

## 7. Directory map

```
app/
  (marketing)/      landing (serves "/")
  create/           editor (Phase 2)
  c/[slug]/         public card, SSR (Phase 3)
  g/[inviteCode]/   group contribution (Phase 7)
  dashboard/        my cards (Phase 3)
  api/              route handlers (ai, upload, webhooks)
  preview/          dev-only template previews
components/
  templates/        one component per card template (+ shared.tsx)
  editor/
  ui/
lib/
  slug.ts           slug + token helpers (tested)
  types.ts          CardConfig and friends
  card-config.ts    config validation/normalization (tested)
  templates.ts      template registry + helpers (tested)
  color.ts          withAlpha hex->rgba helper (tested)
  sample-config.ts  sample configs for previews/tests
  (supabase.ts, ai.ts — later phases)
docs/               per-feature documentation
Architecture.md     this file
```
