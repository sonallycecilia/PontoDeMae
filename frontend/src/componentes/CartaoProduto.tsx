import { Link } from 'react-router-dom'
import { formatarPreco } from '../formatar'
import type { Produto } from '../servicos/catalogo'
import { ImagemProduto } from './ImagemProduto'

export function CartaoProduto({ produto }: { produto: Produto }) {
  return (
    <Link to={`/produto/${produto.id}`} className="cartao">
      <ImagemProduto produto={produto} />
      <span className="cartao-nome">{produto.nome}</span>
      <span className="cartao-preco">{formatarPreco(produto.precoCentavos)}</span>
    </Link>
  )
}
