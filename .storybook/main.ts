import type { StorybookConfig } from '@storybook/vue3-vite'
import type { PluginOption } from 'vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
  // Сборка библиотеки (lib mode и генерация .d.ts) Storybook не нужна
  viteFinal(viteConfig) {
    const withoutDts = (plugins: PluginOption[]): PluginOption[] =>
      plugins.map((p) => {
        if (Array.isArray(p)) return withoutDts(p)
        const isDts = !!p && typeof p === 'object' && 'name' in p && p.name === 'unplugin-dts'
        return isDts ? false : p
      })
    viteConfig.plugins = withoutDts(viteConfig.plugins ?? [])
    if (viteConfig.build) viteConfig.build.lib = false
    return viteConfig
  },
}

export default config
