// src/components/Videojogos/videojogos.test.ts
import {describe, expect, it} from 'vitest';
import {splitByStatus, countByStatus, pickSpotlight, pickHallOfFame, aggregateStats, collectCaptures, type GameCard} from './videojogos';

const game = (over: Partial<GameCard> = {}): GameCard => ({slug: 's', title: 'T', ...over});

describe('splitByStatus', () => {
  it('buckets by status, preserving input order', () => {
    const r = splitByStatus([
      game({slug: 'a', status: 'finished'}),
      game({slug: 'b', status: 'playing'}),
      game({slug: 'c', status: 'finished'}),
      game({slug: 'd', status: 'backlog'})
    ]);
    expect(r.playing.map((g) => g.slug)).toEqual(['b']);
    expect(r.finished.map((g) => g.slug)).toEqual(['a', 'c']);
    expect(r.backlog.map((g) => g.slug)).toEqual(['d']);
  });

  it('ignores games with missing or unknown status', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r = splitByStatus([game({status: undefined}), game({status: 'wat' as any})]);
    expect(r).toEqual({playing: [], finished: [], backlog: []});
  });
});

describe('countByStatus', () => {
  it('counts per status', () => {
    expect(countByStatus([game({status: 'playing'}), game({status: 'playing'}), game({status: 'finished'})]))
      .toEqual({playing: 2, finished: 1, backlog: 0});
  });
  it('is all-zero for no games', () => {
    expect(countByStatus([])).toEqual({playing: 0, finished: 0, backlog: 0});
  });
});

describe('pickSpotlight', () => {
  it('prefers the first playing game', () => {
    expect(pickSpotlight([game({slug: 'p'})], [game({slug: 'b'})])).toEqual({mode: 'playing', game: {slug: 'p', title: 'T'}});
  });
  it('falls back to the first backlog game when nothing is playing', () => {
    const r = pickSpotlight([], [game({slug: 'b'})]);
    expect(r.mode).toBe('backlog');
    expect(r.game?.slug).toBe('b');
  });
  it('is empty when both are empty', () => {
    expect(pickSpotlight([], [])).toEqual({mode: 'empty'});
  });
});

describe('pickHallOfFame', () => {
  it('returns games flagged hallOfFame, preserving order', () => {
    const r = pickHallOfFame([
      game({slug: 'a', hallOfFame: true, status: 'finished'}),
      game({slug: 'b', status: 'finished'}),
      game({slug: 'c', hallOfFame: true, status: 'playing'})
    ]);
    expect(r.map((g) => g.slug)).toEqual(['a', 'c']);
  });

  it('falls back to top-rated finished games when none are flagged', () => {
    const r = pickHallOfFame([
      game({slug: 'lo', status: 'finished', rating: 6}),
      game({slug: 'hi', status: 'finished', rating: 9}),
      game({slug: 'mid', status: 'finished', rating: 7}),
      game({slug: 'play', status: 'playing', rating: 10})
    ]);
    expect(r.map((g) => g.slug)).toEqual(['hi', 'mid', 'lo']);
  });

  it('is empty when nothing is flagged and nothing is finished', () => {
    expect(pickHallOfFame([game({status: 'backlog'})])).toEqual([]);
  });

  it('caps the fallback list at 6 games', () => {
    const many = Array.from({length: 9}, (_, i) =>
      game({slug: `g${i}`, status: 'finished', rating: i}));
    expect(pickHallOfFame(many)).toHaveLength(6);
  });
});

describe('aggregateStats', () => {
  it('counts finished/platinums/backlog and sums hours (missing hours = 0)', () => {
    const r = aggregateStats([
      game({status: 'finished', completion: 'platinum', hoursPlayed: 40}),
      game({status: 'finished', completion: 'completed'}),
      game({status: 'backlog', hoursPlayed: 5}),
      game({status: 'playing', completion: 'platinum', hoursPlayed: 12})
    ]);
    expect(r).toEqual({finished: 2, platinums: 2, hours: 57, backlog: 1});
  });

  it('is all-zero for no games', () => {
    expect(aggregateStats([])).toEqual({finished: 0, platinums: 0, hours: 0, backlog: 0});
  });
});

describe('collectCaptures', () => {
  it('flattens screenshots across games, preserving game then shot order', () => {
    const r = collectCaptures([
      game({slug: 'g1', title: 'G1', platforms: ['PS5'], screenshots: [
        {asset: {_ref: 'a'}, alt: 'one', caption: 'c1'},
        {asset: {_ref: 'b'}, alt: 'two'}
      ]}),
      game({slug: 'g2', title: 'G2', screenshots: [{asset: {_ref: 'c'}, alt: 'three'}]}),
      game({slug: 'g3', title: 'G3'})
    ]);
    expect(r).toHaveLength(3);
    expect(r[0]).toMatchObject({alt: 'one', caption: 'c1', gameTitle: 'G1', platform: 'PS5', slug: 'g1'});
    expect(r[1]).toMatchObject({alt: 'two', gameTitle: 'G1', platform: 'PS5'});
    expect(r[2]).toMatchObject({alt: 'three', gameTitle: 'G2', platform: undefined, slug: 'g2'});
  });

  it('falls back to the game title when a screenshot has no alt', () => {
    const r = collectCaptures([
      game({slug: 'g1', title: 'Game One', screenshots: [{asset: {_ref: 'x'}}]})
    ]);
    expect(r[0].alt).toBe('Game One');
  });

  it('is empty when no game has screenshots', () => {
    expect(collectCaptures([game({}), game({})])).toEqual([]);
  });

  it('skips null screenshot entries (deleted asset refs)', () => {
    const r = collectCaptures([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      game({slug: 'g1', title: 'G1', screenshots: [null as any, {asset: {_ref: 'b'}, alt: 'ok'}]})
    ]);
    expect(r).toHaveLength(1);
    expect(r[0].alt).toBe('ok');
  });
});
