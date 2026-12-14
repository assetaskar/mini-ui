import type { Preview } from '@storybook/vue3-vite'
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/instrument-sans/700.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/unbounded/600.css'
import '@fontsource/unbounded/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '../src/styles/tokens.css'
import '../src/styles/base.css'
import tokens from '../tokens/tokens.json'

const preview: Preview = {
  globalTypes: {
    mode: {
      description: 'Режим',
      toolbar: {
        title: 'Режим',
        icon: 'mirror',
        items: tokens.color.themes.map((t) => ({ value: t.id, title: t.name })),
        dynamicTitle: true,
      },
    },
    style: {
      description: 'Стиль',
      toolbar: {
        title: 'Стиль',
        icon: 'paintbrush',
        items: tokens.styles.map((s) => ({ value: s.id, title: s.name })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    mode: 'light',
    style: 'base',
  },
  decorators: [
    (story, context) => {
      const root = document.documentElement
      root.setAttribute('data-mode', String(context.globals.mode))
      root.setAttribute('data-style', String(context.globals.style))
      return { components: { story }, template: '<story />' }
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
      },
    },
  },
}

export default preview
