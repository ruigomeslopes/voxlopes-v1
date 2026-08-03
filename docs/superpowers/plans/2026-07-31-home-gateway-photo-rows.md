# Home gateway rebuild — alternating photo/phrase rows — Implementation Plan

> **For agentic workers:** the `superpowers:subagent-driven-development` plugin is still not installed on this machine. Execute task-by-task with the same rigor manually: fresh `Agent` subagent per task writes the code + tests, orchestrator reviews the diff before moving on, atomic Conventional Commit per task.

**Goal:** Replace the current 4-card `WorldGateway` with the alternating photo/phrase row design validated live with Rui across this session, backed by a new locale-neutral Sanity singleton for the 4 photos (empty-state safe — Rui has neither the phrases nor the photos yet).

**Spec:** `docs/superpowers/specs/2026-07-31-home-gateway-photo-rows-design.md`

**Branch:** `feat/home-gateway-photo-rows` (created; spec committed next).

---

## File structure

- `src/sanity/schema/homeGateway.ts` — create: the new locale-neutral singleton, 4 optional `imageWithAlt` fields.
- `src/sanity/schema/index.ts` — modify: register `homeGateway`.
- `src/sanity/config.ts` — no change (confirm `homeGateway` is deliberately absent from `documentInternationalization`'s `schemaTypes`).
- `src/sanity/structure.ts` — modify: add the fixed-singleton list item under `Pages`.
- `src/sanity/queries.ts` — modify: add `HOME_GATEWAY_QUERY`.
- `src/components/Home/WorldGateway.tsx` — rewrite: alternating rows, async data fetch, empty-state fallback.
- `src/i18n/messages/pt.json`, `en.json` — modify: drop `gatewayKicker`, add `worldPhrase.*` (placeholder, commented).
- `tests/index.spec.ts` — modify: update the world-gateway test to the new DOM shape.
- `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md` — modify: end-of-task.

---

## Task 1: Sanity schema layer (type + structure + query)

**Files:**
- Create: `src/sanity/schema/homeGateway.ts`
- Modify: `src/sanity/schema/index.ts`
- Modify: `src/sanity/structure.ts`
- Modify: `src/sanity/queries.ts`

- [ ] **Step 1.** Read `src/sanity/schema/imageWithAlt.ts`, one existing page singleton (`src/sanity/schema/livrosPage.ts`), `src/sanity/schema/index.ts`, `src/sanity/structure.ts`, and `src/sanity/config.ts` in full first — match their exact conventions, don't guess.
- [ ] **Step 2.** Create `homeGateway.ts` per the spec's "1. Sanity schema" section: `defineType`, `name: 'homeGateway'`, `title: 'Página Inicial · Fotos dos Mundos'`, `type: 'document'`, 4 fields via `imageWithAlt({name, title})` — `futebolPhoto`/`livrosPhoto`/`videojogosPhoto`/`viagensPhoto`, titled "Foto — Futebol" etc. All fields optional at the schema level (don't add `.required()` — an empty document must be valid, since Rui has no photos yet). No `seo` field.
- [ ] **Step 3.** Register `homeGateway` in `schema/index.ts`'s import list and the exported `schemaTypes` array.
- [ ] **Step 4.** In `structure.ts`, add a new list item to the existing `Pages` group (alongside, not replacing, the `PAGE_SINGLETONS.map(...)` items) using the fixed-documentId singleton pattern:
  ```ts
  S.listItem()
    .title('Página Inicial · Fotos')
    .child(S.document().schemaType('homeGateway').documentId('homeGateway'))
  ```
  Read the current file structure carefully — this needs to sit inside the same `S.list().items([...])` array that already renders `PAGE_SINGLETONS.map(...)`, as an additional item, not a replacement.
- [ ] **Step 5.** Confirm `homeGateway` is NOT added to `documentInternationalization`'s `schemaTypes` array in `config.ts` (it's locale-neutral — no code change needed here, just verify by reading the file after the other edits that nothing accidentally added it).
- [ ] **Step 6.** Add `HOME_GATEWAY_QUERY` to `queries.ts` per the spec's "3. GROQ" section — match the exact `{..., "lqip": asset->metadata.lqip}` projection style already used by every other image projection in this file (e.g. `ARTICLE_BY_SLUG`'s `coverImage`).
- [ ] **Step 7.** `npx tsc --noEmit` clean. Start a fresh dev server (kill port 3013 first) and confirm `/studio` still compiles and loads without error (`curl -s -o /dev/null -w "%{http_code}" localhost:3013/studio` → 200) — a schema mistake can silently break the whole Studio, this is a real risk worth checking explicitly, not assumed. Kill the dev server when done.
- [ ] **Step 8.** Stage `src/sanity/schema/homeGateway.ts`, `src/sanity/schema/index.ts`, `src/sanity/structure.ts`, `src/sanity/queries.ts` and commit:
  ```
  feat(sanity): add homeGateway singleton for the home page's world-row photos
  ```
  No Co-Authored-By trailer.

## Task 2: `WorldGateway.tsx` rewrite + i18n

**Files:**
- Modify: `src/components/Home/WorldGateway.tsx`
- Modify: `src/i18n/messages/pt.json`
- Modify: `src/i18n/messages/en.json`

Depends on Task 1 (needs `HOME_GATEWAY_QUERY` to exist).

- [ ] **Step 1.** Read `src/components/Home/WorldGateway.tsx` (current), `src/components/Article/ArticleHero.tsx` in full (the empty-cover fallback + gradient + drop-shadow text pattern this task must mirror), `src/sanity/image.ts` (`urlFor`), and `src/sanity/live.ts` (how `sanityFetch` is imported/used elsewhere, e.g. in `LivrosPage.tsx`) before writing anything.
- [ ] **Step 2.** In both message files' `HomePage`: delete the `gatewayKicker` key. Add `worldPhrase: {futebol, livros, videojogos, viagens}` with a one-line comment directly above the `worldPhrase` block in BOTH files: `// PLACEHOLDER — Rui's real words pending; ask him before touching this copy for any other reason.` Use the exact PT/EN sentences from the spec's "5. i18n" section verbatim — do not paraphrase them.
- [ ] **Step 3.** Rewrite `WorldGateway.tsx` as an `async` server component:
  - Fetch: `const {data} = await sanityFetch({query: HOME_GATEWAY_QUERY});` (no params — check the exact `sanityFetch` call signature used elsewhere, e.g. in `LivrosPage.tsx`, since some calls pass `{params: {locale}}` and this one needs none).
  - Heading: `<h2>` using `t('gatewayTitle')` only, centred (`text-center`), no kicker paragraph above it (the old `gatewayKicker` render is deleted, not just the i18n key).
  - 4 rows in the fixed `WORLD_ORDER` (already exists as a const in the current file — keep it), each `i % 2 === 0` alternating which side gets the photo.
  - Each row: single `<Link href={`/${meta.segment}`} data-testid="world-gateway-row" data-world={world} style={{['--card-accent']: meta.accentVar}} className="group grid ...">` wrapping BOTH halves — not two separate links. Keyboard-focus ring (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`) on the row, matching the site's existing focus-visible convention (check `ArticleCard.tsx` or the current `WorldGateway.tsx` for the exact classes already used elsewhere, reuse them rather than inventing new ones).
  - Photo half: `aspect-[4/3] max-w-sm mx-auto rounded-2xl overflow-hidden border border-border`. If `data?.[`${world}Photo`]` is present: `next/image` with `fill`, `sizes="(min-width: 768px) 384px, 100vw"`, `urlFor(photo).width(768).fit('max').auto('format').url()` (match `ArticleHero`'s exact `urlFor` call shape), `placeholder={photo.lqip ? 'blur' : 'empty'}` `blurDataURL={photo.lqip}`, `alt={photo.alt ?? ''}`, plus the `bg-gradient-to-t from-bg via-bg/40 to-transparent` overlay div. If absent: the `glow-accent` fallback div (mirror `ArticleHero`'s cover-less branch exactly, same accent-colour `style` prop), same frame size. **Both branches** render the world-name + blurb text overlaid bottom-left (`text-text drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]` for the blurb, world name in `text-[var(--card-accent)]` with the same drop-shadow) — this overlay is new content the current `ArticleHero` fallback branch doesn't itself carry (its fallback is a bare colour swatch with no text on top), so verify visually that the drop-shadow gives enough contrast against a flat `glow-accent` background, not just against a photo — adjust the shadow/opacity if it reads poorly in the empty-state case specifically.
  - Phrase half: world-name kicker (`font-mono-hud text-xs uppercase tracking-[0.2em]`, `style={{color: 'var(--card-accent)'}}`) + `t(`worldPhrase.${world}`)` (`font-display text-2xl italic leading-snug md:text-3xl`, same accent colour).
- [ ] **Step 4.** `npx tsc --noEmit` clean.
- [ ] **Step 5.** Fresh dev server, visually verify **both** states matter for this task: (a) today's real state — no `homeGateway` document exists yet in the dataset, so `data` is `null`/undefined and every row must show the accent-glow fallback correctly, not crash (guard against `data` itself being `null`, not just individual photo fields, since no document exists at all yet); (b) confirm layout/spacing/alternation visually matches the validated prototype (screenshot, compare against memory of the earlier `/mosaic-preview` results — kill the dev server when done).
- [ ] **Step 6.** Stage `src/components/Home/WorldGateway.tsx`, `src/i18n/messages/pt.json`, `src/i18n/messages/en.json` and commit:
  ```
  feat(home): rebuild the world gateway as alternating photo/phrase rows
  ```
  No Co-Authored-By trailer.

## Task 3: Update the E2E test for the new DOM shape

**Files:**
- Modify: `tests/index.spec.ts`

- [ ] **Step 1.** Read the current `world gateway shows four cards that route to each world` test and the rewritten `WorldGateway.tsx` from Task 2.
- [ ] **Step 2.** Update the test: `page.getByTestId('world-gateway-row')` (was `world-card`) — assert count is 4, and clicking the one filtered by text `/futebol/i` navigates to `/futebol`. Keep the assertion strength identical (still exactly 4, still a real navigation check) — do not weaken it.
- [ ] **Step 3.** Run `tests/index.spec.ts` against a FRESH server (kill port 3013/3100 first) — all 4 tests in the file must pass, including this updated one and the untouched others (hero photo, skip-link, mobile).
- [ ] **Step 4.** Stage `tests/index.spec.ts`, commit:
  ```
  test(index): update world-gateway assertions for the new row layout
  ```

## Task 4: Whole-branch gates + visual verification + review

Not a subagent task — orchestrator does this directly.

- [ ] Kill any running `next`/`next-server`, `rm -rf .next`, fresh `npm run build` (SSG) green — specifically confirm `/[locale]` (the home route) is still classified `●` (SSG) in the build output table, not `ƒ` (dynamic) — the new `sanityFetch` call in `WorldGateway` must not have silently changed the page's rendering strategy.
- [ ] Fresh `next dev`, full `npx playwright test` green (whole suite — confirm the only failures, if any, are the already-known 9 pre-existing content-drift failures from the `feat/hero-dock-refresh` work, nothing new).
- [ ] `npx vitest run` green.
- [ ] Visual pass in a real browser (Playwright screenshots, not the interactive Chrome tool for anything scroll/state-dependent — see the earlier IntersectionObserver-throttling lesson from this session if scroll behaviour is involved anywhere near this, though this task shouldn't touch the Dock at all) at mobile/tablet/desktop: heading centred with no kicker, 4 rows alternating correctly, empty-state accent-glow fallback readable in both light and dark mode, whole-row click/hover working, EN locale (`/en`) renders with the EN phrases and still routes to the EN thematic page slugs.
- [ ] Confirm `/studio` still loads (`homeGateway` visible under Pages, editable, no console errors).
- [ ] Whole-branch review (self + as thorough as the earlier `feat/hero-dock-refresh` branch's independent-subagent review pass) — fix anything Critical/Important before Rui reviews live.

## Task 5: Docs + close-out

- [ ] Update `docs/STATUS.md` (this thread closes; note the `homeGateway` Studio location + that phrases/photos are placeholder/empty pending Rui).
- [ ] Append `docs/DEVLOG.md` entry (the live-prototype design process is worth capturing — it's a good example of the "build 3 live variants, iterate live" pattern working well).
- [ ] Update `CHANGELOG.md`.
- [ ] `graphify update .` — **known blocked**: the `graphify` CLI isn't installed on this machine (surfaced earlier this session, still unresolved) — skip with a note, don't block on it.
- [ ] Commit docs; **do not merge to `main`** — per this branch's own established pattern this session, Rui reviews live first and gives the go-ahead.
