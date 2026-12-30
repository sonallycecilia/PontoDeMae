import { useSearchParams } from 'react-router-dom'
import { CartaoProduto } from '../componentes/CartaoProduto'
import { useCatalogo } from '../contextos/Catalogo'

export function Loja() {
  const { categorias, produtos } = useCatalogo()
  // A categoria fica no endereço, para dar para compartilhar o link
  const [parametros, setParametros] = useSearchParams()
  const atual = categorias.find((c) => c.id === parametros.get('categoria'))
  const visiveis = atual ? produtos.filter((p) => p.categoria === atual.id) : produtos

  const filtro = (id: string | null, nome: string) => {
    const ativo = id === (atual?.id ?? null)
    return (
      <button
        key={nome}
        type="button"
        className="filtro"
        aria-pressed={ativo}
        onClick={() =>
          setParametros(id ? { categoria: id } : {}, { replace: true, state: { manterRolagem: true } })
        }
      >
        {nome}
      </button>
    )
  }

  return (
    <main className="bloco">
      <title>Loja, ponto.demae</title>
      <div className="loja-topo">
        <h1 className="titulo-1">{atual?.nome ?? 'Todas as peças'}</h1>
        <div className="filtros" role="group" aria-label="Filtrar por categoria">
          {filtro(null, 'Tudo')}
          {categorias.map((c) => filtro(c.id, c.nome))}
        </div>
      </div>
      {visiveis.length > 0 ? (
        <div className="grade">
          {visiveis.map((p) => (
            <CartaoProduto key={p.id} produto={p} />
          ))}
        </div>
      ) : (
        <p>Nenhuma peça nesta categoria por enquanto.</p>
      )}
    </main>
  )
}
