# F5 `/viagens` — travel page (design)

**Date:** 2026-06-14
**Phase:** F5 — thematic pages (fourth and last task, after `/livros` + `/futebol` + `/videojogos`)
**Route:** `/viagens` (PT) ↔ `/travel` (EN) — already configured in `src/i18n/routing.ts`
**Pattern source:** `/futebol` (map hero + counters + writings) — but **even lighter**: the map data (`visitedPlace`) and the `<WorldMap>` component already exist (from `/eu`). NO new content type.

## Concept

`/viagens` is the dedicated travel home. Decided in the mini-brainstorm: the **map shows ALL the places Rui has visited (and a wishlist), independent of the articles** — Diogo was explicit that the map and the travel writing are separate things. The map reuses the existing `visitedPlace` documents (which already carry coordinates) and the existing `<WorldMap>` component. Travel articles (`travelMeta`) are a separate editorial layer below. Long-scroll, SSG (counts baked at build, same tradeoff as the other thematic pages).

Hero layout chosen: **full-width map** (a short centered narrative above a full-bleed `<WorldMap>`) — the map is the centerpiece because it shows every place, so it breathes at full width (vs `/futebol`'s 50/50 split).

This is the lightest thematic page: it adds only a `viagensPage` singleton. No new doc type (`/futebol` needed `stadiumVisit`; here `visitedPlace` already exists), no new map component, and it reuses the existing `VISITED_PLACES_QUERY`.

## Data model

### New: `viagensPage` (per-locale singleton)

Mirrors `livrosPage`/`futebolPage`/`videojogosPage`. Fields: `heading` (string, required), `intro` (portable text), `tagline` (string). Registered in the schema array AND the `documentInternationalization` plugin `schemaTypes`.

### Reused, unchanged

- **`visitedPlace`** (locale-neutral: `name`, `country`, `lat`, `lng`, `status` visited|wishlist, `year`) — drives the map AND the counters. Already seeded for `/eu` (6 places: 4 visited across 3 countries, 2 wishlist).
- **`<WorldMap>`** (`src/components/WorldMap/WorldMap.tsx`) + `VISITED_PLACES_QUERY` (`src/sanity/queries.ts`) — reused as-is.
- **Travel articles** — existing `article` docs with `category == "viagens"` and `travelMeta` (`country`, `status` done|wishlist). Already seeded (Japan, Cape Verde done; Georgia wishlist). No schema change.

## Layout (top → bottom)

1. **Hero — full-width map** (`MapHero`, server component):
   - A short centered narrative (`viagensPage.heading` as h1 + `intro` Portable Text + optional `tagline`).
   - Below it, the `<WorldMap places={places} />` at full container width (visited = solid accent pin, wishlist = dashed). Hover labels come from the component (`place.name`).
2. **Place counters** (`PlaceCounters`): 3 **non-clickable** pills — places visited / distinct countries / wishlist — derived in JS from the `visitedPlace` list. (Like `/futebol`'s stadium counters, these are plain stats: `visitedPlace` has no `/publicacoes` filter mapping.)
3. **Travel writings** (`TravelWritings`): a row of recent `viagens` article cards (cover, title, country, a done/wishlist status badge) linking to `/viagens/[slug]`, plus a CTA → `/publicacoes?categoria=viagens`. Empty state when none.

## GROQ queries

- `VIAGENS_PAGE_QUERY` (new) — `viagensPage` singleton for a locale (heading, intro, tagline).
- `VISITED_PLACES_QUERY` (**reused, exists**) — all `visitedPlace`, visited-first then most-recent year; returns `name, country, lat, lng, status, year`. Feeds the map and (via `countStats`) the counters.
- `TRAVEL_ARTICLES_QUERY` (new) — recent `article` where `category == "viagens" && language == $locale`, ordered `publishedAt desc`, limited (6). Projects `"slug": slug.current, title, excerpt, coverImage, "country": travelMeta.country, "status": travelMeta.status`.

**Counters are derived in JS** from the reused `VISITED_PLACES_QUERY` list (`countStats`). No separate stats query (consistent with `/futebol`/`/videojogos`).

## Components (`src/components/Viagens/`)

| File | Kind | Purpose |
|------|------|---------|
| `ViagensPage.tsx` | server | Fetches 3 queries in parallel (page, places, articles), composes the 3 sections |
| `MapHero.tsx` | server | Centered narrative + full-width `<WorldMap>` |
| `PlaceCounters.tsx` | server | 3 non-clickable place stat pills |
| `TravelWritings.tsx` | server | Travel article card row + CTA |
| `viagens.ts` | pure | Type `PlaceStats`; helper `countStats(places)` → `{visited, countries, wishlist}` |

Route file `src/app/(site)/[locale]/viagens/page.tsx` delegates to `ViagensPage` (mirrors `/livros/page.tsx`). The existing `/viagens/[slug]/page.tsx` (article detail) is untouched.

### Helper shape

```
import type {Place} from '@/components/WorldMap/projection';  // {name, country, lat, lng, status, year?}
type PlaceStats = {visited: number; countries: number; wishlist: number};
countStats(places: Place[]): PlaceStats  // visited count, distinct countries among visited, wishlist count
```

## i18n

New `Viagens` namespace in `src/i18n/messages/{pt,en}.json`: `title`, `countersTitle`, `writingsTitle`, `counters.{places,countries,wishlist}`, `status.{done,wishlist}` (article badges), `emptyWritings`, `cta`, `fallbackHeading`, `fallbackIntro`. (The article-detail `travelStatus.*` labels in the `Article` namespace are unchanged.)

## Tests

- **Unit** (`viagens.test.ts`): `countStats` — visited/distinct-countries(visited only)/wishlist counts, including empties and duplicate countries, ignoring wishlist countries from the country tally.
- **E2E** (`tests/viagens.spec.ts`, PT + EN): map renders with visited + wishlist pins; counters show the seeded numbers (**4 places / 3 countries / 2 wishlist**); travel writings render and a card navigates to `/viagens/[slug]`; CTA routes to `/publicacoes?categoria=viagens`; mobile stacks.

## Seed

- `scripts/seed-data/viagens-page.json` — `viagensPage` copy PT/EN (heading, intro, tagline).
- `scripts/seed-viagens.mjs` — uploads the `viagensPage` singleton (PT/EN), same shape as the other singleton seeders. Requires `SANITY_API_WRITE_TOKEN` (local). `visitedPlace` and `viagens` articles are already seeded.

## Out of scope (YAGNI)

- Any new content type or coordinates on `travelMeta` (map uses the existing `visitedPlace`).
- Tying map pins to articles (the brainstorm decided they are separate).
- Article (done/wishlist) counters — the place counters cover the counting need; travel writings are a simple card row.
- A bespoke travel map — reuse `<WorldMap>` unchanged.

## Risks / notes

- **Map overlaps `/eu`'s map by design:** both render `visitedPlace`. That is intended — `/eu` shows it as one identity section; `/viagens` is the travel home where the map is the hero plus the travel writing. The user explicitly wants the map to show all visited places.
- **SSG staleness:** counts baked at build; same as the other thematic pages — not a regression.
- **Reuse-vs-clone:** `MapHero`/`PlaceCounters`/`TravelWritings` closely resemble `/futebol`'s `GroundhopHero`/`StadiumCounters`/`FootballWritings`. With N=2 now real, a generic shared shell is warranted — but this task **clones** to stay focused and low-risk; the generalization is recorded as a deferred cleanup in STATUS (alongside the counter-palette and seed-boilerplate items).
- **`countStats` near-duplicate:** `/futebol`'s `countStats` (over `StadiumVisit`) and this one (over `Place`) share the visited/countries/wishlist shape. Kept separate for now (different input types); a generic `countByStatus` is part of the deferred consolidation.
