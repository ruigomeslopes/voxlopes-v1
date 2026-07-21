import {describe, expect, it} from 'vitest';
import {odometerFrames} from './Odometer';

describe('odometerFrames', () => {
  it('starts at 0 and ends exactly at the target', () => {
    const f = odometerFrames(100, 5);
    expect(f[0]).toBe(0);
    expect(f.at(-1)).toBe(100);
  });
  it('is monotonic non-decreasing and integer-valued', () => {
    const f = odometerFrames(57, 8);
    for (let i = 1; i < f.length; i++) {
      expect(f[i]).toBeGreaterThanOrEqual(f[i - 1]);
      expect(Number.isInteger(f[i])).toBe(true);
    }
  });
  it('returns a single [target] frame for zero/one steps', () => {
    expect(odometerFrames(42, 1)).toEqual([42]);
    expect(odometerFrames(42, 0)).toEqual([42]);
  });
  it('handles a zero target', () => {
    expect(odometerFrames(0, 5).at(-1)).toBe(0);
  });
});
