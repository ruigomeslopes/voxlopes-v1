# F5 `/futebol` — groundhopping thematic page (design)

**Date:** 2026-06-14
**Phase:** F5 — thematic pages (second task, after `/livros`)
**Route:** `/futebol` (PT) ↔ `/football` (EN) — already configured in `src/i18n/routing.ts`
**Pattern source:** `/livros` (singleton + per-type GROQ + landing components) and `/eu` (`<WorldMap>`)

## Concept

`/futebol` is a **groundhopping** landing page. The hero is a map of football stadiums Rui has visited (and a wishlist of stadiums to visit). Football articles are a secondary layer below. Long-scroll, SSG (counts/timeline baked at build, same tradeoff as `/livros`, `/eu`, `/publicacoes`).

Chosen during mini-brainstorm: **spine C (hybrid)** — map groundhopping **and** an articles layer — with a **split 50/50 hero** (narrative | map), consistent with `/livros`.

## Data model

### New: `stadiumVisit` (locale-neutral doc type)

Mirrors `visitedPlace` (locale-neutral, no i18n). Fields:

| Field | Type | Notes |
|-------|------|-------|
| `stadium` | string | required (e.g. "Estádio da Luz") |
| `club` | string | required (home club) |
| `city` | string | required |
| `country` | string | required |
| `lat` | number | required — feeds `<WorldMap>` |
| `lng` | number | required |
| `visitedAt` | date | optional for wishlist; required for visited |
| `status` | string enum | `visited` \| `wishlist` |
| `matchResult` | string | optional (e.g. "Benfica 3–0 Porto") |
| `photo` | image | optional |

Registered in the Sanity schema array and the Studio structure (a plain document list, like `visitedPlace`).

### New: `futebolPage` (per-locale singleton)

Mirrors `livrosPage`. Fields: `heading` (string), `intro` (portable text), `tagline` (string). Lives in the i18n/singleton plugin, one document per locale.

### Unchanged: football articles

Existing `article` docs with `footballMeta` (`subtype`: analysis/club/live, `club`). No schema change.

## Layout (top → bottom)

1. **Hero — split 50/50** (`GroundhopHero`, client):
   - Left: `futebolPage.heading` + `intro` (Portable Text) + `tagline`, plus 3 inline stats (stadiums / countries / wishlist).
   - Right: `<WorldMap>` reused, fed football `Place[]` (visited = filled pin, wishlist = dashed pin).
   - Stacks vertically on mobile (narrative above map).
   - Pin hover label shows **stadium + club + year** (extend the existing WorldMap label, which today shows `place.name` only — pass a richer label or extend `Place`).
2. **Counters** (`StadiumCounters`): 3 stat pills — stadiums visited / distinct countries / wishlist. **Plain stats, not links** (no `/publicacoes` filter maps to stadium visits).
3. **Visit timeline** (`VisitTimeline`): `stadiumVisit` where `status == visited`, grouped by year via the reused `groupByYear` helper (newest year first). Card shows stadium, club, city, match result, photo.
4. **Football writings** (`FootballWritings`): a light row of recent football article cards (`footballMeta`) + CTA → `/publicacoes?categoria=futebol`. Deliberately a card row, **not** a second heavy timeline.

## GROQ queries (new, in `src/sanity/queries.ts`)

- `FUTEBOL_PAGE_QUERY` — `futebolPage` singleton for a locale (heading, intro, tagline).
- `STADIUM_VISITS_QUERY` — all `stadiumVisit`, ordered `visitedAt desc` (wishlist with null date sorts last). Returns stadium, club, city, country, lat, lng, visitedAt, status, matchResult, photo.
- `FOOTBALL_ARTICLES_QUERY` — recent articles where `category == "futebol"` for a locale, ordered `publishedAt desc`, limited (e.g. 6). Returns slug, title, excerpt, coverImage, publishedAt, footballMeta.

**Counters are derived in JS** from the already-fetched visits (visited count, wishlist count, distinct countries) — no separate stats query. This deliberately avoids the `BOOK_STATS_QUERY` + `zeroFillStats` duplication that `/livros` flagged as a deferred cleanup.

## Components (`src/components/Futebol/`)

| File | Kind | Purpose |
|------|------|---------|
| `FutebolPage.tsx` | server | Fetches 3 queries in parallel, composes the 4 sections |
| `GroundhopHero.tsx` | client | Split hero + `<WorldMap>` |
| `StadiumCounters.tsx` | server | 3 stat pills |
| `VisitTimeline.tsx` | server | Year-grouped visit cards |
| `FootballWritings.tsx` | server | Article card row + CTA |
| `futebol.ts` | pure | `countStats(visits)` → `{ visited, wishlist, countries }`; types; reuses `groupByYear` from `Livros/livros.ts` (or a shared move if the import reads cleanly) |

Route file `src/app/(site)/[locale]/futebol/page.tsx` delegates to `FutebolPage` (mirrors `/livros/page.tsx`). The existing `/futebol/[slug]/page.tsx` (article detail) is untouched.

### WorldMap reuse

`<WorldMap>` takes `places: Place[]` (`{ name, country, lat, lng, status: 'visited'|'wishlist', year? }`). Map each `stadiumVisit` to a `Place` (`name = stadium`, `year = year(visitedAt)`). To show club on hover, either extend `Place` with an optional `label`/`detail` field used by the hover text, or set `name` to a composed string — decided in the plan. Keep the WorldMap visual contract intact; do not regenerate tokens/projection.

## Tests

- **Unit:** `countStats` (visited/wishlist/distinct-countries, including empties and duplicate countries); reuse-coverage of `groupByYear` on visit shapes (undated wishlist → year 0, sorts last).
- **E2E (PT + EN):** hero + map render, pins present (visited + wishlist counts), counters show correct numbers, visit timeline grouped by year, writings CTA routes to `/publicacoes?categoria=futebol`.

## Seed

- `scripts/seed-data/stadium-visits.json` — ~6 real stadiums (visited + wishlist) with coordinates and a few match results.
- `scripts/seed-futebol.mjs` — uploads `stadiumVisit` docs + the `futebolPage` singleton (PT/EN), same shape as `seed-livros.mjs`. Requires `SANITY_API_WRITE_TOKEN` (local only). Rui adjusts real data/photos in Studio later.

## Out of scope (YAGNI)

- Pin click → modal/detail panel (hover label is enough for now).
- Clickable counters (no filter destination).
- A second full article timeline (writings are a light row).
- Any new map library or projection change.

## Risks / notes

- **SSG staleness:** counts/timeline baked at build; same as `/livros` — not a regression.
- **WorldMap label extension** is the one real change to an existing shared component; keep it additive and optional so `/eu` is unaffected.
- **`groupByYear` sharing:** if importing from `Livros/livros.ts` into `Futebol/` reads awkwardly, this is the moment to extract it to a shared module (one of the `/livros` deferred cleanups — N=2 makes the shape real).
