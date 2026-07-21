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
