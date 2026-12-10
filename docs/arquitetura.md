# Arquitetura do Planner de Posts no Facebook

## Objetivo

Eu desenhei um aplicativo estático, original e distinto de um planner de LinkedIn. O centro aqui é a página de um negócio local: campanhas, datas comemorativas digitadas, oferta, evento, live planejada, depoimento autorizado, checklist de arte e resultados anotados depois da publicação manual.

## Camadas

1. `assets/core.js` concentra tipos, status, normalização, validação, calendário, filtros, resumo, custo por clique, escape de HTML e CSV. Eu mantenho essa camada sem DOM para testar as regras em Node.
2. `assets/app.js` liga o formulário, a lista, o calendário e o localStorage ao núcleo.
3. `index.html` declara conteúdo, aviso de independência, preço e política de segurança.
4. `assets/styles.css` cuida de responsividade, foco visível e impressão.

## Segurança

Eu uso CSP restritiva com scripts e estilos apenas da própria origem, conexão de rede bloqueada para o aplicativo, objetos bloqueados e base bloqueada. Todo texto digitado passa por escape antes de entrar no HTML. Eu aceito link de destino somente com http ou https. No CSV, eu neutralizo células que poderiam ser interpretadas como fórmula.

Eu não recebo credenciais, não chamo APIs, não faço scraping e não envio dados para servidor. O link do WhatsApp é uma navegação escolhida pela pessoa.

## Dados

A chave `luduran.plannerPostsFacebook.v1` guarda uma lista JSON no localStorage. Na abertura, eu normalizo e descarto registros inválidos. Não há criptografia, conta, sincronização, backup automático ou controle de acesso. Esse limite aparece na tela e no README.

## Regras honestas

* Orçamento e gasto são anotações manuais separadas.
* Eu não calculo custo por clique a partir do orçamento, porque orçamento não prova gasto.
* O custo por clique exige valor gasto digitado e cliques maiores que zero.
* Alcance, cliques e mensagens são números inteiros digitados.
* Depoimento exige autorização anotada.
* Status publicado significa publicado manualmente, nunca publicação feita pelo planner.
* Nenhuma tela promete alcance, vendas ou desempenho.

## Acessibilidade e responsividade

Eu uso rótulos ligados aos campos, grupos com legenda, foco visível, mensagens de erro com alerta, regiões vivas para resumo e lista, tabela com cabeçalhos de coluna e rolagem horizontal contida no calendário. Em telas estreitas, o formulário vira uma coluna para evitar sobreposição.

## Testes e manutenção

Eu executo `node tests/test.js` antes de entregar. Qualquer integração futura com plataforma externa exigiria nova análise de permissões, termos, privacidade e preço. Ela não faz parte deste produto.
