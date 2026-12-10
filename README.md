# Planner de Posts no Facebook

Eu criei este produto da Luduranoficiall para organizar, de forma manual e local, os posts da página de um negócio local.

Preço: a partir de R$ 47 · from US$ 10 · desde 8 €.

Contato comigo em um toque: https://wa.me/5512996262600

CNPJ MEI 65.222.435/0001-26.

## Aviso de independência e limites

Este é um produto independente da Luduranoficiall. Eu não sou afiliado à Meta nem ao Facebook. O planner não pede login, não acessa páginas, não publica automaticamente, não agenda na plataforma, não faz scraping, não integra anúncios e não promete alcance, cliques, mensagens ou vendas.

Você digita cada campanha, data comemorativa, orçamento e resultado. Eu só calculo o custo por clique quando o valor gasto e os cliques foram digitados. A publicação continua manual e sob a sua decisão.

## O que eu incluí

* Campanhas e datas comemorativas digitadas por você.
* Tipos foto, vídeo, reels, live planejada, evento, oferta e depoimento.
* Autorização anotada obrigatória para depoimento.
* Legenda, CTA, link de destino digitado e público anotado.
* Orçamento de anúncio e valor gasto apenas anotados à mão.
* Checklist com arte pronta, texto revisado e autorização de imagem conferida.
* Status, busca, filtros e calendário do mês.
* Alcance, cliques e mensagens anotados à mão.
* Custo por clique somente com gasto e cliques digitados.
* Exportação CSV e impressão ou PDF pelo navegador.
* Interface responsiva, acessível e sem dependências.

## Como usar

Abra o arquivo `index.html` em um navegador atual ou sirva esta pasta como site estático. Eu não uso etapa de build nem pacotes externos.

## Dados e privacidade

Eu salvo os dados no localStorage do navegador usado. Não existe conta, servidor, sincronização ou criptografia. Outra pessoa com acesso ao mesmo perfil do navegador pode ver as anotações. Eu recomendo exportar o CSV com frequência e nunca anotar senhas, tokens ou dados sensíveis.

Limpar os dados do navegador pode apagar o planner. O CSV é a cópia de segurança que você controla.

## Testes

Execute `node tests/test.js`. Eu testo validação, datas, autorização de depoimento, links, checklist, custo por clique, filtros, resumo, calendário, escape de HTML e CSV.

## Estrutura

* `index.html`: página e formulário.
* `assets/styles.css`: apresentação responsiva e impressão.
* `assets/core.js`: regras puras e testáveis.
* `assets/app.js`: interface e localStorage.
* `tests/test.js`: testes em Node.
* `docs/arquitetura.md`: decisões e limites técnicos.
