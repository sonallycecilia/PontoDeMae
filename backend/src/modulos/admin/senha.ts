import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'

const opcoes: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }

const derivar = (senha: string, sal: Buffer) =>
  new Promise<Buffer>((resolver, rejeitar) =>
    scrypt(senha.normalize(), sal, 32, opcoes, (erro, chave) => (erro ? rejeitar(erro) : resolver(chave))),
  )

export async function gerarHash(senha: string) {
  const sal = randomBytes(16)
  return `${sal.toString('base64')}:${(await derivar(senha, sal)).toString('base64')}`
}

export async function conferirSenha(senha: string, hash: string) {
  const [sal = '', chave = ''] = hash.split(':')
  const esperada = Buffer.from(chave, 'base64')
  const recebida = await derivar(senha, Buffer.from(sal, 'base64'))
  return esperada.length === recebida.length && timingSafeEqual(esperada, recebida)
}
