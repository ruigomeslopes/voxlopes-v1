# F5 `/videojogos` (games collection page) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `/videojogos` (`/en/games`) thematic landing — a "B-Terrosa" games collection: a now-playing spotlight hero, clickable status counters, and a cover-art mosaic of finished games, all within the locked Terrosa design system.

**Architecture:** Mirror the `/livros`/`/futebol` pattern (per-locale `*Page` singleton + GROQ + server landing component composing focused sub-components). No new content type — the existing `gameMeta` (`status`/`rating`/`platforms`) drives everything; a SINGLE `GAMES_QUERY` is fetched once and counters/spotlight/mosaic are derived in JS. SSG, same baked-data tradeoff as the prior thematic pages.

**Tech Stack:** Next 16 (App Router, RSC), next-intl (PT default / EN `/en`), Sanity (embedded Studio, doc i18n plugin, Live Content API), Tailwind 4, Vitest (unit), Playwright (E2E).

---

## File structure

| File | Responsibility |
|------|----------------|
| `src/components/Videojogos/videojogos.ts` (create) | Types (`GameStatus`, `GameCard`, `GameStats`, `Spotlight`); pure helpers `splitByStatus`, `countStats`, `pickSpotlight` |
| `src/components/Videojogos/videojogos.test.ts` (create) | Unit tests for the helpers |
| `src/components/Videojogos/VideojogosPage.tsx` (create) | Server: fetch 2 queries, derive splits, compose 4 sections + metadata |
| `src/components/Videojogos/NowPlayingHero.tsx` (create) | Server: split hero + now-playing spotlight card |
| `src/components/Videojogos/GameCounters.tsx` (create) | Server: 3 clickable status pills |
| `src/components/Videojogos/FinishedMosaic.tsx` (create) | Server: cover-art grid + rating overlay |
| `src/sanity/schema/videojogosPage.ts` (create) | Per-locale `videojogosPage` singleton |
| `src/sanity/schema/index.ts` (modify) | Register `videojogosPage` |
| `src/sanity/config.ts` (modify) | Add `videojogosPage` to the i18n plugin's `schemaTypes` |
| `src/sanity/queries.ts` (modify) | Add `VIDEOJOGOS_PAGE_QUERY`, `GAMES_QUERY` |
| `src/i18n/messages/pt.json` (modify) | Add `Videojogos` namespace |
| `src/i18n/messages/en.json` (modify) | Add `Videojogos` namespace |
| `src/app/(site)/[locale]/videojogos/page.tsx` (create) | Route → `VideojogosPage` |
| `scripts/seed-data/videojogos-page.json` (create) | `videojogosPage` copy PT/EN |
| `scripts/seed-videojogos.mjs` (create) | Upload `videojogosPage` singleton |
| `tests/videojogos.spec.ts` (create) | Playwright E2E (PT + EN, desktop + mobile) |

**Seed reality (for E2E):** the already-seeded `videojogos` articles are exactly **1 playing** (Elden Ring: SOTE), **1 finished** (Balatro), **1 backlog** (Disco Elysium). So: spotlight = the playing game; each counter = 1; mosaic = 1 tile.

---

### Task 1: `videojogos.ts` types + pure helpers

**Files:**
- Create: `src/components/Videojogos/videojogos.ts`
- Test: `src/components/Videojogos/videojogos.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/components/Videojogos/videojogos.test.ts
import {describe, expect, it} from 'vitest';
import {splitByStatus, countStats, pickSpotlight, type GameCard} from './videojogos';

const game = (over: Partial<GameCard> = {}): GameCard => ({slug: 's', title: 'T', ...over});

describe('splitByStatus', () => {
  it('buckets by status, preserving input order', () => {
    const r = splitByStatus([
      game({slug: 'a', status: 'finished'}),
      game({slug: 'b', status: 'playing'}),
      game({slug: 'c', status: 'finished'}),
      game({slug: 'd', status: 'backlog'})
    ]);
    expect(r.playing.map((g) => g.slug)).toEqual(['b']);
    expect(r.finished.map((g) => g.slug)).toEqual(['a', 'c']);
    expect(r.backlog.map((g) => g.slug)).toEqual(['d']);
  });

  it('ignores games with missing or unknown status', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r = splitByStatus([game({status: undefined}), game({status: 'wat' as any})]);
    expect(r).toEqual({playing: [], finished: [], backlog: []});
  });
});

describe('countStats', () => {
  it('counts per status', () => {
    expect(countStats([game({status: 'playing'}), game({status: 'playing'}), game({status: 'finished'})]))
      .toEqual({playing: 2, finished: 1, backlog: 0});
  });
  it('is all-zero for no games', () => {
    expect(countStats([])).toEqual({playing: 0, finished: 0, backlog: 0});
  });
});

describe('pickSpotlight', () => {
  it('prefers the first playing game', () => {
    expect(pickSpotlight([game({slug: 'p'})], [game({slug: 'b'})])).toEqual({mode: 'playing', game: {slug: 'p', title: 'T'}});
  });
  it('falls back to the first backlog game when nothing is playing', () => {
    const r = pickSpotlight([], [game({slug: 'b'})]);
    expect(r.mode).toBe('backlog');
    expect(r.game?.slug).toBe('b');
  });
  it('is empty when both are empty', () => {
    expect(pickSpotlight([], [])).toEqual({mode: 'empty'});
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/Videojogos/videojogos.test.ts`
Expected: FAIL — `Cannot find module './videojogos'`.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/components/Videojogos/videojogos.ts
export type GameStatus = 'playing' | 'finished' | 'backlog';

export type GameCard = {
  slug: string;
  title: string;
  rating?: number;
  publishedAt?: string;
  platforms?: string[];
  status?: GameStatus;
  // Sanity image ref; rendered via urlFor. Shape isn't needed by the helpers.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  coverImage?: any;
};

export type GameStats = Record<GameStatus, number>;

export type Spotlight = {mode: 'playing' | 'backlog' | 'empty'; game?: GameCard};

const STATUSES: GameStatus[] = ['playing', 'finished', 'backlog'];

function isStatus(s: GameStatus | undefined): s is GameStatus {
  return !!s && STATUSES.includes(s);
}

// Split a (publishedAt-desc) game list into status buckets, preserving order.
export function splitByStatus(games: GameCard[]): Record<GameStatus, GameCard[]> {
  const out: Record<GameStatus, GameCard[]> = {playing: [], finished: [], backlog: []};
  for (const g of games) {
    if (isStatus(g.status)) out[g.status].push(g);
  }
  return out;
}

// Per-status counts.
export function countStats(games: GameCard[]): GameStats {
  const stats: GameStats = {playing: 0, finished: 0, backlog: 0};
  for (const g of games) {
    if (isStatus(g.status)) stats[g.status] += 1;
  }
  return stats;
}

// Spotlight prefers a currently-playing game; else the next backlog game; else empty.
export function pickSpotlight(playing: GameCard[], backlog: GameCard[]): Spotlight {
  if (playing.length) return {mode: 'playing', game: playing[0]};
  if (backlog.length) return {mode: 'backlog', game: backlog[0]};
  return {mode: 'empty'};
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/Videojogos/videojogos.test.ts`
Expected: PASS (7 tests). Also `npx tsc --noEmit` clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/Videojogos/videojogos.ts src/components/Videojogos/videojogos.test.ts
git commit -m "feat: videojogos helpers (splitByStatus, countStats, pickSpotlight)"
```

---

### Task 2: `videojogosPage` singleton schema

**Files:**
- Create: `src/sanity/schema/videojogosPage.ts`
- Modify: `src/sanity/schema/index.ts`
- Modify: `src/sanity/config.ts`

- [ ] **Step 1: Create the schema** (mirrors `livrosPage`/`futebolPage`)

```ts
// src/sanity/schema/videojogosPage.ts
import {defineArrayMember, defineField, defineType} from 'sanity';

// Per-locale singleton: games landing narrative + tagline.
export const videojogosPage = defineType({
  name: 'videojogosPage',
  title: 'Games page',
  type: 'document',
  fields: [
    defineField({name: 'heading', title: 'Heading', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'intro', title: 'Intro', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({name: 'tagline', title: 'Tagline', type: 'string'})
  ],
  preview: {select: {title: 'language'}, prepare: ({title}) => ({title: `Games (${title ?? '—'})`})}
});
```

- [ ] **Step 2: Register in the schema index**

In `src/sanity/schema/index.ts`, add `import {videojogosPage} from './videojogosPage';` and add `videojogosPage` to the `schemaTypes` array right after `futebolPage`. The array currently is:
```ts
export const schemaTypes: SchemaTypeDefinition[] = [article, cv, aboutPage, livrosPage, futebolPage, visitedPlace, stadiumVisit, footballMeta, bookMeta, gameMeta, travelMeta];
```
becomes:
```ts
export const schemaTypes: SchemaTypeDefinition[] = [article, cv, aboutPage, livrosPage, futebolPage, videojogosPage, visitedPlace, stadiumVisit, footballMeta, bookMeta, gameMeta, travelMeta];
```

- [ ] **Step 3: Add to the i18n plugin**

In `src/sanity/config.ts`, add `'videojogosPage'` to the `documentInternationalization` `schemaTypes` (currently `['article', 'cv', 'aboutPage', 'livrosPage', 'futebolPage']`):
```ts
schemaTypes: ['article', 'cv', 'aboutPage', 'livrosPage', 'futebolPage', 'videojogosPage']
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/sanity/schema/videojogosPage.ts src/sanity/schema/index.ts src/sanity/config.ts
git commit -m "feat: videojogosPage singleton schema"
```

---

### Task 3: GROQ queries

**Files:**
- Modify: `src/sanity/queries.ts`

- [ ] **Step 1: Append the two queries** to the end of `src/sanity/queries.ts`

```ts
// The games-page singleton for a locale.
export const VIDEOJOGOS_PAGE_QUERY = defineQuery(`
  *[_type == "videojogosPage" && language == $locale][0]{heading, intro, tagline}
`);

// All game articles for a locale, newest first — counters/spotlight/mosaic are
// derived in JS from this single list.
export const GAMES_QUERY = defineQuery(`
  *[_type == "article" && category == "videojogos" && language == $locale]
  | order(publishedAt desc){
    "slug": slug.current, title, coverImage, publishedAt,
    "status": gameMeta.status, "rating": gameMeta.rating, "platforms": gameMeta.platforms
  }
`);
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/sanity/queries.ts
git commit -m "feat: GROQ queries for /videojogos"
```

---

### Task 4: i18n `Videojogos` namespace

**Files:**
- Modify: `src/i18n/messages/pt.json`
- Modify: `src/i18n/messages/en.json`

- [ ] **Step 1: Add the `Videojogos` namespace to `pt.json`** (top-level key, sibling of `Futebol` — mind comma placement so JSON stays valid)

```json
  "Videojogos": {
    "title": "Videojogos",
    "countersTitle": "A minha coleção",
    "mosaicTitle": "Terminados",
    "counters": {
      "playing": "a jogar",
      "finished": "terminados",
      "backlog": "backlog"
    },
    "nowPlaying": "a jogar agora",
    "nextUp": "próximo na fila",
    "emptySpotlight": "Nada em destaque de momento.",
    "emptyMosaic": "Ainda sem jogos terminados.",
    "cta": "Ver todos os jogos",
    "fallbackHeading": "Videojogos",
    "fallbackIntro": "O que ando a jogar, o que terminei, o que espera na fila.",
    "ratingOutOf": "/10"
  }
```

- [ ] **Step 2: Add the `Videojogos` namespace to `en.json`**

```json
  "Videojogos": {
    "title": "Games",
    "countersTitle": "My collection",
    "mosaicTitle": "Finished",
    "counters": {
      "playing": "playing",
      "finished": "finished",
      "backlog": "backlog"
    },
    "nowPlaying": "now playing",
    "nextUp": "next up",
    "emptySpotlight": "Nothing in the spotlight right now.",
    "emptyMosaic": "No finished games yet.",
    "cta": "See all games",
    "fallbackHeading": "Games",
    "fallbackIntro": "What I'm playing, what I've finished, what's queued up.",
    "ratingOutOf": "/10"
  }
```

- [ ] **Step 3: Verify JSON is valid**

Run: `node -e "require('./src/i18n/messages/pt.json').Videojogos && require('./src/i18n/messages/en.json').Videojogos && console.log('ok')"`
Expected: prints `ok`.

- [ ] **Step 4: Commit**

```bash
git add src/i18n/messages/pt.json src/i18n/messages/en.json
git commit -m "feat: i18n Videojogos namespace"
```

---

### Task 5: `GameCounters` component

**Files:**
- Create: `src/components/Videojogos/GameCounters.tsx`

- [ ] **Step 1: Create the component** (clickable pills → filtered grid; mirrors `BookCounters`, tones identical)

```tsx
// src/components/Videojogos/GameCounters.tsx
import {Link} from '@/i18n/navigation';
import type {GameStats, GameStatus} from './videojogos';

const ORDER: GameStatus[] = ['playing', 'finished', 'backlog'];
const TONE: Record<GameStatus, string> = {
  playing: 'text-[#a85e10] border-[#d98324]',
  finished: 'text-[#2c6e42] border-[#3f8f5a]',
  backlog: 'text-[#6a3fa0] border-[#8a5cc4]'
};

export function GameCounters({stats, labels}: {stats: GameStats; labels: Record<GameStatus, string>}) {
  return (
    <ul className="flex flex-wrap gap-3" data-testid="game-counters">
      {ORDER.map((status) => {
        const count = stats[status];
        const inner = (
          <span className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${TONE[status]}`}>
            <span className="font-display text-lg">{count}</span> {labels[status]}
          </span>
        );
        return (
          <li key={status}>
            {count > 0 ? (
              <Link
                data-testid={`counter-${status}`}
                href={{pathname: '/publicacoes', query: {categoria: 'videojogos', estado: status}}}
              >
                {inner}
              </Link>
            ) : (
              <span data-testid={`counter-${status}`} aria-disabled className="opacity-50">{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Videojogos/GameCounters.tsx
git commit -m "feat: GameCounters component"
```

---

### Task 6: `FinishedMosaic` component

**Files:**
- Create: `src/components/Videojogos/FinishedMosaic.tsx`

- [ ] **Step 1: Create the component** (cover-art grid + rating overlay, tiles link to detail)

```tsx
// src/components/Videojogos/FinishedMosaic.tsx
import Image from 'next/image';
import {Link} from '@/i18n/navigation';
import {urlFor} from '@/sanity/image';
import type {GameCard} from './videojogos';

export function FinishedMosaic({
  games, emptyLabel, ratingOutOf
}: {games: GameCard[]; emptyLabel: string; ratingOutOf: string}) {
  if (!games.length) return <p className="text-text-muted" data-testid="mosaic-empty">{emptyLabel}</p>;

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="finished-mosaic">
      {games.map((g) => (
        <li key={g.slug}>
          <Link
            href={{pathname: '/videojogos/[slug]', params: {slug: g.slug}}}
            data-testid="mosaic-tile"
            className="block overflow-hidden rounded-xl border border-text-muted/15 transition hover:border-accent/40"
          >
            <div className="relative aspect-[3/4] bg-text/5">
              {g.coverImage && (
                <Image
                  src={urlFor(g.coverImage).width(400).fit('max').auto('format').url()}
                  alt={g.coverImage.alt ?? g.title}
                  fill
                  className="object-cover"
                />
              )}
              {g.rating !== undefined && (
                <span className="absolute bottom-2 right-2 rounded-full bg-text/70 px-2 py-0.5 text-xs text-surface">
                  ★ {g.rating}{ratingOutOf}
                </span>
              )}
            </div>
            <h4 className="px-3 py-2 text-sm font-medium text-text">{g.title}</h4>
          </Link>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Videojogos/FinishedMosaic.tsx
git commit -m "feat: FinishedMosaic component"
```

---

### Task 7: `NowPlayingHero` component

**Files:**
- Create: `src/components/Videojogos/NowPlayingHero.tsx`

- [ ] **Step 1: Create the component** (server; split 50/50 narrative + accent-glow spotlight card)

```tsx
// src/components/Videojogos/NowPlayingHero.tsx
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import type {Spotlight} from './videojogos';

type Labels = {nowPlaying: string; nextUp: string; empty: string; ratingOutOf: string};

export function NowPlayingHero({
  heading, tagline, spotlight, labels, children
}: {
  heading: string;
  tagline?: string;
  spotlight: Spotlight;
  labels: Labels;
  children: React.ReactNode; // server-rendered narrative
}) {
  const game = spotlight.game;
  const tag = spotlight.mode === 'playing' ? labels.nowPlaying : labels.nextUp;

  return (
    <section data-testid="now-playing-hero" className="grid items-center gap-10 md:grid-cols-2">
      <div className="order-1">
        <h1 className="mb-4 font-display text-4xl text-text">{heading}</h1>
        <div className="prose-sm text-text-muted">{children}</div>
        {tagline && <p className="mt-4 font-display text-lg text-text-muted">{tagline}</p>}
      </div>

      <div className="order-2">
        {spotlight.mode === 'empty' || !game ? (
          <p className="text-text-muted" data-testid="spotlight-empty">{labels.empty}</p>
        ) : (
          <article
            data-testid="spotlight-card"
            className="flex gap-5 rounded-2xl border border-accent bg-surface p-5 shadow-[0_0_40px_rgba(216,131,36,0.35)]"
          >
            {game.coverImage && (
              <div className="relative aspect-[3/4] w-28 flex-shrink-0 overflow-hidden rounded-lg">
                <Image
                  src={urlFor(game.coverImage).width(320).fit('max').auto('format').url()}
                  alt={game.coverImage.alt ?? game.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-xs text-accent">{tag}</span>
              <h2 className="mt-2 font-display text-xl text-text">{game.title}</h2>
              {game.rating !== undefined && (
                <p className="mt-1 text-accent">★ {game.rating}{labels.ratingOutOf}</p>
              )}
              {!!game.platforms?.length && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {game.platforms.map((p) => (
                    <li key={p} className="rounded-full bg-text/5 px-2 py-0.5 text-xs text-text-muted">{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/Videojogos/NowPlayingHero.tsx
git commit -m "feat: NowPlayingHero component"
```

---

### Task 8: `VideojogosPage` + route

**Files:**
- Create: `src/components/Videojogos/VideojogosPage.tsx`
- Create: `src/app/(site)/[locale]/videojogos/page.tsx`

- [ ] **Step 1: Create `VideojogosPage`** (server; fetches 2 queries, derives splits, composes)

```tsx
// src/components/Videojogos/VideojogosPage.tsx
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {PortableText} from '@portabletext/react';
import {Link} from '@/i18n/navigation';
import {sanityFetch} from '@/sanity/live';
import {VIDEOJOGOS_PAGE_QUERY, GAMES_QUERY} from '@/sanity/queries';
import {splitByStatus, countStats, pickSpotlight, type GameCard} from './videojogos';
import {NowPlayingHero} from './NowPlayingHero';
import {GameCounters} from './GameCounters';
import {FinishedMosaic} from './FinishedMosaic';

export async function VideojogosPage({locale}: {locale: string}) {
  setRequestLocale(locale);
  const [{data: pageData}, {data: gamesData}] = await Promise.all([
    sanityFetch({query: VIDEOJOGOS_PAGE_QUERY, params: {locale}}),
    sanityFetch({query: GAMES_QUERY, params: {locale}})
  ]);

  const t = await getTranslations('Videojogos');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const page = (pageData ?? {}) as any;
  const games = (gamesData ?? []) as GameCard[];

  const {playing, finished, backlog} = splitByStatus(games);
  const stats = countStats(games);
  const spotlight = pickSpotlight(playing, backlog);

  const heading = page.heading ?? t('fallbackHeading');
  const narrative = page.intro?.length
    ? <PortableText value={page.intro} />
    : <p>{t('fallbackIntro')}</p>;

  const counterLabels = {
    playing: t('counters.playing'),
    finished: t('counters.finished'),
    backlog: t('counters.backlog')
  };
  const ratingOutOf = t('ratingOutOf');

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <NowPlayingHero
        heading={heading}
        tagline={page.tagline}
        spotlight={spotlight}
        labels={{nowPlaying: t('nowPlaying'), nextUp: t('nextUp'), empty: t('emptySpotlight'), ratingOutOf}}
      >
        {narrative}
      </NowPlayingHero>

      <section className="mt-14">
        <h2 className="mb-4 font-display text-2xl text-text">{t('countersTitle')}</h2>
        <GameCounters stats={stats} labels={counterLabels} />
      </section>

      <section className="mt-14">
        <h2 className="mb-6 font-display text-2xl text-text">{t('mosaicTitle')}</h2>
        <FinishedMosaic games={finished} emptyLabel={t('emptyMosaic')} ratingOutOf={ratingOutOf} />
      </section>

      <div className="mt-14">
        <Link
          href={{pathname: '/publicacoes', query: {categoria: 'videojogos'}}}
          data-testid="videojogos-cta"
          className="inline-flex rounded-full bg-accent px-6 py-3 text-sm font-medium text-on-accent transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t('cta')}
        </Link>
      </div>
    </main>
  );
}

export async function generateVideojogosMetadata(locale: string) {
  const t = await getTranslations({locale, namespace: 'Videojogos'});
  return {title: t('title')};
}
```

- [ ] **Step 2: Create the route** (mirrors `/livros/page.tsx`)

```tsx
// src/app/(site)/[locale]/videojogos/page.tsx
import {VideojogosPage, generateVideojogosMetadata} from '@/components/Videojogos/VideojogosPage';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return generateVideojogosMetadata(locale);
}

export default async function Page({params}: Props) {
  const {locale} = await params;
  return <VideojogosPage locale={locale} />;
}
```

- [ ] **Step 3: Typecheck + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add "src/app/(site)/[locale]/videojogos/page.tsx" src/components/Videojogos/VideojogosPage.tsx
git commit -m "feat: VideojogosPage compose + /videojogos route"
```

---

### Task 9: Seed data + script

**Files:**
- Create: `scripts/seed-data/videojogos-page.json`
- Create: `scripts/seed-videojogos.mjs`

- [ ] **Step 1: Create `scripts/seed-data/videojogos-page.json`**

```json
{
  "pt": {
    "heading": "Videojogos",
    "intro": "Jogo para desligar e para me perder — às vezes uma tarde inteira sem dar conta. Aqui fica o que ando a jogar, o que terminei e a fila que nunca encolhe.",
    "tagline": "Mais uma ronda."
  },
  "en": {
    "heading": "Games",
    "intro": "I play to switch off and to get lost — sometimes a whole afternoon without noticing. Here's what I'm playing, what I've finished, and the queue that never shrinks.",
    "tagline": "One more round."
  }
}
```

- [ ] **Step 2: Create `scripts/seed-videojogos.mjs`** (singleton-only; mirrors `seed-livros.mjs`)

```js
// scripts/seed-videojogos.mjs
// Seed the videojogosPage singleton (per locale). Idempotent (deterministic _ids).
// Usage: set -a; . ./.env.local; set +a; node scripts/seed-videojogos.mjs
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
const data = JSON.parse(readFileSync(join(here, 'seed-data', 'videojogos-page.json'), 'utf8'));

const docs = ['pt', 'en'].map((lang) => ({
  _id: `videojogosPage-${lang}`, _type: 'videojogosPage', language: lang,
  heading: data[lang].heading,
  intro: [{_type: 'block', _key: key(), style: 'normal', markDefs: [],
    children: [{_type: 'span', _key: key(), text: data[lang].intro, marks: []}]}],
  tagline: data[lang].tagline
}));

const res = await fetch(
  `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}?returnIds=true`,
  {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`},
   body: JSON.stringify({mutations: docs.map((doc) => ({createOrReplace: doc}))})}
);
const json = await res.json();
if (!res.ok) {
  console.error('Seed failed:', JSON.stringify(json, null, 2));
  process.exit(1);
}
console.log(`Seeded ${json.results?.length ?? docs.length} videojogosPage docs.`);
```

- [ ] **Step 3: Run the seed** (requires `SANITY_API_WRITE_TOKEN` in `.env.local`)

Run: `set -a; . ./.env.local; set +a; node scripts/seed-videojogos.mjs`
Expected: `Seeded 2 videojogosPage docs.`

- [ ] **Step 4: Commit**

```bash
git add scripts/seed-data/videojogos-page.json scripts/seed-videojogos.mjs
git commit -m "feat: seed videojogosPage data"
```

---

### Task 10: E2E + full verification gate

**Files:**
- Create: `tests/videojogos.spec.ts`

- [ ] **Step 1: Write the E2E spec** (mirrors `tests/livros.spec.ts`; seed = 1 playing / 1 finished / 1 backlog)

```ts
// tests/videojogos.spec.ts
import {expect, test} from '@playwright/test';

test.describe('videojogos page (desktop)', () => {
  test.use({viewport: {width: 1280, height: 900}});

  test('renders hero + spotlight, counters and mosaic (PT)', async ({page}) => {
    await page.goto('/videojogos');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
    await expect(page.getByTestId('spotlight-card')).toBeVisible(); // seed has a playing game
    await expect(page.getByTestId('game-counters')).toBeVisible();
    await expect(page.getByTestId('finished-mosaic')).toBeVisible();
  });

  test('counters show the seeded numbers', async ({page}) => {
    await page.goto('/videojogos');
    // Seed: 1 playing / 1 finished / 1 backlog.
    await expect(page.getByTestId('counter-playing')).toContainText('1');
    await expect(page.getByTestId('counter-finished')).toContainText('1');
    await expect(page.getByTestId('counter-backlog')).toContainText('1');
  });

  test('a counter links to the filtered grid', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('counter-finished').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=videojogos.*estado=finished/);
  });

  test('a mosaic tile navigates to the game page', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('mosaic-tile').first().click();
    await expect(page).toHaveURL(/\/videojogos\/.+/);
  });

  test('CTA routes to the games-filtered grid', async ({page}) => {
    await page.goto('/videojogos');
    await page.getByTestId('videojogos-cta').click();
    await expect(page).toHaveURL(/\/publicacoes\?.*categoria=videojogos/);
  });

  test('renders the EN page', async ({page}) => {
    await page.goto('/en/games');
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
  });
});

test.describe('videojogos page (mobile)', () => {
  test.use({viewport: {width: 375, height: 720}});
  test('stacks and still shows the hero + counters', async ({page}) => {
    await page.goto('/videojogos');
    await expect(page.getByTestId('now-playing-hero')).toBeVisible();
    await expect(page.getByTestId('game-counters')).toBeVisible();
  });
});
```

> **Note:** the counter assertions assume the seed (1 playing / 1 finished / 1 backlog). If the seeded data differs, adjust the expected numbers to match the actual seed before committing.

- [ ] **Step 2: Run the unit suite**

Run: `npx vitest run`
Expected: all green (existing + the new `videojogos` tests).

- [ ] **Step 3: Run the E2E gate against a FRESH server**

```bash
pkill -f "next start" 2>/dev/null; pkill -f "next-server" 2>/dev/null; true
set -a; . ./.env.local; set +a
npx playwright test tests/videojogos.spec.ts
```
Expected: all `videojogos` E2E green. (Kill any running server first — a reused stale server can mask regressions. Load `.env.local` so the server can read the seeded data.)

- [ ] **Step 4: Full build**

Run: `npm run build`
Expected: build succeeds; `/videojogos` and `/en/games` are static (SSG).

- [ ] **Step 5: Commit**

```bash
git add tests/videojogos.spec.ts
git commit -m "test: e2e for /videojogos (hero spotlight, counters, mosaic, CTA)"
```

---

### Task 11: Docs + close-out

**Files:**
- Modify: `docs/ROADMAP.md`, `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md`

- [ ] **Step 1: `docs/ROADMAP.md`** — check off `/videojogos`:

```md
- [x] `/videojogos`
```

- [ ] **Step 2: `docs/STATUS.md`** — update Phase/Branch/Where-we-are: `/videojogos` done; Next step = `/viagens` (last F5 page). Record: new `videojogosPage` singleton; no new content type (reused `gameMeta`); single `GAMES_QUERY` with counters/spotlight/mosaic derived in JS (cleaner than `/livros`' 4 queries); "B-Terrosa" identity (now-playing spotlight + cover-art mosaic, no neon). Seed command: `set -a; . ./.env.local; set +a; node scripts/seed-videojogos.mjs`. Same SSG-staleness caveat.

- [ ] **Step 3: `docs/DEVLOG.md`** — append a dated entry: the B-Terrosa decision (loved arcade concept, but neon clashed with the locked design system → kept the structure, dropped the neon), single-query derivation, no new schema.

- [ ] **Step 4: `CHANGELOG.md`** — add `/videojogos` games page under the Unreleased `### Added` section.

- [ ] **Step 5: Refresh the knowledge graph (docs changed)**

Run: `graphify update .`
Expected: completes (AST, no API cost).

- [ ] **Step 6: Commit**

```bash
git add docs/ROADMAP.md docs/STATUS.md docs/DEVLOG.md CHANGELOG.md graphify-out
git commit -m "docs: close out /videojogos (F5 third task)"
```

- [ ] **Step 7: `/code-review` the full diff**, address findings, then merge `feat/f5-videojogos` → `main`.

---

## Self-review

**Spec coverage:**
- Concept (B-Terrosa, SSG, no neon) → Tasks 7–8, 10. ✓
- `videojogosPage` singleton → Task 2. ✓
- No new content type (reuse `gameMeta`) → Tasks 3, 1. ✓
- Hero split + now-playing spotlight + backlog fallback + empty → Task 7 (`pickSpotlight` Task 1). ✓
- Counters (3 clickable, → `/publicacoes` filters, zero disabled) → Task 5 (`countStats` Task 1). ✓
- Finished mosaic (cover grid, rating overlay, links, flat by recency, empty) → Task 6. ✓
- CTA → Task 8. ✓
- 2 GROQ queries, JS-derived counters/spotlight/mosaic → Tasks 3, 8. ✓
- i18n `Videojogos` namespace → Task 4. ✓
- Unit (`splitByStatus`/`countStats`/`pickSpotlight`) → Task 1. ✓
- E2E (PT+EN, counters, mosaic nav, CTA, mobile) → Task 10. ✓
- Seed (`videojogos-page.json` + `seed-videojogos.mjs`) → Task 9. ✓
- Routing already configured → no task needed. ✓

**Placeholder scan:** none — every code/test step has complete content. Deferred items (generic status-counter component, shared `pickSpotlight`, shared seed boilerplate; Rui's real copy) are explicitly recorded for STATUS, not implementation gaps.

**Type consistency:** `GameCard`/`GameStatus`/`GameStats`/`Spotlight` defined in Task 1, used identically in Tasks 5–8. `splitByStatus` returns `{playing, finished, backlog}` (Task 1) consumed as such in Task 8. Counter keys `playing|finished|backlog` consistent across `countStats` (1), `GameCounters` (5), i18n (4), `VideojogosPage` labels (8), and E2E `counter-*` testids (10). `ratingOutOf` threaded from i18n (4) → `VideojogosPage` (8) → `FinishedMosaic`/`NowPlayingHero` (6, 7). `estado` values exactly `playing|finished|backlog` matching `ARTICLES_LIST`'s `gameMeta.status == $status`. All `data-testid`s align between components and the E2E spec.

**Out of scope (YAGNI, per spec):** new `gameMeta` fields, now-playing carousel, platform shelves, year-grouped timeline, neon styling.
