import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  /** Nome na aba do navegador, sem o "ponto.demae" */
  aba: string
  titulo: string
  children: ReactNode
  link: { para: string; texto: string }
}

/** Página inteira com um aviso e um botão para seguir. */
export function Mensagem({ aba, titulo, children, link }: Props) {
  return (
    <main className="bloco">
      <title>{`${aba}, ponto.demae`}</title>
      <div className="mensagem">
        <h1 className="titulo-1">{titulo}</h1>
        <p>{children}</p>
        <Link to={link.para} className="botao">
          {link.texto}
        </Link>
      </div>
    </main>
  )
}
