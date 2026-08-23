'use client';

import {useRef} from 'react';
import {useFormatter} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {StarRating} from '@/components/ui/StarRating';
import {spineWidth, assignSpineColors, stripSeriesSuffix, type BookCard} from './livros';

export type TimelineGroup = {year: number; countLabel: string; items: BookCard[]};
type TimelineLabels = {finished: string};

const SPINE_HEIGHT = 208;
// Thin, like a real book spine — width is the "thickness" axis, not meant
// to compete with the height. Rui's own call after the first pass came out
// too thick, eating too much horizontal room for too few visible books.
const SPINE_BOUNDS = {min: 30, max: 56};
const POST_BLOCK = 60;
const CONNECTOR = 20;
const ROD_TOP = POST_BLOCK + CONNECTOR;
// `overflow-x-auto` on the scroll track forces the browser to also clip
// vertically (a non-`visible` overflow-x turns overflow-y from its default
// `visible` into `auto` per the CSS overflow spec) — an absolutely
// positioned hover card below the spine would silently get clipped unless
// real flow-height is reserved for it here, in every column, so the track's
// own auto-height already includes room for it. Sized generously enough
// for the full card (title, possibly wrapped across 2 lines at the card's
// own max-width, + rating + date) even for the longest real title, not
// just a short one — an earlier, tighter reserve fit a one-line title fine
// but a book with a long series-subtitle title wrapped past it.
const TOOLTIP_RESERVE = 150;
const COLUMN_HEIGHT = ROD_TOP + CONNECTOR + SPINE_HEIGHT + TOOLTIP_RESERVE;
const DRAG_THRESHOLD = 4;

// Vertical book-spine title, auto-fit to the fixed spine height: longer
// titles need smaller print to fit, same as a real book spine. A per-
// character heuristic, not a measured fit — tuned live against real titles
// rather than computed precisely (a decorative label, not critical text).
// Floor raised from an earlier 9px after Rui's own "not very legible" call —
// past a point, truncating (the ellipsis fallback below) reads better than
// shrinking text into illegibility.
function titleFontSize(title: string): number {
  const size = (SPINE_HEIGHT * 0.78) / (title.length * 0.55);
  return Math.max(11, Math.min(16, size));
}

function YearPost({year, countLabel}: {year: number; countLabel: string}) {
  return (
    <div data-testid="timeline-year-marker" data-year={year} className="flex shrink-0 flex-col items-center" style={{height: COLUMN_HEIGHT}}>
      <div className="flex flex-col items-center justify-end whitespace-nowrap" style={{height: POST_BLOCK}}>
        {/* Not aria-hidden, unlike the connector/dot below — a real,
            screen-reader-visible year heading, same intent as the h3 the
            old vertical BookTimeline rendered per year. Not focusable (it
            isn't interactive), but still announced as it's encountered. */}
        <h3 className="font-mono-hud text-3xl leading-none font-bold text-accent-livros">{year}</h3>
        <span className="mt-1.5 font-mono-hud text-[10px] uppercase tracking-widest text-text-muted">{countLabel}</span>
      </div>
      <span aria-hidden className="w-px" style={{height: CONNECTOR, background: 'color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
      <span aria-hidden className="size-2 rounded-full" style={{background: 'var(--accent-livros)', boxShadow: '0 0 8px 2px color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
    </div>
  );
}

function Spine({book, color, width, finishedLabel, labels}: {book: BookCard; color: string; width: number; finishedLabel: string | null; labels: TimelineLabels}) {
  // The spine itself shows a shortened title — dropping a trailing
  // "(Series #N)" suffix, per Rui's call that it made an already-cramped
  // label busier without adding anything at that scale. The full title
  // (with the suffix) stays in aria-label and the hover-reveal card,
  // where there's room for it and it can actually help disambiguate.
  const shortTitle = stripSeriesSuffix(book.title);
  const ratingText = book.rating ? `${book.rating}/5` : null;
  const details = [ratingText, finishedLabel ? `${labels.finished} ${finishedLabel}` : null].filter(Boolean).join(' · ');

  return (
    <div className="flex shrink-0 flex-col items-center" style={{height: COLUMN_HEIGHT}}>
      <div style={{height: ROD_TOP}} aria-hidden />
      <span aria-hidden className="w-px" style={{height: CONNECTOR, background: 'color-mix(in srgb, var(--accent-livros) 70%, transparent)'}} />
      <Link
        href={{pathname: '/livros/[slug]', params: {slug: book.slug}}}
        data-testid="timeline-spine"
        aria-label={details ? `${book.title} — ${details}` : book.title}
        className="group relative flex items-center justify-center overflow-visible rounded-t-sm shadow-[inset_-2px_0_3px_rgba(0,0,0,0.35),0_10px_15px_-3px_rgba(0,0,0,0.4)] ring-1 ring-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{
          width,
          height: SPINE_HEIGHT,
          // Cylindrical read — same gradient shape as the LampHero spines
          // (darker at both edges, the base colour full-strength across the
          // middle), so a flat-fill rectangle reads as a rounded spine.
          background: `linear-gradient(90deg, color-mix(in srgb, ${color} 55%, black) 0%, ${color} 18%, ${color} 82%, color-mix(in srgb, ${color} 55%, black) 100%)`
        }}
      >
        {/* Embossed head/tail ridge lines — same technique and position as
            the LampHero spines, kept clear of the vertically-centred title
            text below. Decorative, not text, so aria-hidden. */}
        <span aria-hidden className="absolute inset-x-0 top-[7%] h-px" style={{background: 'rgba(255,255,255,0.22)'}} />
        <span aria-hidden className="absolute inset-x-0 top-[9%] h-px" style={{background: 'rgba(0,0,0,0.5)'}} />
        <span aria-hidden className="absolute inset-x-0 bottom-[9%] h-px" style={{background: 'rgba(255,255,255,0.22)'}} />
        <span aria-hidden className="absolute inset-x-0 bottom-[7%] h-px" style={{background: 'rgba(0,0,0,0.5)'}} />
        <span
          className="max-h-full overflow-hidden text-ellipsis whitespace-nowrap px-1 font-sans font-bold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55)]"
          style={{writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: titleFontSize(shortTitle)}}
        >
          {shortTitle}
        </span>
        {details && (
          <div
            aria-hidden
            data-testid="timeline-spine-reveal"
            className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 w-max max-w-[210px] -translate-x-1/2 rounded-lg border border-border bg-surface px-3 py-2 text-center opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
          >
            <p className="font-display text-sm text-text">{book.title}</p>
            {ratingText && (
              <p className="mt-1 text-accent-livros">
                <StarRating rating={book.rating} showEmpty={false} />
              </p>
            )}
            {finishedLabel && <p className="mt-1 font-mono-hud text-[10px] uppercase tracking-widest text-text-muted">{finishedLabel}</p>}
          </div>
        )}
      </Link>
    </div>
  );
}

export function ReadingTimeline({groups, emptyLabel, labels}: {groups: TimelineGroup[]; emptyLabel: string; labels: TimelineLabels}) {
  const format = useFormatter();
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({down: false, startX: 0, startScroll: 0, moved: false, pointerId: 0});

  if (!groups.length) return <p className="text-text-muted" data-testid="timeline-empty">{emptyLabel}</p>;

  const flatBooks = groups.flatMap((g) => g.items);
  const colors = assignSpineColors(flatBooks);
  const colorBySlug = new Map(flatBooks.map((b, i) => [b.slug, colors[i]]));

  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== 'mouse' || !trackRef.current) return;
    drag.current = {down: true, startX: e.clientX, startScroll: trackRef.current.scrollLeft, moved: false, pointerId: e.pointerId};
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current.down || !trackRef.current) return;
    const dx = e.clientX - drag.current.startX;
    if (!drag.current.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      drag.current.moved = true;
      // Only capture once a real drag is confirmed — capturing on every
      // plain pointerdown (even a simple click, zero movement) redirects
      // the browser's synthesized click target to the capturing element,
      // silently breaking a spine's Link navigation on an ordinary click.
      trackRef.current.setPointerCapture(drag.current.pointerId);
    }
    if (drag.current.moved) trackRef.current.scrollLeft = drag.current.startScroll - dx;
  }

  function onPointerUp(e: React.PointerEvent) {
    if (drag.current.moved) {
      trackRef.current?.releasePointerCapture(drag.current.pointerId);
      // A real drag happened — swallow the click that would otherwise fire
      // on release and navigate the spine underneath the cursor.
      const el = e.target as HTMLElement;
      const suppress = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      el.addEventListener('click', suppress, {capture: true, once: true});
    }
    drag.current.down = false;
  }

  function onWheel(e: React.WheelEvent) {
    if (!trackRef.current) return;
    // Always redirect into horizontal scroll, whatever axis the gesture
    // actually sent — a plain mouse wheel only ever sends deltaY (needs the
    // redirect to move at all); a trackpad swipe aimed roughly rightward
    // still carries some deltaY of its own (real gestures are rarely
    // perfectly axis-aligned). An earlier version only redirected when
    // |deltaY| > |deltaX| and left everything else to the browser's
    // default handling — that let the *page itself* pick up the stray
    // vertical component of an imperfect trackpad swipe, visibly scrolling
    // the whole section (Rui's own report: the year headings would scroll
    // out of view while panning through the timeline). Always calling
    // preventDefault while the cursor is over the track guarantees zero
    // vertical bleed, at the deliberate cost of the page needing the mouse
    // to move off the timeline before it can scroll — same tradeoff as
    // before, just applied consistently instead of only sometimes.
    e.preventDefault();
    trackRef.current.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const track = trackRef.current;
    if (!track) return;
    const spines = Array.from(track.querySelectorAll<HTMLElement>('[data-testid="timeline-spine"]'));
    const currentIndex = spines.indexOf(document.activeElement as HTMLElement);
    if (currentIndex === -1) return;
    e.preventDefault();
    const nextIndex = e.key === 'ArrowRight' ? Math.min(currentIndex + 1, spines.length - 1) : Math.max(currentIndex - 1, 0);
    spines[nextIndex]?.focus();
    spines[nextIndex]?.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
  }

  return (
    <div
      ref={trackRef}
      data-testid="reading-timeline"
      className="cursor-grab overflow-x-auto pb-4 active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
    >
      {/* w-max, not the flex default: a block-level flex container's "auto"
          width fills its *available* space, not its overflowing content —
          shrink-0 children still visually overflow and scroll correctly,
          but the box's own reported width (what the rod's inset-x-0 below
          resolves against) stays capped at the viewport-ish available
          width, cutting the rod off well before the actual scrollable end.
          w-max forces this box's width to match its full content extent. */}
      <div className="relative flex w-max items-start gap-3 px-2">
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
              <Spine
                key={book.slug}
                book={book}
                color={colorBySlug.get(book.slug)!}
                width={spineWidth(book.pages, SPINE_BOUNDS)}
                finishedLabel={book.finishedDate ? format.dateTime(new Date(book.finishedDate), {year: 'numeric', month: 'long', day: 'numeric'}) : null}
                labels={labels}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
