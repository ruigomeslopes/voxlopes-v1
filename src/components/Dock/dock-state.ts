export type DockMode =
  | 'desktop-hero'
  | 'desktop-bar'
  | 'mobile-hero'
  | 'mobile-fab';

export type ScrollDir = 'up' | 'down';

/** Anything <= this width (px) is treated as mobile; 768+ is desktop/tablet. */
export const MOBILE_MAX = 767;

export function selectMode(width: number, heroVisible: boolean): DockMode {
  const mobile = width <= MOBILE_MAX;
  if (mobile) return heroVisible ? 'mobile-hero' : 'mobile-fab';
  return heroVisible ? 'desktop-hero' : 'desktop-bar';
}

/** Auto hide/show applies only to the desktop menu bar; purely direction-based. */
export function nextHidden(mode: DockMode, dir: ScrollDir): boolean {
  if (mode !== 'desktop-bar') return false;
  return dir === 'down';
}

/** True at/near the top of the page regardless of the sentinel's own geometry
 *  (a tall hero can push the sentinel below the fold at scrollY=0 on short
 *  viewports); the sentinel only takes over once the user has actually
 *  started scrolling, to detect the scrolled-past transition. */
export function computeHeroVisible(scrollY: number, sentinelIntersecting: boolean): boolean {
  return scrollY <= 0 || sentinelIntersecting;
}

const HERO_DOCK_CLEARANCE = 32; // px — matches the pre-existing bottom-8 value

/** Distance (px) from the viewport's bottom edge to just below the Hero's
 *  actual content end, so the desktop-hero Dock can "hug" real content
 *  height instead of always sitting a fixed distance from the viewport
 *  bottom. Clamped to never go negative (which would push the dock above
 *  the sentinel — i.e. overlapping real Hero content — on a viewport too
 *  short to fit the full `clearance`), so the effective gap shrinks toward
 *  0 on very short viewports instead of overshooting into an overlap; a
 *  `max(clearance, ...)` floor was tried first and rejected — it fixes tall
 *  content but re-introduces exactly this overlap risk on short viewports
 *  (verified empirically: -9px at a 600px-tall viewport). */
export function computeHeroBottomOffset(
  sentinelTop: number,
  viewportHeight: number,
  clearance: number = HERO_DOCK_CLEARANCE
): number {
  return Math.max(0, viewportHeight - sentinelTop - clearance);
}
