'use client';
import Image from 'next/image';
import {useState} from 'react';
import {WorldMap} from '@/components/WorldMap/WorldMap';
import type {Place} from '@/components/WorldMap/projection';
import {Spotlight} from '@/components/ui/Spotlight';
import {StarRating} from '@/components/ui/StarRating';
import {urlFor} from '@/sanity/image';
import {placesToPins, type VisitedPlace} from './viagens';

type Props = {
  heading: string;
  tagline?: string;
  places: VisitedPlace[];
  featured?: VisitedPlace;
  labels: {featured: string; empty: string};
  children: React.ReactNode; // server-rendered narrative
};

export function MapHero({heading, tagline, places, featured, labels, children}: Props) {
  const [selected, setSelected] = useState<VisitedPlace | undefined>(featured);
  const pins = placesToPins(places);
  // Key on coordinates, not name: two places can share a name but never a
  // lat/lng, and onSelect emits the full Place (which carries both).
  const byCoord = new Map(places.map((p) => [`${p.lat},${p.lng}`, p]));
  const onSelect = (pin: Place) => setSelected(byCoord.get(`${pin.lat},${pin.lng}`) ?? featured);
  const place = selected ?? featured;
  const photo = place?.photos?.[0];

  return (
    <section data-testid="map-hero" className="grid items-center gap-10 md:grid-cols-2">
      <div className="order-2 md:order-1">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <div className="text-text-muted">{children}</div>
        {tagline && <p className="mt-4 font-display text-lg text-text-muted">{tagline}</p>}
      </div>
      <div className="order-1 md:order-2">
        <WorldMap places={pins} onSelect={onSelect} />
        {place ? (
          <div data-testid="viagens-hero-spotlight" className="mt-6">
            <Spotlight className="overflow-hidden border border-[color:var(--accent-world,var(--accent))]/40 bg-surface">
              {photo && (
                <div className="relative aspect-video w-full">
                  <Image
                    src={urlFor(photo).width(800).fit('max').auto('format').url()}
                    alt={photo.alt ?? place.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover"
                    placeholder={photo.lqip ? 'blur' : 'empty'}
                    blurDataURL={photo.lqip ?? undefined}
                  />
                </div>
              )}
              <div className="p-4">
                <p className="font-mono-hud text-xs uppercase tracking-widest text-text-muted">{labels.featured}</p>
                <h2 className="mt-1 font-display text-xl text-text">{place.name}</h2>
                <p className="text-sm text-text-muted">
                  {place.country}{place.year ? ` · ${place.year}` : ''}
                </p>
                {place.blurb && <p className="mt-2 text-sm text-text-muted">{place.blurb}</p>}
                <StarRating rating={place.rating} className="mt-2 block text-accent-lt" />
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
