import type { Banco } from '../../banco/conexao.ts'
import * as t from '../../banco/tabelas.ts'

export interface PecaDoArquivo {
  id: string
  nome: string
  categoria: string
  /** Em reais, por exemplo 89.9. Use null enquanto não definir. */
  preco: number | null
  descricao: string
  cores: string[]
  /** Desenho mostrado enquanto não há foto. */
  ilustracao: string
  /** Fotos em frontend/public/produtos. A primeira é a capa. */
  fotos: string[]
  /** Cor de fundo do cartão. */
  fundo: 'areia' | 'rose' | 'rosa'
  /** Aparece na página inicial. */
  destaque: boolean
  detalhes: { tamanho: string; material: string; prazo: string; cuidados: string }
}

export interface CatalogoDoArquivo {
  categorias: { id: string; nome: string }[]
  cores: { id: string; nome: string; hex: string }[]
  produtos: PecaDoArquivo[]
}

const paraCentavos = (peca: PecaDoArquivo) => {
  if (peca.preco === null) return null
  const centavos = Math.round(peca.preco * 100)
  if (!(centavos > 0)) throw new Error(`Preço inválido na peça "${peca.id}": use um valor maior que zero ou null.`)
  return centavos
}

/** Preenche um banco vazio com o catálogo do arquivo. Depois disso, quem manda é o painel. */
export async function semearCatalogo(banco: Banco, catalogo: CatalogoDoArquivo) {
  await banco.transaction(async (tx) => {
    const [existente] = await tx.select({ id: t.categorias.id }).from(t.categorias).limit(1)
    if (existente) return

    await tx.insert(t.categorias).values(catalogo.categorias.map((c, ordem) => ({ ...c, ordem })))
    await tx.insert(t.cores).values(catalogo.cores)
    await tx.insert(t.produtos).values(
      catalogo.produtos.map((peca, ordem) => ({
        id: peca.id,
        nome: peca.nome,
        categoriaId: peca.categoria,
        precoCentavos: paraCentavos(peca),
        descricao: peca.descricao,
        ilustracao: peca.ilustracao,
        fotos: peca.fotos,
        fundo: peca.fundo,
        ...peca.detalhes,
        destaque: peca.destaque,
        ordem,
      })),
    )
    await tx
      .insert(t.produtoCores)
      .values(catalogo.produtos.flatMap((p) => p.cores.map((corId, ordem) => ({ produtoId: p.id, corId, ordem }))))
  })
}
