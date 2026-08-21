'use client';

import {Link} from '@/i18n/navigation';
import {spineWidth, assignSpineColors, type BookCard} from './livros';

export type TimelineGroup = {year: number; countLabel: string; items: BookCard[]};

const SPINE_HEIGHT = 208;
const SPINE_BOUNDS = {min: 64, max: 132};
const POST_BLOCK = 60;
const CONNECTOR = 20;
const ROD_TOP = POST_BLOCK + CONNECTOR;
const COLUMN_HEIGHT = ROD_TOP + CONNECTOR + SPINE_HEIGHT;

// Vertical book-spine title, auto-fit to the fixed spine height: longer
// titles need smaller print to fit, same as a real book spine. A per-
// character heuristic, not a measured fit — tuned live against real titles
// rather than computed precisely (a decorative label, not critical text).
function titleFontSize(title: string): number {
  const size = (SPINE_HEIGHT * 0.78) / (title.length * 0.62);
  return Math.max(9, Math.min(15, size));
}

function YearPost({year, countLabel}: {year: number; countLabel: string}) {
  return (
    <div aria-hidden className="flex shrink-0 flex-col items-center" style={{height: COLUMN_HEIGHT}}>
      <div className="flex flex-col items-center justify-end whitespace-nowrap" style={{height: POST_BLOCK}}>
        <span className="font-mono-hud text-3xl leading-none font-bold text-accent-livros">{year}</span>
        <span className="mt-1.5 font-mono-hud text-[10px] uppercase tracking-widest text-text-muted">{countLabel}</span>
      </div>
      <span className="w-px" style={{height: CONNECTOR, background: 'color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
      <span className="size-2 rounded-full" style={{background: 'var(--accent-livros)', boxShadow: '0 0 8px 2px color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
    </div>
  );
}

function Spine({book, color, width}: {book: BookCard; color: string; width: number}) {
  return (
    <div className="flex shrink-0 flex-col items-center" style={{height: COLUMN_HEIGHT}}>
      <div style={{height: ROD_TOP}} aria-hidden />
      <span aria-hidden className="w-px" style={{height: CONNECTOR, background: 'color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
      <Link
        href={{pathname: '/livros/[slug]', params: {slug: book.slug}}}
        data-testid="timeline-spine"
        className="relative flex items-center justify-center overflow-hidden rounded-t-sm shadow-lg ring-1 ring-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{width, height: SPINE_HEIGHT, background: color}}
      >
        <span
          className="max-h-full overflow-hidden text-ellipsis whitespace-nowrap px-1 font-display text-white/90"
          style={{writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: titleFontSize(book.title)}}
        >
          {book.title}
        </span>
      </Link>
    </div>
  );
}

export function ReadingTimeline({groups, emptyLabel}: {groups: TimelineGroup[]; emptyLabel: string}) {
  if (!groups.length) return <p className="text-text-muted" data-testid="timeline-empty">{emptyLabel}</p>;

  const flatBooks = groups.flatMap((g) => g.items);
  const colors = assignSpineColors(flatBooks);
  const colorBySlug = new Map(flatBooks.map((b, i) => [b.slug, colors[i]]));

  return (
    <div data-testid="reading-timeline" className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="relative flex items-start gap-3 px-2">
        <div aria-hidden className="pointer-events-none absolute inset-x-0" style={{top: ROD_TOP}}>
          <div
            className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 blur-md"
            style={{background: 'color-mix(in srgb, var(--accent-livros) 45%, transparent)'}}
          />
          <div
            className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
            style={{background: 'color-mix(in srgb, var(--accent-livros) 85%, white)'}}
          />
        </div>
        {groups.map((group) => (
          <div key={group.year || 'undated'} className="flex shrink-0 items-start gap-3">
            {group.year > 0 && <YearPost year={group.year} countLabel={group.countLabel} />}
            {group.items.map((book) => (
              <Spine key={book.slug} book={book} color={colorBySlug.get(book.slug)!} width={spineWidth(book.pages, SPINE_BOUNDS)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
