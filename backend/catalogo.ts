import type { CatalogoDoArquivo, PecaDoArquivo } from './src/modulos/catalogo/semear.ts'

// Catálogo inicial. Só é usado para preencher um banco vazio: depois disso,
// peças, preços e cores são mudados no painel, e editar aqui não tem efeito.

const categorias = [
  { id: 'amigurumis', nome: 'Amigurumis' },
  { id: 'bolsas', nome: 'Bolsas' },
  { id: 'casa', nome: 'Casa' },
  { id: 'cestos', nome: 'Cestos' },
  { id: 'bebe', nome: 'Bebê' },
  { id: 'inverno', nome: 'Inverno' },
] as const

const cores = [
  { id: 'terracota', nome: 'Terracota', hex: '#B84A32' },
  { id: 'rosa', nome: 'Rosa antigo', hex: '#D98C7B' },
  { id: 'cacau', nome: 'Cacau', hex: '#52342A' },
  { id: 'areia', nome: 'Areia', hex: '#E4D5C2' },
] as const

/** Só aceita categorias e cores que existem acima. */
interface Peca extends PecaDoArquivo {
  categoria: (typeof categorias)[number]['id']
  cores: (typeof cores)[number]['id'][]
}

const todasAsCores = cores.map((c) => c.id)

const detalhesPendentes: Peca['detalhes'] = {
  tamanho: '[LARGURA x ALTURA em cm]',
  material: '[FIO USADO]',
  prazo: '[DIAS PARA FICAR PRONTA]',
  cuidados: '[COMO LAVAR]',
}

const produtos: Peca[] = [
  {
    id: 'bolsa-de-mao',
    nome: 'Bolsa de mão',
    categoria: 'bolsas',
    preco: null,
    descricao:
      'Bolsa de crochê com alça curta e barra em ponto fechado. Como é feita à mão, cada uma sai um pouquinho diferente da outra.',
    cores: todasAsCores,
    ilustracao: 'bolsa.svg',
    fotos: [],
    fundo: 'areia',
    destaque: true,
    detalhes: detalhesPendentes,
  },
  {
    id: 'ursinho-amigurumi',
    nome: 'Ursinho amigurumi',
    categoria: 'amigurumis',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'amigurumi.svg',
    fotos: [],
    fundo: 'rose',
    destaque: true,
    detalhes: detalhesPendentes,
  },
  {
    id: 'sousplat-rendado',
    nome: 'Sousplat rendado',
    categoria: 'casa',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'sousplat.svg',
    fotos: [],
    fundo: 'areia',
    destaque: true,
    detalhes: detalhesPendentes,
  },
  {
    id: 'mantinha-de-bebe',
    nome: 'Mantinha de bebê',
    categoria: 'bebe',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'mantinha.svg',
    fotos: [],
    fundo: 'rosa',
    destaque: true,
    detalhes: detalhesPendentes,
  },
  {
    id: 'touca-com-pompom',
    nome: 'Touca com pompom',
    categoria: 'inverno',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'touca.svg',
    fotos: [],
    fundo: 'rose',
    destaque: false,
    detalhes: detalhesPendentes,
  },
  {
    id: 'porta-copos-par',
    nome: 'Porta-copos, par',
    categoria: 'casa',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'porta-copos.svg',
    fotos: [],
    fundo: 'rosa',
    destaque: false,
    detalhes: detalhesPendentes,
  },
  {
    id: 'flor-de-croche',
    nome: 'Flor de crochê',
    categoria: 'casa',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'flor.svg',
    fotos: [],
    fundo: 'areia',
    destaque: false,
    detalhes: detalhesPendentes,
  },
  {
    id: 'cesto',
    nome: 'Cestos',
    categoria: 'cestos',
    preco: null,
    descricao: '[DESCRIÇÃO DA PEÇA]',
    cores: todasAsCores,
    ilustracao: 'cesto.svg',
    fotos: [],
    fundo: 'rose',
    destaque: false,
    detalhes: detalhesPendentes,
  },
]

export const catalogo: CatalogoDoArquivo = { categorias: [...categorias], cores: [...cores], produtos }
