# F3a — Content Model + Article Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Author bilingual, theme-typed articles in the embedded Sanity Studio and render each at the localized `/{theme}/[slug]` with a polished template.

**Architecture:** One `article` document type (shared fields + per-theme metadata object schemas, conditional by `category`), doc-level i18n via `@sanity/document-internationalization`, Live Content API (`defineLive`) for fetching/revalidation. Localized dynamic pathnames put articles at `/futebol/[slug]`↔`/football/[slug]` etc.; four thin route folders delegate to one shared `ArticlePage`. Portable Text rendered with `@portabletext/react`.

**Tech Stack:** Next 16 App Router, React 19, Sanity v6 Studio (embedded), next-sanity v13 (Live API), `@sanity/document-internationalization`, `@portabletext/react`, `@sanity/image-url`, next-intl 4, Tailwind 4. Tests: Vitest (pure logic) + manual Studio verification (full E2E is F3c).

**Spec:** `docs/superpowers/specs/2026-06-13-f3a-content-model-design.md`

---

## File Structure

- `src/sanity/category.ts` — `CATEGORIES`, `isValidCategory`, `CATEGORY_META` map (accent token, labelKey, route segment). Pure (+ `category.test.ts`).
- `src/sanity/client.ts` — `createClient`.
- `src/sanity/live.ts` — `defineLive` → `sanityFetch`, `SanityLive` (needs `SANITY_API_READ_TOKEN`).
- `src/sanity/image.ts` — `@sanity/image-url` builder + `urlFor`.
- `src/sanity/queries.ts` — `ARTICLE_BY_SLUG` GROQ + `articleParams()` helper.
- `src/sanity/schema/objects/{footballMeta,bookMeta,gameMeta,travelMeta}.ts` — per-theme metadata objects.
- `src/sanity/schema/article.ts` — document type.
- `src/sanity/schema/index.ts` — `schemaTypes` array.
- `src/sanity/config.ts` — register schema + `documentInternationalization` plugin (modify).
- `src/app/(site)/[locale]/layout.tsx` — mount `<SanityLive />` (modify).
- `src/i18n/routing.ts` — add localized dynamic pathnames (modify).
- `src/components/Article/ArticlePage.tsx` — shared server component (fetch + compose).
- `src/components/Article/ArticleHero.tsx`, `ThemeMeta.tsx`, `PortableBody.tsx` — template pieces.
- `src/app/(site)/[locale]/{futebol,livros,viagens,videojogos}/[slug]/page.tsx` — 4 thin route files.
- `.env.example`, `package.json` — deps + env (modify).

Conventions: single-quote imports, `defineType`/`defineField` from `sanity`, design tokens in Tailwind classes, `data-testid` on testable nodes, server components by default (`'use client'` only when needed).

---

## Task 1: Dependencies + env

**Files:** `package.json`, `.env.example`

- [ ] **Step 1: Install the three deps**

Run: `npm install @sanity/document-internationalization @portabletext/react @sanity/image-url`
Expected: all three appear under `dependencies`.

- [ ] **Step 2: Add the read-token to `.env.example`**

Append to `.env.example`:
```
# Sanity Live Content API read token (server-only, Viewer role) — required by defineLive
SANITY_API_READ_TOKEN=
```

- [ ] **Step 3: Confirm local token presence (do not print it)**

Report whether `.env.local` has `SANITY_API_READ_TOKEN`. If absent, note that the article route + `npm run dev` of it will throw until it is set (create one in the Sanity project, Viewer role). Tests/build that don't import `live.ts` are unaffected.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json .env.example
git commit -m "feat: add sanity content deps and read-token env"
```

---

## Task 2: Category taxonomy (pure logic, TDD)

**Files:** `src/sanity/category.ts`, `src/sanity/category.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/sanity/category.test.ts`:
```ts
import {describe, expect, test} from 'vitest';
import {CATEGORIES, CATEGORY_META, isValidCategory} from './category';

describe('isValidCategory', () => {
  test('accepts the four categories', () => {
    for (const c of CATEGORIES) expect(isValidCategory(c)).toBe(true);
  });
  test('rejects unknown values', () => {
    expect(isValidCategory('musica')).toBe(false);
    expect(isValidCategory('')).toBe(false);
    expect(isValidCategory(undefined)).toBe(false);
  });
});

describe('CATEGORY_META', () => {
  test('has an entry for every category with the required fields', () => {
    for (const c of CATEGORIES) {
      const m = CATEGORY_META[c];
      expect(m.accentVar).toMatch(/^var\(--accent-/);
      expect(typeof m.labelKey).toBe('string');
      expect(m.segment).toBe(c); // PT route segment equals the category id
    }
  });
});
```

- [ ] **Step 2: Run, verify FAIL**

Run: `npx vitest run src/sanity/category.test.ts`
Expected: FAIL — cannot resolve `./category`.

- [ ] **Step 3: Implement**

Create `src/sanity/category.ts`:
```ts
export const CATEGORIES = ['futebol', 'livros', 'viagens', 'videojogos'] as const;
export type Category = (typeof CATEGORIES)[number];

export function isValidCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);
}

type CategoryMeta = {
  accentVar: string; // CSS var for the theme accent (badge tint only)
  labelKey: string; // key under the `Dock` namespace (reuses existing labels)
  segment: Category; // PT route segment (canonical internal pathname segment)
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  futebol: {accentVar: 'var(--accent-futebol)', labelKey: 'football', segment: 'futebol'},
  livros: {accentVar: 'var(--accent-livros)', labelKey: 'books', segment: 'livros'},
  viagens: {accentVar: 'var(--accent-viagens)', labelKey: 'travel', segment: 'viagens'},
  videojogos: {accentVar: 'var(--accent-videojogos)', labelKey: 'games', segment: 'videojogos'}
};
```

- [ ] **Step 4: Run, verify PASS**

Run: `npx vitest run src/sanity/category.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/sanity/category.ts src/sanity/category.test.ts
git commit -m "feat: add article category taxonomy"
```

---

## Task 3: Sanity client, Live API, image builder

**Files:** `src/sanity/client.ts`, `src/sanity/live.ts`, `src/sanity/image.ts`

- [ ] **Step 1: Create `src/sanity/client.ts`**

```ts
import {createClient} from 'next-sanity';

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'placeholder',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2026-05-19',
  useCdn: true
});
```

- [ ] **Step 2: Create `src/sanity/live.ts`**

```ts
import {defineLive} from 'next-sanity/live';
import {client} from './client';

const token = process.env.SANITY_API_READ_TOKEN;

export const {sanityFetch, SanityLive} = defineLive({
  client,
  serverToken: token,
  browserToken: token
});
```

> `defineLive` reads the token at module load. If it is missing, requests fail at runtime — this module is only imported by server code that fetches content, so build/lint/test that don't touch it are unaffected.

- [ ] **Step 3: Create `src/sanity/image.ts`**

```ts
import imageUrlBuilder from '@sanity/image-url';
import type {SanityImageSource} from '@sanity/image-url/lib/types/types';
import {client} from './client';

const builder = imageUrlBuilder(client);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — no errors. `npm run build` — succeeds (these modules are tree-shaken from pages that don't import them; the build must not require the token).
> If the build fails because `defineLive` evaluates the token at import and a page imports `live.ts`, that page isn't created until Task 9 — so the build here should still pass. Report if it doesn't.

- [ ] **Step 5: Commit**

```bash
git add src/sanity/client.ts src/sanity/live.ts src/sanity/image.ts
git commit -m "feat: add sanity client, live api, image builder"
```

---

## Task 4: Per-theme metadata object schemas

**Files:** `src/sanity/schema/objects/footballMeta.ts`, `bookMeta.ts`, `gameMeta.ts`, `travelMeta.ts`

- [ ] **Step 1: Create `bookMeta.ts`**

```ts
import {defineField, defineType} from 'sanity';

export const bookMeta = defineType({
  name: 'bookMeta',
  title: 'Book details',
  type: 'object',
  fields: [
    defineField({name: 'author', title: 'Author', type: 'string'}),
    defineField({
      name: 'rating',
      title: 'Rating (0–5)',
      type: 'number',
      validation: (r) => r.min(0).max(5)
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {list: ['reading', 'read', 'wishlist']}
    })
  ]
});
```

- [ ] **Step 2: Create `gameMeta.ts`**

```ts
import {defineField, defineType} from 'sanity';

export const gameMeta = defineType({
  name: 'gameMeta',
  title: 'Game details',
  type: 'object',
  fields: [
    defineField({
      name: 'platforms',
      title: 'Platforms',
      type: 'array',
      of: [{type: 'string'}]
    }),
    defineField({
      name: 'rating',
      title: 'Rating (0–10)',
      type: 'number',
      validation: (r) => r.min(0).max(10)
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {list: ['playing', 'finished', 'backlog']}
    })
  ]
});
```

- [ ] **Step 3: Create `travelMeta.ts`**

```ts
import {defineField, defineType} from 'sanity';

export const travelMeta = defineType({
  name: 'travelMeta',
  title: 'Travel details',
  type: 'object',
  fields: [
    defineField({name: 'country', title: 'Country', type: 'string'}),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {list: ['done', 'wishlist']}
    })
  ]
});
```

- [ ] **Step 4: Create `footballMeta.ts`**

```ts
import {defineField, defineType} from 'sanity';

export const footballMeta = defineType({
  name: 'footballMeta',
  title: 'Football details',
  type: 'object',
  fields: [
    defineField({
      name: 'subtype',
      title: 'Subtype',
      type: 'string',
      options: {list: ['analysis', 'club', 'live']}
    }),
    defineField({name: 'club', title: 'Club', type: 'string'})
  ]
});
```

- [ ] **Step 5: Verify + commit**

Run: `npx tsc --noEmit` — no errors.
```bash
git add src/sanity/schema/objects
git commit -m "feat: add per-theme metadata object schemas"
```

---

## Task 5: Article document schema

**Files:** `src/sanity/schema/article.ts`

- [ ] **Step 1: Create `article.ts`**

```ts
import {defineArrayMember, defineField, defineType} from 'sanity';

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (r) => r.required()
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {list: ['futebol', 'livros', 'viagens', 'videojogos']},
      validation: (r) => r.required()
    }),
    defineField({name: 'excerpt', title: 'Excerpt', type: 'text', rows: 3}),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string', validation: (r) => r.required()})]
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      validation: (r) => r.required()
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        defineArrayMember({type: 'block'}),
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alt text', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'caption', title: 'Caption', type: 'string'})
          ]
        })
      ]
    }),
    defineField({name: 'footballMeta', title: 'Football details', type: 'footballMeta', hidden: ({document}) => document?.category !== 'futebol'}),
    defineField({name: 'bookMeta', title: 'Book details', type: 'bookMeta', hidden: ({document}) => document?.category !== 'livros'}),
    defineField({name: 'gameMeta', title: 'Game details', type: 'gameMeta', hidden: ({document}) => document?.category !== 'videojogos'}),
    defineField({name: 'travelMeta', title: 'Travel details', type: 'travelMeta', hidden: ({document}) => document?.category !== 'viagens'})
  ],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'coverImage'}
  }
});
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors.
```bash
git add src/sanity/schema/article.ts
git commit -m "feat: add article document schema"
```

---

## Task 6: Schema registry + Studio config (i18n plugin)

**Files:** `src/sanity/schema/index.ts`, `src/sanity/config.ts`

- [ ] **Step 1: Create `src/sanity/schema/index.ts`**

```ts
import type {SchemaTypeDefinition} from 'sanity';
import {article} from './article';
import {bookMeta} from './objects/bookMeta';
import {footballMeta} from './objects/footballMeta';
import {gameMeta} from './objects/gameMeta';
import {travelMeta} from './objects/travelMeta';

export const schemaTypes: SchemaTypeDefinition[] = [
  article,
  footballMeta,
  bookMeta,
  gameMeta,
  travelMeta
];
```

- [ ] **Step 2: Update `src/sanity/config.ts`**

Replace its contents with:
```ts
import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {documentInternationalization} from '@sanity/document-internationalization';
import {schemaTypes} from './schema';

export default defineConfig({
  title: 'voxlopes',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'placeholder',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  basePath: '/studio',
  plugins: [
    structureTool(),
    documentInternationalization({
      supportedLanguages: [
        {id: 'pt', title: 'Português'},
        {id: 'en', title: 'English'}
      ],
      schemaTypes: ['article']
    })
  ],
  schema: {types: schemaTypes}
});
```

> The plugin adds the `language` field to `article` and manages PT/EN translation links — do NOT hand-define a `language` field.

- [ ] **Step 3: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run build` — succeeds. Optionally `npm run dev` and open `/studio` to confirm it loads with the Article type and the language selector.
```bash
git add src/sanity/schema/index.ts src/sanity/config.ts
git commit -m "feat: register schema and document-internationalization plugin"
```

---

## Task 7: Localized dynamic pathnames + SanityLive mount

**Files:** `src/i18n/routing.ts`, `src/app/(site)/[locale]/layout.tsx`

- [ ] **Step 1: Add the article pathnames to `routing.ts`**

In `src/i18n/routing.ts`, add these entries to the `pathnames` object (keep the existing ones):
```ts
    '/futebol/[slug]': {pt: '/futebol/[slug]', en: '/football/[slug]'},
    '/livros/[slug]': {pt: '/livros/[slug]', en: '/books/[slug]'},
    '/viagens/[slug]': {pt: '/viagens/[slug]', en: '/travel/[slug]'},
    '/videojogos/[slug]': {pt: '/videojogos/[slug]', en: '/games/[slug]'}
```
> The internal (canonical) segment is the PT word, so the route folders are `futebol/`, `livros/`, etc.

- [ ] **Step 2: Mount `<SanityLive />` in the locale layout**

In `src/app/(site)/[locale]/layout.tsx`, import it and render it inside the `NextIntlClientProvider` (sibling of `{children}` and `<Dock />`):
```tsx
import {SanityLive} from '@/sanity/live';
```
```tsx
            {children}
            <Dock />
            <SanityLive />
```

- [ ] **Step 3: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run build` — succeeds. (Build now imports `live.ts`; if it errors on the missing token at build time, that's a real issue — report it. `defineLive` should not require the token at build, only at request time.)
```bash
git add src/i18n/routing.ts "src/app/(site)/[locale]/layout.tsx"
git commit -m "feat: add article pathnames and mount SanityLive"
```

---

## Task 8: GROQ query

**Files:** `src/sanity/queries.ts`

- [ ] **Step 1: Create `src/sanity/queries.ts`**

```ts
import {defineQuery} from 'next-sanity';

// One published article for a given category + slug + locale.
export const ARTICLE_BY_SLUG = defineQuery(`
  *[_type == "article"
    && category == $category
    && slug.current == $slug
    && language == $locale][0]{
    _id, title, excerpt, category, publishedAt, language,
    "slug": slug.current,
    coverImage, body,
    footballMeta, bookMeta, gameMeta, travelMeta
  }
`);

export function articleParams(category: string, slug: string, locale: string) {
  return {category, slug, locale};
}
```

- [ ] **Step 2: Verify + commit**

Run: `npx tsc --noEmit` — no errors.
```bash
git add src/sanity/queries.ts
git commit -m "feat: add article-by-slug GROQ query"
```

---

## Task 9: Article template components

**Files:** `src/components/Article/ArticleHero.tsx`, `ThemeMeta.tsx`, `PortableBody.tsx`

- [ ] **Step 1: Create `PortableBody.tsx`** (Portable Text renderer)

```tsx
import {PortableText, type PortableTextComponents} from '@portabletext/react';
import Image from 'next/image';
import {urlFor} from '@/sanity/image';

const components: PortableTextComponents = {
  types: {
    image: ({value}) => (
      <figure className="my-6">
        <Image
          src={urlFor(value).width(1200).fit('max').auto('format').url()}
          alt={value.alt ?? ''}
          width={1200}
          height={800}
          className="h-auto w-full rounded-xl"
        />
        {value.caption && (
          <figcaption className="mt-2 text-center text-sm text-text-muted">{value.caption}</figcaption>
        )}
      </figure>
    )
  },
  block: {
    h2: ({children}) => <h2 className="mt-10 mb-3 font-display text-2xl text-text">{children}</h2>,
    h3: ({children}) => <h3 className="mt-8 mb-2 font-display text-xl text-text">{children}</h3>,
    blockquote: ({children}) => (
      <blockquote className="my-6 border-l-2 border-accent pl-4 italic text-text-muted">{children}</blockquote>
    )
  },
  marks: {
    link: ({value, children}) => (
      <a href={value?.href} rel="noopener noreferrer" className="text-accent underline">
        {children}
      </a>
    )
  }
};

export function PortableBody({value}: {value: unknown[]}) {
  return (
    <div className="prose-base max-w-none leading-relaxed text-text [&>p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6">
      <PortableText value={value as never} components={components} />
    </div>
  );
}
```

- [ ] **Step 2: Create `ThemeMeta.tsx`** (per-theme metadata block)

```tsx
import {useTranslations} from 'next-intl';
import type {Category} from '@/sanity/category';

type Props = {
  category: Category;
  footballMeta?: {subtype?: string; club?: string};
  bookMeta?: {author?: string; rating?: number; status?: string};
  gameMeta?: {platforms?: string[]; rating?: number; status?: string};
  travelMeta?: {country?: string; status?: string};
};

export function ThemeMeta({category, footballMeta, bookMeta, gameMeta, travelMeta}: Props) {
  const t = useTranslations('Article');
  const Row = ({label, value}: {label: string; value?: string | number}) =>
    value === undefined || value === '' ? null : (
      <div className="flex gap-2 text-sm">
        <span className="text-text-muted">{label}:</span>
        <span className="text-text">{value}</span>
      </div>
    );

  return (
    <aside data-testid="theme-meta" className="mb-8 flex flex-col gap-1 rounded-xl border border-border bg-surface/60 p-4">
      {category === 'livros' && bookMeta && (
        <>
          <Row label={t('author')} value={bookMeta.author} />
          <Row label={t('rating')} value={bookMeta.rating !== undefined ? `${bookMeta.rating}/5` : undefined} />
          <Row label={t('status')} value={bookMeta.status && t(`bookStatus.${bookMeta.status}`)} />
        </>
      )}
      {category === 'videojogos' && gameMeta && (
        <>
          <Row label={t('platforms')} value={gameMeta.platforms?.join(', ')} />
          <Row label={t('rating')} value={gameMeta.rating !== undefined ? `${gameMeta.rating}/10` : undefined} />
          <Row label={t('status')} value={gameMeta.status && t(`gameStatus.${gameMeta.status}`)} />
        </>
      )}
      {category === 'viagens' && travelMeta && (
        <>
          <Row label={t('country')} value={travelMeta.country} />
          <Row label={t('status')} value={travelMeta.status && t(`travelStatus.${travelMeta.status}`)} />
        </>
      )}
      {category === 'futebol' && footballMeta && (
        <>
          <Row label={t('subtype')} value={footballMeta.subtype && t(`footballSubtype.${footballMeta.subtype}`)} />
          <Row label={t('club')} value={footballMeta.club} />
        </>
      )}
    </aside>
  );
}
```

> Requires an `Article` i18n namespace (added in Step 4 of this task).

- [ ] **Step 3: Create `ArticleHero.tsx`**

```tsx
import Image from 'next/image';
import {useFormatter, useTranslations} from 'next-intl';
import {urlFor} from '@/sanity/image';
import {CATEGORY_META, type Category} from '@/sanity/category';

type Props = {
  title: string;
  category: Category;
  publishedAt: string;
  coverImage?: {alt?: string};
};

export function ArticleHero({title, category, publishedAt, coverImage}: Props) {
  const t = useTranslations('Dock'); // reuse the localized category labels
  const format = useFormatter();
  const meta = CATEGORY_META[category];

  return (
    <header className="mb-8">
      {coverImage && (
        <div className="relative mb-6 aspect-[16/9] w-full overflow-hidden rounded-2xl">
          <Image
            src={urlFor(coverImage).width(1600).fit('max').auto('format').url()}
            alt={coverImage.alt ?? ''}
            fill
            priority
            className="object-cover"
          />
        </div>
      )}
      <span
        data-testid="category-badge"
        className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-on-accent"
        style={{backgroundColor: meta.accentVar}}
      >
        {t(meta.labelKey)}
      </span>
      <h1 className="mt-3 font-display text-3xl leading-tight text-text md:text-5xl">{title}</h1>
      <time className="mt-2 block text-sm text-text-muted" dateTime={publishedAt}>
        {format.dateTime(new Date(publishedAt), {year: 'numeric', month: 'long', day: 'numeric'})}
      </time>
    </header>
  );
}
```

- [ ] **Step 4: Add the `Article` i18n namespace**

Add to `src/i18n/messages/pt.json` (sibling top-level key):
```json
  "Article": {
    "author": "Autor",
    "rating": "Avaliação",
    "status": "Estado",
    "platforms": "Plataformas",
    "country": "País",
    "subtype": "Tipo",
    "club": "Clube",
    "backToPublications": "Ver todas as publicações",
    "bookStatus": {"reading": "A ler", "read": "Lido", "wishlist": "Lista de desejos"},
    "gameStatus": {"playing": "A jogar", "finished": "Terminado", "backlog": "Backlog"},
    "travelStatus": {"done": "Realizada", "wishlist": "Lista de desejos"},
    "footballSubtype": {"analysis": "Análise & Opinião", "club": "O Meu Clube", "live": "Bancada / Ao Vivo"}
  }
```
And to `src/i18n/messages/en.json`:
```json
  "Article": {
    "author": "Author",
    "rating": "Rating",
    "status": "Status",
    "platforms": "Platforms",
    "country": "Country",
    "subtype": "Type",
    "club": "Club",
    "backToPublications": "See all publications",
    "bookStatus": {"reading": "Reading", "read": "Read", "wishlist": "Wishlist"},
    "gameStatus": {"playing": "Playing", "finished": "Finished", "backlog": "Backlog"},
    "travelStatus": {"done": "Visited", "wishlist": "Wishlist"},
    "footballSubtype": {"analysis": "Analysis & Opinion", "club": "My Club", "live": "Live / Stands"}
  }
```

- [ ] **Step 5: Verify + commit**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors. Validate JSON: `node -e "JSON.parse(require('fs').readFileSync('src/i18n/messages/pt.json')); JSON.parse(require('fs').readFileSync('src/i18n/messages/en.json')); console.log('ok')"` → `ok`.
```bash
git add src/components/Article src/i18n/messages/pt.json src/i18n/messages/en.json
git commit -m "feat: add article template components and i18n"
```

---

## Task 10: Article page + four route files

**Files:** `src/components/Article/ArticlePage.tsx`, `src/app/(site)/[locale]/{futebol,livros,viagens,videojogos}/[slug]/page.tsx`

- [ ] **Step 1: Create the shared `ArticlePage.tsx`**

```tsx
import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {getTranslations} from 'next-intl/server';
import {sanityFetch} from '@/sanity/live';
import {ARTICLE_BY_SLUG} from '@/sanity/queries';
import {type Category} from '@/sanity/category';
import {ArticleHero} from './ArticleHero';
import {ThemeMeta} from './ThemeMeta';
import {PortableBody} from './PortableBody';

type Args = {category: Category; locale: string; slug: string};

export async function ArticlePage({category, locale, slug}: Args) {
  setRequestLocale(locale);
  const {data: article} = await sanityFetch({
    query: ARTICLE_BY_SLUG,
    params: {category, slug, locale}
  });
  if (!article) notFound();
  const t = await getTranslations('Article');

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <ArticleHero
        title={article.title}
        category={category}
        publishedAt={article.publishedAt}
        coverImage={article.coverImage}
      />
      <ThemeMeta
        category={category}
        footballMeta={article.footballMeta}
        bookMeta={article.bookMeta}
        gameMeta={article.gameMeta}
        travelMeta={article.travelMeta}
      />
      <PortableBody value={article.body ?? []} />
      <div className="mt-12">
        <Link href={'/publicacoes' as never} className="text-sm text-accent underline">
          {t('backToPublications')}
        </Link>
      </div>
    </article>
  );
}

export async function generateArticleMetadata({category, locale, slug}: Args) {
  const {data: article} = await sanityFetch({
    query: ARTICLE_BY_SLUG,
    params: {category, slug, locale}
  });
  if (!article) return {};
  return {title: article.title, description: article.excerpt ?? undefined};
}
```

> `sanityFetch`'s returned `data` is loosely typed; the property accesses above are fine for runtime. (Typed GROQ codegen is out of scope for F3a.)

- [ ] **Step 2: Create the four thin route files**

Each delegates with its category hardcoded. Create `src/app/(site)/[locale]/futebol/[slug]/page.tsx`:
```tsx
import {ArticlePage, generateArticleMetadata} from '@/components/Article/ArticlePage';

type Props = {params: Promise<{locale: string; slug: string}>};

export async function generateMetadata({params}: Props) {
  const {locale, slug} = await params;
  return generateArticleMetadata({category: 'futebol', locale, slug});
}

export default async function Page({params}: Props) {
  const {locale, slug} = await params;
  return <ArticlePage category="futebol" locale={locale} slug={slug} />;
}
```

Create the same file at `livros/[slug]/page.tsx` (category `'livros'`), `viagens/[slug]/page.tsx` (`'viagens'`), `videojogos/[slug]/page.tsx` (`'videojogos'`) — identical except the literal category string.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — no errors. `npm run lint` — no errors. `npm run build` — succeeds; the four routes appear (dynamic `ƒ`).
> The build needs `SANITY_API_READ_TOKEN` only if it tries to fetch at build time. These routes are dynamic (no `generateStaticParams` yet), so they render on demand — the build should pass without the token. If the build fetches and fails, report it.

- [ ] **Step 4: Commit**

```bash
git add src/components/Article/ArticlePage.tsx "src/app/(site)/[locale]/futebol" "src/app/(site)/[locale]/livros" "src/app/(site)/[locale]/viagens" "src/app/(site)/[locale]/videojogos"
git commit -m "feat: add article page and theme route files"
```

---

## Task 11: Manual verification in Studio

**Files:** none (verification only)

- [ ] **Step 1: Ensure the token is set**

Confirm `.env.local` has `SANITY_API_READ_TOKEN` (and `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET`). Without the token the article route throws. Do not print the token.

- [ ] **Step 2: Create one bilingual article**

`npm run dev`, open `http://localhost:3000/studio`. Create an `article`: category `livros`, fill title/slug/excerpt/cover (with alt)/publishedAt, add a few body blocks + one image, fill `bookMeta`. Use the language selector to create both a PT and an EN version (linked by the i18n plugin). Publish both.

- [ ] **Step 3: Verify the rendered page**

Visit `/livros/<pt-slug>` and `/en/books/<en-slug>`. Confirm: hero (cover auto-oriented, title in Fraunces, category badge tinted with the books accent, localized date), the book metadata block (author/rating/status localized), Portable Text body (headings, image with caption), and the back-to-publications link. Check the 3 breakpoints + light/dark. Report what you saw; if anything is wrong, fix the relevant component and re-verify.

- [ ] **Step 4: No commit** (verification only; any fixes commit under their component's message).

---

## Task 12: Verification gate + docs

**Files:** `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md`

- [ ] **Step 1: Run the gate**

```bash
npx vitest run
npx tsc --noEmit
npm run lint
npm run build
```
Expected: all green. (Playwright E2E for the article page is deferred to F3c — note that, don't add it here.)

- [ ] **Step 2: Update docs**

- `docs/STATUS.md`: F3a done (content model + article template); next is F3b (publications grid). Note the new env var `SANITY_API_READ_TOKEN` must be in Vercel.
- `docs/DEVLOG.md`: append an entry (hybrid model, Live API + read token, localized article pathnames, Portable Text, manual-verified pending F3c E2E).
- `CHANGELOG.md`: add the content model + article template under Added.
- (ROADMAP F3 stays unchecked until F3b + F3c complete; optionally note F3a done inline.)

- [ ] **Step 3: Commit + graph**

```bash
git add docs/STATUS.md docs/DEVLOG.md CHANGELOG.md
git commit -m "docs: close out F3a content model + article template"
graphify update .
```
> Phase-end full graph refresh happens when all of F3 (a+b+c) completes, per AGENTS.md; F3a is a sub-project, so a normal `graphify update .` here is enough.

---

## Self-Review notes

- **Spec coverage:** hybrid model — article doc (Task 5) + 4 meta objects (Task 4); i18n plugin + Studio config (Task 6); client/live/image (Task 3); category taxonomy unit-tested (Task 2); localized dynamic pathnames + SanityLive (Task 7); GROQ (Task 8); template — hero/badge/date, theme-meta block, Portable Text, accent-on-badge-only (Task 9); article route + 4 thin files + generateMetadata (Task 10); manual Studio verification (Task 11); deps + read-token env (Task 1). E2E correctly deferred to F3c. All spec sections covered.
- **Type consistency:** `Category`/`CATEGORIES`/`CATEGORY_META` (Task 2) used in Tasks 9–10; `sanityFetch`/`SanityLive` (Task 3) used in Tasks 7, 10; `ARTICLE_BY_SLUG`/params (Task 8) used in Task 10; meta object names (`footballMeta`…) defined Task 4, referenced by `article` (Task 5) and consumed by `ThemeMeta` (Task 9); `Article` i18n keys defined Task 9 used by `ThemeMeta`/`ArticlePage`. Route folders are the PT canonical segments matching the routing keys (Task 7).
- **Token risk flagged:** Tasks 3, 7, 10 each note the build must not require the token (dynamic routes, no build-time fetch); if any step's build fails on the missing token, that's reported rather than worked around.
- **Deferred deliberately:** typed GROQ codegen, webhooks (Live API covers), article E2E (F3c), theme index pages (F5).
