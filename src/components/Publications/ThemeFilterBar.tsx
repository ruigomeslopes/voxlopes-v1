'use client';

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {CATEGORIES, CATEGORY_META} from '@/sanity/category';

export function ThemeFilterBar() {
  const t = useTranslations();
  const params = useSearchParams();
  const active = params.get('categoria');

  const base =
    'surface-glass flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <nav aria-label={t('Publications.filterLabel')} className="flex gap-2 overflow-x-auto pb-1">
      <Link
        href={{pathname: '/publicacoes'}}
        data-testid="filter-all"
        aria-current={!active ? 'page' : undefined}
        className={[base, !active ? 'border-accent bg-accent/10 text-text' : 'border-border text-text-muted hover:text-text'].join(' ')}
      >
        {t('Publications.all')}
      </Link>
      {CATEGORIES.map((id) => {
        const isActive = active === id;
        return (
          <Link
            key={id}
            href={{pathname: '/publicacoes', query: {categoria: id}}}
            data-testid={`filter-${id}`}
            aria-current={isActive ? 'page' : undefined}
            className={[base, isActive ? 'text-text' : 'text-text-muted hover:text-text'].join(' ')}
            style={isActive ? {borderColor: CATEGORY_META[id].accentVar, color: CATEGORY_META[id].accentVar} : undefined}
          >
            {t(`Dock.${CATEGORY_META[id].labelKey}`)}
          </Link>
        );
      })}
    </nav>
  );
}
