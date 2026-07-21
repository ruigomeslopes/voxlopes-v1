# Página: Publicações (Grelha)

> **Rota:** `/publicacoes`
> **Ciclo:** Content Loop — Etapa 3 de 4

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Grelha** | 1–2 colunas | 2–3 colunas | 3–4 colunas |
| **Barra de filtros** | Scroll horizontal (ícones) ou dropdown | Horizontal, ícones com label | Horizontal, ícones com label |
| **Sub-filtros** | Dropdown ou chips abaixo da barra principal | Linha adicional abaixo da barra | Linha adicional abaixo da barra |
| **Dock** | FAB no canto inferior direito | Menu Bar flutuante no topo | Menu Bar flutuante no topo |

---

## Desktop (> 1024px)

### Layout
A página apresenta todas as publicações num **formato de grelha**, ordenadas cronologicamente da mais recente para a mais antiga.

No topo da grelha, existe uma **barra de navegação temática** (4 ícones + labels) que funciona como filtro principal e define o **Estado Principal** da página.

### Barra de Filtros Temáticos
5 estados principais:

- **Geral** — Todas as publicações (estado por defeito).
- **Futebol** — Apenas publicações de futebol.
- **Livros** — Apenas publicações literárias.
- **Viagens** — Apenas publicações de viagens.
- **Videojogos** — Apenas publicações de videojogos.

### Sub-estados e Filtros Específicos

Quando um estado temático é ativado, surge uma linha de sub-filtros:

**📚 Livros:**
- Leitura Atual · Lidos · Lista de Desejos

**✈️ Viagens:**
- Realizadas · Lista de Desejos

**🎮 Videojogos:**
- A Jogar · Terminados · Backlog / Desejos

**⚽ Futebol:**
- Análise & Opinião · O Meu Clube · Bancada / Ao Vivo

---

## Tablet (768px – 1024px)

Igual ao Desktop, com grelha de 2–3 colunas (em vez de 3–4). Barra de filtros e sub-filtros mantêm-se horizontais.

---

## Mobile (< 768px)

### Layout
Grelha de 1–2 colunas. Os cards ocupam mais espaço horizontal para facilitar leitura e toque.

### Barra de Filtros
Em mobile, a barra de filtros temáticos pode assumir um de dois formatos (a definir):
- **Scroll horizontal** de ícones com label abreviada.
- **Dropdown/select** que expande para mostrar as opções.

Os sub-filtros surgem como chips horizontais com scroll, abaixo do filtro principal ativo.

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | **Desktop/Tablet:** Menu Bar flutuante no topo (hide/show ao scroll). **Mobile:** FAB no canto inferior direito. | → `dock-core.md §2.2` e `§3.2` |
| Modal Contactos | Acessível via botão nº10 da dock (envelope). | → `contact-core.md` |
| Definições | Acessível via botão nº9 da dock (engrenagem). | → `settings-core.md` |
