# Разработка Mini UI

Нужен Node 24 (версия в `.nvmrc`).

```sh
npm ci
npm run storybook
```

## Команды

| Команда                      | Что делает                                     |
| ---------------------------- | ---------------------------------------------- |
| `npm run storybook`          | Витрина компонентов на http://localhost:6006   |
| `npm run test`               | Юнит-тесты (Vitest)                            |
| `npm run lint`               | ESLint                                         |
| `npm run typecheck`          | Проверка типов (vue-tsc)                       |
| `npm run build`              | Сборка пакета в `dist/`                        |
| `npm run tokens`             | `tokens/tokens.json` → `src/styles/tokens.css` |
| `npm run changelog`          | Раздел версии из CHANGELOG (текст релиза)      |
| `npm run test:visual`        | Скриншоты историй Storybook (Playwright)       |
| `npm run test:visual:docker` | То же в Docker-образе, как в CI                |

## Токены

Токены берутся из дизайн-системы и лежат в `tokens/tokens.json`. Меняй только его: `src/styles/tokens.css` генерируется (автоматически при сборке и в Storybook), а тест упадёт, если сгенерированный файл устарел.

В стилях компонентов — только `var(--mu-*)`, без цветов и размеров напрямую.

## Визуальные тесты

Каждая история Storybook снимается во всех стилях и режимах и сравнивается с эталонами в `tests/visual/__screenshots__/linux`. Эталоны снимаются только на Linux, в Docker-образе Playwright: на других системах шрифты сглаживаются иначе.

- В PR скриншоты проверяет сценарий `visual`. Если он упал, отличия (эталон, новый скриншот и разница) лежат в артефакте `playwright-report`.
- Если вид изменился намеренно, эталоны обновляются командой ниже: сценарий снимет скриншоты заново и закоммитит их в ветку PR.

```sh
gh workflow run visual.yml --ref <ветка> -f update=true
```

Локально `npm run test:visual` на Windows и macOS сравнивает со своими скриншотами: они лежат в соседней папке и не коммитятся. С эталонами Linux сравнивает `npm run test:visual:docker` (нужен запущенный Docker), а `npm run test:visual:docker -- --update-snapshots=changed` обновляет их. Историю с тегом `no-visual` тесты пропускают.

Версия `@playwright/test` закреплена точно: она должна совпадать с тегом Docker-образа в `visual.yml` и `scripts/visual-docker.ts`. Обновляйте их вместе.

## Ветки и PR

- Одна задача — одна ветка от `main` и один PR.
- Сообщения коммитов — [Conventional Commits](https://www.conventionalcommits.org/ru/): `feat:`, `fix:`, `test:`, `ci:`, `chore:`; ломающие изменения — `feat!:`.
- PR сливается после зелёных `ci` и `visual`.
- Изменения для пользователей записываются в CHANGELOG в том же PR.

## Релиз

1. В PR с изменениями раздел `[Unreleased]` в [CHANGELOG.md](CHANGELOG.md) переименовывается в `[X.Y.Z] - ГГГГ-ММ-ДД`, сверху добавляется пустой `[Unreleased]`, внизу обновляются ссылки сравнения версий. PR сливается в `main`.
2. Локально на свежем `main`:

   ```sh
   git switch main
   git pull
   npm version minor   # или patch / major
   git push --follow-tags
   ```

3. Тег `vX.Y.Z` запускает `release.yml`: проверки, публикация в npm через Trusted Publishing с provenance и GitHub Release с текстом из CHANGELOG.

`npm version` создаёт коммит `chore(release): vX.Y.Z` (формат задан в `.npmrc`). На нём `ci` и `storybook` не запускаются: всё уже проверено в PR, а `release` перепроверяет перед публикацией.

Новая версия появляется в npm через 2–5 минут после завершения `release`.
