# voxlopes — Roadmap

Phases are sequential; each ends tested and working. Check items off as they complete. Current phase lives in `docs/STATUS.md`.

## F0 — Process foundation
- [x] Design doc approved (`docs/superpowers/specs/2026-06-12-voxlopes-website-design.md`)
- [x] Repo reorganized (`_reference/`), `.gitignore`
- [x] ADRs 001-005
- [x] PRD.md, ARCHITECTURE.md, ROADMAP.md, STATUS.md, DEVLOG.md, CHANGELOG.md
- [x] CLAUDE.md session protocol
- [x] graphify: initial graph + post-commit hook + CLAUDE.md integration
- **Done when:** a fresh session can resume from STATUS.md alone.

## F1 — Technical foundation
- [x] Next 16 scaffold (TS, Tailwind 4, next-intl, embedded Studio)
- [x] Design tokens: full palette (incl. per-theme accents + dark mode) — visual approval
- [x] CI: GitHub Actions (lint, typecheck, test, build)
- [x] Vitest + Playwright setup
- [x] Vercel project + dev deploy
- **Done when:** `npm run dev` works, preview URL live, CI green.

## F2 — Global components + Index
- [x] Dock: 3 states, all breakpoints, E2E tests
- [x] Settings popover (dark mode, accent picker, language)
- [x] Contact modal (+ email provider ADR)
- [x] Index page (demo migrated to React/Motion)
- **Done when:** dock E2E green on 3 breakpoints; index matches demo quality. ✅ F2 complete.

## F3 — CMS + publications
- [x] Article template mini-brainstorm
- [x] Sanity schemas + Studio config + doc-level i18n
- [x] Publications grid + filters/sub-filters (URL params)
- [x] Article page template + Sanity webhooks/revalidation (Live Content API)
- [x] Seed content (12 bilingual articles, 3 per category)
- **Done when:** Rui can publish a bilingual article in Studio and see it live. ✅ F3 complete.

## F4 — Identity pages
- [x] `/eu` (world map)
- [x] `/cv` (timeline + PDF)
- **Done when:** both pages complete in PT + EN. ✅ F4 complete.

## F5 — Thematic pages (mini-brainstorm before each)
- [x] `/livros` (timeline, lamp toggle, button redesign per ADR 005 #3)
- [x] `/futebol` (groundhopping map, stadium counters, visit timeline)
- [x] `/videojogos` (now-playing spotlight, status counters, cover-art mosaic)
- [x] `/viagens` (interactive map — reuses `<WorldMap>` + `visitedPlace`)
- **Done when:** 4 pages live with working sub-filter links. ✅ F5 complete.

## F6 — Polish + production
- [x] SEO: dynamic meta, sitemap, slugs audit
- [x] Accessibility audit (keyboard, contrast, alt text)
- [x] Image pipeline: HEIC→WebP converter script (`scripts/heic-to-webp.mjs`, EXIF auto-orient) — uploading keepers to Sanity pending Rui's real photos
- [ ] Lighthouse ≥ 95
- [x] Analytics decision → Vercel Analytics (`@vercel/analytics`, cookieless, in site layout)
- [ ] Production env vars in Vercel (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `SANITY_API_READ_TOKEN`)
- [ ] `NEXT_PUBLIC_SITE_URL` = the Vercel domain (canonical/sitemap/OG correct on the prod deploy; re-pointed to the real domain in F8)
- [ ] Add the Vercel domain to Sanity CORS origins (clears the localhost SSE console error in prod)
- **Done when:** site live on the Vercel domain (`*.vercel.app`).

## F8 — Custom domain (DEFERRED — last thing, on Diogo's go)
- [ ] Buy domain
- [ ] DNS → Vercel
- [ ] Re-point `NEXT_PUBLIC_SITE_URL` to the real domain; re-verify canonical/hreflang/sitemap/OG
- [ ] Add the real domain to Sanity CORS origins
- [ ] Resend verified sender domain (replaces `onboarding@resend.dev`) — needs owned-domain DNS, so this one is F8-only
- **Done when:** voxlopes.com live. **Do NOT start until Diogo explicitly says so — until then the site runs on the Vercel domain.**

## F7 — Maximalist redesign (Nocturno)
- [x] F7.0 — design language + ADRs (Nocturno tokens, Space Grotesk, dark-first)
- [x] F7.1 — cross-cutting: clickable tags, Footer, themed BackToTop, dock-top (E2E lock), image pipeline (next.config + Sanity LQIP). Primitives (Carousel/Spotlight/Lightbox) → F7.2; per-status colours → F7.4.
- [x] F7.2 — Videojogos world (Spotlight/Odometer/Carousel/Lightbox primitives, odometer + trophy cabinet, Hall of Fame, Quest Log, Capture Lab, PRESS-TO-CONTINUE; new gameMeta fields)
- [x] F7.3 — Futebol world (Spotlight featured-stadium hero, scoreboard odometers, Panteão carousel, visit timeline, wishlist, Bancada lightbox gallery, whistle CTA; enriched stadiumVisit schema; shared server-rendered data-theme FOUC fix)
- [x] F7.4 — Livros world (per-status colour tokens, lamp-hero reskin + Spotlight/quote, ReadingLedger odometers, FavouritesShelf, timeline by finished date, Wishlist, CoverWall lightbox, NextChapter CTA; enriched bookMeta)
- [x] F7.5 — Viagens world (interactive map→Spotlight hero, enriched visitedPlace schema, O Diário odometers, Em Destaque carousel, O Roteiro timeline, Por Visitar wishlist, A Galeria lightbox, Próximo Destino CTA; additive WorldMap onSelect prop)
- [x] F7.6 — Article/CMS enrichment (reader-facing: per-world article accent, rich ThemeMeta + screenshot lightbox, Nocturno Portable Text + ArticleCard + filter chips; Studio ergonomics → F7.6b backlog)
- [x] F7.7 — Index + identity re-skin (index hero depth + 4-world gateway, `/eu` spotlight/neon/glow, `/cv` HUD kickers/glow/surface chips)
- **Done when:** the four worlds are immersive per the PRD and the site reads as one Nocturno language. ✅ F7 complete.
