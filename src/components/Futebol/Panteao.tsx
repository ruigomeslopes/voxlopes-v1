import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {Carousel, type CarouselItem} from '@/components/ui/Carousel';
import {StarRating} from '@/components/ui/StarRating';
import {formatMatch, type StadiumVisit} from './futebol';

export function Panteao({visits, label}: {visits: StadiumVisit[]; label: string}) {
  if (!visits.length) return null;
  const items: CarouselItem[] = visits.map((v) => ({
    key: v.stadium,
    node: (
      <article className="w-72 overflow-hidden rounded-2xl border border-border bg-surface">
        {v.photos?.[0] && (
          <div className="relative aspect-video w-full">
            <Image
              src={urlFor(v.photos[0]).width(640).fit('max').auto('format').url()}
              alt={v.photos[0].alt ?? `${v.stadium} — ${v.club}`}
              fill
              sizes="288px"
              className="object-cover"
              placeholder={v.photos[0].lqip ? 'blur' : 'empty'}
              blurDataURL={v.photos[0].lqip ?? undefined}
            />
          </div>
        )}
        <div className="p-4">
          <h3 className="font-display text-lg text-text">{v.stadium}</h3>
          <p className="text-sm text-text-muted">
            {v.club}
            {v.matchResult?.competition ? ` · ${v.matchResult.competition}` : ''}
          </p>
          {formatMatch(v.matchResult) && (
            <p className="mt-1 font-mono-hud text-sm text-accent-lt">{formatMatch(v.matchResult)}</p>
          )}
          <StarRating rating={v.rating} className="mt-2 block text-accent-lt" />
        </div>
      </article>
    )
  }));
  return <Carousel items={items} label={label} testId="panteao-carousel" />;
}
