import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {SITE_NAME} from '@/lib/site';
import {SOCIAL_LINKS, DISPLAY_EMAIL} from '@/components/Contact/contact-links';

// Primary navigation, reusing the Dock i18n labels.
const NAV = [
  {href: '/', key: 'home'},
  {href: '/eu', key: 'about'},
  {href: '/cv', key: 'cv'},
  {href: '/publicacoes', key: 'publications'}
] as const;

// The four worlds.
const WORLDS = [
  {href: '/livros', key: 'books'},
  {href: '/futebol', key: 'football'},
  {href: '/videojogos', key: 'games'},
  {href: '/viagens', key: 'travel'}
] as const;

export async function Footer() {
  const [t, tDock, tContact] = await Promise.all([
    getTranslations('Footer'),
    getTranslations('Dock'),
    getTranslations('Contact')
  ]);
  const year = new Date().getFullYear();

  return (
    // `pb-20 sm:pb-0` clears the mobile contact FAB.
    <footer className="border-t border-border bg-surface/40 pb-20 sm:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="flex flex-col gap-3">
          <span className="font-[family-name:var(--font-fraunces)] text-lg text-text">
            {SITE_NAME}
          </span>
          <p className="max-w-xs text-sm text-text-muted">{t('tagline')}</p>
        </div>

        {/* Navigate */}
        <nav aria-label={t('navHeading')} className="flex flex-col gap-3">
          <h2 className="font-mono-hud text-xs uppercase tracking-wider text-text-faint">
            {t('navHeading')}
          </h2>
          <ul className="flex flex-col gap-2">
            {NAV.map(({href, key}) => (
              <li key={key}>
                <Link
                  href={href}
                  className="text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {tDock(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Worlds */}
        <nav aria-label={t('worldsHeading')} className="flex flex-col gap-3">
          <h2 className="font-mono-hud text-xs uppercase tracking-wider text-text-faint">
            {t('worldsHeading')}
          </h2>
          <ul className="flex flex-col gap-2">
            {WORLDS.map(({href, key}) => (
              <li key={key}>
                <Link
                  href={href}
                  className="text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {tDock(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div className="flex flex-col gap-3">
          <h2 className="font-mono-hud text-xs uppercase tracking-wider text-text-faint">
            {t('contactHeading')}
          </h2>
          <ul className="flex flex-col gap-2">
            {SOCIAL_LINKS.map(({id, icon: Icon, labelKey, href}) => (
              <li key={id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Icon className="size-4" aria-hidden />
                  {tContact(`socials.${labelKey}`)}
                </a>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${DISPLAY_EMAIL}`}
                className="text-sm text-text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {DISPLAY_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-6 text-xs text-text-faint sm:flex-row sm:items-center sm:justify-between">
          <span>{t('copyright', {year})}</span>
          <span>{t('builtWith')}</span>
        </div>
      </div>
    </footer>
  );
}
