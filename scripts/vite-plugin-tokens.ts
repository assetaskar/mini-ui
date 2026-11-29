import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { TOKENS_INPUT, TOKENS_OUTPUT, writeTokensCss } from './tokens.ts'

/**
 * Пересобирает src/styles/tokens.css из tokens/tokens.json при старте сборки и при изменении
 * tokens.json в dev-сервере (Storybook подхватит изменения через HMR).
 * При сборке библиотеки кладёт tokens.css в dist отдельным файлом.
 */
export function tokensPlugin(): Plugin {
  const input = resolve(TOKENS_INPUT)
  const output = resolve(TOKENS_OUTPUT)
  let isLib = false
  let css = ''

  return {
    name: 'mini-ui:tokens',
    configResolved(config) {
      isLib = !!config.build.lib
    },
    buildStart() {
      css = writeTokensCss(input, output)
      this.addWatchFile(input)
    },
    configureServer(server) {
      server.watcher.add(input)
      server.watcher.on('change', (file) => {
        if (resolve(file) === input) writeTokensCss(input, output)
      })
    },
    generateBundle() {
      if (isLib) this.emitFile({ type: 'asset', fileName: 'tokens.css', source: css })
    },
  }
}
