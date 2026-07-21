'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {readLamp, writeLamp, type BookCard, type Spotlight as SpotlightData} from './livros';
import {StarRating} from '@/components/ui/StarRating';
import {Prose} from '@/components/ui/Prose';
import {Spotlight} from '@/components/ui/Spotlight';

type Labels = {
  lampOn: string;       // aria-label / toggle "on" text
  lampOff: string;      // aria-label / toggle "off" text
  readingNow: string;   // tag on a reading book
  nextRead: string;     // tag on a wishlist fallback book
  empty: string;        // nothing in spotlight
  prev: string;
  next: string;
};

function SpotlightCard({book, tag, lit}: {book: BookCard; tag: string; lit: boolean}) {
  const card = (
    <article
      data-testid="spotlight-card"
      className={`rounded-2xl border p-5 transition ${
        lit
          ? 'border-[color:var(--accent-world,var(--accent))] bg-surface'
          : 'border-text-muted/20 bg-text/5'
      }`}
    >
      {book.coverImage && (
        <div className={`relative mb-4 aspect-[3/4] w-32 overflow-hidden rounded-lg transition ${lit ? '' : 'opacity-30 grayscale'}`}>
          <Image src={urlFor(book.coverImage).width(320).fit('max').auto('format').url()} alt={book.coverImage.alt ?? book.title} fill className="object-cover" placeholder={book.coverImage.lqip ? 'blur' : 'empty'} blurDataURL={book.coverImage.lqip ?? undefined} />
        </div>
      )}
      <h2 className={`font-display text-xl ${lit ? 'text-text' : 'text-text-muted'}`}>{book.title}</h2>
      {book.author && <p className="text-sm text-text-muted">{book.author}</p>}
      {lit && <p className="mt-1 text-accent-lt"><StarRating rating={book.rating} /></p>}
      {lit && book.quote && <p className="mt-2 font-display text-sm italic text-text-muted">"{book.quote}"</p>}
      {lit && <span className="mt-3 inline-block rounded-full bg-accent-world px-3 py-1 text-xs text-on-accent">{tag}</span>}
    </article>
  );
  return lit ? <Spotlight>{card}</Spotlight> : card;
}

export function LampHero({
  heading, lampPrompt, spotlight, labels, children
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
      className={`grid items-center gap-10 rounded-3xl p-6 transition-colors md:grid-cols-2 ${on ? 'bg-[color:var(--accent-world,var(--accent))]/5' : ''}`}
    >
      <div className="order-1">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <Prose>{children}</Prose>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={on}
          aria-label={on ? labels.lampOn : labels.lampOff}
          data-testid="lamp-toggle"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-[color:var(--accent-world,var(--accent))] px-5 py-2 text-sm text-accent-world transition hover:bg-[color:var(--accent-world,var(--accent))]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span aria-hidden>{on ? '💡' : '🔌'}</span>
          {on ? labels.lampOn : labels.lampOff}
        </button>
      </div>

      <div className="order-2">
        {spotlight.mode === 'empty' || !current ? (
          <p className="text-text-muted">{labels.empty}</p>
        ) : on ? (
          <div>
            <SpotlightCard book={current} tag={tag} lit />
            {books.length > 1 && (
              <div className="mt-3 flex items-center gap-3" data-testid="carousel-controls">
                <button type="button" onClick={() => setIdx((i) => (i - 1 + books.length) % books.length)} aria-label={labels.prev} className="rounded-full border border-text-muted/30 px-3 py-1 text-sm">‹</button>
                <span className="text-xs text-text-muted">{(idx % books.length) + 1} / {books.length}</span>
                <button type="button" onClick={() => setIdx((i) => (i + 1) % books.length)} aria-label={labels.next} className="rounded-full border border-text-muted/30 px-3 py-1 text-sm">›</button>
              </div>
            )}
          </div>
        ) : (
          <button type="button" onClick={toggle} className="w-full text-left">
            <SpotlightCard book={current} tag={tag} lit={false} />
            <p className="mt-3 text-sm text-text-muted">{lampPrompt}</p>
          </button>
        )}
      </div>
    </section>
  );
}
