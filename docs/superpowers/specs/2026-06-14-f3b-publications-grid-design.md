# F3b — Publications grid — design

**Date:** 2026-06-14
**Phase:** F3 — CMS + publications (sub-project F3b)
**Status:** Approved
**Spec refs:** `_reference/PRD/03_Paginas/3_Publicacoes_Grelha`, F3a content model (`docs/superpowers/specs/2026-06-13-f3a-content-model-design.md`), ADR 003 (i18n), design tokens

## Goal

A `/publicacoes` grid of articles, chronological, with a thematic filter bar (Geral + 4 themes) and per-theme sub-filters, all driven by URL search params and rendered server-side.

## Decision: server-side filtering

Filtering runs **server-side** via `searchParams` → GROQ (`sanityFetch`). Rationale: each filter state is a real, crawlable, shareable URL (SEO); GROQ filters/slices on the server so the browser never downloads the full corpus (scales); single source of truth (URL → params → query); native fit with the Live Content API + RSC architecture from F1/F3a. The per-click navigation cost is mitigated by Next link prefetch + a `<Suspense>` skeleton so the filter bar stays live while results stream. Client-side and hybrid approaches were rejected (poor SEO of filtered states, full-corpus download, or split state).

## Architecture

```
src/app/(site)/[locale]/publicacoes/page.tsx   // server: searchParams → GROQ, composes filters + grid
src/components/Publications/
  PublicationsGrid.tsx        // server: renders the card grid (inside <Suspense>)
  ArticleCard.tsx             // server: cover, theme badge, title, excerpt, date (+ rating for books)
  ThemeFilterBar.tsx          // client: Geral + 4 themes as links setting ?categoria=
  SubFilterChips.tsx          // client: sub-filters of the active theme → ?estado=
src/sanity/queries.ts         // + ARTICLES_LIST (filtered, ordered)
src/sanity/filters.ts         // pure: parseFilters(searchParams) + SUB_FILTERS map (+ filters.test.ts)
```

- `page.tsx` (server component) reads `searchParams`, validates via `parseFilters`, runs `sanityFetch(ARTICLES_LIST, params)`, and renders `ThemeFilterBar` + `SubFilterChips` + `<Suspense><PublicationsGrid/></Suspense>` (skeleton fallback).
- Filters are **links** (next-intl `Link` to `/publicacoes?...`) that change the URL → server re-render. The two filter components are `'use client'` only to read the current params and mark the active item (`aria-pressed`/highlight).
- Route is the localized `/publicacoes`↔`/publications` (already in `routing.ts`).

## Filter model + URL params

Param keys (stable, internal): `?categoria=<id>&estado=<value>`.
- `categoria` ∈ `futebol | livros | viagens | videojogos`. Absent = **Geral** (all).
- `estado` = the active theme's sub-filter value (the F3a enums):
  - livros: `reading | read | wishlist` (`bookMeta.status`)
  - videojogos: `playing | finished | backlog` (`gameMeta.status`)
  - viagens: `done | wishlist` (`travelMeta.status`)
  - futebol: `analysis | club | live` (`footballMeta.subtype`)
- `estado` is valid only WITH a `categoria` and only if it belongs to that theme's set; otherwise ignored.
- Switching theme drops the now-irrelevant `estado`. "Geral" removes both params.

### `filters.ts` (pure, unit-tested)
- `SUB_FILTERS: Record<Category, {param: string; values: readonly string[]}>` — maps each theme to its metadata field (`bookMeta`/`gameMeta`/`travelMeta`/`footballMeta`) status/subtype path and allowed values.
- `parseFilters(params: {categoria?: string; estado?: string}): {category?: Category; status?: string}` — validates `categoria` against `CATEGORIES`; validates `estado` against `SUB_FILTERS[category].values`; invalid → dropped (falls back to no filter).

### GROQ `ARTICLES_LIST`
```
*[_type == "article" && language == $locale
  && ($category == null || category == $category)
  && ($status == null || (
       (category == "livros" && bookMeta.status == $status) ||
       (category == "videojogos" && gameMeta.status == $status) ||
       (category == "viagens" && travelMeta.status == $status) ||
       (category == "futebol" && footballMeta.subtype == $status)
     ))
] | order(publishedAt desc){
  _id, title, "slug": slug.current, excerpt, category, publishedAt, coverImage,
  "bookRating": bookMeta.rating
}
```
Params `{locale, category, status}` (category/status null when absent). Card fields only.

## Card + grid + filter bar

**ArticleCard** (server): a next-intl `Link` to `/{categorySegment}/{slug}` (the localized theme path from `CATEGORY_META`). Content: cover (`next/image`, fixed aspect, `object-cover`; a neutral placeholder block when absent), theme badge (tinted with the theme accent), title (Fraunces), excerpt (2-line clamp), localized date. Books additionally show a star rating; other themes keep extra metadata to the article page (YAGNI on the card). Hover: subtle elevation (reduced-motion respected).

**Grid:** responsive — 1 col (<640), 2 (sm), 3 (lg), 4 (xl). Already ordered by the query. Page title ("Publicações") above; optional result count.

**ThemeFilterBar:** 5 pills (Geral + 4 themes) with the theme icon (from `CATEGORY_META`/dock icons) + label. Active state tinted with the theme accent. Desktop/tablet horizontal; mobile horizontal-scroll chips.

**SubFilterChips:** shown only when a theme is active; a row of chips below the bar (horizontal-scroll on mobile). Each chip is a link setting `?categoria=X&estado=Y`. Active chip highlighted.

**Empty state:** no results → a localized message ("Sem publicações neste filtro").

## i18n

New `Publications` namespace (pt/en): page title, "Geral", empty-state, aria-labels. Sub-filter labels reuse the existing `Article.bookStatus` / `gameStatus` / `travelStatus` / `footballSubtype` keys. Theme labels reuse the `Dock` namespace.

## Testing

### Unit (Vitest, pure)
`filters.test.ts`: `parseFilters` — Geral (no params); a valid theme; a valid `estado` for the theme; an invalid/cross-theme `estado` → ignored; an invalid `categoria` → Geral. `SUB_FILTERS` complete for every theme. `ARTICLES_LIST` param shape.

### E2E (Playwright)
Against the seeded dataset (12 articles): `/publicacoes` shows cards; clicking "Livros" → URL `?categoria=livros`, only book cards; sub-filter "Lido" → `?categoria=livros&estado=read`, filtered; "Geral" clears; a card navigates to its article; EN (`/en/publications`) works the same; an empty filter shows the empty state.

### Visual verification
Grid + filters at the 3 breakpoints, chip horizontal-scroll on mobile, light/dark, reduced-motion.

## Scope

No pagination yet (dozens of articles; the query is ordered and ready for a future `slice`/`page` param — noted for later). No text search (out of scope for F3). The seed content already exists in the dataset (from F3a), so E2E has real data.

## Files (anticipated)
- `src/app/(site)/[locale]/publicacoes/page.tsx`
- `src/components/Publications/{PublicationsGrid,ArticleCard,ThemeFilterBar,SubFilterChips}.tsx`
- `src/sanity/queries.ts` (+ `ARTICLES_LIST`), `src/sanity/filters.ts` (+ `filters.test.ts`)
- `src/i18n/messages/pt.json`, `en.json` (`Publications` namespace)
- `tests/publications.spec.ts`

## Consequences
- Second consumer of the F3a content model + the `status`/`subtype` enums (the F3a contract).
- Establishes the searchParams→GROQ filtering pattern reusable by the F5 thematic pages.
- `/publicacoes` is dynamic (depends on searchParams + Live API) — consistent with the rest of the site.
