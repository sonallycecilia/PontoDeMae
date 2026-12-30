import { fileURLToPath } from 'node:url'

const producao = process.env.NODE_ENV === 'production'
const urlBanco = process.env.DATABASE_URL || null

if (producao && !urlBanco) throw new Error('Defina DATABASE_URL: em produção a API precisa de um PostgreSQL.')

const porta = Number(process.env.PORT || 3333)
if (!Number.isInteger(porta) || porta < 0 || porta > 65535) throw new Error('PORT precisa ser um número de porta.')

/** Endereços de quem está na frente da API, separados por vírgula. */
function lerProxy(texto: string) {
  if (!texto) return null
  // Quantidade de proxies não serve: o Fastify a ignora e todos dividiriam o mesmo limite de tentativas
  if (!/[.:]|local|loopback/.test(texto)) throw new Error('PROXY_CONFIAVEL precisa ser um endereço, como 10.0.0.0/8.')
  return texto
}

export const config = {
  producao,
  /** null: banco local em arquivo */
  urlBanco,
  /** Pasta do banco local */
  pastaBanco: process.env.PASTA_BANCO || fileURLToPath(new URL('../.dados', import.meta.url)),
  host: process.env.HOST || '127.0.0.1',
  porta,
  proxyConfiavel: lerProxy((process.env.PROXY_CONFIAVEL ?? '').trim()),
  origensSite: (process.env.ORIGENS_SITE ?? '')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean),
}
