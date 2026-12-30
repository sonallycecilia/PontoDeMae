export interface Categoria {
  id: string
  nome: string
}

export interface Cor {
  id: string
  nome: string
  hex: string
}

export interface Produto {
  id: string
  nome: string
  /** id da categoria */
  categoria: string
  /** null enquanto o preço não estiver definido */
  precoCentavos: number | null
  descricao: string
  cores: Cor[]
  /** Desenho mostrado enquanto não há foto (pasta public/produtos). */
  ilustracao: string
  /** Fotos em public/produtos. A primeira é a capa. */
  fotos: string[]
  /** Cor de fundo do cartão. */
  fundo: 'areia' | 'rose' | 'rosa'
  /** Aparece na página inicial. */
  destaque: boolean
  detalhes: { tamanho: string; material: string; prazo: string; cuidados: string }
}

export interface Catalogo {
  categorias: Categoria[]
  produtos: Produto[]
}

export async function buscarCatalogo(cancelar: AbortSignal): Promise<Catalogo> {
  const resposta = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/catalogo`, {
    signal: AbortSignal.any([cancelar, AbortSignal.timeout(20_000)]),
  })
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status}`)
  return resposta.json()
}
