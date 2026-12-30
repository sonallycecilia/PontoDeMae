import { Link } from 'react-router-dom'
import { ImagemProduto } from '../componentes/ImagemProduto'
import { Quantidade } from '../componentes/Quantidade'
import { Resumo } from '../componentes/Resumo'
import { useCatalogo } from '../contextos/Catalogo'
import { useSacola } from '../contextos/Sacola'
import { formatarPreco } from '../formatar'

export function PaginaSacola() {
  const { buscarProduto } = useCatalogo()
  const { itens, mudarQuantidade, remover } = useSacola()
  const vazia = itens.length === 0

  return (
    <main className="bloco">
      <title>Sacola, ponto.demae</title>
      <h1 className="titulo-1">Sua sacola</h1>
      <div className="duas-colunas">
        <div className="coluna-maior">
          {vazia && <p className="aviso-vazio">Sua sacola está vazia. Que tal escolher uma peça?</p>}
          {itens.map(({ produtoId, cor, quantidade }) => {
            const produto = buscarProduto(produtoId)
            if (!produto) return null
            return (
              <article key={`${produtoId}-${cor}`} className="linha-sacola">
                <ImagemProduto produto={produto} />
                <div className="linha-sacola-texto">
                  <h2>
                    <Link to={`/produto/${produtoId}`}>{produto.nome}</Link>
                  </h2>
                  <p>{produto.cores.find((c) => c.id === cor)?.nome}</p>
                  <button type="button" className="link" onClick={() => remover(produtoId, cor)}>
                    Tirar da sacola
                  </button>
                </div>
                <Quantidade
                  valor={quantidade}
                  aoMudar={(q) => mudarQuantidade(produtoId, cor, q)}
                  de={produto.nome}
                />
                <p className="linha-sacola-preco">
                  {formatarPreco(produto.precoCentavos === null ? null : produto.precoCentavos * quantidade)}
                </p>
              </article>
            )
          })}
          <Link to="/loja" className="link">
            {vazia ? 'Ver as peças' : 'Continuar comprando'}
          </Link>
        </div>
        {!vazia && (
          <Resumo>
            <Link to="/finalizar" className="botao">
              Finalizar compra
            </Link>
          </Resumo>
        )}
      </div>
    </main>
  )
}
