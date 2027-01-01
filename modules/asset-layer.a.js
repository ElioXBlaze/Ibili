

/*资源层：彻底去 CDN、直连仓库、容器级缓存、启动静默 ETag 校验。
   用户口径：「拉取一次之后就缓存到本地，即使卸载脚本也会留到 stay 这种容器里，得在 stay 的设置里删」。
   · 文本（语包 / manifest / version）→ localStorage  ib.asset.v1.<path>
   · 图片（壁纸 / 角色图 24 张 15MB）→ IndexedDB    ib-assets-v1 / blobs
   · 每次启动对【每个已缓存资源】静默校验一次 ETag：
       文本 GET + If-None-Match → 304 命中 / 200 带全文直接更新并重载 i18n
       图片 HEAD + If-None-Match → 304 命中 / 200 才后台重拉 Blob
     校验全程后台、并发 3、失败静默保留缓存，绝不阻塞首屏、绝不刷屏。
   · 缓存命中时 GM_xhr 立即异步回缓存（零网络延迟）；校验只跑一次（CHECKED 标志）。
   · 彻底无第三方 CDN：脚本内 0 处，@connect 里也删了。
 */
(function (W) {
  'use strict';
  if (W.__IB_ASSETS__) return;
  var REPO = 'ElioXBlaze/Ibili';
  var SRC = W.__IB_SOURCE__ || 'stable-version-source';
  var LR = W.__IB_LOCAL_ROOT__;
  var R0 = LR || ('https://raw.githubusercontent.com/' + REPO + '/' + SRC + '/');
  var R1 = LR || ('https://github.com/' + REPO + '/raw/' + SRC + '/');
  var LS = 'ib.asset.v1.';              /* 文本内容 */
  var ET = 'ib.asset.v1.etag.';         /* 资源 ETag */
  var DB = 'ib-assets-v1', ST = 'blobs';
  var S = { textHit: 0, blobHit: 0, net: 0, etagChecks: 0, etag304: 0,
            etagUpdated: 0, etagFailed: 0, prefetched: 0, prefetchFailed: 0 };
  var _db = null, CHECKED = false, BLOBURLS = {}, MEDIA_SRC = {};

  function pathOf(u) {
    var m = String(u).match(/\/(?:stable|pre)-version-source\/(assets\/[^\s?#]+)/);
    if (m) return m[1];
    m = String(u).match(/\/contents\/(assets\/[^\s?]+)\?ref=/);
    return m ? m[1] : '';
  }
  function isText(p) { return !!p && /\.json$/i.test(p); }
  function etagOf(h) {
    var m = String(h || '').match(/(?:^|\n)\s*etag\s*:\s*([^\r\n]+)/i);
    return m ? m[1].trim() : '';
  }
  function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { W.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { W.localStorage.removeItem(k); } catch (e) {} }
  function readText(p) { return isText(p) ? lsGet(LS + p) : null; }
  function writeText(p, txt, etag) {
    if (!isText(p) || typeof txt !== 'string' || !txt.length) return;
    lsSet(LS + p, txt);
    if (etag) lsSet(ET + p, etag);
  }
  function setET(p, etag) { if (etag) lsSet(ET + p, etag); }

  /* i18n 引导器委托出口（容器级 localStorage，同步读取） */
  function getLangSync(id) {
    var t = readText('assets/locales/' + id + '.json');
    if (!t) return null;
    try { return JSON.parse(t); } catch (e) { return null; }
  }
  function putLang(id, pack) {
    try { writeText('assets/locales/' + id + '.json', JSON.stringify(pack), ''); } catch (e) {}
  }

  /* ── IndexedDB Blob ── */
  function db() {
    if (_db) return Promise.resolve(_db);
    return new Promise(function (res, rej) {
      try {
        var q = W.indexedDB.open(DB, 1);
        q.onupgradeneeded = function () {
          var d = q.result;
          if (!d.objectStoreNames.contains(ST)) d.createObjectStore(ST);
        };
        q.onsuccess = function () { _db = q.result; res(_db); };
        q.onerror = function () { rej(q.error); };
        q.onblocked = function () { rej(new Error('idb blocked')); };
      } catch (e) { rej(e); }
    });
  }
  function idbGet(k) {
    return db().then(function (d) {
      return new Promise(function (res) {
        try {
          var r = d.transaction(ST, 'readonly').objectStore(ST).get(k);
          r.onsuccess = function () { res(r.result || null); };
          r.onerror = function () { res(null); };
        } catch (e) { res(null); }
      });
    }).catch(function () { return null; });
  }
  function idbSet(k, v) {
    return db().then(function (d) {
      return new Promise(function (res) {
        try {
          var t = d.transaction(ST, 'readwrite');
          t.objectStore(ST).put(v, k);
          t.oncomplete = function () { res(true); };
          t.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    }).catch(function () { return false; });
  }
  function fetchBlob(u) {
    return fetch(u, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(60000) })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var ct = r.headers.get('content-type') || 'application/octet-stream';
        return r.arrayBuffer().then(function (ab) { return new Blob([ab], { type: ct }); });
      });
  }
  function applyBlob(p, b) {
    try { if (BLOBURLS[p]) URL.revokeObjectURL(BLOBURLS[p]); } catch (e) {}
    var url = URL.createObjectURL(b); BLOBURLS[p] = url;
    var vn = '--ib-asset-' + p.replace(/^assets\//, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    try { W.document.documentElement.style.setProperty(vn, 'url("' + url + '")'); } catch (e) {}
    /* IB_MEDIA 原地替换（脚本顶层 var 在页面 main world 时可访问；隔离沙盒下靠 CSS 变量兜底） */
    try {
      var M = W.IB_MEDIA;
      if (M && typeof M === 'object') {
        for (var k in M) {
          if (typeof M[k] === 'string' && /\/(?:stable|pre)-version-source\//.test(M[k])) { MEDIA_SRC[k] = M[k]; }
        }
      }
    } catch (e) {}
    return url;
  }

  /* ── 覆盖 GM_xmlhttpRequest：文本命中缓存即零延迟返回；未命中则正常拉并落盘 ── */
  var origGM = W.GM_xmlhttpRequest || (typeof GM_xmlhttpRequest !== 'undefined' ? GM_xmlhttpRequest : null);
  if (typeof origGM === 'function') {
    W.GM_xmlhttpRequest = function (o) {
      try {
        var u = String(o && o.url || ''), p = pathOf(u);
        var h = (o && o.headers) || {};
        /* 校验请求（带 If-None-Match / HEAD）与 api.github 的 gh 包装一律放行，避免递归 */
        if (!p || !isText(p) || /api\.github\.com/.test(u) ||
            (o.method && o.method !== 'GET') || h['If-None-Match'] || h['if-none-match'])
          return origGM(o);
        var cached = readText(p);
        var onload = o.onload;
        if (cached !== null) {
          S.textHit++;
          setTimeout(function () {
            try { onload && onload({ status: 200, responseText: cached, finalUrl: u, responseHeaders: '' }); }
            catch (e) {}
          }, 0);
          return { abort: function () {} };
        }
        var oo = {}; for (var k in o) oo[k] = o[k];
        oo.onload = function (r) {
          try {
            if (r && r.status >= 200 && r.status < 300 && typeof r.responseText === 'string' && r.responseText.length)
              writeText(p, r.responseText, etagOf(r.responseHeaders));
          } catch (e) {}
          try { onload && onload(r); } catch (e) {}
        };
        return origGM(oo);
      } catch (e) { return origGM(o); }
    };
  }
  /* 覆盖通用 GET（manifest / version）：同样缓存优先 */
  var origRaw = W.__IB_RAW_GET__;
  W.__IB_RAW_GET__ = function (url, ok, bad) {
    try {
      var p = pathOf(url);
      if (p && isText(p)) {
        var c = readText(p);
        if (c !== null) { S.textHit++; setTimeout(function () { try { ok(c); } catch (e) {} }, 0); return; }
      }
    } catch (e) {}
    if (origRaw) origRaw(url, ok, bad); else bad();
  };

  /* ── 每次启动一次：静默 ETag 校验（后台并发 3）── */
  function notifyText(p, txt) {
    try {
      var m = p.match(/^assets\/locales\/([a-zA-Z\-]+)\.json$/);
      if (m && typeof W.__IB_I18N_RELOAD__ === 'function') W.__IB_I18N_RELOAD__(m[1]);
    } catch (e) {}
    try { W.dispatchEvent(new CustomEvent('IB_ASSETS_UPDATED', { detail: { path: p, type: 'text' } })); } catch (e) {}
  }
  function validate(it, cb) {
    S.etagChecks++;
    var u = R0 + it.p, done = false;
    function fin() { if (done) return; done = true; cb(); }
    var method = it.blob ? 'HEAD' : 'GET';
    try {
      origGM({
        method: method, url: u, timeout: 20000,
        headers: { 'If-None-Match': it.etag, 'Cache-Control': 'no-cache' },
        onload: function (r) {
          if (r.status === 304) { S.etag304++; fin(); return; }
          if (r.status >= 200 && r.status < 300) {
            var ne = etagOf(r.responseHeaders) || it.etag;
            if (it.blob) {
              fetchBlob(u).then(function (b) {
                if (b && b.size) { idbSet(it.p, b).then(function(ok){ if(ok){ setET(it.p, ne); applyBlob(it.p, b); S.etagUpdated++; } fin(); }); } else fin();
              }).catch(function () { fin(); });
            } else {
              var t = r.responseText;
              if (t && t.length) { writeText(it.p, t, ne); S.etagUpdated++; notifyText(it.p, t); }
              fin();
            }
          } else fin();
        },
        onerror: function () { S.etagFailed++; fin(); },
        ontimeout: function () { S.etagFailed++; fin(); },
        onabort: fin
      });
    } catch (e) { S.etagFailed++; fin(); }
  }
  function checkEtags(tries) {
    if (CHECKED) return;
    tries = tries || 0;
    var items = [];
    try {
      for (var i = 0; i < W.localStorage.length; i++) {
        var k = W.localStorage.key(i);
        if (k && k.indexOf(ET) === 0) {
          var p = k.slice(ET.length), e = lsGet(k);
          if (p && e) items.push({ p: p, etag: e, blob: !isText(p) });
        }
      }
    } catch (e) {}
    if (!items.length) {
      /* 首次启动缓存刚落盘时可能还没收集到：稍后重试（最多 3 次）；
         有可校验项才置 CHECKED，保证「每次启动对每个已缓存资源各校验一次」 */
      if (tries < 3) setTimeout(function () { checkEtags(tries + 1); }, 2000);
      return;
    }
    CHECKED = true;
    var idx = 0;
    function worker() {
      if (idx >= items.length) return;
      var it = items[idx++];
      validate(it, function () { setTimeout(worker, 0); });
    }
    for (var j = 0; j < Math.min(3, items.length); j++) worker();
  }

  /* ── 图片：后台预取（thumbs / characters 优先，full 排后），拉到即缓存并覆盖 URL ── */
  function prefetchMedia() {
    var M = W.IB_MEDIA;
    if (!M || typeof M !== 'object') return;
    var jobs = [];
    for (var k in M) {
      var v = MEDIA_SRC[k] || M[k], m = typeof v === 'string' && v.match(/\/(?:stable|pre)-version-source\/(assets\/(?:scenes|characters)\/[^\s"')]+)/);
      if (m) jobs.push({ key: k, p: m[1], u: R0 + m[1] });
    }
    jobs.sort(function (a, b) {
      var ax = /\/scenes\/full\//.test(a.p) ? 1 : 0, bx = /\/scenes\/full\//.test(b.p) ? 1 : 0;
      return ax - bx;
    });
    var idx = 0;
    function one(j, cb) {
      idbGet(j.p).then(function (b) {
        if (b && b.size) { S.blobHit++; applyBlob(j.p, b); cb(); return; }
        S.net++;
        fetchBlob(j.u).then(function (nb) {
          if (!nb || !nb.size) { cb(); return; }
          return idbSet(j.p, nb).then(function () {
            S.prefetched++; applyBlob(j.p, nb);
            /* 图片 ETag 用 HEAD 补记；拿不到就留空，下次校验自动跳过（静默） */
            try {
              origGM({ method: 'HEAD', url: j.u, timeout: 15000,
                onload: function (r) { setET(j.p, etagOf(r.responseHeaders)); },
                onerror: function () {}, ontimeout: function () {}, onabort: function () {} });
            } catch (e) {}
            cb();
          });
        }).catch(function () { S.prefetchFailed++; cb(); });
      }).catch(cb);
    }
    function worker() {
      if (idx >= jobs.length) return;
      one(jobs[idx++], function () { setTimeout(worker, 0); });
    }
    for (var j = 0; j < Math.min(2, jobs.length); j++) worker();
  }

  /* ── 对外出口 ── */
  function getBlobURL(p, force) {
    var c = force ? Promise.resolve(null) : idbGet(p);
    return c.then(function (b) {
      if (b && b.size) { S.blobHit++; return applyBlob(p, b); }
      S.net++;
      return fetchBlob(R0 + p).then(function (nb) {
        if (!nb) return null;
        /* 等 IndexedDB 真正写完再返回，避免 reload 时命中不到刚缓存的 Blob */
        return idbSet(p, nb).then(function () { S.prefetched++; return applyBlob(p, nb); });
      }).catch(function () { return null; });
    });
  }
  function purge() {
    var n = 0, del = [];
    try {
      for (var i = 0; i < W.localStorage.length; i++) {
        var k = W.localStorage.key(i);
        if (k && (k.indexOf(LS) === 0 || k.indexOf(ET) === 0)) del.push(k);
      }
      del.forEach(function (k) { lsDel(k); n++; });
    } catch (e) {}
    for (var p in BLOBURLS) { try { URL.revokeObjectURL(BLOBURLS[p]); } catch (e) {} }
    BLOBURLS = {};
    return db().then(function (d) {
      return new Promise(function (res) {
        try {
          var t = d.transaction(ST, 'readwrite');
          t.objectStore(ST).clear();
          t.oncomplete = function () { res(n); };
          t.onerror = function () { res(n); };
        } catch (e) { res(n); }
      });
    }).catch(function () { return n; });
  }
  function syncAll(force) {
    if (force) { return purge().then(function(){ CHECKED=false; setTimeout(function(){ checkEtags(); prefetchMedia(); },50); return true; }); }
    var del = [];
    try {
      for (var i = 0; i < W.localStorage.length; i++) {
        var k = W.localStorage.key(i);
        if (k && (k.indexOf(LS) === 0 || k.indexOf(ET) === 0)) del.push(k);
      }
      del.forEach(lsDel);
    } catch (e) {}
    CHECKED = false;
    setTimeout(function () { checkEtags(); prefetchMedia(); }, 50);
    return true;
  }
  function snapshot() {
    var keys = [], bytes = 0;
    try {
      for (var i = 0; i < W.localStorage.length; i++) {
        var k = W.localStorage.key(i);
        if (k && (k.indexOf(LS) === 0 || k.indexOf(ET) === 0)) {
          keys.push(k); bytes += (lsGet(k) || '').length;
        }
      }
    } catch (e) {}
    return {
      localStorageKeys: keys, localStorageBytes: bytes,
      blobURLs: Object.keys(BLOBURLS), stats: JSON.parse(JSON.stringify(S)),
      roots: [R0, R1], idb: DB + '/' + ST, checkedThisBoot: CHECKED,
      persistent: '页面 origin 容器级：卸载 userscript 不清，需在 Stay / 浏览器「网站数据」里删，或调 __IB_ASSETS__.purge()'
    };
  }
  W.__IB_ASSETS__ = {
    roots: [R0, R1], LS: LS, ET: ET, DB: DB + '/' + ST,
    getLangSync: getLangSync, putLang: putLang,
    getBlobURL: getBlobURL, purge: purge, syncAll: syncAll,
    snapshot: snapshot, checkEtags: checkEtags, prefetchMedia: prefetchMedia
  };
  function attach() {
    var E = W.__IB_ENGINEER__;
    if (E && typeof E === 'object') {
      try { E.assetStats = snapshot; E.assetSync = syncAll; E.assetPurge = purge; } catch (e) {}
    }
  }
  try {
    if (W.document && W.document.readyState === 'loading')
      W.document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 900); }, { once: true });
    else setTimeout(boot, 1200);
  } catch (e) { setTimeout(boot, 1200); }
  function boot() {
    try { attach(); } catch (e) {}
    try { checkEtags(); } catch (e) {}     /* 每次启动仅一次 */
    try { prefetchMedia(); } catch (e) {}  /* 后台，不阻塞 */
  }
})(typeof window !== 'undefined' ? window : this);