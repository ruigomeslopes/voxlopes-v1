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
 *  bottom. Clamped to never go below the original bottom-8 spacing — if
 *  Hero content is taller than the viewport (sentinelTop > viewportHeight),
 *  this naturally falls back to that familiar default instead of computing
 *  a negative/off-screen value. */
export function computeHeroBottomOffset(
  sentinelTop: number,
  viewportHeight: number,
  clearance: number = HERO_DOCK_CLEARANCE
): number {
  return Math.max(clearance, viewportHeight - sentinelTop - clearance);
}
