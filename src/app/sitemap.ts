import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {type Locale} from '@/lib/site';
import {localizedUrl} from '@/lib/seo';
import {client} from '@/sanity/client';
import {SITEMAP_ARTICLES} from '@/sanity/queries';

const STATIC_KEYS = Object.keys(routing.pathnames).filter((k) => !k.includes('[slug]'));

function staticEntry(pathKey: string): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = localizedUrl(l as Locale, pathKey);
  return {url: localizedUrl(routing.defaultLocale as Locale, pathKey), alternates: {languages}};
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = STATIC_KEYS.map(staticEntry);
  if (!process.env.SANITY_API_READ_TOKEN) return staticEntries;

  const articles = await client.fetch<{slug: string; category: string; language: string; _updatedAt: string}[]>(SITEMAP_ARTICLES);
  const articleEntries = (articles ?? [])
    .filter((a) => routing.locales.includes(a.language as never) && `/${a.category}/[slug]` in routing.pathnames)
    .map((a) => ({
      url: localizedUrl(a.language as Locale, `/${a.category}/[slug]`, {slug: a.slug}),
      lastModified: a._updatedAt
    }));

  return [...staticEntries, ...articleEntries];
}
