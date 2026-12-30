import { Link, useLocation } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useSacola } from '../contextos/Sacola'
import { useTema } from '../contextos/Tema'
import { Icone } from './Icone'

export function Topo() {
  const { quantidadeTotal } = useSacola()
  const { tema, alternar } = useTema()
  const { pathname, search } = useLocation()

  return (
    <header className="topo">
      <Link to="/" className="marca">
        <img src={logo} alt="" width={72} height={72} />
        <span>ponto.demae</span>
      </Link>
      <nav className="topo-menu" aria-label="Principal">
        <Link to="/loja">Loja</Link>
        <Link to="/" state={{ secao: 'encomenda' }}>
          Sob encomenda
        </Link>
        <Link to={pathname + search} replace state={{ secao: 'contato' }}>
          Contato
        </Link>
        <Link to="/sacola" className="topo-sacola">
          <Icone nome="sacola" />
          Sacola{quantidadeTotal > 0 && ` (${quantidadeTotal})`}
        </Link>
      </nav>
      <button
        type="button"
        className="botao-tema"
        aria-label={tema === 'claro' ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'}
        onClick={alternar}
      >
        <Icone nome={tema === 'claro' ? 'lua' : 'sol'} />
      </button>
    </header>
  )
}
