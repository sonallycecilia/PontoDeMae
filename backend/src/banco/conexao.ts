import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'

export type Banco = PgDatabase<PgQueryResultHKT>

export type Transacao = Parameters<Parameters<Banco['transaction']>[0]>[0]

export interface Conexao {
  banco: Banco
  fechar: () => Promise<void>
}

const migrationsFolder = fileURLToPath(new URL('../../migracoes', import.meta.url))

/** Abre o banco e aplica as migrações pendentes. */
export async function conectar(url: string | null, pastaLocal: string): Promise<Conexao> {
  return url ? conectarPostgres(url) : conectarLocal(pastaLocal)
}

async function conectarPostgres(url: string): Promise<Conexao> {
  const { default: pg } = await import('pg')
  const { drizzle } = await import('drizzle-orm/node-postgres')
  const { migrate } = await import('drizzle-orm/node-postgres/migrator')
  const pool = new pg.Pool({ connectionString: url, connectionTimeoutMillis: 10_000 })
  // Sem isto, uma conexão ociosa que cai derruba o processo
  pool.on('error', (erro) => console.error('Conexão com o banco caiu:', erro.message))
  const banco = drizzle(pool)
  await migrate(banco, { migrationsFolder })
  return { banco, fechar: () => pool.end() }
}

/** Postgres dentro do Node (PGlite), para desenvolvimento e testes. Sem pasta, fica só na memória. */
export async function conectarLocal(pasta?: string): Promise<Conexao> {
  const { PGlite } = await import('@electric-sql/pglite')
  const { drizzle } = await import('drizzle-orm/pglite')
  const { migrate } = await import('drizzle-orm/pglite/migrator')
  if (pasta) mkdirSync(pasta, { recursive: true })
  const cliente = await PGlite.create(pasta)
  const banco = drizzle(cliente)
  await migrate(banco, { migrationsFolder })
  return { banco, fechar: () => cliente.close() }
}
