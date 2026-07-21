// src/lib/countStats.test.ts
import {describe, expect, it} from 'vitest';
import {countStats} from './countStats';

type Item = {status: 'visited' | 'wishlist'; country: string};
const item = (over: Partial<Item> = {}): Item => ({status: 'visited', country: 'PT', ...over});

describe('countStats', () => {
  it('counts visited, wishlist and distinct visited countries', () => {
    expect(
      countStats([
        item({country: 'PT'}),
        item({country: 'PT'}),
        item({country: 'ES'}),
        item({status: 'wishlist', country: 'GB'})
      ])
    ).toEqual({visited: 3, wishlist: 1, countries: 2});
  });

  it('is all-zero for empty input', () => {
    expect(countStats([])).toEqual({visited: 0, wishlist: 0, countries: 0});
  });

  it('counts only visited countries (ignores wishlist countries)', () => {
    expect(
      countStats([item({country: 'PT'}), item({status: 'wishlist', country: 'BR'})]).countries
    ).toBe(1);
  });
});
