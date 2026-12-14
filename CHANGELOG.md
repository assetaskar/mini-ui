# Changelog

Все заметные изменения пакета. Формат — [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии — [SemVer](https://semver.org/lang/ru/).

## [Unreleased]

## [0.4.0] - 2026-12-14

### Added

- `useThemeVars(accent, { mode })` и `themeVars(accent, mode)`: тема из одного цвета акцента автора формы. Задают `--mu-brand`, `--mu-brand-hover` (смешивание с чёрным или белым, как `color-mix(in oklch)`), `--mu-brand-subtle`, `--mu-on-brand` (белый или ink — что контрастнее), `--mu-focus-ring` (акцент; если он бледнее 3:1 на фонах режима — затемнённый или осветлённый ровно до 3:1) и `--mu-brand-text`. `report` показывает получившиеся цвета и контрасты.
- Цветовые утилиты: `contrastRatio`, `pickOnColor`, `relativeLuminance`, `mixWith`.
- Токен `--mu-brand-text` — акцент как текст (ghost-кнопки, ссылки) с контрастом не ниже 4.5:1; при светлом акценте автора затемняется. `MuButton` в варианте `ghost` использует его.
- Тест контраста подтверждает, что цвета не зависят от стиля, поэтому пары из `usage` проверены во всех режимах и стилях.

### Removed

- **BREAKING:** алиасы старых имён переменных без префикса (`--surface`, `--space-3`, `--font-sans`, `--duration-fast`…) — используйте `--mu-*`.
- **BREAKING:** атрибут `data-theme` — используйте `data-mode`.

## [0.3.0] - 2026-12-12

### Added

- Стили темы: `data-style="base | minimal | one-by-one | brutal"` на любом контейнере. Стиль меняет шрифты, радиусы, толщину границ, высоту элементов, регистр подписей и жёсткие тени; цвета задаёт режим.
- Новые токены: `--mu-font-body`, `--mu-font-display`, `--mu-border-width`, `--mu-control-height-sm/md/lg`, `--mu-text-transform-label`, `--mu-shadow-control`, `--mu-shadow-card` (и их смещения `--mu-shadow-*-offset`).
- Вложенные темы: режим и стиль можно задать на вложенном контейнере (например, превью формы внутри кабинета). Контейнер с `data-mode` получает свой фон и цвет текста, с `data-style` — свой шрифт.
- `MuButton` и `MuInput` следуют стилю: высота, толщина границ, радиусы, шрифт, жёсткая тень; подпись поля в стиле brutal — прописными.

### Changed

- **BREAKING:** все CSS-переменные получили префикс `--mu-` (`--surface` → `--mu-surface`, `--text-body` → `--mu-text-body`, `--font-sans` → `--mu-font-body`…). Старые имена пока работают как алиасы и будут удалены в 0.4.0.
- **BREAKING:** режим задаётся атрибутом `data-mode="light | dark"` вместо `data-theme`. `data-theme` пока работает как алиас и будет удалён в 0.4.0.
- В формате `tokens.json` появились `styles` и значения по стилям; группы типографики ссылаются на шрифты `body`, `display`, `mono` вместо `sans`.

## [0.2.0] - 2026-12-05

### Added

- `MuInput`: `v-model`, `label`, `placeholder`, `type`, `hint`, `error`, `disabled`, `id`. Подпись связана с полем через `for`/`id` (`useId`), подсказка и ошибка — через `aria-describedby`, при ошибке ставится `aria-invalid`. Атрибуты и обработчики (`name`, `autocomplete`, `@blur`…) передаются на `<input>`, `class` и `style` — на обёртку. Методы `focus()` и `blur()` через ref.

## [0.1.0] - 2026-11-29

### Added

- Каркас библиотеки: Vite (library mode), TypeScript, Vitest, Storybook, ESLint, Prettier.
- Дизайн-токены: CSS-переменные цветов (темы light/dark через `data-theme`), отступов, радиусов, теней и типографики; классы `.mu-text-*`.
- `style.css` (токены + базовые стили) и отдельный `tokens.css` в пакете.
- Требуется Vue 3.5+ (peer dependency).
- Плагин `MiniUI` (`app.use(MiniUI)`) с глобальной регистрацией компонентов и их типами для шаблонов.
- `MuButton`: варианты `primary`, `secondary`, `ghost`, `danger`; размеры `sm`, `md`, `lg`; `loading` (спиннер, `aria-busy`, блокировка нажатия без потери фокуса), `disabled`, `type`; слот `icon`.

[Unreleased]: https://github.com/assetaskar/mini-ui/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.4.0
[0.3.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.3.0
[0.2.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.1.0
