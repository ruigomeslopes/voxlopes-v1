# F5 — `/livros` thematic page — design

**Date:** 2026-06-14
**Phase:** F5 (thematic pages), first task.
**Status:** Approved (brainstorm), pending spec review.

## Purpose

First F5 thematic landing: `/livros` (`/en/books`). Long-scroll storytelling page for Rui's reading life. Resolves ADR 005 #3 (the PRD's three identically-styled hero buttons with three different behaviors → distinct, predictable affordances). Closes the deferred gaps from ADR 005: books timeline component + lamp toggle component.

## Decisions (from brainstorm)

- **Layout:** Concept C "Spotlight" — hero split 50/50 (narrative + lamp left, current-read spotlight right), consistent with the `/eu` hero.
- **Lamp behavior:** Concept C — ON illuminates the current-book card AND applies a warm glow scoped to the hero section only (never the whole page — avoids colliding with the global dark-mode from Settings). OFF: card is dark + a "turn on the lamp" prompt. State persists in `localStorage`.
- **Current-read edge cases:** 0 books `reading` → spotlight a `wishlist` book ("next read"); >1 `reading` → carousel.
- **Timeline:** Concept A — single column, line on the left, year markers, uniform cards. Mobile-first, consistent with the `/cv` timeline.
- **Hero narrative content:** Sanity singleton `livrosPage` (per-locale, PT/EN), same pattern as `aboutPage`.
- **Status counters:** clickable → pre-filtered grid.
- **Final CTA:** `/publicacoes?categoria=livros`.

## Architecture

### Route & rendering

- `src/app/(site)/[locale]/livros/page.tsx` — Server Component. SSG + `sanityFetch` + `<SanityLive>` (same strategy as `/eu` `page.tsx`).
- Locales: PT `/livros`, EN `/en/books` — pathnames already configured in `src/i18n/routing.ts` (`/livros` + `/livros/[slug]`).
- Book data is derived from existing `article` documents where `category == 'livros'`, using the existing `bookMeta` object (`author`, `rating` 0–5, `status` `reading|read|wishlist`).

### Content model (Sanity)

New singleton `livrosPage` (`src/sanity/schema/livrosPage.ts`), registered in the doc-level i18n plugin as a per-locale singleton (mirror `aboutPage`):

- `heading` — string (hero title).
- `intro` — Portable Text (reader bio / narrative).
- `lampPrompt` — string (the OFF-state "turn on the lamp to see what Rui is reading" copy).

No new fields on `article` / `bookMeta` — the existing schema already carries everything the page needs.

### GROQ (src/sanity/queries.ts)

- `BOOK_STATS_QUERY` — counts of `article` grouped by `bookMeta.status` for `category=='livros'` (returns `{read, reading, wishlist}`, zero-filled).
- `CURRENT_READS_QUERY` — `article` where `category=='livros' && bookMeta.status=='reading'`, project cover/title/author/rating/slug. The page falls back to a `wishlist` query when this is empty.
- `WISHLIST_SPOTLIGHT_QUERY` — one (or few) `wishlist` book(s) for the 0-reading fallback.
- `READ_TIMELINE_QUERY` — `article` where `category=='livros' && bookMeta.status=='read'`, ordered `publishedAt desc`, projecting cover/title/author/rating/slug/excerpt/publishedAt.

Each query result is shaped to a clean typed object at the query boundary (same discipline as the F4 `VISITED_PLACES_QUERY` cleanup).

### Page sections (long-scroll)

1. **Hero (split 50/50, stacks on mobile)**
   - Left: `heading` + `intro` (Portable Text) + the lamp toggle.
   - Right: current-read spotlight. Lamp OFF → dark card + `lampPrompt`. Lamp ON → illuminated card (cover, title, author, ★ rating, "reading now" tag) + warm glow scoped to the hero section. 0 reading → wishlist book labelled "next read"; >1 reading → carousel.
2. **Status counters** — 3 pills: lidos (orange), a ler (green), wishlist (purple). Each links to `/publicacoes?categoria=livros&estado=read|reading|wishlist`. A zero count renders as a non-link disabled pill.
3. **Reading timeline** (Concept A) — single column, left line, year markers; cards (cover, title, author, ★, excerpt) link to `/livros/[slug]`.
4. **Final CTA** → `/publicacoes?categoria=livros`.

### Components (new)

- `LampSpotlight` (client) — owns the toggle, `localStorage` persistence, glow styling, and the carousel for >1 reading. Receives current-read + wishlist-fallback data as props.
- `BookCounters` (server-renderable) — the 3 linked pills. Pure presentation from `BOOK_STATS` counts.
- `BookTimeline` (server-renderable) — groups read books by year and renders the timeline. Year-grouping logic is a pure helper, unit-tested.

All components use the locked Terrosa palette / Fraunces+Inter / `globals.css` tokens. `ui-ux-pro-max` is reference-only (component patterns + a11y checklist); it must not regenerate or override tokens.

### Empty / error states

- A status with 0 books → counter shows `0`, rendered as a disabled (non-link) pill.
- Empty timeline (no read books) → friendly "no reviews yet" message.
- Missing `livrosPage` document in the dataset → fall back to i18n copy in `messages/` so the page never crashes.
- `LampSpotlight` with no reading and no wishlist → static "nothing in the spotlight" card (no toggle).

### i18n

- Sub-filter labels (`bookStatus`) already exist (`src/sanity/filters.ts`).
- New UI copy (counter labels, lamp aria-labels, "next read", "reading now", CTA, empty states, fallback hero copy) added under a `Livros` namespace in `messages/pt.json` + `messages/en.json`.
- EN `books` pathname already present in `src/i18n/routing.ts` — no routing change needed.

### Seeding

Extend the seed scripts (new `scripts/seed-livros.mjs` or fold into the identity seed) to create the `livrosPage` singleton (PT/EN) and ensure a spread of `livros` `article` docs with varied `bookMeta.status` + ratings, so the page renders with realistic data locally. Requires `SANITY_API_WRITE_TOKEN` (local only), same as F4.

## Testing

- **Unit:** group-by-year helper; spotlight selection (reading → wishlist fallback, 0/1/>1 cases); counter zero-handling; lamp `localStorage` persistence logic.
- **E2E (Playwright):** hero renders PT + EN; lamp toggle ON/OFF flips the card state and persists across reload; counters link to the correct `/publicacoes?categoria=livros&estado=...` URLs; timeline card navigates to `/livros/[slug]`; carousel appears with >1 reading; visual check at mobile (<768), tablet (768–1024), desktop (>1024).
- Run the E2E gate against a **fresh** server (kill any running `next start`/`next-server` first — `reuseExistingServer` can serve stale code).

## Out of scope

- No changes to `/publicacoes` filtering (already supports `categoria`+`estado`).
- No new `bookMeta`/`article` fields.
- Other F5 pages (`/futebol`, `/videojogos`, `/viagens`) — separate specs.
- Global dark-mode interaction beyond scoping the lamp glow to the hero.

## References

- ADR 005 #3 (`docs/decisions/005-prd-conflict-resolutions.md`) — hero redesign mandate + deferred gaps.
- PRD §5 books spec + status colors (`docs/PRD.md`).
- `_reference/PRD/03_Paginas/2_Paginas_Tematicas/estrutura-tematica-livros.md` (all `[A definir]` — filled by this spec).
- Patterns to follow: `/eu` page + `aboutPage` schema + `VISITED_PLACES_QUERY` cleanup (F4).
