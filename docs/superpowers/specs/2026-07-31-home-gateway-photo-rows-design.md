# Home gateway rebuild — alternating photo/phrase rows — design

**Date:** 2026-07-31
**Phase:** post-F7 polish (not a roadmap phase — the "what follows the Hero" question left open at the F7.7 close)
**Branch:** `feat/home-gateway-photo-rows`
**Scope:** Replace the current 4-card `WorldGateway` grid with an editorial, alternating photo+phrase layout per world, backed by a new Sanity singleton for the 4 photos. No change to the Hero itself, no new roadmap phase.

## Context

Reached through live, iterative design collaboration with Rui across this session — three throwaway prototype variants were built and shown live in the browser (not static mockups) before converging here. The decision path, in order:
1. Confirmed the whole-site "second beat" after the Hero needed rethinking — the 4-card `WorldGateway` (`src/components/Home/WorldGateway.tsx`) is purely textual/generic, doesn't differentiate from the Dock's own per-world icons.
2. Explored a "mosaic" direction (photo-backed cards) — Rui liked the "full-bleed photo + overlaid text" treatment (was Variant 1 of the prototype) but flagged it still felt redundant with the Dock (same categories, same colours, just bigger).
3. Explored a separate "manifesto" idea (a single editorial pull-quote, each world's key phrase tinted in its own accent) — Rui liked this too but on its own it doesn't route anywhere (pure text, no navigation function).
4. Rui's own synthesis: alternate the two per world, one row per world, photo on one side + a personal accent-tinted phrase on the other, flipping sides row to row (zig-zag). Confirmed via a live prototype (`/mosaic-preview`, now deleted) at `docs/superpowers/plans/2026-07-31-...` — see git history on the deleted spike branch if the exact prototype code is ever needed again (`spike/mosaic-gateway-prototypes`, discarded, never merged).
5. Refined live: photos sized down (`max-w-sm` cap, not a full-half-column sprawl); dropped the "Explora" kicker (kept only the centred `gatewayTitle` heading); made the **whole row** (photo + phrase together) one click target, matching the stretched-link convention already used by `ArticleCard` and the current `WorldGateway` cards; confirmed the destination stays the thematic page (`/futebol` etc.), not `/publicacoes?categoria=...` — matches current behaviour, no change needed there.
6. Confirmed content ownership: the 4 phrases per world are Rui's own words, **not yet written** — ship with clearly-marked placeholder text now, swap on request later (same treatment as any other placeholder content on this site). The 4 photos are Rui's own **original** photos (not stock — ruled out sourcing third-party stock imagery for licensing reasons), **not yet taken/chosen** — need a genuinely empty-state-safe UI (no broken images, no forced placeholder photo) until he uploads them.
7. Confirmed the photo-sourcing mechanism: **Option B, dedicated new field** — a new Sanity singleton, four image fields (one per world), edited from Studio like any other content, independent of each world's own "featured highlight" (these photos are specific to this landing-page section and will never appear on the thematic pages themselves — a deliberate difference from reusing `pickFavourites`/`pickPanteao`/`pickHallOfFame`/`pickFeatured`, which was considered and explicitly rejected for this reason).

**Incidental cleanup, already done on `main` before this branch:** found and removed `src/sanity/queries 2.ts`, a dead duplicate of `queries.ts` swept into the post-iCloud-recovery baseline commit (same root cause as the earlier `check.mjs` cleanup) — zero imports referenced it, confirmed via grep before deleting.

## Locked decisions

1. **Layout:** centred heading (`gatewayTitle` i18n key, no kicker above it) + 4 stacked rows, one per world, in the existing fixed order (futebol, livros, videojogos, viagens). Each row is a 2-column grid on `md:` and up (stacked on mobile): one column is a photo card (`max-w-sm`, `aspect-[4/3]`, rounded, world-name + blurb overlaid via a bottom gradient), the other is a phrase block (world-name kicker + a personal phrase, both tinted in the world's accent, Fraunces italic). **Side alternates by row index** — even rows (0, 2 → futebol, videojogos) show photo-left/phrase-right; odd rows (1, 3 → livros, viagens) show phrase-left/photo-right.
2. **Whole row is one `<Link>`** to `/${segment}` (the thematic page) — not two separate click targets. Matches the existing stretched-link convention (`ArticleCard`, current `WorldGateway`).
3. **Photo empty-state:** when a world's Sanity photo field is unset (true today, for all 4 — Rui hasn't taken/chosen any yet), render the same `glow-accent` solid-colour fallback block `ArticleHero.tsx` already uses for cover-less articles (`className="glow-accent ..." style={{color: 'var(--accent-world, var(--accent))'}}`), sized to the same `max-w-sm aspect-[4/3]` frame so the layout never jumps once a real photo is added. No stock/placeholder photo asset is introduced anywhere in this branch.
4. **Phrases are placeholder text**, clearly commented as such in the i18n files, using the exact 4 sentences already validated live in the prototype (see "i18n" below). Rui will ask for these to be swapped once he has his real wording — a future content-only change, not a re-spec.
5. **New Sanity schema, `homeGateway`** (working name — confirm in Studio it reads clearly to Rui as "the 4 photos for the home page's world section", distinct from the Hero's own copy which stays in next-intl JSON, untouched): a true one-off singleton (fixed `documentId`, not a per-locale list) — **locale-neutral** (a photo doesn't need translating; matches the existing `stadiumVisit`/`visitedPlace` precedent, NOT registered in the `documentInternationalization` plugin's `schemaTypes` list). Four fields, all optional at the schema level (so an empty document is valid): `futebolPhoto`, `livrosPhoto`, `videojogosPhoto`, `viagensPhoto`, each built with the existing `imageWithAlt()` helper (`src/sanity/schema/imageWithAlt.ts` — hotspot + required-when-present alt text, no caption). No `seo` field on this type — it isn't a page with its own route/metadata, it only feeds a section of the existing home page.
6. **Studio placement:** appears under the existing **"Pages"** desk group (`src/sanity/structure.ts`), alongside `livrosPage`/`futebolPage`/etc., even though — unlike those — it's locale-neutral. Uses the `S.document().schemaType(...).documentId(...)` fixed-singleton pattern (not `S.documentTypeListItem`, which is for the per-locale types that legitimately have 2 documents) so Rui can never accidentally create a second one.
7. **No new roadmap phase, no ADR** — this is a content/UI change to an already-shipped page (F7.7), not a new structural pattern; the "singleton via fixed documentId" pattern is new to this codebase but is standard, well-known Sanity practice, not a project-specific architectural decision worth its own ADR.

## Design

### 1. Sanity schema — `src/sanity/schema/homeGateway.ts`
```ts
export const homeGateway = defineType({
  name: 'homeGateway',
  title: 'Página Inicial · Fotos dos Mundos',
  type: 'document',
  fields: [
    imageWithAlt({name: 'futebolPhoto', title: 'Foto — Futebol'}),
    imageWithAlt({name: 'livrosPhoto', title: 'Foto — Livros'}),
    imageWithAlt({name: 'videojogosPhoto', title: 'Foto — Videojogos'}),
    imageWithAlt({name: 'viagensPhoto', title: 'Foto — Viagens'})
  ]
});
```
Register in `src/sanity/schema/index.ts` (add to the array). Do **not** add to `documentInternationalization`'s `schemaTypes` in `src/sanity/config.ts`.

### 2. Studio structure — `src/sanity/structure.ts`
Add one list item to the existing `Pages` group, using the fixed-singleton pattern:
```ts
S.listItem()
  .title('Página Inicial · Fotos')
  .child(S.document().schemaType('homeGateway').documentId('homeGateway'))
```
Keep it inside the same `Pages` list alongside the existing `PAGE_SINGLETONS.map(...)` items (append after them, not mixed into that per-locale-mapped array since the rendering mechanism differs).

### 3. GROQ — `src/sanity/queries.ts`
```ts
export const HOME_GATEWAY_QUERY = defineQuery(`
  *[_type == "homeGateway"][0]{
    futebolPhoto{..., "lqip": asset->metadata.lqip},
    livrosPhoto{..., "lqip": asset->metadata.lqip},
    videojogosPhoto{..., "lqip": asset->metadata.lqip},
    viagensPhoto{..., "lqip": asset->metadata.lqip}
  }
`);
```
Matches the exact `{..., "lqip": asset->metadata.lqip}` projection convention already used everywhere else images are fetched (e.g. `coverImage` on `ARTICLE_BY_SLUG`).

### 4. `WorldGateway.tsx` rewrite
Becomes an `async` server component (first data-fetching the home page does — confirm this doesn't change the page's SSG classification; every thematic page already combines SSG + `sanityFetch` successfully, so no reason to expect a regression, but verify against the build output in gates). Fetch via `sanityFetch({query: HOME_GATEWAY_QUERY})` (no `locale`/other params needed — the query takes none). Structure:
- Centred `<h2>` using the existing `gatewayTitle` i18n key only (drop the `gatewayKicker` line/key entirely — dead once removed).
- 4 rows, each a `<Link href={/${segment}} className="group grid ...">` containing, in the order determined by `i % 2`:
  - **Photo half:** `aspect-[4/3] max-w-sm mx-auto rounded-2xl overflow-hidden border border-border` — if `data[`${world}Photo`]` is present, `next/image` with `fill` + `urlFor(...)` + `placeholder="blur"` when `lqip` exists (mirror the exact pattern from `ArticleHero`'s cover branch: `bg-gradient-to-t from-bg via-bg/40 to-transparent` overlay, `.grain`? — no, `ArticleHero` doesn't use grain on the small card, skip it here too, keep consistent with the article pattern not the Hero pattern) + the world-name/blurb text overlaid bottom-left with the `drop-shadow` technique for legibility (`text-text drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]`, world name in `text-[var(--card-accent)]`). If absent, the `glow-accent` fallback block (decision 3 above), same frame size, same overlaid world-name/blurb text (the text still needs to read fine over a flat accent-glow background — verify contrast visually, adjust the text colour/shadow if needed since `ArticleHero`'s fallback case doesn't itself carry overlaid body text the same way, only a colour swatch — check this carefully when implementing, it's a new combination not identical to the existing precedent).
  - **Phrase half:** world-name kicker (`font-mono-hud text-xs uppercase tracking-[0.2em]`, accent-tinted) + the phrase (`font-display text-2xl italic leading-snug md:text-3xl`, accent-tinted) — exact treatment already proven live in the prototype.
- `style={{['--card-accent']: CATEGORY_META[world].accentVar}}` on the row `<Link>`, reused by both halves (already the established inline-CSS-var pattern from `ArticleCard`/the current `WorldGateway`).

### 5. i18n
`messages/pt.json` / `en.json`, `HomePage` namespace:
- **Remove** `gatewayKicker` (both locales) — dead once the kicker line is dropped.
- **Keep** `gatewayTitle`, `cardBlurb.*` — both still rendered (title centred above the rows; blurb still shown inside each photo's overlay).
- **Add** `worldPhrase.{futebol,livros,videojogos,viagens}` (both locales) — placeholder text, comment above each key in both files: `// PLACEHOLDER — Rui's real words pending, ask him before changing anything else nearby`. Reuse the exact PT sentences already validated live in the prototype:
  - futebol: "O futebol lembra-me que, de vez em quando, só é preciso acreditar."
  - livros: "Um livro ensina-me a ter paciência — e a vontade de saber mais."
  - videojogos: "Um jogo ensina-me a persistir até à última tentativa."
  - viagens: "Uma viagem ensina-me a espantar-me com o que ainda não vi."
  EN translations (new, not previously written — natural equivalents, not literal word-for-word):
  - futebol: "Football reminds me that sometimes you just have to believe."
  - livros: "A book teaches me patience — and the hunger to know more."
  - videojogos: "A game teaches me to keep trying until the last attempt."
  - viagens: "A trip teaches me to marvel at what I haven't seen yet."

### 6. Tests
- `tests/index.spec.ts`: the existing `world gateway shows four cards that route to each world` test currently does `page.getByTestId('world-card')` — the DOM shape changes (rows, not `data-testid="world-card"` cards). Update the test to assert against whatever testids the new rows carry (add `data-testid="world-gateway-row"` + `data-world={world}` to each row `<Link>`, mirroring the old cards' `data-world` attribute) and keep asserting exactly 4 + that clicking one navigates to the right thematic page. Do not weaken the assertion (still 4, still routes correctly).
- New unit test for the row-ordering helper if one emerges as a pure function (e.g. `isPhotoFirst(index: number): boolean` — trivial, but this codebase's convention is to unit-test even small pure logic when it exists standalone; inline `i % 2 === 0` directly in the JSX map is also acceptable and matches how the prototype did it — implementer's judgement, keep it simple, don't manufacture a helper just to have a test).
- No Sanity schema unit tests exist elsewhere in this codebase for schema *shape* (only for `preview.ts`/`imageWithAlt.ts`'s pure logic) — none needed here beyond what `imageWithAlt` already covers.

## Out of scope

- The Hero itself — untouched.
- Reworking the thematic pages' own "featured highlight" mechanism — explicitly not reused here (decision 6 above).
- Writing Rui's real phrases or sourcing his real photos — placeholder/empty-state only, by design, until he provides them.
- SEO/structured data for this new Sanity type — it has none, it's not a page.
- Studio authoring ergonomics beyond what `imageWithAlt` already provides (previews, custom inputs) — not asked for, not needed for 4 plain image fields.

## Success criteria

- `/` (both locales) shows the centred "Quatro mundos, uma só voz" heading (no kicker) followed by 4 alternating rows, each a single click target routing to its thematic page.
- With no Sanity content yet (today's real state), every row shows the accent-glow fallback, no broken images, no third-party stock photo baked into the repo.
- Rui can go to Studio → Pages → "Página Inicial · Fotos" and upload a photo per world; it appears on the live page without any further code change.
- All gates green (build/unit/E2E); visually verified at mobile/tablet/desktop, both the empty-state and (simulated, if feasible in a test) photo-present state.
