# Spec — F6 SEO (metadata, OG, sitemap, robots)

**Phase:** F6 — polish + production. **Status:** approved design, ready to plan.

Make voxlopes properly discoverable + shareable: complete per-page metadata
(title/description/canonical/hreflang/OG/Twitter), dynamic OG images, a sitemap
with hreflang alternates, robots.txt, and an optional editor-controlled `seo`
override in Sanity. Bilingual (PT default unprefixed, EN `/en`).

## Current state (recon)

- Every landing/article page has `generateMetadata`, but it returns only
  `{title}` (landing pages, via i18n `t('title')`) or `{title, description}`
  (articles). **The index page has no metadata.**
- `src/app/(site)/[locale]/layout.tsx` has **no** `metadataBase`, no
  `title.template`, no default description, no OpenGraph/Twitter defaults, no
  `robots`, no `alternates`. It sets `<html lang>` only.
- **No** `sitemap.ts`, **no** `robots.ts`, **no** OG images (only
  `src/app/favicon.ico` + brand SVGs in `public/`).
- Sanity schemas (`article`, the page singletons, `cv`) have **no** SEO fields.
- Routing: `src/i18n/routing.ts` defines localized `pathnames` (PT↔EN), e.g.
  `/eu`↔`/about`, `/publicacoes`↔`/publications`, `/futebol`↔`/football`, etc.
  `localePrefix: 'as-needed'`, `localeDetection: false`. `getPathname` is
  exported from `src/i18n/navigation.ts` — use it to build per-locale URLs.
- `ARTICLE_SLUGS` GROQ + token-gated `generateStaticParams` already exist on the
  4 article routes (`SANITY_API_READ_TOKEN`).

## Design decisions (locked)

1. **Dynamic OG images** via `next/og` `ImageResponse` — a branded card
   (voxlopes wordmark + page title over the theme accent, Terrosa palette,
   Fraunces). Articles with a `coverImage` use that image instead of a card.
2. **Sanity `seo` object** = optional override + fallback (2026 best practice:
   "always override + fallback"). Reusable object (`metaTitle`,
   `metaDescription`, `ogImage`), added to `article` + page singletons in a
   "SEO" field group. GROQ falls back with `coalesce(seo.metaTitle, title)` etc.
   Empty fields → derive from existing content; nothing breaks if unfilled.
3. **hreflang + canonical** on every page (bilingual correctness).
4. Sitemap `lastmod = _updatedAt` for content docs (the freshness signal).

## Architecture

### A. Site constants — `src/lib/site.ts`
- `SITE_NAME = 'voxlopes'`, `SITE_TAGLINE` (Rui Lopes / short descriptor).
- `SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://voxlopes.com'`
  (placeholder until the domain is bought later in F6; prod sets the env).
- `DEFAULT_DESCRIPTION` per locale (pull from new i18n message keys, not hardcoded).
- New env var `NEXT_PUBLIC_SITE_URL` (documented in STATUS env notes; safe public).

### B. Shared metadata builder — `src/lib/seo.ts`
`buildMetadata({locale, pathKey, params?, title, description, ogImage?, type?})`
returns a Next `Metadata`:
- `title` (the layout owns the `%s · voxlopes` template; builder returns the raw page title).
- `description`.
- `alternates.canonical` = absolute URL for the current locale
  (`SITE_URL + getPathname({href:{pathname:pathKey, params}, locale})`).
- `alternates.languages` = `{pt: <pt url>, en: <en url>, 'x-default': <pt url>}`
  built from `getPathname` per locale (this is the hreflang set).
- `openGraph` = `{title, description, url, siteName: SITE_NAME, locale, type, images: [ogImage]}`.
- `twitter` = `{card: 'summary_large_image', title, description, images}`.
- `pathKey` is a `routing.pathnames` key (e.g. `'/livros'`, `'/futebol/[slug]'`);
  `params` carries `{slug}` for article routes. Keep the builder pure + unit-testable
  (inject `getPathname`/`SITE_URL` or import them — prefer importing, test via the public output).
- Default `ogImage` = the dynamic OG route URL (see D) unless a coverImage/seo.ogImage is passed.

### C. Layout defaults — `src/app/(site)/[locale]/layout.tsx`
Add `export async function generateMetadata({params})` returning:
- `metadataBase: new URL(SITE_URL)`.
- `title: {template: '%s · voxlopes', default: <site title from messages>}`.
- `description: DEFAULT_DESCRIPTION[locale]`.
- `openGraph` defaults (siteName, locale, type:'website', default OG image).
- `twitter` defaults; `robots: {index:true, follow:true}`; `alternates` for `/`.
- `icons` (favicon already at `src/app/favicon.ico` — Next auto-detects; add
  apple-touch/png only if assets exist, else skip).
**Index page** (`[locale]/page.tsx`): add `generateMetadata` via `buildMetadata`
(home title + description), since the template applies but it needs its own
description/canonical/og.

### D. Dynamic OG image — `src/app/og/route.tsx`
- `GET /og?title=...&theme=<default|livros|futebol|videojogos|viagens>`
  (NOT under `/api/` — robots disallows `/api/`, which would block social
  scrapers from fetching the OG image; `/og` stays crawlable).
- Returns `ImageResponse` (1200×630): theme-accent background (read the locked
  `--accent-*` hex from a shared TS map, NOT from CSS), voxlopes wordmark, the
  title in Fraunces. Load the Fraunces (and Inter) font bytes for `ImageResponse`
  (fetch from `node_modules`/a `public/fonts` copy at module scope).
- `runtime = 'edge'` if compatible with font loading; else node. Cache headers.
- Landing/index/article-without-cover metadata point `openGraph.images` at
  `/og?...` with the page title + theme. Articles WITH a `coverImage` use the Sanity image
  (`urlFor(coverImage).width(1200).height(630)`) instead.
- Reuse the accent hex map already needed by buildMetadata's theme param.

### E. Per-page metadata wiring
Update each `generate*Metadata` helper to call `buildMetadata` with the right
`pathKey`, title, description, theme, and ogImage:
- Landing pages (`generateLivrosMetadata` etc., currently in the `*Page.tsx`
  components): title/description from i18n messages (add `description` keys to
  each namespace), overridden by the singleton's `seo` when present
  (`coalesce(seo.metaTitle, ...)` in the `*_PAGE_QUERY`). theme = the page's theme.
- Article pages (`generateArticleMetadata`): title = `coalesce(seo.metaTitle, title)`,
  description = `coalesce(seo.metaDescription, excerpt)`, ogImage =
  `seo.ogImage` → `coverImage` → dynamic OG. Add the `seo` projection to the
  article-by-slug query used by `getArticle`.
- `/eu`, `/cv`: same pattern (messages/singleton + optional seo).

### F. Sanity `seo` object — `src/sanity/schemaTypes/objects/seo.ts`
- `defineType({name:'seo', type:'object', fields:[metaTitle (string),
  metaDescription (text, rows 2), ogImage (image)]})`, all optional, with
  descriptions telling editors it overrides the derived defaults.
- Add `defineField({name:'seo', type:'seo', group:'seo'})` + a `groups:[{name:'seo'}]`
  to `article` and each page singleton (`livrosPage`, `futebolPage`,
  `videojogosPage`, `viagensPage`, `aboutPage`, `cv`). Register `seo` in `schemaTypes`.
- Extend the relevant GROQ (`*_PAGE_QUERY`, the article-by-slug query, `CV_QUERY`,
  `ABOUT_QUERY`) to project `seo{metaTitle, metaDescription, "ogImage": ogImage.asset->url}`.
- Seed: optionally leave `seo` empty (fallbacks cover it). No seed change required.

### G. Sitemap — `src/app/sitemap.ts`
- Static entries: every `routing.pathnames` key × both locales, each with
  `alternates.languages` (hreflang) and absolute `url` via `getPathname`.
- Dynamic: article slugs per category per locale, token-gated
  (`if (!SANITY_API_READ_TOKEN) skip`), `lastModified = _updatedAt`. Add a GROQ
  that returns `{slug, _updatedAt, category}` for published articles (or reuse
  per-category). Fallback to static-only when no token (CI parity).
- Exclude `/studio`.

### H. Robots — `src/app/robots.ts`
- `rules: {userAgent:'*', allow:'/', disallow:['/studio', '/api/']}`,
  `sitemap: SITE_URL + '/sitemap.xml'`, `host: SITE_URL`.

### I. Slug audit
- Verify `routing.pathnames` PT/EN segments are complete + consistent (done in
  recon — they are). Confirm no article slug collisions across locales; confirm
  `getPathname` produces valid URLs for every pathKey used in metadata/sitemap.
  This is a verification task; fix only if it surfaces a real issue.

## Testing
- **Unit** (`src/lib/seo.test.ts`): `buildMetadata` returns correct canonical +
  `alternates.languages` (pt/en/x-default) for a landing key and an article key
  with `{slug}`; openGraph/twitter shape; ogImage fallback order. Note vitest has
  the `@/` alias now (added in the cleanups), but `getPathname` pulls request
  context — if it doesn't run under vitest, inject the URL pieces or test the
  pure URL-assembly helper separately.
- **Unit**: sitemap builder returns one entry per route×locale with alternates +
  the expected static count; robots shape.
- **E2E** (`tests/seo.spec.ts`): for `/` (PT) and `/en` and one article + one
  landing page, assert `<head>` has `<title>`, `meta[name=description]`,
  `meta[property^=og:]`, `meta[name=twitter:card]`, `link[rel=canonical]`, and
  `link[rel=alternate][hreflang=pt|en|x-default]`. Assert `/robots.txt` returns
  the sitemap line + disallows `/studio`. Assert `/sitemap.xml` returns 200 and
  contains the home + a thematic URL for both locales. Assert `/og?...`
  returns 200 `image/png`.

## Out of scope (this spec)
- JSON-LD structured data (could be a fast-follow; not required for the F6 gate).
- Buying the domain / DNS (separate F6 task).
- Lighthouse pass (separate F6 task; this spec enables the SEO score).
- Per-content seed of `seo` fields (fallbacks cover it; Rui fills later).

## Env
- New: `NEXT_PUBLIC_SITE_URL` (public; set in Vercel Production/Preview + `.env.local`;
  fallback placeholder in code so build/CI works without it).
