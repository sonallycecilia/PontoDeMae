import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface Comum {
  name: string
  rotulo: string
  /** Largura mínima antes de quebrar a linha; sem ela, ocupa a linha toda */
  base?: number
  peso?: number
}

function Caixa({ rotulo, name, base, peso = 1, children }: Comum & { children: ReactNode }) {
  return (
    <div className="campo" style={{ flex: base ? `${peso} 1 ${base}px` : '1 1 100%' }}>
      <label htmlFor={name}>{rotulo}</label>
      {children}
    </div>
  )
}

/** Campo de formulário com rótulo. Use dentro de `.campos`. */
export function Campo({ rotulo, name, base, peso, ...resto }: Comum & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Caixa {...{ rotulo, name, base, peso }}>
      <input id={name} name={name} {...resto} />
    </Caixa>
  )
}

/** Campo para texto de várias linhas. */
export function CampoLongo({ rotulo, name, base, peso, ...resto }: Comum & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Caixa {...{ rotulo, name, base, peso }}>
      <textarea id={name} name={name} rows={4} {...resto} />
    </Caixa>
  )
}

type ListaProps = Comum &
  SelectHTMLAttributes<HTMLSelectElement> & { opcoes: readonly { id: string; nome: string }[] }

/** Campo para escolher um item de uma lista. */
export function CampoLista({ rotulo, name, base, peso, opcoes, ...resto }: ListaProps) {
  return (
    <Caixa {...{ rotulo, name, base, peso }}>
      <select id={name} name={name} {...resto}>
        {opcoes.map((o) => (
          <option key={o.id} value={o.id}>
            {o.nome}
          </option>
        ))}
      </select>
    </Caixa>
  )
}
