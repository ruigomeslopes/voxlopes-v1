# ADR 004 — Continuity: docs-as-code + graphify + trunk-based git

**Status:** Accepted (2026-06-12)

## Context

Development spans many Claude Code sessions over months. Conversation context does not persist; project state must live somewhere durable, cheap to read, and versioned with the code.

## Decision

1. **Docs-as-code:** `docs/STATUS.md` (current state + next step), `docs/DEVLOG.md` (session diary), `docs/ROADMAP.md` (phases + checkboxes), `docs/decisions/` (ADRs), `CHANGELOG.md`. Updated at the end of every session — this is the session protocol in `CLAUDE.md`.
2. **graphify:** semantic layer over docs + code. `graphify hook install` (post-commit AST rebuild, no LLM), `graphify claude install` (every session can query the graph), `/graphify --update` after doc changes. ADRs feed the graph as rationale nodes.
3. **Git:** trunk-based. `main` always green; short-lived `feat/*`/`fix/*` branches per task; Conventional Commits; atomic commits; merge only after tests pass and `/code-review`.

## Alternatives considered

- GitHub Issues/Projects: state lives outside the repo, slower for a fresh session to reconstruct. Rejected as primary system (may complement later for bug tracking).
- Gitflow: overkill for a solo project.

## Consequences

- Session-end discipline is mandatory — skipping STATUS/DEVLOG updates breaks the next session's boot.
- `graphify-out/` is gitignored (generated); the graph is rebuilt locally, not shared via git.
