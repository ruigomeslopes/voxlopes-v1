# Experiência de Utilizador (UX) e Fluxos de Navegação

Este documento mapeia como o utilizador viaja pelas diferentes páginas do site. Para um developer, este ficheiro é essencial para configurar as rotas (URLs) e os *links* dos botões da interface.

## 1. Doca de Navegação (Menu Principal)
A doca é o elemento central de navegação. Cada ícone tem um destino estrito e direto.

| Ícone da Doca  | O que representa   | Página de Destino (*Route*)                  |
| :------------- | :----------------- | :------------------------------------------- |
| **Casa**       | Home               | `/` (Index -> Hero)                          |
| **Silhueta**   | Sobre Mim          | `/eu`                                        |
| **Diploma**    | Curriculum Vitae   | `/cv`                                        |
| **Caneta**     | Publicações Gerais | `/publicacoes` (Grelha completa sem filtros) |
| **Bola**       | Futebol            | `/futebol` (Página Temática)                 |
| **Avião**      | Viagens            | `/viagens` (Página Temática)                 |
| **Livro**      | Livros             | `/livros` (Página Temática)                  |
| **Joystick**   | Videojogos         | `/videojogos` (Página Temática)              |
| **Engrenagem** | Definições         | (Abre o Componente Overlay de Settings)      |
| **Envelope**   | Contactos          | (Abre o Modal Global de Contactos)           |

## 2. Fluxo de Publicações e Páginas Temáticas
A arquitetura de conteúdo do site divide-se entre a **Grelha de Publicações** (o "Arquivo") e as **Páginas Temáticas** (as "Landing Pages").

### Como o utilizador acede às publicações filtradas por tema?
A doca **não** leva o utilizador diretamente para o arquivo filtrado. O fluxo desenrola-se da seguinte forma:

**Caminho A (Imersão Temática):**
1. O utilizador clica num tema na Doca (ex: Futebol).
2. Entra na **Página Temática de Futebol** (uma *Landing Page* rica e envolvente sobre a sua relação com o tema).
3. Nessa página, lê o conteúdo diverso dos diferentes temas da página temáatica e encontra um botão/link (ex: *"Ler os meus artigos sobre Futebol"*).
4. Ao clicar, é encaminhado para a **Grelha de Publicações** (`/publicacoes?tema=futebol`), já com o filtro ativado.
---
*Nota para Desenvolvimento: Garantir que a lógica de "query parameters" (ex: `?tema=viagens`) funciona na grelha de publicações para que os botões das páginas temáticas possam injetar o filtro automaticamente.*
