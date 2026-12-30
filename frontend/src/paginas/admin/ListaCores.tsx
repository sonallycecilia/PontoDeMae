import { useState, type FormEvent } from 'react'
import { Campo } from '../../componentes/Campo'
import { mensagemDe, salvarCor, type CorPainel, type DadosCor } from '../../servicos/admin'

interface Props {
  cores: CorPainel[]
  recarregar: () => Promise<void>
}

export function ListaCores({ cores, recarregar }: Props) {
  const [editando, setEditando] = useState<CorPainel | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  const salvar = async (id: string | null, dados: DadosCor) => {
    setErro('')
    setSalvando(true)
    let deuCerto = true
    try {
      await salvarCor(id, dados)
      await recarregar()
    } catch (e) {
      setErro(mensagemDe(e))
      deuCerto = false
    }
    setSalvando(false)
    return deuCerto
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const dados = new FormData(formulario)
    const deuCerto = await salvar(editando?.id ?? null, {
      nome: String(dados.get('nome')).trim(),
      hex: String(dados.get('hex')),
      disponivel: editando?.disponivel ?? true,
    })
    if (!deuCerto) return
    setEditando(null)
    formulario.reset()
  }

  return (
    <main className="bloco">
      <title>Cores no painel, ponto.demae</title>
      <h1 className="titulo-1">Cores</h1>
      <p>Acabou o fio? Desmarque a cor e ela some de todas as peças da loja. Marque de novo quando chegar mais.</p>
      <div className="campos">
        {cores.map((cor) => (
          <div key={cor.id} className="cor-painel">
            <label className="opcao">
              <input
                type="checkbox"
                checked={cor.disponivel}
                disabled={salvando}
                onChange={() => void salvar(cor.id, { nome: cor.nome, hex: cor.hex, disponivel: !cor.disponivel })}
              />
              <span className="amostra" style={{ background: cor.hex }} />
              <span>
                <strong>{cor.nome}</strong>
                {cor.disponivel ? 'Tem fio' : 'Sem fio agora'}
              </span>
            </label>
            <button type="button" className="link" aria-label={`Mudar ${cor.nome}`} onClick={() => setEditando(cor)}>
              Mudar
            </button>
          </div>
        ))}
      </div>
      {erro && (
        <p role="alert" className="erro">
          {erro}
        </p>
      )}
      {/* key: ao trocar de cor, os campos voltam aos valores dela */}
      <form key={editando?.id ?? 'nova'} className="formulario painel-estreito" onSubmit={enviar}>
        <fieldset>
          <legend>{editando ? `Mudar ${editando.nome}` : 'Nova cor'}</legend>
          <div className="campos">
            <Campo
              rotulo="Nome"
              name="nome"
              maxLength={40}
              pattern=".*\S.*"
              title="Escreva o nome da cor"
              defaultValue={editando?.nome}
              autoFocus={!!editando}
              base={240}
              peso={3}
              required
            />
            <Campo rotulo="Tom" name="hex" type="color" defaultValue={editando?.hex ?? '#b84a32'} base={100} />
          </div>
          <div className="painel-acoes">
            <button type="submit" className="botao" disabled={salvando}>
              {editando ? 'Salvar cor' : 'Adicionar cor'}
            </button>
            {editando && (
              <button type="button" className="link" onClick={() => setEditando(null)}>
                Cancelar
              </button>
            )}
          </div>
        </fieldset>
      </form>
    </main>
  )
}
