// src/components/Futebol/futebol.test.ts
import {describe, expect, it} from 'vitest';
import {
  visitsToPlaces,
  aggregateStadiumStats, pickPanteao, collectStadiumPhotos, formatMatch,
  type StadiumVisit
} from './futebol';

const visit = (over: Partial<StadiumVisit> = {}): StadiumVisit => ({
  stadium: 'S', club: 'C', city: 'City', country: 'PT', lat: 0, lng: 0, status: 'visited', ...over
});

describe('visitsToPlaces', () => {
  it('maps to Place with "Stadium · Club" name and year from visitedAt', () => {
    const [p] = visitsToPlaces([visit({stadium: 'Luz', club: 'Benfica', lat: 38.75, lng: -9.18, visitedAt: '2025-04-01'})]);
    expect(p).toMatchObject({name: 'Luz · Benfica', country: 'PT', lat: 38.75, lng: -9.18, status: 'visited', year: 2025});
  });

  it('omits year when visitedAt is absent', () => {
    const [p] = visitsToPlaces([visit({visitedAt: undefined})]);
    expect(p.year).toBeUndefined();
  });
});

describe('aggregateStadiumStats', () => {
  it('counts visited stadiums, distinct countries, matches and sums goals', () => {
    const r = aggregateStadiumStats([
      visit({country: 'PT', matchResult: {homeScore: 3, awayScore: 0}}),
      visit({country: 'PT', matchResult: {homeScore: 2, awayScore: 1}}),
      visit({country: 'ES', matchResult: {homeScore: 4, awayScore: 2}}),
      visit({country: 'ES'}), // stadium tour, no match
      visit({country: 'UK', status: 'wishlist'}) // excluded
    ]);
    expect(r).toEqual({stadiums: 4, countries: 2, matches: 3, goals: 12});
  });

  it('is all-zero for no visits', () => {
    expect(aggregateStadiumStats([])).toEqual({stadiums: 0, countries: 0, matches: 0, goals: 0});
  });
});

describe('pickPanteao', () => {
  it('returns visited highlighted stadiums, preserving order', () => {
    const r = pickPanteao([
      visit({stadium: 'a', highlight: true}),
      visit({stadium: 'b'}),
      visit({stadium: 'c', highlight: true}),
      visit({stadium: 'd', highlight: true, status: 'wishlist'}) // wishlist excluded
    ]);
    expect(r.map((v) => v.stadium)).toEqual(['a', 'c']);
  });

  it('falls back to top-rated visited stadiums when none flagged, capped at 6', () => {
    const r = pickPanteao([
      visit({stadium: 'lo', rating: 2}),
      visit({stadium: 'hi', rating: 5}),
      visit({stadium: 'mid', rating: 3})
    ]);
    expect(r.map((v) => v.stadium)).toEqual(['hi', 'mid', 'lo']);
  });

  it('caps the fallback at 6', () => {
    const many = Array.from({length: 9}, (_, i) => visit({stadium: `s${i}`, rating: i}));
    expect(pickPanteao(many)).toHaveLength(6);
  });

  it('is empty when nothing is visited', () => {
    expect(pickPanteao([visit({status: 'wishlist'})])).toEqual([]);
  });
});

describe('collectStadiumPhotos', () => {
  it('flattens photos across visited stadiums into Capture shape', () => {
    const r = collectStadiumPhotos([
      visit({stadium: 'Anfield', club: 'LFC', photos: [
        {asset: {_ref: 'a'}, alt: 'kop', caption: 'c1'},
        {asset: {_ref: 'b'}, alt: 'pitch'}
      ]}),
      visit({stadium: 'Luz', club: 'SLB', photos: [{asset: {_ref: 'c'}, alt: 'night'}]}),
      visit({stadium: 'NoPhoto', club: 'X'}),
      visit({stadium: 'Wish', club: 'Y', status: 'wishlist', photos: [{asset: {_ref: 'd'}, alt: 'x'}]})
    ]);
    expect(r).toHaveLength(3);
    expect(r[0]).toMatchObject({alt: 'kop', caption: 'c1', gameTitle: 'Anfield', platform: 'LFC'});
    expect(r[2]).toMatchObject({alt: 'night', gameTitle: 'Luz', platform: 'SLB'});
  });

  it('falls back to "stadium — club" when a photo has no alt', () => {
    const r = collectStadiumPhotos([visit({stadium: 'Dragão', club: 'FCP', photos: [{asset: {_ref: 'x'}}]})]);
    expect(r[0].alt).toBe('Dragão — FCP');
  });

  it('skips null photo entries', () => {
    const r = collectStadiumPhotos([visit({stadium: 'S', club: 'C', photos: [null, {asset: {_ref: 'b'}, alt: 'ok'}]})]);
    expect(r).toHaveLength(1);
    expect(r[0].alt).toBe('ok');
  });
});

describe('formatMatch', () => {
  it('formats a structured result', () => {
    expect(formatMatch({home: 'Porto', away: 'Benfica', homeScore: 2, awayScore: 1})).toBe('Porto 2–1 Benfica');
  });
  it('returns undefined for no result', () => {
    expect(formatMatch(undefined)).toBeUndefined();
  });
});
