'use client';

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {SUB_FILTERS} from '@/sanity/filters';
import {CATEGORY_META, type Category} from '@/sanity/category';

export function SubFilterChips({category}: {category: Category}) {
  const t = useTranslations();
  const params = useSearchParams();
  const active = params.get('estado');
  const {labelNs, values} = SUB_FILTERS[category];

  const base =
    'surface-glass shrink-0 rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <div aria-label={t('Publications.subFilterLabel')} role="group" className="flex gap-2 overflow-x-auto pb-1">
      {values.map((value) => {
        const isActive = active === value;
        return (
          <Link
            key={value}
            href={{pathname: '/publicacoes', query: {categoria: category, estado: value}}}
            data-testid={`subfilter-${value}`}
            aria-current={isActive ? 'page' : undefined}
            className={[base, isActive ? 'text-text' : 'text-text-muted hover:text-text'].join(' ')}
            style={isActive ? {borderColor: CATEGORY_META[category].accentVar, color: CATEGORY_META[category].accentVar} : undefined}
          >
            {t(`Article.${labelNs}.${value}`)}
          </Link>
        );
      })}
    </div>
  );
}
