# Lovvy Documentation

This folder holds per-feature and per-phase documentation. Each feature gets its
own doc describing **what it does, how it works, and the technical details**, so
the behavior can be understood later without re-reading all the code.

- High-level architecture lives in [`../Architecture.md`](../Architecture.md).
- The product roadmap lives in `PLAN.md` at the repo root (local only — it is
  gitignored and not pushed to GitHub).

## Index

| Doc | Covers |
|---|---|
| [phase-0-setup.md](./phase-0-setup.md) | Project scaffold, tooling, folder structure, test harness |
| [phase-1-templates.md](./phase-1-templates.md) | Template engine (CardConfig, validation, registry) + first 3 templates |
| [phase-2-editor.md](./phase-2-editor.md) | `/create` editor: template picker, form, theme controls, live preview |
| [phase-3-auth-saving.md](./phase-3-auth-saving.md) | Supabase auth, save/publish, RLS, public `/c/[slug]`, dashboard |
| [phase-4-media.md](./phase-4-media.md) | Photo uploads to Supabase Storage (compression, limits), shown on cards |

## Conventions

- When a new feature is built, add or update its doc here in the same change.
- Document the feature's purpose, its user-facing behavior, and the key
  technical details (data flow, important files, edge cases).
- Hard-to-follow code should also carry explanatory comments at the code itself.
