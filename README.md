# ponto.demae

Loja virtual da ponto.demae, que faz peças de crochê à mão, uma de cada vez: amigurumis, bolsas, peças para a casa, para bebê e para o inverno.

No site, o cliente conhece as peças, filtra por categoria, escolhe a cor do fio e a quantidade e monta a sacola, sem precisar criar conta. Quem quer algo em outra cor ou tamanho encontra como fazer uma encomenda.

A dona da loja tem um painel próprio, onde cadastra peças, muda preços e prazos e marca quais cores de fio estão disponíveis. O que ela muda aparece na loja, sem mexer em código.

O site funciona no celular e no computador.

> **Em construção:** a loja ainda não recebe pedidos nem pagamentos. O próximo passo é o pedido pelo WhatsApp.

## Como é feito

| Parte | Pasta | Tecnologias |
| --- | --- | --- |
| Site e painel | `frontend/` | React, TypeScript e Vite |
| API | `backend/` | Node.js, TypeScript, Fastify e PostgreSQL |

## Rodar

Precisa do Node.js 22.18 ou mais novo.

```bash
npm install --prefix frontend
npm install --prefix backend
npm run dev
```

Isso sobe a API e o site. O site abre sozinho no navegador. Se não abrir, use o endereço que aparecer no terminal, normalmente http://localhost:5173.

No computador não precisa instalar banco: a API usa um PostgreSQL embutido, salvo em `backend/.dados/`.

`npm run build` confere os tipos e gera o site em `frontend/dist/`. `npm test` confere e testa a API.

## Onde mexer

| O quê | Onde |
| --- | --- |
| Peças, preços e cores | Painel, em `/#/admin` |
| Fotos das peças | `frontend/public/produtos/` |
| WhatsApp, e-mail e Instagram | `frontend/src/config.ts` |
| Cores do site | `frontend/src/estilos/cores.css` |
| Textos da página inicial | `frontend/src/paginas/Inicio.tsx` |
| Textos da página "Conheça a marca" | `frontend/src/paginas/Marca.tsx` |

## Painel

Com a loja rodando, abra http://localhost:5173/#/admin. No primeiro acesso, use o código que aparece no terminal para criar seu e-mail e senha.

- **Peças:** cadastrar, mudar preço, prazo e cores, destacar ou esconder.
- **Cores:** desmarque a cor quando acabar o fio, e ela some de todas as peças.

Esqueceu a senha? Pare a loja, rode `npm --prefix backend run redefinir-admin` e inicie de novo: aparece outro código. Peças e cores continuam como estavam.

`backend/catalogo.ts` só preenche um banco vazio; depois disso, editar o arquivo não muda a loja. Fotos ainda não entram pelo painel.

## Commits

Todo commit passa antes por um agente de segurança: no Claude Code, peça "revise a segurança para o commit". Em um clone novo, ative a trava uma vez:

```bash
git config core.hooksPath .githooks
```

## O que ainda falta para vender

A sacola funciona e fica salva no navegador, mas **a loja ainda não recebe pedidos nem pagamentos**. Ao confirmar a compra, o site avisa isso ao cliente. O ponto de ligação é a função `enviarPedido`, em `frontend/src/servicos/pedidos.ts`.

## Publicar

A API precisa de um servidor com Node e de um PostgreSQL; hospedagem estática serve só para o site. As variáveis estão em `backend/.env.exemplo` e `frontend/.env.exemplo`. Em produção, defina também `NODE_ENV=production` e `HOST=0.0.0.0`.

Se a hospedagem tiver um proxy na frente da API, o que é comum, preencha `PROXY_CONFIAVEL`.

Para o login do painel funcionar, site e API precisam ficar no mesmo domínio, por exemplo `loja.com.br` e `api.loja.com.br`, com HTTPS. Endereços gratuitos de hospedagens diferentes não servem.

## Próximas etapas

Pedido pelo WhatsApp registrado no painel, envio de fotos e, se fizer falta, Pix automático. O servidor precisa recalcular preços e frete, porque os valores que chegam do navegador podem ser alterados, e criar a cobrança no provedor de pagamento.
