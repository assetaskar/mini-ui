import type { App, Component, Plugin } from 'vue'
import './styles/tokens.css'
import './styles/base.css'
import { MuButton } from './components/Button'
import { MuInput } from './components/Input'

export * from './components/Button'
export * from './components/Input'
export { useThemeVars } from './composables/useThemeVars'
export type { UseThemeVarsOptions, UseThemeVarsReturn } from './composables/useThemeVars'
export { themeVars } from './theme/themeVars'
export type { ThemeMode, ThemeReport, ThemeVars, ThemeVarsResult } from './theme/themeVars'
export { contrastRatio, mixWith, pickOnColor, relativeLuminance } from './utils/color'
export type { PickOnColorOptions } from './utils/color'

const components: Record<string, Component> = { MuButton, MuInput }

export const MiniUI: Plugin = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },
}

export default MiniUI

// Глобальная регистрация через app.use(MiniUI): типы компонентов в шаблонах
declare module 'vue' {
  export interface GlobalComponents {
    MuButton: typeof MuButton
    MuInput: typeof MuInput
  }
}
