import React from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {HeroPhoto} from './HeroPhoto';

export const HERO_SENTINEL_ID = 'hero-sentinel';

function PremiumLink({href, children}: {href: string; children: React.ReactNode}) {
  return (
    <Link href={href as never} className="premium-link">
      {children}
    </Link>
  );
}

export function Hero() {
  const t = useTranslations('HomePage');

  return (
    <section className="relative flex min-h-screen flex-col md:flex-row">
      <div className="grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      {/* Left: narrative */}
      <div className="flex w-full flex-col justify-end px-6 py-16 md:w-1/2 md:justify-center md:px-16">
        <div className="max-w-xl">
          <p className="mb-4 font-display text-sm uppercase tracking-[0.2em] text-text-muted">
            {t('label')}
          </p>
          <h1 className="mb-8 font-display text-4xl leading-tight text-text md:text-6xl">
            {t.rich('headline', {em: (chunks) => <em className="italic">{chunks}</em>})}
          </h1>
          <p className="text-lg leading-relaxed text-text-muted">
            {t.rich('narrative', {
              pubs: (chunks) => <PremiumLink href="/publicacoes">{chunks}</PremiumLink>,
              books: (chunks) => <PremiumLink href="/livros">{chunks}</PremiumLink>,
              games: (chunks) => <PremiumLink href="/videojogos">{chunks}</PremiumLink>,
              travel: (chunks) => <PremiumLink href="/viagens">{chunks}</PremiumLink>,
              football: (chunks) => <PremiumLink href="/futebol">{chunks}</PremiumLink>,
            })}
          </p>
        </div>
      </div>

      {/* Right: photo (md+ only; on mobile it moves to MobilePhotoSection) */}
      <div className="relative hidden md:block md:w-1/2">
        <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_120px_-40px_var(--accent)]" aria-hidden />
        <HeroPhoto />
      </div>

      {/* Marks the end of the hero; the Dock switches to its scrolled state
          once this leaves the viewport. */}
      <div id={HERO_SENTINEL_ID} aria-hidden className="absolute bottom-0 h-px w-full" />
    </section>
  );
}
