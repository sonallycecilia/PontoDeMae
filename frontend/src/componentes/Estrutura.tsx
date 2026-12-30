import { Outlet, useLocation } from 'react-router-dom'
import { Rodape } from './Rodape'
import { Topo } from './Topo'

/** Topo e rodapé de todas as páginas da loja. A página aberta entra no lugar de `Outlet`. */
export function Estrutura() {
  const { pathname } = useLocation()
  return (
    <>
      <Topo />
      {pathname !== '/' && <div className="corrente" />}
      <Outlet />
      <Rodape />
    </>
  )
}
