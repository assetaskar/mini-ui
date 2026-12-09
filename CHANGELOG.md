# Changelog

Все заметные изменения пакета. Формат — [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/), версии — [SemVer](https://semver.org/lang/ru/).

## [Unreleased]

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

[Unreleased]: https://github.com/assetaskar/mini-ui/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/assetaskar/mini-ui/releases/tag/v0.1.0
