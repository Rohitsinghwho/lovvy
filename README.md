# Lovvy

Personalized, animated birthday & occasion cards you can share on WhatsApp.
Create an experience page in a minute — with a custom message, photos, music,
group contributions, and regional-language support.

Built with **Next.js (App Router) + TypeScript + Tailwind**, backed by
**Supabase**. See [`Architecture.md`](./Architecture.md) for the system design
and [`docs/`](./docs) for per-feature documentation.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in real values
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build / run |
| `npm run lint` | ESLint |
| `npm run typecheck` | Type-check with no emit |
| `npm run test` / `npm run test:watch` | Unit tests (Vitest) |
| `npm run format` | Format with Prettier |

## Status

- **Phase 0 (setup)** — done: scaffold, tooling, folder structure, landing.
- **Phase 1 (template engine + 3 templates)** — done: `CardConfig` + validation,
  template registry, Confetti Burst / Gift Unwrap / Cake & Candles, dev preview
  at `/preview`.
- **Phase 2 (editor with live preview)** — done: `/create` template picker +
  form + theme controls with a phone-framed live preview, mobile-first.
- **Phase 3 (auth + saving + public links)** — done: Supabase auth (email +
  Google), `cards`/`profiles` with RLS, save/publish, public `/c/[slug]`,
  dashboard. Requires a Supabase project + running `supabase/migrations/0001_init.sql`.

Remaining feature phases (media, sharing, AI, group cards, scheduling,
monetization) follow one at a time — see [`docs/`](./docs).

## Supabase setup

Phase 3 needs a Supabase project. Put its keys in `.env.local` (see
`.env.example`), run `supabase/migrations/0001_init.sql` in the SQL Editor, and
set the auth URL config + providers. Details in
[`docs/phase-3-auth-saving.md`](./docs/phase-3-auth-saving.md).
