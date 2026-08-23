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

export type Stats = Record<'read' | 'wishlist', number>;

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
    wishlist: Number(raw?.wishlist) || 0
  };
}

// Distinct authors among the read books — recomputed from the same list as
// pagesRead, so it grows alongside "Lidos" automatically as books are added.
export function countDistinctAuthors(reads: BookCard[]): number {
  const authors = new Set(reads.map((b) => b.author?.trim()).filter((a): a is string => !!a));
  return authors.size;
}

export type BookAggregate = {read: number; wishlist: number; authorsRead: number; pagesRead: number};

// Ledger stats over the already-read-filtered list (READ_TIMELINE). pagesRead
// = Σ pages, authorsRead = count of distinct authors among them.
export function aggregateBookStats(reads: BookCard[], stats: Stats): BookAggregate {
  const pagesRead = reads.reduce((sum, b) => sum + (Number(b.pages) || 0), 0);
  return {...stats, authorsRead: countDistinctAuthors(reads), pagesRead};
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

const SPINE_PAGE_SCALE_MIN = 60;
const SPINE_PAGE_SCALE_MAX = 700;

// Reading-timeline spine width, scaled from page count between a fixed
// min/max — never unbounded (a 900-page book shouldn't dwarf the row, a
// pamphlet shouldn't vanish). Missing/zero pages fall back to the midpoint.
export function spineWidth(pages: number | undefined, bounds: {min: number; max: number}): number {
  const {min, max} = bounds;
  const p = Number(pages) || 0;
  if (p <= 0) return Math.round((min + max) / 2);
  const t = Math.min(1, Math.max(0, (p - SPINE_PAGE_SCALE_MIN) / (SPINE_PAGE_SCALE_MAX - SPINE_PAGE_SCALE_MIN)));
  return Math.round(min + t * (max - min));
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

type SpineHsl = {hue: number; saturation: number; lightness: number};

// Deterministic per-book HSL — same seed always produces the same triple.
// Saturation/lightness stay in a bounded dark, moody "jewel tone" band
// (any hue: amber, wine, teal, navy — matching the shared mockup) rather
// than a small fixed palette, so 20+ books have effectively no ceiling on
// distinct colours; a small fixed list mathematically can't avoid repeats
// once book count exceeds palette size.
// Yellow/orange/red hues only read as themselves at higher lightness — at
// the same low lightness that reads as a convincing dark blue or purple,
// they desaturate into brown/khaki regardless of saturation (a real
// perceptual effect, not a bug in the saturation math). Without this
// correction every warm-hued book collapses into the same muddy olive,
// which is exactly what Rui noticed ("não existe nenhuma lombada a
// vermelho, ou a amarelo, ou a laranja"). One wide bump centred on orange
// (~35°, between red and yellow) covers the whole red→orange→yellow range
// with substantial boost — two narrower peaks (tried first) left a real
// dead zone right around true orange, the exact hue that needs it most —
// tapering to zero by the time a hue is green/blue/purple (already fine).
function warmthLightnessBoost(hue: number): number {
  const center = 35;
  const width = 70;
  const dist = Math.min(Math.abs(hue - center), 360 - Math.abs(hue - center));
  return Math.max(0, 1 - dist / width) * 18;
}

function spineHsl(seed: string): SpineHsl {
  const hash = hashString(seed);
  const hue = hash % 360;
  const saturation = 35 + (Math.floor(hash / 360) % 20);
  const lightness = Math.round(28 + (Math.floor(hash / 7200) % 14) + warmthLightnessBoost(hue));
  return {hue, saturation, lightness};
}

function toCss({hue, saturation, lightness}: SpineHsl): string {
  return `hsl(${hue} ${saturation}% ${lightness}%)`;
}

// Same book (by slug) always gets the same spine colour.
export function spineColor(seed: string): string {
  return toCss(spineHsl(seed));
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, 360 - d);
}

const HUE_COLLISION_THRESHOLD = 20;

// Assigns a spineColor per book, in order; if a book's colour would sit too
// close in hue to the immediately preceding one, deterministically re-hashes
// with a salt (not Math.random()) so the pair separates — "never repeat the
// colour of the previous book in the row", without breaking the "same book,
// same colour" guarantee for every other book on the page.
export function assignSpineColors(books: BookCard[]): string[] {
  const colors: string[] = [];
  let prevHue: number | null = null;
  for (const book of books) {
    let hsl = spineHsl(book.slug);
    if (prevHue !== null && hueDistance(hsl.hue, prevHue) < HUE_COLLISION_THRESHOLD) {
      hsl = spineHsl(`${book.slug}:alt`);
    }
    colors.push(toCss(hsl));
    prevHue = hsl.hue;
  }
  return colors;
}

// Drops a trailing "(Series Name #N)" suffix for display on the cramped
// timeline spine — the full title (with the suffix) stays available
// wherever there's room for it (aria-label, the hover-reveal card).
// Only strips a *trailing* parenthetical, so a title that genuinely ends
// mid-sentence some other way is left alone.
export function stripSeriesSuffix(title: string): string {
  return title.replace(/\s*\([^)]*\)\s*$/, '').trim();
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
