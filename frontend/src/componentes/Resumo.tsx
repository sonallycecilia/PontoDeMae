import type { ReactNode } from 'react'
import { useSacola } from '../contextos/Sacola'
import { formatarPreco } from '../formatar'

export function Resumo({ children }: { children: ReactNode }) {
  const { subtotal } = useSacola()
  return (
    <aside className="resumo" aria-label="Resumo do pedido">
      <h2>Resumo</h2>
      <p>
        <span>Peças</span>
        <span>{formatarPreco(subtotal)}</span>
      </p>
      <p>
        <span>Entrega</span>
        <span>A calcular</span>
      </p>
      <p className="resumo-total">
        <span>Total sem entrega</span>
        <span>{subtotal === null ? 'A definir' : formatarPreco(subtotal)}</span>
      </p>
      {children}
    </aside>
  )
}
