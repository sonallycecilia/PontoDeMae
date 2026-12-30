import cors from '@fastify/cors'
import { DrizzleQueryError, sql } from 'drizzle-orm'
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify'
import type { Banco } from './banco/conexao.ts'
import { rotasAdmin } from './modulos/admin/rotas.ts'
import { rotasCatalogo } from './modulos/catalogo/rotas.ts'

interface Opcoes {
  banco: Banco
  origensSite?: string[]
  /** Libera a criação do primeiro acesso ao painel */
  codigoInicial?: string | null
  /** Cookie só por HTTPS */
  cookieSeguro?: boolean
  /** De quem aceitar o endereço do visitante; null: ninguém */
  proxyConfiavel?: string | null
  logger?: FastifyServerOptions['logger']
}

/** Erro de banco traz a consulta com os valores, que podem ser dados pessoais: fica só a causa. */
function paraRegistro(erro: Error) {
  const causa = erro instanceof DrizzleQueryError ? (erro.cause ?? new Error('Falha no banco')) : erro
  return { codigo: 'code' in causa ? causa.code : undefined, pilha: causa.stack }
}

/** Monta a API sem abrir a porta, para os testes usarem a mesma. */
export async function criarApp({
  banco,
  origensSite = [],
  codigoInicial = null,
  cookieSeguro = false,
  proxyConfiavel = null,
  logger = false,
}: Opcoes) {
  const app = Fastify({
    logger,
    trustProxy: proxyConfiavel ?? false,
    // Dado de outro tipo ou campo a mais é recusado, não convertido nem ignorado
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  })

  await app.register(cors, {
    origin: origensSite.length > 0 ? origensSite : false,
    credentials: true,
    methods: ['GET', 'POST', 'PUT'],
  })

  app.setNotFoundHandler((_pedido, resposta) => resposta.code(404).send({ erro: 'Endereço não encontrado.' }))
  app.setErrorHandler((erro: FastifyError, pedido, resposta) => {
    if (erro.validation) return resposta.code(400).send({ erro: 'Confira os campos e tente de novo.' })
    const status = erro.statusCode ?? 500
    if (status < 500) return resposta.code(status).send({ erro: erro.message })
    // O detalhe fica só no registro do servidor
    pedido.log.error(paraRegistro(erro))
    return resposta.code(500).send({ erro: 'Algo deu errado por aqui. Tente de novo em instantes.' })
  })

  app.get('/api/saude', async () => {
    await banco.execute(sql`select 1`)
    return { ok: true }
  })
  rotasCatalogo(app, banco)
  await app.register(rotasAdmin, { prefix: '/api/admin', banco, codigoInicial, cookieSeguro })

  return app
}
