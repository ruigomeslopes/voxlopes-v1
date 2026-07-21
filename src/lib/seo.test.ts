import {describe, it, expect} from 'vitest';
import {buildMetadata, ogImageUrl} from './seo';
import {SITE_URL} from './site';

describe('buildMetadata', () => {
  it('sets canonical + pt/en/x-default hreflang for a landing page', () => {
    const m = buildMetadata({locale: 'pt', pathKey: '/livros', title: 'Livros', description: 'desc', theme: 'livros'});
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/livros`);
    const langs = m.alternates?.languages as Record<string, string>;
    expect(langs.pt).toBe(`${SITE_URL}/livros`);
    expect(langs.en).toBe(`${SITE_URL}/en/books`);
    expect(langs['x-default']).toBe(`${SITE_URL}/livros`);
  });
  it('builds an article canonical without a languages map (different slugs per locale)', () => {
    const m = buildMetadata({locale: 'en', pathKey: '/livros/[slug]', params: {slug: 'dune'}, title: 'Dune', description: 'd', theme: 'livros', alternateLocales: false});
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/en/books/dune`);
    expect(m.alternates?.languages).toBeUndefined();
  });
  it('omits the languages map when alternateLocales is false (articles)', () => {
    const m = buildMetadata({locale: 'pt', pathKey: '/livros/[slug]', params: {slug: 'duna'}, title: 'Duna', description: 'd', alternateLocales: false});
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/livros/duna`);
    expect(m.alternates?.languages).toBeUndefined();
  });
  it('prefixes the non-default locale root with /en', () => {
    const m = buildMetadata({locale: 'en', pathKey: '/', title: 'Home', description: 'd'});
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/en`);
  });
  it('defaults ogImage to the /og route with title + theme', () => {
    const m = buildMetadata({locale: 'pt', pathKey: '/', title: 'Home', description: 'd'});
    const imgs = m.openGraph?.images as {url: string}[];
    expect(imgs[0].url).toContain('/og?');
    expect(imgs[0].url).toContain('theme=default');
  });
  it('uses an explicit ogImage when given (article coverImage)', () => {
    const m = buildMetadata({locale: 'pt', pathKey: '/livros/[slug]', params: {slug: 'x'}, title: 'X', description: 'd', ogImage: 'https://cdn/img.jpg'});
    const imgs = m.openGraph?.images as {url: string}[];
    expect(imgs[0].url).toBe('https://cdn/img.jpg');
    expect((m.twitter as {card: string})?.card).toBe('summary_large_image');
  });
});
describe('ogImageUrl', () => {
  it('encodes title + theme', () => {
    expect(ogImageUrl('Olá Mundo', 'futebol')).toBe(`${SITE_URL}/og?title=Ol%C3%A1%20Mundo&theme=futebol`);
  });
});
