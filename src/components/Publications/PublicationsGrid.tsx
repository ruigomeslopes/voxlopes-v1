import {getTranslations} from 'next-intl/server';
import {sanityFetch} from '@/sanity/live';
import {ARTICLES_LIST} from '@/sanity/queries';
import type {Filters} from '@/sanity/filters';
import {ArticleCard} from './ArticleCard';

export async function PublicationsGrid({locale, filters}: {locale: string; filters: Filters}) {
  const {data} = await sanityFetch({
    query: ARTICLES_LIST,
    params: {locale, category: filters.category ?? null, status: filters.status ?? null}
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const articles = (data ?? []) as any[];
  const t = await getTranslations('Publications');

  if (articles.length === 0) {
    return <p data-testid="publications-empty" className="py-16 text-center text-text-muted">{t('empty')}</p>;
  }

  return (
    <div
      data-testid="publications-grid"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {articles.map((a) => (
        <ArticleCard key={a._id} article={a} />
      ))}
    </div>
  );
}
