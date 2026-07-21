import Image from 'next/image';
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {Link} from '@/i18n/navigation';
import {sanityFetch} from '@/sanity/live';
import {urlFor} from '@/sanity/image';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {ABOUT_QUERY, VISITED_PLACES_QUERY} from '@/sanity/queries';
import {WorldMap} from '@/components/WorldMap/WorldMap';
import {Prose} from '@/components/ui/Prose';
import {Spotlight} from '@/components/ui/Spotlight';
import type {Place} from '@/components/WorldMap/projection';

export async function AboutPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: aboutData}, {data: placesData}] = await Promise.all([
    sanityFetch({query: ABOUT_QUERY, params: {locale}}),
    sanityFetch({query: VISITED_PLACES_QUERY, params: {}})
  ]);
  // GROQ result without codegen; cast to any to read fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const about = (aboutData ?? {}) as any;
  const places = (placesData ?? []) as Place[];
  const t = await getTranslations('About');

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      {/* Inverted 50/50 vs the hero: portrait LEFT, narrative RIGHT (stack on mobile). */}
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="order-1">
          {about.portrait && (
            <Spotlight className="overflow-hidden">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
                <Image
                  src={urlFor(about.portrait).width(800).fit('max').auto('format').url()}
                  alt={about.portrait.alt ?? ''}
                  fill
                  className="object-cover"
                />
              </div>
            </Spotlight>
          )}
        </div>
        <div className="order-2">
          <h1 className="mb-4 font-display text-4xl text-text">{t('title')}</h1>
          <Prose>
            <PortableText value={about.narrative ?? []} />
          </Prose>
          {!!about.hobbies?.length && (
            <ul className="mt-6 flex flex-wrap gap-2" data-testid="hobbies">
              {about.hobbies.map((h: {label: string; icon?: string}, i: number) => (
                <li key={i} className="rounded-full border border-border bg-surface-2 px-3 py-1 text-sm text-text">
                  {h.icon ? `${h.icon} ` : ''}{h.label}
                </li>
              ))}
            </ul>
          )}
          <Link href="/cv" data-testid="cv-cta"
            className="glow-accent mt-8 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-on-accent transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            {t('cvCta')}
          </Link>
        </div>
      </div>

      <section className="mt-16">
        <p className="mb-2 font-mono-hud text-xs uppercase tracking-[0.2em] text-text-muted">{t('mapKicker')}</p>
        <h2 className="mb-4 font-display text-2xl text-text">{t('mapTitle')}</h2>
        <WorldMap places={places} />
      </section>
    </div>
  );
}

export async function generateAboutMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'About'});
  const {data} = await sanityFetch({query: ABOUT_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/eu', theme: 'default',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
