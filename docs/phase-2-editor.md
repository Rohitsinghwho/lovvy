# Phase 2 — Editor with Live Preview

**Goal:** `/create` lets a user pick a template and customize a card (names,
message, theme) with a live preview. Client-state only — nothing is saved yet.

## What it does

At `/create` the user:
1. picks a template (horizontal picker),
2. fills in recipient/sender names, a message, and a theme (preset palettes,
   custom primary/secondary colors, font), and
3. watches a **phone-framed live preview** update on every change.

Mobile-first: on phones an **Edit / Preview** toggle swaps the form and the
preview; on wider screens they sit side by side with a sticky preview.

## How it works

All state lives in `CardEditor` (`components/editor/CardEditor.tsx`) as a single
`CardConfig`. Updates are immutable, so the preview re-renders on each change.
The editor is split into dumb, state-free children:

| File | Role |
|---|---|
| `CardEditor.tsx` | Owns the `CardConfig` + mobile tab; wires everything |
| `TemplatePicker.tsx` | Horizontal template chooser (from the registry) |
| `EditorForm.tsx` | Names, message (with counter), theme presets/colors/font |
| `PhonePreview.tsx` | Renders the selected template in a phone frame |

- The form respects each template's `editableFields` (message/theme are shown
  only if the template declares them).
- Theme presets, font labels, and the initial blank card come from
  `lib/editor-defaults.ts` (pure + tested).
- `PhonePreview` keys the template on `templateId`, so switching templates
  remounts and replays intro animations; text/theme edits update in place.
- `TemplateFrame` was changed to fill its container (`min-h-full flex-1`) so the
  same template renders full-screen on the preview/public routes **and** inside
  the editor's phone frame.

Native `<input type="color">` is used for custom colors (6-digit hex, matching
the theme format). Nothing is persisted — saving/publishing is Phase 3.

## Tests
`lib/editor-defaults.test.ts` covers `blankConfig` (correct shape, fresh theme
object) and `THEME_PRESETS`/`FONT_LABELS` (valid hex, known fonts, unique
names). **36 tests total.** The editor UI itself is verified in-browser
(component/e2e tests come with Playwright later).

## Done-when checklist
- [x] Customize a card (names, message, theme) and see changes live
- [x] Works on a phone-size screen (375px) with Edit/Preview toggle
- [x] lint ✓ · typecheck ✓ · test (36) ✓ · build ✓
