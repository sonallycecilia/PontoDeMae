import { catalogo } from '../catalogo.ts'
import { criarApp } from './app.ts'
import { conectar } from './banco/conexao.ts'
import { config } from './config.ts'
import { existeAdmin, gerarCodigo } from './modulos/admin/acesso.ts'
import { semearCatalogo } from './modulos/catalogo/semear.ts'

const { banco, fechar } = await conectar(config.urlBanco, config.pastaBanco)
await semearCatalogo(banco, catalogo)
const codigoInicial = (await existeAdmin(banco)) ? null : gerarCodigo()

const app = await criarApp({
  banco,
  origensSite: config.origensSite,
  codigoInicial,
  cookieSeguro: config.producao,
  proxyConfiavel: config.proxyConfiavel,
  logger: { level: 'warn' },
})
app.addHook('onClose', fechar)
await app.listen({ host: config.host, port: config.porta })
console.log(`API no ar em http://${config.host}:${config.porta} (banco ${config.urlBanco ? 'PostgreSQL' : 'local'})`)
if (codigoInicial) console.log(`\nCrie seu acesso ao painel em /#/admin com o código ${codigoInicial}\n`)

for (const sinal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(sinal, () => void app.close().then(() => process.exit(0)))
}
