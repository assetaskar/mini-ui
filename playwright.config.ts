import { defineConfig, devices } from '@playwright/test'

/**
 * Визуальная регрессия: скриншот каждой истории Storybook во всех стилях и режимах.
 *
 * Эталоны снимаются только на Linux в Docker-образе Playwright (так же, как в CI):
 * шрифты и сглаживание на Windows и macOS отличаются, и сравнение было бы бессмысленным.
 * Скриншоты других платформ попадают в свою папку и в git не коммитятся (см. .gitignore).
 */
export default defineConfig({
  testDir: 'tests/visual',
  testMatch: '*.visual.ts',
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{arg}{ext}',
  fullyParallel: true,
  // Больше потоков не ускоряет: в Docker на Windows сервер Storybook падает с ENOMEM при 8+ браузерах
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
    },
  },
  use: {
    baseURL: 'http://127.0.0.1:6007',
    ...devices['Desktop Chrome'],
    viewport: { width: 1000, height: 700 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    locale: 'ru-RU',
    timezoneId: 'UTC',
  },
  // Собранный Storybook (npm run build-storybook) отдаётся как статика
  webServer: {
    command: 'npx vite preview --outDir storybook-static --host 127.0.0.1 --port 6007 --strictPort',
    url: 'http://127.0.0.1:6007/iframe.html',
    reuseExistingServer: !process.env.CI,
  },
})
