import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Produto } from '../servicos/catalogo'
import { useCatalogo } from './Catalogo'

export interface ItemSacola {
  produtoId: string
  /** id da cor */
  cor: string
  quantidade: number
}

interface ValorSacola {
  itens: ItemSacola[]
  quantidadeTotal: number
  /** Em centavos; null quando alguma peça está sem preço definido */
  subtotal: number | null
  adicionar: (item: ItemSacola) => void
  mudarQuantidade: (produtoId: string, cor: string, quantidade: number) => void
  remover: (produtoId: string, cor: string) => void
  esvaziar: () => void
}

const CHAVE = 'ponto-demae:sacola'
const Contexto = createContext<ValorSacola | null>(null)

const mesmo = (item: ItemSacola, produtoId: string, cor: string) =>
  item.produtoId === produtoId && item.cor === cor

function carregar(produtos: Produto[]): ItemSacola[] {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    if (!Array.isArray(salvo)) return []
    // Descarta peças e cores que saíram do catálogo desde a última visita
    return salvo.filter(
      (i): i is ItemSacola =>
        !!produtos.find((p) => p.id === i?.produtoId)?.cores.some((c) => c.id === i.cor) &&
        Number.isInteger(i.quantidade) &&
        i.quantidade > 0,
    )
  } catch {
    return []
  }
}

export function ProvedorSacola({ children }: { children: ReactNode }) {
  const { produtos, buscarProduto } = useCatalogo()
  const [itens, setItens] = useState(() => carregar(produtos))

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens))
    } catch {
      // sem armazenamento: a sacola vale só nesta visita
    }
  }, [itens])

  const subtotal = itens.reduce<number | null>((soma, item) => {
    const preco = buscarProduto(item.produtoId)?.precoCentavos ?? null
    return soma === null || preco === null ? null : soma + preco * item.quantidade
  }, 0)

  const valor: ValorSacola = {
    itens,
    subtotal,
    quantidadeTotal: itens.reduce((soma, item) => soma + item.quantidade, 0),
    adicionar: (novo) =>
      setItens((atual) =>
        atual.some((i) => mesmo(i, novo.produtoId, novo.cor))
          ? atual.map((i) =>
              mesmo(i, novo.produtoId, novo.cor) ? { ...i, quantidade: i.quantidade + novo.quantidade } : i,
            )
          : [...atual, novo],
      ),
    mudarQuantidade: (id, cor, quantidade) =>
      setItens((atual) => atual.map((i) => (mesmo(i, id, cor) ? { ...i, quantidade: Math.max(1, quantidade) } : i))),
    remover: (id, cor) => setItens((atual) => atual.filter((i) => !mesmo(i, id, cor))),
    esvaziar: () => setItens([]),
  }

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSacola() {
  const valor = useContext(Contexto)
  if (!valor) throw new Error('useSacola precisa estar dentro de ProvedorSacola')
  return valor
}
