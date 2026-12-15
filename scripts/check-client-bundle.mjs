import { readdir, readFile } from 'node:fs/promises'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDirectory = fileURLToPath(new URL('../', import.meta.url))
const secretKeyPattern = /token|secret|password|api[_-]?key/i
const secretFiles = ['.env', '.env.local', '.env.production', '.env.production.local']
const secrets = new Map()

for (const [key, value] of Object.entries(process.env)) {
  if (secretKeyPattern.test(key) && value) secrets.set(key, value)
}

for (const fileName of secretFiles) {
  try {
    const contents = await readFile(new URL(`../${fileName}`, import.meta.url), 'utf8')

    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][\w]*)\s*=\s*(.*?)\s*$/)
      if (!match || !secretKeyPattern.test(match[1])) continue

      const value = match[2].replace(/^(['"])(.*)\1$/, '$2')
      if (value) secrets.set(match[1], value)
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name)
      return entry.isDirectory() ? listFiles(path) : [path]
    }),
  )

  return files.flat()
}

let bundleFiles
try {
  bundleFiles = await listFiles(join(projectDirectory, 'dist'))
} catch (error) {
  if (error.code === 'ENOENT') {
    console.error('No existe dist/. Ejecuta npm run build antes de verificar el bundle.')
    process.exitCode = 1
  } else {
    throw error
  }
}

if (bundleFiles && !bundleFiles.some((file) => extname(file) === '.js')) {
  console.error('No se encontró JavaScript compilado en dist/.')
  process.exitCode = 1
}

if (bundleFiles) {
  const leakedNames = new Set()

  for (const file of bundleFiles) {
    const contents = await readFile(file, 'utf8')
    const relativePath = relative(projectDirectory, file)

    if (contents.includes('BCCR_API_TOKEN')) leakedNames.add('BCCR_API_TOKEN')

    for (const [key, value] of secrets) {
      if (value.length >= 4 && contents.includes(value)) {
        leakedNames.add(`${relativePath} (${key})`)
      }
    }
  }

  if (leakedNames.size > 0) {
    console.error(
      `Posible secreto en el bundle (${[...leakedNames].join(', ')}). ` +
        'Se omitieron los valores por seguridad.',
    )
    process.exitCode = 1
  } else {
    console.log('Bundle de cliente verificado: no contiene BCCR_API_TOKEN ni valores secretos locales.')
  }
}
