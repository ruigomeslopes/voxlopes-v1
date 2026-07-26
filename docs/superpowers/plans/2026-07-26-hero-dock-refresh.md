# Hero copy/photo refresh + Dock world-colour & reliability fix — Implementation Plan

> **For agentic workers:** the `superpowers:subagent-driven-development` plugin is not installed on this machine (lost in the iCloud-recovery local-config wipe). Execute task-by-task with the same rigor manually: fresh `Agent` subagent per task writes the code + tests, a second `Agent` subagent reviews that task's diff before moving on, atomic Conventional Commit per task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply Rui's finalised hero copy + framed-photo decision to the index hero, and close both open Dock questions (per-world hover/active icon colour, and a real reliability bug in the hero/bottom-dock detection) — all in one branch, per Rui's call.

**Architecture:** No new primitives needed — reuse `<Spotlight>` (`src/components/ui/Spotlight.tsx`) for the photo halo and `CATEGORY_META` (`src/sanity/category.ts`) for world→accent mapping (already the single source of truth, used by `ArticleCard`/`WorldGateway`). The Dock reliability fix is a small pure-function change in the existing `dock-state.ts` module, already unit-tested in isolation from React. No schema/GROQ/seed changes.

**Tech Stack:** Next 16 (RSC + client components), Tailwind 4, next-intl (pt/en), Vitest, Playwright, `next/image`.

**Spec:** `docs/superpowers/specs/2026-07-26-hero-dock-refresh-design.md`

**Branch:** `feat/hero-dock-refresh` (created; spec committed).

---

## File structure

- `src/i18n/messages/pt.json`, `src/i18n/messages/en.json` — modify: `HomePage.kicker`/`headline`/`narrative.{p1,p2,p3}`, drop dead narrative-link content.
- `src/components/Home/Hero.tsx` — modify: drop `PremiumLink` + tag handlers, render 3 paragraphs, frame + centre the photo column, add dock bottom-clearance padding.
- `src/components/Home/HeroPhoto.tsx` — modify: framed `aspect-square` card wrapped in `<Spotlight>`.
- `src/app/(site)/[locale]/page.tsx` — modify: mobile `data-testid="mobile-photo"` section gets the same framed treatment.
- `src/app/globals.css` — modify: delete dead `.premium-link` rules.
- `src/components/Dock/dock-state.ts` — modify: add `computeHeroVisible`.
- `src/components/Dock/dock-state.test.ts` — modify: add boundary + regression cases.
- `src/components/Dock/useDockState.ts` — modify: wire `computeHeroVisible` into both the observer callback and the scroll handler.
- `src/components/Dock/dock-items.ts` — modify: tag the 4 world items with their `Category`.
- `src/components/Dock/DockBar.tsx`, `src/components/Dock/MobileDock.tsx` — modify: hover tint (world items only) + persistent active-world tint, read `usePathname()`.
- `tests/index.spec.ts` — modify: remove premium-link tests, keep/adjust photo + mobile-photo assertions.
- `tests/dock.spec.ts` — modify: add active-world-colour + no-overlap assertions; confirm existing scroll tests still pass unmodified.
- `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md` — modify: end-of-task.

---

## Task 1: Dock reliability fix (`computeHeroVisible`)

**Why first:** everything else (dock clearance, "no overlap on load") depends on the bottom-dock state reliably showing at `scrollY = 0`, regardless of hero content height. Foundational, isolated, lowest risk — good first task.

**Files:**
- Modify: `src/components/Dock/dock-state.ts`
- Modify: `src/components/Dock/dock-state.test.ts`
- Modify: `src/components/Dock/useDockState.ts`

- [ ] **Step 1.** Add `computeHeroVisible(scrollY: number, sentinelIntersecting: boolean): boolean` to `dock-state.ts` — returns `scrollY <= 0 || sentinelIntersecting`. Include the "why" comment from the spec (tall hero can push the sentinel below the fold at `scrollY=0` on short viewports).
- [ ] **Step 2.** Unit tests in `dock-state.test.ts`: `computeHeroVisible(0, false)` → `true`; `computeHeroVisible(0, true)` → `true`; `computeHeroVisible(1200, false)` → `false`; `computeHeroVisible(1200, true)` → `true` (still mid-hero if genuinely intersecting while scrolled, e.g. a very tall hero).
- [ ] **Step 3.** In `useDockState.ts`, replace the raw `entry.isIntersecting` assignment in the `IntersectionObserver` callback, and the implicit "still hero" carry-through in the scroll handler, with `computeHeroVisible(window.scrollY, entry.isIntersecting)` / `computeHeroVisible(y, <last known sentinel state>)` as appropriate — read the current implementation closely (`apply`/`onScroll`/observer closure) before wiring in, since `heroVisible` is currently a plain closure variable mutated from two call sites. Keep the "no sentinel on this page" branch (`heroVisible = false`, thematic pages) completely untouched.
- [ ] **Step 4.** Run `npx vitest run src/components/Dock` — green. Run `npx playwright test tests/dock.spec.ts` against a **fresh** server (kill any running `next`/`next-server` first) — all existing scroll-transition assertions must still pass unmodified (they scroll to `≥1200`, away from the changed boundary).
- [ ] **Step 5.** Commit: `fix(dock): make hero-state detection reliable regardless of viewport height`.

## Task 2: Hero copy + i18n

**Files:**
- Modify: `src/i18n/messages/pt.json`
- Modify: `src/i18n/messages/en.json`
- Modify: `src/components/Home/Hero.tsx`
- Modify: `tests/index.spec.ts`

- [ ] **Step 1.** In both message files' `HomePage`, rename `label`→`kicker`, replace `headline`'s value (`"Rui <em>Lopes</em>"` both locales — name doesn't translate), replace `narrative` (string) with the `narrative: {p1, p2, p3}` object per the spec's exact PT/EN copy. Leave `photoAlt`, `scrollHint`, `gatewayKicker`/`gatewayTitle`/`cardBlurb` untouched.
- [ ] **Step 2.** In `Hero.tsx`: delete `PremiumLink` + the `import {Link}` if it becomes unused; change `t('label')`→`t('kicker')`; keep `t.rich('headline', {em: ...})` (adjust the `em` renderer to add the accent colour alongside italic if the mockup calls for it — verify visually in Task 5, don't guess here); replace the single narrative `<p>` with three `<p>` elements rendering `t('narrative.p1')`/`.p2`/`.p3`, with normal paragraph spacing (e.g. `space-y-4` on a wrapping `<div>`, or margin between the three).
- [ ] **Step 3.** In `src/app/globals.css`, delete the now-dead `.premium-link` rules (`:140-179`ish — confirm exact range, it's the only consumer).
- [ ] **Step 4.** In `tests/index.spec.ts`, remove the two "premium link" tests. Keep the hero-photo-visible + mobile-photo tests (they still apply after Task 3's framing change — just re-verify wording doesn't reference full-bleed specifics).
- [ ] **Step 5.** `npx playwright test tests/index.spec.ts` (fresh server) green minus the removed tests; `npx tsc --noEmit` green (catches any stale i18n key references elsewhere — grep for `HomePage.label`/`t('label')` scoped to Home first, just in case).
- [ ] **Step 6.** Commit: `feat(home): apply finalised hero copy, drop inline premium links`.

## Task 3: Hero photo framing + dock clearance

**Files:**
- Modify: `src/components/Home/HeroPhoto.tsx`
- Modify: `src/components/Home/Hero.tsx`
- Modify: `src/app/(site)/[locale]/page.tsx`

- [ ] **Step 1.** `HeroPhoto.tsx`: wrap the `<Image>` in a `<Spotlight>` + a sized/rounded frame (`aspect-square rounded-2xl overflow-hidden` — confirm against the mockup whether it's exactly square or a hair off; adjust here if so). Keep `placeholder="blur"`, `priority`, `data-testid="hero-photo"`.
- [ ] **Step 2.** `Hero.tsx`: the right column stops being `size-full` full-bleed — becomes a flex column that centres the framed photo vertically (`md:items-center` or `md:self-center` so it aligns against the text block's vertical centre, not the viewport). Add explicit bottom padding/clearance on the root `<section>` (measure the actual rendered `DockBar` hero-variant height in the browser first, then pick a value with real margin — e.g. start from `pb-32` md+ and adjust after visual check) so the fixed `bottom-8` dock never overlaps either column regardless of content height.
- [ ] **Step 3.** `page.tsx`: apply the same framed + `<Spotlight>` treatment to the mobile `data-testid="mobile-photo"` section (drop the `h-[70vh]` full-bleed sizing in favour of a centred framed square, consistent with desktop).
- [ ] **Step 4.** Visually verify in a real browser (localhost, fresh `next dev`) at mobile/tablet/desktop: photo reads as a framed card with a visible orange halo, dock sits below with clear space on both sides on load (no scroll), and the halo doesn't clip against the frame's rounded corners.
- [ ] **Step 5.** Commit: `feat(home): frame the hero photo with a Spotlight halo, clear space for the bottom dock`.

## Task 4: Dock per-world icon colour

**Files:**
- Modify: `src/components/Dock/dock-items.ts`
- Modify: `src/components/Dock/DockBar.tsx`
- Modify: `src/components/Dock/MobileDock.tsx`
- Modify: `tests/dock.spec.ts`

- [ ] **Step 1.** In `dock-items.ts`, tag the 4 world items with a `category?: Category` field (`football`→`futebol`, `books`→`livros`, `travel`→`viagens`, `games`→`videojogos`) — import `Category` from `@/sanity/category`, don't hand-roll a parallel enum.
- [ ] **Step 2.** In `DockBar.tsx` (and mirrored in `MobileDock.tsx`): read `usePathname()` from `@/i18n/navigation` once per render; derive the active category by checking which `CATEGORY_META` segment the pathname starts with. For each item with a `category`: if it's the active one, render its icon with `style={{color: CATEGORY_META[category].accentVar}}` (persistent); otherwise keep `text-text-muted` but add a hover rule that switches to the same accent var on `:hover` (inline `onMouseEnter`/`onMouseLeave` color swap, or a CSS custom-property + Tailwind arbitrary-value hover class — follow whichever pattern is less invasive against the existing `MagnifyItem`/mouse-tracking code, read it first). Non-world items keep today's `text-text-muted hover:text-text` untouched.
- [ ] **Step 3.** Extend `tests/dock.spec.ts`: visiting `/livros` (or `/en/books`) shows the books icon with the amber accent colour applied (assert computed style, not just a class name, since colour comes from a CSS var); a non-world page (e.g. `/cv`) shows all icons neutral; hovering a world icon on a non-world page tints it, and un-hovering reverts it.
- [ ] **Step 4.** `npx playwright test tests/dock.spec.ts` (fresh server) green, including the new assertions and all pre-existing ones.
- [ ] **Step 5.** Commit: `feat(dock): tint world icons on hover, highlight the active world`.

## Task 5: Whole-branch gates + visual verification + review

Not a subagent task — orchestrator (main thread) does this directly.

- [ ] Kill any running `next`/`next-server`, `rm -rf .next`, fresh `npm run build` (SSG) green.
- [ ] Fresh `next dev`, full `npx playwright test` green (whole suite, not just the touched files — catches any cross-page Dock regression).
- [ ] `npx vitest run` green (whole suite).
- [ ] Visual pass in a real browser at mobile (<768), tablet (768–1024), desktop (>1024): hero copy/photo/halo, dock clearance with no overlap on load AND after scroll, per-world hover + active tint on at least 2 world pages + 1 non-world page.
- [ ] `/code-review` on the whole branch diff — fix anything Critical/Important before merge.

## Task 6: Docs + close-out

- [ ] Update `docs/STATUS.md` ("Next step" thread closes; note the reinstall-`superpowers`-plugin backlog item).
- [ ] Append `docs/DEVLOG.md` entry.
- [ ] Update `CHANGELOG.md`.
- [ ] `graphify update .` (docs changed).
- [ ] Commit docs; merge to `main` only once Rui has seen it live and approves.
