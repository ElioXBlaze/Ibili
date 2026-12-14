/* Ibili 4.3.3.0 · src/bridge.js
 * ISOLATED world：window.postMessage <-> chrome.* 的唯一转发点。
 * MAIN world 没有任何 chrome API，所有扩展能力都必须经过这里。
 */
(function () {
  'use strict';
  var BASE = chrome.runtime.getURL('');
  function post(o) { window.postMessage(o, '*'); }

  /* 同步通道：写进 <html> 属性，MAIN 侧 gm-shim 可立即读取 */
  try {
    var root = document.documentElement;
    if (root) root.setAttribute('data-ib-ext-base', BASE);
    else document.appendChild(document.createElement('ib-ext-base')).setAttribute('data-ib-ext-base', BASE);
  } catch (e) {}
  post({ __ib: 'base', base: BASE });

  function send(msg) {
    return new Promise(function (resolve, reject) {
      chrome.runtime.sendMessage(msg, function (r) {
        var err = chrome.runtime.lastError;
        if (err) return reject(new Error(err.message));
        if (!r || !r.ok) return reject(new Error(r && r.value ? String(r.value) : 'no response'));
        resolve(r.value);
      });
    });
  }

  window.addEventListener('message', function (e) {
    if (e.source !== window) return;
    var d = e.data;
    if (!d || d.__ib !== 'req') return;
    handle(d.op, d.args || {}).then(function (v) { post({ __ib: 'res', id: d.id, ok: true, value: v }); })
      .catch(function (err) { post({ __ib: 'res', id: d.id, ok: false, value: String(err) }); });
  }, false);


  /* ── 多线程：把 11 语包（约 3.6 MB）的解析与索引放到 Worker，主线程不解析 ── */
  var I18N_STATS = null, I18N_WORKER = null;
  try {
    I18N_WORKER = new Worker(chrome.runtime.getURL('workers/i18n-worker.js'));
    I18N_WORKER.onmessage = function (e) {
      var d = e.data || {};
      if (d.op === 'ready') I18N_STATS = d.stats || null;
    };
    I18N_WORKER.onerror = function () { I18N_WORKER = null; };
    Promise.all(['zh-CN','zh-HK','zh-TW','en','ja','ko','es','th','vi','id','ru'].map(function (id) {
      return fetch(chrome.runtime.getURL('assets/locales/' + id + '.json'))
        .then(function (r) { return r.text(); })
        .then(function (t) { return { id: id, text: t }; })
        .catch(function () { return null; });
    })).then(function (list) {
      var packs = {};
      list.forEach(function (x) { if (x) packs[x.id] = x.text; });
      if (I18N_WORKER) I18N_WORKER.postMessage({ op: 'preload', packs: packs });
    });
  } catch (e) { I18N_WORKER = null; }

  function handle(op, a) {
    switch (op) {
      case 'download': return send({ __ib: 'ext', op: 'download', args: a });
      case 'menu.register': return send({ __ib: 'ext', op: 'menu.register', args: a });
      case 'menu.unregister': return send({ __ib: 'ext', op: 'menu.unregister', args: a });
      case 'xhr': return send({ __ib: 'ext', op: 'xhr', args: a });
      case 'i18nStats': return Promise.resolve(I18N_STATS);
      case 'getURL': return Promise.resolve(chrome.runtime.getURL(a.path || ''));
      case 'log': console.log.apply(console, ['[Ibili]'].concat(a.args || [])); return Promise.resolve(true);
      case 'openOptions': return send({ __ib: 'ext', op: 'openOptions', args: {} });
      default: return Promise.reject(new Error('unknown bridge op: ' + op));
    }
  }

  /* 后台主动下发的页内操作（导出 / 导入 / 菜单点击 / 刷新） */
  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (!msg || msg.__ib !== 'ext-tab') return;
    try {
      if (msg.type === 'menu.click') { post({ __ib: 'menu', id: msg.id }); sendResponse({ ok: true }); }
      else if (msg.type === 'collect') sendResponse({ ok: true, value: collect() });
      else if (msg.type === 'restore') { restore(msg.data || {}); sendResponse({ ok: true }); }
      else if (msg.type === 'reload') { location.reload(); sendResponse({ ok: true }); }
      else sendResponse({ ok: false, value: 'unknown tab op' });
    } catch (e) { sendResponse({ ok: false, value: String(e) }); }
  });

  function collect() {
    var out = { local: {}, session: {}, cookie: '', href: location.href };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.indexOf('ib:') === 0 || k.indexOf('ibili') === 0 || k.indexOf('IB_') === 0)) out.local[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    try {
      for (var j = 0; j < sessionStorage.length; j++) {
        var k2 = sessionStorage.key(j); if (k2) out.session[k2] = sessionStorage.getItem(k2);
      }
    } catch (e) {}
    /* 导出的配置不包含 Cookie，避免写入登录凭据 */
    return out;
  }

  function restore(data) {
    try {
      Object.keys(data.local || {}).forEach(function (k) { localStorage.setItem(k, data.local[k]); });
      Object.keys(data.session || {}).forEach(function (k) { sessionStorage.setItem(k, data.session[k]); });
      String(data.cookie || '').split(';').forEach(function (c) {
        c = c.trim(); if (c && c.indexOf('=') > 0) { try { document.cookie = c; } catch (e) {} }
      });
    } catch (e) { throw e; }
  }
})();
