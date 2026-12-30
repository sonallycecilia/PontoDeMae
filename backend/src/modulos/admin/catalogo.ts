import { asc, eq, inArray, max } from 'drizzle-orm'
import type { Banco, Transacao } from '../../banco/conexao.ts'
import * as t from '../../banco/tabelas.ts'
import { ErroCliente } from '../../erros.ts'

export interface DadosCor {
  nome: string
  hex: string
  disponivel: boolean
}

export interface DadosPeca {
  nome: string
  categoria: string
  precoCentavos: number | null
  descricao: string
  cores: string[]
  ilustracao: string
  fundo: 'areia' | 'rose' | 'rosa'
  destaque: boolean
  ativo: boolean
  detalhes: { tamanho: string; material: string; prazo: string; cuidados: string }
}

/** Tudo que está cadastrado, inclusive peças escondidas e cores sem fio. */
export async function buscarTudo(banco: Banco) {
  const [categorias, cores, produtos, ligacoes] = await Promise.all([
    banco.select({ id: t.categorias.id, nome: t.categorias.nome }).from(t.categorias).orderBy(asc(t.categorias.ordem)),
    banco.select().from(t.cores).orderBy(asc(t.cores.nome)),
    banco.select().from(t.produtos).orderBy(asc(t.produtos.ordem)),
    banco.select().from(t.produtoCores).orderBy(asc(t.produtoCores.ordem)),
  ])
  return {
    categorias,
    cores,
    produtos: produtos.map(({ categoriaId, tamanho, material, prazo, cuidados, ordem: _, ...p }) => ({
      ...p,
      categoria: categoriaId,
      detalhes: { tamanho, material, prazo, cuidados },
      cores: ligacoes.filter((l) => l.produtoId === p.id).map((l) => l.corId),
    })),
  }
}

/** "Bolsa de mão" vira "bolsa-de-mao"; se já existir, "bolsa-de-mao-2". */
function idLivre(nome: string, usados: string[]) {
  const base =
    nome
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'item'
  let id = base
  for (let n = 2; usados.includes(id); n++) id = `${base}-${n}`
  return id
}

export async function criarCor(banco: Banco, dados: DadosCor) {
  return banco.transaction(async (tx) => {
    const usados = await tx.select({ id: t.cores.id }).from(t.cores)
    const id = idLivre(dados.nome, usados.map((c) => c.id))
    await tx.insert(t.cores).values({ id, ...dados })
    return { id }
  })
}

export async function mudarCor(banco: Banco, id: string, dados: DadosCor) {
  const mudadas = await banco.update(t.cores).set(dados).where(eq(t.cores.id, id)).returning({ id: t.cores.id })
  if (mudadas.length === 0) throw new ErroCliente(404, 'Essa cor não existe mais.')
  return { id }
}

const paraColunas = ({ categoria, cores: _, detalhes, ...resto }: DadosPeca) => ({
  ...resto,
  ...detalhes,
  categoriaId: categoria,
})

async function conferir(tx: Transacao, dados: DadosPeca) {
  const [categoria] = await tx.select().from(t.categorias).where(eq(t.categorias.id, dados.categoria))
  if (!categoria) throw new ErroCliente(400, 'Escolha uma categoria da lista.')
  const cores = await tx.select({ id: t.cores.id }).from(t.cores).where(inArray(t.cores.id, dados.cores))
  if (cores.length !== dados.cores.length) throw new ErroCliente(400, 'Uma das cores não existe mais.')
}

async function trocarCores(tx: Transacao, produtoId: string, cores: string[]) {
  await tx.delete(t.produtoCores).where(eq(t.produtoCores.produtoId, produtoId))
  await tx.insert(t.produtoCores).values(cores.map((corId, ordem) => ({ produtoId, corId, ordem })))
}

export async function criarPeca(banco: Banco, dados: DadosPeca) {
  return banco.transaction(async (tx) => {
    await conferir(tx, dados)
    const usados = await tx.select({ id: t.produtos.id }).from(t.produtos)
    const [ultima] = await tx.select({ ordem: max(t.produtos.ordem) }).from(t.produtos)
    const id = idLivre(dados.nome, usados.map((p) => p.id))
    await tx.insert(t.produtos).values({ id, ...paraColunas(dados), fotos: [], ordem: (ultima?.ordem ?? -1) + 1 })
    await trocarCores(tx, id, dados.cores)
    return { id }
  })
}

/** O id não muda com o nome, para links e sacolas antigas continuarem valendo. */
export async function mudarPeca(banco: Banco, id: string, dados: DadosPeca) {
  return banco.transaction(async (tx) => {
    await conferir(tx, dados)
    const mudadas = await tx
      .update(t.produtos)
      .set(paraColunas(dados))
      .where(eq(t.produtos.id, id))
      .returning({ id: t.produtos.id })
    if (mudadas.length === 0) throw new ErroCliente(404, 'Essa peça não existe mais.')
    await trocarCores(tx, id, dados.cores)
    return { id }
  })
}
