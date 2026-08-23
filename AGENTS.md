<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# voxlopes — project guide

Personal website + blog for Rui Lopes. Next.js 16 + Tailwind 4 + Sanity (embedded Studio) + next-intl (PT/EN). Full context: `docs/PRD.md`, `docs/ARCHITECTURE.md`. Decisions: `docs/decisions/`.

## Collaboration (Rui + Diogo)

Two-person team, each on their own machine with their own Claude Code session, working in parallel:
- **Rui Lopes** (`github.com/ruigomeslopes`) — repo owner.
- **Diogo Silva** (`github.com/diogo-costa-silva`) — collaborator (Write access).

Three independent permission layers — each has its own invite; never share credentials across them or in chat:
1. **GitHub** (`ruigomeslopes/voxlopes-v1`, private) — code.
2. **Sanity** (`manage.sanity.io`, project `ybcb9481`) — content. Diogo has Editor access and logs in with his own account (`npx sanity login`); no shared tokens for Studio editing.
3. **Vercel** (if/when deploy access is needed) — production; a separate invite, not covered by the above two.

Workflow is GitHub Flow: every change reaches `main` only via a Pull Request reviewed by the other person — that review **is** the "co-auditoria." The repo is private on GitHub's free plan, so native branch protection isn't available (confirmed: the API returns 403 for it). A project-level `PreToolUse` hook (`.claude/hooks/block-main-push.sh`, wired in `.claude/settings.json`) blocks direct `git push` to `main` as a technical substitute — never disable it to work around this.

A `SessionStart` hook (`.claude/hooks/session-sync-check.sh`) runs automatically at the start of every session in this repo: fetches `origin`, reports branch drift against `main` and against its own remote tracking branch, lists open PRs, and surfaces `docs/STATUS.md`/`docs/DEVLOG.md` freshness. This supplements — it does not replace — actually reading `docs/STATUS.md` and `docs/ROADMAP.md` per the session protocol below.

Practical note: with two people using AI-assisted coding in parallel, loosely-scoped branches ("vibecoding") are the norm, not an exception. The defense against conflicts isn't delimiting tasks by file — it's keeping `feat/*`/`fix/*` branches short-lived and merging `origin/main` into them frequently, so any overlap surfaces small and early rather than after days of divergence.

## Session protocol (mandatory)

**Start:**
1. Read `docs/STATUS.md` — where we are, next step.
2. Read `docs/ROADMAP.md` — current phase checklist.
3. For deep "how/why" questions, query the knowledge graph (see graphify section below).

**During:**
- One `feat/*` or `fix/*` branch per task; `main` stays green.
- TDD where there is testable logic; atomic Conventional Commits.
- Delegate exploration to subagents; keep the main thread for decisions.
- Feature work flows brainstorm → spec → plan → execute. **Always execute approved plans with `superpowers:subagent-driven-development`** (fresh subagent per task, two-stage spec + quality review), not inline — don't re-ask which mode.
- UI work: visually verify at mobile (<768), tablet (768-1024), desktop (>1024) before calling it done.

**End of task (do not skip):**
1. Tests green; `/code-review` on the diff before merging. Run the E2E gate against a **fresh** server — kill any running `next start`/`next-server` before `npx playwright test` (`reuseExistingServer` can serve stale code and mask regressions, e.g. the one-screen index that silently broke the dock/settings scroll E2E).
2. Update `docs/STATUS.md` (state + next step), append `docs/DEVLOG.md` entry, update `CHANGELOG.md`.
3. If docs changed: run `graphify update .` (AST, no cost). (Code is re-indexed automatically by the post-commit hook; the semantic graph for doc/markdown changes is not, so this step is mandatory.)
4. Commit; merge to `main` only if the task is complete and verified.

**End of phase (mandatory — when the last task of a `docs/ROADMAP.md` phase merges):**
- Run `graphify update .` to refresh the full semantic graph (docs + code), then `/graphify --update` if the wiki/report needs regenerating. This is a workflow guarantee, not a git hook — phase boundaries are not a hook event, so it is done explicitly here as the final phase-close step (executed in the phase's final docs task under subagent-driven).

## Rules

- New structural decision → new ADR in `docs/decisions/` (next number, short: context/decision/consequences).
- Spec gaps (`docs/decisions/005`) get a mini-brainstorm at their phase start — never invent silently.
- `_reference/` is a read-only archive; canonical truth is `docs/` + ADRs.
- `ui-ux-pro-max` skill (`nextlevelbuilder/ui-ux-pro-max-skill`): working reference for the F7 maximalist build (component patterns + a11y checklists). It MUST respect the **Nocturno** design system — tokens in `docs/decisions/010-nocturno-design-tokens.md` (`globals.css`), Fraunces+Inter+Space Grotesk, WCAG contrast contract — never regenerate or override tokens/typography.
- All code, comments, and docs in English. Conversation with Diogo in Portuguese.
- Never commit secrets; `.env*` is gitignored.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
