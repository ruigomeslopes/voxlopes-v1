# Componente: Menu de Definições Globais (Settings)

Este documento descreve as regras, interface e lógica técnica do menu de preferências. Este componente é o responsável por permitir que o utilizador personalize a sua experiência visual e de leitura no website Voxlopes.

## 1. Ativação e Localização na Interface
- **Trigger:** O menu não está diretamente visível; é ativado de forma exclusiva através do botão de "Engrenagem" localizado no componente de navegação (Ver `Navegacao_Dock/dock-core.md`).
- **Apresentação UI:** Surge como um *Popover* elegante (um pequeno painel flutuante) que abre suavemente próximo do botão da doca.
- **Design:** Segue a filosofia visual da doca (estilo *Glassmorphism*, cantos arredondados, tipografia limpa).

---

## 2. Funcionalidades e Lógica

### 2.1 Tema (Dark / Light Mode)
- **Descrição:** Alterna globalmente as cores base do website.
- **Implementação Técnica:**
  - A mudança deve afetar o estado global da aplicação (ex: injeção de classes `dark` ou `light` na tag `<html>` ou `<body>`).
  - A preferência escolhida deve ser guardada permanentemente no *Local Storage* do *browser*.
  - **Atenção Visual:** A transição entre temas não deve ser instantânea/agressiva. Deve existir uma transição CSS (ex: `transition: background-color 0.3s ease`) para tornar a mudança confortável aos olhos.

### 2.2 Seletor de Cores de Destaque (Color Picker)
- **Descrição:** Permite ao utilizador mudar a paleta de acentos do site (cores dos links ativos no texto, *tooltips*, estados de *hover* da doca).
- **Implementação Técnica:**
  - O menu irá apresentar **5 opções de cores** predefinidas. (Ex: Verde Esmeralda, Vermelho Terra, Azul Escuro, etc.).
  - A nível de código, isto irá manipular dinamicamente variáveis CSS globais (ex: `--primary-accent-color`).
  - Também deve ser guardado no *Local Storage*.

### 2.3 Idioma (Language)
- **Descrição:** Permite a alternância de idiomas (ex: Português / Inglês).
- **Implementação Técnica:**
  - Atualiza de forma reativa os textos estáticos (os textos das páginas, botões da doca, rótulos).
  - Serve como "gatilho" para informar o gestor de conteúdos (ex: Sanity CMS) de qual a versão dos artigos a ir buscar à base de dados.

---

*Nota Arquitetural: Este componente lida APENAS com a escolha destas definições. A forma como os botões da doca ou do Hero são desenhados deve ler as variáveis globais que este componente altera.*
