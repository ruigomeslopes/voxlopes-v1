'use client';

import {useLocale, useTranslations} from 'next-intl';
import {usePathname, useRouter} from '@/i18n/navigation';

const LOCALES = [
  {value: 'pt', label: 'PT'},
  {value: 'en', label: 'EN'}
] as const;

export function LanguageToggle() {
  const t = useTranslations('Settings');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-text-muted">{t('language')}</span>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('language')}>
        {LOCALES.map(({value, label}) => {
          const active = locale === value;
          return (
            <button
              key={value}
              type="button"
              data-testid={`lang-${value}`}
              aria-pressed={active}
              onClick={() => router.replace(pathname as Parameters<typeof router.replace>[0], {locale: value})}
              className={[
                'rounded-xl border px-3 py-2 text-sm transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'border-accent bg-accent/10 text-text'
                  : 'border-border text-text-muted hover:text-text'
              ].join(' ')}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
