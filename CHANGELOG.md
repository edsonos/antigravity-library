# Changelog

All notable changes to **Antigravity Library** are documented in this file.

## [0.5.0] - 2026-11-28

### Added
- **Optional Sidebar Favorites Shortcut:** Added a **Sidebar Favorites shortcut** toggle inside **Settings & Appearance** (`showFavoritesShortcut` persisted in `PLUGIN_DATA/appearance.json`). Turning it on/off dynamically adds or removes the `open_favorites` entrypoint from `tools/list` and emits `notifications/tools/list_changed`.

## [0.4.0] - 2026-11-28

### Added
- **Full Internationalization (i18n):** Translated the entire plugin (UI, sidebar entrypoints, tool descriptions, suggested prompts, and backend messages) to **English** as the default language.
- **Language Selector:** Added an instant language switcher (`EN` / `PT-BR` / `ES`) in the top bar and inside **Settings & Appearance**, supporting **English**, **Português (Brasil)**, and **Español**, persisted in `PLUGIN_DATA/appearance.json` with full backward compatibility.

## [0.3.0] - 2026-11-28

### Added
- **Antigravity Chat Integration:** Attach one or multiple files directly to the active conversation context (`ui/update-model-context` + `library://file/{id}` resource template).
- **Agent Messaging:** Quick actions to ask the agent about a file in the current chat or launch a new background conversation (`com.google.antigravity/message` with `target: "new"`).
- **Second Sidebar Entrypoint:** Added `open_favorites` ("Favoritos") alongside `open_library` ("Biblioteca") in both the left sidebar and the conversation side pane.
- **Agent-Driven Filtering:** `open_library` now accepts optional `query`, `type`, `project`, and `sort` arguments and updates the UI via `tool-input` / `tool-result`.
- **Docked Inspector Drawer:** Non-blocking right-side preview panel on desktop that adapts to a slide-over sheet in the narrow side pane.
- **Richer Previews:** Image dimensions + Fit/100% zoom + checkerboard transparency backdrop; safe DOM-only Markdown preview (Formatted / Raw toggle); code line numbers and 1-click copy; safe SVG previews.
- **Multi-Select & Batch Actions:** Hover checkboxes (`Ctrl+Click` / `Shift+Click`) with a floating bar for batch attach, batch favorite, and path copying.
- **Keyboard Shortcuts:** `/`, `Ctrl+K`, arrow navigation, `F`, `G`, `L`, `Esc`.
- **Project Management:** Per-project file counts in the sidebar and inline folder alias renaming (`rename_folder`).

### Changed
- Renamed plugin from *Workspace Library* to **Antigravity Library** (`antigravity-library`).
- Redesigned UI to match Google Antigravity's native design language with full host CSS token mapping, `prefersBorder: false`, `ResizeObserver` auto-resize, semantic file-type tints, and skeleton loaders.
- Replaced the blue square icon background with a clean monochrome SVG icon (`assets/logo.svg`) that adapts to light and dark themes.
- Refactored `ui.html`, `scripts/server.mjs`, `scripts/library.mjs`, and `tests/library.test.mjs` for readability and maintainability.

## [0.2.0]

- Added appearance preferences (`PLUGIN_DATA/appearance.json`) with Host/Light/Dark themes, custom accent color, and Comfortable/Compact density.
- Simplified toolbar and card layout.

## [0.1.0]

- Initial local project and artifact library with Windows folder picker, thumbnailing, text previews, favorites, and Explorer integration.
