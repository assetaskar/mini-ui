import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { useThemeVars } from '../composables/useThemeVars'
import { contrastRatio, toHex } from '../utils/color'
import { themeVars } from './themeVars'

/** Сетка акцентов: 12 оттенков × 5 уровней светлоты, плюс серые. */
function sampleAccents(): string[] {
  const out: string[] = []
  for (let h = 0; h < 360; h += 30) {
    for (const l of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      const s = 0.8
      const k = (n: number) => (n + h / 30) % 12
      const a = s * Math.min(l, 1 - l)
      const f = (n: number) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))
      out.push(toHex({ r: f(0), g: f(8), b: f(4) }))
    }
  }
  return [...out, '#000000', '#555555', '#999999', '#ffffff']
}

describe('themeVars', () => {
  it('без акцента или с неверным цветом возвращает null', () => {
    expect(themeVars(null)).toBeNull()
    expect(themeVars('')).toBeNull()
    expect(themeVars('teal')).toBeNull()
  })

  it('задаёт brand, hover, subtle, on-brand и focus-ring', () => {
    const result = themeVars('#2563EB', 'light')!
    expect(Object.keys(result.vars).sort()).toEqual([
      '--mu-brand',
      '--mu-brand-hover',
      '--mu-brand-subtle',
      '--mu-brand-text',
      '--mu-focus-ring',
      '--mu-on-brand',
    ])
    expect(result.vars['--mu-brand']).toBe('#2563eb')
    expect(result.vars['--mu-brand-subtle']).toContain('color-mix(in oklch, var(--mu-brand) 12%')
  })

  it('синий: белый текст, обводка фокуса — сам акцент', () => {
    const { report } = themeVars('#2563eb', 'light')!
    expect(report.onBrand).toBe('#ffffff')
    expect(report.onBrandContrast).toBeGreaterThanOrEqual(4.5)
    expect(report.focusRing).toBe('#2563eb')
  })

  it('жёлтый в светлом: текст ink, обводка фокуса — жёлтый, затемнённый до 3:1, а не ink', () => {
    const { report } = themeVars('#facc15', 'light')!
    expect(report.onBrand).toBe('#1b1d1a')
    expect(report.focusRing).not.toBe('#facc15')
    expect(report.focusRing).not.toBe('#1b1d1a')
    expect(report.focusRingContrast).toBeGreaterThanOrEqual(3)
    // затемнили ровно настолько, сколько нужно: на шаг светлее контраст уже меньше 3
    expect(report.focusRingContrast).toBeLessThan(3.2)
  })

  it('фиолетовый в тёмном: обводка фокуса — чуть осветлённый фиолетовый', () => {
    const { report } = themeVars('#7c3aed', 'dark')!
    expect(report.focusRing).not.toBe('#7c3aed')
    expect(report.focusRing).not.toBe('#ecefe8')
    expect(report.focusRingContrast).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(report.focusRing, '#7c3aed')).toBeLessThan(1.2)
  })

  it('жёлтый как текст затемняется, синий остаётся как есть', () => {
    expect(themeVars('#facc15', 'light')!.report.brandText).not.toBe('#facc15')
    expect(themeVars('#2563eb', 'light')!.report.brandText).toBe('#2563eb')
  })

  it('hover в светлом режиме темнее акцента, в тёмном — светлее', () => {
    const light = themeVars('#2563eb', 'light')!.report
    const dark = themeVars('#2563eb', 'dark')!.report
    expect(contrastRatio(light.brandHover, '#ffffff')).toBeGreaterThan(
      contrastRatio('#2563eb', '#ffffff'),
    )
    expect(contrastRatio(dark.brandHover, '#000000')).toBeGreaterThan(
      contrastRatio('#2563eb', '#000000'),
    )
  })

  describe.each(['light', 'dark'])('любой акцент, режим %s', (mode) => {
    const accents = sampleAccents()

    it('обводка фокуса не бледнее 3:1 на всех фонах', () => {
      for (const accent of accents) {
        expect(themeVars(accent, mode)!.report.focusRingContrast, accent).toBeGreaterThanOrEqual(3)
      }
    })

    it('brand-text читается как текст: не бледнее 4.5:1', () => {
      for (const accent of accents) {
        expect(themeVars(accent, mode)!.report.brandTextContrast, accent).toBeGreaterThanOrEqual(
          4.5,
        )
      }
    })

    it('on-brand — лучший из белого и ink на brand и brand-hover', () => {
      for (const accent of accents) {
        const { report } = themeVars(accent, mode)!
        const other = report.onBrand === '#ffffff' ? '#1b1d1a' : '#ffffff'
        const worstOther = Math.min(
          contrastRatio(other, report.brand),
          contrastRatio(other, report.brandHover),
        )
        expect(report.onBrandContrast, accent).toBeGreaterThanOrEqual(worstOther)
      }
    })
  })
})

describe('useThemeVars', () => {
  it('пересчитывается при смене акцента и режима', async () => {
    const accent = ref<string | null>(null)
    const mode = ref('light')
    const { vars, report } = useThemeVars(accent, { mode })
    expect(vars.value).toEqual({})
    expect(report.value).toBeNull()

    accent.value = '#2563eb'
    await nextTick()
    expect(vars.value['--mu-brand']).toBe('#2563eb')
    const lightHover = vars.value['--mu-brand-hover']

    mode.value = 'dark'
    await nextTick()
    expect(vars.value['--mu-brand-hover']).not.toBe(lightHover)
  })

  it('принимает геттер', () => {
    const { vars } = useThemeVars(() => '#7c3aed')
    expect(vars.value['--mu-brand']).toBe('#7c3aed')
  })
})
