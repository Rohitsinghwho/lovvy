# Phase 0 — Project Setup

**Goal:** a working, committed Next.js project with tooling, the target folder
structure, and a landing placeholder — the foundation for all later phases.

## What was set up

### Framework & tooling
- **Next.js 16 (App Router) + TypeScript** in strict mode.
- **Tailwind CSS v4** for styling.
- **ESLint** via `eslint-config-next`.
- **Prettier** with `prettier-plugin-tailwindcss` (class sorting).
- **Vitest** as the unit-test runner.

### Scripts (`package.json`)
| Script | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` — type safety without emitting |
| `npm run test` | Run unit tests once (Vitest) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run format` | Format the repo with Prettier |

### Folder structure
Created per `PLAN.md` §4. Route pages are placeholders that will be filled in
their respective phases:

- `app/(marketing)/page.tsx` — landing (serves `/`)
- `app/create/` — editor (Phase 2)
- `app/c/[slug]/` — public card, SSR (Phase 3)
- `app/g/[inviteCode]/` — group contribution (Phase 7)
- `app/dashboard/` — my cards (Phase 3)
- `app/api/` — server route handlers (later phases)
- `components/{templates,editor,ui}/` — component homes
- `lib/` — shared logic

### First tested utility: `lib/slug.ts`
Pure helpers for public card links:
- `slugify(text)` — URL-safe, accent-stripped, hyphenated, length-capped base.
- `randomToken(len, random?)` — short token from an unambiguous alphabet
  (no `0/o/1/l/i`); `random` is injectable for deterministic tests.
- `generateCardSlug(name, random?)` — `"<slugified-name>-<token>"`, falling
  back to `card` when the name has no usable characters.

Covered by `lib/slug.test.ts`. This establishes the testing convention: **every
feature with pure logic ships with unit tests.**

### Environment variables
`.env.example` is committed and documents every variable (Supabase, Anthropic,
Razorpay, app URL). Real values go in `.env.local`, which is **gitignored**.
Only `NEXT_PUBLIC_*` variables are exposed to the browser.

### Git hygiene
- `PLAN.md` is gitignored (per project convention) and never pushed.
- `.env*` is ignored, with an explicit exception for `.env.example`.

## Done-when checklist
- [ ] `npm run dev` shows the landing placeholder
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes
- [ ] Repo committed and pushed to GitHub
