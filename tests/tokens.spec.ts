import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildTokensCss, TOKENS_INPUT, TOKENS_OUTPUT, type TokensFile } from '../scripts/tokens'

const file = JSON.parse(readFileSync(TOKENS_INPUT, 'utf8')) as TokensFile
const colors = Object.fromEntries(
  file.color.tokens.map((t) => [t.name, t.value as Record<string, string>]),
)
const themes = file.color.themes.map((t) => t.id)

function luminance(hex: string): number {
  let h = hex.slice(1, 7)
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('tokens.css', () => {
  it('совпадает с tokens.json (запусти npm run tokens, если упало)', () => {
    expect(readFileSync(TOKENS_OUTPUT, 'utf8')).toBe(buildTokensCss(file))
  })

  it('отвергает повторяющиеся имена', () => {
    const broken = structuredClone(file)
    broken.color.tokens.push({ name: 'surface', value: '#000' })
    expect(() => buildTokensCss(broken)).toThrow(/повторяется/)
  })

  it('превращает алиас {token} в var(--token)', () => {
    const withAlias = structuredClone(file)
    withAlias.color.tokens.push({ name: 'link', value: '{brand}' })
    expect(buildTokensCss(withAlias)).toContain('--link: var(--brand);')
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

describe.each(themes)('контраст, тема %s', (theme) => {
  it.each(pairs)('%s на %s ≥ %s:1', (fg, bg, min) => {
    const pick = (name: string) => colors[name][theme] ?? colors[name][themes[0]]
    expect(contrast(pick(fg), pick(bg))).toBeGreaterThanOrEqual(min)
  })
})
