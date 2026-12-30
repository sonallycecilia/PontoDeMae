import { Link } from 'react-router-dom'
import manta from '../assets/manta.svg'
import toalhinha from '../assets/toalhinha.svg'
import { CartaoProduto } from '../componentes/CartaoProduto'
import { useCatalogo } from '../contextos/Catalogo'

export function Inicio() {
  const { categorias, produtos } = useCatalogo()
  return (
    <main>
      <title>ponto.demae, crochê feito à mão</title>
      <section className="abertura">
        <div className="abertura-texto">
          <h1>Crochê com ponto de mãe</h1>
          <p>Peças únicas feitas à mão, uma de cada vez, para vestir, presentear e deixar a casa com cara de casa.</p>
          <Link to="/loja" className="botao botao-claro">
            Ver as peças
          </Link>
        </div>
        <div className="abertura-arte">
          <img src={toalhinha} alt="" />
        </div>
      </section>

      <section className="bloco">
        <div className="bloco-titulo">
          <h2 className="titulo-2">O que sai da agulha:</h2>
          <Link to="/loja" className="link">
            Ver a loja completa
          </Link>
        </div>
        <div className="grade">
          {produtos
            .filter((p) => p.destaque)
            .map((p) => (
              <CartaoProduto key={p.id} produto={p} />
            ))}
        </div>
      </section>

      <div className="corrente" />

      <nav className="categorias" aria-label="Categorias">
        {categorias.map((c) => (
          <Link key={c.id} to={`/loja?categoria=${c.id}`}>
            {c.nome}
          </Link>
        ))}
      </nav>

      <section id="encomenda" className="encomenda">
        <img src={manta} alt="" />
        <div className="encomenda-texto">
          <h2 className="titulo-2">Quer de outra cor? A gente faz.</h2>
          <ol>
            <li>Você conta a peça, o tamanho e as cores.</li>
            <li>A gente combina o valor e o prazo antes de começar.</li>
            <li>Seu crochê é feito do zero e enviado para você.</li>
          </ol>
          <Link to="/" replace state={{ secao: 'contato' }} className="botao">
            Pedir uma encomenda
          </Link>
        </div>
      </section>
    </main>
  )
}
