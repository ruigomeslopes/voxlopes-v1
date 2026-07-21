import {defineRouting} from 'next-intl/routing';

/**
 * Locale routing for the site.
 * - PT is the default and unprefixed; EN is served under `/en` (`as-needed`).
 * - `localeDetection` is OFF: automatic detection broke localized article deep
 *   links, so the locale is only ever chosen from the URL.
 * - `pathnames` localizes every route. Keys are the PT-canonical internal paths
 *   (article routes are `/{tema}/[slug]`, matching the `category` taxonomy).
 */
export const routing = defineRouting({
  locales: ['pt', 'en'],
  defaultLocale: 'pt',
  localePrefix: 'as-needed',
  localeDetection: false,
  pathnames: {
    '/': '/',
    '/eu': {pt: '/eu', en: '/about'},
    '/cv': '/cv',
    '/publicacoes': {pt: '/publicacoes', en: '/publications'},
    '/livros': {pt: '/livros', en: '/books'},
    '/livros/[slug]': {pt: '/livros/[slug]', en: '/books/[slug]'},
    '/futebol': {pt: '/futebol', en: '/football'},
    '/futebol/[slug]': {pt: '/futebol/[slug]', en: '/football/[slug]'},
    '/videojogos': {pt: '/videojogos', en: '/games'},
    '/videojogos/[slug]': {pt: '/videojogos/[slug]', en: '/games/[slug]'},
    '/viagens': {pt: '/viagens', en: '/travel'},
    '/viagens/[slug]': {pt: '/viagens/[slug]', en: '/travel/[slug]'}
  }
});
