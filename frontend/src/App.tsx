import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Rodape } from './componentes/Rodape'
import { Topo } from './componentes/Topo'
import { ProvedorCatalogo } from './contextos/Catalogo'
import { ProvedorSacola } from './contextos/Sacola'
import { Finalizar } from './paginas/Finalizar'
import { Inicio } from './paginas/Inicio'
import { Loja } from './paginas/Loja'
import { NaoEncontrada } from './paginas/NaoEncontrada'
import { PaginaProduto } from './paginas/PaginaProduto'
import { PaginaSacola } from './paginas/PaginaSacola'

// Separado, para o cliente não baixar o painel
const Admin = lazy(() => import('./paginas/admin/Admin').then((m) => ({ default: m.Admin })))

/** Ao navegar, vai para o topo ou para a seção pedida em `state.secao`. */
function Rolagem() {
  const { key, state } = useLocation()
  useEffect(() => {
    if (state?.manterRolagem) return
    const secao = state?.secao && document.getElementById(state.secao)
    if (secao) secao.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [key, state])
  return null
}

function Site() {
  const { pathname } = useLocation()
  return (
    <>
      <Topo />
      {pathname !== '/' && <div className="corrente" />}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/loja" element={<Loja />} />
        <Route path="/produto/:id" element={<PaginaProduto />} />
        <Route path="/sacola" element={<PaginaSacola />} />
        <Route path="/finalizar" element={<Finalizar />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
      <Rodape />
    </>
  )
}

export function App() {
  return (
    <>
      <Rolagem />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <Admin />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <ProvedorCatalogo>
              <ProvedorSacola>
                <Site />
              </ProvedorSacola>
            </ProvedorCatalogo>
          }
        />
      </Routes>
    </>
  )
}
