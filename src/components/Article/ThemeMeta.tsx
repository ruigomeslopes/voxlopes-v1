import {useTranslations} from 'next-intl';
import type {Category} from '@/sanity/category';
import {StarRating} from '@/components/ui/StarRating';
import {GameScreenshots} from './GameScreenshots';

type BookMeta = {author?: string; rating?: number; status?: string; pages?: number; quote?: string; genre?: string};
type GameMeta = {platforms?: string[]; rating?: number; status?: string; completion?: string; hoursPlayed?: number; screenshots?: unknown[]};
type FootballMeta = {subtype?: string; club?: string};
type TravelMeta = {country?: string; status?: string};

type Props = {
  category: Category;
  title: string;
  slug: string;
  footballMeta?: FootballMeta;
  bookMeta?: BookMeta;
  gameMeta?: GameMeta;
  travelMeta?: TravelMeta;
};

function Row({label, value}: {label: string; value?: string | number}) {
  if (value === undefined || value === '') return null;
  return (
    <div className="flex gap-2 text-sm">
      <span className="text-text-muted">{label}:</span>
      <span className="text-text">{value}</span>
    </div>
  );
}

function Pill({children, color, testid}: {children: React.ReactNode; color?: string; testid?: string}) {
  return (
    <span
      data-testid={testid}
      className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold"
      style={{borderColor: color ?? 'var(--accent-world, var(--accent))', color: color ?? 'var(--accent-world, var(--accent))'}}
    >
      {children}
    </span>
  );
}

const BOOK_STATUS_COLOR: Record<string, string> = {
  read: 'var(--color-book-read)',
  reading: 'var(--color-book-reading)',
  wishlist: 'var(--color-book-wishlist)'
};

export function ThemeMeta({category, title, slug, footballMeta, bookMeta, gameMeta, travelMeta}: Props) {
  const t = useTranslations('Article');

  const metaForCategory =
    category === 'livros' ? bookMeta :
    category === 'videojogos' ? gameMeta :
    category === 'viagens' ? travelMeta :
    category === 'futebol' ? footballMeta :
    undefined;
  const hasContent =
    !!metaForCategory && Object.values(metaForCategory).some((v) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0));
  if (!hasContent) return null;

  return (
    <aside data-testid="theme-meta" className="surface-glass mb-8 flex flex-col gap-2 rounded-xl border border-accent-world p-5">
      {category === 'livros' && bookMeta && (
        <>
          <Row label={t('author')} value={bookMeta.author} />
          {typeof bookMeta.rating === 'number' && bookMeta.rating > 0 && (
            <div className="flex gap-2 text-sm">
              <span className="text-text-muted">{t('rating')}:</span>
              <StarRating rating={bookMeta.rating} className="text-accent-world" />
            </div>
          )}
          {bookMeta.status && (
            <Pill testid="theme-meta-status" color={BOOK_STATUS_COLOR[bookMeta.status]}>{t(`bookStatus.${bookMeta.status}`)}</Pill>
          )}
          <Row label={t('pages')} value={bookMeta.pages} />
          <Row label={t('genre')} value={bookMeta.genre} />
          {bookMeta.quote && (
            <blockquote className="mt-1 border-l-2 border-accent-world pl-3 text-sm italic text-text-muted">
              {bookMeta.quote}
            </blockquote>
          )}
        </>
      )}
      {category === 'videojogos' && gameMeta && (
        <>
          <Row label={t('platforms')} value={gameMeta.platforms?.join(', ')} />
          <Row label={t('rating')} value={typeof gameMeta.rating === 'number' ? `★ ${gameMeta.rating}/10` : undefined} />
          {gameMeta.status && <Pill testid="theme-meta-status">{t(`gameStatus.${gameMeta.status}`)}</Pill>}
          {gameMeta.completion && gameMeta.completion !== 'none' && (
            <Pill>{t(`gameCompletion.${gameMeta.completion}`)}</Pill>
          )}
          <Row label={t('hoursPlayed')} value={gameMeta.hoursPlayed} />
          <GameScreenshots screenshots={gameMeta.screenshots} title={title} slug={slug} platform={gameMeta.platforms?.[0]} />
        </>
      )}
      {category === 'viagens' && travelMeta && (
        <>
          <Row label={t('country')} value={travelMeta.country} />
          {travelMeta.status && <Pill testid="theme-meta-status">{t(`travelStatus.${travelMeta.status}`)}</Pill>}
        </>
      )}
      {category === 'futebol' && footballMeta && (
        <>
          <Row label={t('club')} value={footballMeta.club} />
          {footballMeta.subtype && <Pill testid="theme-meta-status">{t(`footballSubtype.${footballMeta.subtype}`)}</Pill>}
        </>
      )}
    </aside>
  );
}
