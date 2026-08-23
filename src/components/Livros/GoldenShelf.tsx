import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import type {BookCard, FavouriteAuthor} from './livros';

// A physical wood shelf ledge — same material read as the LampHero
// nightstand (warm brown gradient, top highlight, drop shadow), so a card
// row visibly "rests" on it rather than just sitting above a decorative
// line. This is the one detail Rui called essential: without a convincing
// ledge, the section reads as a generic card grid, not a shelf.
function Shelf() {
  return (
    <div
      aria-hidden
      className="relative -mt-px h-4 w-full rounded-b-sm rounded-t-[2px]"
      style={{
        background: 'linear-gradient(180deg, #8A5A34 0%, #5C3A20 55%, #3A2414 100%)',
        boxShadow: '0 8px 14px -6px rgba(0,0,0,0.65)'
      }}
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{background: 'rgba(255,255,255,0.22)'}} />
    </div>
  );
}

function BookCover({book}: {book: BookCard}) {
  if (!book.coverImage) return <div aria-hidden className="aspect-[3/4] w-full rounded-sm bg-surface-2" />;
  return (
    <Link
      href={{pathname: '/livros/[slug]', params: {slug: book.slug}}}
      data-testid="golden-shelf-book"
      className="group relative block aspect-[3/4] w-full overflow-hidden rounded-sm bg-black/30 shadow-lg ring-1 ring-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Image
        src={urlFor(book.coverImage).width(320).fit('max').auto('format').url()}
        alt={book.coverImage.alt ?? book.title}
        fill
        sizes="140px"
        className="object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        placeholder={book.coverImage.lqip ? 'blur' : 'empty'}
        blurDataURL={book.coverImage.lqip ?? undefined}
      />
    </Link>
  );
}

// Author cards get a warm gold-tinted card (fixed hex, not a theme token —
// same reasoning as the reading-ledger pennants: a solid material colour,
// not UI chrome that should swap with light/dark theme) so the row visibly
// differs from the plain book covers above it, per the reference mockup.
function AuthorCard({author, favouriteKicker}: {author: FavouriteAuthor; favouriteKicker: string}) {
  return (
    <div
      data-testid="golden-shelf-author"
      className="flex flex-col items-center gap-2 rounded-md border p-2"
      style={{
        borderColor: 'color-mix(in srgb, var(--accent-livros) 35%, transparent)',
        background: 'linear-gradient(180deg, #4A3319 0%, #2A1D10 100%)'
      }}
    >
      <div
        tabIndex={author.favouriteBookTitle ? 0 : undefined}
        aria-label={author.favouriteBookTitle ? `${favouriteKicker}: ${author.favouriteBookTitle}` : undefined}
        className="group relative aspect-square w-full overflow-hidden rounded-sm bg-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {author.photo ? (
          <Image
            src={urlFor(author.photo).width(320).fit('max').auto('format').url()}
            alt={author.photo.alt ?? author.name}
            fill
            sizes="140px"
            className="object-contain"
            placeholder={author.photo.lqip ? 'blur' : 'empty'}
            blurDataURL={author.photo.lqip ?? undefined}
          />
        ) : (
          <div aria-hidden className="h-full w-full bg-surface-2" />
        )}
        {author.favouriteBookTitle && (
          <div
            data-testid="golden-shelf-author-favourite"
            aria-hidden
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
            style={{background: 'radial-gradient(circle, rgba(0,0,0,0.82) 45%, rgba(0,0,0,0.92) 100%)'}}
          >
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">{favouriteKicker}</p>
            <p className="font-display text-sm italic text-white">{author.favouriteBookTitle}</p>
          </div>
        )}
      </div>
      {/* Fixed light text, not the theme-adaptive text-text token: this
          card's background is a fixed dark-brown gradient regardless of
          theme (same reasoning as the gradient itself), so the name must
          stay light in both themes too — text-text switching to a dark
          colour in light mode made the name unreadable against the still-
          dark card. */}
      <p className="text-center text-sm text-white/90">{author.name}</p>
    </div>
  );
}

export function GoldenShelf({
  title,
  subtitle,
  authorsSubtitle,
  favouriteKicker,
  books,
  authors
}: {
  title: string;
  subtitle: string;
  authorsSubtitle: string;
  favouriteKicker: string;
  books: BookCard[];
  authors: FavouriteAuthor[];
}) {
  if (!books.length && !authors.length) return null;

  return (
    <div data-testid="golden-shelf" className="px-6 py-8">
      <h2 className="text-center font-display text-3xl text-text">{title}</h2>
      <p className="mt-4 text-center text-base uppercase tracking-wide text-text/85">{subtitle}</p>

      {!!books.length && (
        <div className="mt-4">
          <div className="grid grid-cols-5 gap-3 sm:gap-5">
            {books.map((b) => (
              <BookCover key={b.slug} book={b} />
            ))}
          </div>
          <Shelf />
        </div>
      )}

      {!!authors.length && (
        <div className="mt-8">
          <p className="mb-4 text-center text-base uppercase tracking-wide text-text/85">{authorsSubtitle}</p>
          <div className="grid grid-cols-5 gap-3 sm:gap-5">
            {authors.map((a) => (
              <AuthorCard key={a.name} author={a} favouriteKicker={favouriteKicker} />
            ))}
          </div>
          <Shelf />
        </div>
      )}
    </div>
  );
}
