import {Suspense} from 'react';
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {parseFilters} from '@/sanity/filters';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {ThemeFilterBar} from '@/components/Publications/ThemeFilterBar';
import {SubFilterChips} from '@/components/Publications/SubFilterChips';
import {PublicationsGrid} from '@/components/Publications/PublicationsGrid';

type Props = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{categoria?: string; estado?: string}>;
};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Publications'});
  const l = toLocale(locale);
  return buildMetadata({locale: l, pathKey: '/publicacoes', title: t('title'), description: t('description')});
}

export default async function PublicationsPage({params, searchParams}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const t = await getTranslations('Publications');

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-6 font-display text-4xl text-text">{t('title')}</h1>
      <div className="mb-4 flex flex-col gap-3">
        <ThemeFilterBar />
        {filters.category && <SubFilterChips category={filters.category} />}
      </div>
      <Suspense
        key={`${filters.category ?? 'all'}-${filters.status ?? ''}`}
        fallback={<div data-testid="publications-skeleton" className="py-16 text-center text-text-muted">…</div>}
      >
        <PublicationsGrid locale={locale} filters={filters} />
      </Suspense>
    </div>
  );
}
