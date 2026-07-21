# 008 — Dark-mode accent contrast

## Context
Lighthouse renders the site in dark mode (next-themes `defaultTheme="system"`) and flagged contrast failures. White labels (`--on-accent: #FFFFFF`) on the vibrant dark-mode accent fills score only 3.04–3.57:1 — below the WCAG AA 4.5:1 floor for small text. Every filled accent surface is affected: `*-cta` buttons, the contact send button, the `category-badge` (`ArticleHero`), and the videojogos CTA. The labels are 14px / `text-xs`, normal weight, so the large-text 3:1 allowance does not apply.

The old `tokens.test.ts` only asserted 3:1 for filled UI (`%s reaches 3:1 against on-accent`). That bound is valid for ≥18px or bold large text but masks the small-text failures here.

Two related sources of failure were also found:
- `CounterPills` used hardcoded hex tones (`text-[#a85e10]…`) identical in both modes, scoring 2.5–3.78:1 on the dark surface — bypassing the token system.
- Tinted chips: `LampHero` tag (`bg-accent/15 text-accent`, 3.78) and `text-text-muted` chips on `bg-text/5` (`NowPlayingHero` platforms, `ViagensPage` status, 4.28).

## Decision
- **`--on-accent` is mode-aware:** `#FFFFFF` in `:root` (light), `#1C1B1B` in `.dark`. Dark text on each dark accent clears AA: default 4.83, livros 5.65, futebol 5.51, videojogos 5.10, viagens 4.82. No accent hexes change; the fills stay vibrant.
- **Accent-colored text and tinted chips use validated tokens, never hardcoded hex.** The five theme accents are exposed as Tailwind utilities (`--color-accent-*` in `@theme inline`) so components reference proven tokens — the full set for consistency, though CounterPills uses three (default/futebol/videojogos) for its distinct slots.
- **The contrast test enforces 4.5:1** for the filled-UI accent/on-accent pairing in both modes.

## Consequences
- Dark-mode accent buttons and badges render a dark label instead of white; light mode is unchanged.
- `CounterPills` slots use `accent-default` / `accent-futebol` / `accent-videojogos` (terracotta / green / purple), proven ≥4.5:1 as text on `--bg`/`--surface` in both modes by the existing `ACCENTS … as link text` test.
- The `LampHero` lit-spotlight tag becomes a solid accent pill (`bg-accent text-on-accent`); the muted chips switch to `text-text`.
- The strengthened `tokens.test.ts` guards against re-introducing low-contrast filled UI.
