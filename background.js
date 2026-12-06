'use strict';
const PATTERNS = ['https://chatgpt.com/*', 'https://chat.openai.com/*'];
const KEY = 'gptr:v3:marker';
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({id:'mark', title:'标记此段文字', contexts:['selection'], documentUrlPatterns:PATTERNS});
    chrome.contextMenus.create({id:'return', title:'返回标记位置', contexts:['all'], documentUrlPatterns:PATTERNS});
  });
});
async function handleClick(info, tab) {
  if (!tab?.id || !PATTERNS.some(p => (info.pageUrl || tab.url || '').startsWith(p.slice(0,-1)))) return;
  const notify = (message) => chrome.tabs.sendMessage(tab.id, message, {frameId:0});
  try {
    if (info.menuItemId === 'mark') {
      const text = (info.selectionText || '').trim();
      if (!text) return;
      const marker = {text, path: new URL(info.pageUrl || tab.url).pathname, created: Date.now()};
      await chrome.storage.local.set({[KEY]:marker});
      await notify({type:'gptr-marked'});
    } else if (info.menuItemId === 'return') {
      const marker = (await chrome.storage.local.get(KEY))[KEY];
      await notify({type:'gptr-return',marker});
    }
  } catch (e) { console.warn('GPT Return: 请刷新 ChatGPT 页面后重试。',e); }
}
chrome.contextMenus.onClicked.addListener((info,tab)=>{void handleClick(info,tab);});
