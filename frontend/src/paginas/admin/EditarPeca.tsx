import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Campo, CampoLista, CampoLongo } from '../../componentes/Campo'
import { formatarPreco, lerPreco } from '../../formatar'
import { mensagemDe, salvarPeca, type CatalogoPainel, type DadosPeca, type PecaPainel } from '../../servicos/admin'

/** Arquivos em public/produtos */
const desenhos = [
  { id: 'amigurumi.svg', nome: 'Amigurumi' },
  { id: 'bolsa.svg', nome: 'Bolsa' },
  { id: 'cesto.svg', nome: 'Cestos' },
  { id: 'flor.svg', nome: 'Flor' },
  { id: 'mantinha.svg', nome: 'Mantinha' },
  { id: 'porta-copos.svg', nome: 'Porta-copos' },
  { id: 'sousplat.svg', nome: 'Sousplat' },
  { id: 'touca.svg', nome: 'Touca' },
]
const fundos = [
  { id: 'areia', nome: 'Areia' },
  { id: 'rose', nome: 'Creme' },
  { id: 'rosa', nome: 'Caramelo' },
]

interface Props {
  catalogo: CatalogoPainel
  recarregar: () => Promise<void>
}

export function EditarPeca({ catalogo, recarregar }: Props) {
  const { id } = useParams()
  const peca = catalogo.produtos.find((p) => p.id === id)

  if (!peca && id !== 'nova')
    return (
      <main className="bloco">
        <h1 className="titulo-1">Não achamos essa peça</h1>
        <Link to="/admin" className="link">
          Voltar para as peças
        </Link>
      </main>
    )
  return <Formulario key={id} peca={peca} catalogo={catalogo} recarregar={recarregar} />
}

function Formulario({ peca, catalogo, recarregar }: Props & { peca: PecaPainel | undefined }) {
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const navegar = useNavigate()

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '').trim()
    const precoCentavos = lerPreco(campo('preco'))
    const cores = dados.getAll('cores').map(String)
    if (precoCentavos === undefined) return setErro('Confira o preço. Escreva como 89,90 ou deixe vazio.')
    if (cores.length === 0) return setErro('Escolha pelo menos uma cor.')

    const nova: DadosPeca = {
      nome: campo('nome'),
      categoria: campo('categoria'),
      precoCentavos,
      descricao: campo('descricao'),
      cores,
      ilustracao: campo('ilustracao'),
      fundo: campo('fundo') as DadosPeca['fundo'],
      destaque: dados.has('destaque'),
      ativo: dados.has('ativo'),
      detalhes: {
        tamanho: campo('tamanho'),
        material: campo('material'),
        prazo: campo('prazo'),
        cuidados: campo('cuidados'),
      },
    }
    setErro('')
    setSalvando(true)
    try {
      await salvarPeca(peca?.id ?? null, nova)
      await recarregar()
      navegar('/admin', { state: { salva: nova.nome } })
    } catch (e) {
      setErro(mensagemDe(e))
      setSalvando(false)
    }
  }

  return (
    <main className="bloco painel-estreito">
      <title>{`${peca?.nome ?? 'Nova peça'} no painel, ponto.demae`}</title>
      <Link to="/admin" className="link">
        Voltar para as peças
      </Link>
      <h1 className="titulo-1">{peca?.nome ?? 'Nova peça'}</h1>
      <form className="formulario" onSubmit={enviar}>
        <fieldset>
          <legend>Sobre a peça</legend>
          <div className="campos">
            <Campo rotulo="Nome" name="nome" maxLength={80} defaultValue={peca?.nome} required />
            <CampoLista
              rotulo="Categoria"
              name="categoria"
              opcoes={catalogo.categorias}
              defaultValue={peca?.categoria}
              base={220}
            />
            <Campo
              rotulo="Preço, vazio se ainda não definiu"
              name="preco"
              inputMode="decimal"
              placeholder="89,90"
              defaultValue={peca?.precoCentavos ? formatarPreco(peca.precoCentavos).replace(/^R\$\s*/, '') : ''}
              base={260}
            />
            <CampoLongo rotulo="Descrição" name="descricao" maxLength={1000} defaultValue={peca?.descricao} required />
          </div>
        </fieldset>
        <fieldset>
          <legend>Cores que você faz</legend>
          <div className="campos">
            {catalogo.cores.map((cor) => (
              <label key={cor.id} className="opcao">
                <input
                  type="checkbox"
                  name="cores"
                  value={cor.id}
                  defaultChecked={peca ? peca.cores.includes(cor.id) : true}
                />
                <span className="amostra" style={{ background: cor.hex }} />
                <span>
                  <strong>{cor.nome}</strong>
                  {!cor.disponivel && 'Sem fio agora'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Detalhes</legend>
          <div className="campos">
            <Campo rotulo="Tamanho" name="tamanho" maxLength={200} defaultValue={peca?.detalhes.tamanho} base={260} required />
            <Campo rotulo="Material" name="material" maxLength={200} defaultValue={peca?.detalhes.material} base={260} required />
            <Campo rotulo="Prazo" name="prazo" maxLength={200} defaultValue={peca?.detalhes.prazo} base={260} required />
            <Campo rotulo="Cuidados" name="cuidados" maxLength={200} defaultValue={peca?.detalhes.cuidados} base={260} required />
          </div>
        </fieldset>
        <fieldset>
          <legend>Na loja</legend>
          <div className="campos">
            <CampoLista
              rotulo="Desenho, enquanto não há foto"
              name="ilustracao"
              opcoes={desenhos}
              defaultValue={peca?.ilustracao}
              base={260}
            />
            <CampoLista rotulo="Cor de fundo" name="fundo" opcoes={fundos} defaultValue={peca?.fundo} base={220} />
            <label className="opcao">
              <input type="checkbox" name="ativo" defaultChecked={peca?.ativo ?? true} />
              <span>
                <strong>Mostrar na loja</strong>
                Desmarque para esconder sem apagar.
              </span>
            </label>
            <label className="opcao">
              <input type="checkbox" name="destaque" defaultChecked={peca?.destaque ?? false} />
              <span>
                <strong>Destacar no início</strong>
                Aparece em “Saindo da agulha”.
              </span>
            </label>
          </div>
        </fieldset>
        {erro && (
          <p role="alert" className="erro">
            {erro}
          </p>
        )}
        <div className="painel-acoes">
          <button type="submit" className="botao" disabled={salvando}>
            {salvando ? 'Salvando' : 'Salvar peça'}
          </button>
          <Link to="/admin" className="link">
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  )
}
