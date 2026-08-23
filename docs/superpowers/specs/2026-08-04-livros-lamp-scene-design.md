# Livros LampHero — bedside-lamp scene redesign

**Date:** 2026-08-04
**Phase:** post-F7 polish (F7.4 shipped the current `LampHero`; this is a visual/interaction rebuild of that same component, not a new section)
**Branch:** `feat/livros-lamp-scene`
**Scope:** Replace the current card-and-button `LampHero` with an illustrated bedside-lamp scene (nightstand, lamp, pull-cord switch) that Rui co-designed live with a separate "Claude Design" conversation across several rounds of visual mockups.

## Context

Rui named `/livros` "a jóia da coroa" of the site and wants its opening moment to feel like walking into a reading nook at night, not a generic content card. He iterated the visual concept live with Claude Design (screenshots shared back into this conversation at each round) rather than starting from a description alone:

1. **Round 1 (his own words):** a lamp/lantern illuminating the current book's cover; off = cover still visible but dimmed; on = fully visible. Optionally staged on a nightstand or atop irrelevant book spines, cover facing the user.
2. **Round 2 (mockup):** Claude Design's first pass used a plain triangular "cone" for the lamp shade — Rui rejected the shape (too abstract) but confirmed the underlying mechanic (dim cover behind a "molde" — a reusable template the real cover slots into, never a painted illustration) and Claude Design's own technical breakdown of how to build it (reproduced verbatim below, since it's sound and Rui explicitly endorsed it).
3. **Round 3:** a literal button labelled "Acender/Apagar o candeeiro" was in the mockup — Rui rejected this too: no visible text button; the interactivity should be legible from the lamp illustration itself (a switch or pull-cord you can tell is clickable without being told).
4. **Rounds 4–6:** iterated shade shape (mushroom/dome, recognizable table-lamp silhouette), added a pull-cord + bulb-shaped pull as the click target (replacing the text button), added a nightstand with a drawer beneath the lamp, added a second real book spine beside the cover slot for atmosphere. Rui confirmed the pairing of the two final screenshots (lit + unlit) as the direction to build.

**What already exists (F7.4, `src/components/Livros/LampHero.tsx`):** a lamp-toggle mechanic already ships — a bordered card holding the current/next-read cover, dimmed (`opacity-30 grayscale`) when off, full detail (rating, quote, status tag, wrapped in `<Spotlight>`) when on, toggled by a text button, state persisted to `localStorage` (`readLamp`/`writeLamp` in `livros.ts`). **This spec keeps that mechanic and data flow intact** — spotlight book selection, on/off persistence, the reading/wishlist fallback, the carousel for multiple current reads — and replaces only the *visual shell and the toggle control* around it.

## Claude Design's technical breakdown (endorsed by Rui, adopted here)

> Capa do livro: sempre a tua image-slot/imagem real da Sanity, nunca desenhada. É a única coisa com conteúdo real na cena.
> Resto da cena (mesa, candeeiro, lombadas): construído em CSS/divs simples — formas geométricas, gradientes, sombras — não SVG ilustrativo à mão.
> Lombadas de fundo: retângulos coloridos genéricos, sem texto ou desenho — decoração abstrata.
> Estado apagado: capa com brightness/saturação reduzida + overlay escuro, lombadas quase invisíveis.
> Estado aceso: cone de luz (gradiente radial a partir do candeeiro) que "pinta" a capa e a mesa, capa a 100% de brilho, pequeno glow/bloom.
> Interação: o próprio interruptor/puxador controla o filtro da capa + opacidade do cone de luz + sombra da lombada, com transição suave.

This maps directly onto techniques already used elsewhere in this codebase — `.glow-accent`/`<Spotlight>`'s `box-shadow` halo (`color-mix(in srgb, var(--accent) …)`), `WorldTheme`'s `--accent-world` token — so the lamp's glow is a themed CSS treatment, not a new one-off.

## Locked decisions

1. **Pure CSS/divs for the scene, real `next/image` for the cover.** No SVG illustration, no image assets to author/maintain. The nightstand, lampshade, stem, base, and background "spines" are shaped `div`s with `border-radius`, gradients, and `box-shadow` — this is what makes the scene a reusable template that accepts *any* cover aspect ratio/dimensions from Sanity without breaking, per Claude Design's own reasoning.
2. **Pull-cord replaces the text button.** A thin cord + bulb-shaped pull, rendered as (or wrapping) a `<button>` for native keyboard/click semantics. The existing `aria-label` (`labels.lampOn`/`labels.lampOff` — already-shipped copy, "Apagar/Acender o candeeiro") carries the accessible name; no visible text is needed since the label was always screen-reader-only in intent, just previously also shown as button text. `data-testid="lamp-toggle"` stays on this element — the existing E2E test (`tests/livros.spec.ts`, "hero shows heading and the lamp toggle flips") keeps passing unmodified.
3. **Generous invisible hit-area around the cord.** The visible cord/pull graphic is a few px wide; the clickable region is a much larger invisible padded box around it (discussed and agreed with Rui explicitly — this was his own concern, not just accessibility hygiene). Hover/focus states need their own visible affordance (a soft glow or slight scale on the pull, plus the existing `focus-visible:ring` pattern) since there is no text to signal "this is clickable."
4. **`data-lamp="on"|"off"` on the section root stays** (existing test contract), and the underlying `on` state / `localStorage` persistence / spotlight book-selection logic in `LampHero.tsx` is unchanged — only the JSX/CSS shell around it is rebuilt.
5. **Reduced motion:** the on/off transition (brightness/opacity/glow, ~0.6–0.9s per the mockup discussion) is wrapped in `motion-reduce:transition-none` (matches the pattern already used in `Spotlight`, `BackToTop`, `DockBar`) — instant snap instead of a fade for users who've asked for reduced motion.
6. **Dark-first, token-driven — not dark-only.** The concept ("uma história a ser lida na escuridão") is at home in the site's dark theme, but the site supports a light/dark toggle and this component must not visually break in light mode. Rather than hand-tuning a separate light-mode illustration, every colour in the scene (nightstand wood tones, lamp brass, glow colour) is driven by existing theme-aware tokens (`--surface`, `--text-muted`, `--accent-world`/`--accent-livros`, `color-mix()` against those) so it inherits the theme automatically, the same way `Spotlight`/`.glow-accent` already do. The "off" state's dark overlay is relative (darkens *from* the current surface tone), not a hardcoded near-black, so it reads correctly in both themes without a bespoke light-mode pass. **Flag to Rui when reviewing:** this is a reasonable default, not a rendered light-mode mockup — call it out explicitly if the light-mode result doesn't read well and it becomes its own follow-up.
7. **Copy: keep the existing shipped strings, don't adopt the mockup's placeholder narrative text verbatim.** The later mockups show new illustrative copy ("Há sempre uma história a ser lida na escuridão. Carrega no interruptor do candeeiro e descobre qual é a de agora.") that came from Claude Design's own mockup content, not confirmed as Rui's final wording. The existing `Livros.fallbackLampPrompt`/heading strings stay as-is for this pass; copy is a separate, explicit decision for Rui to make later (same treatment as the WorldGateway's placeholder per-world phrases — visual/structural work now, his own words later, not invented for him).
8. **Cover placement:** the real book cover sits beside/on the lit portion of the "nightstand" surface, roughly where the lamp's glow falls, per the later mockups — not literally under the shade (the shade covers the bulb; the cover art needs to read clearly, not be occluded).
9. **No new ADR.** This is a visual/interaction rebuild of an already-shipped component (F7.4), not a new structural or architectural pattern — same reasoning as the Dock content-hugging thread.

## Design

### `src/components/Livros/LampHero.tsx` (rebuilt)
- Keep the existing props contract (`heading`, `lampPrompt`, `spotlight`, `labels`, `children`) and all state/effect logic (`on`, `idx`, `readLamp`/`writeLamp`, spotlight book selection) verbatim.
- Replace `SpotlightCard`'s plain bordered-card rendering with the new scene markup:
  - A `nightstand` layer (dark wood-toned rounded rectangle, subtle top highlight, a drawer-front rectangle with a small handle pill) anchored at the bottom of the scene.
  - A `lamp` layer above it: oval base, thin stem (gradient for a metallic brass read), dome-shade top (two-tone: darker rim + lighter underside-glow when lit).
  - A `pull-cord` control: a thin vertical line + small bulb/capsule shape hanging from the shade's edge, `role`/semantics via a real `<button>` (or a `<button>` wrapping an SVG/`div` cord), generous padding for the hit area, `aria-label`/`aria-pressed` reusing the existing labels.
  - The book cover (`next/image`, existing `urlFor(...)` pipeline) positioned beside the lamp on the nightstand surface, plus 1–2 plain-colour "spine" divs behind/beside it for the "stack of books" read Rui asked for.
  - A radial-gradient "glow" layer keyed off `--accent-world`/`--accent-livros` (via `color-mix`, matching `.glow-accent`'s existing technique), positioned to emanate from the lampshade, opacity/size driven by the `on` boolean.
- Off state: cover gets a CSS filter (`brightness(...) saturate(...)`), scene glow opacity → 0 (or near-0), spines/nightstand read as near-silhouette via the existing dark surface tones.
- On state: filter clears, glow opacity → full, small `box-shadow` bloom on the shade itself.
- All colour/opacity/filter changes wrapped in a CSS transition (`transition-[...] duration-...`), `motion-reduce:transition-none` per decision 5.

### Tests
- `tests/livros.spec.ts`'s existing lamp-toggle test must keep passing unmodified (same testids/attribute contract).
- Add: a hit-area size assertion (the clickable pull-cord region is meaningfully larger than its visible glyph — Rui's own stated concern) and a keyboard-activation test (Tab to the control, Enter/Space toggles `data-lamp`), matching this session's pattern of testing what was explicitly discussed as a risk, not just the happy path.
- Visual verification: mobile/tablet/desktop, light + dark theme, both on/off states — per this project's mandatory UI-work checklist, and given decision 6 is an explicit judgement call to double-check live rather than assumed correct.

## Testing

- `npx vitest run`, `npx tsc --noEmit`, fresh `npx playwright test` (existing 9 known pre-existing content-drift failures unrelated to this work still expected).
- Live visual check on `localhost` at each meaningful step (this component is CSS-art-heavy; iterate live the same way the Dock work did, not by reasoning about CSS blind).

## Out of scope

- Any change to the rest of the `/livros` page (ReadingLedger, FavouritesShelf, BookTimeline, Wishlist, CoverWall, NextChapterCTA) — untouched.
- Final copy for the heading/prompt text (decision 7) — a deliberate follow-up, not silently invented.
- A bespoke, separately-designed light-mode illustration (decision 6) — token-driven adaptation now; a dedicated light-mode pass only if Rui flags it doesn't read well.
- Any other thematic page — this is `/livros` only, per Rui's explicit "vamos começar pela dos livros."

## Success criteria

- The `/livros` hero reads as an illustrated bedside-lamp scene, not a bordered card, matching the mockups Rui approved.
- No visible text button — the pull-cord is the only toggle control, discoverable by its shape/hover state, not a label.
- The real current-read cover (or next wishlist pick) is the only "drawn content" in the scene; everything else is CSS.
- Off state clearly reads as dim-but-present; on state clearly reads as lit, with a visible glow.
- Existing E2E contract (`lamp-hero`, `lamp-toggle`, `data-lamp`) intact; new tests lock in the hit-area and keyboard-activation behaviour Rui specifically cared about.
- Verified live at mobile/tablet/desktop, both themes, both lamp states.
