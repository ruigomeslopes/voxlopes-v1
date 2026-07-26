# Hero copy/photo refresh + Dock world-colour & reliability fix — design

**Date:** 2026-07-26
**Phase:** post-F7 polish (not a roadmap phase — content + a contained hero tweak + one structural Dock change, per `docs/STATUS.md` "Next step")
**Branch:** `feat/hero-dock-refresh`
**Scope:** Apply Rui's finalised hero copy + photo-framing decision (worked out with a separate "Claude Design" conversation across several sessions), and close the two open Dock questions (per-world icon colour, initial-state reliability). No schema/GROQ/seed changes.

## Context

- **Hero** (`src/components/Home/Hero.tsx` + `HeroPhoto.tsx`, assembled by `src/app/(site)/[locale]/page.tsx`): F2-era 50/50 split, full-bleed photo on the right (`md:w-1/2`, `size-full object-cover`), one narrative paragraph with 5 inline "premium links" (`t.rich` → `/publicacoes`, `/livros`, `/videojogos`, `/viagens`, `/futebol`, animated-underline `.premium-link`). Mobile drops the photo into a separate `data-testid="mobile-photo"` section (`h-[70vh]`) rendered by `page.tsx` below the hero.
- **Dock** (`src/components/Dock/`): `useDockState` derives `DockMode` from viewport width + an `IntersectionObserver` on `#hero-sentinel` (present only on the home page, `Hero.tsx:51`, pinned `absolute bottom-0` inside the `min-h-screen` hero section). No sentinel → always `desktop-bar` (top, centred, auto-hide on scroll-down) — this is **already correct and E2E-locked** for every thematic/identity/CV/publications page (`tests/dock.spec.ts:115-139`). Icons (`dock-items.ts`) are all neutral (`text-text-muted` → `text-text` on hover); no per-world colour exists yet.
- **A real reliability bug was found live** (verified by running the dev server and inspecting the DOM, not just reading code/tests): the hero-sentinel sits at the exact bottom edge of a `min-h-screen` section. `min-h-screen` is a *minimum* — if the section's actual content requires more height than the viewport (very plausible with the new 3-paragraph copy, or on shorter/narrower real-world viewports where browser chrome eats vertical space), the sentinel starts **already below the fold at `scrollY = 0`**, so `heroVisible` resolves `false` on load and the dock skips straight to the top bar — even though the user hasn't scrolled at all. Confirmed against the running site: `window.innerHeight: 812` vs `sentinelBottom: 960` → `dockVariant: "bar"` at `scrollY: 0`. This is pre-existing and unrelated to any change here, but the whole point of the redesigned hero (dock resting in its own space at the bottom on load) depends on fixing it now.

## Locked decisions (from conversation with Rui)

1. **Copy is final** (Rui's own words, not to be reworded): kicker + name-as-headline + 3 short paragraphs. See "i18n" below for the PT/EN pair.
2. **Inline premium links are dropped.** The new copy has no embedded links (confirmed explicitly — Rui chose this over re-threading the `.premium-link` treatment into the new paragraphs). Navigation to each world is fully covered by the existing `<WorldGateway>` cards below the hero. `PremiumLink` + `.premium-link` (`globals.css:140-179`, used nowhere else) are dead code once this lands — delete both.
3. **Photo: framed, not full-bleed.** Right column becomes a contained, rounded card — **~1/1 (square)** aspect, **not** full-height — vertically centred against the *whole text block* (kicker → 3rd paragraph), not against the viewport. Gets the Nocturno `<Spotlight>` halo (`src/components/ui/Spotlight.tsx`, `shadow-[0_0_60px_-12px_var(--accent-world,var(--accent))]` — resolves to the brand accent here, same pattern as the F7.7 index hero photo) so the glow echoes the orange "Lopes" in the headline. `.grain` stays. Mobile photo section gets the same frame + halo treatment (currently `h-[70vh]` full-bleed — becomes a centred framed square too, consistent with desktop).
4. **Dock icon colour:** world icons (`football`/`books`/`travel`/`games` — the 4 `DOCK_ITEMS` with a `Category`) tint with their world's accent **on hover only** (reuse `CATEGORY_META[category].accentVar` from `src/sanity/category.ts` — already the single source of truth for world accents, used by `ArticleCard`/`WorldGateway`). Non-world icons (home/about/cv/publications/settings/contact) **always stay neutral** — no hover tint. The icon of the **world whose page you're currently on** gets a **persistent** tint in that world's accent (not just hover) — computed from `usePathname()` (`@/i18n/navigation` — returns the canonical pt-keyed pathname regardless of locale, e.g. always `/livros`, so it matches `CATEGORY_META` keys directly with no extra mapping table).
5. **Dock position on the home hero: NOT overlapping the photo.** Rui was explicit after seeing a mockup with the dock floating over the framed photo: he does **not** want overlap. He wants the dock in **its own reserved strip of space below both columns** (text block and photo frame), fixed to the bottom of the viewport, centred — the way it already looks on thematic pages' top bar, just moved to the bottom for the home hero specifically. This means the hero section needs explicit bottom clearance (padding) sized for the dock's height + breathing room, independent of the vertical-centring changes in (3) — don't rely on incidental whitespace.
6. **Dock reliability fix (mine to implement, no design decision needed from Rui):** decouple "hero visible → bottom dock" from the sentinel's raw intersection state. `heroVisible` must be `true` whenever `window.scrollY` is at (or extremely near) the top of the page, **regardless of whether the sentinel geometrically fits in the viewport** — the sentinel/IntersectionObserver only takes over to detect the *scrolled-past* transition once the user has actually started scrolling. This guarantees the bottom-dock state always shows on load, on any viewport height or content length, and still degrades gracefully to the top bar once genuinely scrolled past the hero.

## Design

### 1. Hero copy + i18n

Rename `HomePage.label` → `HomePage.kicker` (role changes: it's no longer the name, it's the tagline) and restructure `narrative` from one rich string into three plain paragraphs (no more `t.rich` tag handlers — no links to interpolate). `headline` keeps `t.rich` (still needs the `em` handler, now colouring **and** italicising "Lopes" — verify exact weight/colour against the mockup during implementation and adjust the `em` renderer in `Hero.tsx` if the current `italic`-only styling isn't enough).

```jsonc
// pt.json HomePage
"kicker": "Contador de histórias | Entusiasta da vida",
"headline": "Rui <em>Lopes</em>",
"narrative": {
  "p1": "Sou um mosaico de todas as minhas paixões. Este espaço é onde escrevo sobre elas, sem filtros — e sobre tudo o que me faz sentir vivo.",
  "p2": "Mergulho nas páginas de um livro, perco-me nos fantásticos mundos dos videojogos, celebro um golo no último minuto e faço as malas sempre que posso.",
  "p3": "Transversal a tudo isto, o amor pela escrita. Escrever é a forma mais honesta que tenho de traduzir o que sinto e de encontrar, em cada paixão, uma história para contar."
}
```

```jsonc
// en.json HomePage
"kicker": "Storyteller | Life enthusiast",
"headline": "Rui <em>Lopes</em>",
"narrative": {
  "p1": "I'm a mosaic of all my passions. This is where I write about them, unfiltered — and about everything that makes me feel alive.",
  "p2": "I lose myself in the pages of a book, get swept into the wonders of video games, celebrate a last-minute goal, and pack my bags every chance I get.",
  "p3": "Running through it all, a love for writing. Writing is the most honest way I have of translating what I feel, and of finding, in every passion, a story worth telling."
}
```

`photoAlt` is unchanged (still describes the same photo). Drop the now-dead `pubs`/`books`/`games`/`travel`/`football` interpolation — nothing else in the file references them.

`Hero.tsx`: remove `PremiumLink` + its 5 tag handlers; render `t('kicker')`, `t.rich('headline', {em: ...})`, then three `<p>` elements (`t('narrative.p1')` / `.p2` / `.p3`) with normal paragraph spacing.

### 2. Photo framing (`HeroPhoto.tsx` + `Hero.tsx` + mobile section in `page.tsx`)

- Desktop: photo column wrapper goes from `size-full object-cover` full-bleed to a `aspect-square` (or very close — confirm against mockup, adjust if a hair off-square reads better) rounded card (`rounded-2xl` to match the rest of Nocturno's card language), wrapped in `<Spotlight>`, vertically centred in its column (`md:self-center` / `md:items-center` on the row) so it lines up against the text block's own vertical centre, not the viewport's. `.grain` stays layered on top (currently an absolute overlay on the whole section — keep it there, it still reads correctly over a smaller framed photo).
- Mobile: the `data-testid="mobile-photo"` section in `page.tsx` (currently `h-[70vh] w-full`, full-bleed) gets the same treatment — becomes a centred, framed, `aspect-square`-ish card with the `<Spotlight>` halo, not full-bleed-full-height.
- `next/image` usage (`fill` semantics currently via `className="size-full object-cover"` on a plain `<Image>`, relying on a sized parent) — keep that pattern, just shrink/frame the parent instead of letting it fill the whole column/section.

### 3. Dock: bottom clearance on the home hero (no overlap)

Add explicit bottom padding/clearance to the hero section (`Hero.tsx`'s root `<section>`) sized to comfortably clear the fixed `bottom-8` dock (dock height ~56-64px + its own `bottom-8` offset + margin — implementer should measure the actual rendered dock height and pick a value with real breathing room, e.g. `pb-32` md+, not a bare minimum). This must hold regardless of how tall the framed photo or the 3-paragraph text block render at — i.e., don't rely on "there's probably enough gap because the photo shrank"; make the clearance an explicit, deliberate reservation.

### 4. Dock reliability fix (`src/components/Dock/dock-state.ts` + `useDockState.ts`)

Add a pure, unit-tested helper alongside the existing `selectMode`/`nextHidden`:

```ts
/** True at/near the top of the page regardless of the sentinel's own geometry
 *  (a tall hero can push the sentinel below the fold at scrollY=0 on short
 *  viewports); the sentinel only takes over once the user has actually
 *  started scrolling, to detect the scrolled-past transition. */
export function computeHeroVisible(scrollY: number, sentinelIntersecting: boolean): boolean {
  return scrollY <= 0 || sentinelIntersecting;
}
```

Wire this into `useDockState.ts` in place of the raw `entry.isIntersecting` assignment — `heroVisible` becomes `computeHeroVisible(window.scrollY, entry.isIntersecting)` on both the observer callback and the scroll handler path (the scroll handler already tracks `y`/`lastY`; reuse `y`). Keep the "no sentinel on this page → `heroVisible = false`" branch for thematic pages untouched (that path never calls `computeHeroVisible` — it's unconditionally `bar`, which is correct and already E2E-locked).

**Must not regress `tests/dock.spec.ts`:** the existing scroll-transition tests use `window.scrollTo(0, 1200)` etc. — well past 0, so `computeHeroVisible` still resolves via the sentinel there exactly as before. Only the `scrollY = 0` boundary case changes (now unconditionally `hero`, whereas before it depended on sentinel geometry). Add a new unit test for the boundary the bug came from (`computeHeroVisible(0, false)` → `true`) alongside a regression test for the scrolled case (`computeHeroVisible(1200, false)` → `false`).

### 5. Dock per-world icon colour (`DockBar.tsx` + `MobileDock.tsx` + `dock-items.ts`)

- Extend `DockItem` (or derive at render time) with an optional `category?: Category` on the 4 world items (`football`→`futebol`, `books`→`livros`, `travel`→`viagens`, `games`→`videojogos` — match against `CATEGORY_META`'s `labelKey`, don't hand-duplicate the mapping).
- **Hover:** world icon's `hover:text-text` becomes `hover:text-[var(--accent-{world})]` (via the item's `CATEGORY_META[category].accentVar`, inline style or a small per-item style prop — follow the existing inline-CSS-var pattern from `ArticleCard`/`WorldGateway`, don't hardcode hex).
- **Active (current world):** in `Dock.tsx` (or `DockBar`/`MobileDock`, whichever owns the render loop), read `usePathname()` once and derive the active `Category | undefined`; the matching icon renders with its accent colour **persistently** (not just on hover) — e.g. `text-[var(--accent-{world})]` unconditionally instead of `text-text-muted`, no icon fill/background change needed beyond the colour itself unless it reads too subtle in testing.
- Apply consistently to **both** `DockBar` (desktop hero + bar variants) and `MobileDock` (mobile hero + FAB variants) — same `DOCK_ITEMS` list, same rule, no variant-specific exception.
- Non-world icons (`home`/`about`/`cv`/`publications`/`settings`/`contact`) keep today's neutral `text-text-muted` → `hover:text-text` behaviour untouched.

### 6. Tests to update/remove

- `tests/index.spec.ts`: remove the two "premium link" tests (`:14`, `:21` — dead behaviour). Keep/adjust the hero-photo visibility test (still applies to the framed photo) and the mobile-photo test (still applies, just framed now instead of full-bleed).
- `src/components/Dock/dock-state.test.ts`: add `computeHeroVisible` cases (boundary `0`/`true` and post-scroll `1200`/`false`, per above).
- `tests/dock.spec.ts`: existing tests should keep passing unmodified (scroll values used are all `≥1200`, away from the `0` boundary) — run them to confirm, don't assume.
- New/extended E2E: assert the active-world icon carries its accent colour when visiting a world page (e.g. `/livros` → the books icon has the amber accent applied, independent of hover), and that a non-world page's icons stay neutral. Assert the home hero dock does not overlap the photo frame (bounding-box check: dock's top edge is below the photo frame's bottom edge, or equivalent).

## i18n / testing / gates

- **i18n:** `HomePage.kicker`/`headline`/`narrative.{p1,p2,p3}` (pt + en); dead `pubs`/`books`/`games`/`travel`/`football` narrative-interpolation keys removed (none exist as separate top-level keys today — they're inline `t.rich` tag names, not stored strings, so nothing to delete from the JSON beyond the old `narrative` value itself).
- **No schema/GROQ/seed changes.**
- **Gates:** unit (new `computeHeroVisible` cases) + E2E (fresh server — kill any running `next`/`next-server` + confirm with the fresh-server rule before Playwright) + build (SSG) green; visually verify mobile/tablet/desktop (framed photo + halo, dock clearance with no overlap, per-world hover + active colours); whole-branch `/code-review` merge-ready (0 Critical/Important).
- **Execution:** the `superpowers:subagent-driven-development` plugin is **not installed on this machine** (lost in the iCloud-recovery local-config wipe, same class of issue as the missing GitHub remote — plugin installs are local machine state, not tracked in the repo). Proceeding without it per Rui's call: same rigor (fresh subagent per task + a review pass, atomic commits), orchestrated directly via the `Agent` tool instead of the packaged skill. **Backlog: reinstall the `superpowers` plugin** (Rui needs to supply the marketplace source he used previously) — noted in `docs/STATUS.md` carry-over.

## Out of scope

- Any other page's Dock behaviour beyond the colour/reliability rules above (thematic pages' top-bar position is already correct, untouched).
- Sanity schema, GROQ, or seed data — none of this touches content models.
- The `WorldGateway` section, `ScrollAffordance`, `Footer`, `Settings`/`Contact` panels — untouched.
- Re-litigating hero copy wording — it's final; only styling/markup adapts to it.

## Success criteria

- Home hero shows the finalised copy (kicker/name-headline/3 paragraphs), framed near-square photo with an accent halo, and the dock resting in its own clear space at the bottom on load — reliably, regardless of viewport height.
- Every other page's dock is unaffected (still top-centred, still hides on scroll-down).
- World icons tint on hover; the current world's icon stays tinted; non-world icons stay neutral.
- All gates green; visually verified at 3 breakpoints; `/code-review` clean.
