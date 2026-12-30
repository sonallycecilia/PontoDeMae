import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Galeria } from '../componentes/Galeria'
import { Quantidade } from '../componentes/Quantidade'
import { SeletorCor } from '../componentes/SeletorCor'
import { useCatalogo } from '../contextos/Catalogo'
import { useSacola } from '../contextos/Sacola'
import { formatarPreco } from '../formatar'
import type { Produto } from '../servicos/catalogo'
import { NaoEncontrada } from './NaoEncontrada'

export function PaginaProduto() {
  const { id } = useParams()
  const { buscarProduto } = useCatalogo()
  const produto = buscarProduto(id)
  // key: ao trocar de peça, cor, foto e quantidade voltam ao início
  return produto ? <Detalhe key={produto.id} produto={produto} /> : <NaoEncontrada />
}

function Detalhe({ produto }: { produto: Produto }) {
  // Sem cor quando acabou o fio de todas
  const [cor, setCor] = useState(produto.cores.at(0))
  const [quantidade, setQuantidade] = useState(1)
  const { adicionar } = useSacola()
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const { tamanho, material, prazo, cuidados } = produto.detalhes

  const colocarNaSacola = () => {
    if (!cor) return
    adicionar({ produtoId: produto.id, cor: cor.id, quantidade })
    navegar('/sacola')
  }

  return (
    <main className="bloco produto">
      <title>{`${produto.nome}, ponto.demae`}</title>
      <Link to="/loja" className="link">
        Voltar para a loja
      </Link>
      <div className="produto-colunas">
        <Galeria produto={produto} />

        <div className="produto-info">
          <div>
            <h1 className="titulo-1">{produto.nome}</h1>
            <p className="produto-preco">{formatarPreco(produto.precoCentavos)}</p>
          </div>
          <p className="produto-descricao">{produto.descricao}</p>

          {cor ? (
            <>
              <SeletorCor opcoes={produto.cores} valor={cor} aoMudar={setCor} />
              <div className="produto-acoes">
                <Quantidade valor={quantidade} aoMudar={setQuantidade} de={produto.nome} />
                <button type="button" className="botao" onClick={colocarNaSacola}>
                  Colocar na sacola
                </button>
              </div>
            </>
          ) : (
            <p>
              <strong>Estamos sem fio para esta peça agora.</strong> Fale com a gente para saber quando volta.
            </p>
          )}

          <dl>
            <div>
              <dt>Tamanho</dt>
              <dd>{tamanho}</dd>
            </div>
            <div>
              <dt>Material</dt>
              <dd>{material}</dd>
            </div>
            <div>
              <dt>Prazo</dt>
              <dd>{prazo}</dd>
            </div>
            <div>
              <dt>Cuidados</dt>
              <dd>{cuidados}</dd>
            </div>
          </dl>

          <p>
            Quer em outra cor ou tamanho?{' '}
            <Link to={pathname} replace state={{ secao: 'contato' }} className="link">
              Fale com a gente
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
