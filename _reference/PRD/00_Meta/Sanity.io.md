# O Sanity.io

Esta é ferramenta que vou utilizar para fazer a gestão das publicações do meu website pessoal. 

Escolhi o Sanity.io porque tem um plano gratuito adequado ao que eu quero, posso criar estruturas personalizadas para as publicações e porque funciona totalmente na cloud, sem ter que pagar subscrições ou atualizações. 

Vou utilizar o "Sanity Studio", que é uma aplicação construída em React (uma tecnologia de programação) que permite modificar e personalizar pratcamente cada aspeto do CMS.

O Sanity.io é o meu CMS. O Sanity é a ferramenta de bastidores onde eu vou passar tempo a escrever. O VoxLopes é a montra pública que vai lá buscar os textos para os mostrar ao mundo.

# Como funciona e como aplicar no VoxLopes

O Sanity.io é a "marca da cozinha" que escolhi.

Entro no Sanity.io e tenho acesso ao painel de administração (Sanity Studio). Aqui, posso criar e editar as publicações, adicionar imagens e organizar os conteúdos.

Abro o painel (o Sanity Studio), escrevo o meu novo artigo sobre um livro, por exemplo, e clico em "Publicar".

O Sanity guarda a informação e agarra nesse texto e nessa imagem e guarda-os de forma organizada na base de dados deles (cloud).

O VoxLopes atualiza-se: O website está programado para estar sempre a "perguntar" ao Sanity: "Há artigos novos?". Assim que publico o texto, o website vai buscar essa informação e mostra-a imediatamente na página. Não tenho que mexer em código nenhum.

# O fluxo ideal

O Sanity funciona por "blocos" e não apenas como um grande documento de texto do Word. 

Existe um passo 0 antes de iniciar o fluxo ideal de publicações: 

**Acesso ao Painel**: O Sanity Studio fica alojado num link próprio e seguro (ex: `voxlopes.com/admin` ou `studio.voxlopes.com`). Para entrares na tua "cozinha", precisas simplesmente de abrir esse link secreto no navegador e fazeres o login (normalmente através da tua conta Google, Github ou Email).

**Auto-Save**: O Sanity funciona como o Google Docs. Grava tudo em tempo real. À medida que escrevo uma letra, ele guarda automaticamente na cloud como Rascunho. Não existe um botão "Guardar" manual.

O fluxo ideal para utilizar diariamente é:

- Criar um Novo Documento: Criar novo artigo no Studio;

- Tratar da "Capa" (Os Metadados): Antes de começar a escrever o texto em si, preencher as informações principais:
    - Título;

    - Slug (clicando em gerar) - O slug é a parte final do endereço (URL) que aparece na barra do navegador e que identifica a tua página de forma limpa e legível. Se o título do teu artigo for "Review do Livro Dune", o Sanity gera automaticamente um slug parecido com isto: review-do-livro-dune; Se o slug não for gerado automaticamente, é preciso preenchê-lo manualmente. Tenho que manter a consistência nos URLs. Confirmar sempre que este campo está preenchido, caso contrário a publicação pode não ter uma página onde os leitores possam clicar.

    - Data da publicação;

    - Categorias/Tags - As Categorias representam os quatro pilares do VoxLopes (Livros, Viagens, Videojogos e Futebol). As Tags (etiquetas) são específicas dentro de cada categoria (ex: dentro de "Livros", usar tags como "Ficção Científica", "Romance", "Fantasia", etc). Aqui não há necessidade de utilizar a tag "review", porque todas as publicações serão reviews de um livro, de um videojogo, de uma viagem, ou de um jogo de futebol. No entanto, se existirem publicações que não sejam apenas reviews, então faz sentido ter uma tag específica para distinguir as reviews das outras publicações. Em Futebol, por exemplo, ter uma tag "Mercado de Transferências", em Vídeojogos, por exemplo, "E3". 

    - Imagem de Destaque - No Sanity Studio, é um campo onde façoo Upload uma fotografia do meu computador. É o thumbnail da minha publicação, que aparece no topo da publicação quando esta é aberta e que aparece automaticamente quando partilho o link do artigo no WhatsApp, Twitter ou outra rede.

# 4 boas práticas a considerar para a Imagem de Destaque
        - O Alt Text (Texto Alternativo): Quando faço upload de uma imagem, o Sanity costuma pedir um "Alt Text". Esta é uma frase curta que descreve a imagem (ex: "Capa do livro Dune com fundo de areia"). Isto é obrigatório a acessibilidade (para os leitores de ecrã lerem a imagem a pessoas invisuais) e SEO (é assim que a tua imagem vai parar ao Google Images).
        - Peso da Imagem: Tentar que as imagens tenham menos de 1MB. Evitar carregar fotos originais de 10MB tiradas com o telemóvel, pois atrasam o site.

        - Consistência de Formato: Manter uma proporção idêntica (ex: todas horizontais ou todas quadradas), consoante o design da página, para que a grelha do site fique alinhada.

        - Usar o "Hotspot" do Sanity: O Sanity tem uma ferramenta chamada Hotspot. Ao carregar a imagem, podes clicar na zona mais importante da foto (ex: o título do livro). O Sanity garante que, seja no telemóvel ou no computador, essa zona nunca é cortada.

- Corpo do Artigo - Este é o espaço principal onde vou escrever as minhas publicações. Ao contrário de um documento Word gigante, o Sanity permite estruturar o texto em blocos. 
        Devo separar bem os parágrafos para a leitura não ficar densa e cansativa; Utilizar os botões de formatação para destacar ideias com negrito ou itálico; Caso faça sentido, inserir blocos de imagens a meio do texto (ex: uma screenshot de um videojogo ou a foto do autor de um livro) para dar ritmo à leitura. - Para iniciar um novo bloco, basta pressionar a tecla Enter duas vezes.
        No Sanity, para inserir algo que não seja texto (como a tal Imagem a meio do texto ou o Embed do YouTube), existe um botão com um símbolo de Mais (+) no canto do parágrafo, ou basta escrever uma barra / (como se faz no Notion) para abrir um menu de opções.

# 3 boas práticas a considerar para o Corpo do Artigo
        - Uso de Títulos (Headings/H2/H3): Em reviews mais longas, utilizar a opção de "Título" (Heading) do Sanity. Isto não só torna o texto mais apelativo, como é importante para o SEO (ajuda o Google a perceber a estrutura do teu artigo e a trazer-te mais leitores).

        - Links Internos e Externos: É possível selecionar qualquer palavra do texto e transformá-la num link clicável (ex: linkar a palavra "Wook" para a loja). É importante criar Links Internos (links que vão dar a outras reviews antigas do VoxLopes). Isto mantém os leitores mais tempo no site e é um dos truques importantes de SEO para o Google dar prioridade ao website nas pesquisas.   

        - Embeds (Vídeos e Áudios): Ao contrário dos links que atiram o leitor para outra página, os Embeds permitem "encaixar" conteúdos diretamente no artigo. O Sanity tem um bloco especial onde apenas preciso de colar o link do YouTube (ex: o trailer de um videojogo) e o vídeo aparece integrado e pronto a reproduzir no meio da publicação, sem que o leitor tenha de sair do VoxLopes.

- Pré-visualização: Antes de publicar o artigo, o Sanity permite ver exatamente como ele vai ficar no VoxLopes (numa janela lado-a-lado).  Nesta fase, devo confirmar três coisas:
        - Se os parágrafos estão fáceis de ler (especialmente no telemóvel, onde blocos grandes de texto cansam muito a vista).
        - Se a formatação (títulos, negritos) está visualmente apelativa.
        - Se as Imagens e os Vídeos estão bem enquadrados e não aparecem cortados.

    ### DICA
    O Sanity Studio permite alternar entre a vista de Computador e a vista de Telemóvel (Mobile) para garantir que tudo está alinhado e adequado nos dois ecrãs. Para isso, é preciso instalar um plugin oficial ou padrão (sanity-plugin-iframe-pane) que já traz esses botões de Desktop/Mobile incorporados. 

- Publicar e Confirmar - Depois de escrever e pré-visualizar, o artigo ainda é apenas um "Rascunho" (Draft) invisível para o público. O passo final é clicar no botão verde "Publish" (Publicar). A partir daí está publicada no VoxLopes. 

# 3 boas práticas a considerar ao Publicar

- A Prova Final - Após clicar em Publicar, devo abrir o site público do VoxLopes num novo separador, fazer refresh à página e confirmar com os meus próprios olhos se a publicação integrou corretamente a grelha das publicações. 

- O botão Despublicar (Unpublish) - Se detetar um erro grave logo após publicar ou quiser retirar o artigo do ar temporariamente, não preciso de apagar o texto. Basta clicar em "Unpublish". O artigo desaparece do site imediatamente, mas fica guardado no Sanity como rascunho para eu corrigir mais tarde.

- Agendar Publicações - O Sanity também permite instalar ferramentas que deixam "agendar" um artigo. Posso escrever uma crítica de um livro no Domingo à noite e deixá-la programada para ser publicada automaticamente apenas na Terça-feira de manhã. Uma ferramenta que permite fazer isso é o Netlify. 