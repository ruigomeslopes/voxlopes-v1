# Settings popover — design

**Date:** 2026-06-13
**Phase:** F2 — Global components + Index
**Status:** Approved
**Spec refs:** `_reference/PRD/04_Componentes/Definicoes/settings-core.md`, ADR design-tokens (`docs/superpowers/specs/2026-06-12-design-tokens-design.md`), Dock design (`docs/superpowers/specs/2026-06-13-dock-design.md`)

## Goal

Wire the Dock's `settings` action stub to a glassmorphism popover that lets the user control three global preferences: **theme** (light/dark), **accent color** (5 swatches), and **language** (PT/EN). Each change applies instantly and persists.

## Scope

In scope: the Settings popover and its three controls, the accent pre-hydration script, i18n strings, unit + E2E tests.

Out of scope: the Contact modal (separate F2 task — but it plugs into the same `openPanel` pattern established here) and the Index page migration.

## Architecture (Approach A — state lifted to `Dock`)

```
Dock (owns openPanel + anchorRect)
 ├─ DockBar / MobileDock  → onAction(action, buttonEl)   // passes the clicked element
 └─ SettingsPopover                                       // rendered by Dock when openPanel === 'settings'
      ├─ ThemeToggle      // light/dark via next-themes (gated on mounted)
      ├─ AccentPicker     // 5 swatches (existing tokens), writes data-accent
      └─ LanguageToggle   // PT/EN via next-intl router → equivalent pathname
```

- `Dock` holds `openPanel: 'settings' | 'contact' | null` and the triggering button element/rect. `onAction` stops being a noop: it sets `openPanel` and records the anchor. Re-clicking the active button toggles the panel closed.
- `DockBar` and `MobileDock` change `onAction` signature to pass the clicked button element (for anchoring): `onAction(action, e.currentTarget)`.
- `SettingsPopover` is a single component rendered by `Dock`, so it works across all four dock variants (`desktop-hero`, `desktop-bar`, `mobile-hero`, `mobile-fab`).

### Positioning & interaction

- `position: fixed`, anchored to the trigger button's rect. Responsive placement: `desktop-bar` → below the button; `desktop-hero` / `mobile-hero` / `mobile-fab` → above the button. Clamp horizontally to viewport so it never overflows.
- Glassmorphism matching the Dock (backdrop blur, rounded corners, border, surface tint).
- Dismissal: click-outside, `Escape`, and re-click on the settings button.
- A11y: `role="dialog"`, `aria-label` (localized), focus trap while open, return focus to the trigger on close.
- Animation: `motion` fade + scale originating from the anchor edge. When `reduced` (prefers-reduced-motion) is true, no transition.

## The three controls

### ThemeToggle
- Light/dark via `next-themes` `useTheme()`.
- **Gate on a `mounted` state** — next-themes returns `undefined` on the server / first paint. Until mounted, render a neutral placeholder to avoid a flash / hydration mismatch.
- Persistence handled by next-themes (`localStorage` + `class="dark"` on `<html>`). Smooth color transition already lives in the tokens.

### AccentPicker
- 5 swatches in a row: `default, livros, futebol, videojogos, viagens` (reuse existing tokens — dark-mode variants and WCAG contrast already covered). Default selected accent on first load is `default` (Terrosa).
- On click: `document.documentElement.dataset.accent = id` + `localStorage.setItem('accent', id)`.
- Active swatch marked with a ring + `aria-pressed`. Each swatch's fill reads the resolved token, so it follows light/dark automatically.

### LanguageToggle
- PT / EN. Uses `useRouter()` + `usePathname()` from `@/i18n/navigation` → `router.replace(pathname, {locale})`, keeping the current page on its translated pathname (`localePrefix: 'as-needed'`, so PT is unprefixed and EN is `/en`).
- Active locale marked.

## Accent persistence (pre-hydration)

next-themes injects an anti-flash script only for `theme`/class. `data-accent` needs its own:

- A tiny inline script in `<head>` (`layout.tsx`), running before paint: read `localStorage.accent`, and if it is a member of the known accent set, set `document.documentElement.dataset.accent`. Without this there is a flash of the default accent before React mounts.
- `AccentPicker` writes at runtime (already mounted). No dependency on next-themes.
- **Validation:** only accept ids from the known set (`default | livros | futebol | videojogos | viagens`) — never write an arbitrary value into the dataset.

CSS data flow already exists: `html[data-accent='x'] { --accent: ... }` wins over `data-theme` (rule order). No new CSS.

## Testing

### Unit (Vitest)
- `accent-storage`: id validation (accepts known set, rejects garbage), read/write localStorage.
- `AccentPicker`: click writes `data-accent` + persists; marks active swatch.
- `LanguageToggle`: calls `router.replace` with the correct locale.
- `ThemeToggle`: toggles; mounted gate (no crash on SSR/undefined).

### E2E (Playwright)
Open popover via the settings button → dark mode persists across reload → accent change persists across reload (no flash) → language toggle navigates to the EN pathname. At least one breakpoint; anchoring on the other variants verified manually.

### i18n
New keys under a `Settings` namespace in `pt.json` / `en.json`: dialog label, theme/accent/language section labels, and the five accent color names. (Existing `Dock.settings` label stays as the button tooltip.)

### Visual verification
The four dock variants at mobile (<768), tablet (768–1024), desktop (>1024) before calling it done (AGENTS.md protocol).

## Files (anticipated)

- `src/components/Dock/Dock.tsx` — `openPanel` state, anchor, render `SettingsPopover`.
- `src/components/Dock/DockBar.tsx`, `MobileDock.tsx` — `onAction` passes the trigger element.
- `src/components/Settings/SettingsPopover.tsx` — popover shell (positioning, dismissal, focus trap, motion).
- `src/components/Settings/ThemeToggle.tsx`, `AccentPicker.tsx`, `LanguageToggle.tsx`.
- `src/components/Settings/accent.ts` — known set, validation, storage helpers (+ test).
- `src/app/(site)/layout.tsx` (or root layout) — accent pre-hydration script.
- `src/i18n/messages/pt.json`, `en.json` — `Settings` namespace.
- `tests/settings.spec.ts` — E2E.

## Consequences

- Establishes the `openPanel` pattern the Contact modal reuses.
- Two persistence channels on `<html>`: next-themes (class) + custom (`data-accent`). Both need pre-hydration scripts; keep them adjacent in the layout head.
- User accent override wins globally, including future thematic pages (F5) that set `data-theme` — consistent with the tokens decision already in `globals.css`.
