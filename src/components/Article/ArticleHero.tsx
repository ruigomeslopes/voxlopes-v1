import Image from 'next/image';
import {useFormatter, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {CATEGORY_META, pubHref, type Category} from '@/sanity/category';

type Props = {
  title: string;
  category: Category;
  publishedAt: string;
  coverImage?: {alt?: string; lqip?: string};
};

export function ArticleHero({title, category, publishedAt, coverImage}: Props) {
  const t = useTranslations('Dock');
  const format = useFormatter();
  const meta = CATEGORY_META[category];

  return (
    <header className="mb-8">
      <div className="relative -mx-6 mb-6 overflow-hidden rounded-2xl md:-mx-12">
        {coverImage ? (
          <div className="relative aspect-[16/9] w-full md:aspect-[21/9]">
            <Image
              src={urlFor(coverImage).width(1600).fit('max').auto('format').url()}
              alt={coverImage.alt ?? ''}
              fill
              priority
              className="object-cover"
              placeholder={coverImage.lqip ? 'blur' : 'empty'}
              blurDataURL={coverImage.lqip ?? undefined}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
            <div className="grain pointer-events-none absolute inset-0 opacity-30" />
          </div>
        ) : (
          <div
            className="glow-accent flex aspect-[21/9] w-full items-end p-6"
            style={{color: 'var(--accent-world, var(--accent))'}}
          />
        )}
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
          <Link
            href={pubHref(category)}
            data-testid="category-badge"
            className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-on-accent transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
            style={{backgroundColor: 'var(--accent-world, var(--accent))'}}
          >
            {t(meta.labelKey)}
          </Link>
          <h1 className="mt-3 font-display text-3xl leading-tight text-text drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] md:text-5xl">
            {title}
          </h1>
          <time className="mt-2 block text-sm text-text-muted" dateTime={publishedAt}>
            {format.dateTime(new Date(publishedAt), {year: 'numeric', month: 'long', day: 'numeric'})}
          </time>
        </div>
      </div>
    </header>
  );
}
