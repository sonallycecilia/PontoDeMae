import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { sql } from 'drizzle-orm'
import { catalogo } from '../catalogo.ts'
import { criarApp } from '../src/app.ts'
import { conectarLocal, type Conexao } from '../src/banco/conexao.ts'
import { admins, sessoes } from '../src/banco/tabelas.ts'
import { semearCatalogo } from '../src/modulos/catalogo/semear.ts'

const CODIGO = 'ABCDE23456'
const dona = { email: 'dona@loja.exemplo', senha: 'uma senha comprida' }
const peca = {
  nome: 'Bolsa de mão',
  categoria: 'bolsas',
  precoCentavos: 12990,
  descricao: 'Nova',
  cores: ['rosa', 'areia'],
  ilustracao: 'bolsa.svg',
  fundo: 'rose',
  destaque: false,
  ativo: true,
  detalhes: { tamanho: 't', material: 'm', prazo: 'p', cuidados: 'c' },
}

let conexao: Conexao
let app: Awaited<ReturnType<typeof criarApp>>
let sessao = ''

type Metodo = 'GET' | 'POST' | 'PUT'
const pedir = (method: Metodo, url: string, payload?: object, cookie = sessao) =>
  app.inject({ method, url: `/api/admin${url}`, headers: { cookie }, ...(payload && { payload }) })
const naLoja = async (id: string) =>
  (await app.inject('/api/catalogo')).json().produtos.find((p: { id: string }) => p.id === id)

before(async () => {
  conexao = await conectarLocal()
  await semearCatalogo(conexao.banco, catalogo)
  app = await criarApp({ banco: conexao.banco, codigoInicial: CODIGO, cookieSeguro: true })
  await app.ready()
})
after(async () => {
  await app.close()
  await conexao.fechar()
})

test('primeiro acesso exige o código, que vale uma vez só', async () => {
  assert.deepEqual((await pedir('GET', '/acesso')).json(), { situacao: 'criar' })
  assert.equal((await pedir('POST', '/acesso/criar', { ...dona, codigo: 'ERRADO' })).statusCode, 403)
  assert.equal((await pedir('POST', '/acesso/criar', { ...dona, senha: 'curta', codigo: CODIGO })).statusCode, 400)

  const criou = await pedir('POST', '/acesso/criar', { ...dona, codigo: CODIGO.toLowerCase() })
  assert.equal(criou.statusCode, 200)
  const cookie = String(criou.headers['set-cookie'])
  for (const parte of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api/admin']) assert.ok(cookie.includes(parte))
  sessao = cookie.split(';')[0]!
  assert.deepEqual((await pedir('GET', '/acesso')).json(), { situacao: 'dentro' })

  const denovo = await pedir('POST', '/acesso/criar', { ...dona, email: 'x@y.z', codigo: CODIGO })
  assert.equal(denovo.statusCode, 403)
  assert.deepEqual((await pedir('GET', '/acesso', undefined, '')).json(), { situacao: 'entrar' })
})

test('senha e token não ficam legíveis no banco', async () => {
  const guardado = JSON.stringify([
    await conexao.banco.select().from(admins),
    await conexao.banco.select().from(sessoes),
  ])
  assert.ok(!guardado.includes(dona.senha))
  assert.ok(!guardado.includes(sessao.split('=')[1]!))
})

test('sem login, nada do painel responde', async () => {
  const cor = { nome: 'Azul', hex: '#0000ff', disponivel: true }
  for (const cookie of ['', 'sessao=inventada']) {
    assert.equal((await pedir('GET', '/catalogo', undefined, cookie)).statusCode, 401)
    assert.equal((await pedir('POST', '/cores', cor, cookie)).statusCode, 401)
    assert.equal((await pedir('PUT', '/cores/rosa', cor, cookie)).statusCode, 401)
    assert.equal((await pedir('POST', '/produtos', peca, cookie)).statusCode, 401)
    assert.equal((await pedir('PUT', '/produtos/bolsa-de-mao', peca, cookie)).statusCode, 401)
  }
})

test('cor sem fio some de todas as peças da loja e volta depois', async () => {
  const cor = { nome: 'Rosa antigo', hex: '#D98C7B' }
  const temRosa = async () =>
    (await app.inject('/api/catalogo')).json().produtos.filter((p: { cores: { id: string }[] }) =>
      p.cores.some((c) => c.id === 'rosa'),
    ).length
  assert.equal(await temRosa(), catalogo.produtos.length)
  assert.equal((await pedir('PUT', '/cores/rosa', { ...cor, disponivel: false })).statusCode, 200)
  assert.equal(await temRosa(), 0)
  await pedir('PUT', '/cores/rosa', { ...cor, disponivel: true })
  assert.equal(await temRosa(), catalogo.produtos.length)
  assert.equal((await pedir('PUT', '/cores/nenhuma', { ...cor, disponivel: true })).statusCode, 404)
})

test('cria, muda e esconde uma peça', async () => {
  const { id } = (await pedir('POST', '/produtos', peca)).json()
  assert.equal(id, 'bolsa-de-mao-2')
  assert.equal((await naLoja(id)).precoCentavos, 12990)
  assert.deepEqual((await naLoja(id)).cores.map((c: { id: string }) => c.id), ['rosa', 'areia'])

  await pedir('PUT', `/produtos/${id}`, { ...peca, nome: 'Outro nome', precoCentavos: null, cores: ['cacau'] })
  const mudada = await naLoja(id)
  assert.deepEqual([mudada.nome, mudada.precoCentavos, mudada.cores.length], ['Outro nome', null, 1])

  await pedir('PUT', `/produtos/${id}`, { ...peca, ativo: false })
  assert.equal(await naLoja(id), undefined)
  const noPainel = (await pedir('GET', '/catalogo')).json().produtos.find((p: { id: string }) => p.id === id)
  assert.equal(noPainel.ativo, false)
})

test('recusa dados inválidos sem mudar a peça', async () => {
  const antes = await naLoja('bolsa-de-mao')
  const invalidos = [
    { nome: '   ' },
    { precoCentavos: 0 },
    { precoCentavos: 10.5 },
    { precoCentavos: '1000' },
    { cores: [] },
    { cores: ['rosa', 'nenhuma'] },
    { categoria: 'nenhuma' },
    { ilustracao: '../segredo.svg' },
    { fotos: ['x.jpg'] },
    { id: 'outra' },
    { categoria: 'x'.repeat(101) },
  ]
  for (const extra of invalidos) {
    const resposta = await pedir('PUT', '/produtos/bolsa-de-mao', { ...peca, ...extra })
    assert.equal(resposta.statusCode, 400, JSON.stringify(extra))
  }
  assert.deepEqual(await naLoja('bolsa-de-mao'), antes)
})

test('sair encerra a sessão no servidor, e o login limita tentativas', async () => {
  await pedir('POST', '/acesso/sair')
  assert.equal((await pedir('GET', '/catalogo')).statusCode, 401)

  assert.equal((await pedir('POST', '/acesso/entrar', { ...dona, senha: 'errada' }, '')).statusCode, 401)
  const entrou = await pedir('POST', '/acesso/entrar', { ...dona, email: 'DONA@loja.exemplo' }, '')
  assert.equal(entrou.statusCode, 200)
  sessao = String(entrou.headers['set-cookie']).split(';')[0]!
  assert.equal((await pedir('GET', '/catalogo')).statusCode, 200)

  const respostas = []
  for (let i = 0; i < 9; i++) respostas.push(await pedir('POST', '/acesso/entrar', { email: 'a@b.c', senha: 'x' }, ''))
  assert.equal(respostas.at(-1)!.statusCode, 429)
  assert.match(respostas.at(-1)!.json().erro, /Muitas tentativas/)
})

test('atrás de um proxy, quem erra a senha não bloqueia os outros, e o endereço não é falsificável', async () => {
  const tentar = async (proxyConfiavel: string | null, visitante: (i: number) => string) => {
    const outra = await criarApp({ banco: conexao.banco, proxyConfiavel })
    const situacoes = []
    for (let i = 0; i < 12; i++) {
      const resposta = await outra.inject({
        method: 'POST',
        url: '/api/admin/acesso/entrar',
        headers: { 'x-forwarded-for': visitante(i) },
        payload: { email: 'a@b.c', senha: 'x' },
      })
      situacoes.push(resposta.statusCode)
    }
    await outra.close()
    return situacoes
  }
  const [mesmo, diferentes, falsificados] = await Promise.all([
    tentar('127.0.0.1', () => '203.0.113.1'),
    tentar('127.0.0.1', (i) => `203.0.113.${i}`),
    tentar(null, (i) => `203.0.113.${i}`),
  ])
  assert.equal(mesmo.at(-1), 429)
  assert.ok(diferentes.every((s) => s === 401))
  assert.equal(falsificados.at(-1), 429)
})

test('falha do banco no login não leva o e-mail nem a senha para o registro', async () => {
  const quebrada = await conectarLocal()
  let registro = ''
  const outra = await criarApp({
    banco: quebrada.banco,
    codigoInicial: CODIGO,
    logger: { level: 'warn', stream: { write: (linha: string) => void (registro += linha) } },
  })
  await quebrada.banco.execute(sql`drop table sessoes, admins`)
  for (const [url, payload] of [
    ['entrar', dona],
    ['criar', { ...dona, codigo: CODIGO }],
  ] as const) {
    const resposta = await outra.inject({ method: 'POST', url: `/api/admin/acesso/${url}`, payload })
    assert.equal(resposta.statusCode, 500)
  }
  await outra.close()
  await quebrada.fechar()
  assert.match(registro, /admins/)
  assert.match(registro, /42P01/)
  assert.ok(!registro.includes(dona.email) && !registro.includes(dona.senha) && !registro.includes('params'))
})
