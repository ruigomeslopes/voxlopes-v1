# Página: Artigo Específico — Livros (Grelha de Leituras)

> **Rota:** `/livros/[slug]` (artigo individual) — ver nota abaixo
> **Ciclo:** Content Loop — Etapa 4 de 4

> **Nota:** O conteúdo original deste ficheiro descreve a grelha de listagem de livros com filtros (Todos / Lidos / A Ler / Lista de Desejos). Esta spec pode pertencer à página Temática Livros (`tematica-livros.md`) e não a um artigo individual. A reorganizar quando as páginas temáticas forem detalhadas.

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Grelha de livros** | 1–2 livros por linha | [A definir] | 3–4 livros por linha |
| **Filtros por estado** | Botões horizontais com contagem | Botões horizontais com contagem | Botões horizontais com contagem |
| **Card do livro** | Capa + título + autor + avaliação | Capa + título + autor + avaliação | Capa à esquerda, dados à direita |
| **Dock** | FAB no canto inferior direito | Menu Bar flutuante no topo | Menu Bar flutuante no topo |

---

## Desktop (> 1024px)

### Layout
Título: **"As minhas leituras"** — Subtítulo: breve descrição em duas linhas.

Grelha de **3–4 colunas** de livros, ordenada cronologicamente (mais recente primeiro).

### Filtros por Estado
Botões de filtro horizontais com contagem dinâmica visível:

`[ Todos 45 ] [ Lidos 38 ] [ A Ler 2 ] [ Lista de Desejos 5 ]`

Cada estado tem uma cor de realce diferente:
- **Lido** → Laranja
- **A Ler** → Verde
- **Lista de Desejos** → Roxo

### Card do Livro
- Capa à **esquerda** com proporção fixa (2:3), cantos arredondados, sombra subtil.
- À **direita** da capa: título a negrito, nome do autor sombreado, avaliação (5 estrelas ou 0–10).
- Badge de estado com cor associada, acima do título.

Ao clicar na capa ou no título, o utilizador é levado para a review individual do livro.

---

## Tablet (768px – 1024px)

[A definir — provavelmente 2–3 colunas, filtros mantêm-se horizontais.]

---

## Mobile (< 768px)

### Layout
Grelha de **1–2 livros por linha**. Cards ocupam toda a largura disponível.

Filtros: botões horizontais com scroll ou chips compactos.

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | **Desktop/Tablet:** Menu Bar flutuante no topo. **Mobile:** FAB no canto inferior direito. | → `dock-core.md §2.2` e `§3.2` |
| Modal Contactos | Acessível via botão nº10 da dock. | → `contact-core.md` |
| Definições | Acessível via botão nº9 da dock. | → `settings-core.md` |
