import {describe, expect, it} from 'vitest';
import {nextValue, starFill} from './starRating.logic';

describe('starFill', () => {
  it('returns an array of length max', () => expect(starFill(3, 5)).toHaveLength(5));
  it('fills up to the value', () => expect(starFill(3, 5)).toEqual([true, true, true, false, false]));
  it('treats undefined as zero', () => expect(starFill(undefined, 5)).toEqual([false, false, false, false, false]));
  it('clamps above max', () => expect(starFill(9, 5)).toEqual([true, true, true, true, true]));
  it('supports max 10', () => expect(starFill(7, 10)).toHaveLength(10));
});

describe('nextValue', () => {
  it('sets the clicked star', () => expect(nextValue(4, 2)).toBe(4));
  it('clears when clicking the current value', () => expect(nextValue(3, 3)).toBeUndefined());
  it('sets when current is undefined', () => expect(nextValue(2, undefined)).toBe(2));
});
