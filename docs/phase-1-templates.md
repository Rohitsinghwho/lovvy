# Phase 1 — Template Engine + First Templates

**Goal:** a config-driven template system plus three polished animated
templates, viewable via a dev preview route.

## What it does

A card is fully described by a `CardConfig` object. Each template is a React
component that renders purely from that config — it knows nothing about the
editor or other templates. A central registry lists the available templates, so
adding one is a single component file plus a single registry entry.

## How it works

### Data shapes (`lib/types.ts`)
`CardConfig` = `{ templateId, recipientName, senderName, message, photos[],
musicId?, theme, extras? }`. `theme` = `{ primary (hex), secondary (hex),
font (FontKey) }`. Templates receive `TemplateProps = { config }`.

### Config validation (`lib/card-config.ts`)
`normalizeCardConfig(unknown)` turns arbitrary input into a safe `CardConfig`:
- trims + collapses whitespace, caps lengths (name 60, message 600);
- keeps only `http(s)` photo URLs, max 10;
- validates theme colors as hex (`isHexColor`) and `font` against an allowlist,
  falling back to `DEFAULT_THEME` otherwise;
- keeps `extras` only when it's a plain object.
It **never throws**. This matters because published cards' configs come from the
database and get rendered into public HTML (including inline styles) — untrusted.

### Registry (`lib/templates.ts`)
One array of `TemplateDef` entries + helpers `listTemplates`, `getTemplate`,
`templateExists`, `getTemplateIds`. All consumers go through these.

### The three templates (`components/templates/`)
All client components; animate with `framer-motion` + `canvas-confetti`; share
`shared.tsx` (themed `TemplateFrame`, `fireConfetti`) and `lib/color.ts`
(`withAlpha`). Confetti respects `prefers-reduced-motion`.

| Template | id | Interaction |
|---|---|---|
| Confetti Burst | `confetti-burst` | Auto-fires confetti; "Celebrate again" re-fires |
| Gift Unwrap | `gift-unwrap` | Tap the box to unwrap the wish |
| Cake & Candles | `cake-candles` | Tap to blow out the candle, then reveal |
| Photo Collage | `photo-collage` | Scrapbook of tilted polaroids; photos are the centerpiece (added post-Phase 4) |

Each `TemplateDef` also declares `maxPhotos` — how many photos it lays out
without overflowing (3 for the first three, 4 for Photo Collage). The editor
enforces this per template (see `docs/phase-4-media.md`).

### Preview routes
- `/preview` — lists all templates.
- `/preview/[templateId]` — renders one with `sampleConfig`. Known ids are
  prerendered (`generateStaticParams`); the route is `instant = false` (blocking)
  because it reads `params`; unknown ids `notFound()` → 404.

## Tests
`lib/color.test.ts`, `lib/card-config.test.ts`, `lib/templates.test.ts`
(registry invariants; `canvas-confetti` is mocked so the browser-only lib never
runs in Node). Plus the existing `lib/slug.test.ts`. **31 tests total.**

## Done-when checklist
- [x] 3 templates render from `CardConfig` on desktop and mobile
- [x] Smooth animations (verified in-browser at desktop + 375px)
- [x] lint ✓ · typecheck ✓ · test (31) ✓ · build ✓
