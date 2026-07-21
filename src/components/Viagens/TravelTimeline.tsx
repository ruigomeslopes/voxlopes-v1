// src/components/Viagens/TravelTimeline.tsx
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {groupByYear} from '@/lib/groupByYear';
import {placeDate, type VisitedPlace} from './viagens';

export function TravelTimeline({places, emptyLabel}: {places: VisitedPlace[]; emptyLabel: string}) {
  const groups = groupByYear(places, placeDate);
  if (!groups.length) return <p className="text-text-muted" data-testid="travel-timeline-empty">{emptyLabel}</p>;

  return (
    <div data-testid="travel-timeline">
      {groups.map((group) => (
        <div key={group.year} className="mb-8">
          {group.year > 0 && <h3 className="mb-3 font-display text-xl text-accent-lt">{group.year}</h3>}
          <ol className="relative ml-2 border-l border-text-muted/20 pl-6">
            {group.items.map((p, i) => (
              <li key={`${p.name}-${i}`} className="relative mb-5">
                <span className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-accent-world" aria-hidden />
                <div data-testid="travel-card" className="flex gap-4 rounded-xl border border-text-muted/15 p-3">
                  {p.photos?.[0] && (
                    <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded">
                      <Image
                        src={urlFor(p.photos[0]).width(240).fit('max').auto('format').url()}
                        alt={p.photos[0].alt ?? p.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                        placeholder={p.photos[0].lqip ? 'blur' : 'empty'}
                        blurDataURL={p.photos[0].lqip ?? undefined}
                      />
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-text">{p.name}</h4>
                    <p className="text-sm text-text-muted">
                      {p.country}{p.continent ? ` · ${p.continent}` : ''}
                    </p>
                    {p.blurb && <p className="mt-1 line-clamp-2 text-sm text-text-muted">{p.blurb}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
