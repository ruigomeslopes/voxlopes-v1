// src/components/Viagens/viagens.test.ts
import {describe, expect, it} from 'vitest';
import {
  placesToPins, aggregatePlaceStats, pickFeatured, collectPlacePhotos, placeDate, type VisitedPlace
} from './viagens';

const place = (over: Partial<VisitedPlace> = {}): VisitedPlace => ({
  name: 'N', country: 'PT', lat: 0, lng: 0, status: 'visited', ...over
});

describe('placesToPins', () => {
  it('projects to the minimal WorldMap Place shape', () => {
    expect(placesToPins([place({name: 'Lisboa', year: 2023, rating: 5})])).toEqual([
      {name: 'Lisboa', country: 'PT', lat: 0, lng: 0, status: 'visited', year: 2023}
    ]);
  });
});

describe('aggregatePlaceStats', () => {
  it('counts visited locais, distinct countries + continents, and wishlist', () => {
    expect(aggregatePlaceStats([
      place({country: 'PT', continent: 'Europa'}),
      place({country: 'ES', continent: 'Europa'}),
      place({country: 'JP', continent: 'Ásia'}),
      place({status: 'wishlist', country: 'BR', continent: 'América do Sul'})
    ])).toEqual({locais: 3, paises: 3, continentes: 2, wishlist: 1});
  });

  it('ignores undefined continents in the distinct count', () => {
    expect(aggregatePlaceStats([place({continent: undefined}), place({continent: 'Europa'})]).continentes).toBe(1);
  });
});

describe('pickFeatured', () => {
  it('prefers highlighted visited places (capped)', () => {
    const out = pickFeatured([
      place({name: 'A', highlight: true}),
      place({name: 'B'}),
      place({name: 'C', highlight: true})
    ]);
    expect(out.map((p) => p.name)).toEqual(['A', 'C']);
  });

  it('falls back to top-rated visited when none flagged, capped at 6', () => {
    const places = Array.from({length: 8}, (_, i) => place({name: `P${i}`, rating: i}));
    const out = pickFeatured(places);
    expect(out).toHaveLength(6);
    expect(out[0].name).toBe('P7');
  });

  it('excludes wishlist places', () => {
    expect(pickFeatured([place({status: 'wishlist', rating: 9})])).toEqual([]);
  });
});

describe('collectPlacePhotos', () => {
  it('flattens visited photos into the Capture shape and skips wishlist/photoless', () => {
    const out = collectPlacePhotos([
      place({name: 'Lisboa', country: 'PT', photos: [{alt: 'a', caption: 'c', lqip: 'x'}]}),
      place({name: 'NoPhoto'}),
      place({name: 'Tokyo', status: 'wishlist', photos: [{alt: 'z'}]})
    ]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({alt: 'a', caption: 'c', gameTitle: 'Lisboa', platform: 'PT', slug: 'Lisboa'});
  });

  it('falls back to the place name when a photo has no alt', () => {
    expect(collectPlacePhotos([place({name: 'Madrid', photos: [{}]})])[0].alt).toBe('Madrid');
  });
});

describe('placeDate', () => {
  it('prefers visitedDate', () => {
    expect(placeDate(place({visitedDate: '2024-05-01', year: 2020}))).toBe('2024-05-01');
  });
  it('synthesises a January date from year when no visitedDate', () => {
    expect(placeDate(place({year: 2019}))).toBe('2019-01-01');
  });
  it('is undefined when neither is set', () => {
    expect(placeDate(place({}))).toBeUndefined();
  });
});
