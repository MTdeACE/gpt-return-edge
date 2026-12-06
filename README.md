# GPT Return for Edge

A lightweight Microsoft Edge extension for returning to a marked passage in a long ChatGPT conversation using ChatGPT's built-in chat search.

[简体中文](README.zh-CN.md) · [Changelog](CHANGELOG.md) · [Privacy](PRIVACY.md) · [MIT License](LICENSE)

## Why GPT Return?

Long ChatGPT conversations can be difficult to navigate when older messages are loaded dynamically. Instead of storing scroll coordinates or trying to load historical messages itself, GPT Return stores selected text and delegates navigation to ChatGPT's official search interface.

## Features

- Select a distinctive passage and mark it from the browser's native context menu.
- Return to the marked passage on demand through ChatGPT's own search.
- Automatically attempt to expand a collapsed sidebar and open search.
- Store one marker locally across refreshes; a new marker replaces the previous one.
- Leave the search dialog open when multiple results are found or the match cannot be verified.
- No user keyboard shortcuts, clipboard monitoring, automatic jumps after responses, or third-party dependencies.

## Installation (Microsoft Edge)

1. Download `GPT-Return-Edge-v3.2.0.zip` from the Releases page, if published, or download the repository source ZIP.
2. Extract the archive. Locate the folder containing `manifest.json`.
3. Open `edge://extensions/` in Edge, and enable **Developer mode**.
4. Disable or remove any previous GPT Return installation, then select **Load unpacked** and choose the folder containing `manifest.json`.
5. Refresh ChatGPT.

This extension is installed locally; it is not distributed through the Microsoft Edge Add-ons store. Removing the old installation can remove its saved marker.

## Usage

Menu labels and notifications follow the browser UI language: English (default), Simplified Chinese and Traditional Chinese.

1. Select a short, distinctive phrase in a ChatGPT conversation.
2. Right-click and choose **Mark this passage**.
3. Continue chatting normally. Copying text does not change the marker.
4. Right-click anywhere on the ChatGPT page and choose **Return to marker**.
5. The extension attempts to open official search, fill the saved phrase, and click a unique, sufficiently verified result. ChatGPT controls the actual navigation.

Edge may group the commands in a GPT Return submenu. If the search is ambiguous, choose the correct result yourself. If opening search fails, retry with the sidebar expanded.

## Implementation

```text
manifest.json     Manifest V3 configuration
background.js     Context menus, local storage, tab messages
return.js         Search dialog automation and status notifications
```

The extension uses `contextMenus` and `storage` permissions and runs a content script only on `chatgpt.com` and `chat.openai.com`. It uses visible page controls, with a synthetic page-level search key event as a fallback; no keyboard input is required from the user. It does not call private ChatGPT APIs or scroll through old messages itself.

## Development and verification

No build step, npm packages, or API key is required. Load the repository folder directly as an unpacked extension. With Node.js installed, check syntax:

```sh
node --check background.js
node --check return.js
```

Manual regression checks: marking and ordinary copying; returning with the sidebar open and collapsed; search field population; unique and multiple matches; retention after refresh. Actual signed-in Edge compatibility and exact passage navigation have not been independently verified in this release preparation. ChatGPT can change its search UI and selectors; a unique search result does not guarantee precise passage scrolling.

## Privacy and affiliation

The marker is stored in the browser's extension-local storage and submitted to ChatGPT's official search only when requested. See [PRIVACY.md](PRIVACY.md). GPT Return is an independent project, not affiliated with OpenAI or Microsoft.

Licensed under the [MIT License](LICENSE).
