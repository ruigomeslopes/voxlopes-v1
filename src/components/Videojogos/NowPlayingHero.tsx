// src/components/Videojogos/NowPlayingHero.tsx
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {Prose} from '@/components/ui/Prose';
import {Spotlight} from '@/components/ui/Spotlight';
import type {Spotlight as SpotlightData} from './videojogos';

type Labels = {nowPlaying: string; nextUp: string; empty: string; ratingOutOf: string};

export function NowPlayingHero({
  heading, tagline, spotlight, labels, children
}: {
  heading: string;
  tagline?: string;
  spotlight: SpotlightData;
  labels: Labels;
  children: React.ReactNode; // server-rendered narrative
}) {
  const game = spotlight.game;
  const tag = spotlight.mode === 'playing' ? labels.nowPlaying : labels.nextUp;

  return (
    <section data-testid="now-playing-hero" className="grid items-center gap-10 md:grid-cols-2">
      <div className="order-1">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <Prose>{children}</Prose>
        {tagline && <p className="mt-4 font-display text-lg text-text-muted">{tagline}</p>}
      </div>

      <div className="order-2">
        {spotlight.mode === 'empty' || !game ? (
          <p className="text-text-muted" data-testid="spotlight-empty">{labels.empty}</p>
        ) : (
          <Spotlight>
          <article
            data-testid="spotlight-card"
            className="flex gap-5 rounded-2xl border border-[color:var(--accent-world,var(--accent))] bg-surface p-5"
          >
            {game.coverImage && (
              <div className="relative aspect-[3/4] w-28 flex-shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={urlFor(game.coverImage).width(320).fit('max').auto('format').url()}
                  alt={game.coverImage.alt ?? game.title}
                  fill
                  sizes="112px"
                  className="object-cover"
                  placeholder={game.coverImage.lqip ? 'blur' : 'empty'}
                  blurDataURL={game.coverImage.lqip ?? undefined}
                />
              </div>
            )}
            <div>
              <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs text-on-accent">{tag}</span>
              <h2 className="mt-2 font-display text-xl text-text">{game.title}</h2>
              {typeof game.rating === 'number' && (
                <p className="mt-1 text-accent-lt">★ {game.rating}{labels.ratingOutOf}</p>
              )}
              {!!game.platforms?.length && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {game.platforms.map((p) => (
                    <li key={p} className="rounded-full bg-text/5 px-2 py-0.5 text-xs text-text">{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
          </Spotlight>
        )}
      </div>
    </section>
  );
}
