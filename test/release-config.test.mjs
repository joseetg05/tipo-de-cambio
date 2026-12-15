import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const readProjectFile = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')

test('la plantilla documenta secretos vacíos y configuración pública sin valores personales', async () => {
  const envExample = await readProjectFile('.env.example')

  assert.match(envExample, /^BCCR_API_TOKEN=\s*$/m)
  assert.match(envExample, /^VITE_WHATSAPP_PHONE=\s*$/m)
  assert.doesNotMatch(envExample, /^VITE_\w*(TOKEN|SECRET|API_KEY)\s*=/im)
})

test('Git ignora archivos de entorno locales, artefactos y configuración de Vercel', async () => {
  const gitignore = await readProjectFile('.gitignore')
  const rules = new Set(gitignore.split(/\r?\n/).map((line) => line.trim()))

  assert.ok(rules.has('.env'))
  assert.ok(rules.has('.env.*'))
  assert.ok(rules.has('!.env.example'))
  assert.ok(rules.has('dist/'))
  assert.ok(rules.has('node_modules/'))
  assert.ok(rules.has('.vercel/'))
})

test('el proyecto ofrece comandos repetibles para test, lint, build y release', async () => {
  const packageJson = JSON.parse(await readProjectFile('package.json'))

  assert.match(packageJson.scripts.test, /^tsx --test\b/)
  assert.match(packageJson.scripts.test, /test\/release-config\.test\.mjs/)
  assert.match(packageJson.scripts.test, /test\/exchange-rate-api\.test\.ts/)
  assert.equal(packageJson.scripts.lint, 'eslint .')
  assert.match(packageJson.scripts.build, /tsc -b && vite build/)
  assert.match(packageJson.scripts['check:release'], /npm run build/)
  assert.match(packageJson.scripts['check:release'], /scripts\/check-client-bundle\.mjs$/)
})

test('el README documenta configuración local, pruebas y despliegue HTTPS', async () => {
  const readme = await readProjectFile('README.md')

  assert.match(readme, /BCCR_API_TOKEN/)
  assert.match(readme, /VITE_WHATSAPP_PHONE/)
  assert.match(readme, /npm run check:release/)
  assert.match(readme, /URL HTTPS/)
  assert.match(readme, /360–390 px/)
})

test('el handler serverless importa módulos JavaScript con extensión compatible con Node', async () => {
  const handler = await readProjectFile('api/exchange-rate.ts')

  assert.match(handler, /from ['"]\.\/bccr\.js['"]/)
})
