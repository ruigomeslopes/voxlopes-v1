import Image from 'next/image';
import {useFormatter, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {CATEGORY_META, pubHref, type Category} from '@/sanity/category';
import {StarRating} from '@/components/ui/StarRating';

type Props = {
  article: {
    title: string;
    slug: string;
    excerpt?: string;
    category: Category;
    publishedAt: string;
    coverImage?: {alt?: string; lqip?: string};
    bookRating?: number;
    author?: string;
  };
};

export function ArticleCard({article}: Props) {
  const t = useTranslations('Dock');
  const format = useFormatter();
  const meta = CATEGORY_META[article.category];

  return (
    <article
      data-testid="article-card"
      data-category={article.category}
      style={{['--card-accent' as string]: meta.accentVar}}
      className="surface-glass group relative flex flex-col overflow-hidden rounded-2xl border border-border transition-[transform,box-shadow] hover:-translate-y-1 hover:shadow-[0_0_30px_-8px_var(--card-accent)] focus-within:ring-2 focus-within:ring-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
        {article.coverImage ? (
          <Image
            src={urlFor(article.coverImage).width(800).fit('max').auto('format').url()}
            alt={article.coverImage.alt ?? ''}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
            placeholder={article.coverImage.lqip ? 'blur' : 'empty'}
            blurDataURL={article.coverImage.lqip ?? undefined}
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          {article.category !== 'livros' && (
            <Link
              href={pubHref(article.category)}
              data-testid="article-card-category"
              className="relative z-10 rounded-full px-2 py-0.5 text-xs font-semibold text-on-accent transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
              style={{backgroundColor: meta.accentVar}}
            >
              {t(meta.labelKey)}
            </Link>
          )}
        </div>
        <Link
          href={{pathname: `/${meta.segment}/[slug]`, params: {slug: article.slug}} as never}
          data-testid="article-card-link"
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          <h2 className="font-display text-lg leading-snug text-text">{article.title}</h2>
        </Link>
        {article.category === 'livros' && (
          <div className="flex items-center justify-between">
            <span className="font-display italic text-xs text-text-muted">{article.author}</span>
            <StarRating rating={article.bookRating} className="text-xs text-accent" />
          </div>
        )}
        {article.excerpt && (
          <p className="line-clamp-2 text-sm text-text-muted">{article.excerpt}</p>
        )}
        <time className="mt-auto pt-2 text-xs text-text-muted" dateTime={article.publishedAt}>
          {format.dateTime(new Date(article.publishedAt), {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </time>
      </div>
    </article>
  );
}
