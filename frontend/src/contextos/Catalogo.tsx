import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Rodape } from '../componentes/Rodape'
import { buscarCatalogo, type Catalogo } from '../servicos/catalogo'

const Contexto = createContext<Catalogo | null>(null)

/** Busca as peças na API e só mostra a loja quando elas chegam. */
export function ProvedorCatalogo({ children }: { children: ReactNode }) {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controle = new AbortController()
    buscarCatalogo(controle.signal).then(setCatalogo, () => {
      if (!controle.signal.aborted) setFalhou(true)
    })
    return () => controle.abort()
  }, [tentativa])

  if (catalogo) return <Contexto.Provider value={catalogo}>{children}</Contexto.Provider>

  // O rodapé fica, para o cliente ainda achar os contatos
  return (
    <>
      <main className="bloco">
        <div className="mensagem">
          {falhou ? (
            <>
              <h1 className="titulo-1">Não conseguimos abrir a loja</h1>
              <p role="alert">As peças não carregaram. Tente de novo em instantes.</p>
              <button
                type="button"
                className="botao"
                onClick={() => {
                  setFalhou(false)
                  setTentativa((t) => t + 1)
                }}
              >
                Tentar de novo
              </button>
            </>
          ) : (
            <p role="status">Buscando as peças…</p>
          )}
        </div>
      </main>
      <Rodape />
    </>
  )
}

export function useCatalogo() {
  const catalogo = useContext(Contexto)
  if (!catalogo) throw new Error('useCatalogo precisa estar dentro de ProvedorCatalogo')
  return {
    ...catalogo,
    buscarProduto: (id: string | undefined) => catalogo.produtos.find((p) => p.id === id),
  }
}
