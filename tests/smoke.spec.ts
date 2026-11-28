import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import MiniUI from '../src'

describe('MiniUI', () => {
  it('устанавливается как плагин', () => {
    const app = createApp({ render: () => null })
    expect(() => app.use(MiniUI)).not.toThrow()
  })
})
