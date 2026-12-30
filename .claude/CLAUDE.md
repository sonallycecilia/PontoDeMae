# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Loja de crochê ponto.demae. O site fica em `frontend/` (React, Vite) e a API em `backend/` (Fastify, Drizzle, PostgreSQL), ambos em TypeScript.

## Comandos

Na raiz:

```bash
npm install --prefix frontend && npm install --prefix backend   # nunca instale na raiz
npm run dev       # sobe a API (3333) e o Vite, e abre o navegador (dev.mjs)
npm run build     # confere os tipos do site e gera frontend/dist
npm test          # tipos e testes da API
```

Em `backend/`:

```bash
node --test --test-name-pattern="CORS" testes/catalogo.test.ts   # um teste só
npm run migracao  # gera a migração depois de mudar src/banco/tabelas.ts
```

Precisa do Node 22.18 ou mais novo. Não há lint nem testes do site: nele, `npm run build` é a verificação disponível.

## Convenções

Código, nomes de arquivo, comentários e textos da interface são em português.

Antes de mudar qualquer coisa visível no site, use a skill `frontend` (`.claude/skills/frontend/SKILL.md`): cores, espaçamento, componentes e tom dos textos.

## Diretrizes

### Princípios

1. **Pouco trabalho para o cliente.** Não peça o que dá para descobrir ou combinar depois.
2. **Nada de promessa falsa.** O site não diz "pedido recebido", "pago" ou "disponível" sem ser verdade, e não inventa preço, prazo ou material.
3. **Simples primeiro.** Só entra dependência, serviço ou tela nova quando resolve um problema que já existe.

### Segurança

- **Senhas e chaves** ficam só no `.env`, nunca no código, no Git ou no site. Tudo que começa com `VITE_` é público. Chave que vazou é trocada, não só apagada: o histórico do Git guarda.
- **O servidor decide.** Preço, frete, disponibilidade e permissão são conferidos na API, mesmo que o site já tenha conferido.
- **Toda rota do painel exige login**, no bloco `protegido`, e tem teste de que recusa quem não entrou.
- **Toda entrada tem esquema de validação**, com tamanho máximo. Consultas ao banco passam pelo Drizzle, nunca por texto montado.
- **Erros internos ficam no servidor.** O cliente só vê mensagens de `ErroCliente`.
- **Nada de `dangerouslySetInnerHTML`** nem de script de terceiros sem necessidade clara.
- **Pagamento:** dados de cartão nunca passam pelo site nem pela API. Um pedido só vira "pago" com confirmação do provedor, conferida no servidor.

### Dados dos clientes

- Guarde só o necessário para entregar o pedido, e diga ao cliente para que serve (LGPD).
- Dados pessoais não vão para registros do servidor, endereços de página, testes ou exemplos.

### Código

- Tudo em português: nomes, comentários, textos e commits.
- Dinheiro em centavos inteiros. Banco muda só por migração; migração já publicada não é editada.
- Mudança na API vem com teste. Mudança visual segue a skill `frontend` e é vista no computador e no celular.

### Commits

**Os commits são feitos apenas pela dona do projeto.** Nunca rode `git commit`, `git push` nem outro comando que crie ou altere commits (`--amend`, `merge`, `rebase`), mesmo com a revisão aprovada.

Quando ela for fazer um commit, prepare os arquivos com `git add`, chame o agente `seguranca` e mostre o resultado. Se ele aprovar, sugira a mensagem e entregue o comando para ela rodar; se barrar, corrija os achados e revise de novo. Não rode `node seguranca/commit.mjs aprovar` por conta própria: a aprovação é do agente. Não sugira `--no-verify`.

- A aprovação vale para o conteúdo exato que foi revisado. Mudou um arquivo, revisa de novo.
- Achado grave ou alto impede o commit. Médio ou baixo pode passar, mas é dito a ela.
- Commits pequenos, de um assunto só, com mensagem que diz o que mudou para quem usa.

O gancho está em `.githooks/pre-commit`. Em um clone novo, ative com `git config core.hooksPath .githooks`.

## Arquitetura do backend

- **Sem compilação:** o Node executa o TypeScript direto. Os imports levam `.ts` no fim, e `enum` ou propriedades de construtor não funcionam.
- **Banco:** sem `DATABASE_URL`, usa PGlite (Postgres embutido) em `backend/.dados`; com ela, PostgreSQL. As migrações de `backend/migracoes` rodam ao iniciar nos dois casos. Só um processo pode abrir `.dados` por vez.
- **Catálogo:** o banco é a fonte, editado pelo painel. `backend/catalogo.ts` só preenche um banco vazio (`semearCatalogo`). A rota pública `/api/catalogo` devolve só peças ativas e cores com fio (`cores.disponivel`); uma peça pode chegar ao site sem nenhuma cor.
- **Painel:** tudo em `/api/admin`, no `src/modulos/admin`. Rota nova que exige login entra no bloco `protegido` de `rotas.ts`. O primeiro acesso exige um código mostrado no terminal; `npm run redefinir-admin` recomeça.
- **Sessão:** cookie `SameSite=Strict`, só o hash do token no banco. Exige site e API no mesmo domínio.
- **Erros:** `ErroCliente` leva a mensagem até a tela; qualquer outro vira texto genérico.
- **Peças nunca são apagadas:** esconder é `ativo: false`, porque pedidos vão apontar para elas. O `id` não muda com o nome.
- **Dinheiro:** em reais só em `catalogo.ts` e no que a dona digita (`lerPreco`); no banco, na API e no site, sempre em centavos inteiros.
- **Testes:** `criarApp` recebe o banco e não abre porta. Os testes usam `conectarLocal()` sem pasta, que fica na memória.
- **Assuntos novos** (pedidos, pagamentos, entrega) entram como pastas em `src/modulos/`.

## Arquitetura do frontend

- **Hospedagem estática:** `HashRouter` e `base: './'` no Vite permitem publicar em subpasta (GitHub Pages). Arquivos de `public/` devem ser montados com `import.meta.env.BASE_URL`, como em `ImagemProduto`, nunca com `/` fixo no código.
- **Catálogo:** `ProvedorCatalogo` busca `/api/catalogo` e só mostra a loja quando ele chega; as páginas usam `useCatalogo`. No computador, o Vite repassa `/api` para a API; publicado, o endereço vem de `VITE_API_URL`. A sacola guarda só `produtoId`, `cor` e `quantidade`; nome e preço são sempre buscados no catálogo.
- **Topo e rodapé:** `componentes/Estrutura.tsx` monta os dois em volta de toda página da loja. Página nova entra como rota dentro dela, em `App.tsx`, e não repete topo nem rodapé.
- **Painel:** `src/paginas/admin`, em `/#/admin`, carregado à parte e fora de `ProvedorCatalogo`. As chamadas ficam em `src/servicos/admin.ts`.
- **Preço indefinido:** `precoCentavos: null` significa "a definir". Uma peça sem preço torna o subtotal inteiro `null`, e `formatarPreco` trata esse caso.
- **Textos entre colchetes** (`[FIO USADO]`, `[SEU NÚMERO]`) são pendências da dona da loja. Não invente valores para eles.
- **Sacola:** contexto em `src/contextos/Sacola.tsx`, salvo no `localStorage`. Ao carregar, descarta itens que saíram do catálogo.
- **Sem modo escuro:** a dona da loja tirou porque não combina com a marca. Não recrie.
- **Rolagem:** links para seções usam `state={{ secao: 'id' }}`, porque o `#` da URL já é do roteador. `Rolagem`, em `App.tsx`, faz a rolagem; `state.manterRolagem` a impede.
- **Estilos:** CSS puro em `src/estilos/`: `cores`, `base` e `layout`, depois `componentes/` (reutilizáveis) e `paginas/` (de uma página só). A ordem dos imports em `index.css` importa. As cores são variáveis em `cores.css`. A correntinha decorativa é a exceção: a cor está dentro dos SVGs `src/assets/corrente-*.svg`.

## Ligação com o backend

O ponto de ligação é `enviarPedido`, em `src/servicos/pedidos.ts`. Hoje ela sempre rejeita, de propósito, para ninguém achar que comprou.

- Lance `ErroPedido` para mensagens que o cliente pode ler; qualquer outro erro vira um texto genérico em `Finalizar.tsx`.
- O servidor deve recalcular preços e frete e criar a cobrança no provedor de pagamento. O pedido não leva preços.
- Dados de cartão nunca passam pelo site: o cliente digita na página do provedor.
