import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import tokens from '../../tokens/tokens.json' with { type: 'json' }

interface IndexEntry {
  id: string
  title: string
  name: string
  type: 'story' | 'docs'
  importPath: string
  tags?: string[]
}

/** Истории берутся из собранного Storybook; тег `no-visual` исключает историю из скриншотов. */
const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
  entries: Record<string, IndexEntry>
}
const stories = Object.values(index.entries).filter(
  (e) => e.type === 'story' && !e.tags?.includes('no-visual'),
)

/** Запас вокруг истории на скриншоте, px. */
const MARGIN = 16

const modes = tokens.color.themes.map((t) => t.id)
const styles = tokens.styles.map((s) => s.id)

/**
 * Имя файла эталона из имени файла историй и id истории: `mubutton--variants--dark-brutal.png`.
 * Заголовки историй на русском, поэтому берётся не title, а путь.
 */
function fileName(entry: IndexEntry, mode: string, style: string): string {
  const file = entry.importPath
    .split('/')
    .pop()!
    .replace(/\.stories\.\w+$/, '')
    .toLowerCase()
  const story = entry.id.split('--')[1]
  return `${file}--${story}--${mode}-${style}.png`
}

for (const entry of stories) {
  test.describe(`${entry.title} / ${entry.name}`, () => {
    for (const mode of modes) {
      for (const style of styles) {
        test(`${mode}, ${style}`, async ({ page }) => {
          const globals = `mode:${mode};style:${style}`
          await page.goto(
            `/iframe.html?id=${encodeURIComponent(entry.id)}&viewMode=story&globals=${globals}`,
          )
          const root = page.locator('#storybook-root')
          await expect(root).not.toBeEmpty()
          await expect(page.locator('html')).toHaveAttribute('data-style', style)
          await page.evaluate(() => document.fonts.ready)
          // Снимается область истории с запасом: жёсткие тени brutal выходят за её границы
          const box = (await root.boundingBox())!
          const x = Math.max(0, box.x - MARGIN)
          const y = Math.max(0, box.y - MARGIN)
          await expect(page).toHaveScreenshot(fileName(entry, mode, style), {
            fullPage: true,
            clip: {
              x,
              y,
              width: box.x + box.width + MARGIN - x,
              height: box.y + box.height + MARGIN - y,
            },
          })
        })
      }
    }
  })
}
