import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { Campo } from '../componentes/Campo'
import { Mensagem } from '../componentes/Mensagem'
import { Resumo } from '../componentes/Resumo'
import { useSacola } from '../contextos/Sacola'
import { enviarPedido, ErroPedido, type FormaPagamento } from '../servicos/pedidos'

const formas: { id: FormaPagamento; nome: string; texto: string; botao: string }[] = [
  { id: 'pix', nome: 'Pix', texto: 'O código aparece depois de confirmar.', botao: 'Confirmar e gerar Pix' },
  {
    id: 'cartao',
    nome: 'Cartão de crédito',
    texto: 'Você digita os dados na página segura de pagamento.',
    botao: 'Ir para o pagamento',
  },
]

export function Finalizar() {
  const { itens, esvaziar } = useSacola()
  const [forma, setForma] = useState<FormaPagamento>('pix')
  const [situacao, setSituacao] = useState<'aberto' | 'enviando' | 'feito'>('aberto')
  const [erro, setErro] = useState('')

  if (situacao === 'feito')
    return (
      <Mensagem
        aba="Pedido recebido"
        titulo="Pedido recebido. Obrigada!"
        link={{ para: '/', texto: 'Voltar ao início' }}
      >
        Assim que o pagamento for confirmado, você recebe um e-mail com o prazo e o acompanhamento da entrega.
      </Mensagem>
    )

  if (itens.length === 0) return <Navigate to="/sacola" replace />

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '').trim()
    setErro('')
    setSituacao('enviando')
    try {
      await enviarPedido({
        itens,
        cliente: { nome: campo('nome'), email: campo('email'), whatsapp: campo('whatsapp') },
        entrega: {
          cep: campo('cep'),
          rua: campo('rua'),
          complemento: campo('complemento'),
          cidade: campo('cidade'),
          estado: campo('estado').toUpperCase(),
        },
        pagamento: forma,
      })
      setSituacao('feito')
      esvaziar()
    } catch (e) {
      setErro(e instanceof ErroPedido ? e.message : 'Não foi possível enviar o pedido. Tente de novo em instantes.')
      setSituacao('aberto')
    }
  }

  return (
    <main className="bloco">
      <title>Finalizar compra, ponto.demae</title>
      <h1 className="titulo-1">Finalizar compra</h1>
      <form className="duas-colunas" onSubmit={enviar}>
        <div className="coluna-maior formulario">
          <fieldset>
            <legend>Seus dados</legend>
            <div className="campos">
              <Campo rotulo="Nome completo" name="nome" autoComplete="name" required />
              <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" base={260} required />
              <Campo rotulo="WhatsApp" name="whatsapp" type="tel" autoComplete="tel" base={260} required />
            </div>
          </fieldset>
          <fieldset>
            <legend>Entrega</legend>
            <div className="campos">
              <Campo
                rotulo="CEP"
                name="cep"
                autoComplete="postal-code"
                inputMode="numeric"
                pattern="\d{5}-?\d{3}"
                title="8 números, por exemplo 58400-000"
                base={160}
                required
              />
              <Campo rotulo="Rua e número" name="rua" autoComplete="address-line1" base={300} peso={3} required />
              <Campo rotulo="Complemento" name="complemento" autoComplete="address-line2" base={200} />
              <Campo rotulo="Cidade" name="cidade" autoComplete="address-level2" base={200} peso={2} required />
              <Campo
                rotulo="Estado"
                name="estado"
                autoComplete="address-level1"
                pattern="[A-Za-z]{2}"
                maxLength={2}
                title="Sigla com 2 letras, por exemplo PB"
                base={110}
                required
              />
            </div>
          </fieldset>
          <fieldset>
            <legend>Pagamento</legend>
            <div className="campos">
              {formas.map((f) => (
                <label key={f.id} className="opcao">
                  <input
                    type="radio"
                    name="pagamento"
                    value={f.id}
                    checked={forma === f.id}
                    onChange={() => setForma(f.id)}
                  />
                  <span>
                    <strong>{f.nome}</strong>
                    {f.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <Resumo>
          <button type="submit" className="botao" disabled={situacao === 'enviando'}>
            {situacao === 'enviando' ? 'Enviando' : formas.find((f) => f.id === forma)?.botao}
          </button>
          {erro && (
            <p role="alert" className="erro">
              {erro}
            </p>
          )}
        </Resumo>
      </form>
    </main>
  )
}
