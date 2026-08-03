# Dock content-hugging on the home Hero — Implementation Plan

> **For agentic workers:** `superpowers:subagent-driven-development` still not installed. Fresh subagent per task, orchestrator reviews + independently verifies before moving on, atomic commits.

**Spec:** `docs/superpowers/specs/2026-08-02-dock-content-hugging-design.md`
**Branch:** `feat/home-gateway-photo-rows` (continuing, not a new branch — this closes out that thread).

---

## Task 1: Implement the dynamic hero-dock offset

**Files:**
- Modify: `src/components/Dock/dock-state.ts`
- Modify: `src/components/Dock/dock-state.test.ts`
- Modify: `src/components/Dock/useDockState.ts`
- Modify: `src/components/Dock/Dock.tsx`
- Modify: `src/components/Dock/DockBar.tsx`
- Modify: `src/components/Home/Hero.tsx`

- [ ] **Step 1.** Read the spec in full, then read the CURRENT real content of all 6 files above before changing anything — don't work from the spec's snippets as if they're verified-correct against the live files, they're sketches.
- [ ] **Step 2.** In `dock-state.ts`, add `computeHeroBottomOffset(sentinelTop, viewportHeight, clearance = 32)` exactly per the spec's "1." section — pure function, `Math.max(clearance, viewportHeight - sentinelTop - clearance)`.
- [ ] **Step 3.** Unit tests in `dock-state.test.ts` (new `describe('computeHeroBottomOffset', ...)` block, matching the file's existing style): normal case (e.g. `computeHeroBottomOffset(500, 900)` → `368`), the clamp-floor case where `sentinelTop > viewportHeight` (e.g. `computeHeroBottomOffset(1200, 900)` → `32`), and the exact-boundary case (`sentinelTop` such that the raw computation equals the clearance exactly).
- [ ] **Step 4.** In `useDockState.ts`: add `heroBottomOffset: number | undefined` to the `DockState` type. Wherever the sentinel's intersection/position is read inside the effect (read the current file closely — there's an `apply()` function and the code paths that call it from the observer callback, the scroll handler, and the initial measurement), also read `sentinel.getBoundingClientRect().top` fresh each time and compute `computeHeroBottomOffset(top, window.innerHeight)`, storing it into state alongside `mode`/`hidden`. When there is no sentinel on the page at all, `heroBottomOffset` stays `undefined` (don't compute a meaningless number). Recompute on every existing trigger (resize, scroll, observer callback) — do not add new listeners, fold into the existing `apply()` cycle.
- [ ] **Step 5.** In `Dock.tsx`: destructure `heroBottomOffset` from `useDockState`'s return value and pass it to `DockBar` as a new prop (only where `DockBar` is rendered — `MobileDock` does not need it).
- [ ] **Step 6.** In `DockBar.tsx`: add `heroBottomOffset?: number` to `Props`. On the `motion.nav` element, when `hero && heroBottomOffset != null`, set `style={{bottom: heroBottomOffset}}` (check whether the element already has any `style` prop usage to merge with — from a fresh read, it currently doesn't, but verify). Leave the `bottom-8` Tailwind class in place unconditionally in the className (safe fallback). Framer Motion's `animate` prop already controls `y`/`opacity` via transform — confirm setting a plain `style.bottom` alongside `animate` doesn't conflict (it shouldn't — `bottom` and `transform` are independent CSS properties — but verify no visual glitch when the hide/show animation and this bottom-offset interact, e.g. rapid resize while `hidden` is toggling).
- [ ] **Step 7.** In `Hero.tsx`: remove `md:min-h-[92vh]` from the root `<section>` className; change `md:pb-40` to `md:pb-8`.
- [ ] **Step 8.** `npx tsc --noEmit` clean. `npx vitest run src/components/Dock` green (all cases, including new ones).
- [ ] **Step 9.** Fresh dev server (kill port 3013 first). Quick sanity check: load `/`, confirm the Dock renders in the hero position without visual glitches, no console errors. Kill the server when done.
- [ ] **Step 10.** Stage exactly the 6 files listed above and commit:
  ```
  feat(dock): make the desktop hero Dock hug the Hero's actual content height
  ```
  No Co-Authored-By trailer.

## Task 2: E2E coverage proving content-relative positioning

**Files:**
- Modify: `tests/dock.spec.ts`

- [ ] **Step 1.** Read the current `tests/dock.spec.ts` in full, especially the existing "hero shows the bottom magnified dock" test and the desktop `test.use({viewport: DESKTOP})` block structure.
- [ ] **Step 2.** Add a new test (or extend the existing hero one) that loads `/`, measures `#hero-sentinel`'s `boundingClientRect()` and the Dock's `boundingClientRect()`, and asserts the gap between them is small (e.g. under ~80px) — proving the Dock sits close to content, not at a fixed viewport-relative spot.
- [ ] **Step 3.** Add the SAME assertion at a **second, different viewport height** (e.g. a new `test.describe` block with `test.use({viewport: {width: 1280, height: 700}})` alongside the existing 900px one) — confirm the gap stays small and roughly consistent at both heights, which is the actual property being tested (content-relative, not viewport-relative). Two data points minimum to prove the relationship, not just one.
- [ ] **Step 4.** Run the FULL `tests/dock.spec.ts` suite fresh (kill port 3013/3100 first) — every pre-existing test must still pass unmodified, plus the new ones.
- [ ] **Step 5.** Commit:
  ```
  test(dock): assert the hero Dock position stays content-relative across viewport heights
  ```

## Task 3: Whole-branch gates + multi-viewport visual verification + review

Not a subagent task — orchestrator does this directly, with the same rigor as every prior multi-viewport check this session (do not skip any of these — this exact area has produced real, easy-to-miss bugs three times already).

- [ ] Fresh build (`rm -rf .next && npm run build`) — confirm `/[locale]` stays SSG (`●`).
- [ ] Full `npx vitest run` green.
- [ ] Full `npx playwright test` fresh — same 9 pre-existing content-drift failures as always (confirm, don't just assume), everything else green.
- [ ] **Multi-viewport measurement sweep** (Playwright script, not the interactive Chrome tool — remember the IntersectionObserver-throttling lesson from the hero-dock-refresh work): at minimum 600, 700, 800, 900, 1024, and 1080px viewport heights, at a couple of widths (1280 and 1440), measure and log: hero-sentinel position, Dock position, gap between them, whether the gap stays roughly constant (proving content-relative behaviour) and always positive/non-overlapping with the gateway heading.
- [ ] Visual screenshots at the standard mobile/tablet/desktop breakpoints, both locales, confirming no regression to the rest of the page (gateway rows, footer, etc.) and that the reduced `Hero.tsx` padding still looks intentional, not cramped.
- [ ] Whole-branch independent review subagent pass (same pattern as every prior task this session) — fix any Critical/Important findings before Rui reviews.

## Task 4: Docs + close-out

- [ ] Update `docs/STATUS.md` — this closes the "home gateway rebuild" thread; the branch is now feature-complete and ready for Rui's final live review before merge.
- [ ] Append `docs/DEVLOG.md` entry.
- [ ] Update `CHANGELOG.md`.
- [ ] `graphify update .` — still blocked (CLI not installed), skip with a note, as before.
- [ ] Commit docs. **Do not merge** — Rui reviews live and gives the final go-ahead, same as every other piece of this branch.
