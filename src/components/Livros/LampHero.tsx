'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {readLamp, writeLamp, type BookCard, type Spotlight as SpotlightData} from './livros';
import {StarRating} from '@/components/ui/StarRating';
import {Prose} from '@/components/ui/Prose';

type Labels = {
  lampOn: string; // aria-label when lit (announces "turn off")
  lampOff: string; // aria-label when unlit (announces "turn on")
  readingNow: string;
  nextRead: string;
  empty: string;
  prev: string;
  next: string;
  pageProgress: string; // template: "Página {page} de {total} · {percent}%"
};

/** One plain-colour decorative "spine" for the stacked-books read — thick
 *  enough to actually read as a book's edge (not a thin sliver), with a
 *  subtle left-right shade gradient for a rounded/cylindrical spine look,
 *  hub ridges near top/bottom + a title band and a thinner author-like band
 *  beneath it — still abstract colour blocks, not illustration (per the
 *  spec: no text/artwork), just more of the structural cues a real spine
 *  has. Dims with the rest of the unlit scene rather than staying at full
 *  colour. */
function Spine({
  width,
  height,
  fill,
  shade,
  band,
  on
}: {
  width: string;
  height: string;
  fill: string;
  shade: string;
  band: string;
  on: boolean;
}) {
  return (
    <span
      aria-hidden
      className={`relative shrink-0 rounded-t-[3px] shadow-[inset_-2px_0_3px_rgba(0,0,0,0.35)] transition-opacity duration-700 motion-reduce:transition-none ${width} ${height}`}
      style={{
        background: `linear-gradient(90deg, ${shade} 0%, ${fill} 18%, ${fill} 82%, ${shade} 100%)`,
        opacity: on ? 1 : 0.97
      }}
    >
      <span className="absolute inset-x-0 top-[7%] h-px" style={{background: 'rgba(255,255,255,0.22)'}} />
      <span className="absolute inset-x-0 top-[9%] h-px" style={{background: 'rgba(0,0,0,0.5)'}} />
      <span className="absolute inset-x-0 bottom-[13%] h-px" style={{background: 'rgba(255,255,255,0.22)'}} />
      <span className="absolute inset-x-0 bottom-[11%] h-px" style={{background: 'rgba(0,0,0,0.5)'}} />
      <span className="absolute inset-x-[22%] top-[18%] h-[3px] rounded-full" style={{background: band}} />
      <span className="absolute inset-x-[30%] top-[27%] h-[2px] rounded-full" style={{background: band, opacity: 0.75}} />
    </span>
  );
}

/** The illustrated scene: nightstand + lamp + pull-cord, all CSS/divs, plus
 *  the one real piece of content — the current book's cover — so the scene
 *  works as a template regardless of cover proportions. The pull-cord *is*
 *  the toggle; there is deliberately no text button anywhere in the scene. */
function LampScene({
  book,
  on,
  onToggle,
  labels
}: {
  book: BookCard;
  on: boolean;
  onToggle: () => void;
  labels: Labels;
}) {
  return (
    <div data-testid="lamp-scene" className="relative mx-auto aspect-[4/3] w-full max-w-md">
      {/* Ambient glow — behind everything, brightens/dims with the lamp. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[18%] top-0 h-[75%] w-[64%] rounded-full blur-3xl transition-opacity duration-700 motion-reduce:transition-none"
        style={{
          opacity: on ? 0.9 : 0,
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--accent-world, var(--accent)) 55%, transparent) 0%, transparent 70%)'
        }}
      />

      {/* Nightstand — warm wood, not a theme-neutral grey box: a real
          material read matters more here than token-purity, per Rui's
          reference image. Kept short (a slice at the very bottom) so it
          doesn't dominate the scene. */}
      <div
        aria-hidden
        className="absolute inset-x-[7%] bottom-0 h-[15%] rounded-t-lg"
        style={{background: 'linear-gradient(180deg, #8A5A34 0%, #5C3A20 14%, #3A2414 100%)'}}
      >
        <div
          className="absolute inset-x-[10%] top-[26%] h-[48%] rounded-md border"
          style={{borderColor: 'rgba(0,0,0,0.35)'}}
        >
          <span
            className="absolute left-1/2 top-1/2 h-1 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{background: 'rgba(0,0,0,0.4)'}}
          />
        </div>
      </div>

      {/* Lamp — sits on the nightstand, stage-left. */}
      <div className="absolute bottom-[13%] left-[8%] flex flex-col items-center">
        {/* Shade */}
        <div
          aria-hidden
          className="h-12 w-24 rounded-t-full transition-colors duration-700 motion-reduce:transition-none sm:h-14 sm:w-28"
          style={{
            background: on
              ? 'radial-gradient(circle at 50% 105%, #FFF3D6 0%, var(--accent-world, var(--accent)) 75%)'
              : 'linear-gradient(180deg, #4A3B2A 0%, #2E2419 100%)',
            boxShadow: on ? '0 0 30px color-mix(in srgb, var(--accent-world, var(--accent)) 60%, transparent)' : 'none'
          }}
        />
        <div
          aria-hidden
          className="h-0.5 w-24 transition-colors duration-700 motion-reduce:transition-none sm:w-28"
          style={{background: on ? '#FFE9B8' : 'var(--border)'}}
        />
        {/* Stem + base — brass, unaffected by the toggle. */}
        <div aria-hidden className="h-20 w-1.5 sm:h-24" style={{background: 'linear-gradient(180deg, #E0B45C, #8A5A12)'}} />
        <div aria-hidden className="h-2 w-14 rounded-full sm:w-16" style={{background: 'linear-gradient(180deg, #E0B45C, #8A5A12)'}} />

        {/* Pull-cord — the actual toggle. Visible glyph is thin; the
            clickable area is deliberately much larger (Rui's own request:
            a small hanging cord needs a generous hit area, not just its own
            width). No visible label — hover/focus state is the only cue. */}
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={on}
          aria-label={on ? labels.lampOn : labels.lampOff}
          data-testid="lamp-toggle"
          className="group absolute right-[-14px] top-10 flex h-20 w-12 flex-col items-center justify-start pt-0.5 focus-visible:outline-none sm:top-12"
        >
          <span
            className="h-11 w-px transition-colors duration-300 group-hover:bg-accent-world"
            style={{background: 'var(--text-faint)'}}
          />
          <span
            className="mt-[-2px] h-3.5 w-2.5 rounded-full transition-all duration-300 group-hover:scale-125 group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-bg motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            style={{background: on ? '#FFE9B8' : 'var(--text-faint)'}}
          />
        </button>
      </div>

      {/* Cover + a stack of plain "spines" for a stacked-books read —
          abstract colour blocks with a lighter title-label band, not
          illustration, per the spec. Spines sit to the RIGHT of the cover
          (Rui's correction — they'd been mirrored). Pulled in a touch from
          the right edge for a more centred composition on the nightstand
          (there's ample clearance from the lamp's cord on the left, and
          almost none from the table's own right edge — shifting left helps
          both). */}
      <div className="absolute bottom-[13%] right-[11%] flex items-end">
        {book.coverImage && (
          <div className="relative flex items-stretch">
            {/* Page-block edge — a flat image otherwise reads as a poster,
                not a book; a thin striped "pages" edge on the spine-less
                side sells physical thickness without illustrating anything. */}
            <span
              aria-hidden
              className="w-2 shrink-0 self-stretch rounded-l-[2px] transition-opacity duration-700 motion-reduce:transition-none sm:w-2.5"
              style={{
                background:
                  'repeating-linear-gradient(180deg, #F3E9D2 0px, #F3E9D2 2px, #D8C9A3 2px, #D8C9A3 3px)',
                boxShadow: 'inset 2px 0 2px rgba(0,0,0,0.35)',
                opacity: on ? 1 : 0.35
              }}
            />
            <div
              className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-r-sm shadow-lg transition-[filter] duration-700 motion-reduce:transition-none sm:w-24"
              style={{filter: on ? 'none' : 'brightness(0.4) saturate(0.55)'}}
            >
              <Image
                src={urlFor(book.coverImage).width(320).fit('max').auto('format').url()}
                alt={book.coverImage.alt ?? book.title}
                fill
                className="object-cover"
                placeholder={book.coverImage.lqip ? 'blur' : 'empty'}
                blurDataURL={book.coverImage.lqip ?? undefined}
              />
              {/* A filter alone reads as merely "muted"; a real dark overlay on
                  top is what actually sells "barely visible in the dark" —
                  per Claude Design's own proposal (filter + vignette, not
                  filter alone). Radial so the centre (where the eye lands) is
                  darkest, edges a touch lighter — closer to how a real unlit
                  object reads than a flat scrim. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
                style={{
                  opacity: on ? 0 : 0.72,
                  background: 'radial-gradient(circle, #000 45%, rgba(0,0,0,0.85) 100%)'
                }}
              />
            </div>
          </div>
        )}
        <Spine width="w-5 sm:w-6" height="h-16 sm:h-20" fill="#1D5C42" shade="#0C2E20" band="#DCE8DE" on={on} />
        <Spine width="w-6 sm:w-7" height="h-20 sm:h-24" fill="#6B2E22" shade="#3A1712" band="#E8D3B8" on={on} />
        {/* A third, thinner spine at the end — a slim extra book leaning on
            the stack, shorter than the others for visual variety. */}
        <Spine width="w-3 sm:w-4" height="h-14 sm:h-16" fill="#3D4A63" shade="#1E2536" band="#D8DEEA" on={on} />
      </div>
    </div>
  );
}

export function LampHero({
  heading,
  lampPrompt,
  spotlight,
  labels,
  children
}: {
  heading: string;
  lampPrompt: string;
  spotlight: SpotlightData;
  labels: Labels;
  children: React.ReactNode; // server-rendered narrative
}) {
  const [on, setOn] = useState(false);
  const [idx, setIdx] = useState(0);

  // Hydrate from localStorage after mount (avoids SSR/client mismatch).
  useEffect(() => setOn(readLamp()), []);

  const toggle = () => {
    setOn((prev) => {
      writeLamp(!prev);
      return !prev;
    });
  };

  const books = spotlight.books;
  const current = books[idx % Math.max(books.length, 1)];
  const tag = spotlight.mode === 'reading' ? labels.readingNow : labels.nextRead;

  return (
    <section
      data-testid="lamp-hero"
      data-lamp={on ? 'on' : 'off'}
      className="grid gap-x-10 rounded-3xl p-6 md:grid-cols-2"
    >
      {/* Heading sits in row 1 (fixed height, from the scene's own aspect
          ratio) — NOT the whole right column, which also holds the on/off
          details block below the scene. That block's height changes a lot
          (empty prompt line vs full title/author/stars/quote/tag/carousel),
          and centring against the combined height made the heading visibly
          bounce on every toggle (Rui's report). Putting the variable-height
          block in its own row (row 2) keeps row 1 completely stable across
          on/off. A translate-y nudge (not self-center, not margin) aligns
          the heading with the lamp+nightstand cluster itself, not the
          scene's full bounding box — the box has ~30% empty headroom above
          the lamp for the ambient glow, so centring against the box put the
          text visibly too high. Margin was tried first and rejected: it
          grows row 1's own auto height, which pushed row 2 (the on/off
          prompt/details text) down with it, opening a gap under the
          nightstand. A transform doesn't affect layout, so row 1 stays
          exactly the scene's height and row 2 stays flush beneath it. */}
      <div className="order-1 md:col-start-1 md:row-start-1 md:translate-y-16">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <Prose className="prose-p:text-[15px]">{children}</Prose>
      </div>

      {spotlight.mode === 'empty' || !current ? (
        <p className="order-2 mt-10 text-text-muted md:col-start-2 md:row-start-1 md:mt-0 md:self-center">
          {labels.empty}
        </p>
      ) : (
        <>
          <div className="order-2 mt-10 md:col-start-2 md:row-start-1 md:mt-0">
            <LampScene book={current} on={on} onToggle={toggle} labels={labels} />
          </div>

          <div className="order-3 mt-4 md:col-start-2 md:row-start-2">
            {on ? (
              <div className="text-center">
                <h2 className="font-display text-xl text-text">{current.title}</h2>
                {current.author && <p className="text-base text-text-muted">{current.author}</p>}
                {spotlight.mode === 'reading' ? (
                  typeof current.currentPage === 'number' && current.pages ? (
                    <p className="mt-1 font-mono-hud text-xs uppercase tracking-wide text-accent-lt">
                      {labels.pageProgress
                        .replace('{page}', String(current.currentPage))
                        .replace('{total}', String(current.pages))
                        .replace('{percent}', String(Math.round((current.currentPage / current.pages) * 100)))}
                    </p>
                  ) : null
                ) : (
                  <p className="mt-1 text-accent-lt">
                    <StarRating rating={current.rating} />
                  </p>
                )}
                {current.quote && (
                  <p className="mt-2 font-display text-sm italic text-text-muted">&ldquo;{current.quote}&rdquo;</p>
                )}
                <span className="mt-3 inline-block rounded-full bg-accent-world px-3 py-1 text-xs text-on-accent">
                  {tag}
                </span>
                {books.length > 1 && (
                  <div className="mt-3 flex items-center justify-center gap-3" data-testid="carousel-controls">
                    <button
                      type="button"
                      onClick={() => setIdx((i) => (i - 1 + books.length) % books.length)}
                      aria-label={labels.prev}
                      className="rounded-full border border-text-muted/30 px-3 py-1 text-sm"
                    >
                      ‹
                    </button>
                    <span className="text-xs text-text-muted">
                      {(idx % books.length) + 1} / {books.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIdx((i) => (i + 1) % books.length)}
                      aria-label={labels.next}
                      className="rounded-full border border-text-muted/30 px-3 py-1 text-sm"
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-center text-sm text-text-muted">{lampPrompt}</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
