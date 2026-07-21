# Componente: Navegação Principal (Dock / Menu Bar / FAB)

Este componente centraliza toda a lógica e aspeto visual da navegação do website. Sendo a "espinha dorsal" da experiência do utilizador, a sua aparência e comportamento adaptam-se dinamicamente consoante o dispositivo (Desktop vs Mobile) e a posição na página (Hero inicial vs Restante navegação).

## 1. Estrutura Base e Design Global
- **Linguagem Visual Comum:** Independentemente da sua forma, a navegação utiliza cores neutras e claras, fontes legíveis, e uma estética "Vidro" (*Glassmorphism*) — fundo semi-transparente, filtro de desfoque (`backdrop-blur`) e sombras suaves.
- **Acessibilidade:** Todos os ícones possuem *tooltips* ativadas por interação para garantir clareza nas ações.
- **Estrutura de 10 Botões Funcionais:**
  1. **Home:** Ícone de casa (Navega para a página Inicial/Hero).
  2. **Sobre Mim:** Ícone de silhueta de uma pessoa (Navega para a página "Sobre Mim").
  3. **Curriculum Vitae:** Ícone de diploma/documento (Navega para a página do CV).
  4. **Publicações:** Ícone de caneta escrevendo em papel (Navega para a página da Grelha de Publicações sem filtros aplicados).
  5. **Futebol:** Ícone de bola de futebol (Navega para a Página Temática de Futebol).
  6. **Viagens:** Ícone de avião/mala (Navega para a Página Temática de Viagens).
  7. **Livros:** Ícone de livro (Navega para a Página Temática de Livros).
  8. **Jogos:** Ícone de joystick (Navega para a Página Temática de Videojogos).
  9. **Definições:** Ícone de engrenagem (Abre o componente de Configurações - *Language, Dark Mode, Colors*).
  10. **Contactos:** Ícone de envelope (Abre o Modal Global de Contacto).

**Nota sobre Filtros de Publicações:**
A doca **não liga diretamente** à grelha já filtrada por um tema. O acesso à grelha filtrada por tema faz-se de duas formas:
- Através da **Grelha de Publicações principal** (ícone da caneta), aplicando os filtros na própria página.
- Através da **Página Temática respetiva** (acedida pelos ícones de futebol, livros, etc.), onde existirá um link direto que envia o utilizador para a grelha com esse tema pré-selecionado.

---

## 2. Comportamentos: Desktop

### 2.1 Estado Inicial: Hero
- **Posicionamento:** Centrada horizontalmente na zona inferior do ecrã (`bottom-8`).
- **Aparência:** Estilo "Doca macOS". Maior escala para criar impacto visual imediato.
- **Interatividade:**
  - Efeito macOS de ampliação (`mousemove` em JavaScript). O cálculo dinâmico da proximidade do ponteiro cria um gradiente de aumento suave que não "treme" (*hover thrashing*).

### 2.2 Estado Scroll: Menu Bar (Após Hero e noutras páginas)
- **Transição:** Ao efetuar scroll para baixo para fora do Hero inicial, a Doca desloca-se de forma suave e orgânica para a parte superior do *viewport*.
- **Aparência:** Transforma-se numa *Menu Bar* flutuante (mais fina e compacta, mantendo a linguagem do *Glassmorphism*).
- **Comportamento Interativo (Hide/Show):**
  - Ao fazer scroll para baixo (para ler conteúdo), a barra **desaparece suavemente** libertando a área de leitura.
  - Ao fazer um ligeiro scroll para cima, a barra **reaparece imediatamente**, garantindo acesso rápido.

---

## 2b. Comportamentos: Tablet (768px – 1024px)

O tablet segue integralmente o comportamento de Desktop:

- **Estado Inicial (Hero):** Doca horizontal centrada na zona inferior.
- **Estado Scroll:** Menu Bar flutuante no topo, com comportamento hide/show.

> **Nota:** Em tablet landscape o espaço horizontal é suficiente para a doca horizontal. Em portrait, o comportamento mantém-se igual mas pode ser revisitado futuramente se o layout o exigir.

---

## 3. Comportamentos: Mobile

### 3.1 Estado Inicial: Hero Vertical
- **Posicionamento:** Em vez de ficar em baixo, posiciona-se na **vertical do lado direito** do ecrã.
- **Adaptação de Layout:** Esta posição permite que o título principal e o texto de introdução do Hero fiquem concentrados em baixo do lado esquerdo. (Nota arquitetural: A foto de perfil não aparece no Hero mobile, passando para a secção seguinte).
- **Interatividade:** Otimizada para *Touch*.

### 3.2 Estado Scroll: Botão Flutuante (FAB - Floating Action Button)
- **Transição:** Ao sair do Hero (Index ou noutras páginas), a doca vertical não faz sentido. Transforma-se num Botão Flutuante interativo no canto inferior direito.
- **Interatividade:**
  - Clique no botão: Expande uma animação onde os ícones de navegação "saltam" para fora do botão (ex: em lista vertical ou leque).
  - Segundo clique (ou clique fora): Os ícones recolhem na ordem inversa.

  Ao entrar em cada um das páginas temáticas, a doca assume o lugar central no topo da página. Apenas com o scroll para baixo é que a doca desaparece. Será necessário acrescentar um botão de voltar ao topo da página temática. Este botão surge sempre que o utilizador deixa a hero page e mantém-se fixo até ao fim da página. Colocado no lado dieito inferior do ecrã. 

---

## 4. Relação com Outros Componentes
- **Modal de Contactos:** O botão nº 10 ativa um *pop-up* com formulário, email, LinkedIn, Twitter, GitHub e Instagram (G0al_rush). As regras deste modal devem viver na documentação de Modais.
- **Definições:** O botão nº 9 apenas ativa a abertura do menu de configurações. As lógicas de troca de idioma ou injeção de *Dark Mode* são geridas pelo Componente de Definições.
