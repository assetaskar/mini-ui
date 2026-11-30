import type { App, Component, Plugin } from 'vue'
import './styles/tokens.css'
import './styles/base.css'
import { MuButton } from './components/Button'

export * from './components/Button'

const components: Record<string, Component> = { MuButton }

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
  }
}
