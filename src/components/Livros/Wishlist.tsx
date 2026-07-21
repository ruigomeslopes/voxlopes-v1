import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import type {BookCard} from './livros';

export function Wishlist({books, emptyLabel, badgeLabel}: {books: BookCard[]; emptyLabel: string; badgeLabel: string}) {
  if (!books.length) return <p className="text-text-muted" data-testid="wishlist-empty">{emptyLabel}</p>;
  return (
    <ul data-testid="wishlist-grid" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {books.map((b) => (
        <li key={b.slug}>
          <Link
            href={{pathname: '/livros/[slug]', params: {slug: b.slug}}}
            data-testid="wishlist-card"
            className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface/60 p-3 transition hover:border-book-wishlist/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {b.coverImage && (
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg">
                <Image
                  src={urlFor(b.coverImage).width(360).fit('max').auto('format').url()}
                  alt={b.coverImage.alt ?? b.title}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover"
                  placeholder={b.coverImage.lqip ? 'blur' : 'empty'}
                  blurDataURL={b.coverImage.lqip ?? undefined}
                />
              </div>
            )}
            <div>
              <span className="mb-1 inline-block rounded-full border border-book-wishlist px-2 py-0.5 font-mono-hud text-[10px] uppercase tracking-widest text-book-wishlist">{badgeLabel}</span>
              <p className="font-display text-base text-text">{b.title}</p>
              {b.author && <p className="text-sm text-text-muted">{b.author}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
