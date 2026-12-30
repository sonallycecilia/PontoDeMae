import type { ItemSacola } from '../contextos/Sacola'

export type FormaPagamento = 'pix' | 'cartao'

export interface Pedido {
  itens: ItemSacola[]
  cliente: { nome: string; email: string; whatsapp: string }
  entrega: { cep: string; rua: string; complemento: string; cidade: string; estado: string }
  pagamento: FormaPagamento
}

/** Erro com texto que pode ser mostrado ao cliente. */
export class ErroPedido extends Error {}

/**
 * Ponto de ligação com o backend.
 *
 * Ainda não envia nada: enquanto não houver backend e pagamento, rejeita o
 * pedido para que ninguém ache que comprou. Troque o corpo por uma chamada à
 * sua API, que deve recalcular preços e frete no servidor e criar a cobrança
 * no provedor de pagamento. Nunca receba dados de cartão aqui.
 */
export async function enviarPedido(_pedido: Pedido): Promise<void> {
  throw new ErroPedido('A loja ainda não está recebendo pedidos por aqui. Fale com a gente pelos contatos no fim da página.')
}
