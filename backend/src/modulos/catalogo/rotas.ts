import type { FastifyInstance } from 'fastify'
import type { Banco } from '../../banco/conexao.ts'
import { buscarCatalogo } from './consultas.ts'

export function rotasCatalogo(app: FastifyInstance, banco: Banco) {
  app.get('/api/catalogo', () => buscarCatalogo(banco))
}
