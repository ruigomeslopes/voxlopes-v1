# F3a — Content model + article template — design

**Date:** 2026-06-13
**Phase:** F3 — CMS + publications (sub-project F3a)
**Status:** Approved
**Spec refs:** `_reference/PRD/03_Paginas/4_Artigo_Especifico/*` (article pages, mostly "[A definir]" — this resolves that gap per ADR 005), ADR 002 (Sanity embedded + Live Content API), ADR 003 (bilingual, doc-level i18n), design tokens spec

## F3 decomposition

F3 is split into sub-projects, each with its own spec → plan → build cycle:
- **F3a (this doc):** content model (Sanity schemas + i18n) + article page template + rendering + revalidation.
- **F3b:** publications grid `/publicacoes` + thematic filter bar + per-theme sub-filters (URL params).
- **F3c:** seed content (1 bilingual article per category) + the article-page / grid E2E that needs real data.

Dependencies: F3a → F3b, F3a → F3c.

## Goal

Let Rui author bilingual, theme-typed articles in the embedded Studio and have each render at `/{theme}/[slug]` with a polished template.

## Content model (Approach: hybrid)

One `article` **document** type with shared fields + per-theme metadata **object** schemas shown conditionally by `category`. (Chosen over 4 document types to keep one grid query, one article route, one i18n setup; a theme can be promoted to its own document type later if it diverges.)

```
src/sanity/
  client.ts            // createClient (next-sanity)
  live.ts              // defineLive → sanityFetch, SanityLive (needs SANITY_API_READ_TOKEN)
  image.ts             // @sanity/image-url url builder
  schema/
    index.ts           // schemaTypes registry
    article.ts         // document type
    objects/footballMeta.ts | bookMeta.ts | gameMeta.ts | travelMeta.ts
  queries.ts           // GROQ (articleBySlug; list query lands in F3b)
  category.ts          // CATEGORIES list + isValidCategory + category→{accent,labelKey,pathname} map (pure, unit-tested)
```

### `article` (document) — shared fields
- `title` — string, required.
- `slug` — slug, generated from title, required (per-document, so PT/EN slugs differ).
- `language` — string, **managed by `@sanity/document-internationalization`** (not hand-defined).
- `category` — string, required, list: `futebol | livros | viagens | videojogos`.
- `excerpt` — text (short, for cards + meta description).
- `coverImage` — image with `alt` (string, required) + hotspot.
- `publishedAt` — datetime, required.
- `body` — array (Portable Text): block, image (alt + caption).
- `footballMeta | bookMeta | gameMeta | travelMeta` — object fields, each `hidden` unless `category` matches its theme.

### Per-theme metadata objects (initial set — YAGNI)
- `bookMeta`: `author` (string), `rating` (number 0–5), `status` (list: `reading | read | wishlist`).
- `gameMeta`: `platforms` (array of string), `rating` (number 0–10), `status` (list: `playing | finished | backlog`).
- `travelMeta`: `country` (string), `status` (list: `done | wishlist`). (Interactive map is F5 `/viagens`.)
- `footballMeta`: `subtype` (list: `analysis | club | live`), `club` (string, optional).

The `status`/`subtype` enums are exactly the PRD's per-theme sub-filters and will drive F3b's sub-filter chips.

### i18n
`@sanity/document-internationalization` configured for `supportedLanguages: [pt, en]`, `schemaTypes: ['article']` — it adds the `language` field and links PT/EN documents. Pages query by `language == <locale>`.

### Studio config
`src/sanity/config.ts` gains: the schema `types`, the `documentInternationalization(...)` plugin (alongside the existing `structureTool`). No other Studio customization in F3a.

## Routing + data fetching + revalidation

### Routes
- Articles live at `/{theme}/[slug]`, localized (decided): add dynamic localized pathnames to `src/i18n/routing.ts` — `/futebol/[slug]`↔`/football/[slug]`, `/livros/[slug]`↔`/books/[slug]`, `/viagens/[slug]`↔`/travel/[slug]`, `/videojogos/[slug]`↔`/games/[slug]`.
- Route file: `src/app/(site)/[locale]/[category]/[slug]/page.tsx` (server component). Validates `category` via `isValidCategory` → `notFound()` if unknown. `generateStaticParams` over published articles (SSG) with `dynamicParams` true for new ones.
- The theme index pages (`/futebol` etc., bare) are F5 — F3a only adds the `[slug]` child. If a bare theme route does not yet exist, that is fine; F3a does not create the index.

### Fetching
`sanityFetch` from the Live Content API (next-sanity per ADR 002). `articleBySlug(category, slug, locale)` filters `_type == "article" && category == $category && slug.current == $slug && language == $locale`. `notFound()` when empty.

### Revalidation
Live Content API: a `createClient` instance (`src/sanity/client.ts`) + `defineLive` (`src/sanity/live.ts`) exporting `sanityFetch` + `SanityLive`. The current `defineLive` **requires a read token** — `SANITY_API_READ_TOKEN` (new env var, server-only; free to create in the Sanity project, Viewer role). `<SanityLive />` is mounted in the locale layout so published edits propagate in real time. Webhooks are out of scope (Live API covers it). Without the token the helper throws at startup — the token must be set in `.env.local` and Vercel before the article route works.

### SEO
`generateMetadata` per article (title, excerpt → description, coverImage → og:image). Full SEO audit is F6.

## Article template

Route `/[category]/[slug]`:
- **Hero**: `coverImage` (next/image via `@sanity/image-url`; Sanity auto-orients EXIF), title (Fraunces), a category badge tinted with the theme accent, `publishedAt` formatted per locale.
- **Body**: centered reading column (`max-w-prose`, ~65ch), Portable Text.
- **Per-theme metadata block** (rendered by `category`): books → author + star rating + status badge; games → platforms + 0–10 rating + status; travel → country + status; football → subtype + club.
- Back-to-publications link at the end.
- **Accent rule**: the article does NOT force `data-accent` (the user's chosen accent stays global). The theme accent is applied only to the local badge/highlight, via the token (`var(--accent-<theme>)`), not the global `--accent`.

### Portable Text (`@portabletext/react`)
Supported blocks (YAGNI): h2/h3 headings, paragraphs, marks (bold, italic, link — internal via next-intl `Link` or external), `blockquote`, bulleted/numbered lists, and inline **image** (alt + optional caption, rendered with next/image). No code blocks or embeds until needed.

### A11y / aesthetics
Design tokens, dark mode, reduced-motion. Heading hierarchy correct (article title is the page `h1`; Portable Text headings start at h2).

## New dependencies (approved)
`@sanity/document-internationalization`, `@portabletext/react`, `@sanity/image-url`.

## New env var
`SANITY_API_READ_TOKEN` (server-only, Viewer role) — required by `defineLive`. Add to `.env.example`, `.env.local`, and Vercel (Production + Preview).

## Testing

### Unit (Vitest, pure logic)
`category.test.ts`: `isValidCategory` (accepts the 4, rejects junk); category→accent/labelKey/pathname map is complete and correct; article href/slug helper; locale date formatting helper; `articleBySlug` GROQ param object shape.

### Manual verification (F3a)
The article page needs dataset content; the full per-category seed is **F3c**. For F3a: create one bilingual article in the embedded Studio (`/studio`), then verify the template renders — Portable Text, the per-theme metadata block, PT/EN via the i18n plugin — across the 3 breakpoints, light + dark, with the cover auto-oriented. Confirm conditional metadata fields appear per category in the Studio.

### E2E (deferred to F3c)
Automated article-page E2E lands in F3c once seed content exists, avoiding coupling tests to data that does not yet exist.

## Files (anticipated)
- `src/sanity/config.ts` (plugins + schema), `client.ts`, `live.ts`, `image.ts`, `queries.ts`, `category.ts` (+ `category.test.ts`).
- `.env.example` — add `SANITY_API_READ_TOKEN`.
- `src/sanity/schema/index.ts`, `article.ts`, `objects/{footballMeta,bookMeta,gameMeta,travelMeta}.ts`.
- `src/app/(site)/[locale]/[category]/[slug]/page.tsx` + the article template components (`src/components/Article/ArticleHero.tsx`, `ArticleBody.tsx` (Portable Text components), `ThemeMeta.tsx`).
- `src/app/(site)/[locale]/layout.tsx` — mount `<SanityLive />`.
- `src/i18n/routing.ts` — dynamic localized pathnames.
- `package.json` — 3 new deps.

## Consequences
- First real CMS content model; F3b (grid) and F3c (seed) build on it.
- Live Content API replaces webhook plumbing.
- The per-theme `status`/`subtype` enums defined here are the contract F3b's sub-filters consume — keep them stable.
- Public free dataset: published articles are publicly queryable (acceptable per ADR 002).
