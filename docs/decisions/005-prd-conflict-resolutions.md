# ADR 005 — Resolutions for contradictions in the source PRD

**Status:** Accepted (2026-06-12)

## Context

The source PRD (`_reference/PRD/`) was written iteratively and contains conflicts and gaps, catalogued during the 2026-06-12 analysis.

## Decisions

| # | Conflict | Resolution |
|---|---|---|
| 1 | Route `/eu` vs `/sobre-mim` | **`/eu`** (per `_reference/PRD/01_Globais/UX-NAVEGACAO.md`). |
| 2 | Dock visibility after hero: two conflicting descriptions in CONTEUDO-FINAL.md | **Auto-hide on scroll down, reappear on scroll up** — matches dock-core.md and industry standard. |
| 3 | Books hero: three same-styled buttons with three different behaviors (navigate / toggle lamp / scroll) | **Redesign in F5** books mini-brainstorm; violates the PRD's own predictability guideline. |
| 4 | Demo hero in EN, nav in PT | **Fully bilingual site** (ADR 003); each locale is internally consistent. |
| 5 | "Overlay" vs "Modal" terminology | **Settings = popover; Contacts = modal.** |

## Gaps deferred (not silently invented)

Empty specs get a short brainstorm at the start of their phase: books timeline component, lamp toggle component, `/viagens` page content, article page templates, per-theme accent colors (F1 design tokens), dark-mode palette (F1).
