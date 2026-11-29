/**
 * Генератор CSS-переменных из tokens/tokens.json (формат дизайн-системы Mini UI).
 *
 * - Цвета и прочие семейства ({ tokens: [{ name, value, usage }] }) → `--<name>`.
 *   Значение — строка (одно для всех тем) или объект { <themeId>: value }.
 *   Алиас "{other-token}" превращается в var(--other-token).
 * - Первая тема пишется в `:root`, остальные — в `[data-theme="<id>"]` (только отличающиеся значения).
 * - Типографика → `--font-<family>`, `--text-<style>` (шорткат `font`), `--text-<style>-tracking`
 *   и классы `.mu-text-<style>`.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

export type TokenValue = string | Record<string, string>

export interface Token {
  name: string
  value: TokenValue
  usage?: string
}

export interface TypeStyle {
  name: string
  fontSize: string
  lineHeight: string
  fontWeight: number | string
  letterSpacing?: string
  usage?: string
}

export interface TokensFile {
  name: string
  version: number
  color: { themes: { id: string; name: string }[]; tokens: Token[] }
  type: {
    families: Record<string, string>
    groups: { name: string; family: string; styles: TypeStyle[] }[]
  }
  [family: string]: unknown
}

const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const NON_TOKEN_KEYS = new Set(['name', 'version', 'color', 'type', 'meta'])

function cssValue(raw: string): string {
  const alias = /^\{([A-Za-z0-9][A-Za-z0-9_.-]*)\}$/.exec(raw.trim())
  return alias ? `var(--${alias[1]})` : raw
}

function valueForTheme(value: TokenValue, theme: string, firstTheme: string): string {
  if (typeof value === 'string') return value
  return value[theme] ?? value[firstTheme]
}

/** Все семейства вида { tokens: [...] }: color, spacing, radius, shadow и любые новые. */
function tokenFamilies(file: TokensFile): [string, Token[]][] {
  const families: [string, Token[]][] = [['color', file.color.tokens]]
  for (const [key, family] of Object.entries(file)) {
    if (NON_TOKEN_KEYS.has(key)) continue
    const tokens = (family as { tokens?: Token[] } | undefined)?.tokens
    if (Array.isArray(tokens)) families.push([key, tokens])
  }
  return families
}

export function buildTokensCss(file: TokensFile): string {
  const themes = file.color.themes.map((t) => t.id)
  const [first, ...rest] = themes
  if (!first) throw new Error('tokens.json: color.themes пуст')

  const all = tokenFamilies(file).flatMap(([, tokens]) => tokens)
  const seen = new Set<string>()
  for (const token of all) {
    if (!NAME_RE.test(token.name)) throw new Error(`tokens.json: недопустимое имя «${token.name}»`)
    if (seen.has(token.name)) throw new Error(`tokens.json: имя «${token.name}» повторяется`)
    seen.add(token.name)
  }

  const out: string[] = [
    `/* ${file.name} — generated from tokens/tokens.json. Не редактировать вручную: npm run tokens */`,
    '',
  ]

  // Первая тема и всё, что от темы не зависит
  out.push(`:root,\n[data-theme='${first}'] {`, `  color-scheme: ${first};`)
  for (const [family, tokens] of tokenFamilies(file)) {
    out.push('', `  /* ${family} */`)
    for (const t of tokens)
      out.push(`  --${t.name}: ${cssValue(valueForTheme(t.value, first, first))};`)
  }
  out.push('', '  /* type */')
  for (const [family, stack] of Object.entries(file.type.families)) {
    out.push(`  --font-${family}: ${stack};`)
  }
  for (const group of file.type.groups) {
    for (const s of group.styles) {
      out.push(
        `  --text-${s.name}: ${s.fontWeight} ${s.fontSize}/${s.lineHeight} var(--font-${group.family});`,
        `  --text-${s.name}-tracking: ${s.letterSpacing ?? 'normal'};`,
      )
    }
  }
  out.push('}')

  // Остальные темы: только значения, отличающиеся от первой
  for (const theme of rest) {
    out.push('', `[data-theme='${theme}'] {`, `  color-scheme: ${theme};`)
    for (const [, tokens] of tokenFamilies(file)) {
      for (const t of tokens) {
        const v = valueForTheme(t.value, theme, first)
        if (v !== valueForTheme(t.value, first, first)) out.push(`  --${t.name}: ${cssValue(v)};`)
      }
    }
    out.push('}')
  }

  // Классы типографики
  for (const group of file.type.groups) {
    for (const s of group.styles) {
      out.push(
        '',
        `.mu-text-${s.name} {`,
        `  font: var(--text-${s.name});`,
        `  letter-spacing: var(--text-${s.name}-tracking);`,
        '}',
      )
    }
  }

  return out.join('\n') + '\n'
}

export const TOKENS_INPUT = 'tokens/tokens.json'
export const TOKENS_OUTPUT = 'src/styles/tokens.css'

/** Читает tokens.json и пишет tokens.css, только если содержимое изменилось. */
export function writeTokensCss(input = TOKENS_INPUT, output = TOKENS_OUTPUT): string {
  const css = buildTokensCss(JSON.parse(readFileSync(input, 'utf8')) as TokensFile)
  if (!existsSync(output) || readFileSync(output, 'utf8') !== css) writeFileSync(output, css)
  return css
}
