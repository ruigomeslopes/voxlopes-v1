# F0 — Process Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the self-sustaining development foundation for voxlopes: canonical docs, ADRs, session protocol (CLAUDE.md), repo reorganization, and graphify knowledge-graph integration.

**Architecture:** Pure docs-as-code phase — no application code. All project state lives in versioned markdown under `docs/`; original research material is archived under `_reference/`; graphify indexes everything and auto-rebuilds via a post-commit hook. Done criterion: a fresh Claude session can resume work from `docs/STATUS.md` alone.

**Tech Stack:** Git, Markdown, graphify CLI (already installed as user skill).

**Source of truth:** `docs/superpowers/specs/2026-06-12-voxlopes-website-design.md` (approved design).

---

### Task 1: Reorganize repository into `_reference/` and add `.gitignore`

**Files:**
- Create: `.gitignore`
- Move: `PRD/` → `_reference/PRD/`, `CMS/` → `_reference/CMS/`, `demos/` → `_reference/demos/`, `imagens/` → `_reference/imagens/`

- [ ] **Step 1: Move source material into `_reference/`**

All four folders are currently untracked, so plain `mv` (not `git mv`):

```bash
cd /Users/diogosilva/Projects/voxlopes-v1
mkdir -p _reference
mv PRD CMS demos imagens _reference/
rm -f .DS_Store _reference/PRD/.DS_Store
```

- [ ] **Step 2: Create `.gitignore`**

`_reference/imagens/` stays out of git deliberately: 31 HEIC photos (~60MB+ of binaries) would bloat the repo forever; they live locally and will enter the project via the Sanity asset pipeline in F6. `graphify-out/` is generated and rebuilt by the post-commit hook — tracking it would dirty every commit.

```gitignore
# OS
.DS_Store

# Generated
graphify-out/

# Heavy binary source photos (enter the site via Sanity assets, see docs/PRD.md)
_reference/imagens/

# Dependencies & builds (for later phases)
node_modules/
.next/
.env*
!.env.example
```

- [ ] **Step 3: Verify expected state**

Run: `ls /Users/diogosilva/Projects/voxlopes-v1` — Expected: `CHANGELOG.md`(absent for now is OK), `_reference`, `docs`, `.gitignore` (hidden), nothing else from the old layout.
Run: `git status --short` — Expected: `.gitignore` and `_reference/` (without `imagens/`) listed as untracked; no `PRD/`, `CMS/`, `demos/`, `imagens/` at root.

- [ ] **Step 4: Commit**

```bash
git add .gitignore _reference
git commit -m "chore: archive source material under _reference and add gitignore"
```

Run: `git show --stat HEAD | head -30` — Expected: markdown files under `_reference/PRD`, `_reference/CMS`, `_reference/demos/index.html`; zero `.HEIC` files.

---

### Task 2: Write ADRs 001–005

**Files:**
- Create: `docs/decisions/001-tech-stack.md`
- Create: `docs/decisions/002-cms-sanity.md`
- Create: `docs/decisions/003-bilingual-from-day-one.md`
- Create: `docs/decisions/004-continuity-system.md`
- Create: `docs/decisions/005-prd-conflict-resolutions.md`

- [ ] **Step 1: Create `docs/decisions/001-tech-stack.md`**

```markdown
# ADR 001 — Tech Stack: Next.js 16 + Tailwind 4 + Motion + Vercel

**Status:** Accepted (2026-06-12)

## Context

The site needs: a persistent, stateful global UI (macOS-style dock on every page; live settings: dark mode, accent color picker, PT/EN toggle), instant navigation with zero loading screens, rich spring animations, SEO, and a free-tier budget. Verified against June 2026 ecosystem state (web research, sources in the design doc).

## Decision

- **Next.js 16.2** (App Router, Turbopack). Root layout never remounts across navigations, so dock/settings state survives for free. React 19.2 View Transitions for page transitions.
- **Tailwind CSS 4.2**, CSS-first config (`@theme`). Every token is a CSS custom property — the runtime accent-color picker and dark mode swap variables, utilities follow.
- **Motion v12** (`motion/react`) for dock magnification/spring physics.
- **next-intl** for i18n routing (see ADR 003), **next-themes** for dark-mode persistence.
- **Vitest 4 + Playwright** for testing. **Vercel Hobby** for hosting (free, non-commercial OK).

## Alternatives considered

- **Astro 6**: excellent content-site framework, but its MPA+islands model fights a persistent stateful dock (`transition:persist` per island, cross-island state glue). Rejected — the dock is central, not decorative.

## Consequences

- Next 16 caching is explicit (`"use cache"` / Cache Components). Pre-2025 tutorials are obsolete; follow Next 16 docs only.
- Browser floor Safari 16.4+ / Chrome 111+ (Tailwind 4 requirement) — acceptable in 2026.
- Vercel Hobby is non-commercial only; monetization would require Pro ($20/mo).
```

- [ ] **Step 2: Create `docs/decisions/002-cms-sanity.md`**

```markdown
# ADR 002 — CMS: Sanity (Studio v5, embedded)

**Status:** Accepted (2026-06-12)

## Context

Rui (non-developer) must publish bilingual articles himself. Budget: free tier. Candidates evaluated in `_reference/CMS/`: Strapi (self-hosted, ~€5-10/mo server + maintenance burden), Contentful (rigid admin, hard free-tier record limits), Sanity (customizable React Studio, generous free tier).

## Decision

Sanity, Studio v5 embedded at `/studio` in the Next.js app (single app, single deploy), with next-sanity v13 and the Live Content API (GA on free plan).

## Consequences

- Free tier: 10k documents, 100GB assets/bandwidth, 1M CDN req/mo — far beyond a personal blog's needs. Hard stops, no surprise billing.
- Free datasets are **public**: published content is publicly queryable (drafts stay protected). Acceptable for a blog.
- Sanity's image pipeline auto-orients EXIF — solves the rotation problem found in the source HEIC photos.
```

- [ ] **Step 3: Create `docs/decisions/003-bilingual-from-day-one.md`**

```markdown
# ADR 003 — Fully bilingual PT + EN from day one

**Status:** Accepted (2026-06-12, owner decision)

## Context

The PRD's Settings component specifies a language toggle. Retrofitting i18n later costs a schema + routing refactor. Diogo chose full PT+EN content from launch (rejecting the cheaper "PT-only, i18n-ready" option).

## Decision

- **Routing:** next-intl with localized pathnames — `/eu` ↔ `/en/about`, `/publicacoes` ↔ `/en/publications`, etc. PT is the default locale (no prefix); EN lives under `/en`.
- **Content:** document-level translation in Sanity via `@sanity/document-internationalization` (linked PT/EN documents per article).
- **UI strings:** `src/i18n/messages/pt.json` + `en.json`.

## Consequences

- Every article requires PT and EN versions — doubles Rui's writing effort per piece (accepted trade-off).
- All UI work in F2+ must use message catalogs from the start; no hardcoded strings.
```

- [ ] **Step 4: Create `docs/decisions/004-continuity-system.md`**

```markdown
# ADR 004 — Continuity: docs-as-code + graphify + trunk-based git

**Status:** Accepted (2026-06-12)

## Context

Development spans many Claude Code sessions over months. Conversation context does not persist; project state must live somewhere durable, cheap to read, and versioned with the code.

## Decision

1. **Docs-as-code:** `docs/STATUS.md` (current state + next step), `docs/DEVLOG.md` (session diary), `docs/ROADMAP.md` (phases + checkboxes), `docs/decisions/` (ADRs), `CHANGELOG.md`. Updated at the end of every session — this is the session protocol in `CLAUDE.md`.
2. **graphify:** semantic layer over docs + code. `graphify hook install` (post-commit AST rebuild, no LLM), `graphify claude install` (every session can query the graph), `/graphify --update` after doc changes. ADRs feed the graph as rationale nodes.
3. **Git:** trunk-based. `main` always green; short-lived `feat/*`/`fix/*` branches per task; Conventional Commits; atomic commits; merge only after tests pass and `/code-review`.

## Alternatives considered

- GitHub Issues/Projects: state lives outside the repo, slower for a fresh session to reconstruct. Rejected as primary system (may complement later for bug tracking).
- Gitflow: overkill for a solo project.

## Consequences

- Session-end discipline is mandatory — skipping STATUS/DEVLOG updates breaks the next session's boot.
- `graphify-out/` is gitignored (generated); the graph is rebuilt locally, not shared via git.
```

- [ ] **Step 5: Create `docs/decisions/005-prd-conflict-resolutions.md`**

```markdown
# ADR 005 — Resolutions for contradictions in the source PRD

**Status:** Accepted (2026-06-12)

## Context

The source PRD (`_reference/PRD/`) was written iteratively and contains conflicts and gaps, catalogued during the 2026-06-12 analysis.

## Decisions

| # | Conflict | Resolution |
|---|---|---|
| 1 | Route `/eu` vs `/sobre-mim` | **`/eu`** (per `_reference/PRD/01_Globais/UX-NAVEGACAO.md`). |
| 2 | Dock visibility after hero: two conflicting descriptions in CONTEUDO-FINAL.md | **Auto-hide on scroll down, reappear on scroll up** — matches dock-core.md and industry standard. |
| 3 | Books hero: three same-styled buttons with three different behaviors (navigate / toggle lamp / scroll) | **Redesign in F5** books mini-brainstorm; violates the PRD's own predictability guideline. |
| 4 | Demo hero in EN, nav in PT | **Fully bilingual site** (ADR 003); each locale is internally consistent. |
| 5 | "Overlay" vs "Modal" terminology | **Settings = popover; Contacts = modal.** |

## Gaps deferred (not silently invented)

Empty specs get a short brainstorm at the start of their phase: books timeline component, lamp toggle component, `/viagens` page content, article page templates, per-theme accent colors (F1 design tokens), dark-mode palette (F1).
```

- [ ] **Step 6: Verify and commit**

Run: `ls docs/decisions/` — Expected: 5 files, `001-…` through `005-…`.

```bash
git add docs/decisions
git commit -m "docs: add ADRs 001-005 for stack, CMS, i18n, continuity, PRD conflicts"
```

---

### Task 3: Write `docs/PRD.md` (consolidated product requirements)

**Files:**
- Create: `docs/PRD.md`

- [ ] **Step 1: Create `docs/PRD.md`**

```markdown
# voxlopes — Product Requirements (consolidated)

Canonical product document. Consolidates `_reference/PRD/` (research archive); where they conflict, this file and `docs/decisions/` win.

## 1. Owner & brand

Rui Lopes, 29, Braga (PT). Aspiring sports journalist. Passions: football, books, video games, travel. Brand: **voxlopes** (domain voxlopes.com, purchased in F6). Tone: premium and sober, playful within bounds (gamified touches per theme), professional authority + personality.

## 2. User journeys

- **Content Loop:** Index → thematic page → publications grid (filtered) → article.
- **Identity Loop:** `/eu` (about) → `/cv` (curriculum).

## 3. Pages

| Route (PT / EN) | Page | Key requirements |
|---|---|---|
| `/` · `/en` | Index/Hero | 50/50 split desktop (text left, photo right); mobile stacks text-first. Semantic keyword links to the 4 themes. Scroll arrows → become "back to top" after fold. |
| `/eu` · `/en/about` | About | Inverted 50/50 symmetry vs hero. Hobbies, world map of visited/wishlist places, CV download CTA. |
| `/cv` · `/en/cv` | Curriculum | Timeline or clean blocks. Sections: experience, education, certificates, skills, languages, awards, volunteering. PDF download always visible. **Privacy: no plain-text address/phone/email — contact via modal only.** |
| `/publicacoes` · `/en/publications` | Grid | 1-2 cols mobile / 2-3 tablet / 3-4 desktop. Primary filters: Geral, Futebol, Livros, Viagens, Videojogos. Sub-filters per theme (see §5). Filter state in URL params. Newest first. |
| `/futebol`, `/livros`, `/videojogos`, `/viagens` (+ EN) | Thematic landings | Long-scroll storytelling; final CTA to pre-filtered grid. Books: status counters + timeline + lamp toggle (F5 brainstorm). Travel: interactive map. Football/games: featured content (F5 brainstorm). |
| `/<tema>/[slug]` (+ EN) | Article | Template defined in F3 brainstorm. Unique meta title/description, clean slug, category tag → links to filtered grid. |

## 4. Global components

1. **Dock** — 10 buttons (home, about, cv, publications, futebol, viagens, livros, jogos, settings, contacts), glassmorphism, 3 states: hero bottom-center w/ magnification (desktop/tablet), compact top menu-bar after scroll (auto-hide down / show up), mobile FAB bottom-right that expands. Dock never links to a filtered grid directly.
2. **Settings popover** — dark/light toggle (class on `<html>`, 0.3s ease, localStorage), accent color picker (5 presets, swaps `--color-accent`), language switcher (routes to locale-equivalent page).
3. **Contact modal** — socials (LinkedIn, X, GitHub, Instagram, copy-email) + form (name, email, message; client+server validation; success toast; rate-limited, honeypot).

## 5. Content categories & sub-filters

- **Livros:** lidos (orange) · em leitura (green) · lista de desejos (purple)
- **Viagens:** realizadas · lista de desejos
- **Videojogos:** a jogar · terminados · backlog
- **Futebol:** análise & opinião · o meu clube · bancada/ao vivo

## 6. Non-functional requirements

- **Performance:** zero loading screens; Lighthouse ≥ 95 (F6 gate); image budget: hero ≤ 500KB, thumbs 150-200KB, profile ≤ 100KB, inline ≤ 300KB; WebP default, AVIF heroes; priority above fold, lazy+blur below.
- **Responsive contract:** mobile < 768px, tablet 768-1024 (`md:`-`lg:`), desktop > 1024 (`lg:`+). Mobile-first.
- **SEO:** unique meta per page/article; semantic HTML (one `<h1>`, `<article>`, `<nav>`, `<footer>`); clean slugs; descriptive image filenames (lowercase-hyphenated).
- **Accessibility:** full keyboard navigation, alt text everywhere, contrast-checked palettes (both modes), feedback never color-only (color + icon + text).
- **Design system:** Libre Caslon Text (headings) + Inter (body); accent `#994532` over MD3-derived neutrals; full palette finalized in F1 as Tailwind `@theme` tokens.

## 7. Content assets

- 31 HEIC photos in `_reference/imagens/` (gitignored): Emirates + Tottenham stadium visit. ~8-12 keepers. Use: about page, football article. **Pipeline must auto-orient EXIF** (handled by Sanity assets, F6).
- Working demo `_reference/demos/index.html`: hero + dock reference implementation (Tailwind + vanilla JS; migrate to React/Motion in F2).

## 8. Out of scope (v1)

Comments, accounts, newsletter, search. Analytics deferred to an F6 decision.
```

- [ ] **Step 2: Verify and commit**

Run: `head -5 docs/PRD.md` — Expected: title line renders.

```bash
git add docs/PRD.md
git commit -m "docs: add consolidated PRD"
```

---

### Task 4: Write `docs/ARCHITECTURE.md`

**Files:**
- Create: `docs/ARCHITECTURE.md`

- [ ] **Step 1: Create `docs/ARCHITECTURE.md`**

```markdown
# voxlopes — Architecture

Living technical document. Decisions recorded in `docs/decisions/`; this file describes the current intended shape. Updated whenever structure changes.

## Stack

Next.js 16.2 (App Router, Turbopack) · TypeScript · Tailwind 4.2 (CSS-first `@theme`) · Sanity Studio v5 embedded + next-sanity v13 (Live Content API) · next-intl (localized pathnames) · Motion v12 · next-themes · Vitest 4 + Playwright · Vercel Hobby. Rationale: ADR 001-003.

## Repository layout (target after F1)

    voxlopes-v1/
    ├─ CLAUDE.md                  # session protocol + pointers
    ├─ CHANGELOG.md
    ├─ docs/                      # canonical docs (this folder)
    ├─ _reference/                # read-only research archive
    ├─ src/
    │  ├─ app/[locale]/           # site routes (next-intl)
    │  │  ├─ page.tsx             # index/hero
    │  │  ├─ eu/  cv/  publicacoes/
    │  │  ├─ futebol/ livros/ videojogos/ viagens/   # each with [slug]/
    │  │  └─ layout.tsx           # root: dock + settings provider + theme
    │  ├─ app/studio/[[...tool]]/ # embedded Sanity Studio
    │  ├─ components/             # Dock/, SettingsPanel/, ContactModal/, cards/
    │  ├─ sanity/                 # schemas/, client.ts, queries.ts (GROQ)
    │  └─ i18n/                   # routing.ts, messages/pt.json, messages/en.json
    ├─ tests/                     # Playwright E2E
    └─ graphify-out/              # generated knowledge graph (gitignored)

## Key mechanisms

- **Persistent global UI:** dock, theme and settings providers live in the root layout — never remount across navigations.
- **Theming:** Tailwind v4 tokens = CSS custom properties. Dark mode = class swap (next-themes). Accent picker = swap `--color-accent` value, persisted to localStorage.
- **Filters:** publications grid state in URL params (`?tema=futebol&sub=lidos`) — shareable, SEO-friendly, refresh-proof.
- **Content model (Sanity):** `article` (category, subcategory, doc-level PT/EN translation), `book`/`game`/`trip` collections (statuses, ratings → power counters, grids, maps), singletons `home`/`about`/`cv`/`siteSettings`. Detailed schemas defined in F3.
- **Caching:** Next 16 explicit model — content pages use `"use cache"` + tag revalidation hooked to Sanity webhooks (configured in F3).

## Environments

- **Dev:** local `npm run dev` + Vercel preview deploys (per-branch).
- **Prod transition (F6):** buy domain → point DNS at Vercel → set production env vars. Nothing else should change.

## Quality gates

CI (GitHub Actions, from F1): lint, typecheck, Vitest, build. Playwright E2E for dock states, filtered navigation, theme persistence, contact form, locale switching. Visual verification at 3 breakpoints before any UI task is declared done. Lighthouse ≥ 95 at F6.
```

- [ ] **Step 2: Verify and commit**

```bash
git add docs/ARCHITECTURE.md
git commit -m "docs: add architecture document"
```

---

### Task 5: Write `docs/ROADMAP.md`

**Files:**
- Create: `docs/ROADMAP.md`

- [ ] **Step 1: Create `docs/ROADMAP.md`**

```markdown
# voxlopes — Roadmap

Phases are sequential; each ends tested and working. Check items off as they complete. Current phase lives in `docs/STATUS.md`.

## F0 — Process foundation
- [x] Design doc approved (`docs/superpowers/specs/2026-06-12-voxlopes-website-design.md`)
- [ ] Repo reorganized (`_reference/`), `.gitignore`
- [ ] ADRs 001-005
- [ ] PRD.md, ARCHITECTURE.md, ROADMAP.md, STATUS.md, DEVLOG.md, CHANGELOG.md
- [ ] CLAUDE.md session protocol
- [ ] graphify: initial graph + post-commit hook + CLAUDE.md integration
- **Done when:** a fresh session can resume from STATUS.md alone.

## F1 — Technical foundation
- [ ] Next 16 scaffold (TS, Tailwind 4, next-intl, embedded Studio)
- [ ] Design tokens: full palette (incl. per-theme accents + dark mode) — visual approval
- [ ] CI: GitHub Actions (lint, typecheck, test, build)
- [ ] Vitest + Playwright setup
- [ ] Vercel project + dev deploy
- **Done when:** `npm run dev` works, preview URL live, CI green.

## F2 — Global components + Index
- [ ] Dock: 3 states, all breakpoints, E2E tests
- [ ] Settings popover (dark mode, accent picker, language)
- [ ] Contact modal (+ email provider ADR)
- [ ] Index page (demo migrated to React/Motion)
- **Done when:** dock E2E green on 3 breakpoints; index matches demo quality.

## F3 — CMS + publications
- [ ] Article template mini-brainstorm
- [ ] Sanity schemas + Studio config + doc-level i18n
- [ ] Publications grid + filters/sub-filters (URL params)
- [ ] Article page template + Sanity webhooks/revalidation
- [ ] Seed content (1 bilingual article per category)
- **Done when:** Rui can publish a bilingual article in Studio and see it live.

## F4 — Identity pages
- [ ] `/eu` (world map)
- [ ] `/cv` (timeline + PDF)
- **Done when:** both pages complete in PT + EN.

## F5 — Thematic pages (mini-brainstorm before each)
- [ ] `/livros` (timeline, lamp toggle, button redesign per ADR 005 #3)
- [ ] `/futebol`
- [ ] `/videojogos`
- [ ] `/viagens` (interactive map)
- **Done when:** 4 pages live with working sub-filter links.

## F6 — Polish + production
- [ ] SEO: dynamic meta, sitemap, slugs audit
- [ ] Accessibility audit (keyboard, contrast, alt text)
- [ ] Image pipeline: HEIC→WebP with EXIF auto-orient; upload keepers to Sanity
- [ ] Lighthouse ≥ 95
- [ ] Analytics decision (privacy-friendly option or none)
- [ ] Buy domain, DNS → Vercel, production env vars
- **Done when:** voxlopes.com live.
```

- [ ] **Step 2: Verify and commit**

```bash
git add docs/ROADMAP.md
git commit -m "docs: add phased roadmap F0-F6"
```

---

### Task 6: Write `docs/STATUS.md`, `docs/DEVLOG.md`, `CHANGELOG.md`

**Files:**
- Create: `docs/STATUS.md`
- Create: `docs/DEVLOG.md`
- Create: `CHANGELOG.md`

- [ ] **Step 1: Create `docs/STATUS.md`**

```markdown
# STATUS

> Read this first in every session. Keep it short — state, not history (history lives in DEVLOG.md).

**Updated:** 2026-06-12
**Phase:** F0 — Process foundation (in progress)
**Branch:** main

## Where we are

F0 nearly complete: repo reorganized, ADRs 001-005, PRD/ARCHITECTURE/ROADMAP written, this file + DEVLOG + CHANGELOG created. Remaining: CLAUDE.md protocol, graphify initial build + hooks.

## Next step

Finish F0 (CLAUDE.md, graphify), then start F1: Next.js 16 scaffold per `docs/ROADMAP.md`.

## Blockers / open questions

- None.
```

- [ ] **Step 2: Create `docs/DEVLOG.md`**

```markdown
# DEVLOG

Session diary, newest first. Each entry: date, what was done, problems hit, decisions made.

---

## 2026-06-12 — Project inception + F0

**Done:**
- Analyzed all source material (`_reference/PRD`, `CMS`, `demos`, `imagens`) with parallel agents.
- Verified stack against June 2026 ecosystem (web research): Next 16.2, Tailwind 4.2, Sanity v5, Motion 12, next-intl, Vitest 4 + Playwright, Vercel Hobby. Astro evaluated and rejected.
- Owner decisions: phased roadmap; docs-as-code + graphify continuity; full PT+EN from day one.
- Design doc written, approved, committed. F0 executed: repo reorg, ADRs 001-005, canonical docs, CLAUDE.md, graphify integration.

**Problems:**
- Source HEIC photos store portrait shots as landscape with EXIF rotation — any image pipeline must auto-orient (noted in PRD §7).

**Decisions:** see ADRs 001-005.
```

- [ ] **Step 3: Create `CHANGELOG.md`**

```markdown
# Changelog

All notable changes to voxlopes. Format: [Keep a Changelog](https://keepachangelog.com), newest first.

## [Unreleased]

### Added
- F0 process foundation: consolidated docs (`docs/`), ADRs 001-005, session protocol (`CLAUDE.md`), graphify knowledge-graph integration, repo reorganization (`_reference/`).
```

- [ ] **Step 4: Verify and commit**

Run: `ls docs/ && ls CHANGELOG.md` — Expected: STATUS.md, DEVLOG.md present; CHANGELOG.md at root.

```bash
git add docs/STATUS.md docs/DEVLOG.md CHANGELOG.md
git commit -m "docs: add status, devlog and changelog"
```

---

### Task 7: Write `CLAUDE.md` (session protocol)

**Files:**
- Create: `CLAUDE.md`

- [ ] **Step 1: Create `CLAUDE.md`**

Note: `graphify claude install` (Task 8) appends its own `## graphify` section to this file — leave that section out here.

```markdown
# voxlopes — Claude Code project guide

Personal website + blog for Rui Lopes. Next.js 16 + Tailwind 4 + Sanity (embedded Studio) + next-intl (PT/EN). Full context: `docs/PRD.md`, `docs/ARCHITECTURE.md`. Decisions: `docs/decisions/`.

## Session protocol (mandatory)

**Start:**
1. Read `docs/STATUS.md` — where we are, next step.
2. Read `docs/ROADMAP.md` — current phase checklist.
3. For deep "how/why" questions, query the knowledge graph (see graphify section below).

**During:**
- One `feat/*` or `fix/*` branch per task; `main` stays green.
- TDD where there is testable logic; atomic Conventional Commits.
- Delegate exploration to subagents; keep the main thread for decisions.
- UI work: visually verify at mobile (<768), tablet (768-1024), desktop (>1024) before calling it done.

**End (do not skip):**
1. Tests green; `/code-review` on the diff before merging.
2. Update `docs/STATUS.md` (state + next step), append `docs/DEVLOG.md` entry, update `CHANGELOG.md`.
3. If docs changed: run `/graphify --update`. (Code is re-indexed automatically by the post-commit hook.)
4. Commit; merge to `main` only if the task is complete and verified.

## Rules

- New structural decision → new ADR in `docs/decisions/` (next number, short: context/decision/consequences).
- Spec gaps (`docs/decisions/005`) get a mini-brainstorm at their phase start — never invent silently.
- `_reference/` is a read-only archive; canonical truth is `docs/` + ADRs.
- All code, comments, and docs in English. Conversation with Diogo in Portuguese.
- Never commit secrets; `.env*` is gitignored.
```

- [ ] **Step 2: Verify and commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md session protocol"
```

---

### Task 8: graphify — initial graph, post-commit hook, CLAUDE.md integration

This task is for the **main session** (not a subagent): the `/graphify` skill dispatches its own extraction subagents.

**Files:**
- Generated: `graphify-out/` (gitignored)
- Modified: `CLAUDE.md` (graphify appends its section)
- Created by tool: `.git/hooks/post-commit`

- [ ] **Step 1: Build the initial graph**

Invoke the `/graphify` skill on the repo root (full pipeline: docs + `_reference` markdown + demo HTML). Expected: `graphify-out/graph.json` + `GRAPH_REPORT.md` generated; report summary shown.

- [ ] **Step 2: Install the post-commit hook**

```bash
graphify hook install
graphify hook status
```

Expected: status reports hook installed. From now on every commit re-extracts changed code files automatically.

- [ ] **Step 3: Install the CLAUDE.md integration**

```bash
graphify claude install
```

Expected: `CLAUDE.md` gains a `## graphify` section. Run `git diff CLAUDE.md` to confirm only that section was appended.

- [ ] **Step 4: Commit the CLAUDE.md change**

```bash
git add CLAUDE.md
git commit -m "chore: enable graphify CLAUDE.md integration"
```

Note: this commit also exercises the post-commit hook for the first time — confirm it runs without error and `graphify-out/` stays out of `git status`.

---

### Task 9: F0 close-out verification

**Files:**
- Modify: `docs/ROADMAP.md` (check off F0 items)
- Modify: `docs/STATUS.md` (point to F1)

- [ ] **Step 1: Fresh-session simulation (the F0 done criterion)**

Read `docs/STATUS.md` with fresh eyes and answer: (a) what phase are we in? (b) what is the literal next action? (c) where are decisions recorded? If any answer requires opening a file STATUS.md doesn't point to, fix STATUS.md.

- [ ] **Step 2: Repo hygiene checks**

Run: `git status --short` — Expected: empty (clean tree).
Run: `git log --oneline` — Expected: ~8 atomic conventional commits.
Run: `ls graphify-out/graph.json` — Expected: exists.

- [ ] **Step 3: Update ROADMAP and STATUS for F1**

In `docs/ROADMAP.md`, mark all F0 checkboxes `[x]`. In `docs/STATUS.md`, set:

```markdown
**Updated:** 2026-06-12
**Phase:** F0 complete → F1 — Technical foundation (next)

## Where we are

F0 done: docs system, ADRs, CLAUDE.md protocol, graphify integrated (initial graph + post-commit hook). Repo clean, ~8 commits on main.

## Next step

F1 kickoff: brainstorm design tokens (complete the palette), then scaffold Next.js 16 + TS + Tailwind 4 + next-intl + embedded Sanity Studio per `docs/ROADMAP.md` F1 checklist.
```

- [ ] **Step 4: Final commit**

```bash
git add docs/ROADMAP.md docs/STATUS.md
git commit -m "docs: close out F0, point status at F1"
```
