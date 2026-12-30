import { Mensagem } from '../componentes/Mensagem'

export function NaoEncontrada() {
  return (
    <Mensagem
      aba="Página não encontrada"
      titulo="Não achamos essa página"
      link={{ para: '/loja', texto: 'Ver as peças' }}
    >
      A peça pode ter saído da loja ou o endereço está errado.
    </Mensagem>
  )
}
