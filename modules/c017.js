try {
(function () {
  'use strict';

  const NS = '__IB_UI__';
  if (window[NS]) return;
  window[NS] = true;


  const FETCH_BRIDGE = { patched: false, rewrites: 0, csrfFixed: 0,
    headersCleaned: 0, keepOrigin: 0, wwwRetry: 0, last: [], errors: [] };
  window.__IB_FETCH_BRIDGE__ = FETCH_BRIDGE;
  

  const XHR_BRIDGE = { installed: false, viaFetch: 0, viaFallback: 0, sameSiteOk: 0,
    rewrites: 0, installTargets: [], origWasFunction: false, globalEval: false,
    forcedFetch: true, bridgeMode: false, last: null, errors: [], notes: [] };
  window.__IB_XHR_BRIDGE__ = XHR_BRIDGE;
  (function installBiliXhrBridge() {
    const orig = window.GM_xmlhttpRequest;
    XHR_BRIDGE.origWasFunction = (typeof orig === 'function');
    if (typeof orig !== 'function' || orig.__ibiliBridged) return;
    const BILI_HOST = /^https?:\/\/(?:[a-z0-9-]+\.)?bilibili\.com\//i;
    function readCsrf() {
      try {
        const m = document.cookie.match(/(?:^|;\s*)bili_jct=([^;]*)/);
        return m ? decodeURIComponent(m[1]) : '';
      } catch (e) { return ''; }
    }
    function bridged(d) {
      let url = '';
      try { url = String((d && d.url) || ''); } catch (e) {}
      if (!d || d.__ibiliDirect || !BILI_HOST.test(url)) return orig.apply(this, arguments);
      if ((window.__IB_BRIDGE_INSTALLED__ || (typeof globalThis !== 'undefined' && globalThis.__IB_BRIDGE_INSTALLED__)) &&
          /^https?:\/\/(app|grpc|api\.live|api\.vc|passport)\.bilibili\.com\//i.test(url)) {
        return orig.apply(this, arguments);
      }
      const method = String(d.method || 'GET').toUpperCase();
      const headers = {};
      try {
        const h = d.headers || {};
        if (h && typeof h.forEach === 'function' && !Array.isArray(h)) h.forEach((v, k) => { headers[k] = String(v); });
        else Object.keys(h || {}).forEach(k => { headers[k] = String(h[k]); });
      } catch (e) {}
/* Origin / Referer / Cookie 是保留头，fetch 不允许手动设置，删掉交给浏览器 */
      ['Origin', 'origin', 'Referer', 'referer', 'Cookie', 'cookie'].forEach(k => { delete headers[k]; });
      let body = d.data;
/* 调用点漏传或传空 csrf 时，B 站会直接判 -101 */
      if (method !== 'GET' && method !== 'HEAD' && typeof body === 'string' && /(?:^|&)csrf=(?:&|$)/.test(body)) {
        const csrf = readCsrf();
        if (csrf) body = body.replace(/(^|&)csrf=(?=&|$)/, '$1csrf=' + encodeURIComponent(csrf));
      }
      const opt = { method: method, credentials: 'include', headers: headers };
      if (method !== 'GET' && method !== 'HEAD' && body !== undefined && body !== null) opt.body = body;
      let done = false, ctl = null, timer = null;
      try { if (typeof AbortController !== 'undefined') { ctl = new AbortController(); opt.signal = ctl.signal; } } catch (e) {}
      XHR_BRIDGE.last = { url: url, method: method, at: Date.now() };
      const isWrite = method !== 'GET' && method !== 'HEAD';
      let sameSiteUrl = null;
      const bridgeMode = !!(window.__IB_BRIDGE_INSTALLED__ || (typeof globalThis !== 'undefined' && globalThis.__IB_BRIDGE_INSTALLED__));
      XHR_BRIDGE.bridgeMode = bridgeMode;
      if (!bridgeMode && isWrite && /^https:\/\/api\.bilibili\.com\/x\//i.test(url)) {
        sameSiteUrl = url.replace(/^https:\/\/api\.bilibili\.com/i, 'https://www.bilibili.com');
        XHR_BRIDGE.rewrites++;
      }
      function fallback(err) {
        if (done) return;
        done = true; XHR_BRIDGE.viaFallback++;
        if (XHR_BRIDGE.errors.length < 8) XHR_BRIDGE.errors.push(String((err && err.message) || err));
        try {
          const dd = Object.assign({}, d, { __ibiliDirect: true });
          dd.headers = Object.assign({}, headers, {
            'Cookie': document.cookie || '', 'Referer': 'https://www.bilibili.com/',
            'Origin': 'https://www.bilibili.com'
          });
          return orig.call(window, dd);
        } catch (e) {
          if (typeof d.onerror === 'function') d.onerror(err);
        }
      }
      function deliver(resp, txt, target) {
        if (done) return;
        done = true; XHR_BRIDGE.viaFetch++;
        if (timer) { try { clearTimeout(timer); } catch (e) {} }
        if (target) XHR_BRIDGE.sameSiteOk++;
        let rh = '';
        try { resp.headers.forEach(function (v, k) { rh += k + ': ' + v + '\r\n'; }); } catch (e) {}
        if (typeof d.onload === 'function') {
          d.onload({ responseText: txt, status: resp.status, statusText: resp.statusText,
            responseHeaders: rh, finalUrl: resp.url || url, readyState: 4 });
        }
      }
      function isOk(txt) {
        try { const j = JSON.parse(txt); return j && (j.code === 0 || j.code === '0'); }
        catch (e) { return txt && txt.indexOf('"code":0') >= 0; }
      }
      function runFetch(target, isSame) {
        return (window.__IB_NATIVE_FETCH__ || (typeof globalThis !== 'undefined' && globalThis.__IB_NATIVE_FETCH__) || window.fetch)(target, opt).then(function (resp) {
          return resp.text().then(function (txt) {
            if (isOk(txt)) { deliver(resp, txt, isSame); return true; }
            if (done) return true;
            XHR_BRIDGE.notes.push((isSame ? 'sameSite' : 'origin') + ' code!=0 ' + String(txt).slice(0, 90));
            return false;
          });
        });
      }
      (sameSiteUrl
        ? runFetch(sameSiteUrl, true).then(function (ok) {
            if (ok || done) return true;
            return runFetch(url, false);
          })
        : runFetch(url, false)
      ).then(function (ok) {
        if (!ok && !done) fallback(new Error('B 站接口未返回 code=0（已试主站同站与原域）'));
      }).catch(fallback);
      if (ctl) {
        timer = setTimeout(function () {
          if (!done) { try { ctl.abort(); } catch (e) {} fallback(new Error('timeout')); }
        }, 30000);
      }
      return { abort: function () { done = true; try { if (ctl) ctl.abort(); } catch (e) {} } };
    }
    bridged.__ibiliBridged = true;
    try {
      const targets = [window];
      try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow !== window) targets.push(unsafeWindow); } catch (e) {}
      try { if (typeof globalThis !== 'undefined' && globalThis !== window && targets.indexOf(globalThis) < 0) targets.push(globalThis); } catch (e) {}
      targets.forEach(function (w) {
        try {
          Object.defineProperty(w, 'GM_xmlhttpRequest',
            { value: bridged, writable: true, configurable: true, enumerable: true });
          XHR_BRIDGE.installTargets.push(w === window ? 'window' : 'other');
          XHR_BRIDGE.installed = true;
        } catch (e2) {
          try { w.GM_xmlhttpRequest = bridged; XHR_BRIDGE.installTargets.push('assign');
            XHR_BRIDGE.installed = XHR_BRIDGE.installed || (w.GM_xmlhttpRequest === bridged); } catch (e3) {}
        }
      });
      try {
        window.__IB_BRIDGED_FN__ = bridged;
        (0, eval)('if (typeof GM_xmlhttpRequest === "function") { GM_xmlhttpRequest = window.__IB_BRIDGED_FN__; }');
        XHR_BRIDGE.globalEval = true;
      } catch (e) { XHR_BRIDGE.errors.push('globalEval: ' + e.message); }
      if (!XHR_BRIDGE.installed) XHR_BRIDGE.errors.push('install: all targets failed');
    } catch (e) { XHR_BRIDGE.errors.push('install: ' + e.message); }
  })();

   const VP_CSS = `
 html, body, #ib {
   background-color: var(--ib-homepage-bg, #fff) !important;
 }
 html.ib-dark,.ib-dark {
   --ib-homepage-bg: hsl(230 12% 4%);
   --ib-bg: hsl(230 12% 4%);
   --ib-text-1: hsl(215 19% 98%);
   --ib-text-2: hsl(215 19% 90% / 80%);
   --ib-text-3: hsl(215 19% 82% / 60%);
   --ib-text-4: hsl(215 19% 74% / 40%);
   --ib-elevated: hsl(230 12% 10% / 68%);
   --ib-content: hsl(230 12% 10% / 68%);
   --ib-content-alt: hsl(240 14% 13% / 68%);
   --ib-fill-1: hsl(230 12% 18% / 60%);
   --ib-border-color: hsl(215 19% 90% / 14%);
 }
 :root { color-scheme: light; }
 :root.dark, html.dark, html.bili_dark, html.ib-dark { color-scheme: dark; }
 [data-ib-hidden-switch="1"] { display: none !important; }
 /* 无痕重绘钩子：切换它只触发 style recalc + repaint，视觉零变化，
    也不创建合成层（transform / will-change 反而是残影的元凶）。 */
 .ib-repaint,.ib-repaint { outline: 1px solid transparent !important; }

 [data-ib-wallpaper="1"] {
   position: absolute !important;
   top: 0 !important; left: 0 !important; right: 0 !important;
   bottom: auto !important;
   width: 100% !important;
   height: var(--ib-vh, 100dvh) !important;
   min-height: var(--ib-vh, 100dvh) !important;
   max-height: none !important;
   margin: 0 !important;
   transform: none !important;
   -webkit-transform: none !important;
   will-change: auto !important;
   background-position: center bottom !important;
   background-size: cover !important;
   background-repeat: no-repeat !important;
   pointer-events: none !important;
   overflow: visible !important;
 }
 [data-ib-wallpaper="1"]::before,
 [data-ib-wallpaper="1"]::after {
   content: '' !important;
   position: absolute !important;
   left: 0 !important; right: 0 !important;
   height: var(--ib-vh, 100dvh) !important;
   min-height: var(--ib-vh, 100dvh) !important;
   background-image: var(--ib-wall-src, none) !important;
   background-position: center bottom !important;
   background-size: cover !important;
   background-repeat: no-repeat !important;
   pointer-events: none !important;
   transform: none !important;
   -webkit-transform: none !important;
   will-change: auto !important;
 }
 [data-ib-wallpaper="1"]::before { top: auto !important; bottom: 100% !important; }
 [data-ib-wallpaper="1"]::after  { top: 100% !important; bottom: auto !important; }

 [data-ib-wallwrap="1"] {
   top: 0 !important; left: 0 !important;
   transform: none !important;
   -webkit-transform: none !important;
   will-change: auto !important;
 }
 [data-ib-wallwrap-top="1"] { overflow: visible !important; }

 [data-ib-content="1"] {
   min-height: var(--ib-vh, 100dvh) !important;
   overflow: visible !important;
 }
 [data-ib-content="1"]::after {
   content: '' !important;
   position: absolute !important;
   top: 100% !important; left: 0 !important; right: 0 !important;
   height: var(--ib-vh, 100dvh) !important;
   background-color: var(--ib-homepage-bg-mask, var(--ib-homepage-bg, #fff)) !important;
   backdrop-filter: var(--ib-filter-glass-1, blur(6px));
   -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(6px));
   pointer-events: none !important;
   z-index: 0 !important;
 }
 [data-ib-topsearch="1"] {
   display: flex !important;
   opacity: 1 !important;
   clip-path: inset(0 0 calc((1 - var(--ib-gear-p, 0)) * 100%) 0) !important;
   -webkit-clip-path: inset(0 0 calc((1 - var(--ib-gear-p, 0)) * 100%) 0) !important;
   transform: none !important;
   -webkit-transform: none !important;
   transition: none !important;
   pointer-events: auto !important;
   will-change: auto !important;
 }
 [data-ib-topsearch="1"] input { pointer-events: auto !important; }
 [data-ib-topsearch-wrap="1"] { overflow: visible !important; }

 :root[data-ib-rootwall] { background-image: none !important;
   background-color: transparent !important; }
 #ib.ib-viewport-host,
 :host(.ib-viewport-host) {
   overflow: visible !important;
   height: var(--ib-vh, 100dvh) !important;
   min-height: var(--ib-vh, 100dvh) !important;
   max-height: none !important;
   will-change: auto !important;
 }
 `
  function injectViewportPatch() {
    try {
      let a = document.getElementById('ib-viewport-css');
      if (!a || !a.isConnected) {
        a = document.createElement('style');
        a.id = 'ib-viewport-css';
        a.textContent = VP_CSS;
        (document.head || document.documentElement).appendChild(a);
      }
      const r = ibRoot();
      if (r) {
        let b = r.getElementById ? r.getElementById('ib-viewport-css') : r.querySelector('#ib-viewport-css');
        if (!b || !b.isConnected) {
          b = document.createElement('style');
          b.id = 'ib-viewport-css';
          b.textContent = VP_CSS;
          r.appendChild(b);
        }
      }
      try { syncViewport(); } catch (e) {}
      try { pinWallpaperLayers(); } catch (e) {}
      try { installLogoZone(); } catch (e) {}
    } catch (e) {}
  }
  let vpRaf = 0, lastVh = 0;
  function syncViewport() {
    let h = 0;
    try {
      const vv = window.visualViewport;
      const vvh = Math.round((vv && vv.height) ? vv.height : 0);
      const lih = Math.round(window.innerHeight || 0);
      h = Math.max(lih, vvh + Math.round((vv && vv.offsetTop) ? vv.offsetTop : 0));
    } catch (e) { h = Math.round(window.innerHeight || 0); }
    if (!h || h < 200) return { vh: lastVh, changed: false };
    const changed = h !== lastVh;
    lastVh = h;
    const px = h + 'px';
    try { document.documentElement.style.setProperty('--ib-vh', px); } catch (e) {}
    try {
      const host = document.getElementById('ib') || (ibRoot() && ibRoot().host);
      if (host && host.style) host.style.setProperty('--ib-vh', px);
    } catch (e) {}
    WALL_STATE.vh = h;
    if (changed) forceRepaint();
    return { vh: h, changed: changed };
  }
  function forceRepaint() {
    try {
      const hosts = [document.documentElement];
      try {
        const host = document.getElementById('ib') || (ibRoot() && ibRoot().host);
        if (host && hosts.indexOf(host) < 0) hosts.push(host);
      } catch (e) {}
      hosts.forEach(function (el) {
        try {
          el.classList.add('ib-repaint');
          void el.offsetHeight;
          el.classList.remove('ib-repaint');
        } catch (e) {}
      });
    } catch (e) {}
  }
  function viewportState() {
    syncViewport();
    const out = { vhVar: lastVh, innerHeight: window.innerHeight || 0,
      vvHeight: (window.visualViewport && window.visualViewport.height) || 0,
      tiles: WALL_STATE.tiles, content: WALL_STATE.content,
      srcSyncs: WALL_STATE.srcSyncs, polls: WALL_STATE.polls,
      pollTriggers: WALL_STATE.pollTriggers,
      vvOffsetTop: WALL_STATE.vvOffsetTop,
      gearP: GEAR_STATE.p, gearHits: GEAR_STATE.hits,
      topSearch: GEAR_STATE.topSearch, dockFocus: GEAR_STATE.dockFocus,
      darkMirror: document.documentElement.classList.contains('ib-dark'),
      logoNodes: GEAR_STATE.logoNodes, theme: GEAR_STATE.theme,
      themeSyncs: GEAR_STATE.themeSyncs,
      switchesHidden: GEAR_STATE.switchesHidden,
      frameSyncs: GEAR_STATE.frameSyncs, layers: [] };
    try {
      wallRoots(true).forEach(function (root) {
        let list = [];
        try { list = Array.prototype.slice.call(root.querySelectorAll(
          '[data-ib-wallpaper="1"], [data-ib-content="1"], [style*="100dvh"], [style*="100lvh"]')); } catch (e) { return; }
        list.slice(0, 12).forEach(function (el) {
          try {
            const cs = getComputedStyle(el), r = el.getBoundingClientRect();
            out.layers.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 50),
              h: Math.round(r.height), cssH: cs.height, minH: cs.minHeight,
              pos: cs.position, wall: el.getAttribute('data-ib-wallpaper') === '1',
              content: el.getAttribute('data-ib-content') === '1',
              tiles: el.getAttribute('data-ib-wallpaper') === '1' ? 3 : 0,
              src: (el.style.getPropertyValue('--ib-wall-src') || '').slice(0, 60) });
          } catch (e) {}
        });
      });
    } catch (e) {}
    out.maxDelta = out.layers.reduce(function (m, x) {
      return Math.max(m, Math.abs(x.h - out.vhVar)); }, 0);
    return out;
  }

  const WALL_STATE = { pinned: 0, wraps: 0, scans: 0, resizes: 0,
    observed: false, last: null, content: 0, srcSyncs: 0,
    polls: 0, pollTriggers: 0, vvOffsetTop: 0, tiles: 3 };
  try { window.__IB_WALL_STATE__ = WALL_STATE; } catch (e) {}
  const WALL_SEL = [
    '[style*="background-image"][h-full]',
    '[style*="backgroundImage"][h-full]',
    '[style*="background-image"][class*="h-full"]',
    '[style*="backgroundImage"][class*="h-full"]'
  ].join(',');
  let wallRootsCache = null, wallRootsAt = 0;
  function wallRoots(force) {
    const now = Date.now();
    if (!force && wallRootsCache && now - wallRootsAt < 1500) return wallRootsCache;
    const roots = [document];
    try {
      const r = ibRoot();
      if (r && roots.indexOf(r) < 0) {
        roots.push(r);
        try {
          r.querySelectorAll('*').forEach(function (el) {
            if (el.shadowRoot && roots.indexOf(el.shadowRoot) < 0) roots.push(el.shadowRoot);
          });
        } catch (e) {}
      }
    } catch (e) {}
    wallRootsCache = roots; wallRootsAt = now;
    return roots;
  }
  function isFullWallpaper(el) {
    try {
      const st = el.getAttribute('style') || '';
      if (!/background-image\s*:/i.test(st) && !/backgroundImage\s*:/i.test(st)) return false;
      if (!/url\(/i.test(st)) return false;
/* 只认全屏层：h-inherit（搜索页模式顶部 580px）那张不动 */
      if (!el.hasAttribute('h-full') && !/h-full/.test(String(el.className || ''))) return false;
      const cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && !/absolute|fixed/.test(cs.position)) return false;
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width < (window.innerWidth || 1200) * 0.7) return false;
      return true;
    } catch (e) { return false; }
  }
  function pinWallpaperLayers(force) {
    WALL_STATE.scans++;
    let pinned = 0, wraps = 0;
    wallRoots(!!force).forEach(function (root) {
      let list = [];
      try { list = Array.prototype.slice.call(root.querySelectorAll(WALL_SEL)); } catch (e) { return; }
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (!isFullWallpaper(el)) continue;
        if (el.getAttribute('data-ib-wallpaper') !== '1') {
          try { el.setAttribute('data-ib-wallpaper', '1'); } catch (e) {}
        }
        try {
          const src = el.style.backgroundImage || '';
          if (src && src.indexOf('url(') >= 0 &&
              el.style.getPropertyValue('--ib-wall-src') !== src) {
            el.style.setProperty('--ib-wall-src', src);
            WALL_STATE.srcSyncs++;
          }
        } catch (e) {}
        pinned++;
        let cur = el.parentElement;
        for (let k = 0; k < 3 && cur; k++) {
          try {
            if (cur.getAttribute('data-ib-wallwrap') !== '1') {
              cur.setAttribute('data-ib-wallwrap', '1');
            }
            if (k === 0 && cur.getAttribute('data-ib-wallwrap-top') !== '1') {
              cur.setAttribute('data-ib-wallwrap-top', '1');
            }
            wraps++;
          } catch (e) {}
          cur = cur.parentElement;
        }
      }
    });
    let contentMarked = 0;
    try {
      wallRoots(false).forEach(function (root) {
        let list = [];
        try { list = Array.prototype.slice.call(root.querySelectorAll(
          '[style*="100dvh"][h-full], [style*="100dvh"][class*="h-full"], ' +
          '[bg*="homepage-bg-mask"], [class*="homepage-bg-mask"]')); } catch (e) { return; }
        for (let i = 0; i < list.length; i++) {
          const el = list[i];
          try {
            const cs = getComputedStyle(el);
            if (!/absolute|fixed/.test(cs.position)) continue;
            if (el.getBoundingClientRect().width < (window.innerWidth || 1200) * 0.7) continue;
            if ((el.getAttribute('style') || '').indexOf('background-image') >= 0) continue;
            if (el.getAttribute('data-ib-content') !== '1') {
              el.setAttribute('data-ib-content', '1');
            }
            contentMarked++;
          } catch (e) {}
        }
      });
    } catch (e) {}
    WALL_STATE.content = contentMarked;
    WALL_STATE.pinned = pinned;
    WALL_STATE.wraps = wraps;
    WALL_STATE.last = { at: Date.now(), pinned: pinned, wraps: wraps,
      vh: window.innerHeight || 0 };
    return { pinned: pinned, wraps: wraps, content: contentMarked };
  }
  function onViewportChange() {
    WALL_STATE.resizes++;
    if (vpRaf) return;
    vpRaf = 1;
    const run = function () {
      vpRaf = 0;
      try { syncViewport(); } catch (e) {}
      try { pinWallpaperLayers(); } catch (e) {}
      try { syncScrollGear(); } catch (e) {}
      try { markTopSearch(); } catch (e) {}
      try { scheduleLogoPos(); } catch (e) {}
    };
    try {
      if (window.requestAnimationFrame) window.requestAnimationFrame(run);
      else setTimeout(run, 32);
    } catch (e) { vpRaf = 0; }
  }
  try {
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onViewportChange, { passive: true });
      window.visualViewport.addEventListener('scroll', onViewportChange, { passive: true });
    }
/* 工具栏大小设置变化 / 分屏 / 旋屏 / bfcache 回来 / 回到前台 */
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('orientationchange', onViewportChange, { passive: true });
    window.addEventListener('pageshow', onViewportChange, { passive: true });
    window.addEventListener('focus', onViewportChange, { passive: true });
    document.addEventListener('visibilitychange', onViewportChange, { passive: true });
  } catch (e) {}
  try {
    setInterval(function () {
      if (document.hidden) return; 
      WALL_STATE.polls++;
      let h = 0, off = 0;
      try {
        const vv = window.visualViewport;
        h = Math.max(Math.round(window.innerHeight || 0),
            Math.round((vv && vv.height) ? vv.height : 0) + Math.round((vv && vv.offsetTop) ? vv.offsetTop : 0));
        off = Math.round((vv && vv.offsetTop) ? vv.offsetTop : 0);
      } catch (e) { h = Math.round(window.innerHeight || 0); }
      let darkChanged = false;
      try { darkChanged = syncThemeGuard() || syncDarkMirror(); } catch (e) {}
      try { enforceDisabledSwitches(); } catch (e) {}
      try { syncScrollGear(); } catch (e) {}
      if ((h && h !== lastVh) || off !== WALL_STATE.vvOffsetTop || darkChanged) {
        WALL_STATE.vvOffsetTop = off;
        WALL_STATE.pollTriggers++;
        onViewportChange();
      }
    }, 200);
  } catch (e) {}
/* 页面重建或晚挂载时用单个观察器补齐标记与变量。 */
  let wallMo = null;
  function watchWallRoots() {
    try {
      const r = ibRoot();
      if (!r || WALL_STATE.observed) return;
      if (typeof MutationObserver !== 'function') return;
      wallMo = new MutationObserver(function () {
        try { wallRootsCache = null; } catch (e) {}
        onViewportChange();
        try { scheduleLogoPos(); } catch (e) {}
        try { bindGearScroll(); } catch (e) {}
        try { enforceDisabledSwitches(); } catch (e) {}
      });
      wallMo.observe(r, { childList: true, subtree: true });
      WALL_STATE.observed = true;
      wallRootsCache = null;
    } catch (e) {}
  }
  try {
    syncViewport();
    watchWallRoots();
    installLogoZone();
  } catch (e) {}

  const IB_LOGO_PNG = window.__IB_BRAND_URI__;
/* [名称, 图标, 频道地址] 与顶栏下拉项对应。 */
  const LOGO_CHANNELS = [
    ['番剧','', 'https://www.bilibili.com/anime'],
    ['电影','', 'https://www.bilibili.com/movie'],
    ['中国动画','', 'https://www.bilibili.com/guochuang'],
    ['电视剧','', 'https://www.bilibili.com/tv'],
    ['综艺','', 'https://www.bilibili.com/variety'],
    ['纪录片','', 'https://www.bilibili.com/documentary'],
    ['动画','', 'https://www.bilibili.com/v/douga'],
    ['游戏','', 'https://www.bilibili.com/v/game'],
    ['鬼畜','', 'https://www.bilibili.com/v/kichiku'],
    ['音乐','', 'https://www.bilibili.com/v/music'],
    ['舞蹈','', 'https://www.bilibili.com/v/dance'],
    ['影视','', 'https://www.bilibili.com/v/cinephile'],
    ['娱乐','', 'https://www.bilibili.com/v/ent'],
    ['知识','', 'https://www.bilibili.com/v/knowledge'],
    ['科技','', 'https://www.bilibili.com/v/tech'],
    ['资讯','', 'https://www.bilibili.com/v/information'],
    ['美食','', 'https://www.bilibili.com/v/food'],
    ['生活','', 'https://www.bilibili.com/v/life'],
    ['汽车','', 'https://www.bilibili.com/v/car'],
    ['时尚','', 'https://www.bilibili.com/v/fashion'],
    ['运动','', 'https://www.bilibili.com/v/sports'],
    ['动物圈','', 'https://www.bilibili.com/v/animal'],
    ['VLOG','', 'https://www.bilibili.com/v/life/daily/#/530003'],
    ['搞笑','', 'https://www.bilibili.com/v/life/funny'],
    ['单机游戏','', 'https://www.bilibili.com/v/game/stand_alone'],
    ['虚拟主播','', 'https://www.bilibili.com/v/virtual'],
    ['公益','', 'https://love.bilibili.com'],
    ['课堂','', 'https://www.bilibili.com/mooc'],
    ['专栏','', 'https://www.bilibili.com/read/home'],
    ['直播','', 'https://live.bilibili.com'],
    ['活动','', 'https://www.bilibili.com/blackboard/activity-list.html'],
    ['新知','', 'https://www.bilibili.com/cheese'],
    ['社区中心','', 'https://www.bilibili.com/blackboard/activity-5zJxM3spoS.html'],
    ['新歌热榜','', 'https://www.bilibili.com/v/musicplus']
  ];
  const LOGO_CSS = `
 /* 原生小电视节点在运行时直接移除，不再保留隐身壳 */

/* 纯图标按钮：无底、无边、无圆角、无壳，透明 PNG 直接露出来 */
#ib-logo-btn {
  background: transparent !important;
  transform: none !important;
  -webkit-transform: none !important;
  will-change: auto !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  overflow: visible !important;
}
#ib-logo-btn img { filter: drop-shadow(0 1px 3px rgba(0,0,0,.28)); }

/* 分区面板沿用设置页设计变量。 */
#ib-zone-panel {
  border-radius: var(--ib-radius, 12px) !important;
  border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
  background: var(--ib-elevated, hsl(0 0% 100% / .68)) !important;
  color: var(--ib-text-1, #18191c) !important;
  box-shadow: var(--ib-shadow-4, 0 18px 54px rgba(0,0,0,.22)) !important;
  backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  -webkit-backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
#ib-zone-panel[hidden] { display:none !important; }
#ib-zone-panel .ibz-title { color: var(--ib-text-1, #18191c) !important; }
#ib-zone-panel .ibz-close { color: var(--ib-text-3, #9499a0) !important; }
#ib-zone-panel .ibz-item {
  display: flex !important; align-items: center !important; gap: 8px !important;
  padding: 8px 10px !important; text-decoration: none !important;
  color: var(--ib-text-1, #18191c) !important;
  font-size: 12.5px !important; font-weight: 500 !important;
  border-radius: var(--ib-radius-half, 8px) !important; }
#ib-zone-panel .ibz-item:hover {
  background: var(--ib-fill-2, rgba(128,128,128,.14)) !important; }
#ib-zone-panel .link-list { list-style: none !important; margin: 0 !important;
  padding: 0 !important; min-width: 120px !important; }
#ib-zone-panel .ibz-grid { display: flex !important; gap: 14px !important;
  flex-wrap: wrap !important; }
/* 线性小圆点代替 emoji，颜色跟随主题色 */
/* 复用全局频道图标，尺寸保持一致。 */
/* 图标自带配色，不用单色覆盖。 */
#ib-zone-panel .svg-icon { width: 20px !important; height: 20px !important;
  flex: 0 0 20px !important; }
#ib-zone-panel .link-item a { display: flex !important; align-items: center !important;
  gap: 8px !important; }
#ib-zone-panel .ibz-title { display: none !important; }   /* 原生 pop 无标题 */
#ib-zone-panel .ibz-grid { background: transparent !important; }
#ib-zone-panel .ibz-item:hover,
#ib-zone-panel .ibz-item:focus-visible {
  border-color: var(--ib-theme-color, #00a1d6) !important;
  color: var(--ib-theme-color, #00a1d6) !important;
  background: var(--ib-fill-2, rgba(128,128,128,.20)) !important;
  transform: translateY(-1px);
}
`;
  const LOGO_ZONE = {
    installed: false, enabled: true, ui: 'fallback', clicks: 0, dbls: 0,
    panelOpen: false, positions: 0, removed: 0, lastClick: 0, clickTimer: 0,
    lastGoHomeAt: 0, last: null,
    nav: function (u) { try { location.href = u; } catch (e) {} },
    reload: function () { try { location.reload(); } catch (e) {} }
  };
  try { window.__IB_LOGO_ZONE__ = LOGO_ZONE; } catch (e) {}
  function logoZoneEnabled() {
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue('ib.logoZoneEntry', true);
        return v !== false && v !== 'false' && v !== 0;
      }
    } catch (e) {}
    try {
      const v = window.localStorage.getItem('ib.logoZoneEntry');
      if (v !== null) return v !== 'false' && v !== '0';
    } catch (e) {}
    return true;   /* 默认开 */
  }
  function logoSetEnabled(on) {
    try { if (typeof GM_setValue === 'function') GM_setValue('ib.logoZoneEntry', !!on); } catch (e) {}
    try { window.localStorage.setItem('ib.logoZoneEntry', on ? 'true' : 'false'); } catch (e) {}
    try { installLogoZone(); } catch (e) {}
    return logoZoneEnabled();
  }
  function addLogoCss() {
    addLogoFrameCss();
    try { watchLogoFrames(); } catch (e) {}
    logoRoots().forEach(function (root) {
      try {
        const isDoc = (root === document);
        let el = isDoc ? document.getElementById('ib-logo-css')
          : (root.getElementById ? root.getElementById('ib-logo-css') : root.querySelector('#ib-logo-css'));
        if (el && el.isConnected) return;
        const st = document.createElement('style');
        st.id = 'ib-logo-css';
        st.textContent = LOGO_CSS;
        (isDoc ? (document.head || document.documentElement) : root).appendChild(st);
      } catch (e) {}
    });
  }
  function logoRoots() {
    const out = [];
    try {
      wallRoots().forEach(function (r) {
        if (out.indexOf(r) < 0) out.push(r);
        let frames = [];
        try { frames = Array.prototype.slice.call(r.querySelectorAll('iframe')); } catch (e) { return; }
        frames.forEach(function (f) {
          let d = null;
          try { d = f.contentDocument; } catch (e) { return; }   /* 跨域安静跳过 */
          if (d && d.documentElement && out.indexOf(d) < 0) out.push(d);
        });
      });
    } catch (e) {}
    try { window.__IB_LOGO_FRAMES__ = out.filter(function (r) { return r !== document; }).length; } catch (e) {}
    return out.length ? out : [document];
  }
/* iframe 晚挂载 / 内容懒加载：load 事件 + 低频幂等重扫双重保障 */
  function watchLogoFrames() {
    if (window.__bpLogoFrameWatch) return;
    window.__bpLogoFrameWatch = true;
    const rescan = function () {
      try { addLogoFrameCss(); removeOtherLogos(); dedupeLogoNodes(); } catch (e) {}
/* 只留一枚 ibili 栏 / 搜索栏齿轮联动重算 */
      try { enforceSingleIbiliBar(); } catch (e) {}
      try { if (typeof window.__IB_SEARCH_BIND_SYNC__ === 'function') window.__IB_SEARCH_BIND_SYNC__(); } catch (e) {}
/* 换页后重新补齐图标。 */
      try { if (typeof ensureChannelSprite === 'function') ensureChannelSprite(0); } catch (e) {}
    };
    try {
      document.addEventListener('load', function (e) {
        if (e.target && String(e.target.tagName).toLowerCase() === 'iframe')
          setTimeout(rescan, 150);
      }, true);
    } catch (e) {}
    /*rescan 里的 removeOtherLogos / dedupeLogoNodes /
       enforceSingleIbiliBar 会 el.remove()，B 站 Vue 立刻补回 → 删/补抖动。
       降频到 8s 且加 7s 冷却，避免视频播放时与站点重渲染高频对撞。 */
    try {
      var _lastRescan = 0;
      setInterval(function () {
        if (document.hidden) return;
        var now = Date.now();
        if (now - _lastRescan < 7000) return;
        _lastRescan = now;
        rescan();
      }, 8000);
    } catch (e) {}
    try { setTimeout(rescan, 600); } catch (e) {}
  }
  const LOGO_FRAME_CSS =
    '#ib-logo-btn,[data-ib-logo-instance],img[alt="Ibili"],' +
    'button[id^="ib-logo"]{display:none!important;opacity:0!important;' +
    'visibility:hidden!important;pointer-events:none!important}';
  function addLogoFrameCss() {
    try {
      logoRoots().forEach(function (r) {
        if (r === document || r.nodeType === 11) return;
        if (r.nodeType === 9 && r.defaultView && r.defaultView === window) return;
        try {
/* 移除操作放在返回之前，覆盖各种挂载时机。 */
          try {
            Array.prototype.forEach.call(
              r.querySelectorAll('#ib-logo-btn, [data-ib-logo-instance], img[alt="Ibili"]'),
              function (el) { try { el.remove(); } catch (e) {} });
          } catch (e) {}
/* iframe 内的点击不会冒泡到父 document：每次都确保接口就绪 */
          try {
            if (r.__ibiliFrameClickBound !== true) {
              r.__ibiliFrameClickBound = true;
              r.addEventListener('click', function () {
                try { if (window.__IB_CLOSE_ZONE__) window.__IB_CLOSE_ZONE__(); } catch (e) {}
              }, true);
            }
          } catch (e) {}
          if (r.getElementById && r.getElementById('ib-logo-frame-css')) {
            try {
              const old = r.getElementById('ib-logo-frame-css');
              if (old && old.textContent && old.textContent.indexOf('#ib-logo-btn') >= 0) return;
              if (old && old.textContent !== undefined) { old.textContent = LOGO_FRAME_CSS; return; }
            } catch (e) { return; }
          }
          const st = r.createElement ? r.createElement('style') : document.createElement('style');
          st.id = 'ib-logo-frame-css'; st.textContent = LOGO_FRAME_CSS;
          (r.head || r.documentElement || r).appendChild(st);
        } catch (e) {}
      });
    } catch (e) {}
  }
  const LOGO_SEL = '.left-entry .bili-logo, .bili-header__logo, .mini-header__logo, ' +
    '.bili-logo, [class*="bili-logo"], [class*="header-logo"], ' +
    '[class*="ib-logo"], [class*="logo-wrap"], ' +
    '.top-bar-logo, [class*="top-bar-logo"], .ib-bili-logo-entry, ' +
    '[class*="logo--brand"], [class*="logo__brand"], [class*="logo--white"], ' +
    '.logo.activated, .logo[data-v-e08666a3], a.logo';
  const LOGO_HIDE_SEL = [
    'svg[viewBox="0 0 2299 1024"]',      /* Logo 组件标识 */
    '.bili-logo', '.bili-header__logo', '.mini-header__logo',
    '[class*="bili-logo"]', '[class*="header-logo"]',
    '[class*="ib-logo"]', '[class*="logo-icon"]',
    '.logo.activated', '.logo[data-v-e08666a3]', 'a.logo',
    '.logo.activated svg', '.logo[data-v-e08666a3] svg',
/* 顶栏 Logo 节点 */
    '.top-bar-logo', '.top-bar-logo__fixed', '[class*="top-bar-logo"]',
    '.ib-bili-logo-entry', '.logo--brand', '.logo--white', '.logo__brand'
  ].join(',');
  function removeLogoEl(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return 0;
    try {
      if ((el.getAttribute && el.getAttribute('data-ib-about-logo') === '1') ||
          (el.closest && el.closest('[data-ib-about-logo]'))) return 0;
    } catch (e) {}
    try {
      if (el.closest && el.closest('#ib-logo-btn, #ib-zone-panel')) return 0;
    } catch (e) {}
    try {
      const par = el.parentElement;
      const isSvg = el.tagName && String(el.tagName).toLowerCase() === 'svg';
      let target = el;
      if (isSvg && par && par.nodeType === 1 &&
          !(par.querySelector && par.querySelector('input, button'))) {
        const pr = par.getBoundingClientRect ? par.getBoundingClientRect() : null;
        if (!pr || (pr.width <= 260 && pr.height <= 180)) target = par;
      }
      if (target.remove) { target.remove(); return 1; }
      if (el.remove) { el.remove(); return 1; }
    } catch (e) {}
    return 0;
  }
  function removeOtherLogos() {
    let removed = 0;
    const roots = logoRoots();       /* 动态页 iframe 内的原生 LOGO 一并移除 */
    try { addLogoFrameCss(); } catch (e) {}
    roots.forEach(function (root) {
      let list = [];
      try { list = Array.prototype.slice.call(root.querySelectorAll(LOGO_HIDE_SEL)); } catch (e) { return; }
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        try {
          const rc = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (rc && (rc.width > 480 || rc.height > 320)) continue;  /* 别把整条顶栏删了 */
          if (el.querySelector && el.querySelector('input, button')) continue;
        } catch (e) {}
        removed += removeLogoEl(el);
      }
    });
    LOGO_ZONE.removed += removed;
    if (removed && LOGO_ZONE.installed) { try { scheduleLogoPos(); } catch (e) {} }
    return removed;
  }

/* 只处理「静态大 logo / 第二套顶栏」，绝不碰我们自己的 #ib-logo-btn 分区入口。 */
  const IB_BAR_SEL = 'img[alt="Ibili"], ' +
    '.ib-bili-logo-entry, .top-bar-logo, [class*="ib-logo"], ' +
    '.bili-header__logo, .mini-header__logo, [class*="bili-logo"]';
  function ibiliBarRoots() {
    const out = [document];
    try {
      const bw = document.getElementById('ib');
      if (bw && bw.shadowRoot && out.indexOf(bw.shadowRoot) < 0) {
        out.push(bw.shadowRoot);
        bw.shadowRoot.querySelectorAll('*').forEach(function (el) {
          if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
        });
      }
    } catch (e) {}
    try {
      document.querySelectorAll('iframe').forEach(function (f) {
        try { const d = f.contentDocument; if (d && out.indexOf(d) < 0) out.push(d); } catch (e) {}
      });
    } catch (e) {}
    return out;
  }
  function enforceSingleIbiliBar() {
    const found = [];
    ibiliBarRoots().forEach(function (root) {
      let list = [];
      try { list = Array.prototype.slice.call(root.querySelectorAll(IB_BAR_SEL)); } catch (e) { return; }
      list.forEach(function (el) {
        try {
          const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (!r || !r.width || !r.height) return;
          if (r.width > 480 || r.height > 320) return;   /* 别把整条顶栏藏了 */
          if (r.bottom < -40 || r.top > (window.innerHeight || 900)) return;
          try {
            if ((el.getAttribute && el.getAttribute('data-ib-about-logo') === '1') ||
                (el.closest && el.closest('[data-ib-about-logo]'))) return;
          } catch (e) {}
          try {
            if (el.closest && el.closest('#ib-logo-btn, #ib-zone-panel')) return;
            if (el.id === 'ib-logo-btn') return;
          } catch (e) {}
          found.push({ el: el, top: r.top, left: r.left });
        } catch (e) {}
      });
    });
    if (found.length < 2) {
      try { window.__IB_SINGLE_BAR__ = { total: found.length, kept: found.length ? 1 : 0, removed: 0 }; } catch (e) {}
      return 0;
    }
    found.sort(function (a, c) { return a.top - c.top || a.left - c.left; });
    let removed = 0;
    for (let i = 1; i < found.length; i++) {
      const el = found[i].el;
      try { if (el.remove) { el.remove(); removed++; } } catch (e) {}
    }
    try { window.__IB_SINGLE_BAR__ = { total: found.length, kept: 1, removed: removed,
      keptTop: Math.round(found[0].top) }; } catch (e) {}
    return removed;
  }
  function findLogoEl() {
    const vw = window.innerWidth || 1200;
    const roots = wallRoots();   /* 走 1.5s 缓存：滚动时只 rAF 定位，不遍历整棵 DOM */
    for (let i = 0; i < roots.length; i++) {
      let list = [];
      try { list = Array.prototype.slice.call(roots[i].querySelectorAll(LOGO_SEL)); } catch (e) { continue; }
      for (let j = 0; j < list.length; j++) {
        const el = list[j];
        if (!el.getBoundingClientRect) continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.width < 22 || r.width > 220 || r.height < 18 || r.height > 120) continue;
/* 动态页第二枚 ibili 在 y≈500，旧值 190 把它漏掉了 */
        if (r.left > vw * 0.48 || r.top > (window.innerHeight || 900) * 0.62 || r.bottom < 0) continue;
        return { el: el, rect: r, root: i === 0 ? 'native' : 'ib' };
      }
    }
    return null;
  }
  function logoBtn() { return document.getElementById('ib-logo-btn'); }
  function logoPanel() { return document.getElementById('ib-zone-panel'); }
  function placeLogoPanel(l, t) {
    const panel = logoPanel(); if (!panel) return;
    const vw = window.innerWidth || 1200, vh = window.innerHeight || 800;
    const w = Math.min(620, vw - 16);
    panel.style.width = w + 'px';
    panel.style.left = Math.max(8, Math.min(vw - w - 8, l)) + 'px';
    panel.style.top = Math.max(8, Math.min(vh - 140, t)) + 'px';
    panel.style.maxHeight = Math.min(Math.round(vh * 0.7), 520) + 'px';
  }
  const LOGO_AR = 512 / 304;   /* 内嵌透明 PNG 的宽高比，纯图标不能被压扁 */
  function positionLogoZone() {
    const btn = logoBtn(); if (!btn || !LOGO_ZONE.installed) return;
    LOGO_ZONE.positions++;
    /* 分区入口固定在左上角；页面重绘出现的新 Logo 立即移除。 */
    let left = 40, top = 18, w = 100, h = Math.round(w / LOGO_AR);
    const hit = findLogoEl();
    if (hit) {
      const r = hit.rect;
      w = Math.max(72, Math.min(128, Math.round(Math.max(r.width || 92, (r.height || 55) * LOGO_AR))));
      h = Math.round(w / LOGO_AR);
      left = Math.max(8, r.left + (r.width - w) / 2);
      top = Math.max(12, r.top + (r.height - h) / 2);
      LOGO_ZONE.ui = hit.root;
    } else {
      LOGO_ZONE.ui = 'anchor';
    }
    try { removeOtherLogos(); } catch (e) {}
    btn.style.left = left + 'px'; btn.style.top = top + 'px';
    btn.style.width = w + 'px'; btn.style.height = h + 'px';
    if (LOGO_ZONE.panelOpen) placeLogoPanel(left, top + h + 8);
    LOGO_ZONE.last = { at: Date.now(), ui: LOGO_ZONE.ui, left: Math.round(left), top: Math.round(top) };
  }
  let logoRaf = 0;
  function scheduleLogoPos() {
    if (logoRaf) return;
    const run = function () { logoRaf = 0; try { positionLogoZone(); } catch (e) {} };
    try {
      if (window.requestAnimationFrame) logoRaf = window.requestAnimationFrame(run);
      else logoRaf = setTimeout(run, 32);
    } catch (e) { logoRaf = 0; }
  }
  function closeZonePanel() {
    const panel = logoPanel();
    if (panel) panel.hidden = true;
    LOGO_ZONE.panelOpen = false;
  }
  function closeZoneAll() {
    try { closeZonePanel(); } catch (e) {}
    try { if (LOGO_ZONE.autoTimer) { clearTimeout(LOGO_ZONE.autoTimer); LOGO_ZONE.autoTimer = 0; } } catch (e) {}
    try {
      const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      roots.forEach(function (r) {
        let el = null;
        try { el = r.querySelector('a.logo[aria-label="Bilibili"], a.group.logo, a[href="//www.bilibili.com"], [data-top-bar-editor-anchor]'); } catch (e) {}
        if (!el) return;
        ['mouseleave', 'pointerleave', 'mouseout'].forEach(function (tp) {
          try { el.dispatchEvent(new MouseEvent(tp, { bubbles: true, cancelable: true, view: window, button: 0 })); } catch (e) {}
        });
      });
      const pop = popVisible();
      if (pop) {
        try { pop.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true, cancelable: true, view: window })); } catch (e) {}
        try { pop.style.setProperty('display', 'none', 'important'); } catch (e) {}
      }
    } catch (e) {}
    try { LOGO_ZONE.nativePop = false; } catch (e) {}
    try { window.__IB_ZONE_NATIVE__ = false; } catch (e) {}
  }
  try { window.__IB_CLOSE_ZONE__ = closeZoneAll; } catch (e) {}
  const IB_CHANNELS = [["anime","#channel-anime","https://www.bilibili.com/anime","番剧"],["movies","#channel-movie","https://www.bilibili.com/movie","电影"],["chinese_anime","#channel-guochuang","https://www.bilibili.com/guochuang","中国动画"],["tv_shows","#channel-teleplay","https://www.bilibili.com/tv","电视剧"],["variety_shows","#channel-zongyi","https://www.bilibili.com/variety","综艺"],["documentary_films","#channel-documentary","https://www.bilibili.com/documentary","纪录片"],["animations","#channel-douga","https://www.bilibili.com/c/douga","动画"],["gaming","#channel-game","https://www.bilibili.com/c/game","游戏"],["kichiku","#channel-kichiku","https://www.bilibili.com/c/kichiku","鬼畜"],["music","#channel-music","https://www.bilibili.com/c/music","音乐"],["dance","#channel-dance","https://www.bilibili.com/c/dance","舞蹈"],["cinephile","#channel-cinephile","https://www.bilibili.com/c/cinephile","cinephile"],["showbiz","#channel-ent","https://www.bilibili.com/c/ent","showbiz"],["knowledge","#channel-knowledge","https://www.bilibili.com/c/knowledge","知识"],["technology","#channel-tech","https://www.bilibili.com/c/tech","科技数码"],["news","#channel-information","https://www.bilibili.com/c/information","news"],["foods","#channel-food","https://www.bilibili.com/c/food","foods"],["shortplay","#channel-shortplay","https://www.bilibili.com/c/shortplay","小剧场"],["cars","#channel-car","https://www.bilibili.com/c/car","cars"],["fashion","#channel-fashion","https://www.bilibili.com/c/fashion","时尚美妆"],["sports","#channel-sports","https://www.bilibili.com/c/sports","体育运动"],["animals","#channel-animal","https://www.bilibili.com/c/animal","animals"],["vlog","#channel-vlog","https://www.bilibili.com/c/vlog","VLOG"],["painting","#channel-painting","https://www.bilibili.com/c/painting","painting"],["ai","#channel-ai","https://www.bilibili.com/c/ai","AI"],["home","#channel-home","https://www.bilibili.com/c/home","家居"],["outdoors","#channel-outdoors","https://www.bilibili.com/c/outdoors","户外"],["gym","#channel-gym","https://www.bilibili.com/c/gym","gym"],["handmake","#channel-handmake","https://www.bilibili.com/c/handmake","handmake"],["travel","#channel-travel","https://www.bilibili.com/c/travel","旅游"],["rural","#channel-rural","https://www.bilibili.com/c/rural","三农"],["parenting","#channel-parenting","https://www.bilibili.com/c/parenting","亲子"],["health","#channel-health","https://www.bilibili.com/c/health","健康"],["emotion","#channel-emotion","https://www.bilibili.com/c/emotion","情感"],["life_joy","#channel-life-joy","https://www.bilibili.com/c/life_joy","life_joy"],["life_experience","#channel-life-experience","https://www.bilibili.com/c/life_experience","life_experience"],["charitable_events","#channel-love","https://love.bilibili.com","charitable_events"],["articles","#channel-read","https://www.bilibili.com/read/home","专栏"],["live","#channel-live","https://live.bilibili.com","直播"],["activities","#channel-activity","https://www.bilibili.com/blackboard/activity-list.html","活动"],["paid_courses","#channel-zhishi","https://www.bilibili.com/cheese","课堂"],["community","#channel-blackroom","https://www.bilibili.com/blackboard/activity-5zJxM3spoS.html","社区中心"],["music_plus","#channel-musicplus","https://music.bilibili.com/pc/music-center","新歌热榜"]];
  try { window.__IB_CHANNEL_COUNT__ = IB_CHANNELS.length; } catch (e) {}
  function popVisible() {
    try {
      const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      for (let k = 0; k < roots.length; k++) {
        let list = [];
        try { list = roots[k].querySelectorAll('.channels-pop, [data-key="channels"]'); } catch (e) { continue; }
        for (let i = 0; i < list.length; i++) {
          const el = list[i];
          if (el.hasAttribute('hidden')) continue;
          try { if (el.id === 'ib-zone-panel') continue; } catch (e) {}
          const cs = roots[k].defaultView ? roots[k].defaultView.getComputedStyle(el) : getComputedStyle(el);
          if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
          const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (r && r.height > 20 && r.width > 20) return el;
        }
      }
    } catch (e) {}
    return null;
  }
  function tryIbChannelsPop() {
    return new Promise(function (resolve) {
      let logo = null, anchor = null;
      try {
        const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
        for (let k = 0; k < roots.length; k++) {
          try {
            const a = roots[k].querySelector('a.logo[aria-label="Bilibili"], a.group.logo, a[href="//www.bilibili.com"]');
            if (a) { logo = a; anchor = a.closest('[data-top-bar-editor-anchor]') || a.parentElement; break; }
          } catch (e) {}
        }
        if (!logo) {
          for (let k = 0; k < roots.length; k++) {
            try { const d = roots[k].querySelector('[data-top-bar-editor-anchor]');
                  if (d) { anchor = d; logo = d.querySelector('a') || d; break; } } catch (e) {}
          }
        }
      } catch (e) {}
      const fire = function (el, types) {
        if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('topbar.logoHover'); return; }
        types.forEach(function (tp) {
          try {
            const E = tp === 'click' ? MouseEvent : MouseEvent;
            let navGuard = null;
            if (tp === 'click') {
              navGuard = function (ev) { try { ev.preventDefault(); } catch (e) {} };
              try { el.addEventListener('click', navGuard, { capture: true, once: true }); } catch (e) {}
            }
            el.dispatchEvent(new E(tp, { bubbles: true, cancelable: true, view: window,
                                        button: 0, buttons: tp === 'click' ? 1 : 0 }));
            if (navGuard) { try { el.removeEventListener('click', navGuard, true); } catch (e) {} }
          } catch (e) {}
        });
      };
      const check = function (n) {
        const el = popVisible();
        if (el) { resolve({ ok: true, el: el, tries: n }); return true; }
        return false;
      };
      if (check(0)) return;
      if (anchor) fire(anchor, ['mouseenter', 'mouseover', 'pointerenter']);
      setTimeout(function () {
        if (check(1)) return;
        if (logo) fire(logo, ['click']);
        setTimeout(function () { if (!check(2)) resolve({ ok: false, hadLogo: !!logo, tries: 2 }); }, 180);
      }, 160);
    });
  }
  function ensureChannelSprite(tries) {
    try {
      if (document.getElementById('ib-channel-sprite') ||
          document.querySelector('#channel-ai')) return true;
      const roots = wallRoots();
      for (let i = 0; i < roots.length; i++) {
        let sym = null;
        try { sym = roots[i].querySelector('#channel-ai'); } catch (e) { continue; }
        if (!sym) continue;
        const svg = sym.closest ? sym.closest('svg') : null;
        const html = svg && svg.outerHTML ? svg.outerHTML : null;
        if (!html || html.indexOf('channel-ai') < 0) continue;
        const holder = document.createElement('div');
        holder.id = 'ib-channel-sprite';
        holder.setAttribute('aria-hidden', 'true');
        holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
        holder.innerHTML = html;
        (document.body || document.documentElement).appendChild(holder);
        
        return true;
      }
    } catch (e) {}
/* 组件可能晚挂载，按递增间隔重试。 */
    const n = tries || 0;
    if (n < 8) {
      try { setTimeout(function () { ensureChannelSprite(n + 1); }, [80, 240, 560, 1200, 2000, 3000, 4000, 4000][n]); } catch (e) {}
    }
    return false;
  }
  

  const ZONE_LABELS = {
    'zh-CN': {
      ibMenu_about:'关于 Ibili',
      cinephile:'影视', showbiz:'娱乐', news:'资讯', foods:'美食', cars:'汽车',
      animals:'动物', painting:'绘画', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活记录', charitable_events:'公益'
    },
    'zh-HK': {
      ibMenu_about:'關於 Ibili',
      cinephile:'影視', showbiz:'娛樂', news:'資訊', foods:'美食', cars:'汽車',
      animals:'動物', painting:'繪畫', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活紀錄', charitable_events:'公益'
    },
    'zh-TW': {
      ibMenu_about:'關於 Ibili',
      cinephile:'影視', showbiz:'娛樂', news:'資訊', foods:'美食', cars:'汽車',
      animals:'動物', painting:'繪畫', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活紀錄', charitable_events:'公益'
    },
    'en': {
      ibMenu_about:'About Ibili',
      anime:'Anime', movies:'Movies', chinese_anime:'Chinese Anime',
      tv_shows:'TV Series', variety_shows:'Variety', documentary_films:'Documentary',
      animations:'Animation', gaming:'Games', kichiku:'Kichiku', music:'Music',
      dance:'Dance', cinephile:'Film & TV', showbiz:'Entertainment',
      knowledge:'Knowledge', technology:'Tech', news:'News', foods:'Food',
      shortplay:'Short Plays', cars:'Cars', fashion:'Fashion & Beauty',
      sports:'Sports', animals:'Animals', vlog:'VLOG', painting:'Painting',
      ai:'AI', home:'Home', outdoors:'Outdoors', gym:'Fitness',
      handmake:'Handcraft', travel:'Travel', rural:'Rural', parenting:'Parenting',
      health:'Health', emotion:'Emotion', life_joy:'Life & Joy',
      life_experience:'Life Stories', charitable_events:'Charity',
      articles:'Articles', live:'Live', activities:'Events',
      paid_courses:'Courses', community:'Community', music_plus:'New Music'
    }
  };
  function zoneName(c) {
    let L = '';
    try { L = (document.documentElement.getAttribute('data-ib-lang') || '').trim(); } catch (e) {}
    const m = ZONE_LABELS[L] ||
      (L.indexOf('zh') === 0 ? ZONE_LABELS['zh-CN'] : ZONE_LABELS['en']);
    const v = m && m[c[0]];
    return v || c[3] || c[0];
  }

function buildNativeLikePanel(panel) {
    try { ensureChannelSprite(0); } catch (e) {}
    let grid = panel.querySelector('.ibz-grid');
    if (!grid) return;
    grid.textContent = '';
    grid.className = 'ibz-grid ib-popover-inset';
    try { panel.classList.add('channels-pop', 'ib-popover'); } catch (e) {}
    for (let col = 0; col < 4; col++) {
      const ul = document.createElement('ul'); ul.className = 'link-list';
      const part = IB_CHANNELS.slice(col * 11, col * 11 + 11);
      part.forEach(function (c) {
        const li = document.createElement('li'); li.className = 'link-item';
        const a = document.createElement('a');
        a.className = 'ibz-item'; a.href = c[2];
        a.target = '_blank'; a.rel = 'noopener noreferrer';
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'svg-icon'); svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('xlink:href', c[1]); use.setAttribute('href', c[1]);
        svg.appendChild(use);
        const sp = document.createElement('span'); sp.textContent = zoneName(c);
        a.appendChild(svg); a.appendChild(sp);
        a.addEventListener('click', function () { closeZonePanel(); }, false);
        li.appendChild(a); ul.appendChild(li);
      });
      grid.appendChild(ul);
    }
  }
function openZonePanel() {
    if (LOGO_ZONE.pending) return;
    const __now = Date.now();
    if (__now - (LOGO_ZONE.lastPopAt || 0) < 400) return;
    LOGO_ZONE.lastPopAt = __now;
    LOGO_ZONE.pending = true;
    try {
      const rs = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      rs.forEach(function (r) {
        try {
          Array.prototype.forEach.call(
            r.querySelectorAll('.channels-pop, [data-key="channels"]'),
            function (el) { try { el.style.removeProperty('display'); } catch (e) {} });
        } catch (e) {}
      });
    } catch (e) {}
    tryIbChannelsPop().then(function (r) {
      LOGO_ZONE.pending = false;
      LOGO_ZONE.nativePop = !!r.ok;
      LOGO_ZONE.popTries = r.tries;
      try { window.__IB_ZONE_NATIVE__ = !!r.ok; } catch (e) {}
      if (r.ok) {
/* 原生 pop 已经弹出：我们自己的面板保持隐藏，什么都不画 */
        const p = logoPanel(); if (p) p.hidden = true;
        LOGO_ZONE.panelOpen = true;
        return;      /* 不自动收起 */
      }
      const panel = logoPanel(); if (!panel) return;
      buildNativeLikePanel(panel);
      panel.hidden = false;
      LOGO_ZONE.panelOpen = true;
      const btn = logoBtn();
      if (btn) {
        const r2 = btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
        placeLogoPanel(r2 ? r2.left : 14, r2 ? r2.bottom + 8 : 60);
      }
/* 不自动收起 */
    }).catch(function () { LOGO_ZONE.pending = false; });
  }
  function logoGoHome(forceReload) {
    LOGO_ZONE.dbls++;
    closeZonePanel();
    const now = Date.now();
    if (now - LOGO_ZONE.lastGoHomeAt < 220) return;   /* click2 + dblclick 去重 */
    LOGO_ZONE.lastGoHomeAt = now;
    const url = 'https://www.bilibili.com/';
    const isHome = /^\/(?:index\.html)?$/.test(location.pathname);
    if (isHome && !/[?&]page=/.test(location.search)) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
/* 首页滚动容器一并回顶。 */
      try {
        wallRoots().forEach(function (r) {
          let all = [];
          try { all = r.querySelectorAll('[data-overlayscrollbars-viewport], .os-viewport'); } catch (e) {}
          for (let i = 0; i < all.length; i++) { try { if (all[i].scrollTop) all[i].scrollTop = 0; } catch (e) {} }
        });
      } catch (e) {}
      if (forceReload) { try { LOGO_ZONE.reload(); } catch (e) {} }
      return;
    }
    try { LOGO_ZONE.nav(url); } catch (e) {}
  }
  function onLogoClick(e) {
    try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
    LOGO_ZONE.clicks++;
    if (LOGO_ZONE.clickTimer) { try { clearTimeout(LOGO_ZONE.clickTimer); } catch (err) {} LOGO_ZONE.clickTimer = 0; }
    if (LOGO_ZONE.panelOpen) return;
    openZonePanel();
  }
  function onLogoDblClick(e) {
    try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
    if (LOGO_ZONE.clickTimer) { try { clearTimeout(LOGO_ZONE.clickTimer); } catch (err) {} LOGO_ZONE.clickTimer = 0; }
    LOGO_ZONE.lastClick = 0;
    logoGoHome(true);          /* 双击 = 回首页 + 刷新 */
  }
  function teardownLogoZone() {
    const btn = logoBtn(), panel = logoPanel();
    try { if (btn && btn.remove) btn.remove(); } catch (e) {}
    try { if (panel && panel.remove) panel.remove(); } catch (e) {}
    LOGO_ZONE.installed = false;
    LOGO_ZONE.panelOpen = false;
  }
  function dedupeLogoNodes() {
    let removed = 0, kept = 0;
    const PNGSIG = IB_LOGO_PNG.slice(0, 64);
/* 跨 iframe 去重（动态页 iframe 里可能残留第二枚 ibili 按钮） */
    const roots = logoRoots();
    roots.forEach(function (root) {
      let list = [];
      try { list = Array.prototype.slice.call(root.querySelectorAll(
        '#ib-logo-btn, [data-ib-logo-instance], img[alt="Ibili"]')); } catch (e) { return; }
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (!el || !el.isConnected) continue;
        try { if (el.closest && el.closest('#ib-zone-panel')) continue; } catch (e) {}
        const isBtn = el.id === 'ib-logo-btn' ||
                      el.getAttribute('data-ib-logo-instance') === 'main';
        const isOurImg = String(el.tagName).toLowerCase() === 'img' &&
                         String(el.getAttribute('src') || '').indexOf(PNGSIG) === 0;
        if (isBtn) {
          const isFrameDoc = (root !== document && root.nodeType === 9 &&
                              root.defaultView && root.defaultView !== window);
          if (isFrameDoc) { try { el.remove(); removed++; } catch (e) {} continue; }
/* 主文档 / 主 shadow 里的分区入口一律保留 */
          kept = 1; continue;
        }
        if (isOurImg) {
/* 图标本体：iframe 里的直接连父按钮一起摘；父 document 的保留 */
          const isFrameDoc2 = (root !== document && root.nodeType === 9 &&
                               root.defaultView && root.defaultView !== window);
          if (isFrameDoc2) {
            try { const host = el.closest && el.closest('button, [data-ib-logo-instance]');
                  if (host) host.remove(); } catch (e) {}
            try { el.remove(); removed++; } catch (e) {}
            continue;
          }
          try {
            const host = el.closest && el.closest('button, [data-ib-logo-instance]');
            if (host && host !== document.getElementById('ib-logo-btn')) {
              host.remove(); removed++;
            }
          } catch (e) {}
          continue;
        }
        /* 页面中的 Logo 直接移除。 */
        try {
          if ((el.getAttribute && el.getAttribute('data-ib-about-logo') === '1') ||
              (el.closest && el.closest('[data-ib-about-logo]'))) return;
        } catch (e) {}
        try { if (el.remove) { el.remove(); removed++; } } catch (e) {}
      }
    });
    try {
      roots.forEach(function (root) {
        let bs = []; try { bs = root.querySelectorAll('#ib-logo-btn'); } catch (e) { return; }
        Array.prototype.forEach.call(bs, function (b) {
          b.style.setProperty('transform','none','important');
          b.style.setProperty('will-change','auto','important');
          b.style.setProperty('backface-visibility','hidden','important');
        });
      });
    } catch (e) {}
    LOGO_ZONE.deduped = (LOGO_ZONE.deduped || 0) + removed;
    LOGO_ZONE.logoNodes = roots.reduce(function (n, r) {
      try { return n + r.querySelectorAll('#ib-logo-btn').length; } catch (e) { return n; }
    }, 0);
    return removed;
  }
  function zt(k, fb) {
    try {
      const f = window.__IB_ZONE_T__;
      if (f) { const v = f(k); if (v && v !== k) return v; }
    } catch (e) {}
    return fb;
  }
  function installLogoZone() {
    LOGO_ZONE.enabled = logoZoneEnabled();
    if (!LOGO_ZONE.enabled) {
      try { removeOtherLogos(); } catch (e) {}   /* 入口关了，原生小电视照样移除 */
      teardownLogoZone(); return LOGO_ZONE;
    }
    dedupeLogoNodes();
    addLogoCss();
    let btn = logoBtn();
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'ib-logo-btn'; btn.type = 'button';
      try { btn.setAttribute('data-ib-logo-instance', 'main'); } catch (e) {}
      btn.title = zt('ui_zone_btn_title', '悬停 / 单击展开分区 · 双击回首页并刷新');
      try { btn.setAttribute('aria-label', zt('ui_zone_btn_aria', 'Ibili 分区入口')); } catch (e) {}
      btn.style.cssText =
        'position:fixed;z-index:2147483600;margin:0;padding:0;border:0;background:transparent;' +
        'display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;' +
        '-webkit-tap-highlight-color:transparent;';
      const img = document.createElement('img');
      img.alt = 'Ibili';
      img.draggable = false;
      img.src = IB_LOGO_PNG;
/* 图标自身是真透明 PNG，按钮无壳无底，透明通道直接透出壁纸 */
      img.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;';
      btn.appendChild(img);
      (document.body || document.documentElement).appendChild(btn);
    }
    let panel = logoPanel();
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'ib-zone-panel';
      panel.hidden = true;
      panel.style.cssText =
        'position:fixed;z-index:2147483601;overflow:auto;padding:16px;pointer-events:auto;';
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;';
      const ttl = document.createElement('b');
      ttl.className = 'ibz-title';
      ttl.style.cssText = 'font-size:15px;font-weight:750;';
      ttl.textContent = zt('ui_zone_panel_title', '全部分区 · 点开直达');
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = '×';
      close.title = zt('ui_zone_collapse', '收起');
      close.className = 'ibz-close';
      close.style.cssText = 'border:0;background:transparent;font-size:20px;line-height:1;cursor:pointer;';
      close.addEventListener('click', function (e) {
        try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
        closeZonePanel();
      }, false);
      head.appendChild(ttl); head.appendChild(close);
      const grid = document.createElement('div');
      grid.className = 'ibz-grid';
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;';
      panel.appendChild(head); panel.appendChild(grid);
      (document.body || document.documentElement).appendChild(panel);
    }
    if (!btn.dataset.ibzBound) {
      btn.dataset.ibzBound = '1';
      btn.addEventListener('click', onLogoClick, false);
      btn.addEventListener('dblclick', onLogoDblClick, false);
      btn.addEventListener('mouseenter', function () {
        try { if (LOGO_ZONE.leaveTimer) { clearTimeout(LOGO_ZONE.leaveTimer); LOGO_ZONE.leaveTimer = 0; } } catch (e) {}
        if (LOGO_ZONE.panelOpen) return;
        try { openZonePanel(); } catch (e) {}
      }, false);
/* 鼠标移开不收起；由点击外部、Esc 或关闭按钮收起。 */
    }
    if (!LOGO_ZONE.docBound) {
      LOGO_ZONE.docBound = true;
      document.addEventListener('click', function (e) {
        if (!LOGO_ZONE.panelOpen) return;
        const p = logoPanel(), b = logoBtn();
        if (!p || !b) return;
        const t = e.target;
        if (p.contains(t) || b.contains(t)) return;
/* 原生 pop 内部也算「面板里」，点它不该闪没 */
        try {
          const pop = popVisible();
          if (pop && (pop === t || pop.contains(t))) return;
        } catch (err) {}
        try { closeZoneAll(); } catch (err) { closeZonePanel(); }
      }, true);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && LOGO_ZONE.panelOpen) { try { closeZoneAll(); } catch (err) { closeZonePanel(); } }
      }, false);
    }
    LOGO_ZONE.installed = true;
    positionLogoZone();
    return LOGO_ZONE;
  }

  const GEAR_STATE = { p: 0, hits: 0, topSearch: 0, dockFocus: 0,
    darkClicks: 0, darkFallback: 0, logoNodes: 0, scrolls: 0, last: null,
    themeSyncs: 0, switchForces: 0, switchesHidden: 0, theme: null,
    frameSyncs: 0, framesSeen: 0 };
  try { window.__IB_GEAR__ = GEAR_STATE; } catch (e) {}

  function ibSettings() {
    try {
      const z = window.__IB_SETTINGS__;
      if (z && z.value && typeof z.value === 'object') return z.value;
    } catch (e) {}
    return null;
  }
  function cookieTheme() {
    try {
/* www 与 .bilibili.com 可能同时存在两条 theme_style，
         String.match 拿第一条会读到旧值 → 主题判断翻来覆去。取最后一条。 */
      const parts = document.cookie.split(';');
      let last = null;
      for (let i = 0; i < parts.length; i++) {
        const m = parts[i].trim().match(/^theme_style=(dark|light)$/);
        if (m) last = m[1];
      }
      if (last) return last === 'dark';
    } catch (e) {}
    return null;
  }
  function readUserTheme() {
    try { if (typeof GM_getValue === 'function') {
      const v = GM_getValue('ib.themeOverride', '');
      if (v === 'dark' || v === 'light') return v; } } catch (e) {}
    try { const v = window.localStorage.getItem('ib.themeOverride');
      if (v === 'dark' || v === 'light') return v; } catch (e) {}
    return null;
  }
  function setUserTheme(w) {
    try { GEAR_STATE.userTheme = w; } catch (e) {}
    try { if (typeof GM_setValue === 'function') GM_setValue('ib.themeOverride', w); } catch (e) {}
    try { window.localStorage.setItem('ib.themeOverride', w); } catch (e) {}
  }
  try { GEAR_STATE.userTheme = readUserTheme(); } catch (e) {}
  function systemDark() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch (e) { return false; }
  }
  function currentDark() {
    const c = cookieTheme();
    if (c !== null) {
      const w = c ? 'dark' : 'light';
      try { if (GEAR_STATE.userTheme !== w) setUserTheme(w); } catch (e) {}
      return c;
    }
    try { const u = GEAR_STATE.userTheme;
          if (u === 'dark' || u === 'light') return u === 'dark'; } catch (e) {}
    try { const z = ibSettings();
          if (z && z.theme === 'dark') return true;
          if (z && z.theme === 'light') return false; } catch (e) {}
    try {
      const h = document.documentElement, b = document.getElementById('ib');
      if (h.classList.contains('dark')) return true;
      if (b && (b.classList.contains('dark') || b.hasAttribute('dark'))) return true;
      if (h.classList.contains('ib-dark')) return true;
      if (h.classList.contains('light') || (b && b.classList.contains('light'))) return false;
    } catch (e) {}
    return systemDark();
  }
/* 深色状态同步到 html，避免动态页背景不生效。 */
  function syncDarkMirror() {
    const dark = currentDark();
    let changed = false;
    try {
      const cl = document.documentElement.classList;
      const had = cl.contains('ib-dark');
      if (dark && !had) { cl.add('ib-dark'); changed = true; }
      else if (!dark && had) { cl.remove('ib-dark'); changed = true; }
    } catch (e) {}
    return changed;
  }

  function themeFrames() {
    const out = [];
    try {
      wallRoots(false).forEach(function (r) {
        let list = [];
        try { list = Array.prototype.slice.call(r.querySelectorAll('iframe')); } catch (e) { return; }
        list.forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); });
      });
    } catch (e) {}
    return out;
  }
  function framesDarkAligned(want) {
    const frames = themeFrames();
    GEAR_STATE.framesSeen = frames.length;
    for (let i = 0; i < frames.length; i++) {
      let d = null;
      try { d = frames[i].contentDocument; } catch (e) { continue; }  /* 跨域 */
      if (!d || !d.documentElement) continue;
      try {
        if (d.documentElement.classList.contains('dark') !== want) return false;
      } catch (e) {}
    }
    return true;
  }
  let __themeGuardStarted = false;
  function themeSourceGuard() {
    if (__themeGuardStarted) return;
    __themeGuardStarted = true;
    const read = function () {
      try { return currentDark() ? 'dark' : 'light'; } catch (e) { return null; }
    };
    const check = function () {
      const want = read(); if (!want) return;
      if (GEAR_STATE.theme !== want) {
        try { applyIbTheme(want === 'dark', 'guard', false); } catch (e) {}
        GEAR_STATE.guardSyncs = (GEAR_STATE.guardSyncs || 0) + 1;
      } else {
/* 即使主题没变，动态页 iframe 可能被重建过，补一次广播 */
        /*加签名缓存：帧状态未变时不再重复改 class，避免周期性无谓重绘。 */
        try {
          var _fs = themeFrames();
          var _sig = '';
          for (var _i = 0; _i < _fs.length; _i++) {
            try { var _d = _fs[_i].contentDocument; _sig += _d && _d.documentElement
              ? (_d.documentElement.classList.contains('dark') ? '1' : '0') : 'x'; } catch (e) { _sig += 'x'; }
          }
          _sig = want + '|' + _fs.length + '|' + _sig;
          if (GEAR_STATE.__frameSig !== _sig) {
            GEAR_STATE.__frameSig = _sig;
            if (_fs.length) broadcastToFrames(want === 'dark', want);
          }
        } catch (e) {}
      }
    };
    try { window.addEventListener('storage', check, false); } catch (e) {}
    try { window.addEventListener('IB_SETTINGS_UPDATE', check, false); } catch (e) {}
    /*700ms 主题广播会反复改 iframe 的 dark class，与 B 站自身主题切换对撞。 */
    try { setInterval(function () { if (document.hidden) return; check(); }, 2000); } catch (e) {}
    try { setTimeout(check, 600); } catch (e) {}
  }
  function broadcastToFrames(dark, want) {
    let n = 0;
    const frames = themeFrames();
    for (let i = 0; i < frames.length; i++) {
      let d = null, w = null;
      try { w = frames[i].contentWindow; d = frames[i].contentDocument; } catch (e) { continue; }
      if (!d || !d.documentElement) continue;
      try {
        const cl = d.documentElement.classList;
        if (dark) { cl.add('dark'); cl.add('bili_dark'); cl.add('ib-dark'); }
        else { cl.remove('dark'); cl.remove('bili_dark'); cl.remove('ib-dark'); }
        try { d.documentElement.style.colorScheme = dark ? 'dark' : 'light'; } catch (e) {}
        try { if (d.body) { if (dark) { d.body.classList.add('dark'); d.body.classList.add('bili_dark'); }
                             else { d.body.classList.remove('dark'); d.body.classList.remove('bili_dark'); } } } catch (e) {}
/* 动态页 / 站点原生页内部还读 theme_style cookie 判主题 */
        try { w.document.cookie = 'theme_style=' + want + '; path=/; domain=.bilibili.com; max-age=' + (3650*86400); } catch (e) {}
/* 站点原生页面常用 .bili-dark / #app[data-theme] 这类钩子，一并镜像 */
        try {
          const app = d.getElementById('app') || d.querySelector('#app, .bili-layout, body > div');
          if (app) { if (dark) app.setAttribute('data-ib-theme','dark');
                     else app.setAttribute('data-ib-theme','light'); }
        } catch (e) {}
      } catch (e) {}
      try { w.dispatchEvent(new CustomEvent('global.themeChange', { detail: want })); } catch (e) {}
      try { w.postMessage({ type: 'ibili:theme', detail: want }, '*'); } catch (e) {}
      try { w.postMessage({ type: 'iframeDarkModeChange', isDark: !!dark }, '*'); } catch (e) {}
      try {
        if (!w.__ibiliFramePmPatched) {
          const orig = w.postMessage && w.postMessage.bind(w);
          if (orig) {
            w.postMessage = function (data, targetOrigin, transfer) {
              try {
                if (data && data.type === 'iframeDarkModeChange') {
                  data = Object.assign({}, data, { isDark: currentDark() });
                }
              } catch (e) {}
              return orig(data, targetOrigin, transfer);
            };
            w.__ibiliFramePmPatched = true;
            GEAR_STATE.framePmPatched = (GEAR_STATE.framePmPatched || 0) + 1;
          }
        }
      } catch (e) {}
      n++;
    }
    GEAR_STATE.frameSyncs += n;
    return n;
  }

  function applyIbTheme(dark, why, writeSetting) {
    const want = dark ? 'dark' : 'light';
    if (writeSetting !== false) {
      try {
        const z = ibSettings();
        if (z && z.theme !== want) z.theme = want;
      } catch (e) {}
      try { setUserTheme(want); } catch (e) {}
    }
    try {
      const h = document.documentElement, b = document.getElementById('ib'), bd = document.body;
      [h, b, bd].forEach(function (el) {
        if (!el || !el.classList) return;
        if (dark) el.classList.add('dark'); else el.classList.remove('dark');
      });
    } catch (e) {}
    try {
      document.cookie = 'theme_style=' + want + '; path=/; domain=.bilibili.com; max-age=' + (3650 * 86400);
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('global.themeChange', { detail: want })); } catch (e) {}
    try { broadcastToFrames(dark, want); } catch (e) {}
    try { syncDarkMirror(); } catch (e) {}
    GEAR_STATE.themeSyncs++;
    GEAR_STATE.theme = want;
    GEAR_STATE.last = { at: Date.now(), why: why || 'theme', theme: want };
    return want;
  }
  function syncThemeGuard() {
    const z = ibSettings();
    const want = currentDark();
    GEAR_STATE.theme = want ? 'dark' : 'light';
    const h = document.documentElement;
    const bd = document.body;
    const b = document.getElementById('ib');
    const same = (h.classList.contains('dark') === want) &&
      (h.classList.contains('ib-dark') === want) &&
      (!bd || bd.classList.contains('dark') === want) &&
      (!b || b.classList.contains('dark') === want);
    const framesSame = framesDarkAligned(want);
    if (same && framesSame) return false;
    applyIbTheme(want, framesSame ? 'guard-sync' : 'guard-sync-frames', false);
    return true;
  }

  function gearScrollTop() {
    let st = 0;
    try { st = Math.max(st, Math.round(window.scrollY || window.pageYOffset || 0)); } catch (e) {}
    try {
      wallRoots(false).forEach(function (r) {
        let vps = [];
        try { vps = r.querySelectorAll('[data-overlayscrollbars-viewport], .os-viewport, [class*="viewport"]'); } catch (e) { return; }
        for (let i = 0; i < vps.length; i++) {
          try { if (vps[i].scrollTop > st) st = Math.round(vps[i].scrollTop); } catch (e) {}
        }
      });
    } catch (e) {}
    return st;
  }
  function gearHero() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('#search-wrap'); } catch (e) {}
        if (el && el.isConnected && el.getBoundingClientRect().width > 120) return el;
      }
    } catch (e) {}
    return null;
  }
  function measureTopBarH() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('[data-ib-topsearch="1"]'); } catch (e) {}
        if (el && el.isConnected) {
          const r = el.getBoundingClientRect();
          if (r.height > 10) return Math.round(r.bottom);
        }
      }
    } catch (e) {}
    return 76;
  }
  function syncScrollGear() {
    const st = gearScrollTop();
    const hero = gearHero();
    let p = 1;
    if (hero) {
      try {
        const r = hero.getBoundingClientRect();
        const h = Math.max(1, r.height || 46);
        p = Math.min(1, Math.max(0, (measureTopBarH() - r.top) / h));
      } catch (e) { p = 1; }
    }
    const val = String(Math.round(p * 1000) / 1000);
    try { document.documentElement.style.setProperty('--ib-gear-p', val); } catch (e) {}
    try {
      const host = document.getElementById('ib') || (ibRoot() && ibRoot().host);
      if (host && host.style) host.style.setProperty('--ib-gear-p', val);
    } catch (e) {}
    GEAR_STATE.p = Number(val);
    GEAR_STATE.hits++;
    GEAR_STATE.last = { at: Date.now(), st: st, p: GEAR_STATE.p, hero: !!hero };
    return GEAR_STATE.p;
  }
/* 顶栏搜索条按宽度打标，脚本自己的大搜索栏不处理。 */
  const TOPSEARCH_SEL = '#nav-searchform, .center-search__bar, .nav-search, ' +
    '[class*="center-search"], [class*="nav-search"], ' +
    '.top-bar-header__search, .top-bar-header__search-content, ' +
    '[data-top-bar-search], [data-top-bar-search-content], ' +
    '.search-wrap--top-bar';
  function markTopSearch() {
    let n = 0;
    try {
      wallRoots(false).forEach(function (root) {
        let list = [];
        try { list = Array.prototype.slice.call(root.querySelectorAll(TOPSEARCH_SEL)); } catch (e) { return; }
        for (let i = 0; i < list.length; i++) {
          const el = list[i];
          try {
            if (el.closest && el.closest('#search-wrap')) continue;
            if (el.parentElement && el.parentElement.closest &&
                el.parentElement.closest(TOPSEARCH_SEL)) continue;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') continue;
            const r = el.getBoundingClientRect();
            if (!r.width || r.width < 180 || r.height < 20 || r.top > 200) continue;
            if (el.getAttribute('data-ib-topsearch') !== '1') {
              el.setAttribute('data-ib-topsearch', '1');
            }
/* 顶栏别把「探出」的那一段裁掉 */
            try {
              if (el.parentElement &&
                  el.parentElement.getAttribute('data-ib-topsearch-wrap') !== '1') {
                el.parentElement.setAttribute('data-ib-topsearch-wrap', '1');
              }
            } catch (e) {}
            n++;
          } catch (e) {}
        }
      });
    } catch (e) {}
    GEAR_STATE.topSearch = n;
    try { countLogoNodes(); } catch (e) {}
    try { enforceDisabledSwitches(); } catch (e) {}
    return n;
  }
  let gearRaf = 0;
  function onGearScroll() {
    GEAR_STATE.scrolls++;
    if (gearRaf) return;
    const run = function () {
      gearRaf = 0;
      try { syncScrollGear(); } catch (e) {}
      try { markTopSearch(); } catch (e) {}
    };
    try {
      if (window.requestAnimationFrame) gearRaf = window.requestAnimationFrame(run);
      else gearRaf = setTimeout(run, 16);
    } catch (e) { gearRaf = 0; }
  }
  function bindGearScroll() {
    try { window.addEventListener('scroll', onGearScroll, true); } catch (e) {}
/* 自定义滚动事件不冒泡出 shadow。 */
    try { window.addEventListener('overlayScrollBarScroll', onGearScroll, true); } catch (e) {}
    try {
      wallRoots(true).forEach(function (r) {
        try { r.addEventListener('scroll', onGearScroll, true); } catch (e) {}
      });
    } catch (e) {}
  }

  function findIbBigInput() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('#search-wrap input, .search-bar input[type="text"]'); } catch (e) {}
        if (el && el.isConnected) return el;
      }
    } catch (e) {}
    return null;
  }
  function focusIbBigInput(why) {
    const el = findIbBigInput();
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('search.bigInput'); return false; }
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
    try { el.click(); } catch (e) {}
    GEAR_STATE.dockFocus++;
    GEAR_STATE.last = { at: Date.now(), why: why || 'dock', focused: true };
    return true;
  }
  function scheduleDarkFallback() {
    const _now = Date.now();
    if (_now - (GEAR_STATE.lastThemeGestureAt || 0) < 420) return;
    GEAR_STATE.lastThemeGestureAt = _now;
    const before = currentDark();
    GEAR_STATE.darkClicks++;
/* 手势触发时锁定目标值，避免延迟回写覆盖。 */
    try { setUserTheme(before ? 'light' : 'dark'); } catch (e) {}
    try { GEAR_STATE.themeClicks = (GEAR_STATE.themeClicks || 0) + 1; } catch (e) {}
    try {
      setTimeout(function () {
/* 页面自行切换时只对齐状态，不重复取反。 */
        if (currentDark() !== before) { try { syncThemeGuard(); } catch (e) {} return; }
/* 页面未响应时按目标值广播一次。 */
        applyIbTheme(!before, 'dock-fallback');
        GEAR_STATE.darkFallback++;
      }, 260);
    } catch (e) {}
  }
/* 捕获阶段处理 Dock 快捷键，不阻止原有事件。 */
  function onDockGesture(e) {
    let path = [];
    try { path = e.composedPath ? e.composedPath() : [e.target]; } catch (_) { path = [e.target]; }
    let inDock = false, isSearch = false, isDark = false;
    for (let i = 0; i < path.length; i++) {
      const n = path[i];
      if (!n || n.nodeType !== 1) continue;
      let txt = '';
      try {
        txt = (String(n.className || '') + ' ' + String(n.id || '') + ' ' +
          String(n.getAttribute && n.getAttribute('icon') || '') + ' ' +
/* 主题切换按钮靠 data-layout-edit-target="dock-theme" /
             "sidebar-theme" 识别，旧正则只看 class/id/icon 永远漏掉。 */
          String(n.getAttribute && n.getAttribute('data-layout-edit-target') || '') + ' ' +
          String(n.getAttribute && n.getAttribute('aria-label') || '') + ' ' +
          String(n.getAttribute && n.getAttribute('title') || '')).toLowerCase();
      } catch (_) {}
      if (/dock|sidebar-content|ib-sidebar/.test(txt)) inDock = true;
      if (/search/.test(txt)) isSearch = true;
      if (/sunny|moon|sun-|light-dark|theme-mode|dock-theme|sidebar-theme|亮色|暗色|深色|light mode|dark mode|theme_mode/.test(txt)) isDark = true;
    }
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (inDock && isSearch) {
      focusIbBigInput('dock-search-sync');
      let tries = 0;
      try {
        const timer = setInterval(function () {
          tries++;
          if (focusIbBigInput('dock-search-deferred') || tries >= 10) clearInterval(timer);
        }, 60);
      } catch (e) {}
    }
    if (inDock && isDark) scheduleDarkFallback();
  }
  function installDockGestures() {
    try { document.addEventListener('click', onDockGesture, true); } catch (e) {}
    try { document.addEventListener('pointerup', onDockGesture, true); } catch (e) {}
  }
  const DISABLED_SWITCH_LABELS = [
    '使用早期版本顶栏', '使用舊版頂欄', 'Use the old top bar', 'Use Old Top Bar',
    '显示 Ibili/Bilibili 页面切换器', '顯示 Ibili/Bilibili 頁面切換器',
    'Show Ibili/Bilibili page switcher', 'Show Ibili/Bilibili Page Switcher'
  ];
  const DISABLED_SWITCH_KEYS = ['useOriginalBilibiliTopBar',
    'showIbOrBiliPageSwitcher', 'showIbOrBiliPageSwitcherOnMorePages'];
  function enforceDisabledSwitches() {
    try {
      const z = ibSettings();
      if (z) DISABLED_SWITCH_KEYS.forEach(function (k) {
        try { if (z[k] !== false) { z[k] = false; GEAR_STATE.switchForces++; } } catch (e) {}
      });
    } catch (e) {}
    let hidden = 0;
    const now = Date.now();
    try {
      const roots = wallRoots(false);
      let panels = [];
      roots.forEach(function (r) {
        let list = [];
        try { list = Array.prototype.slice.call(r.querySelectorAll(
          '[class*="settings-content"], [class*="settings-item-group"]')); } catch (e) { return; }
        panels = panels.concat(list);
      });
      const cached = GEAR_STATE._switchPanels || [];
      const changed = cached.length !== panels.length ||
        (!!panels.length && cached[0] !== panels[0]);
      GEAR_STATE._switchPanels = panels.slice(0, 8);
      if (!panels.length || (!changed && now - (GEAR_STATE._switchScanAt || 0) < 400)) return hidden;
      GEAR_STATE._switchScanAt = now;
      panels.forEach(function (panel) {
        let all = [];
        try { all = panel.querySelectorAll('span, div, p, label, b, h3, h4'); } catch (e) { return; }
        for (let i = 0; i < all.length; i++) {
          const el = all[i];
          if (el.childElementCount !== 0) continue;
          let txt = '';
          try { txt = String(el.textContent || '').trim(); } catch (e) { continue; }
          if (DISABLED_SWITCH_LABELS.indexOf(txt) < 0) continue;
/* 向上找第一个含开关控件的行容器 */
          let cur = el, row = null;
          for (let k = 0; k < 6 && cur; k++) {
            try {
              if (cur.querySelector && cur.querySelector(
                'input, [role="switch"], button, [class*="switch"]')) { row = cur; break; }
            } catch (e) {}
            cur = cur.parentElement;
          }
          const target = row || el.parentElement || el;
          try {
            if (target.getAttribute('data-ib-hidden-switch') !== '1') {
              target.setAttribute('data-ib-hidden-switch', '1');
              hidden++;
            }
          } catch (e) {}
        }
      });
    } catch (e) {}
    GEAR_STATE.switchesHidden += hidden;
    return hidden;
  }

  function countLogoNodes() {
    let n = 0;
    try {
      wallRoots(false).forEach(function (r) {
        try { n += r.querySelectorAll('#ib-logo-btn, img[alt="Ibili"], [data-ib-logo-instance]').length; } catch (e) {}
      });
    } catch (e) {}
    GEAR_STATE.logoNodes = n;
    return n;
  }

  try {
    bindGearScroll();
    installDockGestures();
    syncThemeGuard();
    syncDarkMirror();
    syncScrollGear();
    markTopSearch();
    enforceDisabledSwitches();
    countLogoNodes();
  } catch (e) {}

  const ROUTE_HEAL = { runs: 0, normalized: 0, reloads: 0, last: null };
  
  function healHistoryRoute(reason) {
    ROUTE_HEAL.runs++;
    ROUTE_HEAL.last = { reason: reason, href: location.href, at: Date.now() };
    try {
      if (/^https?:\/\/(?:www\.)?bilibili\.com\/index\.html/i.test(location.href)) {
        const u = new URL(location.href);
        history.replaceState(history.state, '', '/' + u.search + u.hash);
        ROUTE_HEAL.normalized++;
      }
    } catch (e) {}
    try { injectViewportPatch(); } catch (e) {}
    try { syncHomeWallpaperToRoot(); } catch (e) {}
    try { ensureInjected(true); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
/* 只派发自定义事件，由相关逻辑自行对齐。 */
    try { window.dispatchEvent(new CustomEvent('ibili:route-heal', { detail: ROUTE_HEAL.last })); } catch (e) {}
    try {
      const allowReload = (reason === 'popstate' || reason === 'bfcache');
      const isHome = /^https?:\/\/(?:www\.)?bilibili\.com\/(?:index\.html)?(?:\?|$)/i.test(location.href);
      if (allowReload && isHome && !sessionStorage.getItem('ib.routeReloaded')) {
        setTimeout(function () {
          try {
            if (document.querySelector('#ib')) return;   /* 晚挂载成功就不重载 */
            if (document.readyState !== 'complete') return;
            sessionStorage.setItem('ib.routeReloaded', '1');
            setTimeout(function () { try { sessionStorage.removeItem('ib.routeReloaded'); } catch (e) {} }, 10000);
            ROUTE_HEAL.reloads++;
            setTimeout(function () { try { location.reload(); } catch (e) {} }, 120);
          } catch (e) {}
        }, 1400);
      }
    } catch (e) {}
    return Object.assign({}, ROUTE_HEAL.last, { runs: ROUTE_HEAL.runs,
      normalized: ROUTE_HEAL.normalized, reloads: ROUTE_HEAL.reloads });
  }
  try {
    window.addEventListener('popstate', function () { healHistoryRoute('popstate'); });
    window.addEventListener('pageshow', function (e) { healHistoryRoute(e && e.persisted ? 'bfcache' : 'pageshow'); });
  } catch (e) {}

  function syncHomeWallpaperToRoot() {
    const de = document.documentElement;
    if (!de) return { applied: false, singleLayer: true, cleaned: 0, reason: 'no-root' };
    let cleaned = 0;
    try {
      ['background-image', 'background-size', 'background-position',
       'background-repeat', 'background-attachment', 'background-color',
       'min-height'].forEach(k => {
        if (de.style.getPropertyValue(k)) { de.style.removeProperty(k); cleaned++; }
      });
      if (de.hasAttribute('data-ib-rootwall')) {
        de.removeAttribute('data-ib-rootwall'); cleaned++;
      }
    } catch (e) {}
    return { applied: false, singleLayer: true, cleaned: cleaned, reason: 'single-layer' };
  }

/* ── 存储 ── */
  const GM_GET = typeof GM_getValue === 'function' ? GM_getValue : null;
  const GM_SET = typeof GM_setValue === 'function' ? GM_setValue : null;
  const PREFIX = 'ib.';;(function(){try{var O='ib.',N='ib.',L=window.localStorage;if(L)for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(O)===0){var n=N+k.slice(O.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k))}}if(typeof GM_listValues==='function'&&typeof GM_getValue==='function'&&typeof GM_setValue==='function'){var a=GM_listValues();if(Array.isArray(a))a.forEach(function(k){if(String(k).indexOf(O)===0){var n=N+String(k).slice(O.length);if(GM_getValue(n,undefined)===undefined)GM_setValue(n,GM_getValue(k,undefined))}})}}catch(e){}})();

  function sget(key, fallback) {
    try {
      if (GM_GET) {
        const v = GM_GET(PREFIX + key, undefined);
        if (v !== undefined && v !== null) return v;
      }
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function sset(key, value) {
    try {
      if (GM_SET) { GM_SET(PREFIX + key, value); return; }
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {}
  }

/* ── 语言与 i18n ── */
  const LANGS = [
    { id: "zh-CN", name: "简体中文", hello: "你好", ib: "cmn-CN", seg: "zh-hans", url: "zh-Hans", bili: true },
    { id: "zh-HK", name: "繁體中文（香港）", hello: "你好", ib: "cmn-TW", seg: "zh-hant", url: "zh-Hant", bili: true },
    { id: "zh-TW", name: "繁體中文（台灣）", hello: "你好", ib: "cmn-TW", seg: "zh-hant", url: "zh-Hant", bili: true },
    { id: "en", name: "English", hello: "Hello", ib: "en", seg: "en", url: "en", bili: true },
    { id: "ja", name: "日本語", hello: "こんにちは", ib: "en", seg: "ja", url: "ja", bili: true },
    { id: "ko", name: "한국어", hello: "안녕하세요", ib: "en", seg: "", url: "", bili: false },
    { id: "es", name: "Español", hello: "Hola", ib: "en", seg: "es", url: "es", bili: true },
    { id: "th", name: "ไทย", hello: "สวัสดี", ib: "en", seg: "th", url: "th", bili: true },
    { id: "vi", name: "Tiếng Việt", hello: "Xin chào", ib: "en", seg: "vi", url: "vi", bili: true },
    { id: "id", name: "Bahasa Indonesia", hello: "Halo", ib: "en", seg: "id", url: "id", bili: true },
    { id: "ru", name: "Русский", hello: "Привет", ib: "en", seg: "ru", url: "ru", bili: true }
  ];
  const LANG_IDS = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
  const LANG_BY_ID = {};
  LANGS.forEach((l) => { LANG_BY_ID[l.id] = l; });

  function detectLang() {
    const nav = String(navigator.language || 'zh-CN').toLowerCase();
    if (/^zh/.test(nav)) {
      if (/hant|tw|hk|mo/i.test(nav)) return /hk|mo/i.test(nav) ? 'zh-HK' : 'zh-TW';
      return 'zh-CN';
    }
    if (/^ja/.test(nav)) return 'ja';
    if (/^ko/.test(nav)) return 'ko';
    if (/^ru/.test(nav)) return 'ru';
    if (/^es/.test(nav)) return 'es';
    if (/^th/.test(nav)) return 'th';
    if (/^vi/.test(nav)) return 'vi';
    if (/^id|^in/.test(nav)) return 'id';
    return 'en';
  }

  let lang = (function () {
    const saved = sget('lang', '');
    if (saved && LANG_BY_ID[saved]) return saved;
    if (saved) { try { sset('lang', 'en'); } catch (e) {} return 'en'; }
    return detectLang();
  })(); try { window.__IB_I18N_BOOT__ && window.__IB_I18N_BOOT__(lang); } catch (e) {}

  const IB_TEXT_EXTRA = window.__IB_REG__("IB_TEXT_EXTRA", {"zh-CN":{"ui_lang_default":"默认","ui_reset_confirm":"按 Ibili 默认设定还原全部选项（含界面语言回到简体中文）？","ui_reset_ok":"已还原 Ibili 默认设定 · 语言 → 简体中文"},"en":{"ui_lang_default":"Default","ui_reset_confirm":"Reset all Ibili options to defaults (interface language back to Simplified Chinese)?","ui_reset_ok":"Ibili defaults restored · Language → Simplified Chinese"}}, "dict");

  const IB_TEXT_SPM = window.__IB_REG__("IB_TEXT_SPM", {"zh-CN":{"ui_spm_group":"搜索页模式","ui_spm_title":"首页使用搜索页模式","ui_spm_desc":"开启后首页变成大搜索栏；下方 LOGO、聚焦暗化/模糊、聚焦人物、背景图片全部生效","ui_spm_fixed":"将搜索页模式的壁纸固定","ui_spm_note":"总开关原本藏在「页面 → 首页 → 搜索页模式」，这里同步一份；与搜索页共用配置","ui_spm_on":"已开启首页搜索页模式 · 首页将显示大搜索栏","ui_spm_off":"已关闭首页搜索页模式 · 回到推荐首页"},"en":{"ui_spm_group":"Search Page Mode","ui_spm_title":"Use search page mode on homepage","ui_spm_desc":"Turn the homepage into a big search bar; the LOGO, focus dim/blur, character and wallpaper settings below all apply","ui_spm_fixed":"Fix the search page mode wallpaper","ui_spm_note":"The master switch normally lives in Pages → Home → Search Page Mode; mirrored here. Shares settings with the search page","ui_spm_on":"Search page mode on · homepage now shows the big search bar","ui_spm_off":"Search page mode off · back to the recommendation feed"}}, "dict");
  Object.keys(IB_TEXT_SPM).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_SPM[L]);
  });
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_title="设置内容没能加载";
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_desc="这一页的某个设置项读取失败了，其它项不受影响。点下面的按钮重试，或复制错误信息反馈。";
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_retry="重试加载";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_title="設定內容沒能載入";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_desc="這一頁的某個設定項讀取失敗了，其它項不受影響。點下面的按鈕重試，或複製錯誤訊息回報。";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_retry="重試載入";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_title="設定內容載唔到";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_desc="呢頁有個設定項讀取失敗，其它項唔受影響。撳下面個掣重試，或者複製錯誤訊息回報。";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_retry="重試載入";
  IB_TEXT_SPM["en"].ui_render_fallback_title="Settings failed to load";
  IB_TEXT_SPM["en"].ui_render_fallback_desc="One item on this page could not be read; the others are unaffected. Retry below, or copy the error to report it.";
  IB_TEXT_SPM["en"].ui_render_fallback_retry="Retry";
  IB_TEXT_SPM["ja"].ui_render_fallback_title="設定を読み込めませんでした";
  IB_TEXT_SPM["ja"].ui_render_fallback_desc="このページの一部の項目が読み取れませんでした。他の項目は影響を受けません。下のボタンで再試行するか、エラーをコピーして報告してください。";
  IB_TEXT_SPM["ja"].ui_render_fallback_retry="再読み込み";
  IB_TEXT_SPM["ru"].ui_render_fallback_title="Настройки не загрузились";
  IB_TEXT_SPM["ru"].ui_render_fallback_desc="Один пункт на этой странице не удалось прочитать; остальные не затронуты. Нажмите «Повторить» или скопируйте ошибку для отчёта.";
  IB_TEXT_SPM["ru"].ui_render_fallback_retry="Повторить";
  IB_TEXT_SPM["es"].ui_render_fallback_title="No se pudieron cargar los ajustes";
  IB_TEXT_SPM["es"].ui_render_fallback_desc="Un elemento de esta página no se pudo leer; los demás no se ven afectados. Reintenta abajo o copia el error para informarlo.";
  IB_TEXT_SPM["es"].ui_render_fallback_retry="Reintentar";
  Object.keys(IB_TEXT_SPM).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_SPM[L]);
  });


  (function () {
    var Z = window.__IB_REG__("Z", {}, "table"), ids = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
    ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
      if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
      Object.keys(Z).forEach(function (k) { IB_TEXT_EXTRA[L][k] = Z[k]; });
    });
  })();
  const IB_TEXT_MENU = window.__IB_REG__("IB_TEXT_MENU", {"zh-CN":{"ibMenu_focus":"专注模式","sec_focus":"专注模式与屏蔽","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","ibMenu_top_general":"通用","ibMenu_top_playback":"播放","ibMenu_top_speed":"倍速","ibMenu_top_pages":"页面","ibMenu_top_looks":"外观","ibMenu_top_interact":"交互","ibMenu_top_keys":"快捷键","ibMenu_top_gesture":"手势","ibMenu_top_content":"内容","ibMenu_top_shield":"屏蔽","ibMenu_top_search":"搜索","ibMenu_top_tools":"工具","ibMenu_top_data":"数据","ibMenu_top_about":"关于","ibMenu_lang":"语言","ibMenu_theme":"主题","ibMenu_start":"起播","ibMenu_fill":"画面填充","ibMenu_player":"播放器增强","ibMenu_rates":"倍速档位","ibMenu_rmem":"记忆倍速","ibMenu_home":"首页","ibMenu_moment":"动态页","ibMenu_spage":"搜索页","ibMenu_look":"外观设置","ibMenu_topbar":"顶栏","ibMenu_dock":"Dock","ibMenu_inter":"页面交互","ibMenu_touch":"触屏体验","ibMenu_keys":"键位","ibMenu_gest":"长按","ibMenu_gtune":"参数","ibMenu_gtools":"工具","ibMenu_feed":"推荐过滤","ibMenu_ui":"界面交互","ibMenu_zones":"屏蔽分区","ibMenu_ups":"屏蔽 UP 主","ibMenu_search":"浮层搜索","ibMenu_spm":"搜索页模式","ibMenu_danmaku":"弹幕","ibMenu_media":"素材","ibMenu_reset":"恢复默认","ibMenu_about":"关于 Ibili","ibMenu_credit":"许可与致谢","ibMenu_section":"Ibili 设置","ibMenu_expand":"展开侧栏","ibMenu_collapse":"收起侧栏","ibMenu_official_title":"B 站官方快捷键（只读）","ibMenu_official_desc":"以下由 B 站播放器提供，不可在 Ibili 中修改；与上方 Ibili 快捷键彼此独立。","ibMenu_zone_title":"分区导航","ibMenu_zone_tip":"点一下进分区 · 双击图标回首页","ibMenu_welcome_badge":"Ibili · 4.0","ibMenu_welcome_sub":"整站美化 · 九种语言 · 深色模式","ibMenu_donate_badge":"支持 Ibili","ibMenu_cantonese_hidden":"已移除粤语选项（Ibili 使用九语体系）","ibMenu_theme_hint":"主题会同步到动态页与原版页面","ibMenu_vip":"大会员","ibMenu_top_engineer":"工程","ibMenu_eng":"工程自检"},"en":{"ibMenu_focus":"Focus Mode","sec_focus":"Focus Mode & Blocking","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","ibMenu_top_general":"General","ibMenu_top_playback":"Playback","ibMenu_top_speed":"Speed","ibMenu_top_pages":"Pages","ibMenu_top_looks":"Appearance","ibMenu_top_interact":"Interaction","ibMenu_top_keys":"Shortcuts","ibMenu_top_gesture":"Gestures","ibMenu_top_content":"Content","ibMenu_top_shield":"Blocking","ibMenu_top_search":"Search","ibMenu_top_tools":"Tools","ibMenu_top_data":"Data","ibMenu_top_about":"About","ibMenu_lang":"Language","ibMenu_theme":"Theme","ibMenu_start":"Auto Play","ibMenu_fill":"Frame Fill","ibMenu_player":"Player Enhance","ibMenu_rates":"Speed Steps","ibMenu_rmem":"Remember Speed","ibMenu_home":"Home","ibMenu_moment":"Moments","ibMenu_spage":"Search Page","ibMenu_look":"Appearance","ibMenu_topbar":"Top Bar","ibMenu_dock":"Dock","ibMenu_inter":"Page Interaction","ibMenu_touch":"Touch Feel","ibMenu_keys":"Key Bindings","ibMenu_gest":"Long Press","ibMenu_gtune":"Tuning","ibMenu_gtools":"Helpers","ibMenu_feed":"Feed Filter","ibMenu_ui":"UI Behavior","ibMenu_zones":"Blocked Zones","ibMenu_ups":"Blocked Uploaders","ibMenu_search":"Overlay Search","ibMenu_spm":"Search Page Mode","ibMenu_danmaku":"Danmaku","ibMenu_media":"Media","ibMenu_reset":"Reset Defaults","ibMenu_about":"About Ibili","ibMenu_credit":"License & Credits","ibMenu_section":"Ibili Settings","ibMenu_expand":"Expand sidebar","ibMenu_collapse":"Collapse sidebar","ibMenu_official_title":"Bilibili built-in keys (read-only)","ibMenu_official_desc":"Provided by Bilibili player; independent from the Ibili keys above.","ibMenu_zone_title":"Channels","ibMenu_zone_tip":"Tap a channel · double-tap the logo to go home","ibMenu_welcome_badge":"Ibili · 4.0","ibMenu_welcome_sub":"Redesigned Bilibili · 11 languages · Dark mode","ibMenu_donate_badge":"Support Ibili","ibMenu_cantonese_hidden":"Cantonese option removed (Ibili uses 11 languages)","ibMenu_theme_hint":"Theme syncs to Moments and original pages","ibMenu_vip":"VIP","ibMenu_top_engineer":"Engineer","ibMenu_eng":"Diagnostics"}}, "dict");

  (function () {
    var IA = window.__IB_REG__("IA", {}, "table"), FORCE = window.__IB_REG__("FORCE", {}, "table"), EX = window.__IB_REG__("EX", {}, "table"), ids = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
    function apply(dict, table, force) {
      ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
        var d = dict[L]; if (!d) return;
        Object.keys(table).forEach(function (k) {
          var en = dict.en ? dict.en[k] : null;
          if (force || en == null || d[k] == null || d[k] === en || d[k] === k) d[k] = table[k];
        });
      });
    }
/* 印尼语表按显式优先级写入，避免本地词被英文占位判定跳过。 */
    apply(IB_TEXT_MENU, IA, true);
    apply(IB_TEXT_MENU, FORCE, true);
    apply(IB_TEXT_EXTRA, EX, false);
/* 文案取值统一收敛到 IB_TEXT_EXTRA，保证各表优先级一致。 */
    ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
      if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
      [IA, FORCE, EX].forEach(function (tb) {
        Object.keys(tb).forEach(function (k) { IB_TEXT_EXTRA[L][k] = tb[k]; });
      });
    });
    try {
      window.__IB_MENU_ITEMS_AUDIT__ = Object.keys(IA).length +
        Object.keys(FORCE).length + Object.keys(EX).length;
    } catch (e) {}
  })();

  Object.keys(IB_TEXT_MENU).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_MENU[L]);
  });
  function t(key) {
    const sl = ((typeof IB_SECTION_LABELS_85 !== 'undefined' &&
                 (IB_SECTION_LABELS_85[lang] || IB_SECTION_LABELS_85.en)) || {})[key];
    if (sl != null) return sl;
    const eh = (IB_TEXT_EXTRA[lang] || {})[key];
    const ex = eh != null ? eh : (IB_TEXT_EXTRA['en'] || {})[key];
    if (ex != null) return ex;
    const dict = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN[lang]) || {};
    const fb = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN['en']) || {};
    const dv = dict[key];
    const v = dv != null ? dv : fb[key];
    return v == null ? key : v;
  }
  try { window.__IB_ZONE_T__ = t; } catch (e) {}
  function refreshZoneTexts() {
    try {
      const setIfChanged = function (el, prop, attr, key) {
        const v = t(key);
        if (attr) { if (el.getAttribute(attr) !== v) el.setAttribute(attr, v); }
        else if (el[prop] !== v) el[prop] = v;
      };
      const btn = document.getElementById('ib-logo-btn');
      if (btn) {
        setIfChanged(btn, 'title', null, 'ui_zone_btn_title');
        setIfChanged(btn, null, 'aria-label', 'ui_zone_btn_aria');
      }
      Array.prototype.forEach.call(document.querySelectorAll('.ibz-title'), function (n) {
        setIfChanged(n, 'textContent', null, 'ui_zone_panel_title');
      });
      Array.prototype.forEach.call(document.querySelectorAll('.ibz-close'), function (n) {
        setIfChanged(n, 'title', null, 'ui_zone_collapse');
      });
      try { window.__IB_ZONE_REFRESHED__ = (window.__IB_ZONE_REFRESHED__ || 0) + 1; } catch (e) {}
    } catch (e) {}
  }
  function tIn(id, key) {
    const dict = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN[id]) || {};
    const v = dict[key];
    return v == null ? t(key) : v;
  }

/* ── 与站点联动 ── */
// 站点设置引用，按语言映射。
  function applyHostLang(id) {
/* html lang 按语言表统一设置。 */
    try { document.documentElement.lang = id; } catch (e) {}
    try { document.documentElement.setAttribute('data-ib-lang', id); } catch (e) {}
  }

// 哔哩哔哩网页版的语言 = URL 语言段（/ja/video/BV… 这种）。规则来自
// bilibili 前端脚本：支持 en/th/vi/id/ja/zh-hant/zh-hans/ar/pt/es/tr/ru/ms。
// （/en/ /ja/ /zh-Hant/，会按浏览器语言把 / 导过去），左上角还有
// 「普通版/国际版」转换键；/video/ /list/ 则是最稳定按语言段渲染的路径。
// 「视频播放页能切、首页不行」的脚本侧原因。
  const BILI_SEGS = new Set(['en', 'th', 'vi', 'id', 'ja', 'zh-hant', 'zh-hans', 'ar', 'pt', 'es', 'tr', 'ru', 'ms']);
  const AUTO_TRANSLATE = new Set(['en', 'ja', 'es', 'pt', 'id', 'th', 'ar', 'vi', 'tr', 'ru', 'ms']);

  const URL_SEG_NAV = false;
  function biliPrefOn() {
    const v = sget('biliSeg', undefined);
    return v === undefined ? true : v !== false;
  }

  function biliRedirectFor(href, seg) {
    try {
      const u = new URL(href);
      if (!/^(www\.)?bilibili\.com$/.test(u.hostname)) return null;
      if (!seg) return null;
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      const cur = m && BILI_SEGS.has(String(m[1]).toLowerCase()) ? String(m[1]).toLowerCase() : '';
      const rest = cur ? u.pathname.slice(cur.length + 1) : u.pathname;
      const isVideo = /^\/(video|list)\//.test(rest);
      const isHome = /^\/(?:index\.html)?$/.test(rest);
      if (!isVideo && !isHome) return null;
      if (cur === seg) return null;
// 简体中文是哔哩哔哩的默认语言：本来没语言段就别多此一举跳一次
      if (!cur && seg === 'zh-hans') return null;
      return '/' + seg + (isHome ? '/' : rest) + u.search + u.hash;
    } catch (e) { return null; }
  }

  function syncIbLanguage(id) {
    const m = LANG_BY_ID[id] || LANG_BY_ID.en;
    try { const z = ibSettings();
      if (z && z.language !== m.ib) z.language = m.ib; } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('IB_SETTINGS_UPDATE', { detail: { language: m.ib } })); } catch (e) {}
    try { window.__IB_LOCALE__ = m.ib; } catch (e) {}
  }
  function biliSegFor(id) {
    const m = LANG_BY_ID[id] || LANG_BY_ID.en;
    return (m.bili && m.seg) ? m.seg : 'en';
  }
  
  
  function syncBiliLocale(id, opts) {
    const meta = LANG_BY_ID[id] || LANG_BY_ID.en;
    try {
      if (!/bilibili\.com$/.test(location.hostname)) return;
      if (!biliPrefOn()) return;
      const supported = !!(meta.bili && meta.seg);
      const seg = supported ? meta.seg : 'en';
      const tv = AUTO_TRANSLATE.has(seg) ? '1' : '0';
      const jar = [['always_translate', tv], ['bili_lang', seg], ['lang', seg],
                   ['intl_locale', seg], ['bilibili_lang', seg], ['i18n_locale', seg]];
      jar.forEach((kv) => {
        try { document.cookie = kv[0] + '=' + kv[1] + '; path=/; domain=.bilibili.com; max-age=31536000'; } catch (e) {}
        try { document.cookie = kv[0] + '=' + kv[1] + '; path=/; max-age=31536000'; } catch (e) {}
      });
      try { window.localStorage.setItem('bili_lang', seg); window.localStorage.setItem('bilibili_lang', seg); } catch (e) {}
      if (document.documentElement.getAttribute('data-ib-bili-locale') !== seg)
        document.documentElement.setAttribute('data-ib-bili-locale', seg);
      try { document.documentElement.lang = seg; } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('global.localeChange', { detail: seg })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('bili:languageChange', { detail: seg })); } catch (e) {}
      try { window.__IB_BILI_LOCALE__ = { id: id, seg: seg, supported: supported,
              urlSeg: supported ? meta.url : 'en', ib: meta.ib }; } catch (e) {}
      if (typeof window.__IB_ON_BILI_LOCALE__ === 'function') {
        window.__IB_ON_BILI_LOCALE__({ id: id, seg: seg, supported: supported, target: null });
      }
    } catch (e) {}
  }
  function syncHostLanguage(id) {
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
  }
  function spmSettings() {
    try {
      const st = window.__IB_SETTINGS__;
      if (!st) return null;
/* 支持三种取值形态。 */
      const v = st.value;
      if (v && typeof v === 'object') return v;
      if (typeof st === 'object') return st;
      return null;
    } catch (e) { return null; }
  }
  function spmWrite(key, val) {
    const st = spmSettings();
    if (!st) return false;
    try { st[key] = !!val; } catch (e) { return false; }
/* Safari 下可能延迟落盘，显式补写一次。 */
    try {
      const raw = ((window.localStorage.getItem('ib:local:settings')) || window.localStorage.getItem('settings'));
      if (raw) {
        const o = JSON.parse(raw);
        o[key] = !!val;
        window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(o));
      }
    } catch (e) {}
    return true;
  }
  function spmToggle(key, titleOn, titleOff) {
    try {
      const lab = h('label', 'ib-sw');
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      let st = null;
      try { st = spmSettings(); } catch (e) {}
      let on = false;
      try { on = !!(st && st[key]); } catch (e) {}
      inp.checked = on;
      inp.setAttribute('data-spm-key', key);
      inp.addEventListener('change', () => {
        try {
          const ok = spmWrite(key, inp.checked);
          if (!ok) { inp.checked = !inp.checked; return; }
          try { window.__IB_SUITE__ && window.__IB_SUITE__.toast(inp.checked ? t(titleOn) : t(titleOff)); } catch (e2) {}
        } catch (e) {}
      });
      lab.appendChild(inp);
      lab.appendChild(h('i'));
      return lab;
    } catch (e) {
      UI.lastRenderErr = 'spmToggle: ' + (e && e.message || e);
      return h('span', 'ib-sw ib-sw-broken');
    }
  }
  function injectSearchPageMode() {
    if (window.__IB_SETTINGS_INTERNAL__) return null;
    const win = findWin();
    const scope = win ? settingsContent(win) : null;
    if (!scope) return null;
    let main = null;
    try { main = nativeMain(scope); } catch (e) {}
    if (!main) {
      try {
        const list = scope.querySelectorAll('main');
        for (let i = 0; i < list.length; i++) {
          if (!list[i].closest('.ib-host') && !list[i].classList.contains('ib-searchmode-main')) {
            main = list[i]; break;
          }
        }
      } catch (e) {}
    }
    if (!main) return null;
    const groups = main.querySelectorAll('.b-settings-item-group');
/* Logo 组为搜索页独有，匹配时放宽写法差异。 */
    let target = null;
    const RE = /(^|\s)(LOGO|Logo|ロゴ|標誌|标志|ЛОГО|ЛОГОТИП)(\s|$)/i;
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].closest('.ib-host') || groups[i].hasAttribute('data-ib-searchmode')) continue;
      const p = groups[i].querySelector('p');
      const tx = p ? (p.textContent || '').trim() : '';
      if (RE.test(tx) || /搜[尋索]欄|搜索栏|Search Bar|検索バー|Barra de b/i.test(tx)) { target = groups[i]; break; }
    }
    if (!target) return null;
/* 幂等：已存在则只同步开关状态与文案，值没变一个字节都不写 */
    const existing = scope.querySelector('[data-ib-searchmode]');
    if (existing) {
      const st = spmSettings();
      Array.prototype.forEach.call(existing.querySelectorAll('input[data-spm-key]'), inp => {
        let v = false;
        try { v = !!(st && st[inp.getAttribute('data-spm-key')]); } catch (e) {}
        if (inp.checked !== v) inp.checked = v;
      });
      const ttl = existing.querySelector('[data-spm-title]');
      const tv = t('ui_spm_title');
      if (ttl && ttl.textContent !== tv) ttl.textContent = tv;
      const dsc = existing.querySelector('[data-spm-desc]');
      const dv = t('ui_spm_desc');
      if (dsc && dsc.textContent !== dv) dsc.textContent = dv;
      const fx = existing.querySelector('[data-spm-fixed]');
      const fv = t('ui_spm_fixed');
      if (fx && fx.textContent !== fv) fx.textContent = fv;
      const nt = existing.querySelector('[data-spm-note]');
      const nv = t('ui_spm_note');
      if (nt && nt.textContent !== nv) nt.textContent = nv;
      const gt = existing.querySelector('[data-spm-group]');
      const gv = t('ui_spm_group');
      if (gt && gt.textContent !== gv) gt.textContent = gv;
      return existing;
    }
    const g = h('div', 'b-settings-item-group ib-searchmode-group');
    g.setAttribute('data-ib-searchmode', '1');
    const p = h('p', '', t('ui_spm_group'));
    p.setAttribute('data-spm-group', '1');
    g.appendChild(p);
    const card = h('main', 'ib-searchmode-main');
    const r1 = h('div', 'b-settings-item ib-searchmode-item');
    const left1 = h('div', 'left-content');
    const ttl = h('div', '', t('ui_spm_title')); ttl.setAttribute('data-spm-title', '1');
    const dsc = h('div', 'ib-searchmode-desc', t('ui_spm_desc')); dsc.setAttribute('data-spm-desc', '1');
    left1.appendChild(ttl); left1.appendChild(dsc);
    const right1 = h('div', 'right-content');
    right1.appendChild(spmToggle('useSearchPageModeOnHomePage', 'ui_spm_on', 'ui_spm_off'));
    r1.appendChild(left1); r1.appendChild(right1);
    const r2 = h('div', 'b-settings-item ib-searchmode-item');
    const left2 = h('div', 'left-content');
    const fx = h('div', '', t('ui_spm_fixed')); fx.setAttribute('data-spm-fixed', '1');
    left2.appendChild(fx);
    const right2 = h('div', 'right-content');
    right2.appendChild(spmToggle('searchPageModeWallpaperFixed', 'ui_spm_on', 'ui_spm_off'));
    r2.appendChild(left2); r2.appendChild(right2);
    const note = h('div', 'ib-searchmode-note', t('ui_spm_note'));
    note.setAttribute('data-spm-note', '1');
    card.appendChild(r1); card.appendChild(r2); card.appendChild(note);
    g.appendChild(card);
    try { target.insertAdjacentElement('beforebegin', g); }
    catch (e) { (target.parentElement || main).insertBefore(g, target); }
    return g;
  }

  function injectLanguageChips() {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const win = findWin();
    const scope = win || ibRoot() || document;
    const groups = scope.querySelectorAll('.b-settings-item-group');
    let target = null;
    for (let i = 0; i < groups.length; i++) {
      const p = groups[i].querySelector('p');
      if (p && /语言和字体|語言和字體|語言同字體|语言|語言|Language|言語|Langue|Idioma|Язык|언어|ภาษา|Ngôn ngữ|Bahasa/i.test((p.textContent || ''))) { target = groups[i]; break; }
    }
    if (!target) return;
/* 只留一套语言选择：站点自带那一行收起来，自动同步全部由脚本完成 */
    try { hideNativeLangRow(target); } catch (e) {}
    const existing = scope.querySelector('[data-ib-lang-chips]') ||
      (target.parentElement && target.parentElement.querySelector('[data-ib-lang-chips]'));
    if (existing) {
/* 语言切换后刷新文案 + 选中态：chips 常驻 DOM，不能只靠重建 */
      const tt = existing.querySelector('[data-ib-lang-title]');
      const ttv = t('ui_ib_lang_title');
      if (tt && tt.textContent !== ttv) tt.textContent = ttv;
      const dd = existing.querySelector('[data-ib-lang-desc]');
      const ddv = t('ui_ib_lang_desc');
      if (dd && dd.textContent !== ddv) dd.textContent = ddv;
      const btns = existing.querySelectorAll('button[data-lang-id]');
      for (let i = 0; i < btns.length; i++) {
        const id = btns[i].getAttribute('data-lang-id');
        const on = id === '__default__' ? (lang === BASE_LANG) : (id === lang);
        if (btns[i].classList.contains('ib-on') !== on) btns[i].classList.toggle('ib-on', on);
      }
      const db = existing.querySelector('[data-lang-id="__default__"]');
      const dv = t('ui_lang_default') + ' · ' + LANGS[0].name;
      if (db && db.textContent !== dv) db.textContent = dv;
      const sl = existing.querySelector('[data-ib-lang-seg-lab]');
      const slv = t('item_biliSeg') + ' · ' + t('item_biliSeg_desc');
      if (sl && sl.textContent !== slv) sl.textContent = slv;
      return;
    }
    const item = h('div', 'b-settings-item ib-lang-item');
    item.setAttribute('data-ib-lang-chips', '1');
    const wrap = h('div', 'ib-lang-item-row');
    const left = h('div', 'ib-lang-item-left');
    const tt = h('div', '', t('ui_ib_lang_title'));
    tt.setAttribute('data-ib-lang-title', '1');
    left.appendChild(tt);
    const desc = h('div', '', t('ui_ib_lang_desc'));
    desc.setAttribute('data-ib-lang-desc', '1');
    left.appendChild(desc);
    const grid = h('div', 'ib-langg');
    const defBtn = h('button', 'ib-langb ib-langdef' + (lang === BASE_LANG ? ' ib-on' : ''),
      t('ui_lang_default') + ' · ' + LANGS[0].name);
    defBtn.type = 'button';
    defBtn.setAttribute('data-lang-id', '__default__');
    defBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      setLanguage(BASE_LANG, { toast: false, autoReload: true });
      try { renderPanel(); } catch (e) {}
    });
    grid.appendChild(defBtn);
    LANGS.forEach(l => {
      const b = h('button', 'ib-langb' + (l.id === lang ? ' ib-on' : ''), l.name);
      b.type = 'button';
      b.setAttribute('data-lang-id', l.id);
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setLanguage(l.id, { toast: false, autoReload: true });   /* 选完自动整页刷新 + 窗口恢复 */
        try { renderPanel(); } catch (e) {}
      });
      grid.appendChild(b);
    });
    wrap.appendChild(left); wrap.appendChild(grid);
    item.appendChild(wrap);
/* 默认关闭；开启后切换站点语言段，Dock 可能不显示。 */
    const segRow = h('div', 'ib-lang-seg');
    segRow.setAttribute('data-ib-lang-seg', '1');
    const segLab = h('div', 'ib-lang-seg-lab', t('item_biliSeg') + ' · ' + t('item_biliSeg_desc'));
    segLab.setAttribute('data-ib-lang-seg-lab', '1');
    segRow.appendChild(segLab);
    try { segRow.appendChild(prefSwitch('biliSeg', true)); } catch (e) {}  /* 语义已改为「只同步偏好，不改 URL」 */
    item.appendChild(segRow);
    try { target.insertAdjacentElement('afterend', item); }
    catch (e) { (target.parentElement || target).appendChild(item); }
  }

/* 站点自带那行「界面语言 / Language」收起，只保留一套语言选择。
     Vue 重渲染会重建 DOM，所以每次 injectLanguageChips 调用都重新打标记。 */
  function normText(x) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }
  function nativeMap() {
    const N = window.IB_TEXT_NATIVE;
    if (!N) return null;
    return N[lang] || N.en || null;
  }

  const UGC_SKIP = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],[data-ib-native-html],'
    + '.ib-host,.ib-scope,.ib-welcome,.bili-video-card__info--tit,'
    + '.bili-video-card__info--author,.bili-video-card__stats,.bili-cover-card__stats,'
    + '[class*="comment"],[class*="reply-content"],[class*="danmaku"],[class*="dm-"],'
    + '[class*="video-title"],[class*="desc"],[class*="intro"],textarea,input,script,style,noscript';
  const TOAST_SEL = '.ib-float-toast,[class*="ib-float-hud"],[class*="ib-panel-hud"],[data-ib-toast],[data-ib-hud]';
  let __bpRoots = [], __bpRootsAt = 0;
  function i18nRoots() {
    const now = Date.now();
    if (__bpRoots.length && now - __bpRootsAt < 2500) return __bpRoots;
    const out = [document];
    try {
      document.querySelectorAll('*').forEach((el) => { if (el.shadowRoot) out.push(el.shadowRoot); });
    } catch (e) {}
    try {
      document.querySelectorAll('iframe').forEach((f) => {
        try { if (f.contentDocument) out.push(f.contentDocument); } catch (e) {}
      });
    } catch (e) {}
    __bpRoots = out; __bpRootsAt = now;
    return out;
  }
  function siteT(cn) {
    const m = (window.IB_SITE_UI && window.IB_SITE_UI[lang]) || null;
    return (m && m[cn]) || (nativeMap() && nativeMap()[cn]) || cn;
  }
  function phraseMap() { return (window.IB_TOAST_PHRASES && window.IB_TOAST_PHRASES[lang]) || null; }
  let __bpPhraseKeys = null;
  function phraseKeys() {
    if (__bpPhraseKeys) return __bpPhraseKeys;
    __bpPhraseKeys = (window.IB_SITE_PHRASE_KEYS || []).slice().sort((a, b) => b.length - a.length);
    return __bpPhraseKeys;
  }
  function replacePhrases(raw, pm, keys) {
    if (!raw || !pm) return raw;
    let out = raw;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (out.indexOf(k) === -1) continue;
      const v = pm[k];
      if (!v || v === k) continue;
      out = out.split(k).join(v);
    }
    return out;
  }
/* 单个 root 的文本 / 属性遍历。返回改动数。 */
  function walkRoot(root, map, pm, keys) {
    let n = 0;
    const skip = UGC_SKIP;
    const isSkipped = (p) => !p || (p.closest && p.closest(skip));
    const isUgc = (p) => !!(p && p.closest && p.closest(UGC_SKIP));
    let walker;
    try { walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false); } catch (e) { return 0; }
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i], p = node.parentElement;
      if (!p || isSkipped(p)) continue;
      const raw = node.nodeValue;
      if (!raw) continue;
      const key = normText(raw);
      if (!key) continue;
      const src = node.__bpI18nSrc || key;
      let next = raw;
      let hit = false;
      if (Object.prototype.hasOwnProperty.call(map, src) && map[src] !== key) {
        const lead = (raw.match(/^\s*/) || [''])[0];
        const trail = (raw.match(/\s*$/) || [''])[0];
        next = lead + map[src] + trail; hit = true;
      } else if (!isUgc(p) && p.closest && p.closest(TOAST_SEL)) {
/* 提示文案每次从中文原文生成。 */
        const base = node.__bpI18nSrc || raw;
        next = replacePhrases(base, pm, keys); hit = true;
        if (!node.__bpI18nSrc) node.__bpI18nSrc = base;
      }
      if (hit) {
        if (!node.__bpI18nSrc) node.__bpI18nSrc = src;
        if (next !== node.nodeValue) { node.nodeValue = next; n++; }
      }
    }
/* 属性文案 */
    try {
      const attrs = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[placeholder]') : [];
      for (let i = 0; i < attrs.length; i++) {
        const el = attrs[i];
        if (el.closest && el.closest(skip)) continue;
        ['title', 'aria-label', 'placeholder'].forEach((a) => {
          const v = el.getAttribute(a);
          if (!v) return;
          const k = normText(v);
          const asrc = el.getAttribute('data-ib-i18n-src-' + a) || k;
          if (!Object.prototype.hasOwnProperty.call(map, asrc) || map[asrc] === k) return;
          try {
            el.setAttribute(a, map[asrc]);
            if (!el.hasAttribute('data-ib-i18n-src-' + a)) el.setAttribute('data-ib-i18n-src-' + a, asrc);
            n++;
          } catch (e) {}
        });
      }
    } catch (e) {}
    return n;
  }
  function applyGlobalI18n() {
    const map = nativeMap();
    if (!map) return 0;
    const pm = phraseMap(), keys = phraseKeys();
    const roots = i18nRoots();
    let n = 0;
    for (let i = 0; i < roots.length; i++) {
      try { n += walkRoot(roots[i], map, pm, keys); } catch (e) {}
    }
    return n;
  }
  let __bpGlobalTimer = null;
/* 只翻译脚本自己注入的界面文案。 */
  function applyGlobalI18n() { return 0; }
  function scheduleGlobalI18n() {
    if (__bpGlobalTimer) return;
    __bpGlobalTimer = setTimeout(() => {
      __bpGlobalTimer = null;
      try { applyAllI18n(); } catch (e) {}
    }, 60);
  }

  let __bpLongKeys = null;
  function nativeLongKeys(map) {
    if (__bpLongKeys && __bpLongKeys.__src === map) return __bpLongKeys;
    const idx = {};
    Object.keys(map).forEach((k) => {
      if (k.length < 8 || !/[\u3400-\u9fff]/.test(k)) return;
      const c = k.charAt(0);
      (idx[c] || (idx[c] = [])).push(k);
    });
    Object.keys(idx).forEach((c) => idx[c].sort((a, b) => b.length - a.length));
    const chars = Object.keys(idx);
    __bpLongKeys = { __src: map, idx: idx, chars: chars };
    return __bpLongKeys;
  }
  function nativeReplaceRaw(raw, map, longKeys) {
    if (!raw) return { text: raw, hit: false };
    const norm = normText(raw);
    if (!norm) return { text: raw, hit: false };
/* 1) 精确匹配，保留首尾空白。 */
    if (Object.prototype.hasOwnProperty.call(map, norm) && map[norm] !== norm) {
      const lead = (raw.match(/^\s*/) || [''])[0];
      const trail = (raw.match(/\s*$/) || [''])[0];
      return { text: lead + map[norm] + trail, hit: true };
    }
/* 2) 长说明子串命中：处理文本节点里带前后缀 / 中间多余空格的情况 */
    for (let ci = 0; ci < longKeys.chars.length; ci++) {
      const c = longKeys.chars[ci];
      if (norm.indexOf(c) === -1) continue;
      const group = longKeys.idx[c];
      for (let i = 0; i < group.length; i++) {
        const k = group[i];
        if (norm.indexOf(k) === -1) continue;
        const v = map[k];
        if (!v || v === k) continue;
        return { text: raw.split(k).join(v), hit: true };
      }
    }
    return { text: raw, hit: false };
  }
  function applyNativeI18n() {
    if (window.__IB_SETTINGS_INTERNAL__) return 0;
    const win = findWin();
    const map = nativeMap();
    if (!win || !map) return 0;
    const skip = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],[data-ib-native-html],.ib-host,.ib-scope,.ib-welcome';
    const longKeys = nativeLongKeys(map);
    const htmlMap = (window.IB_NATIVE_HTML && window.IB_NATIVE_HTML[lang]) || null;
    let n = 0;
    try {
      if (htmlMap) {
        const all = win.querySelectorAll('div,span,p,li,label');
        for (let i = 0; i < all.length; i++) {
          const el = all[i];
          if (el.closest && el.closest(skip)) continue;
          const key = normText(el.innerHTML);
          if (!Object.prototype.hasOwnProperty.call(htmlMap, key)) continue;
          const val = htmlMap[key];
          if (val && val !== el.innerHTML) {
            try { el.innerHTML = val; el.setAttribute('data-ib-native-html', '1'); n++; } catch (e) {}
          }
        }
      }
      const nodes = [];
      const walker = document.createTreeWalker(win, NodeFilter.SHOW_TEXT, null, false);
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const p = node.parentElement;
        if (!p || (p.closest && p.closest(skip))) continue;
        const r = nativeReplaceRaw(node.nodeValue, map, longKeys);
        if (r.hit && r.text !== node.nodeValue) { node.nodeValue = r.text; n++; }
      }
      const els = win.querySelectorAll('div,span,p,li,a,label,button,h1,h2,h3,h4,td,th');
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (el.closest && el.closest(skip)) continue;
        let onlyText = true; const tn = [];
        for (let c = el.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3) tn.push(c);
          else if (c.nodeType === 1) { onlyText = false; break; }
        }
        if (!onlyText || tn.length < 2) continue;
        const joined = tn.map(x => x.nodeValue).join('');
        const r = nativeReplaceRaw(joined, map, longKeys);
        if (!r.hit || r.text === joined) continue;
        tn[0].nodeValue = r.text;
        for (let j = 1; j < tn.length; j++) tn[j].nodeValue = '';
        n++;
      }
/* 属性文案：title / aria-label / placeholder */
      const attrs = win.querySelectorAll('[title],[aria-label],[placeholder]');
      for (let i = 0; i < attrs.length; i++) {
        const el = attrs[i];
        if (el.closest && el.closest(skip)) continue;
        ['title', 'aria-label', 'placeholder'].forEach((a) => {
          const v = el.getAttribute(a);
          if (!v) return;
          const r = nativeReplaceRaw(v, map, longKeys);
          if (r.hit && r.text !== v) { try { el.setAttribute(a, r.text); n++; } catch (e) {} }
        });
      }
    } catch (e) {}
    return n;
  }

  window.__IB_I18N_AUDIT__ = function (opts) {
    const o = opts || {};
    const map = nativeMap() || {};
    const meta = window.IB_NATIVE_META || {};
    const out = { lang: lang, meta: meta, covered: 0, uncovered: [], biliMain: [], layers: {} };
    const skip = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],.ib-host,.ib-scope,.ib-welcome,script,style';
    const limit = o.limit || 200;
/* 品牌 / 技术名词在各语言里都保持原样，不算「漏网」 */
    const KEEP = /^(?:Ibili|BiliBili|Bili|Bilibili|Dock|CSS|VLOG|LOGO|Esc|MID|BV|AV|URL|QR|access key|HTML|APP|PR|Safari|Apple Developer|Shanggu|jQuery|GitHub)$/i;
    const scan = (root, layer) => {
      let w;
      try { w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false); } catch (e) { return; }
      const seen = {};
      while (w.nextNode()) {
        const node = w.currentNode, p = node.parentElement;
        if (!p || (p.closest && p.closest(skip))) continue;
        const v = normText(node.nodeValue);
        if (!v || v.length > 160 || seen[v]) continue;
        seen[v] = 1;
/* 全连接表：任意语言的任意写法都是 key，命中即「已覆盖 / 已是目标语言」 */
        if (Object.prototype.hasOwnProperty.call(map, v) || KEEP.test(v)) { out.covered++; continue; }
        const rec = { layer: layer, text: v.slice(0, 120), tag: p.tagName.toLowerCase() };
        if (layer === 'ib-shadow') {
          if (out.uncovered.length < limit) out.uncovered.push(rec);
        } else {
          if (out.biliMain.length < limit) out.biliMain.push(rec);
        }
        out.layers[layer] = (out.layers[layer] || 0) + 1;
      }
    };
    const roots = i18nRoots();
    roots.forEach((rt) => {
      const layer = rt === document ? 'bili-main' : (rt.host ? 'shadow:' + (rt.host.id || rt.host.tagName) : 'shadow');
      scan(rt, layer);
    });
    out.roots = roots.length;
    out.ugcExcluded = true;
    out.siteUi = (window.IB_NATIVE_META || {}).siteUi || 0;
    out.toastPhrases = (window.IB_NATIVE_META || {}).toastPhrases || 0;
    out.hint = 'uncovered = 全页可见文本里仍未命中 11 语字典的条目（UGC/品牌/调试串除外）；roots = 已遍历的 DOM 根数';
    return out;
  };

  function hideNativeLangRow(group) {
    const main = group.querySelector('main') || group;
    const items = main.querySelectorAll('.b-settings-item');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.hasAttribute('data-ib-lang-chips')) continue;
      const left = it.querySelector('.left-content') || it;
      const txt = (left.textContent || '').trim();
      if (/界面语言|介面語言|語言|语言|Language|Langue|Idioma|Язык|言語/i.test(txt)) {
        if (!it.hasAttribute('data-ib-lang-native-hidden')) it.setAttribute('data-ib-lang-native-hidden', '1');
        return;
      }
    }
  }

  let langReloadTimer = null;
/* 多语言统一刷新入口。 */
  function applyAllI18n() {
    try { refreshZoneTexts(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[0]', e); }
    try { renderPanel(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[1]', e); }
    try { refreshSettingsChrome(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[2]', e); }
    try { injectLanguageChips(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[3]', e); }
    try { refreshWelcomeText(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[4]', e); }
    try { refreshUpdateUI(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[5]', e); }
    try { applyNativeI18n(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[6]', e); }
    try {
      const w = findWin(), ul = w && findMenuList(w);
      if (ul) { renderUnifiedIA(w, ul); }
      renderIABar(); syncIAActive();
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[7]', e); }
    try { window.__IB_I18N_APPLIES__ = (window.__IB_I18N_APPLIES__ || 0) + 1; } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[8]', e); }
/* 诊断数据经统一接口传值。 */
    try {
      window.__IB_I18N_DIAG__ = {
        count: LANGS.length, ids: LANG_IDS.slice(), lang: String(lang || ''),
        localeLangs: Object.keys(window.IB_TEXT_MAIN || {}).length,
        iaLangs: Object.keys(IB_TEXT_MENU).length,
        extraLangs: Object.keys(IB_TEXT_EXTRA).length,
        vrLangs: Object.keys(IB_TEXT_UPDATE).length,
        untranslated: (function () {
          var r = {}, D = window.IB_TEXT_MAIN || {}, en = D.en || {};
          var keep = { app:1, about_author:1, about_alipay:1, cat_danmaku:1 };
          Object.keys(D).forEach(function (L) {
            if (L === 'en') { r[L] = 0; return; }
            var d = D[L] || {}, n = 0;
            Object.keys(en).forEach(function (k) {
              if (!keep[k] && d[k] === en[k]) n++;
            });
            r[L] = n;
          });
          return r;
        })(),
        spmKeys: (function () {
          var r = {};
          Object.keys(IB_TEXT_EXTRA).forEach(function (L) {
            r[L] = Object.keys(IB_TEXT_EXTRA[L] || {}).length;
          });
          return r;
        })(),
        aliasLangs: window.__IB_IA_ALIAS_LANGS__ || 0,
        i18nFilled: (window.__IB_I18N_P1M__ || {}).filled || 0,
        secKeys: (window.__IB_I18N_P1M__ || {}).secKeys || 0,
        toastStatic: Object.keys((window.IB_TEXT_TOAST || {}).en || {}).length,
        toastPrefix: Object.keys((window.IB_TOAST_PREFIX || {}).en || {}).length,
        nativeLangs: Object.keys(window.IB_TEXT_NATIVE || {}).length,
        nativeFallback: !!(window.IB_TEXT_NATIVE && !window.IB_TEXT_NATIVE[String(lang || '')]),
        zoneRefreshed: window.__IB_ZONE_REFRESHED__ || 0,
        iaFixed: window.__IB_MENU_ITEMS_AUDIT__ || 0,
        metaLangs: 11
      };
    } catch (e) {}
  } try { window.__IB_APPLY_ALL_I18N__ = applyAllI18n; } catch (e) {}
  function setLanguage(id, opts) {
    const o = opts || {};
    if (!LANG_BY_ID[id]) id = 'en';
    const changed = lang !== id;
    lang = id;
    sset('lang', id);
    /*运行时切语言必须重新引导 11 语包：旧版只在启动 probeLang()
       boot 一次，切换后 9 语字典仍是空对象，t()/nativeMap 全回退英文。
       APPLIED/PENDING 门控保证来回切换不会重复拉包。 */
    try { if (window.__IB_I18N_BOOT__) window.__IB_I18N_BOOT__(id); } catch (e) {}
    /* 双写 ibx.lang：兼容旧引导器（只读 ibx.lang）与下次启动。 */
    try { if (typeof GM_SET !== 'undefined' && GM_SET) GM_SET('ibx.lang', id); } catch (e) {}
    try { window.localStorage.setItem('ibx.lang', JSON.stringify(id)); } catch (e) {}
    applyHostLang(id);
    if (o.syncBili !== false) syncBiliLocale(id, o);
    try { syncIbLanguage(id); } catch (e) {}
    try { applyAllI18n(); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
    if (o.toast !== false && changed && window.__IB_SUITE__ && window.__IB_SUITE__.toast) {
      try { window.__IB_SUITE__.toast(t('ui_language_title') + ' · ' + (LANG_BY_ID[id] || {}).name); } catch (e) {}
    }
    if (o.autoReload) {
      try { window.sessionStorage.setItem('ib.reopenLang', id); } catch (e) {}
      const target = URL_SEG_NAV ? biliRedirectFor(location.href, (LANG_BY_ID[id] || LANG_BY_ID.en).seg) : null;
/* 连点多个语言时只刷新最后一次，不排一串 reload */
      if (langReloadTimer) clearTimeout(langReloadTimer);
      langReloadTimer = setTimeout(() => {
        langReloadTimer = null;
        if (typeof window.__IB_ON_LANG_RELOAD__ === 'function') {
          try { window.__IB_ON_LANG_RELOAD__({ id: id, target: target }); } catch (e) {}
          return;
        }
        if (target) { try { location.replace(target); return; } catch (e) {} }
        if (o.autoReload) { try { location.reload(); } catch (e) {} }
      }, 220);
    }
  }

/* 刷新后再同步一次。 */
  try { syncIbLanguage(lang); } catch (e) {}
  try { syncBiliLocale(lang, {}); } catch (e) {}
  function alignBiliUrl() {
    return null;
  }

  function urlSegHealTarget(href, bodyText, title) {
    try {
      const u = new URL(href);
      if (!/^(www\.)?bilibili\.com$/.test(u.hostname)) return null;
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      if (!m || !BILI_SEGS.has(String(m[1]).toLowerCase())) return null;
      const t = String(bodyText || '') + ' ' + String(title || '');
      if (!/你要找的页面不见了|肥肠抱歉|页面不见了|页面不存在|页面走丢了|404|Page not found|Not Found|お探しのページ|ページが見つかり|Страница не найдена|Página no encontrada|Page introuvable/.test(t)) return null;
      const seg = m[1];
      const rest = u.pathname.slice(seg.length + 1) || '/';
      return (rest.charAt(0) === '/' ? rest : '/' + rest) + u.search + u.hash;
    } catch (e) { return null; }
  }
  function healUrlSeg404() {
    try {
      const raw = window.sessionStorage.getItem('ib.urlSegHealed');
      if (raw) {
        const at = Number(raw) || 0;
        if (at && Date.now() - at < 60000) return null;
        window.sessionStorage.removeItem('ib.urlSegHealed');
      }
      const txt = (document.body && (document.body.innerText || document.body.textContent)) || '';
      const dest = urlSegHealTarget(location.href, txt, document.title);
      if (!dest) return null;
      window.sessionStorage.setItem('ib.urlSegHealed', String(Date.now()));
      return dest;
    } catch (e) { return null; }
  }

/* ── 配置中心 ── */
  function IB() { return window.__IB_SUITE__ || null; }
  function readCfg() {
    const api = IB();
    if (api && api.cfg) { try { return api.cfg(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.readCfg', e); } }
    try {
      const raw = GM_GET ? GM_GET('ibx.cfg', null) : window.localStorage.getItem('ibx.cfg');
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function getVal(key) {
    const api = IB();
    if (api && api.get) { try { return api.get(key); } catch (e) {} }
    return readCfg()[key];
  }
  function setVal(key, value) {
    const api = IB();
    if (api && api.set) { try { return api.set(key, value); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.setVal', e); } }
// 接口尚未就绪（页面刚开）：直接写持久化，下一次 boot 生效
    try {
      const cfg = readCfg();
      cfg[key] = value;
      const json = JSON.stringify(cfg);
      if (GM_SET) GM_SET('ibx.cfg', json); else window.localStorage.setItem('ibx.cfg', json);
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.persist', e); }
    return value;
  }
  function exec(id, payload) {
    const api = IB();
    if (!api || !api.exec) return false;
    try { return api.exec(id, payload); } catch (e) { return false; }
  }
  function call(name, a, b) {
    const api = IB();
    if (!api || typeof api[name] !== 'function') return false;
    try { return api[name](a, b); } catch (e) { return false; }
  }
  function waitBridge(cb, tries) {
    let n = 0;
    const max = tries || 60;
    (function tick() {
      if (IB() && IB().cfg) { cb(); return; }
      if (++n > max) { cb(); return; }
      setTimeout(tick, 100);
    })();
  }

/* ── 样式表 ── */
  const CSS = `
  .ib-scope, .ib-scope * { box-sizing: border-box; -webkit-user-select: text !important; user-select: text !important; }
  .ib-scope { font-family: -apple-system, "SF Pro Text", "PingFang SC", "Shanghai", "Noto Sans CJK", sans-serif;
    color: var(--ib-text-1, #18191c); font-size: 14px; line-height: 1.5; }

  /* 语言选择（首次启动） */
  .ib-welcome { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 0;
    background:var(--ib-bg);
    color: #fff; opacity: 0; transition: opacity .7s ease; }
  .ib-welcome.ib-in { opacity: 1; }
  .ib-welcome.ib-out { opacity: 0; pointer-events: none; }
  .ib-wel-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
  .ib-wel-hello { font-size: clamp(46px, 9vw, 120px); font-weight: 700; letter-spacing: -.02em;
    opacity: 0; transform: translateY(14px) scale(.96); filter: blur(6px); transition: all .55s cubic-bezier(.22,.8,.2,1); }
  .ib-wel-hello.ib-show { opacity: 1; transform: none; filter: none; }
  .ib-wel-hello.ib-panel-hide { opacity: 0; transform: translateY(-16px) scale(1.04); filter: blur(8px); }
  .ib-wel-panel { width: min(720px, 90vw); max-height: 78vh; display: flex; flex-direction: column; gap: 18px;
    opacity: 0; transform: translateY(20px); transition: all .6s cubic-bezier(.22,.8,.2,1); pointer-events: none; }
  .ib-wel-panel.ib-show { opacity: 1; transform: none; pointer-events: auto; }
  .ib-wel-head { text-align: center; }
  .ib-wel-title { font-size: 22px; font-weight: 600; letter-spacing: .01em; }
  .ib-wel-sub { margin-top: 6px; font-size: 13px; opacity: .62; }
  .ib-wel-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 8px;
    overflow: auto; padding: 4px; }
  .ib-langcard { display: flex; flex-direction: column; gap: 2px; padding: 14px 16px; border-radius: 14px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); cursor: pointer;
    transition: all .22s ease; text-align: left; color: #fff; }
  .ib-langcard:hover { background:var(--ib-fill-2); }
  .ib-langcard.ib-sel { background: var(--ib-theme-color-20); color: var(--ib-theme-color); border-color: var(--ib-theme-color);
    box-shadow: var(--ib-shadow-3); }
  .ib-langcard .n { font-size: 15px; font-weight: 600; }
  .ib-langcard .h { font-size: 12px; opacity: .5; }
  .ib-langcard.ib-sel .h { opacity: .55; }
  .ib-wel-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 6px; }
  .ib-wel-hint { font-size: 12px; opacity: .45; line-height: 1.5; }
  .ib-wel-go { appearance: none; border: 0; border-radius: 999px; padding: 12px 30px; font-size: 15px; font-weight: 600;
    background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer; transition: all .2s ease; }
  .ib-wel-go[disabled] { opacity: .32; cursor: default; }
  .ib-wel-go:not([disabled]):active { transform: scale(.96); }
  .ib-lang-seg { display: flex; align-items: center; justify-content: space-between; gap: 1rem;
    margin-top: .75rem; padding-top: .75rem;
    border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-lang-seg-lab { flex: 1 1 71%; min-width: 0;
    font-size: var(--ib-font-size-control); line-height: var(--ib-line-height-control);
    color: var(--ib-text-2); }
  .ib-lang-seg .ib-sw { flex: 0 0 auto; }

  /* 设置页样式：分组卡片与行布局。 */
  .ib-host { position: absolute; top: 80px; left: 0; right: 0; bottom: 0; z-index: 6;
    display: flex; flex-direction: column; background: transparent; overflow: hidden; }
  .ib-host.ib-hidden { display: none; }
  .ib-bar { flex: 0 0 auto; display: flex; align-items: center; justify-content: flex-end; padding: 0 3rem .5rem; }
  .ib-saved { font-size: 12px; color: var(--ib-theme-color, #00a1d6); opacity: 0;
    transition: opacity .25s ease; margin-right: 12px; }
  .ib-saved.ib-on { opacity: .9; }
  .ib-panel-search { width: 170px; height: 35px; box-sizing: border-box;
    border-radius: var(--ib-radius, 12px); padding: .5rem 1rem;
    background: var(--ib-fill-1, rgba(128,128,128,.12)); border: 1px solid transparent;
    color: inherit; font-size: 14px; outline: none; }
  .ib-panel-search:focus { border-color: var(--ib-theme-color, #00a1d6); }
  .ib-panel-body { flex: 1 1 auto; overflow: auto; padding: .25rem 3rem 2.5rem; -webkit-overflow-scrolling: touch; }

  /* 仿制样式已删除：设置项/分组/开关/下拉/滑块/按钮一律由 IB_NATIVE_UI_CSS
     （打包层 22 个通用组件的原生 scoped CSS）直接命中，不再有第二套近似值。 */
  .ib-zonewrap { display: flex; flex-wrap: wrap; gap: .5rem; padding: .25rem 0 .75rem; }
  .ib-zone { min-height: 35px; padding: 0 14px; border-radius: 18px; font-size: 14px; cursor: pointer;
    display: inline-flex; align-items: center;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); border: 1px solid transparent; }
  .ib-zone.ib-on { background: var(--ib-error-color-20); color: var(--ib-error-color); border-color: var(--ib-error-color-40); }
  .ib-panel-input { height: 35px; border-radius: var(--ib-radius, 12px); padding: .5rem 1rem;
    font-size: 14px; width: 130px; box-sizing: border-box;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); color: inherit; border: 0; outline: none; }
  .ib-panel-input:focus { box-shadow: 0 0 0 2px var(--ib-theme-color, #00a1d6); }
  .ib-uprow { display: flex; align-items: center; gap: .75rem; padding: .75rem 0;
    border-bottom: 1px dashed var(--ib-border-color, rgba(128,128,128,.16)); }
  .ib-uprow .nm { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .875rem; }
  .ib-uprow .mid { font-size: .875rem; opacity: .45; }
  .ib-panel-kbd { min-width: 64px; height: 35px; padding: 0 14px; border-radius: var(--ib-radius, 12px);
    font-size: .875rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); border: 1px solid transparent;
    display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .ib-panel-kbd.ib-rec { background: var(--ib-theme-color, #00a1d6); color: #fff; }
  .ib-lang-item { padding: var(--ib-space-3) 0 var(--ib-space-3);
    font-family: inherit; }
  .ib-lang-item-row { display: flex; align-items: center; justify-content: space-between;
    gap: var(--ib-space-4); }
  .ib-lang-item-left { flex: 1 1 71%; min-width: 0; }
  .ib-lang-item-left > div:first-child { font-size: var(--ib-font-size-body);
    font-weight: var(--ib-font-weight-regular); line-height: var(--ib-line-height-body);
    color: inherit; }
  .ib-lang-item-left > div:last-child { font-size: var(--ib-font-size-control);
    color: var(--ib-text-2);
    margin-top: .25rem; line-height: var(--ib-line-height-control); }
  .ib-lang-item-row > .ib-langg { flex: 0 1 29%; justify-content: flex-end; }
  .ib-langg { display: flex; flex-wrap: wrap; gap: .5rem; padding: .5rem 0; }
  .ib-langb { min-height: 35px; padding: 0 14px; border-radius: var(--ib-radius, 12px); text-align: left;
    background: var(--ib-fill-1, rgba(128,128,128,.08)); border: 1px solid transparent;
    cursor: pointer; color: var(--ib-text-1, #18191c); font-size: 14px; }
  .ib-langb.ib-on { background: var(--ib-theme-color, #00a1d6); color: #fff; border-color: transparent; }
  .ib-empty { padding: 3.75rem 0; text-align: center; opacity: .45; font-size: .875rem; }
  .ib-tip { font-size: .875rem; color: var(--ib-text-2, rgba(128,128,128,.75)); padding: .5rem .125rem .875rem; line-height: 1.7; }
  .ib-caps { display: flex; flex-wrap: wrap; gap: .5rem; padding: .25rem 0 .75rem; }
  .ib-cap { font-size: .875rem; padding: 0 12px; min-height: 30px; display: inline-flex; align-items: center;
    border-radius: var(--ib-radius, 12px); background: var(--ib-fill-1, rgba(128,128,128,.1)); opacity: .85; }
  .ib-cap.ib-ok { color: var(--ib-success-color); }
  .ib-cap.ib-no { color: var(--ib-error-color); }
  .ib-link { display: block; margin: .5rem 0; color: var(--ib-theme-color, #00a1d6); font-size: .875rem; text-decoration: none; }
  .ib-ratewrap { display: flex; flex-wrap: wrap; gap: .5rem; margin: .5rem 0; }
  .ib-ratechip { font-size: .875rem; padding: 0 12px; min-height: 30px; display: inline-flex; align-items: center;
    border-radius: var(--ib-radius, 12px); background: var(--ib-fill-1, rgba(128,128,128,.12)); color: var(--ib-text-2, #444); }

  /* 容器保持透明，玻璃效果由主题变量控制。 */
  .settings-content > .ib-host:not(.ib-hidden),
  .ib-cat-on > .ib-host,
  #settings-window[data-ib-cat] > .ib-host,
  .ib-host {
    background: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    isolation: auto; }
  /* 分类内的 <main> 保持可见。 */
  .ib-host main, .ib-host .ib-panel-body, .ib-host .ib-panel-card, .ib-host .ib-sec {
    display: block !important; visibility: visible !important; }
  .ib-host .ib-panel-body:empty::after { content: ''; display: block; min-height: 1px; }
  .ib-render-fallback { padding: 28px 20px; text-align: center; line-height: 1.7; }
  .ib-fb-title { font-size: 15px; font-weight: 700; color: var(--ib-text-1, #1b1c20); margin-bottom: 6px; }
  .ib-fb-desc { font-size: 12px; color: var(--ib-text-3, #9297a0); max-width: 460px; margin: 0 auto 12px; }
  .ib-fb-err { display: block; padding: 8px 10px; margin: 0 auto 12px; max-width: 460px;
    border-radius: var(--ib-radius-half, 8px); background: var(--ib-fill-1, rgba(128,128,128,.12));
    color: var(--ib-text-2, #71757f); font-size: 11px; word-break: break-all;
    font-family: ui-monospace, Menlo, monospace; }


  /* 二级菜单 hover / 点按预览：和站点 group-hover:w-190px 同宽 */
  aside.ib-island-expand ul > li > a, aside.ib-island-expand ul > li > button { width: 190px !important; }
  aside.ib-island-expand ul > li > a > span, aside.ib-island-expand ul > li > button span { opacity: 1; visibility: visible; }
  #settings-window aside ul > li[data-ib-cat] {
    border: 0 !important; background: transparent !important;
    box-shadow: none !important; outline: 0 !important;
    width: auto !important; min-width: 0 !important;
    clear: none !important; float: none !important;
    position: static !important; isolation: auto !important;
    display: list-item !important; }
  #settings-window aside ul > li[data-ib-cat] .ib-island-icon {
    border-radius: inherit; }

  /* 只保留一套语言选择：站点自带那一行隐藏，自动同步由脚本完成 */
  [data-ib-lang-native-hidden] { display: none !important; }

  .settings-content > main { position: relative; }
  .settings-content main :is(.b-settings-item-group,
      [class*="settings-item-group"],
      [data-ib-section], [data-ib-about], [data-ib-lang-chips]) {
    width: 100% !important; box-sizing: border-box !important; }
  .settings-content main > * {
    margin-left: 0 !important; margin-right: 0 !important;
    -webkit-margin-start: 0 !important; -webkit-margin-end: 0 !important;
    box-sizing: border-box !important; }
  .settings-content main [data-ib-neg] {
    margin-left: 0 !important; margin-right: 0 !important;
    -webkit-margin-start: 0 !important; -webkit-margin-end: 0 !important;
    margin-inline: 0 !important; }
  /* 注入块：文档流独占一行 + 不透明底 + 独立层叠上下文 */
  .settings-content > main > [data-ib-section],
  .settings-content > main > [data-ib-about] {
    display: block !important; position: relative !important; float: none !important;
    clear: both !important; z-index: 1 !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12)));
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18));
    border-radius: var(--ib-radius, 12px);
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    overflow: hidden; }
  .settings-content > main > [data-ib-section] .ib-sec > .ib-panel-card,
  .settings-content > main > [data-ib-about] .ib-panel-card {
    margin-left: 0 !important; margin-right: 0 !important; }
  /* 语言 chips 独占一行（挂在「语言和字体」组之后），不再插进组内 */
  .settings-content > main > [data-ib-lang-chips] {
    position: relative !important; float: none !important; clear: both !important;
    display: block !important; z-index: 1 !important;
    margin: calc(var(--ib-base-font-size) * 1.5) 0 0 !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12)));
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18));
    border-radius: var(--ib-radius, 12px);
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)); }
  .ib-searchmode-group > p { font-weight: 700; margin: 0 0 .5rem; }
  .ib-searchmode-main { padding: 0 16px; border-radius: var(--ib-radius, 12px);
    background: var(--ib-fill-alt, rgba(128,128,128,.08));
    box-shadow: var(--ib-shadow-edge-glow-1, none); }
  .ib-searchmode-item { display: flex; align-items: center; justify-content: space-between;
    gap: 1rem; padding: 1rem 0; font-size: var(--ib-font-size-body);
    line-height: var(--ib-line-height-body); color: inherit; }
  .ib-searchmode-item + .ib-searchmode-item { border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-searchmode-item .left-content { flex: 1 1 71%; min-width: 0; }
  .ib-searchmode-item .right-content { flex: 0 1 29%; display: flex; justify-content: flex-end; }
  .ib-searchmode-desc { margin-top: .25rem; font-size: var(--ib-font-size-control);
    color: var(--ib-text-2);
    line-height: 1.5; }
  .ib-searchmode-note { padding: .75rem 0 1rem; font-size: .8125rem;
    color: var(--ib-text-3, rgba(128,128,128,.6)); line-height: 1.6;
    border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-langb.ib-langdef { border: 1px solid var(--ib-theme-color, #00a1d6); }
  .ib-langb.ib-langdef.ib-on { background: var(--ib-theme-color, #00a1d6);
    color: var(--ib-text-auto, #fff); }
  /* 正 margin 分隔是安全的；负 margin 一律不许出现 */
  .settings-content > main > [data-ib-section]:not(:first-child) {
    margin-top: calc(var(--ib-base-font-size) * 1.5) !important; }

  /* 新增项沿用现有布局类。 */
  .ib-island-icon { background-color: currentColor; }

  /* 「关于」页：站点原内容整体隐藏，换成 Ibili 自有内容 */
  .ib-about-mode main > :not([data-ib-about]) { display: none !important; }
  .ib-about-head { display: flex; flex-direction: column; align-items: stretch; gap: 10px; padding: 0 0 8px; }
  .ib-about-logo { width: 100%; height: auto; max-height: none; object-fit: contain;
    border-radius: 0; display: block; cursor: zoom-in; background: transparent; }
  .ib-about-logo[data-ib-about-logo="1"] { visibility:visible!important; opacity:1!important;
    display:block!important; pointer-events:auto!important; }
  .ib-about-meta { width: 100%; text-align: center; }
  .ib-about-name { font-size: 22px; font-weight: 700; letter-spacing: .01em; }
  .ib-about-ver { font-size: 12px; opacity: .55; margin-top: 4px; }
  .ib-about-author { font-size: 12px; opacity: .55; margin-top: 2px; }
  .ib-about-desc { font-size: 13px; line-height: 1.75; opacity: .72; margin: 6px 0 18px; width: 100%; }
  .ib-caps-line { width: 100%; padding: 2px 0 14px; }
  .ib-lightbox { position: fixed; inset: 0; z-index: 99999; background: #0006;
    display: flex; align-items: center; justify-content: center; padding: 24px; cursor: zoom-out; }
  .ib-lightbox img { max-width: 92vw; max-height: 88vh; object-fit: contain; border-radius: 12px; }

  .ib-firstdonate { position: fixed; inset: 0; z-index: 2147483001; display: flex;
    align-items: center; justify-content: center; padding: 24px;
    background:var(--ib-bg);
    color: #fff; opacity: 0; transition: opacity .45s ease; }
  .ib-firstdonate.ib-in { opacity: 1; }
  .ib-firstdonate.ib-out { opacity: 0; pointer-events: none; }
  .ib-fd-card { position: relative; width: min(640px, 92vw); max-height: 88vh; overflow: auto;
    padding: 30px 32px 26px; border-radius: 22px;
    background:var(--ib-elevated); border: 1px solid var(--ib-border-color);
    box-shadow:var(--ib-shadow-4);
    transform: translateY(18px) scale(.98); transition: all .5s cubic-bezier(.22,.8,.2,1); }
  .ib-firstdonate.ib-in .ib-fd-card { transform: none; }
  .ib-fd-x { position: absolute; top: 14px; right: 16px; width: 32px; height: 32px;
    border: 0; border-radius: 50%; background:var(--ib-fill-2); color:var(--ib-text-1);
    font-size: 18px; line-height: 30px; cursor: pointer; }
  .ib-fd-x:hover { background:var(--ib-fill-2); }
  .ib-fd-badge { font-size: 11px; letter-spacing: .08em; color:var(--ib-theme-color); opacity: .9; }
  .ib-fd-title { font-size: 24px; font-weight: 700; margin-top: 10px; }
  .ib-fd-desc { font-size: 13px; line-height: 1.75; opacity: .7; margin: 10px 0 20px; }
  .ib-fd-foot { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 22px; }
  .ib-fd-later { appearance: none; border: 0; border-radius: 999px; padding: 12px 34px;
    font-size: 15px; font-weight: 600; background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer;
    transition: transform .2s ease; }
  .ib-fd-later:active { transform: scale(.96); }
  .ib-fd-hint { font-size: 11.5px; opacity: .45; text-align: center; line-height: 1.6; }

  .ib-eng { position: fixed; inset: 0; z-index: 2147483002; display: flex;
    align-items: center; justify-content: center; padding: 24px;
    background:var(--ib-bg);
    opacity: 0; transition: opacity .4s ease; }
  .ib-eng.ib-in { opacity: 1; }
  .ib-eng.ib-out { opacity: 0; pointer-events: none; }
  .ib-eng-card { width: min(860px, 94vw); max-height: 88vh; display: flex; flex-direction: column;
    padding: 24px 26px 20px; border-radius: 22px; background:var(--ib-elevated);
    border: 1px solid var(--ib-border-color); box-shadow: var(--ib-shadow-4);
     backdrop-filter:var(--ib-filter-glass-2); -webkit-backdrop-filter:var(--ib-filter-glass-2);
    color:var(--ib-text-1); transform: translateY(16px); transition: transform .45s cubic-bezier(.22,.8,.2,1); }
  .ib-eng.ib-in .ib-eng-card { transform: none; }
  .ib-eng-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .ib-eng-title { font-size: 19px; font-weight: 700; }
  .ib-eng-copied { font-size: 12px; color:var(--ib-success-color); }
  .ib-eng-stats { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
  .ib-eng-chip { font-size: 11.5px; padding: 5px 10px; border-radius: 999px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); }
  .ib-eng-chip.ib-ok { color:var(--ib-success-color); }
  .ib-eng-chip.ib-no { color:var(--ib-error-color); }
  .ib-eng-pre { flex: 1 1 auto; min-height: 180px; max-height: 56vh; overflow: auto;
    margin: 0; padding: 16px; border-radius: 14px; background:var(--ib-fill-1);
    border: 1px solid var(--ib-border-color); color:var(--ib-text-2);
    font: 12px/1.65 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    white-space: pre-wrap; word-break: break-word; user-select: text; -webkit-user-select: text; }
  .ib-eng-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 14px; }
  .ib-eng-btn { appearance: none; border: 0; border-radius: 999px; padding: 9px 20px;
    font-size: 13px; font-weight: 600; background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer; }
  .ib-eng-btn.ib-ghost { background:var(--ib-fill-2); color:var(--ib-text-1); }
  .ib-eng-x { width: 30px; height: 30px; border: 0; border-radius: 50%;
    background:var(--ib-fill-2); color:var(--ib-text-1); cursor: pointer; font-size: 17px; }
  .ib-io-ta { flex: 1 1 auto; min-height: 180px; max-height: 50vh; width: 100%;
    box-sizing: border-box; resize: vertical; padding: 14px; border-radius: 14px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); color:var(--ib-text-2);
    font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    user-select: text; -webkit-user-select: text; }
  .ib-io-file { font-size: 12px; opacity: .78; margin: 12px 0 0; }
  .ib-io-file input { font-size: 12px; max-width: 100%; }
  .ib-io-note { font-size: 11.5px; opacity: .5; margin-top: 10px; line-height: 1.6; }

  @media (max-width: 720px) {
    .ib-bar { padding: 0 3rem .5rem; }
    .ib-panel-body { padding: .25rem 3rem 2.5rem; }
    .ib-panel-search { width: 100%; }
    .ib-about-head { gap: 12px; }
    .ib-about-logo { width: 100%; max-height: none; }
    .ib-fd-card { padding: 24px 18px 20px; border-radius: 18px; }
    .ib-eng-card { padding: 18px 14px 16px; border-radius: 18px; }
    .ib-eng-pre { font-size: 11px; }
  }

  ul.ib-tree-list > li { width: 100% !important; flex: 0 0 auto !important; list-style: none !important; }
  aside ul > li.ib-tree-native-hidden { display: none !important; }
  .ib-tree-l1 {
    -webkit-appearance: none !important; appearance: none !important;
    display: flex !important; width: 100% !important;
    height: var(--settings-primary-nav-item-size, 40px) !important;
    align-items: center !important; overflow: hidden !important;
    box-sizing: border-box !important; white-space: nowrap !important; }
  /* 展开态 = 原生 :hover 的同款浮层；绝对地「不撑开 aside、不粘内容区」 */
  .settings-primary-navigation:hover ul.ib-tree-list,
  ul.ib-tree-list.ib-tree-open {
    position: relative !important; z-index: 40 !important;
    width: calc(var(--settings-primary-nav-expanded-item-width, 190px) +
               var(--settings-primary-nav-inset, 8px) + var(--settings-primary-nav-inset, 8px)) !important;
    max-width: none !important;
    border-radius: var(--ib-radius-2xl, 28px) !important;
    transform: scale(1.05) !important;
    transform-origin: left center !important;
    max-height: min(72vh, 620px) !important;
    overflow-y: auto !important; overflow-x: hidden !important;
    background: var(--ib-elevated-solid, var(--ib-elevated, hsl(0 0% 100% / .96))) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    box-shadow: var(--ib-shadow-3, 0 12px 36px rgba(0,0,0,.16)) !important; }
  /* 收起态：文字彻底藏住（原生规则 + 我们兜底，避免 inline 残留） */
  ul.ib-tree-list:not(.ib-tree-open):not(:hover) .ib-tree-l1 > div:last-child {
    display: none !important; }
  .settings-primary-navigation:hover ul.ib-tree-list .ib-tree-l1 > div:last-child,
  ul.ib-tree-list.ib-tree-open .ib-tree-l1 > div:last-child {
    display: block !important;
    flex: 1 1 auto !important; min-width: 0 !important;
    white-space: nowrap !important; overflow: hidden !important;
    text-overflow: ellipsis !important; }
  ul.ib-tree-list .ib-tree-l1 > div:last-child span {
    display: inline !important; visibility: visible !important; opacity: 1 !important;
    white-space: nowrap !important; }
  .ib-tree-l1 > .ib-tree-icon { flex: 0 0 40px !important;
    margin-left: 0 !important; margin-right: 0 !important; }
  button.ib-tree-on {
    background-color: var(--ib-theme-color-auto, var(--ib-theme-color)) !important;
    color: var(--ib-text-auto, #fff) !important; }
  button.ib-tree-on > .ib-tree-icon { background-color: var(--ib-text-auto, #fff) !important; }
  .ib-tree-bar {
    position: absolute !important; left: 0 !important; top: 0 !important;
    bottom: 0 !important; width: 188px !important; margin: 0 !important;
    display: flex !important; flex-direction: column !important;
    flex-wrap: nowrap !important; gap: 3px !important;
    padding: 14px 10px !important; box-sizing: border-box !important;
    overflow-y: auto !important; overflow-x: hidden !important;
    background: transparent !important; border: 0 !important;
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
    z-index: 6 !important; }
  .ib-tree-l2 {
    display: flex !important; align-items: center !important; gap: 10px !important;
    width: 100% !important; box-sizing: border-box !important;
    padding: 9px 12px !important; cursor: pointer !important;
    font-size: 13.5px !important; line-height: 1.4 !important;
    text-align: left !important; white-space: nowrap !important;
    color: var(--ib-text-2, #71757f) !important;
    background: transparent !important; border: 0 !important;
    border-radius: 10px !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tree-l2:hover { background: var(--ib-fill-2, rgba(128,128,128,.14)) !important; }
  .ib-tree-l2-ic { width: 17px !important; height: 17px !important;
    flex: 0 0 17px !important; opacity: .82 !important;
    display: inline-flex !important; align-items: center !important; justify-content: center !important; }
  .ib-tree-l2-ic svg { width: 17px !important; height: 17px !important;
    fill: none !important; stroke: currentColor !important; stroke-width: 1.9 !important;
    stroke-linecap: round !important; stroke-linejoin: round !important; }
  .ib-tree-l2-tx { flex: 1 1 auto !important; min-width: 0 !important;
    overflow: hidden !important; text-overflow: ellipsis !important; }
  button.ib-tree-l2.ib-tree-on {
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border: 0 !important; box-shadow:var(--ib-shadow-3) !important; }
  .ib-tree-l2.ib-tree-on .ib-tree-l2-ic { opacity: 1 !important; }
  .ib-panel-kbd {
    display: inline-block !important; padding: .18rem .5rem !important;
    font-family: ui-monospace, Menlo, monospace !important; font-size: 12px !important;
    color: var(--ib-text-1, #18191c) !important;
    background: var(--ib-fill-2, rgba(128,128,128,.18)) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius-half, 8px) !important; }
  .settings-breadcrumb[data-ib-tree-crumb] strong {
    min-width: 0 !important; overflow: hidden !important;
    text-overflow: ellipsis !important; white-space: nowrap !important; }
  .settings-search-result-section[data-ib-tree-search] {
    display: block !important; min-width: 0 !important;
    padding-bottom: var(--ib-space-6, 1.5rem) !important; }
  [data-ib-tree-search] .settings-search-result-source {
    display: flex !important; align-items: center !important; gap: .4rem !important;
    margin-bottom: .5rem !important; color: var(--ib-text-2, #71757f) !important;
    font-size: 12.5px !important; font-weight: 600 !important; }
  [data-ib-tree-search] .ia-search-item {
    cursor: pointer !important; border-radius: var(--ib-radius-half, 8px) !important;
    background: var(--ib-fill-1, rgba(128,128,128,.08)) !important;
    margin-bottom: .35rem !important; padding: .55rem .8rem !important; }
  [data-ib-tree-search] .ia-search-item:hover {
    background: var(--ib-fill-2, rgba(128,128,128,.16)) !important; }
  [data-ib-tree-search] .settings-item-title {
    color: var(--ib-text-1, #18191c) !important; font-weight: 600 !important; }
  [data-ib-tree-search] .settings-item-desc {
    color: var(--ib-text-2, #71757f) !important; font-size: 12px !important; }
  [data-ib-tree-search] .ia-search-go {
    width: 28px !important; height: 28px !important; line-height: 1 !important;
    font-size: 20px !important; cursor: pointer !important;
    color: var(--ib-theme-color, #00a1d6) !important;
    background: transparent !important; border: 0 !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tree-flash { animation: bpIaFlash 1.6s ease-out !important; }
  @keyframes bpIaFlash {
    0%, 100% { background-color: transparent; }
    18% { background-color: var(--ib-theme-color-20, rgba(0,161,214,.2)); }
  }
  /* 左下角更新入口与多语言弹窗。 */  .version-reminder-dialog{text-align:center!important} .version-reminder-dialog__columns{grid-template-columns:minmax(0,1fr)!important;justify-items:center!important} .version-reminder-dialog__updates{padding-left:0!important;border-left:0!important;padding-top:0!important;text-align:center!important;align-items:center!important} .version-reminder-dialog__intro,.version-reminder-dialog__hint{text-align:center!important} .version-reminder-dialog__links{display:flex!important;flex-direction:column!important;align-items:center!important;width:100%;max-width:420px;margin-left:auto!important;margin-right:auto!important} .version-reminder-dialog__link{justify-content:center!important;text-align:center!important} .version-reminder-dialog__arrow{margin-left:0!important}
  .version-reminder-trigger.ib-update-trigger,.ib-update-trigger { z-index: 60 !important; }
  .ib-update-dialog,.ib-update-dialog { position: fixed !important; inset: 0 !important; z-index: 2147483620 !important;
    display: flex !important; align-items: center !important; justify-content: center !important; }
  .ib-update-dialog[hidden] { display: none !important; }
  .ib-update-mask { position: absolute; inset: 0; background:#0006; }
  .ib-update-card { position: relative; width: min(680px, calc(100vw - 32px)); max-height: calc(100vh - 120px);
    overflow: auto; padding: 22px; border-radius: var(--ib-panel-radius, 16px);
    background: var(--ib-elevated, var(--ib-content-solid, #fff)); color: var(--ib-text-1, #18191c);
    box-shadow: var(--ib-shadow-4, 0 18px 60px rgba(0,0,0,.3));
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)); }
  .ib-update-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .ib-update-head strong { font-size: 18px; font-weight: 700; }
  .ib-update-head small { color: var(--ib-text-2, #71757f); }
  .ib-update-x { margin-left: auto; border: 0; background: transparent; cursor: pointer;
    font-size: 24px; line-height: 1; color: var(--ib-text-2, #71757f);
    -webkit-appearance: none; appearance: none; }
  .ib-update-desc { margin: 14px 0 18px; color: var(--ib-text-2, #71757f); line-height: 1.6; }
  .ib-update-links { display: grid; gap: 10px; }
  .ib-update-links a { display: flex; flex-direction: column; gap: 3px; text-decoration: none;
    padding: 11px 14px; border-radius: var(--ib-radius, 10px);
    background: var(--ib-fill-1, rgba(128,128,128,.08)); color: var(--ib-text-1, #18191c); }
  .ib-update-links a:hover { background: var(--ib-fill-2, rgba(128,128,128,.16)); }
  .ib-update-links small { color: var(--ib-text-2, #71757f); }
  .ib-update-hint { margin: 16px 0 12px; font-size: 12px; color: var(--ib-text-3, #9499a0); }
  .ib-update-ok { width: 100%; padding: 11px; border: 0; border-radius: var(--ib-radius, 10px);
    cursor: pointer; font-weight: 600; color: #fff; background: var(--ib-theme-color, #00a1d6);
    -webkit-appearance: none; appearance: none; }
  .ib-tree-bar + main .ib-sec > summary.ib-sec-title,
  .ib-host .ib-sec > summary.ib-sec-title {
    font-weight: 600 !important; color: var(--ib-text-1, #18191c) !important; }
  li.ib-menu-section[data-ib-section] {
    list-style: none !important; flex: 0 0 auto !important;
    padding: .55rem .75rem .2rem !important; margin: 0 !important;
    font-size: 11px !important; font-weight: 600 !important; letter-spacing: .06em;
    color: var(--ib-text-3, #9297a0) !important;
    white-space: nowrap !important; overflow: hidden !important;
    text-overflow: ellipsis !important; pointer-events: none !important; }
  /* 注入项沿用按钮结构，激活态由类名控制。 */
  #settings-window aside ul > li[data-ib-cat] {
    border: 0 !important; background: transparent !important;
    box-shadow: none !important; outline: 0 !important;
    width: auto !important; min-width: 0 !important;
    clear: none !important; float: none !important;
    position: static !important; isolation: auto !important;
    display: list-item !important; }
  #settings-window aside ul > li[data-ib-cat] .menu-item-activated {
    background-color: var(--ib-theme-color-auto, var(--ib-theme-color)) !important;
    color: var(--ib-text-auto, #fff) !important; }
  .ib-ib-entry {
    display: flex !important; align-items: center !important; justify-content: space-between !important;
    gap: 1rem !important; flex-wrap: wrap !important;
    margin: calc(var(--ib-base-font-size) * 1.5) 0 0 !important;
    padding: 1rem 1.1rem !important;
    position: relative !important; float: none !important; clear: both !important;
    width: 100% !important; box-sizing: border-box !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12))) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius, 12px) !important;
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)) !important;
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)) !important;
    box-shadow: var(--ib-shadow-edge-glow-1, none) !important;
    color: var(--ib-text-1, #18191c) !important; }
  .ib-ib-entry-left { min-width: 0 !important; flex: 1 1 60% !important; }
  .ib-ib-entry-title { font-size: 15px !important; font-weight: 700 !important;
    color: var(--ib-text-1, #18191c) !important; letter-spacing: .02em; }
  .ib-ib-entry-desc { margin-top: .25rem !important; font-size: 12px !important;
    line-height: 1.5 !important; color: var(--ib-text-2, #71757f) !important; }
  .ib-ib-entry-btn {
    flex: 0 0 auto !important; padding: .5rem .9rem !important; cursor: pointer !important;
    font-size: 13px !important; font-weight: 600 !important;
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border: 0 !important; border-radius: var(--ib-radius-half, 8px) !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tabs {
    display: flex !important; align-items: center !important; gap: .4rem !important;
    flex-wrap: wrap !important; padding: .5rem 0 0 !important;
    width: 100% !important; box-sizing: border-box !important; }
  .ib-tab {
    padding: .4rem .75rem !important; cursor: pointer !important;
    font-size: 12.5px !important; line-height: 1.4 !important;
    color: var(--ib-text-2, #71757f) !important;
    background: var(--ib-fill-1, rgba(128,128,128,.12)) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius-half, 8px) !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tab.ib-on {
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border-color: transparent !important; }
  .ib-tab.ib-back { background: transparent !important; }
  /* 收起态图标条里，注入的入口卡 / tab 不许被压成纯色胶囊 */
  .ib-cat-on .ib-tabs { visibility: visible !important; opacity: 1 !important; }
  /* 动效裁剪补漏：欢迎层 / 语言卡 / 继续按钮 / 首次捐赠层；0.01ms 保留事件链，普通偏好不受影响。 */
  @media (prefers-reduced-motion: reduce){.ib-wel-hello,.ib-wel-panel,.ib-langcard,.ib-wel-go,.ib-fd-card{transition-duration:0.01ms!important;animation-duration:0.01ms!important}}
  `;

  let __bpGlassSig = '';
  function syncIbGlassVars(force) {
    try {
      const st = window.__IB_SETTINGS__;
      const v = st && st.value;
      if (!v) return null;
/* 优先读取新字段，缺失时回落到旧字段。 */
      const glassOn = (typeof v.enableFrostedGlass === 'boolean') ? v.enableFrostedGlass : !v.disableFrostedGlass;
      const lowBlur = (typeof v.frostedGlassBlurIntensity === 'number') ? (v.frostedGlassBlurIntensity <= 10) : !!v.reduceFrostedGlassBlur;
      const sig = [glassOn, lowBlur, v.themeColor || '', v.theme || ''].join('|');
      if (!force && sig === __bpGlassSig) return null;
      __bpGlassSig = sig;
      const R = document.documentElement.style;
      if (!glassOn) {
        R.setProperty('--ib-filter-glass-1', 'none');
        R.setProperty('--ib-filter-glass-2', 'none');
        R.setProperty('--ib-content-opacity', '1');
      } else if (lowBlur) {
        R.setProperty('--ib-filter-glass-1', 'blur(10px) saturate(180%)');
        R.setProperty('--ib-filter-glass-2', 'blur(20px) saturate(180%)');
        R.removeProperty('--ib-content-opacity');
      } else {
        R.removeProperty('--ib-filter-glass-1');
        R.removeProperty('--ib-filter-glass-2');
        R.removeProperty('--ib-content-opacity');
      }
      if (v.themeColor) R.setProperty('--ib-theme-color', v.themeColor);
      try {
        const cs = getComputedStyle(document.documentElement);
        const FALLBACK = {
          '--ib-elevated': 'hsl(0 0% 100% / var(--ib-content-opacity, .68))',
          '--ib-elevated-solid': 'hsl(0 0% 100%)',
          '--ib-fill-1': 'rgba(128,128,128,.12)',
          '--ib-fill-2': 'rgba(128,128,128,.18)',
          '--ib-border-color': 'rgba(128,128,128,.18)',
          '--ib-radius': '12px',
          '--ib-shadow-4': '0 22px 60px rgba(0,0,0,.28)',
          '--ib-text-1': 'hsl(217 19% 10%)',
          '--ib-text-2': 'hsl(215 19% 24% / 80%)',
          '--ib-text-3': 'hsl(215 19% 28% / 60%)',
          '--ib-text-4': 'hsl(215 19% 36% / 40%)'
        };
        Object.keys(FALLBACK).forEach(k => {
          if (!cs.getPropertyValue(k).trim()) R.setProperty(k, FALLBACK[k]);
        });
      } catch (e) {}
      return { sig: sig, glass2: R.getPropertyValue('--ib-filter-glass-2'),
        opacity: R.getPropertyValue('--ib-content-opacity'), theme: R.getPropertyValue('--ib-theme-color') };
    } catch (e) { return null; }
  }

  var IB_SETTINGS_EARLY_CSS = "[rounded~=\"$ib-modal-radius\"]{border-radius:var(--ib-modal-radius)}.ibs-island{border-radius:var(--ib-radius-2xl,28px)}.ibs-l1{border-radius:14px}.ibs-l2{border-radius:18px}.ibs-l2b{border-radius:12px}.ibs-findbox{border-radius:16px}.ibs-hit{border-radius:14px}.ibs-card{border-radius:18px}.ibs-btn{border-radius:12px}.ibs-guide{border-radius:12px}";
  let styleEl = null, shadowStyleEl = null;
  function injectCss() {
    /* 首帧圆角：设置窗口 DOM 由 Vue 先挂载，#ib-settings-root-css 由 ibSetRender 后置注入
       （ensureInjected 400ms 轮询），中间存在方角空窗。圆角规则前置，不依赖 findWin/ibSetRender。 */
    try {
      if (!document.getElementById('ib-settings-early-css')) {
        var es = document.createElement('style');
        es.id = 'ib-settings-early-css';
        es.textContent = IB_SETTINGS_EARLY_CSS;
        (document.head || document.documentElement).appendChild(es);
      }
      var er = ibRoot();
      if (er && !er.getElementById('ib-settings-early-css')) {
        var es2 = document.createElement('style');
        es2.id = 'ib-settings-early-css';
        es2.textContent = IB_SETTINGS_EARLY_CSS;
        er.appendChild(es2);
      }
    } catch (e) {}
    if (!styleEl || !styleEl.isConnected) {
      styleEl = document.createElement('style');
      styleEl.id = 'ib-ui-css';
      styleEl.textContent = CSS;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    const r = ibRoot();
    if (r && (!shadowStyleEl || !shadowStyleEl.isConnected)) {
      shadowStyleEl = document.createElement('style');
      shadowStyleEl.id = 'ib-ui-css-shadow';
      shadowStyleEl.setAttribute('data-ib-css', '1');
      shadowStyleEl.textContent = CSS;
      r.appendChild(shadowStyleEl);
    }
    try {
      const w = findWin();
      if (w) alignSettingsWidth(w, settingsContent(w), true);
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('ui.injectCssAlign', e); }
    try { injectViewportPatch(); syncHomeWallpaperToRoot(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('ui.viewportPatch', e); }
    try { syncIbGlassVars(); } catch (e) {}
  }

  function ibRoot() {
    try {
      const el = document.querySelector('#ib');
      return (el && el.shadowRoot) ? el.shadowRoot : null;
    } catch (e) { return null; }
  }
  function findInIb(sel) {
    const r = ibRoot();
    try { if (r) { const n = r.querySelector(sel); if (n) return n; } } catch (e) {}
    try { return document.querySelector(sel); } catch (e) { return null; }
  }
  function findWin() {
    const r = ibRoot();
    try { if (r) { const w = r.getElementById ? r.getElementById('settings-window') : r.querySelector('#settings-window'); if (w) return w; } } catch (e) {}
    try { return document.getElementById('settings-window'); } catch (e) { return null; }
  }

/* ── DOM 工具 ── */
  function h(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function row(labelKey, ctl, descKey) {
    const r = h('div', 'ib-panel-row');
    const lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', t(labelKey)));
    if (descKey) lab.appendChild(h('div', 'd', t(descKey)));
    r.appendChild(lab);
    const c = h('div', 'ctl');
    if (ctl) c.appendChild(ctl);
    r.appendChild(c);
    return r;
  }
/* 操作按钮短标签按语言定义。 */
  const BTN_LANGS = ['en','zh-CN','zh-HK','zh-TW','ja','ko','es','th','vi','id','ru'];
  const BTN_LABELS = window.__IB_REG__("BTN_LABELS", {"🌐": {"zh-CN": "同步", "en": "Sync"}, "👁": {"zh-CN": "预览", "en": "Peek"}, "👍": {"zh-CN": "三连", "en": "Triple"}, "💾": {"zh-CN": "保存", "en": "Save"}, "📷": {"zh-CN": "截帧", "en": "Capture"}, "🔄": {"zh-CN": "刷新", "en": "Refresh"}, "🔐": {"zh-CN": "登录", "en": "Login"}, "🔓": {"zh-CN": "解锁", "en": "Unlock"}, "🔔": {"zh-CN": "测试", "en": "Test"}, "🧹": {"zh-CN": "清除", "en": "Clear"}, "🪟": {"zh-CN": "浮层", "en": "Float"}, "🎛": {"zh-CN": "重置", "en": "Reset"}}, "table");
  const BTN_SHORT_BY_KEY = window.__IB_REG__("BTN_SHORT_BY_KEY", {"item_searchRetry": {"zh-CN": "重试", "en": "Retry"}, "item_barReset": {"zh-CN": "复位", "en": "Reset"}, "item_peekHidden": {"zh-CN": "预览", "en": "Peek"}}, "table");
  function btnLabel(sym, titleKey) {
    const short = titleKey && BTN_SHORT_BY_KEY[titleKey];
    if (short) return typeof short === "string" ? short : (short[lang] || short.en || sym);
    const row = BTN_LABELS[sym];
    if (row) return typeof row === "string" ? row : (row[lang] || row.en || sym);
    if (sym) return sym;
    return titleKey ? t(titleKey) : '·';
  }

  function rowRaw(label, ctl) {
    const r = h('div', 'ib-panel-row');
    const lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', label));
    r.appendChild(lab);
    const box = h('div', 'ctl');
    if (ctl) box.appendChild(ctl);
    r.appendChild(box);
    return r;
  }

  /*读写原生宿主设置（非脚本 CFG）的开关。
     用于从已删除的原生 About 页迁出的「新版本提醒」。 */
  function hostSwitchEl(key) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    try { const z = ibSettings(); input.checked = !z || z[key] !== false; }
    catch (e) { input.checked = true; }
    input.addEventListener('change', () => {
      try {
        const z = ibSettings();
        if (z) z[key] = input.checked;
        const o = {}; o[key] = input.checked;
        if (typeof window.__IB_PERSIST__ === 'function') window.__IB_PERSIST__(o);
      } catch (e) {}
      toastSaved();
      try { refreshUpdateUI(); } catch (e) {}
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }

  function switchEl(key, onChange) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    input.checked = !!getVal(key);
    input.addEventListener('change', () => {
      setVal(key, input.checked);
      if (onChange) onChange(input.checked, input);
      toastSaved();
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }
// 这部分偏好单独存放，不写入主配置。
  function prefSwitch(key, defVal, onChange) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    input.checked = sget(key, defVal) !== false;
    input.addEventListener('change', () => {
      sset(key, input.checked);
      if (onChange) onChange(input.checked);
      toastSaved();
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }
  function selectEl(key, opts, onCommit) {
    const sel = h('select', 'ib-sel');
    opts.forEach(([v, label]) => {
      const o = document.createElement('option');
      o.value = String(v);
      o.textContent = label;
      sel.appendChild(o);
    });
    sel.value = String(getVal(key));
    sel.addEventListener('change', () => {
      const raw = sel.value;
      const num = opts.length && typeof opts[0][0] === 'number';
      const v = num ? Number(raw) : raw;
      setVal(key, v);
      if (onCommit) onCommit(v);
      toastSaved();
    });
    return sel;
  }
  function textEl(key, placeholder) {
    const input = document.createElement('input');
    input.type = 'text'; input.className = 'ib-txt';
    input.value = String(getVal(key) == null ? '' : getVal(key));
    if (placeholder) input.placeholder = placeholder;
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setVal(key, input.value);
        toastSaved();
        try { scanCards(); } catch (e) {}
      }, 400);
    });
    return input;
  }

  /* 与主题外观「选择你的背景」同款素材网格：方形缩略图 + 选中描边 + 自定义入口。 */
  function assetGrid(items, current, onPick) {
    const box = h('div', 'ib-media-grid');
    items.forEach(function (it) {
      const tile = h('button', 'ib-media-tile' + (String(it.value) === String(current) ? ' ib-on' : ''));
      tile.type = 'button';
      tile.title = it.label || '';
      if (it.value) {
        const pic = h('span', 'ib-media-pic');
        const img = document.createElement('img');
        img.src = it.value; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        pic.appendChild(img); tile.appendChild(pic);
      } else {
        tile.appendChild(h('span', 'ib-media-none', '—'));
      }
      tile.appendChild(h('span', 'ib-media-name', it.label || ''));
      tile.addEventListener('click', function () {
        box.querySelectorAll('.ib-media-tile').forEach(function (x) { x.classList.remove('ib-on'); });
        tile.classList.add('ib-on');
        try { onPick(it.value); } catch (e) {}
        toastSaved();
      });
      box.appendChild(tile);
    });
    return box;
  }
  function focusImagePicker() {
    const wrap = h('div', 'ib-media-wrap');
    const cur = ibResolveAsset(String(getVal('focusImage') == null ? '' : getVal('focusImage')).trim());
    const presets = [
      { value: IB_MEDIA['/characters/iris/cross.png'], label: t('focusPresetCross') },
      { value: IB_MEDIA['/characters/iris/surprise.png'], label: t('focusPresetSurprise') }
    ];
    const picked = presets.some(function (p) { return p.value === cur; }) ? cur : (cur ? '' : presets[0].value);
    wrap.appendChild(assetGrid(presets, picked, function (v) {
      setVal('focusImage', v);
      try { scanCards(); } catch (e) {}
    }));
    wrap.appendChild(h('div', 'ib-media-custom', t('item_focusImageCustom')));
    wrap.appendChild(textEl('focusImage'));
    return wrap;
  }
  function searchCharPicker() {
    const wrap = h('div', 'ib-media-wrap');
    const cur = ibResolveAsset(String(getVal('searchPageSearchBarFocusCharacter') == null ? '' : getVal('searchPageSearchBarFocusCharacter')).trim());
    const items = [
      { value: IB_MEDIA['/characters/iris/surprise.png'], label: t('charPresetIris') },
      { value: IB_MEDIA['/characters/figures/a.png'], label: t('charPresetA') },
      { value: IB_MEDIA['/characters/figures/c.png'], label: t('charPresetB') },
      { value: IB_MEDIA['/characters/figures/b.png'], label: t('charPresetC') },
      { value: IB_MEDIA['/characters/figures/d.png'], label: t('charPresetD') },
      { value: '', label: t('charPresetNone') }
    ];
    const sel = items.some(function (p) { return p.value === cur; }) ? cur : items[0].value;
    wrap.appendChild(assetGrid(items, sel, function (v) {
      setVal('searchPageSearchBarFocusCharacter', v);
      try {
        const st = window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value;
        if (st) st.searchPageSearchBarFocusCharacter = v;
      } catch (e) {}
    }));
    wrap.appendChild(h('div', 'ib-media-custom', t('charPickerHint')));
    return wrap;
  }

  function rangeEl(key, min, max, step, fmt, onCommit) {
    /* BSlider 同款：.b-slider[data-v-562519b2] > input[type=range] + .slider-label */
    const wrap = ibSetVue('div', 'ctl b-slider', (function(){var a={};a[S_SLD]=true;a['flex']='~ gap-4';a['items-center']=true;return a;})());
    const input = ibSetVue('input', '', (function(){var a={};a[S_SLD]=true;return a;})());
    input.type = 'range';
    input.min = String(min); input.max = String(max); input.step = String(step);
    input.value = String(getVal(key));
    try { input.style.setProperty('--b-slider-progress', ((Number(input.value)-Number(min))/(Number(max)-Number(min))*100)+'%'); } catch (e) {}
    const val = ibSetVue('span', 'slider-label', (function(){var a={};a[S_SLD]=true;return a;})(), fmt(Number(input.value)));
    let timer = null;
    input.addEventListener('input', () => {
      val.textContent = fmt(Number(input.value));
      try { input.style.setProperty('--b-slider-progress', ((Number(input.value)-Number(min))/(Number(max)-Number(min))*100)+'%'); } catch (e) {}
    });
    input.addEventListener('change', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setVal(key, Number(input.value));
        if (onCommit) onCommit(Number(input.value));
        toastSaved();
      }, 120);
    });
    wrap.appendChild(input);
    wrap.appendChild(val);
    return wrap;
  }
  function iconBtn(symbol, titleKey, onClick, cls) {
    const text = btnLabel(symbol, titleKey);
    const b = h('button', 'ib-panel-btn' + (cls ? ' ' + cls : ''), text);
    b.type = 'button';
    if (titleKey) b.title = t(titleKey);
    b.addEventListener('click', onClick);
    return b;
  }
  function buttonEl(label, cls, onClick) {
/* 只对「纯符号」调用做去 emoji；已经是文字标签的直接保留 */
    const text = (typeof label === 'string' && label.length <= 3) ? btnLabel(label, '') : label;
    const b = h('button', 'ib-panel-btn' + (cls ? ' ' + cls : ''), text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  let savedTimer = null;
  let savedHide = null;
  function toastSaved() {
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
// 设置页打开时悬浮层是被隐藏的，Ibili 的 toast 看不见 → 面板里自己也提示一下
      if (UI.savedTip) {
        UI.savedTip.textContent = t('ui_saved');
        UI.savedTip.classList.add('ib-on');
        clearTimeout(savedHide);
        savedHide = setTimeout(() => UI.savedTip.classList.remove('ib-on'), 1100);
      } else {
        const api = IB();
        if (api && api.toast) { try { api.toast(t('ui_saved')); } catch (e) {} }
      }
    }, 160);
  }

/* ── 设置页数据 ── */
  const RATE_LIST = (window.__IB_RATE_TABLE__||[]).slice();

  const ZONES = [
    [1, '动画'], [3, '音乐'], [4, '游戏'], [5, '娱乐'], [11, '电视剧'], [23, '电影'], [36, '知识'],
    [119, '鬼畜'], [129, '舞蹈'], [155, '时尚'], [160, '生活'], [177, '纪录片'], [181, '影视'],
    [188, '科技'], [202, '资讯'], [211, '美食'], [217, '动物圈'], [223, '汽车'], [234, '运动']
  ];

  const SHORTCUTS = [
    ['refresh', 'key_refresh'], ['danmu', 'key_danmu'], ['searchZoom', 'key_searchZoom'],
    ['floatSearch', 'key_floatSearch'], ['triple', 'key_triple'], ['capture', 'key_capture'],
    ['fullscreen', 'key_fullscreen'], ['fillToggle', 'key_fillToggle'], ['fillReset', 'key_fillReset'],
    ['mute', 'key_mute'], ['rateDown', 'key_rateDown'], ['rateUp', 'key_rateUp'],
    ['learn', 'key_learn'], ['bgPip', 'key_bgPip']
  ];

  const MENU = [ { id: 'ip', label: 'IP 属地', cls: 'i-mingcute:map-pin-line', clsOn: 'i-mingcute:map-pin-fill', svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [ ['ip', 0, 'sec_ip'] ] },
    { id: 'playback', label: 'cat_playback',
      cls: 'i-mingcute:play-circle-line', clsOn: 'i-mingcute:play-circle-fill',
      svg: IB_ASSETS.icon_play, svgOn: IB_ASSETS.icon_play_on, blocks: [
      ['play', 0, 'sec_start'], ['play', 1, 'sec_rate'], ['@rate', 0, 'sec_rate_table'],
      ['play', 2, 'sec_fill'], ['play', 3, 'sec_background']
    ]},
    { id: 'shortcuts', label: 'cat_shortcuts',
      cls: 'i-mingcute:keyboard-line', clsOn: 'i-mingcute:keyboard-fill',
      svg: IB_ASSETS.icon_keys, svgOn: IB_ASSETS.icon_keys_on, blocks: [
      ['keys', 0, 'sec_shortcuts'], ['@official', 0, 'sec_official_keys']
    ]},
    { id: 'gestures', label: 'cat_gestures',
      cls: 'i-mingcute:hand-line', clsOn: 'i-mingcute:hand-fill',
      svg: IB_ASSETS.icon_gesture, svgOn: IB_ASSETS.icon_gesture_on, blocks: [
      ['gesture', 0, 'sec_gesture'], ['gesture', 1, 'sec_gesture_tune'], ['gesture', 2, 'sec_gesture_tools']
    ]},
    { id: 'tools', label: 'cat_tools',
      cls: 'i-mingcute:search-2-line', clsOn: 'i-mingcute:search-2-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['search', 0, 'sec_search'], ['search', 1, 'sec_search_actions'],
      ['danmaku', 0, 'sec_danmaku'], ['media', 0, 'sec_media']
    ]},
    { id: 'vip', label: 'cat_vip', cls: 'i-mingcute:crown-line', clsOn: 'i-mingcute:crown-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['vip', 0, 'sec_vip'] ]},
    { id: 'eng', label: 'cat_engineer', cls: 'i-mingcute:tool-line', clsOn: 'i-mingcute:tool-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['eng', 0, 'sec_engineer'] ]},
    { id: 'content', label: '内容与屏蔽',
      cls: 'i-mingcute:filter-line', clsOn: 'i-mingcute:filter-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['filter', 0, 'grp_feed'], ['filter', 1, 'sec_blockedZones'],
      ['filter', 2, 'sec_blockedUps'], ['@filter', 0, 'sec_feed'], ['ui', 0, 'grp_interaction']
    ]}
  ];
  const IB_SECTIONS = {};
  try { window.__IB_MENU_INFO__ = { menu: MENU.length, sections: Object.keys(IB_SECTIONS).length }; } catch (e) {}
/* 诊断入口：直接渲染新增分类，不依赖菜单点击时序 */
  
  const MENU_BY_ID = {};
  MENU.forEach(m => { MENU_BY_ID[m.id] = m; });
/* 默认倍速档位 */
  const DEFAULT_RATE_LIST = (window.__IB_RATE_TABLE__||[]).slice();

  let activeCat = null;   /* null = 当前停在站点站点设置页 */
  let query = '';
  let __kbdRecCleanup = null;
  function __kbdRecStop() {
    const f = __kbdRecCleanup;
    __kbdRecCleanup = null;
    if (f) { try { f(); } catch (e) {} }
  }

/* ── 渲染 ── */
  function card(titleKey) {
    const c = h('div', 'ib-panel-card');
    if (titleKey) c.appendChild(h('div', 'ib-card-title', t(titleKey)));
    return c;
  }
  function buildCat(id) {
    const frag = document.createDocumentFragment();
    const cfg = readCfg();
    const add = (c, r) => { c.appendChild(r); return c; }; if (id === 'ip') {     var IPA = window.__IB_IP__, IPT = window.IB_IP_T || function (k, fb) { return fb || k; };     try { if (IPA && typeof IPA.setLang === 'function') IPA.setLang(lang); } catch (e) {}     var ipc = card(), ipr = h('div', 'ib-panel-row'), ipl = h('div', 'lab'), ipctl = h('div', 'ctl');     ipl.appendChild(h('div', 'n', IPT('title', '显示 IP 属地')));     ipl.appendChild(h('div', 'd', IPT('desc', '')));     var ipsw = h('label', 'ib-sw'), ipin = document.createElement('input');     ipin.type = 'checkbox';     ipin.checked = !!(IPA && IPA.get().enabled);     ipin.addEventListener('change', function () {       try { if (IPA) IPA.set({ enabled: ipin.checked }); } catch (e) {}       try { toastSaved(); } catch (e) {}     });     ipsw.appendChild(ipin); ipsw.appendChild(h('i'));     ipctl.appendChild(ipsw); ipr.appendChild(ipl); ipr.appendChild(ipctl); add(ipc, ipr);     var ipr2 = h('div', 'ib-panel-row'), ipl2 = h('div', 'lab'), ipctl2 = h('div', 'ctl');     ipl2.appendChild(h('div', 'n', IPT('format', '显示格式')));     var ipsel = h('select', 'ib-sel');     [['raw', 'raw'], ['region', 'region'], ['country', 'country']].forEach(function (p) {       var o = document.createElement('option'); o.value = p[0];       o.textContent = IPT(p[1], p[1]); ipsel.appendChild(o);     });     try { ipsel.value = IPA ? IPA.get().format : 'raw'; } catch (e) { ipsel.value = 'raw'; }     ipsel.addEventListener('change', function () {       try { if (IPA) IPA.set({ format: ipsel.value }); } catch (e) {}       try { toastSaved(); } catch (e) {}     });     ipctl2.appendChild(ipsel); ipr2.appendChild(ipl2); ipr2.appendChild(ipctl2); add(ipc, ipr2);
     /*显示场景（视频页 / 预览卡 / 个人空间），复用 __IB_IP__ 的 scenes。 */
     var _SC = (IPA && IPA.scenes) ? IPA.scenes() : { video:true, hover:true, space:true };
     var _SL = (IPA && IPA.sceneLabels) ? IPA.sceneLabels() :
       { title:'显示场景', video:'视频播放页', hover:'用户预览卡', space:'个人空间', desc:'选择哪些页面显示 B 站已公开的 IP 属地' };
     ipc.appendChild(h('div', 'ib-card-title', _SL.title));
     [['video', _SL.video], ['hover', _SL.hover], ['space', _SL.space]].forEach(function (p) {
       var sr = h('div', 'ib-panel-row'), sl = h('div', 'lab'), sc = h('div', 'ctl');
       sl.appendChild(h('div', 'n', p[1])); sl.appendChild(h('div', 'd', _SL.desc));
       var sw = h('label', 'ib-sw'), inp = document.createElement('input');
       inp.type = 'checkbox'; inp.checked = !!_SC[p[0]];
       inp.addEventListener('change', function () {
         _SC[p[0]] = inp.checked;
         try { if (IPA && IPA.setScenes) IPA.setScenes(_SC); } catch (e) {}
         try { toastSaved(); } catch (e) {}
       });
       sw.appendChild(inp); sw.appendChild(h('i')); sc.appendChild(sw);
       sr.appendChild(sl); sr.appendChild(sc); add(ipc, sr);
     });
     var ipr3 = h('div', 'ib-panel-row'), ipl3 = h('div', 'lab');     ipl3.appendChild(h('div', 'n', IPT('note', '')));     ipr3.appendChild(ipl3); add(ipc, ipr3);     frag.appendChild(ipc);   }

    if (id === 'play') {
      let c = card();
      add(c, row('item_autoPlay', switchEl('autoPlay')));
      add(c, row('item_autoUnmute', switchEl('autoUnmute')));
      add(c, row('item_rememberVolume', switchEl('rememberVolume')));
      add(c, row('item_preferredVolume', rangeEl('preferredVolume', 0, 1, 0.01, (v) => Math.round(v * 100) + '%')));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('keyVolHide','键盘调音量隐藏音量条') : '键盘调音量隐藏音量条'), switchEl('keyVolHudHide')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_rateEnabled', switchEl('rateEnabled')));
      add(c, row('item_rememberRate', switchEl('rememberRate')));
      add(c, row('item_rate', selectEl('rate', RATE_LIST.map((r) => [r, r + '×']),
        (v) => exec('rate', v))));
      const btns = h('div', 'ctl');
      btns.appendChild(buttonEl('−', '', () => exec('rateDown')));
      btns.appendChild(buttonEl('+', '', () => exec('rateUp')));
      btns.appendChild(buttonEl('1×', '', () => exec('rateNormal')));
      add(c, row('item_longPressCancelRate', switchEl('longPressCancelRate')));
      add(c, row('item_officialHoldToNormal', switchEl('officialHoldToNormal')));
      add(c, row('item_rateCoalesce', switchEl('rateCoalesce')));
      add(c, row('item_rateCoalesceMs', rangeEl('rateCoalesceMs', 0, 600, 10, (v) => v + ' ms')));
      add(c, row('item_rateNoPitch', switchEl('rateNoPitch')));
      add(c, row('item_rateMuteSwap', switchEl('rateMuteSwap')));
      add(c, row('item_holdThresholdMs', rangeEl('holdThresholdMs', 120, 1200, 10, (v) => v + ' ms')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_fillEnabled', switchEl('fillEnabled')));
      add(c, row('item_fillMode', selectEl('fillMode', [
        ['auto', t('fill_auto')], ['cover', t('fill_cover')], ['contain', t('fill_contain')]
      ])));
      const fr = h('div', 'ctl');
      fr.appendChild(buttonEl('⛶', '', () => exec('fullscreen')));
      fr.appendChild(buttonEl('🧹', '', () => exec('fillReset')));
      add(c, row('key_fullscreen', fr));
      frag.appendChild(c);

      c = card();
      add(c, row('item_bgPlay', switchEl('bgPlay')));
      add(c, row('item_bgPipButton', switchEl('bgPipButton')));
      const pr = h('div', 'ctl');
      pr.appendChild(buttonEl('⧉', '', () => exec('bgPip')));
      pr.appendChild(buttonEl('↩', '', () => exec('bgPipExit')));
      add(c, row('key_bgPip', pr));
      add(c, row('item_bgAutoPip', switchEl('bgAutoPip')));
      add(c, row('item_bgExitOnReturn', switchEl('bgExitOnReturn')));
      add(c, row('item_bgMediaSession', switchEl('bgMediaSession')));
      add(c, row('item_bgMetadata', switchEl('bgMetadata')));
      add(c, row('item_bgPrewarm', switchEl('bgPrewarm')));
      add(c, row('item_bgNativePlayer', switchEl('bgNativePlayer', (v) => {
        if (v) { try { window.__IB_SUITE__.toast(t('ui_restart_needed')); } catch (e) {} }
      })));
      c.textContent = ''; c.appendChild(h('div', 'ib-tip', t('ui_bgPipNativeTip'))); var bb = h('div', 'ctl'); bb.appendChild(buttonEl('⧉', '', () => { if (window.IB_B413) window.IB_B413.betaAction('pip'); })); c.appendChild(rowRaw(t('key_bgPip'), bb)); frag.appendChild(c);
    }

    if (id === 'vip') {
      let c = card();
      add(c, h('div', 'ib-card-title', t('sec_vip')));
      add(c, row('item_vip_exp', spmToggle('autoReceiveVipExp', 'ui_on', 'ui_off'),
        'item_vip_exp_desc'));
      add(c, row('item_vip_bcoin', spmToggle('autoReceiveBCoinCoupon', 'ui_on', 'ui_off'),
        'item_vip_bcoin_desc'));
      add(c, row('item_vip_reminder', spmToggle('showBCoinReceiveReminder', 'ui_on', 'ui_off'),
        'item_vip_reminder_desc'));
      frag.appendChild(c);
    }

    if (id === 'lang') {
      let c = card();
      add(c, h('div', 'ib-card-title', t('sec_lang')));
      const sel = h('select', 'ib-sel');
      LANGS.forEach(l => {
        const o = document.createElement('option');
        o.value = l.id; o.textContent = l.name;
        if (l.id === lang) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        try { setLanguage(sel.value, { toast: true, autoReload: true }); } catch (e) {}
      });
      add(c, row('ui_ib_lang_title', sel, 'ui_ib_lang_desc'));
      frag.appendChild(c);
    }

    if (id === 'eng') {
      let c = card();
      const acts = [
        ['eng_menu_all', 'all'], ['eng_menu_touch', 'touch'],
        ['eng_menu_autoplay', 'autoplay'], ['eng_menu_refresh', 'refresh'],
        ['eng_menu_volume', 'volume'], ['eng_menu_bg', 'bg'],
        ['eng_menu_login', 'login'], ['eng_menu_i18n', 'i18n']
      ];
      const g1 = h('div', 'ctl ib-eng-grid');
      acts.forEach(([key, focus]) => {
        g1.appendChild(iconBtn('', key, () => {
          const E = window.__IB_ENGINEER__;
          try { if (E && E.check) E.check(focus); } catch (e) {}
        }));
      });
      add(c, h('div', 'ib-card-title', t('sec_engineer')));
/* 从已移除的原生 About 页迁来：版本/更新类开关归到维护自检。 */
      add(c, row('item_versionReminder', hostSwitchEl('enableVersionReminder'),
        'item_versionReminder_desc'));
      add(c, row('eng_menu_all', g1));
      const g2 = h('div', 'ctl ib-eng-grid');
      [['eng_menu_dock', 'forceDock'], ['eng_menu_settings', 'openSettingsPanel'],
       ['eng_menu_export', 'exportSettings'], ['eng_menu_import', 'importSettings'],
       ['eng_menu_reset', 'factoryReset']].forEach(([key, fn]) => {
        g2.appendChild(iconBtn('', key, () => {
          const E = window.__IB_ENGINEER__;
          try {
            if (fn === 'openSettingsPanel' && window.__IB_OPEN_SETTINGS__) window.__IB_OPEN_SETTINGS__();
            else if (E && typeof E[fn] === 'function') E[fn]();
          } catch (e) {}
        }));
      });
      add(c, row('eng_menu_dock', g2));
      frag.appendChild(c);
    }

    if (id === 'search') {
      let c = card();
      add(c, row('item_nativeSearchToggle', switchEl('nativeSearchToggle')));
      add(c, row('item_nativeFallbackFloat', switchEl('nativeFallbackFloat')));
      add(c, row('item_floatSuggest', switchEl('floatSuggest')));
      add(c, row('item_floatHot', switchEl('floatHot')));
      add(c, row('item_floatHistory', switchEl('floatHistory')));
      add(c, row('item_searchGuard', switchEl('searchGuard')));
/* 聚焦模式开关放在搜索设置首张卡内。 */
      add(c, row('item_floatFocusBlur', switchEl('floatFocusBlur'), 'item_floatFocusBlur_desc'));
      frag.appendChild(c);

      c = card();
      const b1 = h('div', 'ctl');
      b1.appendChild(iconBtn('', 'item_searchZoom', () => exec('searchZoom')));
      b1.appendChild(iconBtn('🪟', 'item_floatSearch', () => exec('floatSearch')));
      b1.appendChild(iconBtn('🔄', 'item_searchRetry', () => exec('searchRetry')));
      b1.appendChild(iconBtn('🧹', 'item_searchClearHistory', () => {
        try { if (GM_SET) GM_SET('ibx.fsHistory', '[]'); else window.localStorage.removeItem('ibx.fsHistory'); } catch (e) {}
        toastSaved();
      }));
      add(c, row('item_searchZoom', b1));
      frag.appendChild(c);
    }

    if (id === 'gesture') {
      let c = card();
      add(c, row('item_touchV3', switchEl('touchV3')));
      add(c, row('item_touchBrightVolume', switchEl('touchBrightVolume')));
      add(c, row('item_touchBlockNative', switchEl('touchBlockNative')));
      add(c, row('item_touchSeekPass', switchEl('touchSeekPass')));
      add(c, row('item_touchKillVolHud', switchEl('touchKillVolHud')));
      add(c, row('item_touchOwnVolume', switchEl('touchOwnVolume')));
      add(c, row('item_touchVolumeHold', switchEl('touchVolumeHold')));
      add(c, row('item_touchVolumePin', switchEl('touchVolumePin')));
      add(c, row('item_touchReleaseEnd', switchEl('touchReleaseEnd')));
      add(c, row('item_touchNeutralizeNativeEnd', switchEl('touchNeutralizeNativeEnd')));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('tripleFs','三击画面切换全屏') : '三击画面切换全屏'), switchEl('tripleTapFs')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_touchV3HoldMs', rangeEl('touchV3HoldMs', 120, 1200, 10, (v) => v + ' ms')));
      add(c, row('item_touchV3LockSec', rangeEl('touchV3LockSec', 3, 60, 1, (v) => v + ' s')));
      add(c, row('item_touchV3SlidePx', rangeEl('touchV3SlidePx', 16, 160, 2, (v) => v + ' px')));
      add(c, row('item_touchAxisPx', rangeEl('touchAxisPx', 12, 80, 1, (v) => v + ' px')));
      add(c, row('item_touchAxisRatio', rangeEl('touchAxisRatio', 1.05, 3, 0.05, (v) => v.toFixed(2))));
      add(c, row('item_touchSlideScale', rangeEl('touchSlideScale', 160, 900, 10, (v) => String(v))));
      add(c, row('item_touchHudSec', rangeEl('touchHudSec', 1, 10, 1, (v) => v + ' s')));
      add(c, row('item_touchRateCap', selectEl('touchRateCap', [2, 3, 4, 5, 6, 8].map((v) => [v, v + '×']))));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('brightSmooth','亮度滑动跟手优化') : '亮度滑动跟手优化'), switchEl('brightSmooth')));
      frag.appendChild(c);

      c = card();
      const g = h('div', 'ctl');
      g.appendChild(buttonEl('🔓', '', () => exec('touchV3Unlock')));
      g.appendChild(buttonEl('亮度复位', '', () => exec('brightReset')));
      g.appendChild(buttonEl('🔔', '', () => exec('touchHudTest')));
      g.appendChild(buttonEl('手势诊断', '', () => exec('touchV3Diag')));
      add(c, row('item_touchUnlock', g));
      frag.appendChild(c);
    }

if (id === 'danmaku') {  (function () { var T = window.IB_DANMAKU_T || function (k, fb) { return fb || k; }; var DEF = window.IB_DANMAKU_DEFAULTS || []; var c1 = card(); c1.appendChild(h('div', 'ib-card-title', T('dmPresets', '弹幕预设'))); c1.appendChild(h('div', 'ib-tip', T('dmPresets_desc', '按住弹幕快捷键 + 数字 1~9 / 0 切换 10 套官方样式'))); c1.appendChild(rowRaw(T('dmPresets', '弹幕预设'), switchEl('dmPresets'))); c1.appendChild(rowRaw(T('dmPause', '输入弹幕时暂停视频'), switchEl('dmPauseOnInput'))); c1.appendChild(h('div', 'ib-tip', T('dmPause_desc', '聚焦官方弹幕框自动暂停，Enter 发送或 Esc 退出后继续播放'))); var b0 = h('div', 'ctl'); b0.appendChild(iconBtn('⇄', 'item_danmu', function () { exec('danmu'); }, 'ib-primary')); b0.appendChild(iconBtn('API', 'item_danmuBackup', function () { exec('danmuBackup'); })); c1.appendChild(rowRaw(t('item_danmu'), b0)); var pres = getVal('dmPresetList'); if (!Array.isArray(pres) || pres.length !== 10) { try { pres = JSON.parse(JSON.stringify(DEF)); } catch (e) { pres = []; } while (pres.length < 10) pres.push({ color: '#FFFFFF', fontsize: 25, mode: 1 }); } var COLORS = [['#FFFFFF', '白'], ['#FE0302', '红'], ['#FF7204', '橙'], ['#FFAA02', '黄'], ['#FFD302', '金'], ['#A0EE00', '绿'], ['#019899', '青'], ['#4266BE', '蓝'], ['#89D5FF', '浅蓝'], ['#CC0273', '紫'], ['#FF69B4', '粉'], ['#666666', '灰']]; var SIZES = [[12, '极小'], [16, '超小'], [18, '小'], [25, '标准'], [36, '大'], [45, '超大'], [64, '极大']]; var POSES = [[1, T('roll', '滚动')], [5, T('top', '顶部')], [4, T('bottom', '底部')]]; function mkSel(opts, val, onPick) { var sel = h('select', 'ib-sel'); opts.forEach(function (o2) { var op = document.createElement('option'); op.value = String(o2[0]); op.textContent = o2[1]; sel.appendChild(op); }); sel.value = String(val); sel.addEventListener('change', function () { var raw = sel.value; onPick(typeof opts[0][0] === 'number' ? Number(raw) : raw); setVal('dmPresetList', pres); toastSaved(); }); return sel; } c1.appendChild(h('div', 'ib-card-title', T('dmPresetTitle', '10 套弹幕预设（颜色 / 字号 / 位置）'))); c1.appendChild(h('div', 'ib-tip', T('dmPresetTip', '切换预设时驱动 B 站官方弹幕样式控件；未识别到控件只记录预设并提示。'))); for (var i = 0; i < 10; i++) { (function (idx) { var box = h('div', 'ctl'); box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'; box.appendChild(mkSel(COLORS, pres[idx].color, function (v) { pres[idx].color = v; })); box.appendChild(mkSel(SIZES, pres[idx].fontsize, function (v) { pres[idx].fontsize = v; })); box.appendChild(mkSel(POSES, pres[idx].mode, function (v) { pres[idx].mode = v; })); c1.appendChild(rowRaw(T('preset', '预设') + ' ' + (idx + 1), box)); })(i); } frag.appendChild(c1); })();
      const c = card();
      const b = h('div', 'ctl');
      b.appendChild(iconBtn('⇄', 'item_danmu', () => exec('danmu'), 'ib-primary'));
      b.appendChild(iconBtn('API', 'item_danmuBackup', () => exec('danmuBackup')));
      add(c, row('item_danmu', b));
      frag.appendChild(c);
    }

    if (id === 'filter') {
      /* 卡 0：推荐过滤（图一那个空页，设置原本被错挂到专注模式页）。 */
      let c = card();
      add(c, row('item_learnMode', switchEl('learnMode')));
      add(c, row('item_zoneLookup', switchEl('zoneLookup')));
      add(c, row('item_showBlockButtons', switchEl('showBlockButtons')));
      add(c, h('div', 'ib-tip', t('item_showBlockButtonsHint')));
      add(c, row('item_hidePlaceholder', switchEl('hidePlaceholder')));
      add(c, row('item_confirmTriple', switchEl('confirmTriple')));
      const rf = h('div', 'ctl');
      rf.appendChild(iconBtn('🔄', 'item_refresh', () => exec('refresh')));
      add(c, row('item_refresh', rf));
      frag.appendChild(c);

      /* 卡 1：专注模式（文案 + Dock 按钮显隐 / 顺序）。 */
      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_learnMode')));
      add(c, row('item_focusText', textEl('focusText')));
      add(c, h('div', 'ib-tip', t('focusHint')));
    add(c, h('div', 'ib-tip', t('focusRule')));
      add(c, row('item_dockFocusShow', switchEl('dockFocusShow', () => {
        try { FocusDock.sync(); } catch (e) {}
      })));
      add(c, row('item_dockFocusOrder', selectEl('dockFocusOrder', [
        [-1, t('focusOrderLast')], [0, '1'], [1, '2'], [2, '3'], [3, '4'],
        [4, '5'], [5, '6'], [6, '7'], [7, '8'], [8, '9']
      ], () => { try { FocusDock.sync(); } catch (e) {} })));
      frag.appendChild(c);

      /* 卡 2：占位插画（原来和专注模式挤一张卡，单独成页）。 */
      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_focusImage')));
      add(c, row('item_focusImage', focusImagePicker()));
      frag.appendChild(c);

      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_blockedTids')));
      const zw = h('div', 'ib-zonewrap');
      const blocked = Array.isArray(cfg.blockedTids) ? cfg.blockedTids.slice() : [];
      ZONES.forEach(([tid, name]) => {
        const z = h('div', 'ib-zone' + (blocked.indexOf(tid) >= 0 ? ' ib-on' : ''), siteT(name));
        z.addEventListener('click', () => {
          const cur = (Array.isArray(getVal('blockedTids')) ? getVal('blockedTids') : []).slice();
          const i = cur.indexOf(tid);
          if (i >= 0) cur.splice(i, 1); else cur.push(tid);
          setVal('blockedTids', cur);
          z.classList.toggle('ib-on', i < 0);
          toastSaved();
        });
        zw.appendChild(z);
      });
      c.appendChild(zw);
      frag.appendChild(c);

      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_blockedUps')));
      const list = Array.isArray(cfg.blockedUps) ? cfg.blockedUps : [];
      if (!list.length) c.appendChild(h('div', 'ib-tip', '—'));
      list.forEach((u, idx) => {
        const r = h('div', 'ib-uprow');
        const nm = h('div', 'nm', (u && u.name) || (u && u.mid) || '?');
        r.appendChild(nm);
        if (u && u.mid) r.appendChild(h('span', 'mid', 'MID ' + u.mid));
        r.appendChild(buttonEl(t('ui_remove'), 'ib-danger', () => {
          const cur = (getVal('blockedUps') || []).slice();
          cur.splice(idx, 1);
          setVal('blockedUps', cur);
          refreshMergedBlocks();
        }));
        c.appendChild(r);
      });
      const adder = h('div', 'ib-uprow');
      const nameIn = h('input', 'ib-panel-input');
      nameIn.placeholder = t('item_upNamePlaceholder');
      const midIn = h('input', 'ib-panel-input');
      midIn.placeholder = t('item_upMidPlaceholder');
      midIn.style.width = '110px';
      adder.appendChild(nameIn);
      adder.appendChild(midIn);
      adder.appendChild(buttonEl(t('item_addUp'), 'ib-primary', () => {
        const name = (nameIn.value || '').trim();
        const mid = (midIn.value || '').trim();
        if (!name && !mid) return;
        const cur = (getVal('blockedUps') || []).slice();
        const dup = cur.some(u => mid
          ? String(u && u.mid) === String(mid)
          : (!u || !u.mid) && String((u && u.name) || '') === String(name));
        if (dup) return;
        cur.push({ name: name, mid: mid });
        setVal('blockedUps', cur);
        refreshMergedBlocks();
      }));
      c.appendChild(adder);
      frag.appendChild(c);

    }

    if (id === 'media') {
      const cc = card();
      cc.appendChild(h('div', 'ib-card-title', t('charPickerTitle')));
      cc.appendChild(searchCharPicker());
      frag.appendChild(cc);
      const c = card();
      const b = h('div', 'ctl');
      b.appendChild(iconBtn('🔄', 'item_mediaRefresh', () => call('media')));
      b.appendChild(iconBtn('📷', 'item_capture', () => { if (!(window.IB_B413 && window.IB_B413.betaAction('capture'))) exec('capture'); }));
      b.appendChild(iconBtn('💾', 'item_saveCapture', () => call('saveCap')));
      add(c, row('item_mediaRefresh', b));
      const b2 = h('div', 'ctl');
      b2.appendChild(iconBtn('👍', 'item_triple', () => exec('triple'), 'ib-primary'));
      add(c, row('item_triple', b2));
      frag.appendChild(c);
    }

    if (id === 'keys') {
      const c = card(); /* A 类收敛 · keys 卡 0：冲突总览 + 一键避让（官方两个总开关归位到官方按键速查卡） */ (function () { var T = window.IB_SHORTCUT_T || function (k, fb) { return fb || k; }; var API = window.IB_SHORTCUT_API; if (!API) return; c.appendChild(h('div', 'ib-card-title', T('scriptKeys', 'Ibili 键位（可改键）'))); c.appendChild(h('div', 'ib-tip', T('scriptDesc', '与官方键撞车时脚本会抢走该键。'))); var cl = API.clashes() || []; var tip = cl.length ? T('conflictClash', '冲突') + ' ×' + cl.length + '：' + cl.map(function (x) { return x.label + ' [' + x.key + '] ' + T('conflictWith', 'vs') + ' ' + x.with; }).join(' · ') : T('conflictFree', '当前无冲突'); c.appendChild(h('div', 'ib-tip', tip)); c.appendChild(rowRaw(T('volStep', '音量步进 / Volume step'), rangeEl('volStep', 1, 50, 1, function (v) { return v + '%'; }))); c.appendChild(rowRaw(T('seekStep', '快进退步进 / Seek step'), rangeEl('seekStep', 1, 60, 1, function (v) { return v + ' s'; }))); var tools = h('div', 'ctl'); tools.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap'; tools.appendChild(buttonEl(T('conflictAvoid', '一键避让冲突键'), '', function () { var moved = API.avoid() || []; if (!moved.length) { toast(T('conflictAvoidNone', '没有需要避让的键')); return; } toast(T('conflictAvoidDone', '已避让') + ' ×' + moved.length + '：' + moved.map(function (m) { return m.label + ' ' + m.from + ' → ' + m.to; }).join(' · ')); try { renderPanel(); } catch (e) {} })); c.appendChild(rowRaw(T('conflictAvoid', '一键避让冲突键'), tools)); /* A01/A02：两个总开关只在「官方按键速查」卡顶部出现一次 */ })();
      c.appendChild(h('div', 'ib-tip', t('ui_tap_to_bind') + ' · ' + t('ui_press_esc')));
/* 其它脚本把同一个键绑了别的功能（例如 d = 镜像屏幕）：列出检测到的对手，
         并用一行开关控制「命中我们的键位就独占事件」。 */
      const rivals = [];
      try {
        if (document.querySelector('#ib-companion, [id*="ib-companion"], [class*="ib-companion"]') ||
            window.__IB_COMPANION__) rivals.push('Ibili');
        if (document.querySelector('#ib, [class*="ib"]')) rivals.push(t('key_rival_ext'));
      } catch (e) {}
      c.appendChild(h('div', 'ib-tip', t('key_conflict_tip') + (rivals.length ? ' · ' + rivals.join(' / ') : '')));
      add(c, row('item_keyExclusive', switchEl('keyExclusive'), 'item_keyExclusive_desc'));
      const known = {};
      SHORTCUTS.forEach(x => { known[x[0]] = 1; });
      const extraKeys = Object.keys(cfg.shortcuts || {}).filter(k => !known[k]);
      const allShortcuts = SHORTCUTS.slice();
      extraKeys.forEach(k => allShortcuts.push([k, k === 'dmInput' ? (window.IB_DANMAKU_T ? window.IB_DANMAKU_T('key_dmInput', '弹幕输入 / 预设') : '弹幕输入 / 预设') : 'raw:' + (window.IB_KEY414 ? window.IB_KEY414.T(k) : k)]));
      allShortcuts.forEach(([key, labelKey]) => {
        const cur = (cfg.shortcuts && cfg.shortcuts[key]) || '';
        const kb = h('div', 'ib-panel-kbd', cur || '—');
/* 录键在捕获阶段处理，需读取键名与当前值。 */
        kb.setAttribute('data-kbd-key', key);
        kb.setAttribute('data-kbd-cur', cur || '');
        kb.addEventListener('click', () => {
          __kbdRecStop();          
          kb.classList.add('ib-rec');
          kb.textContent = '…';
          const recWasOpen = window.__IB_SETTINGS_OPEN__ === true;
          const detach = () => {
            try { document.removeEventListener('keydown', onKey, true); } catch (e) {}
          };
          const onKey = (ev) => {
            if (!kb.isConnected || (recWasOpen && window.__IB_SETTINGS_OPEN__ === false)) {
              detach();
              if (__kbdRecCleanup === detach) __kbdRecCleanup = null;
              return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.key === 'Escape') {
              __kbdRecStop();
              kb.classList.remove('ib-rec');
              kb.textContent = cur || '—';
              return;
            }
            const name = keyName(ev);
            if (!name) return;
            __kbdRecStop();
            kb.classList.remove('ib-rec');
            kb.textContent = name;
             var _api = window.IB_SHORTCUT_API, _c = _api && _api.conflict(name, key); if (_c && _c.taken) { toast((window.IB_SHORTCUT_T ? window.IB_SHORTCUT_T('conflictReject','该键已被占用：') : '该键已被占用：') + _c.by); kb.textContent = cur || '—'; return; } call('setKey', key, name);
            toastSaved();
          };
          document.addEventListener('keydown', onKey, true);
          __kbdRecCleanup = detach;
        });
        if (String(labelKey).indexOf('raw:') === 0) add(c, rowRaw(String(labelKey).slice(4), kb));
        else add(c, row(labelKey, kb));
      });
      frag.appendChild(c);
    }

    if (id === 'ui') {
      /*从旧配置导入时两个开关可能同时为 true：先归一化，保证 UI 与模块一致。 */
      try {
        if (getVal('dockHalfHideGlobal') && getVal('dockHalfHideSmart'))
          setVal('dockHalfHideSmart', false);
      } catch (e) {}
      const c = card();
      add(c, row('item_enabled', switchEl('enabled')));
      add(c, row('item_uiToast', switchEl('uiToast')));
      add(c, row('item_uiTouchHud', switchEl('uiTouchHud')));
      add(c, row('item_uiNoSelect', switchEl('uiNoSelect')));

      /*两个开关直接放第一张卡（index 0），不再单开第二张卡。
         上一轮挂在 index 1，部分入口的 blocks 只取 index 0，用户根本看不到。 */
      c.appendChild(h('div', 'ib-card-title', t('sec_dockHalf')));
      let swG = null, swS = null;
      const dockApply = function () {
        try { window.__IB_DOCK_HALF__ && window.__IB_DOCK_HALF__.apply(); } catch (e) {}
      };
      /* 互斥：开一个 → 自动关另一个；关一个 → 不自动开另一个（只处理 v=true 分支） */
      swG = switchEl('dockHalfHideGlobal', function (v) {
        if (v && swS) {
          const si = swS.querySelector('input');
          if (si && si.checked) { si.checked = false; setVal('dockHalfHideSmart', false); }
        }
        dockApply();
      });
      swS = switchEl('dockHalfHideSmart', function (v) {
        if (v && swG) {
          const gi = swG.querySelector('input');
          if (gi && gi.checked) { gi.checked = false; setVal('dockHalfHideGlobal', false); }
        }
        dockApply();
      });
      add(c, row('item_dockHalfGlobal', swG, 'item_dockHalfGlobalDesc'));
      add(c, row('item_dockHalfSmart', swS, 'item_dockHalfSmartDesc'));
      add(c, h('div', 'ib-tip', t('item_dockHalfHint')));
      frag.appendChild(c);
    }

    if (id === 'lang') {
      let c = card();
      c.appendChild(h('div', 'ib-card-title', t('ui_language_title')));
      c.appendChild(h('div', 'ib-tip', t('ui_language_desc')));
      const g = h('div', 'ib-langg');
      LANGS.forEach((l) => {
        const b = h('button', 'ib-langb' + (l.id === lang ? ' ib-on' : ''));
        b.type = 'button';
        b.appendChild(h('span', 'n', l.name));
        b.appendChild(h('span', 'h', l.hello));
        b.addEventListener('click', () => {
          setLanguage(l.id);
          renderPanel();
        });
        g.appendChild(b);
      });
      c.appendChild(g);
      frag.appendChild(c);

    }

    return frag;
  }

  function keyName(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return '';
    const k = e.key;
    if (!k) return '';
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Dead', 'Unidentified'].indexOf(k) >= 0) return '';
    if (k === ' ') return e.shiftKey ? 'Shift+Space' : 'Space';
    if (k.length === 1) return e.shiftKey ? 'Shift+' + k.toUpperCase() : k.toLowerCase();
    return e.shiftKey ? 'Shift+' + k : k;
  }

/* ── 设置页容器 ── */
  const UI = {
    win: null, host: null, body: null, search: null, savedTip: null,
    active: false, observer: null, nativePage: null
  };

  function buildHost(content) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const root = content || document.body;
    try {
      Array.prototype.slice.call(root.querySelectorAll('.ib-host')).forEach(n => {
        if (!UI.host || n !== UI.host) n.remove();
      });
    } catch (e) {}
    if (UI.host && UI.host.isConnected && UI.host.parentElement === root) return;
    const host = h('div', 'ib-host ib-scope ib-hidden');
    const bar = h('div', 'ib-bar');
    const savedTip = h('span', 'ib-saved', t('ui_saved'));
    bar.appendChild(savedTip);
    const body = h('div', 'ib-panel-body');
    host.appendChild(bar);
    host.appendChild(body);
/* 挂在 .settings-content（relative 容器），和站点 main 同一坐标系 */
    root.appendChild(host);
    UI.host = host; UI.body = body; UI.search = null; UI.savedTip = savedTip;
  }

  /* ── Ibili Addon Standard 1 · 声明式接入（docs/addon-standard.md） ──
     公版拼装：JSON manifest + CustomEvent/postMessage 桥 + 宿主渲染控件 + data-ib-addon-* 命名空间。
     宿主只做形态校验与隔离，不做行为沙箱；不新增全局量以外的机制、观察者或常驻定时器。 */
  const IB_ADDON_STD = 1, IB_ADDON_FILE_MAX = 512 * 1024;
  const ibAddons = new Map(), ibAddonValues = new Map();
  let ibAddonStatus = '', ibAddonLastId = '';
  function ibAddonSafe(s) { return String(s).replace(/[^a-z0-9_-]/gi, '_'); }
  function ibAddonErr(id, reason) {
    try { ibAddonEmit('ib:addon:error', { standard: IB_ADDON_STD, id: id || '', reason: reason }); } catch (e) {}
  }
  function ibAddonEmit(type, detail) {
    if (String(type).indexOf('ib:addon:') !== 0) return;
    try { window.dispatchEvent(new CustomEvent(type, { detail: detail })); } catch (e) {}
    try { window.postMessage({ __ibAddon: 1, type: type, detail: detail }, location.origin); } catch (e) {}
  }
  function ibAddonValidate(m) {
    if (!m || typeof m !== 'object' || m.standard !== IB_ADDON_STD) return 'standard';
    if (typeof m.id !== 'string' || !/^[a-z0-9][a-z0-9._-]{2,63}$/.test(m.id)) return 'id';
    if (/^(ib|ibili|__loader__)/i.test(m.id)) return 'id-reserved';
    if (typeof m.name !== 'string' || !m.name.trim() || m.name.length > 40) return 'name';
    if (typeof m.version !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(m.version)) return 'version';
    if (!Array.isArray(m.controls) || !m.controls.length || m.controls.length > 32) return 'controls';
    const seen = Object.create(null);
    for (const c of m.controls) {
      if (!c || typeof c !== 'object') return 'control';
      const ty = String(c.type || '');
      if (['button','switch','slider','text','label'].indexOf(ty) < 0) continue;
      if (ty !== 'label') {
        if (typeof c.key !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(c.key)) return 'key';
        if (seen[c.key]) return 'key-dup'; seen[c.key] = 1;
      }
      if (ty === 'slider' && (!isFinite(c.min) || !isFinite(c.max) || c.min >= c.max || !(c.step > 0))) return 'slider';
    }
    return '';
  }
  function ibAddonI18n(m, key, fallback) {
    try { const l = m.i18n && m.i18n[String(lang || '')];
      if (l && typeof l[key] === 'string') return l[key]; } catch (e) {}
    return fallback;
  }
  function ibAddonRow(label, ctl, desc) {
    const r = h('div', 'ib-panel-row'), lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', label));
    if (desc) lab.appendChild(h('div', 'd', desc));
    r.appendChild(lab); const c = h('div', 'ctl');
    if (ctl) c.appendChild(ctl); r.appendChild(c); return r;
  }
  function ibAddonControl(cardEl, id, c, vals, m) {
    const ty = String(c.type || ''), key = c.key || '';
    const lab = ibAddonI18n(m, 'label:' + key, c.label || key);
    const desc = ibAddonI18n(m, 'description:' + key, c.description || '');
    if (ty === 'label') {
      cardEl.appendChild(h('div', 'ib-tip', ibAddonI18n(m, 'text:' + key, c.text || ''))); return;
    }
    if (ty === 'button') {
      cardEl.appendChild(ibAddonRow(lab, buttonEl(lab, 'ib-primary', () => {
        ibAddonEmit('ib:addon:action', { standard: IB_ADDON_STD, id: id, key: key });
      }), desc)); return;
    }
    if (ty === 'switch') {
      const el = h('input', 'ib-panel-input'); el.type = 'checkbox'; el.setAttribute('role', 'switch');
      el.checked = !!vals[key];
      el.addEventListener('change', () => ibAddonSet(id, key, !!el.checked, 'switch'));
      cardEl.appendChild(ibAddonRow(lab, el, desc)); return;
    }
    if (ty === 'slider') {
      const box = h('div', 'ib-uprow'), el = h('input', 'ib-panel-input');
      el.type = 'range'; el.min = c.min; el.max = c.max; el.step = c.step;
      const step = Number(c.step) || 1, lo = Number(c.min), hi = Number(c.max);
      let v = Number(vals[key]); if (!isFinite(v)) v = lo;
      v = Math.min(hi, Math.max(lo, lo + Math.round((v - lo) / step) * step));
      el.value = String(v); const out = h('span', 'ib-ratechip', String(v));
      el.addEventListener('input', () => { out.textContent = el.value; });
      el.addEventListener('change', () => ibAddonSet(id, key, Number(el.value), 'slider'));
      box.appendChild(el); box.appendChild(out); cardEl.appendChild(ibAddonRow(lab, box, desc)); return;
    }
    if (ty === 'text') {
      const el = h('input', 'ib-panel-input'); el.type = 'text';
      el.placeholder = ibAddonI18n(m, 'placeholder:' + key, c.placeholder || '');
      if (c.maxlength) el.maxLength = Number(c.maxlength) || 0;
      el.value = vals[key] == null ? '' : String(vals[key]);
      el.addEventListener('change', () => ibAddonSet(id, key, el.value, 'text'));
      cardEl.appendChild(ibAddonRow(lab, el, desc)); return;
    }
    ibAddonErr(id, 'unknown-control:' + ty);
  }
  function ibAddonCard(key) {
    const c = card(); c.setAttribute('data-ib-addon-host', '1');
    if (key === '__loader__') {
      c.appendChild(h('div', 'ib-card-title', '加载选项'));
      c.appendChild(h('div', 'ib-tip', '选择本机 .js 文件；按接入标准声明后自动生成二级菜单与控件。仅本会话生效，不上传、不持久化。'));
      const inp = h('input', 'ib-panel-input'); inp.type = 'file'; inp.accept = '.js,text/javascript';
      inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) ibAddonLoadFile(f); });
      c.appendChild(ibAddonRow('选择脚本', inp, '上限 512 KiB'));
      if (ibAddonStatus) c.appendChild(h('div', 'ib-tip', ibAddonStatus));
      const list = h('div', 'ib-tip', ibAddons.size ? '已载入：' + Array.from(ibAddons.keys()).join('、') : '尚未载入');
      c.appendChild(list);
      ibAddons.forEach((a, id) => {
        c.appendChild(ibAddonRow(id, buttonEl('卸载', '', () => ibAddonUnregister(id)), a.m.name + ' · ' + a.m.version));
      });
      return c;
    }
    const a = ibAddons.get(key);
    if (!a) { c.appendChild(h('div', 'ib-tip', '未找到该扩展')); return c; }
    c.appendChild(h('div', 'ib-card-title', ibAddonI18n(a.m, 'name', a.m.name)));
    const d = ibAddonI18n(a.m, 'description', a.m.description);
    if (d) c.appendChild(h('div', 'ib-tip', d));
    const vals = ibAddonValues.get(key) || {};
    for (const ctl of a.m.controls) {
      try { ibAddonControl(c, key, ctl, vals, a.m); } catch (e) { ibAddonErr(key, 'render'); }
    }
    return c;
  }
  function ibAddonRefreshMenu() {
    try {
      const w = findWin(), ul = w && findMenuList(w);
      if (ul) { ul.__bpIASig = ''; try { renderUnifiedIA(w, ul); } catch (e) {} try { syncIAActive(ul); } catch (e) {} }
      try { refreshMergedBlocks(); } catch (e) {}
    } catch (e) {}
  }
  function ibAddonRegister(m) {
    const bad = ibAddonValidate(m);
    if (bad) { ibAddonErr(m && m.id, bad); return { ok: false, error: bad }; }
    const id = m.id, safe = ibAddonSafe(id), nId = 'addon_' + safe;
    if (ibAddons.has(id)) ibAddonUnregister(id);
    ibAddons.set(id, { m: m, cleanups: [] });
    const vals = Object.create(null);
    for (const c of m.controls) {
      const ty = String(c.type || '');
      if (ty === 'label') continue;
      if (ty === 'slider') {
        const lo = Number(c.min), hi = Number(c.max), st = Number(c.step) || 1;
        let v = Number(c.default); if (!isFinite(v)) v = lo;
        vals[c.key] = Math.min(hi, Math.max(lo, lo + Math.round((v - lo) / st) * st));
      } else if (ty === 'switch') vals[c.key] = !!c.default;
      else if (ty === 'text') vals[c.key] = c.default == null ? '' : String(c.default);
    }
    ibAddonValues.set(id, vals);
    const blocks = [['@addon:' + id, 0]];
    const node = { id: nId, k: nId, label: ibAddonI18n(m, 'name', m.name), glyph: 'wrench',
                   desc: ibAddonI18n(m, 'description', m.description || ''), blocks: blocks, addonId: id };
    try {
      const top = IB_MENU_TREE.find(t => t.id === 'a11y');
      if (top) { top.l2 = top.l2.filter(n => n.addonId !== id); top.l2.push(node); }
      MENU_BY_ID[nId] = { id: nId, label: node.label, blocks: blocks, addonId: id };
    } catch (e) {}
    ibAddonLastId = id;
    ibAddonEmit('ib:addon:ready', { standard: IB_ADDON_STD, id: id });
    ibAddonRefreshMenu();
    return { ok: true, id: id };
  }
  function ibAddonUnregister(id) {
    const a = ibAddons.get(id); if (!a) return;
    const cs = a.cleanups || [];
    for (let i = cs.length - 1; i >= 0; i--) { try { cs[i](); } catch (e) {} }
    try { const st = document.getElementById('ib-addon-css-' + ibAddonSafe(id)); if (st) st.remove(); } catch (e) {}
    ibAddonEmit('ib:addon:unload', { standard: IB_ADDON_STD, id: id, reason: 'unregister' });
    ibAddons.delete(id); ibAddonValues.delete(id);
    try {
      const top = IB_MENU_TREE.find(t => t.id === 'a11y');
      if (top) top.l2 = top.l2.filter(n => n.addonId !== id);
      delete MENU_BY_ID['addon_' + ibAddonSafe(id)];
    } catch (e) {}
    ibAddonRefreshMenu();
  }
  function ibAddonSet(id, key, value, type) {
    const vals = ibAddonValues.get(id); if (!vals) return;
    vals[key] = value;
    ibAddonEmit(type === 'set' ? 'ib:addon:set' : 'ib:addon:change',
                { standard: IB_ADDON_STD, id: id, key: key, value: value, type: type || 'set' });
  }
  function ibAddonStyle(id, css) {
    const s = String(css || '');
    if (!/data-ib-addon-/.test(s) || /(:root|html\s*\{|body\s*\{|\*\s*\{|!important)/i.test(s)) {
      ibAddonErr(id, 'style-scope'); return false;
    }
    try {
      const el = document.getElementById('ib-addon-css-' + ibAddonSafe(id)) || document.createElement('style');
      el.id = 'ib-addon-css-' + ibAddonSafe(id); el.textContent = s;
      if (!el.isConnected) document.head.appendChild(el);
      return true;
    } catch (e) { return false; }
  }
  function ibAddonApi() {
    return Object.freeze({
      standard: IB_ADDON_STD,
      version: String(globalThis.__IB_VER__ || ''),
      register: ibAddonRegister,
      unregister: ibAddonUnregister,
      list: () => Array.from(ibAddons.keys()),
      on: (type, fn) => {
        if (String(type).indexOf('ib:addon:') !== 0 || typeof fn !== 'function') return () => {};
        const w = e => { try { fn(e); } catch (err) {} };
        window.addEventListener(type, w);
        return () => window.removeEventListener(type, w);
      },
      emit: ibAddonEmit,
      set: (id, key, v) => ibAddonSet(id, key, v, 'set'),
      cleanup: fn => { try { const a = ibAddons.get(ibAddonLastId); if (a && typeof fn === 'function') a.cleanups.push(fn); } catch (e) {} },
      ui: Object.freeze({ injectStyle: ibAddonStyle, toast: txt => { try { toastSaved(String(txt)); } catch (e) {} } })
    });
  }
  function ibAddonRun(code, name) {
    const fn = new Function('Ibili', '"use strict";\n' + String(code));
    fn(ibAddonApi());
    ibAddonStatus = '已载入 ' + String(name || '');
    ibAddonRefreshMenu();
  }
  function ibAddonLoadFile(f) {
    ibAddonStatus = '';
    if (!f || !/\.js$/i.test(f.name || '')) { ibAddonStatus = '仅支持 .js 文件'; ibAddonRefreshMenu(); return; }
    if (f.size > IB_ADDON_FILE_MAX) { ibAddonStatus = '文件超过 512 KiB'; ibAddonRefreshMenu(); return; }
    if (f.type && !/^(text|application)\/(javascript|plain)$/i.test(f.type)) { ibAddonStatus = '文件类型不符'; ibAddonRefreshMenu(); return; }
    const rd = new FileReader();
    rd.onload = () => { try { ibAddonRun(String(rd.result || ''), f.name); } catch (e) { ibAddonStatus = '执行失败'; ibAddonErr('', 'exec'); ibAddonRefreshMenu(); } };
    rd.onerror = () => { ibAddonStatus = '读取失败'; ibAddonRefreshMenu(); };
    try { rd.readAsText(f); } catch (e) { ibAddonStatus = '读取失败'; ibAddonRefreshMenu(); }
  }
  try {
    window.IBILI_ADDONS = Object.freeze({
      standard: IB_ADDON_STD, register: ibAddonRegister, unregister: ibAddonUnregister,
      list: () => Array.from(ibAddons.keys()), emit: ibAddonEmit,
      set: (id, key, v) => ibAddonSet(id, key, v, 'set')
    });
    window.addEventListener('ib:addon:register', e => { try { ibAddonRegister(e.detail); } catch (err) {} });
    window.addEventListener('ib:addon:unregister', e => { try { ibAddonUnregister(e.detail && e.detail.id); } catch (err) {} });
    window.addEventListener('ib:addon:set', e => {
      try { const d = e.detail || {}; ibAddonSet(d.id, d.key, d.value, 'set'); } catch (err) {}
    });
    window.addEventListener('message', e => {
      if (e.source !== window || e.origin !== location.origin) return;
      const d = e.data; if (!d || d.__ibAddon !== 1) return;
      if (d.type === 'ib:addon:register') { try { ibAddonRegister(d.manifest); } catch (err) {} }
      else if (d.type === 'ib:addon:unregister') { try { ibAddonUnregister(d.detail && d.detail.id); } catch (err) {} }
      else if (d.type === 'ib:addon:set') { try { ibAddonSet(d.detail.id, d.detail.key, d.detail.value, 'set'); } catch (err) {} }
    });
  } catch (e) {}
  function extraCards(id) {
    const out = [];
    try {
      if (String(id).indexOf('addon:') === 0) { const c = ibAddonCard(String(id).slice(6)); if (c) out.push(c); return out; }
      if (id === 'rate') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title', t('item_rateList')));
        c.appendChild(h('div', 'ib-tip', t('item_rateListDesc')));
        const wrap = h('div', 'ib-ratewrap');
        (getVal('rateList') || []).forEach(r => wrap.appendChild(h('span', 'ib-ratechip', r + '×')));
        c.appendChild(wrap);
        const inp = h('input', 'ib-panel-input');
        inp.placeholder = t('item_rateListPlaceholder');
        inp.style.flex = '1';
        const line = h('div', 'ib-uprow');
        line.appendChild(inp);
        line.appendChild(buttonEl(t('item_rateListApply'), 'ib-primary', () => {
          const arr = Array.from(new Set(
            (inp.value || '').split(/[,，\s]+/).map(Number)
              .filter(v => isFinite(v) && v > 0 && v <= 32)
          ));
          if (arr.length < 2) return;
          arr.sort((a, b) => a - b);
          if (arr.length > 64) arr.length = 64;
          call('set', 'rateList', arr);
          try { window.__IB_RATE_SET_LIST__(arr); } catch (e) {}
          renderPanel(); toastSaved();
        }));
        line.appendChild(buttonEl(t('item_rateListReset'), '', () => {
          call('set', 'rateList', DEFAULT_RATE_LIST.slice());
          try { window.__IB_RATE_SET_LIST__(DEFAULT_RATE_LIST); } catch (e) {}
          renderPanel(); toastSaved();
        }));
        c.appendChild(line);
        out.push(c);
      }
      /*「更多菜单」真实设置页。四个开关都连到脚本自有 CFG，
         通过 __IB_CARD_MENU_CFG__ 暴露给菜单锚定模块，改动即时生效。 */
      window.__IB_CARD_MENU_CFG__ = {
        get: function (k) { try { return getVal(k); } catch (e) { return undefined; } },
        set: function (k, v) { try { call('set', k, v); } catch (e) {} return v; }
      };
      if (id === 'cardmenu') {
        /* 文案自带双语：extraCards 与 IB_TEXT_SETTINGS 不在同一 IIFE，
           这里的 t() 查的是另一套字典，直接用本地表最稳。 */
        var cmZh = /^zh/i.test(document.documentElement.lang || navigator.language || 'zh');
        var CM_TXT = cmZh ? {
          title: '更多菜单', desc: '控制首页卡片三点按钮与大菜单的行为。改动即时生效。',
          on: '开启', off: '关闭',
          anchor: '菜单右下角对齐三点', anchorD: '大菜单从三点向左上展开，右下角正好压住按钮。',
          anim: '左上展开动画', animD: '以三点为原点缩放淡入；系统开启减弱动效时自动关闭。',
          showbtn: '显示三点按钮', showbtnD: '关闭后首页卡片不再显示三点，其余两个按钮保留。',
          hidecustom: '隐藏菜单里的「自定义菜单」', hidecustomD: '隐藏那个指向已替换设置页的遗留入口。'
        } : {
          title: 'More menu', desc: 'Control the card more-button and the large menu. Changes apply instantly.',
          on: 'ON', off: 'OFF',
          anchor: 'Anchor to the button', anchorD: 'The menu opens up-left with its bottom-right corner on the more button.',
          anim: 'Up-left expand animation', animD: 'Scale and fade from the button; respects reduced-motion.',
          showbtn: 'Show the more button', showbtnD: 'Hide the more button on home cards; the other two stay.',
          hidecustom: 'Hide Customize menu entry', hidecustomD: 'Remove the legacy entry that points at a replaced settings page.'
        };
        var cm = card();
        cm.appendChild(h('div', 'ib-card-title', CM_TXT.title));
        cm.appendChild(h('div', 'ib-tip', CM_TXT.desc));
        var CM_ROWS = [
          ['moreMenuAnchor', CM_TXT.anchor, CM_TXT.anchorD],
          ['moreMenuAnim', CM_TXT.anim, CM_TXT.animD],
          ['moreMenuShowMoreBtn', CM_TXT.showbtn, CM_TXT.showbtnD],
          ['moreMenuHideCustom', CM_TXT.hidecustom, CM_TXT.hidecustomD]
        ];
        CM_ROWS.forEach(function (r) {
          var line = h('div', 'ib-panel-row');
          var lab = h('div', 'lab');
          lab.appendChild(h('div', 'n', r[1]));
          lab.appendChild(h('div', 'd', r[2]));
          var ctl = h('div', 'ctl');
          var dflt = (r[0] === 'moreMenuHideCustom') ? false : true;
          var cur = getVal(r[0]);
          var on = (cur === undefined || cur === null) ? dflt : !!cur;
          var b = buttonEl(on ? CM_TXT.on : CM_TXT.off, '', function () {
            var nv = !on; on = nv;
            call('set', r[0], nv);
            try { b.textContent = nv ? CM_TXT.on : CM_TXT.off; } catch (e) {}
            try { ibSyncCardMenuFlags(); } catch (e2) {}
            renderPanel(); toastSaved();
          });
          ctl.appendChild(b);
          line.appendChild(lab); line.appendChild(ctl);
          cm.appendChild(line);
        });
        out.push(cm);
      }
      if (id === 'spm') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title', t('ui_spm_title')));
        c.appendChild(h('div', 'ib-tip', t('ui_spm_desc')));
        const line = h('div', 'ib-panel-row');
        const lab = h('div', 'lab');
        lab.appendChild(h('div', 'n', t('ui_spm_group')));
        lab.appendChild(h('div', 'd', t('ui_spm_note')));
        const ctl = h('div', 'ctl');
        ctl.appendChild(spmToggle('useSearchPageModeOnHomePage', 'ui_spm_on', 'ui_spm_off'));
        line.appendChild(lab); line.appendChild(ctl);
        c.appendChild(line);  var line2=h('div','ib-panel-row'), lab2=h('div','lab'), ctl2=h('div','ctl'); lab2.appendChild(h('div','n',t('ui_spm_fixed'))); lab2.appendChild(h('div','d',t('ui_spm_note'))); ctl2.appendChild(spmToggle('searchPageModeWallpaperFixed','ui_spm_on','ui_spm_off')); line2.appendChild(lab2); line2.appendChild(ctl2); c.appendChild(line2);
        out.push(c);
      }
 if (id === 'official') { (function () { var T = window.IB_SHORTCUT_T || function (k, fb) { return fb || k; }; var cc = card(); cc.appendChild(h('div', 'ib-card-title', T('officialTitle', '官方键位（已收编）'))); cc.appendChild(h('div', 'ib-tip', '22 项 B 站官方动作已全部收编为 Ibili 命令，统一在「键位绑定」改键；这里只列官方默认键供对照。 / All 22 native actions are now Ibili commands; rebind them in the Keys card above.')); cc.appendChild(rowRaw(T('takeAll', '只用 Ibili 键位（屏蔽官方快捷键） / Only Ibili keys'), switchEl('keyTakeAll'))); cc.appendChild(h('div', 'ib-tip', '开启后官方默认键全被吞掉，只由我们的键位表执行；输入框、Esc、F1–F12、Cmd/Ctrl 组合键始终放行。')); cc.appendChild(rowRaw(T('legacyRemap', '早期版本别名兼容 / Legacy alias'), switchEl('legacyRemap'))); cc.appendChild(h('div', 'ib-tip', '仅调试用：打开后恢复 4.1.3 的「别名键模拟官方原键」旧引擎。')); var OFF = window.IB_SHORTCUT_OFFICIAL || []; var ACT = window.IB_SHORTCUT_ACT || function (o) { return o && (o.zh || o.en) || ''; }; var GT = { play:'groupPlay', rate:'groupRate', dm:'groupDm', social:'groupSocial', view:'groupView' }; var last = ''; OFF.forEach(function (o) { var g = T(GT[o.g] || 'groupPlay', o.g); if (g !== last) { cc.appendChild(h('div', 'ib-card-title', g)); last = g; } cc.appendChild(rowRaw((o.note ? '※ ' : '') + ACT(o), h('span', '', o.def || '—'))); }); out.push(cc); })(); } if (id === '__IB_LEGACY_KEYS_OFF__') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title',
          t('ibMenu_official_title')));
        c.appendChild(h('div', 'ib-tip',
          t('ibMenu_official_desc')));
        const pairs = [
          ['Space / K', ibiliText('播放 / 暂停', 'Play / Pause')],
          ['← / →',    ibiliText('快退 / 快进', 'Step backward / forward')],
          ['↑ / ↓',    ibiliText('音量增 / 减', 'Volume up / down')],
          ['F',         ibiliText('全屏', 'Fullscreen')],
          ['D',         ibiliText('弹幕开关', 'Danmaku on / off')],
          ['Esc',       ibiliText('退出全屏 / 网页全屏', 'Exit fullscreen')],
          ['T',         ibiliText('宽屏模式', 'Widescreen')],
          ['P',         ibiliText('画中画', 'Picture-in-Picture')]
        ];
        pairs.forEach(([k, v]) => {
          const r = h('div', 'ib-panel-row');
          const lab = h('div', 'lab'); lab.appendChild(h('div', 'n', v));
          const ctl = h('div', 'ctl'); const kbd = h('kbd', 'ib-panel-kbd', k);
          ctl.appendChild(kbd);
          r.appendChild(lab); r.appendChild(ctl); c.appendChild(r);
        });
        out.push(c);
      }
      if (id === 'about') {
        const c = card();
        try {
          const a = buildAbout();
          if (a) c.appendChild(a);
          else c.appendChild(h('div', 'ib-card-title', t('ibSet_about_title')));
        } catch (e) {
          c.appendChild(h('div', 'ib-card-title', t('ibSet_about_title')));
        }
        out.push(c);
      }
      if (id === 'filter') {
        const c = card();
        const b = h('div', 'ctl');
        b.appendChild(iconBtn('🔄', 'item_refresh', () => exec('refresh')));
        add(c, row('item_refresh', b));
        out.push(c);
      }
    } catch (e) {}
    return out;
  }
  function cardsOf(src, idx) {
    if (String(src).charAt(0) === '@') {
      const a = extraCards(String(src).slice(1));
      return a[idx] || null;
    }
    const frag = buildCat(src);
    const all = Array.prototype.slice.call(frag.querySelectorAll('.ib-panel-card'));
    return all[idx] || null;
  }
  function blocksFor(pageId) {
    if (MENU_BY_ID[pageId]) return MENU_BY_ID[pageId].blocks;
    return IB_SECTIONS[pageId] || [];
  }

  /* ── 设置内搜索统一改为「提交式」 ──────────────────────────────────
     敲字只更新草稿；按 Enter 或点右侧同源线性放大镜才真正检索，
     避免每输入一个字符就重绘整个设置页打断操作。 */
  var IB_SEARCH_GO_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" style="display:block;width:18px;height:18px;' +
    'pointer-events:none"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M16 16l5 5"/></svg>';
  function ibSearchSubmitButton(input, commit) {
    if (!input || !input.parentNode) return null;
    var box = input.parentNode;
    var old = box.querySelector('[data-ib-search-go]');
    if (old) return old;
    try {
      var pos = getComputedStyle(box).position;
      if (pos !== 'relative' && pos !== 'absolute' && pos !== 'fixed')
        box.style.position = 'relative';
    } catch (e) {}
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ib-search-go';
    b.setAttribute('data-ib-search-go', '1');
    b.setAttribute('aria-label', '搜索');
    b.setAttribute('title', '按此或回车检索');
    b.innerHTML = IB_SEARCH_GO_SVG;
    b.addEventListener('click', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      try { commit(String(input.value || '').trim()); } catch (e) {}
    }, true);
    try { box.appendChild(b); } catch (e) {}
    /* Vue 重渲染可能把按钮摘掉：轻量守护，掉了就挂回去 */
    try {
      if (typeof MutationObserver === 'function' && !box.__ibSearchGoMo) {
        box.__ibSearchGoMo = new MutationObserver(function () {
          if (!b.isConnected) { try { box.appendChild(b); } catch (e) {} }
        });
        box.__ibSearchGoMo.observe(box, { childList: true });
      }
    } catch (e) {}
    return b;
  }
  function ibBindSearchSubmit(input, commit) {
    if (!input || input.__ibSearchSubmitBound) return;
    input.__ibSearchSubmitBound = true;
    ibSearchSubmitButton(input, commit);
    /*输入法拼音组合期间按 Enter 是「选词上屏」，绝不能当提交，
       否则拼音没上屏就被拿去检索、重绘还会把输入框换掉导致打不了字。 */
    input.__ibIme = false;
    input.addEventListener('compositionstart', function () { input.__ibIme = true; }, true);
    input.addEventListener('compositionend', function () { input.__ibIme = false; }, true);
    input.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      if (ev.isComposing || ev.keyCode === 229 || input.__ibIme) return;
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      try { commit(String(input.value || '').trim()); } catch (e) {}
    }, true);
    input.addEventListener('ib-search-submit', function () {
      try { commit(String(input.value || '').trim()); } catch (e) {}
    });
  }

  function section(box, titleKey) {
    const d = h('details', 'ib-sec');
    d.open = true;
    const sm = h('summary', 'ib-sec-title');
    let meta = null;
    try {
      meta = (typeof IB_SECTION_META_85 !== 'undefined') &&
             IB_SECTION_META_85[titleKey || ''] || null;
    } catch (e) {}
    if (meta) {
      const ico = h('span', 'ib-sec-ico');
      ico.innerHTML = ibMenuIconSvg(meta.g || 'settings');
      sm.appendChild(ico);
    }
    sm.appendChild(h('span', 'ib-sec-name', t(titleKey || 'ui_section')));
    if (meta) {
      const ds = h('span', 'ib-sec-desc', ibMenuDesc(meta.d));
      if (ds.textContent) sm.appendChild(ds);
    }
    d.appendChild(sm);
    d.appendChild(box);
    return d;
  }

  const ENG_VERSION = globalThis.__IB_VER__ || '4.3.9.2';

  const IB_DEFAULTS = { config: JSON.parse(JSON.stringify(window.__IB_DEFAULT_CFG__)), hostSettings: JSON.parse(JSON.stringify(window.__IB_DEFAULT_HOST__)), localStorage: {"bili_lang":"zh-hans","bilibili_lang":"zh-hans"}, cookies: {"always_translate":"0","bili_lang":"zh-hans","lang":"zh-hans","intl_locale":"zh-hans","bilibili_lang":"zh-hans","i18n_locale":"zh-hans"} };
/* 默认值展开为完整配置。 */
  try { IB_DEFAULTS.hostSettings = window.__IB_NORMALIZE_SETTINGS__(IB_DEFAULTS.hostSettings); } catch (e) {}

  const BASE_LANG = 'zh-CN';   /* 默认语言：简体中文 */
  function applyBaseline() {
    const B = IB_DEFAULTS;
    const out = { ok: true, config: 0, host: 0, lang: BASE_LANG, marksKept: true };
    try {
      const A = window.__IB_SUITE__;
      if (A && A.importCfg) A.importCfg(JSON.parse(JSON.stringify(B.config)));
      out.config = Object.keys(B.config).length;
    } catch (e) { out.cfgError = e.message; }
    try { if (GM_SET) GM_SET('ib.lang', BASE_LANG); } catch (e) {}
/* 首次流程标记保留：恢复默认不等于重装，绝不重弹语言 / 打赏 */
    try { sset('langDone', true); sset('donateDone', true); } catch (e) {}
    try { window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings)); } catch (e) {}
    Object.keys(B.localStorage || {}).forEach(function (k) {
      try { window.localStorage.setItem(k, B.localStorage[k]); } catch (e) {}
    });
    Object.keys(B.cookies || {}).forEach(function (n) {
      try {
        const v = encodeURIComponent(String(B.cookies[n]));
        document.cookie = n + '=' + v + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + v + '; path=/; max-age=31536000';
      } catch (e) {}
    });
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
      out.host = Object.keys(B.hostSettings).length;
    } catch (e) { out.hostError = e.message; }
/* 让 主界面 9 语文案、html lang、语言 chips 选中态立即回到默认 */
    try { setLanguage(BASE_LANG, { toast: false, autoReload: false, syncBili: false }); } catch (e) {}
    try { renderPanel(); } catch (e) {}
    try { syncIbGlassVars(true); } catch (e) {}
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
    try { if (window.__IB_SUITE__ && window.__IB_SUITE__.toast) window.__IB_SUITE__.toast(t('ui_reset_ok')); } catch (e) {}
    return out;
  }
  window.__IB_BASELINE_APPLY__ = applyBaseline;
  function rawCfgExists() {
    /*换通道/重装时 GM 库可能为空，但页面 localStorage 是共享的：
       只要存在任意历史键，就绝不灌默认值覆盖现场。 ib.recovery.* 不算历史键。 */
    try {
      var L0 = window.localStorage, i0, k0;
      for (i0 = 0; i0 < L0.length; i0++) {
        k0 = L0.key(i0);
        if (k0 && k0.indexOf('ib.recovery.') !== 0 &&
            /^(ibx\.|ib\.|ib:|settings$|gridLayout$|bili_lang$|bilibili_lang$)/i.test(k0)) return true;
      }
    } catch (e) {}
    try {
      if (typeof GM_listValues === 'function') {
        var gl = GM_listValues() || [];
        for (var gi = 0; gi < gl.length; gi++) {
          if (/^(ibx\.|ib\.|ib:|ibx\.cfg$)/i.test(String(gl[gi]))) return true;
        }
      }
    } catch (e) {}
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue('ibx.cfg', null);
        if (v !== null && v !== undefined && v !== '') return true;
      }
      if (window.localStorage.getItem('ibx.cfg')) return true;
      if (window.localStorage.getItem('ib:local:settings')) return true;
      if (typeof GM_getValue === 'function' && GM_getValue('ib:local:settings', null)) return true;
      var st = window.__IB_SETTINGS__;
      if (st && st.value && typeof st.value === 'object' && Object.keys(st.value).length > 20) return true;
    } catch (e) {}
    return false;
  }
  function seedBaselineIfFresh(retry) {
    const B = IB_DEFAULTS;
    if (rawCfgExists() || sget('langDone', false)) {
      return { seeded: false, reason: rawCfgExists() ? 'existing-config' : 'lang-done' };
    }
    /*真·全新安装也要先把现场留底，再写默认值 */
    try { if (window.__IB_SNAPSHOT_SETTINGS__) window.__IB_SNAPSHOT_SETTINGS__(false); } catch (e) {}
    const A = window.__IB_SUITE__;
    if (!A || !A.importCfg) {
/* 界面尚未就绪，稍后重试。 */
      if (!retry) setTimeout(() => { try { seedBaselineIfFresh(true); } catch (e) {} }, 320);
      return { seeded: false, reason: 'bridge-pending' };
    }
    const out = { seeded: true, config: false, host: false, cookies: 0, marksWritten: false };
    try { out.config = !!A.importCfg(JSON.parse(JSON.stringify(B.config))); }
    catch (e) { out.cfgError = e.message; }
/* 启动时写入默认值，此处同步为响应式状态。 */
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) { Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings)); out.host = true; }
    } catch (e) { out.hostError = e.message; }
    try { if (window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings))) out.host = true; } catch (e) {}
    Object.keys(B.localStorage || {}).forEach(function (k) {
      try { window.localStorage.setItem(k, B.localStorage[k]); } catch (e) {}
    });
    Object.keys(B.cookies || {}).forEach(function (n) {
      try {
        const v = encodeURIComponent(String(B.cookies[n]));
        document.cookie = n + '=' + v + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + v + '; path=/; max-age=31536000';
        out.cookies++;
      } catch (e) {}
    });
/* 运行时晚暴露时补一次，保证外观不落回出厂旧值 */
    setTimeout(function () {
      try {
        const st = window.__IB_SETTINGS__;
        if (st && st.value) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
        window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
      } catch (e) {}
    }, 1400);
    try { syncIbGlassVars(true); } catch (e) {}
    
    return out;
  }

  const ENG = { el: null, last: '', onEsc: null };
  const GM_DEL = typeof GM_deleteValue === 'function' ? GM_deleteValue : null;
  const IB_GM_KEYS = ['lang','langDone','donateDone','biliSeg','langChosen','prefs',
    'activeTab','cfg','fsHistory','barPos','consolePos','zoneCache','preferredVolume',
    'uiTheme','homePrefs','firstDonatePending','uiConsole','uiToast','learnMode','searchFallbackTab','bgAutoPip','bgNativePlayer','rateList','shortcuts'];
  const BPE_GM_KEYS = ['cfg','fsHistory','barPos','consolePos','zoneCache','activeTab',
    'preferredVolume','volDiag','touchDiag','switchDiag','refreshDiag','consolePosSide','enabled','schema','rateList','shortcuts'];
  const BILI_COOKIES = ['always_translate','bili_lang','lang','intl_locale','bilibili_lang','i18n_locale','theme_style']; const COOKIE_DENY = /^(?:SESSDATA|bili_jct|DedeUserID(?:__ckMd5)?|sid|buvid[34](?:_fp)?|ac_time_value|refresh_token|LIVE_BUVID|_uuid|blackbox)$/i; /* 第二批 F02：补 theme_style */
  const IB_LOCAL_KEYS = ['settings','gridLayout','sidePanel','accessKey','webext-demo'];
  const SESSION_KEYS = ['ib.firstDonatePending','ib.reopenLang','ib.urlSegHealed','ib.forceDock',
    'ib.routeReloaded','__bp_store__','ib:startup:auto-reload']; /* 第三批 K03：会话启动标记，三端统一排除 */
  const SESSION_EPHEMERAL = SESSION_KEYS.slice(); const SENSITIVE_KEY = /(?:^|[:._-])(?:SESSDATA|bili_jct|DedeUserID(?:__ckMd5)?|sid|buvid[34](?:_fp)?|ac_time_value|refresh_token|refreshToken|LIVE_BUVID|_uuid|blackbox|appAuthTokens|accessKey|authToken)(?:$|[:._-])/i; /* 第二批 E01/E02：统一凭证排除 */

  function engPrefix() { return t('eng_prefix'); }
  function engCopy(text) {
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0;width:1px;height:1px';
      (document.body || document.documentElement).appendChild(ta);
      ta.focus(); ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      ok = !!document.execCommand('copy');
      ta.remove();
    } catch (e) {}
    if (!ok) {
      try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).catch(() => {}); ok = true; } } catch (e) {}
    }
    ENG.last = text;
    
    return ok;
  }
  function engStripSeg(href) {
    try {
      const u = new URL(href);
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      if (!m || !BILI_SEGS.has(String(m[1]).toLowerCase())) return null;
      const rest = u.pathname.slice(m[1].length + 1) || '/';
      return (rest.charAt(0) === '/' ? rest : '/' + rest) + u.search + u.hash;
    } catch (e) { return null; }
  }
  function engJson(v, limit) {
    try { const x = JSON.stringify(v, null, 2); return x && x.length > (limit || 3600) ? x.slice(0, limit || 3600) + '\n… (已截断)' : (x || 'null'); }
    catch (e) { return 'null'; }
  }
  function engMark(v) { return v ? '[OK] ' : '[!!] '; }
  function engStatus(v) { return v ? t('eng_ok') : t('eng_fail'); }

  function engCollect(focus) {
    const ua = navigator.userAgent || '';
    const safariVer = (ua.match(/Version\/([\d.]+)/) || [])[1] || 'n/a';
    const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    let tz = 'n/a';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'n/a'; } catch (e) {}
    const api = window.__IB_SUITE__ || null;
    let d = {}, caps = {}, cfg = null;
    try { d = api && api.diagData ? api.diagData() : {}; } catch (e) {}
    try { caps = (api && api.caps && api.caps()) || d.caps || {}; } catch (e) {}
    try { cfg = api && api.cfg ? api.cfg() : (d.cfg || null); } catch (e) {}
    const ib = document.querySelector('#ib');
    const root = ib && ib.shadowRoot;
    const dock = root ? root.querySelector('[class*="dock"],[data-ib-dock]') : null;
    const win = findInIb ? findInIb('#settings-window') : null;
    let audit = null;
    try { if (typeof window.__IB_I18N_AUDIT__ === 'function') audit = window.__IB_I18N_AUDIT__({ limit: 0 }); } catch (e) {}
    let login = null;
    try {
      const has = (n) => new RegExp('(?:^|;\\s*)' + n + '=').test(document.cookie || '');
      login = { DedeUserID: has('DedeUserID'), SESSDATA: has('SESSDATA'), bili_jct: has('bili_jct'),
        host: location.hostname, logged: has('DedeUserID') && has('SESSDATA') };
    } catch (e) {}
    const marks = {
      langDone: sget('langDone', false), donateDone: sget('donateDone', false),
      biliSeg: sget('biliSeg', undefined), lang: lang,
      pending: (() => { try { return window.sessionStorage.getItem('ib.firstDonatePending'); } catch (e) { return null; } })(),
      urlSegHealed: (() => { try { return window.sessionStorage.getItem('ib.urlSegHealed'); } catch (e) { return null; } })(),
      urlSeg: (() => { const m = location.pathname.match(/^\/([^/]+)(?=\/|$)/); return m && BILI_SEGS.has(m[1].toLowerCase()) ? m[1] : null; })()
    };
    const capRows = [
      ['store', 'GM 存储', caps.store], ['style', '样式注入', caps.style],
      ['menu', '菜单命令', caps.menu], ['download', '下载', caps.download],
      ['xhr', '跨域请求', caps.xhr], ['share', '系统分享', caps.share],
      ['clipboard', '剪贴板', caps.clipboard], ['fullscreen', '元素全屏', caps.fullscreen],
      ['nativeVideoFullscreen', '原生视频全屏（脚本按设计不放行）', caps.nativeVideoFullscreen]
    ];
    const runtime = [
      ['Ibili booted', !!(d.booted || (api && api.booted && api.booted()))],
      ['#ib host', !!ib], ['#ib shadowRoot', !!root],
      ['Dock 节点', !!dock], ['设置窗口可达', !!win],
      ['11 语字典', !!(window.IB_TEXT_MAIN && Object.keys(window.IB_TEXT_MAIN).length === LANG_IDS.length)],
      ['原生映射表', !!(window.IB_TEXT_NATIVE && window.IB_TEXT_NATIVE.en)],
      ['运行时重挂载接口', typeof window.__IB_REMOUNT__ === 'function']
    ];
    const focusMap = {
      touch: ['触控', () => ({ touchDiag: d.touch, touchProbe: d.touchProbe, dmClip: d.dmClip })],
      autoplay: ['起播', () => ({ apDiag: d.ap, unmute: d.unmute })],
      refresh: ['刷新', () => ({ refreshDiag: d.refresh, switchDiag: d.switchDiag })],
      volume: ['音量', () => ({ volDiag: d.vol })],
      bg: ['后台 / 画中画', () => ({ pip: d.pip })],
      login: ['登录状态', () => ({ login: login })],
      i18n: ['翻译覆盖层', () => ({ audit: audit })],
      danmaku: ['弹幕', () => ({ dmClip: d.dmClip, danmakuDiag: d.danmaku || null, dmState: d.dm || null })],
      theme: ['主题 / 外观', () => ({ uiTheme: d.uiTheme || null,
        hostSettingKeys: (window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value)
          ? Object.keys(window.__IB_SETTINGS__.value).length : null })],
      search: ['搜索', () => ({ searchDiag: d.search || null, iaTop: d.ia || null })],
      storage: ['设置 / 存储', () => ({ cfgKeys: cfg ? Object.keys(cfg).length : 0,
        store: d.store || null, marks: marks })],
      shortcut: ['快捷键', () => ({ shortcuts: cfg && cfg.shortcuts, touchDiag: d.touch })],
      network: ['网络 / 接口', () => ({ xhr: d.xhr || null, net: d.net || null,
        forcedFetch: d.forcedFetch || null })],
      all: ['全部', () => ({
        touchDiag: d.touch, volDiag: d.vol, apDiag: d.ap, refreshDiag: d.refresh,
        pip: d.pip, login: login, audit: audit
      })]
    };
    const f = focusMap[focus] || focusMap.all;
    const L = [];
    L.push('Ibili ' + ENG_VERSION + ' · 工程自检日志');
    L.push('生成时间: ' + new Date().toLocaleString());
    L.push('焦点: ' + f[0]);
    L.push('');
    L.push('── 设备 / Device ──');
    L.push('UA: ' + ua);
    L.push('平台: ' + (navigator.platform || 'n/a') + ' | 触点: ' + (navigator.maxTouchPoints || 0) + ' | iPad 判定: ' + (isIPad ? 'yes' : 'no'));
    L.push('屏幕: ' + (screen.width || 0) + 'x' + (screen.height || 0) + ' @dpr ' + (window.devicePixelRatio || 1) +
      ' | 视口: ' + (window.innerWidth || 0) + 'x' + (window.innerHeight || 0));
    L.push('Safari Version: ' + safariVer + ' | 系统语言: ' + (navigator.language || 'n/a') + ' | 时区: ' + tz);
    L.push('');
    L.push('── 版本 / Version ──');
    L.push('脚本 @version: ' + ENG_VERSION);
    L.push('播放模块: ' + (d.version || (api && api.version) || 'n/a') + '（Ibili 播放模块）');
    L.push('Ibili ' + ENG_VERSION + ' · 页面');
    L.push('当前界面语言 ib.lang: ' + lang);
    L.push('');
    L.push('── 通路 / Capabilities ──');
    capRows.forEach((r) => L.push(engMark(r[2]) + r[1] + ' (' + r[0] + '): ' + engStatus(r[2])));
    L.push('');
    L.push('── 运行时 / Runtime ──');
    runtime.forEach((r) => L.push(engMark(r[1]) + r[0] + ': ' + engStatus(r[1])));
    L.push('');
    L.push('── 标记 / Marks ──');
    L.push('langDone=' + marks.langDone + ' donateDone=' + marks.donateDone + ' biliSeg=' + String(marks.biliSeg));
    L.push('待弹打赏=' + marks.pending + ' 404自愈=' + marks.urlSegHealed + ' URL语言段=' + marks.urlSeg);
    L.push('');
    L.push('── 焦点数据 / ' + f[0] + ' ──');
    L.push(engJson(f[1](), 5200));
    L.push('');
    L.push('── 配置摘要 / Config ──');
    if (cfg) {
      L.push('schema=' + cfg.schema + ' 档位数=' + ((cfg.rateList || []).length) +
        ' 快捷键数=' + Object.keys(cfg.shortcuts || {}).length +
        ' 自动起播=' + cfg.autoPlay + ' 触控=' + cfg.touchV3On +
        ' 后台画中画=' + cfg.bgAutoPip + ' 音量记忆=' + cfg.preferredVolume);
    } else L.push('未取到配置');
    L.push('');
    L.push('── 最近日志 / Recent logs ──');
    ((d.logs || []).slice(-20)).forEach((x) => L.push(x));
    L.push('');
    L.push('（此日志由 Stay「Ibili 工程菜单」点击后自动复制，可直接粘贴到 QQ 群 1134860332）');
    const text = L.join('\n');
    return { text: text, caps: capRows, runtime: runtime, marks: marks, audit: audit, focus: focus };
  }

  function engClose() {
    if (ENG.onEsc) { try { document.removeEventListener('keydown', ENG.onEsc, true); } catch (e) {} ENG.onEsc = null; } if (!ENG.el) return;
    const el = ENG.el; ENG.el = null;
    el.classList.remove('ib-in'); el.classList.add('ib-out');
    setTimeout(() => { try { el.remove(); } catch (e) {} }, 420);
  }
  function showEngineerPanel(focus, autoCopy) {
    injectCss();
    const data = engCollect(focus || 'all');
    const copied = autoCopy !== false ? engCopy(data.text) : false;
    if (ENG.el) { if (ENG.onEsc) { try { document.removeEventListener('keydown', ENG.onEsc, true); } catch (e) {} ENG.onEsc = null; } try { ENG.el.remove(); } catch (e) {} } /* 第二批 E06：重入先走同一条清理路径 */
    const wrap = h('div', 'ib-eng ib-scope');
    wrap.setAttribute('data-ib-eng', '1');
    const card = h('div', 'ib-eng-card');
    const head = h('div', 'ib-eng-head');
    head.appendChild(h('div', 'ib-eng-title', t('eng_title')));
    head.appendChild(h('div', 'ib-eng-copied', copied ? t('eng_copied') : ''));
    const x = h('button', 'ib-eng-x', '×'); x.type = 'button';
    x.addEventListener('click', engClose);
    head.appendChild(x);
    card.appendChild(head);
    const stats = h('div', 'ib-eng-stats');
    data.caps.slice(0, 8).forEach((r) => stats.appendChild(
      h('span', 'ib-eng-chip ' + (r[2] ? 'ib-ok' : 'ib-no'), r[1] + ' · ' + engStatus(r[2]))));
    data.runtime.forEach((r) => stats.appendChild(
      h('span', 'ib-eng-chip ' + (r[1] ? 'ib-ok' : 'ib-no'), r[0] + ' · ' + engStatus(r[1]))));
    card.appendChild(stats);
    const pre = h('pre', 'ib-eng-pre', data.text);
    card.appendChild(pre);
    const foot = h('div', 'ib-eng-foot');
    const again = h('button', 'ib-eng-btn', t('eng_recopy'));
    again.type = 'button';
    again.addEventListener('click', () => { engCopy(data.text); head.lastChild.previousSibling.textContent = t('eng_copied'); });
    const close = h('button', 'ib-eng-btn ib-ghost', t('eng_close'));
    close.type = 'button'; close.addEventListener('click', engClose);
    foot.appendChild(again); foot.appendChild(close);
    card.appendChild(foot);
    wrap.appendChild(card);
    (document.body || document.documentElement).appendChild(wrap);
    ENG.el = wrap;
    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) engClose(); });
    const onEsc = (ev) => { if (ev.key === 'Escape') engClose(); };
    document.addEventListener('keydown', onEsc, true); ENG.onEsc = onEsc;
    try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_copied')); } catch (e) {}
    return { text: data.text, copied: copied, panel: wrap };
  }

  const ENG_IB_GM = ['lang','langDone','donateDone','biliSeg','langChosen','prefs',
    'activeTab','cfg','fsHistory','barPos','consolePos','zoneCache','preferredVolume',
    'uiTheme','homePrefs','firstDonatePending','uiConsole','uiToast','learnMode',
    'searchFallbackTab','bgAutoPip','bgNativePlayer','rateList','shortcuts'];
  const ENG_BPE_GM = ['cfg','fsHistory','barPos','consolePos','zoneCache','activeTab',
    'preferredVolume','volDiag','touchDiag','switchDiag','refreshDiag','consolePosSide',
    'enabled','schema','rateList','shortcuts'];
  const ENG_IB_LOCAL = ['settings','gridLayout','sidePanel','accessKey','webext-demo',
    'bili_lang','bilibili_lang','intl_locale','i18n_locale'];
  const ENG_LOCAL_PREFIX = /^(ibx\.|ib\.|ib|settings$|gridLayout$|sidePanel$|accessKey$|webext-demo$|bili_lang$|bilibili_lang$|intl_locale$|i18n_locale$)/;

  function engCollectSettings() {
    const out = {
      format: 'ib-settings', version: ENG_VERSION, schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      ua: navigator.userAgent || '', url: location.href,
      note: 'Ibili · 全局设定备份（自动枚举；以后新增设置/功能无需改导出代码）',
      config: null, hostSettings: null,
      gm: {}, localStorage: {}, cookies: {}, session: {},
/* 新增命名空间在此登记，导入端对称回写。 */
      ext: {},
      dynamic: { autoEnumerated: true, futureProof: true,
        gmKeys: [], gmListed: 0, localKeys: [], cookieNames: [],
        sessionKeys: [], configKeys: 0, hostSettingKeys: 0 }
    };
    try {
      const A = window.__IB_SUITE__;
      if (A && A.cfg) out.config = JSON.parse(JSON.stringify(A.cfg()));
      if (out.config && typeof out.config === 'object')
        out.dynamic.configKeys = Object.keys(out.config).length;
    } catch (e) {}
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) {
        out.hostSettings = JSON.parse(JSON.stringify(st.value));
        out.dynamic.hostSettingKeys = Object.keys(out.hostSettings).length;
      }
    } catch (e) {}
    try {
      ENG_IB_GM.forEach(function (k) {
        try { const v = sget(k, undefined); if (v !== undefined) out.gm['ib.' + k] = v; } catch (e) {}
      });
      ENG_BPE_GM.forEach(function (k) {
        try {
          const v = (typeof GM_getValue === 'function') ? GM_getValue('ibx.' + k, undefined) : undefined;
          if (v !== undefined && v !== null) out.gm['ibx.' + k] = v;
        } catch (e) {}
      });
      let list = [];
      try { if (typeof GM_listValues === 'function') list = GM_listValues() || []; } catch (e) {}
      out.dynamic.gmListed = list.length;
      list.forEach(function (k) {
        if (!k || Object.prototype.hasOwnProperty.call(out.gm, k)) return;
/* 仅备份自有命名空间下的数据。 */
        if (!/^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(String(k))) return;
        try {
          const v = (typeof GM_getValue === 'function') ? GM_getValue(k, undefined) : undefined;
          if (v !== undefined && v !== null && !SENSITIVE_KEY.test(String(k))) out.gm[k] = v; /* 第二批 E01 */
        } catch (e) {}
      });
      out.dynamic.gmKeys = Object.keys(out.gm);
    } catch (e) {}
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        try { if (!SENSITIVE_KEY.test(k)) out.localStorage[k] = window.localStorage.getItem(k); } catch (e) {} /* 第二批 E02 */
      }
      out.dynamic.localKeys = Object.keys(out.localStorage);
    } catch (e) {}
    try {
      (document.cookie || '').split(';').forEach(function (part) {
        const i = part.indexOf('=');
        if (i < 1) return;
        const n = part.slice(0, i).trim();
        if (!n || COOKIE_DENY.test(n)) return;
        try { out.cookies[n] = decodeURIComponent(part.slice(i + 1).trim()); } catch (e) {}
      });
      out.dynamic.cookieNames = Object.keys(out.cookies);
    } catch (e) {}
    try {
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (!k || SESSION_EPHEMERAL.indexOf(k) >= 0) continue;
        try {
          const v = window.sessionStorage.getItem(k);
          if (v !== null) out.session[k] = v;
        } catch (e) {}
      }
      out.dynamic.sessionKeys = Object.keys(out.session);
    } catch (e) {}
    return out;
  }

  function engDownload(text) {
    try {
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'Ibili-settings-' + new Date().toISOString().slice(0, 10) + '.json';
      (document.body || document.documentElement).appendChild(a);
      a.click();
      try { a.remove(); } catch (e) {}
      setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) {} }, 3000);
      return true;
    } catch (e) { return false; }
  }

  function engExportSettings() {
    const data = engCollectSettings();
    const text = JSON.stringify(data, null, 2);
    const copied = engCopy(text);
    const downloaded = engDownload(text);
    try {
      const A = window.__IB_SUITE__;
      if (A && A.toast) A.toast(t('eng_io_ok') + (copied ? '' : ' · ' + t('eng_recopy')));
    } catch (e) {}
    
    return { ok: true, bytes: text.length, copied: copied, downloaded: downloaded, data: data, text: text };
  }

  function engApplyImport(text) {
    let data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (!data || data.format !== 'ib-settings' || !data.version) {
      try {
        const A = window.__IB_SUITE__;
        if (A && A.toast) A.toast(t('eng_io_bad'));
      } catch (e) {}
      return { ok: false, reason: 'bad format' };
    }
    try {
      Object.keys(data.gm || {}).forEach(function (k) {
        try { const nk = String(k).replace(/^bp\./, 'ib.').replace(/^bpe\./, 'ibx.'); if (GM_SET && /^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(nk) && !SENSITIVE_KEY.test(nk)) GM_SET(nk, data.gm[k]); } catch (e) {} 
      });
    } catch (e) {}
    try {
      Object.keys(data.localStorage || {}).forEach(function (k) {
        try { if (!SENSITIVE_KEY.test(k)) window.localStorage.setItem(k, data.localStorage[k]); } catch (e) {} /* 第二批 E02 */
      });
      if (data.hostSettings) {
        try { window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(data.hostSettings)); } catch (e) {}
      }
    } catch (e) {}
    try {
      Object.keys(data.cookies || {}).forEach(function (n) {
        if (COOKIE_DENY.test(n) || !/^[A-Za-z0-9_-]+$/.test(n)) return; const v = String(data.cookies[n]); /* 第三批 G04 */
        document.cookie = n + '=' + encodeURIComponent(v) + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + encodeURIComponent(v) + '; path=/; max-age=31536000';
      });
    } catch (e) {}
    try {
      Object.keys(data.session || {}).forEach(function (k) {
        if (SESSION_EPHEMERAL.indexOf(k) >= 0 || SENSITIVE_KEY.test(k)) return; /* 第三批 J01 */
        try { window.sessionStorage.setItem(k, data.session[k]); } catch (e) {}
      });
    } catch (e) {}
    try {
      const A = window.__IB_SUITE__;
      if (A && A.importCfg && data.config) A.importCfg(data.config);
    } catch (e) {}
    try {
      Object.keys(data.ext || {}).forEach(function (k) {
        try { const nk = String(k).replace(/^bp\./, 'ib.').replace(/^bpe\./, 'ibx.'); if (/^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(nk) && !SENSITIVE_KEY.test(nk)) window.localStorage.setItem(nk, String(data.ext[k])); } catch (e) {} 
      });
    } catch (e) {}
    
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value && data.hostSettings) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(data.hostSettings));
    } catch (e) {}
    try {
      const A = window.__IB_SUITE__;
      if (A && A.toast) A.toast(t('eng_io_imported'));
    } catch (e) {}
    const dest = engStripSeg(location.href) || location.href;
    if (typeof window.__IB_ON_SETTINGS_IMPORT__ === 'function') {
      try { window.__IB_ON_SETTINGS_IMPORT__({ dest: dest, bytes: String(text).length }); } catch (e) {}
      return { ok: true, reloading: false, dest: dest };
    }
    try { location.replace(dest); } catch (e) { try { location.reload(); } catch (e2) {} }
    return { ok: true, reloading: true, dest: dest };
  }

  function engImportSettings(text) {
    if (text && typeof text === 'string') return engApplyImport(text);
    injectCss();
    const wrap = h('div', 'ib-eng ib-scope');
    wrap.setAttribute('data-ib-io', '1');
    const card = h('div', 'ib-eng-card');
    const head = h('div', 'ib-eng-head');
    head.appendChild(h('div', 'ib-eng-title', t('eng_io_title')));
    head.appendChild(h('div', 'ib-eng-copied', t('eng_io_key')));
    const x = h('button', 'ib-eng-x', '×'); x.type = 'button';
    head.appendChild(x); card.appendChild(head);
    card.appendChild(h('div', 'ib-eng-copied', t('eng_io_hint')));
    const ta = h('textarea', 'ib-io-ta');
    ta.placeholder = '{ "format": "ib-settings", ... }';
    ta.setAttribute('spellcheck', 'false');
    card.appendChild(ta);
    const fileRow = h('div', 'ib-io-file');
    const fi = document.createElement('input');
    fi.type = 'file'; fi.accept = '.json,application/json,text/plain';
    fi.addEventListener('change', function () {
      const f = fi.files && fi.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = function () { ta.value = String(rd.result || ''); };
      try { rd.readAsText(f); } catch (e) {}
    });
    fileRow.appendChild(fi);
    card.appendChild(fileRow);
    card.appendChild(h('div', 'ib-io-note', t('eng_io_desc')));
    const foot = h('div', 'ib-eng-foot');
    const cancel = h('button', 'ib-eng-btn ib-ghost', t('eng_io_cancel'));
    cancel.type = 'button';
    const doBtn = h('button', 'ib-eng-btn', t('eng_io_do'));
    doBtn.type = 'button';
    const close = function () {
      wrap.classList.remove('ib-in'); wrap.classList.add('ib-out');
      setTimeout(function () { try { wrap.remove(); } catch (e) {} }, 420);
    };
    x.addEventListener('click', close);
    cancel.addEventListener('click', close);
    doBtn.addEventListener('click', function () { engApplyImport(ta.value); close(); });
    foot.appendChild(cancel); foot.appendChild(doBtn);
    card.appendChild(foot);
    wrap.appendChild(card);
    (document.body || document.documentElement).appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('ib-in'); });
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) close(); });
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (v) {
          if (v && /ib-settings/.test(v)) ta.value = v;
        }).catch(function () {});
      }
    } catch (e) {}
    return { ok: true, panel: wrap };
  }

  function engForceDock() {
/* 1) 先把会隐藏 Dock 的设置项恢复；settings ref 是运行时暴露的 */
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) {
        st.value.alwaysUseDock = true; st.value.autoHideDock = false;
        st.value.halfHideDock = false; st.value.useOriginalBilibiliHomepage = false;
        st.value.enableTopBar = true; st.value.enableTopBarModule = true;
      }
    } catch (e) {}
/* 2) 重新挂载页面（提供最小接口） */
    let called = false;
    try { if (typeof window.__IB_REMOUNT__ === 'function') { window.__IB_REMOUNT__(); called = true; } } catch (e) {}
    try { if (document.body && getComputedStyle(document.body).display === 'none') document.body.style.display = ''; } catch (e) {}
    return new Promise((resolve) => {
      setTimeout(() => {
        const ib = document.querySelector('#ib');
        const root = ib && ib.shadowRoot;
        const dock = root ? root.querySelector('[class*="dock"],[data-ib-dock]') : null;
        if (ib && root) {
          try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_dock_ok')); } catch (e) {}
          resolve({ ok: true, remountCalled: called, host: true, dock: !!dock });
        } else {
          const dest = engStripSeg(location.href) || location.href;
          try { window.sessionStorage.setItem('ib.forceDock', '1'); } catch (e) {}
          try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_dock_reload')); } catch (e) {}
          if (typeof window.__IB_ON_FORCE_DOCK__ === 'function') {
            try { window.__IB_ON_FORCE_DOCK__({ dest: dest, remountCalled: called }); } catch (e) {}
            resolve({ ok: false, reloading: false, remountCalled: called }); /* 第三批 G10 */
          } else {
            try { location.replace(dest); } catch (e) {}
            resolve({ ok: false, reloading: true, remountCalled: called });
          }
        }
      }, 650);
    });
  }

  function engFactoryReset() {
    if (!window.confirm(t('eng_reset_confirm'))) return { cancelled: true };
/* 第三批 G01：GM 存储可用 GM_listValues 枚举（见 L23705）；本段暂按已知键名逐个删，localStorage 按前缀全扫 */
    try { IB_GM_KEYS.forEach((k) => { if (GM_DEL) GM_DEL('ib.' + k); }); } catch (e) {}
    try { BPE_GM_KEYS.forEach((k) => { if (GM_DEL) GM_DEL('ibx.' + k); }); } catch (e) {}
    try {
      const del = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        if (/^(ibx\.|ib\.|ib)/i.test(k) || IB_LOCAL_KEYS.indexOf(k) >= 0 ||
            /^(bili_lang|bilibili_lang|intl_locale|i18n_locale)$/.test(k)) del.push(k);
      }
      del.forEach((k) => window.localStorage.removeItem(k));
    } catch (e) {}
    try { SESSION_KEYS.forEach((k) => window.sessionStorage.removeItem(k)); } catch (e) {}
    try {
      BILI_COOKIES.forEach((n) => {
        document.cookie = n + '=; path=/; domain=.bilibili.com; max-age=0';
        document.cookie = n + '=; path=/; max-age=0';
      });
    } catch (e) {}
    const dest = engStripSeg(location.href) || location.href;
    try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_reset_done')); } catch (e) {}
    if (typeof window.__IB_ON_FACTORY_RESET__ === 'function') {
      try { window.__IB_ON_FACTORY_RESET__({ dest: dest }); } catch (e) {}
      return { ok: true, reloading: false, dest: dest };
    }
    try { location.replace(dest); } catch (e) { try { location.reload(); } catch (e2) {} }
    return { ok: true, reloading: true, dest: dest };
  }

  window.__IB_ENGINEER__ = {
    version: ENG_VERSION,
    check: (focus) => showEngineerPanel(focus || 'all', true),
    runtimeStats: () => (globalThis.__IB_RT_STATS__ ? globalThis.__IB_RT_STATS__.snapshot() : null),
    collect: engCollect,
    copy: engCopy,
    close: engClose,
    forceDock: engForceDock,
    factoryReset: engFactoryReset,
    exportSettings: engExportSettings,
    importSettings: engImportSettings,
    collectSettings: engCollectSettings,
    stripSeg: engStripSeg,
    label: (key) => engPrefix() + t(key)
  };

  const FD = { el: null };
  const FD_PENDING = 'ib.firstDonatePending';

  function firstDonateDone() { return sget('donateDone', false) === true; }
  function markFirstDonateDone() { sset('donateDone', true); }
  function markFirstDonatePending() {
    try { window.sessionStorage.setItem(FD_PENDING, '1'); } catch (e) {}
  }
  function takeFirstDonatePending() {
    try {
      if (window.sessionStorage.getItem(FD_PENDING)) {
        window.sessionStorage.removeItem(FD_PENDING);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function showFirstDonate(force) {
    if ((!force && firstDonateDone()) || FD.el) return null;
    injectCss();
    try { injectOverlayCss(); } catch (e) {}
    const wrap = h('div', 'ib-firstdonate ib-scope');
    wrap.setAttribute('data-ib-firstdonate', '1');
    const card = h('div', 'ib-fd-card');

    const x = h('button', 'ib-fd-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('ui_donate_later'));
    card.appendChild(x);

    card.appendChild(h('div', 'ib-fd-badge', t('ui_donate_first_badge')));
    card.appendChild(h('div', 'ib-fd-title', t('ui_donate_first_title')));
    card.appendChild(h('div', 'ib-fd-desc', t('about_donate_desc')));


    const foot = h('div', 'ib-fd-foot');
    const later = h('button', 'ib-fd-later', t('ui_donate_later'));
    later.type = 'button';
    foot.appendChild(later);
    foot.appendChild(h('div', 'ib-fd-hint', t('ui_donate_hint')));
    card.appendChild(foot);

    wrap.appendChild(card);
    document.body.appendChild(wrap);
    FD.el = wrap;

    let closed = false, onEsc = null, fuse = null;
    const close = () => {
      if (closed) return;
      closed = true;
      markFirstDonateDone();
      try { window.sessionStorage.removeItem(FD_PENDING); } catch (e) {}
      if (onEsc) document.removeEventListener('keydown', onEsc, true);
      if (fuse) clearTimeout(fuse);
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setTimeout(() => {
        try { wrap.remove(); } catch (e) {}
        if (FD.el === wrap) FD.el = null;
      }, 460);
    };
    x.addEventListener('click', close);
    later.addEventListener('click', close);
    onEsc = (ev) => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc, true);
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) close(); });
    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    fuse = setTimeout(close, 90000);
    return wrap;
  }

  function showLightbox(src) {
    const light = h('div', 'ib-lightbox');
    const im = h('img'); im.src = src;
    light.appendChild(im);
    light.addEventListener('click', () => light.remove());
    (ibRoot() || document.body).appendChild(light);
  }
  /*这是 **Ibili 自己的** 关于页（品牌字标、能力检测、打赏收款码、
     QQ 群号、工程导入导出、诊断与重置），与 BewlyBewly 残留的原生 Vue About
     组件（贡献者头像墙 / 小红书 / 复制环境信息 / 开源协议）不是同一个东西。
     上一轮误删，本轮完整恢复；原生残留仍保持封禁。 */
  function aboutGroup(titleKey, fill) {
    const sec = h('details', 'ib-sec');
    sec.open = true;
    sec.appendChild(h('summary', 'ib-sec-title', t(titleKey)));
    const c = h('div', 'ib-panel-card');
    fill(c);
    sec.appendChild(c);
    return sec;
  }
  function buildAbout() {
    const root = h('div', 'ib-about ib-scope');
    root.setAttribute('data-ib-about', '1');
    const head = h('div', 'ib-about-head');
    const logo = h('img', 'ib-about-logo');
    logo.src = IB_ASSETS.brand; logo.alt = 'Ibili 品牌字标';
    logo.setAttribute('data-ib-about-logo', '1');
    logo.setAttribute('data-ib-keep-visible', '1');
    logo.addEventListener('click', () => showLightbox(IB_ASSETS.brand));
    head.appendChild(logo);
    const meta = h('div', 'ib-about-meta');
    meta.appendChild(h('div', 'ib-about-name', 'Ibili'));
    const api = IB();
    meta.appendChild(h('div', 'ib-about-ver', t('about_free')));
    meta.appendChild(h('div', 'ib-about-author', t('about_author')));
    head.appendChild(meta);
    root.appendChild(head);
    try {
      window.__IB_STRIP_EMPTY__ = (node) => {
        Array.prototype.slice.call(node.childNodes).forEach(n => {
          if (n.nodeType === 3 && !n.textContent.trim()) { try { n.remove(); } catch (e) {} return; }
          if (n.nodeType !== 1) return;
          if (!n.textContent.trim() && !n.querySelector('img,input,button,a,svg') &&
              /^(BR|P|DIV|SPAN)$/.test(n.tagName)) { try { n.remove(); } catch (e) {} return; }
          window.__IB_STRIP_EMPTY__(n);
        });
      };
      window.__IB_STRIP_EMPTY__(root);
    } catch (e) {}
    root.appendChild(h('div', 'ib-about-desc', t('about_brand_desc')));
    

    const keepAboutLogo = () => {
      try {
        const dirty = logo.style.visibility !== 'visible' || logo.style.opacity !== '1' ||
          (logo.style.display && logo.style.display !== 'block');
        if (!dirty) return;
        logo.style.setProperty('visibility', 'visible', 'important');
        logo.style.setProperty('opacity', '1', 'important');
        logo.style.setProperty('display', 'block', 'important');
      } catch (e) {}
    };
    keepAboutLogo();
    [0, 80, 300, 900, 2200].forEach(ms => setTimeout(keepAboutLogo, ms));
    try {
      const mo = new MutationObserver(keepAboutLogo);
      mo.observe(logo, { attributes: true, attributeFilter: ['style', 'class'] });
    } catch (e) {}

/* 能力检测：说明文字独立一行、chips 独立一行。
       之前塞在 .ib-panel-row 的 flex 里，9 个 chip 把 .lab 挤成一列竖排文字。 */
    const caps = (api && api.caps && api.caps()) || {};
    root.appendChild(aboutGroup('about_capability', (c) => {
      c.appendChild(h('div', 'ib-tip', t('about_note')));
      const wrap = h('div', 'ib-caps ib-caps-line');
      Object.keys(caps).forEach(k => wrap.appendChild(
        h('span', 'ib-cap ' + (caps[k] ? 'ib-ok' : 'ib-no'), (caps[k] ? '✓ ' : '✗ ') + k)));
      c.appendChild(wrap);
    }));

/* 联系：QQ 群号（纯文本，不跳转） */
    root.appendChild(aboutGroup('grp_contact', (c) => {
      const r = h('div', 'ib-panel-row');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('about_qq')));
      lab.appendChild(h('div', 'd', t('about_qq_desc')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      /* QQ 群号只展示文本，不提供跳转链接 */
      const num = h('span', 'ib-link', '1134860332');
      num.style.color = 'inherit';
      num.style.cursor = 'default';
      ctl.appendChild(num);
      r.appendChild(ctl);
      c.appendChild(r);
    }));

    root.appendChild(aboutGroup('eng_io_group', (c) => {
      c.appendChild(h('div', 'ib-tip', t('eng_io_desc')));
      const r = h('div', 'ib-panel-row ib-stack');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('eng_io_key')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      ctl.appendChild(buttonEl(t('eng_io_export_btn'), '', () => {
        try { window.__IB_ENGINEER__.exportSettings(); } catch (e) {}
      }));
      ctl.appendChild(buttonEl(t('eng_io_import_btn'), '', () => {
        try { window.__IB_ENGINEER__.importSettings(); } catch (e) {}
      }));
      r.appendChild(ctl);
      c.appendChild(r);
    }));

/* 诊断与重置 */
    root.appendChild(aboutGroup('grp_diag', (c) => {
      const r = h('div', 'ib-panel-row');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('about_diag')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      ctl.appendChild(buttonEl(t('about_diag'), '', () => call('diag')));
      ctl.appendChild(buttonEl(t('about_login'), '', () => exec('loginCheck')));
      ctl.appendChild(buttonEl(t('ui_reset_default'), 'ib-danger', () => {
        if (window.confirm(t('ui_reset_confirm'))) { call('resetAll'); renderPanel(); }
      }));
      r.appendChild(ctl);
      c.appendChild(r);
    }));
    try { window.__IB_STRIP_EMPTY__ && window.__IB_STRIP_EMPTY__(root); } catch (e) {}
    return root;
  }

  function currentNativePage() {
    const win = findWin();
    if (!win) return null;
    const ul = findMenuList(win);
    if (!ul) return null;
    const act = ul.querySelector('li:not([data-ib-cat]) button.menu-item-activated') ||
                ul.querySelector('li:not([data-ib-cat]) .menu-item-activated') ||
                ul.querySelector('li:not([data-ib-cat]) [aria-current="page"]');
    if (!act) return null;
    let cls = '';
    try { Array.prototype.forEach.call(act.querySelectorAll('div'), d => { cls += ' ' + String(d.className || ''); }); } catch (e) {}
    const txt = String((act.textContent || '')).replace(/\s/g, '');
    if (/paint-brush|外观|外觀|Appearance|版面/.test(cls + txt)) return 'Appearance';
    if (/save-2|数据与备份|資料與備份|Data&Sync|Data/.test(cls + txt)) return 'Data';
    if (/keyboard|快捷键|捷徑|Shortcuts/.test(cls + txt)) return 'Shortcuts';
    if (/table-2|页面|頁面|Pages|首頁/.test(cls + txt)) return 'IbPages';
    if (/tool-line|组件|元件|Components/.test(cls + txt)) return 'IbComponents';
    if (/shield|通用与净化|相容|Compatibility/.test(cls + txt)) return 'Compatibility';
    if (/sparkles-2|Bilibili 功能|BilibiliFeatures/.test(cls + txt)) return 'Bilibili';
    if (/settings-3|通用|一般|General|常規/.test(cls + txt)) return 'General';
    return null;
  }
  try { window.__IB_NATIVE_PAGE__ = currentNativePage; } catch (e) {}  
  /* mirrorNativeStyles 已退役：过去靠 getComputedStyle 抄原生计算样式写进一层镜像变量，
     现由同一份原生 scoped CSS 直接渲染，字体/行距/间距/颜色不再有近似层。 */
  function ibiliText(cn, en) {
    let l = 'zh-CN';
    try { l = String((typeof lang === 'string' && lang) || 'zh-CN'); } catch (err) {}
    l = l.toLowerCase();
    return (l.indexOf('en') === 0 || l.indexOf('fr') === 0 ||
            l.indexOf('es') === 0 || l.indexOf('ru') === 0) ? en : cn;
  }
  function ensureIbiliEntry(main) {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      if (!main || !window.__IB_BRIDGE_INSTALLED__) return;
      let e = main.querySelector('[data-ib-ib-entry]');
      if (e) { syncTabs(); return; }
      e = h('div', 'ib-ib-entry ib-scope');
      e.setAttribute('data-ib-ib-entry', '1');
      const left = h('div', 'ib-ib-entry-left');
      left.appendChild(h('div', 'ib-ib-entry-title', 'Ibili'));
      const desc = h('div', 'ib-ib-entry-desc', '');
      desc.textContent = ibiliText('播放器、35 档倍速、触控手势、快捷键、屏蔽名单',
        'Player, 35 speed steps, gestures, shortcuts, block list');
      left.appendChild(desc);
      const btn = h('button', 'ib-ib-entry-btn', '');
      btn.type = 'button';
      btn.textContent = ibiliText('打开 Ibili 设置 →', 'Open Ibili settings →');
      btn.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
        try { showCat(MENU[0].id); } catch (err) {}
      }, false);
      e.appendChild(left); e.appendChild(btn);
      main.appendChild(e);
      syncTabs();
    } catch (err) {}
  }
  function buildIbiliTabs(bar) {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      if (!bar || bar.querySelector('.ib-tabs')) return;
      const wrap = h('div', 'ib-tabs');
      const back = h('button', 'ib-tab ib-back', '');
      back.type = 'button';
      back.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
        try { showNative(); } catch (err) {}
      }, false);
      wrap.appendChild(back);
      MENU.forEach(m => {
        const b = h('button', 'ib-tab', '');
        b.type = 'button';
        b.setAttribute('data-ib-tab', m.id);
        b.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
          try { showCat(m.id); } catch (err) {}
        }, false);
        wrap.appendChild(b);
      });
      bar.appendChild(wrap);
      syncTabs();
    } catch (err) {}
  }
  let __bpTabsSig = '';
  function syncTabs() {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const wrap = UI.host && UI.host.querySelector('.ib-tabs');
      if (!wrap) return;
      const sig = String(activeCat || '') + '|' + String(lang || '') + '|' + MENU.length;
      if (wrap.__bpSig === sig) return;
      wrap.__bpSig = sig;
      const setTxt = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
      const back = wrap.querySelector('.ib-back');
      setTxt(back, '← ' + ibiliText('返回', 'Back'));
      MENU.forEach(m => {
        const b = wrap.querySelector('[data-ib-tab="' + m.id + '"]');
        if (!b) return;
        let label = '';
        try { label = t(m.label); } catch (err) {}
        setTxt(b, (label && label !== m.label) ? label : m.id);
        const on = activeCat === m.id;
        if (b.classList.contains('ib-on') !== on) b.classList.toggle('ib-on', on);
      });
    } catch (err) {}
  }

  function syncNativeMerge(force) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const win = findWin();
    if (!win) return;
    const content = settingsContent(win);
    const main = content.querySelector('main');
    if (!main) return;
    if (!activeCat) {
      /* 原生 CSS 已全局命中，不再需要运行时抄计算样式到镜像变量 */
      try { alignSettingsWidth(win, content); } catch (e) {}
    }
/* 每次 observer 回调都按 activeCat 校准一次，Vue 重建 DOM 也不会漏。
       class + data 属性双写：class 可能被 Vue 的 :class 覆盖，属性不会。 */
    if (activeCat) {
      if (!content.classList.contains('ib-cat-on')) content.classList.add('ib-cat-on');
      if (!win.classList.contains('ib-cat-on')) win.classList.add('ib-cat-on');
      if (win.getAttribute('data-ib-cat') !== activeCat) win.setAttribute('data-ib-cat', activeCat);
    } else {
      if (content.classList.contains('ib-cat-on')) content.classList.remove('ib-cat-on');
      if (win.classList.contains('ib-cat-on')) win.classList.remove('ib-cat-on');
      if (win.hasAttribute('data-ib-cat')) win.removeAttribute('data-ib-cat');
    }
    try {
      const hosts = content.querySelectorAll(':scope > .ib-host');
      for (let i = 1; i < hosts.length; i++) hosts[i].remove();
      if (hosts.length > 1) UI.host = hosts[0];
    } catch (e) {}
    const page = currentNativePage();
    if (page && activeCat && UI.nativePage && page !== UI.nativePage) {
      activeCat = null;
      UI.active = false;
      window.__IB_SETTINGS_OPEN__ = false;
      restoreHeaderTitle(win);
      syncMenuActive(findMenuList(win));
    }
    UI.nativePage = page;
    if (!activeCat && !window.__IB_BRIDGE_INSTALLED__) {
      try { ensureIbiliEntry(main); } catch (err) {}
    }
/* 停在设置页时自定义页收起。 */
    if (!activeCat) {
      if (UI.host && !UI.host.classList.contains('ib-hidden')) UI.host.classList.add('ib-hidden');
      if (main.style.visibility && main.style.visibility !== '') main.style.visibility = '';
    }
    /*若旧存档误触原生 About，只显示 Ibili 自有关于页。 */
    if (page === 'About') {
      if (!content.classList.contains('ib-about-mode')) content.classList.add('ib-about-mode');
      let about = main.querySelector('[data-ib-about]');
      if (!about) { about = buildAbout(); if (about) main.appendChild(about); }
      return;
    }
    if (content.classList.contains('ib-about-mode')) content.classList.remove('ib-about-mode');
    const oldAbout = main.querySelector('[data-ib-about]');
    if (oldAbout) oldAbout.remove();
    const blocks = page ? IB_SECTIONS[page] : null;
    let wrap = main.querySelector('[data-ib-section]');
    if (force && wrap) { wrap.remove(); wrap = null; }
    if (wrap && wrap.getAttribute('data-page') !== String(page)) { wrap.remove(); wrap = null; }
    if (!blocks || !blocks.length) { if (wrap) wrap.remove(); return; }
    try {
      const dup = main.querySelectorAll(':scope > [data-ib-section]');
      for (let i = 0; i < dup.length; i++) if (dup[i] !== wrap) dup[i].remove();
    } catch (e) {}
    if (!wrap) {
      wrap = h('div', 'ib-merge ib-scope');
      wrap.setAttribute('data-ib-section', '1');
      wrap.setAttribute('data-page', String(page));
      blocks.forEach(([src, idx, title]) => {
        const c = cardsOf(src, idx);
        if (c) wrap.appendChild(section(c, title));
      });
      main.appendChild(wrap);
    }
  }

  let __bpAlignAt = 0, __bpAlignBusy = false;
  function alignSettingsWidth(win, content, force) {
    if (__bpAlignBusy) return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, busy: true };
    const now = Date.now();
    if (!force && now - __bpAlignAt < 220) return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, throttled: true };
    __bpAlignAt = now; __bpAlignBusy = true;
    const main = content && content.querySelector('main');
    if (!main) { __bpAlignBusy = false; return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, blocks: 0 }; }
    let cleaned = 0, negTagged = 0;
    const kids = Array.prototype.slice.call(main.children);
    kids.forEach((el) => {
      try {
        const mt = el.style.marginTop;
        if (mt && parseFloat(mt) < 0) { el.style.marginTop = ''; cleaned++; }
        if (el.style.marginLeft && parseFloat(el.style.marginLeft) < 0) el.style.marginLeft = '';
        if (el.style.width) el.style.width = '';
      } catch (e) {}
    });
    try {
      const all = main.querySelectorAll('*');
      const lim = Math.min(all.length, 600);
      for (let i = 0; i < lim; i++) {
        const el = all[i];
        if (el.hasAttribute('data-ib-neg')) continue;
        let ml = 0, mr = 0;
        try {
          const cs = getComputedStyle(el);
          ml = parseFloat(cs.marginLeft) || 0;
          mr = parseFloat(cs.marginRight) || 0;
        } catch (e) { continue; }
        if (ml < -0.5 || mr < -0.5) {
          el.setAttribute('data-ib-neg', '1'); negTagged++;
        }
      }
    } catch (e) {}
    const rects = kids.map((el) => {
      try { return el.getBoundingClientRect(); } catch (e) { return null; }
    }).filter(Boolean);
    const lefts = rects.map((r) => Math.round(r.left));
    const rights = rects.map((r) => Math.round(r.right));
    __bpAlignBusy = false;
    return {
      aligned: 0, overlapFixed: 0, mode: 'css-only', cleaned: cleaned,
      negTagged: negTagged,
      width: Math.round(main.getBoundingClientRect().width), blocks: kids.length,
      leftSpread: lefts.length ? Math.max.apply(null, lefts) - Math.min.apply(null, lefts) : 0,
      rightSpread: rights.length ? Math.max.apply(null, rights) - Math.min.apply(null, rights) : 0
    };
  }

  UI.lastRenderErr = '';
  function safeBlock(src, idx, title) {
    try {
      const c = cardsOf(src, idx);
      if (!c) return null;
      return section(c, title);
    } catch (e) {
      UI.lastRenderErr = String(src) + '#' + idx + ': ' + (e && e.message || e);
      try { console.warn('[Ibili] renderBlock failed', UI.lastRenderErr); } catch (e2) {}
      return null;
    }
  }
  function renderFallback(__target) {
    try {
      const box = h('div', 'ib-empty ib-render-fallback');
      box.appendChild(h('div', 'ib-fb-title', t('ui_render_fallback_title')));
      box.appendChild(h('div', 'ib-fb-desc', t('ui_render_fallback_desc')));
      if (UI.lastRenderErr) box.appendChild(h('code', 'ib-fb-err', UI.lastRenderErr));
      const btn = buttonEl(t('ui_render_fallback_retry'), 'ib-primary', () => {
        UI.lastRenderErr = '';
        try { renderPanel(); } catch (e) {}
      });
      box.appendChild(btn);
      (__target || UI.body).appendChild(box);
    } catch (e) {}
  }
  function renderBody() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!UI.body) return;
/* host 可能被 Vue 重新挂载时摘掉：先确保 body 还连在文档里 */
    if (!UI.body.isConnected) {
      try { buildHost(settingsContent(findWin())); } catch (e) {}
    }
    const __body = UI.body;
    const __box = document.createElement('div');
    if (query) {
      let hit = 0;
      const seen = Object.create(null);
      const allBlocks = MENU.map(m => m.blocks)
        .concat(Object.keys(IB_SECTIONS).map(k => IB_SECTIONS[k]));
      allBlocks.forEach(blocks => blocks.forEach(([src, idx]) => {
        const key = src + '#' + idx;
        if (seen[key]) return;
        seen[key] = 1;
        let c = null;
        try { c = cardsOf(src, idx); } catch (e) {
          UI.lastRenderErr = String(src) + '#' + idx + ': ' + (e && e.message || e);
        }
        if (!c) return;
        const rows = Array.prototype.slice.call(c.querySelectorAll('.ib-panel-row'));
        const keep = document.createDocumentFragment();
        rows.forEach(r => {
          if ((r.textContent || '').toLowerCase().indexOf(query) >= 0) { keep.appendChild(r); hit++; }
        });
        if (keep.childNodes.length) {
          const box = h('div', 'ib-panel-card');
          Array.prototype.slice.call(keep.childNodes).forEach(n => box.appendChild(n));
          __box.appendChild(section(box, 'ui_search_results'));
        }
      }));
      if (!hit) __box.appendChild(h('div', 'ib-empty', t('ui_empty')));
/* 搜索分支也要做同一道比对才返回 */
      const __html1 = __box.innerHTML;
      if (__body.innerHTML !== __html1) {
        __body.textContent = '';
        while (__box.firstChild) __body.appendChild(__box.firstChild);
      }
      return;
    }
    const blocks = blocksFor(activeCat || 'General');
    blocks.forEach(([src, idx, title]) => {
      const sec = safeBlock(src, idx, title);
      if (sec) __box.appendChild(sec);
    });
    if (activeCat === 'tools') {
      const spm = safeBlock('@spm', 0, 'ui_spm_group');
      if (spm) __box.appendChild(spm);
    }
    if (!__box.childNodes.length) renderFallback(__box);
    const __html = __box.innerHTML;
    if (__body.innerHTML === __html) return;   /* 输出一致：保留全部现有节点 */
    __body.textContent = '';
    while (__box.firstChild) __body.appendChild(__box.firstChild);
  }
  function renderPanel() {
    if (!UI.host) return;
    renderBody();
    if (UI.search) UI.search.placeholder = t('ui_search_placeholder');
  }
  window.__IB_RENDER_SETTINGS__ = () => {
    try { renderPanel(); } catch (e) {}
    try { syncNativeMerge(); } catch (e) {}
  };
  function refreshMergedBlocks() {
    try { renderPanel(); } catch (e) {}
    try { syncNativeMerge(true); } catch (e) {}
  }
  window.__IB_REFRESH_SETTINGS__ = refreshMergedBlocks;

  function findMenuList(win) {
    if (!win) return null;
    const cands = [];
    Array.prototype.forEach.call(win.querySelectorAll('ul'), ul => {
/* 二级侧边栏不当作主菜单列表。 */
      try { if (ul.closest && ul.closest('.ib-tree-bar')) return; } catch (e) {}
      const lis = Array.prototype.filter.call(ul.children,
        n => String(n.tagName).toLowerCase() === 'li');
      if (!lis.length) return;
      let score = 0;
      if (ul.parentElement && String(ul.parentElement.tagName).toLowerCase() === 'aside') score += 4;
      if (ul.querySelector('.menu-item-activated')) score += 3;
      if (lis.some(li => li.querySelector('span'))) score += 2;
      if (lis.some(li => li.querySelector('button.settings-primary-navigation__item'))) score += 3;
      if (lis.some(li => /mingcute/.test(li.innerHTML))) score += 2;
      if (lis.length >= 4 && lis.length <= 12) score += 1;
      cands.push({ ul, score });
    });
    cands.sort((a, b) => b.score - a.score);
    return cands.length ? cands[0].ul : null;
  }
  function settingsContent(win) {
    return (win && win.querySelector('.settings-content')) || win;
  }
  function nativeMain(content) {
    if (!content) return null;
    try {
      const direct = content.querySelector(':scope > main');
      if (direct && !direct.closest('.ib-host')) return direct;
    } catch (e) {}
    try {
      const list = content.querySelectorAll('main');
      for (let i = 0; i < list.length; i++) {
        if (!list[i].closest('.ib-host')) return list[i];
      }
    } catch (e) {}
    return null;
  }

  function injectIbiliMenuV2(win, ul) {
    if (!ul) return;
    const nativeLis = Array.prototype.filter.call(ul.children, n =>
      String(n.tagName).toLowerCase() === 'li' && !n.hasAttribute('data-ib-cat') &&
      !n.hasAttribute('data-ib-section'));
    const proto = Array.prototype.filter.call(nativeLis, n =>
      !!n.querySelector('button.settings-primary-navigation__item'))[0];
    if (!proto) return;                      /* 结构不符：安静退出 */
    const sig = 'p1e|' + String(lang || '') + '|' + MENU.length + '|' + nativeLis.length;
    const existing = ul.querySelectorAll('li[data-ib-cat], li[data-ib-section]');
    if (existing.length === MENU.length + 1 && ul.__bpSig === sig) return;
    Array.prototype.slice.call(existing).forEach(n => n.remove());

/* 分节标题区分自有分类与站点项。 */
    const sec = document.createElement('li');
    sec.setAttribute('data-ib-section', '1');
    sec.className = 'ib-menu-section';
    sec.textContent = ibiliText('Ibili 增强', 'Ibili');
    ul.appendChild(sec);

    MENU.forEach(m => {
      let li;
      try { li = proto.cloneNode(true); } catch (e) { return; }
      li.setAttribute('data-ib-cat', m.id);
      li.removeAttribute('aria-current');
      const btn = li.querySelector('button.settings-primary-navigation__item');
      if (!btn) return;
      btn.classList.remove('menu-item-activated');
      btn.removeAttribute('aria-current');
      btn.setAttribute('type', 'button');
      btn.setAttribute('title', ibiliText(
        ({ playback:'播放与倍速', shortcuts:'快捷键', gestures:'触控手势',
           tools:'搜索与工具', content:'内容与屏蔽' })[m.id] || m.id, m.id));
      const divs = li.querySelectorAll('button > div');
/* 两个图标 div：未激活(线) / 激活(填充)，清掉 v-show 内联 display */
      if (divs.length >= 2) {
        divs[0].className = m.cls; divs[1].className = m.clsOn;
        divs[0].style.removeProperty('display');
        divs[1].style.removeProperty('display');
      }
      const span = li.querySelector('button span');
      if (span) {
        let label = '';
        try { label = t(m.label); } catch (e) {}
        span.textContent = (label && label !== m.label) ? label : m.label;
      }
/* 点击交给 bindWindow 里既有的 ul 捕获监听（认 data-ib-cat） */
      ul.appendChild(li);
    });
    ul.__bpSig = sig;
  }

  const IB_MENU_TREE = [
    { id:'general', k:'ibMenu_top_general', label:'通用', icon:'settings', glyph:'settings', desc:'语言、会员与维护，脚本的全局偏好', l2:[
      { id:'g_lang', k:'g_lang', label:'界面语言', glyph:'globe', desc:'g_lang', blocks:[['lang',0,'sec_lang']] },
      { id:'g_vip', k:'g_vip', label:'会员权益', glyph:'crown', desc:'g_vip', blocks:[['vip',0,'sec_vip']] },
      { id:'g_eng', k:'g_eng', label:'维护自检', glyph:'wrench', desc:'g_eng', blocks:[['eng',0,'sec_engineer']] }
    ]},
    { id:'playback', k:'ibMenu_top_playback', label:'播放', icon:'play', glyph:'play', desc:'起播、倍速、画面、弹幕与小窗', l2:[
      { id:'p_start', k:'p_start', label:'起播与音量', glyph:'volume', desc:'p_start', blocks:[['play',0,'sec_start']] },
      { id:'p_rate', k:'p_rate', label:'倍速档位', glyph:'speed', desc:'p_rate', blocks:[['play',1,'sec_rate']] },
      { id:'p_table', k:'p_table', label:'倍速档表', glyph:'table', desc:'p_table', blocks:[['@rate',0,'sec_rate_table']] },
      { id:'p_fill', k:'p_fill', label:'画面填充', glyph:'expand', desc:'p_fill', blocks:[['play',2,'sec_fill']] },
      { id:'p_bg', k:'p_bg', label:'后台与小窗', glyph:'pip', desc:'p_bg', blocks:[['play',3,'sec_background']] },
      { id:'p_danmaku', k:'p_danmaku', label:'弹幕联动', glyph:'chat', desc:'p_danmaku', blocks:[['danmaku',0,'sec_danmaku']] },
      { id:'p_player', k:'p_player', label:'播放器外观', glyph:'monitor', desc:'p_player', native:3 }
    ]},
    { id:'pages', k:'ibMenu_top_pages', label:'页面', icon:'layout', glyph:'layout', desc:'首页、顶栏、搜索页与 IP 属地', l2:[
      { id:'pg_home', k:'pg_home', label:'首页布局', glyph:'home', desc:'pg_home', native:1 },
      { id:'pg_topbar', k:'pg_topbar', label:'顶栏组件', glyph:'layers', desc:'pg_topbar', native:2 },
      { id:'pg_spm', k:'pg_spm', label:'搜索页样式', glyph:'search', desc:'pg_spm', blocks:[['@spm',0,'ui_spm_group']] },
      { id:'pg_ip', k:'pg_ip', label:'IP 属地', glyph:'map', desc:'pg_ip', blocks:[['ip',0,'sec_ip']] },
      { id:'pg_cardmenu', k:'pg_cardmenu', label:'更多菜单', glyph:'more', desc:'pg_cardmenu', blocks:[['@cardmenu',0,'sec_cardmenu']] }
    ]},
    { id:'looks', k:'ibMenu_top_looks', label:'外观', icon:'brush', glyph:'brush', desc:'主题、壁纸、素材与艾尔丽丝插画', l2:[
      { id:'l_theme', k:'l_theme', label:'主题外观', glyph:'brush', desc:'l_theme', native:4 },
      { id:'l_char', k:'l_char', label:'聚焦角色', glyph:'star', desc:'l_char', blocks:[['media',0,'charPickerTitle']] },
      { id:'l_media', k:'l_media', label:'素材与截图', glyph:'image', desc:'l_media', blocks:[['media',1,'sec_media']] }
    ]},
    { id:'interact', k:'ibMenu_top_interact', label:'交互', icon:'hand', glyph:'hand', desc:'键位、手势、浮层搜索与界面反馈', l2:[
      { id:'i_keys', k:'i_keys', label:'键位绑定', glyph:'keyboard', desc:'i_keys', blocks:[['keys',0,'sec_shortcuts']] },
      { id:'i_official', k:'i_official', label:'官方键位速查', glyph:'list', desc:'i_official', blocks:[['@official',0,'sec_official_keys']] },
      { id:'i_gesture', k:'i_gesture', label:'触控手势', glyph:'hand', desc:'i_gesture', blocks:[['gesture',0,'sec_gesture']] },
      { id:'i_tune', k:'i_tune', label:'手势灵敏度', glyph:'sliders', desc:'i_tune', blocks:[['gesture',1,'sec_gesture_tune']] },
      { id:'i_tools', k:'i_tools', label:'快捷操作', glyph:'zap', desc:'i_tools', blocks:[['gesture',2,'sec_gesture_tools']] },
      { id:'i_search', k:'i_search', label:'浮层搜索', glyph:'search', desc:'i_search', blocks:[['search',0,'sec_search']] },
      { id:'i_actions', k:'i_actions', label:'搜索动作', glyph:'cursor', desc:'i_actions', blocks:[['search',1,'sec_search_actions']] },
      { id:'i_feedback', k:'i_feedback', label:'界面反馈', glyph:'eye', desc:'i_feedback', blocks:[['ui',0,'grp_interaction']] }
    ]},
    { id:'content', k:'ibMenu_top_content', label:'内容', icon:'filter', glyph:'filter', desc:'推荐过滤、专注模式与屏蔽名单', l2:[
      { id:'c_feed', k:'c_feed', label:'推荐过滤', glyph:'filter', desc:'c_feed', blocks:[['filter',0,'sec_feed']] },
      { id:'c_focus', k:'c_focus', label:'专注模式', glyph:'target', desc:'c_focus', blocks:[['filter',1,'sec_focus']] },
      { id:'c_art', k:'c_art', label:'占位插画', glyph:'palette', desc:'c_art', blocks:[['filter',2,'item_focusImage']] },
      { id:'c_zones', k:'c_zones', label:'屏蔽分区', glyph:'block', desc:'c_zones', blocks:[['filter',3,'sec_focus_zones']] },
      { id:'c_ups', k:'c_ups', label:'屏蔽 UP 主', glyph:'user', desc:'c_ups', blocks:[['filter',4,'sec_focus_ups']] }
    ]},
    { id:'a11y', k:'ibMenu_top_a11y', label:'辅助功能', icon:'wrench', glyph:'wrench', desc:'符合接入标准的外部脚本与扩展', l2:[
      { id:'a_load', k:'a_load', label:'加载选项', glyph:'wrench', desc:'a_load', blocks:[['@addon:__loader__',0]] }
    ]}
  ];
  const IB_NAV_STATE = { top:'general', l2:'g_lang' };
  const IB_NAV_ICONS = {"general":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMyIvPjxwYXRoIGQ9Ik0xOS40IDE1YTEuNyAxLjcgMCAwIDAgLjM0IDEuODhsLjA2LjA2YTIgMiAwIDEgMS0yLjgzIDIuODNsLS4wNi0uMDZBMS43IDEuNyAwIDAgMCAxNSAxOS40YTEuNyAxLjcgMCAwIDAtMSAxLjU1VjIxYTIgMiAwIDEgMS00IDB2LS4wOUExLjcgMS43IDAgMCAwIDkgMTkuNGExLjcgMS43IDAgMCAwLTEuODguMzRsLS4wNi4wNmEyIDIgMCAxIDEtMi44My0yLjgzbC4wNi0uMDZBMS43IDEuNyAwIDAgMCA0LjYgMTVhMS43IDEuNyAwIDAgMC0xLjU1LTFIM2EyIDIgMCAxIDEgMC00aC4wOUExLjcgMS43IDAgMCAwIDQuNiA5YTEuNyAxLjcgMCAwIDAtLjM0LTEuODhsLS4wNi0uMDZhMiAyIDAgMSAxIDIuODMtMi44M2wuMDYuMDZBMS43IDEuNyAwIDAgMCA5IDQuNmExLjcgMS43IDAgMCAwIDEtMS41NVYzYTIgMiAwIDEgMSA0IDB2LjA5QTEuNyAxLjcgMCAwIDAgMTUgNC42YTEuNyAxLjcgMCAwIDAgMS44OC0uMzRsLjA2LS4wNmEyIDIgMCAxIDEgMi44MyAyLjgzbC0uMDYuMDZBMS43IDEuNyAwIDAgMCAxOS40IDljLjE0LjYyLjY3IDEuMDcgMS41NSAxSDIxYTIgMiAwIDEgMSAwIDRoLS4wOWExLjcgMS43IDAgMCAwLTEuNTEgMXoiLz48L3N2Zz4=","playback":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik0xMCA4bDYgNC02IDR6Ii8+PC9zdmc+","speed":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgMTdhOCA4IDAgMSAxIDE2IDAiLz48cGF0aCBkPSJNMTIgMTdsNC01Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxNyIgcj0iMSIvPjwvc3ZnPg==","pages":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iNCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE2IiByeD0iMiIvPjxwYXRoIGQ9Ik0zIDloMThNOCAxNGg4Ii8+PC9zdmc+","looks":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iOCIgY3k9IjEyIiByPSI0Ii8+PHBhdGggZD0iTTEyIDEyaDlNMTggMTJ2NE0xNSAxMnYzIi8+PC9zdmc+","interact":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgM2wxNSA5LTcgMS0zIDd6Ii8+PGNpcmNsZSBjeD0iMTciIGN5PSIxOSIgcj0iMiIvPjwvc3ZnPg==","keys":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMiIgeT0iNiIgd2lkdGg9IjIwIiBoZWlnaHQ9IjEyIiByeD0iMiIvPjxwYXRoIGQ9Ik02IDEwaC4wMU0xMCAxMGguMDFNMTQgMTBoLjAxTTE4IDEwaC4wMU03IDE0aDEwIi8+PC9zdmc+","gesture":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTggMTNWNmExLjUgMS41IDAgMCAxIDMgMHY1TTExIDExVjQuNWExLjUgMS41IDAgMCAxIDMgMFYxMU0xNCAxMVY2YTEuNSAxLjUgMCAwIDEgMyAwdjdNOCAxM2wtMi0yYTEuNiAxLjYgMCAwIDAtMi4zIDIuMmw0LjUgNS4zQTUgNSAwIDAgMCAxMiAyMWE1IDUgMCAwIDAgNS01di00Ii8+PC9zdmc+","content":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTkgNmgxMU05IDEyaDExTTkgMThoMTFNNCA2aC4wMU00IDEyaC4wMU00IDE4aC4wMSIvPjwvc3ZnPg==","shield":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDJsOCAzdjZjMCA1LTMuNCA4LjYtOCAxMS00LjYtMi40LTgtNi04LTExVjV6Ii8+PHBhdGggZD0iTTkgMTJsMiAyIDQtNCIvPjwvc3ZnPg==","search":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTEiIGN5PSIxMSIgcj0iNyIvPjxwYXRoIGQ9Ik0xNiAxNmw1IDUiLz48L3N2Zz4=","tools":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE0LjcgNi4zYTQgNCAwIDAgMC01LjQgNS40TDMgMThhMiAyIDAgMCAwIDMgM2w2LjMtNi4zYTQgNCAwIDAgMCA1LjQtNS40bC0zIDMtMy0zeiIvPjwvc3ZnPg==","data":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjxwYXRoIGQ9Ik03IDN2NmgxMFYzTTcgMjF2LTdoMTB2NyIvPjwvc3ZnPg==","about":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik0xMiAxMXY1TTEyIDhoLjAxIi8+PC9zdmc+"};
  var IB_TEXT_MENU_ITEMS = window.__IB_REG__("IB_TEXT_MENU_ITEMS", {"zh-CN":{"general":"基础配置","playback":"播放体验","pages":"页面布局","looks":"视觉外观","interact":"交互操作","content":"内容治理","about":"关于信息","__search__":"查找设置","__finderHint":"搜索全部设置…","__finderEmpty":"没有找到相关设置","pg_cardmenu":"更多菜单","sec_cardmenu":"更多菜单","ibMenu_vip":"会员中心","ibMenu_start":"起播策略","ibMenu_fill":"画面呈现","ibMenu_rates":"倍速控制","ibMenu_danmaku":"弹幕行为","ibMenu_player":"播放器外观","ibMenu_home":"首页布局","ibMenu_topbar":"顶栏组件","ibMenu_spm":"搜索页样式","ibMenu_look":"主题外观","ibMenu_media":"素材外观","ibMenu_keys":"键盘映射","ibMenu_gest":"手势控制","ibMenu_search":"搜索浮层","ibMenu_inter":"交互反馈","ibMenu_focus":"专注模式","sec_focus":"专注模式与屏蔽","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","ibMenu_feed":"推荐流","ibMenu_zones":"分区名单","ibMenu_ups":"屏蔽名单","sec_start":"起播与音量","sec_background":"后台与小窗","sec_rate":"倍速档位","sec_rate_table":"倍速档表","sec_fill":"画面填充","sec_danmaku":"弹幕联动","sec_vip":"会员权益","sec_shortcuts":"键位绑定","sec_official_keys":"官方键位速查","sec_gesture":"触控手势","sec_gesture_tune":"手势灵敏度","sec_gesture_tools":"快捷操作","sec_search":"浮层搜索","sec_search_actions":"搜索动作","sec_media":"素材与截图","grp_feed":"推荐过滤","sec_feed":"推荐刷新","sec_blockedZones":"分区屏蔽","sec_blockedUps":"UP 主屏蔽","grp_interaction":"界面反馈","ui_spm_group":"搜索页模式","sec_all":"全部设置","sec_engineer":"维护自检"},"en":{"general":"Essentials","playback":"Playback","pages":"Page Layout","looks":"Appearance","interact":"Interaction","content":"Content","about":"About","__search__":"Find a Setting","__finderHint":"Search all settings…","__finderEmpty":"No matching settings","pg_cardmenu":"More menu","sec_cardmenu":"More menu","ibMenu_vip":"Membership","ibMenu_start":"Startup","ibMenu_fill":"Picture","ibMenu_rates":"Speed Control","ibMenu_danmaku":"Danmaku","ibMenu_player":"Player Skin","ibMenu_home":"Home Layout","ibMenu_topbar":"Top Bar","ibMenu_spm":"Search Page Style","ibMenu_look":"Theme","ibMenu_media":"Media Skin","ibMenu_keys":"Key Mapping","ibMenu_gest":"Gestures","ibMenu_search":"Search Overlay","ibMenu_inter":"Feedback","ibMenu_focus":"Focus Mode","sec_focus":"Focus Mode & Blocking","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","ibMenu_feed":"Feed","ibMenu_zones":"Blocked Zones","ibMenu_ups":"Blocked Uploaders","sec_start":"Startup & Volume","sec_background":"Background & PiP","sec_rate":"Speed Steps","sec_rate_table":"Speed Table","sec_fill":"Picture Fill","sec_danmaku":"Danmaku Actions","sec_vip":"Membership Perks","sec_shortcuts":"Key Bindings","sec_official_keys":"Built-in Keys","sec_gesture":"Touch Gestures","sec_gesture_tune":"Sensitivity","sec_gesture_tools":"Quick Actions","sec_search":"Overlay Search","sec_search_actions":"Search Actions","sec_media":"Media & Capture","grp_feed":"Feed Filters","sec_feed":"Feed Refresh","sec_blockedZones":"Blocked Zones","sec_blockedUps":"Blocked Uploaders","grp_interaction":"UI Feedback","ui_spm_group":"Search Page Mode","sec_all":"All Settings","sec_engineer":"Maintenance"}}, "dict");
  /* 4.1.9.0 三级分类标题与描述：合并进现有字典，旧键全部保留。 */
  var IB_MENU_EXTRA_85 = window.__IB_REG__("IB_MENU_EXTRA_85", {"zh-CN":{"general":"通用","general_d":"语言、会员与维护，脚本的全局偏好","g_vip":"会员权益","g_vip_d":"大会员权益与状态","g_eng":"维护自检","g_eng_d":"工程自检、备份恢复与版本提醒","playback":"播放","playback_d":"起播、倍速、画面、弹幕与小窗","p_start":"起播与音量","p_start_d":"自动起播、默认音量与记忆","p_rate":"倍速档位","p_rate_d":"35 档倍速与快捷键","p_table":"倍速档表","p_table_d":"逐档查看与自定义倍速","p_fill":"画面填充","p_fill_d":"宽屏、填充与比例适配","p_bg":"后台与小窗","p_bg_d":"后台播放与画中画","p_danmaku":"弹幕联动","p_danmaku_d":"弹幕预设、暂停与增强","p_player":"播放器外观","p_player_d":"播放器皮肤与控制栏","pages":"页面","pages_d":"首页、顶栏、搜索页与 IP 属地","pg_home":"首页布局","pg_home_d":"首页栏目与卡片排列","pg_topbar":"顶栏组件","pg_topbar_d":"顶栏图标、徽标与显隐","pg_spm":"搜索页样式","pg_spm_d":"搜索页模式与背景","pg_ip":"IP 属地","pg_ip_d":"评论区 IP 归属地显示","looks":"外观","looks_d":"主题、壁纸、素材与艾尔丽丝插画","l_theme":"主题外观","l_theme_d":"深浅色、壁纸与遮罩","l_char":"聚焦角色","l_char_d":"搜索框聚焦时的艾尔丽丝立绘","l_media":"素材与截图","l_media_d":"媒体刷新、三连与截帧","interact":"交互","interact_d":"键位、手势、浮层搜索与界面反馈","i_keys":"键位绑定","i_keys_d":"自定义快捷键与冲突避让","i_official":"官方键位速查","i_official_d":"B 站原生快捷键速查表","i_gesture":"触控手势","i_gesture_d":"滑动、长按与手势开关","i_tune":"手势灵敏度","i_tune_d":"阈值、方向与灵敏度","i_tools":"快捷操作","i_tools_d":"手势工具与快捷动作","i_search":"浮层搜索","i_search_d":"页内零导航搜索浮层","i_actions":"搜索动作","i_actions_d":"搜索框动作与零导航","i_feedback":"界面反馈","i_feedback_d":"提示、动画与交互反馈","content":"内容","content_d":"推荐过滤、专注模式与屏蔽名单","c_feed":"推荐过滤","c_feed_d":"推荐流刷新与过滤规则","c_focus":"专注模式","c_focus_d":"总开关、分区查询与三连确认","c_art":"占位插画","c_art_d":"艾尔丽丝插画、提示词与 Dock 按钮","c_zones":"屏蔽分区","c_zones_d":"按分区屏蔽推荐内容","c_ups":"屏蔽 UP 主","c_ups_d":"按 UP 主屏蔽推荐内容","__search___d":"按回车或右侧图标检索全部设置","g_lang":"界面语言","g_lang_d":"切换 Ibili 界面语言与默认语种","g_about":"关于 Ibili","g_about_d":"品牌信息、工程菜单、打赏与项目主页"},"en":{"general":"Essentials","general_d":"Language, membership and maintenance","g_vip":"Membership","g_vip_d":"Membership perks and status","g_eng":"Maintenance","g_eng_d":"Diagnostics, backup and version reminders","playback":"Playback","playback_d":"Startup, speed, picture, danmaku and PiP","p_start":"Startup & Volume","p_start_d":"Autoplay, default volume and memory","p_rate":"Speed Steps","p_rate_d":"35 speed steps and shortcuts","p_table":"Speed Table","p_table_d":"Inspect and customize each step","p_fill":"Picture Fill","p_fill_d":"Widescreen, fill and aspect fit","p_bg":"Background & PiP","p_bg_d":"Background play and picture-in-picture","p_danmaku":"Danmaku Actions","p_danmaku_d":"Danmaku presets, pause and extras","p_player":"Player Skin","p_player_d":"Player skin and control bar","pages":"Pages","pages_d":"Home, top bar, search page and IP location","pg_home":"Home Layout","pg_home_d":"Home sections and card layout","pg_topbar":"Top Bar","pg_topbar_d":"Top bar icons, badges and visibility","pg_spm":"Search Page Style","pg_spm_d":"Search page mode and wallpaper","pg_ip":"IP Location","pg_ip_d":"Show IP location in comments","looks":"Appearance","looks_d":"Theme, wallpaper, art and Iris","l_theme":"Theme","l_theme_d":"Light/dark, wallpaper and mask","l_char":"Focus Character","l_char_d":"Iris art shown on search focus","l_media":"Media & Capture","l_media_d":"Media refresh, triple and capture","interact":"Interaction","interact_d":"Keys, gestures, overlay search and feedback","i_keys":"Key Bindings","i_keys_d":"Custom shortcuts and conflict handling","i_official":"Built-in Keys","i_official_d":"Bilibili built-in key reference","i_gesture":"Touch Gestures","i_gesture_d":"Swipes, long press and toggles","i_tune":"Sensitivity","i_tune_d":"Thresholds, direction and sensitivity","i_tools":"Quick Actions","i_tools_d":"Gesture tools and quick actions","i_search":"Overlay Search","i_search_d":"In-page search without navigation","i_actions":"Search Actions","i_actions_d":"Search box actions and zero-nav","i_feedback":"UI Feedback","i_feedback_d":"Toasts, animation and feedback","content":"Content","content_d":"Feed filters, Focus mode and block lists","c_feed":"Feed Filters","c_feed_d":"Feed refresh and filter rules","c_focus":"Focus Mode","c_focus_d":"Master switch, zone lookup and confirm","c_art":"Placeholder Art","c_art_d":"Iris art, hint text and Dock button","c_zones":"Blocked Zones","c_zones_d":"Block recommendations by zone","c_ups":"Blocked Uploaders","c_ups_d":"Block recommendations by uploader","__search___d":"Press Enter or the search icon","g_lang":"Language","g_lang_d":"Switch the Ibili UI language and default locale","g_about":"About Ibili","g_about_d":"Brand, engineering menu, donate and project home"}}, "dict");
  Object.keys(IB_MENU_EXTRA_85).forEach(function (L) {
    if (IB_TEXT_MENU_ITEMS[L]) Object.assign(IB_TEXT_MENU_ITEMS[L], IB_MENU_EXTRA_85[L]);
  });
  var IB_SECTION_LABELS_85 = window.__IB_REG__("IB_SECTION_LABELS_85", {"zh-CN":{"sec_vip":"会员权益","sec_engineer":"维护自检","sec_start":"起播与音量","sec_rate":"倍速档位","sec_rate_table":"倍速档表","sec_fill":"画面填充","sec_background":"后台与小窗","sec_danmaku":"弹幕联动","ui_spm_group":"搜索页样式","sec_ip":"IP 属地","charPickerTitle":"聚焦角色","sec_media":"素材与截图","sec_shortcuts":"键位绑定","sec_official_keys":"官方键位速查","sec_gesture":"触控手势","sec_gesture_tune":"手势灵敏度","sec_gesture_tools":"快捷操作","sec_search":"浮层搜索","sec_search_actions":"搜索动作","grp_interaction":"界面反馈","sec_feed":"推荐过滤","sec_focus":"专注模式","item_focusImage":"占位插画","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","sec_lang":"界面语言","sec_about":"关于 Ibili"},"en":{"sec_vip":"Membership","sec_engineer":"Maintenance","sec_start":"Startup & Volume","sec_rate":"Speed Steps","sec_rate_table":"Speed Table","sec_fill":"Picture Fill","sec_background":"Background & PiP","sec_danmaku":"Danmaku Actions","ui_spm_group":"Search Page Style","sec_ip":"IP Location","charPickerTitle":"Focus Character","sec_media":"Media & Capture","sec_shortcuts":"Key Bindings","sec_official_keys":"Built-in Keys","sec_gesture":"Touch Gestures","sec_gesture_tune":"Sensitivity","sec_gesture_tools":"Quick Actions","sec_search":"Overlay Search","sec_search_actions":"Search Actions","grp_interaction":"UI Feedback","sec_feed":"Recommendation filter","sec_focus":"Focus Mode","item_focusImage":"Placeholder Art","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","sec_lang":"Language","sec_about":"About Ibili"}}, "dict");
  var IB_SECTION_META_85 = {"sec_vip": {"g": "crown", "d": "g_vip"}, "sec_engineer": {"g": "wrench", "d": "g_eng"}, "sec_start": {"g": "volume", "d": "p_start"}, "sec_rate": {"g": "speed", "d": "p_rate"}, "sec_rate_table": {"g": "table", "d": "p_table"}, "sec_fill": {"g": "expand", "d": "p_fill"}, "sec_background": {"g": "pip", "d": "p_bg"}, "sec_danmaku": {"g": "chat", "d": "p_danmaku"}, "ui_spm_group": {"g": "search", "d": "pg_spm"}, "sec_ip": {"g": "map", "d": "pg_ip"}, "charPickerTitle": {"g": "star", "d": "l_char"}, "sec_media": {"g": "image", "d": "l_media"}, "sec_shortcuts": {"g": "keyboard", "d": "i_keys"}, "sec_official_keys": {"g": "list", "d": "i_official"}, "sec_gesture": {"g": "hand", "d": "i_gesture"}, "sec_gesture_tune": {"g": "sliders", "d": "i_tune"}, "sec_gesture_tools": {"g": "zap", "d": "i_tools"}, "sec_search": {"g": "search", "d": "i_search"}, "sec_search_actions": {"g": "cursor", "d": "i_actions"}, "grp_interaction": {"g": "eye", "d": "i_feedback"}, "sec_feed": {"g": "filter", "d": "c_feed"}, "sec_focus": {"g": "target", "d": "c_focus"}, "item_focusImage": {"g": "palette", "d": "c_art"}, "sec_focus_zones": {"g": "block", "d": "c_zones"}, "sec_focus_ups": {"g": "user", "d": "c_ups"}, "sec_lang": {"g": "globe", "d": "g_lang"}, "sec_about": {"g": "info", "d": "g_about"}};
  function ibMenuDesc(id) {
    var L = IB_MENU_EXTRA_85[String(lang || "")] || IB_MENU_EXTRA_85.en;
    var k = String(id || "") + "_d";
    var v = L && L[k];
    if (!v && L !== IB_MENU_EXTRA_85.en) v = IB_MENU_EXTRA_85.en[k];
    return v || "";
  }

  

  /*新版本提醒开关从原生 About 页迁到手写设置，补齐 11 语文案。 */
  var IB_VR_I18N_86 = window.__IB_REG__("IB_VR_I18N_86", {"zh-CN":["新版本提醒","在插件首页提醒尚未确认的新版本；每个版本只提醒一次。"],"en":["New version reminders","Show unacknowledged version updates on the script home page; each version is shown only once."]}, "array");
  Object.keys(IB_VR_I18N_86).forEach(function (L) { if (!Array.isArray(IB_VR_I18N_86[L])) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    IB_TEXT_EXTRA[L].item_versionReminder = IB_VR_I18N_86[L][0];
    IB_TEXT_EXTRA[L].item_versionReminder_desc = IB_VR_I18N_86[L][1];
  });

  function ibMenuName(id) {
    var L = IB_TEXT_MENU_ITEMS[String(lang || '')] || IB_TEXT_MENU_ITEMS['en'];
    var v = L && L[id];
    if (!v && L !== IB_TEXT_MENU_ITEMS['en']) v = IB_TEXT_MENU_ITEMS['en'][id];
    return v || '';
  }
  function ibMenuSec(sk) { return ibMenuName(sk) || t(sk); }
  var IB_MENU_ICONS = {
    general:['i-mingcute:settings-3-line','i-mingcute:settings-3-fill','settings'],
    playback:['i-mingcute:play-circle-line','i-mingcute:play-circle-fill','play'],
    pages:['i-mingcute:layout-line','i-mingcute:layout-fill','layout'],
    looks:['i-mingcute:brush-line','i-mingcute:brush-fill','brush'],
    interact:['i-mingcute:hand-line','i-mingcute:hand-fill','hand'],
    content:['i-mingcute:filter-line','i-mingcute:filter-fill','filter'],
    about:['i-mingcute:information-line','i-mingcute:information-fill','info'],
    __search__:['i-mingcute:search-2-line','i-mingcute:search-2-fill','search']
  };
  var IB_MENU_L2_ICONS = [
    ['i-mingcute:home-1-line','home'], ['i-mingcute:download-line','download'],
    ['i-mingcute:crown-line','crown'], ['i-mingcute:play-line','play'],
    ['i-mingcute:fullscreen-line','layout'], ['i-mingcute:speed-line','speed'],
    ['i-mingcute:message-line','message'], ['i-mingcute:monitor-line','monitor'],
    ['i-mingcute:grid-line','grid'], ['i-mingcute:align-left-line','list'],
    ['i-mingcute:keyboard-line','keyboard'], ['i-mingcute:eye-line','eye'],
    ['i-mingcute:image-line','image'], ['i-mingcute:clock-line','clock'],
    ['i-mingcute:lock-line','lock'], ['i-mingcute:refresh-line','refresh'],
    ['i-mingcute:close-circle-line','block'], ['i-mingcute:user-line','user'],
    ['i-mingcute:edit-line','edit'], ['i-mingcute:star-line','star'],
    ['i-mingcute:search-line','search']
  ];
  var IB_MENU_SVG = {
    settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9 7 7 M17 17l2.1 2.1 M19.1 4.9 17 7 M7 17l-2.1 2.1',
    play:'M8 5v14l11-7z', layout:'M3 4h18v16H3z M3 9h18 M9 9v11',
    brush:'M4 20c3 0 4-2 4-4l8-8 2 2-8 8c-2 0-4 1-4 4z M14 6l4 4',
    hand:'M8 13V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 10V6a1.5 1.5 0 0 1 3 0v7 M17 13a5 5 0 0 1-5 5h-1a6 6 0 0 1-6-6v-3a1.5 1.5 0 0 1 3 0',
    filter:'M3 5h18l-7 8v6l-4 2v-8z',
    info:'M12 12v6 M12 8h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
    search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M16 16l5 5',
    crown:'M3 7l4 4 5-7 5 7 4-4v11H3z', download:'M12 3v12 M7 11l5 5 5-5 M4 20h16',
    speed:'M12 12l4-4 M4 18a9 9 0 1 1 16 0 M12 12a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    home:'M3 11l9-8 9 8 M6 10v10h12V10', message:'M4 5h16v11H9l-5 4z',
    monitor:'M3 4h18v13H3z M8 21h8',
    grid:'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    list:'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    keyboard:'M3 6h18v12H3z M7 10h.01 M11 10h.01 M15 10h.01 M7 14h10',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    image:'M3 4h18v16H3z M8 11l3-3 5 5 M16 15h.01',
    clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l3 2',
    lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
    refresh:'M20 11a8 8 0 1 0-2 6 M20 5v6h-6',
    block:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M5.6 5.6l12.8 12.8',
    user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21c0-4 3.6-6 8-6s8 2 8 6',
    edit:'M4 20h4l11-11-4-4L4 16z M14 5l4 4',
    star:'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1-5.5-3-5.5 3 1-6.1L3 9.5l6.3-.9z',
    volume:'M4 9v6h4l5 4V5L8 9H4z M17 9a4 4 0 0 1 0 6 M19.5 6.5a7 7 0 0 1 0 11',
    table:'M3 4h18v16H3z M3 9h18 M9 9v11 M15 9v11',
    expand:'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5 M3 3l6 6 M21 3l-6 6 M3 21l6-6 M21 21l-6-6',
    pip:'M3 5h18v14H3z M12 11h8v7h-8z',
    chat:'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
    layers:'M12 3l9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
    map:'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    wrench:'M14 6a4 4 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l9-9 M14 6l-2 2',
    sliders:'M4 7h10 M18 7h2 M4 12h4 M12 12h8 M4 17h12 M20 17h.01 M14 5v4 M8 10v4 M16 15v4',
    zap:'M13 2L4 14h7l-1 8 9-12h-7z',
    cursor:'M5 3l14 8-6 2-2 6z',
    target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    palette:'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2 0-1.5-1-2-1-3 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4-4-6.5-9-6.5Z M7 11h.01 M9.5 7.5h.01 M14.5 7.5h.01 M17 10h.01',
    globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c2.5 2.5 3.8 5.6 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z'
  };
  function ibMenuIconSvg(glyph) {
    var d = IB_MENU_SVG[glyph] || IB_MENU_SVG.settings;
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
      'stroke-linejoin="round" style="display:block;width:20px;height:20px;' +
      'pointer-events:none"><path d="' + d + '"/></svg>';
  }
  function ibMenuEnsureIcons(root) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!root || !root.querySelectorAll) return 0;
    var n = 0, list = root.querySelectorAll('[data-ib-tree-a-glyph]');
    for (var i = 0; i < list.length; i++) {
      var d = list[i], cs = null;
      try { cs = getComputedStyle(d); } catch (e) {}
      var has = cs && ((cs.backgroundImage && cs.backgroundImage !== 'none') ||
                       (cs.webkitMaskImage && cs.webkitMaskImage !== 'none') ||
                       (cs.maskImage && cs.maskImage !== 'none'));
      if (!has && !d.querySelector('svg')) {
        try {
          d.innerHTML = ibMenuIconSvg(d.getAttribute('data-ib-tree-a-glyph'));
          d.classList.add('ib-tree-a-generated'); n++;
        } catch (e) {}
      }
    }
    return n;
  }
  function iaLabel(node) {
    if (!node) return '';
/* 菜单名称统一，旧键仅作搜索别名。 */
    var nv = '';
    try { nv = ibMenuName(node.id); } catch (e) {}
    if (nv) return nv;
    const k = node.k || node.id;
    const v = t(k);
    return (v && v !== k) ? v : (node.label || k);
  }
  function iaIcon(id) { return IB_NAV_ICONS[id] || IB_NAV_ICONS.general; }

  const IB_NAV_TOPS = IB_MENU_TREE.length;
  const IB_NAV_L2S = IB_MENU_TREE.reduce((n,t)=>n+t.l2.length,0);
  try {
    window.__IB_MENU_TREE_INFO__ = {
      tops: IB_NAV_TOPS, l2: IB_NAV_L2S, cloudSyncRemoved: true,
      expanded: true, cloned: true, build: '4.3.9.2',
      stageA: true, stageB: true, stageC: true, selfBuilt: true, nativeUiHidden: true,
      l3: 30, searchTop: true, l2Sidebar: true, reorganized: true,
      aboutRemoved: false, ownAboutRestored: true, languageSplit: true,
      filterRefilled: true, focusDockNative: true, editNavFixed: true,
      ipScenes: 3, ipSceneSwitches: true, spaceBtnsDateRow: true, sideBtnsOffCover: true,
      focusOneWay: true, dockTooltipCentered: true, i18nFullAudit: true,
      irisRenamed: true, irisTransliterated: true, assetsOnMain: true,    };
  } catch (e) {}
  try {
    window.__IB_MENU_DIAG__ = {
      decorate: function () { try { return ibMenuDecorateGroups(); } catch (e) { return 0; } },
      icons: function () { try {
        var w = findWin(), u = findMenuList(w), n = 0;
        n += ibMenuEnsureIcons(u);
        n += ibMenuEnsureIcons(settingsContent(w));
        return n;
      } catch (e) { return 0; } },
      name: ibMenuName, sec: ibMenuSec, l3: 0, finder: false,
      css: function () { try { ibMenuFinderCss(); } catch (e) {} },
/* 一级项去重并补齐缺失项。 */
      dedupe: function () {
        try {
          var w = findWin(), u = findMenuList(w); if (!u) return 0;
          var seen = Object.create(null), n = 0;
          Array.prototype.slice.call(u.querySelectorAll('li[data-ib-tree-top]'))
            .forEach(function (li) {
              var id = li.getAttribute('data-ib-tree-top');
              if (seen[id]) { li.remove(); n++; } else seen[id] = 1;
            });
          iaNativeLis(u).forEach(function (li) {
            try {
              if (!li.hasAttribute('data-ib-native-hidden'))
                li.setAttribute('data-ib-native-hidden', '1');
            } catch (e) {}
          });
          return n;
        } catch (e) { return 0; }
      },
      keepAlive: function () {
        try {
          var w = findWin(); if (!w) return;
          var c = settingsContent(w);
          if (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.v2Search &&
              c && !c.querySelector('.ib-settings-finder')) {
            ibMenuShowFinder();
            try { window.__IB_MENU_STATE__.finderRebuilt =
              (window.__IB_MENU_STATE__.finderRebuilt || 0) + 1; } catch (e) {}
          }
        } catch (e) {}
      }
    };
  } catch (e) {}
  try {
    window.__IB_MENU_STATE__ = {
      native: true, cloned: true, l2Sidebar: true,
      selfMadeSkinRemoved: true, bars: 0, finder: false, finderRebuilt: 0
    };
  } catch (e) {}

  function iaFindL2(l2Id) {
    for (let i = 0; i < IB_MENU_TREE.length; i++) {
      const t = IB_MENU_TREE[i];
      for (let j = 0; j < t.l2.length; j++) if (t.l2[j].id === l2Id) return { top:t, node:t.l2[j] };
    }
    return null;
  }
  function iaNativeLis(ul) {
    return Array.prototype.filter.call(ul.children, n =>
      String(n.tagName).toLowerCase() === 'li' &&
      !n.hasAttribute('data-ib-tree-top') && !n.hasAttribute('data-ib-cat') &&
      !n.hasAttribute('data-ib-section'));
  }
  function iaExpandList(ul) {
    try {
      const aside = ul.closest('aside') || ul.parentElement;
      if (aside && aside.classList) aside.classList.add('ib-tree-expanded');
      ul.classList.add('ib-tree-list');
/* 清掉 早期 inline（重绘时旧节点可能仍带 inline 样式） */
      ['width','max-width','max-height','overflow-y','overflow-x','transform'].forEach(function (k) {
        try { ul.style.removeProperty(k); } catch (e) {}
      });
      if (aside && aside.style) {
        try { aside.style.removeProperty('width'); } catch (e) {}
      }
    } catch (e) {}
    iaApplyCollapse(ul, false);
  }
/* 只切 class。收起态文字隐藏由原生 button>div:last-child{display:none} 负责；
     展开态由我们的 !important 规则打开。绝不写 inline display（会赢过 CSS）。 */
  function iaApplyCollapse(ul, open) {
    if (!ul) return;
    if (open) ul.classList.add('ib-tree-open'); else ul.classList.remove('ib-tree-open');
    
  }
  function iaToggle(ul) {
    if (!ul) return false;
    const on = !ul.classList.contains('ib-tree-open');
    iaApplyCollapse(ul, on);
    try { syncIAActive(); } catch (e) {}
    return on;
  }
/* 触屏没有 hover：收起态下第一次点任意一级项 = 只展开、不切页；
     展开态（或桌面 hover 已展开）点击才正常切页并收起。 */
  /* 输入意图判定：事件优先、能力级次之、设备级末位兜底。
     可信且 pointerType 有效时按本次输入来源定；合成事件按设备级读数保住触屏语义；
     事件缺失或空 pointerType 才用主输入媒体查询决定。只读、无副作用、无需常驻监听。 */
  function ibInputTouch(ev) {
    var pt = '', trusted = false;
    try { pt = (ev && ev.pointerType) || ''; trusted = !!(ev && ev.isTrusted === true); } catch (e) {}
    if (trusted && (pt === 'mouse' || pt === 'touch' || pt === 'pen')) return pt === 'touch';
    if (pt === 'touch') return true;
    if (ev && ev.isTrusted === false) {
      try { return (navigator.maxTouchPoints || 0) > 0; } catch (e) {}
    }
    try {
      var fine = !!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches);
      return (navigator.maxTouchPoints || 0) > 0 && !fine;
    } catch (e) {}
    try { return (navigator.maxTouchPoints || 0) > 0; } catch (e) { return false; }
  }
  function iaScheduleAutoCollapse(ul, ms) {
    try { if (ul.__bpIATimer) clearTimeout(ul.__bpIATimer); } catch (e) {}
    ul.__bpIATimer = setTimeout(function () {
      ul.__bpIATimer = 0;
      try { iaApplyCollapse(ul, false); } catch (e) {}
    }, ms || 1500);
  }
  function iaInstallTapExpand(ul) {
    if (!ul || ul.__bpIATap) return;
    ul.__bpIATap = true;
/* 监听挂在整个 aside 上：点栏内「任意位置」（含 ul 的 padding、li 间隙、
       aside 背景）都能展开；挂 ul 上会漏掉 aside 的空白区。 */
    const box = (ul.closest && ul.closest('aside')) || ul.parentElement || ul;
    const touchLike = function (ev) {
      if (ibInputTouch(ev)) return true;
      try { if (ev.sourceCapabilities && ev.sourceCapabilities.firesTouchEvents) return true; } catch (e) {}
      try { if (ev.pointerType === 'touch') return true; } catch (e) {}
      return false;
    };
    box.addEventListener('click', function (ev) {
      if (ev.isTrusted === false) return;
      const b = ev.target && ev.target.closest ? ev.target.closest('li[data-ib-tree-top] > button') : null;
      const touch = touchLike(ev);
      try { ul.__bpIATapAt = Date.now(); } catch (e) {}
      if (b) {
/* 图标：单击一次即切页；这里只管展开态的收起时机，不碰事件本身 */
        iaApplyCollapse(ul, true);
        if (touch) {
          iaScheduleAutoCollapse(ul, 1500);
          try { window.__IB_IA_AUTO_COLLAPSE_MS__ = 1500; } catch (e) {}
        } else {
          try { if (ul.__bpIATimer) { clearTimeout(ul.__bpIATimer); ul.__bpIATimer = 0; } } catch (e) {}
          setTimeout(function () { try { iaApplyCollapse(ul, false); } catch (e) {} }, 80);
        }
        return;   /* 放行：bindWindow 的捕获监听会 activateIA */
      }
/* 点栏内空白（非图标）：只展开，不切页 */
      if (!box.contains(ev.target)) return;
      iaApplyCollapse(ul, true);
      if (touch) {
        iaScheduleAutoCollapse(ul, 1500);
        try { window.__IB_IA_AUTO_COLLAPSE_MS__ = 1500; } catch (e) {}
      } else {
        setTimeout(function () { try { iaApplyCollapse(ul, false); } catch (e) {} }, 80);
      }
    }, true);
    const onLeave = function () {
      try {
        const tapAt = ul.__bpIATapAt || 0;
        if (ul.__bpIATimer && Date.now() - tapAt < 1500) return;
        if (ul.__bpIATimer) { clearTimeout(ul.__bpIATimer); ul.__bpIATimer = 0; }
        iaApplyCollapse(ul, false);
      } catch (e) {}
    };
    try { box.addEventListener('mouseleave', onLeave, false); } catch (e) {}
    try { ul.addEventListener('mouseleave', onLeave, false); } catch (e) {}
  }

  function iaDressButton(btn, label, iconId, glyph, desc) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!btn) return;
    btn.classList.add('ib-tree-l1');
    btn.setAttribute('type','button');
    btn.setAttribute('title', label);
    btn.removeAttribute('aria-current');
    btn.classList.remove('menu-item-activated');
    ['display','width','height','align-items','overflow','box-sizing',
     'white-space','border-radius'].forEach(k=>btn.style.removeProperty(k));
    btn.style.setProperty('display','flex','important');
    btn.style.setProperty('width','100%','important');
    btn.style.setProperty('min-height','46px','important');
    btn.style.removeProperty('height');
    btn.style.setProperty('align-items','center','important');
    btn.style.setProperty('overflow','hidden','important');
    btn.style.setProperty('box-sizing','border-box','important');
    btn.style.setProperty('white-space','nowrap','important');
    const divs = Array.prototype.filter.call(btn.children,
      n => String(n.tagName).toLowerCase() === 'div');
    for (let i = 0; i < divs.length; i++) {
      const d = divs[i];
      if (i === 0) {
        try {
          d.innerHTML = ibMenuIconSvg(glyph || 'settings');
          d.classList.add('ib-tree-l1-ico');
        } catch (e) {}
        d.classList.remove('ib-tree-icon','ib-tree-a-icon','ib-tree-a-generated');
        d.removeAttribute('data-ib-tree-a-glyph');
        ['-webkit-mask-image','mask-image','-webkit-mask-size','mask-size',
         '-webkit-mask-repeat','mask-repeat','-webkit-mask-position','mask-position',
         'background-color','width','height','flex','margin-left','display',
         'background-image'].forEach(function (k) {
          try { d.style.removeProperty(k); } catch (e) {}
        });
      } else if (i === 1 && divs.length >= 3) {
        d.className = ''; d.style.cssText='';
        d.style.setProperty('display','none','important');
      } else {
/* 文字 div：display 交给原生/展开 CSS，绝不写 inline !important */
        d.style.removeProperty('display');
        d.style.setProperty('flex','1 1 auto','important');
        d.style.setProperty('width','auto','important');
        d.style.setProperty('min-width','0','important');
        d.style.setProperty('white-space','nowrap','important');
        d.style.setProperty('overflow','hidden','important');
        d.style.setProperty('text-overflow','ellipsis','important');
        const sp = d.querySelector('span') || d;
        sp.textContent = label;
        try {
          const old = d.querySelector('.ib-tree-desc');
          if (old) old.remove();
          if (desc) {
            const ds = document.createElement('span');
            ds.className = 'ib-tree-desc';
            ds.textContent = desc;
            d.appendChild(ds);
          }
        } catch (e) {}
        sp.style.setProperty('white-space','nowrap','important');
        sp.style.setProperty('display','inline','important');
        sp.style.setProperty('visibility','visible','important');
      }
    }
  }
  function syncIAActive() {
    try {
      const win = findWin(); if (!win) return;
      const ul = findMenuList(win);
      if (ul) Array.prototype.forEach.call(ul.querySelectorAll('li[data-ib-tree-top] > button'), b => {
        const tid = b.parentElement.getAttribute('data-ib-tree-top');
        const on = tid === '__search__' ? !!IB_NAV_STATE.v2Search : tid === IB_NAV_STATE.top;
        if (b.classList.contains('ib-tree-on') !== on) b.classList.toggle('ib-tree-on', on);
      });
      const bar = win.querySelector('.ib-tree-bar');
      if (bar) Array.prototype.forEach.call(bar.querySelectorAll('[data-ib-tree-l2]'), b => {
        const on = b.getAttribute('data-ib-tree-l2') === IB_NAV_STATE.l2;
        if (b.classList.contains('ib-tree-on') !== on) b.classList.toggle('ib-tree-on', on);
      });
    } catch (e) {}
  }
  function syncIACrumb(topLabel, l2Label, l3Label) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return;
      const crumb = win.querySelector('.settings-breadcrumb');
      if (!crumb) return;
      const sig = String(topLabel) + '|' + String(l2Label) + '|' +
        String(l3Label || '') + '|' + String(lang || '');
      if (crumb.__bpIASig === sig) return;
      crumb.__bpIASig = sig;
      crumb.setAttribute('data-ib-tree-crumb', '1');
      const strongs = crumb.querySelectorAll('strong');
      if (strongs.length) {
        strongs[0].textContent = topLabel;
        for (let i = 1; i < strongs.length; i++) strongs[i].remove();
      } else {
        const s1 = document.createElement('strong'); s1.textContent = topLabel;
        crumb.appendChild(s1);
      }
      const s2 = document.createElement('strong'); s2.textContent = l2Label;
      crumb.appendChild(s2);
      if (l3Label) {
        const s3 = document.createElement('strong');
        s3.setAttribute('data-ib-tree-crumb-l3', '1');
        s3.textContent = l3Label;
        crumb.appendChild(s3);
      }
      try { window.__IB_CRUMB_WRITES__ = (window.__IB_CRUMB_WRITES__ || 0) + 1; } catch (e) {}
    } catch (e) {}
  }

  const IB_NAV_SEARCH_ALIASES = {
    sec_vip:       ['大会员','经验','B 币','B币','领取','VIP','exp','coupon','auto claim'],
    sec_engineer:  ['工程','自检','诊断','菜单','engineer','diagnostics','menu'],
    sec_all:       ['全部设置','所有设置','新增设置','every setting','all settings'],
    sec_start:      ['起播','自动播放','自动起播','音量','autoplay','volume','startup'],
    sec_background: ['后台','后台播放','画中画','小窗','pip','picture in picture','background'],
    sec_rate:       ['倍速','速度','记忆倍速','播放速度','speed','playback rate'],
    sec_rate_table: ['41','35','41档','35档','41 档','35 档','档位','倍速档','speed steps','rate table'],
    sec_fill:       ['铺满','填充','画面','全屏','fill','fit'],
    sec_danmaku:    ['弹幕','三连','一键三连','danmaku','triple'], sec_focus: ['专注模式','专注模式','屏蔽分区','屏蔽UP','focus','study'],
    sec_shortcuts:  ['快捷键','改键','键位','热键','shortcut','keybinding'],
    sec_official_keys:['官方快捷键','官方','只读','built-in','bilibili keys'],
    sec_gesture:    ['手势','长按','触控','gesture','long press'],
    sec_gesture_tune:['灵敏度','阈值','参数','sensitivity','threshold','tuning'],
    sec_gesture_tools:['快捷操作','手势工具','quick action'],
    sec_search:     ['浮层搜索','搜索行为','overlay search','search behavior',
                    '聚焦模式','背景模糊','浮层模糊','blur','focus mode','focus',
                    'S 键','搜索快捷键','智能聚焦'],
    sec_search_actions:['搜索操作','搜索动作','search actions'],
    sec_media:      ['下载','截帧','截图','素材','download','screenshot','media'],
    grp_feed:       ['推荐','推荐过滤','首页过滤','feed','filter','recommend'],
    sec_feed:       ['推荐刷新','刷新推荐','refresh'],
    sec_blockedZones:['屏蔽分区','分区','屏蔽','blocked zones','blocked categories'],
    sec_blockedUps: ['屏蔽 UP 主','屏蔽up主','拉黑','UP 主','blocked uploaders','blocked up'],
    grp_interaction:['页面交互','界面交互','交互提示','interaction','ui behavior'],
    ui_spm_group:   ['搜索页模式','大搜索框','搜索页','search page mode','spm']
  };

  (function () {
    var D = window.IB_TEXT_MAIN || {}, langs = Object.keys(D);
    Object.keys(IB_NAV_SEARCH_ALIASES).forEach(function (k) {
      var a = IB_NAV_SEARCH_ALIASES[k];
      langs.forEach(function (L) {
        var v = D[L] && D[L][k];
        if (v && a.indexOf(v) < 0) a.push(v);
      });
    });
    try {
      window.__IB_IA_ALIAS_LANGS__ = langs.length;
      
    } catch (e) {}
  })();

  function iaBuildSearchIndex() {
    const out = [], seen = {};
    const push = function (o) {
      const key = o.top + '|' + o.l2 + '|' + o.sec + '|' + o.kind;
      if (seen[key]) return; seen[key] = 1; out.push(o);
    };
    IB_MENU_TREE.forEach(function (top) {
      const tl = iaLabel(top);
      push({ top:top.id, l2:top.l2[0].id, sec:'', kind:'top', text:tl,
             topLabel:tl, l2Label:'' });
      top.l2.forEach(function (n) {
        const nl = iaLabel(n);
        push({ top:top.id, l2:n.id, sec:'', kind:'l2', text:nl,
               topLabel:tl, l2Label:nl });
        (n.blocks || []).forEach(function (b) {
          const sk = b[2];
          const label = t(sk);
          const txt = (label && label !== sk) ? label : sk;
          push({ top:top.id, l2:n.id, sec:sk, kind:'sec', text:txt,
                 topLabel:tl, l2Label:nl, alias:IB_NAV_SEARCH_ALIASES[sk] || [] });
        });
      });
    });
    return out;
  }
  let __bpRowIndexCache = null;
  function iaBuildRowIndex() {
    const langKey = String(lang || '');
    if (__bpRowIndexCache && __bpRowIndexCache.lang === langKey) return __bpRowIndexCache.rows;
    const rows = [], seen = {};
    try {
      IB_MENU_TREE.forEach(function (top) {
        const tl = iaLabel(top);
        top.l2.forEach(function (n) {
          const nl = iaLabel(n);
          (n.blocks || []).forEach(function (b) {
            const sk = b[2];
            const sv = t(sk), secLabel = (sv && sv !== sk) ? sv : sk;
            let card = null;
            try { card = cardsOf(b[0], b[1]); } catch (e) { return; }
            if (!card || !card.querySelectorAll) return;
            const rr = card.querySelectorAll('.ib-panel-row');
            for (let i = 0; i < rr.length; i++) {
              const name = rr[i].querySelector('.lab .n');
              const desc = rr[i].querySelector('.lab .d');
              const text = String(name && name.textContent || '').trim();
              if (!text) continue;
              const k = top.id + '|' + n.id + '|' + sk + '|' + text;
              if (seen[k]) continue; seen[k] = 1;
              rows.push({
                top:top.id, l2:n.id, sec:sk, kind:'row',
                text:text, rowText:text, secLabel:secLabel,
                desc:String(desc && desc.textContent || '').trim(),
                topLabel:tl, l2Label:nl, alias:[]
              });
            }
          });
        });
      });
    } catch (e) {}
    __bpRowIndexCache = { lang:langKey, rows:rows };
    try { window.__IB_IA_ROWS__ = rows.length; } catch (e) {}
       /* 索引可观测 */
    return rows;
  }
  function iaBuildMenuRowIndex() {
    const out = [], seen = Object.create(null);
    const LOC = Object.create(null);
    try {
      IB_MENU_TREE.forEach(function (top) {
        top.l2.forEach(function (n2) {
          (n2.blocks || []).forEach(function (b) {
            if (!LOC[b[2]]) LOC[b[2]] = { top: top.id, l2: n2.id,
              tl: iaLabel(top), nl: iaLabel(n2) };
          });
        });
      });
    } catch (e) {}
    const pushRows = function (c, secKey) {
      if (!c || !c.querySelectorAll) return;
      const loc = LOC[secKey] || null;
      const sv = t(secKey), secLabel = (sv && sv !== secKey) ? sv : secKey;
      const rr = c.querySelectorAll('.ib-panel-row');
      for (let i = 0; i < rr.length; i++) {
        const name = rr[i].querySelector('.lab .n');
        const desc = rr[i].querySelector('.lab .d');
        const text = String(name && name.textContent || '').trim();
        if (!text) continue;
        const k = (loc ? loc.top + '|' + loc.l2 : secKey) + '|' + secLabel + '|' + text;
        if (seen[k]) continue; seen[k] = 1;
        out.push({
          kind: 'row', text: text, rowText: text, secLabel: secLabel,
          desc: String(desc && desc.textContent || '').trim(),
          top: loc ? loc.top : '', l2: loc ? loc.l2 : '',
          topLabel: loc ? loc.tl : t('ui_search_results'),
          l2Label: loc ? loc.nl : secLabel,
          alias: []
        });
      }
    };
    try {
      const groups = MENU.map(m => m.blocks || [])
        .concat(Object.keys(IB_SECTIONS).map(k => IB_SECTIONS[k] || []));
      groups.forEach(function (blocks) {
        blocks.forEach(function (b) {
          let c = null;
          try { c = cardsOf(b[0], b[1]); } catch (e) { return; }
          pushRows(c, b[2]);
        });
      });
    } catch (e) {}
    return out;
  }
  function iaScanAllRows(win) {
    const out = [], seen = Object.create(null);
    const LOC = Object.create(null);
    try {
      IB_MENU_TREE.forEach(function (top) {
        top.l2.forEach(function (n2) {
          (n2.blocks || []).forEach(function (b) {
            if (!LOC[b[2]]) LOC[b[2]] = { top: top.id, l2: n2.id, sec: b[2] };
          });
        });
      });
    } catch (e) {}
    const labelOf = function (id) {
      try {
        for (let i = 0; i < IB_MENU_TREE.length; i++) {
          if (IB_MENU_TREE[i].id === id) return iaLabel(IB_MENU_TREE[i]);
          for (let j = 0; j < IB_MENU_TREE[i].l2.length; j++)
            if (IB_MENU_TREE[i].l2[j].id === id) return iaLabel(IB_MENU_TREE[i].l2[j]);
        }
      } catch (e) {}
      return '';
    };
    try {
      const nodes = win.querySelectorAll('.ib-panel-row, [data-settings-title]');
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        try {
          if (n.closest && n.closest('[data-ib-tree-search], .settings-search-results, ' +
              '.settings-search-result-section, .settings-search-empty, ' +
              '#ib-unified-results')) continue;
        } catch (e) {}
        try { if (!n.classList.contains('ib-panel-row') && !n.hasAttribute('data-settings-title')) continue; } catch (e) {}
        try { if (n.closest && n.closest('.ib-tree-native-hidden, [hidden]')) continue; } catch (e) {}
        try {
          const cs0 = getComputedStyle(n);
          if (cs0 && (cs0.display === 'none' || cs0.visibility === 'hidden')) continue;
        } catch (e) {}
        let loc = null;
        try {
          const secEl = n.closest('[data-ib-tree-sec]');
          if (secEl) loc = LOC[secEl.getAttribute('data-ib-tree-sec')];
        } catch (e) {}
        if (!loc) {
          try {
            const card0 = n.closest('.ib-panel-card, .b-settings-item-group, section');
            const tt0 = card0 && card0.querySelector('.ib-card-title, .group-title, h2');
            const tx = String(tt0 && tt0.textContent || '').trim();
            if (tx) Object.keys(LOC).forEach(function (k) {
              if (!loc && t(k) === tx) loc = LOC[k];
            });
          } catch (e) {}
        }
        if (!loc) {
          try {
            loc = {
              top: (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.top) || 'general',
              l2: (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.l2) || 'ibMenu_vip',
              sec: 'sec_all'
            };
          } catch (e) { loc = { top: 'general', l2: 'ibMenu_vip', sec: 'sec_all' }; }
        }
        let text = '';
        try {
          const t1 = n.querySelector('.lab .n, .settings-item-title, .n');
          text = String((t1 && t1.textContent) || n.getAttribute('data-settings-title') || '').trim();
        } catch (e) {}
        if (!text || (window.IB_B413 && window.IB_B413.hiddenRow(n, text))) continue;
        let desc = '';
        try { const d1 = n.querySelector('.lab .d, .settings-item-desc, .d'); desc = String(d1 && d1.textContent || '').trim(); } catch (e) {}
        let card = null, sec = '';
        try { card = n.closest('.ib-panel-card, .b-settings-item-group, section'); } catch (e) {}
        try {
          const tt = card && card.querySelector('.ib-card-title, .group-title, h2');
          sec = String(tt && tt.textContent || '').trim();
        } catch (e) {}
        const key = text + '|' + sec + '|' + desc;
        if (seen[key]) continue; seen[key] = 1;
        out.push({ top:loc.top, l2:loc.l2, sec:loc.sec, kind:'row',
          text:text, rowText:text, secLabel:sec || labelOf(loc.l2),
          desc:desc, topLabel:labelOf(loc.top), l2Label:labelOf(loc.l2), alias:[] });
      }
    } catch (e) {}
    
    return out;
  }
  const IB_NAV_SEARCH_STATE = { hits:0, last:'', installed:false, renders:0 };
  try { window.__IB_IA_SEARCH__ = IB_NAV_SEARCH_STATE; } catch (e) {}
  try {
    window.__IB_IA_DIAG__ = {
      tops: IB_NAV_TOPS, l2: IB_NAV_L2S, index: iaBuildSearchIndex().length,
      dupBlocks: 0, dupNative: 0,
/* 三级项命名与图标优先规则 */
      l3: Object.keys(IB_NAV_SEARCH_ALIASES).length, stageA: true, stageB: true,
      l2Sidebar: true, nativeUI: true,
      searchTop: true, names: 'v2', icons: 'native-only'
    };
  } catch (e) {}
  function iaSearchGoto(win, input, h) {
/* 退出原生搜索：清 input 并派 input 事件让 Vue 的 isSearching 翻回 false */
    try { input.value = ''; input.dispatchEvent(new Event('input', { bubbles:true })); } catch (e) {}
    try {
      Array.prototype.forEach.call(win.querySelectorAll('[data-ib-tree-search]'), n => n.remove());
      const empty = win.querySelector('.settings-search-empty');
      if (empty && empty.style) empty.style.removeProperty('display');
    } catch (e) {}
    setTimeout(function () {
      try { activateIA(h.top, h.l2); } catch (e) {}
      try { syncIACrumb(h.topLabel || '', h.l2Label || ''); } catch (e) {}
      if (!h.sec) return;
      setTimeout(function () {
        try {
          const content = settingsContent(win);
          let target = content.querySelector('[data-ib-tree-sec="' + h.sec + '"]');
          if (!target && h.rowText) {
            const rows = content.querySelectorAll('.ib-panel-row');
            for (let i = 0; i < rows.length; i++) {
              const n = rows[i].querySelector('.lab .n');
              if (n && String(n.textContent || '').trim() === h.rowText) { target = rows[i]; break; }
            }
          }
          if (!target) {
            const nodes = content.querySelectorAll(
              '.ib-sec-title, summary, .group-title, .b-settings-item .settings-item-title, h3, h4');
            for (let i = 0; i < nodes.length; i++) {
              if (String(nodes[i].textContent || '').indexOf(h.text) >= 0) { target = nodes[i]; break; }
            }
          }
          if (!target) return;
          try { target.scrollIntoView({ block:'center', behavior:'smooth' }); } catch (e) {}
          try {
            target.classList.add('ib-tree-flash');
            setTimeout(function () { target.classList.remove('ib-tree-flash'); }, 1700);
          } catch (e) {}
        } catch (e) {}
      }, 260);
    }, 70);
  }
  function installIASearchBridge(win) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!win) return false;
    let input = null;
    try {
      const u = window.__IB_SEARCH_INPUT__;
      if (u && u.isConnected && win.contains(u) &&
          u.getAttribute('data-ib-search-dup') !== '1') input = u;
    } catch (e) {}
    if (!input) {
      try {
        input = win.querySelector(
          '.settings-header input[type="search"]:not([data-ib-search-dup]), ' +
          '.settings-search input[type="search"]:not([data-ib-search-dup])');
      } catch (e) {}
    }
    if (!input) {
      const list = win.querySelectorAll('input[type="search"]');
      for (let i = 0; i < list.length; i++) {
        const n = list[i];
        try { if (n.getAttribute('data-ib-search-dup') === '1') continue; } catch (e) {}
        try { if (n.closest && n.closest('.ib-host')) continue; } catch (e) {}
        try { if (n.classList && n.classList.contains('ib-panel-search')) continue; } catch (e) {}
        input = n; break;
      }
    }
    if (!input) return false;                 /* Vue 晚渲染 → 由 ensureInjected 重试 */
    if (win.__bpIASearchBound) return true;
    win.__bpIASearchBound = true;
    IB_NAV_SEARCH_STATE.installed = true;
    try {
      UI.search = input;
      if (!input.__ibiliQueryBound) {
        input.__ibiliQueryBound = true;
        ibBindSearchSubmit(input, function (q) {
          try { query = String(q || '').toLowerCase(); renderBody(); } catch (e) {}
        });
      }
    } catch (e) {}
    try {
      IB_NAV_SEARCH_STATE.nativeInput = !input.closest('.ib-host') &&
                                    !input.classList.contains('ib-panel-search');
    } catch (e) { IB_NAV_SEARCH_STATE.nativeInput = true; }
    let rendering = false;
    const clearOurs = function () {
      try {
        Array.prototype.forEach.call(win.querySelectorAll('[data-ib-tree-search]'), n => n.remove());
      } catch (e) {}
    };
    const ibiliUnifiedChrome = function (q) {
      const content = settingsContent(win);
      const host = content.querySelector('.ib-host') || win.querySelector('.ib-host');
      const saved = win.__ibiliSearchSaved || (win.__ibiliSearchSaved = []);
      function force(node, props) {
        if (!node) return;
        let touched = false;
        props.forEach(function (p) {
          let cur = '', pri = '';
          try { cur = node.style.getPropertyValue(p[0]);
                pri = node.style.getPropertyPriority(p[0]); } catch (e) { return; }
          if (cur === p[1] && pri === 'important') return;
          if (!node.__ibiliForced) {
            try { node.__ibiliSavedStyle = node.getAttribute('style') || ''; } catch (e) {}
            node.__ibiliForced = '1';
            saved.push(node);
          }
          try { node.style.setProperty(p[0], p[1], 'important'); touched = true; } catch (e) {}
        });
        return touched;
      }
      function restore() {
        saved.forEach(function (n) {
          try {
            if (n.__ibiliSavedStyle) n.setAttribute('style', n.__ibiliSavedStyle);
            else n.removeAttribute('style');
          } catch (e) {}
          try { delete n.__ibiliForced; } catch (e) {}
        });
        saved.length = 0;
        try {
          const d0 = content.querySelector('#ib-unified-results');
          if (d0) d0.remove();
        } catch (e) {}
        try { window.__IB_SEARCH_DOCK__ = null; } catch (e) {}
      }
      if (!q) { restore(); return null; }
      if (host) force(host, [['display', 'none']]);
      const allDocks = Array.prototype.slice.call(
        win.querySelectorAll('.settings-search-results'));
      let dock = null, best = -1, ours = false;
      allDocks.forEach(function (d) {
        let score = 0;
        try {
          score = d.querySelectorAll(
            '.settings-search-match, .b-settings-item, .ia-search-item').length;
        } catch (e) {}
        if (score > best) { best = score; dock = d; }
        let n = d, guard = 0;
        while (n && guard++ < 8) {
          force(n, [['display', n === d ? 'flex' : 'block'],
                    ['visibility', 'visible'], ['opacity', '1']]);
          if (n === content || !n.parentElement) break;
          n = n.parentElement;
          if (n === content) break;
        }
        try {
          d.style.setProperty('flex-direction', 'column', 'important');
          d.style.setProperty('gap', 'var(--ib-space-6, 1.5rem)', 'important');
        } catch (e) {}
      });
      if (!dock) {
        dock = content.querySelector('#ib-unified-results');
        if (!dock) {
          dock = document.createElement('div');
          dock.id = 'ib-unified-results';
          dock.className = 'settings-search-results';
          dock.setAttribute('data-ib-tree-search-dock', '1');
          const bar = content.querySelector(':scope > .ib-tree-bar');
          if (bar && bar.nextSibling) content.insertBefore(dock, bar.nextSibling);
          else content.appendChild(dock);
        }
        ours = true;
        force(dock, [['display', 'flex'], ['visibility', 'visible'], ['opacity', '1']]);
        try { dock.style.setProperty('flex-direction', 'column', 'important'); } catch (e) {}
      }
      try {
        const empty = win.querySelector('.settings-search-empty');
        if (empty && empty.style) empty.style.setProperty('display', 'none', 'important');
      } catch (e) {}
      try {
        window.__IB_SEARCH_DOCK__ = dock;
        window.__IB_P2E__ = window.__IB_P2E__ || {};
        window.__IB_P2E__.dockOurs = ours;
        window.__IB_P2E__.forcedNodes = saved.length;
      } catch (e) {}
      return dock;
    };
    const render = function () {
      if (rendering) return;
      rendering = true;
      try {
        const q = String(input.value || '').trim();
        clearOurs();
        const dock = ibiliUnifiedChrome(q);
        IB_NAV_SEARCH_STATE.last = q;
        if (!q) { IB_NAV_SEARCH_STATE.hits = 0; return; }
        const ql = q.toLowerCase();
        let rowIdx = [];
        try { rowIdx = iaBuildRowIndex(); } catch (e) {}
        try { rowIdx = rowIdx.concat(iaBuildMenuRowIndex()); } catch (e) {}
        try { window.__IB_FULL_INDEX__ = rowIdx.slice(); } catch (e) {}
        IB_NAV_SEARCH_STATE.rows = rowIdx.length;
        const scored = [];
        const allIdx = iaBuildSearchIndex().concat(rowIdx, iaScanAllRows(win),
          (window.__IB_FULL_INDEX__ || []));
        const dedup = Object.create(null);
        allIdx.forEach(function (x) {
          const hay = [x.text, x.topLabel, x.l2Label, x.secLabel || '',
                       x.desc || '', (x.alias || []).join(' ')]
                      .filter(Boolean).join(' ').toLowerCase();
          const dk = x.text + '|' + (x.secLabel || '') + '|' + (x.desc || '');
          if (dedup[dk]) return; dedup[dk] = 1;   
          if (hay.indexOf(ql) < 0) return;
          const tt = String(x.text || '').toLowerCase();
          let sc = (tt === ql) ? 100 : (tt.indexOf(ql) === 0) ? 80 :
                   (tt.indexOf(ql) >= 0) ? 60 : 20;
          if (x.kind === 'row') sc -= 2;
          scored.push({ x:x, sc:sc });
        });
        scored.sort(function (a, b) { return b.sc - a.sc; });
        const uniq = [], useen = Object.create(null);
        scored.forEach(function (o) {
          const k = (o.x.text || '') + '|' + (o.x.secLabel || '') + '|' + (o.x.desc || '');
          if (useen[k]) return; useen[k] = 1; uniq.push(o);
        });
        scored.length = 0;
        uniq.forEach(function (o) { scored.push(o); });
        try { IB_NAV_SEARCH_STATE.indexed = allIdx.length; IB_NAV_SEARCH_STATE.allRows = iaScanAllRows(win).length; } catch (e) {}
        scored.sort(function (a, b) { return b.sc - a.sc; });
        const hits = scored.slice(0, 40).map(function (o) { return o.x; });
        IB_NAV_SEARCH_STATE.hits = hits.length;
        IB_NAV_SEARCH_STATE.renders++;
        if (!hits.length) {
          try {
            const empty0 = win.querySelector('.settings-search-empty');
            const nativeHit = dock && dock.querySelector(
              '.settings-search-match, .b-settings-item, .ia-search-item');
            if (empty0 && empty0.style) {
              if (nativeHit) empty0.style.setProperty('display', 'none', 'important');
              else empty0.style.removeProperty('display');
            }
          } catch (e) {}
          return;
        }
        const box = dock || win.querySelector('.settings-content') || win;
        const sec = document.createElement('section');
        sec.className = 'settings-search-result-section';
        sec.setAttribute('data-ib-tree-search', '1');
        const head = document.createElement('div');
        head.className = 'settings-search-result-source';
        head.textContent = t('ui_search_results');
        sec.appendChild(head);
        hits.forEach(function (h) {
          const item = document.createElement('div');
          item.className = 'b-settings-item settings-search-match ia-search-item' +
                           (h.kind === 'row' ? ' ia-search-row' : '');
          item.setAttribute('data-settings-title', h.text);
          if (h.rowText) item.setAttribute('data-ib-tree-row', h.rowText);
          const row = document.createElement('div');
          row.className = 'b-settings-item-row settings-item-content';
          const left = document.createElement('div'); left.className = 'left-content';
          const title = document.createElement('div');
          title.className = 'settings-item-title'; title.textContent = h.text;
          const desc = document.createElement('div');
          desc.className = 'settings-item-desc';
          desc.textContent = '设置 › ' + (h.topLabel || '') +
                             (h.l2Label ? ' › ' + h.l2Label : '') +
                             (h.kind === 'row' && h.secLabel
                               ? ' · ' + h.secLabel : '');
          left.appendChild(title); left.appendChild(desc);
          const right = document.createElement('div'); right.className = 'right-content';
          const go = document.createElement('button');
          go.type = 'button'; go.className = 'ia-search-go';
          go.textContent = '›';
          go.setAttribute('aria-label', h.text);
          row.appendChild(left); row.appendChild(right);
          right.appendChild(go); item.appendChild(row);
          const jump = function (ev) {
            try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
            iaSearchGoto(win, input, h);
          };
          item.addEventListener('click', jump, true);
          go.addEventListener('click', jump, true);
          sec.appendChild(item);
        });
        box.appendChild(sec);
/* 原生「没有找到」与我们的结果不能并存 */
        try {
          const empty = win.querySelector('.settings-search-empty');
          if (empty && empty.style) empty.style.setProperty('display','none','important');
        } catch (e) {}
      } finally { rendering = false; }
    };
    ibBindSearchSubmit(input, function (q) { try { render(q); } catch (e) {} });
/* Vue 重渲染会清空 .settings-search-results → 补回，且不自激 */
    try {
      const mo = new MutationObserver(function () {
        if (String(input.value || '').trim() && !win.querySelector('[data-ib-tree-search]')) render();
      });
      mo.observe(win.querySelector('.settings-content') || win,
                 { childList:true, subtree:true });
    } catch (e) {}
    render();
    return true;
  }

  function iaForceBarVisible() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return false;
      const bar = settingsContent(win).querySelector(':scope > .ib-tree-bar') ||
                  win.querySelector('.ib-tree-bar');
      if (!bar) return false;
      if (bar.__ibiliBarForced === '1') return true;
      [['display', 'flex'], ['visibility', 'visible'], ['opacity', '1'],
       ['flex-direction', 'column'], ['flex-wrap', 'nowrap'],
       ['z-index', '6'], ['pointer-events', 'auto']].forEach(function (p) {
        try { bar.style.setProperty(p[0], p[1], 'important'); } catch (e) {}
      });
      try { if (bar.hasAttribute('hidden')) bar.removeAttribute('hidden'); } catch (e) {}
      try { if (bar.hasAttribute('aria-hidden')) bar.removeAttribute('aria-hidden'); } catch (e) {}
      
      try { if (bar.classList.contains('ib-hidden')) bar.classList.remove('ib-hidden'); } catch (e) {}
      bar.__ibiliBarForced = '1';
      try {
        window.__IB_P2D__ = window.__IB_P2D__ || {};
        window.__IB_P2D__.barForced = (window.__IB_P2D__.barForced || 0) + 1;
      } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  const IB_NAV_L2_ICONS = [
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M10 9l5 3-5 3z"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h7"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M9 18h6"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4m0-12.8-1.4 1.4m-10 10-1.4 1.4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3l2.4 5.4L20 9l-4 3.9.9 5.6-4.9-2.7-4.9 2.7.9-5.6L4 9l5.6-.6z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z"/><path d="M9 9h6v6H9z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L21 21"/></svg>'
  ];
/* 每个设置项独立成组，沿用站点分组样式。 */
  function ibMenuDecorateGroups() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      var win = findWin(); if (!win) return 0;
      var content = settingsContent(win); if (!content) return 0;
      var hit = iaFindL2(IB_NAV_STATE.l2);
      if (!hit || !hit.node.blocks) return 0;
      var blocks = hit.node.blocks, n = 0;
      var cards = content.querySelectorAll('.ib-panel-card:not([data-ib-tree-l3])');
      for (var i = 0; i < cards.length; i++) {
        var b = blocks[i] || blocks[blocks.length - 1];
        var sk = b[2], name = ibMenuSec(sk), card = cards[i];
        var prev = card.previousElementSibling;
        if (prev && prev.classList && prev.classList.contains('ib-tree-b-l3')) {
          prev.textContent = name;
        } else {
          var ttl = document.createElement('h2');
          ttl.className = 'group-title ib-tree-b-l3';
          ttl.setAttribute('data-ib-tree-l3', sk);
          ttl.textContent = name;
          if (card.parentElement) card.parentElement.insertBefore(ttl, card);
        }
        card.setAttribute('data-ib-tree-l3', sk);
        n++;
      }
      try { window.__IB_MENU_DIAG__ && (window.__IB_MENU_DIAG__.l3 = n); } catch (e) {}
      return n;
    } catch (e) { return 0; }
  }
  function ibMenuProtoLi(win, bar) {
    try {
      if (bar && bar.__v3Proto) return bar.__v3Proto.cloneNode(true);
      var u = findMenuList(win);
      var li = u && (iaNativeLis(u)[0] || u.querySelector('li[data-ib-tree-top]'));
      if (!li) return null;
      var c = li.cloneNode(true);
      c.classList.remove('ib-tree-native-hidden');
      c.removeAttribute('data-ib-native-hidden');
      c.removeAttribute('data-ib-tree-top');
      c.removeAttribute('aria-current');
      c.style.removeProperty('display');
      return c;
    } catch (e) { return null; }
  }
  function renderIABar() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return;
      const content = settingsContent(win);
      let bar = content.querySelector(':scope > .ib-tree-bar');
      if (!bar) {
        bar = document.createElement('aside');
        bar.className = 'settings-primary-navigation ib-tree-bar ib-tree-b-bar';
        bar.setAttribute('data-ib-tree-bar', '1');
        const list = document.createElement('ul');
        list.className = 'settings-primary-navigation__list ib-tree-b-list';
        bar.appendChild(list);
/* 缓存原生 li 原型：真·复制粘贴图一那一列 */
        var pr = ibMenuProtoLi(win, null);
        if (pr) bar.__v3Proto = pr;
        const main0 = nativeMain(content);
        if (main0 && main0.parentElement === content) content.insertBefore(bar, main0);
        else content.appendChild(bar);
        bar.addEventListener('click', ev => {
          const b = ev.target && ev.target.closest ? ev.target.closest('[data-ib-tree-l2]') : null;
          if (!b) return;
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          activateIA(null, b.getAttribute('data-ib-tree-l2'));
        }, true);
      }
      const top = IB_MENU_TREE.filter(t => t.id === IB_NAV_STATE.top)[0] || IB_MENU_TREE[0];
      const sig = 'v3|' + top.id + '|' + IB_NAV_STATE.l2 + '|' + String(lang || '');
      const list = bar.querySelector('.ib-tree-b-list') || bar;
      if (bar.__bpIASig === sig) { iaForceBarVisible(); return; }
      bar.__bpIASig = sig;
      list.textContent = '';
/* 图一顶部的分组标题（「顶档」那一类），文字用一级新名 */
      const cap = document.createElement('div');
      cap.className = 'ib-tree-b-caption';
      cap.textContent = iaLabel(top);
      list.appendChild(cap);
      const proto = ibMenuProtoLi(win, bar);
      top.l2.forEach((n, ix) => {
        const on = IB_NAV_STATE.l2 === n.id;
        if (!proto) {
          const li = h('li', 'settings-primary-navigation__item');
          li.setAttribute('data-ib-tree-l2', n.id);
          const b = h('button', 'settings-primary-navigation__item' +
            (on ? ' menu-item-activated' : ''));
          b.type = 'button'; b.setAttribute('data-ib-tree-l2', n.id);
          b.appendChild(h('span', '', iaLabel(n)));
          const dd = h('span', 'ib-tree-desc', ibMenuDesc(n.id));
          b.appendChild(dd);
          const ico = h('span', 'ib-tree-l2-ico');
          ico.innerHTML = ibMenuIconSvg(n.glyph || 'settings');
          b.insertBefore(ico, b.firstChild);
          li.appendChild(b); list.appendChild(li); return;
        }
        const li = proto.cloneNode(true);
        li.setAttribute('data-ib-tree-l2', n.id);
        li.classList.remove('menu-item-activated','ib-tree-on');
        if (on) li.classList.add('menu-item-activated');
        li.classList.add('ib-tree-l2');   /* 保留旧 API：搜索/验证/索引仍认它 */
        li.style.setProperty('display','list-item','important');
        const btn = li.querySelector('button.settings-primary-navigation__item') ||
                    li.querySelector('button, a');
        if (btn) {
          btn.setAttribute('data-ib-tree-l2', n.id);
          const ds = Array.prototype.filter.call(btn.children,
            x => String(x.tagName).toLowerCase() === 'div');
/* 图标 div 原样保留；只改最后一个文字 div */
          const tx = ds[ds.length - 1];
          if (tx) {
            tx.style.removeProperty('display');
            const sp = tx.querySelector('span') || tx;
            sp.textContent = iaLabel(n);
            sp.style.removeProperty('display');
            try {
              const old = tx.querySelector('.ib-tree-desc');
              if (old) old.remove();
              const ds = document.createElement('span');
              ds.className = 'ib-tree-desc';
              ds.textContent = ibMenuDesc(n.id);
              tx.appendChild(ds);
            } catch (e) {}
          }
          try {
            const icd = ds[0];
            if (icd) { icd.innerHTML = ibMenuIconSvg(n.glyph || 'settings');
                       icd.classList.add('ib-tree-l2-ico'); }
          } catch (e) {}
        }
        list.appendChild(li);
      });
      iaForceBarVisible();
      try { window.__IB_MENU_STATE__ && (window.__IB_MENU_STATE__.bars =
        (window.__IB_MENU_STATE__.bars || 0) + 1); } catch (e) {}
    } catch (e) {}
  }
  function ibMenuFinderCss() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    var css = '.ib-settings-finder,.ib-settings-finder{display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;justify-content:center!important;min-height:62vh!important;' +
      'gap:18px!important;padding:24px!important;box-sizing:border-box!important;}' +
      '.ib-settings-finder-box,.ib-settings-finder-box{width:min(520px,84%)!important;display:flex!important;' +
      'align-items:center!important;justify-content:center!important;}' +
      '.ib-settings-finder-input,.ib-settings-finder-input{width:100%!important;height:44px!important;' +
      'border-radius:22px!important;border:1px solid var(--ib-border-color,rgba(128,128,128,.3))!important;' +
      'background:var(--ib-fill-2,rgba(128,128,128,.12))!important;' +
      'color:var(--ib-text-1,#18191c)!important;text-align:center!important;' +
      'font-size:16px!important;outline:none!important;padding:0 18px!important;}' +
      '.ib-settings-finder-results-results,.ib-settings-finder{width:min(720px,90%)!important;max-height:42vh!important;' +
      'overflow-y:auto!important;}' +
      '.ib-settings-finder-results .settings-search-result-section{margin-bottom:10px!important;}' +
      '.ib-tree-a-group-title{font-size:15px!important;font-weight:600!important;' +
      'margin:14px 0 8px!important;color:var(--ib-text-1,#18191c)!important;}' +
      '.ib-tree-a-generated{display:inline-flex!important;align-items:center!important;' +
      'justify-content:center!important;color:currentColor!important;}' +
      '.ib-tree-bar.ib-tree-b-bar{position:absolute!important;left:0!important;' +
      'top:0!important;bottom:0!important;width:190px!important;' +
      'display:block!important;padding:12px 8px!important;margin:0!important;' +
      'box-sizing:border-box!important;overflow-y:auto!important;' +
      'overflow-x:hidden!important;z-index:6!important;background:transparent!important;' +
      'border:0!important;backdrop-filter:none!important;' +
      '-webkit-backdrop-filter:none!important;}' +
      '.ib-tree-b-list{display:flex!important;flex-direction:column!important;' +
      'gap:2px!important;width:100%!important;padding:0!important;margin:0!important;' +
      'list-style:none!important;transform:none!important;}' +
      '.ib-tree-b-list > li{display:list-item!important;width:100%!important;' +
      'flex:0 0 auto!important;}' +
      '.ib-tree-b-list > li > button{width:100%!important;}' +
      '.ib-tree-b-list > li > button > div:last-child{display:block!important;' +
      'visibility:visible!important;}' +
      '.ib-tree-b-caption{font-size:12px!important;opacity:.72!important;' +
      'padding:8px 12px 10px!important;white-space:nowrap!important;}' +
      '.ib-tree-b-l3{display:block!important;font-size:15px!important;' +
      'font-weight:600!important;margin:14px 0 8px!important;}' +
/* 右侧内容让出二级侧边栏的宽度（图一比例） */
      '.settings-content > main, .settings-content > .ib-host{' +
      'margin-left:200px!important;}' +
      '.ib-tree-native-hidden,[data-ib-native-hidden="1"]{' +
      'display:none!important;}' +
      '.ib-settings-finder{display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;justify-content:center!important;' +
      'min-height:56vh!important;gap:16px!important;padding:24px!important;' +
      'margin-left:200px!important;box-sizing:border-box!important;' +
      'visibility:visible!important;opacity:1!important;}' +
      '.ib-settings-finder-box{width:min(520px,84%)!important;' +
      'display:flex!important;justify-content:center!important;}' +
      '.ib-settings-finder-input{width:100%!important;height:44px!important;' +
      'border-radius:22px!important;text-align:center!important;' +
      'font-size:16px!important;padding:0 18px!important;}' +
      '.ib-settings-finder-results{width:min(720px,90%)!important;' +
      'max-height:40vh!important;overflow-y:auto!important;}';
    var hosts = [document];
    try {
      var bw = document.getElementById('ib');
      if (bw && bw.shadowRoot) hosts.push(bw.shadowRoot);
    } catch (e) {}
    hosts.forEach(function (r) {
      try {
        if (r.querySelector && r.querySelector('#ib-tree-a-css')) return;
        var st = document.createElement('style');
        st.id = 'ib-tree-a-css'; st.textContent = css;
        (r.head || r.documentElement || r).appendChild(st);
      } catch (e) {}
    });
  }
  function ibMenuFinderRows(win) {
    var out = [], seen = Object.create(null);
    var add = function (o) {
      var k = (o.text || '') + '|' + (o.l3 || '');
      if (seen[k]) return; seen[k] = 1; out.push(o);
    };
    try { iaBuildSearchIndex().forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    try { iaBuildRowIndex().forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    try { iaScanAllRows(win).forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    return out;
  }
  function ibMenuShowFinder() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try { ibMenuFinderCss(); } catch (e) {}
    var win = findWin(); if (!win) return;
    var content = settingsContent(win); if (!content) return;
    var main = nativeMain(content);
    if (main) try { main.style.setProperty('visibility','hidden','important'); } catch (e) {}
    var old = content.querySelector('.ib-settings-finder');
    if (old) old.remove();
    var wrap = h('div', 'ib-settings-finder');
    wrap.setAttribute('data-ib-tree-finder', '1');
    wrap.style.setProperty('display','flex','important');
    wrap.style.setProperty('visibility','visible','important');
    wrap.style.setProperty('opacity','1','important');
    var box = h('div', 'ib-settings-finder-box settings-search');
    var inp = document.createElement('input');
    inp.type = 'search'; inp.className = 'ib-settings-finder-input';
    inp.placeholder = ibMenuName('__finderHint') || '搜索全部设置…';
    inp.setAttribute('aria-label', ibMenuName('__search__') || '查找设置');
    box.appendChild(inp);
    var res = h('div', 'settings-search-results ib-settings-finder-results');
    res.setAttribute('data-ib-tree-search', '1');
    wrap.appendChild(box); wrap.appendChild(res);
    content.appendChild(wrap);
    var rows = ibMenuFinderRows(win);
    var render = function (q) {
      res.textContent = '';
      var s = String(q || '').trim().toLowerCase();
      if (!s) return;
      var hits = rows.filter(function (r) {
        return String(r.text || '').toLowerCase().indexOf(s) >= 0 ||
               String(ibMenuSec(r.l3) || '').toLowerCase().indexOf(s) >= 0 ||
               String(r.topLabel || '').toLowerCase().indexOf(s) >= 0 ||
               String(r.l2Label || '').toLowerCase().indexOf(s) >= 0;
      }).slice(0, 60);
      if (!hits.length) {
        var em = h('div', 'settings-search-empty', ibMenuName('__finderEmpty') || '没有找到相关设置');
        res.appendChild(em); return;
      }
      hits.forEach(function (x) {
        var sec = h('div', 'settings-search-result-section ib-tree-a-hit');
        sec.setAttribute('data-ib-tree-search', '1');
        var a = h('button', 'settings-search-match');
        a.type = 'button';
        a.textContent = (x.topLabel ? x.topLabel + ' › ' : '') +
          (x.l2Label ? x.l2Label + ' › ' : '') + (ibMenuSec(x.l3) || '') + ' · ' + x.text;
        a.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          IB_NAV_STATE.v2Search = false;
          try { activateIA(x.top, x.l2); } catch (e) {}
          setTimeout(function () {
            try { ibMenuDecorateGroups(); } catch (e) {}
            var c = settingsContent(win);
            var g = c && c.querySelector('[data-ib-tree-l3="' + String(x.l3 || '') + '"]');
            if (g && g.scrollIntoView) try { g.scrollIntoView({ block:'center' }); } catch (e) {}
          }, 120);
        }, true);
        sec.appendChild(a); res.appendChild(sec);
      });
    };
    ibBindSearchSubmit(inp, function (q) { try { render(q); } catch (e) {} });
    try { inp.focus(); } catch (e) {}
    try { window.__IB_MENU_DIAG__ && (window.__IB_MENU_DIAG__.finder = true); } catch (e) {}
    try { window.__IB_MENU_STATE__ && (window.__IB_MENU_STATE__.finder = true); } catch (e) {}
  }
  function activateIA(topId, l2Id) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
/* 点「查找设置」显示居中搜索框。 */
    if (topId === '__search__' && !l2Id) {
      IB_NAV_STATE.v2Search = true;
      try { ibMenuShowFinder(); syncIAActive(); } catch (e) {}
      try { syncIACrumb(ibMenuName('__search__'), '', ''); } catch (e) {}
      return;
    }
    if (IB_NAV_STATE.v2Search) {
      IB_NAV_STATE.v2Search = false;
      try {
        var fw = findWin(), fc = settingsContent(fw);
        var f = fc && fc.querySelector('.ib-settings-finder');
        if (f) f.remove();
        var fm = fc && nativeMain(fc);
        if (fm) fm.style.removeProperty('visibility');
/* 二级栏常驻，无需恢复显示。 */
      } catch (e) {}
    }
    let hit = l2Id ? iaFindL2(l2Id) : null;
    if (!hit && topId) {
      const t = IB_MENU_TREE.filter(x => x.id === topId)[0];
      if (t) hit = { top:t, node:t.l2[0] };
    }
    if (!hit) return;
    IB_NAV_STATE.top = hit.top.id; IB_NAV_STATE.l2 = hit.node.id;
    renderIABar(); syncIAActive();
    try {
      const tl = iaLabel(hit.top), nl = iaLabel(hit.node);
      const l3 = hit.node.blocks && hit.node.blocks.length
        ? ibMenuSec(hit.node.blocks[0][2]) : '';
      if (hit.node.native != null) {
/* P2-E：Vue 会在切页后再改一次面包屑，两拍覆盖才稳 */
        setTimeout(function () { try { syncIACrumb(tl, nl, l3); } catch (e) {} }, 90);
        setTimeout(function () { try { syncIACrumb(tl, nl, l3); } catch (e) {} }, 320);
      } else {
        try { syncIACrumb(tl, nl, l3); } catch (e) {}
      }
    } catch (e) {}
    try {
      window.__IB_P2D__ = window.__IB_P2D__ || {};
      window.__IB_P2D__.crumbSyncs = (window.__IB_P2D__.crumbSyncs || 0) + 1;
    } catch (e) {}
    if (hit.node.native != null) {
      try { showNative(); } catch (e) {}
      const win = findWin(); const ul = findMenuList(win);
      if (ul) {
        const lis = iaNativeLis(ul);
        const li = lis[hit.node.native];
        const btn = li && (li.querySelector('button') || li.querySelector('a'));
        if (btn) { try { btn.click(); } catch (e) {} }
      }
      setTimeout(() => { try { syncNativeMerge(); } catch (e) {} }, 60);
    } else if (hit.node.blocks) {
      MENU_BY_ID[hit.node.id] = { id:hit.node.id, label:iaLabel(hit.node), blocks:hit.node.blocks };
      try { showCat(hit.node.id); } catch (e) {}
    }
  }
  function renderUnifiedIA(win, ul) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!ul) return;
    const sig = '4.3.1.0|' + String(lang || '') + '|' + IB_NAV_TOPS + '|' + IB_NAV_L2S;
    if (ul.__bpIASig === sig) { renderIABar(); syncIAActive(); return; }
    const natives = iaNativeLis(ul);
    const proto = Array.prototype.filter.call(natives, n =>
      !!n.querySelector('button.settings-primary-navigation__item'))[0];
    if (!proto) return;   /* 结构不符：安静退出，绝不造第三套皮 */
    Array.prototype.slice.call(ul.querySelectorAll(
      'li[data-ib-tree-top], li[data-ib-cat], li[data-ib-section]')).forEach(n => n.remove());
    iaExpandList(ul);
    iaInstallTapExpand(ul);
    IB_MENU_TREE.forEach(t => {
      let li;
      try { li = proto.cloneNode(true); } catch (e) { return; }
      li.setAttribute('data-ib-tree-top', t.id);
      li.removeAttribute('aria-current');
      li.classList.remove('ib-tree-native-hidden');
      li.removeAttribute('data-ib-native-hidden');
      li.style.setProperty('display','list-item','important');
      li.style.setProperty('width','100%','important');
      li.style.setProperty('flex','0 0 auto','important');
      const btn = li.querySelector('button.settings-primary-navigation__item');
      if (!btn) return;
      iaDressButton(btn, iaLabel(t), t.id, t.glyph, ibMenuDesc(t.id));
      ul.appendChild(li);
    });
/* clone 全部完成后，才隐藏原生 8 项（顺序关键，见上） */
    natives.forEach(n => { const at = n.getAttributeNames ? n.getAttributeNames() : [];
      if (at.some(a => a.indexOf('data-ib-addon-') === 0)) return;
      n.classList.add('ib-tree-native-hidden'); });
    ul.__bpIASig = sig;
    IB_MENU_TREE.forEach(t => t.l2.forEach(n => {
      if (n.blocks) MENU_BY_ID[n.id] = { id:n.id, label:iaLabel(n), blocks:n.blocks };
    }));
/* 一级新增「查找设置」入口。 */
    try {
/* 重绘前先清理，避免重复搜索框。 */
      Array.prototype.slice.call(ul.querySelectorAll(
        'li[data-ib-tree-top="__search__"]')).forEach(function (n) { n.remove(); });
      var sLi = proto.cloneNode(true);
      sLi.setAttribute('data-ib-tree-top', '__search__');
      sLi.removeAttribute('aria-current');
      sLi.classList.remove('ib-tree-native-hidden');
      sLi.removeAttribute('data-ib-native-hidden');
      sLi.style.setProperty('display','list-item','important');
      sLi.style.setProperty('width','100%','important');
      sLi.style.setProperty('flex','0 0 auto','important');
      var sBtn = sLi.querySelector('button.settings-primary-navigation__item');
      if (sBtn) {
        iaDressButton(sBtn, ibMenuName('__search__'), '__search__', 'search', ibMenuDesc('__search__'));
        ul.appendChild(sLi);
      }
    } catch (e) {}
    try { ibMenuEnsureIcons(ul); } catch (e) {}
    IB_NAV_STATE.top = IB_MENU_TREE[0].id; IB_NAV_STATE.l2 = IB_MENU_TREE[0].l2[0].id;
    iaApplyCollapse(ul, false);
    renderIABar(); syncIAActive();
  }

  function injectMenuItems(win, ul) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!ul) return;
    if (window.__IB_BRIDGE_INSTALLED__) {
      try { renderUnifiedIA(win, ul); } catch (e) {}
      return;
    }
    const nativeLis = Array.prototype.filter.call(ul.children, n =>
      String(n.tagName).toLowerCase() === 'li' && !n.hasAttribute('data-ib-cat'));
    if (!nativeLis.length) return;
    const proto = nativeLis[0];
    const sig = lang + '|' + MENU.length + '|' + nativeLis.length;
    const existing = ul.querySelectorAll('li[data-ib-cat]');
    if (existing.length === MENU.length && ul.__bpSig === sig) { syncMenuActive(ul); return; }
    Array.prototype.slice.call(existing).forEach(n => n.remove());
/* 取一个「当前可见」的原生图标 div 作为尺寸/排版参照 */
    const refIcon = Array.prototype.filter.call(proto.querySelectorAll('a > div'), d => {
      try { return getComputedStyle(d).display !== 'none'; } catch (e) { return true; }
    })[0] || proto.querySelector('a > div');
    const ref = proto.nextSibling;   /* 插在「常规」之后；关于仍留在最后 */
    MENU.forEach(m => {
      let li;
      try { li = proto.cloneNode(true); } catch (e) { return; }   /* 完整保留站点原生 li/a/div/span 结构 */
      li.setAttribute('data-ib-cat', m.id);
      const divs = li.querySelectorAll('a > div');
/* 站点原生每项两个图标 div：未激活(线) / 激活(填充)，靠 v-show 切 */
      if (divs.length >= 2) {
        applyIslandIcon(divs[0], m.cls, m.svg, refIcon);
        applyIslandIcon(divs[1], m.clsOn, m.svgOn, refIcon);
      } else if (divs.length === 1) {
        applyIslandIcon(divs[0], m.cls, m.svg, refIcon);
      } else {
        const d = h('div', m.cls);
        applyIslandIcon(d, m.cls, m.svg, refIcon);
        const aa = li.querySelector('a');
        if (aa) aa.insertBefore(d, aa.firstChild); else li.insertBefore(d, li.firstChild);
      }
/* 清掉克隆带来的 v-show 内联 display，激活态交给 syncMenuActive 统一管 */
      Array.prototype.forEach.call(divs, d => d.style.removeProperty('display'));
      const span = li.querySelector('span');
      if (span) span.textContent = t(m.label);
      const aa = li.querySelector('a');
      if (aa) {
        aa.classList.remove('menu-item-activated');
        aa.setAttribute('title',