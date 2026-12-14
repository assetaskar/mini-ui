import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TokensOverview from './TokensOverview.vue'

const meta = {
  title: 'Токены',
  component: TokensOverview,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof TokensOverview>

export default meta
type Story = StoryObj<typeof meta>

export const Styles: Story = { name: 'Стили', args: { section: 'styles' } }
export const Colors: Story = { name: 'Цвета', args: { section: 'color' } }
export const Typography: Story = { name: 'Типографика', args: { section: 'type' } }
export const Spacing: Story = { name: 'Отступы', args: { section: 'spacing' } }
export const Radius: Story = { name: 'Радиусы', args: { section: 'radius' } }
export const Shadow: Story = { name: 'Тени', args: { section: 'shadow' } }
