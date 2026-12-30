import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import { contato } from '../config'

export function Rodape() {
  return (
    <footer id="contato" className="rodape">
      <div className="rodape-dentro">
        <div className="rodape-marca">
          <img src={logo} alt="ponto.demae" width={132} height={132} />
          <p>Feito à mão, ponto por ponto.</p>
        </div>
        <div className="rodape-colunas">
          <nav aria-label="Rodapé">
            <Link to="/loja">Loja</Link>
            <Link to="/" state={{ secao: 'encomenda' }}>
              Sob encomenda
            </Link>
            <Link to="/marca">Conheça a marca</Link>
            <Link to="/sacola">Sacola</Link>
          </nav>
          <div>
            <span>Instagram: {contato.instagram}</span>
            <span>WhatsApp: {contato.whatsapp}</span>
            <span>E-mail: {contato.email}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
