# Dock content-hugging on the home Hero — design

**Date:** 2026-08-02
**Phase:** post-F7 polish (closes the "home gateway rebuild" thread opened 2026-07-31, paused 2026-08-01)
**Branch:** `feat/home-gateway-photo-rows` (continuing the same branch — STATUS.md's explicit instruction was not to merge until this piece lands too)
**Scope:** Make the Dock's desktop-hero position track the Hero's actual content height instead of the viewport, so the artificial `md:min-h-[92vh]` clearance hack on `Hero.tsx` (an interim, admittedly-modest fix from 2026-08-01) can be removed and the dead space Rui originally flagged goes away for real, not just partially.

## Context

Recap of how we got here (full detail in `docs/DEVLOG.md`'s 2026-08-01 entry and `docs/STATUS.md`):

1. Rui flagged too much empty scroll between the Hero and the "Quatro mundos" gateway.
2. Removing `Hero.tsx`'s `min-h-screen` outright reopened a real regression: the Dock's hero-state position (`DockBar.tsx`, `variant='hero'` → `fixed ... bottom-8`) is anchored to the **viewport**, not content. A shorter Hero let the gateway's own heading appear in the same screen as the fixed Dock and collide with it — verified empirically at 900px/1024px/1920×1080 viewports. A flat pixel-padding bump doesn't fix it either (tested `pb-72`, still failed at 1024px) because the Dock's Y-position scales with viewport height while a fixed padding value can't follow it.
3. Landed `md:min-h-[92vh]` as a **safe interim measure** — real but modest reduction (~90px at a typical 900px viewport), verified across 8 heights (600-1080px) to never overlap.
4. Prototyped live (`/dock-hug-preview`, a throwaway mockup, never committed, viewed twice by Rui across two sessions) what "the Dock positioned relative to content instead of the viewport" would look like — a mock, non-functional dock pill sitting in normal document flow right after the Hero content. Rui explicitly approved the direction, asked and got satisfied answers about two details (only one real Dock will ever exist; the real build reuses the actual functional Dock components, hover-magnify/colours/active-highlight all intact; the existing scroll-hide/show animation is unrelated pre-existing behaviour, unaffected).

**A simpler implementation path than the mockup implied.** The mockup demonstrated the *visual* target by literally moving a fake dock into normal document flow, which made it look like the real fix would require restructuring where the Dock renders in the DOM tree (today it's rendered once, at the shared locale layout level, as a sibling of `<main>` — not reachable from inside a specific page's content structure without a portal or similar). On reflection this session, that's not actually necessary: **the Dock can stay exactly where it is in the component tree, still `position: fixed`, and just compute a dynamic `bottom` offset from the Hero's own content height instead of using a static `bottom-8`.** This achieves the identical visual result (dock appears to "hug" the content) without any DOM restructuring, portals, or SSR complications — a much smaller, lower-risk change than the mockup's approach suggested, reusing the `#hero-sentinel` element and `IntersectionObserver`/scroll-listener plumbing `useDockState.ts` already has for the hero-visibility logic.

## Locked decisions

1. **Desktop only.** The mobile hero Dock (`MobileDock.tsx`, `variant='hero'`, a vertical icon column centred on viewport height via `top-1/2 -translate-y-1/2`) is a fundamentally different layout — content-hugging wasn't discussed or prototyped for it, and its current behaviour has no known complaint. Out of scope; untouched.
2. **Mechanism: dynamic `bottom` offset, not DOM restructuring.** `useDockState.ts` gains a new computed value, `heroBottomOffset` — the pixel distance from the viewport's bottom edge to just below the Hero's actual content end (measured via `#hero-sentinel`'s live `getBoundingClientRect().top`), recalculated on every scroll/resize tick alongside the existing `mode`/`hidden` computation (same update cycle, no new listeners). `DockBar.tsx` applies it as an inline `style={{bottom}}` when `variant === 'hero'` and the value is available, overriding (via normal CSS specificity — inline styles beat classes) the existing `bottom-8` Tailwind class, which stays as the pre-measurement/no-sentinel fallback.
3. **Formula:** `heroBottomOffset = max(0, viewportHeight - sentinelTop - CLEARANCE)`, `CLEARANCE = 32` (px, matches the current `bottom-8` value for continuity of visual weight). **Revised during implementation:** the first version clamped to `max(CLEARANCE, ...)` instead of `max(0, ...)`, intending the same 32px fallback whenever Hero content is taller than the viewport. That clamp was wrong — verified empirically via a 600–1080px viewport-height sweep, it pushed the Dock *above* the sentinel (overlapping real Hero content) whenever the natural gap was small-but-negative (e.g. -9px at exactly 600px), because clamping *up* to 32 overshoots past zero into overlap territory. `max(0, ...)` lets the effective gap shrink toward zero on tight viewports instead, and never overlaps.
4. **No ceiling clamp.** If Hero content is short, the computed offset can legitimately be large (dock sits close to the top of the viewport) — that's the entire point of "hugging" short content, not a bug to guard against.
5. **`Hero.tsx` simplifies once the Dock no longer needs a reserved buffer.** Remove `md:min-h-[92vh]` entirely (no longer needed — the Dock computes its own safe position regardless of Hero's height) and reduce `md:pb-40` to a small, purely-aesthetic breathing margin (not a dock-clearance mechanism anymore) — target `md:pb-8`, adjust after visual verification if it reads too tight or too loose.
6. **Pure, unit-testable math.** Add `computeHeroBottomOffset(sentinelTop: number, viewportHeight: number, clearance?: number): number` to `dock-state.ts` alongside the existing `selectMode`/`nextHidden`/`computeHeroVisible` pure functions — same file, same convention, easy to unit test the formula directly without DOM/jsdom involvement.
7. **No ADR.** This is a targeted refinement of an already-shipped, already-tested component's positioning logic, not a new architectural pattern.

## Design

### 1. `src/components/Dock/dock-state.ts`
Add:
```ts
const HERO_DOCK_CLEARANCE = 32; // px — matches the pre-existing bottom-8 value

/** Distance (px) from the viewport's bottom edge to just below the Hero's
 *  actual content end, so the desktop-hero Dock can "hug" real content
 *  height instead of always sitting a fixed distance from the viewport
 *  bottom. Clamped to never go negative (which would push the dock above
 *  the sentinel — i.e. overlapping real Hero content — on a viewport too
 *  short to fit the full `clearance`), so the effective gap shrinks toward
 *  0 on very short viewports instead of overshooting into an overlap. */
export function computeHeroBottomOffset(
  sentinelTop: number,
  viewportHeight: number,
  clearance: number = HERO_DOCK_CLEARANCE
): number {
  return Math.max(0, viewportHeight - sentinelTop - clearance);
}
```

(See "Locked decisions" §3 above — this is the revised, correct formula; an earlier `max(clearance, ...)` version was tried and rejected during implementation.)

### 2. `src/components/Dock/useDockState.ts`
- Extend `DockState` with `heroBottomOffset: number | undefined`.
- Inside `apply()` (or wherever the sentinel is read), when `sentinel` exists, compute `sentinel.getBoundingClientRect().top` fresh and call `computeHeroBottomOffset(top, window.innerHeight)`, storing the result. When no sentinel exists (thematic pages), `heroBottomOffset` stays `undefined` — this value is only ever consumed by the `hero` variant, which only renders on the page that has a sentinel, but keep the type honest regardless (`undefined` on pages without one, not a stale/wrong number).
- Recompute on the same triggers that already recompute `mode`/`hidden` (scroll, resize, the IntersectionObserver callback) — no new event listeners needed, fold into the existing `apply()` call sites.

### 3. `src/components/Dock/Dock.tsx`
Thread `heroBottomOffset` from `useDockState`'s return value down to `DockBar` as a new prop (only `DockBar`/desktop needs it — `MobileDock` does not, per decision 1).

### 4. `src/components/Dock/DockBar.tsx`
- Add `heroBottomOffset?: number` to `Props`.
- On the `motion.nav`, when `hero && heroBottomOffset != null`, add `style={{bottom: heroBottomOffset}}` (merge with any existing style usage if present — check the current file, there may not be one yet). Keep the `bottom-8` class in the `className` unconditionally (harmless pre-override default, and a safe fallback if `heroBottomOffset` is ever `undefined` while `hero` is true, which shouldn't normally happen but costs nothing to keep as a safety net).

### 5. `src/components/Home/Hero.tsx`
- `md:min-h-[92vh]` removed.
- `md:pb-40` → `md:pb-8` (verify visually, adjust if needed — this is now pure aesthetic spacing between content and where the Dock will sit, not a collision-avoidance mechanism).

## Testing

- **Unit** (`dock-state.test.ts`): `computeHeroBottomOffset` — a handful of cases mirroring the viewport heights already validated manually for the interim fix (e.g. `computeHeroBottomOffset(500, 900)` → expect `368`; `computeHeroBottomOffset(1200, 900)` → expect the clamp floor `0`, since sentinelTop exceeds viewportHeight; a case where the raw computation lands exactly at the clamp boundary; a case mirroring the empirically-found 600px-viewport overlap, `computeHeroBottomOffset(577, 600)` → `0`).
- **E2E** (`tests/dock.spec.ts`): extend the existing "hero shows the bottom magnified dock" test (or add a new one) to assert the Dock's actual `boundingBox().top` sits close to the Hero content's actual end (e.g., measure `#hero-sentinel`'s position and assert the gap between it and the Dock is small and roughly constant), at **at least two different viewport heights** (e.g. 700px and 1024px) to prove the position is content-relative, not a fixed viewport-relative number — this is exactly the kind of test that would have caught the earlier vh-based bugs, don't skip it. Confirm all pre-existing `dock.spec.ts` tests (scroll transitions, thematic pages, mobile, per-world colour) stay green unmodified — none of those code paths should be touched by this change.
- **Manual/visual:** the same multi-viewport-height sweep used for the interim fix (roughly 600-1080px, several widths), confirming (a) no overlap with the gateway heading at any tested size (the property this whole effort is meant to guarantee, now by construction rather than by a viewport-percentage guess), (b) the gap feels intentional and modest, matching the validated `/dock-hug-preview` mockup's visual weight, not cramped or excessive.

## Out of scope

- Mobile hero Dock positioning — unchanged.
- The Dock's ~0.8-1.3s first-paint delay — separately tracked, deliberately deferred (STATUS.md).
- Any change to `desktop-bar`/`mobile-fab` variants, scroll-hide/show behaviour, per-world colours, or hover-magnify — all untouched, all already correct.

## Success criteria

- Hero has no forced minimum height; total scroll-to-gateway distance now tracks actual content length, not a viewport-percentage compromise.
- The Dock's position during the hero state always sits just below the Hero's real content, verified at multiple viewport heights, by formula rather than by a tuned-and-hoped-for constant.
- Zero regression anywhere else the Dock renders (verified via the full existing `dock.spec.ts` suite plus the new content-relative assertions).
- Rui reviews live and approves before this (and the rest of the `feat/home-gateway-photo-rows` branch) merges to `main`.
