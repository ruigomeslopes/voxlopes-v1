# 010 — Nocturno design tokens

## Context
ADR 009 retires the Terrosa palette. The maximalist direction chosen in the F7.0 brainstorm is "Nocturno": a dark-first cinematic canvas with orange as the global brand and one neon accent per world. This ADR fixes the token contract that `globals.css` implements; it supersedes ADR 008 (dark-mode accent contrast), folding its strengthened 4.5:1 filled-UI bound into the new contract.

## Decision
- **Token NAMES are preserved** (`bg`, `surface`, `text`, `text-muted`, `border`, `accent`, `on-accent`, `accent-*`) so existing components render unchanged; only values change and new tokens are added (`surface-2`, `text-faint`, `ok`, `accent-lt`, `accent-world`, `games-2`).
- **Dark "Nocturno" is canonical** (default theme dark); **light "Lúmen" is retained** and mode-aware (`:root` light / `.dark` dark blocks).
- **`--accent` = global orange brand** (`#FF6A1A` dark), overridden only by the user's accent picker (`data-accent`). **`--accent-world`** carries the per-`data-theme` neon (games `#8B6CFF`, futebol `#3DE07B`, livros `#FFB347`, viagens `#4FA8FF`) for use inside world sections.
- **Per-status book colours** (added F7.4, additive — no new ADR): `--book-read` (orange, dark `#FF8A3D` / light `#9A4A0E`), `--book-reading` (green, reuses the futebol family `#3DE07B` / `#1F7A45`), `--book-wishlist` (purple, dark `#B69CFF` / light `#5B43B8`). Semantic status colours for the Livros world (PRD: lidos/em-leitura/desejos), distinct from `--accent-world` amber. Exposed as `--color-book-*` (Tailwind `text-book-*`/`border-book-*`) and held to the same ≥4.5:1-as-text contrast bound in `tokens.test.ts`.
- **Contrast contract** (`tokens.test.ts`): `text`/`text-muted` ≥ 4.5:1 on `bg`/`surface`; `text-faint` ≥ 3:1 (decorative/large only); every `accent-*` and `games-2` ≥ 4.5:1 as text on `bg`/`surface`; every `accent-*` ≥ 4.5:1 against `on-accent` as filled UI. Inline body accent text uses `accent-lt`, never `accent`.
- **Typography:** Fraunces (display), Inter (body/UI), Space Grotesk (`--font-mono-hud`, HUD/counters/coords).
- **Depth vocabulary:** `.surface-glass`, `.glow-accent`, `.neon-ring` (driven by `currentColor`), `.grain`; elevations via Tailwind arbitrary shadows. All motion respects `prefers-reduced-motion`.
- **Dark-islands:** sections whose metaphor is intrinsically dark stay dark in both themes (decided per world in F7.2+).

## Consequences
- A single global reskin lands without component churn; world-specific neon usage (`accent-world`) is adopted incrementally as each world is rebuilt.
- `tokens.test.ts` guards the contrast contract in both modes.
- ADR 008 is historical; its rule lives on in the ADR-010 filled-UI assertion.
