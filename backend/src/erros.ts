/** Erro cuja mensagem pode ser mostrada a quem usa o site. */
export class ErroCliente extends Error {
  statusCode: number
  constructor(statusCode: number, mensagem: string) {
    super(mensagem)
    this.statusCode = statusCode
  }
}
