import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {Carousel, type CarouselItem} from '@/components/ui/Carousel';
import {StarRating} from '@/components/ui/StarRating';
import type {BookCard} from './livros';

export function FavouritesShelf({books, label}: {books: BookCard[]; label: string}) {
  if (!books.length) return null;
  const items: CarouselItem[] = books.map((b) => ({
    key: b.slug,
    node: (
      <Link
        href={{pathname: '/livros/[slug]', params: {slug: b.slug}}}
        data-testid="shelf-card"
        className="block w-56 overflow-hidden rounded-2xl border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {b.coverImage && (
          <div className="relative aspect-[3/4] w-full">
            <Image
              src={urlFor(b.coverImage).width(480).fit('max').auto('format').url()}
              alt={b.coverImage.alt ?? b.title}
              fill
              sizes="224px"
              className="object-cover"
              placeholder={b.coverImage.lqip ? 'blur' : 'empty'}
              blurDataURL={b.coverImage.lqip ?? undefined}
            />
          </div>
        )}
        <div className="p-4">
          <h3 className="font-display text-lg text-text">{b.title}</h3>
          {b.author && <p className="text-sm text-text-muted">{b.author}</p>}
          <StarRating rating={b.rating} className="mt-2 block text-accent-lt" />
          {b.genre && (
            <span className="mt-2 inline-block rounded-full border border-border px-2 py-0.5 font-mono-hud text-[10px] uppercase tracking-widest text-text-muted">
              {b.genre}
            </span>
          )}
        </div>
      </Link>
    )
  }));
  return <Carousel items={items} label={label} testId="favourites-shelf" />;
}
