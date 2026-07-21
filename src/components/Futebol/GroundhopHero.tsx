// src/components/Futebol/GroundhopHero.tsx
import Image from 'next/image';
import {WorldMap} from '@/components/WorldMap/WorldMap';
import type {Place} from '@/components/WorldMap/projection';
import {Prose} from '@/components/ui/Prose';
import {Spotlight} from '@/components/ui/Spotlight';
import {StarRating} from '@/components/ui/StarRating';
import {urlFor} from '@/sanity/image';
import {formatMatch, type StadiumVisit} from './futebol';

type Props = {
  heading: string;
  tagline?: string;
  places: Place[];
  featured?: StadiumVisit;
  labels: {featured: string; empty: string};
  children: React.ReactNode; // server-rendered narrative
};

export function GroundhopHero({heading, tagline, places, featured, labels, children}: Props) {
  return (
    <section data-testid="groundhop-hero" className="grid items-center gap-10 md:grid-cols-2">
      <div className="order-2 md:order-1">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <Prose>{children}</Prose>
        {tagline && <p className="mt-4 font-display text-lg text-text-muted">{tagline}</p>}
      </div>
      <div className="order-1 md:order-2">
        <WorldMap places={places} />
        {featured ? (
          <div data-testid="futebol-hero-featured" className="mt-6">
            <Spotlight className="overflow-hidden border border-[color:var(--accent-world,var(--accent))]/40 bg-surface">
              {featured.photos?.[0] && (
                <div className="relative aspect-video w-full">
                  <Image
                    src={urlFor(featured.photos[0]).width(800).fit('max').auto('format').url()}
                    alt={featured.photos[0].alt ?? `${featured.stadium} — ${featured.club}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover"
                    placeholder={featured.photos[0].lqip ? 'blur' : 'empty'}
                    blurDataURL={featured.photos[0].lqip ?? undefined}
                  />
                </div>
              )}
              <div className="p-4">
                <p className="font-mono-hud text-xs uppercase tracking-widest text-text-muted">{labels.featured}</p>
                <h2 className="mt-1 font-display text-xl text-text">{featured.stadium}</h2>
                <p className="text-sm text-text-muted">{featured.club}</p>
                {formatMatch(featured.matchResult) && (
                  <p className="mt-2 font-mono-hud text-sm text-accent-lt">
                    {formatMatch(featured.matchResult)}
                  </p>
                )}
                <StarRating rating={featured.rating} className="mt-2 block text-accent-lt" />
              </div>
            </Spotlight>
          </div>
        ) : (
          <p className="mt-6 text-sm text-text-muted">{labels.empty}</p>
        )}
      </div>
    </section>
  );
}
