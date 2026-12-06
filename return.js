(() => {
  'use strict';
  const COMPOSER = '#prompt-textarea,textarea[data-testid="prompt-textarea"],form [contenteditable="true"],form textarea';
  const EDIT = 'input,textarea,[contenteditable="true"]';
  const DIALOG = '[role="dialog"],[aria-modal="true"],dialog,[data-testid*="search-modal" i],[data-testid*="search-dialog" i]';
  const SEARCH_LABEL = /\bsearch(?:\s+(?:chats?|conversations?|history|your|projects?|anything|files?))?\b|搜索|搜尋|查找|suche|suchen/i;
  const OPEN_LABEL = /^(?:search(?:\s+(?:chats?|conversations?|history|your chats?|chats, projects, and files))?|搜索(?:聊天|对话|历史记录)?|搜尋(?:聊天|對話)?|查找(?:聊天)?|suche|suchen|chats? suchen|chatverlauf durchsuchen)(?:\s*\(?\s*(?:ctrl|cmd|⌘|strg)\s*\+?\s*k\s*\)?)?$/i;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => String(s || '').replace(/\s+/gu,' ').trim();
  const visible = el => !!el?.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  const get = (sel, root = document) => [...root.querySelectorAll(sel)].filter(visible);
  const label = el => norm([el.getAttribute('aria-label'),el.getAttribute('title'),el.getAttribute('placeholder'),el.textContent].filter(Boolean).join(' '));
  let job = null, toastTimer;
  function status(text, duration=3500) {
    let el = document.getElementById('gptr-v3-toast');
    if (!el) {el=document.createElement('div');el.id='gptr-v3-toast';el.setAttribute('role','status');Object.assign(el.style,{position:'fixed',bottom:'24px',right:'24px',zIndex:'2147483647',background:'#242424',color:'#fff',padding:'10px 15px',borderRadius:'10px',font:'13px/1.5 system-ui,sans-serif',maxWidth:'320px',boxShadow:'0 2px 12px #0004',pointerEvents:'none'});document.body.append(el);}
    el.textContent=text; clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.remove(),duration);
  }
  function searchField() {
    const inputs = get('input:not([type="hidden"]),textarea,[contenteditable="true"][role="combobox"],[contenteditable="true"][role="searchbox"]');
    const ranked = inputs.map(el=>{
      if(el.disabled || el.readOnly || el.closest(COMPOSER))return {el,score:0};
      const l = [el.getAttribute('placeholder'),el.getAttribute('aria-label'),el.getAttribute('data-testid')].filter(Boolean).join(' ');
      const d = el.closest(DIALOG); let score = SEARCH_LABEL.test(l)?6:0;
      if(el.matches('[type="search"],[role="searchbox"]'))score+=5;
      if(el.matches('[role="combobox"]'))score+=2;
      if(d)score+=3;
      if(!d && score<5)score=0;
      if(d && !SEARCH_LABEL.test(l) && !el.matches('[type="search"],[role="searchbox"],[role="combobox"]') && !SEARCH_LABEL.test(label(d.querySelector('h1,h2,[role="heading"]')||d).slice(0,180)))score=0;
      return {el,score};
    }).filter(x=>x.score>=5).sort((a,b)=>b.score-a.score);
    return ranked[0]?.el || null;
  }
  const ACTION = 'button,[role="button"],a,[role="menuitem"],[data-sidebar-item="true"]';
  const outsideChat = el => !el.closest(DIALOG+','+COMPOSER+', [data-message-author-role], [data-testid^="conversation-turn"]');
  const usable = el => outsideChat(el) && !el.disabled && el.getAttribute('aria-disabled')!=='true';
  const searchNames = el => [el.getAttribute('aria-label'),el.getAttribute('title'),norm(el.textContent),...Array.from(el.querySelectorAll('span')).map(x=>norm(x.textContent))];
  function searchButton(){
    const candidates=[...document.querySelectorAll(ACTION)].filter(usable);
    const exact=candidates.filter(el=>/(?:sidebar.*search|search.*(?:chat|conversation|sidebar)|^search-button$)/i.test(el.getAttribute('data-testid')||''));
    const named=candidates.filter(el=>searchNames(el).some(v=>v && (OPEN_LABEL.test(v)||/^(?:search chats?|search conversations?|搜索聊天记录|搜索历史对话|聊天搜索|Chats durchsuchen|Chatverlauf durchsuchen)(?:\s*(?:Ctrl|Strg|⌘|Cmd)\s*\+?\s*K)?$/i.test(v))));
    return exact.find(visible)||named.find(visible)||null;
  }
  function sidebarButton(){
    const all=[...document.querySelectorAll(ACTION)].filter(usable);
    const exact=all.filter(el=>/^(?:open-sidebar-button|sidebar-open-button|expand-sidebar-button)$/.test(el.getAttribute('data-testid')||''));
    const names=all.filter(el=>[el.getAttribute('aria-label'),el.getAttribute('title')].some(v=>v && /^(?:open sidebar|expand sidebar|show sidebar|打开(?:左侧)?边栏|展开(?:左侧)?边栏|显示(?:左侧)?边栏|開啟側邊欄|展開側邊欄|Seitenleiste (?:öffnen|einblenden|erweitern))$/i.test(v)));
    // Hover-only controls may have opacity:0 or visibility:hidden. A known open control
    // can still be clicked programmatically; never click a generic sidebar toggle blindly.
    return exact.find(visible)||names.find(visible)||exact[0]||names[0]||null;
  }
  async function waitForField(valid,ms){
    const until=Date.now()+ms; let field;
    while(valid() && Date.now()<until){if((field=searchField()))return field;await sleep(120);}
    return valid()?searchField():null;
  }
  async function openOfficialSearch(valid){
    let field=searchField();if(field)return field;
    let button=searchButton();
    if(button){button.click();field=await waitForField(valid,1600);if(field||!valid())return field;}
    const opener=sidebarButton();
    if(opener){
      status(chrome.i18n.getMessage('expanding'));
      opener.click();
      const until=Date.now()+4500;
      while(valid() && Date.now()<until){
        if((field=searchField()))return field;
        if((button=searchButton())){button.click();field=await waitForField(valid,2200);if(field||!valid())return field;break;}
        await sleep(120);
      }
    }
    // Final fallback: invoke the webpage's own search shortcut handler internally.
    // No browser shortcut is registered and the user never needs to press a key.
    if(valid()){
      status(chrome.i18n.getMessage('openingFallback'));
      const target=document.activeElement||document.body;
      target.dispatchEvent(new KeyboardEvent('keydown',{key:'k',code:'KeyK',ctrlKey:true,bubbles:true,cancelable:true,composed:true}));
      return await waitForField(valid,2200);
    }
    return null;
  }
  function setQuery(el,text){
    el.focus();
    if(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement){const proto=el instanceof HTMLInputElement?HTMLInputElement.prototype:HTMLTextAreaElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,text);}
    else el.textContent=text;
    el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:text}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function resultScope(field){return field.closest(DIALOG) || (field.getAttribute('aria-controls') && document.getElementById(field.getAttribute('aria-controls'))) || field.closest('[role="search"],[data-testid*="search" i]')?.parentElement || null;}
  function results(root,query){
    if(!root)return [];
    const q=norm(query).toLocaleLowerCase();
    const isResult=el=>el.matches('a[href*="/c/"],a[href*="/share/"],[role="option"],[cmdk-item],[role="menuitem"],[data-testid*="search-result" i]:not([data-testid*="results" i]),[role="listitem"] button');
    let rows=get('a[href*="/c/"],a[href*="/share/"],[role="option"],[cmdk-item],[role="menuitem"],[data-testid*="search-result" i],[role="listitem"] button,button,[role="button"],a[href]',root).filter(el=>{
      if(el.closest('form')?.querySelector(COMPOSER) || el.matches(EDIT) || el.querySelector('input,textarea,[role="searchbox"]'))return false;
      const t=norm(el.innerText || el.textContent).toLocaleLowerCase();
      if(!t)return false;
      return isResult(el) || (el.matches('button,[role="button"],a[href]') && t.includes(q));
    });
    // Keep only one representation per result; prefer the innermost actionable row.
    rows=rows.filter(el=>!rows.some(other=>other!==el && other.contains(el) && isResult(other)));
    rows=rows.filter(el=>!rows.some(other=>other!==el && el.contains(other) && !isResult(el))); 
    return rows.map(el=>({el, semantic:isResult(el), exact:norm(el.innerText||el.textContent).toLocaleLowerCase().includes(q), signature:[el.getAttribute('href'),el.getAttribute('id'),norm(el.innerText||el.textContent)].join('|')}));
  }
  async function restore(marker){
    if(!marker?.text){status(chrome.i18n.getMessage('noMarker'));return;}
    if(job){status(chrome.i18n.getMessage('busy'));return;}
    const j={marker, path:location.pathname};job=j;
    const valid=()=>job===j && location.pathname===j.path;
    try{
      status(chrome.i18n.getMessage('opening'));
      let field=await openOfficialSearch(valid);
      if(!valid())return;
      if(!field){status(chrome.i18n.getMessage('openFailed'),7000);return;}
      const initial=JSON.stringify(results(resultScope(field),marker.text).map(r=>r.signature));
      setQuery(field,marker.text);status(chrome.i18n.getMessage('searching'),15000);
      const begin=Date.now();let stable='',stableAt=begin;
      while(valid() && Date.now()-begin<18000){
        await sleep(180);if(!valid())return;
        if(!visible(field)){const replacement=searchField();if(replacement && (replacement.value??replacement.textContent)===marker.text)field=replacement;else {status(chrome.i18n.getMessage('closed'));return;}}
        if((field.value??field.textContent)!==marker.text){status(chrome.i18n.getMessage('changed'));return;}
        const root=resultScope(field), all=results(root,marker.text);
        const sig=JSON.stringify(all.map(r=>r.signature));if(sig!==stable){stable=sig;stableAt=Date.now();}
        const busy=!!root&&get('[aria-busy="true"],[role="progressbar"],[data-testid*="loading" i]',root).length>0;
        if(busy||Date.now()-begin<1800||Date.now()-stableAt<950)continue;
        if(all.length>1){status(chrome.i18n.getMessage('multiple'),6500);return;}
        if(all.length===1){
          const chosen=all[0],href=chosen.el.closest('a[href]')?.getAttribute('href')||chosen.el.querySelector('a[href*="/c/"]')?.getAttribute('href')||'';
          const expected=marker.path.match(/\/c\/[^/]+/)?.[0];
          const found=href?new URL(href,location.href).pathname.match(/\/c\/[^/]+/)?.[0]:null;
          if(expected&&found&&expected!==found){status(chrome.i18n.getMessage('wrongChat'),6500);return;}
          if(chosen.exact||(chosen.semantic&&sig!==initial)){
            status(chrome.i18n.getMessage('clicked'));chosen.el.click();return;
          }
        }
      }
      if(valid())status(chrome.i18n.getMessage('unconfirmed'),6500);
    }catch(error){console.warn('[GPT Return v3.2]',error);status(chrome.i18n.getMessage('failed'),6500);}
    finally{if(job===j)job=null;}
  }
  chrome.runtime.onMessage.addListener((message,sender)=>{
    if(sender.id!==chrome.runtime.id)return;
    if(message.type==='gptr-marked'){if(job)job=null;status(chrome.i18n.getMessage('marked'));}
    if(message.type==='gptr-return')void restore(message.marker);
  });
})();
