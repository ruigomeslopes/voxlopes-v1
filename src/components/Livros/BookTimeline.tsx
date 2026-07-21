// src/components/Livros/BookTimeline.tsx
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {groupByYear} from '@/lib/groupByYear';
import {type BookCard} from './livros';
import {StarRating} from '@/components/ui/StarRating';

export function BookTimeline({books, emptyLabel}: {books: BookCard[]; emptyLabel: string}) {
  const groups = groupByYear(books, (b) => b.finishedDate ?? b.publishedAt);
  if (!groups.length) return <p className="text-text-muted" data-testid="timeline-empty">{emptyLabel}</p>;

  return (
    <div data-testid="book-timeline">
      {groups.map((group) => (
        <div key={group.year} className="mb-8">
          {group.year > 0 && <h3 className="mb-3 font-display text-xl text-accent-world">{group.year}</h3>}
          <ol className="relative ml-2 border-l border-text-muted/20 pl-6">
            {group.items.map((b) => (
              <li key={b.slug} className="relative mb-5">
                <span className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-[color:var(--book-read)]" aria-hidden />
                <Link
                  href={{pathname: '/livros/[slug]', params: {slug: b.slug}}}
                  data-testid="timeline-card"
                  className="flex gap-4 rounded-xl border border-text-muted/15 p-3 transition hover:border-accent/40"
                >
                  {b.coverImage && (
                    <div className="relative h-20 w-14 flex-shrink-0 overflow-hidden rounded">
                      <Image src={urlFor(b.coverImage).width(160).fit('max').auto('format').url()} alt={b.coverImage.alt ?? b.title} fill className="object-cover" placeholder={b.coverImage.lqip ? 'blur' : 'empty'} blurDataURL={b.coverImage.lqip ?? undefined} />
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-text">{b.title}</h4>
                    {b.author && <p className="text-sm text-text-muted">{b.author}</p>}
                    {b.rating ? <p className="text-accent"><StarRating rating={b.rating} showEmpty={false} /></p> : null}
                    {b.genre && (
                      <span className="mt-1 inline-block rounded-full border border-border px-2 py-0.5 font-mono-hud text-[10px] uppercase tracking-widest text-text-muted">{b.genre}</span>
                    )}
                    {b.excerpt && <p className="mt-1 line-clamp-2 text-sm text-text-muted">{b.excerpt}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
