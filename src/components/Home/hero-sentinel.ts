/** DOM id of the invisible marker at the Hero's own bottom edge — the single
 *  source of truth for "has the user scrolled past the Hero" that the Dock
 *  and BackToTop both key off, so they hand off at the exact same point. */
export const HERO_SENTINEL_ID = 'hero-sentinel';
