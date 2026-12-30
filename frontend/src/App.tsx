import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Estrutura } from './componentes/Estrutura'
import { ProvedorCatalogo } from './contextos/Catalogo'
import { ProvedorSacola } from './contextos/Sacola'
import { Finalizar } from './paginas/Finalizar'
import { Inicio } from './paginas/Inicio'
import { Loja } from './paginas/Loja'
import { Marca } from './paginas/Marca'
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
          element={
            <ProvedorCatalogo>
              <ProvedorSacola>
                <Estrutura />
              </ProvedorSacola>
            </ProvedorCatalogo>
          }
        >
          <Route path="/" element={<Inicio />} />
          <Route path="/loja" element={<Loja />} />
          <Route path="/marca" element={<Marca />} />
          <Route path="/produto/:id" element={<PaginaProduto />} />
          <Route path="/sacola" element={<PaginaSacola />} />
          <Route path="/finalizar" element={<Finalizar />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </>
  )
}
