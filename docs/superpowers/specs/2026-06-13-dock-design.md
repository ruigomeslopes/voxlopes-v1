# Dock — design spec

**Date:** 2026-06-13
**Phase:** F2 — Global components + Index (first task)
**Branch:** `feat/f2-dock`
**Status:** Approved

## Purpose

The Dock is the site's primary navigation — the centerpiece component. Ten buttons, glassmorphism, persistent across navigations. Its form adapts to breakpoint (desktop/tablet vs mobile) and scroll phase (within hero vs scrolled past it). Canonical references: `_reference/PRD/04_Componentes/Navegacao_Dock/dock-core.md`, `_reference/PRD/01_Globais/UX-NAVEGACAO.md`, `docs/superpowers/specs/2026-06-12-voxlopes-website-design.md`, demo at `_reference/demos/index.html`.

This branch ships the Dock only. Settings popover and Contact modal (F2, their own tasks) are out of scope; buttons 9/10 are wired as no-op stubs here.

## State model

Two axes → four visual modes:

| Breakpoint | Scroll phase | Mode |
|---|---|---|
| ≥768 (desktop/tablet) | hero | macOS dock, `bottom-8`, horizontally centered, pointer magnification |
| ≥768 | scrolled | thin floating menu bar at top, auto hide/show |
| <768 (mobile) | hero | vertical dock on the right side |
| <768 | scrolled | FAB bottom-right; tap expands a vertical icon list |

**Auto hide/show (desktop/tablet scrolled):** scroll down hides the bar; a slight scroll up reveals it immediately (per ADR 005 #2, dock-core.md).

**Mobile FAB:** tap expands icons as a vertical list growing upward from the button; second tap (or tap outside) collapses in reverse.

## Hero/scrolled detection (decoupled from layout)

Pages that have a hero render a `#hero-sentinel` element at the end of the hero section. The Dock observes it with `IntersectionObserver`:
- sentinel intersecting viewport → `hero`
- sentinel scrolled out → `scrolled`
- page with no sentinel → Dock starts in `scrolled`

The Index page renders the sentinel. The Dock mounts in `src/app/(site)/[locale]/layout.tsx` so it persists across navigations and keeps its state alive.

## File structure

`src/components/Dock/`:

- `Dock.tsx` — client orchestrator; reads `useDockState`, picks the sub-view, mounts the sentinel observer.
- `dock-items.ts` — single source of truth for the 10 items: `{ id, icon (lucide), labelKey, href? , action? }`.
- `useDockState.ts` — hook returning `{ mode, hidden }` from breakpoint (`matchMedia`), scroll phase (sentinel), and scroll direction (for hide/show).
- `DockBar.tsx` — horizontal variant; renders both the hero (magnified) and the compact menu-bar form via a prop.
- `MagnifyItem.tsx` — single item with Motion magnification: a shared `mouseX` motion value, per-item distance → scale via `useTransform`/`useSpring`.
- `MobileDock.tsx` — vertical hero dock plus the scrolled FAB; `AnimatePresence` for the expanding list.

Keep each file focused; split further if any grows past ~150 lines.

## Navigation items

Per UX-NAVEGACAO.md route table:

| # | Icon (lucide approx.) | Label key | Target |
|---|---|---|---|
| 1 | `Home` | `home` | `/` |
| 2 | `User` | `about` | `/eu` |
| 3 | `FileText` | `cv` | `/cv` |
| 4 | `PenLine` | `publications` | `/publicacoes` |
| 5 | `Volleyball`/`CircleDot` | `football` | `/futebol` |
| 6 | `Plane` | `travel` | `/viagens` |
| 7 | `BookOpen` | `books` | `/livros` |
| 8 | `Gamepad2` | `games` | `/videojogos` |
| 9 | `Settings` | `settings` | action: stub no-op |
| 10 | `Mail` | `contact` | action: stub no-op |

Final lucide icon names confirmed at implementation time against the installed version. Nav items use the next-intl `Link`; targets 2–8 will 404 until their pages exist (F3–F5) — acceptable for this branch.

## Animation

- Magnification: standard Motion dock pattern (pointer `mouseX`, cosine/spring distance mapping). Replaces the demo's manual JS.
- Dependency: `motion` (`motion/react`), per the F1 design spec stack table.
- hero ↔ scrolled transition baseline: slide/cross-fade via `AnimatePresence`. An organic position morph (bottom → top) is a nice-to-have, only if the baseline looks poor.

## i18n

Tooltip/aria labels live in a new `Dock` namespace in `src/i18n/messages/{pt,en}.json`.

## Accessibility

- `<nav aria-label>`; each control has an `aria-label`.
- Visible focus (`focus-visible`); fully keyboard navigable.
- Tooltips show on hover **and** focus.
- `prefers-reduced-motion`: disable magnification and the FAB jump; use a plain fade instead.
- Glassmorphism contrast must stay within the WCAG bounds established in F1.

## Testing

**Vitest (unit):**
- `useDockState`: mode selection by width + scroll phase; hide/show by scroll direction.
- `dock-items` integrity (10 items, unique ids, every item has a target or action).

**Playwright (E2E) at 375 / 834 / 1280:**
- Correct variant renders in hero phase per breakpoint.
- Scrolling past the sentinel transitions to the scrolled variant.
- Desktop scrolled: scroll down hides the bar, scroll up reveals it.
- Mobile scrolled: FAB tap expands the list, tap again collapses.
- Nav links carry the correct hrefs.
- Desktop: hovering an item grows it (assert width/scale change).

## Out of scope

- Back-to-top button on thematic pages (F5).
- Settings popover and Contact modal (separate F2 tasks).
