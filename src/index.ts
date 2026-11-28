import type { App, Component, Plugin } from 'vue'

// Компоненты регистрируются здесь по мере появления: { MuButton, MuInput, ... }
const components: Record<string, Component> = {}

export const MiniUI: Plugin = {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },
}

export default MiniUI
