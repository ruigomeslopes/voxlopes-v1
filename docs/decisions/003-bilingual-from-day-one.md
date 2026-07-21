# ADR 003 — Fully bilingual PT + EN from day one

**Status:** Accepted (2026-06-12, owner decision)

## Context

The PRD's Settings component specifies a language toggle. Retrofitting i18n later costs a schema + routing refactor. Diogo chose full PT+EN content from launch (rejecting the cheaper "PT-only, i18n-ready" option).

## Decision

- **Routing:** next-intl with localized pathnames — `/eu` ↔ `/en/about`, `/publicacoes` ↔ `/en/publications`, etc. PT is the default locale (no prefix); EN lives under `/en`.
- **Content:** document-level translation in Sanity via `@sanity/document-internationalization` (linked PT/EN documents per article).
- **UI strings:** `src/i18n/messages/pt.json` + `en.json`.

## Consequences

- Every article requires PT and EN versions — doubles Rui's writing effort per piece (accepted trade-off).
- All UI work in F2+ must use message catalogs from the start; no hardcoded strings.
