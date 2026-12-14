import { configureAxe } from 'vitest-axe'

/**
 * axe для тестов компонентов. Правило color-contrast выключено: jsdom не считает раскладку
 * и не умеет canvas, поэтому axe не может проверить контраст и только пишет предупреждение
 * «HTMLCanvasElement's getContext() … not implemented». Контраст цветов проверяют тесты токенов
 * (tests/tokens.spec.ts) и тем (src/theme/themeVars.spec.ts).
 */
export const axe = configureAxe({
  rules: { 'color-contrast': { enabled: false } },
})
