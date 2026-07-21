# F1 — Technical Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Working Next.js 16 app with design tokens, PT/EN routing, embedded Sanity Studio, tests and CI — `npm run dev` works, preview URL live, CI green.

**Architecture:** App Router with two root-layout route groups: `(site)/[locale]` (next-intl, fonts, themes) and `(studio)` (embedded Sanity Studio). All design tokens are CSS custom properties in `globals.css` (Tailwind 4 `@theme inline`); a Vitest test parses that file and enforces WCAG contrast. Spec: `docs/superpowers/specs/2026-06-12-design-tokens-design.md`.

**Tech Stack:** Next.js 16.2 (Turbopack) · TypeScript · Tailwind 4 · next-intl · next-themes · next-sanity v13 + Sanity Studio v5 · Vitest 4 · Playwright · GitHub Actions · Vercel Hobby. (Motion v12 enters in F2 — not installed here, YAGNI.)

**Branch:** all work on `feat/f1-design-tokens` (already exists, spec committed there).

**Known contrast pre-check (hand-computed, the test is authoritative):** these approved hexes are expected to FAIL the spec's contrast thresholds and need tone adjustment (Task 5, Step 4): livros light `#A07212` and futebol light `#3A7D44` (vs `surface`, < 4.5:1), default dark `#B55A46` (vs dark `bg`/`surface`, < 4.5:1), livros dark `#C29335` (vs white `on-accent`, < 3:1). Starting proposals: `#8A630F`, `#35743F`, `#CB6E57`, `#BB8C2E`. Final values come from the passing test and must be re-approved by Diogo and written back into the spec (Task 10).

---

### Task 1: Scaffold Next.js 16

**Files:**
- Create: standard create-next-app output (`package.json`, `src/app/*`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `next.config.ts`, `src/app/globals.css`)
- Modify: `.gitignore` (merge, do NOT overwrite — it has graphify/superpowers entries)

- [ ] **Step 1: Scaffold into a temp dir** (create-next-app refuses non-empty dirs)

```bash
npx create-next-app@latest /tmp/voxlopes-scaffold --typescript --tailwind --eslint --app --src-dir --turbopack --import-alias "@/*" --use-npm --yes
```

- [ ] **Step 2: Copy into the repo, preserving our files**

```bash
rsync -a --exclude .git --exclude README.md --exclude .gitignore /tmp/voxlopes-scaffold/ /Users/diogosilva/Projects/voxlopes-v1/
rm -rf /tmp/voxlopes-scaffold
```

- [ ] **Step 3: Merge .gitignore** — append these lines to the existing `.gitignore` (only the ones not already present):

```
node_modules/
.next/
out/
next-env.d.ts
.env*
!.env.example
.vercel
*.tsbuildinfo
```

- [ ] **Step 4: Add typecheck script** — in `package.json` `"scripts"`, add:

```json
"typecheck": "tsc --noEmit"
```

- [ ] **Step 5: Verify dev server boots**

Run: `npm run dev` (then Ctrl-C)
Expected: "Ready" on http://localhost:3000, default Next page renders.

- [ ] **Step 6: Verify lint + typecheck pass**

Run: `npm run lint && npm run typecheck`
Expected: both exit 0.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js 16 app (TS, Tailwind 4, Turbopack)"
```

---

### Task 2: next-intl routing (PT default, EN prefixed)

**Files:**
- Create: `src/i18n/routing.ts`, `src/i18n/request.ts`, `src/proxy.ts`, `src/i18n/messages/pt.json`, `src/i18n/messages/en.json`
- Create: `src/app/(site)/[locale]/layout.tsx`, `src/app/(site)/[locale]/page.tsx`
- Delete: `src/app/layout.tsx`, `src/app/page.tsx` (replaced by the route group)
- Modify: `next.config.ts`

- [ ] **Step 1: Install**

```bash
npm install next-intl
```

- [ ] **Step 2: Routing config** — `src/i18n/routing.ts`. `localePrefix: 'as-needed'` → PT (default) unprefixed (`/eu`), EN prefixed (`/en/...`). `pathnames` starts with only `/`; localized slugs are added as routes appear (F2+).

```ts
import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['pt', 'en'],
  defaultLocale: 'pt',
  localePrefix: 'as-needed',
  pathnames: {
    '/': '/'
  }
});
```

- [ ] **Step 3: Request config** — `src/i18n/request.ts`:

```ts
import {getRequestConfig} from 'next-intl/server';
import {hasLocale} from 'next-intl';
import {routing} from './routing';

export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default
  };
});
```

- [ ] **Step 4: Proxy** — `src/proxy.ts` (Next 16 name for middleware). Excludes `/studio`:

```ts
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: '/((?!api|studio|_next|_vercel|.*\\..*).*)'
};
```

- [ ] **Step 5: Plugin in next.config.ts**:

```ts
import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
```

- [ ] **Step 6: Messages** — `src/i18n/messages/pt.json`:

```json
{
  "HomePage": {
    "title": "Sou o Rui. Escrevo sobre livros, futebol, videojogos e viagens.",
    "intro": "Um espaço pessoal onde partilho o que ando a ler, os jogos que me marcaram e os sítios por onde passei.",
    "tokensLink": "estado dos design tokens"
  }
}
```

`src/i18n/messages/en.json`:

```json
{
  "HomePage": {
    "title": "I'm Rui. I write about books, football, video games and travel.",
    "intro": "A personal space where I share what I'm reading, the games that marked me and the places I've been.",
    "tokensLink": "design tokens status"
  }
}
```

- [ ] **Step 7: Site root layout** — `src/app/(site)/[locale]/layout.tsx` (fonts/themes land in Tasks 3/6; keep this version minimal):

```tsx
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getMessages, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import '../../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
};

export default async function LocaleLayout({children, params}: Props) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

Note: `globals.css` stays at `src/app/globals.css` (imported with a relative path) because the studio route group also needs a root layout beside it.

- [ ] **Step 8: Home page** — `src/app/(site)/[locale]/page.tsx` (doubles as the token verification page — uses every semantic token once Tasks 3/5 land):

```tsx
import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {use} from 'react';

type Props = {params: Promise<{locale: string}>};

export default function HomePage({params}: Props) {
  const {locale} = use(params);
  setRequestLocale(locale);
  const t = useTranslations('HomePage');

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="font-display text-4xl text-text">{t('title')}</h1>
      <p className="mt-4 text-text-muted">{t('intro')}</p>
      <div className="mt-6 rounded-lg border border-border bg-surface p-4">
        <a href="#" className="font-semibold text-accent">
          {t('tokensLink')}
        </a>
      </div>
    </main>
  );
}
```

- [ ] **Step 9: Delete the scaffold's root layout and page**

```bash
rm src/app/layout.tsx src/app/page.tsx
```

(Note: until Task 7 adds the `(studio)` root layout, `(site)/[locale]/layout.tsx` is the only root layout — that is valid.)

- [ ] **Step 10: Verify both locales render**

Run: `npm run dev`; open http://localhost:3000/ (PT, no prefix) and http://localhost:3000/en
Expected: PT and EN titles respectively. The token classes (`text-accent` etc.) don't exist yet — unstyled is OK at this step, no build errors is the bar.

- [ ] **Step 11: Verify typecheck + lint**

Run: `npm run lint && npm run typecheck`
Expected: exit 0.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat: add next-intl routing with PT default and EN locale"
```

---

### Task 3: Fonts (Fraunces + Inter via next/font)

**Files:**
- Modify: `src/app/(site)/[locale]/layout.tsx`

- [ ] **Step 1: Load fonts and expose CSS variables** — in `src/app/(site)/[locale]/layout.tsx`, add imports and apply to `<html>`:

```tsx
import {Fraunces, Inter} from 'next/font/google';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap'
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap'
});
```

And change the `<html>` element to:

```tsx
<html lang={locale} className={`${fraunces.variable} ${inter.variable}`}>
```

- [ ] **Step 2: Verify variables present**

Run: `npm run dev`, inspect http://localhost:3000/ → `<html>` has classes defining `--font-fraunces` and `--font-inter` (check computed styles).
Expected: both custom properties resolve to font stacks.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: load Fraunces and Inter via next/font"
```

---

### Task 4: Vitest + WCAG contrast utility (TDD)

**Files:**
- Create: `vitest.config.ts`, `src/design/contrast.ts`, `src/design/contrast.test.ts`
- Modify: `package.json` (test script)

- [ ] **Step 1: Install**

```bash
npm install -D vitest
```

- [ ] **Step 2: Config** — `vitest.config.ts`:

```ts
import {defineConfig} from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts']
  }
});
```

Add to `package.json` scripts: `"test": "vitest run"`.

- [ ] **Step 3: Write the failing test** — `src/design/contrast.test.ts`. Known WCAG values: black/white = 21:1, `#777777`/white ≈ 4.48:1.

```ts
import {describe, expect, it} from 'vitest';
import {contrastRatio, relativeLuminance} from './contrast';

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5);
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#994532', '#FCF8F7')).toBe(
      contrastRatio('#FCF8F7', '#994532')
    );
  });

  it('matches the known WCAG value for #777777 on white', () => {
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npx vitest run src/design/contrast.test.ts`
Expected: FAIL — cannot resolve `./contrast`.

- [ ] **Step 5: Implement** — `src/design/contrast.ts` (WCAG 2.x relative luminance):

```ts
export function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x
  );
  return (lighter + 0.05) / (darker + 0.05);
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/design/contrast.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 7: Commit**

```bash
git add vitest.config.ts src/design/ package.json package-lock.json
git commit -m "feat: add WCAG contrast utility with Vitest"
```

---

### Task 5: Design tokens in globals.css + token contrast test (TDD)

**Files:**
- Modify: `src/app/globals.css` (full replace)
- Create: `src/design/tokens.test.ts`

`globals.css` is the single source of truth for token values; the test parses it. Accent resolution: `data-theme` (set by thematic page layouts, F5) and `data-accent` (set by the settings picker, F2) both target `<html>`; the `data-accent` rules come **after** the `data-theme` rules, so at equal specificity the user's pick wins.

- [ ] **Step 1: Write the failing test** — `src/design/tokens.test.ts`:

```ts
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {contrastRatio} from './contrast';

const css = readFileSync('src/app/globals.css', 'utf8');

/** Extracts `--name: #HEX;` declarations from the block for `selector`. */
function block(selector: string): Record<string, string> {
  const match = css.match(
    new RegExp(`${selector.replace(/[[\]().*+?^$\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`)
  );
  if (!match) throw new Error(`No block for ${selector}`);
  const tokens: Record<string, string> = {};
  for (const m of match[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[m[1]] = m[2];
  }
  return tokens;
}

const light = block(':root');
const dark = block('.dark');
const NEUTRALS = ['bg', 'surface'] as const;
const ACCENTS = [
  'accent-default',
  'accent-livros',
  'accent-futebol',
  'accent-videojogos',
  'accent-viagens'
] as const;

describe.each([
  ['light', light],
  ['dark', dark]
])('%s mode', (_mode, t) => {
  it('defines all required tokens', () => {
    for (const name of [
      ...NEUTRALS,
      'border',
      'text',
      'text-muted',
      'error',
      'on-accent',
      ...ACCENTS
    ]) {
      expect(t[name], `--${name}`).toBeDefined();
    }
  });

  it.each(NEUTRALS)('text and text-muted reach 4.5:1 on %s', (surface) => {
    expect(contrastRatio(t.text, t[surface])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t['text-muted'], t[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(ACCENTS)('%s reaches 4.5:1 as link text on bg and surface', (accent) => {
    for (const surface of NEUTRALS) {
      expect(
        contrastRatio(t[accent], t[surface]),
        `${accent} on ${surface}`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(ACCENTS)('%s reaches 3:1 against on-accent (filled UI)', (accent) => {
    expect(contrastRatio(t[accent], t['on-accent'])).toBeGreaterThanOrEqual(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/design/tokens.test.ts`
Expected: FAIL — `No block for :root` (tokens not written yet).

- [ ] **Step 3: Write the tokens** — replace `src/app/globals.css` entirely:

```css
@import 'tailwindcss';

/* ---------- primitives + semantic values (light) ---------- */
:root {
  --bg: #FCF8F7;
  --surface: #F4F0EF;
  --border: #E5E2E1;
  --text: #1C1B1B;
  --text-muted: #5E5F5C;
  --error: #BA1A1A;
  --on-accent: #FFFFFF;

  /* accent pairs, "Terrosa" (spec 2026-06-12-design-tokens) */
  --accent-default: #994532;
  --accent-livros: #A07212;
  --accent-futebol: #3A7D44;
  --accent-videojogos: #6B5B9A;
  --accent-viagens: #34618E;
}

/* ---------- semantic values (dark, warm) ---------- */
.dark {
  --bg: #141312;
  --surface: #211F1E;
  --border: #3A3735;
  --text: #E5E2E1;
  --text-muted: #8F8B88;
  --error: #FFB4A4;
  --on-accent: #FFFFFF;

  --accent-default: #B55A46;
  --accent-livros: #C29335;
  --accent-futebol: #5FA06B;
  --accent-videojogos: #9183C2;
  --accent-viagens: #5F8BBA;
}

/* ---------- active accent resolution ----------
   data-theme: set by thematic page layouts (F5).
   data-accent: set by the user's settings picker (F2).
   data-accent rules come last → user override wins. */
html {
  --accent: var(--accent-default);
}
html[data-theme='livros'] { --accent: var(--accent-livros); }
html[data-theme='futebol'] { --accent: var(--accent-futebol); }
html[data-theme='videojogos'] { --accent: var(--accent-videojogos); }
html[data-theme='viagens'] { --accent: var(--accent-viagens); }
html[data-accent='default'] { --accent: var(--accent-default); }
html[data-accent='livros'] { --accent: var(--accent-livros); }
html[data-accent='futebol'] { --accent: var(--accent-futebol); }
html[data-accent='videojogos'] { --accent: var(--accent-videojogos); }
html[data-accent='viagens'] { --accent: var(--accent-viagens); }

/* ---------- Tailwind theme (semantic tokens only) ---------- */
@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-border: var(--border);
  --color-text: var(--text);
  --color-text-muted: var(--text-muted);
  --color-error: var(--error);
  --color-accent: var(--accent);
  --color-on-accent: var(--on-accent);

  --font-display: var(--font-fraunces);
  --font-sans: var(--font-inter);
}

/* dark variant follows the .dark class (next-themes) */
@custom-variant dark (&:where(.dark, .dark *));

body {
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-inter);
  /* PRD: theme switch must transition softly */
  transition: background-color 0.3s ease, color 0.3s ease;
}
```

- [ ] **Step 4: Run the token test — expect contrast FAILURES, then adjust tone**

Run: `npx vitest run src/design/tokens.test.ts`
Expected: FAIL on the pre-checked values (see plan header): livros/futebol light vs `surface`, default dark vs dark `bg`/`surface`, livros dark vs `on-accent`.

Adjust ONLY the failing hexes, tone not hue (same direction as the starting proposals: livros light → `#8A630F`, futebol light → `#35743F`, default dark → `#CB6E57`, livros dark → `#BB8C2E`). Re-run until green. If a proposal still fails, darken (light mode) / lighten (dark mode) each channel proportionally in small steps. Record the final hexes — Task 10 writes them back into the spec for re-approval.

- [ ] **Step 5: Run the full unit suite**

Run: `npm test`
Expected: PASS, all files.

- [ ] **Step 6: Visual sanity check**

Run: `npm run dev`, open http://localhost:3000/
Expected: warm off-white page, Fraunces headline, rust link, surface card. Add `class="dark"` to `<html>` in devtools → warm dark palette, 0.3s transition.

- [ ] **Step 7: Commit**

```bash
git add src/app/globals.css src/design/tokens.test.ts
git commit -m "feat: add design tokens with WCAG contrast enforcement"
```

---

### Task 6: Dark mode via next-themes

**Files:**
- Create: `src/components/ThemeProvider.tsx`
- Modify: `src/app/(site)/[locale]/layout.tsx`

- [ ] **Step 1: Install**

```bash
npm install next-themes
```

- [ ] **Step 2: Provider component** — `src/components/ThemeProvider.tsx` (client wrapper; next-themes is client-only):

```tsx
'use client';

import {ThemeProvider as NextThemesProvider} from 'next-themes';

export function ThemeProvider({children}: {children: React.ReactNode}) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </NextThemesProvider>
  );
}
```

- [ ] **Step 3: Wire into the site layout** — in `src/app/(site)/[locale]/layout.tsx`:
  - add `import {ThemeProvider} from '@/components/ThemeProvider';`
  - add `suppressHydrationWarning` to `<html>` (next-themes mutates the class before hydration)
  - wrap the provider around the intl provider:

```tsx
<html
  lang={locale}
  className={`${fraunces.variable} ${inter.variable}`}
  suppressHydrationWarning
>
  <body>
    <ThemeProvider>
      <NextIntlClientProvider messages={messages}>
        {children}
      </NextIntlClientProvider>
    </ThemeProvider>
  </body>
</html>
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, open http://localhost:3000/ with OS in dark mode (or toggle `prefers-color-scheme` in devtools rendering tab).
Expected: `.dark` class on `<html>`, warm dark palette applied. No hydration warnings in console.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add dark mode with next-themes class strategy"
```

---

### Task 7: Embedded Sanity Studio

**Files:**
- Create: `src/sanity/config.ts`, `src/app/(studio)/layout.tsx`, `src/app/(studio)/studio/[[...tool]]/page.tsx`, `.env.example`

- [ ] **Step 1: Install** (sanity + styled-components are peer deps of next-sanity's studio entry)

```bash
npm install next-sanity sanity styled-components
```

- [ ] **Step 2: USER-ASSISTED — create the Sanity project.** Ask Diogo to run in the prompt:

```
! npx sanity@latest login
```

then create a project (no local scaffold needed):

```
! npx sanity@latest projects create voxlopes
```

Capture the `projectId` from the output. If he prefers the web UI: https://www.sanity.io/manage → create project "voxlopes", dataset `production`.

- [ ] **Step 3: Env vars** — create `.env.local` (gitignored) with the real id, and `.env.example` (committed):

```bash
# .env.example
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production
```

- [ ] **Step 4: Studio config** — `src/sanity/config.ts` (empty schema; real schemas are F3). The fallback keeps `next build` working without env (CI):

```ts
import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';

export default defineConfig({
  title: 'voxlopes',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'placeholder',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  basePath: '/studio',
  plugins: [structureTool()],
  schema: {types: []}
});
```

- [ ] **Step 5: Studio root layout** — `src/app/(studio)/layout.tsx` (second root layout; Studio brings its own styling, no globals.css):

```tsx
export const metadata = {title: 'voxlopes Studio'};

export default function StudioLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Studio route** — `src/app/(studio)/studio/[[...tool]]/page.tsx`:

```tsx
import {NextStudio} from 'next-sanity/studio';
import config from '@/sanity/config';

export {metadata, viewport} from 'next-sanity/studio';

export default function StudioPage() {
  return <NextStudio config={config} />;
}
```

- [ ] **Step 7: Verify**

Run: `npm run dev`, open http://localhost:3000/studio
Expected: Studio loads, asks for login or shows the (empty) structure tool. Also verify http://localhost:3000/ still renders (proxy exclusion works).

- [ ] **Step 8: Verify build with and without env**

Run: `npm run build && env -i PATH="$PATH" HOME="$HOME" npm run build`
Expected: both succeed (second one exercises the `placeholder` fallback CI will hit).

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: embed Sanity Studio at /studio"
```

---

### Task 8: Playwright smoke E2E

**Files:**
- Create: `playwright.config.ts`, `tests/smoke.spec.ts`

- [ ] **Step 1: Install**

```bash
npm install -D @playwright/test
npx playwright install chromium
```

- [ ] **Step 2: Config** — `playwright.config.ts` (production build = what CI/Vercel serve):

```ts
import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://localhost:3000'
  },
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000
  }
});
```

- [ ] **Step 3: Write the smoke test** — `tests/smoke.spec.ts`:

```ts
import {expect, test} from '@playwright/test';

test('home renders in PT at / (default locale, no prefix)', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toContainText(
    'Sou o Rui'
  );
});

test('home renders in EN at /en', async ({page}) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', {level: 1})).toContainText("I'm Rui");
});

test('design tokens are applied', async ({page}) => {
  await page.goto('/');
  const accentLink = page.locator('a').first();
  await expect(accentLink).toHaveCSS('color', 'rgb(153, 69, 50)'); // #994532
});
```

(If Task 5's adjustment changed `--accent-default` light, update the rgb here to match the final hex.)

- [ ] **Step 4: Run**

Run: `npx playwright test`
Expected: 3 passed.

- [ ] **Step 5: Add e2e script** — `package.json`: `"test:e2e": "playwright test"`.

- [ ] **Step 6: Commit**

```bash
git add playwright.config.ts tests/ package.json package-lock.json
git commit -m "feat: add Playwright smoke tests"
```

---

### Task 9: CI (GitHub Actions)

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Workflow**:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build

  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
        env:
          CI: 'true'
```

- [ ] **Step 2: Commit and push the branch.** The workflow only triggers on `pull_request` (and pushes to `main`), so open a draft PR now to get a green run before the final merge:

```bash
git add .github/
git commit -m "ci: add lint, typecheck, test, build and e2e workflow"
git push -u origin feat/f1-design-tokens
gh pr create --draft --title "F1: technical foundation" --body "Scaffold, design tokens, i18n, studio, tests, CI."
gh run watch --exit-status
```

Expected: both jobs green. (Task 10 marks this PR ready and merges it.)

---

### Task 10: Vercel deploy + F1 close-out

**Files:**
- Modify: `docs/STATUS.md`, `docs/ROADMAP.md`, `docs/DEVLOG.md`, `CHANGELOG.md`, `docs/superpowers/specs/2026-06-12-design-tokens-design.md` (final adjusted hexes)

- [ ] **Step 1: USER-ASSISTED — Vercel project.** Ask Diogo to run:

```
! npx vercel login
```

then link + deploy from the repo root:

```bash
npx vercel link --yes
npx vercel env add NEXT_PUBLIC_SANITY_PROJECT_ID
npx vercel env add NEXT_PUBLIC_SANITY_DATASET
npx vercel deploy
```

Expected: preview URL responds; `/`, `/en` and `/studio` all load. (Alternative: import the GitHub repo at https://vercel.com/new — gives automatic per-branch preview deploys, recommended; set the two env vars in project settings.)

- [ ] **Step 2: Spec update + re-approval.** If Task 5 adjusted any accent hex: update the palette tables in `docs/superpowers/specs/2026-06-12-design-tokens-design.md` with the final values, show Diogo the before/after list, get his OK.

- [ ] **Step 3: Docs close-out per session protocol:**
  - `docs/ROADMAP.md`: check off all five F1 items.
  - `docs/STATUS.md`: phase → "F1 complete → F2 next", note preview URL, next step "F2: Dock + Settings + Contact modal + Index".
  - `docs/DEVLOG.md`: append F1 entry (decisions: token architecture, contrast adjustments made, anything that surprised).
  - `CHANGELOG.md`: add F1 entry.

```bash
git add docs/ CHANGELOG.md
git commit -m "docs: close out F1"
```

- [ ] **Step 4: Review + merge.** Run `/code-review` on the diff. Fix findings. Then mark the draft PR (from Task 9) ready and merge once CI is green:

```bash
git push
gh pr ready
gh pr merge --squash --delete-branch
```

- [ ] **Step 5: Post-merge verification**

```bash
git checkout main && git pull
npm run dev
```

Expected: dev boots on main; `docs/STATUS.md` points at F2. Run `graphify update .` if the post-commit hook didn't.
