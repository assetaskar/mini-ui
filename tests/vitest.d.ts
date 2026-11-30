// Типы матчера toHaveNoViolations для Vitest 3+.
// vitest-axe/extend-expect расширяет устаревший глобальный namespace Vi, который Vitest больше не читает.
import 'vitest'
import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any
  interface Matchers<T = any> extends AxeMatchers {}
}
