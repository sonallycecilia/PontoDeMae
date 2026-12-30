import type { Categoria, Cor, Produto } from './catalogo'

export interface CorPainel extends Cor {
  /** Falso quando acabou o fio */
  disponivel: boolean
}

/** Como a peça é cadastrada: aqui `cores` são ids. */
export interface PecaPainel extends Omit<Produto, 'cores'> {
  cores: string[]
  ativo: boolean
}

export interface CatalogoPainel {
  categorias: Categoria[]
  cores: CorPainel[]
  produtos: PecaPainel[]
}

export type DadosCor = Omit<CorPainel, 'id'>
export type DadosPeca = Omit<PecaPainel, 'id' | 'fotos'>
export type Situacao = 'criar' | 'entrar' | 'dentro'

/** A mensagem pode ser mostrada na tela. */
export class ErroPainel extends Error {}

async function pedir<T>(metodo: 'GET' | 'POST' | 'PUT', caminho: string, corpo?: object): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/admin${caminho}`, {
      method: metodo,
      credentials: 'include',
      signal: AbortSignal.timeout(20_000),
      ...(corpo && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) }),
    })
  } catch {
    throw new ErroPainel('Não deu para falar com o servidor. Confira a internet e tente de novo.')
  }
  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok || !dados) throw new ErroPainel(dados?.erro ?? 'Algo deu errado. Tente de novo em instantes.')
  return dados
}

export const mensagemDe = (erro: unknown) =>
  erro instanceof ErroPainel ? erro.message : 'Algo deu errado. Atualize a página e tente de novo.'

export const verAcesso = () => pedir<{ situacao: Situacao }>('GET', '/acesso')
export const criarAcesso = (dados: { codigo: string; email: string; senha: string }) =>
  pedir('POST', '/acesso/criar', dados)
export const entrar = (dados: { email: string; senha: string }) => pedir('POST', '/acesso/entrar', dados)
export const sair = () => pedir('POST', '/acesso/sair')

export const buscarPainel = () => pedir<CatalogoPainel>('GET', '/catalogo')
/** Sem id, cria. */
export const salvarCor = (id: string | null, dados: DadosCor) =>
  id ? pedir('PUT', `/cores/${id}`, dados) : pedir('POST', '/cores', dados)
export const salvarPeca = (id: string | null, dados: DadosPeca) =>
  id ? pedir('PUT', `/produtos/${id}`, dados) : pedir('POST', '/produtos', dados)
