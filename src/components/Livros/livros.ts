import type {Capture} from '@/components/Videojogos/videojogos';

export type BookStatus = 'read' | 'reading' | 'wishlist';

export type BookCard = {
  slug: string;
  title: string;
  author?: string;
  rating?: number;
  excerpt?: string;
  publishedAt?: string;
  status?: BookStatus;
  pages?: number;
  currentPage?: number;
  finishedDate?: string;
  favourite?: boolean;
  quote?: string;
  genre?: string;
  // Sanity image ref; rendered via urlFor. Shape isn't needed by the helpers.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  coverImage?: any;
};

// "A Estante Dourada" author card — Sanity image ref; rendered via urlFor.
export type FavouriteAuthor = {
  name: string;
  favouriteBookTitle?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  photo?: any;
};

export type Stats = Record<BookStatus, number>;

export type Spotlight = {mode: 'reading' | 'wishlist' | 'empty'; books: BookCard[]};

// Spotlight prefers currently-reading; otherwise wishlist; otherwise empty.
export function pickSpotlight(reading: BookCard[], wishlist: BookCard[]): Spotlight {
  if (reading.length) return {mode: 'reading', books: reading};
  if (wishlist.length) return {mode: 'wishlist', books: wishlist};
  return {mode: 'empty', books: []};
}

// Defensive: GROQ count object → fully-populated Stats.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function zeroFillStats(raw: any): Stats {
  return {
    read: Number(raw?.read) || 0,
    reading: Number(raw?.reading) || 0,
    wishlist: Number(raw?.wishlist) || 0
  };
}

export type BookAggregate = {read: number; reading: number; wishlist: number; pagesRead: number};

// Ledger stats over the already-read-filtered list (READ_TIMELINE). pagesRead = Σ pages.
export function aggregateBookStats(reads: BookCard[], stats: Stats): BookAggregate {
  const pagesRead = reads.reduce((sum, b) => sum + (Number(b.pages) || 0), 0);
  return {...stats, pagesRead};
}

// Input is the read books (READ_TIMELINE result).
// "A Estante Dourada" top books: hand-flagged books (favourite === true)
// preserving order; fallback when none flagged = top-rated reads sorted by
// rating desc. Capped at 5 either way — it's a "top 5", not a full shelf.
export function pickFavourites(reads: BookCard[]): BookCard[] {
  const flagged = reads.filter((b) => b.favourite === true);
  if (flagged.length) return flagged.slice(0, 5);
  return reads.slice().sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 5);
}

// Input is the read books (READ_TIMELINE result).
// Read-book covers → the shared Lightbox Capture shape. gameTitle = title,
// platform = author, caption = the highlighted quote. Skips books with no cover.
export function collectCovers(reads: BookCard[]): Capture[] {
  const out: Capture[] = [];
  for (const b of reads) {
    if (!b.coverImage) continue;
    out.push({
      image: b.coverImage,
      alt: b.author ? `${b.title} — ${b.author}` : b.title,
      caption: b.quote,
      gameTitle: b.title,
      platform: b.author,
      slug: b.slug
    });
  }
  return out;
}

export const LAMP_KEY = 'voxlopes:lamp';

export function readLamp(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(LAMP_KEY) === 'on';
}

export function writeLamp(on: boolean): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(LAMP_KEY, on ? 'on' : 'off');
}
