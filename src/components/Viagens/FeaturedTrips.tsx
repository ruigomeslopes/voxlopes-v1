// src/components/Viagens/FeaturedTrips.tsx
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {Carousel, type CarouselItem} from '@/components/ui/Carousel';
import {StarRating} from '@/components/ui/StarRating';
import type {VisitedPlace} from './viagens';

export function FeaturedTrips({places, label}: {places: VisitedPlace[]; label: string}) {
  if (!places.length) return null;
  const items: CarouselItem[] = places.map((p) => ({
    key: p.name,
    node: (
      <article className="w-72 overflow-hidden rounded-2xl border border-border bg-surface">
        {p.photos?.[0] && (
          <div className="relative aspect-video w-full">
            <Image
              src={urlFor(p.photos[0]).width(640).fit('max').auto('format').url()}
              alt={p.photos[0].alt ?? p.name}
              fill
              sizes="288px"
              className="object-cover"
              placeholder={p.photos[0].lqip ? 'blur' : 'empty'}
              blurDataURL={p.photos[0].lqip ?? undefined}
            />
          </div>
        )}
        <div className="p-4">
          <h3 className="font-display text-lg text-text">{p.name}</h3>
          <p className="text-sm text-text-muted">
            {p.country}{p.continent ? ` · ${p.continent}` : ''}
          </p>
          {p.blurb && <p className="mt-1 line-clamp-2 text-sm text-text-muted">{p.blurb}</p>}
          <StarRating rating={p.rating} className="mt-2 block text-accent-lt" />
        </div>
      </article>
    )
  }));
  return <Carousel items={items} label={label} testId="featured-trips-carousel" />;
}
