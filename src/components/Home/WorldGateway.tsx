import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {CATEGORY_META, type Category} from '@/sanity/category';

// Fixed gateway order; derives accent + label from the single CATEGORY_META source.
const WORLD_ORDER: Category[] = ['futebol', 'livros', 'videojogos', 'viagens'];

export function WorldGateway() {
  const t = useTranslations('HomePage');
  const tDock = useTranslations('Dock');

  return (
    <section className="mx-auto max-w-6xl px-6 py-20" data-testid="world-gateway">
      <p className="mb-2 font-mono-hud text-xs uppercase tracking-[0.2em] text-text-muted">
        {t('gatewayKicker')}
      </p>
      <h2 className="mb-10 font-display text-3xl text-text md:text-4xl">{t('gatewayTitle')}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WORLD_ORDER.map((world) => {
          const meta = CATEGORY_META[world];
          return (
            <Link
              key={world}
              href={`/${meta.segment}` as never}
              data-testid="world-card"
              data-world={world}
              style={{['--card-accent' as string]: meta.accentVar}}
              className="surface-glass group flex flex-col gap-2 rounded-2xl border border-border p-5 transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[0_0_30px_-8px_var(--card-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className="font-display text-xl text-[var(--card-accent)]">
                {tDock(meta.labelKey)}
              </span>
              <span className="text-sm text-text-muted">{t(`cardBlurb.${world}`)}</span>
              <span aria-hidden className="mt-2 text-lg text-[var(--card-accent)]">→</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
