import {ArticlePage, generateArticleMetadata} from '@/components/Article/ArticlePage';
import {client} from '@/sanity/client';
import {ARTICLE_SLUGS} from '@/sanity/queries';

type Props = {params: Promise<{locale: string; slug: string}>};

export const dynamicParams = true;

export async function generateStaticParams({params}: {params: {locale: string}}) {
  if (!process.env.SANITY_API_READ_TOKEN) return [];
  const slugs = await client.fetch<string[]>(ARTICLE_SLUGS, {category: 'videojogos', locale: params.locale});
  return (slugs ?? []).map((slug) => ({slug}));
}

export async function generateMetadata({params}: Props) {
  const {locale, slug} = await params;
  return generateArticleMetadata({category: 'videojogos', locale, slug});
}

export default async function Page({params}: Props) {
  const {locale, slug} = await params;
  return <ArticlePage category="videojogos" locale={locale} slug={slug} />;
}
