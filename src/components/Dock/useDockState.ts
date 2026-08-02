'use client';

import {useEffect, useState} from 'react';
import {
  computeHeroBottomOffset,
  computeHeroVisible,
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
   *  sentinel (thematic pages) — there's nothing meaningful to compute. */
  heroBottomOffset: number | undefined;
};

/**
 * Drives the Dock's responsive mode. Measures on the client after mount
 * (SSR-safe: `mode` starts undefined to avoid a hydration flash), then tracks:
 * - viewport width (resize) → mobile vs desktop variants,
 * - hero visibility via an IntersectionObserver on `#{heroSentinelId}`,
 * - scroll direction → hides the scrolled desktop bar on the way down.
 */
export function useDockState(heroSentinelId: string): DockState {
  const [state, setState] = useState<DockState>({
    mode: undefined,
    hidden: false,
    heroBottomOffset: undefined
  });

  useEffect(() => {
    let width = window.innerWidth;
    // Last known raw IntersectionObserver state for the sentinel; combined with
    // scrollY via computeHeroVisible() to get the actual heroVisible value.
    // Assume intersecting until the observer's first callback fires.
    let sentinelIntersecting = true;
    let heroVisible = true;
    let lastY = window.scrollY;

    const apply = (dir: ScrollDir | null) => {
      const mode = selectMode(width, heroVisible);
      const heroBottomOffset = sentinel
        ? computeHeroBottomOffset(sentinel.getBoundingClientRect().top, window.innerHeight)
        : undefined;
      setState((prev) => ({
        mode,
        // On resize / hero changes keep the current hidden state (only meaningful
        // for the desktop bar); a scroll event supplies a fresh direction.
        hidden: dir ? nextHidden(mode, dir) : prev.hidden && mode === 'desktop-bar',
        heroBottomOffset
      }));
    };

    const sentinel = document.getElementById(heroSentinelId);
    let observer: IntersectionObserver | undefined;
    if (sentinel) {
      observer = new IntersectionObserver(
        ([entry]) => {
          sentinelIntersecting = entry.isIntersecting;
          heroVisible = computeHeroVisible(window.scrollY, sentinelIntersecting);
          apply(null);
        },
        // The sentinel sits at the hero section's own bottom edge, which on a
        // min-h-screen hero is ~one viewport height away — with the default
        // (unshrunk) root, `threshold: 0` wouldn't fire until the user
        // scrolled almost that entire distance, so the bottom dock kept
        // trailing the user well past the visible section boundary. Shrinking
        // the root to its bottom 15% makes the sentinel "leave" after a much
        // shorter, deliberate scroll instead of nearly a full screen.
        {threshold: 0, rootMargin: '-85% 0px 0px 0px'}
      );
      observer.observe(sentinel);
    } else {
      // No hero sentinel on this page → treat as scrolled (bar / fab).
      heroVisible = false;
    }

    const onResize = () => {
      width = window.innerWidth;
      apply(null);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const dir: ScrollDir = y > lastY ? 'down' : 'up';
      lastY = y;
      // Recompute against the current scroll position: the observer only
      // fires on intersection changes, so without this a fast scroll back to
      // the very top would keep whatever heroVisible the sentinel last
      // reported instead of snapping back to hero via the scrollY<=0 rule.
      if (sentinel) heroVisible = computeHeroVisible(y, sentinelIntersecting);
      apply(dir);
    };

    apply(null); // initial measure
    window.addEventListener('resize', onResize, {passive: true});
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [heroSentinelId]);

  return state;
}
