# Mini UI

[![ci](https://github.com/assetaskar/mini-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/assetaskar/mini-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@assetaskar/mini-ui)](https://www.npmjs.com/package/@assetaskar/mini-ui)
[![Storybook](https://img.shields.io/badge/Storybook-docs-ff4785)](https://assetaskar.github.io/mini-ui/)

Компоненты Vue 3 на дизайн-токенах: мало вариантов, чёткие состояния, доступность с первого дня.

Документация и живые примеры всех компонентов — в [Storybook](https://assetaskar.github.io/mini-ui/).

## Установка

```sh
npm i @assetaskar/mini-ui
```

Нужен Vue 3.5 или новее.

## Подключение

Стили подключаются один раз, компоненты — глобально через плагин или по одному.

```ts
// main.ts
import { createApp } from 'vue'
import MiniUI from '@assetaskar/mini-ui'
import '@assetaskar/mini-ui/style.css'
import App from './App.vue'

createApp(App).use(MiniUI).mount('#app')
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MuButton, MuInput } from '@assetaskar/mini-ui'

const email = ref('')
</script>

<template>
  <MuInput v-model="email" label="Почта" type="email" hint="Пришлём ссылку для входа" />
  <MuButton type="submit">Войти</MuButton>
</template>
```

| Файл                             | Что внутри                                                           |
| -------------------------------- | -------------------------------------------------------------------- |
| `@assetaskar/mini-ui/style.css`  | Токены и стили компонентов. Подключайте его.                         |
| `@assetaskar/mini-ui/tokens.css` | Только CSS-переменные `--mu-*`, для своих элементов без компонентов. |

## Компоненты

| Компонент  | Главное                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `MuButton` | `variant`: primary, secondary, ghost, danger; `size`: sm, md, lg; `loading`, `disabled`, `type` |
| `MuInput`  | `v-model`, `label` (обязателен), `hint`, `error`, `type`, `placeholder`, `disabled`, `id`       |

Все свойства, состояния и правила «Делай / Не делай» — на странице компонента в [Storybook](https://assetaskar.github.io/mini-ui/).

## Темы

Тема задаётся двумя атрибутами на любом контейнере:

- `data-mode` — `light` или `dark`: цвета и тени;
- `data-style` — `base`, `minimal`, `one-by-one` или `brutal`: шрифты, радиусы, границы, высота элементов.

Без атрибутов действуют `light` и `base`. Темы можно вкладывать: например, превью формы в стиле `brutal` внутри кабинета в стиле `base`.

```html
<html data-mode="light" data-style="base">
  …
  <section data-mode="dark" data-style="brutal">превью формы</section>
</html>
```

Любое значение можно переопределить своей CSS-переменной `--mu-*`. Полный список — на странице «Токены» в Storybook.

### Шрифты

Пакет не содержит файлов шрифтов: загрузите те, что нужны вашим стилям, например через [Fontsource](https://fontsource.org). Если шрифт не загружен, используется системный.

| Стиль        | Шрифты                       |
| ------------ | ---------------------------- |
| `base`       | Instrument Sans              |
| `minimal`    | Inter                        |
| `one-by-one` | Manrope                      |
| `brutal`     | Inter, заголовки — Unbounded |

Нужны начертания 400, 500, 600 и 700 (у Unbounded — 600 и 700).

```sh
npm i @fontsource/instrument-sans
```

```ts
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/instrument-sans/700.css'
```

У Instrument Sans нет кириллицы: русский текст в стиле `base` показывается системным шрифтом.

## Свой акцент

Достаточно одного цвета в формате hex: `useThemeVars` рассчитает hover, подложку, цвет текста поверх заливки и обводку фокуса. Если цвет слишком бледный для текста или обводки, он затемняется (в тёмном режиме — осветляется) до контраста по WCAG, оттенок сохраняется.

```vue
<script setup lang="ts">
import { useThemeVars } from '@assetaskar/mini-ui'

const props = defineProps<{ accent: string; mode: 'light' | 'dark' }>()
const { vars, report } = useThemeVars(() => props.accent, { mode: () => props.mode })
</script>

<template>
  <section :data-mode="mode" data-style="minimal" :style="vars">…</section>
</template>
```

`report` показывает итоговые цвета и их контраст. Без Vue то же самое считает `themeVars(accent, mode)`.

Для своих проверок есть `contrastRatio(a, b)`, `pickOnColor(background)`, `relativeLuminance(color)` и `mixWith(color, 'black' | 'white', weight)`.

## Изменения и участие

- История версий — [CHANGELOG.md](CHANGELOG.md).
- Как разрабатывать и выпускать версии — [CONTRIBUTING.md](CONTRIBUTING.md).
- Ошибки и предложения — [Issues](https://github.com/assetaskar/mini-ui/issues).

Лицензия MIT.
