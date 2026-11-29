# Mini UI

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

Токены берутся из дизайн-системы и лежат в `tokens/tokens.json`. Меняй только его: `src/styles/tokens.css` генерируется (автоматически при сборке и в Storybook), а тест упадёт, если сгенерированный файл устарел.
