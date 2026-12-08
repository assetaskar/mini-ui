import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import MiniUI, { MuButton, MuInput } from '../src'

const Root = { render: () => null }

describe('MiniUI', () => {
  it('устанавливается как плагин', () => {
    expect(() => createApp(Root).use(MiniUI)).not.toThrow()
  })

  it('регистрирует компоненты глобально', () => {
    const app = createApp(Root).use(MiniUI)
    expect(app.component('MuButton')).toBe(MuButton)
    expect(app.component('MuInput')).toBe(MuInput)
  })
})
