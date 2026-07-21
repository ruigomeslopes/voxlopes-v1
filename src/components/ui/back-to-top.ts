type ScrollState = {scrollY: number; viewportH: number};

/**
 * Show the "back to top" affordance once the user has scrolled past ~60% of a
 * viewport — i.e. they have left the hero. Pure so it can be unit-tested.
 */
export function showBackToTop({scrollY, viewportH}: ScrollState): boolean {
  return scrollY >= viewportH * 0.6;
}
