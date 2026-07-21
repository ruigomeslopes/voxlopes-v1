import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import type {GameCard} from './videojogos';

export function TrophyCabinet({
  games, emptyLabel, ratingOutOf, platinumLabel
}: {games: GameCard[]; emptyLabel: string; ratingOutOf: string; platinumLabel: string}) {
  if (!games.length) return <p className="text-text-muted" data-testid="trophy-empty">{emptyLabel}</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="trophy-cabinet">
      {games.map((g) => (
        <li key={g.slug}>
          <Link href={{pathname: '/videojogos/[slug]', params: {slug: g.slug}}}
            data-testid="trophy-tile"
            className="block overflow-hidden rounded-xl border border-border transition hover:border-[color:var(--accent-world,var(--accent))]">
            <div className="relative aspect-[3/4] bg-text/5">
              {g.coverImage && (
                <Image src={urlFor(g.coverImage).width(400).fit('max').auto('format').url()}
                  alt={g.coverImage.alt ?? g.title} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover"
                  placeholder={g.coverImage.lqip ? 'blur' : 'empty'} blurDataURL={g.coverImage.lqip ?? undefined} />
              )}
              {g.completion === 'platinum' && (
                <span data-testid="platinum-badge"
                  className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 font-mono-hud text-xs text-on-accent">
                  ✦ {platinumLabel}
                </span>
              )}
              {typeof g.rating === 'number' && (
                <span className="absolute bottom-2 right-2 rounded-full bg-text/70 px-2 py-0.5 text-xs text-surface">
                  ★ {g.rating}{ratingOutOf}
                </span>
              )}
            </div>
            <h3 className="px-3 py-2 text-sm font-medium text-text">{g.title}</h3>
          </Link>
        </li>
      ))}
    </ul>
  );
}
