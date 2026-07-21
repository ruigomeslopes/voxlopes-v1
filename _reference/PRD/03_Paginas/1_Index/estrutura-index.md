# Página: Index (Principal)

> **Rota:** `/`
> **Ciclo:** Content Loop — Etapa 1 de 4

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Layout Hero** | Stack vertical (texto em baixo, esquerda) | Split 50/50 horizontal | Split 50/50 horizontal |
| **Foto de perfil** | Não aparece no Hero (passa para secção seguinte) | Lado direito, `object-fit: cover` | Lado direito, `object-fit: cover` |
| **Dock** | Vertical no lado direito do ecrã com "icon hamburger"| Horizontal centrada em baixo, estilo macOS | Horizontal centrada em baixo, estilo macOS |
| **Setas de scroll** | [A definir] | Cantos inferiores (`bottom-12`), animação `occasional-bounce` | Cantos inferiores (`bottom-12`), animação `occasional-bounce` |

---

## Desktop (> 1024px)

### Layout
O Hero ocupa toda a altura inicial do viewport (`100vh` / `min-h-screen`). É o único conteúdo visível antes de qualquer scroll. Estrutura-se numa divisão horizontal simétrica 50/50:

- **Lado Esquerdo (Narrativa):** Texto de apresentação com tipografia premium e hiperligações semânticas.
- **Lado Direito (Visual):** Fotografia pessoal de grande formato (`object-fit: cover`, `h-full`).

### Texto e Micro-Navegação Semântica
- O título principal ("Rui Lopes" / "Voxlopes") usa a fonte serifa (*Libre Caslon Text*) para presença sofisticada.
- O texto descritivo usa a fonte sans-serif (*Inter* / *Roboto*) em peso leve.
- Palavras-chave no texto são links clicáveis (`<a>`) que funcionam como atalhos diretos:

| Texto do link | Destino |
|---|---|
| `"books"` | Página Temática - Livros |
| `"video game world"` | Página Temática - Videojogos |
| `"traveling experiences"` | Página Temática - Viagens |
| `"football and my favorite sports"` | Página Temática - Futebol |

- **Estilo dos links:** Cor terciária (`#994532`), sublinhado animado via CSS `::after`. No `:hover`, o sublinhado expande da direita para a esquerda (`transform-origin: right → left`).

### Imagem Pessoal
- `object-fit: cover` obrigatório para preencher a metade direita sem distorção.

### Setas de Scroll

- **Scroll State (Voltar ao Topo):** Quando o utilizador faz scroll para além da "dobra" inicial (fora do Hero), a seta de descer desaparece e dá lugar a um botão de "Voltar ao Topo", fixo e flutuante no canto inferior direito (`bottom-8 right-8`). O botão de "Voltar ao Topo" surge de forma subtil, através de um *fade-in* assim que o utilizador desce a página.
---

## Tablet (768px – 1024px)

Igual ao Desktop, com as seguintes notas:

- O split 50/50 mantém-se tanto em landscape como em portrait.
- A doca horizontal centrada em baixo funciona sem ajustes em landscape. Em portrait pode ser revisitada futuramente se o espaço horizontal for insuficiente.

---

## Mobile (< 768px)

### Layout
O Hero abandona o split-screen. O layout é vertical:

- O título principal e o texto de introdução ficam concentrados na zona inferior esquerda do ecrã.
- A fotografia de perfil **não aparece no Hero mobile** — passa para a secção imediatamente a seguir ao Hero, quando o utilizador faz scroll.

### Setas de Scroll
[A definir — comportamento em mobile ainda não especificado.]

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | **Desktop/Tablet:** Hero state — doca horizontal macOS centrada em baixo (`bottom-8`). **Ao scroll:** transforma-se em Menu Bar flutuante no topo. | → `dock-core.md §2.1` e `§2.2` |
| Dock | **Mobile:** Hero state — dock vertical no lado direito do ecrã. **Ao scroll:** transforma-se em FAB no canto inferior direito. | → `dock-core.md §3.1` e `§3.2` |
| Modal Contactos | Acessível via botão nº10 da dock (envelope), em qualquer estado de scroll. | → `contact-core.md` |
| Definições | Acessível via botão nº9 da dock (engrenagem), em qualquer estado de scroll. | → `settings-core.md` |
