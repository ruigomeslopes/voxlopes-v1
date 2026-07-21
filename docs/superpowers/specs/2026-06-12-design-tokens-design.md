# Design tokens — voxlopes

**Date:** 2026-06-12
**Status:** Approved (visual approval via brainstorm companion; WCAG tone adjustments to 4 accent values approved 2026-06-13)
**Closes ADR 005 gaps:** per-theme accent colors, dark-mode palette. Also fixes typography (PRD "Fontes" section was empty).

## Context

The source PRD specifies only "quero a cor laranja!" for color and nothing for fonts or dark mode. The F0 design doc fixed the primary accent at `#994532` (warm rust, from the approved demo) and deferred the rest to F1. This spec completes the palette and typography. All choices below were approved visually by Diogo on 2026-06-12.

## Decisions

1. **Typography:** Fraunces (display/headings) + Inter (body/UI), loaded via `next/font`. Type scale and spacing use Tailwind defaults — no custom tokens until needed.
2. **Accent system is single-variable:** thematic pages and the user accent picker drive the same `--color-accent` token. A thematic page sets its accent via `data-theme`; the user's picker choice (persisted to localStorage) sets `data-accent` on `<html>` and overrides the page theme.
3. **Accent palette: "Terrosa"** — desaturated, warm, cohesive with the rust primary.
4. **Dark mode: warm dark** — brown-tinted neutrals derived from the demo's warm light neutrals, not pure grays. Toggled by a `.dark` class on `<html>`, persisted to localStorage, 0.3s ease transition (per PRD).

## Token architecture

Three layers, all CSS custom properties defined in Tailwind 4 `@theme` (in `globals.css`):

1. **Primitives** — raw values (neutral scales, the 5×2 accent values, type families). Never consumed by components.
2. **Semantic tokens** — what components use: `--color-bg`, `--color-surface`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-on-accent`, `--color-error`, `--font-display`, `--font-sans`. The `.dark` class remaps semantic color tokens to dark primitives.
3. **Runtime accent resolution** — `--color-accent` is the only runtime-mutable token:
   - No attribute → default rust.
   - `[data-theme="livros|futebol|videojogos|viagens"]` (set by thematic page layouts) → theme accent.
   - `[data-accent="<preset>"]` on `<html>` (set by the settings picker, from localStorage) → overrides `data-theme` via selector order/specificity.

## Palette

### Neutrals

| Token | Light | Dark |
|---|---|---|
| `bg` | `#FCF8F7` | `#141312` |
| `surface` | `#F4F0EF` | `#211F1E` |
| `border` | `#E5E2E1` | `#3A3735` |
| `text` | `#1C1B1B` | `#E5E2E1` |
| `text-muted` | `#5E5F5C` | `#8F8B88` |
| `error` | `#BA1A1A` | `#FFB4A4` |

### Accents ("Terrosa") — the 5 picker presets

| Preset | Light | Dark |
|---|---|---|
| Default (rust) | `#994532` | `#CB6E57` |
| Livros (mustard) | `#8A630F` | `#BB8C2E` |
| Futebol (grass) | `#35743F` | `#5FA06B` |
| Videojogos (violet) | `#6B5B9A` | `#9183C2` |
| Viagens (ocean) | `#34618E` | `#5F8BBA` |

Four values were tone-adjusted (same hue) from the originally approved palette to pass the contrast tests, re-approved 2026-06-13: livros light `#A07212`→`#8A630F`, futebol light `#3A7D44`→`#35743F`, default dark `#B55A46`→`#CB6E57`, livros dark `#C29335`→`#BB8C2E`.

`on-accent` is `#FFFFFF` for all presets in both modes. **Constraint (dark mode):** dark accents clear only the 3:1 non-text threshold against white (livros dark = 3.04:1), so text set in `on-accent` on a dark-mode accent fill must be large-scale text (≥ 18.7px bold / 24px regular) or the component must use another pattern — normal-size white text on dark accent fills fails AA. Applies to F2+ component work.

### Sub-state colors (filter chips)

Sub-states reuse accent primitives — no new hues. Per the PRD's livros mapping (verde/roxo/laranja):

| Livros sub-state | Primitive |
|---|---|
| A ler | grass `#35743F` |
| Lista de desejos | violet `#6B5B9A` |
| Lidos | rust `#994532` |

Future themes' sub-states (F5) pick from the same primitive pool. Dark mode uses each primitive's dark variant.

## Testing

- Automated contrast check (Vitest unit test over the token table): every `text`/`text-muted` on `bg`/`surface` ≥ 4.5:1; every accent on `bg`/`surface` ≥ 4.5:1 (accents render as link text, per PRD) and ≥ 3:1 against `on-accent` for filled UI, in both modes. A failing accent is adjusted in tone, never in hue, and re-approved.
- Playwright (F1/F2): accent + dark-mode persistence across reloads (already in roadmap).

## Out of scope

- Type scale, spacing, radius, shadow, motion tokens (Tailwind defaults until a real need appears).
- Component-level tokens (dock glassmorphism etc.) — defined with their components in F2.
- Exact picker UI — F2 (settings popover).
