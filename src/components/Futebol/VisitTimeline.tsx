// src/components/Futebol/VisitTimeline.tsx
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {groupByYear} from '@/lib/groupByYear';
import {formatMatch, type StadiumVisit} from './futebol';

export function VisitTimeline({visits, emptyLabel}: {visits: StadiumVisit[]; emptyLabel: string}) {
  const groups = groupByYear(visits, (v) => v.visitedAt);
  if (!groups.length) return <p className="text-text-muted" data-testid="visit-timeline-empty">{emptyLabel}</p>;

  return (
    <div data-testid="visit-timeline">
      {groups.map((group) => (
        <div key={group.year} className="mb-8">
          {group.year > 0 && <h3 className="mb-3 font-display text-xl text-accent-lt">{group.year}</h3>}
          <ol className="relative ml-2 border-l border-text-muted/20 pl-6">
            {group.items.map((v, i) => (
              <li key={`${v.stadium}-${i}`} className="relative mb-5">
                <span className="absolute -left-[29px] top-2 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden />
                <div data-testid="visit-card" className="flex gap-4 rounded-xl border border-text-muted/15 p-3">
                  {v.photos?.[0] && (
                    <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded">
                      <Image
                        src={urlFor(v.photos[0]).width(240).fit('max').auto('format').url()}
                        alt={v.photos[0].alt ?? v.stadium}
                        fill
                        sizes="112px"
                        className="object-cover"
                        placeholder={v.photos[0].lqip ? 'blur' : 'empty'}
                        blurDataURL={v.photos[0].lqip ?? undefined}
                      />
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-text">{v.stadium}</h4>
                    <p className="text-sm text-text-muted">{v.club}{v.city ? ` · ${v.city}` : ''}</p>
                    {formatMatch(v.matchResult) && (
                      <p className="mt-1 font-mono-hud text-sm text-accent-lt">{formatMatch(v.matchResult)}</p>
                    )}
                    {v.attendance != null && (
                      <p className="text-xs text-text-muted">
                        {v.attendance.toLocaleString()}
                        {v.capacity != null ? ` / ${v.capacity.toLocaleString()}` : ''}
                      </p>
                    )}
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
