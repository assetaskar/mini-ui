/**
 * Визуальные тесты в том же Docker-образе Playwright, что и в CI (.github/workflows/visual.yml):
 * так скриншоты на Windows и macOS совпадают с эталонами Linux.
 *
 *   npm run test:visual:docker                          — сравнить с эталонами
 *   npm run test:visual:docker -- --update-snapshots=changed — обновить эталоны, которые не совпали
 *
 * node_modules для Linux лежат в отдельном томе Docker, чтобы не смешиваться с локальными.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  devDependencies: Record<string, string>
}
const version = pkg.devDependencies['@playwright/test']
const image = `mcr.microsoft.com/playwright:v${version}-noble`
const args = process.argv.slice(2).join(' ')

const result = spawnSync(
  'docker',
  [
    'run',
    '--rm',
    '--ipc=host',
    '-v',
    `${process.cwd()}:/work`,
    '-v',
    'mini-ui-visual-node-modules:/work/node_modules',
    '-w',
    '/work',
    image,
    'sh',
    '-c',
    `npm ci && npm run build-storybook && npx playwright test ${args}`,
  ],
  { stdio: 'inherit' },
)
process.exit(result.status ?? 1)
