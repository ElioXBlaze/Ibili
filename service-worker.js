/* Ibili 4.2.2.0 · MV3 Service Worker
 * 只做：消息路由、右键菜单、下载、跨站兜底请求、全局设定导出/导入。
 * 业务写操作（三连 / 不感兴趣 / 稍后再看）留在 MAIN world 用页面 fetch，以保留 B 站登录 Cookie。
 */
'use strict';
const VERSION = '4.2.2.0';
const MENUS = new Map();

function cmCreate(o) { return new Promise((res, rej) => chrome.contextMenus.create(o, () => {
  const e = chrome.runtime.lastError; e ? rej(new Error(e.message)) : res();
})); }
function cmRemove(id) { return new Promise(res => chrome.contextMenus.remove(id, () => { void chrome.runtime.lastError; res(); })); }
function dl(o) { return new Promise((res, rej) => chrome.downloads.download(o, id => {
  const e = chrome.runtime.lastError; e ? rej(new Error(e.message)) : res(id);
})); }
function allTabs() { return chrome.tabs.query({}); }
function toTab(tabId, payload) { return new Promise(res => {
  chrome.tabs.sendMessage(tabId, payload, r => { void chrome.runtime.lastError; res(r); });
}); }

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.__ib !== 'ext') return;
  Promise.resolve().then(() => dispatch(msg, sender))
    .then(v => sendResponse({ ok: true, value: v }))
    .catch(e => sendResponse({ ok: false, value: String(e) }));
  return true;
});

async function dispatch(msg, sender) {
  const { op, args = {} } = msg;
  switch (op) {
    case 'download':
      return dl({ url: args.url, filename: args.name || undefined, saveAs: !!args.saveAs });
    case 'menu.register':
      MENUS.set(args.id, { title: args.title });
      await cmRemove(args.id);
      await cmCreate({ id: args.id, title: args.title, contexts: ['page'], documentUrlPatterns: ['*://*.bilibili.com/*', '*://www.hdslb.com/*'] });
      return args.id;
    case 'menu.unregister':
      MENUS.delete(args.id); await cmRemove(args.id); return true;
    case 'menus.list':
      return Array.from(MENUS, ([id, v]) => ({ id, title: v.title }));
    case 'menu.trigger': {
      const tabs = await allTabs();
      for (const t of tabs) if (t.id != null) await toTab(t.id, { __ib: 'ext-tab', type: 'menu.click', id: args.id });
      return true;
    }
    case 'xhr': {
      const init = { method: args.method || 'GET', headers: args.headers || {}, credentials: 'include' };
      if (args.data && init.method !== 'GET' && init.method !== 'HEAD') init.body = typeof args.data === 'string' ? args.data : JSON.stringify(args.data);
      const r = await fetch(args.url, init);
      const txt = await r.text();
      const headers = {}; try { r.headers.forEach((v, k) => { headers[k] = v; }); } catch (e) {}
      return { status: r.status, statusText: r.statusText, responseText: txt, response: txt, responseHeaders: headers, finalUrl: r.url };
    }
    case 'openOptions': return chrome.runtime.openOptionsPage();
    case 'export': {
      const tabs = await allTabs();
      const collected = [];
      for (const t of tabs) {
        if (t.id == null) continue;
        const r = await toTab(t.id, { __ib: 'ext-tab', type: 'collect' });
        if (r && r.ok) collected.push(r.value);
      }
      const storage = await chrome.storage.local.get(null);
      const payload = { app: 'Ibili', version: VERSION, exportedAt: new Date().toISOString(),
        extensionStorage: storage, tabs: collected };
      const url = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
      return dl({ url, filename: 'ibili-settings-' + VERSION + '.json', saveAs: true });
    }
    case 'import': {
      const data = args.data || {};
      if (data.extensionStorage) await chrome.storage.local.set(data.extensionStorage);
      const tabData = (data.tabs && data.tabs[0]) || {};
      const tabs = await allTabs();
      for (const t of tabs) if (t.id != null) await toTab(t.id, { __ib: 'ext-tab', type: 'restore', data: tabData });
      return true;
    }
    case 'reset': {
      await chrome.storage.local.clear();
      const tabs = await allTabs();
      for (const t of tabs) if (t.id != null) await toTab(t.id, { __ib: 'ext-tab', type: 'restore', data: { local: {}, session: {}, cookie: '' } });
      return true;
    }
    case 'reloadAll': {
      const tabs = await allTabs();
      for (const t of tabs) if (t.id != null) await toTab(t.id, { __ib: 'ext-tab', type: 'reload' });
      return true;
    }
    default: throw new Error('unknown ext op: ' + op);
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (tab && tab.id != null) toTab(tab.id, { __ib: 'ext-tab', type: 'menu.click', id: String(info.menuItemId) });
});
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());
chrome.runtime.onInstalled.addListener(() => { chrome.storage.local.set({ ibExtVersion: VERSION }); });
