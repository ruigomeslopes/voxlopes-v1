// src/components/ui/ArticleCardRow.tsx
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import type {ReactNode} from 'react';

export type ArticleRowCard = {
  slug: string;
  title: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  coverImage?: any;
};

export function ArticleCardRow<T extends ArticleRowCard>({
  containerTestId,
  segment,
  articles,
  ctaTestId,
  ctaQuery,
  ctaLabel,
  emptyLabel,
  renderMeta
}: {
  containerTestId: string;
  segment: string;
  articles: T[];
  ctaTestId: string;
  ctaQuery: Record<string, string>;
  ctaLabel: string;
  emptyLabel: string;
  renderMeta?: (a: T) => ReactNode;
}) {
  return (
    <div data-testid={containerTestId}>
      {articles.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link
                href={{pathname: `/${segment}/[slug]`, params: {slug: a.slug}} as never}
                data-testid="writing-card"
                className="block rounded-xl border border-text-muted/15 p-3 transition hover:border-accent/40"
              >
                {a.coverImage && (
                  <div className="relative mb-3 aspect-[16/9] overflow-hidden rounded">
                    <Image
                      src={urlFor(a.coverImage).width(480).fit('max').auto('format').url()}
                      alt={a.coverImage.alt ?? a.title}
                      fill
                      className="object-cover"
                      placeholder={a.coverImage.lqip ? 'blur' : 'empty'}
                      blurDataURL={a.coverImage.lqip ?? undefined}
                    />
                  </div>
                )}
                <h3 className="font-medium text-text">{a.title}</h3>
                {renderMeta?.(a)}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-text-muted" data-testid="writings-empty">{emptyLabel}</p>
      )}
      <div className="mt-8">
        <Link
          href={{pathname: '/publicacoes', query: ctaQuery}}
          data-testid={ctaTestId}
          className="inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-on-accent transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}
