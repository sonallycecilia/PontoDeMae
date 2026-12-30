import { sql } from 'drizzle-orm'
import { boolean, check, integer, pgTable, primaryKey, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const categorias = pgTable('categorias', {
  id: text().primaryKey(),
  nome: text().notNull(),
  ordem: integer().notNull(),
})

export const cores = pgTable('cores', {
  id: text().primaryKey(),
  nome: text().notNull(),
  hex: text().notNull(),
  /** Falso quando acabou o fio: some de todas as peças da loja, sem mudar o cadastro delas. */
  disponivel: boolean().notNull().default(true),
})

export const produtos = pgTable(
  'produtos',
  {
    id: text().primaryKey(),
    nome: text().notNull(),
    categoriaId: text('categoria_id')
      .notNull()
      .references(() => categorias.id),
    /** Em centavos, para não haver erro de arredondamento. null: preço a definir. */
    precoCentavos: integer('preco_centavos'),
    descricao: text().notNull(),
    ilustracao: text().notNull(),
    fotos: text().array().notNull(),
    fundo: text({ enum: ['areia', 'rose', 'rosa'] }).notNull(),
    tamanho: text().notNull(),
    material: text().notNull(),
    prazo: text().notNull(),
    cuidados: text().notNull(),
    destaque: boolean().notNull(),
    /** Peça que saiu da loja fica inativa, nunca é apagada: pedidos antigos vão apontar para ela. */
    ativo: boolean().notNull().default(true),
    ordem: integer().notNull(),
  },
  (t) => [check('preco_positivo', sql`${t.precoCentavos} > 0`)],
)

export const produtoCores = pgTable(
  'produto_cores',
  {
    produtoId: text('produto_id')
      .notNull()
      .references(() => produtos.id),
    corId: text('cor_id')
      .notNull()
      .references(() => cores.id),
    ordem: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.produtoId, t.corId] })],
)

export const admins = pgTable('admins', {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  senhaHash: text('senha_hash').notNull(),
})

export const sessoes = pgTable('sessoes', {
  /** Só o hash: quem ler o banco não consegue usar a sessão. */
  tokenHash: text('token_hash').primaryKey(),
  adminId: integer('admin_id')
    .notNull()
    .references(() => admins.id, { onDelete: 'cascade' }),
  expiraEm: timestamp('expira_em', { withTimezone: true }).notNull(),
})
