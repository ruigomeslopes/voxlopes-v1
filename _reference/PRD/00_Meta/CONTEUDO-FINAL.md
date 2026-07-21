


## 1_INDEX



#### I-Futebol



#### I-Livros


#### I-Videojogos


#### I-Viagens





## 2_PÁGINA_TEMÁTICA

Ao entrar em cada um das páginas temáticas, a doca assume o lugar central no topo da página. Apenas com o scroll para baixo é que a doca desaparece. Será necessário acrescentar um botão de voltar ao topo da página temática. Este botão surge sempre que o utilizador deixa a hero page e mantém-se fixo até ao fim da página. Colocado no lado dieito inferior do ecrã. 

Todas as páginas temáticas terminam com o mesmo rodapé. Este bloco vai conter:
- **Navegação Rápida:** Links diretos para saltar para as outras páginas temáticas (Futebol, Videojogos, Viagens, Livros) sem precisar de clickar na seta de voltar ao topo.
- **Ligações Úteis:** Link para a página "Sobre Mim" e para redes sociais.
- **Copyright:** Texto subtil (Ex: "© 2026 Rui Lopes. Desenhado e construído com paixão.")


#### PT-Livros

##### 1. Secção Hero Page

    1. A doca centrado no topo da página com todos os elementos que lhe são característicos;

    2. Texto
        - Título da página temática;
        - Texto curto sobre o que significa a leitura para mim - o texto convidar a "acender a luz" da leitura;

    3. Animação
        - Animação do candeeiro de leitura e mesa de cabeceira a iluminar o livro atual. Visualmente dá para ver que está lá o candeeiro e uma cabeceira com um livro em pé (na vertical). Vísivel o botão de ligar/desligar do candeeiro que ilumina - quando ligado - a capa do livro atual. Quando desligado, a capa do livro atual volta a ficar sombreada/escura.

    4.  Butões - Em vez de butões tradicionais (retângulos grandes com cor), são pequenas etiquetas / pills
        - 3 botões abaixo do texto curto
            - Lidos (52)
            - Em Leitura (1)
            - Para Ler (10)
        
        DÚVIDA: Ao clicar em Lidos remete para as Página Reviews Livros.
            Ao clicar em Em Leitura, a luz do candeeiro acende ou desliga. 
            Ao clicar em Para Ler, o botão fá-lo viajar para baixo na própria página;
        São três interações diferentes, mas todas recompensam a curiosidade de quem clicou.
        Onde vai aterrar na página este butão Para Ler?

#### 2. Secção 2 - O Meu Panteão Literário

    1. Como já não estamos na hero page, a doca já não está vísivel em nenhum momento. Apenas fica vísivel fazendo um scroll up para cima, com a doca a surgir no topo do ecrã, centrado, com todos os elementos que lhe são característicos;

    2. Texto
        - Título da secção (centrado no início da secção): O Meu Panteão Literário
        - Subtítulo (opcional, em debate, centrado): "Influências e obras que moldaram a minha viagem literária"
    
    3. Grelha Visual (A Galeria em Carrossel)
        - Estrutura (Desktop): 2 linhas horizontais que funcionam como um **Carrossel Horizontal**. O ecrã mostra 5 colunas (5 cartões) de cada vez em cada linha, mas a linha é scrollável para o lado, permitindo alojar um número ilimitado de favoritos sem aumentar a altura da secção.
       
        - Linha 1 (As Fundações - Autores): 
            - Cartões com proporção vertical em fila deslizante. Fotografia do autor com uniformidade de tamanho.
            - Informação abaixo da fotografia (condensada em 2 linhas para poupar espaço vertical):
                - 1ª Linha: Nome do Autor (fonte Serif elegante) + Ícone/Bandeira da nacionalidade.
                - 2ª Linha: Género Literário (fonte Sans-serif, em *itálico* e com cor mais suave/cinzenta).

        - Linha 2 (As Obras - Livros):
            - Cartões com a capa do livro a cores em fila deslizante, com exatamente o mesmo tamanho das imagens dos autores.
            - Informação abaixo da capa (condensada em 2 linhas para manter a simetria com a linha de cima):
                - 1ª Linha: Nome do Livro (fonte Serif elegante, a destacar a obra).
                - 2ª Linha: Nome do Autor (fonte Sans-serif, cor suave) + ano de lançamento do livro entre parênteses à direita, na mesma linha.

    4. Interações: 
        - **Navegação (Carrossel):** Setas flutuantes e muito minimalistas nas extremidades do ecrã (e suporte a deslizar/swipe no telemóvel) permitem ao utilizador puxar as linhas para a esquerda/direita para revelar mais obras e autores.
        - **Click (Autores e Livros - Modal):** As imagens (tanto as fotos dos autores como as capas dos livros) funcionam como botões interativos. Ao clicar, o ecrã escurece ligeiramente e abre-se um **Modal (Janela sobreposta)** muito elegante.
            - **Modal do Autor:** Mostra a fotografia do autor em destaque, um curto texto sobre a importância deste autor para mim e uma lista dos livros que mais gosto dele.
            - **Modal do Livro:** Mostra a capa em destaque, a sinopse ou notas rápidas, e inclui um botão de destaque (*Call to Action*) que diz algo como "Ler a Review Completa", reencaminhando o utilizador para o artigo final (`Página Reviews -> Livros -> [Review Específica]`).

##### 3. Secção 3 - A Viagem no Tempo (O Arquivo Literário)

    1. Texto
        - Título da secção: 
            1. "A minha jornada literária";
    
    2. Estrutura Visual (O Carrossel Temporal):
        - A base visual é o **Carrossel Horizontal**. O ecrã mostra 5 capas de cada vez, ordenadas do livro mais recente (à esquerda) para o mais antigo (à direita). Ao fazer *scroll* para a direita, o utilizador recua no tempo.
        - **A Regra da Equidistância:** O foco é estritamente no conteúdo. Todas as capas aparecem com a mesma distância entre elas, criando um fluxo contínuo ininterrupto de capas bonitas. Não há buracos vazios nem painéis a interromper a sequência de livros.
        - **O Marco Anual (Tipografia Flutuante / Sticky Header):** Para indicar a mudança de ano sem estragar a linha de capas, usamos uma tipografia elegante. O ano fica posicionado abaixo do subtíitulo da secção e logo acima da linha das capas dos livros. Por defeito, a página aterra no ano atual, 2026.
        - A etiqueta com o ano obedece sempre ao livro que está a liderar a fila (o que está mais à esquerda). **O ano apresentado é SEMPRE o ano do livro que está a liderar a fila.** 
        - À medida que o utilizador faz scroll e os livros de 2025 entram nesta etiqueta do ano, a indicação "2026" desliza suavemente para fora e é substituída por "2025". 

        EXEMPLO: Ecrã com 5 livros: [Livro de 2026] [Livro de 2026] [Livro de 2026] [Livro de 2025] [Livro de 2025]:
        Neste cenário exato, a etiqueta flutuante lá em cima vai mostrar 2026. Porque o grupo de 2026 ainda é o dono da "cabeça" da fila.

        - O Momento Exato da Troca: 
        À medida que o utilizador continua a fazer scroll, os livros de 2026 vão sendo engolidos pela margem esquerda do ecrã. No exato milissegundo em que o último livro de 2026 desaparece e o primeiro livro de 2025 bate na etiqueta ano, esta troca para o ano anteior. Funciona como um subtítulo dinâmico que orienta o utilizador sem mexer nas capas.

#### 4. Secção 4 - As Cicatrizes Literárias (O Eco das Palavras)

    1. Texto e Conceito
        - Título da secção: Os ecos literários 
        - O objetivo é ser o encerramento poético da página. Transitar da componente visual (capas) para a alma dos livros (tipografia e emoção).

    2. Estrutura Visual (A Constelação Tipográfica):
        - Fundo limpo (sem imagens ou capas), criando um espaço de "respiro" após as secções anteriores.
        - As frases marcantes estão espalhadas pelo ecrã de forma orgânica e assimétrica (umas maiores, outras mais pequenas, dando ilusão de profundidade).
        - Estado *Default* (Em repouso): As frases estão visualmente "adormecidas". Apresentam uma opacidade baixa (ex: 40%) ou um leve desfoque (*blur*), como se fossem ecos distantes. Os nomes dos autores e livros estão ocultos.

    3. Interações (Efeito Foco / Lanterna):
        - Ao passar o cursor (hover) sobre uma frase, o ambiente reage:
            1. **Foco:** A frase escolhida ilumina-se, ganhando 100% de nitidez e opacidade (ligando à metáfora da Hero Page de "acender a luz" da leitura).
            2. **Silêncio Visual:** As restantes frases em fundo ficam ainda mais esbatidas para eliminar distrações.
            3. **A Revelação:** Aparece suavemente (*fade-in*) abaixo da citação a sua autoria (Autor e Livro), numa fonte Sans-serif mais pequena e subtil.
            4. **O Salto (Click):** Toda a área iluminada da frase e do autor funciona como um botão interativo subtil. Ao clicar, o utilizador é reencaminhado diretamente para o artigo correspondente (`Página Reviews -> Livros -> [Review Específica]`). O cursor muda para um "pointer" (mãozinha) no momento do foco para dar a pista visual de que a citação é clicável.
            5. 
#### PT-Videojogos

##### 1. Secção Hero Page

    1. A doca centrado no topo da página com todos os elementos que lhe são característicos;
    
    2. Estrutura Visual em 2 Colunas (Ecrã Dividido) e Fundo Dinâmico:
    - **Fundo Dinâmico:** A secção tem uma estética *Dark Mode*, mas o fundo é o wallpaper do jogo atual muito escurecido e desfocado, para dar atmosfera à página.
    
    - **Coluna Esquerda (O Perfil):**
        - O meu ícone de avatar da PS5 com o meu nome de utilizador. Ao lado do nome, um pequeno "ponto verde" brilhante a simular o status "Online / A Jogar".
        - Abaixo, a vitrine transparente com os  [Ícone Platina] 45, [Ícone Ouro] 142 | [Ícone Prata] 450 | [Ícone Bronze] 1800.
        - **Odometer Effect:** Quando a página carrega, os números dos troféus fazem uma contagem rápida (do zero até ao valor real) para dar dinamismo.
    - **Coluna Direita (Informação):**
        - A foto da capa do jogo que estou a jogar atualmente.
        - Título do jogo, horas jogadas e barra de progresso dos troféus conquistados até ao momento;

##### 2. Secção 2 - O Hall of Fame (Favoritos & Conquistas)

    1. Texto e Contexto
        - Título da secção: O Hall of Fame;
        - Subtítulo: "Os jogos mais marcantes e platinas mais desafiantes"
        - A doca global já não está visível (só aparece se o utilizador fizer *scroll up*).

    2. Bloco A: O Panteão Gaming (Jogos preferidos, em carrosel)
        - **Visual Cinematográfico (16:9):** A apresentação dos jogos preferidos usa as *Key Arts* (as imagens panorâmicas de alta qualidade) dos jogos, em vez de capas retangulares.
        - **Estrutura:** Um Carrossel interativo em grande destaque no ecrã. Apenas um jogo está em foco de cada vez.
        - **Informação Sobreposta:** Por baixo da imagem panorâmica: Nome do Jogo e data de lançamento, horas jogadas, número de troféus conquistados e a minha dififculdade do platina de 0 a 10;
        - **Interações:** Setas nas extremidades para andar para a frente e para trás. Clicar na imagem redireciona para a Review específica desse jogo.

##### Secção 3 - O Laboratório de Capturas (Virtual Photography)

1. Texto e Conceito

- Título da secção: O Laboratório de Capturas;

- Subtítulo: "A beleza dos mundos virtuais através da minha lente (Virtual Photography)"

- Estética: Fundo preto profundo com um HUD minimalista nos cantos que simula a interface do "Modo Foto" de um videojogo (grelha de enquadramento ultra-subtil a 3x3 e coordenadas digitais fictícias).

2. Estrutura Visual (O Portefólio do Fotógrafo Virtual)

- **O Seletor de Rolo (Lado Esquerdo / Topo no Mobile):**

- Um menu vertical minimalista com os títulos dos jogos fotográficos (ex: *Ghost of Tsushima*, *Cyberpunk 2077*, *Red Dead Redemption 2*, *Horizon Forbidden West*).

- Ao lado de cada título de jogo, um pequeno contador com o número de capturas disponíveis (ex: `Ghost of Tsushima [12]`). O jogo selecionado assume um destaque neon/brilhante.

- **A Vitrine Cinematográfica (Centro/Direita):**

- Uma grelha com as fotos tiradas *in-game* do jogo que está selecionado no menu.

- As fotografias são apresentadas em formato cinematográfico (16:9 ou 21:9).

- Estado Default: As fotografias aparecem com uma ligeira névoa/desfoque de lente (*depth of field*) e baixa opacidade para guiar a atenção.


3. Interações e Efeitos Premium

- **Efeito Hover (Focagem Automática):** Ao passar o cursor por uma imagem, o desfoque de lente desaparece instantaneamente com uma animação suave (simulando uma focagem automática da lente) e a opacidade passa para 100%. O cursor assume o aspeto de uma retícula de foco (+).

- **O Visualizador Modo Foto (Click):** Ao clicar numa imagem, abre-se um visualizador em ecrã inteiro (*Lightbox*) com um fundo escuro desfocado.

- A fotografia ganha destaque central total.

- Abaixo da foto, surge uma caixa de informação semitransparente com informação.

- **Plataforma:** PS5/PS4

- **Jogo:** *Ghost of Tsushima* (ou o correspondente)

- **Data da Captura:** 08/06/2026;

- **Localização no Jogo:** Templo de Omi;

- Controlos laterais minimalistas (setas) para navegar pelas imagens do mesmo jogo sem ter de sair do modal.

##### Secção 4 - O Menu de Pausa (O Diário de Missões)

    1. Conceito: "Quest Log"
        - Um diário interativo e imersivo que imita o menu de pausa de um videojogo, agregando de forma direta a minha "Wishlist" e o meu "Backlog".
    
    2. Estrutura (Filtros e Grelha)
        - **Filtros (Abas de RPG):**
            1. *Main Quests:* Jogos a sair este ano.
            2. *Classified:* Jogos muito antecipados mas sem data de lançamento.
            3. *Side Quests:* O backlog (jogos já lançados na fila de espera).
        - **Grelha de Jogos:** Cartões visuais baseados na arte de cada jogo, filtrados pelas abas acima, com etiquetas indicativas do seu estado (ex: "INCOMING", "LOCKED", "PENDING").

    3. Encerramento (Rodapé Gamificado)
        - **Apresentação Visual:** O fundo da secção escurece gradualmente até um negro profundo, criando um vazio que isola completamente o elemento final. Esquece os rodapés tradicionais com links.
        - **O Botão Arcade:** No centro do ecrã, surge apenas um texto néon a piscar de forma lenta (estilo ecrã de carregamento ou "Insert Coin" das máquinas arcade), com a frase `[ PRESS TO CONTINUE ]`.
        - **Interação e Ação:** Ao passar o rato (*hover*), a pulsação do texto acelera. Ao clicar, o site faz um efeito rápido de "CRT scanline" ou um ligeiro *glitch*, seguido de um *scroll* imediato e veloz que "dispara" o utilizador de volta para o topo da página (*Hero Page*), como se fizesse *respawn*.

#### PT-Futebol

##### 1. Secção Hero Page (O Túnel de Acesso)
    1. A doca centrada no topo da página com os seus elementos característicos.
    2. Texto e Conceito:
        - Fundo visual: O interior de um túnel de estádio. As paredes laterais estão na penumbra, e à frente há a silhueta da saída para um relvado verde iluminado.
        - **Título (Centrado, tipografia forte):** "Mais do que 90 minutos."
        - **Subtítulo:** "O cheiro da relva, o eco das bancadas e a paixão irracional pelo desporto rei."
    3. Estatísticas Pessoais (*Pills* interativas):
        - Tal como na página dos livros, posicionadas abaixo do texto, existem três pequenas etiquetas ou *pills* que funcionam como os teus "stats" de jogador e atalhos de navegação rápida:
            - `[ Estádios Visitados: 12 ]` -> Faz scroll automático para a secção Groundhopping.
            - `[ Jogos ao Vivo: 45 ]` -> Faz scroll automático para a secção da Bilheteira.
            - `[ Coleção de Camisolas: 20 ]` -> Faz scroll automático para o Balneário.

##### 2. Secção 2 - O Quadro Tático (O Meu Onze Ideal)
    1. Texto e Conceito
        - Título: O Meu Onze Ideal de Sempre
    2. Estrutura Visual:
        - Vista de topo (*top-down*) de um relvado verde escuro com marcações táticas ou um quadro tático com a formação e os jogadores por posição. 
        - Disposição de 11 ícones de costas de camisolas (com os números) alinhados na minha formação tática de eleição.
    3. Interações:
        - Ao passar o rato (*hover*) sobre cada camisola, há animação 3D (*flip*) que vira a camisola, revelando a cara do jogador e algumas estatísticas.

##### 3. Secção 3 - O Passaporte (Groundhopping Tracker)
    1. Texto e Conceito
        - Título: Groundhopping;
        - Subtítulo: "O mapa dos estádios visitados."
    2. Estrutura Visual:
        - Um mapa interativo (com foco em Portugal e Europa) desenhado numa paleta de cores escuras/minimalistas.
        - *Pins* brilhantes (néon) para assinalar a localização geográfica de cada estádio.
    3. Interações:
        - Ao passar o rato por cima de cada *pin*, o sistema abre uma *tooltip* elegante (ou moldura tipo polaroid) com: Fotografia do estádio, nome, emblema do clube, data da visita e o resultado do jogo a que assisti.

##### 4. Secção 4 - O Balneário (Equipamentos de Eleição)
    1. Texto e Conceito
        - Título: O Balneário;
        - Subtítulo: "As camisolas mais icónicas da história."
    2. Estrutura Visual:
        - Fundo ligeiramente escurecido que representa o interior de um balneário clássico de madeira.
        - Fila horizontal de cabides de onde pendem as camisolas históricas. O ambiente tem baixa iluminação (penumbra).
    3. Interações (*O Foco de Luz*):
        - Ao passar o rato por uma camisola, liga-se virtualmente um foco de luz superior ("spotlight") exclusivamente em cima dessa peça. As outras camisolas mantêm-se à sombra. Em simultâneo, surge a designação do clube e a temporada da camisola.

##### 5. Secção 5 - A Bilheteira (Os Dérbis & Fim de Página)
    1. Texto e Conceito
        - Título: A Bilheteira (Os dérbis mais fervorosos)
        - É a secção final da página, atuando como encerramento visual e ponte para o Blog.
    2. Estrutura Visual:
        - Apresentação visual de bilhetes físicos antigos dispostos lado a lado, todos uniformizados em dimensão e estética, correspondentes a grandes dérbis mundiais.
    3. Interações e Encerramento:
        - *Ação Rasgar:* Ao passar o rato por cima de um bilhete, a interface simula o rasgar do picotado, com feedback sonoro, como se o bilhete estivesse a ser validado à entrada.
        - *Click:* Clicar no bilhete transporta o utilizador diretamente para a publicação/artigo de opinião sobre esse dérbi no Blog.
        - *O Rodapé:* Ao fundo desta secção, encontra-se o botão interativo para regressar ao topo. Assume o aspeto de um painel de substituição de árbitro eletrónico (luzes LED vermelhas e verdes) a piscar a instrução `[ REGRESSAR AO TÚNEL ]`.#### PT-Viagens







## 3_PÁGINA_PUBLICACOES (BLOG)



#### PUB-Futebol

Filtros:
    - Análise & Opinião
    - O Meu Clube
    - Bancada / Ao Vivo

*   **Publicações de Destaque:**
    *   **A Filosofia do Athletic Club:** Artigo de opinião ou mini-documentário textual (leitura aprofundada) analisando os valores identitários do clube basco. Inclui a mecânica de *scrollytelling*, em que as imagens dos momentos históricos da equipa vão surgindo em transições suaves à medida que se faz scroll pelo texto.
    *   **Top 5: Golos Especiais:** Artigo interativo estruturado em forma de "lista" (*listicle*). Apresentação com uma grelha que contém o GIF/imagem do golo, jogador, data e a descrição do seu impacto.
#### PUB-Livros

Filtros:
    - Leitura Atual
    - Lidos
    - Lista de desejos - pseudo-review pois ainda não li - upcoming review 

#### PUB-Videojogos

Filtros:
    - A Jogar
    - Terminados
    - Backlog / Desejos

#### PUB-Viagens

Filtros:
    - Visitados
    - Lista de desejos










## 4_PÁGINA_ESPECIFICA_PUBLICAÇÃO (REVIEW)




#### R-Futebol


#### R-Livros


#### R-Videojogos


#### R-Viagens






## 5_SOBRE_MIM



## 6_CV
