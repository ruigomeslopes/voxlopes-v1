# Livros LampHero — bedside-lamp scene — Implementation Plan

> **For agentic workers:** `superpowers:subagent-driven-development` still not installed. This is CSS-art-heavy, exploratory UI work — build it inline with live localhost verification at each meaningful step (the same pattern that worked for the Dock scroll-behaviour thread), not a single subagent pass. Fresh subagent only for the mechanical, well-specified pieces (Task 2's tests, Task 4's docs) if delegating helps; the visual shell (Task 1) benefits from tight iterate-and-look loops.

**Spec:** `docs/superpowers/specs/2026-08-04-livros-lamp-scene-design.md`
**Branch:** `feat/livros-lamp-scene`

---

## Task 1: Rebuild the LampHero scene

**Files:**
- Modify: `src/components/Livros/LampHero.tsx`

- [ ] **Step 1.** Read the spec in full, then re-read the current `LampHero.tsx` and `livros.ts` — don't touch the `on`/`idx` state, `readLamp`/`writeLamp`, or spotlight book-selection logic; only the JSX/CSS shell changes.
- [ ] **Step 2.** Build the nightstand layer: a rounded-rectangle "wood" surface anchored at the bottom of the scene, a drawer-front rectangle with a small pill "handle", theme-token-driven colours (no hardcoded hex — derive from `--surface`/`--text-muted`/`color-mix` per spec decision 6).
- [ ] **Step 3.** Build the lamp layer above it: oval base, stem (gradient for a brass/metal read), dome shade (two-tone rim + underside glow). Position so there's clear room beside it for the cover.
- [ ] **Step 4.** Build the pull-cord control: thin cord + bulb-shaped pull hanging from the shade edge, wrapped in a real `<button>` with a generously padded (larger-than-visible) hit area, `aria-label`/`aria-pressed` reusing the existing `labels.lampOn`/`labels.lampOff`, `data-testid="lamp-toggle"` (same testid as today — keeps the existing E2E test passing). Visible hover/focus affordance (soft glow or slight scale) since there's no text label to signal interactivity — plus the existing `focus-visible:ring` pattern for keyboard users.
- [ ] **Step 5.** Place the real book cover (`next/image` via the existing `urlFor(...)` pipeline, unchanged data path) beside the lamp on the nightstand surface, roughly within the glow's reach — not under the shade itself. Add 1–2 plain-colour "spine" divs behind/beside it for the stacked-books read.
- [ ] **Step 6.** Build the glow layer: radial gradient keyed off `--accent-world`/`--accent-livros` via `color-mix` (same technique as `.glow-accent`/`<Spotlight>`), positioned to emanate from the shade, opacity driven by the `on` boolean.
- [ ] **Step 7.** Wire the off/on states: off = cover `filter: brightness(...) saturate(...)`, glow opacity ~0, spines/nightstand near-silhouette; on = filter cleared, glow full opacity, small `box-shadow` bloom on the shade. Transition (~0.6–0.9s) on the relevant properties, `motion-reduce:transition-none` per spec decision 5.
- [ ] **Step 8.** `npx tsc --noEmit` clean. Fresh dev server, load `/livros` (and `/en/books`), sanity-check both lamp states render without console errors.
- [ ] **Step 9.** **Live visual iteration on localhost** — screenshot both states at desktop width, compare against the mockups Rui approved, adjust proportions/colours/glow shape as needed. This step is expected to take multiple rounds, same as the Dock work — don't treat step 8's "renders without errors" as done.
- [ ] **Step 10.** Commit:
  ```
  feat(livros): rebuild the LampHero as an illustrated bedside-lamp scene
  ```

## Task 2: Test coverage for what Rui specifically flagged as risk

**Files:**
- Modify: `tests/livros.spec.ts`

- [ ] **Step 1.** Confirm the existing "hero shows heading and the lamp toggle flips" test still passes unmodified against the rebuilt component (same testids/attributes — if it doesn't, the contract broke and Step 4 above needs revisiting, not the test).
- [ ] **Step 2.** Add a hit-area test: the pull-cord's clickable bounding box is meaningfully larger than a thin line/small glyph (e.g. assert a minimum width/height in px) — this was Rui's own explicit concern, not a generic a11y nicety.
- [ ] **Step 3.** Add a keyboard-activation test: `Tab` to the control, confirm it receives focus (visible focus state), `Enter` or `Space` toggles `data-lamp` — the pull-cord replaced a native-feeling button visually, so it must still behave like one for keyboard users.
- [ ] **Step 4.** Run the full `tests/livros.spec.ts` suite fresh (kill port 3013/3100 first).
- [ ] **Step 5.** Commit:
  ```
  test(livros): lock in the lamp control's hit-area size and keyboard activation
  ```

## Task 3: Whole-branch gates + multi-viewport/theme visual verification + review

Not a subagent task — orchestrator does this directly, same rigor as every prior UI-heavy thread this session.

- [ ] Fresh build (`rm -rf .next && npm run build`) — confirm `/[locale]/livros` build output unaffected in kind (still whatever it already was pre-change).
- [ ] Full `npx vitest run` green.
- [ ] Full `npx playwright test` fresh — same known pre-existing content-drift failures as always (confirm, don't assume), everything else green.
- [ ] **Visual verification** at mobile/tablet/desktop, **both light and dark theme**, **both lamp states** (8 combinations minimum) — decision 6 in the spec is an explicit judgement call (token-driven adaptation, not a hand-tuned light-mode pass), so light mode specifically needs a real look, not an assumption.
- [ ] Whole-branch independent review subagent pass (same pattern as every prior task this session) — fix any Critical/Important findings before Rui reviews.

## Task 4: Docs + close-out

- [ ] Update `docs/STATUS.md` — this branch is feature-complete and ready for Rui's live review; note the two deliberate follow-ups (final copy, any light-mode refinement) as open, not done.
- [ ] Append `docs/DEVLOG.md` entry — the Claude Design collaboration loop is worth recording as a pattern (screenshot round-trips, technical proposal review, iterative rejection/refinement), not just the end result.
- [ ] Update `CHANGELOG.md`.
- [ ] `graphify update .` — still blocked (CLI not installed), skip with a note, as before.
- [ ] Commit docs. **Do not merge** — Rui reviews live and gives the final go-ahead, same as every other piece of work this session.
