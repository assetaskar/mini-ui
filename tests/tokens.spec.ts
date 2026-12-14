import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildTokensCss, TOKENS_INPUT, TOKENS_OUTPUT, type TokensFile } from '../scripts/tokens'
import { contrastRatio as contrast } from '../src/utils/color'

const file = JSON.parse(readFileSync(TOKENS_INPUT, 'utf8')) as TokensFile
const colors = Object.fromEntries(
  file.color.tokens.map((t) => [t.name, t.value as Record<string, string>]),
)
const themes = file.color.themes.map((t) => t.id)

describe('tokens.css', () => {
  it('совпадает с tokens.json (запусти npm run tokens, если упало)', () => {
    expect(readFileSync(TOKENS_OUTPUT, 'utf8')).toBe(buildTokensCss(file))
  })

  it('отвергает повторяющиеся имена', () => {
    const broken = structuredClone(file)
    broken.color.tokens.push({ name: 'surface', value: '#000' })
    expect(() => buildTokensCss(broken)).toThrow(/повторяется/)
  })

  it('превращает ссылку {token} в var(--mu-token)', () => {
    const withAlias = structuredClone(file)
    withAlias.color.tokens.push({ name: 'link', value: '{brand}' })
    expect(buildTokensCss(withAlias)).toContain('--mu-link: var(--mu-brand);')
  })

  it('отвергает ссылку на неизвестный токен', () => {
    const broken = structuredClone(file)
    broken.color.tokens.push({ name: 'link', value: '{nope}' })
    expect(() => buildTokensCss(broken)).toThrow(/неизвестный токен/)
  })

  it('отвергает значение, в котором смешаны режимы и стили', () => {
    const broken = structuredClone(file)
    broken.color.tokens.push({ name: 'mixed', value: { light: '#fff', brutal: '#000' } })
    expect(() => buildTokensCss(broken)).toThrow(/только режимами/)
  })

  it('отвергает токен со своим значением по стилю, который ссылается на токен режима', () => {
    const broken = structuredClone(file)
    broken.color.tokens.push({ name: 'edge', value: { base: '{ink}', brutal: '{brand}' } })
    expect(() => buildTokensCss(broken)).toThrow(/и от режима, и от стиля/)
  })
})

/** Тело блока по точному списку селекторов. */
function block(css: string, selectors: string): string {
  const start = css.indexOf(`\n${selectors} {`)
  expect(start, `нет блока ${selectors}`).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('\n}', start))
}

describe('режимы и стили', () => {
  const css = buildTokensCss(file)
  const modeIds = file.color.themes.map((t) => t.id)
  const styleIds = (file.styles ?? []).map((s) => s.id)

  it('первый режим и первый стиль действуют на :root', () => {
    expect(css).toContain(`:root,\n[data-mode='${modeIds[0]}'] {`)
    expect(css).toContain(`:root,\n[data-style='${styleIds[0]}'] {`)
  })

  it.each(modeIds.slice(1))('режим %s объявляет все цвета целиком (для вложенных тем)', (mode) => {
    const body = block(css, `[data-mode='${mode}']`)
    for (const t of file.color.tokens) expect(body).toContain(`--mu-${t.name}:`)
  })

  it.each(styleIds.slice(1))('стиль %s объявляет все стилевые токены целиком', (style) => {
    const base = block(css, `:root,\n[data-style='${styleIds[0]}']`)
    const body = block(css, `[data-style='${style}']`)
    const names = [...base.matchAll(/--(mu-[\w-]+):/g)].map((m) => m[1])
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) expect(body).toContain(`--${name}:`)
  })

  it('шорткаты типографики пересчитываются в блоке стиля, а не только на :root', () => {
    expect(block(css, `[data-style='brutal']`)).toContain(
      '--mu-text-heading: 600 24px/30px var(--mu-font-display);',
    )
  })

  it('токены, зависящие от режима и стиля, пересчитываются на каждом элементе', () => {
    const body = block(css, '*,\n::before,\n::after')
    expect(body).toContain('--mu-shadow-control: var(--mu-shadow-control-offset) var(--mu-ink);')
  })

  it('старых имён без префикса и data-theme больше нет', () => {
    expect(css).not.toMatch(/^\s+--(?!mu-)[\w-]+:/m)
    expect(css).not.toContain('data-theme')
  })
})

// Пары взяты из описаний (usage) токенов и README дизайн-системы:
// текст — 4.5:1, границы элементов управления и обводка фокуса — 3:1.
const pairs: [fg: string, bg: string, min: number][] = [
  ['ink', 'surface', 4.5],
  ['ink', 'surface-raised', 4.5],
  ['ink', 'surface-sunken', 4.5],
  ['ink', 'brand-subtle', 4.5],
  ['ink-muted', 'surface', 4.5],
  ['ink-muted', 'surface-raised', 4.5],
  ['ink-muted', 'surface-sunken', 4.5],
  ['brand', 'surface', 4.5],
  ['brand', 'surface-raised', 4.5],
  ['brand', 'brand-subtle', 4.5],
  ['brand-text', 'surface', 4.5],
  ['brand-text', 'surface-raised', 4.5],
  ['on-brand', 'brand', 4.5],
  ['on-brand', 'brand-hover', 4.5],
  ['on-accent', 'accent', 4.5],
  ['danger', 'surface', 4.5],
  ['danger', 'surface-raised', 4.5],
  ['danger', 'danger-subtle', 4.5],
  ['on-danger', 'danger', 4.5],
  ['warning', 'surface', 4.5],
  ['warning', 'warning-subtle', 4.5],
  ['success', 'surface', 4.5],
  ['success', 'success-subtle', 4.5],
  ['surface', 'ink', 4.5], // Tooltip
  ['border-strong', 'surface', 3],
  ['border-strong', 'surface-raised', 3],
  ['focus-ring', 'surface', 3],
  ['focus-ring', 'surface-raised', 3],
  ['focus-ring', 'surface-sunken', 3],
]

// Цвета зависят только от режима: стиль меняет форму, а не цвет. Поэтому проверка контраста
// по режимам покрывает все стили — это и проверяем первым тестом.
const styleIds = (file.styles ?? []).map((s) => s.id)

it('цвета не зависят от стиля', () => {
  for (const t of file.color.tokens) {
    if (typeof t.value === 'string') continue
    for (const key of Object.keys(t.value)) expect(styleIds, t.name).not.toContain(key)
  }
  const css = buildTokensCss(file)
  for (const style of styleIds.slice(1)) {
    const start = css.indexOf(`\n[data-style='${style}'] {`)
    const body = css.slice(start, css.indexOf('\n}', start))
    for (const t of file.color.tokens) expect(body).not.toContain(`--mu-${t.name}:`)
  }
})

describe.each(themes)('контраст, режим %s (все стили)', (theme) => {
  it.each(pairs)('%s на %s ≥ %s:1', (fg, bg, min) => {
    const pick = (name: string) => colors[name][theme] ?? colors[name][themes[0]]
    expect(contrast(pick(fg), pick(bg))).toBeGreaterThanOrEqual(min)
  })
})
