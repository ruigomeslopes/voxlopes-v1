import {describe, expect, test} from 'vitest';
import {createProjection, projectPlaces, type Place} from './projection';

const W = 800, H = 400;
const places: Place[] = [
  {name: 'Lisboa', country: 'PT', lat: 38.72, lng: -9.14, status: 'visited'},
  {name: 'Tokyo', country: 'JP', lat: 35.68, lng: 139.69, status: 'wishlist'}
];

describe('projection', () => {
  test('createProjection returns a function mapping [lng,lat] to on-canvas points', () => {
    const p = createProjection(W, H);
    const lisbon = p([-9.14, 38.72])!;
    expect(lisbon[0]).toBeGreaterThan(0);
    expect(lisbon[0]).toBeLessThan(W);
    expect(lisbon[1]).toBeGreaterThan(0);
    expect(lisbon[1]).toBeLessThan(H);
  });

  test('projectPlaces preserves name + status and produces in-bounds coords', () => {
    const pts = projectPlaces(places, W, H);
    expect(pts).toHaveLength(2);
    expect(pts[0]).toMatchObject({name: 'Lisboa', status: 'visited'});
    for (const pt of pts) {
      expect(pt.x).toBeGreaterThanOrEqual(0);
      expect(pt.x).toBeLessThanOrEqual(W);
      expect(pt.y).toBeGreaterThanOrEqual(0);
      expect(pt.y).toBeLessThanOrEqual(H);
    }
  });

  test('a more easterly place projects further right', () => {
    const [lisbon, tokyo] = projectPlaces(places, W, H);
    expect(tokyo.x).toBeGreaterThan(lisbon.x); // Tokyo (139°E) east of Lisbon (9°W)
  });
});
