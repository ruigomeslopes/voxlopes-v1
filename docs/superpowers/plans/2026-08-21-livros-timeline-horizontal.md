# Livros reading timeline — horizontal redesign — Implementation Plan

> **For agentic workers:** `superpowers:subagent-driven-development` still not installed in this environment. This is interaction-and-visual-heavy UI work (drag-to-scroll, procedural colour, auto-fit text) — build it inline with live localhost verification at each meaningful step, same pattern as the LampHero and ReadingLedger rebuilds earlier on this page. Fresh subagent only for mechanical, well-specified pieces (Task 1's pure-helper unit tests, Task 7's docs) if delegating helps; the component itself (Tasks 2-3) benefits from tight iterate-and-look loops, not a blind single pass.

**Spec:** `docs/superpowers/specs/2026-08-21-livros-timeline-horizontal-design.md`
**Branch:** `feat/livros-lamp-scene`

---

## Task 1: Pure helpers — spine width, spine colour, neighbour tie-break

**Files:**
- Modify: `src/components/Livros/livros.ts`
- Modify: `src/components/Livros/livros.test.ts`

- [ ] **Step 1.** `spineWidth(pages: number | undefined, bounds: {min: number; max: number}): number` — clamps a pages→width scale; `undefined`/`0`/negative pages fall back to a sane mid-range default, never `0` or `NaN`.
- [ ] **Step 2.** `spineColor(seed: string): string` — deterministic hash of `seed` (book slug) into a bounded warm hue/lightness HSL range (ambers/browns/wines/deep teals/navy — matching the shared mockup, excluding cool neon/pastel hues). Same input always produces the same output. Verify the near-black spine-title text stays legible against the darkest/lightest ends of the generated range (compute contrast, don't eyeball — same rigor as `ReadingLedger`'s pennant palette).
- [ ] **Step 3.** `assignSpineColors(books: BookCard[]): string[]` — maps `spineColor` over the ordered book list, and where a freshly generated colour collides (within a small hue-distance threshold) with the immediately preceding entry, deterministically nudges it apart (e.g. re-hash with a fixed salt, or shift hue by a fixed step) — no `Math.random()` anywhere in this path.
- [ ] **Step 4.** Unit tests: `spineWidth` at both clamp extremes + a mid-range value + the `undefined`/`0` fallback; `spineColor` determinism (same seed twice → identical output) and that outputs span a real spread (not all collapsing to one hue); `assignSpineColors`'s tie-break actually fires and changes the output when two adjacent seeds are crafted to collide.
- [ ] **Step 5.** `npx vitest run src/components/Livros/livros.test.ts` green, `npx tsc --noEmit` clean.
- [ ] **Step 6.** Commit:
  ```
  feat(livros): pure helpers for the timeline's spine width and procedural colour
  ```

## Task 2: `ReadingTimeline.tsx` — visual shell (rod, year posts, spines)

**Files:**
- Add: `src/components/Livros/ReadingTimeline.tsx`
- Remove: `src/components/Livros/BookTimeline.tsx` (superseded, not kept as dead code)

- [ ] **Step 1.** Reuse `groupByYear` (`src/lib/groupByYear.ts`, unmodified) to bucket `books` by `finishedDate ?? publishedAt`, newest year first — already the order Rui wants, no change needed to that helper.
- [ ] **Step 2.** Build the glowing rod spanning the full scrollable track — reuse `ReadingLedger.tsx`'s existing rod markup/technique verbatim (blurred glow layer + crisp bright line, both `color-mix(in srgb, var(--accent-livros) …)`), not a reinvented version.
- [ ] **Step 3.** Build the year-post marker: big `font-mono-hud` year number + smaller "`N LIVROS`" count beneath, a short vertical connector line down to a bright dot on the rod — one shared sub-component so every year post is pixel-identical, per spec decision 3. Insert one at each year boundary from Step 1's grouping.
- [ ] **Step 4.** Build the spine: fixed height, width from `spineWidth(book.pages, {min, max})` (Task 1), background colour from `assignSpineColors` applied once over the full ordered list, vertical title text (rotated, e.g. `writing-mode: vertical-rl` or an equivalent rotate transform) sized to auto-fit the fixed height (font-size scales down as title length grows, floor + ellipsis fallback per spec decision 7). Each spine is a `<Link href={{pathname: '/livros/[slug]', params: {slug: book.slug}}}>` — same navigation contract `BookTimeline`'s `timeline-card` had.
- [ ] **Step 5.** Lay out the horizontal track: `overflow-x-auto`, spines hanging below the rod with gaps, year posts inserted inline between year groups with extra breathing space around them. `data-testid="reading-timeline"` on the root, `data-testid="timeline-spine"` per book, `data-testid="timeline-year-marker"` per year post.
- [ ] **Step 6.** Empty state: same `emptyLabel` prop contract `BookTimeline` had.
- [ ] **Step 7.** `npx tsc --noEmit` clean. Fresh dev server, load `/livros`, confirm the shell renders (no interaction yet) without console errors — the spines' illustrated colour/text render fine on this machine's current network since nothing here depends on `next/image`/Sanity CDN fetches.
- [ ] **Step 8.** **Live visual check on localhost** against the shared mockup — spacing, rod glow, year-post prominence, spine width spread across the real 23-book dataset. Expect a round or two of adjustment here, same as every other section.
- [ ] **Step 9.** Commit:
  ```
  feat(livros): build the horizontal reading-timeline visual shell
  ```

## Task 3: Interaction — hover/focus reveal, drag-to-scroll, keyboard nav

**Files:**
- Modify: `src/components/Livros/ReadingTimeline.tsx`

- [ ] **Step 1.** Hover/focus reveal: reuse the exact dark-reveal technique already shipped for `GoldenShelf`'s author-hover this session (`opacity-0` → `group-hover:opacity-100`/`group-focus-visible:opacity-100`, `motion-reduce:transition-none`, overlay `aria-hidden`, wrapper `aria-label` carrying title + rating + finished date so screen-reader users get it on focus without double-announcement). Format `finishedDate` via `useFormatter().dateTime(...)` (next-intl, same pattern as `ArticleCard`/`ArticleHero`) — not a hand-rolled date formatter.
- [ ] **Step 2.** Drag-to-scroll for mouse-only desktop users: `pointerdown`/`pointermove`/`pointerup` handler translating horizontal drag distance into `scrollLeft` changes, with a small movement threshold before a drag is recognised (so a genuine click still navigates to `/livros/[slug]` and isn't swallowed as an accidental micro-drag). `cursor: grab`/`grabbing` while dragging. Touch and trackpad continue to pan natively via `overflow-x-auto` — this handler only adds the missing case.
- [ ] **Step 3.** Keyboard: Left/Right arrow keys move focus (and scroll-into-view) one spine at a time, mirroring how the old vertical list was keyboard-navigable via native tab order — this replaces a keyboard-accessible list, so keyboard parity isn't optional here.
- [ ] **Step 4.** `npx tsc --noEmit` clean. Manual check: hover a spine (desktop), Tab through spines (keyboard), drag with mouse (no trackpad), swipe on a mobile-width viewport.
- [ ] **Step 5.** **Live visual + interaction check on localhost** — confirm the reveal content/positioning reads well, drag feels natural (not laggy, not accidentally triggering navigation), keyboard focus ring is visible.
- [ ] **Step 6.** Commit:
  ```
  feat(livros): timeline hover reveal, mouse drag-scroll, and keyboard navigation
  ```

## Task 4: Wire into `LivrosPage.tsx` + i18n

**Files:**
- Modify: `src/components/Livros/LivrosPage.tsx`
- Modify: `src/i18n/messages/pt.json`, `src/i18n/messages/en.json`

- [ ] **Step 1.** Replace the `BookTimeline` import/usage with `ReadingTimeline`, same `books`/`emptyLabel` props. `timelineTitle`/`emptyTimeline` heading copy stays unchanged (visual/interaction rebuild, not a content rewrite).
- [ ] **Step 2.** Add whatever minimal new i18n key the hover reveal's date needs (e.g. a "finished" label, if the raw formatted date alone doesn't read clearly next to the title/rating) — decide the exact copy live against the rendered hover, not blind.
- [ ] **Step 3.** `npx tsc --noEmit` clean, fresh dev server, full `/livros` page renders end to end with the new section 4 in place.
- [ ] **Step 4.** Commit:
  ```
  feat(livros): swap the reading timeline into the page, section 4 live
  ```

## Task 5: Test coverage — E2E contract for the new component

**Files:**
- Modify: `tests/livros.spec.ts`

- [ ] **Step 1.** Replace the old vertical-list assertions (`book-timeline`, `timeline-card`) with the new contract: timeline renders (`reading-timeline`), year markers present and ordered newest-first, a spine (`timeline-spine`) navigates to its book page (same navigation behaviour the old list had).
- [ ] **Step 2.** Add a hover-reveal test (same pattern as the Golden-Shelf-author-hover test added earlier this session — assert CSS `opacity` flips on hover).
- [ ] **Step 3.** Add a keyboard-navigation test (Tab/ArrowRight/ArrowLeft moves through spines).
- [ ] **Step 4.** Run `tests/livros.spec.ts` fresh (kill ports 3013/3100 first, per this project's known caveat).
- [ ] **Step 5.** Commit:
  ```
  test(livros): E2E coverage for the horizontal reading timeline
  ```

## Task 6: Whole-branch gates + multi-viewport/theme visual verification + review

Not a subagent task — orchestrator does this directly, same rigor as every prior UI-heavy thread this session. **Check `uptime` before the production build** (per [[dev-machine-8gb-swap-risk]] memory) — wait for low load rather than retrying blind into a stuck build.

- [ ] Fresh build (`rm -rf .next && npm run build`).
- [ ] Full `npx vitest run` green.
- [ ] Full `npx playwright test` fresh — same known pre-existing content-drift failures as always (`article.spec.ts`, `livros.spec.ts` wishlist-grid) confirmed, not assumed; everything else green.
- [ ] **Visual verification** at mobile/tablet/desktop, both light and dark theme, hover + default states — light mode for this page has never been rendered live yet (same open gap every other section here has), flag rather than assume it reads well.
- [ ] Whole-branch independent review subagent pass — fix any Critical/Important findings before Rui reviews.

## Task 7: Docs + close-out

- [ ] Update `docs/STATUS.md` — section 4 shipped, feature-complete pending Rui's live review round (his stated pattern: "vamos ver afinando depois conforme no que me mostrares aplicado" — expect iteration, not instant approval).
- [ ] Append `docs/DEVLOG.md` entry — the Claude Design mockup → Q&A → spec loop is worth recording (Rui's four feasibility questions and how each was resolved), not just the end result.
- [ ] Update `CHANGELOG.md`.
- [ ] `graphify update .` — still not installed on this machine, skip with a note, as every prior session.
- [ ] Update/resolve the `livros-horizontal-timeline-plan` memory (mark built, not just planned).
- [ ] Commit docs. **Do not merge** — Rui reviews live and gives the final go-ahead, same as every other piece of work on this page.
