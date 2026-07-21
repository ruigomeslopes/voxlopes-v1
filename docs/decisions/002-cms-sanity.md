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
