/**
 * Генератор CSS-переменных из tokens/tokens.json (формат дизайн-системы Mini UI).
 *
 * Два независимых измерения темы:
 * - режим (`color.themes`: light, dark) → `[data-mode="<id>"]`;
 * - стиль (`styles`: base, minimal, one-by-one, brutal) → `[data-style="<id>"]`.
 * Первый режим и первый стиль действуют и на `:root`. Атрибуты ставятся на любой контейнер,
 * поэтому тема формы может жить внутри кабинета со своей темой.
 *
 * Значение токена — строка (одно для всех) или объект `{ <id режима>: … }` либо `{ <id стиля>: … }`.
 * Ссылка `{token}` внутри значения превращается в `var(--mu-token)`.
 *
 * Куда пишется токен, зависит от того, от чего он зависит (с учётом ссылок):
 * - ни от чего → `:root`;
 * - только от режима → в блок каждого режима, только от стиля → в блок каждого стиля
 *   (каждый блок объявляет все значения целиком, чтобы вложенная тема не наследовала чужие);
 * - от обоих сразу → в `*, ::before, ::after`: такие токены пересчитываются на каждом элементе.
 *   У них значение — строка, а различия по стилю выносятся в токены, на которые они ссылаются.
 *
 * Типографика → `--mu-font-<family>`, `--mu-text-<style>` (шорткат `font`),
 * `--mu-text-<style>-tracking` и классы `.mu-text-<style>`.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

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

export interface ThemeOption {
  id: string
  name: string
  usage?: string
}

export interface TokensFile {
  name: string
  version: number
  styles?: ThemeOption[]
  color: { themes: ThemeOption[]; tokens: Token[] }
  type: {
    families: Record<string, TokenValue>
    groups: { name: string; family: string; styles: TypeStyle[] }[]
  }
  [family: string]: unknown
}

export const PREFIX = 'mu-'

const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/
const REF_RE = /\{([A-Za-z0-9][A-Za-z0-9_.-]*)\}/g
const NON_TOKEN_KEYS = new Set(['name', 'version', 'styles', 'color', 'type', 'meta'])

type Dim = 'mode' | 'style'

interface Def {
  name: string
  value: TokenValue
  family: string
}

/** Все семейства вида { tokens: [...] }: color, spacing, radius, shadow, control и любые новые. */
export function tokenFamilies(file: TokensFile): [string, Token[]][] {
  const families: [string, Token[]][] = [['color', file.color.tokens]]
  for (const [key, family] of Object.entries(file)) {
    if (NON_TOKEN_KEYS.has(key)) continue
    const tokens = (family as { tokens?: Token[] } | undefined)?.tokens
    if (Array.isArray(tokens)) families.push([key, tokens])
  }
  return families
}

export function modeIds(file: TokensFile): string[] {
  return file.color.themes.map((t) => t.id)
}

export function styleIds(file: TokensFile): string[] {
  return (file.styles ?? [{ id: 'base', name: 'Base' }]).map((s) => s.id)
}

/** Токены из семейств и типографики одним списком. */
function collectDefs(file: TokensFile): Def[] {
  const defs: Def[] = tokenFamilies(file).flatMap(([family, tokens]) =>
    tokens.map((t) => ({ name: t.name, value: t.value, family })),
  )
  for (const [family, stack] of Object.entries(file.type.families)) {
    defs.push({ name: `font-${family}`, value: stack, family: 'type' })
  }
  for (const group of file.type.groups) {
    if (!(group.family in file.type.families)) {
      throw new Error(
        `tokens.json: группа «${group.name}» ссылается на неизвестный шрифт «${group.family}»`,
      )
    }
    for (const s of group.styles) {
      defs.push(
        {
          name: `text-${s.name}`,
          value: `${s.fontWeight} ${s.fontSize}/${s.lineHeight} {font-${group.family}}`,
          family: 'type',
        },
        { name: `text-${s.name}-tracking`, value: s.letterSpacing ?? 'normal', family: 'type' },
      )
    }
  }
  return defs
}

function refsOf(value: TokenValue): string[] {
  const values = typeof value === 'string' ? [value] : Object.values(value)
  return values.flatMap((v) => [...v.matchAll(REF_RE)].map((m) => m[1]))
}

function cssValue(raw: string): string {
  return raw.replace(REF_RE, (_, name: string) => `var(--${PREFIX}${name})`)
}

function pick(value: TokenValue, id: string, fallback: string): string {
  if (typeof value === 'string') return value
  return value[id] ?? value[fallback]
}

export function buildTokensCss(file: TokensFile): string {
  const modes = modeIds(file)
  const styles = styleIds(file)
  const [firstMode] = modes
  const [firstStyle] = styles
  if (!firstMode) throw new Error('tokens.json: color.themes пуст')
  if (!firstStyle) throw new Error('tokens.json: styles пуст')

  const defs = collectDefs(file)
  const byName = new Map<string, Def>()
  for (const d of defs) {
    if (!NAME_RE.test(d.name)) throw new Error(`tokens.json: недопустимое имя «${d.name}»`)
    if (byName.has(d.name)) throw new Error(`tokens.json: имя «${d.name}» повторяется`)
    byName.set(d.name, d)
  }

  // Собственное измерение значения
  const ownDim = new Map<string, Dim | null>()
  for (const d of defs) {
    if (typeof d.value === 'string') {
      ownDim.set(d.name, null)
      continue
    }
    const keys = Object.keys(d.value)
    if (keys.length && keys.every((k) => modes.includes(k))) ownDim.set(d.name, 'mode')
    else if (keys.length && keys.every((k) => styles.includes(k))) ownDim.set(d.name, 'style')
    else {
      throw new Error(
        `tokens.json: у «${d.name}» ключи значения (${keys.join(', ')}) должны быть только режимами (${modes.join(', ')}) или только стилями (${styles.join(', ')})`,
      )
    }
  }

  // Измерения с учётом ссылок
  const dims = new Map<string, Set<Dim>>()
  const resolving = new Set<string>()
  const dimsOf = (name: string): Set<Dim> => {
    const cached = dims.get(name)
    if (cached) return cached
    if (resolving.has(name)) throw new Error(`tokens.json: циклическая ссылка через «${name}»`)
    resolving.add(name)
    const def = byName.get(name)!
    const result = new Set<Dim>()
    const own = ownDim.get(name)
    if (own) result.add(own)
    for (const ref of refsOf(def.value)) {
      if (!byName.has(ref))
        throw new Error(`tokens.json: «${name}» ссылается на неизвестный токен «${ref}»`)
      for (const dim of dimsOf(ref)) result.add(dim)
    }
    resolving.delete(name)
    dims.set(name, result)
    return result
  }
  for (const d of defs) {
    const set = dimsOf(d.name)
    if (set.size === 2 && ownDim.get(d.name)) {
      throw new Error(
        `tokens.json: «${d.name}» зависит и от режима, и от стиля — его значение должно быть строкой, а различия нужно вынести в токены, на которые он ссылается`,
      )
    }
  }

  const group = (key: 'none' | Dim | 'both') =>
    defs.filter((d) => {
      const s = dims.get(d.name)!
      const k = s.size === 2 ? 'both' : s.size === 0 ? 'none' : [...s][0]
      return k === key
    })

  const decl = (d: Def, id: string, fallback: string) =>
    `  --${PREFIX}${d.name}: ${cssValue(pick(d.value, id, fallback))};`

  const block = (selectors: string[], lines: string[]) => [
    '',
    `${selectors.join(',\n')} {`,
    ...lines,
    '}',
  ]

  const out: string[] = [
    `/* ${file.name} — generated from tokens/tokens.json. Не редактировать вручную: npm run tokens */`,
  ]

  // Не зависят ни от режима, ни от стиля
  const none = group('none')
  out.push(
    ...block(
      [':root'],
      none.map((d) => decl(d, firstMode, firstMode)),
    ),
  )

  // Режимы
  const byMode = group('mode')
  modes.forEach((mode, i) => {
    const selectors = [`[data-mode='${mode}']`]
    out.push(
      ...block(i === 0 ? [':root', ...selectors] : selectors, [
        `  color-scheme: ${mode};`,
        ...byMode.map((d) => decl(d, mode, firstMode)),
      ]),
    )
  })

  // Стили
  const byStyle = group('style')
  styles.forEach((style, i) => {
    const selectors = [`[data-style='${style}']`]
    out.push(
      ...block(i === 0 ? [':root', ...selectors] : selectors, [
        ...byStyle.map((d) => decl(d, style, firstStyle)),
      ]),
    )
  })

  // Зависят и от режима, и от стиля: пересчитываются на каждом элементе
  const both = group('both')
  if (both.length) {
    out.push(
      ...block(
        ['*', '::before', '::after'],
        both.map((d) => decl(d, firstMode, firstMode)),
      ),
    )
  }

  // Классы типографики
  for (const g of file.type.groups) {
    for (const s of g.styles) {
      out.push(
        ...block(
          [`.mu-text-${s.name}`],
          [
            `  font: var(--${PREFIX}text-${s.name});`,
            `  letter-spacing: var(--${PREFIX}text-${s.name}-tracking);`,
          ],
        ),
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
