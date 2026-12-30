import { useState } from 'react'
import type { Produto } from '../servicos/catalogo'
import { ImagemProduto } from './ImagemProduto'

/** Foto grande da peça, com miniaturas quando há mais de uma. */
export function Galeria({ produto }: { produto: Produto }) {
  const [foto, setFoto] = useState(0)
  return (
    <div className="galeria">
      <ImagemProduto produto={produto} foto={foto} alt={produto.nome} />
      {produto.fotos.length > 1 && (
        <div className="galeria-miniaturas">
          {produto.fotos.map((arquivo, i) => (
            <button
              key={arquivo}
              type="button"
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === foto}
              onClick={() => setFoto(i)}
            >
              <ImagemProduto produto={produto} foto={i} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
