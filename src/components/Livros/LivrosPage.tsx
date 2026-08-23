import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {
  LIVROS_PAGE_QUERY, BOOK_STATS_QUERY, CURRENT_READS_QUERY,
  WISHLIST_SPOTLIGHT_QUERY, READ_TIMELINE_QUERY, FAVOURITE_AUTHORS_QUERY
} from '@/sanity/queries';
import {
  pickSpotlight, zeroFillStats, aggregateBookStats, pickFavourites, collectCovers,
  type BookCard, type FavouriteAuthor
} from './livros';
import {groupByYear} from '@/lib/groupByYear';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {LampHero} from './LampHero';
import {ReadingLedger} from './ReadingLedger';
import {GoldenShelf} from './GoldenShelf';
import {ReadingTimeline} from './ReadingTimeline';
import {Wishlist} from './Wishlist';
import {CoverWall} from './CoverWall';
import {NextChapterCTA} from './NextChapterCTA';

export async function LivrosPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: statsData}, {data: reading}, {data: wishlist}, {data: read}, {data: favouriteAuthors}] =
    await Promise.all([
      sanityFetch({query: LIVROS_PAGE_QUERY, params: {locale}}),
      sanityFetch({query: BOOK_STATS_QUERY, params: {locale}}),
      sanityFetch({query: CURRENT_READS_QUERY, params: {locale}}),
      sanityFetch({query: WISHLIST_SPOTLIGHT_QUERY, params: {locale}}),
      sanityFetch({query: READ_TIMELINE_QUERY, params: {locale}}),
      sanityFetch({query: FAVOURITE_AUTHORS_QUERY})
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
  const authors = (favouriteAuthors ?? []) as FavouriteAuthor[];
  const timelineGroups = groupByYear(reads, (b) => b.finishedDate ?? b.publishedAt)
    .map((g) => ({year: g.year, countLabel: t('timelineYearCount', {count: g.items.length}), items: g.items}));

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

      <section className="mt-16 max-w-[1043px] px-6">
        <ReadingLedger
          stats={ledger}
          labels={{read: t('stat.read'), authorsRead: t('stat.authorsRead'), wishlist: t('stat.wishlist'), pages: t('stat.pages')}}
          kicker={t('ledgerTitle')}
        />
      </section>

      <section className="mt-16 max-w-[1043px] px-6">
        <GoldenShelf
          title={t('shelfTitle')}
          subtitle={t('shelfSubtitle')}
          authorsSubtitle={t('authorsSubtitle')}
          favouriteKicker={t('favouriteKicker')}
          books={favourites}
          authors={authors}
        />
      </section>

      <section className="mt-8">
        {/* Heading only, same max-w-[1043px] px-6 column as the Golden
            Shelf/Ledger sections above, so the titles share one centred
            axis — ReadingTimeline itself stays outside this constraint,
            full-width, so it can still scroll edge-to-edge. */}
        <div className="max-w-[1043px] px-6">
          <h2 className="text-center font-display text-3xl text-text">{t('timelineTitle')}</h2>
          <p className="mb-6 mt-1 text-center text-sm text-text-muted">{t('timelineHint')}</p>
        </div>
        <ReadingTimeline groups={timelineGroups} emptyLabel={t('emptyTimeline')} labels={{finished: t('timelineFinished')}} />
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
