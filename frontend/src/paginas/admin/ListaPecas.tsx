import { Link, useLocation } from 'react-router-dom'
import { ImagemProduto } from '../../componentes/ImagemProduto'
import { formatarPreco } from '../../formatar'
import type { CatalogoPainel } from '../../servicos/admin'

export function ListaPecas({ catalogo }: { catalogo: CatalogoPainel }) {
  const { state } = useLocation()
  const semFio = new Set(catalogo.cores.filter((c) => !c.disponivel).map((c) => c.id))

  return (
    <main className="bloco">
      <title>Peças no painel, ponto.demae</title>
      <div className="bloco-titulo">
        <h1 className="titulo-1">Peças</h1>
        <Link to="/admin/pecas/nova" className="botao">
          Cadastrar peça
        </Link>
      </div>
      {state?.salva && <p role="status">Pronto, “{state.salva}” foi salva.</p>}
      <div>
        {catalogo.produtos.map((p) => (
          <article key={p.id} className="linha-painel">
            <ImagemProduto produto={p} />
            <div className="linha-painel-texto">
              <h2>{p.nome}</h2>
              <p>
                {catalogo.categorias.find((c) => c.id === p.categoria)?.nome}, {formatarPreco(p.precoCentavos)}
              </p>
              {!p.ativo && <p className="linha-painel-aviso">Escondida da loja</p>}
              {p.cores.every((c) => semFio.has(c)) && <p className="linha-painel-aviso">Sem nenhuma cor disponível</p>}
            </div>
            <Link to={`/admin/pecas/${p.id}`} className="link" aria-label={`Mudar ${p.nome}`}>
              Mudar
            </Link>
          </article>
        ))}
      </div>
    </main>
  )
}
