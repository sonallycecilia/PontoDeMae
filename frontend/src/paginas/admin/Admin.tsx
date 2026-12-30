import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { buscarPainel, mensagemDe, sair, verAcesso, type CatalogoPainel, type Situacao } from '../../servicos/admin'
import { Acesso } from './Acesso'
import { EditarPeca } from './EditarPeca'
import { ListaCores } from './ListaCores'
import { ListaPecas } from './ListaPecas'

/** Painel da dona da loja, em /#/admin. */
export function Admin() {
  const [situacao, setSituacao] = useState<Situacao | null>(null)
  const [catalogo, setCatalogo] = useState<CatalogoPainel | null>(null)
  const [erro, setErro] = useState('')

  const recarregar = useCallback(async () => setCatalogo(await buscarPainel()), [])

  const abrir = useCallback(async () => {
    setErro('')
    try {
      const { situacao } = await verAcesso()
      if (situacao === 'dentro') await recarregar()
      setSituacao(situacao)
    } catch (e) {
      setErro(mensagemDe(e))
    }
  }, [recarregar])

  useEffect(() => void abrir(), [abrir])

  const terminar = async () => {
    setErro('')
    try {
      await sair()
      setCatalogo(null)
      setSituacao('entrar')
    } catch (e) {
      setErro(mensagemDe(e))
    }
  }

  if (!situacao)
    return (
      <main className="bloco">
        <div className="mensagem">
          {erro ? (
            <>
              <h1 className="titulo-1">O painel não abriu</h1>
              <p role="alert">{erro}</p>
              <button type="button" className="botao" onClick={() => void abrir()}>
                Tentar de novo
              </button>
            </>
          ) : (
            <p role="status">Abrindo o painel…</p>
          )}
        </div>
      </main>
    )

  if (situacao !== 'dentro' || !catalogo)
    return <Acesso primeiro={situacao === 'criar'} aoEntrar={abrir} />

  return (
    <>
      <header className="topo">
        <span className="marca">Painel da loja</span>
        <nav className="topo-menu" aria-label="Painel">
          <NavLink to="/admin" end>
            Peças
          </NavLink>
          <NavLink to="/admin/cores">Cores</NavLink>
          <Link to="/">Ver a loja</Link>
        </nav>
        <button type="button" className="link painel-sair" onClick={() => void terminar()}>
          Sair
        </button>
      </header>
      <div className="corrente" />
      {erro && (
        <p role="alert" className="erro painel-erro">
          {erro}
        </p>
      )}
      <Routes>
        <Route index element={<ListaPecas catalogo={catalogo} />} />
        <Route path="pecas/:id" element={<EditarPeca catalogo={catalogo} recarregar={recarregar} />} />
        <Route path="cores" element={<ListaCores cores={catalogo.cores} recarregar={recarregar} />} />
        <Route path="*" element={<ListaPecas catalogo={catalogo} />} />
      </Routes>
    </>
  )
}
