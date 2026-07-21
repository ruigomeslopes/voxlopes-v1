import type {Metadata} from 'next';
import {routing} from '@/i18n/routing';
import {SITE_URL, SITE_NAME, type Locale, type OgTheme} from './site';

// Pure resolver: read routing.pathnames directly instead of getPathname().
// next-intl's getPathname is client navigation glue that imports next/navigation,
// which does not resolve under vitest. The pathnames map is plain data, so we
// resolve the localized path ourselves and substitute the [slug] param.
export function localizedUrl(locale: Locale, pathKey: string, params?: Record<string, string>): string {
  const def = routing.pathnames[pathKey as keyof typeof routing.pathnames];
  if (!def) throw new Error(`buildMetadata: pathKey "${pathKey}" is not in routing.pathnames`);
  let path: string = typeof def === 'string' ? def : def[locale];
  if (params?.slug) path = path.replace('[slug]', params.slug);
  // localePrefix: 'as-needed' → default locale unprefixed, others get /<locale>
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  return `${SITE_URL}${prefix}${path === '/' ? '' : path}`;
}

export function ogImageUrl(title: string, theme: OgTheme = 'default'): string {
  // encodeURIComponent (not URLSearchParams) so spaces become %20, not '+'.
  const qs = `title=${encodeURIComponent(title)}&theme=${encodeURIComponent(theme)}`;
  return `${SITE_URL}/og?${qs}`;
}

type Args = {
  locale: Locale; pathKey: string; params?: Record<string, string>;
  title: string; description: string; theme?: OgTheme; ogImage?: string;
  type?: 'website' | 'article'; alternateLocales?: boolean;
};

export function buildMetadata({locale, pathKey, params, title, description, theme = 'default', ogImage, type = 'website', alternateLocales = true}: Args): Metadata {
  const canonical = localizedUrl(locale, pathKey, params);
  const alternates: Metadata['alternates'] = {canonical};
  if (alternateLocales) {
    const languages: Record<string, string> = {};
    for (const l of routing.locales) languages[l] = localizedUrl(l as Locale, pathKey, params);
    languages['x-default'] = localizedUrl(routing.defaultLocale as Locale, pathKey, params);
    alternates.languages = languages;
  }
  const image = ogImage ?? ogImageUrl(title, theme);
  return {
    title, description,
    alternates,
    openGraph: {title, description, url: canonical, siteName: SITE_NAME, locale, type, images: [{url: image, width: 1200, height: 630}]},
    twitter: {card: 'summary_large_image', title, description, images: [image]}
  };
}
