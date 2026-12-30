import cookie from '@fastify/cookie'
import limite from '@fastify/rate-limit'
import type { FastifyInstance } from 'fastify'
import type { Banco } from '../../banco/conexao.ts'
import { ErroCliente } from '../../erros.ts'
import { criarAcesso, DIAS_DE_SESSAO, existeAdmin } from './acesso.ts'
import { buscarTudo, criarCor, criarPeca, mudarCor, mudarPeca, type DadosCor, type DadosPeca } from './catalogo.ts'

const COOKIE = 'sessao'

const objeto = (properties: Record<string, object>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
/** Texto obrigatório: só espaços não vale. */
const texto = (maxLength: number) => ({ type: 'string', maxLength, pattern: '\\S' })
const sim = { type: 'boolean' }
const id = { type: 'string', minLength: 1, maxLength: 100 }
const params = objeto({ id })

const email = { type: 'string', maxLength: 200, pattern: '^[^\\s@]+@[^\\s@]+$' }
const corpoEntrar = objeto({ email, senha: { type: 'string', maxLength: 200 } })
const corpoCriar = objeto({
  codigo: { type: 'string', maxLength: 50 },
  email,
  senha: { type: 'string', minLength: 10, maxLength: 200 },
})
const corpoCor = objeto({
  nome: texto(40),
  hex: { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' },
  disponivel: sim,
})
const corpoPeca = objeto({
  nome: texto(80),
  categoria: id,
  precoCentavos: { type: ['integer', 'null'], minimum: 1, maximum: 10_000_000 },
  descricao: texto(1000),
  cores: { type: 'array', items: id, minItems: 1, maxItems: 100, uniqueItems: true },
  ilustracao: { type: 'string', maxLength: 100, pattern: '^[a-z0-9-]+\\.svg$' },
  fundo: { enum: ['areia', 'rose', 'rosa'] },
  destaque: sim,
  ativo: sim,
  detalhes: objeto({ tamanho: texto(200), material: texto(200), prazo: texto(200), cuidados: texto(200) }),
})

interface Opcoes {
  banco: Banco
  codigoInicial: string | null
  cookieSeguro: boolean
}

/** Rotas em /api/admin. Registrar com prefixo, para o cookie e o limite valerem só aqui. */
export async function rotasAdmin(app: FastifyInstance, { banco, codigoInicial, cookieSeguro }: Opcoes) {
  const acesso = criarAcesso(banco, codigoInicial)
  await app.register(cookie)
  await app.register(limite, {
    global: false,
    errorResponseBuilder: () => new ErroCliente(429, 'Muitas tentativas. Espere alguns minutos e tente de novo.'),
  })

  // strict: outros sites não conseguem usar a sessão de quem está no painel
  const opcoesCookie = { path: '/api/admin', httpOnly: true, sameSite: 'strict', secure: cookieSeguro } as const
  const comLimite = { config: { rateLimit: { max: 10, timeWindow: '5 minutes' } } }

  app.addHook('onSend', async (_pedido, resposta) => {
    resposta.header('cache-control', 'no-store')
  })

  app.get('/acesso', async (pedido) => {
    if (await acesso.sessaoValida(pedido.cookies[COOKIE])) return { situacao: 'dentro' }
    return { situacao: (await existeAdmin(banco)) ? 'entrar' : 'criar' }
  })
  app.post<{ Body: { codigo: string; email: string; senha: string } }>(
    '/acesso/criar',
    { ...comLimite, schema: { body: corpoCriar } },
    async (pedido, resposta) => {
      const token = await acesso.criarPrimeiro(pedido.body)
      resposta.setCookie(COOKIE, token, { ...opcoesCookie, maxAge: DIAS_DE_SESSAO * 24 * 60 * 60 })
      return { ok: true }
    },
  )
  app.post<{ Body: { email: string; senha: string } }>(
    '/acesso/entrar',
    { ...comLimite, schema: { body: corpoEntrar } },
    async (pedido, resposta) => {
      const token = await acesso.entrar(pedido.body)
      resposta.setCookie(COOKIE, token, { ...opcoesCookie, maxAge: DIAS_DE_SESSAO * 24 * 60 * 60 })
      return { ok: true }
    },
  )
  app.post('/acesso/sair', async (pedido, resposta) => {
    await acesso.sair(pedido.cookies[COOKIE])
    resposta.clearCookie(COOKIE, opcoesCookie)
    return { ok: true }
  })

  // Rota nova que exige login entra aqui dentro
  await app.register(async (protegido) => {
    protegido.addHook('onRequest', async (pedido) => {
      if (!(await acesso.sessaoValida(pedido.cookies[COOKIE])))
        throw new ErroCliente(401, 'Seu acesso terminou. Atualize a página e entre de novo.')
    })

    protegido.get('/catalogo', () => buscarTudo(banco))
    protegido.post<{ Body: DadosCor }>('/cores', { schema: { body: corpoCor } }, (p) => criarCor(banco, p.body))
    protegido.put<{ Body: DadosCor; Params: { id: string } }>('/cores/:id', { schema: { params, body: corpoCor } }, (p) =>
      mudarCor(banco, p.params.id, p.body),
    )
    protegido.post<{ Body: DadosPeca }>('/produtos', { schema: { body: corpoPeca } }, (p) => criarPeca(banco, p.body))
    protegido.put<{ Body: DadosPeca; Params: { id: string } }>(
      '/produtos/:id',
      { schema: { params, body: corpoPeca } },
      (p) => mudarPeca(banco, p.params.id, p.body),
    )
  })
}
