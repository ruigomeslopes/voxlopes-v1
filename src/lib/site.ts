// src/lib/site.ts
// Central site constants for SEO/metadata. SITE_URL falls back to a placeholder
// until the domain is bought + NEXT_PUBLIC_SITE_URL is set in Vercel.
export const SITE_NAME = 'voxlopes';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://voxlopes.com';

export type Locale = 'pt' | 'en';

// Narrow an arbitrary locale string to the supported Locale union (default pt).
export function toLocale(locale: string): Locale {
  return locale === 'en' ? 'en' : 'pt';
}

// Default site title + description per locale (home + layout fallback).
export const SITE_TITLE: Record<Locale, string> = {
  pt: 'voxlopes — Rui Lopes',
  en: 'voxlopes — Rui Lopes'
};
export const SITE_DESCRIPTION: Record<Locale, string> = {
  pt: 'Site pessoal e blog de Rui Lopes — livros, futebol, videojogos e viagens.',
  en: 'Personal website and blog of Rui Lopes — books, football, games and travel.'
};

// Theme accent hex used by the OG image generator (mirrors --accent-* in
// globals.css; OG runtime can't read CSS variables).
export type OgTheme = 'default' | 'livros' | 'futebol' | 'videojogos' | 'viagens';
export const OG_ACCENT: Record<OgTheme, string> = {
  default: '#994532',
  livros: '#8A630F',
  futebol: '#35743F',
  videojogos: '#6B5B9A',
  viagens: '#34618E'
};

// Map an article/page category to an OG theme.
export const CATEGORY_OG_THEME: Record<string, OgTheme> = {
  livros: 'livros',
  futebol: 'futebol',
  videojogos: 'videojogos',
  viagens: 'viagens'
};
