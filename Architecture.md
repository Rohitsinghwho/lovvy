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
editor. A central registry (`lib/templates.ts`, added in Phase 1) maps template
ids to their component and metadata. This keeps templates isolated and the
editor generic. (Defined in detail in PLAN.md §5; implemented from Phase 1.)

## 5. Security posture

- **Secrets stay server-side.** Only `NEXT_PUBLIC_*` env vars reach the browser.
  All AI and payment calls go through `app/api/*` route handlers.
- **Row Level Security** on every Supabase table: owners manage their own rows;
  published cards are publicly readable by slug only. (From Phase 3.)
- **Input validation** server-side for uploads and API payloads.
- **Rate limiting / abuse checks** on the AI endpoint. (From Phase 6.)
- Payment webhooks verify the provider signature. (From Phase 10.)

## 6. Current state

**Phase 0 (setup) — in progress.**
- Next.js + TypeScript (strict) + Tailwind v4 + ESLint scaffolded.
- Prettier configured.
- Folder structure from PLAN.md §4 created with placeholder routes.
- Vitest wired up; first unit tests cover `lib/slug.ts`.
- `.env.example` committed; real secrets live in `.env.local` (gitignored).

Nothing is wired to Supabase or any external API yet.

## 7. Directory map

```
app/
  (marketing)/      landing (serves "/")
  create/           editor (Phase 2)
  c/[slug]/         public card, SSR (Phase 3)
  g/[inviteCode]/   group contribution (Phase 7)
  dashboard/        my cards (Phase 3)
  api/              route handlers (ai, upload, webhooks)
components/
  templates/        one component per card template
  editor/
  ui/
lib/
  slug.ts           slug + token helpers (tested)
  (supabase.ts, ai.ts, templates.ts — later phases)
docs/               per-feature documentation
Architecture.md     this file
```
