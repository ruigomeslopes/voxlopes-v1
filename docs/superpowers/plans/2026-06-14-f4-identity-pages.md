# F4 Identity Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `/eu` (about + interactive world map) and `/cv` (hybrid timeline + PDF), both PT + EN, content in Sanity, SSG with Live revalidation.

**Architecture:** New Sanity schemas (`cv`, `aboutPage` localized singletons; `visitedPlace` locale-neutral docs) feed two SSG pages via `sanityFetch`. The world map is an isolated `<WorldMap>` client component built on `d3-geo` + `topojson-client` (not the unmaintained `react-simple-maps`). Unit tests cover pure helpers only (node env — no RTL/jsdom in this project); DOM behaviour is covered by Playwright E2E.

**Tech Stack:** Next 16, React 19, next-intl, Sanity (`next-sanity` 13, `@sanity/document-internationalization`), `d3-geo` + `topojson-client` + `world-atlas`, Vitest (node), Playwright.

**Conventions observed from the codebase:**
- `sanityFetch({query, params})` returns `{data}`; GROQ results are cast to `any` (no codegen).
- The i18n plugin auto-injects a `language` field on registered types; GROQ filters by `language == $locale`.
- Pages: `setRequestLocale(locale)`, `getTranslations`, `@/i18n/navigation` `Link`.
- Unit tests are pure functions (see `src/sanity/filters.test.ts`); no component rendering.
- Seed: deterministic `_id`s + `createOrReplace`, env loaded via `set -a; . ./.env.local; set +a`.
- Playwright baseURL `http://localhost:3100` (`npm run build && start -p 3100`).

---

### Task 1: Dependencies + CV schema + query + seed

**Files:**
- Modify: `package.json` (deps)
- Create: `src/sanity/schema/cv.ts`
- Modify: `src/sanity/schema/index.ts`
- Modify: `src/sanity/config.ts:18` (i18n `schemaTypes`)
- Modify: `src/sanity/queries.ts` (append)
- Create: `src/sanity/schema/cv.test.ts`
- Create: `scripts/seed-data/cv.json`
- Create: `scripts/seed-identity.mjs`

- [ ] **Step 1: Install dependencies**

Run:
```bash
npm install d3-geo topojson-client world-atlas
npm install -D @types/d3-geo @types/topojson-client
```
Expected: added to `package.json`, no peer-dep errors (all support React 19 / are framework-agnostic).

- [ ] **Step 2: Write the CV schema**

Create `src/sanity/schema/cv.ts`:
```ts
import {defineArrayMember, defineField, defineType} from 'sanity';

const dated = (name: string, title: string, extra: ReturnType<typeof defineField>[]) =>
  defineArrayMember({
    type: 'object',
    name,
    title,
    fields: [
      ...extra,
      defineField({name: 'start', title: 'Start', type: 'string'}),
      defineField({name: 'end', title: 'End', type: 'string'}),
      defineField({name: 'description', title: 'Description', type: 'text', rows: 3})
    ]
  });

// CV is a per-locale singleton (one doc per language via the i18n plugin).
// PRIVACY: deliberately NO email / phone / address fields — contact is via the dock modal only.
export const cv = defineType({
  name: 'cv',
  title: 'CV',
  type: 'document',
  fields: [
    defineField({name: 'pdfFile', title: 'Official CV (PDF)', type: 'file', options: {accept: 'application/pdf'}}),
    defineField({
      name: 'experience', title: 'Experience', type: 'array',
      of: [dated('experienceItem', 'Experience item', [
        defineField({name: 'company', title: 'Company', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'role', title: 'Role', type: 'string', validation: (r) => r.required()})
      ])]
    }),
    defineField({
      name: 'education', title: 'Education', type: 'array',
      of: [dated('educationItem', 'Education item', [
        defineField({name: 'institution', title: 'Institution', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'course', title: 'Course', type: 'string', validation: (r) => r.required()})
      ])]
    }),
    defineField({
      name: 'certificates', title: 'Certificates', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'certificate', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'issuer', title: 'Issuer', type: 'string'}),
        defineField({name: 'year', title: 'Year', type: 'string'})
      ]})]
    }),
    defineField({
      name: 'skills', title: 'Skills', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'skill', fields: [
        defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'group', title: 'Group', type: 'string'})
      ]})]
    }),
    defineField({
      name: 'languages', title: 'Languages', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'language', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'level', title: 'Level', type: 'string',
          options: {list: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native']}, validation: (r) => r.required()})
      ]})]
    }),
    defineField({
      name: 'awards', title: 'Awards', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'award', fields: [
        defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'year', title: 'Year', type: 'string'}),
        defineField({name: 'description', title: 'Description', type: 'text', rows: 2})
      ]})]
    }),
    defineField({
      name: 'volunteering', title: 'Volunteering', type: 'array',
      of: [dated('volunteeringItem', 'Volunteering item', [
        defineField({name: 'org', title: 'Organisation', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'role', title: 'Role', type: 'string'})
      ])]
    })
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `CV (${title ?? '—'})`})}
});
```

- [ ] **Step 3: Write the failing schema-privacy + level test**

Create `src/sanity/schema/cv.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {cv} from './cv';

const fieldNames = (cv.fields ?? []).map((f) => (f as {name: string}).name);

describe('cv schema', () => {
  test('PRIVACY: exposes no contact fields', () => {
    for (const forbidden of ['email', 'phone', 'telefone', 'address', 'morada']) {
      expect(fieldNames).not.toContain(forbidden);
    }
  });

  test('has every CV category', () => {
    for (const cat of ['experience', 'education', 'certificates', 'skills', 'languages', 'awards', 'volunteering']) {
      expect(fieldNames).toContain(cat);
    }
  });

  test('has a pdfFile field', () => {
    expect(fieldNames).toContain('pdfFile');
  });
});
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/sanity/schema/cv.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Register the schema + i18n**

Modify `src/sanity/schema/index.ts`:
```ts
import type {SchemaTypeDefinition} from 'sanity';
import {article} from './article';
import {cv} from './cv';
import {bookMeta} from './objects/bookMeta';
import {footballMeta} from './objects/footballMeta';
import {gameMeta} from './objects/gameMeta';
import {travelMeta} from './objects/travelMeta';

export const schemaTypes: SchemaTypeDefinition[] = [article, cv, footballMeta, bookMeta, gameMeta, travelMeta];
```

Modify `src/sanity/config.ts:18` — add `cv` to the i18n list:
```ts
      schemaTypes: ['article', 'cv']
```

- [ ] **Step 6: Add the CV GROQ query**

Append to `src/sanity/queries.ts`:
```ts
// The CV singleton for a locale, with a resolved PDF download URL.
export const CV_QUERY = defineQuery(`
  *[_type == "cv" && language == $locale][0]{
    "pdfUrl": pdfFile.asset->url,
    experience[]{company, role, start, end, description},
    education[]{institution, course, start, end, description},
    certificates[]{name, issuer, year},
    skills[]{label, group},
    languages[]{name, level},
    awards[]{name, year, description},
    volunteering[]{org, role, start, end, description}
  }
`);
```

- [ ] **Step 7: Write the CV seed data**

Create `scripts/seed-data/cv.json`:
```json
{
  "pt": {
    "experience": [
      {"company": "Jornal Desportivo (placeholder)", "role": "Jornalista", "start": "2023", "end": "", "description": "Cobertura de futebol nacional."},
      {"company": "Rádio Local (placeholder)", "role": "Estagiário", "start": "2021", "end": "2023", "description": "Produção de conteúdo desportivo."}
    ],
    "education": [
      {"institution": "Universidade do Minho (placeholder)", "course": "Comunicação Social", "start": "2017", "end": "2020"}
    ],
    "certificates": [{"name": "Curso de Jornalismo Desportivo (placeholder)", "issuer": "CENJOR", "year": "2021"}],
    "skills": [{"label": "Escrita", "group": "Conteúdo"}, {"label": "Edição de vídeo", "group": "Produção"}],
    "languages": [{"name": "Português", "level": "native"}, {"name": "Inglês", "level": "C1"}],
    "awards": [{"name": "Placeholder", "year": "2022", "description": "A preencher."}],
    "volunteering": [{"org": "Clube local (placeholder)", "role": "Comunicação", "start": "2019", "end": "2020"}]
  },
  "en": {
    "experience": [
      {"company": "Sports Newspaper (placeholder)", "role": "Journalist", "start": "2023", "end": "", "description": "National football coverage."},
      {"company": "Local Radio (placeholder)", "role": "Intern", "start": "2021", "end": "2023", "description": "Sports content production."}
    ],
    "education": [
      {"institution": "University of Minho (placeholder)", "course": "Media & Communication", "start": "2017", "end": "2020"}
    ],
    "certificates": [{"name": "Sports Journalism Course (placeholder)", "issuer": "CENJOR", "year": "2021"}],
    "skills": [{"label": "Writing", "group": "Content"}, {"label": "Video editing", "group": "Production"}],
    "languages": [{"name": "Portuguese", "level": "native"}, {"name": "English", "level": "C1"}],
    "awards": [{"name": "Placeholder", "year": "2022", "description": "To be filled."}],
    "volunteering": [{"org": "Local club (placeholder)", "role": "Communications", "start": "2019", "end": "2020"}]
  }
}
```

- [ ] **Step 8: Write the identity seed script**

Create `scripts/seed-identity.mjs`:
```js
// Seed the cv + aboutPage singletons (per locale) and visitedPlace docs.
// Idempotent: deterministic _ids + createOrReplace.
// Usage: set -a; . ./.env.local; set +a; node scripts/seed-identity.mjs

import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_WRITE_TOKEN;
const apiVersion = '2026-05-19';

if (!projectId || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN.');
  process.exit(1);
}

const key = () => randomUUID().slice(0, 12);
const withKeys = (arr) => arr.map((o) => ({_key: key(), ...o}));
const read = (f) => JSON.parse(readFileSync(join(here, 'seed-data', f), 'utf8'));

const docs = [];

// CV — one doc per locale
const cv = read('cv.json');
for (const lang of ['pt', 'en']) {
  const d = cv[lang];
  docs.push({
    _id: `cv-${lang}`, _type: 'cv', language: lang,
    experience: withKeys(d.experience), education: withKeys(d.education),
    certificates: withKeys(d.certificates), skills: withKeys(d.skills),
    languages: withKeys(d.languages), awards: withKeys(d.awards),
    volunteering: withKeys(d.volunteering)
  });
}

// About — one doc per locale (narrative as a single block)
const about = read('about.json');
for (const lang of ['pt', 'en']) {
  const d = about[lang];
  docs.push({
    _id: `about-${lang}`, _type: 'aboutPage', language: lang,
    narrative: [{_type: 'block', _key: key(), style: 'normal', markDefs: [],
      children: [{_type: 'span', _key: key(), text: d.narrative, marks: []}]}],
    hobbies: withKeys(d.hobbies)
  });
}

// Visited places — locale-neutral
for (const p of read('places.json')) {
  docs.push({_id: `place-${p.id}`, _type: 'visitedPlace', ...p, id: undefined});
}

const mutations = docs.map((doc) => ({createOrReplace: doc}));
const res = await fetch(
  `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`,
  {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
   body: JSON.stringify({mutations})}
);
if (!res.ok) {
  console.error('Seed failed:', res.status, await res.text());
  process.exit(1);
}
console.log(`Seeded ${docs.length} identity docs.`);
```

> Note: `about.json` and `places.json` are created in Task 3; this script is committed now but only runnable after Task 3. That is intentional — the seed runner is shared.

- [ ] **Step 9: Run the schema test + typecheck**

Run: `npx vitest run src/sanity/schema/cv.test.ts && npm run typecheck`
Expected: tests PASS, typecheck clean.

- [ ] **Step 10: Commit**

```bash
git add package.json package-lock.json src/sanity/ scripts/seed-data/cv.json scripts/seed-identity.mjs
git commit -m "feat: add CV Sanity schema, query, seed + map deps"
```

---

### Task 2: `/cv` page + components

**Files:**
- Create: `src/components/Cv/timeline.ts`
- Create: `src/components/Cv/timeline.test.ts`
- Create: `src/components/Cv/CvPage.tsx`
- Create: `src/components/Cv/Timeline.tsx`
- Create: `src/components/Cv/CategoryBlock.tsx`
- Create: `src/components/Cv/DownloadButton.tsx`
- Create: `src/app/(site)/[locale]/cv/page.tsx`
- Modify: `messages/pt.json`, `messages/en.json` (add `Cv` namespace)
- Create: `tests/cv.spec.ts`

- [ ] **Step 1: Write the failing timeline-sort test**

Create `src/components/Cv/timeline.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {sortByStartDesc, type DatedEntry} from './timeline';

const e = (start: string, end = ''): DatedEntry => ({start, end});

describe('sortByStartDesc', () => {
  test('orders most-recent start first', () => {
    const sorted = sortByStartDesc([e('2019'), e('2023'), e('2021')]);
    expect(sorted.map((x) => x.start)).toEqual(['2023', '2021', '2019']);
  });
  test('treats empty/undefined start as oldest', () => {
    const sorted = sortByStartDesc([e('2020'), e('')]);
    expect(sorted[0].start).toBe('2020');
  });
  test('does not mutate the input', () => {
    const input = [e('2019'), e('2023')];
    sortByStartDesc(input);
    expect(input.map((x) => x.start)).toEqual(['2019', '2023']);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run src/components/Cv/timeline.test.ts`
Expected: FAIL ("Cannot find module './timeline'").

- [ ] **Step 3: Implement the sort helper**

Create `src/components/Cv/timeline.ts`:
```ts
export type DatedEntry = {start?: string; end?: string; [k: string]: unknown};

// Most-recent start first. Empty/undefined start sorts last (oldest).
export function sortByStartDesc<T extends DatedEntry>(entries: T[]): T[] {
  const yr = (s?: string) => (s && /\d{4}/.test(s) ? Number(s.match(/\d{4}/)![0]) : -Infinity);
  return [...entries].sort((a, b) => yr(b.start) - yr(a.start));
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `npx vitest run src/components/Cv/timeline.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Build the DownloadButton component**

Create `src/components/Cv/DownloadButton.tsx`:
```tsx
type Props = {url?: string | null; label: string};

export function DownloadButton({url, label}: Props) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="cv-download"
      className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      ↓ {label}
    </a>
  );
}
```

- [ ] **Step 6: Build the Timeline component**

Create `src/components/Cv/Timeline.tsx`:
```tsx
import {sortByStartDesc, type DatedEntry} from './timeline';

type Entry = DatedEntry & {description?: string};
type Props = {title: string; entries: Entry[]; renderHeading: (e: Entry) => string};

export function Timeline({title, entries, renderHeading}: Props) {
  if (!entries?.length) return null;
  return (
    <section className="mb-10" data-testid="cv-timeline">
      <h2 className="mb-4 font-display text-2xl text-text">{title}</h2>
      <ol className="ml-2 border-l-2 border-accent/40 pl-5">
        {sortByStartDesc(entries).map((e, i) => (
          <li key={i} className="relative mb-6 last:mb-0">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-accent" aria-hidden />
            <p className="text-sm text-text-muted">{e.start}{e.end ? `–${e.end}` : '–'}</p>
            <p className="font-medium text-text">{renderHeading(e)}</p>
            {e.description && <p className="mt-1 text-sm text-text-muted">{e.description}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
```

- [ ] **Step 7: Build the CategoryBlock component**

Create `src/components/Cv/CategoryBlock.tsx`:
```tsx
type Props = {title: string; children: React.ReactNode};

// Non-temporal CV sections (skills, languages, certificates, awards, volunteering).
// On mobile it renders as a <details> accordion; open by default on >= md via CSS.
export function CategoryBlock({title, children}: Props) {
  return (
    <details className="mb-6 md:open" open data-testid="cv-block">
      <summary className="cursor-pointer font-display text-2xl text-text md:cursor-default">{title}</summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
```

- [ ] **Step 8: Build the CvPage composition**

Create `src/components/Cv/CvPage.tsx`:
```tsx
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {sanityFetch} from '@/sanity/live';
import {CV_QUERY} from '@/sanity/queries';
import {DownloadButton} from './DownloadButton';
import {Timeline} from './Timeline';
import {CategoryBlock} from './CategoryBlock';

export async function CvPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const {data} = await sanityFetch({query: CV_QUERY, params: {locale}});
  // GROQ result without codegen; cast to any to read fields.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cv = (data ?? {}) as any;
  const t = await getTranslations('Cv');

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-4xl text-text">{t('title')}</h1>
        <DownloadButton url={cv.pdfUrl} label={t('download')} />
      </header>

      <Timeline title={t('experience')} entries={cv.experience ?? []}
        renderHeading={(e) => `${e.role} · ${e.company}`} />
      <Timeline title={t('education')} entries={cv.education ?? []}
        renderHeading={(e) => `${e.course} · ${e.institution}`} />

      {!!cv.skills?.length && (
        <CategoryBlock title={t('skills')}>
          <ul className="flex flex-wrap gap-2">
            {cv.skills.map((s: {label: string}, i: number) => (
              <li key={i} className="rounded-full bg-surface px-3 py-1 text-sm text-text">{s.label}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.languages?.length && (
        <CategoryBlock title={t('languages')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.languages.map((l: {name: string; level: string}, i: number) => (
              <li key={i}>{l.name} — <span className="text-text-muted">{l.level}</span></li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.certificates?.length && (
        <CategoryBlock title={t('certificates')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.certificates.map((c: {name: string; issuer?: string; year?: string}, i: number) => (
              <li key={i}>{c.name}{c.issuer ? ` · ${c.issuer}` : ''}{c.year ? ` (${c.year})` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.awards?.length && (
        <CategoryBlock title={t('awards')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.awards.map((a: {name: string; year?: string}, i: number) => (
              <li key={i}>{a.name}{a.year ? ` (${a.year})` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {!!cv.volunteering?.length && (
        <CategoryBlock title={t('volunteering')}>
          <ul className="flex flex-col gap-1 text-sm text-text">
            {cv.volunteering.map((v: {org: string; role?: string}, i: number) => (
              <li key={i}>{v.org}{v.role ? ` · ${v.role}` : ''}</li>
            ))}
          </ul>
        </CategoryBlock>
      )}

      {cv.pdfUrl && (
        <div className="mt-12 md:hidden">
          <DownloadButton url={cv.pdfUrl} label={t('download')} />
        </div>
      )}
    </main>
  );
}

export async function generateCvMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Cv'});
  return {title: t('title')};
}
```

- [ ] **Step 9: Add the route**

Create `src/app/(site)/[locale]/cv/page.tsx`:
```tsx
import {CvPage, generateCvMetadata} from '@/components/Cv/CvPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateCvMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <CvPage locale={locale} />;
}
```

- [ ] **Step 10: Add translations**

In `messages/pt.json` add a top-level `"Cv"` key:
```json
  "Cv": {
    "title": "Currículo",
    "download": "Descarregar CV (PDF)",
    "experience": "Experiência",
    "education": "Formação",
    "skills": "Competências",
    "languages": "Línguas",
    "certificates": "Certificados",
    "awards": "Prémios",
    "volunteering": "Voluntariado"
  }
```
In `messages/en.json`:
```json
  "Cv": {
    "title": "Curriculum",
    "download": "Download CV (PDF)",
    "experience": "Experience",
    "education": "Education",
    "skills": "Skills",
    "languages": "Languages",
    "certificates": "Certificates",
    "awards": "Awards",
    "volunteering": "Volunteering"
  }
```

- [ ] **Step 11: Write the E2E test**

Create `tests/cv.spec.ts`:
```ts
import {expect, test} from '@playwright/test';

test.describe('cv page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders the PT CV with sections + download', async ({page}) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Currículo');
    await expect(page.getByTestId('cv-download').first()).toBeVisible();
    await expect(page.getByTestId('cv-timeline').first()).toBeVisible();
    await expect(page.getByText('Experiência')).toBeVisible();
  });

  test('renders the EN CV', async ({page}) => {
    await page.goto('/en/cv');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Curriculum');
    await expect(page.getByText('Experience')).toBeVisible();
  });

  test('PRIVACY: no email/phone exposed in the page text', async ({page}) => {
    await page.goto('/cv');
    const body = (await page.locator('main').innerText()).toLowerCase();
    expect(body).not.toMatch(/@[a-z0-9.-]+\.[a-z]{2,}/); // no email
    expect(body).not.toMatch(/\b\d{9}\b/); // no 9-digit phone
  });
});

test.describe('cv page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('renders with an accessible download CTA', async ({page}) => {
    await page.goto('/cv');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('cv-download').first()).toBeVisible();
  });
});
```

- [ ] **Step 12: Seed, then run unit + typecheck + E2E**

Run (seed needs `about.json`/`places.json` from Task 3 — if running Task 2 alone, the E2E still passes with empty CV sections, but for a full check seed after Task 3):
```bash
set -a; . ./.env.local; set +a; node scripts/seed-identity.mjs
npx vitest run src/components/Cv && npm run typecheck
# Fresh-server E2E gate (kill any running next first):
pkill -f next-server; pkill -f "next start"; npx playwright test tests/cv.spec.ts
```
Expected: unit PASS, typecheck clean, E2E PASS.

- [ ] **Step 13: Commit**

```bash
git add src/components/Cv src/app/"(site)"/"[locale]"/cv messages/ tests/cv.spec.ts
git commit -m "feat: add /cv hybrid timeline page (PT/EN, PDF download, privacy)"
```

---

### Task 3: About + visitedPlace schemas + seed data

**Files:**
- Create: `src/sanity/schema/aboutPage.ts`
- Create: `src/sanity/schema/visitedPlace.ts`
- Create: `src/sanity/schema/visitedPlace.test.ts`
- Modify: `src/sanity/schema/index.ts`
- Modify: `src/sanity/config.ts` (i18n list)
- Modify: `src/sanity/queries.ts` (append)
- Create: `scripts/seed-data/about.json`
- Create: `scripts/seed-data/places.json`

- [ ] **Step 1: Write the aboutPage schema**

Create `src/sanity/schema/aboutPage.ts`:
```ts
import {defineArrayMember, defineField, defineType} from 'sanity';

// Per-locale singleton: bio narrative + hobbies + portrait.
export const aboutPage = defineType({
  name: 'aboutPage',
  title: 'About page',
  type: 'document',
  fields: [
    defineField({
      name: 'portrait', title: 'Portrait', type: 'image', options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string', validation: (r) => r.required()})]
    }),
    defineField({name: 'narrative', title: 'Narrative', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({
      name: 'hobbies', title: 'Hobbies', type: 'array',
      of: [defineArrayMember({type: 'object', name: 'hobby', fields: [
        defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
        defineField({name: 'icon', title: 'Icon (emoji or name)', type: 'string'})
      ]})]
    })
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `About (${title ?? '—'})`})}
});
```

- [ ] **Step 2: Write the visitedPlace schema + failing test**

Create `src/sanity/schema/visitedPlace.ts`:
```ts
import {defineField, defineType} from 'sanity';

// Locale-neutral: place names are language-independent (NOT in the i18n plugin).
export const visitedPlace = defineType({
  name: 'visitedPlace',
  title: 'Visited place',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'country', title: 'Country', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'lat', title: 'Latitude', type: 'number', validation: (r) => r.required().min(-90).max(90)}),
    defineField({name: 'lng', title: 'Longitude', type: 'number', validation: (r) => r.required().min(-180).max(180)}),
    defineField({name: 'status', title: 'Status', type: 'string',
      options: {list: ['visited', 'wishlist']}, validation: (r) => r.required()}),
    defineField({name: 'year', title: 'Year visited', type: 'number'})
  ],
  preview: {select: {title: 'name', subtitle: 'status'}}
});
```

Create `src/sanity/schema/visitedPlace.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {visitedPlace} from './visitedPlace';

const names = (visitedPlace.fields ?? []).map((f) => (f as {name: string}).name);

describe('visitedPlace schema', () => {
  test('has geo + status fields', () => {
    for (const f of ['name', 'country', 'lat', 'lng', 'status']) expect(names).toContain(f);
  });
});
```

- [ ] **Step 3: Run to verify it passes**

Run: `npx vitest run src/sanity/schema/visitedPlace.test.ts`
Expected: PASS.

- [ ] **Step 4: Register both schemas + i18n**

Modify `src/sanity/schema/index.ts`:
```ts
import type {SchemaTypeDefinition} from 'sanity';
import {article} from './article';
import {cv} from './cv';
import {aboutPage} from './aboutPage';
import {visitedPlace} from './visitedPlace';
import {bookMeta} from './objects/bookMeta';
import {footballMeta} from './objects/footballMeta';
import {gameMeta} from './objects/gameMeta';
import {travelMeta} from './objects/travelMeta';

export const schemaTypes: SchemaTypeDefinition[] = [
  article, cv, aboutPage, visitedPlace, footballMeta, bookMeta, gameMeta, travelMeta
];
```

Modify `src/sanity/config.ts` i18n list to:
```ts
      schemaTypes: ['article', 'cv', 'aboutPage']
```

- [ ] **Step 5: Add the GROQ queries**

Append to `src/sanity/queries.ts`:
```ts
// The about singleton for a locale.
export const ABOUT_QUERY = defineQuery(`
  *[_type == "aboutPage" && language == $locale][0]{
    portrait, narrative, hobbies[]{label, icon}
  }
`);

// All visited/wishlist places (locale-neutral), visited first then most-recent year.
export const VISITED_PLACES_QUERY = defineQuery(`
  *[_type == "visitedPlace"] | order(status asc, year desc){
    name, country, lat, lng, status, year
  }
`);
```

- [ ] **Step 6: Write the about + places seed data**

Create `scripts/seed-data/about.json`:
```json
{
  "pt": {
    "narrative": "Rui Lopes, 29 anos, de Braga. Apaixonado por futebol, livros, videojogos e por explorar o mundo. Quero ser um jornalista desportivo de qualidade — este site é a minha expressão dessas paixões. (Texto placeholder.)",
    "hobbies": [
      {"label": "Futebol", "icon": "⚽"}, {"label": "Leitura", "icon": "📚"},
      {"label": "Videojogos", "icon": "🎮"}, {"label": "Viagens", "icon": "✈️"}
    ]
  },
  "en": {
    "narrative": "Rui Lopes, 29, from Braga. Passionate about football, books, games and exploring the world. I want to be a quality sports journalist — this site is my expression of those passions. (Placeholder text.)",
    "hobbies": [
      {"label": "Football", "icon": "⚽"}, {"label": "Reading", "icon": "📚"},
      {"label": "Games", "icon": "🎮"}, {"label": "Travel", "icon": "✈️"}
    ]
  }
}
```

Create `scripts/seed-data/places.json`:
```json
[
  {"id": "braga", "name": "Braga", "country": "Portugal", "lat": 41.55, "lng": -8.42, "status": "visited", "year": 2024},
  {"id": "lisboa", "name": "Lisboa", "country": "Portugal", "lat": 38.72, "lng": -9.14, "status": "visited", "year": 2023},
  {"id": "madrid", "name": "Madrid", "country": "Spain", "lat": 40.42, "lng": -3.70, "status": "visited", "year": 2022},
  {"id": "london", "name": "London", "country": "United Kingdom", "lat": 51.51, "lng": -0.13, "status": "visited", "year": 2019},
  {"id": "tokyo", "name": "Tokyo", "country": "Japan", "lat": 35.68, "lng": 139.69, "status": "wishlist"},
  {"id": "rio", "name": "Rio de Janeiro", "country": "Brazil", "lat": -22.91, "lng": -43.17, "status": "wishlist"}
]
```

- [ ] **Step 7: Run the seed + verify it succeeds**

Run:
```bash
set -a; . ./.env.local; set +a; node scripts/seed-identity.mjs
```
Expected: `Seeded 10 identity docs.` (2 cv + 2 about + 6 places).

- [ ] **Step 8: Run schema tests + typecheck**

Run: `npx vitest run src/sanity/schema && npm run typecheck`
Expected: PASS, clean.

- [ ] **Step 9: Commit**

```bash
git add src/sanity scripts/seed-data/about.json scripts/seed-data/places.json
git commit -m "feat: add aboutPage + visitedPlace schemas, queries, seed"
```

---

### Task 4: WorldMap component + projection helper

**Files:**
- Create: `src/components/WorldMap/projection.ts`
- Create: `src/components/WorldMap/projection.test.ts`
- Create: `src/components/WorldMap/WorldMap.tsx`

- [ ] **Step 1: Write the failing projection test**

Create `src/components/WorldMap/projection.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {createProjection, projectPlaces, type Place} from './projection';

const W = 800, H = 400;
const places: Place[] = [
  {name: 'Lisboa', country: 'PT', lat: 38.72, lng: -9.14, status: 'visited'},
  {name: 'Tokyo', country: 'JP', lat: 35.68, lng: 139.69, status: 'wishlist'}
];

describe('projection', () => {
  test('createProjection returns a function mapping [lng,lat] to on-canvas points', () => {
    const p = createProjection(W, H);
    const lisbon = p([-9.14, 38.72])!;
    expect(lisbon[0]).toBeGreaterThan(0);
    expect(lisbon[0]).toBeLessThan(W);
    expect(lisbon[1]).toBeGreaterThan(0);
    expect(lisbon[1]).toBeLessThan(H);
  });

  test('projectPlaces preserves name + status and produces in-bounds coords', () => {
    const pts = projectPlaces(places, W, H);
    expect(pts).toHaveLength(2);
    expect(pts[0]).toMatchObject({name: 'Lisboa', status: 'visited'});
    for (const pt of pts) {
      expect(pt.x).toBeGreaterThanOrEqual(0);
      expect(pt.x).toBeLessThanOrEqual(W);
    }
  });

  test('a more easterly place projects further right', () => {
    const [lisbon, tokyo] = projectPlaces(places, W, H);
    expect(tokyo.x).toBeGreaterThan(lisbon.x); // Tokyo (139°E) east of Lisbon (9°W)
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx vitest run src/components/WorldMap/projection.test.ts`
Expected: FAIL ("Cannot find module './projection'").

- [ ] **Step 3: Implement the projection helper**

Create `src/components/WorldMap/projection.ts`:
```ts
import {geoNaturalEarth1, type GeoProjection} from 'd3-geo';

export type Place = {name: string; country: string; lat: number; lng: number; status: 'visited' | 'wishlist'; year?: number};
export type ProjectedPlace = Place & {x: number; y: number};

// Deterministic full-world projection fitted to the SVG box. Shared by the
// country paths and the pins so they always align.
export function createProjection(width: number, height: number): GeoProjection {
  return geoNaturalEarth1()
    .scale(width / 6.2)
    .translate([width / 2, height / 2]);
}

export function projectPlaces(places: Place[], width: number, height: number): ProjectedPlace[] {
  const project = createProjection(width, height);
  return places.flatMap((p) => {
    const xy = project([p.lng, p.lat]);
    if (!xy) return [];
    return [{...p, x: xy[0], y: xy[1]}];
  });
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `npx vitest run src/components/WorldMap/projection.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Build the WorldMap component**

Create `src/components/WorldMap/WorldMap.tsx`:
```tsx
'use client';

import {useMemo, useState} from 'react';
import {geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import worldData from 'world-atlas/countries-110m.json';
import {createProjection, projectPlaces, type Place} from './projection';

const WIDTH = 960;
const HEIGHT = 480;

type Props = {places: Place[]};

export function WorldMap({places}: Props) {
  const [hover, setHover] = useState<string | null>(null);

  const {countries, pins} = useMemo(() => {
    const projection = createProjection(WIDTH, HEIGHT);
    const path = geoPath(projection);
    // world-atlas topojson → GeoJSON FeatureCollection
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fc = feature(worldData as any, (worldData as any).objects.countries) as any;
    const countries = fc.features.map((f: any, i: number) => ({d: path(f) ?? '', key: i}));
    return {countries, pins: projectPlaces(places, WIDTH, HEIGHT)};
  }, [places]);

  return (
    <div className="w-full" data-testid="world-map">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img"
        aria-label="Map of visited and wishlist places">
        <g>
          {countries.map((c: {d: string; key: number}) => (
            <path key={c.key} d={c.d} className="fill-surface stroke-text/15" strokeWidth={0.5} />
          ))}
        </g>
        <g>
          {pins.map((p) => (
            <g key={p.name} onMouseEnter={() => setHover(p.name)} onMouseLeave={() => setHover(null)}>
              <circle
                cx={p.x} cy={p.y} r={5}
                data-status={p.status}
                className={p.status === 'visited'
                  ? 'fill-accent'
                  : 'fill-transparent stroke-accent'}
                strokeWidth={p.status === 'wishlist' ? 1.5 : 0}
                strokeDasharray={p.status === 'wishlist' ? '3 2' : undefined}
              />
              {hover === p.name && (
                <text x={p.x + 8} y={p.y + 4} className="fill-text text-[11px]">
                  {p.name}{p.year ? ` (${p.year})` : ''}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
```

> If TypeScript errors on the JSON import, add `"resolveJsonModule": true` to `tsconfig.json` `compilerOptions` (Next 16 enables it by default; verify before adding).

- [ ] **Step 6: Run unit + typecheck**

Run: `npx vitest run src/components/WorldMap && npm run typecheck`
Expected: PASS, clean.

- [ ] **Step 7: Commit**

```bash
git add src/components/WorldMap
git commit -m "feat: add WorldMap component (d3-geo + topojson)"
```

---

### Task 5: `/eu` page + components

**Files:**
- Create: `src/components/About/AboutPage.tsx`
- Create: `src/app/(site)/[locale]/eu/page.tsx`
- Modify: `messages/pt.json`, `messages/en.json` (add `About` namespace)
- Create: `tests/about.spec.ts`

- [ ] **Step 1: Build the AboutPage component**

Create `src/components/About/AboutPage.tsx`:
```tsx
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {Link} from '@/i18n/navigation';
import {sanityFetch} from '@/sanity/live';
import {urlFor} from '@/sanity/image';
import {ABOUT_QUERY, VISITED_PLACES_QUERY} from '@/sanity/queries';
import {WorldMap} from '@/components/WorldMap/WorldMap';

export async function AboutPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: aboutData}, {data: placesData}] = await Promise.all([
    sanityFetch({query: ABOUT_QUERY, params: {locale}}),
    sanityFetch({query: VISITED_PLACES_QUERY, params: {}})
  ]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const about = (aboutData ?? {}) as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const places = (placesData ?? []) as any[];
  const t = await getTranslations('About');

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      {/* Inverted 50/50 vs the hero: portrait LEFT, narrative RIGHT (stack on mobile). */}
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="order-1">
          {about.portrait && (
            <img
              src={urlFor(about.portrait).width(800).url()}
              alt={about.portrait.alt ?? ''}
              className="w-full rounded-2xl object-cover"
            />
          )}
        </div>
        <div className="order-2">
          <h1 className="mb-4 font-display text-4xl text-text">{t('title')}</h1>
          <div className="prose-sm text-text-muted">
            <PortableText value={about.narrative ?? []} />
          </div>
          {!!about.hobbies?.length && (
            <ul className="mt-6 flex flex-wrap gap-2" data-testid="hobbies">
              {about.hobbies.map((h: {label: string; icon?: string}, i: number) => (
                <li key={i} className="rounded-full bg-surface px-3 py-1 text-sm text-text">
                  {h.icon ? `${h.icon} ` : ''}{h.label}
                </li>
              ))}
            </ul>
          )}
          <Link href="/cv" data-testid="cv-cta"
            className="mt-8 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition hover:opacity-90">
            {t('cvCta')}
          </Link>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="mb-4 font-display text-2xl text-text">{t('mapTitle')}</h2>
        <WorldMap places={places} />
      </section>
    </main>
  );
}

export async function generateAboutMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'About'});
  return {title: t('title')};
}
```

> `urlFor` is the existing helper in `src/sanity/image.ts`. Confirm its exported name during implementation; if it differs, adjust the import.

- [ ] **Step 2: Add the route**

Create `src/app/(site)/[locale]/eu/page.tsx`:
```tsx
import {AboutPage, generateAboutMetadata} from '@/components/About/AboutPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateAboutMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <AboutPage locale={locale} />;
}
```

- [ ] **Step 3: Add translations**

`messages/pt.json` add:
```json
  "About": {
    "title": "Eu",
    "cvCta": "Ver o meu currículo",
    "mapTitle": "Onde já estive"
  }
```
`messages/en.json` add:
```json
  "About": {
    "title": "About me",
    "cvCta": "See my curriculum",
    "mapTitle": "Where I've been"
  }
```

- [ ] **Step 4: Write the E2E test**

Create `tests/about.spec.ts`:
```ts
import {expect, test} from '@playwright/test';

test.describe('about page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders the PT about page with map + hobbies + CV CTA', async ({page}) => {
    await page.goto('/eu');
    await expect(page.getByRole('heading', {level: 1})).toContainText('Eu');
    await expect(page.getByTestId('hobbies')).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
    await expect(page.locator('[data-status="visited"]').first()).toBeVisible();
  });

  test('CV CTA routes to /cv', async ({page}) => {
    await page.goto('/eu');
    await page.getByTestId('cv-cta').click();
    await expect(page).toHaveURL(/\/cv$/);
  });

  test('renders the EN about page', async ({page}) => {
    await page.goto('/en/about');
    await expect(page.getByRole('heading', {level: 1})).toContainText('About me');
    await expect(page.getByTestId('world-map')).toBeVisible();
  });
});

test.describe('about page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows the map', async ({page}) => {
    await page.goto('/eu');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('world-map')).toBeVisible();
  });
});
```

- [ ] **Step 5: Run full unit + typecheck + fresh-server E2E**

Run:
```bash
npx vitest run && npm run typecheck
pkill -f next-server; pkill -f "next start"; npx playwright test tests/about.spec.ts tests/cv.spec.ts
```
Expected: all unit PASS, typecheck clean, E2E PASS.

- [ ] **Step 6: Visual verification (mobile / tablet / desktop)**

Run `npm run dev` (port 3013). Open `/eu` and `/cv` at <768, 768–1024, >1024. Confirm: `/eu` portrait left + narrative right on desktop, stacked on mobile; map pins visible and aligned; `/cv` timeline + accordions; download CTA prominent.

- [ ] **Step 7: Commit**

```bash
git add src/components/About src/app/"(site)"/"[locale]"/eu messages/ tests/about.spec.ts
git commit -m "feat: add /eu about page with world map (PT/EN)"
```

---

### Task 6: ADR 007 + docs + graphify

**Files:**
- Create: `docs/decisions/007-identity-pages-map.md`
- Modify: `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md`, `docs/ROADMAP.md`

- [ ] **Step 1: Write ADR 007**

Create `docs/decisions/007-identity-pages-map.md`:
```markdown
# 007 — Identity pages content model + world map rendering

## Context
F4 builds `/eu` and `/cv`. Two decisions needed: where identity content lives, and how to render the interactive world map.

## Decision
- **Content in Sanity.** New schemas: `cv` + `aboutPage` (per-locale singletons via the i18n plugin); `visitedPlace` (locale-neutral docs). Consistent with the F3 CMS principle; bilingual via the existing plugin; SSG + Live revalidation.
- **World map = `d3-geo` + `topojson-client` + `world-atlas`**, in an isolated `<WorldMap>` client component. `react-simple-maps` was rejected: unmaintained (last publish 2023-07) and peer-caps at React 18 while the project is React 19. The d3-geo primitives are maintained and framework-agnostic; the component is reusable for the `/futebol` groundhopping map (F5).
- **CV PDF = Sanity file asset** on the `cv` doc (Rui-controlled, no deploy). PDF generation from content was rejected as over-engineering.

## Consequences
- Two Studio singletons + a places collection for Rui to edit.
- The map ships its own projection (`createProjection`) shared by country paths + pins, unit-tested via a pure helper.
- Privacy: the `cv` schema deliberately omits contact fields; `/cv` exposes no email/phone (E2E-asserted).
```

- [ ] **Step 2: Update STATUS, DEVLOG, CHANGELOG, ROADMAP**

- `docs/STATUS.md`: set Phase to "F4 complete → next F5 (thematic pages)"; summarise both pages, schemas, map lib choice, seed, env note (`SANITY_API_WRITE_TOKEN` for `seed-identity.mjs`, local only). Next step = F5 (install `ui-ux-pro-max` reference at phase start).
- `docs/DEVLOG.md`: append a dated F4 entry.
- `CHANGELOG.md`: add `/eu`, `/cv`, WorldMap, identity schemas under Added.
- `docs/ROADMAP.md`: check off both F4 items + "Done when".

- [ ] **Step 3: Refresh the knowledge graph (phase end)**

Run: `graphify update .`
Expected: graph refreshed (AST, no API cost).

- [ ] **Step 4: Commit**

```bash
git add docs CHANGELOG.md graphify-out
git commit -m "docs: close out F4 (identity pages) + ADR 007"
```

---

## Self-Review

**Spec coverage:**
- Sanity-for-both → Tasks 1, 3. ✓
- d3-geo map component → Task 4. ✓
- `/cv` hybrid layout (timeline + blocks) → Task 2. ✓
- PDF = Sanity file asset → Task 1 (schema) + Task 2 (DownloadButton). ✓
- About narrative in Sanity → Task 3 + Task 5. ✓
- Seed placeholder → Tasks 1, 3 (data) + seed script. ✓
- 2-task split (/cv then /eu) → Tasks 2 then 5; shared schema infra factored into 1 & 3. ✓
- ADR 007 → Task 6. ✓
- Privacy (no contact) → cv schema (Task 1) + E2E (Task 2). ✓
- Tests: pure-helper unit (timeline sort, projection, schema fields) + Playwright E2E. ✓
- SSG + Live → pages use `sanityFetch`/`<SanityLive>` like F3 (no `[slug]`, no token gating needed). ✓

**Type consistency:** `Place`/`ProjectedPlace` defined in `projection.ts`, imported by `WorldMap.tsx` + tests. `DatedEntry`/`sortByStartDesc` defined in `timeline.ts`, used in `Timeline.tsx` + tests. `CV_QUERY`/`ABOUT_QUERY`/`VISITED_PLACES_QUERY` defined in Task 1/3, consumed in Tasks 2/5. Seed `_id`s (`cv-pt`, `about-pt`, `place-braga`) consistent between script + data.

**Placeholder scan:** No TBD/TODO; every code step shows full code. Two flagged verifications (resolveJsonModule already-on; `urlFor` export name) are explicit checks, not gaps.
