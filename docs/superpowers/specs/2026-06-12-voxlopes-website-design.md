# voxlopes — Personal Website & Blog: Design Document

**Date:** 2026-06-12
**Status:** Approved (pending final spec review)
**Owner:** Diogo Silva (developer) · Rui Lopes (site owner / content author)

## 1. Context & Goals

Personal website and blog for Rui Lopes (29, Braga, aspiring sports journalist). The site unifies a professional portfolio with a content portal covering his four passions: football, books, video games, and travel. Brand name: **voxlopes** (target domain: voxlopes.com, not yet purchased).

Source material lives in `_reference/` (original `PRD/`, `CMS/`, `demos/`, `imagens/` folders). This document consolidates those into binding decisions.

**Goals:**

1. Premium, app-like experience — zero loading screens, instant navigation.
2. Authority across four content categories, with structured content the owner can publish himself.
3. Fully bilingual PT + EN from day one (UI and articles).
4. Fully working in dev environment first; production transition = domain purchase + DNS only.
5. Self-sustaining multi-session development process (docs-as-code + knowledge graph).

**User journeys (from PRD):**

- **Content Loop:** Index → Thematic page (`/futebol`, `/livros`, `/videojogos`, `/viagens`) → Publications grid (filtered) → Article.
- **Identity Loop:** About (`/eu`) → Curriculum (`/cv`).

## 2. Tech Stack (verified June 2026)

| Layer | Choice | Version | Rationale |
|---|---|---|---|
| Framework | Next.js (App Router, Turbopack) | 16.2 | Persistent root layout keeps dock/settings state alive across navigations; React 19.2 View Transitions; best Sanity pairing. Astro 6 rejected: MPA+islands model fights the persistent stateful dock. |
| Language | TypeScript | 5.x | Standard. |
| Styling | Tailwind CSS | 4.2 | CSS-first config; every token is a CSS custom property — powers runtime accent-color picker and dark mode natively. |
| CMS | Sanity (Studio v5, embedded) | v5 / next-sanity v13 | Free tier fits (10k docs, 100GB); customizable Studio; Live Content API GA on free plan. Chosen over Strapi/Contentful in `_reference/CMS/CMS.md`. |
| i18n | next-intl | latest | App Router-native; localized pathnames (`/eu` ↔ `/en/about`). |
| Animation | Motion (`motion/react`) | 12.x | Dock magnification/spring physics; MIT core. |
| Dark mode | next-themes + CSS variables | latest | Class-based, localStorage persistence per Settings spec. |
| Testing | Vitest 4 + Playwright | 4.x | Unit/component + E2E. |
| Hosting | Vercel Hobby | — | Free, non-commercial OK for personal site. Hard limits, no surprise billing. |

**Known caveats:**

- Next 16 caching model is explicit (`"use cache"` / Cache Components) — pre-2025 tutorials are obsolete; follow Next 16 docs only.
- Sanity free datasets are public: published content is publicly queryable. Acceptable for a blog; drafts remain protected.
- Browser floor: Safari 16.4+ / Chrome 111+ (Tailwind v4 requirement).

## 3. Repository Structure

```
voxlopes-v1/
├─ CLAUDE.md                  # session protocol + pointers (canonical entry point)
├─ CHANGELOG.md
├─ docs/
│  ├─ PRD.md                  # consolidated product requirements
│  ├─ ARCHITECTURE.md         # technical architecture (living doc)
│  ├─ ROADMAP.md              # phases F0–F6 with checkboxes
│  ├─ STATUS.md               # current state + next step (updated every session)
│  ├─ DEVLOG.md               # session diary: done / problems / decisions made
│  ├─ decisions/              # ADRs: NNN-slug.md (context, decision, why)
│  └─ superpowers/specs/      # design docs like this one
├─ _reference/                # original source material (PRD/, CMS/, demos/, imagens/) — read-only archive
├─ src/
│  ├─ app/[locale]/           # site routes (next-intl)
│  ├─ app/studio/             # embedded Sanity Studio
│  ├─ components/             # Dock, SettingsPanel, ContactModal, cards, …
│  ├─ sanity/                 # schemas, client, queries (GROQ)
│  └─ i18n/                   # next-intl config, messages/pt.json, messages/en.json
├─ tests/                     # Playwright E2E
└─ graphify-out/              # knowledge graph (generated)
```

One app, one deploy: Studio embedded at `/studio` (standard next-sanity pattern).

## 4. Information Architecture & Routes

| Route (PT) | Route (EN) | Page |
|---|---|---|
| `/` | `/en` | Index / Hero |
| `/eu` | `/en/about` | About Me (world map of visited places) |
| `/cv` | `/en/cv` | Curriculum (timeline + PDF download) |
| `/publicacoes` | `/en/publications` | Publications grid (filters via URL params) |
| `/futebol`, `/livros`, `/videojogos`, `/viagens` | `/en/football`, `/en/books`, `/en/games`, `/en/travel` | Thematic landing pages |
| `/<tema>/[slug]` | `/en/<theme>/[slug]` | Article / review pages |

Grid filter state lives in URL params (`?tema=futebol&sub=lidos`): shareable, SEO-friendly, survives refresh. Thematic pages link to the grid with the filter pre-selected (dock never links to a filtered grid directly, per PRD).

## 5. Content Model (Sanity)

Document-level internationalization (PT/EN documents linked via `@sanity/document-internationalization`).

- **`article`** — title, slug, category (`futebol | livros | videojogos | viagens`), subcategory (per-category enum below), excerpt, body (Portable Text), mainImage, publishedAt, optional rating.
  - Subcategories: livros → `lidos | em-leitura | lista-desejos`; viagens → `realizadas | lista-desejos`; videojogos → `a-jogar | terminados | backlog`; futebol → `analise-opiniao | o-meu-clube | bancada-ao-vivo`.
- **`book`** — title, author, cover (2:3), status (`lido | a-ler | wishlist`), rating, year read, optional reference to its review `article`. Powers `/livros` counters, timeline, and grids.
- **`game`** — title, platform, cover, status (`a-jogar | terminado | backlog`), rating, optional review reference.
- **`trip`** — destination, country (geo point for maps), status (`realizada | desejada`), photos, optional article reference. Powers both maps (`/eu`, `/viagens`).
- **Singletons** — `home`, `about`, `cv` (structured CV sections + PDF asset), `siteSettings` (social links, contact email).

Images go through Sanity's asset pipeline (auto-orients EXIF — solves the HEIC rotation problem found in `_reference/imagens/`; convert HEIC → JPEG/WebP before upload).

## 6. Design System

- **Typography:** Libre Caslon Text (serif, headings) + Inter (sans, body) — adopted from the working demo.
- **Colors:** primary accent `#994532` (warm rust, from demo) over a sober neutral palette (Material Design 3-derived tokens already in the demo). Full palette — including per-theme accents and the dark-mode palette, both currently `[A definir]` in the PRD — is completed in F1 as Tailwind `@theme` tokens and presented for visual approval.
- **Accent color picker:** 5 predefined accents swapping `--color-accent` CSS custom property; persisted to localStorage.
- **Dark mode:** class strategy on `<html>`, 0.3s ease transition, contrast-checked palette.
- **Breakpoints (fixed contract from PRD):** mobile < 768px, tablet 768–1024px (`md:`–`lg:`), desktop > 1024px (`lg:`+).
- **Images:** WebP default / AVIF for heroes, quality 75–80, fixed aspect ratios (16:9 hero, 4:3 thumbnail, 1:1 profile, 2:3 book cover), priority loading above the fold, lazy + blur placeholder below.

## 7. Global Components

1. **Dock** (centerpiece) — 10 buttons, glassmorphism, three states:
   - *Hero (desktop/tablet):* centered bottom, macOS magnification (Motion springs; demo's cosine math as reference).
   - *Scrolled (desktop/tablet):* compact menu bar at top; auto-hides on scroll down, reappears on scroll up.
   - *Mobile:* vertical dock right side in hero → FAB bottom-right after scroll (tap expands radial/vertical icon list).
   - A separate "back to top" button appears bottom-right after leaving the hero.
2. **Settings panel** — popover near dock: dark/light toggle, accent color picker, language switcher (PT/EN). Writes CSS classes/variables + localStorage; language switch routes to the locale-equivalent page.
3. **Contact modal** — global overlay: social links (LinkedIn, X, GitHub, Instagram, copy-email) + validated contact form (name, email, message) with success toast. Server-side validation + an email-sending route (provider chosen in F2, e.g. Resend free tier — ADR at implementation time).

Pages compose these; components own their behavior (PRD's component-oriented philosophy).

## 8. PRD Contradiction Resolutions (become ADRs)

| # | Conflict in source PRD | Decision |
|---|---|---|
| 1 | Route `/eu` vs `/sobre-mim` | `/eu` (per UX-NAVEGACAO.md). |
| 2 | Dock visibility after hero on thematic pages (two conflicting descriptions) | Auto-hide on scroll down, reappear on scroll up — industry standard, matches dock-core.md. |
| 3 | Books hero: 3 same-styled buttons with 3 different behaviors (navigate / toggle lamp / scroll) | Flagged for redesign in the F5 books mini-brainstorm; violates PRD's own predictability guideline. |
| 4 | Demo hero text EN, nav PT | Site is fully bilingual; each locale gets consistent language throughout. |
| 5 | "Overlay" vs "Modal" terminology for Settings | Settings = popover; Contacts = modal. Standardized. |

Empty PRD specs (timeline-core.md, toggle-acender-core.md, PT-Viagens section, article templates) are completed via short brainstorms at the start of their phase — not invented silently.

## 9. Development Process & Session Continuity

**Docs-as-code + graphify** (approved):

- `CLAUDE.md` defines the mandatory session protocol:
  - *Session start:* read `docs/STATUS.md` (where we are, next step) + `docs/ROADMAP.md` (current phase). Knowledge graph available for deep queries (`graphify query`).
  - *During:* one `feat/*` (or `fix/*`) branch per task; TDD; atomic conventional commits; subagents for exploration; parallel agents with worktree isolation only for independent units (F5 thematic pages).
  - *Session end:* tests green → `/code-review` → update `STATUS.md`, `DEVLOG.md`, `CHANGELOG.md` → `/graphify --update` if docs changed (code is automatic via post-commit hook) → commit; merge to `main` only when the task is complete and verified.
- **graphify integration:** `graphify hook install` (post-commit AST rebuild), `graphify claude install` (CLAUDE.md section so every session consults the graph), ADRs feed the graph as rationale nodes.
- **Git:** trunk-based; `main` always green/deployable; short-lived branches; Conventional Commits; no AI co-authorship mentions (user's global rule).

## 10. Roadmap (phases, each ends tested and working)

| Phase | Deliverable | Done criterion |
|---|---|---|
| **F0 — Process foundation** | `docs/` (PRD, ARCHITECTURE, ROADMAP, STATUS, DEVLOG, initial ADRs 001–005), `CLAUDE.md`, repo reorganization (`_reference/`), initial graphify build + hooks, `.gitignore`, first commits | A fresh session can start from `STATUS.md` alone |
| **F1 — Technical foundation** | Next 16 scaffold (TS, Tailwind 4, next-intl, embedded Studio), full design tokens (palette completed + approved), CI (GitHub Actions: lint, typecheck, test, build), Vitest + Playwright setup, Vercel dev deploy | `npm run dev` works; preview URL live; CI green |
| **F2 — Global components + Index** | Dock (3 states), Settings (dark mode, accent picker, language), Contact modal (incl. email provider ADR), root layout, Index page (demo migrated into React/Motion) | Dock E2E tests green on all 3 breakpoints; index matches demo quality |
| **F3 — CMS + publications** | Sanity schemas + Studio config, publications grid with filters/sub-filters (URL params), article page template, seed content | Rui can publish a bilingual article in Studio and see it live |
| **F4 — Identity pages** | `/eu` (world map), `/cv` (timeline, PDF download) | Both pages complete in PT + EN |
| **F5 — Thematic pages** | `/livros` (timeline, lamp toggle — specs completed via mini-brainstorms), `/futebol`, `/videojogos`, `/viagens` (map) | 4 pages live with working sub-filter links |
| **F6 — Polish + prod-readiness** | SEO (dynamic meta, sitemap, clean slugs), accessibility audit (keyboard nav, contrast, alt text), Lighthouse pass, image pipeline (HEIC→WebP with auto-orient), 404/error pages | Lighthouse ≥ 95; production transition = buy domain + point DNS at Vercel |

Order within F5 is decided when we get there (likely `/livros` first — richest spec).

## 11. Testing Strategy

- **Vitest:** filter/query-param helpers, i18n utilities, formatting, schema validation helpers.
- **Playwright (E2E, the critical paths):** dock state machine across breakpoints; thematic page → filtered grid navigation; dark mode + accent persistence across reloads; contact form validation + success; locale switching keeps page context.
- **Visual verification:** Chrome DevTools MCP screenshots at the three breakpoints before any UI task is declared done.
- **TDD discipline:** failing test → implementation → green, for all behavior with testable logic.

## 12. Error Handling (system boundaries)

- Contact form: client + server validation; explicit error states (color + icon + text, never color alone).
- Sanity fetch failures: error boundaries + graceful fallbacks; site shell (dock, layout) never breaks on content errors.
- Localized 404 / error pages.
- Email-send route: rate limiting + honeypot field (spam protection).

## 13. Out of Scope (v1)

- Comments, user accounts, newsletter, search.
- Analytics (may be added in F6 as a privacy-friendly option — decision deferred).
- Production domain/DNS (deliberately last).
