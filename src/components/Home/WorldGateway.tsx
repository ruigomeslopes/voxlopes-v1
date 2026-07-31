import Image from 'next/image';
import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sanityFetch} from '@/sanity/live';
import {HOME_GATEWAY_QUERY} from '@/sanity/queries';
import {urlFor} from '@/sanity/image';
import {CATEGORY_META, type Category} from '@/sanity/category';

// Fixed gateway order; derives accent + label from the single CATEGORY_META source.
const WORLD_ORDER: Category[] = ['futebol', 'livros', 'videojogos', 'viagens'];

// sanityFetch's `data` has no codegen types in this project (see ArticlePage/LivrosPage
// for the same `unknown`-cast convention) — impose a narrow local shape instead of `any`
// so the per-world template-literal field lookup below (`${world}Photo`) stays type-checked.
type GatewayPhoto = {alt?: string; lqip?: string};
type GatewayData = Partial<Record<`${Category}Photo`, GatewayPhoto>>;

export async function WorldGateway() {
  const [t, tDock] = await Promise.all([getTranslations('HomePage'), getTranslations('Dock')]);
  const {data} = await sanityFetch({query: HOME_GATEWAY_QUERY});
  const gateway = data as GatewayData | null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-20" data-testid="world-gateway">
      <div className="mx-auto mb-14 max-w-6xl px-6 text-center">
        <h2 className="font-display text-3xl text-text md:text-4xl">{t('gatewayTitle')}</h2>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6">
        {WORLD_ORDER.map((world, i) => {
          const meta = CATEGORY_META[world];
          const photo = gateway?.[`${world}Photo`];
          const photoFirst = i % 2 === 0;

          const photoHalf = (
            <div className="relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl border border-border">
              {photo ? (
                <>
                  <Image
                    src={urlFor(photo).width(768).fit('max').auto('format').url()}
                    alt={photo.alt ?? ''}
                    fill
                    sizes="(min-width: 768px) 384px, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    placeholder={photo.lqip ? 'blur' : 'empty'}
                    blurDataURL={photo.lqip ?? undefined}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
                </>
              ) : (
                <div className="glow-accent absolute inset-0" style={{color: 'var(--card-accent)'}} />
              )}
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span className="font-display text-xl text-[var(--card-accent)] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                  {tDock(meta.labelKey)}
                </span>
                <p className="mt-1 text-sm text-text drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                  {t(`cardBlurb.${world}`)}
                </p>
              </div>
            </div>
          );

          const phraseHalf = (
            <div className="px-4 py-8 md:px-10">
              <p
                className="mb-3 font-mono-hud text-xs uppercase tracking-[0.2em]"
                style={{color: 'var(--card-accent)'}}
              >
                {tDock(meta.labelKey)}
              </p>
              <p className="font-display text-2xl italic leading-snug text-[var(--card-accent)] md:text-3xl">
                {t(`worldPhrase.${world}`)}
              </p>
            </div>
          );

          return (
            <Link
              key={world}
              href={`/${meta.segment}` as never}
              data-testid="world-gateway-row"
              data-world={world}
              style={{['--card-accent' as string]: meta.accentVar}}
              className="group grid grid-cols-1 gap-6 rounded-2xl transition-[transform] hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:grid-cols-2 md:items-center"
            >
              {photoFirst ? (
                <>
                  {photoHalf}
                  {phraseHalf}
                </>
              ) : (
                <>
                  {phraseHalf}
                  {photoHalf}
                </>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
