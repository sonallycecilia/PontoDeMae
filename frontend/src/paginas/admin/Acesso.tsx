import { useState, type FormEvent } from 'react'
import { Campo } from '../../componentes/Campo'
import { criarAcesso, entrar, mensagemDe } from '../../servicos/admin'

interface Props {
  /** Ainda não existe nenhum acesso: cria em vez de entrar */
  primeiro: boolean
  aoEntrar: () => Promise<void>
}

export function Acesso({ primeiro, aoEntrar }: Props) {
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const dados = new FormData(evento.currentTarget)
    const campo = (nome: string) => String(dados.get(nome) ?? '')
    const acesso = { email: campo('email').trim(), senha: campo('senha') }
    setErro('')
    setEnviando(true)
    try {
      await (primeiro ? criarAcesso({ ...acesso, codigo: campo('codigo') }) : entrar(acesso))
      await aoEntrar()
    } catch (e) {
      setErro(mensagemDe(e))
    }
    setEnviando(false)
  }

  return (
    <main className="bloco painel-acesso">
      <title>Painel, ponto.demae</title>
      <h1 className="titulo-1">{primeiro ? 'Crie seu acesso' : 'Entrar no painel'}</h1>
      {primeiro && <p>O código aparece no terminal onde a loja está rodando.</p>}
      <form className="campos" onSubmit={enviar}>
        {primeiro && <Campo rotulo="Código" name="codigo" autoComplete="off" required />}
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="username" required />
        <Campo
          rotulo={primeiro ? 'Senha, com pelo menos 10 letras ou números' : 'Senha'}
          name="senha"
          type="password"
          autoComplete={primeiro ? 'new-password' : 'current-password'}
          minLength={primeiro ? 10 : undefined}
          maxLength={200}
          required
        />
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? 'Entrando' : primeiro ? 'Criar acesso' : 'Entrar'}
        </button>
      </form>
      {erro && (
        <p role="alert" className="erro">
          {erro}
        </p>
      )}
      {!primeiro && (
        <p>Esqueceu a senha? Pare a API e rode “npm run redefinir-admin” na pasta backend.</p>
      )}
    </main>
  )
}
