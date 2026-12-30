import { and, asc, eq } from 'drizzle-orm'
import type { Banco } from '../../banco/conexao.ts'
import * as t from '../../banco/tabelas.ts'

/** Categorias e peças à venda, na ordem em que aparecem na loja, só com as cores disponíveis. */
export async function buscarCatalogo(banco: Banco) {
  const [categorias, produtos, cores] = await Promise.all([
    banco.select({ id: t.categorias.id, nome: t.categorias.nome }).from(t.categorias).orderBy(asc(t.categorias.ordem)),
    banco.select().from(t.produtos).where(eq(t.produtos.ativo, true)).orderBy(asc(t.produtos.ordem)),
    banco
      .select({ produtoId: t.produtoCores.produtoId, id: t.cores.id, nome: t.cores.nome, hex: t.cores.hex })
      .from(t.produtoCores)
      .innerJoin(t.cores, and(eq(t.cores.id, t.produtoCores.corId), eq(t.cores.disponivel, true)))
      .orderBy(asc(t.produtoCores.ordem)),
  ])
  const coresPorPeca = Map.groupBy(cores, (c) => c.produtoId)

  return {
    categorias,
    // Campos escolhidos um a um: coluna nova no banco não vaza para o site sem querer
    produtos: produtos.map((p) => ({
      id: p.id,
      nome: p.nome,
      categoria: p.categoriaId,
      precoCentavos: p.precoCentavos,
      descricao: p.descricao,
      cores: (coresPorPeca.get(p.id) ?? []).map(({ id, nome, hex }) => ({ id, nome, hex })),
      ilustracao: p.ilustracao,
      fotos: p.fotos,
      fundo: p.fundo,
      destaque: p.destaque,
      detalhes: { tamanho: p.tamanho, material: p.material, prazo: p.prazo, cuidados: p.cuidados },
    })),
  }
}
