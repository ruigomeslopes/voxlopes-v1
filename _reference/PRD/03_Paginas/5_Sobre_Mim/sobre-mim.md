# Página: Sobre Mim

> **Rota:** `/sobre-mim`
> **Ciclo:** Identity Loop — Etapa 1 de 2

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Layout** | Stack vertical (foto em cima, texto em baixo) | Split 50/50 horizontal | Split 50/50 horizontal |
| **Foto** | Lado esquerdo do stack (em cima) | Lado esquerdo | Lado esquerdo |
| **Mapa interativo** | Presente (abaixo do texto) | Presente | Presente |
| **Dock** | FAB no canto inferior direito | Menu Bar flutuante no topo | Menu Bar flutuante no topo |

---

## Desktop (> 1024px)

### Layout
Divisão horizontal simétrica 50/50 — **simetria invertida** face ao Hero do Index:

- **Lado Esquerdo (Visual):** Fotografia pessoal. A inversão face ao Hero (onde a foto estava à direita) cria ritmo e equilíbrio visual ao navegar pelo site.
- **Lado Direito (Narrativa):** Texto pessoal, hobbies, e call-to-action para o CV.

### Conteúdo — Hobbies e Interesses
Texto e grafismos focados nas paixões do Rui:
- **Áreas:** Futebol, Leitura, Videojogos, Viagens.
- **Feature Especial — Mapa Mundo:** Elemento interativo com pins/marcações nos países e cidades já visitados.

### Conteúdo — Destaque Profissional
- Botão de grande destaque: **Download do Currículo em PDF**.
- *(O currículo detalhado tem a sua própria página — esta secção serve como introdução.)*

---

## Tablet (768px – 1024px)

Igual ao Desktop — o split 50/50 mantém-se em landscape e portrait.

---

## Mobile (< 768px)

### Layout
Stack vertical:
- Fotografia em cima.
- Texto e conteúdo em baixo.

A ordem garante leitura natural num ecrã estreito e mantém o impacto visual da fotografia.

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | **Desktop/Tablet:** Menu Bar flutuante no topo (hide/show ao scroll). **Mobile:** FAB no canto inferior direito. | → `dock-core.md §2.2` e `§3.2` |
| Modal Contactos | Acessível via botão nº10 da dock (envelope). | → `contact-core.md` |
| Definições | Acessível via botão nº9 da dock (engrenagem). | → `settings-core.md` |
