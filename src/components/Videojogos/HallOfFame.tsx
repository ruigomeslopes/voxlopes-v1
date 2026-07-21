import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {Carousel, type CarouselItem} from '@/components/ui/Carousel';
import type {GameCard} from './videojogos';

export function HallOfFame({
  games, label, ratingOutOf
}: {games: GameCard[]; label: string; ratingOutOf: string}) {
  if (!games.length) return null;
  const items: CarouselItem[] = games.map((g) => ({
    key: g.slug,
    node: (
      <Link href={{pathname: '/videojogos/[slug]', params: {slug: g.slug}}}
        data-testid="hof-item"
        className="block w-64 overflow-hidden rounded-xl border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <div className="relative aspect-[3/4] bg-text/5">
          {g.coverImage && (
            <Image src={urlFor(g.coverImage).width(512).fit('max').auto('format').url()}
              alt={g.coverImage.alt ?? g.title} fill sizes="256px" className="object-cover"
              placeholder={g.coverImage.lqip ? 'blur' : 'empty'} blurDataURL={g.coverImage.lqip ?? undefined} />
          )}
        </div>
        <div className="p-3">
          <h3 className="font-display text-lg text-text">{g.title}</h3>
          {typeof g.rating === 'number' && <p className="mt-1 text-accent-lt">★ {g.rating}{ratingOutOf}</p>}
        </div>
      </Link>
    )
  }));
  return <Carousel items={items} label={label} testId="hall-of-fame" />;
}
