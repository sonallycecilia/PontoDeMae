import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Tema = 'claro' | 'escuro'
const CHAVE = 'ponto-demae:tema' // a mesma chave é lida no index.html

const Contexto = createContext<{ tema: Tema; alternar: () => void } | null>(null)

export function ProvedorTema({ children }: { children: ReactNode }) {
  // O index.html já escolheu o tema inicial (salvo ou do sistema)
  const [tema, setTema] = useState<Tema>(() =>
    document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro',
  )

  useEffect(() => {
    document.documentElement.dataset.tema = tema
  }, [tema])

  const alternar = () => {
    const novo: Tema = tema === 'claro' ? 'escuro' : 'claro'
    setTema(novo)
    // Só grava quando a pessoa escolhe; sem escolha, a loja segue o sistema
    try {
      localStorage.setItem(CHAVE, novo)
    } catch {
      // sem armazenamento: o tema vale só nesta visita
    }
  }

  return <Contexto.Provider value={{ tema, alternar }}>{children}</Contexto.Provider>
}

export function useTema() {
  const valor = useContext(Contexto)
  if (!valor) throw new Error('useTema precisa estar dentro de ProvedorTema')
  return valor
}
