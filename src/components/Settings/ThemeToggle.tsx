'use client';

import {useState} from 'react';
import {useTheme} from 'next-themes';
import {useTranslations} from 'next-intl';
import {Moon, Sun} from 'lucide-react';

export function ThemeToggle() {
  const t = useTranslations('Settings');
  const {resolvedTheme, setTheme} = useTheme();
  // Lazy initializer runs only on the client; avoids a setState-in-effect.
  const [mounted] = useState(() => typeof window !== 'undefined');

  const options = [
    {value: 'light', label: t('light'), Icon: Sun},
    {value: 'dark', label: t('dark'), Icon: Moon}
  ] as const;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-text-muted">{t('theme')}</span>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('theme')}>
        {options.map(({value, label, Icon}) => {
          const active = mounted && resolvedTheme === value;
          return (
            <button
              key={value}
              type="button"
              data-testid={`theme-${value}`}
              aria-pressed={active}
              onClick={() => setTheme(value)}
              className={[
                'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active
                  ? 'border-accent bg-accent/10 text-text'
                  : 'border-border text-text-muted hover:text-text'
              ].join(' ')}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
