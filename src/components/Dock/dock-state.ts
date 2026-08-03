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

/** Cumulative movement (px) required since the last confirmed direction
 *  before flipping it — absorbs the small, non-monotonic deltas real
 *  trackpad/inertial scrolling produces (a "held still" gesture is rarely
 *  pixel-perfect zero movement), which otherwise flip `hidden` on nearly
 *  every scroll event and read as the bar trembling instead of a clean
 *  hide/show transition. */
export const SCROLL_DIR_THRESHOLD = 6;

/** Null until `deltaSinceLastConfirmed` exceeds SCROLL_DIR_THRESHOLD in either
 *  direction — callers should keep using the previously-confirmed direction
 *  (or `null` if none yet) until this returns non-null. */
export function confirmScrollDir(deltaSinceLastConfirmed: number): ScrollDir | null {
  if (Math.abs(deltaSinceLastConfirmed) < SCROLL_DIR_THRESHOLD) return null;
  return deltaSinceLastConfirmed > 0 ? 'down' : 'up';
}

/** True at/near the top of the page regardless of the sentinel's own geometry
 *  (a tall hero can push the sentinel below the fold at scrollY=0 on short
 *  viewports); the sentinel only takes over once the user has actually
 *  started scrolling, to detect the scrolled-past transition.
 *
 *  `sentinelIntersecting` is computed synchronously by callers — a plain
 *  `scrollY < heroHandoffScrollLimit` comparison against a cached,
 *  document-relative measurement of where the Hero's content ends, adjusted
 *  for the Dock's own height (see useDockState.ts's and BackToTop.tsx's
 *  `heroHandoffScrollLimit`, and HERO_DOCK_TOP_OVERSHOOT) — rather than from
 *  an IntersectionObserver. The observer's callback is asynchronous
 *  (browser-scheduled, at best once per frame) and can noticeably lag behind
 *  a fast real scroll gesture; both the Dock and BackToTop need this signal
 *  to flip in perfect lockstep with scroll, with zero lag, however fast the
 *  user scrolls. */
export function computeHeroVisible(scrollY: number, sentinelIntersecting: boolean): boolean {
  return scrollY <= 0 || sentinelIntersecting;
}

export const HERO_DOCK_CLEARANCE = 32; // px — matches the pre-existing bottom-8 value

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

/** How much taller the hero-state Dock's own box is than HERO_DOCK_CLEARANCE
 *  (its rendered height at rest, ~74px — bigger MagnifyItem icons + more
 *  padding than the bar variant — minus the 32px clearance below the
 *  sentinel). Since the Dock's bottom edge sits `clearance` below the
 *  sentinel but the box extends upward from there, its TOP edge actually
 *  sits this many px *above* the sentinel — meaning the Dock's own top
 *  scrolls off the top of the viewport `HERO_DOCK_TOP_OVERSHOOT` px before
 *  the sentinel itself does. Handing off to the bar only once the sentinel
 *  reaches the viewport top (the naive threshold) left the Dock invisible
 *  but still technically "in hero mode" for that whole stretch — then the
 *  hand-off made it instantly snap back into view as the (smaller, bar-
 *  styled) Dock for one frame before its hide animation caught up, reading
 *  as a jarring pop/"collision" with the bar Dock arriving from the top.
 *  Subtracting this from the hand-off threshold (see useDockState.ts) makes
 *  it fire exactly when the Dock's own top — not just the sentinel — would
 *  leave the viewport, so it's never invisible-but-still-hero. A few
 *  padding px of margin over the exact measured value (42) is deliberate:
 *  slightly early is imperceptible, slightly late reintroduces the pop. */
export const HERO_DOCK_TOP_OVERSHOOT = 46;
