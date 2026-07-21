import {describe, expect, test} from 'vitest';
import {visitedPlace} from './visitedPlace';

const names = (visitedPlace.fields ?? []).map((f) => (f as {name: string}).name);

describe('visitedPlace schema', () => {
  test('has geo + status fields', () => {
    for (const f of ['name', 'country', 'lat', 'lng', 'status']) expect(names).toContain(f);
  });
});
