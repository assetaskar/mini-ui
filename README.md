# Mini UI

[![ci](https://github.com/assetaskar/mini-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/assetaskar/mini-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@assetaskar/mini-ui)](https://www.npmjs.com/package/@assetaskar/mini-ui)
[![Storybook](https://img.shields.io/badge/Storybook-docs-ff4785)](https://assetaskar.github.io/mini-ui/)

Компоненты Vue 3 на дизайн-токенах: мало вариантов, чёткие состояния, доступность с первого дня.

## Разработка

| Команда             | Что делает                                     |
| ------------------- | ---------------------------------------------- |
| `npm run storybook` | Витрина компонентов на http://localhost:6006   |
| `npm run test`      | Юнит-тесты (Vitest)                            |
| `npm run lint`      | ESLint                                         |
| `npm run typecheck` | Проверка типов (vue-tsc)                       |
| `npm run build`     | Сборка пакета в `dist/`                        |
| `npm run tokens`    | `tokens/tokens.json` → `src/styles/tokens.css` |
| `npm run changelog` | Раздел версии из CHANGELOG (текст релиза)      |

Токены берутся из дизайн-системы и лежат в `tokens/tokens.json`. Меняй только его: `src/styles/tokens.css` генерируется (автоматически при сборке и в Storybook), а тест упадёт, если сгенерированный файл устарел.

Тема задаётся атрибутами `data-mode` (light, dark) и `data-style` (base, minimal, one-by-one, brutal) на любом контейнере, переменные — `--mu-*`.
