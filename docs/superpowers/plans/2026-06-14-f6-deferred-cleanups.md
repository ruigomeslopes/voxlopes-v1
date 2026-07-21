# Plan — F6 deferred cleanups (T1 + T2 + ArticleCardRow)

Scope approved by Diogo: Tier 1 (mechanical fixes) + Tier 2 (extractions) + ArticleCardRow.
Skip generic `ThemeLandingPage` (heroes diverge too much) and seed-boilerplate share.

Branch: `refactor/f6-deferred-cleanups`. Each task = atomic Conventional Commit, unit tests
green per task. Full E2E gate at end against a **fresh** server (kill running next first).

Locked design system stays intact: Terrosa palette, tokens in `globals.css`, no token regen.

---

## Task 1 — Fix inert `prose-sm` (install typography plugin)

**Context:** `prose-sm` is used on 5 hero/narrative wrappers but `@tailwindcss/typography`
is NOT installed and there are no `prose` defs in `globals.css` → the class is fully inert,
narratives render unstyled. Diogo chose to install the plugin (proper Portable Text styling).

**Do:**
1. `npm i -D @tailwindcss/typography`.
2. In `src/app/globals.css`, after `@import 'tailwindcss';`, add `@plugin "@tailwindcss/typography";`.
3. Change `prose-sm` → `prose prose-sm` at the 5 sites, ensuring dark mode + tokens are respected
   (add `dark:prose-invert`; prose sets its own text color so drop the now-redundant
   `text-text-muted` where prose governs, or scope prose color to tokens — keep the muted tone).
   Sites:
   - `src/components/Futebol/GroundhopHero.tsx:17`
   - `src/components/Viagens/MapHero.tsx:17`
   - `src/components/Videojogos/NowPlayingHero.tsx:24`
   - `src/components/Livros/LampHero.tsx:79`
   - `src/components/About/AboutPage.tsx:41`
4. Verify the narrative actually gets typographic spacing (build + spot-check). Confirm dark mode
   isn't broken (prose can override text color).

**Done when:** plugin installed, `@plugin` line present, 5 sites updated, narratives styled in
light + dark, build green. No new runtime dependency in `dependencies` (devDep only).

---

## Task 2 — Fold `/livros` groupByYear into generic `src/lib/groupByYear.ts`

**Context:** Two implementations exist:
- Generic `src/lib/groupByYear.ts` — `groupByYear<T>(items, getDate)` → `{year, items}[]` (used by Futebol).
- Livros-specific `src/components/Livros/livros.ts:22` — `groupByYear(books)` → `{year, books}[]`,
  consumed by `BookTimeline.tsx` via `group.books`.

**Do:**
1. Delete the livros-specific `groupByYear` and its `YearGroup` type from `livros.ts`
   (check no other importers of livros `YearGroup`/`groupByYear` — investigator found only BookTimeline).
2. Update `BookTimeline.tsx`: import generic `groupByYear` from `@/lib/groupByYear`, call
   `groupByYear(books, (b) => b.publishedAt)`, and use `group.items` instead of `group.books`.
3. Keep behaviour identical (newest year first, undated → year 0 last).

**Done when:** one `groupByYear`, BookTimeline renders same order, existing livros unit + E2E green.

---

## Task 3 — Extract shared `<StarRating>`

**Context:** Star rendering (0–5 scale) is inlined in 3 places, two with `★+☆` and one with `★` only,
and `BookTimeline` has NO aria-label (a11y gap noted in STATUS):
- `ArticleCard.tsx:50` — `★.repeat(r)+☆.repeat(5-r)`, aria-label `${r}/5`, clamps 0–5.
- `LampHero.tsx:18` `Stars()` — `★.repeat(full)+☆.repeat(5-full)`, aria-label `${full}/5`.
- `BookTimeline.tsx:33` — `★.repeat(min(round,5))` only, NO empty stars, NO aria-label.

(Note: videojogos uses a `★ N/10` text scale — OUT of scope, leave it.)

**Do:**
1. New `src/components/ui/StarRating.tsx`: `StarRating({rating, showEmpty = true})`.
   - `full = Math.max(0, Math.min(5, Math.round(rating)))`.
   - render `★`×full, then `☆`×(5-full) only when `showEmpty`.
   - always `aria-label={`${full}/5`}`. Return `null` when `rating` is falsy/undefined.
2. Replace the 3 inline usages:
   - ArticleCard → `<StarRating rating={article.bookRating} />` (showEmpty default).
   - LampHero → replace local `Stars` with `<StarRating rating={book.rating} />`.
   - BookTimeline → `<StarRating rating={b.rating} showEmpty={false} />` (gains aria-label = a11y win).
3. Unit test rounding/clamping + showEmpty behavior in `src/components/ui/StarRating.test.tsx` (TDD).

**Done when:** one StarRating, 3 sites use it, BookTimeline has aria-label, unit tests green,
no visual regression (E2E green).

---

## Task 4 — Unify `countStats` into `src/lib/countStats.ts`

**Context:** Identical logic in two files (videojogos is a different shape — leave it):
- `Futebol/futebol.ts:22` `countStats(visits): StadiumStats` ({visited, wishlist, countries}).
- `Viagens/viagens.ts:7` `countStats(places): PlaceStats` (same shape).
Both filter by `status: 'visited'|'wishlist'` and count distinct `country` among visited.

**Do:**
1. New `src/lib/countStats.ts`: generic
   `countStats<T extends {status: 'visited'|'wishlist'; country: string}>(items: T[])`
   → `{visited: number; wishlist: number; countries: number}`. Export a `CountStats` type.
2. `futebol.ts` + `viagens.ts`: remove local `countStats`; re-export the type alias
   (`StadiumStats`/`PlaceStats = CountStats`) and import the generic where used, OR update callers
   (`FutebolPage.tsx:24`, `ViagensPage.tsx:18`) to import from `@/lib/countStats`. Keep existing
   type names alive to avoid churn in counter type imports (resolved by Task 5 anyway).
3. Move/adapt the existing futebol+viagens countStats unit tests to cover the generic.

**Done when:** one countStats, both pages produce identical counters, unit tests green.

---

## Task 5 — Generic `<CounterPills>` (collapse 4 counter components)

**Context:** `BookCounters`, `StadiumCounters`, `GameCounters`, `PlaceCounters` duplicate the
amber/green/purple tone triplet + pill JSX. Two variants:
- Non-clickable (Stadium, Place): plain `<span>` pills.
- Clickable (Book, Game): `<Link href={pathname:'/publicacoes', query}>` when count > 0,
  else disabled `<span aria-disabled className="opacity-50">`.
Tone triplet (by slot order): `text-[#a85e10] border-[#d98324]` / `text-[#2c6e42] border-[#3f8f5a]`
/ `text-[#6a3fa0] border-[#8a5cc4]`. Pill = `flex items-center gap-2 rounded-full border px-4 py-2
text-sm`, count = `font-display text-lg`.

**Preserve ALL data-testids** (E2E depends on them):
- container: `book-counters` / `stadium-counters` / `game-counters` / `place-counters`.
- each pill: `counter-${key}` (keys: book read/reading/wishlist; game playing/finished/backlog;
  stadium stadiums/countries/wishlist; place places/countries/wishlist).

**Do:**
1. New `src/components/ui/CounterPills.tsx`:
   `CounterPills({testId, items})` where
   `items: { key: string; count: number; label: string; href?: LinkHref }[]`.
   - tone applied by index (0→amber, 1→green, 2→purple).
   - if `href` present: count > 0 → `<Link href>` wrapping the pill; count === 0 →
     `<span aria-disabled className="opacity-50">`. If no `href`: plain `<span>` pill.
   - pill inner identical to current markup; `data-testid={`counter-${key}`}` on the
     outer element; `data-testid={testId}` on the `<ul>`.
2. Replace the 4 components: delete them, update the 4 pages (or 4 thin call sites) to render
   `<CounterPills>` building the `items` array (with `href` for Book/Game, none for Stadium/Place).
   - Book page: href `{pathname:'/publicacoes', query:{categoria:'livros', estado: key}}`.
   - Game page: href `{...categoria:'videojogos', estado: key}`.
   - Stadium/Place: no href.
   Keep label sources (translations) exactly as today.
3. Unit test tone-by-index + clickable/disabled logic in `src/components/ui/CounterPills.test.tsx`.

**Done when:** one CounterPills, 4 old components deleted, all counter testids intact, unit +
counter E2E (livros/futebol/videojogos/viagens) green.

---

## Task 6 — Generic `<ArticleCardRow>` (Football + Travel writings)

**Context:** `FootballWritings` and `TravelWritings` share a 3-col card grid + CTA + empty state;
they differ only in card subtitle (Football: `excerpt`; Travel: `country` + status badge) and the
segment/CTA query. (Videojogos has no equivalent writings row — out of scope.)

**Preserve testids:** container `football-writings`/`travel-writings`, `writing-card`,
`writings-empty`, CTA `futebol-cta`/`viagens-cta`.

**Do:**
1. New `src/components/ui/ArticleCardRow.tsx`:
   `ArticleCardRow({containerTestId, segment, articles, ctaTestId, ctaQuery, ctaLabel,
   emptyLabel, renderMeta})` where `articles: {slug, title, coverImage?}[]` and
   `renderMeta?: (a) => ReactNode` renders the per-card subtitle (excerpt vs country+status).
   Card link `{pathname:'/{segment}/[slug]', params:{slug}}`. Markup identical to current
   (cover image block, `<h4>` title, meta, CTA button).
2. Replace both components:
   - Football: `renderMeta = (a) => a.excerpt && <p class="line-clamp-2 ...">{a.excerpt}</p>`,
     ctaQuery `{categoria:'futebol'}`, ctaTestId `futebol-cta`, container `football-writings`.
   - Travel: `renderMeta` = country span + status badge (keep `statusLabels`), ctaQuery
     `{categoria:'viagens'}`, ctaTestId `viagens-cta`, container `travel-writings`.
   Keep the exported card types or fold into ArticleCardRow's prop types.
3. Confirm no other importers of `WritingCard`/`TravelCard` break (page files import them).

**Done when:** one ArticleCardRow, both writings render identically, futebol + viagens E2E green.

---

## Final gate (after all 6 tasks)

1. Kill any running `next start`/`next-server`.
2. `npm test` (unit) green; `npx playwright test` against a fresh server green.
3. `npm run build` (SSG) green.
4. `/code-review` on the full diff.
5. Update `docs/STATUS.md` (remove the resolved deferred-cleanup items from the list),
   append `docs/DEVLOG.md`, update `CHANGELOG.md`. `graphify update .`.
6. Merge `refactor/f6-deferred-cleanups` → `main`.
