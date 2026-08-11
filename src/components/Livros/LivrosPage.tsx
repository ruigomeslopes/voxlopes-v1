import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {
  LIVROS_PAGE_QUERY, BOOK_STATS_QUERY, CURRENT_READS_QUERY,
  WISHLIST_SPOTLIGHT_QUERY, READ_TIMELINE_QUERY
} from '@/sanity/queries';
import {
  pickSpotlight, zeroFillStats, aggregateBookStats, pickFavourites, collectCovers, type BookCard
} from './livros';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {LampHero} from './LampHero';
import {ReadingLedger} from './ReadingLedger';
import {CounterPills} from '@/components/ui/CounterPills';
import {FavouritesShelf} from './FavouritesShelf';
import {BookTimeline} from './BookTimeline';
import {Wishlist} from './Wishlist';
import {CoverWall} from './CoverWall';
import {NextChapterCTA} from './NextChapterCTA';

export async function LivrosPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: statsData}, {data: reading}, {data: wishlist}, {data: read}] =
    await Promise.all([
      sanityFetch({query: LIVROS_PAGE_QUERY, params: {locale}}),
      sanityFetch({query: BOOK_STATS_QUERY, params: {locale}}),
      sanityFetch({query: CURRENT_READS_QUERY, params: {locale}}),
      sanityFetch({query: WISHLIST_SPOTLIGHT_QUERY, params: {locale}}),
      sanityFetch({query: READ_TIMELINE_QUERY, params: {locale}})
    ]);

  const t = await getTranslations('Livros');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const page = (pageData ?? {}) as any;
  const stats = zeroFillStats(statsData);
  const reads = (read ?? []) as BookCard[];
  const wishlistBooks = (wishlist ?? []) as BookCard[];
  const spotlight = pickSpotlight((reading ?? []) as BookCard[], wishlistBooks);
  const ledger = aggregateBookStats(reads, stats);
  const favourites = pickFavourites(reads);
  const covers = collectCovers(reads);

  const heading = page.heading ?? t('fallbackHeading');
  const lampPrompt = page.lampPrompt ?? t('fallbackLampPrompt');
  const narrative = page.intro?.length ? <PortableText value={page.intro} /> : <p>{t('fallbackIntro')}</p>;
  const lightboxLabels = {close: t('lightbox.close'), of: t('lightbox.of'), prev: t('lightbox.prev'), next: t('lightbox.next')};

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <WorldTheme theme="livros" />

      <LampHero
        heading={heading}
        lampPrompt={lampPrompt}
        spotlight={spotlight}
        labels={{
          lampOn: t('lampOn'), lampOff: t('lampOff'),
          readingNow: t('readingNow'), nextRead: t('nextRead'),
          empty: t('emptySpotlight'), prev: t('prev'), next: t('next'), pageProgress: t.raw('pageProgress')
        }}
      >
        {narrative}
      </LampHero>

      <section className="mt-16">
        <h2 className="mb-4 font-mono-hud text-sm uppercase tracking-widest text-text-muted">{t('ledgerTitle')}</h2>
        <ReadingLedger
          stats={ledger}
          labels={{read: t('stat.read'), reading: t('stat.reading'), wishlist: t('stat.wishlist'), pages: t('stat.pages')}}
        />
        <div className="mt-6">
          <CounterPills
            testId="book-counters"
            items={[
              {key: 'read', count: stats.read, label: t('counters.read'), tone: 'text-book-read border-book-read', href: {pathname: '/publicacoes', query: {categoria: 'livros', estado: 'read'}}},
              {key: 'reading', count: stats.reading, label: t('counters.reading'), tone: 'text-book-reading border-book-reading', href: {pathname: '/publicacoes', query: {categoria: 'livros', estado: 'reading'}}},
              {key: 'wishlist', count: stats.wishlist, label: t('counters.wishlist'), tone: 'text-book-wishlist border-book-wishlist', href: {pathname: '/publicacoes', query: {categoria: 'livros', estado: 'wishlist'}}}
            ]}
          />
        </div>
      </section>

      {!!favourites.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('shelfTitle')}</h2>
          <FavouritesShelf books={favourites} label={t('shelfTitle')} />
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('timelineTitle')}</h2>
        <BookTimeline books={reads} emptyLabel={t('emptyTimeline')} />
      </section>

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('wishlistTitle')}</h2>
        <Wishlist books={wishlistBooks} emptyLabel={t('emptyWishlist')} badgeLabel={t('wishlistBadge')} />
      </section>

      {!!covers.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('coverWallTitle')}</h2>
          <CoverWall captures={covers} labels={lightboxLabels} />
        </section>
      )}

      <NextChapterCTA label={t('ctaBand')} sub={t('ctaBandSub')} />
    </div>
  );
}

export async function generateLivrosMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Livros'});
  const {data} = await sanityFetch({query: LIVROS_PAGE_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/livros', theme: 'livros',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
