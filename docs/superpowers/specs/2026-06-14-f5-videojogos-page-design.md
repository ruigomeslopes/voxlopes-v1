# F5 `/videojogos` — games collection page (design)

**Date:** 2026-06-14
**Phase:** F5 — thematic pages (third task, after `/livros` + `/futebol`)
**Route:** `/videojogos` (PT) ↔ `/games` (EN) — already configured in `src/i18n/routing.ts`
**Pattern source:** `/livros` (singleton + status-driven landing) — reuses the status/spotlight/counters shape; NO map, NO new content type.

## Concept

`/videojogos` is a games-collection landing — editorial **and** visual. Chosen in the mini-brainstorm: concept **B rendered in the Terrosa design system** ("B-Terrosa"). The arcade/now-playing identity comes from **structure** (a prominent "now playing" spotlight + a cover-art mosaic of finished games), NOT from clashing neon colour. It stays 100% within the locked tokens (Terrosa palette, Fraunces+Inter, WCAG tokens, accent glow). Long-scroll, SSG (counts/mosaic baked at build, same tradeoff as `/livros`/`/futebol`/`/eu`).

No new content type: the existing `gameMeta` object (`status`: `playing`|`finished`|`backlog`, `rating`: 0–10, `platforms`: string[]) on `article` drives everything. Only a per-locale `videojogosPage` singleton is added (narrative copy).

## Data model

### New: `videojogosPage` (per-locale singleton)

Mirrors `livrosPage`/`futebolPage`. Fields: `heading` (string, required), `intro` (portable text), `tagline` (string). Registered in the schema array AND the `documentInternationalization` plugin `schemaTypes`.

### Unchanged: game articles

Existing `article` docs with `category == "videojogos"` and `gameMeta`. Already seeded (Balatro, Elden Ring: SOTE, etc.). No schema change.

## Layout (top → bottom)

1. **Hero — split 50/50** (`NowPlayingHero`, server component):
   - Left: `videojogosPage.heading` (h1) + `intro` (Portable Text) + optional `tagline`.
   - Right: a **"now playing" spotlight** card for the most-recent `status == playing` game — cover, title, rating (`★ N/10`), platform chips — wrapped in an accent glow (reuse the warm `shadow`/`bg-accent` treatment from `/livros`' lit lamp; no toggle, always lit).
   - Fallback: 0 playing → spotlight the most-recent `backlog` game labelled "next up"; 0 games at all → a muted empty message.
   - Stacks vertically on mobile (narrative above spotlight).
   - **No carousel** (YAGNI): a single primary spotlight; the mosaic carries the rest.
2. **Counters** (`GameCounters`): 3 **clickable** pills — a jogar (amber) / terminados (green) / backlog (purple) — linking to `/publicacoes?categoria=videojogos&estado=playing|finished|backlog`. A zero count renders disabled (non-link), exactly like `BookCounters`. (Unlike `/futebol`'s stadium counters, these DO map to real `/publicacoes` filters — `ARTICLES_LIST` already supports `category == "videojogos" && gameMeta.status == $status`.)
3. **Finished mosaic** (`FinishedMosaic`): responsive cover-art grid (2/3/4 cols) of `status == finished` games, sorted by recency (`publishedAt desc`), each tile linking to `/videojogos/[slug]` with a rating overlay (`★ N/10`). Flat — NOT year-grouped (deliberately distinct from `/livros`' timeline). Empty state when none finished.
4. **CTA** → `/publicacoes?categoria=videojogos`.

## GROQ queries (new, in `src/sanity/queries.ts`)

- `VIDEOJOGOS_PAGE_QUERY` — `videojogosPage` singleton for a locale (heading, intro, tagline).
- `GAMES_QUERY` — all `article` where `category == "videojogos" && language == $locale`, ordered `publishedAt desc`. Projects `"slug": slug.current, title, coverImage, publishedAt, "status": gameMeta.status, "rating": gameMeta.rating, "platforms": gameMeta.platforms`.

**Counters, spotlight, and mosaic are all derived in JS** from the single `GAMES_QUERY` list (`splitByStatus`, `countStats`, `pickSpotlight`). No separate stats query — this is cleaner than `/livros` (1 query vs 4) and honours the `BOOK_STATS`/`zeroFillStats` deferred cleanup.

## Components (`src/components/Videojogos/`)

| File | Kind | Purpose |
|------|------|---------|
| `VideojogosPage.tsx` | server | Fetches 2 queries in parallel, derives splits, composes the 4 sections |
| `NowPlayingHero.tsx` | server | Split hero + spotlight card |
| `GameCounters.tsx` | server | 3 clickable status pills |
| `FinishedMosaic.tsx` | server | Cover-art grid + rating overlay |
| `videojogos.ts` | pure | Types (`GameCard`, `GameStatus`, `GameStats`, `Spotlight`); helpers `splitByStatus`, `countStats`, `pickSpotlight` |

Route file `src/app/(site)/[locale]/videojogos/page.tsx` delegates to `VideojogosPage` (mirrors `/livros/page.tsx`). The existing `/videojogos/[slug]/page.tsx` (article detail) is untouched.

### Helper shapes

```
type GameStatus = 'playing' | 'finished' | 'backlog';
type GameCard = {slug; title; coverImage?; publishedAt?; rating?; platforms?: string[]; status?: GameStatus};
type GameStats = Record<GameStatus, number>;
type Spotlight = {mode: 'playing' | 'backlog' | 'empty'; game?: GameCard};

splitByStatus(games): {playing: GameCard[]; finished: GameCard[]; backlog: GameCard[]}  // input pre-sorted publishedAt desc; preserves order
countStats(games): GameStats                                                            // counts per status
pickSpotlight(playing, backlog): Spotlight                                              // playing[0] → backlog[0] → empty
```

## i18n

New `Videojogos` namespace in `src/i18n/messages/{pt,en}.json`: `title`, `countersTitle`, `mosaicTitle`, `counters.{playing,finished,backlog}`, `nowPlaying`, `nextUp`, `emptySpotlight`, `emptyMosaic`, `cta`, `fallbackHeading`, `fallbackIntro`, `ratingOutOf` (e.g. `/10`). (Counter labels live in this namespace; the article-detail `gameStatus.*` labels in the `Article` namespace are unchanged.)

## Tests

- **Unit** (`videojogos.test.ts`): `splitByStatus` (3 buckets, order preserved, missing status ignored), `countStats` (per-status incl. zeros), `pickSpotlight` (playing → backlog fallback → empty).
- **E2E** (`tests/videojogos.spec.ts`, PT + EN): hero + spotlight render, counters show correct numbers and a non-zero counter links to the filtered grid (`/publicacoes?...categoria=videojogos...estado=...`), mosaic renders tiles and a tile navigates to `/videojogos/[slug]`, CTA routes to `/publicacoes?categoria=videojogos`, mobile stacks.

## Seed

- `scripts/seed-data/videojogos-page.json` — `videojogosPage` copy PT/EN (heading, intro, tagline).
- `scripts/seed-videojogos.mjs` — uploads the `videojogosPage` singleton (PT/EN), same shape as `seed-livros.mjs`/`seed-futebol.mjs`. Requires `SANITY_API_WRITE_TOKEN` (local). Game articles are already seeded.

## Out of scope (YAGNI)

- New `gameMeta` fields or any new content type.
- Now-playing carousel (single spotlight only).
- Platform-pivot shelves (concept C, rejected).
- Year-grouped finished timeline (mosaic is flat by recency).
- Neon/CRT styling (rejected — must respect the locked design system).

## Risks / notes

- **SSG staleness:** counts/mosaic baked at build; same as `/livros`/`/futebol` — not a regression.
- **Rating scale:** `gameMeta.rating` is 0–10 (books are 0–5). Render as `★ N/10` (numeric), not a 5-star glyph row, to avoid implying a 5-scale.
- **Counter↔filter contract:** the `estado` values must be exactly `playing`/`finished`/`backlog` to match `ARTICLES_LIST`'s `gameMeta.status == $status` predicate. E2E asserts the link URL.
- **Deferred cleanups still apply** (N=3 now makes some shared shapes real): a generic status-counter component (`BookCounters`/`GameCounters` share structure), a shared `pickSpotlight`, shared seed boilerplate — recorded in STATUS, not done here to keep this task focused.
