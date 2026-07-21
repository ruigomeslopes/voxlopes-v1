# Index page — design

**Date:** 2026-06-13
**Phase:** F2 — Global components + Index (final task)
**Status:** Approved
**Spec refs:** `_reference/PRD/03_Paginas/1_Index/estrutura-index.md`, `_reference/demos/index.html`, design tokens (`docs/superpowers/specs/2026-06-12-design-tokens-design.md`), ADR 003 (localized pathnames)

## Goal

Replace the TEMP placeholder index with the real hero: a 50/50 split (narrative + photo) with premium animated semantic links to the thematic pages, the real stadium photo, and a scroll affordance. Faithful to the demo, built on the project's locked design system.

## Scope

In scope: the hero (split desktop/tablet, stacked mobile), the mobile-only photo section, premium link styling, the scroll affordance (down hint + back-to-top), the one-off HEIC→WebP conversion of the hero photo, rewritten `HomePage` i18n, unit + E2E tests.

Out of scope: any "recent publications" feed below the hero (that is F3, CMS). On desktop the index is a single screen; the dock stays in its hero state until F3 adds content below. The full HEIC→WebP image pipeline with batch EXIF auto-orient is F6 — here we convert just this one photo.

## Architecture

```
HomePage (page.tsx, server)            // sets locale, renders Hero + MobilePhotoSection + ScrollAffordance
 └─ Hero (server component)
     ├─ HeroNarrative                  // label + Fraunces headline + paragraph with premium links
     ├─ HeroPhoto (md+ only)           // next/image, object-cover, right half
     └─ #hero-sentinel                 // end-of-hero marker (Dock scroll switch)
 └─ MobilePhotoSection (md:hidden)     // the photo as the section right after the hero on mobile
 └─ ScrollAffordance ('use client')    // down hint (occasional-bounce) / back-to-top, gated on scrollability

public/rui-stadium.webp                // converted from _reference/imagens/IMG_4068.HEIC
src/components/Home/Hero.tsx, HeroPhoto.tsx, ScrollAffordance.tsx, scroll-affordance.ts (+ .test.ts)
src/app/(site)/[locale]/globals.css    // .premium-link + occasional-bounce keyframe
```

- **Hero**: `md+` is a 50/50 horizontal split — left `HeroNarrative`, right `HeroPhoto` (`object-cover h-full`). Mobile drops the split: narrative only, anchored lower-left; the photo moves to `MobilePhotoSection` immediately after.
- **Fonts**: title uses **Fraunces** (`--font-fraunces`, already loaded via next/font) — NOT the demo's Libre Caslon. Body uses Inter (`--font-inter`). Locked design system; no new fonts.
- **ScrollAffordance** is the only client component (reads scroll). It renders nothing when the page is not scrollable, so on the desktop hero-only layout there is no misleading down-arrow; on mobile (photo section below) the hint shows and a back-to-top appears once scrolled past the hero.
- `#hero-sentinel` stays at the end of the hero so the Dock switches to its scrolled state (relevant on mobile now, on all sizes once F3 adds content).

## Photo

- Source: `_reference/imagens/IMG_4068.HEIC` (4032×3024, EXIF-rotated to portrait; subject is Rui in the Emirates stadium). Browsers cannot render HEIC.
- One-off conversion: `magick _reference/imagens/IMG_4068.HEIC -auto-orient -resize 1600x1600 -quality 82 public/rui-stadium.webp`. `-auto-orient` bakes the rotation (yields ~1200×1600 portrait); confirm the output is under ~300 KB.
- Served via `next/image` with a local import (intrinsic width/height → no layout shift), `priority` (it is the hero LCP), `object-cover`, and a localized `alt` (`HomePage.photoAlt`).

## Content & i18n (rich text)

The `HomePage` namespace is rewritten (the old `title`/`intro`/`tokensLink` keys are removed — no dead keys). New keys:

- `label` — "Rui Lopes" (rendered uppercase, tracked, small Fraunces).
- `headline` — rich, one italic segment via `t.rich('headline', {em: (c) => <em>{c}</em>})`.
  - PT: `Reflexões sobre uma vida <em>culturada</em>.`
  - EN: `Reflections on a <em>Culturated</em> Life.`
- `narrative` — rich, with inline premium links via `t.rich`, each tag rendered as a next-intl `Link` to a thematic pathname:
  - PT: `Movo-me por capturar os momentos mais luminosos e transformá-los em palavras. É aqui que podes <pubs>ler tudo sobre eles</pubs>. Dos <books>livros</books> ao deslumbrante <games>mundo dos videojogos</games>, passando pelas minhas <travel>experiências de viagem</travel> e pelas minhas <football>opiniões sobre futebol</football>.`
  - EN: `I'm driven by capturing the brightest moments and putting them into words. This is where you can <pubs>read all about it</pubs>. From <books>books</books> to the astonishing <games>video game world</games>, through my <travel>traveling experiences</travel> and my <football>views on football</football>.`
  - Tag → pathname: `pubs`→`/publicacoes`, `books`→`/livros`, `games`→`/videojogos`, `travel`→`/viagens`, `football`→`/futebol` (next-intl resolves the localized external path per ADR 003).
- `photoAlt` — PT: `Rui Lopes no estádio Emirates` / EN: `Rui Lopes at the Emirates stadium`.
- `backToTop`, `scrollHint` — aria-labels for the scroll affordance.

### Premium link style (`.premium-link` in globals.css)
- Color `var(--accent)`, `font-weight: 600`, no default underline.
- `::after`: a 2px bar, `width:100%`, `transform: scaleX(0)`, `transform-origin: right`; on `:hover`/`:focus-visible` → `scaleX(1)` with `transform-origin: left` (expands right→left, matching the demo).
- `@media (prefers-reduced-motion: reduce)`: no transition; show a static underline instead.
- `:focus-visible` ring for keyboard users.

## ScrollAffordance

- Pure helper `scrollAffordanceState({scrollY, viewportH, docH}): 'hint' | 'back-to-top' | 'none'`:
  - not scrollable (`docH <= viewportH + threshold`) → `'none'`.
  - scrollable and near the top (`scrollY < viewportH / 2`) → `'hint'`.
  - scrolled past roughly the hero (`scrollY >= viewportH / 2`) → `'back-to-top'`.
- Component (`'use client'`): a scroll+resize listener (with cleanup) updates state via the helper. `reduced` from a lazy `useState` (project pattern; no setState-in-effect).
  - `'hint'`: a centered `ArrowDown` (lucide) with the `occasional-bounce` animation (keyframe in globals.css), `bottom-12`. Mobile uses a single centered arrow (the spec left mobile "[A definir]" — decided: one centered arrow).
  - `'back-to-top'`: a fixed `bottom-8 right-8` button, fade-in, `ArrowUp`, `window.scrollTo({top: 0, behavior: reduced ? 'auto' : 'smooth'})`, `focus-visible` ring, localized `aria-label`.

## Testing

### Unit (Vitest)
`scroll-affordance.test.ts`: `'none'` when not scrollable; `'hint'` when scrollable at top; `'back-to-top'` past mid-hero; boundary at `viewportH/2`.

### E2E (Playwright)
- Desktop (1280): hero visible, headline text present, photo present in the right half (`HeroPhoto` testid), no scroll hint (page not scrollable). Clicking the `books` premium link navigates to `/livros`; in EN it navigates to `/books`.
- Mobile (375): dock is `mobile-hero`; the hero shows no photo; `MobilePhotoSection` (testid) is present below; scrolling reveals the back-to-top button which returns to top on click.
- Premium links carry the correct localized `href`.

### Visual verification
Hero at mobile (<768), tablet (768–1024), desktop (>1024): 50/50 split, photo `object-cover` undistorted, light + dark, animated underline on links, reduced-motion (no bounce/smooth-scroll).

## Files (anticipated)

- `src/app/(site)/[locale]/page.tsx` — rewrite: render Hero + MobilePhotoSection + ScrollAffordance; drop the placeholder.
- `src/components/Home/Hero.tsx`, `HeroPhoto.tsx`, `ScrollAffordance.tsx`, `scroll-affordance.ts` (+ `scroll-affordance.test.ts`).
- `src/app/(site)/[locale]/globals.css` — `.premium-link` + `occasional-bounce`.
- `src/i18n/messages/pt.json`, `en.json` — rewritten `HomePage` namespace.
- `public/rui-stadium.webp` — converted photo.
- `tests/index.spec.ts` — E2E.

## Consequences

- Removes the TEMP placeholder; `#hero-sentinel` stays.
- First real image asset in `public/`; establishes the convert-then-`next/image` approach the F6 pipeline will generalize.
- Desktop index is intentionally a single screen until F3 adds content below the hero; the scroll affordance is built to light up automatically when that content arrives.
- The `HomePage` i18n keys change shape — any other reference to the old keys (there are none outside `page.tsx`) must be updated.
