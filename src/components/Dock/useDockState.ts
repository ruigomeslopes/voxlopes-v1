'use client';

import {useEffect, useState} from 'react';
import {usePathname} from '@/i18n/navigation';
import {
  computeHeroBottomOffset,
  computeHeroVisible,
  confirmScrollDir,
  HERO_DOCK_TOP_OVERSHOOT,
  selectMode,
  nextHidden,
  type DockMode,
  type ScrollDir
} from './dock-state';

type DockState = {
  /** `undefined` until measured on the client — the Dock renders null meanwhile. */
  mode: DockMode | undefined;
  /** Auto hide/show for the desktop menu bar only. */
  hidden: boolean;
  /** Pixel distance from the viewport bottom to just below the Hero's actual
   *  content end, so the desktop-hero Dock can hug real content height
   *  instead of a fixed viewport offset. `undefined` on pages with no hero
   *  sentinel (thematic pages) — there's nothing meaningful to compute.
   *  Recomputed on every scroll tick, from a live sentinel measurement —
   *  this is what keeps the Dock hugging the Hero's own receding content
   *  (see the effect body for why that's actually collision-free, not the
   *  source of the earlier "trembling" complaint). */
  heroBottomOffset: number | undefined;
};

/**
 * Drives the Dock's responsive mode. Measures on the client after mount
 * (SSR-safe: `mode` starts undefined to avoid a hydration flash), then tracks:
 * - viewport width (resize) → mobile vs desktop variants,
 * - hero visibility → mobile/desktop hero vs scrolled bar/fab,
 * - scroll direction → hides the scrolled desktop bar on the way down.
 *
 * Re-measures on every pathname change, not just on mount: the Dock lives in
 * the shared locale layout and never unmounts across client-side navigation,
 * so without `pathname` in the effect's dependencies this would only ever run
 * once — every later page would keep using the first page's sentinel (now
 * detached from the document once its page unmounts) and a frozen
 * `heroBottomOffset` computed for a completely different layout.
 */
export function useDockState(heroSentinelId: string): DockState {
  const [state, setState] = useState<DockState>({
    mode: undefined,
    hidden: false,
    heroBottomOffset: undefined
  });
  // The Dock lives in the shared locale layout, so it never unmounts across
  // client-side navigation — without this, the effect below would only ever
  // run once, on whichever page happened to load first, and every later page
  // would be measured against that first page's (now-detached) sentinel.
  const pathname = usePathname();

  useEffect(() => {
    let width = window.innerWidth;
    let lastY = window.scrollY;
    // Last direction a real 'scroll' event reported — see onScroll below.
    let lastDir: ScrollDir | null = null;
    // Scroll position past which the hero-state Dock hands off to the bar —
    // NOT simply "where the sentinel's document position is" (the sentinel's
    // viewport position plus however far already scrolled): the Dock's own
    // box extends HERO_DOCK_TOP_OVERSHOOT px above the sentinel (it's a
    // fairly tall element anchored `clearance` below the sentinel by its
    // BOTTOM edge), so using the sentinel alone left the Dock scrolled off
    // the top of the viewport — invisible — for the last stretch before
    // hand-off, while `mode` still said 'desktop-hero'. The hand-off then
    // made it instantly snap back into view as the (smaller) bar Dock for
    // one frame before its hide animation caught up, reading as a jarring
    // pop/"collision" with the bar Dock arriving from the top. Subtracting
    // HERO_DOCK_TOP_OVERSHOOT makes the threshold match when the Dock's own
    // top — not just the sentinel — would leave the viewport. Cached once at
    // mount/resize/route-change (see `remeasure()`) and reused as a constant
    // threshold on every scroll tick, so the hero/bar mode switch is a plain
    // arithmetic comparison — no DOM read, no IntersectionObserver — and
    // therefore has zero lag behind scroll, however fast the user scrolls
    // (an IntersectionObserver's callback is browser-scheduled, at best once
    // per frame, and was previously letting a fast scroll visibly outrun the
    // mode switch).
    let heroHandoffScrollLimit = 0;

    const sentinel = document.getElementById(heroSentinelId);

    /** Full remeasure: refreshes both `heroHandoffScrollLimit` (the
     *  mode-switch threshold, above) and this tick's `heroBottomOffset`.
     *  Call on mount, resize, and route change. */
    const remeasure = (): number | undefined => {
      const sentinelTop = sentinel?.getBoundingClientRect().top;
      if (sentinelTop == null) {
        heroHandoffScrollLimit = 0;
        return undefined;
      }
      heroHandoffScrollLimit = sentinelTop + window.scrollY - HERO_DOCK_TOP_OVERSHOOT;
      return computeHeroBottomOffset(sentinelTop, window.innerHeight);
    };

    /** Position-only remeasure, for every scroll tick: a live sentinelTop
     *  read, but WITHOUT touching `heroHandoffScrollLimit` (that threshold
     *  is cached, not re-derived from scroll — see above).
     *
     *  Recomputing the Dock's `bottom` from the sentinel's live position on
     *  every scroll event is what keeps it hugging the Hero's own content —
     *  and it's provably collision-free with whatever comes after the Hero,
     *  not just "probably fine": the Dock always sits `clearance` px below
     *  the sentinel's CURRENT screen position, and everything after the
     *  Hero is at a FIXED document-relative distance past the sentinel, so
     *  as the whole page scrolls together, that gap between the Dock and
     *  the next section never changes — it can't shrink to zero and start
     *  overlapping, all the way up to the moment the sentinel itself exits
     *  the viewport and the mode hands off to the bar. (An earlier attempt
     *  fixed a "trembling" complaint by freezing this position instead of
     *  tracking it live — that broke the collision-free guarantee above,
     *  since a value measured once at scrollY=0 stays correct only at
     *  scrollY=0. Only call this — like `apply()`'s `dir` argument — once a
     *  scroll has cleared SCROLL_DIR_THRESHOLD, for the same reason: an
     *  unfiltered live read wobbles back and forth with the real,
     *  non-monotonic micro-deltas trackpad/inertial scrolling produces,
     *  which reads as trembling just as much as the hidden-state flicker
     *  did before that same threshold was applied to it.) */
    const liveHeroBottomOffset = (): number | undefined => {
      const sentinelTop = sentinel?.getBoundingClientRect().top;
      return sentinelTop != null
        ? computeHeroBottomOffset(sentinelTop, window.innerHeight)
        : undefined;
    };

    const heroVisibleNow = (scrollY: number) =>
      sentinel != null && computeHeroVisible(scrollY, scrollY < heroHandoffScrollLimit);

    const apply = (
      dir: ScrollDir | null,
      heroBottomOffset: number | undefined,
      scrollYForMode: number
    ) => {
      const mode = selectMode(width, heroVisibleNow(scrollYForMode));
      setState((prev) => ({
        mode,
        // On resize keep the current hidden state (only meaningful for the
        // desktop bar); a scroll event supplies a fresh direction.
        hidden: dir ? nextHidden(mode, dir) : prev.hidden && mode === 'desktop-bar',
        heroBottomOffset: heroBottomOffset ?? prev.heroBottomOffset
      }));
    };

    const onResize = () => {
      width = window.innerWidth;
      apply(null, remeasure(), window.scrollY);
    };
    const onScroll = () => {
      const y = window.scrollY;
      // Only treat movement as real once cumulative movement since the last
      // confirmed point clears SCROLL_DIR_THRESHOLD — without this, the
      // small non-monotonic deltas real trackpad/inertial scrolling produces
      // (a) flip `hidden` on nearly every event, reading as the bar
      // trembling instead of a clean hide/show, (b) make the hero Dock's
      // live-tracked position visibly wobble back and forth by that same
      // noise on every tick, and (c) flip `mode` itself back and forth
      // whenever scroll settles with sub-threshold jitter straddling
      // `heroHandoffScrollLimit` — the exact moment the hero/bar "pop" was
      // reported, so this one matters as much as the other two. `lastY` only
      // advances alongside a confirmed flip, so sub-threshold jitter keeps
      // accumulating against the same baseline rather than resetting (or
      // moving anything) every event — passing it (not the live, unfiltered
      // `y`) as `mode`'s scroll position is what debounces the mode switch.
      const confirmed = confirmScrollDir(y - lastY);
      if (confirmed) {
        lastDir = confirmed;
        lastY = y;
      }
      apply(lastDir, confirmed ? liveHeroBottomOffset() : undefined, lastY);
    };

    // Fresh measurement for this route: force `hidden: false` rather than
    // going through `apply()`'s prev-state-preserving branch — a dock left
    // scrolled-hidden on the previous page shouldn't carry that over to a
    // page the user hasn't scrolled on yet (this call fires on every route
    // change, not just first mount).
    const initialHeroBottomOffset = remeasure();
    setState({
      mode: selectMode(width, heroVisibleNow(window.scrollY)),
      hidden: false,
      heroBottomOffset: initialHeroBottomOffset
    });
    window.addEventListener('resize', onResize, {passive: true});
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [heroSentinelId, pathname]);

  return state;
}
