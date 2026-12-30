// Sobe a API e depois o site, que abre no navegador. Ctrl+C encerra os dois.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

const SAUDE = 'http://127.0.0.1:3333/api/saude'
const noAr = () => fetch(SAUDE, { signal: AbortSignal.timeout(1000) }).then((r) => r.ok, () => false)

for (const pasta of ['backend', 'frontend']) {
  if (!existsSync(`${pasta}/node_modules`)) {
    console.error(`Faltam as dependências. Rode: npm install --prefix ${pasta}`)
    process.exit(1)
  }
}
// Duas APIs abrindo o mesmo banco local podem estragá-lo
if (await noAr()) {
  console.error('A API já está no ar em outro terminal. Encerre-a com Ctrl+C antes de rodar de novo.')
  process.exit(1)
}

const filhos = []
const encerrar = (codigo) => {
  for (const filho of filhos) filho.kill()
  process.exit(codigo)
}
const subir = (pasta, args) => {
  // PORT fixo: o proxy do Vite aponta para esta porta
  const env = { ...process.env, HOST: '127.0.0.1', PORT: '3333' }
  const filho = spawn(process.execPath, args, { cwd: pasta, stdio: 'inherit', env })
  filho.on('exit', (codigo) => encerrar(codigo ?? 0))
  filhos.push(filho)
}
process.on('SIGINT', () => encerrar(0))
process.on('SIGTERM', () => encerrar(0))

subir('backend', ['--watch', '--env-file-if-exists=.env', 'src/servidor.ts'])
for (let i = 0; i < 60 && !(await noAr()); i++) await new Promise((r) => setTimeout(r, 500))
subir('frontend', ['node_modules/vite/bin/vite.js', '--open'])
