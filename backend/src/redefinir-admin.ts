// Esqueceu a senha? Pare a API, rode `npm run redefinir-admin` e inicie de novo:
// um código para criar outro acesso aparece no terminal. Peças e cores não mudam.
import { conectar } from './banco/conexao.ts'
import { admins } from './banco/tabelas.ts'
import { config } from './config.ts'

const { banco, fechar } = await conectar(config.urlBanco, config.pastaBanco)
await banco.delete(admins)
await fechar()
console.log('Acesso apagado. Inicie a API para ver o código do novo.')
