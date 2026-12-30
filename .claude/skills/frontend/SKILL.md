---
name: frontend
description: Padrão visual da loja ponto.demae - cores, tipografia, espaçamento, componentes, acessibilidade e tom dos textos. Use antes de criar ou alterar qualquer coisa visível em frontend/ (página, seção, componente, botão, formulário, CSS, cor, espaçamento, texto da interface), mesmo em mudanças pequenas.
---

# Estilo do site ponto.demae

O site parece feito à mão: fundo creme, tons de bege e marrom, títulos com serifa e linhas tracejadas que lembram costura. Há poucos elementos, grandes e com bastante respiro.

Antes de criar algo, procure um componente pronto em `frontend/src/componentes/` e uma classe pronta em `frontend/src/estilos/`. Se este guia e o CSS divergirem, vale o CSS; atualize o guia.

## Cores

Use sempre as variáveis de `cores.css`, nunca hex direto no componente ou nos outros arquivos de CSS.

| Variável | Cor | Uso |
| --- | --- | --- |
| `--fundo` | `#f8f3ec` | Fundo da página |
| `--texto` | `#4a3428` | Texto corrido |
| `--acento` | `#7a5238` | Títulos, links, contornos tracejados, item selecionado |
| `--botao` | `#6b4733` | Fundo de botão e filtro ativo, com texto `--creme` |
| `--botao-hover` | `#573828` | Botão com o mouse em cima |
| `--abertura` | `#6b4733` | Faixa de abertura |
| `--creme` | `#f8f3ec` | Texto sobre botão, abertura e rodapé |
| `--painel` | `#e4d5c2` | Caixas e seções de destaque |
| `--rodape` | `#432e23` | Rodapé |
| `--campo` | `#fffdf9` | Fundo de campo de formulário |
| `--marcado` | `#efe2d0` | Fundo da opção escolhida |
| `--borda` | `#a08468` | Contorno de campos e controles |
| `--linha` | `#d9bfa4` | Divisórias decorativas |
| `--risco` | `#4a3428` | Divisória dentro de `--painel` |
| `--foto-areia`, `--foto-rose`, `--foto-rosa` | | Fundo das fotos, pelas classes `fundo-*` |

- **Nada alaranjado.** A dona da loja prefere bege e marrom, e pediu para tirar o terracota da interface, dos desenhos e do logo. Laranja, salmão e rosa só aparecem como cor de fio, na escolha de cor da peça.
- `--botao` é cor de fundo. Para texto ou contorno sobre o fundo da página, use `--acento`.
- **Sem modo escuro.** A dona da loja tirou porque não combina com a marca.
- `--linha` é clara demais para ser o único contorno de algo clicável. Use `--borda` ou `--acento`.
- Cor nova só se nenhuma acima servir. Fica na família creme, bege, caramelo e marrom. Não use cinza neutro, azul nem preto puro.
- As cores dos fios vêm da API e são cadastradas no painel. São dados do produto, não cores da interface.

## Tipografia

- `--titulos` (Playfair Display): títulos, nomes de peças e a marca, em peso 700. O itálico 500 é só para a lista de categorias.
- `--textos` (Hanken Grotesk): todo o resto. Pesos 400 no texto, 500 em menu e preço, 600 em rótulos, links e botões.
- Só esses pesos são importados em `main.tsx`. Para usar outro, importe-o lá.

| Papel | Tamanho |
| --- | --- |
| Título da abertura | `clamp(42px, 5vw, 64px)` |
| `h1` de página: `.titulo-1` | `clamp(42px, 5vw, 64px)` |
| `h2` de seção: `.titulo-2` | `clamp(36px, 3.6vw, 46px)` |
| Título de caixa ou grupo de formulário | 28px |
| Nome de peça em cartão ou lista | 23 a 24px |
| Texto de apoio em destaque | 18 a 20px |
| Texto corrido | 17px, altura de linha 1.55 |

Não use texto menor que 17px. Limite parágrafos a cerca de 460 a 540px de largura.

## Espaçamento

Use `gap` no contêiner flex ou grid, em vez de margens entre irmãos.

| Onde | Valor |
| --- | --- |
| Largura máxima do conteúdo | 1240px, centralizado |
| Lateral da página | 32px |
| Bloco de página ou seção: `.bloco` | `64px 32px 104px`, gap 40px |
| Seção em faixa colorida | 72 a 88px em cima e embaixo |
| Rodapé | `64px 32px` |
| Entre colunas | 48px na vertical, 64 a 72px na horizontal |
| Grade de peças | 48px na vertical, 24px na horizontal |
| Entre blocos de texto | 24 a 28px |
| Dentro de caixa: `.resumo` | `36px 32px`, gap 16px |
| Entre campos | 20px; entre rótulo e campo, 6px |
| Entre grupos do formulário | 52px |
| Item de lista com divisória | 24px em cima e embaixo |
| Itens pequenos lado a lado (filtros, cores) | 10 a 16px |

## Formas

- **Cantos:** 999px em botões, filtros e quantidade; 24px em caixas; 18px em fotos e opções; 14px em campos.
- **Costura:** `1.5px dashed` em divisórias, filtros e na linha interna do botão. É a marca visual do site. Campos usam `1.5px solid var(--borda)`.
- **Mouse em cima:** links do topo e do rodapé ganham um fundo claro em pílula (`--marcado` no topo, `--creme` a 16% no rodapé), sem deslocar os vizinhos. Fica em `@media (hover: hover)`, para não grudar no toque.
- **Correntinha:** `<div className="corrente" />` separa grandes partes da página. Já aparece sob o topo, exceto na inicial. Use no máximo uma por página além dessa.
- **Sem** sombras de profundidade, gradientes ou animações decorativas. `box-shadow` serve só para o anel de item selecionado.
- **Ícones:** SVG em linha, traço 1.8, pontas arredondadas, `currentColor`. Use `Icone`; desenho novo entra na lista de `Icone.tsx`. Não use emoji nem biblioteca de ícones.

## Peças prontas

| Precisa de | Use |
| --- | --- |
| Ação principal | `.botao`, uma por área |
| Botão sobre fundo marrom | `.botao .botao-claro` |
| Ação secundária | `.link`, em `<Link>` ou `<button>` |
| Página comum | `<main className="bloco">`, como rota dentro de `Estrutura`, que já traz topo e rodapé |
| Título com link ao lado | `.bloco-titulo` |
| Vitrine | `.grade` com `CartaoProduto` |
| Foto de peça | `ImagemProduto`, nunca `<img>` direto |
| Escolha de quantidade | `Quantidade` |
| Conteúdo com resumo ao lado | `.duas-colunas`, `.coluna-maior` e `Resumo` |
| Escolha de cor do fio | `SeletorCor` |
| Fotos da peça com miniaturas | `Galeria` |
| Campo de formulário | `Campo`, `CampoLongo` ou `CampoLista`, dentro de `.campos` |
| Formulário | `.formulario`, com `.opcao` para escolhas e caixas de marcar |
| Aviso de página inteira | `Mensagem`, que já inclui `<main>` e `<title>` |
| Ícone | `Icone` |
| Preço | `formatarPreco`, que trata preço indefinido |

Onde colocar código novo:

- **Componente:** vai para `componentes/` quando aparece em mais de um lugar ou quando deixa a página mais fácil de ler. Recebe os dados por props. Valor que a página usa (cor, quantidade) fica no estado da página; o que só interessa ao componente (foto aberta na `Galeria`) fica nele.
- **CSS reutilizável:** `estilos/componentes/`, um arquivo por componente. Estrutura de página (`.bloco`, `.grade`) fica em `estilos/layout.css`.
- **CSS de uma página só:** `estilos/paginas/`.
- **Arquivo novo:** precisa ser importado em `estilos/index.css`, no grupo dele. As páginas vêm por último, para poder ajustar os componentes.

Classes ficam em português, minúsculas e com hífen (`.linha-sacola-preco`). Não adicione Tailwind, CSS-in-JS nem biblioteca de componentes. `style` em linha só para valor que vem de dados.

O painel (`paginas/admin`) usa as mesmas peças e cores da loja. O CSS só dele fica em `estilos/paginas/painel.css`.

## Celular

Prefira layouts que quebram sozinhos: `flex-wrap`, `clamp()` e `repeat(auto-fit, minmax(min(460px, 100%), 1fr))`. O `min(..., 100%)` evita rolagem lateral. Só há um `@media` de largura, no topo, em 859px; se outro for inevitável, use o mesmo valor. Alvos de toque novos têm pelo menos 44px.

## Acessibilidade

- Não remova o contorno de foco. Sobre fundo escuro fixo, como no rodapé, troque a cor dele para `--creme`.
- Texto precisa de contraste 4,5:1, e contorno de controle, 3:1.
- Botão que seleciona algo usa `aria-pressed`, e o CSS se apoia nesse atributo, não em uma classe extra.
- Botão só com ícone ou cor tem `aria-label`; grupo de botões tem `role="group"` com `aria-label`.
- Imagem decorativa tem `alt=""`. Erro de formulário tem `role="alert"`. Todo campo tem `<label>`.
- Cada página tem um `h1` e um `<title>` no formato `Loja, ponto.demae`.

## Textos

- Português simples e acolhedor, como quem atende na feira: "Quer de outra cor? A gente faz.", "Sua sacola está vazia. Que tal escolher uma peça?".
- Fale com "você"; a loja é "a gente". Diga "peça", "sacola" e "encomenda", não "produto", "carrinho" e "pedido customizado".
- Botão diz o que acontece: "Colocar na sacola", não "Enviar" nem "OK".
- Só a primeira letra maiúscula em títulos e botões. Sem emoji, sem "imperdível" e sem urgência falsa.
- Não invente preço, prazo, material, contato ou depoimento. O que falta fica entre colchetes: `[FIO USADO]`.

## Antes de terminar

1. Rode `npm run build` na raiz.
2. Veja a mudança em largura de celular (cerca de 375px) e de computador. Se não der para abrir o navegador, diga isso na resposta.
3. Procure hex solto no CSS novo.
