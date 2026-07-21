# F4 — Identity Pages (`/eu`, `/cv`) — Design

> Phase F4. Two pages of the Identity Loop: `/eu` (about) → `/cv` (curriculum), both PT + EN.
> Spec gaps (`docs/decisions/005`) resolved via the F4 brainstorm captured here.

## Goal

Build the two identity pages so a fresh visitor can read who Rui is (`/eu`), see where he has
been (interactive world map), and download/browse his curriculum (`/cv`). Content is
Rui-editable in Studio and bilingual, consistent with the F3 CMS principle. Both pages ship
SSG with Live revalidation.

**Done when:** both pages complete in PT + EN, content seeded as placeholders, tests green,
build green.

## Decisions (from brainstorm)

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | **Content in Sanity** for both pages | Matches F3 ("Rui edits without code, bilingual via i18n plugin + Live API"). Avoids a second content system. |
| 2 | **World map = `d3-geo` + `topojson-client` + `world-atlas`**, own `<WorldMap>` component | `react-simple-maps` is unmaintained (last publish 2023-07) and peer-caps at React 18; project is React 19. d3-geo/topojson are the maintained primitives. Themeable SVG, no API key, SSG (geometry at build), reusable for `/futebol` groundhopping map. |
| 3 | **`/cv` hybrid layout** | Timeline for time-based sections (experience, education); grids/bars for non-temporal (skills, languages, certificates, awards, volunteering). Pure timeline forces dateless categories onto the line. |
| 4 | **CV PDF = Sanity file asset** on the `cv` doc | Rui uploads the official formatted PDF, controls it without deploy. Generation (react-pdf) is over-engineering for a personal site (YAGNI). |
| 5 | **About narrative in Sanity** (`aboutPage` doc) | Bio + hobbies is content, not UI chrome → CMS, not next-intl messages. Uniform with CV/articles. |
| 6 | **Seed placeholder data** (F3 pattern) | No real CV/bio data exists yet (`me.md` is 3 lines). Build with placeholders; Rui fills real content in Studio later. |
| 7 | **Split into 2 tasks: `/cv` then `/eu`** | `/cv` defines the `cv` doc + PDF asset; `/eu`'s "Download CV" CTA links to that PDF → natural dependency order. |

ADR 007 records #2 (map render) + the identity content model.

## Architecture

### Render strategy
- Both routes are **SSG**. `cv` and `aboutPage` are localized singletons (one doc per locale via
  the i18n plugin) — always pre-rendered. `visitedPlace[]` is fetched at build for the map.
- **No `[slug]` routes** → no `generateStaticParams` token gating needed (simpler than articles).
- `sanityFetch` + `<SanityLive>` keep both pages live (revalidate on publish), same as F3.
- Routes already exist in `src/i18n/routing.ts`: `/eu`↔`/about`, `/cv` (same both locales).
  App Router segments: `src/app/(site)/[locale]/cv/page.tsx`, `.../eu/page.tsx`.

### Sanity schemas (new — `src/sanity/schema/`)

**`cv` (localized singleton; added to `documentInternationalization.schemaTypes`)**
- `experience[]` — `{company, role, start, end?, description}`
- `education[]` — `{institution, course, start, end?}`
- `certificates[]` — `{name, issuer?, year?}`
- `skills[]` — `{label, group?}` (e.g. Design / Code / Writing)
- `languages[]` — `{name, level}` (level: enum `A1`–`C2` | `native`; rendered as a labelled bar)
- `awards[]` — `{name, year?, description?}`
- `volunteering[]` — `{org, role, start?, end?, description?}`
- `pdfFile` — `file` asset (the official CV PDF)
- **No contact fields** (privacy rule — contact only via dock modal).

**`aboutPage` (localized singleton; added to i18n `schemaTypes`)**
- `portrait` — `image` (with alt)
- `narrative` — `PortableText` (bio prose)
- `hobbies[]` — `{label, icon?}` (Football / Reading / Games / Travel)

**`visitedPlace` (document; locale-neutral — names are language-independent, not in i18n plugin)**
- `name`, `country`, `lat` (number), `lng` (number)
- `status` — enum `visited` | `wishlist`
- `year?` (number, for visited)

Register all three in `schema/index.ts`; add `cv` + `aboutPage` to the i18n plugin's
`schemaTypes` and configure them as Studio singletons in the structure tool.

### GROQ (extend `src/sanity/queries.ts`)
- `CV_QUERY` — the `cv` doc for a locale (with `pdfFile.asset->url`).
- `ABOUT_QUERY` — the `aboutPage` doc for a locale.
- `VISITED_PLACES_QUERY` — all `visitedPlace`, ordered by status then year.

### Components

**Task 1 — `/cv`**
- `src/app/(site)/[locale]/cv/page.tsx` — server component; `sanityFetch(CV_QUERY)`; `generateMetadata`.
- `src/components/Cv/CvPage.tsx` — composition; renders the download CTA + category sections.
- `Cv/Timeline.tsx` — chronological list (experience, education); vertical line + dated entries.
- `Cv/CategoryBlock.tsx` — non-temporal sections (skills grid, language bars, certs, awards, volunteering).
- `Cv/DownloadButton.tsx` — prominent, always-visible PDF CTA (top; repeated at bottom on mobile).
- Mobile: accordion per category. Privacy: render no contact strings anywhere.

**Task 2 — `/eu`**
- `src/app/(site)/[locale]/eu/page.tsx` — server component; `sanityFetch(ABOUT_QUERY)` + `VISITED_PLACES_QUERY`.
- `src/components/About/AboutPage.tsx` — inverted 50/50 (portrait **left**, narrative right desktop/tablet;
  stack portrait→text on mobile). Hobbies block. "Download CV" CTA → `/cv` PDF.
- `src/components/WorldMap/WorldMap.tsx` — client component. d3-geo projection (`geoNaturalEarth1` or
  `geoEqualEarth`) + `topojson.feature(world-atlas)` → SVG `<path>` per country (palette fills).
  Pins from `visitedPlace[]`: solid accent = visited, dashed/outline = wishlist. Hover tooltip
  (place name + year). Respects `prefers-reduced-motion`. Props: `places`. Internals isolated
  so `/futebol` can reuse with a Europe-focused projection.

### New dependencies
`d3-geo`, `topojson-client`, `world-atlas` + dev `@types/d3-geo`, `@types/topojson-client`.
No abandoned wrappers.

## Testing

**Unit (Vitest)**
- CV: timeline entry ordering; category-block rendering for each section type; **privacy assertion —
  no email/phone/address string rendered**.
- Map: projection maps a known `{lat,lng}` to expected SVG coords; visited vs wishlist pin styling.

**E2E (Playwright, over the seed)**
- `/cv` PT + EN: page renders, PDF download link present + points to an asset URL, sections visible.
- `/eu` PT + EN: 50/50 layout, narrative + hobbies, map pins visible, "Download CV" CTA routes to `/cv`.
- Mobile: `/cv` accordion, `/eu` stacked layout.

## Seed
Extend the seed approach (`scripts/`): one `cv` + `aboutPage` per locale with 1–2 placeholder entries
per category, a placeholder portrait, and ~6 `visitedPlace` docs (mix visited/wishlist). Rui replaces
with real data in Studio.

## Out of scope (F4)
- PDF generation from content (decided against — static asset).
- Street-level zoom / tile maps.
- Real CV/bio content (Rui enters in Studio post-F4).
- `/futebol` reuse of `<WorldMap>` (built reusable, wired in F5).

## Env
No new env. `SANITY_API_READ_TOKEN` (already required from F3) covers build-time fetch + Live.
