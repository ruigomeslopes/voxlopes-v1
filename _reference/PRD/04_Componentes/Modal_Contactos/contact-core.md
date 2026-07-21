# Componente: Modal Global de Contactos

O Modal de Contactos é um componente transversal a todo o website. A decisão de usar um modal (janela pop-up sobreposta) em vez de uma página individual de "/contactos" permite uma experiência mais fluida, onde o utilizador pode entrar em contacto com o Rui Lopes a qualquer momento sem perder a página/artigo que está a ler.

## 1. Ativação e Fecho
- **Trigger de Abertura:** É ativado pelo botão do envelope / "@" na Doca de Navegação (ou por qualquer outro botão "Contact Me" espalhado pelo site).
- **Triggers de Fecho:** 
  - Botão de 'X' (Cancelar/Fechar) no canto do próprio modal.
  - Clicar na área escura (Overlay/Backdrop) exterior ao modal.
  - Pressionar a tecla `Escape` no teclado (acessibilidade).

## 2. Interface (UI) e Layout
- O modal deve centrar-se no ecrã (tanto em Desktop como Mobile).
- **Overlay:** Um fundo escurecido semi-transparente que desfoca levemente a página que está por trás, para garantir o foco total na área de contacto.
- **Divisão do Modal:** O espaço interno pode ser dividido em duas partes (esquerda para contactos rápidos, direita para o formulário longo).

## 3. Conteúdos

### 3.1 Redes Sociais e Contacto Direto
Apresentação visual (ícones com os respetivos links) para as seguintes redes:
- LinkedIn
- Twitter (X)
- GitHub
- Instagram (Handle de destaque: `G0al_rush`)
- Endereço de Email direto (com funcionalidade de "Copiar para a Área de Transferência" ao clicar).

### 3.2 Formulário de Email Integrado
Para quem prefere não abrir o seu cliente de email, o modal oferece um formulário para enviar mensagens diretamente do site:
- **Campo:** Nome
- **Campo:** Endereço de Email (do visitante)
- **Campo:** Mensagem (caixa de texto expansível)
- **Botões:** Enviar (primário) e Cancelar (secundário).

## 4. Comportamento Técnico
- Validação de formulário (garantir que o email inserido tem um formato válido antes de enviar).
- Mensagem de sucesso (toast notification) a confirmar o envio, antes do modal se fechar automaticamente.
