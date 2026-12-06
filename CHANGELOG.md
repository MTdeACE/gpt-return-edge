# Changelog

## 3.2.0 — 2026-12-06

- Localize native context menus, extension metadata and status notifications in English, Simplified Chinese and Traditional Chinese.
- Use English as the default locale and preserve the existing search and marker logic.
- Add the MIT License and update bilingual documentation.

## 3.1.0 — 2026-12-06

- Attempt to expand a collapsed ChatGPT sidebar automatically before opening official search.
- Wait for search controls to appear; use a synthetic webpage-level search key event as a fallback.
- Preserve the native context-menu marking and return workflow from 3.0.0.
- Keep the latest marker in local extension storage.
- Leave ambiguous search results for manual selection.

## 3.0.0

- Replace clipboard monitoring, user shortcuts and automatic post-response navigation with explicit native context-menu commands.

## 2.0.0

- Switch from custom history scrolling to ChatGPT's built-in search.
