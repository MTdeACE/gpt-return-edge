# Privacy

GPT Return saves one marker containing the selected text, conversation pathname and creation timestamp in `chrome.storage.local`. Marking a different passage replaces the existing marker. It persists across page refreshes and is not designed to synchronize across browsers.

When the user chooses Return to marker, the saved text is entered into ChatGPT's own search interface. This search is subject to ChatGPT's data handling policies. The extension itself has no analytics, external network requests or third-party backend. It does not read the clipboard or request clipboard permissions.

Permissions:

- `contextMenus`: show mark and return commands.
- `storage`: store the marker locally.
- Content script matches: `https://chatgpt.com/*` and `https://chat.openai.com/*`.

Remove the extension to remove its local storage. Do not mark sensitive text that you would not want saved locally or submitted to ChatGPT search.
