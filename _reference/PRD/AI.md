# Voxlopes - PRD

Esta pasta (`PRD/`) contém a especificação completa e modular do nosso website, seguindo a **Filosofia do PRD Orientado a Componentes**.

## 🗺️ Mapa de Pastas e Ficheiros (Índice)

### 1. 📂 `00_Meta/` (Gestão e Processo)
Como trabalhamos e como a IA nos deve ajudar.
- `ABORDAGEM-DOCUMENTACAO.md` -> A filosofia de separar as páginas dos componentes.
- `IDEIAS-SOLTAS.md` -> Rascunhos e brainstorming da equipa.
- `PROMPT-DEFAULT.md` -> Frases simples para colocar no prompt em determinados contextos, nunca mexer.
- `PAGES.md` -> Lista das páginas existentes.

### 2. 📂 `01_Globais/` (Lê isto primeiro para contexto)
Ficheiros fundamentais que ditam as regras gerais de toda a aplicação.
- `GUIDELINES.md` -> Regras gerais de código, tom de voz, e arquitetura.
- `DESIGN.md` -> O nosso Design System (cores, tipografia, estética geral).
- `CONTEUDO.md` -> Estratégia global de conteúdo.
- `WEBSITES.md` & pasta `prints_inspiracoes/` -> Referências e inspirações.

### 3. 📂 `02_Tech_and_Code/` (Arquitetura Técnica)
- *(Pasta preparada para receber definições de base de dados, framework (ex: React/Next.js) e deployment no futuro)*.

### 4. 📂 `03_Paginas/` (A Jornada do Utilizador / Loops)
Ficheiros que definem o esqueleto das páginas (apenas o que está na página, não a lógica). Estão organizados pela ordem natural do funil de navegação, divididos em dois ciclos distintos:

**Ciclo 1: The Content Loop (Consumo e Entretenimento)**
- `1_Index/` -> A entrada no site (Hero, estrutura inicial).
- `2_Paginas_Tematicas/` -> As "Dashboards" específicas de cada hobby (Futebol, Livros, etc.).
- `3_Publicacoes_Grelha/` -> O Blog em formato grelha, com filtros dinâmicos (Estados).
- `4_Artigo_Especifico/` -> A leitura final e detalhada de uma review ou artigo.

**Ciclo 2: The Identity & Professional Loop (Autoridade e Identidade)**
- `5_Sobre_Mim/` -> Perfil do autor, hobbies em destaque e mapa de viagens interativo.
- `6_Curriculo/` -> Experiência profissional, skills e botão para PDF.

### 5. 📂 `04_Componentes/` (Pedaços de Interface)
A "magia" complexa: lógicas de negócio, regras de estado (Mobile/Desktop) e animações isoladas.
- **Navegacao_Dock:** A espinha dorsal da navegação em todos os seus estados de scroll e viewport (`dock-core.md`).
- **Definicoes:** Gestão independente do Dark Mode, Idiomas e Color Picker (`settings-core.md`).
- **Modal_Contactos:** Pop-up transversal com redes sociais e formulário direto (`contact-core.md`).

---

> **🤖 Instrução Especial para IAs:** 
> Sempre que te for pedido para criar, desenhar ou codificar algo novo neste projeto, começa sempre por rever `01_Globais/GUIDELINES.md`, `01_Globais/DESIGN.md` e `01_Globais/UX-NAVEGACAO.md`.
> De seguida, se fores trabalhar numa página inteira, vai à pasta `03_Paginas/`. Se fores trabalhar num componente específico, vai diretamente a `04_Componentes/`.
> 
> **Ao criar ou atualizar qualquer ficheiro de página em `03_Paginas/`**, segue sempre o template obrigatório em `00_Meta/TEMPLATE-PAGINA.md`. Cada ficheiro de página deve incluir: tabela de Visão Rápida (Mobile/Tablet/Desktop), secções separadas por breakpoint, e secção Componentes Utilizados com links para os ficheiros de componente.
