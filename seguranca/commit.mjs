// Trava de segurança dos commits. Sem dependências, para rodar em qualquer clone.
//   verificar         procura senhas e arquivos proibidos no que vai entrar no commit
//   aprovar <código>  registra que o agente de segurança revisou esse conteúdo
//   conferir          usado pelo Git antes do commit: verifica e exige a aprovação
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const gitBytes = (...args) => execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024 })
const git = (...args) => gitBytes(...args).toString('utf8')
const marca = () => git('rev-parse', '--git-path', 'revisao-seguranca').trim()
/** Muda se qualquer byte do que vai entrar no commit mudar. */
const conteudo = () => git('write-tree').trim()

const proibidos = [
  [/(^|\/)\.env(?!\.exemplo$)(\.|$)/, 'arquivo de senhas'],
  [/(^|\/)\.dados\//, 'banco local'],
  [/(^|\/)node_modules\//, 'dependências instaladas'],
  [/\.(pem|key|p12|pfx|dump|sqlite3?)$/i, 'chave ou cópia de banco'],
]
const segredos = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\b(APP_USR|TEST)-\d{6,}-\d+-[0-9a-f]{16,}/, 'token do Mercado Pago'],
  [/\b(AKIA|ASIA)[0-9A-Z]{16}\b/, 'chave da AWS'],
  [/\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/, 'token do GitHub'],
  [/\bsk[-_](live|ant|proj|test)[-_][\w-]{16,}/, 'chave de API'],
  [/\bAIza[\w-]{35}/, 'chave do Google'],
  [/\bEAA[A-Za-z0-9]{60,}/, 'token da Meta ou do WhatsApp'],
  [/\bpostgres(ql)?:\/\/[^\s:@/]+:[^\s@/]+@/, 'endereço de banco com senha'],
]
// Nomes suspeitos com um valor escrito ao lado. Testes usam senhas de mentira.
const suspeito =
  /(senha|password|secret|segredo|token|api_?key|chave)\w*["']?\s*[:=]\s*(["'`])(?=[^"'`]*[0-9])[^\s"'`]{12,}\2/i

// Em arquivos de configuração o valor vem sem aspas
const semAspas = /^\s*["']?\w*(senha|password|secret|segredo|token|api_?key|chave)\w*["']?\s*[:=]\s*[^\s#"'`$]{8,}/i
const deConfiguracao = /(^|\/)\.env|\.(ya?ml|ini|toml|conf|properties)$/i

/** null quando é imagem ou outro arquivo que não é texto. */
function lerTexto(arquivo) {
  const bytes = gitBytes('show', `:${arquivo}`)
  // O PowerShell do Windows grava em UTF-16
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes)
  return bytes.includes(0) ? null : bytes.toString('utf8')
}

function verificar() {
  const problemas = []
  const arquivos = git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0').filter(Boolean)
  for (const arquivo of arquivos) {
    const proibido = proibidos.find(([regra]) => regra.test(arquivo))
    if (proibido) {
      problemas.push(`${arquivo}: ${proibido[1]} não vai para o Git`)
      continue
    }
    const texto = lerTexto(arquivo)
    if (texto === null) continue
    const deTeste = /(^|\/)testes\//.test(arquivo) || /package-lock\.json$/.test(arquivo)
    const regras = deTeste ? segredos : [...segredos, [suspeito, 'possível senha escrita no código']]
    if (deConfiguracao.test(arquivo)) regras.push([semAspas, 'possível senha no arquivo de configuração'])
    texto.split('\n').forEach((linha, i) => {
      // O valor não é mostrado, para não se espalhar
      for (const [regra, nome] of regras) if (regra.test(linha)) problemas.push(`${arquivo}:${i + 1}: ${nome}`)
    })
  }
  return problemas
}

const parar = (...linhas) => {
  console.error(['', ...linhas, ''].join('\n'))
  process.exit(1)
}
const exigirLimpo = () => {
  const problemas = verificar()
  if (problemas.length > 0) parar('Commit barrado pela segurança:', ...problemas.map((p) => `  - ${p}`))
}

const [modo, codigo] = process.argv.slice(2)
if (modo === 'verificar') {
  exigirLimpo()
  console.log(`Nenhuma senha encontrada. Código do conteúdo: ${conteudo()}`)
} else if (modo === 'aprovar') {
  exigirLimpo()
  if (codigo !== conteudo()) parar('O conteúdo mudou desde a revisão. Revise de novo.')
  writeFileSync(marca(), codigo)
  console.log('Aprovado. O commit pode ser feito.')
} else if (modo === 'conferir') {
  exigirLimpo()
  let aprovado = ''
  try {
    aprovado = readFileSync(marca(), 'utf8').trim()
  } catch {
    // ainda não houve revisão
  }
  if (aprovado !== conteudo())
    parar(
      'Commit barrado: este conteúdo ainda não passou pela revisão de segurança.',
      'No Claude Code, peça: "revise a segurança para o commit". Depois, tente de novo.',
    )
} else {
  parar('Use: node seguranca/commit.mjs verificar | aprovar <código> | conferir')
}
