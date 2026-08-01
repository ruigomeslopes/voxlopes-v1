import {useTranslations} from 'next-intl';
import {HeroPhoto} from './HeroPhoto';

export const HERO_SENTINEL_ID = 'hero-sentinel';

export function Hero() {
  const t = useTranslations('HomePage');

  return (
    <section className="relative flex flex-col md:flex-row md:min-h-[92vh] md:items-center md:pb-40">
      <div className="grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      {/* Left: narrative */}
      <div className="flex w-full flex-col justify-end pl-6 pr-20 py-16 md:w-1/2 md:justify-center md:px-16">
        <div className="max-w-xl">
          <p className="mb-3 font-display text-sm uppercase tracking-[0.2em] text-text-muted">
            {t('kicker')}
          </p>
          <h1 className="mb-6 font-display text-4xl leading-tight text-text md:text-6xl">
            {t.rich('headline', {em: (chunks) => <em className="text-accent italic">{chunks}</em>})}
          </h1>
          <div className="space-y-3 text-lg leading-relaxed text-text-muted">
            <p>{t('narrative.p1')}</p>
            <p>{t('narrative.p2')}</p>
            <p>{t('narrative.p3')}</p>
          </div>
        </div>
      </div>

      {/* Right: photo (md+ only; on mobile it moves to MobilePhotoSection) */}
      <div className="hidden w-full md:block md:w-1/2 md:px-16">
        <HeroPhoto />
      </div>

      {/* Marks the end of the hero; the Dock switches to its scrolled state
          once this leaves the viewport. */}
      <div id={HERO_SENTINEL_ID} aria-hidden className="absolute bottom-0 h-px w-full" />
    </section>
  );
}
