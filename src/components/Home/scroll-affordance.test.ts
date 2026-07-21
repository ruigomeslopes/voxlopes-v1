import {describe, expect, test} from 'vitest';
import {scrollAffordanceState} from './scroll-affordance';

describe('scrollAffordanceState', () => {
  test('shows the hint near the top of a scrollable page', () => {
    expect(scrollAffordanceState({scrollY: 0, viewportH: 800, docH: 4000})).toBe('hint');
  });

  test('hides once scrolled away from the top (back-to-top now lives in the global BackToTop)', () => {
    expect(scrollAffordanceState({scrollY: 600, viewportH: 800, docH: 4000})).toBe('none');
  });

  test('shows nothing when the page is not scrollable', () => {
    expect(scrollAffordanceState({scrollY: 0, viewportH: 800, docH: 810})).toBe('none');
  });
});
