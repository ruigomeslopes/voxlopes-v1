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
