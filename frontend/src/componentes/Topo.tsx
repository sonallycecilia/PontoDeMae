import { Link, useLocation } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useSacola } from '../contextos/Sacola'
import { Icone } from './Icone'

export function Topo() {
  const { quantidadeTotal } = useSacola()
  const { pathname, search } = useLocation()

  return (
    <header className="topo">
      <Link to="/" className="marca">
        <img src={logo} alt="" width={72} height={72} />
        <span>ponto.demae</span>
      </Link>
      <nav className="topo-menu topo-sobre" aria-label="Sobre a loja">
        <Link to="/marca">A marca</Link>
        <Link to={pathname + search} replace state={{ secao: 'contato' }}>
          Contato
        </Link>
      </nav>
      <nav className="topo-menu" aria-label="Principal">
        <Link to="/loja">Loja</Link>
        <Link to="/" state={{ secao: 'encomenda' }}>
          Sob encomenda
        </Link>
        <Link to="/sacola" className="topo-sacola">
          <Icone nome="sacola" />
          Sacola{quantidadeTotal > 0 && ` (${quantidadeTotal})`}
        </Link>
      </nav>
    </header>
  )
}
