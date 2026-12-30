const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarPreco = (centavos: number | null) =>
  centavos === null ? 'Preço a definir' : moeda.format(centavos / 100)

/** "89,90" vira 8990. Vazio vira null; o que não for preço vira undefined. */
export function lerPreco(texto: string): number | null | undefined {
  const limpo = texto.replace(/R\$|\s/g, '')
  if (!limpo) return null
  // Com vírgula, ou no formato 1.200, o ponto separa milhar
  const milhar = limpo.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(limpo)
  const numero = milhar ? limpo.replaceAll('.', '').replace(',', '.') : limpo
  if (!/^\d+(\.\d{1,2})?$/.test(numero)) return undefined
  return Math.round(Number(numero) * 100) || undefined
}
