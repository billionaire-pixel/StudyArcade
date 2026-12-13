import { readFile, mkdir, writeFile, access } from 'node:fs/promises'
const page = await readFile('dist/client/index.html', 'utf8')
const backend = await readFile('worker/index.mjs', 'utf8')
await mkdir('dist/server', { recursive: true })
await writeFile('dist/server/index.js', backend + '\nconst shell=' + JSON.stringify(page) + ';\n')
await access('dist/client/art/town.png')
if ((await import('node:fs')).existsSync('.openai/hosting.json'))
  await access('dist/.openai/hosting.json')
