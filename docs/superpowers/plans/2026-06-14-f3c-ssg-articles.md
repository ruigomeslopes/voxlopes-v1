# F3c — SSG of Article Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Statically pre-render article pages (static-first + Live freshness) and add the direct article-page E2E — closing F3. First revert accent persistence to a client script so the layout is static-capable.

**Architecture:** Part 1 reverts the accent from a server cookie (which forced every page dynamic) back to localStorage + a pre-hydration `<head>` script. Part 2 adds token-gated `generateStaticParams` + `dynamicParams: true` to the 4 article routes (pre-render on Vercel where the token exists; dynamic in CI; new slugs on demand). `sanityFetch`/`<SanityLive>` stay for live freshness.

**Tech Stack:** Next 16 App Router (`generateStaticParams`, `dynamicParams`), next-sanity (`client.fetch` for build-time slugs, `sanityFetch` Live API at runtime), next-themes, Tailwind 4. Tests: Vitest + Playwright.

**Spec:** `docs/superpowers/specs/2026-06-14-f3c-ssg-articles-design.md`

---

## File Structure

- `src/components/Settings/accent.ts` — revert to localStorage helpers (+ `accent.test.ts`).
- `src/components/Settings/AccentPicker.tsx` — use the localStorage helpers.
- `src/app/(site)/[locale]/layout.tsx` — drop `cookies()`/`data-accent`; restore the pre-hydration `<head>` script.
- `src/sanity/queries.ts` — add `ARTICLE_SLUGS`.
- `src/app/(site)/[locale]/{futebol,livros,viagens,videojogos}/[slug]/page.tsx` — add `dynamicParams` + `generateStaticParams`.
- `tests/article.spec.ts` — direct article-page E2E.

Conventions: single-quote imports; `as never` is the repo's typed-route cast; the `ThemeProvider` already suppresses the benign inline-script dev warning.

---

## Task 1: Revert accent to localStorage

**Files:** `src/components/Settings/accent.ts`, `src/components/Settings/accent.test.ts`

- [ ] **Step 1: Rewrite the test** `src/components/Settings/accent.test.ts`

```ts
import {afterEach, beforeAll, describe, expect, test} from 'vitest';
import {ACCENTS, isAccent, readAccent, writeAccent, ACCENT_STORAGE_KEY} from './accent';

beforeAll(() => {
  if (typeof localStorage === 'undefined') {
    const store = new Map<string, string>();
    // @ts-expect-error minimal stub for the Node test env
    globalThis.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear()
    };
  }
});

afterEach(() => localStorage.clear());

describe('isAccent', () => {
  test('accepts known ids', () => {
    for (const id of ACCENTS) expect(isAccent(id)).toBe(true);
  });
  test('rejects unknown values', () => {
    expect(isAccent('purple')).toBe(false);
    expect(isAccent('')).toBe(false);
    expect(isAccent(null)).toBe(false);
    expect(isAccent(undefined)).toBe(false);
  });
});

describe('readAccent', () => {
  test('returns null when nothing stored', () => {
    expect(readAccent()).toBeNull();
  });
  test('returns a stored valid accent', () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, 'futebol');
    expect(readAccent()).toBe('futebol');
  });
  test('returns null for stored garbage', () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, 'nonsense');
    expect(readAccent()).toBeNull();
  });
});

describe('writeAccent', () => {
  test('persists a valid accent', () => {
    writeAccent('livros');
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe('livros');
  });
});
```

- [ ] **Step 2: Run, verify it FAILS** (current `accent.ts` exports cookie helpers, not `readAccent`/`writeAccent`/`ACCENT_STORAGE_KEY`)

Run: `npx vitest run src/components/Settings/accent.test.ts`
Expected: FAIL — `readAccent`/`writeAccent`/`ACCENT_STORAGE_KEY` not exported.

- [ ] **Step 3: Rewrite `src/components/Settings/accent.ts`**

```ts
export const ACCENTS = ['default', 'livros', 'futebol', 'videojogos', 'viagens'] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_STORAGE_KEY = 'voxlopes.accent';
export const DEFAULT_ACCENT: Accent = 'default';

export function isAccent(value: unknown): value is Accent {
  return typeof value === 'string' && (ACCENTS as readonly string[]).includes(value);
}

export function readAccent(): Accent | null {
  if (typeof localStorage === 'undefined') return null;
  const stored = localStorage.getItem(ACCENT_STORAGE_KEY);
  return isAccent(stored) ? stored : null;
}

export function writeAccent(accent: Accent): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(ACCENT_STORAGE_KEY, accent);
}

export function applyAccent(accent: Accent): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.accent = accent;
}
```

- [ ] **Step 4: Run, verify PASS**

Run: `npx vitest run src/components/Settings/accent.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add src/components/Settings/accent.ts src/components/Settings/accent.test.ts
git commit -m "revert: accent persistence back to localStorage"
```

---

## Task 2: Update AccentPicker + restore the layout pre-hydration script

**Files:** `src/components/Settings/AccentPicker.tsx`, `src/app/(site)/[locale]/layout.tsx`

- [ ] **Step 1: Update `AccentPicker.tsx`**

Change the import block to:
```tsx
import {ACCENTS, DEFAULT_ACCENT, applyAccent, readAccent, writeAccent, type Accent} from './accent';
```
Change the state init + `choose`:
```tsx
  const [accent, setAccent] = useState<Accent>(() => readAccent() ?? DEFAULT_ACCENT);

  function choose(next: Accent) {
    setAccent(next);
    applyAccent(next);
    writeAccent(next);
  }
```
(Leave the rest of the component unchanged.)

- [ ] **Step 2: Update `src/app/(site)/[locale]/layout.tsx`**

Change the accent import (line ~9) from the cookie symbols to:
```tsx
import {ACCENTS, ACCENT_STORAGE_KEY} from '@/components/Settings/accent';
```
Remove the `import {cookies} from 'next/headers';` line.

Remove these lines from the component body (the cookie read):
```tsx
  // Read the persisted accent from the cookie and set it server-side — no
  // pre-hydration script, no flash. next-themes still handles light/dark.
  const accentCookie = (await cookies()).get(ACCENT_COOKIE)?.value;
  const accent = isAccent(accentCookie) ? accentCookie : undefined;
```

Change the `<html>` open tag to drop `data-accent` and add a `<head>` with the pre-hydration script:
```tsx
    <html
      lang={locale}
      className={`${fraunces.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Pre-hydration: restore the accent before paint (no flash). The benign
            React inline-script warning is suppressed in ThemeProvider. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var a=localStorage.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)});if(a&&${JSON.stringify(ACCENTS)}.indexOf(a)>-1){document.documentElement.dataset.accent=a;}}catch(e){}})();`
          }}
        />
      </head>
      {/* suppressHydrationWarning: browser extensions (ColorZilla's
          cz-shortcut-listen, Scribe, etc.) mutate <body> before hydration. */}
      <body suppressHydrationWarning>
```
(Keep the rest of the body unchanged.)

- [ ] **Step 3: Verify Part 1 — layout is static-capable**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors.
Run: `npm run build` — succeeds. Confirm `/[locale]` is now `●` / SSG again (not `ƒ`) in the route table — the cookie read is gone so the index is static. (Article routes are still `ƒ` until Task 4.)

- [ ] **Step 4: Commit**

```bash
git add src/components/Settings/AccentPicker.tsx "src/app/(site)/[locale]/layout.tsx"
git commit -m "revert: accent via pre-hydration script; layout static-capable"
```

---

## Task 3: ARTICLE_SLUGS query

**Files:** `src/sanity/queries.ts`

- [ ] **Step 1: Append `ARTICLE_SLUGS`** (keep existing queries)

```ts

// Published article slugs for a category + locale — for generateStaticParams.
export const ARTICLE_SLUGS = defineQuery(`
  *[_type == "article" && category == $category && language == $locale].slug.current
`);
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors.
```bash
git add src/sanity/queries.ts
git commit -m "feat: add article slugs query for SSG"
```

---

## Task 4: generateStaticParams + dynamicParams on the 4 article routes

**Files:** `src/app/(site)/[locale]/{futebol,livros,viagens,videojogos}/[slug]/page.tsx`

The build-time slug fetch uses the **tokenless** public `client` (published docs on the public dataset need no token). `generateStaticParams` is **gated on `SANITY_API_READ_TOKEN`**: without it (CI), return `[]` so nothing pre-renders (the page's runtime `sanityFetch` would need the token) and `dynamicParams: true` renders on demand; with it (Vercel build), pre-render the published slugs.

- [ ] **Step 1: Update `src/app/(site)/[locale]/livros/[slug]/page.tsx`**

```tsx
import {ArticlePage, generateArticleMetadata} from '@/components/Article/ArticlePage';
import {client} from '@/sanity/client';
import {ARTICLE_SLUGS} from '@/sanity/queries';

type Props = {params: Promise<{locale: string; slug: string}>};

export const dynamicParams = true;

export async function generateStaticParams({params}: {params: {locale: string}}) {
  if (!process.env.SANITY_API_READ_TOKEN) return [];
  const slugs = await client.fetch<string[]>(ARTICLE_SLUGS, {category: 'livros', locale: params.locale});
  return (slugs ?? []).map((slug) => ({slug}));
}

export async function generateMetadata({params}: Props) {
  const {locale, slug} = await params;
  return generateArticleMetadata({category: 'livros', locale, slug});
}

export default async function Page({params}: Props) {
  const {locale, slug} = await params;
  return <ArticlePage category="livros" locale={locale} slug={slug} />;
}
```

- [ ] **Step 2: Apply the same to the other three routes**

`src/app/(site)/[locale]/futebol/[slug]/page.tsx` — identical but `category: 'futebol'` (in both `generateStaticParams` and the existing `generateMetadata`/`Page` calls).
`src/app/(site)/[locale]/viagens/[slug]/page.tsx` — `category: 'viagens'`.
`src/app/(site)/[locale]/videojogos/[slug]/page.tsx` — `category: 'videojogos'`.
(Only the literal category string differs; the `generateStaticParams` + `dynamicParams` + imports are the same shape.)

- [ ] **Step 3: Verify (CI parity — no token)**

Temporarily ensure the build runs WITHOUT the token to mirror CI: `env -u SANITY_API_READ_TOKEN npm run build`.
Expected: build succeeds; the 4 article routes are `ƒ` (dynamic — `generateStaticParams` returned `[]`). `npx tsc --noEmit` clean.

- [ ] **Step 4: Verify (Vercel parity — with token)**

Run a normal build (the dev `.env.local` has the token): `npm run build`.
Expected: build succeeds; the article routes now show pre-rendered entries (`●` SSG, one per seeded slug/locale, e.g. `/livros/uma-breve-historia-do-tempo`). Report the route table for the article routes.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(site)/[locale]/futebol" "src/app/(site)/[locale]/livros" "src/app/(site)/[locale]/viagens" "src/app/(site)/[locale]/videojogos"
git commit -m "feat: SSG article pages via token-gated generateStaticParams"
```

---

## Task 5: Article-page E2E

**Files:** `tests/article.spec.ts`

Read `tests/publications.spec.ts` first for the patterns. The seed has `/livros/uma-breve-historia-do-tempo` (PT) and `/en/books/a-brief-history-of-time` (EN), category livros, with `bookMeta` (author Stephen Hawking, rating 5, status read).

- [ ] **Step 1: Write the spec**

```ts
import {expect, test} from '@playwright/test';

test.describe('article page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders a PT article with hero, metadata and body', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Uma Breve História do Tempo');
    await expect(page.getByTestId('category-badge')).toBeVisible();
    await expect(page.getByTestId('theme-meta')).toContainText('Stephen Hawking');
    await expect(page.getByRole('heading', {level: 2}).first()).toBeVisible();
    await expect(page.getByRole('paragraph').first()).toBeVisible();
    await expect(page.getByRole('link', {name: /publicaç/i})).toBeVisible();
  });

  test('renders the EN translation', async ({page}) => {
    await page.goto('/en/books/a-brief-history-of-time');
    await expect(page.getByRole('heading', {level: 1})).toContainText('A Brief History of Time');
    await expect(page.getByTestId('theme-meta')).toContainText('Stephen Hawking');
  });

  test('unknown slug → 404', async ({page}) => {
    const res = await page.goto('/livros/este-slug-nao-existe');
    expect(res?.status()).toBe(404);
  });
});

test.describe('article page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});

  test('renders on mobile', async ({page}) => {
    await page.goto('/livros/uma-breve-historia-do-tempo');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('theme-meta')).toBeVisible();
  });
});
```

- [ ] **Step 2: Run**

First kill any stale server: `pkill -f "next start"; pkill -f "next-server"; sleep 1`. Then `npx playwright test tests/article.spec.ts`.
Expected: all PASS. The webServer build has the token (from `.env.local`), so articles are pre-rendered; the 404 test relies on `notFound()` for an unknown slug.

- [ ] **Step 3: Commit**

```bash
git add tests/article.spec.ts
git commit -m "test: add article page E2E"
```

---

## Task 6: Full gate + docs (close F3)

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

- [ ] **Step 2: Visual check** — `/` index is static + accent persists with no flash (toggle an accent in Settings, reload); an article page renders; light/dark.

- [ ] **Step 3: Update docs**

- `docs/ROADMAP.md`: check off `Article page template + Sanity webhooks/revalidation` and `Seed content` under F3 if not already; mark **F3 complete**.
- `docs/STATUS.md`: F3 done; accent back to client-side (layout static again); article pages SSG (Vercel) / dynamic (CI); next phase F4 (identity pages: `/eu`, `/cv`). Keep the Vercel env note (`SANITY_API_READ_TOKEN` for build SSG + runtime).
- `docs/DEVLOG.md`: append an F3c entry (SSG package: accent cookie→script revert to unblock static rendering, token-gated generateStaticParams + dynamicParams composing with the Live API, article E2E).
- `CHANGELOG.md`: add SSG article pages + the accent revert under Added/Changed.

- [ ] **Step 4: `/code-review` the diff**, address findings.

- [ ] **Step 5: Commit docs + graph + phase-end graph refresh**

```bash
git add docs/STATUS.md docs/DEVLOG.md CHANGELOG.md docs/ROADMAP.md
git commit -m "docs: close out F3c + F3 (SSG article pages)"
graphify update .
```
> F3 is a phase boundary — per AGENTS.md, this is the phase-end full graph refresh.

---

## Self-Review notes

- **Spec coverage:** accent cookie→localStorage+script revert (Tasks 1,2) makes the layout static-capable; `ARTICLE_SLUGS` (Task 3); token-gated `generateStaticParams` + `dynamicParams` on the 4 routes (Task 4) with CI-parity (no token → []) and Vercel-parity (token → SSG) both verified; article-page E2E PT/EN/404/mobile (Task 5); full gate + docs closing F3 (Task 6). All covered.
- **Type consistency:** `readAccent`/`writeAccent`/`ACCENT_STORAGE_KEY`/`ACCENTS` (Task 1) consumed by AccentPicker + layout (Task 2); `ARTICLE_SLUGS` (Task 3) consumed by the 4 routes (Task 4) via the tokenless `client.fetch`; `category` literals per route unchanged from F3a.
- **Risk flagged:** the token gate is essential — without it, `generateStaticParams` returning slugs would make Next pre-render pages whose runtime `sanityFetch` needs the token, breaking the tokenless CI build. Verified in Task 4 Step 3 (env -u).
- **Deferred:** Sanity webhooks (Live API covers revalidation); ISR `revalidate` tuning + sitemap (F6 SEO).
