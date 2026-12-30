import type { Cor } from '../servicos/catalogo'

interface Props {
  opcoes: Cor[]
  valor: Cor
  aoMudar: (cor: Cor) => void
}

export function SeletorCor({ opcoes, valor, aoMudar }: Props) {
  return (
    <div>
      <p>
        <strong>Cor:</strong> {valor.nome}
      </p>
      <div className="cores" role="group" aria-label="Escolher a cor">
        {opcoes.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-label={c.nome}
            aria-pressed={c.id === valor.id}
            style={{ background: c.hex }}
            onClick={() => aoMudar(c)}
          />
        ))}
      </div>
    </div>
  )
}
