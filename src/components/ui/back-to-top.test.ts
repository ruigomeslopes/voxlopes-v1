import {describe, expect, it} from 'vitest';
import {showBackToTop} from './back-to-top';

describe('showBackToTop', () => {
  it('is hidden near the top of the page', () => {
    expect(showBackToTop({scrollY: 0, viewportH: 800})).toBe(false);
    expect(showBackToTop({scrollY: 300, viewportH: 800})).toBe(false);
  });
  it('appears after scrolling past ~60% of a viewport (left the hero)', () => {
    expect(showBackToTop({scrollY: 480, viewportH: 800})).toBe(true);
    expect(showBackToTop({scrollY: 2000, viewportH: 800})).toBe(true);
  });
});
