export type ScrollAffordance = 'none' | 'hint';

export type ScrollMetrics = {
  scrollY: number;
  viewportH: number;
  docH: number;
};

// Below this much extra document height the page is treated as not scrollable
// (avoids a misleading down-hint when content is ~one screen tall).
const SCROLLABLE_THRESHOLD = 32;

export function scrollAffordanceState({scrollY, viewportH, docH}: ScrollMetrics): ScrollAffordance {
  if (docH - viewportH <= SCROLLABLE_THRESHOLD) return 'none';
  return scrollY < viewportH / 2 ? 'hint' : 'none';
}
