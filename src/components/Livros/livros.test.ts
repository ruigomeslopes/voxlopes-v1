// @vitest-environment jsdom
import {beforeEach, describe, expect, it} from 'vitest';
import {
  pickSpotlight, zeroFillStats,
  aggregateBookStats, countDistinctAuthors, pickFavourites, collectCovers,
  spineWidth, spineColor, assignSpineColors, stripSeriesSuffix,
  type BookCard, type Stats
} from './livros';
import {LAMP_KEY, readLamp, writeLamp} from './livros';

const book = (over: Partial<BookCard> = {}): BookCard => ({
  slug: 's', title: 'T', ...over
});

describe('pickSpotlight', () => {
  it('prefers reading books', () => {
    const r = pickSpotlight([book({slug: 'r'})], [book({slug: 'w'})]);
    expect(r).toEqual({mode: 'reading', books: [{slug: 'r', title: 'T'}]});
  });
  it('falls back to wishlist when nothing is read', () => {
    const r = pickSpotlight([], [book({slug: 'w'})]);
    expect(r.mode).toBe('wishlist');
    expect(r.books.map((b) => b.slug)).toEqual(['w']);
  });
  it('is empty when both are empty', () => {
    expect(pickSpotlight([], [])).toEqual({mode: 'empty', books: []});
  });
});

describe('aggregateBookStats', () => {
  it('passes status counts through, sums pages, and counts distinct authors over read books', () => {
    const reads = [
      book({pages: 256, author: 'Author A'}),
      book({pages: 100, author: 'Author B'}),
      book({author: 'Author A'}) // duplicate author, null-guarded pages → 0
    ];
    const stats: Stats = {read: 3, wishlist: 1};
    expect(aggregateBookStats(reads, stats)).toEqual({read: 3, wishlist: 1, authorsRead: 2, pagesRead: 356});
  });

  it('is zero pages/authors for no reads', () => {
    expect(aggregateBookStats([], {read: 0, wishlist: 0})).toEqual({read: 0, wishlist: 0, authorsRead: 0, pagesRead: 0});
  });
});

describe('countDistinctAuthors', () => {
  it('counts each distinct author once', () => {
    expect(countDistinctAuthors([book({author: 'A'}), book({author: 'B'}), book({author: 'A'})])).toBe(2);
  });

  it('ignores missing or blank authors', () => {
    expect(countDistinctAuthors([book({author: 'A'}), book({}), book({author: '  '})])).toBe(1);
  });

  it('is zero for no books', () => {
    expect(countDistinctAuthors([])).toBe(0);
  });
});

describe('pickFavourites', () => {
  it('returns flagged favourites, preserving order', () => {
    const r = pickFavourites([
      book({slug: 'a', favourite: true}),
      book({slug: 'b'}),
      book({slug: 'c', favourite: true})
    ]);
    expect(r.map((b) => b.slug)).toEqual(['a', 'c']);
  });

  it('falls back to top-rated reads when none flagged, capped at 6', () => {
    const r = pickFavourites([
      book({slug: 'lo', rating: 2}),
      book({slug: 'hi', rating: 5}),
      book({slug: 'mid', rating: 3})
    ]);
    expect(r.map((b) => b.slug)).toEqual(['hi', 'mid', 'lo']);
  });

  it('caps the fallback at the top-5 by rating, in order', () => {
    const many = Array.from({length: 9}, (_, i) => book({slug: `s${i}`, rating: i}));
    const r = pickFavourites(many);
    expect(r.map((b) => b.slug)).toEqual(['s8', 's7', 's6', 's5', 's4']);
  });
});

describe('collectCovers', () => {
  it('maps read books with a cover into Capture shape (title/author/quote)', () => {
    const r = collectCovers([
      book({slug: 'a', title: 'Sapiens', author: 'Harari', rating: 5, quote: 'q1', coverImage: {asset: {_ref: 'x'}}}),
      book({slug: 'b', title: 'NoCover'}) // skipped — no coverImage
    ]);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({gameTitle: 'Sapiens', platform: 'Harari', caption: 'q1', alt: 'Sapiens — Harari', slug: 'a'});
  });

  it('falls back to the bare title when there is no author', () => {
    const r = collectCovers([book({title: 'Solo', coverImage: {asset: {_ref: 'x'}}})]);
    expect(r[0].alt).toBe('Solo');
  });
});

describe('spineWidth', () => {
  const bounds = {min: 64, max: 140};

  it('clamps at the thin end', () => {
    expect(spineWidth(20, bounds)).toBe(bounds.min);
  });

  it('clamps at the thick end', () => {
    expect(spineWidth(2000, bounds)).toBe(bounds.max);
  });

  it('scales in between', () => {
    const w = spineWidth(380, bounds);
    expect(w).toBeGreaterThan(bounds.min);
    expect(w).toBeLessThan(bounds.max);
  });

  it('falls back to the midpoint for missing/zero pages', () => {
    expect(spineWidth(undefined, bounds)).toBe(Math.round((bounds.min + bounds.max) / 2));
    expect(spineWidth(0, bounds)).toBe(Math.round((bounds.min + bounds.max) / 2));
  });
});

describe('spineColor', () => {
  it('is deterministic — same seed, same colour, every time', () => {
    expect(spineColor('harry-quebert')).toBe(spineColor('harry-quebert'));
  });

  it('spans a real spread of hues, not one collapsed value', () => {
    const seeds = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const hues = new Set(seeds.map((s) => spineColor(s).match(/hsl\((\d+)/)?.[1]));
    expect(hues.size).toBeGreaterThan(1);
  });

  it('stays within the bounded moody saturation band, and a sane lightness floor/ceiling', () => {
    for (const seed of ['x', 'y', 'z', 'harry-quebert', 'mrs-dalloway']) {
      const [, , sat, light] = spineColor(seed).match(/hsl\((\d+) (\d+)% (\d+)%\)/) ?? [];
      expect(Number(sat)).toBeGreaterThanOrEqual(35);
      expect(Number(sat)).toBeLessThan(55);
      expect(Number(light)).toBeGreaterThanOrEqual(28);
      expect(Number(light)).toBeLessThan(58); // warm hues get boosted well above the old 42 ceiling — see below
    }
  });

  it('boosts lightness for warm (red/orange/yellow) hues so they read as their own colour, not brown', () => {
    // Real book titles whose hash happens to land on a warm hue (checked
    // directly): without the warmth boost every one of these collapses
    // into the same muddy olive as every cool-hued spine, which is
    // exactly what Rui noticed live ("não existe nenhuma lombada a
    // vermelho, ou a amarelo, ou a laranja").
    const warmSeeds = ['O Homem que Morreu Duas Vezes', 'O Enigma do Quarto 622', 'A Criada', 'A Paciente Silenciosa'];
    for (const seed of warmSeeds) {
      const [, , , light] = spineColor(seed).match(/hsl\((\d+) (\d+)% (\d+)%\)/) ?? [];
      expect(Number(light)).toBeGreaterThan(41);
    }
  });
});

describe('assignSpineColors', () => {
  it('gives the same book the same colour as spineColor alone would, when there is no collision', () => {
    // Search for two seeds whose raw hues are provably far apart, so this
    // test isn't at the mercy of an arbitrary pair happening to collide.
    const hueOf = (s: string) => Number(spineColor(s).match(/hsl\((\d+)/)?.[1]);
    const seedA = 'book-a';
    const hueA = hueOf(seedA);
    let seedB = 'book-b-0';
    for (let i = 0; i < 500; i++) {
      const candidate = `book-b-${i}`;
      const d = Math.abs(hueOf(candidate) - hueA);
      if (Math.min(d, 360 - d) >= 20) {
        seedB = candidate;
        break;
      }
    }
    const colors = assignSpineColors([book({slug: seedA}), book({slug: seedB})]);
    expect(colors[0]).toBe(spineColor(seedA));
    expect(colors[1]).toBe(spineColor(seedB));
  });

  it('nudges a colour that collides in hue with the immediately preceding one', () => {
    // Craft two slugs whose raw spineColor hues land within the collision
    // threshold, and confirm the second one is reassigned, not repeated.
    let seedA = 'seed-a';
    let seedB = 'seed-b';
    for (let i = 0; i < 500; i++) {
      const hueA = Number(spineColor(seedA).match(/hsl\((\d+)/)?.[1]);
      const hueB = Number(spineColor(`${i}`).match(/hsl\((\d+)/)?.[1]);
      const d = Math.abs(hueA - hueB);
      if (Math.min(d, 360 - d) < 20) {
        seedB = `${i}`;
        break;
      }
    }
    const colors = assignSpineColors([book({slug: seedA}), book({slug: seedB})]);
    expect(colors[1]).not.toBe(spineColor(seedB));
  });

  it('is a pure function of the input order — same books in, same colours out', () => {
    const books = [book({slug: 'a'}), book({slug: 'b'}), book({slug: 'c'})];
    expect(assignSpineColors(books)).toEqual(assignSpineColors(books));
  });
});

describe('stripSeriesSuffix', () => {
  it('drops a trailing "(Series #N)" suffix', () => {
    expect(stripSeriesSuffix('A Maldição (Bruno Saraiva #2)')).toBe('A Maldição');
  });

  it('drops a trailing parenthetical with an English subtitle', () => {
    expect(stripSeriesSuffix('O Segredo da Criada (The Housemaid #2)')).toBe('O Segredo da Criada');
  });

  it('leaves a title with no parenthetical untouched (besides trimming)', () => {
    expect(stripSeriesSuffix('O Naufrágio')).toBe('O Naufrágio');
  });

  it('trims stray trailing whitespace even without a parenthetical', () => {
    expect(stripSeriesSuffix('A Rapariga na Água ')).toBe('A Rapariga na Água');
  });
});

describe('zeroFillStats', () => {
  it('passes through valid counts', () => {
    expect(zeroFillStats({read: 5, wishlist: 3})).toEqual({read: 5, wishlist: 3});
  });
  it('coerces null/undefined/missing to 0', () => {
    expect(zeroFillStats(null)).toEqual({read: 0, wishlist: 0});
    expect(zeroFillStats({read: 4})).toEqual({read: 4, wishlist: 0});
  });
});

describe('lamp persistence', () => {
  beforeEach(() => localStorage.clear());

  it('defaults to off when nothing stored', () => {
    expect(readLamp()).toBe(false);
  });
  it('round-trips on', () => {
    writeLamp(true);
    expect(localStorage.getItem(LAMP_KEY)).toBe('on');
    expect(readLamp()).toBe(true);
  });
  it('round-trips off', () => {
    writeLamp(false);
    expect(readLamp()).toBe(false);
  });
});
