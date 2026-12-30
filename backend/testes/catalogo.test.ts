import assert from 'node:assert/strict'
import { test } from 'node:test'
import { catalogo as catalogoReal } from '../catalogo.ts'
import { criarApp } from '../src/app.ts'
import { conectarLocal } from '../src/banco/conexao.ts'
import { semearCatalogo, type CatalogoDoArquivo, type PecaDoArquivo } from '../src/modulos/catalogo/semear.ts'

const peca = (id: string, extra: Partial<PecaDoArquivo> = {}): PecaDoArquivo => ({
  id,
  nome: `Peça ${id}`,
  categoria: 'casa',
  preco: null,
  descricao: 'Descrição',
  cores: ['rosa', 'areia'],
  ilustracao: 'x.svg',
  fotos: [],
  fundo: 'areia',
  destaque: false,
  detalhes: { tamanho: 't', material: 'm', prazo: 'p', cuidados: 'c' },
  ...extra,
})
const com = (...pecas: PecaDoArquivo[]): CatalogoDoArquivo => ({
  categorias: [
    { id: 'casa', nome: 'Casa' },
    { id: 'bolsas', nome: 'Bolsas' },
  ],
  cores: [
    { id: 'areia', nome: 'Areia', hex: '#E4D5C2' },
    { id: 'rosa', nome: 'Rosa', hex: '#D98C7B' },
  ],
  produtos: pecas,
})

const abrir = async (catalogo: CatalogoDoArquivo) => {
  const { banco, fechar } = await conectarLocal()
  await semearCatalogo(banco, catalogo)
  const app = await criarApp({ banco, origensSite: ['https://loja.exemplo'] })
  app.addHook('onClose', fechar)
  return { banco, app, pedir: async () => (await app.inject('/api/catalogo')).json() }
}

test('devolve as peças na ordem, com preço em centavos e cores completas', async () => {
  const { app, pedir } = await abrir(com(peca('b', { preco: 89.9, fotos: ['1.jpg', '2.jpg'] }), peca('a')))
  const { categorias, produtos: lista } = await pedir()
  assert.deepEqual(categorias.map((c: { id: string }) => c.id), ['casa', 'bolsas'])
  assert.deepEqual(lista.map((p: { id: string }) => p.id), ['b', 'a'])
  assert.deepEqual(lista[0], {
    id: 'b',
    nome: 'Peça b',
    categoria: 'casa',
    precoCentavos: 8990,
    descricao: 'Descrição',
    cores: [
      { id: 'rosa', nome: 'Rosa', hex: '#D98C7B' },
      { id: 'areia', nome: 'Areia', hex: '#E4D5C2' },
    ],
    ilustracao: 'x.svg',
    fotos: ['1.jpg', '2.jpg'],
    fundo: 'areia',
    destaque: false,
    detalhes: { tamanho: 't', material: 'm', prazo: 'p', cuidados: 'c' },
  })
  assert.equal(lista[1].precoCentavos, null)
  await app.close()
})

test('banco que já tem catálogo não é sobrescrito pelo arquivo', async () => {
  const { app, banco, pedir } = await abrir(com(peca('a')))
  await semearCatalogo(banco, com(peca('a', { nome: 'Outro' }), peca('b')))
  assert.deepEqual((await pedir()).produtos.map((p: { nome: string }) => p.nome), ['Peça a'])
  await app.close()
})

test('o catalogo.ts da loja entra no banco', async () => {
  const { app, pedir } = await abrir(catalogoReal)
  assert.equal((await pedir()).produtos.length, catalogoReal.produtos.length)
  await app.close()
})

test('só os endereços liberados recebem permissão de CORS', async () => {
  const { app } = await abrir(com(peca('a')))
  const origem = async (origin: string) =>
    (await app.inject({ url: '/api/catalogo', headers: { origin } })).headers['access-control-allow-origin']
  assert.equal(await origem('https://loja.exemplo'), 'https://loja.exemplo')
  assert.equal(await origem('https://outro.exemplo'), undefined)
  await app.close()
})

test('endereço errado e falha interna respondem sem expor detalhes', async () => {
  const quebrada = await conectarLocal()
  const outra = await criarApp({ banco: quebrada.banco })
  assert.equal((await outra.inject('/api/saude')).statusCode, 200)
  assert.equal((await outra.inject('/api/nada')).statusCode, 404)
  await quebrada.fechar()
  const resposta = await outra.inject('/api/saude')
  assert.equal(resposta.statusCode, 500)
  assert.deepEqual(resposta.json(), { erro: 'Algo deu errado por aqui. Tente de novo em instantes.' })
  await outra.close()
})
