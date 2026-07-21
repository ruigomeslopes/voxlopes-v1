import {cache} from 'react';
import {notFound} from 'next/navigation';
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sanityFetch} from '@/sanity/live';
import {buildMetadata} from '@/lib/seo';
import {CATEGORY_OG_THEME, toLocale} from '@/lib/site';
import {ARTICLE_BY_SLUG} from '@/sanity/queries';
import {type Category} from '@/sanity/category';
import {WorldTheme} from '@/components/ui/WorldTheme';
import {ArticleHero} from './ArticleHero';
import {ThemeMeta} from './ThemeMeta';
import {PortableBody} from './PortableBody';

type Args = {category: Category; locale: string; slug: string};

const getArticle = cache(async (category: Category, slug: string, locale: string) => {
  const {data} = await sanityFetch({query: ARTICLE_BY_SLUG, params: {category, slug, locale}});
  return data;
});

export async function ArticlePage({category, locale, slug}: Args) {
  setRequestLocale(locale);
  const articleData = await getArticle(category, slug, locale);
  if (!articleData) notFound();
  // sanityFetch returns GROQ result without codegen; cast to any to access fields
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const article = articleData as any;
  const t = await getTranslations('Article');

  return (
    <>
      <WorldTheme theme={category} />
      <article className="mx-auto max-w-3xl px-6 py-16">
        <ArticleHero
          title={article.title}
          category={category}
          publishedAt={article.publishedAt}
          coverImage={article.coverImage}
        />
        <ThemeMeta
          category={category}
          title={article.title}
          slug={article.slug}
          footballMeta={article.footballMeta}
          bookMeta={article.bookMeta}
          gameMeta={article.gameMeta}
          travelMeta={article.travelMeta}
        />
        <PortableBody value={article.body ?? []} />
        <div className="mt-12">
          <Link href="/publicacoes" className="text-sm text-accent-lt underline">
            {t('backToPublications')}
          </Link>
        </div>
      </article>
    </>
  );
}

export async function generateArticleMetadata({category, locale, slug}: Args) {
  const articleData = await getArticle(category, slug, locale);
  if (!articleData) return {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const a = articleData as any;
  const l = toLocale(locale);
  return buildMetadata({
    locale: l, pathKey: `/${category}/[slug]`, params: {slug}, type: 'article',
    alternateLocales: false,
    theme: CATEGORY_OG_THEME[category] ?? 'default',
    title: a.seoTitle ?? a.title,
    description: a.seoDescription ?? a.excerpt ?? '',
    ogImage: a.seoImage ?? undefined
  });
}
