/**
 * Печатает раздел `## [X.Y.Z]` из CHANGELOG.md — текст GitHub Release.
 * Если раздела нет, завершается с ошибкой: релиз без записи в CHANGELOG не пройдёт.
 *
 *   npm run changelog -- <X.Y.Z>
 */
import { readFileSync } from 'node:fs'

const version = process.argv[2]?.replace(/^v/, '')
if (!version) {
  console.error('Укажите версию: npm run changelog -- <X.Y.Z>')
  process.exit(1)
}

const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/)
const start = lines.findIndex((l) => l.startsWith(`## [${version}]`))
if (start === -1) {
  console.error(`В CHANGELOG.md нет раздела [${version}]`)
  process.exit(1)
}

const rest = lines.slice(start + 1)
// раздел заканчивается на следующей версии или на блоке ссылок внизу файла
const end = rest.findIndex((l) => l.startsWith('## [') || /^\[[^\]]+\]: /.test(l))
const body = (end === -1 ? rest : rest.slice(0, end)).join('\n').trim()

if (!body) {
  console.error(`Раздел [${version}] в CHANGELOG.md пустой`)
  process.exit(1)
}
console.log(body)
