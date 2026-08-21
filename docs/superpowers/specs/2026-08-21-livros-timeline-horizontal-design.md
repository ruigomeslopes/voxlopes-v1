# Livros reading timeline — horizontal redesign

**Date:** 2026-08-21
**Phase:** post-F7 polish (F7.4 shipped the current `BookTimeline`; this is a visual/interaction rebuild of that same section, not a new one)
**Branch:** `feat/livros-lamp-scene`
**Scope:** Replace `BookTimeline.tsx`'s plain vertical list (section 4, "Diário de leitura") with a horizontal scroll-snap timeline, co-designed live with a separate "Claude Design" conversation and refined here across several rounds of Rui's own questions.

## Context

At Rui's current 23 read books, the existing vertical list (one row per book, grouped by year) stretches for a large fraction of the whole page's scroll length — confirmed visually via a real full-page screenshot taken during a cohesion review of sections 1-3 earlier this session, not just described. Rui called it "cansativa e feia" and flagged it will only get longer as he adds books — a structural problem (unbounded vertical growth), not a decoration problem.

Several vertical alternatives were discussed (a bedside-table drawer that opens per year, a denser grid) and set aside once Rui asked directly whether a **horizontal** scrollable timeline was possible — judged the strongest fit because it solves the length problem structurally: a horizontal strip only ever shows a viewport-width slice, however many books exist, rather than growing forever.

Rui then brought a mockup from his "Claude Design" conversation (screenshot, reproduced in decisions below) and asked four direct feasibility questions, each answered and confirmed in this conversation before writing this spec:

1. **Hover reveal content** — title + rating already agreed; asked whether to add the finished-reading date, and whether a started-reading date makes more sense. Checked `bookMeta` schema directly: only `finishedDate` exists, no started-date field, and reconstructing one retroactively for already-read books (some going back years) isn't realistic. **Decision: finishedDate only, no new field.**
2. **Scroll direction** — drag/scroll right = older (matches "2026 as starting point, newest→oldest"), left = back to recent, timeline entirely horizontal (no internal vertical scroll). Confirmed viable — this is standard `overflow-x` behaviour; touch/trackpad already do this natively, only a mouse-only desktop user needs an explicit affordance.
3. **Spine width varies by page count** — Rui wants fixed spine *length* (height, since these are vertical spines) but variable *thickness* (width) scaled to `bookMeta.pages`, "um pormenor fantástico" reinforcing the physical-bookshelf metaphor. Confirmed feasible (`pages` already fetched, already used for `pagesRead`) — the real risk is unclamped scaling producing absurd widths at the extremes (an 80-page vs. 900-page book), so width must be clamped to a sane min/max range, not scaled linearly and unbounded.
4. **Spine colour** — confirmed we have no real spine photography (only front-cover art), so illustrated/fictional spines are the only option, consistent with `LampHero`'s existing `Spine` sub-component. Rui's own follow-up concern: repeated/clashing colours across 23 books, and — after an initial proposal of a small fixed palette (8-10 colours) — he explicitly asked for **no repeats at all**, which a small fixed palette mathematically cannot guarantee once book count exceeds palette size. Resolved by generating each book's colour **procedurally** (deterministic hash → a bounded warm hue/lightness range) rather than picking from a short list, which has effectively unlimited distinct outputs while staying in the same moody amber/wood/jewel-tone family as the rest of the page.

Rui's own words on the mockup: "Gostei mesmo deste design." Closing instruction: "avança para a especificação e vamos ver afinando depois conforme no que me mostrares aplicado" — build against this spec, expect live refinement rounds against the real running page, same pattern as every other section on this page.

## Locked decisions

1. **Not a `<Carousel>` variant.** The existing `<Carousel>` primitive (`src/components/ui/Carousel.tsx`, used by Golden Shelf-style favourites elsewhere) is built around a fundamentally different interaction: one centred/"lit" item at a time, scroll-snap-center, neighbours dimmed, dot pagination. This timeline needs the opposite — many books visible at once, free horizontal scroll, no per-item "spotlight" dimming. Build a new, simpler scroll container instead of forcing this into `Carousel`'s model.
2. **Order: newest → oldest, reusing `groupByYear` as-is.** `src/lib/groupByYear.ts` already groups by year descending (newest first) from `finishedDate ?? publishedAt` — exactly the order Rui wants, with 2026 (or whatever the latest year is) first. No changes needed to that helper; the new component consumes its output left-to-right.
3. **Year marker: a "HUD post"** — big `font-mono-hud` year number (e.g. "2025") with a smaller "`N LIVROS`" count beneath it, identical styling at every year boundary (same size, weight, colour, spacing) so it reads as one repeating, unmistakable landmark rather than each year looking different. Connects down to the glowing rod via a short vertical line ending in a bright dot — matches the shared mockup exactly.
4. **Books hang from a glowing horizontal rod** — reuse `ReadingLedger.tsx`'s existing rod technique verbatim (a blurred glow `div` layer + a crisp bright-line `div` on top, both `color-mix(in srgb, var(--accent-livros) …)`), stretched to run the full scrollable width. This is the deliberate visual echo Rui asked for between section 2 and section 4.
5. **Spine height fixed, width variable by `pages`, clamped.** All spines share one height. Width is `pages` mapped through a clamped scale (e.g. roughly 64–140px — exact bounds tuned live against the real data spread, not hand-picked blind) so a very short or very long book stays proportionate without unbalancing the row.
6. **Spine colour: deterministic + procedural, not a fixed palette.** A pure function takes a stable per-book seed (slug) and produces an HSL colour: hash → hue within a bounded warm range (ambers/browns/wines/deep teals/navy — matching the mockup and the page's existing wood/amber material language, explicitly excluding cool neon or pastel hues that would clash with Nocturno), fixed saturation/lightness band tuned for the same near-black-text contrast requirement already solved for `ReadingLedger`'s pennants. Same book → same colour, always (pure function of slug, not random per render). Additionally, when assigning colours across the ordered list, skip/re-roll if the freshly generated colour is within a hue-distance threshold of the immediately preceding spine's colour (Rui's explicit ask: "nunca repetir a cor do livro anterior na fila") — a small deterministic tie-break, not a second source of randomness.
7. **Title text auto-fits the spine.** Since spine height is fixed but title lengths vary hugely ("Mrs Dalloway" vs. "O Homem que Morreu Duas Vezes"), the vertical title text's font-size scales down as title length grows (bounded to a legible minimum), with an ellipsis truncation fallback only if a title still doesn't fit at the minimum size. Matches how a real book spine handles a long title in smaller print.
8. **Hover/focus reveal: title + star rating + finished-reading date** — reusing the exact dark-reveal technique already shipped for `GoldenShelf`'s author-hover this session: `opacity-0` → `group-hover:opacity-100`/`group-focus-visible:opacity-100`, `motion-reduce:transition-none`, the visual overlay marked `aria-hidden` while the interactive wrapper carries an `aria-label` with the same content (title + rating + date) so screen-reader users get it on focus without double-announcement. `finishedDate` formatted via `useFormatter().dateTime(...)` (the existing next-intl pattern used in `ArticleCard`/`ArticleHero`), not a hand-rolled formatter.
9. **Scroll interaction: native touch/trackpad + an explicit drag-to-scroll handler for mouse-only desktop.** Touch and trackpad panning already work for free via `overflow-x-auto`; a `pointerdown`/`pointermove`/`pointerup` handler translates horizontal mouse drag into `scrollLeft` changes for users without a trackpad, with a small movement threshold before a drag is recognised (so a genuine click on a spine — which still navigates to `/livros/[slug]`, same as today's list — isn't swallowed as an accidental micro-drag). Arrow-key support (Left/Right moves focus/scroll by one spine) for keyboard users, since this replaces a keyboard-navigable list.
10. **No new Sanity schema.** `finishedDate`, `pages`, `rating`, `author`, `coverImage` all already exist and are already fetched by `READ_TIMELINE_QUERY`. This is a pure presentation-layer rebuild.

## Design

### New pure helpers, `src/components/Livros/livros.ts` (unit-tested)
- `spineWidth(pages: number | undefined, {min, max}: {min: number; max: number}): number` — clamps a pages→width scale; undefined/0 pages falls back to a sane default width (not 0 or NaN).
- `spineColor(seed: string): string` (or returns an HSL triple/CSS string) — deterministic hash of `seed` (the book's slug) into a bounded warm hue/lightness range; pure, same input → same output always.
- `assignSpineColors(books: BookCard[]): Map<string, string>` (or returns an array parallel to input) — calls `spineColor` per book in order, applying the "don't repeat the immediately preceding colour" tie-break deterministically (e.g. re-hash with a salt, or nudge the hue by a fixed step, if it collides with the previous entry) — kept as a separate function from `spineColor` so the "same book, same base colour" guarantee and the "neighbour tie-break" rule are independently testable.
- Reuse `groupByYear` unmodified for the year grouping.

### `src/components/Livros/ReadingTimeline.tsx` (new, replaces `BookTimeline.tsx`)
- `'use client'` — needs the drag-to-scroll pointer handler and per-spine hover/focus state.
- Renders the glowing rod (reused `ReadingLedger` rod markup/technique) spanning the scrollable track, with year-post markers (decision 3) inserted inline at each year boundary from `groupByYear`'s output, and book spines (decision 5-8) hanging beneath the rod between markers.
- Each spine is a `<Link href={{pathname: '/livros/[slug]', params: {slug: b.slug}}}>` (same navigation contract as today's `timeline-card`), sized via `spineWidth`, coloured via `assignSpineColors`, vertical title text auto-fit per decision 7, hover/focus reveal per decision 8.
- `data-testid="reading-timeline"` on the root (replacing `book-timeline`), `data-testid="timeline-spine"` per book (replacing `timeline-card`), `data-testid="timeline-year-marker"` per year post — new testids since this is a structurally different component, not a restyle of the same DOM.
- Empty state (`emptyLabel`) unchanged in spirit — same prop contract as today's `BookTimeline`, just renders in the new shell.

### `LivrosPage.tsx`
- Swap `BookTimeline` import/usage for `ReadingTimeline`, same `books`/`emptyLabel` props (plus whatever new label props decision 8's date format needs — no new Sanity data, but likely a small new i18n string, e.g. a "finished" label if the date isn't self-explanatory alone — confirm live against the real rendered hover before deciding if a label is even needed).

### i18n
- `timelineTitle`/`emptyTimeline` keys stay (heading copy unchanged — this is a visual/interaction rebuild, not a content rewrite, matching how the LampHero and ReadingLedger rebuilds kept their existing heading strings).
- Add whatever minimal new key the hover reveal needs for the date (exact copy decided live, not invented here).

## Testing

- Unit tests (`livros.test.ts`): `spineWidth` clamping at both extremes + a mid-range value; `spineColor` determinism (same seed → same output across calls) and a basic distinctness check over a realistic sample; `assignSpineColors`'s neighbour tie-break (two adjacent books whose raw hashes would collide are forced apart).
- `tests/livros.spec.ts`: replace the current vertical-list assertions (`book-timeline`, `timeline-card`) with the new contract — timeline renders, year markers present and correctly ordered newest-first, a spine navigates to its book page (existing navigation behaviour preserved), hover/focus reveals the expected content, keyboard Left/Right moves through spines.
- `npx vitest run`, `npx tsc --noEmit`, fresh `npx playwright test` — same known pre-existing content-drift failures (`article.spec.ts`, `livros.spec.ts` wishlist-grid while 0 wishlist content exists) expected and unrelated.
- Visual verification live on `localhost`, mobile/tablet/desktop, both themes — this component is CSS-and-interaction-heavy (drag-to-scroll, auto-fit text, procedural colour), the same "iterate live, don't reason about it blind" approach every other section of this page has used.

## Out of scope

- A "started reading" date (decision 1) — no new schema field, no retroactive data entry.
- Clicking a favourite-book title to jump to its review (raised by Rui earlier this session as a future idea) — explicitly deferred until reviews exist, unrelated to this component.
- The `ReadingLedger` "Desejados" stat replacement — a separate, still-undecided item, untouched here.
- Any other section of `/livros` (LampHero, ReadingLedger, GoldenShelf, Wishlist, CoverWall, NextChapterCTA) or any other thematic page.
- A bespoke light-mode pass beyond token-driven adaptation — same deferred-unless-flagged treatment as every other section on this page (light mode has never been rendered/checked live for this page yet).

## Success criteria

- Section 4 reads as a horizontal, scrollable timeline of book spines hanging from a glowing rod, matching the shared mockup's core language (year posts, rod, coloured spines).
- 2026 (or the latest year) is the leftmost/starting point; scrolling right moves further into the past.
- Every year post is visually identical to every other, unmistakably marking a year boundary.
- Spine width visibly varies with page count, within a bounded, never-unbalancing range.
- No two books share the exact same spine colour by coincidence of a small palette; the same book always gets the same colour; adjacent spines never share a colour.
- Every title is fully legible on its spine regardless of length.
- Hovering or keyboard-focusing a spine reveals title + rating + finished date; a mouse-only desktop user can drag the strip; touch/trackpad users can pan it natively; keyboard users can move through it with arrow keys; clicking a spine still navigates to that book's page.
- Existing E2E/unit gates green (updated for the new testids/contract), visually verified at mobile/tablet/desktop.
