import {geoNaturalEarth1, type GeoProjection} from 'd3-geo';

export type Place = {name: string; country: string; lat: number; lng: number; status: 'visited' | 'wishlist'; year?: number};
export type ProjectedPlace = Place & {x: number; y: number};

// Deterministic full-world projection fitted to the SVG box. Shared by the
// country paths and the pins so they always align.
export function createProjection(width: number, height: number): GeoProjection {
  return geoNaturalEarth1()
    // width/6.2 ≈ full-width fit for geoNaturalEarth1; height drives vertical centering only
    .scale(width / 6.2)
    .translate([width / 2, height / 2]);
}

export function projectPlaces(places: Place[], width: number, height: number): ProjectedPlace[] {
  const project = createProjection(width, height);
  return places.flatMap((p) => {
    const xy = project([p.lng, p.lat]);
    if (!xy) return [];
    return [{...p, x: xy[0], y: xy[1]}];
  });
}
