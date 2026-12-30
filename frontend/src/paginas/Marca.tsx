import { Link } from 'react-router-dom'
import toalhinha from '../assets/toalhinha.svg'

// Os textos entre colchetes são para a dona da loja preencher
export function Marca() {
  return (
    <main>
      <title>Conheça a marca, ponto.demae</title>
      <section className="bloco historia">
        <div className="historia-texto">
          <h1 className="titulo-1">Conheça a marca</h1>
          <p className="historia-destaque">
            A ponto.demae faz crochê à mão, uma peça de cada vez, para vestir, presentear e deixar a casa com cara de
            casa.
          </p>
          <p>[COMO A MARCA COMEÇOU]</p>
          <p>[QUEM FAZ AS PEÇAS]</p>
          <p>[POR QUE O NOME PONTO DE MÃE]</p>
        </div>
        <div className="historia-arte">
          <img src={toalhinha} alt="" />
        </div>
      </section>

      <section className="jeito">
        <div className="jeito-dentro">
          <h2 className="titulo-2">Como a gente trabalha</h2>
          <dl>
            <div>
              <dt>Tudo à mão</dt>
              <dd>Cada peça é feita ponto por ponto, na agulha de crochê.</dd>
            </div>
            <div>
              <dt>Nas suas cores</dt>
              <dd>Você escolhe a cor do fio entre as que a gente tem disponíveis.</dd>
            </div>
            <div>
              <dt>Do seu jeito</dt>
              <dd>Quer outra cor ou tamanho? A gente combina o valor e o prazo antes de começar.</dd>
            </div>
          </dl>
          <div className="jeito-acoes">
            <Link to="/loja" className="botao">
              Ver as peças
            </Link>
            <Link to="/" state={{ secao: 'encomenda' }} className="link">
              Fazer uma encomenda
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
