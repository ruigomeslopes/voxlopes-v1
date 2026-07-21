# 007 — Identity pages content model + world map rendering

## Context
F4 builds `/eu` (about) and `/cv` (curriculum). Two decisions were needed: where the identity content lives, and how to render the interactive world map on `/eu`.

## Decision
- **Content in Sanity.** New schemas: `cv` + `aboutPage` (per-locale singletons via the document-internationalization plugin); `visitedPlace` (locale-neutral documents). Consistent with the F3 CMS principle; bilingual via the existing plugin; SSG + Live revalidation. The `cv` schema deliberately omits contact fields (privacy — contact is via the dock modal only).
- **World map = `d3-geo` + `topojson-client` + `world-atlas`**, in an isolated `<WorldMap>` client component. `react-simple-maps` was rejected: unmaintained (last publish 2023-07) and peer-caps at React 18, while the project is React 19. The d3-geo primitives are maintained and framework-agnostic; the component takes a `places` prop and shares one `createProjection` between the country paths and the pins so they align. It is built reusable for the `/futebol` groundhopping map (F5).
- **CV PDF = Sanity file asset** on the `cv` doc (Rui-controlled, no deploy). Generating the PDF from content was rejected as over-engineering for a personal site.

## Consequences
- Two Studio singletons (`cv`, `aboutPage`) + a `visitedPlace` collection for Rui to edit; placeholder content seeded via `scripts/seed-identity.mjs` (needs `SANITY_API_WRITE_TOKEN`, local only).
- The map ships its own projection helper (`projection.ts`), pure and unit-tested; the component is a thin SVG wrapper.
- Privacy is enforced at the schema level (no contact fields) and asserted by an E2E that scans the rendered `/cv` for email/phone patterns.
- `VISITED_PLACES_QUERY` sorts visited-first via a `select()` sort-rank wrapped in an outer projection (a naive `order(<boolean> desc, …)` is invalid GROQ).
