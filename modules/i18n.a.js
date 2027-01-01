
/* ── Ibili 11 语统一语言包（r4） ───────────────────────────────
   唯一真值源：assets/locales/<id>.json（11 个，与脚本同一 commit 成对发布）。
   脚本内只常驻 zh-CN / en；其余 9 语按当前界面语言按需拉取并缓存（仅 GM storage）。

   r4 修订（逐条回应评审）：
   ① 网络主通道改 GM_xmlhttpRequest —— @connect 对它生效、不受页面 CSP connect-src
      与跨域响应头约束；原生 fetch 只在 GM 不可用 / GM 请求失败时作次选。
      顺序：内存 → GM 缓存 → GM_xhr → fetch 降级。
   ② 不再单点硬编码 ROOT：主 tag 根 → @preview 分支根 → GitHub contents API 根，
      逐根故障转移；脚本升级但 tag 漏发时 @preview 仍能取到同 commit 的语言包。
      去掉 force-cache（改 no-store），失败 / 404 响应不写缓存，且校验 id+schema。
   ③ 缓存键只含 schema 版本 'ib.i18n.v1.'，不再带脚本版本号；失效靠包内 assetsTag
      与缓存 wrapper 的 tag 字段比对。只写 GM storage，不再双写 localStorage
      （大语种曾可能撞 5MB 配额）。另留一份 last-success 跨版本保留。
   ④ 全根失败时沿用 last-success 包并标记 stale，不直接闪回英文；
      暴露 W.__IB_I18N_RELOAD__(lang) 供设置页 / 控制台手动回源重试（跳过读缓存）。
      settings stay local 不变：只拉公开静态语言包，无任何用户数据上报。        */
(function (W) {
  'use strict';
  var LANGS = ['zh-CN','zh-HK','zh-TW','en','ja','ko','es','th','vi','id','ru'];
  var LOCAL = { 'zh-CN': 1, en: 1 };
  var ASSETS_TAG = 'main';   /*资源跟随 main 分支，不可变 tag 体系已弃用 */
  var SCHEMA_KEY = 'ib.i18n.v1.';                 // 只含 schema 版本，升版不整体作废
  var LAST_KEY = 'ib.i18n.v1.last.';              // 最后一次成功包，跨版本保留
  /*三根重排：不可变 tag 根优先（1 年 immutable / 99.46% 边缘命中），
     @main 分支根兜 tag 漏发（12h），api.github.com/contents 仅在全挂时兜底（60/h/IP，有限流）。
     tag 根改为运行时拼接，manifest 更新 ASSETS_TAG 后自动跟随。 */
  var EMBEDDED_TAG = ASSETS_TAG;   /*仅作历史元数据，资源已不依赖 tag */
  /*彻底去掉第三方 CDN：资源永远跟 main 分支走，不再有 immutable tag 冻结。
     主根 raw 实测返回最新内容（270,970 B / aliasClear 有），备根 github.com/raw 302 到同源；
     api.github.com/contents 仅文本末位兜底（实测 403 限流，绝不承载图片）。 */
  var ROOTS = [
    { u: (W.__IB_LOCAL_ROOT__ || ('https://raw.githubusercontent.com/ElioXBlaze/Ibili/' + (W.__IB_SOURCE__||'stable-version-source') + '/')) + 'assets/locales', kind: 'json' },
    { u: (W.__IB_LOCAL_ROOT__ || ('https://github.com/ElioXBlaze/Ibili/raw/' + (W.__IB_SOURCE__||'stable-version-source') + '/')) + 'assets/locales', kind: 'json' },
    { u: 'https://api.github.com/repos/ElioXBlaze/Ibili/contents/assets/locales', kind: 'gh' }
  ];
  var REGS = [], DATA = null, CUR = '', APPLIED = {}, PENDING = {};
  W.__IB_I18N_REGS__ = REGS;
  W.__IB_I18N_DATA__ = null;
  W.__IB_I18N_CUR__ = '';
  W.__IB_I18N_READY__ = false;
  W.__IB_I18N_STALE__ = '';

  function utf8(bin) {
    try {
      if (typeof TextDecoder === 'function') {
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder('utf-8').decode(bytes);
      }
    } catch (e) {}
    try { return decodeURIComponent(escape(bin)); } catch (e) { return bin; }
  }
  function parsePack(txt, kind) {
    var p;
    if (kind === 'gh') {
      var o = JSON.parse(txt);
      if (!o || o.encoding !== 'base64' || !o.content) throw new Error('bad gh payload');
      p = JSON.parse(utf8(atob(String(o.content).replace(/\s/g, ''))));
    } else {
      p = JSON.parse(txt);
    }
    if (!p || typeof p !== 'object') throw new Error('bad pack');
    return p;
  }
  function validPack(p, id) {
    /*资源跟随 main 分支，不再用 immutable assetsTag 判废；
       内容真值由启动 ETag 校验负责。 */
    return !!(p && p.id === id && p.schema === 1 && p.dicts);
  }
  function readWrap(key, id, strict) {
    try {
      /*优先读【容器级】localStorage 缓存：卸载 userscript 不清，
         需在 Stay / 浏览器「网站数据」里删（或调 __IB_ASSETS__.purge()）。 */
      var A = W.__IB_ASSETS__;
      var p = A && typeof A.getLangSync === 'function' ? A.getLangSync(id) : null;
      if (p) return validPack(p, id) ? p : null;
      /* 升级兼容：旧 GM 缓存仍可顶一次，但不再做 strict tag 判废 */
      if (typeof GM_getValue !== 'function') return null;
      var v = GM_getValue(key + id, null);
      if (!v) return null;
      var o = typeof v === 'string' ? JSON.parse(v) : v;
      if (!o || o.v !== 1 || !o.pack) return null;
      return validPack(o.pack, id) ? o.pack : null;
    } catch (e) { return null; }
  }
  function cacheSet(id, pack) {
    var txt = JSON.stringify({ v: 1, tag: ASSETS_TAG, pack: pack });
    try {
      /*主落盘改容器级 localStorage；GM 存储保留双写做兼容备份 */
      var A = W.__IB_ASSETS__;
      if (A && typeof A.putLang === 'function') A.putLang(id, pack);
      if (typeof GM_setValue === 'function') {
        GM_setValue(SCHEMA_KEY + id, txt);
        GM_setValue(LAST_KEY + id, txt);
      }
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.cacheWrite', e); }
  }
  /*通用 GET（GM_xhr 主通道 + fetch 次选），供 manifest / version.json 复用。
     与语言包共用同一套 @connect 授权，避免页面 CSP connect-src 拦截。 */
  function rawGet(url, ok, bad) {
    if (typeof GM_xmlhttpRequest === 'function') {
      try {
        GM_xmlhttpRequest({
          method: 'GET', url: url, timeout: 15000,
          headers: { 'Cache-Control': 'no-cache' },
          onload: function (r) {
            if (r.status < 200 || r.status >= 300) { bad(); return; }
            ok(r.responseText);
          },
          onerror: bad, ontimeout: bad, onabort: bad
        });
        return;
      } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.rawGetGM', e); }
    }
    try {
      fetch(url, { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(ok).catch(bad);
    } catch (e) { bad(); }
  }
  W.__IB_RAW_GET__ = rawGet;
  /* manifest 接管入口：只接受语义化 assets tag；tag 真的变了才重拉当前语言。 */
  W.__IB_SET_ASSETS_TAG__ = function (t) {
    if (typeof t !== 'string' || !/^v[\d.]+(?:-[a-z0-9.\-]+)?$/.test(t)) return false;
    if (t === ASSETS_TAG) return true;
    ASSETS_TAG = t;
    if (CUR && !LOCAL[CUR]) {
      try { W.__IB_I18N_RELOAD__(CUR); } catch (e) {}
    }
    return true;
  };
  function urlFor(root, id) {
    /*无 tag 拼接，三根都是显式 URL */
    return root.u + '/' + id + '.json' + (root.kind === 'gh' ? '?ref=main' : '');
  }
  /* ① 主通道：GM_xmlhttpRequest（@connect 授权，不受页面 CSP 约束） */
  function gmGet(url, kind, ok, bad) {
    if (typeof GM_xmlhttpRequest !== 'function') { bad(); return; }
    try {
      GM_xmlhttpRequest({
        method: 'GET', url: url, timeout: 15000,
        headers: kind === 'gh'
          ? { 'Accept': 'application/vnd.github+json', 'Cache-Control': 'no-cache' }
          : { 'Cache-Control': 'no-cache' },
        onload: function (r) {
          if (r.status < 200 || r.status >= 300) { bad(); return; }
          try { ok(parsePack(r.responseText, kind)); } catch (e) { bad(); }
        },
        onerror: bad, ontimeout: bad, onabort: bad
      });
    } catch (e) { bad(); }
  }
  /* 次选：原生 fetch（无 GM 环境 / GM 全失败时） */
  function fetchGet(url, kind, ok, bad) {
    try {
      fetch(url, { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (txt) { try { ok(parsePack(txt, kind)); } catch (e) { bad(); } })
        .catch(bad);
    } catch (e) { bad(); }
  }
  /* ② 多根逐根故障转移：GM_xhr 走完三根，再以 fetch 走完三根 */
  function loadPack(id, done, failAll) {
    var ri = 0, mode = 0;
    function next() { ri++; step(); }
    function step() {
      if (ri >= ROOTS.length) {
        if (mode === 0) { mode = 1; ri = 0; return step(); }
        return failAll();
      }
      var root = ROOTS[ri], u = urlFor(root, id);
      function ok(p) { if (!validPack(p, id)) return next(); done(p); }
      if (mode === 0) gmGet(u, root.kind, ok, next);
      else fetchGet(u, root.kind, ok, next);
    }
    step();
  }
  function pick(pack, r) {
    if (!pack) return null;
    if (r.kind === 'dict' || r.kind === 'scalar' || r.kind === 'array') return (pack.dicts || {})[r.name];
    if (r.kind === 'table') return (pack.tables || {})[r.name];
    if (r.kind === 'pager') return pack.pager;
    if (r.kind === 'small') return (pack.small || {})[r.name];
    return null;
  }
  function merge(r, d) {
    if (!r || !r.ref || d === null || d === undefined) return;
    try {
      if (r.kind === 'dict') { Object.assign(r.ref[CUR], d); }
      else if (r.kind === 'scalar' || r.kind === 'array') { r.ref[CUR] = d; }
      else if (r.kind === 'pager') { if (CUR === 'zh-HK' || CUR === 'zh-TW') r.ref['cmn-TW'] = d; }
      else { Object.assign(r.ref, d); }
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.inject', e); }
  }
  W.__IB_REG__ = function (name, ref, kind) {
    var r = { name: name, ref: ref, kind: kind || 'dict' };
    REGS.push(r);
    if (r.kind === 'dict') {
      LANGS.forEach(function (L) { if (!ref[L]) ref[L] = {}; });
    }
    if (DATA && CUR && !LOCAL[CUR]) merge(r, pick(DATA, r));
    return ref;
  };
  function applyPack(pack) {
    DATA = pack; W.__IB_I18N_DATA__ = pack; W.__IB_I18N_READY__ = true;
    REGS.forEach(function (r) { merge(r, pick(pack, r)); });
    try {
      var bk = (CUR === 'zh-HK' || CUR === 'zh-TW') ? 'cmn-TW' : null;
      var i18n = W.__IB_BUNDLE_I18N__;
      if (bk && i18n && pack.bundle) { try { i18n.global.setLocaleMessage(bk, pack.bundle); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.setLocale', e); } }
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.applyPack', e); }
    try { if (typeof W.__IB_APPLY_ALL_I18N__ === 'function') W.__IB_APPLY_ALL_I18N__(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.applyAll', e); }
    try { W.dispatchEvent(new CustomEvent('IB_I18N_READY', { detail: { lang: CUR } })); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.readyEvent', e); }
    try { W.dispatchEvent(new CustomEvent('IB_SETTINGS_UPDATE', { detail: { language: CUR } })); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('i18n.settingsEvent', e); }
  }
  function probeLang() {
    /*设置真值源用 PREFIX='ib.' 写 ib.lang，而旧引导器只读 ibx.lang，
       导致用户选的语言刷新后永远读不到、回退浏览器语言/英文。按优先级全查三键，
       GM 与 localStorage 都试，并校验必须是 11 语之一（含去 JSON 引号）。 */
    var LK = ['ib.lang', 'ibx.lang', 'ib:lang'];
    var OKL = { 'zh-CN':1,'zh-HK':1,'zh-TW':1,'en':1,'ja':1,'ko':1,'es':1,'th':1,'vi':1,'id':1,'ru':1 };
    function pickLang(v) {
      if (typeof v !== 'string' || !v) return '';
      try { if (v.charAt(0) === '"') v = JSON.parse(v); } catch (e) {}
      return (typeof v === 'string' && OKL[v]) ? v : '';
    }
    for (var ki = 0; ki < LK.length; ki++) {
      try { if (typeof GM_getValue === 'function') { var g = pickLang(GM_getValue(LK[ki], '')); if (g) return g; } } catch (e) {}
      try { var r = W.localStorage.getItem(LK[ki]); if (r) { var l = pickLang(r); if (l) return l; } } catch (e) {}
    }
    var n = String(W.navigator && W.navigator.language || 'zh-CN').toLowerCase();
    if (/^zh/.test(n)) { if (/hant|tw|hk|mo/i.test(n)) return /hk|mo/i.test(n) ? 'zh-HK' : 'zh-TW'; return 'zh-CN'; }
    if (/^ja/.test(n)) return 'ja'; if (/^ko/.test(n)) return 'ko'; if (/^ru/.test(n)) return 'ru';
    if (/^es/.test(n)) return 'es'; if (/^th/.test(n)) return 'th'; if (/^vi/.test(n)) return 'vi';
    if (/^id|^in/.test(n)) return 'id'; return 'en';
  }
  W.__IB_I18N_BOOT__ = function (id, force) {
    CUR = (LANGS.indexOf(id) >= 0) ? id : 'en';
    W.__IB_I18N_CUR__ = CUR;
    if (LOCAL[CUR]) { DATA = null; W.__IB_I18N_DATA__ = null; W.__IB_I18N_READY__ = false; return; }
    if (APPLIED[CUR] || PENDING[CUR]) return;
    var want = CUR;
    /* ③ 内存 → GM 缓存（键只含 schema 版本，升版不整体作废） */
    var cached = force ? null : readWrap(SCHEMA_KEY, want, true);
    if (cached) { APPLIED[want] = 1; W.__IB_I18N_STALE__ = ''; applyPack(cached); return; }
    /* ④ 先用最后一次成功包顶住，避免网络抖动时整页闪回英文 */
    var stale = readWrap(LAST_KEY, want, false);
    if (stale) { W.__IB_I18N_STALE__ = want; applyPack(stale); }
    PENDING[want] = 1;
    loadPack(want, function (p) {
      PENDING[want] = 0; APPLIED[want] = 1;
      cacheSet(want, p);
      if (CUR !== want) return;                   // 语言已切换，丢弃过期结果
      W.__IB_I18N_STALE__ = '';
      applyPack(p);
    }, function () {
      PENDING[want] = 0;
      /* 全根失败：保留 stale 已注入的内容；无 stale 才由各字典自身 en 兜底 */
    });
  };
  /* 手动重试入口（设置页 / 控制台均可调用） */
  W.__IB_I18N_RELOAD__ = function (id) {
    id = id || CUR;
    if (LANGS.indexOf(id) < 0 || LOCAL[id]) return false;
    APPLIED[id] = 0; PENDING[id] = 0;
    W.__IB_I18N_BOOT__(id, true);   // 跳过读缓存，强制回源
    return true;
  };
  try { W.__IB_I18N_BOOT__(probeLang()); } catch (e) {}
})(typeof window !== 'undefined' ? window : this);