# Phase 3 — Auth + Saving + Public Links

**Goal:** sign in, save/publish cards to the database, and open a published card
at a public `/c/[slug]` link. Backed by Supabase (Postgres + Auth) with Row
Level Security.

## What it does
- **Sign in** at `/login` via email magic link or Google (`components/auth/LoginForm`).
- **Save a draft** or **publish** from the editor. Publishing assigns a unique
  readable slug and flips status to `published`.
- **Public card** at `/c/<slug>` — server-rendered from the DB, openable by
  anyone (no login), e.g. in an incognito window.
- **Dashboard** at `/dashboard` — your cards with edit / copy link / open / delete.

## Supabase setup (one-time, manual)
1. Create a Supabase project; put its keys in `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`).
2. Run **`supabase/migrations/0001_init.sql`** in the Supabase SQL Editor.
3. Auth → URL Configuration: Site URL `http://localhost:3000`, redirect
   `http://localhost:3000/**`. Enable Email; configure Google provider.

## How it works

### Supabase clients (`lib/supabase/`)
| File | Use |
|---|---|
| `client.ts` | Browser client (anon key) for client components |
| `server.ts` | Request-scoped server client (cookies) for RSC / actions / routes |
| `admin.ts` | Service-role client — **server-only**, bypasses RLS (future use) |
| `middleware.ts` | Refreshes the auth cookie; wired via root `middleware.ts` |
| `types.ts` | Typed `Database` schema for type-safe queries |

### Auth flow
`LoginForm` calls `signInWithOtp` (magic link) or `signInWithOAuth` (Google),
both redirecting to **`/auth/callback`**, which calls `exchangeCodeForSession`
to set the cookie, then redirects (same-site `next` only — open-redirect safe).
`/auth/signout` clears the session. `lib/auth.ts#getCurrentUser` reads the user
in server components.

### Data model + RLS (`supabase/migrations/0001_init.sql`)
- `profiles` (auto-created on signup via trigger) — owner-only.
- `cards` (`owner_id`, unique `slug`, `template_id`, `config` jsonb, `status`,
  timestamps). RLS: **owners do everything with their own cards; anyone can read
  a `published` card** (powers the public page). `updated_at` auto-maintained.

### Save / publish (`lib/card-actions.ts`, Server Actions)
- `saveCard` — insert/update a draft (config run through `normalizeCardConfig`).
- `publishCard` — assign a unique slug (retry on the rare collision via the
  unique constraint), set `status = published`.
- `deleteCard` — owner-only delete.
All also scope by `owner_id` as defense-in-depth on top of RLS.

### Pages
- `/create` loads an existing card when `?id=` is owned by the user; the editor
  gained a **Save draft / Publish** bar and a post-publish share panel.
- `/c/[slug]` server-renders the published card (reads via the public RLS rule).
- `/dashboard` lists the user's cards with actions.

## Security notes
- Secrets stay server-side; only `NEXT_PUBLIC_*` reach the browser.
- RLS is the real guard; `.eq("owner_id", …)` is belt-and-braces.
- The callback only honors same-site relative `next` redirects.

## Testing
Pure logic (slug generation used by publish) is unit-tested (`lib/slug.test.ts`).
The full auth→save→publish→public flow depends on a live Supabase project and is
verified manually (see the done-when checklist). Automated e2e (Playwright)
comes in a later phase.

## Done-when checklist
- [ ] Run the migration in Supabase
- [ ] Sign in (magic link and/or Google)
- [ ] Publish a card and get a `/c/<slug>` link
- [ ] Open that link in an incognito window and see the card
- [x] lint ✓ · typecheck ✓ · test (36) ✓ · build ✓
