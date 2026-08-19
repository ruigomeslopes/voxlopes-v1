// @vitest-environment jsdom
import {beforeEach, describe, expect, it} from 'vitest';
import {
  pickSpotlight, zeroFillStats,
  aggregateBookStats, countDistinctAuthors, pickFavourites, collectCovers,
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
