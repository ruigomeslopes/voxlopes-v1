# Princípios Base e Melhores Práticas do meu website pessoal

Este documento serve para identificar as "regras" bases e essenciais que eu quero ver sempre presente no meu website pessoal. 

O objetivo final é sempre que o utilizador sinta que tem uma experiência premium ao visitar o meu website e que nunca se sinta perdido ao navegar pelas diferentes páginas. Todas as decisões técnicas e estéticas devem respeitar estes princípios fundamentais para garantir um produto final apelativo, rápido e intuitivo.


## 1. Experiência do Utilizador (UX) prioritário

- **Foco Absoluto no Utilizador:** O website tem sempre que priorizar ao máximo a facilidade de uso. Nenhuma funcionalidade ou elemento de design (por mais bonito que seja) deve dificultar a leitura ou a navegação.

- **Feedback Visual Imediato:** Sempre que o utilizador interage com o site (clicar num botão de categoria, abrir uma publicação, mudar de cor nas definições, etc), o site deve responder instantaneamente com feedback visual claro (uma animação subtil, uma mudança de página, ou uma mudança evidente de cor).

- **Sem "Becos Sem Saída":** Todas as páginas devem ter ligações lógicas. O utilizador nunca deve sentir que não tem para onde ir e devem existir sempre opções de navegação claras. Um botão para "voltar ao topo" ou com ligações diretas para outra página do website (caso das publicações ou das palavras sublinhadas na página hero).    


## 2. Design Visual e Interface (UI) Premium

- **Consistência e Uniformidade:** Manter espaçamentos rigorosos, tamanhos de imagem uniformes uma tipografia limpa e moderna com cores constantes.

- **Hierarquia Visual Forte:** Usar tamanhos de texto e contrastes para guiar os olhos: Títulos muito visíveis, textos normais fáceis de ler, e *tags* de categoria secundárias mais discretas. Estes tags estarão sempre vísiveis dentro de cada publicação e artigo e cada tag funcionará como cada uma das minhas diferentes categorias. Ao clicarem em cada tag, os visitantes serão levados para a página de publicações filtrada por aquela categoria e nessa página serão exibidas todas as publicações dessa respetiva categoria.

- **Espaço para "Respirar" (White Space):** Não sobrecarregar o ecrã. O espaço em branco entre secções (como entre os parágrafos de texto e as fotografias no ecrã dividido) transmite uma sensação de organização.

- **Cor Estratégica:** Não quero um website com demasiadas cores espalhafatosas. A palete visual deve ser sóbria e profissional, ainda que com espaço para os devidos realces coloridos nas secções que o justifiquem. 


## 3. Navegação Simples e Previsível

- **Previsibilidade:** Os elementos devem fazer exatamente o que a sua aparência sugere. Um ícone de engrenagem (⚙️) abre sempre definições, o ícone do futebol deve abrir sempre a página temática de futebol, o ícone do avião deve sempre abrir a página temática de viagens, o ícone do livro deve sempre abrir a página temática de livros..


## 4. Design Adaptativo e Mobile-First (Responsividade)

### Breakpoints de Referência

| Dispositivo | Intervalo      | Prefixo Tailwind  |
|-------------|----------------|-------------------|
| Mobile      | < 768px        | (base / `sm:`)    |
| Tablet      | 768px – 1024px | `md:` até `lg:`   |
| Desktop     | > 1024px       | `lg:` e acima     |

Estes valores são o contrato visual do projeto. Toda a lógica de layout responsivo (espaçamentos, tamanhos de fonte, posicionamento de componentes) deve respeitar estes intervalos.

- **Conforto no Toque (Touch-Friendly):** Num telemóvel, os ícones da *Dockbar* e os botões devem ter um tamanho mínimo seguro para que os dedos consigam clicar sem tocar no botão do lado por engano.

- **Adaptação Inteligente do Layout:** O layout de "Ecrã Dividido" da Home e da página Sobre Mim (simetria espelhada) deve transformar-se num layout empilhado (vertical) quando visto num ecrã pequeno de telemóvel, colocando o texto primeiro e a imagem a seguir.

- **Importância do Mobile:** Toda a estrutura e a disposição desta minha página deve ser pensada para que seja possível desfrutar do conteúdo de forma otimizada em qualquer dispositivo, seja ele um telemóvel, tablet ou computador.


## 5. Performance e Fluidez (O pilar invisível)

- **Sensação de App Nativa (Zero Loading Screens):** A navegação entre páginas e filtros deve ser instantânea, sem que o ecrã pisque em branco ou mostre "loaders" demorados.

- **Imagens Leves:** Embora uniformes no ecrã, as imagens têm de carregar rápido nos bastidores para poupar os dados móveis dos visitantes. 

    DISCUSSÃO: Seria importante encontrar uma forma de uniformizar o tamanho das imagens para que o website tenha o aspeto mais coeso possível e para que estas fotografias sejam carregadas sem demoras. Existirá forma de aplicar um tamanho padrão ao tamanho das fotografias? Isto faz a difeença no carregamento das fotografias e se sim, como é que podemos implementar isso no desenvolvimento do website?

    RESPOSTA: Sim, existe uma forma perfeita de implementar isto! No desenvolvimento, usaremos o componente nativo de imagens do Next.js. Este componente faz a magia tripla:

  1. **Uniformidade Visual:** Combinado com CSS, garante que todas as caixas de imagens têm a mesma proporção, cortando inteligentemente o excesso sem deformar a foto.

  2. **Compressão Automática:** Transforma as tuas fotos pesadas em formatos modernos de próxima geração (WebP), muito mais leves sem perder qualidade visual.

  3. **Redimensionamento Inteligente:** Se a imagem original for enorme mas o utilizador estiver num telemóvel, o nosso servidor redimensiona a foto antes de a enviar, poupando bateria, dados móveis e tempo de carregamento.


## 6. SEO (Otimização para Motores de Busca)

- **Títulos e Meta Descrições Dinâmicas:** Cada página e cada artigo do meu website deve ter a sua própria etiqueta meta. Assim, quando alguém pesquisa sobre um livro ou jogo sobre o qual escreveste, o Google lê e exibe perfeitamente o título e o resumo do teu artigo.

- **HTML Semântico:** Usar as etiquetas de código corretas (`<article>`, `<nav>`, `<footer>`) e uma hierarquia de títulos rigorosa (apenas um `<h1>` por página, seguido de `<h2>`). O Google penaliza sites que usam a estrutura de texto errada.

- **URLs Limpos e Amigáveis:** Os links devem ser lógicos e em linguagem humana (ex: `voxlopes.com/artigos/viagem-a-londres` em vez de `voxlopes.com/p?id=123`).


## 7. Acessibilidade (Design Inclusivo)

- **Contraste de Cores Adequado:** Garantir que o texto tem contraste suficiente com o fundo para que todos o consigam ler confortavelmente. Isto é especialmente importante ao calibrar o *Dark Mode* e a tua Cor de Destaque.

- **Navegação por Teclado:** Todo o site (incluindo a *Dockbar*, os filtros e os botões de ação) deve ser navegável usando apenas a tecla `Tab` do teclado, para quem não pode usar um rato.

- **Textos Alternativos (Alt Text):** Todas as imagens (a tua foto na Home, as capas dos livros) terão um atributo de texto descritivo "invisível" no código. Isto permite que softwares leitores de ecrã (para invisuais) "leiam" as fotografias, e também conta como pontos de bónus massivos para o SEO do Google. 

- **Não depender apenas da cor:** Ao dar feedback visual (ex: erro no formulário de contacto), não usaremos apenas a cor vermelha. Teremos sempre a cor acompanhada de um ícone (⚠️) ou de texto explícito para daltónicos.


## 8. Otimização de Imagens

As imagens são frequentemente o maior culpado por um website lento. Uma estratégia sólida de otimização é invisível para o visitante — mas sente-se: o site parece instantâneo.

### Formatos e Compressão

- **Formato padrão: WebP** — deve ser o formato de exportação para todas as imagens do website. É até 34% mais leve que JPEG sem perda de qualidade percetível.
- **AVIF para imagens de destaque (hero, capa):** Ainda mais eficiente que WebP (até 30% mais leve), ideal para fotografias de alta qualidade onde o detalhe importa.
- O componente `next/image` do Next.js converte automaticamente as imagens para WebP ou AVIF conforme o browser do visitante — sem que tenhamos de fazer nada manualmente na altura do desenvolvimento.
- **Qualidade de compressão:** 75–80% é o ponto ideal entre qualidade visual e tamanho de ficheiro. Acima de 80% o ganho visual é imperceptível; abaixo de 70% começa a notar-se.

### Limites de Tamanho Antes do Upload

Antes de carregar qualquer imagem para o projeto, deve ser comprimida:

| Tipo de Imagem | Tamanho Máximo Recomendado |
|----------------|---------------------------|
| Hero / Imagem de Destaque | 500 KB |
| Thumbnail de artigo (card) | 150–200 KB |
| Foto de perfil | 100 KB |
| Imagens inline num artigo | 300 KB |

**Ferramenta recomendada:** [Squoosh](https://squoosh.app/) — online, gratuita, e os ficheiros não saem do browser (privacidade total). Permite converter para WebP/AVIF e ajustar a qualidade visualmente antes de fazer download.

### Dimensões Padrão

Usar dimensões consistentes garante um layout coeso e evita saltos visuais (layout shift) durante o carregamento:

| Tipo | Proporção | Dimensões de Referência |
|------|-----------|------------------------|
| Hero / Capa de página | 16:9 | 1200 × 630 px |
| Thumbnail de artigo (card) | 4:3 | 800 × 600 px |
| Foto de perfil | 1:1 | 400 × 400 px |

Sempre que uma imagem não tiver a proporção correta, o componente `next/image` com `object-cover` corta inteligentemente sem deformar.

### Carregamento Inteligente (Lazy Loading vs. Priority)

Nem todas as imagens devem carregar ao mesmo tempo — isso desperdiça dados e atrasa o que o utilizador está realmente a ver:

- **Imagens acima da dobra (hero, foto de perfil):** Devem usar carregamento prioritário (`priority`). Isto diz ao browser para as carregar o mais cedo possível — crítico para uma boa pontuação de performance (LCP).
- **Imagens abaixo da dobra (cards de artigos, grelhas):** Devem usar lazy loading — só carregam quando o utilizador se aproxima delas ao fazer scroll. É o comportamento padrão do `next/image`.

### Efeito Placeholder (Blur)

Para evitar que apareçam "buracos" brancos enquanto as imagens carregam, usaremos o efeito de blur placeholder:

- Quando a imagem ainda não carregou, aparece uma versão desfocada e em baixa resolução no seu lugar — dá uma sensação de carregamento mais suave e profissional.
- Para imagens locais (guardadas no projeto), o Next.js gera este placeholder automaticamente.
- Para imagens dinâmicas (ex: capas de artigos vindas de um CMS), o placeholder pode ser gerado com a biblioteca `plaiceholder`.

### Nomenclatura de Ficheiros para SEO

O nome do ficheiro de imagem é lido pelo Google — vale a pena fazê-lo bem:

```
✅ CORRETO
viagem-toquio-japao.webp
livro-sapiens-harari.webp
hero-voxlopes-home.webp

❌ EVITAR
IMG_0047.jpg
image_final_v3.webp
foto do perfil.jpg   (espaços)
HERO.JPG             (maiúsculas)
```

**Regras:** sempre em minúsculas, palavras separadas por hífens, 3 a 5 palavras descritivas do conteúdo real da imagem.

### Configuração no Projeto (next.config.js)

O ficheiro de configuração do Next.js deve ter explicitamente definido:

- **`formats: ['image/avif', 'image/webp']`** — para que o servidor sirva automaticamente o formato mais eficiente suportado pelo browser do visitante.
- **`remotePatterns`** — caso usemos imagens vindas de serviços externos (ex: CMS, Google Drive), é necessário declarar os domínios permitidos por razões de segurança.
- **`quality: 75`** — define a qualidade padrão de compressão para todas as imagens, podendo ser sobrescrita por imagem individual quando necessário.
