# F3b — Publications Grid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/publicacoes` grid of articles — chronological, with a thematic filter bar (Geral + 4) and per-theme sub-filters, all driven by URL search params and rendered server-side.

**Architecture:** Server component reads `searchParams` → validates via a pure `parseFilters` → `sanityFetch(ARTICLES_LIST)`. Filters are next-intl `Link`s that set `?categoria=&estado=`; the grid streams inside `<Suspense>`. Reuses the F3a content model + the `status`/`subtype` enums.

**Tech Stack:** Next 16 App Router (server components, `searchParams`, `Suspense`), React 19, next-intl 4 (`Link`, `useSearchParams`), next-sanity Live API, next/image, Tailwind 4. Tests: Vitest (pure) + Playwright E2E against the seeded dataset.

**Spec:** `docs/superpowers/specs/2026-06-14-f3b-publications-grid-design.md`

---

## File Structure

- `src/sanity/filters.ts` — `SUB_FILTERS` map + pure `parseFilters` (+ `filters.test.ts`).
- `src/sanity/queries.ts` — add `ARTICLES_LIST`.
- `src/components/Publications/ArticleCard.tsx` — one card (server).
- `src/components/Publications/ThemeFilterBar.tsx` — Geral + 4 theme links (client).
- `src/components/Publications/SubFilterChips.tsx` — active theme's sub-filter chips (client).
- `src/components/Publications/PublicationsGrid.tsx` — server: fetch + render the grid (the part inside `<Suspense>`).
- `src/app/(site)/[locale]/publicacoes/page.tsx` — server: compose filters + grid.
- `src/i18n/messages/pt.json`, `en.json` — `Publications` namespace.
- `tests/publications.spec.ts` — E2E.

Conventions: single-quote imports, server components by default (`'use client'` only for the two filter components that read `useSearchParams`), design tokens in Tailwind, `data-testid` on testable nodes. The typed-pathname href cast pattern in this repo is `as never` (see `DockBar.tsx`, `Hero.tsx`).

---

## Task 1: Filter logic (pure, TDD)

**Files:** `src/sanity/filters.ts`, `src/sanity/filters.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/sanity/filters.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {SUB_FILTERS, parseFilters} from './filters';
import {CATEGORIES} from './category';

describe('SUB_FILTERS', () => {
  test('has an entry with values + labelNs for every category', () => {
    for (const c of CATEGORIES) {
      expect(SUB_FILTERS[c].values.length).toBeGreaterThan(0);
      expect(typeof SUB_FILTERS[c].labelNs).toBe('string');
    }
  });
});

describe('parseFilters', () => {
  test('no params → Geral (empty)', () => {
    expect(parseFilters({})).toEqual({});
  });
  test('valid category', () => {
    expect(parseFilters({categoria: 'livros'})).toEqual({category: 'livros'});
  });
  test('valid category + valid status', () => {
    expect(parseFilters({categoria: 'livros', estado: 'read'})).toEqual({
      category: 'livros',
      status: 'read'
    });
  });
  test('invalid category → Geral', () => {
    expect(parseFilters({categoria: 'musica', estado: 'read'})).toEqual({});
  });
  test('status without category → ignored', () => {
    expect(parseFilters({estado: 'read'})).toEqual({});
  });
  test('cross-theme status → ignored, category kept', () => {
    expect(parseFilters({categoria: 'livros', estado: 'playing'})).toEqual({
      category: 'livros'
    });
  });
});
```

- [ ] **Step 2: Run, verify FAIL**

Run: `npx vitest run src/sanity/filters.test.ts`
Expected: FAIL — cannot resolve `./filters`.

- [ ] **Step 3: Implement**

Create `src/sanity/filters.ts`:
```ts
import {CATEGORIES, isValidCategory, type Category} from './category';

// Per-theme sub-filter: the allowed values (the F3a status/subtype enums) and the
// i18n label namespace under `Article` (reuses the existing status/subtype keys).
export const SUB_FILTERS: Record<Category, {labelNs: string; values: readonly string[]}> = {
  livros: {labelNs: 'bookStatus', values: ['reading', 'read', 'wishlist']},
  videojogos: {labelNs: 'gameStatus', values: ['playing', 'finished', 'backlog']},
  viagens: {labelNs: 'travelStatus', values: ['done', 'wishlist']},
  futebol: {labelNs: 'footballSubtype', values: ['analysis', 'club', 'live']}
};

export type Filters = {category?: Category; status?: string};

export function parseFilters(params: {categoria?: string; estado?: string}): Filters {
  if (!isValidCategory(params.categoria)) return {};
  const category = params.categoria;
  const allowed = SUB_FILTERS[category].values;
  if (params.estado && allowed.includes(params.estado)) {
    return {category, status: params.estado};
  }
  return {category};
}

export {CATEGORIES};
```

- [ ] **Step 4: Run, verify PASS**

Run: `npx vitest run src/sanity/filters.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/sanity/filters.ts src/sanity/filters.test.ts
git commit -m "feat: add publications filter logic"
```

---

## Task 2: GROQ list query

**Files:** `src/sanity/queries.ts`

- [ ] **Step 1: Append `ARTICLES_LIST` to `src/sanity/queries.ts`**

Add (keep the existing `ARTICLE_BY_SLUG`):
```ts
// Article cards for the grid, filtered by locale + optional category + optional
// sub-filter status. category/status are null when absent (no filter).
export const ARTICLES_LIST = defineQuery(`
  *[_type == "article" && language == $locale
    && ($category == null || category == $category)
    && ($status == null || (
         (category == "livros" && bookMeta.status == $status) ||
         (category == "videojogos" && gameMeta.status == $status) ||
         (category == "viagens" && travelMeta.status == $status) ||
         (category == "futebol" && footballMeta.subtype == $status)
       ))
  ] | order(publishedAt desc){
    _id, title, "slug": slug.current, excerpt, category, publishedAt, coverImage,
    "bookRating": bookMeta.rating
  }
`);
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors.
```bash
git add src/sanity/queries.ts
git commit -m "feat: add articles list GROQ query"
```

---

## Task 3: i18n `Publications` namespace

**Files:** `src/i18n/messages/pt.json`, `src/i18n/messages/en.json`

- [ ] **Step 1: Add `Publications` to `pt.json`** (top-level sibling)
```json
  "Publications": {
    "title": "Publicações",
    "all": "Geral",
    "empty": "Sem publicações neste filtro.",
    "filterLabel": "Filtrar por tema",
    "subFilterLabel": "Filtrar por estado"
  }
```

- [ ] **Step 2: Add `Publications` to `en.json`**
```json
  "Publications": {
    "title": "Publications",
    "all": "All",
    "empty": "No publications for this filter.",
    "filterLabel": "Filter by theme",
    "subFilterLabel": "Filter by status"
  }
```

- [ ] **Step 3: Verify JSON valid**

Run: `node -e "JSON.parse(require('fs').readFileSync('src/i18n/messages/pt.json'));JSON.parse(require('fs').readFileSync('src/i18n/messages/en.json'));console.log('ok')"`
Expected: `ok`

- [ ] **Step 4: Commit**

```bash
git add src/i18n/messages/pt.json src/i18n/messages/en.json
git commit -m "feat: add Publications i18n namespace"
```

---

## Task 4: ArticleCard

**Files:** `src/components/Publications/ArticleCard.tsx`

- [ ] **Step 1: Create the card**

```tsx
import Image from 'next/image';
import {useFormatter, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import {CATEGORY_META, type Category} from '@/sanity/category';

type Props = {
  article: {
    title: string;
    slug: string;
    excerpt?: string;
    category: Category;
    publishedAt: string;
    coverImage?: {alt?: string};
    bookRating?: number;
  };
};

export function ArticleCard({article}: Props) {
  const t = useTranslations('Dock');
  const format = useFormatter();
  const meta = CATEGORY_META[article.category];

  return (
    <Link
      href={{pathname: `/${meta.segment}/[slug]`, params: {slug: article.slug}} as never}
      data-testid="article-card"
      data-category={article.category}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface/60 transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
        {article.coverImage ? (
          <Image
            src={urlFor(article.coverImage).width(800).fit('max').auto('format').url()}
            alt={article.coverImage.alt ?? ''}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span
            className="rounded-full px-2 py-0.5 text-xs font-semibold text-on-accent"
            style={{backgroundColor: meta.accentVar}}
          >
            {t(meta.labelKey)}
          </span>
          {article.category === 'livros' && typeof article.bookRating === 'number' && (
            <span aria-label={`${article.bookRating}/5`} className="text-xs text-text-muted">
              {'★'.repeat(article.bookRating)}{'☆'.repeat(5 - article.bookRating)}
            </span>
          )}
        </div>
        <h2 className="font-display text-lg leading-snug text-text">{article.title}</h2>
        {article.excerpt && (
          <p className="line-clamp-2 text-sm text-text-muted">{article.excerpt}</p>
        )}
        <time className="mt-auto pt-2 text-xs text-text-muted" dateTime={article.publishedAt}>
          {format.dateTime(new Date(article.publishedAt), {year: 'numeric', month: 'short', day: 'numeric'})}
        </time>
      </div>
    </Link>
  );
}
```

> The `href` uses the localized dynamic pathname (`/livros/[slug]` etc.) with `params`; `as never` matches the repo's typed-route cast. next-intl localizes it (EN → `/en/books/<slug>`).

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors.
```bash
git add src/components/Publications/ArticleCard.tsx
git commit -m "feat: add publications article card"
```

---

## Task 5: ThemeFilterBar

**Files:** `src/components/Publications/ThemeFilterBar.tsx`

- [ ] **Step 1: Create the bar**

```tsx
'use client';

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {CATEGORIES, CATEGORY_META} from '@/sanity/category';

export function ThemeFilterBar() {
  const t = useTranslations();
  const params = useSearchParams();
  const active = params.get('categoria');

  const base =
    'flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <nav
      aria-label={t('Publications.filterLabel')}
      className="flex gap-2 overflow-x-auto pb-1"
    >
      <Link
        href={{pathname: '/publicacoes'}}
        data-testid="filter-all"
        aria-current={!active ? 'page' : undefined}
        className={[base, !active ? 'border-accent bg-accent/10 text-text' : 'border-border text-text-muted hover:text-text'].join(' ')}
      >
        {t('Publications.all')}
      </Link>
      {CATEGORIES.map((id) => {
        const Icon = undefined; // icons optional; label-only keeps it simple
        void Icon;
        const isActive = active === id;
        return (
          <Link
            key={id}
            href={{pathname: '/publicacoes', query: {categoria: id}}}
            data-testid={`filter-${id}`}
            aria-current={isActive ? 'page' : undefined}
            className={[base, isActive ? 'border-accent bg-accent/10 text-text' : 'border-border text-text-muted hover:text-text'].join(' ')}
            style={isActive ? {borderColor: CATEGORY_META[id].accentVar} : undefined}
          >
            {t(`Dock.${CATEGORY_META[id].labelKey}`)}
          </Link>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors. (If lint flags the `Icon`/`void Icon` placeholder, remove both lines — they're only a note that icons are optional.)
```bash
git add src/components/Publications/ThemeFilterBar.tsx
git commit -m "feat: add publications theme filter bar"
```

---

## Task 6: SubFilterChips

**Files:** `src/components/Publications/SubFilterChips.tsx`

- [ ] **Step 1: Create the chips**

```tsx
'use client';

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {SUB_FILTERS} from '@/sanity/filters';
import type {Category} from '@/sanity/category';

export function SubFilterChips({category}: {category: Category}) {
  const t = useTranslations();
  const params = useSearchParams();
  const active = params.get('estado');
  const {labelNs, values} = SUB_FILTERS[category];

  const base =
    'shrink-0 rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <div
      aria-label={t('Publications.subFilterLabel')}
      role="group"
      className="flex gap-2 overflow-x-auto pb-1"
    >
      {values.map((value) => {
        const isActive = active === value;
        return (
          <Link
            key={value}
            href={{pathname: '/publicacoes', query: {categoria: category, estado: value}}}
            data-testid={`subfilter-${value}`}
            aria-current={isActive ? 'page' : undefined}
            className={[base, isActive ? 'border-accent bg-accent/10 text-text' : 'border-border text-text-muted hover:text-text'].join(' ')}
          >
            {t(`Article.${labelNs}.${value}`)}
          </Link>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors.
```bash
git add src/components/Publications/SubFilterChips.tsx
git commit -m "feat: add publications sub-filter chips"
```

---

## Task 7: PublicationsGrid + page

**Files:** `src/components/Publications/PublicationsGrid.tsx`, `src/app/(site)/[locale]/publicacoes/page.tsx`

- [ ] **Step 1: Create `PublicationsGrid.tsx`** (server: fetch + render)

```tsx
import {getTranslations} from 'next-intl/server';
import {sanityFetch} from '@/sanity/live';
import {ARTICLES_LIST} from '@/sanity/queries';
import type {Filters} from '@/sanity/filters';
import {ArticleCard} from './ArticleCard';

export async function PublicationsGrid({locale, filters}: {locale: string; filters: Filters}) {
  const {data} = await sanityFetch({
    query: ARTICLES_LIST,
    params: {locale, category: filters.category ?? null, status: filters.status ?? null}
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const articles = (data ?? []) as any[];
  const t = await getTranslations('Publications');

  if (articles.length === 0) {
    return <p data-testid="publications-empty" className="py-16 text-center text-text-muted">{t('empty')}</p>;
  }

  return (
    <div
      data-testid="publications-grid"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {articles.map((a) => (
        <ArticleCard key={a._id} article={a} />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create the page** `src/app/(site)/[locale]/publicacoes/page.tsx`

```tsx
import {Suspense} from 'react';
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {parseFilters} from '@/sanity/filters';
import {ThemeFilterBar} from '@/components/Publications/ThemeFilterBar';
import {SubFilterChips} from '@/components/Publications/SubFilterChips';
import {PublicationsGrid} from '@/components/Publications/PublicationsGrid';

type Props = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{categoria?: string; estado?: string}>;
};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Publications'});
  return {title: t('title')};
}

export default async function PublicationsPage({params, searchParams}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const t = await getTranslations('Publications');

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-6 font-display text-4xl text-text">{t('title')}</h1>
      <div className="mb-4 flex flex-col gap-3">
        <ThemeFilterBar />
        {filters.category && <SubFilterChips category={filters.category} />}
      </div>
      <Suspense
        key={`${filters.category ?? 'all'}-${filters.status ?? ''}`}
        fallback={<div data-testid="publications-skeleton" className="py-16 text-center text-text-muted">…</div>}
      >
        <PublicationsGrid locale={locale} filters={filters} />
      </Suspense>
    </main>
  );
}
```

> The `<Suspense key>` changes per filter so the skeleton shows on each filter navigation while the new results stream.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors. `npm run build` — succeeds; `/[locale]/publicacoes` appears (dynamic `ƒ`). Build must pass without `SANITY_API_READ_TOKEN` (dynamic route, no build-time fetch).

- [ ] **Step 4: Manual smoke**

`npm run dev` (ensure `SANITY_API_READ_TOKEN` in `.env.local`). Open `/publicacoes` → cards from the seed; click "Livros" → `?categoria=livros`, only book cards; a sub-filter chip → `?categoria=livros&estado=read`; "Geral" clears; a card opens its article. Check `/en/publications`.

- [ ] **Step 5: Commit**

```bash
git add src/components/Publications/PublicationsGrid.tsx "src/app/(site)/[locale]/publicacoes"
git commit -m "feat: add publications grid page with server-side filtering"
```

---

## Task 8: E2E

**Files:** `tests/publications.spec.ts`

Read `tests/index.spec.ts` first for the dock mount-guard + viewport patterns. The seeded dataset has 12 articles (3 per category). Requires `SANITY_API_READ_TOKEN` in the Playwright server env (`.env.local` is loaded by `next start`).

- [ ] **Step 1: Write the E2E spec**

```ts
import {expect, test} from '@playwright/test';

test.describe('publications grid (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('lists articles and filters by theme + sub-filter', async ({page}) => {
    await page.goto('/publicacoes');
    await expect(page.getByTestId('publications-grid')).toBeVisible();
    const allCount = await page.getByTestId('article-card').count();
    expect(allCount).toBeGreaterThanOrEqual(12);

    // Filter to Livros
    await page.getByTestId('filter-livros').click();
    await expect(page).toHaveURL(/categoria=livros/);
    const cards = page.getByTestId('article-card');
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute('data-category', 'livros');
    }

    // Sub-filter: read (Lido) → only the 'read' book(s)
    await page.getByTestId('subfilter-read').click();
    await expect(page).toHaveURL(/categoria=livros&estado=read/);
    await expect(page.getByTestId('article-card').first()).toBeVisible();

    // Back to Geral clears filters
    await page.getByTestId('filter-all').click();
    await expect(page).toHaveURL(/\/publicacoes$/);
  });

  test('a card navigates to its article', async ({page}) => {
    await page.goto('/publicacoes?categoria=livros');
    await page.getByTestId('article-card').first().click();
    await expect(page).toHaveURL(/\/livros\/.+/);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  });

  test('EN locale works', async ({page}) => {
    await page.goto('/en/publications');
    await expect(page.getByTestId('publications-grid')).toBeVisible();
    await page.getByTestId('filter-livros').click();
    await expect(page).toHaveURL(/\/en\/publications\?categoria=livros/);
  });
});
```

- [ ] **Step 2: Run**

Run: `npx playwright test tests/publications.spec.ts`
Expected: all PASS. If the grid is empty, confirm `SANITY_API_READ_TOKEN` is set for the test server and the seed docs exist (they were created in F3a).

- [ ] **Step 3: Commit**

```bash
git add tests/publications.spec.ts
git commit -m "test: add publications grid E2E"
```

---

## Task 9: Verification + docs

**Files:** `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md`, `docs/ROADMAP.md`

- [ ] **Step 1: Full gate** (fresh server)

```bash
pkill -f "next start"; pkill -f "next-server"; sleep 1
npx vitest run
npx tsc --noEmit
npm run lint
npx playwright test
npm run build
```
Expected: all green.

- [ ] **Step 2: Visual check** at mobile (<768), tablet, desktop: grid columns, theme bar + sub-filter chip horizontal scroll on mobile, light/dark, reduced-motion.

- [ ] **Step 3: Update docs**

- `docs/ROADMAP.md`: check off `Publications grid + filters/sub-filters (URL params)` under F3.
- `docs/STATUS.md`: F3b done; next is F3c (article/grid E2E already partly here, SSG of slugs).
- `docs/DEVLOG.md`: append an F3b entry (server-side searchParams→GROQ filtering, sub-filter contract from F3a, Suspense skeleton).
- `CHANGELOG.md`: add the publications grid under Added.

- [ ] **Step 4: `/code-review` the diff**, address findings.

- [ ] **Step 5: Commit docs + graph**

```bash
git add docs/STATUS.md docs/DEVLOG.md CHANGELOG.md docs/ROADMAP.md
git commit -m "docs: close out F3b publications grid"
graphify update .
```

---

## Self-Review notes

- **Spec coverage:** server-side searchParams→GROQ filtering (Tasks 1,2,7); URL param model + validation (Task 1, unit-tested); per-theme sub-filters from the F3a enums (Tasks 1,6); grid + responsive columns + cards (Tasks 4,7); theme bar + sub-filter chips with mobile scroll (Tasks 5,6); empty state (Task 7); i18n (Task 3); Suspense skeleton (Task 7); E2E against seed (Task 8). All covered.
- **Type consistency:** `Filters`/`parseFilters`/`SUB_FILTERS` (Task 1) used in Tasks 6,7; `ARTICLES_LIST` (Task 2) used in Task 7; `CATEGORY_META`/`Category` (F3a) used in Tasks 4,5; card fields from `ARTICLES_LIST` (Task 2) match `ArticleCard` props (Task 4: title, slug, excerpt, category, publishedAt, coverImage, bookRating). `SUB_FILTERS[c].labelNs` keys map to existing `Article.{bookStatus,gameStatus,travelStatus,footballSubtype}` i18n keys (from F3a).
- **Deferred:** pagination, text search (noted, out of scope).
- **Token note:** the grid fetches at request time; E2E + dev need `SANITY_API_READ_TOKEN`. Build stays tokenless (dynamic route).
