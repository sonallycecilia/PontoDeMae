import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { and, eq, gt, lt } from 'drizzle-orm'
import type { Banco } from '../../banco/conexao.ts'
import { admins, sessoes } from '../../banco/tabelas.ts'
import { ErroCliente } from '../../erros.ts'
import { conferirSenha, gerarHash } from './senha.ts'

export const DIAS_DE_SESSAO = 30

const resumo = (texto: string) => createHash('sha256').update(texto).digest('hex')
const iguais = (a: string, b: string) => timingSafeEqual(Buffer.from(resumo(a)), Buffer.from(resumo(b)))

export const existeAdmin = async (banco: Banco) =>
  (await banco.select({ id: admins.id }).from(admins).limit(1)).length > 0

/** Sem letras e números que se confundem, como O e 0. */
export function gerarCodigo() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 10 }, () => letras[randomInt(letras.length)]).join('')
}

/**
 * O primeiro acesso exige um código que só aparece no terminal da API. Sem isso,
 * quem abrisse o painel antes da dona da loja ficaria com ele.
 */
export function criarAcesso(banco: Banco, codigoInicial: string | null) {
  let codigo = codigoInicial
  // Usado quando o e-mail não existe, para a resposta demorar o mesmo tempo
  const hashFalso = gerarHash(randomBytes(16).toString('hex'))

  const abrirSessao = async (adminId: number) => {
    await banco.delete(sessoes).where(lt(sessoes.expiraEm, new Date()))
    const token = randomBytes(32).toString('base64url')
    const expiraEm = new Date(Date.now() + DIAS_DE_SESSAO * 24 * 60 * 60 * 1000)
    await banco.insert(sessoes).values({ tokenHash: resumo(token), adminId, expiraEm })
    return token
  }

  return {
    async criarPrimeiro(dados: { codigo: string; email: string; senha: string }) {
      if (!codigo || !iguais(dados.codigo.trim().toUpperCase(), codigo))
        throw new ErroCliente(403, 'Código errado. Use o que aparece no terminal da API.')
      // Vale uma vez só, mesmo com dois envios ao mesmo tempo
      const usado = codigo
      codigo = null
      try {
        const senhaHash = await gerarHash(dados.senha)
        const [admin] = await banco
          .insert(admins)
          .values({ email: dados.email.toLowerCase(), senhaHash })
          .returning({ id: admins.id })
        return await abrirSessao(admin!.id)
      } catch (erro) {
        codigo = usado
        throw erro
      }
    },

    async entrar(dados: { email: string; senha: string }) {
      const [admin] = await banco.select().from(admins).where(eq(admins.email, dados.email.toLowerCase()))
      const certa = await conferirSenha(dados.senha, admin?.senhaHash ?? (await hashFalso))
      if (!admin || !certa) throw new ErroCliente(401, 'E-mail ou senha errados.')
      return abrirSessao(admin.id)
    },

    async sair(token: string | undefined) {
      if (token) await banco.delete(sessoes).where(eq(sessoes.tokenHash, resumo(token)))
    },

    async sessaoValida(token: string | undefined) {
      if (!token) return false
      const achadas = await banco
        .select({ id: sessoes.adminId })
        .from(sessoes)
        .where(and(eq(sessoes.tokenHash, resumo(token)), gt(sessoes.expiraEm, new Date())))
      return achadas.length > 0
    },
  }
}
