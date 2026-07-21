# voxlopes — Product Requirements (consolidated)

Canonical product document. Consolidates `_reference/PRD/` (research archive); where they conflict, this file and `docs/decisions/` win.

## 1. Owner & brand

Rui Lopes, 29, Braga (PT). Aspiring sports journalist. Passions: football, books, video games, travel. Brand: **voxlopes** (domain voxlopes.com, purchased in F6). Tone: premium and sober, playful within bounds (gamified touches per theme), professional authority + personality.

## 2. User journeys

- **Content Loop:** Index → thematic page → publications grid (filtered) → article.
- **Identity Loop:** `/eu` (about) → `/cv` (curriculum).

## 3. Pages

| Route (PT / EN) | Page | Key requirements |
|---|---|---|
| `/` · `/en` | Index/Hero | 50/50 split desktop (text left, photo right); mobile stacks text-first. Semantic keyword links to the 4 themes. Scroll arrows → become "back to top" after fold. |
| `/eu` · `/en/about` | About | Inverted 50/50 symmetry vs hero. Hobbies, world map of visited/wishlist places, CV download CTA. |
| `/cv` · `/en/cv` | Curriculum | Timeline or clean blocks. Sections: experience, education, certificates, skills, languages, awards, volunteering. PDF download always visible. **Privacy: no plain-text address/phone/email — contact via modal only.** |
| `/publicacoes` · `/en/publications` | Grid | 1-2 cols mobile / 2-3 tablet / 3-4 desktop. Primary filters: Geral, Futebol, Livros, Viagens, Videojogos. Sub-filters per theme (see §5). Filter state in URL params. Newest first. |
| `/futebol`, `/livros`, `/videojogos`, `/viagens` (+ EN) | Thematic landings | Long-scroll storytelling; final CTA to pre-filtered grid. Books: status counters + timeline + lamp toggle (F5 brainstorm). Travel: interactive map. Football/games: featured content (F5 brainstorm). |
| `/<tema>/[slug]` (+ EN) | Article | Template defined in F3 brainstorm. Unique meta title/description, clean slug, category tag → links to filtered grid. |

## 4. Global components

1. **Dock** — 10 buttons (home, about, cv, publications, futebol, viagens, livros, jogos, settings, contacts), glassmorphism, 3 states: hero bottom-center w/ magnification (desktop/tablet), compact top menu-bar after scroll (auto-hide down / show up), mobile FAB bottom-right that expands. Dock never links to a filtered grid directly.
2. **Settings popover** — dark/light toggle (class on `<html>`, 0.3s ease, localStorage), accent color picker (5 presets, swaps `--color-accent`), language switcher (routes to locale-equivalent page).
3. **Contact modal** — socials (LinkedIn, X, GitHub, Instagram, copy-email) + form (name, email, message; client+server validation; success toast; rate-limited, honeypot).

## 5. Content categories & sub-filters

- **Livros:** lidos (orange) · em leitura (green) · lista de desejos (purple)
- **Viagens:** realizadas · lista de desejos
- **Videojogos:** a jogar · terminados · backlog
- **Futebol:** análise & opinião · o meu clube · bancada/ao vivo

## 6. Non-functional requirements

- **Performance:** zero loading screens; Lighthouse ≥ 95 (F6 gate); image budget: hero ≤ 500KB, thumbs 150-200KB, profile ≤ 100KB, inline ≤ 300KB; WebP default, AVIF heroes; priority above fold, lazy+blur below.
- **Responsive contract:** mobile < 768px, tablet 768-1024 (`md:`-`lg:`), desktop > 1024 (`lg:`+). Mobile-first.
- **SEO:** unique meta per page/article; semantic HTML (one `<h1>`, `<article>`, `<nav>`, `<footer>`); clean slugs; descriptive image filenames (lowercase-hyphenated).
- **Accessibility:** full keyboard navigation, alt text everywhere, contrast-checked palettes (both modes), feedback never color-only (color + icon + text).
- **Design system:** Libre Caslon Text (headings) + Inter (body); accent `#994532` over MD3-derived neutrals; full palette finalized in F1 as Tailwind `@theme` tokens.

## 7. Content assets

- 31 HEIC photos in `_reference/imagens/` (gitignored): Emirates + Tottenham stadium visit. ~8-12 keepers. Use: about page, football article. **Pipeline must auto-orient EXIF** (handled by Sanity assets, F6).
- Working demo `_reference/demos/index.html`: hero + dock reference implementation (Tailwind + vanilla JS; migrate to React/Motion in F2).

## 8. Out of scope (v1)

Comments, accounts, newsletter, search. Analytics deferred to an F6 decision.
