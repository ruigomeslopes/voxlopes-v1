// src/components/Futebol/FutebolPage.tsx
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {FUTEBOL_PAGE_QUERY, STADIUM_VISITS_QUERY, FOOTBALL_ARTICLES_QUERY} from '@/sanity/queries';
import {
  visitsToPlaces, aggregateStadiumStats, pickPanteao, collectStadiumPhotos, type StadiumVisit
} from './futebol';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {GroundhopHero} from './GroundhopHero';
import {FootballScoreboard} from './FootballScoreboard';
import {Panteao} from './Panteao';
import {VisitTimeline} from './VisitTimeline';
import {WishlistTargets} from './WishlistTargets';
import {StadiumGallery} from './StadiumGallery';
import {ArticleCardRow} from '@/components/ui/ArticleCardRow';
import {WhistleCTA} from './WhistleCTA';

type WritingCard = {
  slug: string;
  title: string;
  excerpt?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  coverImage?: any;
};

export async function FutebolPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: visitsData}, {data: articlesData}] = await Promise.all([
    sanityFetch({query: FUTEBOL_PAGE_QUERY, params: {locale}}),
    sanityFetch({query: STADIUM_VISITS_QUERY, params: {}}),
    sanityFetch({query: FOOTBALL_ARTICLES_QUERY, params: {locale}})
  ]);

  const t = await getTranslations('Futebol');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const page = (pageData ?? {}) as any;
  const visits = (visitsData ?? []) as StadiumVisit[];
  const articles = (articlesData ?? []) as WritingCard[];

  const places = visitsToPlaces(visits);
  const visited = visits.filter((v) => v.status === 'visited');
  const wishlist = visits.filter((v) => v.status === 'wishlist');
  const agg = aggregateStadiumStats(visits);
  const panteao = pickPanteao(visits);
  const photos = collectStadiumPhotos(visits);
  const featured = visited[0]; // most-recent visited (query sorts visited-first, date desc)

  const heading = page.heading ?? t('fallbackHeading');
  const narrative = page.intro?.length ? <PortableText value={page.intro} /> : <p>{t('fallbackIntro')}</p>;
  const lightboxLabels = {close: t('lightbox.close'), of: t('lightbox.of'), prev: t('lightbox.prev'), next: t('lightbox.next')};

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <WorldTheme theme="futebol" />

      <GroundhopHero heading={heading} tagline={page.tagline} places={places} featured={featured}
        labels={{featured: t('heroFeatured'), empty: t('heroEmpty')}}>
        {narrative}
      </GroundhopHero>

      <section className="mt-16">
        <h2 className="mb-4 font-mono-hud text-sm uppercase tracking-widest text-text-muted">{t('scoreboardTitle')}</h2>
        <FootballScoreboard stats={agg} labels={{
          stadiums: t('scoreboard.stadiums'), countries: t('scoreboard.countries'),
          matches: t('scoreboard.matches'), goals: t('scoreboard.goals')
        }} />
      </section>

      {!!panteao.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('panteaoTitle')}</h2>
          <Panteao visits={panteao} label={t('panteaoCarousel')} />
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('timelineTitle')}</h2>
        <VisitTimeline visits={visited} emptyLabel={t('emptyTimeline')} />
      </section>

      <section className="mt-16">
        <h2 className="mb-2 font-display text-2xl text-text">{t('wishlistTitle')}</h2>
        <p className="mb-6 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{t('wishlistSubtitle')}</p>
        <WishlistTargets visits={wishlist} emptyLabel={t('emptyWishlist')} />
      </section>

      {!!photos.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('galleryTitle')}</h2>
          <StadiumGallery captures={photos} labels={lightboxLabels} />
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('writingsTitle')}</h2>
        <ArticleCardRow
          containerTestId="football-writings" segment="futebol" articles={articles}
          ctaTestId="futebol-cta" ctaQuery={{categoria: 'futebol'}} ctaLabel={t('cta')}
          emptyLabel={t('emptyWritings')}
          renderMeta={(a) => a.excerpt && <p className="mt-1 line-clamp-2 text-sm text-text-muted">{a.excerpt}</p>}
        />
      </section>

      <WhistleCTA label={t('ctaBand')} sub={t('ctaBandSub')} />
    </div>
  );
}

export async function generateFutebolMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Futebol'});
  const {data} = await sanityFetch({query: FUTEBOL_PAGE_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/futebol', theme: 'futebol',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
