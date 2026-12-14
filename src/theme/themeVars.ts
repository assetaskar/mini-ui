import { color } from '../../tokens/tokens.json'
import { contrastRatio, isHexColor, mixWith, parseHex, pickOnColor, toHex } from '../utils/color'

/** Режим темы: id из `color.themes` в tokens.json (light, dark). */
export type ThemeMode = string

/** CSS-переменные акцента — для `:style` контейнера темы. */
export type ThemeVars = Record<`--mu-${string}`, string>

export interface ThemeReport {
  /** Акцент, приведённый к #rrggbb. */
  brand: string
  /** Цвет hover и pressed у заливки brand. */
  brandHover: string
  /** Текст поверх заливки: белый или ink. */
  onBrand: string
  /** Худший контраст on-brand на brand и brand-hover; нужно ≥ 4.5. */
  onBrandContrast: number
  /** Обводка фокуса: brand, а если он на фонах режима бледнее 3:1 — brand, затемнённый (осветлённый) до 3:1. */
  focusRing: string
  /** Худший контраст обводки фокуса на surface, surface-raised и surface-sunken; нужно ≥ 3. */
  focusRingContrast: number
  /** Акцент как текст (ghost-кнопки, ссылки): сам акцент или затемнённый (осветлённый) до 4.5:1. */
  brandText: string
  /** Худший контраст brand-text на surface и surface-raised; нужно ≥ 4.5. */
  brandTextContrast: number
}

export interface ThemeVarsResult {
  vars: ThemeVars
  report: ThemeReport
}

type ColorToken = { name: string; value: string | Record<string, string> }
const tokens = color.tokens as ColorToken[]
const modes = color.themes.map((t) => t.id)

function token(name: string, mode: ThemeMode): string {
  const value = tokens.find((t) => t.name === name)?.value
  if (value === undefined) throw new Error(`Нет цветового токена «${name}»`)
  if (typeof value === 'string') return value
  return value[mode] ?? value[modes[0]]
}

/**
 * Переменные темы из одного цвета акцента, который выбрал автор формы.
 *
 * - `--mu-brand` — акцент;
 * - `--mu-brand-hover` — акцент, смешанный с чёрным (светлый режим) или белым (тёмный) 85 / 15;
 * - `--mu-brand-subtle` — 12% акцента на `surface-raised` через `color-mix()`;
 * - `--mu-on-brand` — белый или ink, что контрастнее на brand и brand-hover;
 * - `--mu-focus-ring` — brand; если он бледнее 3:1 на surface, surface-raised или surface-sunken,
 *   его смешивают с чёрным (светлый режим) или белым (тёмный), пока контраст не станет достаточным;
 * - `--mu-brand-text` — brand для текста; если он бледнее 4.5:1 на surface и surface-raised,
 *   так же смешивают до 4.5:1.
 *
 * Возвращает `null`, если акцент пустой или не в формате #rrggbb: тогда действуют значения из токенов.
 */
export function themeVars(
  accent: string | null | undefined,
  mode: ThemeMode = modes[0],
): ThemeVarsResult | null {
  if (!accent || !isHexColor(accent)) return null

  const brand = toHex(parseHex(accent))
  const isDark = mode !== modes[0]
  const brandHover = mixWith(brand, isDark ? 'white' : 'black', 0.85)
  const onBrand = pickOnColor(brand, { alsoOn: [brandHover] })
  const onBrandContrast = Math.min(
    contrastRatio(onBrand, brand),
    contrastRatio(onBrand, brandHover),
  )

  const surfaces = ['surface', 'surface-raised', 'surface-sunken'].map((name) => token(name, mode))
  const worstOn = (fg: string, bgs: string[]) => Math.min(...bgs.map((bg) => contrastRatio(fg, bg)))
  // Акцент, который не дотягивает до нужного контраста, смешивается с чёрным (светлый режим)
  // или белым (тёмный) ровно настолько, чтобы дотянуть: оттенок сохраняется
  const towards = isDark ? 'white' : 'black'
  const adjust = (min: number, bgs: string[]) => {
    for (let percent = 100; percent > 0; percent--) {
      const candidate = percent === 100 ? brand : mixWith(brand, towards, percent / 100)
      if (worstOn(candidate, bgs) >= min) return candidate
    }
    return token('ink', mode)
  }

  const textBackgrounds = surfaces.slice(0, 2)
  const focusRing = adjust(3, surfaces)
  const brandText = adjust(4.5, textBackgrounds)

  const report: ThemeReport = {
    brand,
    brandHover,
    onBrand,
    onBrandContrast,
    focusRing,
    focusRingContrast: worstOn(focusRing, surfaces),
    brandText,
    brandTextContrast: worstOn(brandText, textBackgrounds),
  }

  return {
    vars: {
      '--mu-brand': brand,
      '--mu-brand-hover': brandHover,
      '--mu-brand-subtle': 'color-mix(in oklch, var(--mu-brand) 12%, var(--mu-surface-raised))',
      '--mu-on-brand': onBrand,
      '--mu-focus-ring': focusRing,
      '--mu-brand-text': brandText,
    },
    report,
  }
}
