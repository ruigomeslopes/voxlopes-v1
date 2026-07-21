# Template: Ficheiro de Página

> Este ficheiro define a estrutura obrigatória para todos os ficheiros de página em `03_Paginas/`.
> Copia este template e substitui os valores entre `[ ]` pelo conteúdo real.
> Usa `[A definir]` nos campos ainda sem decisão.

---

## Como usar este template

**Princípio:** O ficheiro de página responde à pergunta *"O que é que o utilizador vê?"* em cada breakpoint.
O ficheiro de componente responde à pergunta *"Como é que funciona?"*.

Quando um componente aparece na página, o ficheiro de página:
1. Indica em que **estado** o componente está (ex: "Dock em estado Hero")
2. Aponta para a **spec técnica** com um link (ex: `→ dock-core.md §2.1`)

Nunca copia a spec do componente — referencia-a.

---

## Breakpoints de referência (Tailwind)

| Breakpoint | Largura | Prefixo Tailwind |
|---|---|---|
| Mobile | < 768px | `base` / `sm:` |
| Tablet | 768px – 1024px | `md:` até `lg:` |
| Desktop | > 1024px | `lg:` e acima |

---

# Página: [Nome da Página]

> **Rota:** `/rota`
> **Ciclo:** [Content Loop / Identity Loop] — Etapa [X] de [Y]

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Layout** | [ex: stack vertical] | [ex: igual ao Desktop] | [ex: split 50/50] |
| **Dock** | [ex: FAB canto dir.] | [ex: barra horizontal em baixo] | [ex: doca macOS em baixo] |
| **[Elemento-chave 1]** | [A definir] | [A definir] | [A definir] |
| **[Elemento-chave 2]** | [A definir] | [A definir] | [A definir] |

---

## Desktop (> 1024px)

### Layout
[Descreve a estrutura visual: divisão de colunas, proporções, posicionamento dos blocos principais.]

### [Secção de conteúdo 1]
[Descreve o que aparece nesta secção em desktop.]

### [Secção de conteúdo 2]
[Descreve o que aparece nesta secção em desktop.]

---

## Tablet (768px – 1024px)

> [Se o comportamento for igual ao Desktop, basta escrever:]
> Igual ao Desktop, com as seguintes exceções:

- [Excepção 1, se existir]
- [Excepção 2, se existir]

> [Se o comportamento for distinto, descreve completamente:]

### Layout
[Descreve diferenças face ao Desktop.]

---

## Mobile (< 768px)

### Layout
[Descreve a estrutura mobile: stacking, ordem dos elementos, o que desaparece/aparece.]

### [Secção de conteúdo adaptada]
[Descreve como o conteúdo se transforma ou reorganiza em mobile.]

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | [ex: Hero state — doca horizontal centrada em baixo] | → `dock-core.md §2.1` |
| [Modal Contactos] | [ex: acessível via botão nº10 da dock] | → `contact-core.md` |
| [Definições] | [ex: acessível via botão nº9 da dock] | → `settings-core.md` |

---

## Exemplo preenchido: Página Index

> Ver ficheiro completo em `03_Paginas/1_Index/estrutura-index.md`
