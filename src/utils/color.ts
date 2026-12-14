/**
 * Цветовые утилиты темы: контраст по WCAG 2 и смешивание в OKLab — так же, как `color-mix(in oklch, …)`
 * смешивает цвет с чёрным или белым.
 */

export interface Rgb {
  r: number
  g: number
  b: number
}

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

/** `#rgb`, `#rgba`, `#rrggbb` или `#rrggbbaa` → каналы 0…255. Прозрачность не учитывается. */
export function parseHex(hex: string): Rgb {
  const match = HEX_RE.exec(hex.trim())
  if (!match) throw new Error(`Ожидается цвет в формате #rrggbb, получено «${hex}»`)
  let h = match[1]
  if (h.length <= 4) h = [...h].map((c) => c + c).join('')
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

export function isHexColor(value: string): boolean {
  return HEX_RE.test(value.trim())
}

export function toHex({ r, g, b }: Rgb): string {
  const channel = (v: number) =>
    Math.round(Math.min(255, Math.max(0, v)))
      .toString(16)
      .padStart(2, '0')
  return `#${channel(r)}${channel(g)}${channel(b)}`
}

const toLinear = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

const fromLinear = (v: number) =>
  255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055)

/** Относительная яркость по WCAG 2. */
export function relativeLuminance(color: string): number {
  const { r, g, b } = parseHex(color)
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

/** Контраст двух цветов по WCAG 2: от 1 до 21. Порядок аргументов не важен. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

type Lab = [l: number, a: number, b: number]

/*
 * OKLab — пространство Björn Ottosson (2020), на нём работают `oklch()` и `color-mix(in oklch)` в CSS.
 * Коэффициенты матриц взяты из эталонного кода статьи: https://bottosson.github.io/posts/oklab/
 * (они же в CSS Color 4: https://www.w3.org/TR/css-color-4/#color-conversion-code).
 *
 * toOklab: линейный sRGB → LMS (отклик трёх типов колбочек; матрица уже включает sRGB → XYZ → LMS),
 * кубический корень, затем LMS → Lab: L — светлота 0…1, a — зелёный ↔ красный, b — синий ↔ жёлтый.
 * fromOklab: тот же путь в обратную сторону — обратные матрицы и куб вместо корня.
 */

function toOklab(color: string): Lab {
  const { r, g, b } = parseHex(color)
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fromOklab([L, A, B]: Lab): string {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return toHex({
    r: fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  })
}

/**
 * Смешивает цвет с чёрным или белым: `weight` — доля исходного цвета (0…1).
 * Совпадает с `color-mix(in oklch, <color> <weight>, black|white)`: у чёрного и белого нет оттенка,
 * поэтому смешивание в OKLCh и в OKLab даёт один результат.
 */
export function mixWith(color: string, other: 'black' | 'white', weight: number): string {
  const [L, A, B] = toOklab(color)
  const target = other === 'black' ? 0 : 1
  const w = Math.min(1, Math.max(0, weight))
  return fromOklab([L * w + target * (1 - w), A * w, B * w])
}

export interface PickOnColorOptions {
  /** Светлый вариант текста. По умолчанию белый. */
  light?: string
  /** Тёмный вариант текста. По умолчанию ink светлого режима. */
  dark?: string
  /** Другие фоны, на которых этот текст тоже должен читаться (например, hover). */
  alsoOn?: string[]
}

export const INK = '#1b1d1a'
export const WHITE = '#ffffff'

/**
 * Цвет текста поверх заливки `background`: белый или ink — тот, у которого контраст выше.
 * Если указаны `alsoOn`, сравнивается худший контраст по всем фонам.
 */
export function pickOnColor(background: string, options: PickOnColorOptions = {}): string {
  const { light = WHITE, dark = INK, alsoOn = [] } = options
  const backgrounds = [background, ...alsoOn]
  const worst = (fg: string) => Math.min(...backgrounds.map((bg) => contrastRatio(fg, bg)))
  return worst(light) >= worst(dark) ? light : dark
}
