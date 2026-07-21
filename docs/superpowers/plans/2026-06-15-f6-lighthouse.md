# F6 — Lighthouse: a11y + perf-JS

Branch: `fix/f6-a11y-perf`. Driven by a full Lighthouse run (24 URLs, mobile, prod build on :3100). Results: **SEO 100** everywhere; **Best Practices 96** everywhere (single cause = `errors-in-console` from the Sanity Live SSE blocked by CORS on localhost — environmental, becomes 100 in prod once voxlopes.com is in the Sanity CORS origins; **deploy-config item, NOT code**); **Accessibility 94–100**; **Performance 80–94**.

Lighthouse renders **dark mode** (next-themes `defaultTheme="system"`), so all contrast failures are real for any user whose OS is in dark mode.

Design system is locked (Terrosa). Contrast values below were computed with `src/design/contrast.ts` (WCAG 2.x relative luminance) and must be re-verified by the strengthened `tokens.test.ts`.

## A11y — target a11y 100 (3 failing audits)

### Task A1 — Dark-mode contrast (ADR + tokens + components)

**Root causes (dark mode):**
- `bg-accent` + `text-on-accent` (white) at 14px normal = **3.04–3.57:1** (needs 4.5). Affects every `*-cta` button, the contact send button, `category-badge` (ArticleHero, white-on-accent via inline `backgroundColor`), and the videojogos CTA.
- `CounterPills` uses **hardcoded hex tones** (`text-[#a85e10]`/`#2c6e42`/`#6a3fa0`), identical in light+dark, failing **2.5–3.78:1** on the dark surface. They bypass the token system entirely.
- Minor tinted chips: `LampHero` tag `bg-accent/15 text-accent` = 3.78; `text-text-muted` on `bg-text/5` (NowPlayingHero platform chips, ViagensPage status chip) = 4.28.

**Decision (approved): Option A — mode-aware `--on-accent`.** Keep the vibrant accent fills; flip the on-accent label color to dark in dark mode. Dark text (`#1C1B1B`) on each dark-mode accent = **4.82–5.65:1** (passes with headroom). Cheapest, no new accent hexes.

**Fix:**
1. **ADR** (`docs/decisions/` — next number): "Dark-mode accent contrast". Context = Lighthouse found white-on-accent fills fail AA in dark mode; the old `tokens.test.ts` only required 3:1 for filled UI (valid for ≥18px/bold large text, but our buttons/badges are 14px/`text-xs` normal → need 4.5). Decision = (a) `--on-accent` is mode-aware (white in light, `#1C1B1B` in dark); (b) accent-colored *text* and tinted chips must use validated tokens, never hardcoded hex; (c) the contrast test enforces 4.5 for these. Consequences: dark-mode accent buttons/badges show a dark label.
2. **`globals.css`**: in `.dark`, set `--on-accent: #1C1B1B;` (keep `#FFFFFF` in `:root`). This single change fixes all `text-on-accent`-on-`bg-accent`/inline-accent cases (CTAs, contact button, category-badge, videojogos CTA).
3. **`CounterPills`**: replace the hardcoded `TONES` with validated accent tokens that pass ≥4.5 as text on `--bg` and `--surface` in **both** modes. Use three existing theme accents (e.g. `text-accent-default` / `text-accent-futebol` / `text-accent-videojogos` via the Tailwind theme color names — confirm the exact utility names exposed by `@theme inline`) with a matching `border-*`. Keep the three-tone visual distinction. The token test already proves every accent passes 4.5 as text on bg/surface in both modes, so this removes the failure by construction. Preserve all `data-testid`s and clickable/disabled behavior.
4. **Chips**: `LampHero` tag (`bg-accent/15 text-accent`, 3.78) and the `text-text-muted`-on-`bg-text/5` chips (NowPlayingHero, ViagensPage, 4.28) — bump to pass 4.5 (e.g. drop the tint / use `text-text`, or use a token combo the test validates). Verify the chosen combo with the contrast util.
5. **`tokens.test.ts`**: strengthen — change the `against on-accent (filled UI)` assertion from `>= 3` to `>= 4.5` for both modes (now passes via mode-aware on-accent). Add assertions for any new tone/chip token pairings introduced. The 130 existing unit tests must stay green (this test gets stricter, not the others).

**Verify:** re-run the affected pages in Lighthouse (see "Validation"). All `color-contrast` audits must pass.

### Task A2 — heading-order (4 thematic pages × 2 locales = 8)

Each thematic page skips a heading level (Lighthouse nodes): `futebol` `<h4>`, `livros` spotlight `<h3 text-text-muted>`, `videojogos` `<h4>`, `viagens` `<h4>`. Read each page's heading tree and fix the levels so they descend without skipping (h1 → h2 → h3 …). Do not change visual size (size is from `font-*`/`text-*` classes, independent of the tag). Pure semantic fix.

### Task A3 — label-content-name-mismatch (LampHero, livros PT+EN)

**This is a regression from the prior a11y branch:** the lamp **off-state** card-wrapping `<button>` got `aria-label={labels.lampOff}` ("Acender o candeeiro" / "Turn on the lamp"), but its visible text (book title + `lampPrompt`) does not contain that label → WCAG 2.5.3 (`label-content-name-mismatch`). The button already has an accessible name from its visible text content. **Fix:** remove the `aria-label` from that off-state button (revert that one attribute) — the visible content names it, and the `lampPrompt` line already states the action. Confirm the button still has a non-empty accessible name. Leave the primary toggle button (line ~80, `aria-label`+`aria-pressed`) untouched.

## Perf — best-effort JS (LCP/images deferred to the image pipeline; final perf gate = Vercel preview, which has CDN + Brotli that localhost lacks)

### Task P1 — modern browserslist

`legacy-javascript` ≈ 14 KiB of polyfills/transforms for old browsers. Add a modern `browserslist` target (e.g. `last 2 versions and not dead, not op_mini all`, or the Next.js recommended modern baseline) in `package.json`. Confirm the build still passes and that Turbopack/SWC honors it (if Next 16 ignores browserslist for its own runtime chunks, document that and revert — no-op changes don't ship). Low risk, measurable only if it actually trims output.

### Task P2 — investigate `unused-javascript` (~130 KiB)

Bounded investigation: identify what sits in the largest public-page chunks (47/37/25/21 KiB). Check whether the embedded Sanity Studio, the Sanity client pulled by `<SanityLive>`, `motion`, or next-intl message bundles are being shipped to pages that don't need them. If there is a clear, low-risk win (e.g. Studio code leaking into the `(site)` bundle, or a heavy client component that can be `next/dynamic`-lazy without breaking SSR/Live), apply it. If the chunks are irreducible framework/shared code, **document that** in DEVLOG and stop — do not chase marginal gains or risk regressions. `log()` what was dropped.

## Validation (mandatory, fresh)

- `npm test` (unit, incl. strengthened `tokens.test.ts`) green; `npm run build` green.
- Full E2E against a **fresh** server on :3100 (kill any running `next start`/`next-server` first) green — the contrast/heading/label changes touch shared UI; the CounterPills/LampHero/CTA testids and behavior must be unaffected.
- Re-run Lighthouse (the `/tmp/lh-batch.sh` script, server on :3100) on at least: `/`, `/eu`, `/futebol`, `/livros`, `/viagens`, `/videojogos`, one article, and their `/en` counterparts. Confirm **a11y = 100** on all and capture the perf delta.
- `/code-review` clean on the diff.

## Done when
a11y 100 across the audited pages; perf-JS wins applied or explicitly documented as not-worth-it; ADR written; STATUS/DEVLOG/CHANGELOG updated; `graphify update .`; merge to main. Note the two deploy-config follow-ups (add voxlopes.com to Sanity CORS origins → clears the BP console error to 100; perf re-validated on the Vercel preview) in STATUS.
