# 009 — Maximalist redesign (retire the Terrosa lock)

## Context
The source PRD (`_reference/PRD/`) specifies rich, immersive, metaphor-driven thematic pages ("maximum expression"). The 2026-06-15 five-domain gap analysis found these were never built: all four thematic pages collapsed to one minimal template, and a deliberately-minimal "locked Terrosa design system" (AGENTS.md F5 clause, ADRs 005/008, the `voxlopes-ui-ux-skill-decision` memory) had been adopted instead. The owner judged the result too visually simple and chose to recover the PRD's maximalist ambition.

## Decision
- **Honour the maximalist PRD vision.** Recover orange, neon, cinematic depth and themed metaphors. The "locked Terrosa" constraint is retired.
- **Full-site scope.** Index, identity (`/eu`, `/cv`), dock, grid and article all adopt the new language, not only the four worlds.
- **Shells + designed placeholders.** Build mechanics + content models now, seeded with credible placeholders; the owner swaps real assets later via Studio.
- **Design direction "Nocturno"** (dark-first, orange brand + per-world neon) — tokens in ADR 010.
- **Sequencing (phase F7):** F7.0 tokens/ADRs → F7.1 primitives + image pipeline → F7.2 Videojogos → F7.3 Futebol → F7.4 Livros → F7.5 Viagens → F7.6 article/CMS → F7.7 index+identity re-skin. Each world is rebuilt in its own sub-project (brainstorm→spec→plan→subagent-driven).

## Consequences
- The four minimal thematic pages are replaced world-by-world; until each is rebuilt it renders in Nocturno colours/type (a low-risk reskin) with its old structure.
- ADR 005's routing/terminology resolutions stand; its design-token deferrals are overtaken. ADR 008 is superseded by ADR 010.
- AGENTS.md loses the Terrosa-lock clause; the `ui-ux-pro-max` skill is no longer "reference-only / F5-only" but a working aid for the maximalist build, still bound to the ADR-010 tokens.
