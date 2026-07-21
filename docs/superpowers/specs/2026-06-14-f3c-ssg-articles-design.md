# F3c — SSG of article pages (closes F3) — design

**Date:** 2026-06-14
**Phase:** F3 — CMS + publications (sub-project F3c, closes F3)
**Status:** Approved
**Spec refs:** F3a (`docs/superpowers/specs/2026-06-13-f3a-content-model-design.md`), F3b (`docs/superpowers/specs/2026-06-14-f3b-publications-grid-design.md`), ADR 002 (Sanity + Live Content API), ADR design-tokens

## Goal

Statically pre-render the article pages (best practice for a content site) while keeping the Live Content API for freshness, plus add the direct article-page E2E. Closes F3.

## Why SSG + Live (not either/or)

Static generation gives the best TTFB, SEO, and cost for read-heavy content; the Live API keeps those static pages fresh on the client without a rebuild. They compose: `generateStaticParams` pre-renders known articles at build, `sanityFetch` + `<SanityLive>` revalidate them live, and `dynamicParams: true` renders new (un-prerendered) articles on demand. The blocker is that the locale layout currently reads the accent from a cookie (`cookies()`), which forces every page dynamic — so this sub-project reverts accent persistence to a client-side script (the layout becomes static-capable again).

## Part 1 — Accent: cookie → client script (unblock SSG)

Revert the F3a-session accent-cookie change so the locale layout has no dynamic functions:

- `src/components/Settings/accent.ts` — back to localStorage: `ACCENT_STORAGE_KEY`, `readAccent()`, `writeAccent(accent)` (localStorage); keep `ACCENTS`, `Accent`, `DEFAULT_ACCENT`, `isAccent`, `applyAccent`. Remove the cookie helpers (`ACCENT_COOKIE`, `readAccentCookie`, `writeAccentCookie`).
- `src/components/Settings/accent.test.ts` — back to testing the localStorage helpers (the F2 form: a minimal `localStorage` stub + `readAccent`/`writeAccent`/`isAccent`).
- `src/components/Settings/AccentPicker.tsx` — use `readAccent`/`writeAccent` again (lazy init from `readAccent()`).
- `src/app/(site)/[locale]/layout.tsx` — remove the `cookies()` read and the `data-accent` server attribute; restore the inline pre-hydration `<script>` in `<head>` that reads `localStorage` and sets `document.documentElement.dataset.accent` before paint (no flash). The benign React inline-script warning is already suppressed by the `ThemeProvider` console filter.

Result: the layout uses no dynamic functions, so pages under it can be statically generated. The index returns to SSG; the accent restores client-side with no flash.

## Part 2 — SSG of article routes

### Slugs query
`ARTICLE_SLUGS` in `src/sanity/queries.ts`: published article slugs for a given category + locale:
```
*[_type == "article" && category == $category && language == $locale].slug.current
```

### `generateStaticParams` (token-gated, resilient) on each of the 4 article routes
Each `src/app/(site)/[locale]/{futebol,livros,viagens,videojogos}/[slug]/page.tsx` adds:
```tsx
export const dynamicParams = true;

export async function generateStaticParams({params}: {params: {locale: string}}) {
  if (!process.env.SANITY_API_READ_TOKEN) return []; // CI/no-token → all dynamic, build stays green
  const {data} = await sanityFetch({query: ARTICLE_SLUGS, params: {category: '<this>', locale: params.locale}});
  return ((data ?? []) as string[]).map((slug) => ({slug}));
}
```
- The token gate keeps the CI build (no token) green — `generateStaticParams` returns `[]`, nothing pre-renders, and `dynamicParams: true` renders on demand at runtime. On the Vercel build (token present in the Production/Preview env), it pre-renders the published articles.
- `dynamicParams: true` renders new/un-prerendered slugs on first request, then caches.
- The page keeps `sanityFetch` + the existing `notFound()` guard; `<SanityLive>` (in the layout) revalidates live.

The publications grid (`/publicacoes`) stays dynamic (it depends on `searchParams` + Live filtering). SSG applies to the article pages; the index returns to static after Part 1.

## Part 3 — Tests + verification

### Unit (Vitest)
The accent revert restores `accent.test.ts` (localStorage helpers: `isAccent`, `readAccent`, `writeAccent`). No new pure logic for SSG (`generateStaticParams` is integration, verified by build).

### E2E (Playwright) — direct article page (`tests/article.spec.ts`)
Against the seeded dataset:
- Open `/livros/uma-breve-historia-do-tempo` directly → `h1` title, theme badge (`category-badge`), metadata block (`theme-meta` with author/rating/status), Portable Text body (an `h2` + a paragraph), back-to-publications link.
- EN: `/en/books/a-brief-history-of-time` → renders in English.
- Mobile viewport: renders.
- A non-existent slug (`/livros/nao-existe`) → 404.

### Build / SSG verification
- `npm run build` **without** the token → article routes are dynamic (`ƒ`), build green (CI parity).
- `npm run build` **with** `SANITY_API_READ_TOKEN` (from `.env.local`) → article routes pre-render the seeded slugs (`●`/SSG). The index is `●` (static) again after Part 1.

### Visual / regression
- Confirm the index returned to SSG and the accent persists with no flash after the revert.
- Full gate (vitest, tsc, lint, E2E, build) green.

## Files (anticipated)
- Modify: `src/components/Settings/accent.ts`, `accent.test.ts`, `AccentPicker.tsx`; `src/app/(site)/[locale]/layout.tsx`.
- Modify: `src/sanity/queries.ts` (+ `ARTICLE_SLUGS`); the 4 `src/app/(site)/[locale]/{theme}/[slug]/page.tsx`.
- Create: `tests/article.spec.ts`.

## Consequences
- Article pages are static-first (edge speed + SEO) with live freshness; new content renders on demand without a rebuild.
- Accent persistence is client-side again (localStorage + pre-hydration script); the layout is static-capable; the index is SSG again.
- `SANITY_API_READ_TOKEN` is needed in the Vercel **build** env (Production + Preview) for SSG pre-rendering; without it everything still works dynamically (CI parity).
- Closes F3: ROADMAP F3 fully checked; the "Rui publishes a bilingual article and sees it live" goal is met (Live API).
- F6 backlog unchanged (SEO audit, sitemap, analytics).
