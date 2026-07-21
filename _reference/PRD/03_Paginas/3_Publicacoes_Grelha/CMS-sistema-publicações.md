A sigla CMS significa Content Management System (Sistema de Gestão de Conteúdos). 

O CMS é a cozinha (os bastidores). É aqui que tu entras (sem que os clientes vejam), escreves os teus artigos, adicionas as tuas imagens de livros ou videojogos, organizas as categorias e clicas em "Publicar" (ou "Servir").

O CMS existe para que tu não tenhas de perceber nada de código ou programação sempre que quiseres adicionar um texto novo. É um painel de controlo visual e fácil de usar.

O Website é a sala de jantar do restaurante. É o que o público (os  leitores) vêem. O website não guarda lá os textos; ele tem de "pedir" os textos à cozinha.

Quando escolhemos o CMS, estamos a escolher a ferramenta que vai definir a velocidade com que a tua "cozinha" responde ao restaurante.

O Sanity.io é a escolha para este projeto. 


# O que é o Contentful?

O **Contentful** é um dos **Headless CMS** mais populares do mercado. Ele foi mencionado no documento sobre [CMS](CMS.md) como uma excelente opção para gerir o conteúdo de forma separada do design.

## O conceito "Headless"

Como vista nas notas sobre [CMS](CMS.md), a abordagem tradicional (como o WordPress) "cola" a parte da escrita à parte visual (o design). O Contentful é **"Headless"** (sem cabeça), o que significa que ele gere apenas o **conteúdo** (o corpo) e deixa a apresentação visual (a cabeça) para os programadores construírem como quiserem.

## Como funciona na prática?

1. **Estrutura de Dados:** Em vez de teres apenas uma "caixa de texto" gigante para escrever o teu artigo, o Contentful permite criar estruturas de conteúdo (Modelos). Por exemplo, para uma crítica de um livro, o teu amigo pode configurar campos separados para: "Título", "Capa", "Autor", "Pontuação" e o "Texto da Crítica".
2. **Tu Escreves:** Tu entras num painel online, que é moderno, limpo e focado apenas na tua escrita, e preenches esses campos de forma muito simples.
3. **A Distribuição (API):** Depois de clicares em "Publicar", o site que o teu amigo desenhou vai "puxar" essas informações através de uma ponte digital (uma API) e apresentá-las com o design e animações que ele programou. 

## Principais Vantagens

* **Liberdade de Design:** O teu programador não está preso aos "temas" da plataforma. Ele pode usar as tecnologias mais recentes e rápidas da atualidade (como Next.js ou React).
* **Organização Profissional:** O conteúdo fica estruturado. Se mais tarde quiserem mudar o design de todo o site, o teu texto mantém-se intacto e pronto a ser usado na nova versão.
* **Multicanal (Omnichannel):** Podes usar o mesmo texto escrito no Contentful para alimentar o site, uma aplicação de telemóvel futura, ou até um painel inteligente, sem ter de copiar e colar nada.
* **Zero Manutenções:** Diferente de outros sistemas, não tens de te preocupar em atualizar plugins, temas ou bases de dados. O sistema corre todo na nuvem.

## Resumo

O Contentful funciona como uma "fonte única da verdade" para tudo o que tu escreves. Para ti, é um painel simples e organizado. Para o programador que está a fazer o site, é a liberdade total de criar uma experiência visual fantástica sem se preocupar com onde as palavras estão guardadas.


# O que é o Strapi?

O **Strapi** (escrito com "r") é mais uma excelente opção de **Headless CMS**, com um propósito idêntico ao Contentful: permitir-te escrever num painel de administração agradável e separar esse texto do design que o teu programador vai construir.

No entanto, apesar de o objetivo ser o mesmo, a forma como funcionam "por baixo do capô" é completamente diferente. O **Strapi é de código aberto (Open-Source)**, o que significa que vocês são donos do sistema e não estão a "alugar" a plataforma de uma empresa.

---

## Strapi vs Contentful: As Principais Diferenças

Podes pensar no Contentful como viver num apartamento arrendado (alguém trata das canalizações e pintura do prédio) e no Strapi como construir a tua própria casa (dá mais trabalho, mas as regras são tuas).

| Característica | **Strapi** | **Contentful** |
| :--- | :--- | :--- |
| **Tipo de Sistema** | Código aberto (Open-Source). Pode ser instalado no vosso próprio servidor. | Serviço Gerido (SaaS). Fica alojado na nuvem nos servidores do Contentful. |
| **Filosofia** | **Controlo Total:** O teu programador tem acesso ao código todo e pode criar funcionalidades novas do zero. | **Conveniência:** Tudo funciona perfeitamente sem precisarem de mexer na infraestrutura. |
| **Custos** | O software é **Gratuito**, mas terão de pagar o servidor/computador onde ele vai estar alojado a funcionar (ex: 5€ a 10€ por mês). | Plano gratuito inicial muito generoso. Se o projeto crescer muito, os planos pagos começam a ter custos mensais. |
| **Manutenção Técnica** | O programador terá de garantir que o servidor está a funcionar e fazer atualizações de segurança ao Strapi. | **Nenhuma**. O Contentful encarrega-se da segurança, atualizações e de manter os servidores sempre ligados. |
| **Propriedade dos Dados** | **Os dados são vossos.** Ficam guardados onde vocês quiserem (excelente para privacidade). | Os dados ficam guardados nos servidores do Contentful (apesar de os poderem exportar). |

---

## Qual devem escolher?

Como para ti (que apenas vais escrever) a experiência será ótima e muito semelhante em ambos, a decisão recai sobretudo no teu amigo programador. 

### Escolham o Contentful se:
* Querem criar o site rapidamente sem ter de configurar bases de dados e alugar servidores.
* Não querem ter trabalho absolutamente nenhum a manter o sistema seguro e atualizado a longo prazo.
* Preferem a conveniência de um serviço que "apenas funciona".

### Escolham o Strapi se:
* O teu amigo valoriza ter controlo a 100% sobre o código do servidor.
* Não querem estar dependentes das regras e limites (ou subscrições) de uma empresa de terceiros.
* É imperativo terem a propriedade e o controlo absoluto do local físico ou virtual onde a base de dados com os teus textos está guardada.

Qualquer um deles é uma escolha fantástica para alimentar o novo site ou blog!

# O que é o Strapi?

O **Strapi** (escrito com "r") é mais uma excelente opção de **Headless CMS**, com um propósito idêntico ao Contentful: permitir-te escrever num painel de administração agradável e separar esse texto do design que o teu programador vai construir.

No entanto, apesar de o objetivo ser o mesmo, a forma como funcionam "por baixo do capô" é completamente diferente. O **Strapi é de código aberto (Open-Source)**, o que significa que vocês são donos do sistema e não estão a "alugar" a plataforma de uma empresa.

---

## Strapi vs Contentful: As Principais Diferenças

Podes pensar no Contentful como viver num apartamento arrendado (alguém trata das canalizações e pintura do prédio) e no Strapi como construir a tua própria casa (dá mais trabalho, mas as regras são tuas).

| Característica | **Strapi** | **Contentful** |
| :--- | :--- | :--- |
| **Tipo de Sistema** | Código aberto (Open-Source). Pode ser instalado no vosso próprio servidor. | Serviço Gerido (SaaS). Fica alojado na nuvem nos servidores do Contentful. |
| **Filosofia** | **Controlo Total:** O teu programador tem acesso ao código todo e pode criar funcionalidades novas do zero. | **Conveniência:** Tudo funciona perfeitamente sem precisarem de mexer na infraestrutura. |
| **Custos** | O software é **Gratuito**, mas terão de pagar o servidor/computador onde ele vai estar alojado a funcionar (ex: 5€ a 10€ por mês). | Plano gratuito inicial muito generoso. Se o projeto crescer muito, os planos pagos começam a ter custos mensais. |
| **Manutenção Técnica** | O programador terá de garantir que o servidor está a funcionar e fazer atualizações de segurança ao Strapi. | **Nenhuma**. O Contentful encarrega-se da segurança, atualizações e de manter os servidores sempre ligados. |
| **Propriedade dos Dados** | **Os dados são vossos.** Ficam guardados onde vocês quiserem (excelente para privacidade). | Os dados ficam guardados nos servidores do Contentful (apesar de os poderem exportar). |

---

## Qual devem escolher?

Como para ti (que apenas vais escrever) a experiência será ótima e muito semelhante em ambos, a decisão recai sobretudo no teu amigo programador. 

### Escolham o Contentful se:
* Querem criar o site rapidamente sem ter de configurar bases de dados e alugar servidores.
* Não querem ter trabalho absolutamente nenhum a manter o sistema seguro e atualizado a longo prazo.
* Preferem a conveniência de um serviço que "apenas funciona".

### Escolham o Strapi se:
* O teu amigo valoriza ter controlo a 100% sobre o código do servidor.
* Não querem estar dependentes das regras e limites (ou subscrições) de uma empresa de terceiros.
* É imperativo terem a propriedade e o controlo absoluto do local físico ou virtual onde a base de dados com os teus textos está guardada.

Qualquer um deles é uma escolha fantástica para alimentar o novo site ou blog!

# O Sanity.io

O **Sanity.io** é mais um "peso pesado" no mundo dos **Headless CMS**. Ele destaca-se por tratar o conteúdo como "dados estruturados" puros. O que o torna muito especial é que o "Sanity Studio" (o painel onde tu vais escrever os artigos) é, na verdade, uma aplicação construída em React (uma tecnologia de programação) que o teu amigo pode modificar e personalizar quase ao infinito.

Ou seja, enquanto no Contentful o painel de escrita é rígido e igual para todos os clientes, no Sanity o teu amigo pode colocar botões específicos, mudar cores ou criar regras únicas só para ti no teu painel de escrita!

---

## Comparação: Sanity vs Contentful vs Strapi

Agora que conheces os três "gigantes", vamos compará-los com um foco muito específico: **qual é o melhor para construir o teu website pessoal?**

| Característica | **Sanity.io** | **Contentful** | **Strapi** |
| :--- | :--- | :--- | :--- |
| **Abordagem** | Dados estruturados e painel altamente personalizável (SaaS/Código misto). | Serviço 100% "pronto a usar" na Cloud (SaaS). | Código aberto instalado num servidor vosso (Open-Source). |
| **Alojamento (Onde fica?)** | Os dados ficam na nuvem deles (Content Lake), o painel fica onde quiserem. | Tudo na nuvem deles. | Alojado e mantido num servidor pago por vocês. |
| **Plano Gratuito** | **Excelente.** O plano gratuito é incrivelmente generoso. É quase impossível teres de pagar por um site pessoal. | **Razoável.** O plano gratuito é bom para começar, mas tem limites rígidos se o projeto crescer (limite de registos). | O software é gratuito, mas **vais pagar sempre** o alojamento do servidor (ex: 5€ a 10€/mês). |
| **Experiência de Escrita (Para ti)** | Muito fluida, moderna e 100% adaptável ao que tu precisas. | Interface muito limpa, "corporativa" e fácil de usar. | Boa interface, semelhante a usar um WordPress mais moderno. |
| **Trabalho do Programador** | Exige configuração inicial (schema em código), mas dá flexibilidade máxima. | Configuração rápida, visual e com menos código no início. | Requer configuração de servidores e manutenção (atualizações/segurança). |

---

## O Veredito para um Website Pessoal

Para um **website pessoal ou blog**, o grande vencedor e a recomendação principal costuma ser o **Sanity.io** (seguido de perto por outras opções leves não listadas aqui). 

### Porquê o Sanity.io como grande vencedor?

1. **Preço (Zero):** Para um site pessoal, não vais querer pagar 10€ por mês de manutenção de servidor (como no Strapi), nem estar preocupado em ultrapassar limites (como no Contentful). O plano gratuito do Sanity é perfeito para blogs e portefólios.
2. **Experiência à tua medida:** Como o painel é personalizável, o teu amigo pode criar uma interface de escrita onde só vês exatamente aquilo que precisas, tornando o teu trabalho de escrever críticas de livros ou artigos num processo super focado.
3. **Paz de Espírito:** Não tens de gerir servidores, bases de dados ou fazer atualizações de segurança. Tudo funciona perfeitamente "na nuvem".

**Em resumo:** 
* Descarta o **Strapi** se não quiseres ter custos fixos mensais com servidores.
* O **Contentful** é excelente e muito fácil de começar, mas pode ter algumas limitações futuras no plano gratuito.
* O **Sanity.io** é a junção perfeita entre "não pagar nada", "não ter de manter servidores" e teres um "painel à tua medida". É, provavelmente, o que fará mais sentido para o vosso projeto!