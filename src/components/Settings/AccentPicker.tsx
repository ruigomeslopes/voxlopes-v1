'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import {ACCENTS, DEFAULT_ACCENT, applyAccent, readAccent, writeAccent, type Accent} from './accent';

// Each swatch shows its own accent token regardless of the active accent.
const SWATCH_VAR: Record<Accent, string> = {
  default: 'var(--accent-default)',
  livros: 'var(--accent-livros)',
  futebol: 'var(--accent-futebol)',
  videojogos: 'var(--accent-videojogos)',
  viagens: 'var(--accent-viagens)'
};

export function AccentPicker() {
  const t = useTranslations('Settings');
  const [accent, setAccent] = useState<Accent>(() => readAccent() ?? DEFAULT_ACCENT);

  function choose(next: Accent) {
    setAccent(next);
    applyAccent(next);
    writeAccent(next);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-text-muted">{t('accent')}</span>
      <div className="flex gap-2" role="group" aria-label={t('accent')}>
        {ACCENTS.map((id) => {
          const active = accent === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`accent-${id}`}
              aria-pressed={active}
              aria-label={t(`accents.${id}`)}
              title={t(`accents.${id}`)}
              onClick={() => choose(id)}
              className={[
                'size-7 rounded-full border-2 transition-transform',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active ? 'border-text scale-110' : 'border-transparent hover:scale-105'
              ].join(' ')}
              style={{backgroundColor: SWATCH_VAR[id]}}
            />
          );
        })}
      </div>
    </div>
  );
}
