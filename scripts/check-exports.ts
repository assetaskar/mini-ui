/**
 * Проверяет, что все пути из package.json (main, module, types, exports) существуют.
 * Запускается после `npm run build`, чтобы пакет с битыми путями не ушёл в npm.
 */
import { existsSync, readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as Record<string, unknown>

function collect(value: unknown, into: string[]): string[] {
  if (typeof value === 'string') into.push(value)
  else if (value && typeof value === 'object')
    for (const v of Object.values(value)) collect(v, into)
  return into
}

const paths = [...new Set(collect([pkg.main, pkg.module, pkg.types, pkg.exports], []))]
const missing = paths.filter((p) => !existsSync(p))

if (missing.length) {
  console.error(`Нет файлов из package.json:\n${missing.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`exports ok (${paths.length} путей)`)
