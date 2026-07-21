// src/components/Viagens/ViagensPage.tsx
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {VIAGENS_PAGE_QUERY, VISITED_PLACES_QUERY} from '@/sanity/queries';
import {
  aggregatePlaceStats, pickFeatured, collectPlacePhotos, type VisitedPlace
} from './viagens';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {MapHero} from './MapHero';
import {TravelLedger} from './TravelLedger';
import {FeaturedTrips} from './FeaturedTrips';
import {TravelTimeline} from './TravelTimeline';
import {WishlistDestinations} from './WishlistDestinations';
import {TravelGallery} from './TravelGallery';
import {NextDestinationCTA} from './NextDestinationCTA';

export async function ViagensPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: placesData}] = await Promise.all([
    sanityFetch({query: VIAGENS_PAGE_QUERY, params: {locale}}),
    sanityFetch({query: VISITED_PLACES_QUERY, params: {}})
  ]);

  const t = await getTranslations('Viagens');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const page = (pageData ?? {}) as any;
  const places = (placesData ?? []) as VisitedPlace[];

  const visited = places.filter((p) => p.status === 'visited');
  const wishlist = places.filter((p) => p.status === 'wishlist');
  const stats = aggregatePlaceStats(places);
  const featuredList = pickFeatured(places);
  const photos = collectPlacePhotos(places);
  const featured = featuredList[0] ?? visited[0];

  const heading = page.heading ?? t('fallbackHeading');
  const narrative = page.intro?.length ? <PortableText value={page.intro} /> : <p>{t('fallbackIntro')}</p>;
  const lightboxLabels = {close: t('lightbox.close'), of: t('lightbox.of'), prev: t('lightbox.prev'), next: t('lightbox.next')};

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <WorldTheme theme="viagens" />

      <MapHero heading={heading} tagline={page.tagline} places={places} featured={featured}
        labels={{featured: t('heroFeatured'), empty: t('heroEmpty')}}>
        {narrative}
      </MapHero>

      <section className="mt-16">
        <h2 className="mb-4 font-mono-hud text-sm uppercase tracking-widest text-text-muted">{t('ledgerTitle')}</h2>
        <TravelLedger stats={stats} labels={{
          locais: t('ledger.locais'), paises: t('ledger.paises'),
          continentes: t('ledger.continentes'), wishlist: t('ledger.wishlist')
        }} />
      </section>

      {!!featuredList.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('featuredTitle')}</h2>
          <FeaturedTrips places={featuredList} label={t('featuredCarousel')} />
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('timelineTitle')}</h2>
        <TravelTimeline places={visited} emptyLabel={t('emptyTimeline')} />
      </section>

      <section className="mt-16">
        <h2 className="mb-2 font-display text-2xl text-text">{t('wishlistTitle')}</h2>
        <p className="mb-6 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{t('wishlistSubtitle')}</p>
        <WishlistDestinations places={wishlist} emptyLabel={t('emptyWishlist')} />
      </section>

      {!!photos.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('galleryTitle')}</h2>
          <TravelGallery captures={photos} labels={lightboxLabels} />
        </section>
      )}

      <NextDestinationCTA label={t('ctaBand')} sub={t('ctaBandSub')} />
    </div>
  );
}

export async function generateViagensMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Viagens'});
  const {data} = await sanityFetch({query: VIAGENS_PAGE_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/viagens', theme: 'viagens',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
