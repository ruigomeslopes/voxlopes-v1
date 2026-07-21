# voxlopes — Architecture

Living technical document. Decisions recorded in `docs/decisions/`; this file describes the current intended shape. Updated whenever structure changes.

## Stack

Next.js 16.2 (App Router, Turbopack) · TypeScript · Tailwind 4.2 (CSS-first `@theme`) · Sanity Studio v6 embedded + next-sanity v13 (Live Content API) · next-intl (localized pathnames) · Motion v12 · next-themes · Vitest 4 + Playwright · Vercel Hobby. Rationale: ADR 001-003.

## Repository layout

Current structure (as of F1) with planned additions noted.

    voxlopes-v1/
    ├─ CLAUDE.md                  # session protocol + pointers
    ├─ CHANGELOG.md
    ├─ docs/                      # canonical docs (this folder)
    ├─ _reference/                # read-only research archive
    ├─ src/
    │  ├─ app/
    │  │  ├─ (site)/[locale]/     # site routes; root layout: fonts, ThemeProvider, next-intl
    │  │  │  ├─ page.tsx          # index/hero (placeholder)
    │  │  │  ├─ eu/  cv/  publicacoes/           # [planned F2+]
    │  │  │  └─ futebol/ livros/ videojogos/ viagens/  # each with [slug]/ [planned F3+]
    │  │  ├─ (studio)/
    │  │  │  ├─ layout.tsx        # Studio root layout (own providers)
    │  │  │  └─ studio/[[...tool]]/   # embedded Sanity Studio v6
    │  │  └─ globals.css          # CSS tokens (@theme inline) + body styles
    │  ├─ components/
    │  │  └─ ThemeProvider.tsx    # next-themes wrapper
    │  ├─ design/                 # contrast utility + token contract tests
    │  ├─ i18n/                   # routing.ts, request.ts, messages/pt.json, messages/en.json
    │  ├─ proxy.ts                # next-intl middleware (exported as middleware)
    │  └─ sanity/                 # config.ts (studio/client config)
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
