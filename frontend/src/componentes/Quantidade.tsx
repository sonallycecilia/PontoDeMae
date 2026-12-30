interface Props {
  valor: number
  aoMudar: (valor: number) => void
  /** Nome da peça, lido por leitores de tela */
  de: string
}

export function Quantidade({ valor, aoMudar, de }: Props) {
  return (
    <div className="quantidade" role="group" aria-label={`Quantidade de ${de}`}>
      <button type="button" aria-label="Diminuir" disabled={valor <= 1} onClick={() => aoMudar(valor - 1)}>
        −
      </button>
      <span aria-live="polite">{valor}</span>
      <button type="button" aria-label="Aumentar" onClick={() => aoMudar(valor + 1)}>
        +
      </button>
    </div>
  )
}
