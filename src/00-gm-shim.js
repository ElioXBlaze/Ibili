/* Ibili 4.3.3.0 · 00-gm-shim.js
 * MAIN world 宿主适配层：把油猴 GM_* / unsafeWindow 翻译成扩展消息 + 本地存储。
 * 必须在 01-config / 10-packs / 前置层 / core 之前执行。
 */
(function () {
  'use strict';
  var W = window, TAG = '__IB_EXT__', EXT_BASE = '', seq = 0;
  var pending = Object.create(null), menuCbs = Object.create(null), menuSeq = 0;

  try { Object.defineProperty(W, 'unsafeWindow', { configurable: true, writable: true, value: W }); }
  catch (e) { try { W.unsafeWindow = W; } catch (e2) {} }

  /* 同步通道：bridge 在 document_start 把扩展基址写进 <html data-ib-ext-base> */
  try {
    var root = document.documentElement;
    if (root) EXT_BASE = root.getAttribute('data-ib-ext-base') || '';
  } catch (e) {}

  W.__IB_GET_EXT_URL__ = function (p) {
    p = String(p || '').replace(/^\/+/, '');
    return EXT_BASE ? EXT_BASE + p : p;
  };

  /* 想完全离线：把 assetRoot 改成 __IB_GET_EXT_URL__(\'assets\')，并把仓库 assets/ 的图片放进包内 assets/ */
  W.__IB_CONFIG__ = W.__IB_CONFIG__ || { version: '4.3.3.0', assetRoot: '', useLocalAssets: false };
  W.__IB_CONFIG__.extBase = EXT_BASE;

  function request(op, args, timeout) {
    return new Promise(function (resolve, reject) {
      var id = TAG + ':' + (++seq);
      var t = setTimeout(function () { delete pending[id]; reject(new Error('bridge timeout: ' + op)); }, timeout || 10000);
      pending[id] = { resolve: resolve, reject: reject, t: t };
      try { W.postMessage({ __ib: 'req', id: id, op: op, args: args || {} }, '*'); }
      catch (e) { clearTimeout(t); delete pending[id]; reject(e); }
    });
  }
  W.__IB_EXT_REQUEST__ = request;

  W.addEventListener('message', function (e) {
    if (e.source !== W) return;
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.__ib === 'base') {
      EXT_BASE = d.base || '';
      try { W.__IB_CONFIG__.extBase = EXT_BASE; } catch (err) {}
      return;
    }
    if (d.__ib === 'res') {
      var p = pending[d.id]; if (!p) return;
      clearTimeout(p.t); delete pending[d.id];
      d.ok ? p.resolve(d.value) : p.reject(new Error(String(d.value)));
      return;
    }
    if (d.__ib === 'menu') {
      var cb = menuCbs[d.id];
      if (typeof cb === 'function') { try { cb(); } catch (err) { console.error('[Ibili] menu', err); } }
    }
  }, false);

  function define(name, fn) {
    if (typeof W[name] !== 'undefined') return;
    try { Object.defineProperty(W, name, { configurable: true, writable: true, value: fn }); }
    catch (e) { try { W[name] = fn; } catch (e2) {} }
  }

  /* ---- 存储：同步 API 只能落到 localStorage，命名空间 ib:gm: ---- */
  var P = 'ib:gm:';
  function ls() { try { return W.localStorage; } catch (e) { return null; } }
  define('GM_getValue', function (k, def) {
    var L = ls(); if (!L) return def;
    try { var v = L.getItem(P + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  });
  define('GM_setValue', function (k, v) { var L = ls(); if (L) try { L.setItem(P + k, JSON.stringify(v)); } catch (e) {} });
  define('GM_deleteValue', function (k) { var L = ls(); if (L) try { L.removeItem(P + k); } catch (e) {} });
  define('GM_listValues', function () {
    var L = ls(), out = []; if (!L) return out;
    try { for (var i = 0; i < L.length; i++) { var k = L.key(i); if (k && k.indexOf(P) === 0) out.push(k.slice(P.length)); } } catch (e) {}
    return out;
  });
  define('GM_addStyle', function (css) {
    try { var st = document.createElement('style'); st.textContent = String(css);
      (document.head || document.documentElement || document).appendChild(st); return st; } catch (e) { return null; }
  });
  define('GM_log', function () { try { console.log.apply(console, ['[Ibili]'].concat([].slice.call(arguments))); } catch (e) {} });
  define('GM_info', { scriptHandler: 'Ibili Extension', version: '4.3.3.0',
    script: { name: 'Ibili', version: '4.3.3.0', namespace: 'https://github.com/ElioXBlaze/Ibili' } });

  /* ---- 网络：页面 fetch 优先（保 B 站登录 Cookie），CORS 失败才转后台 ---- */
  define('GM_xmlhttpRequest', function (d) {
    d = d || {};
    /* ── 包内资源：语包/manifest/version 直接回随包文本；图片类回 304 静默跳过。
       绝不把 /assets/ 请求发到 fetch（页面 CSP 会拦，且违反「全本地化」）。 ── */
    try {
      var _u = String(d && d.url || '');
      if (/\/assets\//.test(_u) && /raw\.githubusercontent\.com|api\.github\.com|github\.com\/[^/]+\/raw\//.test(_u)) {
        var _m = _u.match(/\/main\/(assets\/[^\s?#]+)/);
        var _t = (_m && W.__IB_PACKS__) ? W.__IB_PACKS__[_m[1]] : null;
        var _res = _t == null
          ? { status: 304, statusText: 'Not Modified', readyState: 4, responseText: '', response: '', responseHeaders: '', finalUrl: _u }
          : { status: 200, statusText: 'OK', readyState: 4, responseText: _t, response: _t, responseHeaders: '', finalUrl: _u };
        setTimeout(function () { finish(_res); }, 0);
        return { abort: function () { done = true; } };
      }
    } catch (e) {}
    var opt = { method: String(d.method || 'GET').toUpperCase(), headers: d.headers || {}, credentials: 'include' };
    if (d.data && opt.method !== 'GET' && opt.method !== 'HEAD') {
      opt.body = (typeof d.data === 'string') ? d.data : JSON.stringify(d.data);
    }
    var done = false;
    function finish(v) { if (done) return; done = true; if (d.onload) try { d.onload(v); } catch (e) {} }
    function fail(e) { if (done) return; done = true;
      if (d.onerror) { try { d.onerror(e); } catch (e2) {} }
      else finish({ status: 0, responseText: '', response: '' }); }
    fetch(d.url, opt).then(function (r) {
      return r.text().then(function (txt) {
        var hdr = {}; try { r.headers.forEach(function (v, k) { hdr[k] = v; }); } catch (e) {}
        finish({ status: r.status, statusText: r.statusText, readyState: 4,
          responseText: txt, response: txt, responseHeaders: hdr, finalUrl: r.url });
      });
    }).catch(function (e) {
      request('xhr', { url: d.url, method: opt.method, headers: opt.headers, data: d.data })
        .then(finish).catch(fail);
    });
    return { abort: function () { done = true; } };
  });

  /* ---- 菜单命令：右键菜单由后台代建，点击回传 MAIN 触发回调 ---- */
  function reg(caption, fn, opts) {
    var id = 'ib-menu-' + (++menuSeq);
    menuCbs[id] = fn;
    request('menu.register', { id: id, title: String(caption) })
      .catch(function (e) { console.warn('[Ibili] menu.register failed', e); });
    return id;
  }
  function unreg(id) { delete menuCbs[id]; request('menu.unregister', { id: id }).catch(function () {}); }
  define('GM_registerMenuCommand', reg);
  define('GM_unregisterMenuCommand', unreg);

  var GMObj = W.GM || {};
  GMObj.registerMenuCommand = reg;
  GMObj.unregisterMenuCommand = unreg;
  GMObj.info = { scriptHandler: 'Ibili Extension', version: '4.3.3.0' };
  GMObj.getValue = W.GM_getValue; GMObj.setValue = W.GM_setValue;
  GMObj.deleteValue = W.GM_deleteValue; GMObj.listValues = W.GM_listValues;
  GMObj.xmlHttpRequest = W.GM_xmlhttpRequest; GMObj.addStyle = W.GM_addStyle;
  define('GM', GMObj);

  define('GM_download', function (a, b) {
    var d = (a && typeof a === 'object') ? a : { url: a, name: b };
    return request('download', { url: d.url, name: d.name || '', saveAs: !!d.saveAs });
  });
})();
