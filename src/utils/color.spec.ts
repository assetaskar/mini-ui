import { describe, expect, it } from 'vitest'
import { contrastRatio, mixWith, parseHex, pickOnColor, relativeLuminance, toHex } from './color'

describe('parseHex / toHex', () => {
  it('понимает #rgb, #rrggbb и #rrggbbaa', () => {
    expect(parseHex('#0b6')).toEqual({ r: 0, g: 187, b: 102 })
    expect(parseHex('#0B6B57')).toEqual({ r: 11, g: 107, b: 87 })
    expect(parseHex('1b1d1a8c')).toEqual({ r: 27, g: 29, b: 26 })
  })

  it('отвергает не-hex', () => {
    expect(() => parseHex('red')).toThrow(/#rrggbb/)
    expect(() => parseHex('#12345')).toThrow()
  })

  it('toHex ограничивает каналы и дополняет нулями', () => {
    expect(toHex({ r: -3, g: 7.4, b: 300 })).toBe('#0007ff')
  })
})

describe('contrastRatio', () => {
  it('чёрный на белом — 21:1, одинаковые цвета — 1:1', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(21, 5)
    expect(contrastRatio('#0b6b57', '#0b6b57')).toBe(1)
  })

  it('совпадает с эталонными значениями WCAG', () => {
    // #767676 на белом — известная граница 4.54:1
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5)
  })
})

describe('mixWith', () => {
  it('вес 1 — исходный цвет, вес 0 — чёрный или белый', () => {
    expect(mixWith('#0b6b57', 'black', 1)).toBe('#0b6b57')
    expect(mixWith('#0b6b57', 'black', 0)).toBe('#000000')
    expect(mixWith('#0b6b57', 'white', 0)).toBe('#ffffff')
  })

  it('с чёрным темнеет, с белым светлеет', () => {
    const base = relativeLuminance('#2563eb')
    expect(relativeLuminance(mixWith('#2563eb', 'black', 0.85))).toBeLessThan(base)
    expect(relativeLuminance(mixWith('#2563eb', 'white', 0.85))).toBeGreaterThan(base)
  })
})

describe('pickOnColor', () => {
  it('на тёмной заливке — белый, на светлой — ink', () => {
    expect(pickOnColor('#0b6b57')).toBe('#ffffff')
    expect(pickOnColor('#facc15')).toBe('#1b1d1a')
  })

  it('выбирает лучший по худшему из фонов alsoOn', () => {
    const bg = '#d0004a'
    const hover = '#ff7aa6'
    const pick = pickOnColor(bg, { alsoOn: [hover] })
    const worst = (fg: string) => Math.min(contrastRatio(fg, bg), contrastRatio(fg, hover))
    const other = pick === '#ffffff' ? '#1b1d1a' : '#ffffff'
    expect(worst(pick)).toBeGreaterThanOrEqual(worst(other))
  })
})
