import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {toLocale} from '@/lib/site';
import {VIDEOJOGOS_PAGE_QUERY, GAMES_QUERY} from '@/sanity/queries';
import {
  splitByStatus, countByStatus, pickSpotlight,
  pickHallOfFame, aggregateStats, collectCaptures, type GameCard
} from './videojogos';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {NowPlayingHero} from './NowPlayingHero';
import {CounterPills} from '@/components/ui/CounterPills';
import {OdometerBand} from './OdometerBand';
import {HallOfFame} from './HallOfFame';
import {QuestLog} from './QuestLog';
import {TrophyCabinet} from './TrophyCabinet';
import {CaptureLab} from './CaptureLab';
import {PressToContinue} from './PressToContinue';

export async function VideojogosPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: gamesData}] = await Promise.all([
    sanityFetch({query: VIDEOJOGOS_PAGE_QUERY, params: {locale}}),
    sanityFetch({query: GAMES_QUERY, params: {locale}})
  ]);

  const t = await getTranslations('Videojogos');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const page = (pageData ?? {}) as any;
  const games = (gamesData ?? []) as GameCard[];

  const {playing, backlog} = splitByStatus(games);
  const stats = countByStatus(games);
  const spotlight = pickSpotlight(playing, backlog);
  const agg = aggregateStats(games);
  const hof = pickHallOfFame(games);
  const captures = collectCaptures(games);
  const trophies = games.filter((g) => g.completion === 'completed' || g.completion === 'platinum');

  const heading = page.heading ?? t('fallbackHeading');
  const narrative = page.intro?.length ? <PortableText value={page.intro} /> : <p>{t('fallbackIntro')}</p>;
  const ratingOutOf = t('ratingOutOf');
  const lightboxLabels = {close: t('lightbox.close'), of: t('lightbox.of'), prev: t('lightbox.prev'), next: t('lightbox.next')};

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <WorldTheme theme="videojogos" />

      <NowPlayingHero heading={heading} tagline={page.tagline} spotlight={spotlight}
        labels={{nowPlaying: t('nowPlaying'), nextUp: t('nextUp'), empty: t('emptySpotlight'), ratingOutOf}}>
        {narrative}
      </NowPlayingHero>

      <section className="mt-16">
        <h2 className="mb-4 font-mono-hud text-sm uppercase tracking-widest text-text-muted">{t('odometerTitle')}</h2>
        <OdometerBand stats={agg} labels={{
          finished: t('odometer.finished'), platinums: t('odometer.platinums'),
          hours: t('odometer.hours'), backlog: t('odometer.backlog'), hoursSuffix: t('hoursSuffix')
        }} />
        <div className="mt-6">
          <CounterPills testId="game-counters" items={[
            {key: 'playing', count: stats.playing, label: t('counters.playing'), href: {pathname: '/publicacoes', query: {categoria: 'videojogos', estado: 'playing'}}},
            {key: 'finished', count: stats.finished, label: t('counters.finished'), href: {pathname: '/publicacoes', query: {categoria: 'videojogos', estado: 'finished'}}},
            {key: 'backlog', count: stats.backlog, label: t('counters.backlog'), href: {pathname: '/publicacoes', query: {categoria: 'videojogos', estado: 'backlog'}}}
          ]} />
        </div>
      </section>

      {!!hof.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('hallOfFameTitle')}</h2>
          <HallOfFame games={hof} label={t('hallOfFameCarousel')} ratingOutOf={ratingOutOf} />
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-2 font-display text-2xl text-text">{t('questLogTitle')}</h2>
        <p className="mb-6 font-mono-hud text-xs uppercase tracking-widest text-text-muted">{t('questLogSubtitle')}</p>
        <QuestLog games={backlog} emptyLabel={t('emptyQuestLog')} />
      </section>

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl text-text">{t('trophyTitle')}</h2>
        <TrophyCabinet games={trophies} emptyLabel={t('emptyTrophies')} ratingOutOf={ratingOutOf} platinumLabel={t('platinumBadge')} />
      </section>

      {!!captures.length && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl text-text">{t('labTitle')}</h2>
          <CaptureLab captures={captures} labels={lightboxLabels} />
        </section>
      )}

      <PressToContinue label={t('pressStart')} sub={t('pressStartSub')} />
    </div>
  );
}

export async function generateVideojogosMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Videojogos'});
  const {data} = await sanityFetch({query: VIDEOJOGOS_PAGE_QUERY, params: {locale}});
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = data as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: '/videojogos', theme: 'videojogos',
    title: d?.seoTitle ?? t('title'),
    description: d?.seoDescription ?? t('description'),
    ogImage: d?.seoImage ?? undefined
  });
}
