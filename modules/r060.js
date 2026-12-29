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

  const ENG_VERSION = globalThis.__IB_VER__ || '4.3.8.0';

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
      expanded: true, cloned: true, build: '4.3.8.0',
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
        aa.setAttribute('title', t(m.label));
        aa.setAttribute('aria-label', t(m.label));
/* 不覆盖 width / min-width / background：沿用站点 hover 展开行为 */
      }
      if (ref && ref.isConnected) ul.insertBefore(li, ref);
      else ul.appendChild(li);
    });
    ul.__bpSig = sig;
    syncMenuActive(ul);
  }
  function applyIslandIcon(div, cls, svg, refIcon) {
    const keep = String(div.className || '').split(/\s+/)
      .filter(c => c && !/^i-[a-z0-9]+:/.test(c));
    keep.push(cls);
    keep.push('ib-island-icon');
    div.className = keep.join(' ');
    if (refIcon && refIcon.isConnected) {
      try {
        const cs = getComputedStyle(refIcon);
        ['width', 'height', 'fontSize', 'flexShrink', 'justifyContent', 'textAlign']
          .forEach(k => { const v = cs[k]; if (v) div.style[k] = v; });
      } catch (e) {}
    }
    const u = 'url("' + svg + '")';
    div.style.webkitMaskImage = u; div.style.maskImage = u;
    div.style.webkitMaskSize = 'contain'; div.style.maskSize = 'contain';
    div.style.webkitMaskRepeat = 'no-repeat'; div.style.maskRepeat = 'no-repeat';
    div.style.webkitMaskPosition = 'center'; div.style.maskPosition = 'center';
    div.style.backgroundColor = 'currentColor';
  }
/* 二级菜单预览：鼠标移入向右展开文字；触屏点一下整个岛展开，1 秒后自动收回 */
  function bindIslandPreview(ul) {
/*旧版这里被掏成两个空函数 + 内部标记一刀切 return，
   导致另一套 tree 的一级岛也完全不展开。补齐真实展开/收起行为。 */
    if (!ul) return;
    const box = (ul.closest && ul.closest('aside')) || ul.parentElement || ul;
    if (!box) return;
    if (box.__bpIslandBound) return;
    box.__bpIslandBound = true;
    const show = function () { try { iaApplyCollapse(ul, true); } catch (e) {} };
    const hide = function () { try { iaApplyCollapse(ul, false); } catch (e) {} };
    box.__bpIslandShow = show;
    box.__bpIslandHide = hide;
    box.addEventListener('mouseenter', show, true);
    box.addEventListener('mouseleave', hide, true);
    box.addEventListener('focusin', show, true);
    box.addEventListener('pointerdown', show, true);
    box.addEventListener('click', function () { show(); setTimeout(hide, 1200); }, true);
  }

  function syncMenuActive(ul) {
    try { syncTabs(); } catch (err) {}
    if (!ul) return;
    MENU.forEach(m => {
      const li = ul.querySelector('li[data-ib-cat="' + m.id + '"]');
      if (!li) return;
      const a = li.querySelector('button.settings-primary-navigation__item') || li.querySelector('a');
      const on = activeCat === m.id;
      if (a && a.classList.contains('menu-item-activated') !== on) a.classList.toggle('menu-item-activated', on);
      const divs = li.querySelectorAll('button > div, a > div');
      if (divs.length >= 2) {
        divs[0].style.display = on ? 'none' : '';   
        divs[1].style.display = on ? '' : 'none';   /* 填充，和站点激活态一致 */
      }
    });
  }
  function headerTitleEl(win) {
    const header = settingsContent(win).querySelector('header');
    if (!header) return null;
    return Array.prototype.slice.call(header.querySelectorAll('div'))
      .find(d => d.children.length === 0 && (d.textContent || '').trim()) || null;
  }
  function setHeaderTitle(win, text) {
    const el = headerTitleEl(win);
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('settings.headerTitle'); return; }
    if (el.__bpNativeTitle === undefined) el.__bpNativeTitle = el.textContent;
    el.textContent = text;
  }
  function restoreHeaderTitle(win) {
    const el = headerTitleEl(win);
    if (el && el.__bpNativeTitle !== undefined) el.textContent = el.__bpNativeTitle;
  }
  function hideBpeRoot(on) {
    try {
      const root = document.getElementById('ib-root');
      if (root) root.style.visibility = on ? 'hidden' : '';
    } catch (e) {}
  }

/* 进入某个单开分类：站点 main 让位，host 用同一套组件样式渲染内容 */
  function showCat(id) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!MENU_BY_ID[id]) return;
    activeCat = id;
    const win = findWin();
    if (!win) return;
    if (!win.classList.contains('ib-cat-on')) win.classList.add('ib-cat-on');
    win.setAttribute('data-ib-cat', id);
    injectCss();
    const content = settingsContent(win);
    const main = nativeMain(content);
    if (main && main.style.visibility) main.style.visibility = '';
    try {
      if (main) {
        main.setAttribute('data-ib-cat-hidden', '1');
        void 0;
      }
    } catch (e) {}
    if (!content.classList.contains('ib-cat-on')) content.classList.add('ib-cat-on');
    if (content.classList.contains('ib-about-mode')) content.classList.remove('ib-about-mode');
    if (UI.host) UI.host.classList.remove('ib-hidden');
    UI.active = true;
    window.__IB_SETTINGS_OPEN__ = true;
    setHeaderTitle(win, t(MENU_BY_ID[id].label));
    try { renderPanel(); } catch (e) {
      UI.lastRenderErr = 'renderPanel: ' + (e && e.message || e);
      try { renderFallback(); } catch (e2) {}
    }
    syncMenuActive(findMenuList(win));
    try { ibMenuDecorateGroups(); } catch (e) {}
    hideBpeRoot(true);
    try { UI.body.scrollTop = 0; } catch (e) {}
  }
/* 返回设置页时收起容器并补回区块。 */
  function showNative() {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    activeCat = null;
    UI.nativePage = currentNativePage();
    const win = findWin();
    if (!win) return;
    if (win.classList.contains('ib-cat-on')) win.classList.remove('ib-cat-on');
    win.removeAttribute('data-ib-cat');
    const content = settingsContent(win);
    const main = nativeMain(content);
    if (main && main.style.visibility) main.style.removeProperty('visibility');
    try { if (main) main.style.removeProperty('display'); } catch (e) {}
    try { if (main) main.removeAttribute('data-ib-cat-hidden'); } catch (e) {}
    if (content.classList.contains('ib-cat-on')) content.classList.remove('ib-cat-on');
    if (UI.host) UI.host.classList.add('ib-hidden');
    UI.active = false;
    window.__IB_SETTINGS_OPEN__ = false;
    restoreHeaderTitle(win);
    syncMenuActive(findMenuList(win));
    hideBpeRoot(true);
    try { syncNativeMerge(); } catch (e) {}
  }

  function isWinVisible(win) {
    try {
      if (!win || !win.isConnected) return false;
      const cs = getComputedStyle(win);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
/* Vue 可能把 v-show 放在更外层容器，向上查 4 层 */
      let up = win.parentElement;
      for (let i = 0; i < 4 && up; i++, up = up.parentElement) {
        const us = getComputedStyle(up);
        if (us.display === 'none' || us.visibility === 'hidden') return false;
      }
      return true;
    } catch (e) { return !!(win && win.isConnected); }
  }
  function clearCatState(win) {
    activeCat = null;
    UI.active = false;
    UI.nativePage = null;
    window.__IB_SETTINGS_OPEN__ = false;
    if (!win) return;
    try { win.classList.remove('ib-cat-on'); } catch (e) {}
    try { win.removeAttribute('data-ib-cat'); } catch (e) {}
    const c = settingsContent(win);
    if (!c) return;
    try { c.classList.remove('ib-cat-on', 'ib-about-mode'); } catch (e) {}
/* 只清我们自己打过标记的 main，绝不碰站点自己的 inline display */
    try {
      c.querySelectorAll('main[data-ib-cat-hidden]').forEach(m => {
        try { m.style.removeProperty('display'); } catch (e) {}
        try { m.style.removeProperty('visibility'); } catch (e) {}
        m.removeAttribute('data-ib-cat-hidden');
      });
    } catch (e) {}
    try {
      const m = nativeMain(c);
      if (m && m.style.getPropertyPriority('display') === 'important' &&
          m.style.getPropertyValue('display') === 'none') {
        m.style.removeProperty('display');
      }
      if (m && m.style.visibility) m.style.removeProperty('visibility');
    } catch (e) {}
    if (UI.host) UI.host.classList.add('ib-hidden');
  }
  function resetSettingsSession(win) {
    clearCatState(win);
    try {
      const ul = findMenuList(win);
      if (!ul || !ul.querySelector('li:not([data-ib-cat])')) restoreHeaderTitle(win);
    } catch (e) { try { restoreHeaderTitle(win); } catch (e2) {} }
  }
  function forceNativeGeneral(win) {
    try {
      const ul = findMenuList(win);
      if (!ul) return false;
      const lis = Array.prototype.filter.call(ul.children, n =>
        String(n.tagName).toLowerCase() === 'li' && !n.hasAttribute('data-ib-cat'));
      const first = lis[0];
      if (!first) return false;
      const act = ul.querySelector('li:not([data-ib-cat]) .menu-item-activated');
      if (act && act.closest('li') === first) return false;
      const a = first.querySelector('a') || first;
      try { a.click(); } catch (e) { return false; }
      return true;
    } catch (e) { return false; }
  }
/* 独立跟踪窗口显隐，不依赖 ensureInjected 的 400ms 节流。
     onAnyChange 每次都先跑它；observer 也补上 attributes 监听。 */
  function trackWindowVisibility() {
    let vis = false;
    try { const win = findWin(); vis = win ? isWinVisible(win) : false; } catch (e) {}
    const prev = UI.winVisible;
    if (vis !== prev) {
      const win = findWin();
      if (!vis) {
/* 关闭：立刻把 w 分类状态清干净，不等下次打开 */
        if (win) clearCatState(win);
      } else {
        const goGeneral = () => {
          try { if (activeCat === null && !UI.active) forceNativeGeneral(findWin()); } catch (e) {}
          try { ensureInjected(true); } catch (e) {}
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(goGeneral);
        else setTimeout(goGeneral, 0);
      }
      UI.winVisible = vis;
    }
    return vis;
  }
  function bindWindow(win) {
    if (!win) return false;
    const content = settingsContent(win);
    const visible = isWinVisible(win);
    const fresh = UI.win !== win || UI.content !== content;
    if (fresh) resetSettingsSession(win);
    UI.win = win; UI.content = content;
    if (!visible) return true;
    buildHost(content);
    const ul = findMenuList(win);
    if (ul) {
      injectMenuItems(win, ul);
      try { bindIslandPreview(ul); } catch (e) {}
      if (!ul.__bpBound) {
        ul.__bpBound = true;
        ul.addEventListener('click', (ev) => {
          const li = ev.target && ev.target.closest ? ev.target.closest('li') : null;
          if (!li) return;
          const iaTop = li.getAttribute('data-ib-tree-top');
          if (iaTop) {
            ev.preventDefault(); ev.stopPropagation();
            try { activateIA(iaTop, null); } catch (e) {}
            return;
          }
          const cat = li.getAttribute('data-ib-cat');
          if (cat) {
/* 我们的项不在 Vue 的 v-for 里，拦住点击自己处理 */
            ev.preventDefault(); ev.stopPropagation();
            showCat(cat);
          } else {
/* 站点原生项：收起我们的页，但不阻断 Vue 自己的 changeMenuItem */
            showNative();
          }
        }, true);
      }
    }
    injectCss();
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
    try { syncNativeMerge(); } catch (e) {}
    return true;
  }

  let lastEnsure = 0;
  function stripCantonese(win) {
    if (window.__IB_SETTINGS_INTERNAL__) return 0;
    let n = 0;
    try {
      const sels = win.querySelectorAll('option[value="jyut"], [value="jyut"], [data-value="jyut"]');
      Array.prototype.forEach.call(sels, function (x) {
        if (x.tagName === 'OPTION' || x.hasAttribute('value') || x.hasAttribute('data-value')) {
          try { x.remove(); n++; } catch (e) {}
        }
      });
      const all = win.querySelectorAll('button, label, li, .settings-item, [role="option"]');
      Array.prototype.forEach.call(all, function (x) {
        try {
          const tx = String(x.textContent || '').trim();
          if (/^(?:粤语|粵語|廣東話|广东话|Cantonese)$/.test(tx) && x.children.length < 3) {
            x.style.setProperty('display','none','important'); n++;
          }
        } catch (e) {}
      });
      const z = ibSettings();
      if (z && (z.language === 'jyut' || z.language === 'Cantonese')) {
        z.language = 'cmn-TW'; n++;
      }
    } catch (e) {}
    GEAR_STATE.cantoneseRemoved = (GEAR_STATE.cantoneseRemoved || 0) + n;
    return n;
  }
  function unifySettingsSearch(win) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!win) return null;
    var cand = [], seen = [];
    try {
      var list = win.querySelectorAll(
        'input[type="search"], .settings-header input, .settings-search input, ' +
        'input[placeholder*="搜索"], input[placeholder*="Search"]');
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        try {
          if (n.closest('.ib-host') || n.closest('#search-wrap') ||
              n.closest('.ib-float-') || n.closest('.top-bar-item-editor')) continue;
        } catch (e) {}
        if (seen.indexOf(n) >= 0) continue;
        seen.push(n);
        var cs = null; try { cs = getComputedStyle(n); } catch (e) {}
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) continue;
        cand.push(n);
      }
    } catch (e) {}
/* 评分：header 内优先 + 越宽越优先 + 越靠上越优先 */
    var keep = null, best = -1;
    cand.forEach(function (n) {
      var r = null; try { r = n.getBoundingClientRect(); } catch (e) {}
      var w = r ? r.width : 0, top = r ? r.top : 9999;
      var inHead = 0;
      try { inHead = n.closest('.settings-header, header') ? 1 : 0; } catch (e) {}
      var sc = inHead * 100000 + w * 10 - top;
      if (sc > best) { best = sc; keep = n; }
    });
    var dup = 0;
    cand.forEach(function (n) {
      if (n === keep) return;
      try { n.setAttribute('data-ib-search-dup', '1'); } catch (e) {}
      try { n.style.setProperty('display', 'none', 'important'); } catch (e) {}
      try {
        var wrap = n.closest('.settings-search, .ib-search-wrap');
        if (wrap && wrap !== (keep && keep.parentElement))
          wrap.style.setProperty('display', 'none', 'important');
      } catch (e) {}
      dup++;
    });
    if (keep) {
      try {
        keep.setAttribute('data-ib-search', '1');
        keep.style.removeProperty('display');
        if (!keep.__ibiliUnified) {
          keep.__ibiliUnified = true;
          /*提交式：敲字只留在框里，回车 / 点放大镜才真正检索。
             上一轮注释写了「统一提交式」，这里却留了 input + focus 实时重绘，
             等于只做了一半 —— 拼音被打断就是这一处。 */
          ibBindSearchSubmit(keep, function (q) {
            try { query = String(q || '').toLowerCase(); renderBody(); } catch (e) {}
          });
        }
      } catch (e) {}
      try { window.__IB_SEARCH_INPUT__ = keep; } catch (e) {}
    }
    var diag = { total: cand.length, kept: !!keep, dup: dup,
      width: keep ? Math.round(keep.getBoundingClientRect().width) : 0,
      placeholder: keep ? (keep.placeholder || '') : '' };
    
    
    return diag;
  }

/* 窗口重建后保持可见。 */
  try {
    setInterval(function () {
      try {
        if (document.hidden) return;
        const w = findWin();
        if (w) iaForceBarVisible();
      } catch (e) {}
    }, 2000);
  } catch (e) {}
  

  var IB_SETTINGS_CSS = [
    '[data-ib-settings-root="1"] > aside{display:none!important}',
    '[data-ib-settings-root="1"] .settings-content > header{display:none!important}',
    '[data-ib-settings-root="1"] .settings-content > main{display:none!important}',
    '[data-ib-settings-root="1"] .settings-content > .ib-host{display:none!important}',
    '[data-ib-settings-root="1"] .settings-content .ib-host,',
    '[data-ib-settings-root="1"] .settings-content [data-ib-lang-chips],',
    '[data-ib-settings-root="1"] .settings-content .ib-tree-bar,',
    '[data-ib-settings-root="1"] .settings-content .ib-tabs{display:none!important}',
    '#ib-settings-root{position:absolute;inset:0;z-index:6;display:flex;box-sizing:border-box;',
      'font-family:-apple-system,"SF Pro Text","PingFang SC",sans-serif;',
      'color:var(--ib-text-1,#18191c);overflow:hidden}',
/* 岛：高度由 top/bottom 钉死，绝不因展开变短；只过渡 width，不 scale、不 max-height */
    '.ibs-island{position:absolute;left:12px;top:12px;bottom:12px;width:64px;z-index:8;',
      'box-sizing:border-box;display:flex;flex-direction:column;gap:4px;padding:10px 8px;',
      'overflow:hidden;white-space:nowrap;border-radius:var(--ib-radius-2xl,28px);',
      'background:var(--ib-content-alt,rgba(38,40,48,.62));',
      '-webkit-backdrop-filter:blur(28px) saturate(180%);backdrop-filter:blur(28px) saturate(180%);',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.14));',
      'box-shadow:var(--ib-shadow-4,0 8px 32px rgba(0,0,0,.28)),',
      'var(--ib-shadow-edge-glow-2,inset 0 0 0 1px rgba(255,255,255,.06));',
      'transition:width .3s cubic-bezier(.22,.61,.36,1);pointer-events:auto}',
    '.ibs-island.ibs-open{width:206px}',
    '@media (hover:hover) and (pointer:fine){.ibs-island:hover{width:206px}' +
      '.ibs-island:hover .ibs-l1 span{opacity:1;transform:none}}',
    '.ibs-l1{display:flex;align-items:center;gap:12px;width:100%;height:44px;flex:0 0 44px;',
      'box-sizing:border-box;padding:0 10px;border:0;border-radius:14px;background:transparent;',
      'color:inherit;font:inherit;font-size:14px;text-align:left;cursor:pointer;',
      'transition:background-color .2s ease,color .2s ease}',
    '.ibs-l1:hover{background:var(--ib-fill-2,rgba(255,255,255,.08))}',
    '.ibs-l1.ibs-on{background:var(--ib-theme-color-auto,#00a1d6);',
      'color:var(--ib-text-auto,#fff)}',
    '.ibs-l1 svg{width:22px;height:22px;flex:0 0 22px;display:block}',
    '.ibs-l1 span{opacity:0;transform:translateX(-4px);transition:opacity .22s ease .04s,',
      'transform .22s ease .04s;overflow:hidden;text-overflow:ellipsis}',
    '.ibs-island.ibs-open .ibs-l1 span{opacity:1;transform:none}',
/* stage 左边距恒定，岛展开是浮层，不挤内容、不产生横向跳动 */
    '.ibs-stage{position:relative;flex:1;min-width:0;height:100%;margin-left:88px;',
      'margin-right:16px;display:flex;flex-direction:column;box-sizing:border-box;',
      'padding:18px 4px 24px 0;overflow:hidden}',
    '.ibs-crumb{display:flex;align-items:center;gap:8px;flex:0 0 auto;min-height:34px;',
      'font-size:13px;color:var(--ib-text-2,#8a8f99);margin-bottom:12px}',
    '.ibs-crumb strong{font-size:16px;font-weight:600;color:var(--ib-text-1,#18191c)}',
    '.ibs-body{display:flex;gap:18px;flex:1;min-height:0}',
    '.ibs-l2{width:172px;flex:0 0 172px;display:flex;flex-direction:column;gap:4px;',
      'overflow-y:auto;padding:8px;box-sizing:border-box;border-radius:18px;',
      'background:var(--ib-fill-1,rgba(255,255,255,.05));',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.10))}',
    '.ibs-l2b{display:flex;align-items:center;gap:8px;min-height:38px;padding:6px 10px;',
      'border:0;border-radius:12px;background:transparent;color:inherit;font:inherit;',
      'font-size:13px;text-align:left;cursor:pointer;transition:background-color .2s}',
    '.ibs-l2b:hover{background:var(--ib-fill-2,rgba(255,255,255,.08))}',
    '.ibs-l2b.ibs-on{background:var(--ib-theme-color-auto,#00a1d6);',
      'color:var(--ib-text-auto,#fff)}',
    '.ibs-l2b svg{width:16px;height:16px;flex:0 0 16px}',
    '.ibs-main{flex:1;min-width:0;overflow-y:auto;overflow-x:hidden;',
      'padding:2px 8px 40px 0;scrollbar-gutter:stable}',
    '.ibs-grp{margin-bottom:26px}',
    '.ibs-native .settings-section-heading,.ibs-native .settings-category-nav,',
    '.ibs-native .settings-category-layout > nav,.ibs-native h1,.ibs-native h2,',
    '.ibs-native .group-heading{display:none!important}',
    '.ibs-native .settings-category-layout{display:block!important;margin:0!important}',
    '.ibs-native .b-settings-item{margin-bottom:8px}',
/* 查找设置：唯一居中搜索框 */
    '.ibs-find{display:flex;flex-direction:column;align-items:center;justify-content:center;',
      'gap:14px;min-height:100%;box-sizing:border-box}',
    '.ibs-findbox{width:min(560px,90%);height:46px;display:flex;align-items:center;gap:10px;',
      'padding:0 16px;box-sizing:border-box;border-radius:16px;',
      'background:var(--ib-content-alt,rgba(38,40,48,.62));',
      '-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.14));color:inherit}',
    '.ibs-findbox input{flex:1;min-width:0;border:0;outline:0;background:transparent;',
      'color:inherit;font:inherit;font-size:15px;caret-color:var(--ib-theme-color,#00a1d6)}',
    '.ibs-hit{display:block;width:min(560px,90%);text-align:left;padding:12px 16px;',
      'margin-bottom:8px;border:0;border-radius:14px;cursor:pointer;font:inherit;',
      'background:var(--ib-fill-1,rgba(255,255,255,.05));color:inherit}',
    '.ibs-hit:hover{background:var(--ib-fill-2,rgba(255,255,255,.1))}',
    '.ibs-hit small{display:block;color:var(--ib-text-2,#8a8f99);font-size:11px;margin-top:3px}',
    '.ibs-empty{font-size:13px;color:var(--ib-text-2,#8a8f99)}',
/* 关于：内嵌字标与卡片布局 */
    '.ibs-about{display:flex;flex-direction:column;gap:16px;max-width:720px}',
    '.ibs-aboutlogo{width:100%;max-width:520px;height:auto;display:block!important;',
      'visibility:visible!important;opacity:1!important;background:transparent;',
      'border-radius:0;cursor:zoom-in}',
    '.ibs-card{padding:18px 20px;border-radius:18px;',
      'background:var(--ib-fill-1,rgba(255,255,255,.05));',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.08))}',
    '.ibs-card h3{margin:0 0 8px;font-size:15px;font-weight:600}',
    '.ibs-card p{margin:0;font-size:13px;line-height:1.65;color:var(--ib-text-2,#8a8f99)}',
      'align-items:center;gap:8px}',
      'visibility:visible!important;opacity:1!important;border-radius:12px;',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.10));',
      'background:#fff;cursor:zoom-in}',
    '.ibs-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.ibs-btn{padding:8px 14px;border:1px solid var(--ib-border-color,rgba(255,255,255,.14));',
      'border-radius:12px;background:var(--ib-fill-2,rgba(255,255,255,.08));color:inherit;',
      'font:inherit;font-size:13px;cursor:pointer}',
    '.settings-usage-guide{display:none!important;visibility:hidden!important;',
      'pointer-events:none!important}',
    '.ibs-guide{position:absolute;right:20px;bottom:18px;z-index:12;',
      'width:34px;height:34px;display:flex;align-items:center;justify-content:center;',
      'box-sizing:border-box;border-radius:12px;text-decoration:none;',
      'background:var(--ib-elevated-alt,rgba(38,40,48,.72));',
      '-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);',
      'border:1px solid var(--ib-border-color,rgba(255,255,255,.14));',
      'color:var(--ib-text-2,#8a8f99);',
      'box-shadow:var(--ib-shadow-2,0 4px 16px rgba(0,0,0,.22))}',
    '.ibs-guide:hover{color:var(--ib-theme-color,#00a1d6)}',
    '.ibs-guide svg{width:18px;height:18px}',
    '.ibs-rec{outline:2px solid var(--ib-theme-color,#00a1d6)!important;' +
      'outline-offset:2px!important;animation:ibsRecPulse .9s ease-in-out infinite}',
    '@keyframes ibsRecPulse{0%,100%{opacity:1}50%{opacity:.45}}',
/* iOS Safari sticky :hover：所有交互态只在真 hover 设备生效 */
    '@media (hover:none){.ibs-l1:hover{background:transparent}' +
      '.ibs-l1.ibs-on:hover{background:var(--ib-theme-color-auto,#00a1d6)}' +
      '.ibs-l2b:hover{background:transparent}' +
      '.ibs-l2b.ibs-on:hover{background:var(--ib-theme-color-auto,#00a1d6)}' +
      '.ibs-hit:hover{background:var(--ib-fill-1,rgba(255,255,255,.05))}' +
      '.ibs-guide:hover{color:var(--ib-text-2,#8a8f99)}}',
    '@media (max-width:760px){.ibs-stage{margin-left:80px}.ibs-l2{width:140px;flex-basis:140px}}'
  ].join('\n');

/* 8 枚一级图标：全部自己写的内联线性 SVG，不依赖任何图标资源表 */
  var IB_SETTINGS_SVG = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    general:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
    playback:'<circle cx="12" cy="12" r="9"/><path d="M10 8.2l6 3.8-6 3.8z"/>',
    pages:  '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>',
    looks:  '<path d="M4 20l4.5-1 9.2-9.2a2.1 2.1 0 0 0-3-3L5.5 16z"/><path d="M14 6.5l3 3"/>',
    interact:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M10 10h1M14 10h1M18 10h1M7 14h10"/>',
    content:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    about:  '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/>'
  };
  function ibSetIcon(k, sz) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    if (sz) { s.setAttribute('width', sz); s.setAttribute('height', sz); }
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = IB_SETTINGS_SVG[k] || IB_SETTINGS_SVG.general;
    return s;
  }
/* 一级固定顺序：搜索最顶、关于最底 */
  var IB_SETTINGS_TOPS = [
    { id: '__search__', icon: 'search',   key: 'ibSet_search' },
    { id: 'general',    icon: 'general',  key: 'ibSet_general' },
    { id: 'playback',   icon: 'playback', key: 'ibSet_playback' },
    { id: 'pages',      icon: 'pages',    key: 'ibSet_pages' },
    { id: 'looks',      icon: 'looks',    key: 'ibSet_looks' },
    { id: 'interact',   icon: 'interact', key: 'ibSet_interact' },
    { id: 'content',    icon: 'content',  key: 'ibSet_content' },
    { id: 'about',      icon: 'about',    key: 'ibSet_about' }
  ];
  var IB_TEXT_SETTINGS = window.__IB_REG__("IB_TEXT_SETTINGS", {"zh-CN":{"ibSet_settings":"设置","ibSet_search":"查找设置","ibSet_general":"基础配置","ibSet_playback":"播放体验","ibSet_pages":"页面布局","ibSet_looks":"视觉外观","ibSet_interact":"交互操作","ibSet_content":"内容治理","ibSet_about":"关于信息","ibSet_help":"帮助与反馈","ibSet_lang":"Ibili 语言","ibSet_lang_desc":"切换 Ibili 界面语言","ibSet_loading":"该页由站点组件提供，正在加载…","ui_search_hint":"搜索全部设置","ibSet_search_empty":"输入关键词搜索全部设置","ibSet_no_hit":"没有找到相关设置","ibSet_about_title":"关于 Ibili","ibSet_bili_space":"B 站空间","ibSet_support":"反馈与支持 · QQ 搜索 1134860332","ibSet_repo":"项目主页","ibSet_diag":"诊断与重置","ibSet_selftest":"总自检","ibSet_export":"导出设置","ibSet_import":"导入设置","ibSet_reset":"恢复默认","ibSet_onboarding":"首次引导","ibSet_replay":"重看问候语","ibSet_relang":"重选语言","ibSet_redonate":"再看打赏弹窗","ibSet_cancel_rec":"已取消录键","ui_empty":"此分类暂无可显示的设置","ibSet_brand_desc":"面向手机、平板与桌面浏览器的全设备增强套件：零导航页内搜索、35 档扩展倍速、触控手势、后台画中画、专注过滤与截帧下载；桌面浏览器也可安装扩展版。","ibSet_donate_desc":"个人维护不易，所有功能永久免费；如果帮到你，可以请作者喝杯咖啡。","ibSet_donate_title":"支持作者","ibSet_engpanel":"工程面板","ibSet_forcescript":"强制加载脚本","ibSet_forcedock":"强制加载 Dock","ibSet_clearcache":"清除缓存","ibMenu_ip":"IP 属地","pg_cardmenu":"更多菜单","sec_cardmenu":"更多菜单","cardmenu_title":"更多菜单","cardmenu_desc":"控制首页卡片三点按钮与大菜单的行为。改动即时生效。","cardmenu_anchor":"菜单右下角对齐三点","cardmenu_anchor_d":"大菜单从三点向左上展开，右下角正好压住按钮。","cardmenu_anim":"左上展开动画","cardmenu_anim_d":"以三点为原点做缩放淡入，关闭时使用系统减弱动效偏好。","cardmenu_showbtn":"显示三点按钮","cardmenu_showbtn_d":"关闭后首页卡片不再显示三点，其余两个按钮保留。","cardmenu_hidecustom":"隐藏菜单里的「自定义菜单」","cardmenu_hidecustom_d":"隐藏那个指向已替换设置页的遗留入口。"},"en":{"ibSet_settings":"Settings","ibSet_search":"Find a setting","ibSet_general":"General","ibSet_playback":"Playback","ibSet_pages":"Page layout","ibSet_looks":"Appearance","ibSet_interact":"Interaction","ibSet_content":"Content","ibSet_about":"About","ibSet_help":"Help & feedback","ibSet_lang":"Ibili language","ibSet_lang_desc":"Switch Ibili UI language","ibSet_loading":"Loading this page…","ui_search_hint":"Search all settings","ibSet_search_empty":"Type to search all settings","ibSet_no_hit":"No matching settings","ibSet_about_title":"About Ibili","ibSet_bili_space":"Bilibili space","ibSet_support":"Support · search QQ for 1134860332","ibSet_repo":"Project home","ibSet_diag":"Diagnostics & reset","ibSet_selftest":"Run full self-test","ibSet_export":"Export settings","ibSet_import":"Import settings","ibSet_reset":"Reset to defaults","ibSet_onboarding":"First-run guide","ibSet_replay":"Replay greeting","ibSet_relang":"Choose language again","ibSet_redonate":"Show donate popup again","ibSet_cancel_rec":"Key recording cancelled","ui_empty":"Nothing to show here","ibSet_brand_desc":"A Bilibili enhancement for every device — phones, tablets and desktop browsers: in-page search, 35 speed steps, touch gestures, background PiP, focus filters and frame capture. A dedicated desktop build is also available.","ibSet_donate_desc":"Indie-made and always free. If it helped you, you can buy the author a coffee.","ibSet_donate_title":"Support the author","ibSet_engpanel":"Engineer panel","ibSet_forcescript":"Force load script","ibSet_forcedock":"Force load Dock","ibSet_clearcache":"Clear cache","ibMenu_ip":"IP location","pg_cardmenu":"More menu","sec_cardmenu":"More menu","cardmenu_title":"More menu","cardmenu_desc":"Control the card more-button and the large menu. Changes apply instantly.","cardmenu_anchor":"Anchor to the button","cardmenu_anchor_d":"The menu opens up-left with its bottom-right corner on the more button.","cardmenu_anim":"Up-left expand animation","cardmenu_anim_d":"Scale and fade from the button; respects reduced-motion.","cardmenu_showbtn":"Show the more button","cardmenu_showbtn_d":"Hide the more button on home cards; the other two stay.","cardmenu_hidecustom":"Hide Customize menu entry","cardmenu_hidecustom_d":"Remove the legacy entry that points at a replaced settings page."}}, "dict");
  function settingsText(key, fallback) {
    try {
      var d = IB_TEXT_SETTINGS[lang] || {};
      if (d[key] != null) return d[key];
      var en = IB_TEXT_SETTINGS['en'] || {};
      if (en[key] != null) return en[key];
      var v = t(key);
      if (v && v !== key) return v;
    } catch (e) {}
    try {
      var zh = IB_TEXT_SETTINGS['zh-CN'] || {};
      if (zh[key] != null) return zh[key];
    } catch (e2) {}
    return fallback != null ? fallback : key;
  }
  var IB_GUIDE_URL = 'https://space.bilibili.com/589758859';
  var MENU_UI = { top: 'general', l2: null, q: '', ready: false,
             renders: 0, lastSig: '', lastNativeIdx: null, css: false,
             rec: null, l2Sig: '', crumbSig: '' };
/* 录键期间全局让行，由捕获监听统一处理。 */
  function settingsApi() { try { return window.__IB_UI_API__ || null; } catch (e) { return null; } }
  function settingsEngineer() { try { return window.__IB_ENGINEER__ || null; } catch (e) { return null; } }
  function settingsCall(obj, name) {
    try { if (obj && typeof obj[name] === 'function') return obj[name](); } catch (e) {}
    return null;
  }
  function ibSetRecStop() {
    try {
      if (MENU_UI.rec) {
        try { document.removeEventListener('keydown', MENU_UI.rec.onKey, true); } catch (e) {}
        if (MENU_UI.rec.kb && MENU_UI.rec.kb.isConnected) {
          MENU_UI.rec.kb.classList.remove('ibs-rec');
          MENU_UI.rec.kb.textContent = MENU_UI.rec.cur || '—';
        }
      }
    } catch (e) {}
    MENU_UI.rec = null;
    try { window.__IB_RECORDING__ = false; } catch (e) {}
  }
  function ibSetRecStart(kb, keyId, cur) {
    ibSetRecStop();
    try { window.__IB_RECORDING__ = true; } catch (e) {}
    kb.classList.add('ibs-rec');
    kb.textContent = '…';
    var rec = { kb: kb, cur: cur, onKey: null };
    rec.onKey = function (ev) {
      if (!kb.isConnected) { ibSetRecStop(); return; }
/* 录键期间屏蔽其它快捷键。 */
      try {
        ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation();
      } catch (e) {}
      if (ev.key === 'Escape') {
        kb.classList.remove('ibs-rec'); kb.textContent = cur || '—';
        ibSetRecStop();
        try { if (window.__IB_SUITE__ && window.__IB_SUITE__.toast)
          window.__IB_SUITE__.toast(settingsText('ibSet_cancel_rec')); } catch (e) {}
        return;
      }
      var name = '';
      try { name = keyName(ev); } catch (e) {}
      if (!name) return;   /* 纯修饰键继续等，不结束录制 */
      kb.classList.remove('ibs-rec');
      kb.textContent = name;
      ibSetRecStop();
      try { call('setKey', keyId, name); } catch (e) {}
      try { toastSaved(); } catch (e) {}
      try { ibSetRender(findWin(), true); } catch (e) {}
    };
    MENU_UI.rec = rec;
    document.addEventListener('keydown', rec.onKey, true);
  }

  function ibSetEl(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

/*设置面板 UI 统一化：跟随全局毛玻璃 + 一级岛展开修复 */
  /* IB_SETTINGS_CSS_4301 已删除：它用 !important 把 .ibs-island/.ibs-l2/.ibs-card
     强制成 --ib-fill-1 实色 + blur(20px) saturate(1.4)，既不受 enableFrostedGlass
     驱动，也不等于原生 saturate(180%)，正是「左侧不透明 / 直角深色框」的根因。 */
  /* 打包层 SettingsItem / SettingsItemGroup / RadioSwitch / BSlider 的 scoped CSS 子集：
     从 __IB_BUNDLED_STYLE_TEXT__ 精确提取（184 条规则），注入设置面板所在 document，
     让手写行与原生行由同一份 CSS、同一组 token 渲染，不再有第二套仿制样式。 */
  /* 全局通用层：打包层 22 个通用组件（Button/Radio/Select/Slider/Input/
     Dialog/Tooltip/ContextMenu/ConfirmDialogOverlay/SettingsToggleTag/
     SettingsItem 系列等）的 482 条原生 scoped CSS + 所需 UnoCSS 原子类。
     从 __IB_BUNDLED_STYLE_TEXT__ 精确提取，注入全部 hosts，手写层与原生层共用一套。 */
  /* 原生全局层：打包层 22 个通用组件 + SettingsOverlay 外壳(scope data-v-feaffc7c,
     41 条) 共 695 条原生规则与所需 UnoCSS 原子类，注入全部 hosts。
     手写层与原生层由同一份 CSS、同一组实时 --ib-* token 渲染。 */
  /* 原生全局层：22 个通用组件 + SettingsOverlay 外壳 + About / VersionReminder /
     SettingsSearchResults / ContextMenuPanel / ApiErrorDetailsDialog / SmoothLoading
     共 830 条原生规则与所需 UnoCSS 原子类，注入全部 hosts。 */
var IB_SETTINGS_CSS_4301 = [
  '.ibs-island,.ibs-card,.ibs-l2,.ibs-grp{',
  '  background:var(--ib-fill-1,rgba(131,131,145,.15))!important;',
  '  -webkit-backdrop-filter:var(--ib-filter-glass-blur-2,blur(20px)) saturate(1.4)!important;',
  '  backdrop-filter:var(--ib-filter-glass-blur-2,blur(20px)) saturate(1.4)!important;}',
  '.ibs-island:hover,.ibs-island:focus-within,.ibs-island.ibs-open{',
  '  width:206px!important;pointer-events:auto!important;z-index:30!important;}',
  '.ibs-island:hover .ibs-l1 span,.ibs-island:focus-within .ibs-l1 span,',
  '.ibs-island.ibs-open .ibs-l1 span{opacity:1!important;transform:none!important;}',
  '.ibs-l1 span{pointer-events:none!important;}'
].join('');

  var IB_NATIVE_FULL_CSS = ".api-error-note[data-v-656ab916]{margin:0 0 var(--ib-space-3);color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.api-error-note--permission[data-v-656ab916],.api-error-note--risk[data-v-656ab916]{padding:var(--ib-space-2) var(--ib-space-3);color:var(--ib-text-1);border-radius:var(--ib-interactive-radius)}.api-error-note--permission[data-v-656ab916]{background:var(--ib-error-color-20)}.api-error-note--risk[data-v-656ab916]{background:var(--ib-warning-color-20)}.api-error-report[data-v-656ab916]{box-sizing:border-box;max-height:min(56vh,520px);margin:0;padding:var(--ib-space-3);overflow:auto;overscroll-behavior:contain;color:var(--ib-text-1);background:var(--ib-fill-1);border-radius:var(--ib-interactive-radius);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.api-error-actions[data-v-656ab916]{display:flex;justify-content:flex-end;gap:var(--ib-space-2);margin-top:var(--ib-space-4)}.live[data-v-e7e7e1c8]{box-sizing:border-box;border-width:2px;border-color:var(--ib-theme-color-60);padding:2px}.article-card[data-v-b25bcbef]{background-color:var(--ib-elevated);transition:background-color var(--ib-duration-moderate) var(--ib-ease-standard),box-shadow var(--ib-duration-moderate) var(--ib-ease-standard),transform var(--ib-duration-moderate) var(--ib-ease-emphasized)}.article-card[data-v-b25bcbef]:hover{background-color:var(--ib-elevated-hover);transform:translateY(-2px);box-shadow:var(--ib-shadow-2)}.article-card__link[data-v-b25bcbef]{color:inherit;text-decoration:none}.bangumi-capsule[data-v-f252b231]{display:inline-flex;min-height:calc(var(--ib-line-height-control) + var(--ib-space-2));align-items:center;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.bangumi-rank[data-v-f252b231]{font-size:calc(var(--ib-font-size-data-emphasis) * 2.5);font-weight:var(--ib-font-weight-bold);line-height:1}.ib-title-auto[data-v-f252b231]{font-size:clamp(var(--ib-font-size-control),5cqw,var(--ib-font-size-heading));line-height:var(--ib-line-height-heading)}.bangumi-episode-buttons[data-v-a56779c2]{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ib-space-2);margin-top:var(--ib-space-3)}.episode-button[data-v-a56779c2]{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:32px;padding:0 var(--ib-space-3);border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1);color:var(--ib-text-1);text-decoration:none;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);border:1px solid transparent;transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),border-color var(--ib-duration-normal) var(--ib-ease-standard),color var(--ib-duration-normal) var(--ib-ease-standard)}.episode-button[data-v-a56779c2]:hover{background:var(--ib-fill-2)}.episode-button.disabled[data-v-a56779c2]{cursor:default;color:var(--ib-text-3)}.episode-ellipsis[data-v-a56779c2]{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;color:var(--ib-text-3);font-size:var(--ib-font-size-title)}.b-button[data-v-05a62db3]{--b-button-color: var(--ib-content-solid);--b-button-color-hover: var(--ib-content-solid-hover);--b-button-text-color: var(--ib-text-1);--b-button-radius: var(--ib-interactive-radius);--b-button-padding: var(--ib-space-3);--b-button-font-size: var(--ib-font-size-control);--b-button-font-weight: var(--ib-font-weight-semibold);--b-button-line-height: var(--ib-line-height-control);--b-button-icon-size: var(--ib-control-icon-size);--b-button-width: fit-content;--b-button-height: var(--ib-control-height);--b-button-border-width: 0px;--b-button-border-color: var(--ib-border-color);--b-button-shadow: none;--b-button-shadow-hover: var(--b-button-shadow);--b-button-shadow-active: var(--b-button-shadow);box-sizing:border-box;background-color:var(--b-button-color);border-radius:var(--b-button-radius);padding-left:var(--b-button-padding);padding-right:var(--b-button-padding);display:flex;align-items:center;gap:var(--ib-space-2);font-size:var(--b-button-font-size);height:var(--b-button-height);color:var(--b-button-text-color);line-height:var(--b-button-line-height);border-width:var(--b-button-border-width);border-color:var(--b-button-border-color);border-style:solid;--un-shadow:var(--b-button-shadow);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow);appearance:none;font-weight:var(--b-button-font-weight);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),box-shadow var(--ib-duration-fast) var(--ib-ease-standard),opacity var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-emphasized)}.b-button[data-v-05a62db3]:hover{background-color:var(--b-button-color-hover)}.b-button[data-v-05a62db3]:active{--un-scale-x:.95;--un-scale-y:.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.b-button[data-v-05a62db3]:hover{--un-shadow:var(--b-button-shadow-hover);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.b-button[data-v-05a62db3]:active{--un-shadow:var(--b-button-shadow-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.b-button[data-v-05a62db3]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:var(--ib-space-0-5)}.b-button[data-v-05a62db3]:disabled{cursor:not-allowed;opacity:.5}.b-button svg[data-v-05a62db3]{font-size:var(--b-button-icon-size)}.b-button--type-primary[data-v-05a62db3]{--b-button-color: var(--ib-theme-color);--b-button-color-hover: var(--ib-theme-color);--b-button-text-color: white}.b-button--type-secondary[data-v-05a62db3]{--b-button-color: var(--ib-fill-1);--b-button-color-hover: var(--ib-fill-2);--b-button-text-color: var(--ib-text-1)}.b-button--type-tertiary[data-v-05a62db3]{--b-button-color: transparent;--b-button-color-hover: var(--ib-fill-2);--b-button-text-color: var(--ib-text-1)}.b-button--type-error[data-v-05a62db3]{--b-button-color: var(--ib-error-color);--b-button-color-hover: var(--ib-error-color);--b-button-text-color: white}.b-button--size-small[data-v-05a62db3]{--b-button-padding: var(--ib-space-2);--b-button-font-size: var(--ib-font-size-caption);--b-button-line-height: var(--ib-line-height-caption);--b-button-icon-size: 14px;--b-button-height: 28px}.b-button--size-large[data-v-05a62db3]{--b-button-padding: var(--ib-space-4);--b-button-font-size: var(--ib-font-size-body);--b-button-line-height: var(--ib-line-height-body);--b-button-icon-size: var(--ib-control-icon-size);--b-button-height: 40px}.b-button--custom-color[data-v-05a62db3]:hover{opacity:.7}.b-button--strong[data-v-05a62db3]{--b-button-font-weight: var(--ib-font-weight-bold)}textarea[data-v-29754517]{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace}label[data-v-21355980]{--b-switch-width: 44px;--b-switch-height: 24px;--b-switch-border-width: 1px;--b-switch-edge-inset: 2px;--b-switch-thumb-size: 20px;position:relative}label.disabled[data-v-21355980]{cursor:not-allowed;opacity:.5}.radio-input[data-v-21355980]{position:absolute;z-index:1;inset:0;width:100%;height:100%;margin:0;cursor:inherit;opacity:0}.radio-switch[data-v-21355980]{position:relative;display:inline-block;box-sizing:border-box;width:var(--b-switch-width);height:var(--b-switch-height);flex:0 0 auto;background:var(--ib-fill-1);border:var(--b-switch-border-width) solid var(--ib-border-color);border-radius:var(--ib-badge-radius)}.radio-switch[data-v-21355980]:after{--b-switch-thumb-offset: 0px;--b-switch-thumb-scale: 1;position:absolute;top:50%;left:calc(var(--b-switch-edge-inset) - var(--b-switch-border-width));width:var(--b-switch-thumb-size);height:var(--b-switch-thumb-size);background:#fff;border-radius:var(--ib-badge-radius);content:\"\";transform:translate(var(--b-switch-thumb-offset),-50%) scale(var(--b-switch-thumb-scale))}input[type=checkbox]:focus-visible+.radio-switch[data-v-21355980]{outline:2px solid var(--ib-theme-color-40);outline-offset:var(--ib-space-0-5)}input[type=checkbox]:hover+.radio-switch[data-v-21355980]{background:var(--ib-fill-2)}input[type=checkbox]:disabled+.radio-switch[data-v-21355980]{background:var(--ib-fill-1)}input[type=checkbox]:active+.radio-switch[data-v-21355980]:after{--b-switch-thumb-scale: .9}input[type=checkbox]:checked+.radio-switch[data-v-21355980]{background:var(--ib-theme-color-60);border-color:var(--ib-theme-color)}input[type=checkbox]:checked:hover+.radio-switch[data-v-21355980]{background:var(--ib-theme-color-80);border-color:var(--ib-theme-color);box-shadow:0 0 6px 2px var(--ib-theme-color-40),inset 0 0 6px var(--ib-theme-color-30)}input[type=checkbox]+.radio-switch[data-v-21355980],input[type=checkbox]+.radio-switch[data-v-21355980]:after{transition:transform .25s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1)),background-color .25s ease,border-color .25s ease,box-shadow .25s ease}input[type=checkbox]:checked+.radio-switch[data-v-21355980]:after{--b-switch-thumb-offset: calc( var(--b-switch-width) - var(--b-switch-thumb-size) - var(--b-switch-edge-inset) - var(--b-switch-edge-inset) )}.ib-confirm-dialog[data-v-a74df2d3]{position:fixed;inset:0;z-index:var(--ib-z-confirm-dialog);pointer-events:auto}.ib-confirm-dialog__backdrop[data-v-a74df2d3]{position:absolute;inset:0;background:#0006}.ib-confirm-dialog__panel[data-v-a74df2d3]{position:absolute;top:50%;left:50%;display:flex;flex-direction:column;width:420px;max-width:calc(100vw - 32px);overflow:hidden;border:1px solid var(--ib-border-color);border-radius:var(--ib-modal-radius);box-shadow:var(--ib-shadow-4),var(--ib-shadow-edge-glow-2);transform:translate(-50%,-50%)}.ib-confirm-dialog__header[data-v-a74df2d3]{display:flex;gap:var(--ib-space-4);align-items:center;justify-content:space-between;min-height:70px;padding:0 var(--ib-space-8)}.ib-confirm-dialog__title[data-v-a74df2d3]{margin:0;font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.ib-confirm-dialog__close[data-v-a74df2d3]{display:flex;flex-shrink:0;align-items:center;justify-content:center;width:32px;height:32px;padding:0;appearance:none;color:inherit;cursor:pointer;background:var(--ib-elevated);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-2)}.ib-confirm-dialog__close[data-v-a74df2d3]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-30)}.ib-confirm-dialog__close[data-v-a74df2d3]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:var(--ib-space-0-5)}.ib-confirm-dialog__body[data-v-a74df2d3]{max-height:min(60vh,480px);padding:var(--ib-space-2) var(--ib-space-8) var(--ib-space-2);overflow-y:auto;overscroll-behavior:contain}.ib-confirm-dialog__message[data-v-a74df2d3]{margin:0;color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body);white-space:pre-line}.ib-confirm-dialog__fields[data-v-a74df2d3]{display:flex;flex-direction:column;gap:var(--ib-space-2);margin-top:var(--ib-space-4)}.ib-confirm-dialog__field[data-v-a74df2d3]{display:flex;min-height:48px;gap:var(--ib-space-4);align-items:center;justify-content:space-between;padding:var(--ib-space-2) var(--ib-space-3);background:var(--ib-fill-1);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius)}.ib-confirm-dialog__field-label[data-v-a74df2d3]{color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.ib-confirm-dialog__footer[data-v-a74df2d3]{display:flex;gap:var(--ib-space-2);justify-content:flex-end;padding:var(--ib-space-2) var(--ib-space-8) var(--ib-space-6)}.context-menu-container[data-v-da496ad6]{padding:var(--ib-context-menu-padding);border-radius:var(--ib-popover-radius)}.context-menu-container--cursor[data-v-da496ad6]{position:fixed;box-sizing:border-box;margin:0;width:max-content;min-width:min(220px,100vw - 16px);max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow-y:auto;overscroll-behavior:contain}.item-label[data-v-da496ad6]{flex:1;min-width:0;overflow-wrap:anywhere}.item-check[data-v-da496ad6]{width:var(--ib-control-icon-size);height:var(--ib-control-icon-size);flex:none;margin-left:var(--ib-space-2);color:var(--ib-theme-color)}.context-menu-list[data-v-da496ad6],.context-menu-list>li[data-v-da496ad6]{margin:0;padding:0;list-style:none}.context-menu-item[data-v-da496ad6]{display:flex;cursor:pointer;align-items:center;width:100%;min-height:32px;padding:var(--ib-space-2);border:0;border-radius:var(--ib-menu-item-radius);color:inherit;background:transparent;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);text-align:left;appearance:none}.context-menu-item[data-v-da496ad6]:hover,.context-menu-item.active[data-v-da496ad6]{background:var(--ib-fill-2)}.context-menu-item[data-v-da496ad6]:active{background:var(--ib-fill-3)}.context-menu-item[data-v-da496ad6]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:calc(var(--ib-space-0-5) * -1)}.context-menu-item.danger[data-v-da496ad6],.context-menu-item.danger .item-icon[data-v-da496ad6]{color:var(--ib-error-color)}.item-icon[data-v-da496ad6]{display:inline-block;color:var(--ib-text-color-2);width:var(--ib-control-icon-size);height:var(--ib-control-icon-size);flex:none;margin-right:var(--ib-space-2)}.dialog__panel[data-v-2b713760]{display:flex;flex-direction:column;box-sizing:border-box}.dialog__title[data-v-2b713760]{margin:0;font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.dialog__description[data-v-2b713760]{margin:var(--ib-space-0-5) 0 0;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-control)}.dialog__close[data-v-2b713760]{appearance:none;padding:0}.dialog__close[data-v-2b713760]:disabled{cursor:not-allowed;opacity:.5}.dialog__close[data-v-2b713760]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:var(--ib-space-0-5)}.moments-dialog-enter-active[data-v-2b713760],.moments-dialog-leave-active[data-v-2b713760]{transition:opacity .14s var(--ib-ease-standard, ease)}.moments-dialog-enter-from[data-v-2b713760],.moments-dialog-leave-to[data-v-2b713760]{opacity:0}.ib-local-icon[data-v-e2c05e96]{display:inline-block;flex:none;vertical-align:middle}.b-tooltip-wrapper[data-v-20b30d6c]{position:relative;display:flex;align-items:center}.b-tooltip-wrapper .b-tooltip[data-v-20b30d6c]{position:absolute;z-index:9999;padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-radius-half);pointer-events:none;opacity:0;white-space:nowrap;box-shadow:var(--ib-shadow-2);transition-duration:.3s;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control)}.b-tooltip-wrapper .b-tooltip--placement-right[data-v-20b30d6c]{left:calc(100% + .5em)}.b-tooltip-wrapper .b-tooltip--placement-left[data-v-20b30d6c]{right:calc(100% + .5em)}.b-tooltip-wrapper .b-tooltip--placement-top[data-v-20b30d6c]{top:-2.5em;left:50%;transform:translate(-50%)}.b-tooltip-wrapper .b-tooltip--placement-bottom[data-v-20b30d6c]{bottom:-2.5em;left:50%;transform:translate(-50%)}.b-tooltip-wrapper .b-tooltip--placement-bottom-left[data-v-20b30d6c]{bottom:-2.5em;left:calc(var(--ib-base-font-size) * -.5)}.b-tooltip-wrapper .b-tooltip--placement-bottom-right[data-v-20b30d6c]{bottom:-2.5em;right:calc(var(--ib-base-font-size) * -.5)}.b-tooltip-wrapper .b-tooltip--type-default[data-v-20b30d6c]{color:#fff;background-color:#000}.dark .b-tooltip-wrapper .b-tooltip--type-default[data-v-20b30d6c]{color:#000;background-color:#fff}.b-tooltip-wrapper .b-tooltip--type-dark[data-v-20b30d6c]{color:#fff;background-color:#000}.b-tooltip-wrapper .b-tooltip--type-white[data-v-20b30d6c]{color:#000;background-color:#fff}.b-tooltip-wrapper:hover .b-tooltip[data-v-20b30d6c]{opacity:1}.b-tooltip-floating[data-v-20b30d6c]{position:fixed;z-index:9999;padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-radius-half);pointer-events:none;white-space:nowrap;box-shadow:var(--ib-shadow-2);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control)}.b-tooltip-floating--type-default[data-v-20b30d6c]{color:#fff;background-color:#000}.dark .b-tooltip-floating--type-default[data-v-20b30d6c]{color:#000;background-color:#fff}.b-tooltip-floating--type-dark[data-v-20b30d6c]{color:#fff;background-color:#000}.b-tooltip-floating--type-white[data-v-20b30d6c]{color:#000;background-color:#fff}.b-tooltip-fade-enter-active[data-v-20b30d6c],.b-tooltip-fade-leave-active[data-v-20b30d6c]{transition:opacity var(--ib-duration-fast, .15s) ease}.b-tooltip-fade-enter-from[data-v-20b30d6c],.b-tooltip-fade-leave-to[data-v-20b30d6c]{opacity:0}@media (prefers-reduced-motion: reduce){.b-tooltip-fade-enter-active[data-v-20b30d6c],.b-tooltip-fade-leave-active[data-v-20b30d6c]{transition:none}}.dock-wrap--left[data-v-feec0878]{inset:0 auto 0 0;width:0}.dock-wrap--right[data-v-feec0878]{inset:0 var(--ib-page-scrollbar-gutter, 0px) 0 auto;width:0}.dock-wrap--bottom[data-v-feec0878]{inset:auto var(--ib-page-scrollbar-gutter, 0px) 0 0;height:0}.dock-wrap>.dock-edge[data-v-feec0878]{pointer-events:auto}.dock-edge-left[data-v-feec0878],.dock-edge-right[data-v-feec0878],.dock-edge-bottom[data-v-feec0878]{position:absolute;z-index:-1}.dock-edge-left[data-v-feec0878]{left:0;top:0;height:100%;width:var(--ib-edge-hit-area)}.dock-edge-left[data-v-feec0878]:hover{width:var(--ib-edge-hover-area)}.dock-edge-right[data-v-feec0878]{right:0;top:0;height:100%;width:var(--ib-edge-hit-area)}.dock-edge-right[data-v-feec0878]:hover{width:var(--ib-edge-hover-area)}.dock-edge-bottom[data-v-feec0878]{left:0;bottom:0;width:100%;height:var(--ib-edge-hit-area)}.dock-edge-bottom[data-v-feec0878]:hover{height:var(--ib-edge-hover-area)}.dock-content[data-v-feec0878]{position:absolute;display:flex;--un-scale-x:var(--scale);--un-scale-y:var(--scale);transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));align-items:center;justify-content:center;transition-property:opacity,transform;transition-duration:0ms;pointer-events:none}.dock-content[data-v-feec0878]>*{pointer-events:auto}.dock-content.ready[data-v-feec0878]{transition-duration:var(--ib-duration-moderate, .3s)}.dock-content[data-v-feec0878] .b-tooltip{transition-delay:0ms}.dock-content[data-v-feec0878] .b-tooltip-wrapper:hover .b-tooltip{transition-delay:var(--ib-duration-moderate, .3s)}.dock-content.left[data-v-feec0878]{left:calc(var(--ib-base-font-size) * .5)}.dock-content.left[data-v-feec0878]:after{right:-4px}.dock-content.left.hide[data-v-feec0878]:not(.hover){--un-translate-x:-100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.left.hide-inner:not(.hover) .dock-content-inner[data-v-feec0878]{--un-translate-x:-100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.left.half-hide[data-v-feec0878]:not(.hover){--un-translate-x:-50% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:.6!important}.dock-content.right[data-v-feec0878]{right:max(0px,var(--ib-space-2) - var(--ib-page-scrollbar-size, 0px))}.dock-content.right[data-v-feec0878]:after{left:-4px}.dock-content.right.hide[data-v-feec0878]:not(.hover){--un-translate-x:100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.right.hide-inner:not(.hover) .dock-content-inner[data-v-feec0878]{--un-translate-x:100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.right.half-hide[data-v-feec0878]:not(.hover){--un-translate-x:50% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:.6!important}.dock-content.bottom[data-v-feec0878]{top:unset;bottom:0}.dock-content.bottom.hide[data-v-feec0878]:not(.hover){--un-translate-y:100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.bottom.hide-inner:not(.hover) .dock-content-inner[data-v-feec0878]{--un-translate-y:100% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:0}.dock-content.bottom.half-hide[data-v-feec0878]:not(.hover){--un-translate-y:50% !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;opacity:.6!important}.dock-content.hide-inner:not(.hover) .dock-content-inner[data-v-feec0878]{pointer-events:none}.dock-content .divider[data-v-feec0878]{margin-top:calc(var(--ib-base-font-size) * .25);margin-bottom:calc(var(--ib-base-font-size) * .25);margin-left:calc(var(--ib-base-font-size) * .75);margin-right:calc(var(--ib-base-font-size) * .75);height:2px;border-radius:9999px;background-color:var(--ib-border-color)}.dock-content.bottom .divider[data-v-feec0878]{margin-top:calc(var(--ib-base-font-size) * .75);margin-bottom:calc(var(--ib-base-font-size) * .75);margin-left:calc(var(--ib-base-font-size) * .25);margin-right:calc(var(--ib-base-font-size) * .25);width:2px;height:auto}.dock-content .dock-content-inner[data-v-feec0878]{transition-duration:.3s;transition-timing-function:cubic-bezier(.4,0,.2,1);margin:calc(var(--ib-base-font-size) * .5);background-color:var(--ib-content-alt);padding:calc(var(--ib-base-font-size) * .5);display:flex;flex-shrink:0;flex-direction:column;gap:calc(var(--ib-base-font-size) * .5);border-width:1px;border-color:var(--ib-border-color);border-radius:9999px;box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-2);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1);transition:transform var(--ib-duration-moderate, .3s) ease-in-out,opacity var(--ib-duration-moderate, .3s) ease-in-out}.dark .dock-content .dock-content-inner[data-v-feec0878]{background-color:var(--ib-elevated)}.dock-content .dock-action-buttons[data-v-feec0878]{z-index:1}.dock-content.bottom .dock-content-inner[data-v-feec0878]{flex-direction:row}.dock-content .back-to-top-or-refresh-btn[data-v-feec0878]{transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));width:35px;height:35px;display:grid;place-items:center;--uno: \"filter-$ib-filter-glass-1\";background-color:var(--ib-elevated);border-width:1px;border-color:var(--ib-border-color);border-radius:9999px;--un-shadow:var(--ib-shadow-2);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1);transition:transform .3s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1)),background .3s ease,color .3s ease,box-shadow .3s ease,opacity .3s ease;box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-2)}@media (min-width: 1024px){.dock-content .back-to-top-or-refresh-btn[data-v-feec0878]{width:45px;height:45px}}.dock-content .back-to-top-or-refresh-btn[data-v-feec0878]:hover{background-color:var(--ib-content-hover)}.dock-content .back-to-top-or-refresh-btn[data-v-feec0878]:active{--un-scale-x:.9 !important;--un-scale-y:.9 !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important}.dock-content .back-to-top-or-refresh-btn[data-v-feec0878]:hover{--un-scale-x:1.1;--un-scale-y:1.1;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.dock-content .back-to-top-or-refresh-btn.active[data-v-feec0878]{background-color:var(--ib-theme-color-auto)!important;color:var(--ib-text-auto);--un-shadow:var(--shadow-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dark .dock-content .back-to-top-or-refresh-btn.active[data-v-feec0878]{--un-shadow:var(--shadow-dark);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dock-content .back-to-top-or-refresh-btn.active[data-v-feec0878]:active{--un-shadow:var(--shadow-active-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dark .dock-content .back-to-top-or-refresh-btn.active[data-v-feec0878]:active{--un-shadow:var(--shadow-dark-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dock-content .back-to-top-or-refresh-btn.inactive[data-v-feec0878]{opacity:.8;--un-shadow:0 0 var(--un-shadow-color, rgb(0 0 0 / 0)) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.dock-content .back-to-top-or-refresh-btn[data-v-feec0878] .ib-local-icon{display:block;width:18px;height:18px;vertical-align:middle}@media (min-width: 1024px){.dock-content .back-to-top-or-refresh-btn[data-v-feec0878] .ib-local-icon{width:22px;height:22px}}.dock-content.bottom .back-to-top-or-refresh-btn[data-v-feec0878]{bottom:unset;right:-35px}@media (min-width: 1024px){.dock-content.bottom .back-to-top-or-refresh-btn[data-v-feec0878]{right:-45px}}.dock-edit-utility-item[data-v-feec0878]{position:relative;flex:none}.dock-edit-utility-item--hidden[data-v-feec0878] .dock-item{opacity:.45}.dock-edit-action-items[data-v-feec0878]{position:absolute;z-index:10002;display:flex;gap:var(--ib-space-2)}.dock-edit-action-item[data-v-feec0878]{position:relative;flex:none}.dock-edit-action-item--hidden .back-to-top-or-refresh-btn[data-v-feec0878]{opacity:.45}.dock-edit-action-item__icon[data-v-feec0878]{position:absolute;flex:none}.dock-item[data-v-feec0878]{--shadow-dark: 0 4px 30px 4px rgba(255, 255, 255, .6);--shadow-active: 0 4px 30px var(--ib-theme-color-60);--shadow-dark-active: 0 4px 20px rgba(255, 255, 255, .8);--shadow-active-active: 0 4px 20px var(--ib-theme-color-80);transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));width:35px;line-height:35px;display:flex;align-items:center;justify-content:center;padding:0;position:relative;aspect-ratio:1/1;line-height:0;border-radius:9999px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;cursor:pointer;background-color:var(--ib-fill-alt);box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-1);transition:transform .3s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1)),background .3s ease,color .3s ease,box-shadow .3s ease,opacity .3s ease}@media (min-width: 1024px){.dock-item[data-v-feec0878]{width:45px}.dock-item[data-v-feec0878]{line-height:45px}}.dock-item[data-v-feec0878]:hover{background-color:var(--ib-fill-2)}.dock-item[data-v-feec0878]:active{--un-scale-x:.9 !important;--un-scale-y:.9 !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important}.dock-item[data-v-feec0878]:hover{--un-scale-x:1.1;--un-scale-y:1.1;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.dark .dock-item[data-v-feec0878]{background-color:var(--ib-fill-1)}.dark .dock-item[data-v-feec0878]:hover{background-color:var(--ib-fill-4)}.dock-item[data-v-feec0878]:hover{box-shadow:var(--ib-shadow-edge-glow-1),0 0 0 2px var(--ib-fill-2),var(--ib-shadow-2)}.dock-item.disable-glowing-effect[data-v-feec0878]{box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-1)!important}.dock-item.active[data-v-feec0878]{background-color:var(--ib-theme-color)!important;--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--shadow-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dark .dock-item.active[data-v-feec0878]{--un-shadow:var(--shadow-dark);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dark .dock-item.active[data-v-feec0878]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-text-opacity:1 !important;color:rgb(0 0 0 / var(--un-text-opacity))!important}.dock-item.active[data-v-feec0878]:active{--un-shadow:var(--shadow-active-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dark .dock-item.active[data-v-feec0878]:active{--un-shadow:var(--shadow-dark-active);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.dock-item.inactive[data-v-feec0878]{opacity:.8;--un-shadow:0 0 var(--un-shadow-color, rgb(0 0 0 / 0)) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.dock-item[data-v-feec0878] .ib-local-icon{display:block;width:18px;height:18px;vertical-align:middle}@media (min-width: 1024px){.dock-item[data-v-feec0878] .ib-local-icon{width:22px;height:22px}}.dock-item-icon-wrap[data-v-feec0878]{position:relative;display:grid;place-items:center}.dock-item-icon[data-v-feec0878]{position:relative;z-index:1}.dock-svg-icon[data-v-feec0878]{display:block;width:1.2em;height:1.2em;font-size:calc(var(--ib-base-font-size) * 1.25)}.dock-item:hover .dock-item-icon[data-v-feec0878],.dock-item:focus-visible .dock-item-icon[data-v-feec0878]{animation-duration:.4s;animation-timing-function:var(--ib-ease-standard, cubic-bezier(.22, .61, .36, 1))}.dock-icon-anim-home:hover .dock-item-icon[data-v-feec0878],.dock-icon-anim-home:focus-visible .dock-item-icon[data-v-feec0878]{animation-name:dock-icon-home-feec0878;animation-duration:.6s}.dock-icon-anim-search:hover .dock-item-icon[data-v-feec0878],.dock-icon-anim-search:focus-visible .dock-item-icon[data-v-feec0878]{animation-name:dock-icon-search-feec0878;animation-duration:.65s}.dock-icon-anim-anime:hover .dock-anime-wave[data-v-feec0878],.dock-icon-anim-anime:focus-visible .dock-anime-wave[data-v-feec0878]{animation:dock-anime-wave-feec0878 .8s var(--ib-ease-out) both}.dock-icon-anim-anime:hover .dock-anime-wave-2[data-v-feec0878],.dock-icon-anim-anime:focus-visible .dock-anime-wave-2[data-v-feec0878]{animation-delay:.12s}.dock-icon-anim-anime:hover .dock-anime-eyes[data-v-feec0878],.dock-icon-anim-anime:focus-visible .dock-anime-eyes[data-v-feec0878]{animation:dock-anime-eyes-blink-feec0878 .6s var(--ib-ease-out)}.dock-icon-anim-favorites:hover .dock-item-icon[data-v-feec0878],.dock-icon-anim-favorites:focus-visible .dock-item-icon[data-v-feec0878]{animation-name:dock-icon-favorites-feec0878;animation-duration:.55s}.dock-icon-anim-favorites:hover .dock-favorites-sparkle[data-v-feec0878],.dock-icon-anim-favorites:focus-visible .dock-favorites-sparkle[data-v-feec0878]{animation:dock-favorites-sparkle-feec0878 .7s var(--ib-ease-out)}.dock-icon-anim-history:hover .dock-clock-hand[data-v-feec0878],.dock-icon-anim-history:focus-visible .dock-clock-hand[data-v-feec0878]{animation:dock-icon-history-hand-feec0878 .65s var(--ib-ease-in-out)}.dock-icon-anim-watch-later:hover .dock-carplay-play[data-v-feec0878],.dock-icon-anim-watch-later:focus-visible .dock-carplay-play[data-v-feec0878]{animation:dock-icon-watch-later-play-feec0878 .5s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1))}.dock-icon-anim-moments:hover .dock-item-icon[data-v-feec0878],.dock-icon-anim-moments:focus-visible .dock-item-icon[data-v-feec0878]{animation-name:dock-icon-moments-feec0878;animation-duration:.65s;animation-timing-function:var(--ib-ease-in-out)}.dock-item.dock-icon-click-rebound .dock-item-icon[data-v-feec0878],.dock-item.dock-icon-click-rebound .dock-theme-icon[data-v-feec0878],.dock-edit-button.dock-icon-click-rebound .dock-edit-icon[data-v-feec0878]{animation:dock-icon-click-rebound-feec0878 .32s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1))!important}.dock-item.dock-icon-click-suppressed:not(.dock-icon-click-rebound) .dock-item-icon[data-v-feec0878],.dock-item.dock-icon-click-suppressed:not(.dock-icon-click-rebound) .dock-theme-icon[data-v-feec0878],.dock-edit-button.dock-icon-click-suppressed:not(.dock-icon-click-rebound) .dock-edit-icon[data-v-feec0878]{animation-name:none!important}.dock-item.dock-icon-click-suppressed .dock-anime-eyes[data-v-feec0878],.dock-item.dock-icon-click-suppressed .dock-anime-wave[data-v-feec0878],.dock-item.dock-icon-click-suppressed .dock-favorites-sparkle[data-v-feec0878],.dock-item.dock-icon-click-suppressed .dock-clock-hand[data-v-feec0878],.dock-item.dock-icon-click-suppressed .dock-carplay-play[data-v-feec0878]{animation-name:none!important}.dock-anime-signal[data-v-feec0878]{position:absolute;inset:-4px;z-index:2;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;pointer-events:none}.dock-anime-wave[data-v-feec0878]{opacity:0;transform-box:view-box;transform-origin:67.4% 22.4%}.dock-anime-eyes[data-v-feec0878]{transform-box:view-box;transform-origin:50% 52%}.dock-edit-button:hover .dock-edit-icon[data-v-feec0878],.dock-edit-button:focus-visible .dock-edit-icon[data-v-feec0878]{animation:dock-edit-icon-wiggle-feec0878 .52s var(--ib-ease-standard, cubic-bezier(.22, .61, .36, 1))}.back-to-top-or-refresh-btn.dock-action-pulse-refresh .dock-action-icon[data-v-feec0878]{animation:dock-action-refresh-feec0878 .6s var(--ib-ease-in-out)}.back-to-top-or-refresh-btn.dock-action-pulse-back-to-top .dock-action-icon[data-v-feec0878]{animation:dock-action-back-to-top-feec0878 .45s var(--ib-ease-out)}.back-to-top-or-refresh-btn.dock-action-pulse-history .dock-action-icon[data-v-feec0878]{animation:dock-action-history-feec0878 .52s var(--ib-ease-emphasized, cubic-bezier(.34, 1.3, .64, 1))}.dock-favorites-sparkle[data-v-feec0878]{position:absolute;top:-2px;right:-2px;z-index:2;width:7px;height:7px;background-color:currentColor;clip-path:polygon(50% 0%,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0% 50%,39% 39%);opacity:0;transform:scale(0) rotate(0);transform-origin:center}.dock-clock-hand[data-v-feec0878],.dock-carplay-play[data-v-feec0878]{transform-box:view-box}.dock-clock-hand[data-v-feec0878]{transform-origin:50% 50%}.dock-carplay-play[data-v-feec0878]{transform-origin:54% 50%}@media (prefers-reduced-motion: reduce){.dock-item:hover .dock-item-icon[data-v-feec0878],.dock-item:focus-visible .dock-item-icon[data-v-feec0878],.dock-item:hover .dock-clock-hand[data-v-feec0878],.dock-item:focus-visible .dock-clock-hand[data-v-feec0878],.dock-item:hover .dock-carplay-play[data-v-feec0878],.dock-item:focus-visible .dock-carplay-play[data-v-feec0878],.dock-item:hover .dock-anime-wave[data-v-feec0878],.dock-item:focus-visible .dock-anime-wave[data-v-feec0878],.dock-item:hover .dock-anime-eyes[data-v-feec0878],.dock-item:focus-visible .dock-anime-eyes[data-v-feec0878],.dock-item:hover .dock-favorites-sparkle[data-v-feec0878],.dock-item:focus-visible .dock-favorites-sparkle[data-v-feec0878],.dock-edit-button:hover .dock-edit-icon[data-v-feec0878],.dock-edit-button:focus-visible .dock-edit-icon[data-v-feec0878]{animation:none!important}.back-to-top-or-refresh-btn.dock-action-pulse-refresh .dock-action-icon[data-v-feec0878],.back-to-top-or-refresh-btn.dock-action-pulse-back-to-top .dock-action-icon[data-v-feec0878],.back-to-top-or-refresh-btn.dock-action-pulse-history .dock-action-icon[data-v-feec0878],.dock-item.dock-icon-click-rebound .dock-item-icon[data-v-feec0878],.dock-item.dock-icon-click-rebound .dock-theme-icon[data-v-feec0878],.dock-edit-button.dock-icon-click-rebound .dock-edit-icon[data-v-feec0878]{animation:none!important}}.dock-content.disable-icon-animation .dock-item:hover .dock-item-icon[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-item-icon[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:hover .dock-clock-hand[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-clock-hand[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:hover .dock-carplay-play[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-carplay-play[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:hover .dock-anime-wave[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-anime-wave[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:hover .dock-anime-eyes[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-anime-eyes[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:hover .dock-favorites-sparkle[data-v-feec0878],.dock-content.disable-icon-animation .dock-item:focus-visible .dock-favorites-sparkle[data-v-feec0878],.dock-content.disable-icon-animation .dock-edit-button:hover .dock-edit-icon[data-v-feec0878],.dock-content.disable-icon-animation .dock-edit-button:focus-visible .dock-edit-icon[data-v-feec0878]{animation:none!important}.firefox-scrollbar[data-v-d5e8cb4f]{position:absolute;top:2px;right:0;bottom:2px;z-index:1;width:12px;-webkit-user-select:none;user-select:none}.firefox-scrollbar__thumb[data-v-d5e8cb4f]{position:absolute;top:0;right:3px;width:6px;border-radius:var(--ib-radius-full);background-color:#78788c70;transition:width .15s ease,background-color .15s ease;will-change:transform}.firefox-scrollbar:hover .firefox-scrollbar__thumb[data-v-d5e8cb4f],.firefox-scrollbar--dragging .firefox-scrollbar__thumb[data-v-d5e8cb4f]{width:8px;background-color:#78788ca3}.header-filter[data-v-b1a2d693]{position:relative;flex-shrink:0}.header-filter__panel[data-v-b1a2d693]{position:absolute;top:calc(100% + var(--ib-space-2));z-index:10;overflow-y:auto;overscroll-behavior:contain;padding:var(--ib-space-4);transform-origin:top right}.header-filter__header[data-v-b1a2d693]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-2);margin-bottom:var(--ib-space-3)}.header-filter__title[data-v-b1a2d693]{font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.header-filter-section[data-v-b1a2d693-s]{display:flex;flex-direction:column;gap:var(--ib-space-3)}.header-filter-section+.header-filter-section[data-v-b1a2d693-s]{margin-top:var(--ib-space-3);padding-top:var(--ib-space-3);border-top:1px solid var(--ib-border-color)}.header-filter-item[data-v-b1a2d693-s]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.header-filter-switch[data-v-b1a2d693-s]{justify-content:space-between;width:100%;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.header-filter-caption[data-v-b1a2d693-s]{display:flex;align-items:center;gap:var(--ib-space-2);margin:0;color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.header-filter-link[data-v-b1a2d693-s]{padding:0;border:0;background:transparent;color:var(--ib-theme-color);font:inherit;font-size:var(--ib-font-size-caption);cursor:pointer}.header-filter-link[data-v-b1a2d693-s]:hover{text-decoration:underline}.scroll-mask[data-v-13f53252]{mask-image:linear-gradient(to right,transparent 0,black 40px,black calc(100% - 40px),transparent 100%);-webkit-mask-image:linear-gradient(to right,transparent 0,black 40px,black calc(100% - 40px),transparent 100%)}.iframe-drawer-panel[data-v-49f83767]{clip-path:inset(0 round var(--ib-radius) var(--ib-radius) 0 0)}.drawer-enter-active[data-v-49f83767],.drawer-leave-active[data-v-49f83767]{transition:transform .3s}.drawer-enter-from[data-v-49f83767],.drawer-leave-to[data-v-49f83767]{transform:translateY(100%)}.b-input[data-v-23ece461]{transition:border-color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard)}.prefix[data-v-23ece461],.suffix[data-v-23ece461]{display:flex;align-items:center}.b-input input[data-v-23ece461]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body)}.b-input input[data-v-23ece461]:focus-visible{outline:none}.b-input--small input[data-v-23ece461]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.image-transition[data-v-61386f19]{position:relative;z-index:1;transition:opacity .28s ease-out}.image-transition--instant[data-v-61386f19]{transition:none}@media (prefers-reduced-motion: reduce){.image-transition[data-v-61386f19]{transition:none}}.b-list.highlight-first[data-v-1f69e617] .b-list-item:first-child{background-color:var(--ib-fill-2)!important;font-weight:var(--ib-font-weight-bold)}.b-list.pin-top[data-v-1f69e617] .b-list-item:first-child{position:sticky;top:0;z-index:1}.b-list-item[data-v-d40a03c4]>*{display:flex;flex:1 1 0%;flex-shrink:0;align-items:center}.b-list-item+.b-list-item[data-v-d40a03c4]{margin-top:calc(var(--ib-base-font-size) * .25);border-color:var(--ib-border-color)}.mask-dismiss-btn[data-v-258133cf]{position:absolute;top:var(--ib-space-2);right:var(--ib-space-2);display:grid;place-items:center;width:var(--ib-space-6);height:var(--ib-space-6);padding:0;border:0;border-radius:var(--ib-radius-full);background:#ffffff2e;color:#fff;font-size:var(--ib-font-size-control);cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.mask-dismiss-btn[data-v-258133cf]:hover{background:#ffffff52}.mask-dismiss-btn[data-v-258133cf]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:var(--ib-space-0-5)}.media-episode-select[data-v-cce577a0]{display:inline-block;margin-top:var(--ib-space-3)}.select-button[data-v-cce577a0]{min-height:var(--ib-control-height);border:1px solid transparent;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);-webkit-user-select:none;user-select:none}.select-button[data-v-cce577a0]:hover{background:var(--ib-fill-2)}.dropdown-item[data-v-cce577a0]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-3);color:var(--ib-text-1);text-decoration:none;font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.dropdown-item .episode-title[data-v-cce577a0]{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dropdown-item .episode-badge[data-v-cce577a0]{flex-shrink:0;padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-badge-radius);background:var(--ib-theme-color-20);color:var(--ib-theme-color);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-card__additional[data-v-a9e98e1f]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--ib-space-3);margin-top:var(--ib-space-4);padding:var(--ib-space-3) var(--ib-space-4);border-radius:var(--ib-interactive-radius);color:inherit;background:var(--ib-fill-1);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body);text-decoration:none;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__additional[data-v-a9e98e1f]:hover{background:var(--ib-fill-2)}.moment-card__additional--footer[data-v-a9e98e1f]{margin:0 var(--ib-space-4) var(--ib-space-3)}.moment-card__additional-main[data-v-a9e98e1f],.moment-card__additional-action[data-v-a9e98e1f]{position:relative;z-index:2}.moment-card__additional-main[data-v-a9e98e1f]{display:grid;min-width:0;grid-template-columns:40px minmax(0,1fr);align-items:center;gap:var(--ib-space-3);color:inherit;text-decoration:none}.moment-card__additional--no-cover .moment-card__additional-main[data-v-a9e98e1f]{grid-template-columns:minmax(0,1fr)}.moment-card__additional-main img[data-v-a9e98e1f]{width:40px;height:40px;border-radius:var(--ib-radius-md);object-fit:cover}.moment-card__additional-main>span[data-v-a9e98e1f]{display:flex;min-width:0;min-height:40px;flex-direction:column;justify-content:center}.moment-card__additional-main strong[data-v-a9e98e1f],.moment-card__additional-main small[data-v-a9e98e1f]{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moment-card__additional-main strong[data-v-a9e98e1f]{color:var(--ib-text-1);font-weight:var(--ib-font-weight-semibold)}.moment-card__additional-main small[data-v-a9e98e1f]{margin-top:var(--ib-space-1);color:var(--ib-text-2);font-size:var(--ib-font-size-caption)}.moment-card__additional-action[data-v-a9e98e1f]{display:inline-flex;min-width:48px;min-height:28px;align-items:center;justify-content:center;padding:var(--ib-space-1) var(--ib-space-3);border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-theme-color);background:transparent;box-sizing:border-box;cursor:pointer;font:inherit;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);text-decoration:none;white-space:nowrap;transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.moment-card__additional-action[data-v-a9e98e1f]:hover{background:var(--ib-theme-color-10)}.moment-card__additional--charge .moment-card__additional-action[data-v-a9e98e1f]{color:#fb7299}.moment-card__additional-action.is-reserved[data-v-a9e98e1f]{color:var(--ib-text-2);background:var(--ib-fill-2)}.moment-card__additional-action[data-v-a9e98e1f]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-card__additional-action.is-loading[data-v-a9e98e1f]{cursor:wait;opacity:.65}.moment-card__header[data-v-d78eb48e]{position:relative;display:flex;align-items:center;gap:var(--ib-space-3);padding:var(--ib-space-4)}.moment-card__permalink[data-v-d78eb48e]{position:absolute;inset:0;z-index:1;border-radius:inherit;color:inherit;text-decoration:none;cursor:pointer}.moment-card__author-link[data-v-d78eb48e],.moment-card__author-name[data-v-d78eb48e],.moment-card__text-link[data-v-d78eb48e]{position:relative;z-index:2}.moment-card__header-actions[data-v-d78eb48e]{position:relative;z-index:2;display:flex;flex:0 0 auto;align-items:center;gap:var(--ib-space-2)}.moment-card__text-link[data-v-d78eb48e]{color:inherit;text-decoration:none}.moment-card__avatar[data-v-d78eb48e]{width:36px;height:36px;border-radius:50%;object-fit:cover;background:var(--ib-fill-1)}.moment-card__identity[data-v-d78eb48e]{display:flex;min-width:0;flex:1 1 auto;flex-direction:column;gap:var(--ib-space-1)}.moment-card__identity strong[data-v-d78eb48e],.moment-card__identity small[data-v-d78eb48e],.moment-card__identity .moment-card__author-name[data-v-d78eb48e]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moment-card__author-link[data-v-d78eb48e]{display:block;flex:0 0 auto;border-radius:50%;line-height:0;text-decoration:none}.moment-card__author-link[data-v-d78eb48e]:focus-visible,.moment-card__author-name[data-v-d78eb48e]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-card__author-name[data-v-d78eb48e]{display:block;width:fit-content;max-width:100%;overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:inherit;text-decoration:none;text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__author-name[data-v-d78eb48e]:hover{color:var(--ib-theme-color)}.moment-card__identity strong[data-v-d78eb48e]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold)}.moment-card__identity small[data-v-d78eb48e]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption)}.video-watched-tag[data-v-69080690]{--watched-tag-scale: .75;display:inline-block;overflow:hidden;margin-right:var(--ib-space-1);padding:0 var(--ib-space-1);border:1px solid var(--ib-text-3);border-radius:var(--ib-radius-sm);color:var(--ib-text-2);background:var(--ib-fill-2);font-size:calc(var(--watched-tag-scale) * 1em);font-weight:var(--ib-font-weight-medium);line-height:calc(1em / var(--watched-tag-scale) - 2px);vertical-align:calc(-.12em / var(--watched-tag-scale));white-space:nowrap}.dark .video-watched-tag[data-v-69080690]{color:var(--ib-text-1)}.video-watched-tag--browsed[data-v-69080690],.dark .video-watched-tag--browsed[data-v-69080690]{border-color:var(--ib-border-color);color:var(--ib-text-3);background:var(--ib-fill-1)}.ib-watch-later-cover[data-v-b34207c7]{position:absolute;top:var(--ib-space-1);right:var(--ib-space-1);z-index:3}.ib-watch-later-cover__btn[data-v-b34207c7]{display:grid;width:32px;height:32px;padding:0;border:0;border-radius:var(--ib-interactive-radius);place-items:center;color:#fff;background:#0000009e;cursor:pointer;font-size:var(--ib-icon-size-md);line-height:1;opacity:0;transform:scale(.78);transition:opacity var(--ib-duration-normal) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.ib-watch-later-cover__btn--sm[data-v-b34207c7]{width:24px;height:24px;font-size:16px}.ib-watch-later-cover__btn[data-v-b34207c7]:hover,.ib-watch-later-cover__btn[data-v-b34207c7]:focus-visible,.ib-watch-later-cover__btn.is-persistent[data-v-b34207c7]{opacity:1;transform:scale(1)}.ib-watch-later-cover__btn[data-v-b34207c7]:hover{background:#000000c7}.ib-watch-later-cover__btn.is-added[data-v-b34207c7]{background:var(--ib-theme-color)}.ib-watch-later-cover__btn.is-added[data-v-b34207c7]:hover{background:color-mix(in oklab,var(--ib-theme-color),#000 16%)}.ib-watch-later-cover__btn[data-v-b34207c7]:focus-visible{outline:2px solid #fff;outline-offset:2px}.ib-watch-later-cover__btn.is-loading[data-v-b34207c7]{cursor:wait;opacity:.72}@media (prefers-reduced-motion: reduce){.ib-watch-later-cover__btn[data-v-b34207c7]{transition:none;transform:none}}.moment-card__footer[data-v-1dc9e315]{display:grid;grid-template-columns:repeat(3,1fr);align-items:center;gap:0;min-height:42px;margin:0;border-top:1px solid color-mix(in oklab,var(--ib-border-color),transparent 64%);color:var(--ib-text-2);font-size:var(--ib-font-size-control)}.moment-card__footer>a[data-v-1dc9e315],.moment-card__footer>button[data-v-1dc9e315]{position:relative;z-index:2}.moment-card__likes[data-v-1dc9e315]{display:flex;align-items:center;gap:var(--ib-space-1);margin-left:auto;padding:var(--ib-space-1) var(--ib-space-2);border:0;border-radius:var(--ib-radius-md);color:var(--ib-text-2);background:transparent;cursor:pointer;font:inherit;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__likes[data-v-1dc9e315]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.moment-card__likes.is-liked[data-v-1dc9e315]{color:var(--ib-theme-color)}.moment-card__likes.is-loading[data-v-1dc9e315]{cursor:wait;opacity:.65}.moment-card__likes.is-unavailable[data-v-1dc9e315]{cursor:not-allowed}.moment-card__footer>button[data-v-1dc9e315]:disabled{opacity:.5;cursor:not-allowed}.moment-card__footer>a[data-v-1dc9e315],.moment-card__footer>button[data-v-1dc9e315],.moment-card__footer>.moment-card__footer-stat[data-v-1dc9e315]{display:inline-flex;align-items:center;justify-content:center;gap:var(--ib-space-1);min-width:0;height:100%;margin:0;padding:0 var(--ib-space-2);border:0;border-radius:0;color:inherit;background:transparent;box-sizing:border-box;font:inherit;text-decoration:none;cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__footer-stat[data-v-1dc9e315]{cursor:default}.moment-card__footer>a[data-v-1dc9e315]:hover,.moment-card__footer>button[data-v-1dc9e315]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.moment-card__footer>button.is-expanded[data-v-1dc9e315]{color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.moment-card__footer[data-v-1dc9e315]>:not(:first-child){border-left:1px solid color-mix(in oklab,var(--ib-border-color),transparent 72%)}@container (max-width: 379px){.moment-card__open-label[data-v-1dc9e315]{display:none}}.moment-rich-editor[data-v-a26cb8b8]{display:grid;gap:var(--ib-space-2);min-width:0}.moment-rich-editor__panel p[data-v-a26cb8b8]{margin:0}.moment-rich-editor__wrap[data-v-a26cb8b8]{display:grid;gap:var(--ib-space-2);padding:var(--ib-space-3) var(--ib-space-3) var(--ib-space-2);border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1);cursor:text;transition:box-shadow var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-rich-editor__wrap[data-v-a26cb8b8]:focus-within{background:transparent;box-shadow:0 0 0 2px var(--ib-theme-color-40)}.moment-rich-editor__wrap:focus-within .moment-rich-editor__toolbar-host[data-v-a26cb8b8]{grid-template-rows:1fr}.moment-rich-editor__wrap.is-dropping[data-v-a26cb8b8]{background:transparent;box-shadow:0 0 0 2px var(--ib-theme-color-40)}.moment-rich-editor__input[data-v-a26cb8b8]{min-height:var(--moment-rich-editor-min-height, 64px);max-height:240px;overflow:auto;overscroll-behavior:auto;cursor:text;user-select:text;-webkit-user-select:text;white-space:pre-wrap;overflow-wrap:anywhere;font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.moment-rich-editor__input[data-v-a26cb8b8]:focus,.moment-rich-editor__input[data-v-a26cb8b8]:focus-visible{outline:none;box-shadow:none}.moment-rich-editor__input[data-v-a26cb8b8]:empty:before{content:attr(data-placeholder);color:var(--ib-text-3);pointer-events:none}.moment-rich-editor__input[data-v-a26cb8b8] .moment-rich-editor__token{color:var(--ib-theme-color);cursor:text;text-decoration:none;user-select:text;-webkit-user-select:text;-webkit-user-drag:none}.moment-rich-editor__input[data-v-a26cb8b8] img{pointer-events:none;-webkit-user-drag:none;display:inline-block;width:24px;height:24px;vertical-align:middle}.moment-rich-editor__toolbar[data-v-a26cb8b8]{display:flex;align-items:center;gap:var(--ib-space-2);flex-wrap:wrap;cursor:default}.moment-rich-editor__tools[data-v-a26cb8b8]{--ib-control-gap: 6px;margin-inline-start:calc(-1 * var(--ib-control-padding))}.moment-rich-editor__tools[data-v-a26cb8b8] .ib-segment-control__item--icon{width:20px;height:20px}.moment-rich-editor__tools[data-v-a26cb8b8] span{font-size:var(--ib-icon-size-sm)}.moment-rich-editor__count[data-v-a26cb8b8]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption)}.moment-rich-editor__actions[data-v-a26cb8b8]{margin-left:auto;display:inline-flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:var(--ib-space-2)}.moment-rich-editor__actions[data-v-a26cb8b8] .b-button{position:relative}.moment-rich-editor__count.is-over[data-v-a26cb8b8]{color:var(--ib-error-color)}.moment-rich-editor__panel[data-v-a26cb8b8]{position:fixed;z-index:10004;display:flex;flex-direction:column;gap:var(--ib-space-2);padding:var(--ib-space-2);box-sizing:border-box;overflow:hidden;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-rich-editor__panel--emoji[data-v-a26cb8b8]{height:320px}.moment-rich-editor__panel-content[data-v-a26cb8b8]{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}.moment-rich-editor__panel-content>p[data-v-a26cb8b8],.moment-rich-editor__choices p[data-v-a26cb8b8]{display:flex;flex-direction:column;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-3) var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);text-align:center}.moment-rich-editor__packages[data-v-a26cb8b8]{display:flex;flex:none;gap:var(--ib-space-1);min-width:0;overflow-x:auto;overscroll-behavior:contain}.moment-rich-editor__packages button[data-v-a26cb8b8]{flex-shrink:0}.moment-rich-editor__emotes[data-v-a26cb8b8]{display:grid;gap:var(--ib-space-1);align-content:start;grid-template-columns:repeat(auto-fill,minmax(40px,1fr))}.moment-rich-editor__emotes--text[data-v-a26cb8b8]{grid-template-columns:repeat(auto-fill,minmax(120px,1fr));overflow-wrap:anywhere}.moment-rich-editor__emotes button[data-v-a26cb8b8]{justify-content:center;min-width:0}.moment-rich-editor__emotes img[data-v-a26cb8b8]{width:32px;height:32px;object-fit:contain}.moment-rich-editor__choices[data-v-a26cb8b8]{display:grid;gap:var(--ib-space-1)}.moment-rich-editor__choices button[data-v-a26cb8b8]{justify-content:flex-start;text-align:left}.moment-rich-editor__choices img[data-v-a26cb8b8]{width:24px;height:24px;border-radius:50%}.moment-rich-editor__choices[data-v-a26cb8b8],.moment-rich-editor__emotes[data-v-a26cb8b8]{min-height:0}.moment-comment-composer[data-v-14fc6b68]{display:flex;gap:var(--ib-space-3);color:var(--ib-text-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);cursor:default;--moment-rich-editor-min-height: 48px}.moment-comment-composer.is-reply[data-v-14fc6b68]{--moment-rich-editor-min-height: 32px}.moment-comment-composer__avatar[data-v-14fc6b68]{width:32px;height:32px;flex:none;border-radius:50%}.moment-comment-composer__body[data-v-14fc6b68]{display:grid;flex:1;min-width:0;gap:var(--ib-space-2)}.moment-comment-composer__target[data-v-14fc6b68],.moment-comment-composer__error[data-v-14fc6b68]{margin:0;overflow-wrap:anywhere}.moment-comment-composer__target[data-v-14fc6b68]{color:var(--ib-text-2)}.moment-comment-composer__error[data-v-14fc6b68]{color:var(--ib-error-color)}.moment-comment-composer__images[data-v-14fc6b68]{display:flex;flex-wrap:wrap;gap:var(--ib-space-3);margin:0;padding:var(--ib-space-1) 0 0;list-style:none}.moment-comment-composer__images li[data-v-14fc6b68]{position:relative;width:64px;height:64px;border-radius:var(--ib-radius-md);background:var(--ib-fill-1)}.moment-comment-composer__images li[data-v-14fc6b68]:after{content:\"\";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--ib-border-color);pointer-events:none}.moment-comment-composer__images img[data-v-14fc6b68]{width:100%;height:100%;object-fit:cover}.moment-comment-composer__preview[data-v-14fc6b68]{display:block;width:100%;height:100%;overflow:hidden;padding:0;border:0;border-radius:inherit;background:transparent;cursor:zoom-in}.moment-comment-composer__preview[data-v-14fc6b68]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.moment-comment-composer__remove[data-v-14fc6b68]{position:absolute;z-index:1;top:-12px;right:-12px;display:grid;place-items:center;width:24px;height:24px;padding:0;border:0;border-radius:var(--ib-radius-full);color:#fff;background:var(--ib-media-button-bg);font-size:var(--ib-icon-size-sm);cursor:pointer;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comment-composer__remove[data-v-14fc6b68]:hover{background:var(--ib-media-button-bg-hover)}.moment-comment-composer__remove[data-v-14fc6b68]:disabled{cursor:not-allowed;opacity:.5}.moment-comment-composer__remove[data-v-14fc6b68]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:1px}@media (hover: hover){.moment-comment-composer__images li:not(:hover,:focus-within) .moment-comment-composer__remove[data-v-14fc6b68]{opacity:0}}.moment-comment-composer__shortcut[data-v-14fc6b68]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption);white-space:nowrap}.moment-comment-composer__sync[data-v-14fc6b68]{font-size:var(--ib-font-size-caption)}.moment-comment-composer__sync-track[data-v-14fc6b68]{position:relative;display:block;flex:none;width:28px;height:16px;border-radius:var(--ib-radius-full);background:var(--ib-switch-bg);transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comment-composer__sync-thumb[data-v-14fc6b68]{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comment-composer__sync[aria-checked=true] .moment-comment-composer__sync-track[data-v-14fc6b68]{background:var(--ib-theme-color)}.moment-comment-composer__sync[aria-checked=true] .moment-comment-composer__sync-thumb[data-v-14fc6b68]{transform:translate(12px)}@media (prefers-reduced-motion: reduce){.moment-comment-composer__sync-track[data-v-14fc6b68],.moment-comment-composer__sync-thumb[data-v-14fc6b68]{transition:none}}.moment-comment-composer__file[data-v-14fc6b68]{display:none}@media (max-width: 480px){.moment-comment-composer__avatar[data-v-14fc6b68]{display:none}}.moment-comment-tree[data-v-259ebdbb]{position:relative;--bg1: var(--ib-elevated-solid)}.moment-comments[data-v-20acc296]{display:flex;flex-direction:column;max-height:min(440px,60dvh);box-sizing:border-box;border-top:1px solid var(--ib-border-color);color:var(--ib-text-1);cursor:default;text-align:start}.moment-comments__toolbar[data-v-20acc296]{display:flex;flex:none;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ib-space-2);padding:var(--ib-space-2) var(--ib-space-3)}.moment-comments__ai-toolbar[data-v-20acc296]{display:inline-flex;align-items:center;flex-wrap:wrap;gap:var(--ib-space-1)}.moment-comments__ai-chip[data-v-20acc296]{display:inline-flex;align-items:center;gap:var(--ib-space-1);min-height:26px;padding:0 var(--ib-space-2);border:1px solid var(--ib-border-color);border-radius:var(--ib-badge-radius);background:var(--ib-fill-1);color:var(--ib-text-2);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-caption);cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__ai-chip[data-v-20acc296]:hover:not(:disabled){background:var(--ib-fill-2);color:var(--ib-text-1)}.moment-comments__ai-chip[data-v-20acc296]:disabled{opacity:.65;cursor:default}.moment-comments__ai-chip.is-active[data-v-20acc296]{color:var(--ib-theme-color);background:var(--ib-theme-color-10);border-color:var(--ib-theme-color-30)}.moment-comments__ai-chip.is-warning[data-v-20acc296]{color:var(--ib-text-2);background:var(--ib-fill-1);border-color:var(--ib-border-color)}.moment-comments__ai-chip.is-error[data-v-20acc296]{color:var(--ib-error-color);background:var(--ib-error-color-10);border-color:var(--ib-error-color-30)}.moment-comments__ai-pill[data-v-20acc296]{display:inline-flex;align-items:center;min-height:26px;padding:0 var(--ib-space-2);border-radius:var(--ib-badge-radius);background:var(--ib-fill-1);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-caption)}.moment-comments__comment.is-ai-collapsed .moment-comments__author[data-v-20acc296]{opacity:.45;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__comment.is-ai-collapsed:hover .moment-comments__author[data-v-20acc296]{opacity:.72}.moment-comments__comment.is-ai-marked[data-v-20acc296]{opacity:.68;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__comment.is-ai-marked[data-v-20acc296]:hover{opacity:1}.moment-comments__ai-banner[data-v-20acc296]{display:flex;align-items:center;flex-wrap:nowrap;gap:var(--ib-space-2);width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin:var(--ib-space-1) 0;padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-radius-sm);background:var(--ib-fill-1);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);opacity:.78;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__ai-banner[data-v-20acc296]:hover{opacity:1}.moment-comments__ai-banner-icon[data-v-20acc296]{flex:none;color:var(--ib-text-3)}.moment-comments__ai-banner-summary[data-v-20acc296]{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moment-comments__ai-banner-tag[data-v-20acc296]{color:var(--ib-text-3);font-weight:var(--ib-font-weight-medium)}.moment-comments__ai-banner-reason[data-v-20acc296]{margin-inline-start:var(--ib-space-1)}.moment-comments__ai-banner-actions[data-v-20acc296]{display:inline-flex;align-items:center;gap:var(--ib-space-1);margin-inline-start:auto;flex-shrink:0}.moment-comments__ai-banner-btn[data-v-20acc296]{display:inline-flex;align-items:center;min-height:24px;padding:0 var(--ib-space-1);border:none;border-radius:var(--ib-radius-sm);background:transparent;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-caption);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__ai-banner-btn[data-v-20acc296]:hover{color:var(--ib-text-2);background:var(--ib-fill-1)}.moment-comments__ai-banner-btn.is-muted[data-v-20acc296]{color:var(--ib-text-4)}.moment-comments__ai-status[data-v-20acc296]{display:inline-flex;align-items:center;justify-content:center;flex:none;padding:0 3px;min-height:18px;border:none;border-radius:var(--ib-radius-sm);background:transparent;color:var(--ib-text-3);font-size:13px;line-height:1;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard),color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-comments__ai-status.is-analyzing[data-v-20acc296]{color:var(--ib-theme-color);opacity:.72;animation:moment-ai-pulse-20acc296 1.2s ease-in-out infinite}.moment-comments__ai-status.is-passed[data-v-20acc296]{opacity:.28}.moment-comments__ai-status.is-passed[data-v-20acc296]:hover{opacity:.72}.moment-comments__ai-status.is-flagged[data-v-20acc296]{opacity:.55}.moment-comments__ai-status.is-error[data-v-20acc296]{color:var(--ib-error-color);opacity:.72;cursor:pointer}.moment-comments__ai-status.is-error[data-v-20acc296]:hover{opacity:1;background:var(--ib-error-color-10)}.moment-comments__scroller[data-v-20acc296]{min-height:0;box-sizing:border-box;padding:var(--ib-space-4);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-gutter:stable}.moment-comments__footer[data-v-20acc296]{flex:none;padding:var(--ib-space-1) var(--ib-space-3);border-top:1px solid var(--ib-border-color);color:var(--ib-text-2)}.moment-comments .moment-comments__footer>button[data-v-20acc296]{width:100%;min-height:var(--ib-control-height)}.moment-comments__thread+.moment-comments__thread[data-v-20acc296]{padding-top:var(--ib-space-3);border-top:1px solid var(--ib-border-color)}.moment-comments__comment[data-v-20acc296]{min-width:0;padding-bottom:var(--ib-space-3);border-radius:var(--ib-card-radius);margin-inline-start:calc(var(--comment-depth) * var(--ib-comment-reply-indent-step, var(--ib-space-6)));padding-inline-start:calc(var(--ib-space-6) + var(--ib-space-3));box-shadow:0 0 0 0 transparent;transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard)}.moment-comments__comment.is-located[data-v-20acc296]{background-color:var(--ib-fill-2);box-shadow:0 0 0 6px var(--ib-fill-2)}.moment-comments__comment.is-collapsed-body .moment-comments__avatar[data-v-20acc296]{visibility:hidden}.moment-comments__author[data-v-20acc296],.moment-comments__author a[data-v-20acc296],.moment-comments__meta[data-v-20acc296]{display:flex;min-width:0;align-items:center;gap:var(--ib-space-2)}.moment-comments__author[data-v-20acc296]{position:relative;flex-wrap:wrap;column-gap:var(--ib-space-1);min-height:28px;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.moment-comments__author a[data-v-20acc296]{min-height:28px;color:var(--ib-text-2);text-decoration:none}.moment-comments__author a span[data-v-20acc296]{overflow-wrap:anywhere}.moment-comments__author a[data-v-20acc296]:hover{color:var(--ib-theme-color)}.moment-comments__missing[data-v-20acc296]{color:var(--ib-text-2);font-weight:var(--ib-font-weight-regular);overflow-wrap:anywhere}.moment-comments__avatar[data-v-20acc296]{position:absolute;inset-inline-start:calc(-1 * (var(--ib-space-6) + var(--ib-space-3)));top:var(--ib-space-0-5);display:grid;place-items:center;width:24px;height:24px;flex:none;border-radius:50%;background:var(--ib-fill-1)}.moment-comments__avatar img[data-v-20acc296]{width:100%;height:100%;border-radius:inherit}.moment-comments__sex[data-v-20acc296]{flex:none;width:var(--ib-icon-size-sm);height:var(--ib-icon-size-sm)}.moment-comments__location[data-v-20acc296]{padding:var(--ib-space-1);border-radius:var(--ib-radius-sm);color:var(--ib-ip-tag-text);background:var(--ib-ip-tag-bg);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-caption)}.moment-comments__host[data-v-20acc296]{flex:none;color:var(--ib-theme-color);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.moment-comments__content[data-v-20acc296]{margin:var(--ib-space-1) 0;font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body);white-space:pre-wrap;overflow-wrap:anywhere}.moment-comments__emoji[data-v-20acc296]{display:inline-block;width:24px;height:24px;object-fit:contain;vertical-align:middle}.moment-comments__pictures[data-v-20acc296]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2);padding-block:var(--ib-space-2)}.moment-comments .ib-ghost-button[data-v-20acc296]{justify-content:center;min-width:28px;min-height:28px;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control)}.moment-comments button[aria-disabled=true][data-v-20acc296]{cursor:wait;opacity:.6}.moment-comments button[data-v-20acc296]:focus-visible,.moment-comments a[data-v-20acc296]:focus-visible,.moment-comments__scroller[data-v-20acc296]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.moment-comments .moment-comments__pictures button[data-v-20acc296]{width:80px;max-width:100%;height:80px;padding:0;overflow:hidden}.moment-comments__pictures img[data-v-20acc296]{width:100%;height:100%;object-fit:cover}.moment-comments__composer[data-v-20acc296],.moment-comments__login[data-v-20acc296]{margin:0 0 var(--ib-space-4)}.moment-comments__login[data-v-20acc296]{color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-comments__reply-composer[data-v-20acc296]{padding-block:var(--ib-space-2) var(--ib-space-3);padding-inline-start:calc(var(--ib-space-6) + var(--ib-space-3))}.moment-comments__link[data-v-20acc296]{color:var(--ib-theme-color);text-decoration:none}.moment-comments__link[data-v-20acc296]:hover{text-decoration:underline}.moment-comments__actions[data-v-20acc296]{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--ib-space-1)}.moment-comments .is-danger[data-v-20acc296]{color:var(--ib-error-color)}.moment-comments__meta[data-v-20acc296]{justify-content:space-between;flex-wrap:wrap;color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.moment-comments__more-replies[data-v-20acc296],.moment-comments__status[data-v-20acc296]{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:var(--ib-space-2);padding-block:var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);overflow-wrap:anywhere}.moment-comments__more-replies[data-v-20acc296]{justify-content:flex-start;padding-inline-start:calc(var(--ib-space-6) + var(--ib-space-3))}.moment-comments__more-replies>[role=alert][data-v-20acc296]{flex-basis:100%}.moment-comments .moment-comments__more-replies>button[data-v-20acc296]{justify-content:flex-start;padding-inline:0;text-align:start}.context-menu-item[data-v-0297f3be]{cursor:pointer;border-radius:var(--ib-menu-item-radius);display:flex;align-items:center;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.2s;transition-timing-function:var(--ib-ease-standard);width:100%;min-height:32px;padding:var(--ib-space-2) var(--ib-space-3) var(--ib-space-2) var(--ib-space-2);border:0;color:inherit;background:transparent;text-align:left;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control)}.context-menu-item[data-v-0297f3be]:hover{background-color:var(--ib-fill-2)}.item-icon[data-v-0297f3be]{display:inline-block;color:var(--ib-text-color-2);margin-right:var(--ib-space-3)}.divider[data-v-0297f3be]{width:100%;height:1px;background-color:var(--ib-border-color);flex-shrink:0;margin:var(--ib-space-1) 0}.context-menu-container[data-v-0297f3be]{position:relative;display:flex;flex-direction:column;width:min(240px,100vw - var(--ib-space-4));padding:var(--ib-popover-padding);transform-origin:top right;max-height:min(480px,100vh - var(--ib-space-4));overflow:hidden;z-index:9999}.context-menu-container--up[data-v-0297f3be]{transform-origin:bottom right}.context-menu-list[data-v-0297f3be]{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;margin:0;list-style:none;-ms-overflow-style:none;scrollbar-width:none}.context-menu-list>li[data-v-0297f3be]{margin:0;padding:0;list-style:none}.context-menu-list[data-v-0297f3be]::-webkit-scrollbar{display:none}.scroll-indicator[data-v-0297f3be]{position:absolute;left:50%;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-space-6);height:var(--ib-space-4);padding:0;border:none;color:var(--ib-text-color-2);background:transparent;transform:translate(-50%);cursor:pointer}.scroll-indicator i[data-v-0297f3be]{width:var(--ib-icon-size-sm);height:var(--ib-icon-size-sm)}.scroll-indicator[data-v-0297f3be]:hover{color:var(--ib-text-color-1)}.scroll-indicator[data-v-0297f3be]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.scroll-indicator-top[data-v-0297f3be]{top:0}.scroll-indicator-bottom[data-v-0297f3be]{bottom:0}.activated-dislike-reason[data-v-9d2213a3]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.divider[data-v-9d2213a3]{height:1px;margin:12px 0;background:var(--ib-border-color)}.favorite-video-dialog[data-v-69505039]{display:flex;flex-direction:column;gap:var(--ib-space-3);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.favorite-video-dialog p[data-v-69505039]{margin:0}.favorite-video-dialog__title[data-v-69505039]{overflow-wrap:anywhere;font-weight:var(--ib-font-weight-semibold)}.favorite-video-dialog__folders[data-v-69505039]{max-height:min(320px,40dvh);overflow-y:auto;overscroll-behavior:contain}.favorite-video-dialog__folder[data-v-69505039]{display:flex;align-items:center;gap:var(--ib-space-3);padding:var(--ib-space-3);border-radius:var(--ib-interactive-radius);cursor:pointer}.favorite-video-dialog__folder[data-v-69505039]:hover{background:var(--ib-fill-1)}.favorite-video-dialog__folder[data-v-69505039]:active{background:var(--ib-fill-2)}.favorite-video-dialog__folder[data-v-69505039]:has(input:checked){color:var(--ib-theme-color)}.favorite-video-dialog__folder[data-v-69505039]:has(input:disabled){cursor:not-allowed;opacity:.5}.favorite-video-dialog__folder input[data-v-69505039]{flex-shrink:0;width:24px;height:24px;margin:0;accent-color:var(--ib-theme-color);cursor:inherit}.favorite-video-dialog__folder-name[data-v-69505039]{flex:1;min-width:0;overflow-wrap:anywhere}.favorite-video-dialog__count[data-v-69505039]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.favorite-video-dialog__actions[data-v-69505039]{display:flex;justify-content:flex-end;gap:var(--ib-space-2)}.moment-report[data-v-0dc13ed9]{display:flex;flex-direction:column;gap:var(--ib-space-3);min-width:0;margin:0;padding:0;border:0}.moment-report__legend[data-v-0dc13ed9]{margin-bottom:var(--ib-space-3);padding:0;color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-report__options[data-v-0dc13ed9]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ib-space-2)}.moment-report__option[data-v-0dc13ed9]{position:relative;display:flex;align-items:center;min-height:36px;padding:var(--ib-space-2) var(--ib-space-3);border-radius:var(--ib-interactive-radius);color:var(--ib-text-1);background:var(--ib-fill-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-report__option[data-v-0dc13ed9]:hover{background:var(--ib-fill-2)}.moment-report__option.is-selected[data-v-0dc13ed9]{color:var(--ib-theme-color);background:var(--ib-theme-color-20)}.moment-report__option[data-v-0dc13ed9]:has(.moment-report__radio:focus-visible){outline:2px solid var(--ib-theme-color-40);outline-offset:2px}.moment-report__radio[data-v-0dc13ed9]{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:inherit}.moment-report__remark[data-v-0dc13ed9]{position:relative}.moment-report__textarea[data-v-0dc13ed9]{display:block;box-sizing:border-box;width:100%;padding:var(--ib-space-2) var(--ib-space-3) var(--ib-space-6);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);color:var(--ib-text-1);background:var(--ib-fill-1);font:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);resize:none}.moment-report__textarea[data-v-0dc13ed9]:focus-visible{border-color:var(--ib-theme-color);outline:none}.moment-report__count[data-v-0dc13ed9]{position:absolute;right:var(--ib-space-3);bottom:var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.moment-card__text-link[data-v-094f9288],.moment-card__rich-link[data-v-094f9288]{position:relative;z-index:2}.moment-card__text-link[data-v-094f9288]{color:inherit;text-decoration:none}.moment-card__rich-link[data-v-094f9288]{color:var(--ib-theme-color);text-decoration:none;text-underline-offset:.15em}.moment-card__rich-link[data-v-094f9288]:hover{text-decoration:underline}.moment-card__emoji[data-v-094f9288]{display:inline-block;width:1.35em;height:1.35em;margin:0 .08em;vertical-align:-.28em;object-fit:contain}.moment-card__emoji--large[data-v-094f9288]{width:1.6em;height:1.6em;vertical-align:-.4em}.moment-card__lottery-icon[data-v-094f9288]{display:inline-block;vertical-align:-.125em;margin-right:var(--ib-space-1);font-size:var(--ib-icon-size-sm)}.moment-card__desc[data-v-4aa5406d]{display:-webkit-box;margin:0;overflow:hidden;color:var(--ib-text-2);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body);-webkit-box-orient:vertical;-webkit-line-clamp:7;white-space:pre-wrap;word-break:break-word}.moment-card__desc.moment-card__desc--expanded[data-v-4aa5406d]{display:block;overflow:visible;-webkit-line-clamp:unset}.moment-card__text-link[data-v-4aa5406d]{position:relative;z-index:2;color:inherit;text-decoration:none}.moment-card__desc-toggle[data-v-4aa5406d]{position:relative;z-index:2;display:inline-flex;min-width:24px;min-height:24px;align-items:center;justify-content:center;gap:var(--ib-space-1);margin-top:var(--ib-space-1);padding:0 var(--ib-space-1);border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-theme-color);background:transparent;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);cursor:pointer}.moment-card__desc-toggle[data-v-4aa5406d]:hover{background:var(--ib-theme-color-10)}.moment-card__desc-toggle[data-v-4aa5406d]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-image-gallery[data-v-df13c06b]{position:relative;min-width:0;overflow:hidden;background:transparent;max-height:var(--moment-gallery-height, 350px);contain:layout style}.moment-image-gallery--single .moment-image-gallery__track[data-v-df13c06b]{overflow:hidden}.moment-image-gallery--dragging[data-v-df13c06b],.moment-image-gallery--dragging .moment-image-gallery__item[data-v-df13c06b],.moment-image-gallery--dragging .moment-image-gallery__image[data-v-df13c06b]{cursor:grabbing}.moment-image-gallery__track[data-v-df13c06b]{display:flex;align-items:stretch;height:100%;gap:var(--ib-space-2);overflow-x:auto;overflow-y:hidden;overflow-anchor:none;overscroll-behavior-x:contain;scrollbar-width:none;outline:none;touch-action:pan-x;-webkit-overflow-scrolling:touch}.moment-image-gallery__track[data-v-df13c06b]::-webkit-scrollbar{display:none}.moment-image-gallery__item[data-v-df13c06b]{display:block;flex:0 0 auto;height:var(--moment-gallery-height, 350px);width:auto;max-width:none;margin:0;padding:0;overflow:hidden;border:0;border-radius:var(--ib-media-radius);background:var(--ib-fill-1);color:inherit;cursor:zoom-in;text-decoration:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}.moment-image-gallery__image[data-v-df13c06b]{display:block;width:100%;height:100%;object-fit:cover;object-position:center;-webkit-user-select:none;user-select:none}.moment-image-gallery__image--long[data-v-df13c06b]{object-position:center top}.moment-image-gallery__item--unknown-ratio[data-v-df13c06b]{min-width:calc(var(--moment-gallery-height, 350px) * .5)}.moment-image-gallery__item[data-v-df13c06b]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.moment-image-gallery__nav[data-v-df13c06b]{position:absolute;top:50%;z-index:2;display:grid;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:var(--ib-radius-full);place-items:center;color:#fff;background:var(--ib-media-button-bg);box-shadow:0 0 0 1px #ffffff1f,0 4px 12px #00000047;cursor:pointer;font-size:var(--ib-icon-size-sm);opacity:0;pointer-events:none;transform:translateY(-50%);transition:background-color var(--ib-duration-fast) var(--ib-ease-standard),opacity var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-standard)}.moment-image-gallery:hover .moment-image-gallery__nav.is-enabled[data-v-df13c06b],.moment-image-gallery:focus-within .moment-image-gallery__nav.is-enabled[data-v-df13c06b],.moment-image-gallery__nav.is-enabled[data-v-df13c06b]:focus-visible{opacity:1;pointer-events:auto}@media (hover: none){.moment-image-gallery__nav.is-enabled[data-v-df13c06b]{opacity:1;pointer-events:auto}}.moment-image-gallery__nav--prev[data-v-df13c06b]{left:var(--ib-space-2)}.moment-image-gallery__nav--next[data-v-df13c06b]{right:var(--ib-space-2)}.moment-image-gallery__nav[data-v-df13c06b]:hover{background:var(--ib-media-button-bg-hover)}.moment-image-gallery__nav[data-v-df13c06b]:active{transform:translateY(-50%) scale(.96)}.moment-image-gallery__nav[data-v-df13c06b]:focus-visible{outline:2px solid #fff;outline-offset:2px}.moment-image-grid[data-v-f08e59cb]{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ib-space-2);min-width:0}.moment-image-grid--two-columns[data-v-f08e59cb]{grid-template-columns:repeat(2,minmax(0,1fr));width:calc((100% - var(--ib-space-2) * 2) / 3 * 2 + var(--ib-space-2))}.moment-image-grid__item[data-v-f08e59cb]{display:block;min-width:0;margin:0;padding:0;overflow:hidden;border:0;border-radius:var(--ib-media-radius);aspect-ratio:1;color:inherit;background:var(--ib-fill-1);cursor:zoom-in}.moment-image-grid__image[data-v-f08e59cb]{display:block;width:100%;height:100%;object-fit:cover;object-position:center;-webkit-user-select:none;user-select:none}.moment-image-grid__item[data-v-f08e59cb]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.moment-card__grid-host[data-v-13fc5e58],.moment-card__gallery-host[data-v-13fc5e58],.moment-card__gallery[data-v-13fc5e58],.moment-card__forward-grid-host[data-v-13fc5e58],.moment-card__forward-gallery-host[data-v-13fc5e58],.moment-card__forward-gallery[data-v-13fc5e58]{position:relative;z-index:2}.moment-card__gallery-host[data-v-13fc5e58],.moment-card__grid-host[data-v-13fc5e58]{margin-top:var(--ib-space-4)}.moment-card__forward-gallery-host[data-v-13fc5e58],.moment-card__forward-grid-host[data-v-13fc5e58]{margin:0 var(--ib-space-3) var(--ib-space-3)}.moment-card__gallery[data-v-13fc5e58],.moment-card__forward-gallery[data-v-13fc5e58]{display:grid;grid-template-columns:1fr;overflow:hidden;border-radius:var(--ib-media-radius);aspect-ratio:1;background:var(--ib-fill-1)}.moment-card__gallery[data-v-13fc5e58]{margin-top:var(--ib-space-4)}.moment-card__forward-gallery[data-v-13fc5e58]{margin:0 var(--ib-space-3) var(--ib-space-3)}.moment-card__gallery>img[data-v-13fc5e58],.moment-card__forward-gallery>img[data-v-13fc5e58]{display:block;width:100%;height:100%;min-height:0;object-fit:cover;object-position:center top;background:var(--ib-fill-1)}.moment-card__gallery--1[data-v-13fc5e58],.moment-card__forward-gallery--1[data-v-13fc5e58]{width:100%;max-width:560px}.moment-card__gallery[data-v-13fc5e58]:focus-visible,.moment-card__forward-gallery[data-v-13fc5e58]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:-2px}.moment-card__forward[data-v-3f1387c4]{position:relative;z-index:2;display:flex;flex-direction:column;margin-top:var(--ib-space-4);overflow:hidden;border:1px solid color-mix(in oklab,var(--ib-border-color),transparent 58%);border-radius:var(--ib-card-radius);color:var(--ib-text-2);background:var(--ib-fill-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__forward[data-v-3f1387c4]:hover,.moment-card__forward[data-v-3f1387c4]:focus-visible{background:var(--ib-fill-2)}.moment-card__permalink[data-v-3f1387c4]{position:absolute;inset:0;z-index:1;border-radius:inherit;color:inherit;text-decoration:none;cursor:pointer}.moment-card__forward-copy[data-v-3f1387c4]{padding:var(--ib-space-3)}.moment-card__forward strong[data-v-3f1387c4]{color:var(--ib-text-1);font-weight:var(--ib-font-weight-semibold)}.moment-card__forward p[data-v-3f1387c4]{display:-webkit-box;margin:var(--ib-space-1) 0 0;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2}.moment-card__forward-author[data-v-3f1387c4],.moment-card__text-link[data-v-3f1387c4],.moment-card__desc-toggle[data-v-3f1387c4]{position:relative;z-index:2}.moment-card__forward-author[data-v-3f1387c4]{overflow:hidden;color:inherit;font-weight:var(--ib-font-weight-semibold);text-decoration:none;text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard);display:inline-block;max-width:100%}.moment-card__forward-author[data-v-3f1387c4]:hover{color:var(--ib-theme-color)}.moment-card__forward-author[data-v-3f1387c4]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-card__text-link[data-v-3f1387c4]{color:inherit;text-decoration:none}.moment-card__desc-toggle[data-v-3f1387c4]{display:inline-flex;min-width:24px;min-height:24px;align-items:center;justify-content:center;gap:var(--ib-space-1);margin-top:var(--ib-space-1);padding:0 var(--ib-space-1);border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-theme-color);background:transparent;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);cursor:pointer}.moment-card__desc-toggle[data-v-3f1387c4]:hover{background:var(--ib-theme-color-10)}.moment-card__desc-toggle[data-v-3f1387c4]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-video-preview[data-v-e519d515]{position:absolute;z-index:3;inset:0;display:block}.moment-video-preview video[data-v-e519d515]{width:100%;height:100%;object-fit:cover}.moment-video-preview--scrubbable[data-v-e519d515]{touch-action:pan-y;-webkit-user-select:none;user-select:none}.moment-video-preview--scrubbable video[data-v-e519d515]{-webkit-user-drag:none}.moment-video-preview__progress[data-v-e519d515]{position:absolute;right:var(--ib-space-2);bottom:var(--ib-space-2);left:var(--ib-space-2);height:var(--ib-space-1);overflow:hidden;border-radius:var(--ib-badge-radius);background:#ffffff59;pointer-events:none}.moment-video-preview__progress>span[data-v-e519d515]{display:block;height:100%;background:var(--ib-theme-color);transform-origin:left center}.moment-card__video-card[data-v-e530266e]{position:relative;z-index:2;display:grid;grid-template-columns:minmax(150px,44%) minmax(0,1fr);margin-top:var(--ib-space-3);overflow:hidden;border:1px solid var(--ib-border-color);border-radius:var(--ib-card-radius);color:inherit;background:var(--ib-fill-1);box-sizing:border-box;text-decoration:none;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__video-card[data-v-e530266e]:hover,.moment-card__video-card[data-v-e530266e]:focus-visible{background:var(--ib-fill-2)}.moment-card__video-card--original[data-v-e530266e],.moment-card__video-card--original[data-v-e530266e]:hover,.moment-card__video-card--original[data-v-e530266e]:focus-visible{background:transparent}.moment-card__video-card--forward[data-v-e530266e]{grid-template-columns:minmax(0,40%) minmax(0,1fr);margin-top:0;background:var(--ib-content-solid)}.moment-card__video-card--forward[data-v-e530266e]:hover,.moment-card__video-card--forward[data-v-e530266e]:focus-visible{background:var(--ib-content-solid)}.moment-card__video-card-cover[data-v-e530266e]{position:relative;display:block;min-width:0;overflow:hidden;aspect-ratio:16/9;background:#111}.moment-card__video-card--forward .moment-card__video-card-cover[data-v-e530266e]{align-self:stretch;aspect-ratio:auto}.moment-card__video-card--forward .moment-card__video-card-cover[data-v-e530266e]:before{display:block;padding-top:56.25%;content:\"\"}.moment-card__text-cover[data-v-e530266e]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--ib-space-3);min-height:var(--moment-card-text-cover-min-height, 176px);box-sizing:border-box;color:var(--ib-text-2);background:linear-gradient(145deg,var(--ib-theme-color-20),var(--ib-fill-1))}.moment-card__text-cover--video[data-v-e530266e]{min-height:0;aspect-ratio:16/9;color:#fff;background:linear-gradient(145deg,#394e74,#141b2d)}.moment-card__text-cover-icon[data-v-e530266e]{font-size:var(--ib-icon-size-xl)}.moment-card__video-stats[data-v-e530266e]{position:absolute;inset:auto 0 0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-2);min-height:28px;padding:var(--ib-space-3) var(--ib-space-2) var(--ib-space-1);color:#fff;background:linear-gradient(to bottom,transparent,rgba(0,0,0,.72));box-sizing:border-box;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);text-shadow:0 1px 2px rgba(0,0,0,.65)}.moment-card__video-stat-group[data-v-e530266e],.moment-card__video-stat-group>span[data-v-e530266e]{display:inline-flex;min-width:0;align-items:center}.moment-card__video-stat-group[data-v-e530266e]{gap:var(--ib-space-2)}.moment-card__video-stat-group>span[data-v-e530266e]{gap:var(--ib-space-1)}.moment-card__video-duration[data-v-e530266e]{flex:0 0 auto;margin-left:auto;font-variant-numeric:tabular-nums}.moment-card__video-card-cover>img[data-v-e530266e],.moment-card__video-card-cover>video[data-v-e530266e],.moment-card__video-card-cover>.moment-card__text-cover[data-v-e530266e]{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.moment-card__charge-badge[data-v-e530266e]{position:absolute;top:var(--ib-space-2);left:var(--ib-space-2);z-index:2;display:inline-flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-radius-full);color:#fff;background:linear-gradient(135deg,#ff8eb4,#fb7299);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);box-shadow:0 2px 8px #fb729959}.moment-card__video-card-info[data-v-e530266e]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-2);padding:var(--ib-space-3) var(--ib-space-4)}.moment-card__video-card-info strong[data-v-e530266e]{display:-webkit-box;min-width:0;overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title);-webkit-box-orient:vertical;-webkit-line-clamp:2}.moment-card__video-card-desc[data-v-e530266e]{display:-webkit-box;margin:0;overflow:hidden;color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);-webkit-box-orient:vertical;-webkit-line-clamp:2}.moment-card__video-card-info small[data-v-e530266e]{display:flex;min-width:0;flex:0 0 auto;align-items:center;gap:var(--ib-space-1);margin-top:auto;overflow:hidden;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);text-overflow:ellipsis;white-space:nowrap}.moment-card__video-info-stats[data-v-e530266e]{flex-wrap:wrap;gap:var(--ib-space-2) var(--ib-space-4)}.moment-card__video-info-stats>span[data-v-e530266e]{display:inline-flex;align-items:center;gap:var(--ib-space-1)}.moment-card__forward-author[data-v-e530266e]{position:relative;z-index:2;overflow:hidden;color:inherit;font-weight:var(--ib-font-weight-semibold);text-decoration:none;text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__forward-author[data-v-e530266e]:hover{color:var(--ib-theme-color)}.moment-card__forward-author[data-v-e530266e]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-card__forward-video[data-v-1c9a932f]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-3);margin-top:var(--ib-space-4);padding:var(--ib-space-3);border:1px solid var(--ib-border-color);border-radius:var(--ib-card-radius);background:var(--ib-fill-1);box-sizing:border-box}.moment-card__forward-video-header[data-v-1c9a932f]{display:flex;min-width:0;align-items:center;gap:var(--ib-space-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-card__forward-author[data-v-1c9a932f]{overflow:hidden;color:inherit;font-weight:var(--ib-font-weight-semibold);text-decoration:none;text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-card__forward-author[data-v-1c9a932f]:hover{color:var(--ib-theme-color)}.moment-card__forward-author[data-v-1c9a932f]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}a.moment-card__forward-author[data-v-1c9a932f],.moment-card__text-link[data-v-1c9a932f]{position:relative;z-index:2}.moment-card__text-link[data-v-1c9a932f]{color:inherit;text-decoration:none}.moment-card__forward-video-header .moment-card__forward-video-identity[data-v-1c9a932f]{display:inline-flex;min-width:0;align-items:center;gap:var(--ib-space-1);color:var(--ib-theme-color)}.moment-card__forward-video-identity[data-v-1c9a932f]:hover{text-decoration:underline}.moment-card__forward-video-identity>img[data-v-1c9a932f],.moment-card__forward-video-avatar[data-v-1c9a932f]{display:grid;width:var(--ib-space-6);height:var(--ib-space-6);flex:0 0 auto;place-items:center;border-radius:50%;background:var(--ib-fill-2);object-fit:cover;font-size:var(--ib-icon-size-sm)}.moment-card__forward-video-name[data-v-1c9a932f]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moment-card__forward-video-action[data-v-1c9a932f]{min-width:0;color:var(--ib-text-2);overflow-wrap:anywhere}.moment-card__hot-comment[data-v-c379de3e]{position:relative;z-index:2;display:flex;width:100%;max-width:100%;min-height:40px;align-items:center;gap:var(--ib-space-2);margin:0 0 var(--ib-space-3);padding:var(--ib-space-2) var(--ib-space-4);overflow:hidden;border:0;border-radius:0;color:var(--ib-text-2);background:var(--ib-fill-1);box-sizing:border-box;cursor:pointer;font:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);text-align:left;transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.moment-card__hot-comment[data-v-c379de3e]:hover{color:var(--ib-text-1);background:var(--ib-fill-2)}.moment-card__hot-comment-label[data-v-c379de3e]{display:inline-flex;flex:0 0 auto;align-items:center;gap:var(--ib-space-1);color:var(--ib-theme-color);font-weight:var(--ib-font-weight-semibold)}.moment-card__hot-comment-content[data-v-c379de3e]{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moment-card__media[data-v-ec73ca0a]{position:relative;z-index:2;min-width:0;overflow:hidden;border-radius:var(--ib-media-radius)}.moment-card__permalink[data-v-ec73ca0a]{position:absolute;inset:0;z-index:2;border-radius:inherit;color:inherit;text-decoration:none;cursor:pointer}.moment-card__cover[data-v-ec73ca0a]{width:100%;background:var(--ib-fill-1)}.moment-card__cover>img[data-v-ec73ca0a]{display:block;width:100%;height:auto;opacity:0;object-fit:cover;object-position:center top;background:var(--ib-fill-1);transition:opacity .12s ease}.moment-card__cover>img.is-ready[data-v-ec73ca0a]{opacity:1}.moment-card__cover--media[data-v-ec73ca0a]{aspect-ratio:16/9;background:#111}.moment-card__cover--media>img[data-v-ec73ca0a]{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.moment-card__live-mark[data-v-ec73ca0a]{position:absolute;top:var(--ib-space-2);left:var(--ib-space-2);z-index:2;display:flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-badge-radius);color:#fff;background:var(--ib-theme-color);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-bold);letter-spacing:.02em}.moment-card__charge-badge[data-v-ec73ca0a]{position:absolute;top:var(--ib-space-2);left:var(--ib-space-2);z-index:2;display:inline-flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-radius-full);color:#fff;background:linear-gradient(135deg,#ff8eb4,#fb7299);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);box-shadow:0 2px 8px #fb729959}.moment-card__text-cover[data-v-ec73ca0a]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--ib-space-3);min-height:var(--moment-card-text-cover-min-height, 176px);box-sizing:border-box;color:var(--ib-text-2);background:linear-gradient(145deg,var(--ib-theme-color-20),var(--ib-fill-1))}.moment-card__text-cover--video[data-v-ec73ca0a]{min-height:0;aspect-ratio:16/9;color:#fff;background:linear-gradient(145deg,#394e74,#141b2d)}.moment-card__text-cover-icon[data-v-ec73ca0a]{font-size:var(--ib-icon-size-xl)}.moment-card__video-stats[data-v-ec73ca0a]{position:absolute;inset:auto 0 0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-2);min-height:28px;padding:var(--ib-space-3) var(--ib-space-2) var(--ib-space-1);color:#fff;background:linear-gradient(to bottom,transparent,rgba(0,0,0,.72));box-sizing:border-box;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);text-shadow:0 1px 2px rgba(0,0,0,.65)}.moment-card__video-stat-group[data-v-ec73ca0a],.moment-card__video-stat-group>span[data-v-ec73ca0a]{display:inline-flex;min-width:0;align-items:center}.moment-card__video-stat-group[data-v-ec73ca0a]{gap:var(--ib-space-2)}.moment-card__video-stat-group>span[data-v-ec73ca0a]{gap:var(--ib-space-1)}.moment-card__video-duration[data-v-ec73ca0a]{flex:0 0 auto;margin-left:auto;font-variant-numeric:tabular-nums}@container (max-width: 359px){.moment-card__media[data-v-ec73ca0a]{width:100%}}.moment-repost p[data-v-9dc9c420]{margin:0}.moment-repost[data-v-9dc9c420]{position:relative;z-index:2;cursor:default;display:flex;gap:var(--ib-space-3);padding:var(--ib-space-3);border-top:1px solid var(--ib-border-color);color:var(--ib-text-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moment-repost__avatar[data-v-9dc9c420]{width:32px;height:32px;border-radius:50%}.moment-repost__body[data-v-9dc9c420]{flex:1;min-width:0;display:grid;gap:var(--ib-space-2)}.moment-repost__selection[data-v-9dc9c420]{justify-self:start}.moment-repost__shortcut[data-v-9dc9c420]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption);white-space:nowrap}.moment-repost__error[data-v-9dc9c420]{display:grid;gap:var(--ib-space-1);color:var(--ib-error-color)}@media (max-width: 480px){.moment-repost__avatar[data-v-9dc9c420]{display:none}}.moment-vote[data-v-686a62d7]{display:flex;flex-direction:column;gap:var(--ib-space-3);margin:0 var(--ib-space-4) var(--ib-space-3);padding:var(--ib-space-4);border-radius:var(--ib-card-radius);background:var(--ib-fill-1);cursor:default}.moment-vote__header[data-v-686a62d7]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-1)}.moment-vote__header strong[data-v-686a62d7]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-title);word-break:break-word}.moment-vote__header small[data-v-686a62d7],.moment-vote__hint[data-v-686a62d7]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.moment-vote__loading[data-v-686a62d7],.moment-vote__options[data-v-686a62d7]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.moment-vote__options--image[data-v-686a62d7]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ib-space-3)}.moment-vote__loading span[data-v-686a62d7]{height:36px;border-radius:var(--ib-interactive-radius);background:var(--ib-fill-2);animation:moment-vote-pulse-686a62d7 1.2s ease-in-out infinite alternate}.moment-vote__option[data-v-686a62d7]{position:relative;display:flex;min-height:40px;align-items:center;gap:var(--ib-space-2);padding:var(--ib-space-2) var(--ib-space-3);overflow:hidden;border:1px solid transparent;border-radius:var(--ib-interactive-radius);color:var(--ib-text-1);background:var(--ib-bg);box-sizing:border-box;cursor:pointer;font:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);text-align:left;transition:border-color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.moment-vote__option[data-v-686a62d7]:hover:not(:disabled),.moment-vote__option.is-selected[data-v-686a62d7]:not(.is-result){border-color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.moment-vote__option.is-result[data-v-686a62d7]{background:var(--ib-bg)}.moment-vote__option.is-result.is-selected[data-v-686a62d7],.moment-vote__option.is-result.is-selected .moment-vote__option-result[data-v-686a62d7]{color:var(--ib-theme-color)}.moment-vote__option[data-v-686a62d7]:focus-visible,.moment-vote__toggle[data-v-686a62d7]:focus-visible,.moment-vote__submit[data-v-686a62d7]:focus-visible,.moment-vote__error button[data-v-686a62d7]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-vote__option[data-v-686a62d7]:disabled{cursor:default;opacity:1}.moment-vote__option-body[data-v-686a62d7]{position:relative;z-index:1;display:flex;min-width:0;flex:1;align-items:center;gap:var(--ib-space-2)}.moment-vote__options--image .moment-vote__option[data-v-686a62d7]{min-width:0;flex-direction:column;align-items:stretch;gap:0;padding:0}.moment-vote__option-image[data-v-686a62d7]{position:relative;z-index:1;display:flex;width:100%;aspect-ratio:4/3;align-items:center;justify-content:center;overflow:hidden;border-radius:var(--ib-interactive-radius) var(--ib-interactive-radius) 0 0;color:var(--ib-text-3);background:var(--ib-fill-2);font-size:var(--ib-icon-size-lg)}.moment-vote__option-image img[data-v-686a62d7]{width:100%;height:100%;object-fit:cover}.moment-vote__options--image .moment-vote__option-body[data-v-686a62d7]{width:100%;min-height:40px;flex:none;padding:var(--ib-space-2) var(--ib-space-3);box-sizing:border-box}.moment-vote__option-fill[data-v-686a62d7]{position:absolute;inset:0 auto 0 0;background:var(--ib-fill-2);transition:width var(--ib-duration-normal) var(--ib-ease-standard)}.moment-vote__option.is-max-result .moment-vote__option-fill[data-v-686a62d7]{background:var(--ib-theme-color-20)}.moment-vote__option.is-max-result .moment-vote__option-result[data-v-686a62d7]{color:var(--ib-theme-color)}.moment-vote__option-text[data-v-686a62d7],.moment-vote__option-result[data-v-686a62d7],.moment-vote__option-selected[data-v-686a62d7],.moment-vote__option-check[data-v-686a62d7]{position:relative;z-index:1}.moment-vote__option-text[data-v-686a62d7]{min-width:0;flex:1;word-break:break-word}.moment-vote__option-result[data-v-686a62d7]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-semibold)}.moment-vote__option-selected[data-v-686a62d7]{color:var(--ib-theme-color);font-size:var(--ib-icon-size-sm);flex:none}.moment-vote__option-check[data-v-686a62d7]{width:16px;height:16px;border:1px solid var(--ib-border-color);border-radius:var(--ib-radius-sm);background:var(--ib-bg);box-sizing:border-box}.moment-vote__option-check.is-radio[data-v-686a62d7]{border-radius:50%}.moment-vote__option.is-selected .moment-vote__option-check[data-v-686a62d7]{border:4px solid var(--ib-theme-color)}.moment-vote__toggle[data-v-686a62d7]{display:inline-flex;min-height:32px;align-items:center;justify-content:center;gap:var(--ib-space-1);margin-top:calc(-1 * var(--ib-space-1));padding:var(--ib-space-1) var(--ib-space-3);border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-text-2);background:transparent;cursor:pointer;font:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-vote__toggle[data-v-686a62d7]:hover{color:var(--ib-theme-color);background:var(--ib-fill-2)}.moment-vote__toggle [class*=i-mingcute][data-v-686a62d7]{font-size:var(--ib-icon-size-sm)}.moment-vote__meta[data-v-686a62d7]{display:flex;min-width:0;align-items:flex-start;justify-content:space-between;gap:var(--ib-space-3);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.moment-vote__meta[data-v-686a62d7]>:first-child{min-width:0}.moment-vote__meta[data-v-686a62d7]>:last-child{flex:none}.moment-vote__submit[data-v-686a62d7]{min-height:34px;padding:var(--ib-space-2) var(--ib-space-4);border:0;border-radius:var(--ib-interactive-radius);color:#fff;background:var(--ib-theme-color);cursor:pointer;font:inherit;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.moment-vote__submit[data-v-686a62d7]:disabled{cursor:not-allowed;opacity:.5}.moment-vote__error[data-v-686a62d7]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-3);color:var(--ib-text-2);font-size:var(--ib-font-size-caption)}.moment-vote__error button[data-v-686a62d7]{min-height:28px;padding:var(--ib-space-1) var(--ib-space-3);border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-theme-color);background:transparent;cursor:pointer;font:inherit;font-weight:var(--ib-font-weight-semibold)}.moment-card--preparing[data-v-e9e3b0f8]{visibility:hidden}.moment-card--entering[data-v-e9e3b0f8]{will-change:opacity;animation:moment-card-enter-e9e3b0f8 .2s ease both}.moment-card[data-v-e9e3b0f8]{container-type:inline-size;break-inside:avoid;position:relative;margin:0;border-radius:var(--ib-card-radius);background-color:transparent;cursor:pointer;user-select:text;-webkit-user-select:text;box-shadow:none}.moment-card__last-seen[data-v-e9e3b0f8]{position:absolute;top:0;left:50%;z-index:2;padding:2px var(--ib-space-2);border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);line-height:1.5;white-space:nowrap;pointer-events:none;transform:translate(-50%,-50%)}.moment-card__surface[data-v-e9e3b0f8]{position:relative;overflow:hidden;border-radius:inherit;background:var(--ib-elevated)}.moment-card__permalink[data-v-e9e3b0f8]{position:absolute;inset:0;z-index:1;border-radius:inherit;color:inherit;text-decoration:none;cursor:pointer}.moment-card__text-link[data-v-e9e3b0f8]{color:inherit;text-decoration:none}.moment-card__main[data-v-e9e3b0f8]{position:relative;padding:0 var(--ib-space-4) var(--ib-space-4)}.moment-card__main[data-v-e9e3b0f8] :is(a,button,[role=button]):not(.moment-card__permalink):not(.ib-watch-later-cover__btn){position:relative;z-index:2}.moment-card[data-v-e9e3b0f8]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:4px}@media (prefers-reduced-motion: reduce){.moment-card[data-v-e9e3b0f8]{transition:none}.moment-card--entering[data-v-e9e3b0f8]{animation:none}}.moment-card__charge-badge[data-v-e9e3b0f8]{position:absolute;top:var(--ib-space-2);left:var(--ib-space-2);z-index:2;display:inline-flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-radius-full);color:#fff;background:linear-gradient(135deg,#ff8eb4,#fb7299);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);box-shadow:0 2px 8px #fb729959}.moment-card__body[data-v-e9e3b0f8]{min-width:0;padding:0}.moment-card--text .moment-card__body[data-v-e9e3b0f8]{padding-top:var(--ib-space-4)}.moment-card--forward-draw .moment-card__body[data-v-e9e3b0f8],.moment-card--compact-text .moment-card__body[data-v-e9e3b0f8]{min-height:0}.moment-card__title[data-v-e9e3b0f8]{margin:0 0 var(--ib-space-2);color:var(--ib-text-1);font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.moment-card__media-meta[data-v-e9e3b0f8]{margin:0 0 var(--ib-space-2);color:var(--ib-text-2);font-size:var(--ib-font-size-control)}.moment-card__media-meta--live[data-v-e9e3b0f8]{align-self:flex-start;padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-interactive-radius);color:var(--ib-theme-color);background:var(--ib-theme-color-10);line-height:var(--ib-line-height-control)}.moment-card__main--live[data-v-e9e3b0f8]{display:flex;flex-direction:column;gap:var(--ib-space-4)}.moment-card__main--live .moment-card__body[data-v-e9e3b0f8]{order:1;height:auto;max-height:none}.moment-card__main--live[data-v-e9e3b0f8] .moment-card__media{order:2;width:100%}.moment-card__main--video.moment-card__main--live .moment-card__body[data-v-e9e3b0f8]{display:flex;height:auto;max-height:none;flex-direction:column;overflow:hidden}.moment-card__more-btn[data-v-e9e3b0f8]{display:grid;flex:0 0 auto;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:var(--ib-radius-full);place-items:center;color:var(--ib-text-2);background:transparent;cursor:pointer;font:inherit;font-size:var(--ib-icon-size-md);transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.moment-card__more-btn[data-v-e9e3b0f8]:hover{color:var(--ib-text-1);background:var(--ib-fill-2)}.moment-card__more-btn.is-open[data-v-e9e3b0f8]{color:var(--ib-text-1)}.moment-card__more-btn[data-v-e9e3b0f8]:active{background:var(--ib-fill-3)}.moment-card__more-btn[data-v-e9e3b0f8]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}@container (max-width: 359px){.moment-card--text .moment-card__body[data-v-e9e3b0f8]{min-height:0}}.moment-lottery-frame[data-v-6f9a1fec]{display:block;width:100%;height:100%;border:0}.movie-card[data-v-0b5a6890]{display:flex;flex-direction:column;gap:var(--ib-space-3);padding:var(--ib-space-4);background:var(--ib-elevated);border-radius:var(--ib-card-radius);transition:transform .2s ease,background-color .2s ease;min-height:100%}.movie-card[data-v-0b5a6890]:hover{transform:translateY(-2px);background:var(--ib-elevated-hover)}.poster[data-v-0b5a6890]{position:relative;width:100%;border-radius:var(--ib-media-radius);overflow:hidden;background:var(--ib-skeleton);aspect-ratio:2/3}.poster img[data-v-0b5a6890],.poster .poster-fallback[data-v-0b5a6890]{width:100%;height:100%;object-fit:cover}.score-chip[data-v-0b5a6890]{position:absolute;bottom:var(--ib-space-2);right:var(--ib-space-2);padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-badge-radius);background:#000000c7;color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.type-chip[data-v-0b5a6890]{position:absolute;top:var(--ib-space-2);left:var(--ib-space-2);padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-badge-radius);background:#000000a6;color:#fff;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.info[data-v-0b5a6890]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.title[data-v-0b5a6890]{font-weight:var(--ib-font-weight-semibold);color:var(--ib-text-1);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.meta[data-v-0b5a6890]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-3)}.description[data-v-0b5a6890]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.tags[data-v-0b5a6890]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.tags span[data-v-0b5a6890]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-3);background:var(--ib-fill-1);border-radius:var(--ib-badge-radius);padding:var(--ib-space-0-5) var(--ib-space-2)}[data-v-f785eb33] .suggest_high_light{color:var(--ib-theme-color);font-style:normal}.result-list-enter-active[data-v-f785eb33],.result-list-leave-active[data-v-f785eb33]{transition:opacity var(--ib-duration-moderate) var(--ib-ease-in-out),transform var(--ib-duration-moderate) var(--ib-ease-in-out)}.result-list-enter-from[data-v-f785eb33],.result-list-leave-to[data-v-f785eb33]{--un-translate-y:calc(var(--ib-base-font-size) * 1);--un-scale-x:.95;--un-scale-y:.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.focus-character-enter-active[data-v-f785eb33],.focus-character-leave-active[data-v-f785eb33]{transition:opacity var(--ib-duration-moderate) var(--ib-ease-in-out),transform var(--ib-duration-moderate) var(--ib-ease-in-out)}.focus-character-enter-from[data-v-f785eb33],.focus-character-leave-to[data-v-f785eb33]{--un-translate-y:calc(var(--ib-base-font-size) * 1.5);transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.mask-enter-active[data-v-f785eb33],.mask-leave-active[data-v-f785eb33]{transition:opacity var(--ib-duration-moderate) var(--ib-ease-in-out)}.mask-enter-from[data-v-f785eb33],.mask-leave-to[data-v-f785eb33]{opacity:0}.mask-enter-to[data-v-f785eb33],.mask-leave-from[data-v-f785eb33]{opacity:1}#search-wrap[data-v-f785eb33]{min-width:0;max-width:var(--b-search-bar-max-width, 550px);height:var(--b-search-bar-height, var(--ib-top-bar-primary-control-height, 46px));--b-search-bar-normal-color: var(--ib-content);--b-search-bar-hover-color: var(--ib-content-hover);--b-search-bar-focus-color: var(--ib-content-hover);--b-search-bar-normal-icon-color: var(--ib-text-1);--b-search-bar-hover-icon-color: var(--ib-theme-color);--b-search-bar-focus-icon-color: var(--ib-theme-color);--b-search-bar-normal-text-color: var(--ib-text-1);--b-search-bar-hover-text-color: var(--ib-text-1);--b-search-bar-focus-text-color: var(--ib-text-1);--b-search-bar-normal-placeholder-color: var(--ib-text-3);--b-search-bar-hover-placeholder-color: var(--ib-text-3);--b-search-bar-focus-placeholder-color: var(--ib-text-3)}#search-wrap .search-bar .focus-character-image[data-v-f785eb33]{position:absolute;right:0;bottom:var(--ib-space-10);pointer-events:none;z-index:0}#search-wrap .search-bar>button[data-v-f785eb33]{z-index:2}#search-wrap .search-bar input[data-v-f785eb33]{width:100%;border-width:1px;border-color:var(--ib-border-color);background-color:var(--b-search-bar-normal-color);font-size:calc(var(--ib-base-font-size) * 1);line-height:calc(var(--ib-base-font-size) * 1.5);outline:2px solid transparent;outline-offset:2px;--un-shadow:var(--ib-shadow-2),var(--ib-shadow-edge-glow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow);-webkit-backdrop-filter:var(--b-search-bar-glass, var(--ib-filter-glass-1));backdrop-filter:var(--b-search-bar-glass, var(--ib-filter-glass-1));appearance:none;color:var(--b-search-bar-normal-text-color);min-width:0;position:relative;z-index:1;border-radius:var(--b-search-bar-radius, calc(var(--b-search-bar-height, var(--ib-top-bar-primary-control-height, 46px)) / 2));transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),color var(--ib-duration-normal) var(--ib-ease-standard),opacity var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard),backdrop-filter var(--ib-duration-moderate) var(--ib-ease-standard),border-radius var(--ib-duration-moderate) var(--ib-ease-standard)}#search-wrap .search-bar input[type=search][data-v-f785eb33]::-webkit-search-cancel-button,#search-wrap .search-bar input[type=search][data-v-f785eb33]::-webkit-search-decoration,#search-wrap .search-bar input[type=search][data-v-f785eb33]::-webkit-search-results-button,#search-wrap .search-bar input[type=search][data-v-f785eb33]::-webkit-search-results-decoration{-webkit-appearance:none;appearance:none;display:none}#search-wrap .search-bar input[data-v-f785eb33]::placeholder{color:var(--b-search-bar-normal-placeholder-color);opacity:1;transition:color var(--ib-duration-normal) var(--ib-ease-standard)}#search-wrap .search-bar input[data-v-f785eb33]:focus{background-color:var(--b-search-bar-focus-color)}#search-wrap .search-bar:hover:not(:focus-within) input[data-v-f785eb33]{color:var(--b-search-bar-hover-text-color);background:var(--b-search-bar-hover-color)}#search-wrap .search-bar:hover:not(:focus-within) input[data-v-f785eb33]::placeholder{color:var(--b-search-bar-hover-placeholder-color)}#search-wrap .search-bar:focus-within input[data-v-f785eb33]{color:var(--b-search-bar-focus-text-color)}#search-wrap .search-bar:focus-within input[data-v-f785eb33]::placeholder{color:var(--b-search-bar-focus-placeholder-color)}#search-wrap .search-bar.focus input[data-v-f785eb33]{border-color:var(--ib-theme-color);border-radius:var(--ib-radius);box-shadow:0 0 0 2px var(--ib-theme-color),0 6px 16px var(--ib-theme-color-40),inset 0 0 6px var(--ib-theme-color-30)}#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]{position:absolute;color:var(--b-search-bar-normal-icon-color);background:transparent;isolation:isolate;transition:color .28s ease}#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]:before{content:\"\";position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:50%;pointer-events:none;z-index:0;background:var(--ib-theme-color);filter:blur(4px);opacity:0;transform:translate(-50%,-50%) scale(.25);transition:transform .42s cubic-bezier(.22,1,.36,1),opacity .32s ease}#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]>*{position:relative;z-index:1}#search-wrap .search-bar:hover .search-submit-btn[data-v-f785eb33],#search-wrap .search-bar:focus-within .search-submit-btn[data-v-f785eb33],#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]:hover,#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]:focus-visible{color:var(--b-search-bar-hover-icon-color, var(--ib-theme-color))}#search-wrap .search-bar:hover .search-submit-btn[data-v-f785eb33]:before,#search-wrap .search-bar:focus-within .search-submit-btn[data-v-f785eb33]:before,#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]:hover:before,#search-wrap .search-bar .search-submit-btn[data-v-f785eb33]:focus-visible:before{opacity:.4;transform:translate(-50%,-50%) scale(1.1)}#search-wrap #search-dropdown[data-v-f785eb33]{position:absolute;margin-top:calc(var(--ib-base-font-size) * .5);width:100%;padding:calc(var(--ib-base-font-size) * .5);font-size:calc(var(--ib-base-font-size) * 1);line-height:calc(var(--ib-base-font-size) * 1.5);outline:2px solid transparent;outline-offset:2px;max-height:420px;overflow-y:auto!important;z-index:1000}#search-wrap #search-dropdown[data-v-f785eb33]:hover{display:block}#search-wrap #search-dropdown .title[data-v-f785eb33]{font-size:calc(var(--ib-base-font-size) * 1.125);line-height:calc(var(--ib-base-font-size) * 1.75);font-weight:500}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item[data-v-f785eb33]{position:relative;cursor:pointer;transition-duration:.3s;border-radius:var(--ib-interactive-radius);transition:background-color var(--ib-duration-normal) var(--ib-ease-standard)}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .hot-search-icon[data-v-f785eb33]{object-fit:contain;display:inline-block;height:16px;width:auto;max-width:24px;vertical-align:baseline;flex-shrink:0;position:relative;z-index:inherit;margin:0;padding:0;border:none;background:none}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .index[data-v-f785eb33]{min-width:calc(var(--ib-base-font-size) * 1);text-align:center;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);font-weight:var(--ib-font-weight-bold)}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .index.top-1[data-v-f785eb33]{--un-text-opacity:1;color:rgb(239 68 68 / var(--un-text-opacity))}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .index.top-2[data-v-f785eb33]{--un-text-opacity:1;color:rgb(249 115 22 / var(--un-text-opacity))}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .index.top-3[data-v-f785eb33]{--un-text-opacity:1;color:rgb(234 179 8 / var(--un-text-opacity))}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .index.normal[data-v-f785eb33]{color:var(--ib-text-3)}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item .keyword[data-v-f785eb33]{flex:1 1 0%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:calc(var(--ib-base-font-size) * 1);line-height:calc(var(--ib-base-font-size) * 1.5)}#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item[data-v-f785eb33]:hover,#search-wrap #search-dropdown .hot-search-section .hot-search-container .hot-search-item[data-v-f785eb33]:focus-visible{background-color:var(--ib-fill-2)}#search-wrap #search-dropdown .divider[data-v-f785eb33]{margin-left:calc(var(--ib-base-font-size) * .5);margin-right:calc(var(--ib-base-font-size) * .5);margin-top:calc(var(--ib-base-font-size) * .25);margin-bottom:calc(var(--ib-base-font-size) * .25);height:1px;background-color:var(--ib-border-color)}#search-wrap #search-dropdown .history-section .history-item-container .history-item[data-v-f785eb33]{position:relative;cursor:pointer;transition-duration:.3s;border-radius:var(--ib-radius-half);background-color:var(--ib-fill-1);padding-top:calc(var(--ib-base-font-size) * .5);padding-bottom:calc(var(--ib-base-font-size) * .5);padding-left:calc(var(--ib-base-font-size) * 1.5);padding-right:calc(var(--ib-base-font-size) * 1.5)}#search-wrap #search-dropdown .history-section .history-item-container .history-item[data-v-f785eb33]:hover{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}#search-wrap #search-dropdown .history-section .history-item-container .history-item.active[data-v-f785eb33]{background-color:var(--ib-fill-2);color:var(--ib-theme-color);--un-shadow:var(--ib-shadow-1),var(--ib-shadow-edge-glow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}#search-wrap #search-suggestion[data-v-f785eb33]{position:absolute;margin-top:calc(var(--ib-base-font-size) * .5);width:100%;padding:calc(var(--ib-base-font-size) * .5);font-size:calc(var(--ib-base-font-size) * 1);line-height:calc(var(--ib-base-font-size) * 1.5);outline:2px solid transparent;outline-offset:2px;max-height:420px;overflow-y:auto!important;z-index:1000}#search-wrap #search-suggestion[data-v-f785eb33]:hover{display:block}#search-wrap #search-suggestion .suggestion-item[data-v-f785eb33]{width:100%;cursor:pointer;border-radius:var(--ib-radius);padding-left:calc(var(--ib-base-font-size) * 1);padding-right:calc(var(--ib-base-font-size) * 1);padding-top:calc(var(--ib-base-font-size) * .5);padding-bottom:calc(var(--ib-base-font-size) * .5);letter-spacing:.05em;transition-duration:.3s}#search-wrap #search-suggestion .suggestion-item[data-v-f785eb33]:not(:first-child){margin-top:calc(var(--ib-base-font-size) * .25)}#search-wrap #search-suggestion .suggestion-item[data-v-f785eb33]:hover{background-color:var(--ib-fill-2)}#search-wrap #search-suggestion .suggestion-item.active[data-v-f785eb33]{background-color:var(--ib-fill-2);--un-shadow:var(--ib-shadow-1),var(--ib-shadow-edge-glow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}#search-wrap.search-wrap--top-bar[data-v-f785eb33]{--b-search-bar-glass: none}@media (max-width: 767px){#search-wrap.search-wrap--top-bar #search-dropdown[data-v-f785eb33],#search-wrap.search-wrap--top-bar #search-suggestion[data-v-f785eb33]{max-height:calc(100dvh - var(--ib-top-bar-height) - 12px)}#search-wrap.search-wrap--top-bar #search-dropdown .hot-search-container[data-v-f785eb33]{grid-template-columns:minmax(0,1fr)}}.select-trigger[data-v-66ff3f8a]{transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard)}.select-trigger[data-v-66ff3f8a]:hover{background-color:var(--ib-fill-2)}.select-trigger.is-disabled[data-v-66ff3f8a]{cursor:not-allowed;opacity:.5}.select-trigger.is-disabled[data-v-66ff3f8a]:hover{background-color:var(--ib-fill-1)}.dropdown-up-enter-active[data-v-66ff3f8a],.dropdown-up-leave-active[data-v-66ff3f8a]{transition:opacity .3s ease,translate .3s ease,filter .3s ease}.dropdown-up-enter-from[data-v-66ff3f8a],.dropdown-up-leave-to[data-v-66ff3f8a]{opacity:0;translate:0 12px;filter:blur(4px)}.ctrl-btn[data-v-f731feb5]{--b-button-width: 40px;--b-button-height: 40px;--b-button-border-width: 1px;--b-button-color: var(--ib-elevated);--b-button-color-hover: var(--ib-elevated-hover);--b-button-shadow: var(--ib-shadow-1);--b-button-shadow-hover: var(--ib-shadow-2);--b-button-shadow-active: var(--ib-shadow-1)}.ctrl-btn[data-v-f731feb5] .ib-local-icon{width:20px;height:20px;flex-shrink:0}.ctrl-btn[data-v-f731feb5]:after{position:absolute;left:-6px;right:-6px;z-index:-1;width:calc(100% + 12px);height:calc(100% + 12px);content:\"\"}.sidebar-edit-button.active[data-v-f731feb5]{background-color:var(--ib-theme-color)!important;--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity))}.dark .sidebar-edit-button.active[data-v-f731feb5]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-text-opacity:1 !important;color:rgb(0 0 0 / var(--un-text-opacity))!important}.left-side[data-v-f731feb5]{left:0}.right-side[data-v-f731feb5]{right:var(--ib-page-scrollbar-gutter, 0px)}.sidebar-edge[data-v-f731feb5]{position:absolute;top:0;height:100%;transition-duration:.3s;width:var(--ib-edge-hit-area)}.sidebar-edge[data-v-f731feb5]:hover{width:var(--ib-edge-hover-area)}.sidebar-edge-left[data-v-f731feb5]{left:0}.sidebar-edge-right[data-v-f731feb5]{right:0}.left-side .sidebar-content[data-v-f731feb5]{--un-translate-x: calc(-50% - 6px) ;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:.6}.left-side .sidebar-content.hover[data-v-f731feb5]{--un-translate-x:0;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:1}.hide.left-side .sidebar-content[data-v-f731feb5]{pointer-events:none;--un-translate-x:-100%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.right-side .sidebar-content[data-v-f731feb5]{--un-translate-x: calc(50% + 6px) ;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:.6}.right-side .sidebar-content.hover[data-v-f731feb5],.left-side .sidebar-content.editing[data-v-f731feb5],.right-side .sidebar-content.editing[data-v-f731feb5]{--un-translate-x:0;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:1}.hide.right-side .sidebar-content[data-v-f731feb5]{pointer-events:none;--un-translate-x:100%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.b-slider[data-v-562519b2]{--b-border-width: 2px;--b-slider-height: 10px;--b-slider-width: 100%;--b-slider-label-width: 3em;--b-slider-input-width: 6em;--b-thumb-width: calc(20px - var(--b-border-width));--b-thumb-height: calc(20px - var(--b-border-width))}.slider-label[data-v-562519b2]{flex:none;min-width:var(--b-slider-label-width);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.slider-input[data-v-562519b2]{flex:none;width:var(--b-slider-input-width)}.slider-input[data-v-562519b2] input{min-width:0;font-variant-numeric:tabular-nums;text-align:right;appearance:textfield}.slider-input[data-v-562519b2] input::-webkit-inner-spin-button,.slider-input[data-v-562519b2] input::-webkit-outer-spin-button{appearance:none;margin:0}.slider-unit[data-v-562519b2]{color:var(--ib-text-2);font-size:var(--ib-font-size-control)}input[type=range][data-v-562519b2]{background:transparent;border:0}input[type=range][data-v-562519b2]::-webkit-slider-runnable-track{height:var(--b-slider-height);background:linear-gradient(to right,var(--ib-theme-color) var(--b-slider-progress, 0%),var(--ib-fill-1) var(--b-slider-progress, 0%)) no-repeat;border-radius:var(--b-slider-height);box-shadow:inset 0 0 0 var(--b-border-width) var(--ib-border-color)}input[type=range][data-v-562519b2]::-webkit-slider-thumb{width:var(--b-thumb-height);height:var(--b-thumb-height);-webkit-appearance:none;appearance:none;border-radius:var(--b-thumb-height);--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));cursor:pointer;--un-ring-width:2px;--un-ring-offset-shadow:var(--un-ring-inset) 0 0 0 var(--un-ring-offset-width) var(--un-ring-offset-color);--un-ring-shadow:var(--un-ring-inset) 0 0 0 calc(var(--un-ring-width) + var(--un-ring-offset-width)) var(--un-ring-color);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow);--un-ring-color:var(--ib-border-color) ;transition-duration:.3s;margin-top:calc((var(--b-slider-height) - var(--b-thumb-height)) / 2)}input[type=range][data-v-562519b2]::-webkit-slider-thumb:hover{--un-ring-color:var(--ib-theme-color) }input[type=range][data-v-562519b2]::-moz-range-track{height:var(--b-slider-height);background:linear-gradient(to right,var(--ib-theme-color) var(--b-slider-progress, 0%),var(--ib-fill-1) var(--b-slider-progress, 0%)) no-repeat;border-radius:var(--b-slider-height);box-shadow:inset 0 0 0 var(--b-border-width) var(--ib-border-color)}input[type=range][data-v-562519b2]::-moz-range-progress{height:var(--b-slider-height);background:var(--ib-theme-color);border-radius:var(--b-slider-height)}input[type=range][data-v-562519b2]::-moz-range-thumb{width:var(--b-thumb-height);height:var(--b-thumb-height);-webkit-appearance:none;appearance:none;border-radius:var(--b-thumb-height);--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));cursor:pointer;--un-ring-width:2px;--un-ring-offset-shadow:var(--un-ring-inset) 0 0 0 var(--un-ring-offset-width) var(--un-ring-offset-color);--un-ring-shadow:var(--un-ring-inset) 0 0 0 calc(var(--un-ring-width) + var(--un-ring-offset-width)) var(--un-ring-color);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow);--un-ring-color:var(--ib-border-color) ;transition-duration:.3s}input[type=range][data-v-562519b2]::-moz-range-thumb:hover{--un-ring-color:var(--ib-theme-color) }.loading-container[data-v-8857458d]{overflow:hidden;transition:opacity .2s ease-in-out;contain:layout style paint}.loading-visible[data-v-8857458d]{visibility:visible;opacity:1;min-height:100px;padding:2rem 0}.loading-hidden[data-v-8857458d]{visibility:visible;opacity:0;position:absolute;pointer-events:none;min-height:0;padding:0}.loading-keep-space[data-v-8857458d]{visibility:hidden;opacity:0;min-height:100px;padding:2rem 0}.loading-content[data-v-8857458d]{transform:translateZ(0);will-change:transform,opacity}.fade-scale-enter-active[data-v-8857458d],.fade-scale-leave-active[data-v-8857458d]{transition:opacity .2s ease}.fade-scale-enter-from[data-v-8857458d],.fade-scale-leave-to[data-v-8857458d]{opacity:0}.drawer-enter-active[data-v-7a8210ea],.drawer-leave-active[data-v-7a8210ea]{transition:transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.drawer-enter-from[data-v-7a8210ea],.drawer-leave-to[data-v-7a8210ea]{transform:translate(100%)}@media (prefers-reduced-motion: reduce){.drawer-enter-active[data-v-7a8210ea],.drawer-leave-active[data-v-7a8210ea],.drawer-enter-from[data-v-7a8210ea],.drawer-leave-to[data-v-7a8210ea]{transition:none;transform:none}}.notifications-drawer__loading-layer[data-v-7a8210ea]{display:flex;align-items:center;justify-content:center}.notifications-drawer__title[data-v-7a8210ea]{margin:0;font-size:var(--ib-font-size-heading);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-heading)}.top-bar-item-editor[data-v-aa14bb00]{display:contents}.top-bar-item-editor--editing[data-v-aa14bb00]{display:inline-flex;box-sizing:border-box;min-width:24px;min-height:var(--ib-control-height);align-items:center}.top-bar-item-editor--editing[data-layout-edit-target=topbar-search][data-v-aa14bb00]{width:100%}.ib-bili-switcher[data-v-aedb5979]{--ib-segment-item-active-bg-white: rgba(255, 255, 255, .3);--ib-segment-item-active-shadow-white: none;--ib-control-label-weight: var(--ib-control-brand-label-weight);flex:none}.ib-bili-switcher.ib-segment-control--solid[data-v-aedb5979]{--ib-segment-surface-background: var(--ib-elevated-solid)}.ib-bili-switcher--white[data-v-aedb5979]:not(.ib-segment-control--solid){--ib-segment-surface-background: var(--ib-control-background-white);--ib-segment-surface-shadow: none;--ib-segment-item-color: white;--ib-segment-item-hover-current-color: white;--ib-segment-item-hover-current-bg: var(--ib-segment-item-hover-bg-white);--ib-segment-item-focus-color: white;--ib-segment-item-focus-bg: var(--ib-segment-item-hover-bg-white);--ib-segment-item-current-color: white}.ib-bili-switcher--white.ib-segment-control--static[data-v-aedb5979]:not(.ib-segment-control--solid){--ib-segment-item-active-bg: var(--ib-segment-item-active-bg-white);--ib-segment-item-active-shadow: var(--ib-segment-item-active-shadow-white);--ib-segment-item-current-color: white}.top-bar-switcher-editor-anchor[data-v-aedb5979]{position:relative;display:inline-flex;min-width:24px;min-height:var(--ib-control-height);align-items:center}.ib-bili-switcher-button[data-v-aedb5979]{display:grid;place-items:center}.ib-bili-switcher-button__full[data-v-aedb5979]{display:none}.ib-bili-switcher-button__short[data-v-aedb5979]{display:block}@media (min-width: 1280px){.ib-bili-switcher-button[data-v-aedb5979]{padding-inline:var(--ib-control-item-padding-x-wide)}.ib-bili-switcher-button__full[data-v-aedb5979]{display:block}.ib-bili-switcher-button__short[data-v-aedb5979]{display:none}}@media (max-width: 640px){.ib-bili-switcher[data-v-aedb5979]{display:none}.top-bar-switcher-editor-anchor--editing .ib-bili-switcher[data-v-aedb5979]{display:flex}}.link-item[data-v-f731cfe9]{margin-bottom:calc(var(--ib-base-font-size) * .25);font-size:calc(var(--ib-base-font-size) * .875);line-height:calc(var(--ib-base-font-size) * 1.25)}.link-item[data-v-f731cfe9]:last-of-type{margin-bottom:0}.link-item a[data-v-f731cfe9]{min-width:160px;height:38px;display:flex;align-items:center;border-radius:var(--ib-menu-item-radius);padding-top:calc(var(--ib-base-font-size) * .5);padding-bottom:calc(var(--ib-base-font-size) * .5);padding-left:calc(var(--ib-base-font-size) * 1);padding-right:calc(var(--ib-base-font-size) * .75);text-wrap:nowrap;transition-duration:.3s}.link-item a[data-v-f731cfe9]:hover{background-color:var(--ib-fill-2)}.svg-icon[data-v-f731cfe9]{margin-right:calc(var(--ib-base-font-size) * .75);width:2em;height:2em;overflow:hidden;fill:currentColor;vertical-align:bottom}.icon[data-v-f731cfe9]{margin-right:calc(var(--ib-base-font-size) * .75);width:2em;height:2em;overflow:hidden;background-color:var(--ib-content-solid);fill:currentColor;vertical-align:bottom;display:grid;flex-shrink:0;place-items:center;border-radius:50%;font-size:1.25em;border-width:1px;border-color:var(--ib-border-color)}.icon svg[data-v-f731cfe9]{width:1.25em;height:1.25em}.channel-icon[data-v-2d551061]{display:inline-grid;place-items:center;flex:none;width:var(--ib-control-icon-size);height:var(--ib-control-icon-size)}.channel-icon svg[data-v-2d551061]{width:100%;height:100%;fill:currentColor}.channel-icon i[data-v-2d551061]{font-size:var(--ib-control-icon-size)}.pinned-channels-anchor[data-v-826e1ae3]{position:relative;flex:none;min-width:var(--ib-control-height)}.pinned-channels[data-v-826e1ae3]{--ib-segment-item-color: var(--ib-text-1)}.pinned-channels--collapsed[data-v-826e1ae3]{justify-content:center}.pinned-channels.ib-segment-control--solid[data-v-826e1ae3]{--ib-segment-surface-background: var(--ib-elevated-solid)}.pinned-channels.white-theme[data-v-826e1ae3]{--ib-segment-item-color: white;--ib-segment-item-hover-current-color: white;--ib-segment-item-hover-current-bg: var(--ib-segment-item-hover-bg-white);--ib-segment-surface-background: var(--ib-control-background-white)}.pinned-measure[data-v-826e1ae3]{position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;overflow:hidden;top:0;left:0}.pinned-panel[data-v-826e1ae3]{position:absolute;z-index:999;box-sizing:border-box;padding:var(--ib-space-2);overflow-y:auto;scrollbar-gutter:stable;overscroll-behavior:contain;color:var(--ib-text-1)}.pinned-panel__row[data-v-826e1ae3]{display:flex;align-items:center;gap:var(--ib-space-2);width:100%;min-height:var(--ib-control-height);padding:var(--ib-space-2);border-radius:var(--ib-interactive-radius);text-align:start;white-space:normal;overflow-wrap:anywhere;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.pinned-panel__row[data-v-826e1ae3]:hover{background:var(--ib-fill-2)}.pinned-panel__manage[data-v-826e1ae3]{margin-top:var(--ib-space-2);color:var(--ib-theme-color)}.top-bar-enter-active[data-v-f0a25660],.top-bar-leave-active[data-v-f0a25660]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.top-bar-enter-from[data-v-f0a25660],.top-bar-leave-to[data-v-f0a25660]{opacity:0;transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}.slide-in-enter-active[data-v-f0a25660],.slide-in-leave-active[data-v-f0a25660]{transition:opacity .25s var(--ib-ease-standard, ease),transform .25s var(--ib-ease-standard, ease),margin-top .25s var(--ib-ease-standard, ease);pointer-events:none}.slide-in-leave-to[data-v-f0a25660],.slide-in-enter-from[data-v-f0a25660]{margin-top:-10px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.slide-out-enter-active[data-v-f0a25660],.slide-out-leave-active[data-v-f0a25660]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease);pointer-events:none}.slide-out-leave-to[data-v-f0a25660],.slide-out-enter-from[data-v-f0a25660]{--un-translate-y:calc(var(--ib-base-font-size) * -1) !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0;--b-search-bar-glass: blur(0px) saturate(100%)}.fade-enter-active[data-v-f0a25660],.fade-leave-active[data-v-f0a25660]{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.3s}.fade-leave-to[data-v-f0a25660],.fade-enter-from[data-v-f0a25660]{opacity:0}.hide[data-v-f0a25660]{transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}[data-v-f0a25660] .search-bar input:not(:focus,:focus-within){border-color:var(--ib-border-color)!important;--un-shadow:var(--ib-shadow-1) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.ib-popover[data-v-f0a25660]{position:absolute;overflow:hidden;border-radius:var(--ib-popover-radius);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1)}.ib-popover[data-v-f0a25660]:after{content:\"\"}.ib-popover[data-v-f0a25660]:after{width:100%;height:100px;opacity:1}.ib-popover[data-v-f0a25660]:after{position:absolute;top:-30px;left:50%;z-index:-1}.ib-popover[data-v-f0a25660]:after{--un-translate-x:-50%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.logo.activated[data-v-f0a25660]{background-color:var(--ib-theme-color)}.logo.activated svg[data-v-f0a25660]{--un-fill-opacity:1 !important;fill:rgb(255 255 255 / var(--un-fill-opacity))!important;filter:none!important}.right-side .avatar[data-v-f0a25660]{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar[data-v-f0a25660]:hover:after,.right-side .avatar.hover[data-v-f0a25660]:after{position:absolute;right:0;top:20px;width:110px;height:120px;content:\"\"}.right-side .avatar .avatar-img[data-v-f0a25660],.right-side .avatar .avatar-shadow[data-v-f0a25660]{flex-shrink:0;background-size:cover;background-position:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar .avatar-img.hover[data-v-f0a25660],.right-side .avatar .avatar-shadow.hover[data-v-f0a25660]{--un-translate-y:50px;--un-translate-x:-36px;--un-scale-x:1.95;--un-scale-y:1.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-img[data-v-f0a25660]{z-index:1}.right-side .avatar .avatar-shadow[data-v-f0a25660]{pointer-events:none;position:absolute;top:0;z-index:0;opacity:0;--un-blur:blur(4px);filter:var(--un-blur) var(--un-brightness) var(--un-contrast) var(--un-drop-shadow) var(--un-grayscale) var(--un-hue-rotate) var(--un-invert) var(--un-saturate) var(--un-sepia)}.right-side .avatar .avatar-shadow.hover[data-v-f0a25660]{opacity:.6}.right-side .avatar .vip-img.hover[data-v-f0a25660]{--un-translate-y:86px;--un-translate-x:-12px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-dot[data-v-f0a25660]{top:0;right:0;z-index:10}.right-side .avatar .avatar-dot.hover[data-v-f0a25660]{--un-translate-y:35px;--un-translate-x:-20px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .unread-num-dot[data-v-f0a25660]{position:absolute;top:-2px;right:-2px;border-radius:var(--ib-badge-radius);padding-left:calc(var(--ib-base-font-size) * .25)!important;padding-right:calc(var(--ib-base-font-size) * .25)!important;z-index:6;min-width:14px;height:14px;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);line-height:1;display:grid;place-items:center;background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--ib-shadow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.right-side .unread-dot[data-v-f0a25660]{position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color)}.right-side .right-side-item[data-v-f0a25660]{position:relative;display:flex;align-items:center;color:var(--ib-text-1)}.right-side .right-side-item:not(.avatar) a[data-v-f0a25660],.right-side .right-side-item .notifications[data-v-f0a25660]{position:relative;z-index:5;display:grid;place-items:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius);font-size:var(--ib-control-icon-size);filter:drop-shadow(0 0 4px var(--ib-bg))}.right-side .right-side-item.active>a[data-v-f0a25660],.right-side .right-side-item.active>.top-bar-item-editor>a[data-v-f0a25660],.right-side .right-side-item>a[data-v-f0a25660]:hover,.right-side .right-side-item>.top-bar-item-editor>a[data-v-f0a25660]:hover,.right-side .right-side-item .notifications[data-v-f0a25660]:hover,.right-side .right-side-item .notifications[data-v-f0a25660]:active{background-color:var(--ib-fill-2)}.right-side .right-side-item.active>a.white-icon[data-v-f0a25660],.right-side .right-side-item.active>.top-bar-item-editor>a.white-icon[data-v-f0a25660],.right-side .right-side-item>a:hover.white-icon[data-v-f0a25660],.right-side .right-side-item>.top-bar-item-editor>a:hover.white-icon[data-v-f0a25660],.right-side .right-side-item .notifications:hover.white-icon[data-v-f0a25660],.right-side .right-side-item .notifications:active.white-icon[data-v-f0a25660]{--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));--un-bg-opacity:.2}.right-side .right-side-item a.upload[data-v-f0a25660]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.right-side .right-side-item a.upload[data-v-f0a25660]:hover,.right-side .right-side-item.active a.upload[data-v-f0a25660]{background-color:var(--ib-theme-color-40)}.right-side .right-side-item.active a.upload.white-icon[data-v-f0a25660]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .white-icon[data-v-f0a25660]{--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));filter:drop-shadow(0 0 4px rgba(0,0,0,.6))!important}.right-side .right-side-item .white-icon.upload[data-v-f0a25660]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.2 !important;filter:none!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.right-side .right-side-item .white-icon.upload[data-v-f0a25660]:hover{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .login[data-v-f0a25660]{width:auto!important;display:flex!important;align-items:center;background-color:var(--ib-theme-color-10);border-radius:9999px;padding-left:calc(var(--ib-base-font-size) * 1)!important;padding-right:calc(var(--ib-base-font-size) * 1)!important;font-size:calc(var(--ib-base-font-size) * 1)!important;line-height:calc(var(--ib-base-font-size) * 1.5)!important;color:var(--ib-theme-color)!important}.right-side .right-side-item .login[data-v-f0a25660]:hover{background-color:var(--ib-theme-color)!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.top-bar-logo__fixed[data-v-f0a25660]{display:flex;align-items:center;gap:var(--ib-space-2);flex:none}.ib-popover[data-v-f0a25660]{position:fixed;z-index:999}.logo[data-v-f0a25660]{box-sizing:border-box;width:var(--ib-top-bar-primary-control-height);height:var(--ib-top-bar-primary-control-height);padding:0;border:0;border-radius:var(--ib-top-bar-primary-control-radius);background:transparent;color:var(--ib-theme-color);transition:color var(--ib-duration-moderate) var(--ib-ease-standard),background-color var(--ib-duration-moderate) var(--ib-ease-standard)}.logo[data-v-f0a25660]:hover{background:var(--ib-theme-color);color:#fff}.logo--brand[data-v-f0a25660]{display:inline-flex;width:auto;padding-inline:var(--ib-space-2)}.logo--brand .icon[data-v-f0a25660]{display:none}.logo--white[data-v-f0a25660]{color:#fff}.logo--brand.logo--white[data-v-f0a25660]:hover:not(.activated){background:#fff3}.logo.activated[data-v-f0a25660]{background-color:var(--ib-theme-color);color:#fff}.logo.activated svg[data-v-f0a25660]{fill:#fff!important;filter:none!important}.logo__brand[data-v-f0a25660]{width:var(--ib-top-bar-brand-logo-width);height:var(--ib-top-bar-brand-logo-height);flex:none;background:currentColor;mask-position:center;mask-repeat:no-repeat;mask-size:contain;-webkit-mask-position:center;-webkit-mask-repeat:no-repeat;-webkit-mask-size:contain;filter:drop-shadow(0 0 4px currentColor)}.home-button[data-v-f0a25660]{width:var(--ib-top-bar-primary-control-height);height:var(--ib-top-bar-primary-control-height);border-radius:var(--ib-top-bar-primary-control-radius)}.home-button .home-icon[data-v-f0a25660]{transition:color var(--ib-duration-moderate) var(--ib-ease-standard),filter var(--ib-duration-moderate) var(--ib-ease-standard),transform var(--ib-duration-moderate) var(--ib-ease-emphasized)}.home-button:hover .home-icon[data-v-f0a25660]{color:#fff!important;filter:none!important}.top-bar-logo[data-v-f0a25660]{min-width:0;flex:0 1 auto}@media (max-width: 767px){.logo--brand[data-v-f0a25660]{display:grid;width:var(--ib-top-bar-primary-control-height);padding-inline:0}.logo--brand .logo__brand[data-v-f0a25660]{display:none}.logo--brand .icon[data-v-f0a25660]{display:block}}@media (prefers-reduced-motion: reduce){.logo[data-v-f0a25660]{transition:none}}.open-tabs-dialog[data-v-fd406a7e]{display:flex;flex-direction:column;gap:var(--ib-space-4)}.open-tabs-dialog p[data-v-fd406a7e]{margin:0}.open-tabs-dialog__message[data-v-fd406a7e]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.open-tabs-dialog__status[data-v-fd406a7e]{display:flex;flex-direction:column;gap:var(--ib-space-2);color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.open-tabs-dialog__track[data-v-fd406a7e]{height:var(--ib-space-2);overflow:hidden;border-radius:var(--ib-badge-radius);background:var(--ib-fill-2)}.open-tabs-dialog__fill[data-v-fd406a7e]{transition:width var(--ib-duration-fast) var(--ib-ease-standard)}.open-tabs-dialog__error[data-v-fd406a7e]{color:var(--ib-error-color)}.open-tabs-dialog__actions[data-v-fd406a7e]{display:flex;justify-content:flex-end;gap:var(--ib-space-2)}.favorites-resources-replacing[data-v-ab7331d4]{opacity:.35}.activated-category[data-v-ab7331d4]{background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity))}.favorite-category-label[data-v-ab7331d4]{display:block;min-width:0;overflow:hidden;white-space:nowrap}.favorite-category-label__text[data-v-ab7331d4]{display:block;width:max-content;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.favorite-category-label__text.is-marquee[data-v-ab7331d4]{max-width:none;overflow:visible;text-overflow:clip;animation:favorite-category-marquee-ab7331d4 var(--favorite-category-marquee-duration) linear infinite alternate;will-change:transform}@media (prefers-reduced-motion: reduce){.favorite-category-label__text.is-marquee[data-v-ab7331d4]{max-width:100%;overflow:hidden;text-overflow:ellipsis;animation:none}}.pop-cover-icon-btn[data-v-8f8d798a]{transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.pop-cover-icon-btn--theme[data-v-8f8d798a]:hover{background-color:var(--ib-theme-color)}.pop-cover-icon-btn--error[data-v-8f8d798a]:hover{background-color:var(--ib-error-color)}@media (prefers-reduced-motion: reduce){.pop-cover-icon-btn[data-v-8f8d798a]{transition:none}}.tab[data-v-f640efff]{position:relative;color:var(--ib-text-2);font-weight:var(--ib-font-weight-semibold)}.tab[data-v-f640efff]:after{position:absolute;bottom:0;left:0;z-index:-1;width:100%;height:12px;--un-scale-x:0;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));background-color:var(--ib-theme-color);opacity:0;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.2s;content:\"\"}.tab-selected[data-v-f640efff]{color:var(--ib-text-1)}.tab-selected[data-v-f640efff]:after{--un-scale-x:.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:.4}.tab[data-v-2d73c30f]{position:relative;color:var(--ib-text-2);font-weight:var(--ib-font-weight-semibold)}.tab[data-v-2d73c30f]:after{position:absolute;bottom:0;left:0;z-index:-1;width:100%;height:12px;--un-scale-x:0;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));background-color:var(--ib-theme-color);opacity:0;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.2s;content:\"\"}.tab-selected[data-v-2d73c30f]{color:var(--ib-text-1)}.tab-selected[data-v-2d73c30f]:after{--un-scale-x:.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:.4}.moments-pop[data-v-2d73c30f] .moments-pop__copy{display:flex;flex-direction:column}.moments-pop[data-v-2d73c30f] .moments-pop__title{display:block;overflow:visible;text-overflow:unset;-webkit-line-clamp:unset;line-clamp:unset}.moments-pop__list[data-v-2d73c30f]{overflow-anchor:none}.moments-pop__item-no-move[data-v-2d73c30f]{transition:none}.moments-pop__last-seen[data-v-2d73c30f]{display:flex;align-items:center;gap:var(--ib-space-2);padding:var(--ib-space-1) var(--ib-space-2);color:var(--ib-theme-color);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);white-space:nowrap}.moments-pop__last-seen[data-v-2d73c30f]:before,.moments-pop__last-seen[data-v-2d73c30f]:after{flex:1;height:1px;background:var(--ib-border-color);content:\"\"}.moments-pop__byline[data-v-2d73c30f]{margin-top:auto;padding-top:var(--ib-space-1)}.moments-pop__author[data-v-2d73c30f]{display:block;overflow:hidden;font-weight:var(--ib-font-weight-regular);text-overflow:ellipsis;white-space:nowrap;-webkit-line-clamp:unset;line-clamp:unset}.notification-badge[data-v-0298429b]{min-width:var(--ib-space-4);max-width:var(--ib-space-8);margin-left:var(--ib-space-3);overflow:hidden;transition:min-width var(--ib-duration-normal) var(--ib-ease-standard),max-width var(--ib-duration-normal) var(--ib-ease-standard),margin-left var(--ib-duration-normal) var(--ib-ease-standard),padding-inline var(--ib-duration-normal) var(--ib-ease-standard),opacity var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-standard)}.notification-badge-enter-from[data-v-0298429b],.notification-badge-leave-to[data-v-0298429b]{min-width:0;max-width:0;margin-left:0;padding-inline:0;opacity:0;transform:scale(.8)}.top-bar-enter-active[data-v-73224800],.top-bar-leave-active[data-v-73224800]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.top-bar-enter-from[data-v-73224800],.top-bar-leave-to[data-v-73224800]{opacity:0;transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}.slide-in-enter-active[data-v-73224800],.slide-in-leave-active[data-v-73224800]{transition:opacity .25s var(--ib-ease-standard, ease),transform .25s var(--ib-ease-standard, ease),margin-top .25s var(--ib-ease-standard, ease);pointer-events:none}.slide-in-leave-to[data-v-73224800],.slide-in-enter-from[data-v-73224800]{margin-top:-10px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.slide-out-enter-active[data-v-73224800],.slide-out-leave-active[data-v-73224800]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease);pointer-events:none}.slide-out-leave-to[data-v-73224800],.slide-out-enter-from[data-v-73224800]{--un-translate-y:calc(var(--ib-base-font-size) * -1) !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0;--b-search-bar-glass: blur(0px) saturate(100%)}.fade-enter-active[data-v-73224800],.fade-leave-active[data-v-73224800]{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.3s}.fade-leave-to[data-v-73224800],.fade-enter-from[data-v-73224800]{opacity:0}.hide[data-v-73224800]{transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}[data-v-73224800] .search-bar input:not(:focus,:focus-within){border-color:var(--ib-border-color)!important;--un-shadow:var(--ib-shadow-1) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.ib-popover[data-v-73224800]{position:absolute;overflow:hidden;border-radius:var(--ib-popover-radius);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1)}.ib-popover[data-v-73224800]:after{content:\"\"}.ib-popover[data-v-73224800]:after{width:100%;height:100px;opacity:1}.ib-popover[data-v-73224800]:after{position:absolute;top:-30px;left:50%;z-index:-1}.ib-popover[data-v-73224800]:after{--un-translate-x:-50%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.logo.activated[data-v-73224800]{background-color:var(--ib-theme-color)}.logo.activated svg[data-v-73224800]{--un-fill-opacity:1 !important;fill:rgb(255 255 255 / var(--un-fill-opacity))!important;filter:none!important}.right-side .avatar[data-v-73224800]{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar[data-v-73224800]:hover:after,.right-side .avatar.hover[data-v-73224800]:after{position:absolute;right:0;top:20px;width:110px;height:120px;content:\"\"}.right-side .avatar .avatar-img[data-v-73224800],.right-side .avatar .avatar-shadow[data-v-73224800]{flex-shrink:0;background-size:cover;background-position:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar .avatar-img.hover[data-v-73224800],.right-side .avatar .avatar-shadow.hover[data-v-73224800]{--un-translate-y:50px;--un-translate-x:-36px;--un-scale-x:1.95;--un-scale-y:1.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-img[data-v-73224800]{z-index:1}.right-side .avatar .avatar-shadow[data-v-73224800]{pointer-events:none;position:absolute;top:0;z-index:0;opacity:0;--un-blur:blur(4px);filter:var(--un-blur) var(--un-brightness) var(--un-contrast) var(--un-drop-shadow) var(--un-grayscale) var(--un-hue-rotate) var(--un-invert) var(--un-saturate) var(--un-sepia)}.right-side .avatar .avatar-shadow.hover[data-v-73224800]{opacity:.6}.right-side .avatar .vip-img.hover[data-v-73224800]{--un-translate-y:86px;--un-translate-x:-12px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-dot[data-v-73224800]{top:0;right:0;z-index:10}.right-side .avatar .avatar-dot.hover[data-v-73224800]{--un-translate-y:35px;--un-translate-x:-20px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .unread-num-dot[data-v-73224800]{position:absolute;top:-2px;right:-2px;border-radius:var(--ib-badge-radius);padding-left:calc(var(--ib-base-font-size) * .25)!important;padding-right:calc(var(--ib-base-font-size) * .25)!important;z-index:6;min-width:14px;height:14px;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);line-height:1;display:grid;place-items:center;background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--ib-shadow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.right-side .unread-dot[data-v-73224800]{position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color)}.right-side .right-side-item[data-v-73224800]{position:relative;display:flex;align-items:center;color:var(--ib-text-1)}.right-side .right-side-item:not(.avatar) a[data-v-73224800],.right-side .right-side-item .notifications[data-v-73224800]{position:relative;z-index:5;display:grid;place-items:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius);font-size:var(--ib-control-icon-size);filter:drop-shadow(0 0 4px var(--ib-bg))}.right-side .right-side-item.active>a[data-v-73224800],.right-side .right-side-item.active>.top-bar-item-editor>a[data-v-73224800],.right-side .right-side-item>a[data-v-73224800]:hover,.right-side .right-side-item>.top-bar-item-editor>a[data-v-73224800]:hover,.right-side .right-side-item .notifications[data-v-73224800]:hover,.right-side .right-side-item .notifications[data-v-73224800]:active{background-color:var(--ib-fill-2)}.right-side .right-side-item.active>a.white-icon[data-v-73224800],.right-side .right-side-item.active>.top-bar-item-editor>a.white-icon[data-v-73224800],.right-side .right-side-item>a:hover.white-icon[data-v-73224800],.right-side .right-side-item>.top-bar-item-editor>a:hover.white-icon[data-v-73224800],.right-side .right-side-item .notifications:hover.white-icon[data-v-73224800],.right-side .right-side-item .notifications:active.white-icon[data-v-73224800]{--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));--un-bg-opacity:.2}.right-side .right-side-item a.upload[data-v-73224800]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.right-side .right-side-item a.upload[data-v-73224800]:hover,.right-side .right-side-item.active a.upload[data-v-73224800]{background-color:var(--ib-theme-color-40)}.right-side .right-side-item.active a.upload.white-icon[data-v-73224800]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .white-icon[data-v-73224800]{--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));filter:drop-shadow(0 0 4px rgba(0,0,0,.6))!important}.right-side .right-side-item .white-icon.upload[data-v-73224800]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.2 !important;filter:none!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.right-side .right-side-item .white-icon.upload[data-v-73224800]:hover{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .login[data-v-73224800]{width:auto!important;display:flex!important;align-items:center;background-color:var(--ib-theme-color-10);border-radius:9999px;padding-left:calc(var(--ib-base-font-size) * 1)!important;padding-right:calc(var(--ib-base-font-size) * 1)!important;font-size:calc(var(--ib-base-font-size) * 1)!important;line-height:calc(var(--ib-base-font-size) * 1.5)!important;color:var(--ib-theme-color)!important}.right-side .right-side-item .login[data-v-73224800]:hover{background-color:var(--ib-theme-color)!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.level[data-v-73224800] svg{width:25px;height:16px}.level--senior[data-v-73224800] svg{width:35px;height:16px}.level-next[data-v-73224800] svg .level-bg{--un-fill-opacity:1;fill:rgb(201 204 208 / var(--un-fill-opacity))}.lv6-entry--card[data-v-73224800]{width:100%;padding:calc(var(--ib-base-font-size) * .5)}.lv6-entry--card[data-v-73224800]:hover{background-color:var(--ib-fill-1)}.channel-info-item[data-v-73224800]{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;padding-top:calc(var(--ib-base-font-size) * .25);padding-bottom:calc(var(--ib-base-font-size) * .25);padding-left:calc(var(--ib-base-font-size) * .5);padding-right:calc(var(--ib-base-font-size) * .5);font-size:calc(var(--ib-base-font-size) * .875);line-height:calc(var(--ib-base-font-size) * 1.25)}.channel-info-item+.channel-info-item[data-v-73224800]:before{content:\"\";position:absolute;left:-4px;top:8px;bottom:8px;width:1px;background:var(--ib-border-color)}.channel-info-item[data-v-73224800]:hover{background:transparent}.channel-info-item:hover .num[data-v-73224800],.channel-info-item:hover>div[data-v-73224800]:last-child{color:var(--ib-theme-color)}.channel-info-item .num[data-v-73224800]{font-size:calc(var(--ib-base-font-size) * 1.25);line-height:calc(var(--ib-base-font-size) * 1.75);font-weight:600;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.2s}.channel-info-item .num+div[data-v-73224800]{margin-top:calc(var(--ib-base-font-size) * .25);font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);color:var(--ib-text-2);font-weight:600;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.2s}.watch-later-removed-mask[data-v-ec1469b5]{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--ib-space-2);border-radius:inherit;background:var(--ib-fill-4);-webkit-backdrop-filter:var(--ib-filter-glass-1, blur(20px));backdrop-filter:var(--ib-filter-glass-1, blur(20px));color:var(--ib-text-1, #fff);font-size:var(--ib-font-size-body);cursor:default}.watch-later-removed-text[data-v-ec1469b5]{margin:0}.watch-later-header-action[data-v-7d170112]{display:inline-flex;align-items:center;min-height:var(--ib-space-6);padding:0;border:0;background:transparent;color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);white-space:nowrap;cursor:pointer}.watch-later-header-action[data-v-7d170112]:active:not(:disabled){opacity:.7}.watch-later-header-action[data-v-7d170112]:disabled{opacity:.5;cursor:not-allowed}.top-bar-mode-switcher[data-v-231a9fc8]{position:absolute;top:0;right:calc(-1 * (var(--ib-control-height) + var(--ib-space-1)));display:flex;flex:none;align-items:center}.top-bar-mode-switcher__button[data-v-231a9fc8]{display:grid;width:var(--ib-control-height);height:var(--ib-control-height);padding:0;place-items:center;border:0;border-radius:var(--ib-control-radius);outline-offset:var(--ib-space-0-5);background:transparent;color:var(--ib-text-1);font-size:var(--ib-control-icon-size);cursor:pointer;filter:drop-shadow(0 0 4px var(--ib-bg));transition:color var(--ib-duration-moderate) var(--ib-ease-standard),background-color var(--ib-duration-moderate) var(--ib-ease-standard)}.top-bar-mode-switcher__button[data-v-231a9fc8]:hover,.top-bar-mode-switcher__button[data-v-231a9fc8]:active{background:var(--ib-fill-2)}.top-bar-mode-switcher__button--white[data-v-231a9fc8]{color:#fff;filter:drop-shadow(0 0 4px rgba(0,0,0,.6))}.top-bar-mode-switcher__button--white[data-v-231a9fc8]:hover,.top-bar-mode-switcher__button--white[data-v-231a9fc8]:active{background:#fff3}.top-bar-mode-switcher--native[data-v-231a9fc8]{top:50%;right:calc(var(--ib-native-top-bar-overflow, 0px) + var(--ib-space-2));width:var(--ib-control-height);height:var(--ib-control-height);z-index:1;transform:translateY(-50%)}.top-bar-mode-switcher--native .top-bar-mode-switcher__button[data-v-231a9fc8]{color:var(--ib-text-1);filter:none}.top-bar-mode-switcher[data-v-231a9fc8] .b-tooltip--placement-bottom-right{right:0}@media (max-width: 1279px){.top-bar-mode-switcher[data-v-231a9fc8]:not(.top-bar-mode-switcher--native){position:relative;top:auto;right:auto}}.top-bar-enter-active[data-v-bda8229c],.top-bar-leave-active[data-v-bda8229c]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.top-bar-enter-from[data-v-bda8229c],.top-bar-leave-to[data-v-bda8229c]{opacity:0;transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}.slide-in-enter-active[data-v-bda8229c],.slide-in-leave-active[data-v-bda8229c]{transition:opacity .25s var(--ib-ease-standard, ease),transform .25s var(--ib-ease-standard, ease),margin-top .25s var(--ib-ease-standard, ease);pointer-events:none}.slide-in-leave-to[data-v-bda8229c],.slide-in-enter-from[data-v-bda8229c]{margin-top:-10px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.slide-out-enter-active[data-v-bda8229c],.slide-out-leave-active[data-v-bda8229c]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease);pointer-events:none}.slide-out-leave-to[data-v-bda8229c],.slide-out-enter-from[data-v-bda8229c]{--un-translate-y:calc(var(--ib-base-font-size) * -1) !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0;--b-search-bar-glass: blur(0px) saturate(100%)}.fade-enter-active[data-v-bda8229c],.fade-leave-active[data-v-bda8229c]{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.3s}.fade-leave-to[data-v-bda8229c],.fade-enter-from[data-v-bda8229c]{opacity:0}.hide[data-v-bda8229c]{transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}[data-v-bda8229c] .search-bar input:not(:focus,:focus-within){border-color:var(--ib-border-color)!important;--un-shadow:var(--ib-shadow-1) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.ib-popover[data-v-bda8229c]{position:absolute;overflow:hidden;border-radius:var(--ib-popover-radius);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1)}.ib-popover[data-v-bda8229c]:after{content:\"\"}.ib-popover[data-v-bda8229c]:after{width:100%;height:100px;opacity:1}.ib-popover[data-v-bda8229c]:after{position:absolute;top:-30px;left:50%;z-index:-1}.ib-popover[data-v-bda8229c]:after{--un-translate-x:-50%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.logo.activated[data-v-bda8229c]{background-color:var(--ib-theme-color)}.logo.activated svg[data-v-bda8229c]{--un-fill-opacity:1 !important;fill:rgb(255 255 255 / var(--un-fill-opacity))!important;filter:none!important}.right-side .avatar[data-v-bda8229c]{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar[data-v-bda8229c]:hover:after,.right-side .avatar.hover[data-v-bda8229c]:after{position:absolute;right:0;top:20px;width:110px;height:120px;content:\"\"}.right-side .avatar .avatar-img[data-v-bda8229c],.right-side .avatar .avatar-shadow[data-v-bda8229c]{flex-shrink:0;background-size:cover;background-position:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar .avatar-img.hover[data-v-bda8229c],.right-side .avatar .avatar-shadow.hover[data-v-bda8229c]{--un-translate-y:50px;--un-translate-x:-36px;--un-scale-x:1.95;--un-scale-y:1.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-img[data-v-bda8229c]{z-index:1}.right-side .avatar .avatar-shadow[data-v-bda8229c]{pointer-events:none;position:absolute;top:0;z-index:0;opacity:0;--un-blur:blur(4px);filter:var(--un-blur) var(--un-brightness) var(--un-contrast) var(--un-drop-shadow) var(--un-grayscale) var(--un-hue-rotate) var(--un-invert) var(--un-saturate) var(--un-sepia)}.right-side .avatar .avatar-shadow.hover[data-v-bda8229c]{opacity:.6}.right-side .avatar .vip-img.hover[data-v-bda8229c]{--un-translate-y:86px;--un-translate-x:-12px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-dot[data-v-bda8229c]{top:0;right:0;z-index:10}.right-side .avatar .avatar-dot.hover[data-v-bda8229c]{--un-translate-y:35px;--un-translate-x:-20px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .unread-num-dot[data-v-bda8229c]{position:absolute;top:-2px;right:-2px;border-radius:var(--ib-badge-radius);padding-left:calc(var(--ib-base-font-size) * .25)!important;padding-right:calc(var(--ib-base-font-size) * .25)!important;z-index:6;min-width:14px;height:14px;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);line-height:1;display:grid;place-items:center;background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--ib-shadow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.right-side .unread-dot[data-v-bda8229c]{position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color)}.right-side .right-side-item[data-v-bda8229c]{position:relative;display:flex;align-items:center;color:var(--ib-text-1)}.right-side .right-side-item:not(.avatar) a[data-v-bda8229c],.right-side .right-side-item .notifications[data-v-bda8229c]{position:relative;z-index:5;display:grid;place-items:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius);font-size:var(--ib-control-icon-size);filter:drop-shadow(0 0 4px var(--ib-bg))}.right-side .right-side-item.active>a[data-v-bda8229c],.right-side .right-side-item.active>.top-bar-item-editor>a[data-v-bda8229c],.right-side .right-side-item>a[data-v-bda8229c]:hover,.right-side .right-side-item>.top-bar-item-editor>a[data-v-bda8229c]:hover,.right-side .right-side-item .notifications[data-v-bda8229c]:hover,.right-side .right-side-item .notifications[data-v-bda8229c]:active{background-color:var(--ib-fill-2)}.right-side .right-side-item.active>a.white-icon[data-v-bda8229c],.right-side .right-side-item.active>.top-bar-item-editor>a.white-icon[data-v-bda8229c],.right-side .right-side-item>a:hover.white-icon[data-v-bda8229c],.right-side .right-side-item>.top-bar-item-editor>a:hover.white-icon[data-v-bda8229c],.right-side .right-side-item .notifications:hover.white-icon[data-v-bda8229c],.right-side .right-side-item .notifications:active.white-icon[data-v-bda8229c]{--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));--un-bg-opacity:.2}.right-side .right-side-item a.upload[data-v-bda8229c]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.right-side .right-side-item a.upload[data-v-bda8229c]:hover,.right-side .right-side-item.active a.upload[data-v-bda8229c]{background-color:var(--ib-theme-color-40)}.right-side .right-side-item.active a.upload.white-icon[data-v-bda8229c]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .white-icon[data-v-bda8229c]{--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));filter:drop-shadow(0 0 4px rgba(0,0,0,.6))!important}.right-side .right-side-item .white-icon.upload[data-v-bda8229c]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.2 !important;filter:none!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.right-side .right-side-item .white-icon.upload[data-v-bda8229c]:hover{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .login[data-v-bda8229c]{width:auto!important;display:flex!important;align-items:center;background-color:var(--ib-theme-color-10);border-radius:9999px;padding-left:calc(var(--ib-base-font-size) * 1)!important;padding-right:calc(var(--ib-base-font-size) * 1)!important;font-size:calc(var(--ib-base-font-size) * 1)!important;line-height:calc(var(--ib-base-font-size) * 1.5)!important;color:var(--ib-theme-color)!important}.right-side .right-side-item .login[data-v-bda8229c]:hover{background-color:var(--ib-theme-color)!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.others[data-v-bda8229c]{position:relative}.top-bar-editing-group[data-v-bda8229c]{display:flex!important}.avatar-editing-placeholder[data-v-bda8229c]{display:grid;width:var(--ib-top-bar-primary-control-height);height:var(--ib-top-bar-primary-control-height);place-items:center;border:1px dashed var(--ib-border-color);border-radius:50%;color:var(--ib-text-2);opacity:.8}.avatar-editing-placeholder>div[data-v-bda8229c]{font-size:var(--ib-icon-size-md)}.top-bar-enter-active[data-v-934ed762],.top-bar-leave-active[data-v-934ed762]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.top-bar-enter-from[data-v-934ed762],.top-bar-leave-to[data-v-934ed762]{opacity:0;transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}.slide-in-enter-active[data-v-934ed762],.slide-in-leave-active[data-v-934ed762]{transition:opacity .25s var(--ib-ease-standard, ease),transform .25s var(--ib-ease-standard, ease),margin-top .25s var(--ib-ease-standard, ease);pointer-events:none}.slide-in-leave-to[data-v-934ed762],.slide-in-enter-from[data-v-934ed762]{margin-top:-10px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.slide-out-enter-active[data-v-934ed762],.slide-out-leave-active[data-v-934ed762]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease);pointer-events:none}.slide-out-leave-to[data-v-934ed762],.slide-out-enter-from[data-v-934ed762]{--un-translate-y:calc(var(--ib-base-font-size) * -1) !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0;--b-search-bar-glass: blur(0px) saturate(100%)}.fade-enter-active[data-v-934ed762],.fade-leave-active[data-v-934ed762]{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.3s}.fade-leave-to[data-v-934ed762],.fade-enter-from[data-v-934ed762]{opacity:0}.hide[data-v-934ed762]{transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}[data-v-934ed762] .search-bar input:not(:focus,:focus-within){border-color:var(--ib-border-color)!important;--un-shadow:var(--ib-shadow-1) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.ib-popover[data-v-934ed762]{position:absolute;overflow:hidden;border-radius:var(--ib-popover-radius);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1)}.ib-popover[data-v-934ed762]:after{content:\"\"}.ib-popover[data-v-934ed762]:after{width:100%;height:100px;opacity:1}.ib-popover[data-v-934ed762]:after{position:absolute;top:-30px;left:50%;z-index:-1}.ib-popover[data-v-934ed762]:after{--un-translate-x:-50%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.logo.activated[data-v-934ed762]{background-color:var(--ib-theme-color)}.logo.activated svg[data-v-934ed762]{--un-fill-opacity:1 !important;fill:rgb(255 255 255 / var(--un-fill-opacity))!important;filter:none!important}.right-side .avatar[data-v-934ed762]{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar[data-v-934ed762]:hover:after,.right-side .avatar.hover[data-v-934ed762]:after{position:absolute;right:0;top:20px;width:110px;height:120px;content:\"\"}.right-side .avatar .avatar-img[data-v-934ed762],.right-side .avatar .avatar-shadow[data-v-934ed762]{flex-shrink:0;background-size:cover;background-position:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar .avatar-img.hover[data-v-934ed762],.right-side .avatar .avatar-shadow.hover[data-v-934ed762]{--un-translate-y:50px;--un-translate-x:-36px;--un-scale-x:1.95;--un-scale-y:1.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-img[data-v-934ed762]{z-index:1}.right-side .avatar .avatar-shadow[data-v-934ed762]{pointer-events:none;position:absolute;top:0;z-index:0;opacity:0;--un-blur:blur(4px);filter:var(--un-blur) var(--un-brightness) var(--un-contrast) var(--un-drop-shadow) var(--un-grayscale) var(--un-hue-rotate) var(--un-invert) var(--un-saturate) var(--un-sepia)}.right-side .avatar .avatar-shadow.hover[data-v-934ed762]{opacity:.6}.right-side .avatar .vip-img.hover[data-v-934ed762]{--un-translate-y:86px;--un-translate-x:-12px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-dot[data-v-934ed762]{top:0;right:0;z-index:10}.right-side .avatar .avatar-dot.hover[data-v-934ed762]{--un-translate-y:35px;--un-translate-x:-20px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .unread-num-dot[data-v-934ed762]{position:absolute;top:-2px;right:-2px;border-radius:var(--ib-badge-radius);padding-left:calc(var(--ib-base-font-size) * .25)!important;padding-right:calc(var(--ib-base-font-size) * .25)!important;z-index:6;min-width:14px;height:14px;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);line-height:1;display:grid;place-items:center;background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--ib-shadow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.right-side .unread-dot[data-v-934ed762]{position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color)}.right-side .right-side-item[data-v-934ed762]{position:relative;display:flex;align-items:center;color:var(--ib-text-1)}.right-side .right-side-item:not(.avatar) a[data-v-934ed762],.right-side .right-side-item .notifications[data-v-934ed762]{position:relative;z-index:5;display:grid;place-items:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius);font-size:var(--ib-control-icon-size);filter:drop-shadow(0 0 4px var(--ib-bg))}.right-side .right-side-item.active>a[data-v-934ed762],.right-side .right-side-item.active>.top-bar-item-editor>a[data-v-934ed762],.right-side .right-side-item>a[data-v-934ed762]:hover,.right-side .right-side-item>.top-bar-item-editor>a[data-v-934ed762]:hover,.right-side .right-side-item .notifications[data-v-934ed762]:hover,.right-side .right-side-item .notifications[data-v-934ed762]:active{background-color:var(--ib-fill-2)}.right-side .right-side-item.active>a.white-icon[data-v-934ed762],.right-side .right-side-item.active>.top-bar-item-editor>a.white-icon[data-v-934ed762],.right-side .right-side-item>a:hover.white-icon[data-v-934ed762],.right-side .right-side-item>.top-bar-item-editor>a:hover.white-icon[data-v-934ed762],.right-side .right-side-item .notifications:hover.white-icon[data-v-934ed762],.right-side .right-side-item .notifications:active.white-icon[data-v-934ed762]{--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));--un-bg-opacity:.2}.right-side .right-side-item a.upload[data-v-934ed762]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.right-side .right-side-item a.upload[data-v-934ed762]:hover,.right-side .right-side-item.active a.upload[data-v-934ed762]{background-color:var(--ib-theme-color-40)}.right-side .right-side-item.active a.upload.white-icon[data-v-934ed762]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .white-icon[data-v-934ed762]{--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));filter:drop-shadow(0 0 4px rgba(0,0,0,.6))!important}.right-side .right-side-item .white-icon.upload[data-v-934ed762]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.2 !important;filter:none!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.right-side .right-side-item .white-icon.upload[data-v-934ed762]:hover{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .login[data-v-934ed762]{width:auto!important;display:flex!important;align-items:center;background-color:var(--ib-theme-color-10);border-radius:9999px;padding-left:calc(var(--ib-base-font-size) * 1)!important;padding-right:calc(var(--ib-base-font-size) * 1)!important;font-size:calc(var(--ib-base-font-size) * 1)!important;line-height:calc(var(--ib-base-font-size) * 1.5)!important;color:var(--ib-theme-color)!important}.right-side .right-side-item .login[data-v-934ed762]:hover{background-color:var(--ib-theme-color)!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.top-bar-header[data-v-004f3aeb]{grid-template-columns:auto minmax(0,1fr) auto;box-sizing:border-box;min-width:0;min-height:var(--ib-top-bar-height)}.top-bar-header--editing[data-v-004f3aeb]{background:transparent}.top-bar-header__glass-overlay[data-v-004f3aeb]{--overlay-mask-plateau-frosted: calc((var(--ib-top-bar-height) + var(--ib-top-bar-primary-control-height)) / 2);position:absolute;top:0;left:0;width:100%;height:var(--ib-top-bar-height);pointer-events:none;transition:opacity var(--ib-duration-fast) linear,background-color var(--ib-duration-moderate) var(--ib-ease-standard),backdrop-filter var(--ib-duration-moderate) var(--ib-ease-standard)}.top-bar-header__fog[data-v-004f3aeb]{position:absolute;top:0;left:0;width:100%;pointer-events:none;transition:opacity var(--ib-duration-fast) linear}.top-bar-header__scrolled-shade[data-v-004f3aeb]{--overlay-mask-plateau-scrolled: calc(var(--ib-top-bar-height) - var(--ib-space-4));position:absolute;top:0;left:0;width:100%;height:calc(var(--ib-top-bar-height) + var(--ib-space-4));pointer-events:none;background-color:#000;transition:opacity var(--ib-duration-fast) linear}.top-bar-header__legacy-mask[data-v-004f3aeb]{position:absolute;top:0;left:0;width:100%;height:var(--ib-top-bar-height);pointer-events:none;background-color:var(--ib-bg);transition:opacity var(--ib-duration-fast) linear;mask-image:linear-gradient(to bottom,rgb(0,0,0),rgb(0,0,0) 24px,rgba(0,0,0,.9) 44px,transparent);-webkit-mask-image:linear-gradient(to bottom,rgb(0,0,0),rgb(0,0,0) 24px,rgba(0,0,0,.9) 44px,transparent)}.top-bar-header__legacy-mask--glass[data-v-004f3aeb]{background-color:transparent}.top-bar-header__side[data-v-004f3aeb]{display:flex;align-items:center;min-width:0}.top-bar-header__side--left[data-v-004f3aeb]{justify-self:start}.top-bar-header__side--right[data-v-004f3aeb]{justify-self:end;gap:8px}.top-bar-header__search[data-v-004f3aeb]{display:flex;justify-content:center;width:100%;min-width:0}.top-bar-header__search--transition-enabled[data-v-004f3aeb]{transition:transform .2s ease}.top-bar-header__search-content[data-v-004f3aeb]{display:flex;width:100%;max-width:600px;min-width:0;align-items:center;justify-content:center}.top-bar-header__search-control[data-v-004f3aeb]{position:relative;width:100%;min-width:0;flex:1 1 auto}.top-bar-header--editing .top-bar-header__search-control[data-v-004f3aeb] .search-bar{pointer-events:none}@media (max-width: 1279px){.top-bar-header[data-v-004f3aeb]{gap:12px;padding-inline:16px}}@media (max-width: 767px){.top-bar-header[data-v-004f3aeb]{gap:8px;padding-inline:8px}}.top-bar-enter-active[data-v-186523c5],.top-bar-leave-active[data-v-186523c5]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.top-bar-enter-from[data-v-186523c5],.top-bar-leave-to[data-v-186523c5]{opacity:0;transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}.slide-in-enter-active[data-v-186523c5],.slide-in-leave-active[data-v-186523c5]{transition:opacity .25s var(--ib-ease-standard, ease),transform .25s var(--ib-ease-standard, ease),margin-top .25s var(--ib-ease-standard, ease);pointer-events:none}.slide-in-leave-to[data-v-186523c5],.slide-in-enter-from[data-v-186523c5]{margin-top:-10px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0}.slide-out-enter-active[data-v-186523c5],.slide-out-leave-active[data-v-186523c5]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease);pointer-events:none}.slide-out-leave-to[data-v-186523c5],.slide-out-enter-from[data-v-186523c5]{--un-translate-y:calc(var(--ib-base-font-size) * -1) !important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))!important;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z));opacity:0;--b-search-bar-glass: blur(0px) saturate(100%)}.fade-enter-active[data-v-186523c5],.fade-leave-active[data-v-186523c5]{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s;transition-duration:.3s}.fade-leave-to[data-v-186523c5],.fade-enter-from[data-v-186523c5]{opacity:0}.hide[data-v-186523c5]{transform:translateY(calc(-1 * (var(--ib-top-bar-height) + var(--ib-space-4))))}[data-v-186523c5] .search-bar input:not(:focus,:focus-within){border-color:var(--ib-border-color)!important;--un-shadow:var(--ib-shadow-1) !important;box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)!important}.ib-popover[data-v-186523c5]{position:absolute;overflow:hidden;border-radius:var(--ib-popover-radius);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1)}.ib-popover[data-v-186523c5]:after{content:\"\"}.ib-popover[data-v-186523c5]:after{width:100%;height:100px;opacity:1}.ib-popover[data-v-186523c5]:after{position:absolute;top:-30px;left:50%;z-index:-1}.ib-popover[data-v-186523c5]:after{--un-translate-x:-50%;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.logo.activated[data-v-186523c5]{background-color:var(--ib-theme-color)}.logo.activated svg[data-v-186523c5]{--un-fill-opacity:1 !important;fill:rgb(255 255 255 / var(--un-fill-opacity))!important;filter:none!important}.right-side .avatar[data-v-186523c5]{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar[data-v-186523c5]:hover:after,.right-side .avatar.hover[data-v-186523c5]:after{position:absolute;right:0;top:20px;width:110px;height:120px;content:\"\"}.right-side .avatar .avatar-img[data-v-186523c5],.right-side .avatar .avatar-shadow[data-v-186523c5]{flex-shrink:0;background-size:cover;background-position:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius)}.right-side .avatar .avatar-img.hover[data-v-186523c5],.right-side .avatar .avatar-shadow.hover[data-v-186523c5]{--un-translate-y:50px;--un-translate-x:-36px;--un-scale-x:1.95;--un-scale-y:1.95;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-img[data-v-186523c5]{z-index:1}.right-side .avatar .avatar-shadow[data-v-186523c5]{pointer-events:none;position:absolute;top:0;z-index:0;opacity:0;--un-blur:blur(4px);filter:var(--un-blur) var(--un-brightness) var(--un-contrast) var(--un-drop-shadow) var(--un-grayscale) var(--un-hue-rotate) var(--un-invert) var(--un-saturate) var(--un-sepia)}.right-side .avatar .avatar-shadow.hover[data-v-186523c5]{opacity:.6}.right-side .avatar .vip-img.hover[data-v-186523c5]{--un-translate-y:86px;--un-translate-x:-12px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .avatar .avatar-dot[data-v-186523c5]{top:0;right:0;z-index:10}.right-side .avatar .avatar-dot.hover[data-v-186523c5]{--un-translate-y:35px;--un-translate-x:-20px;--un-scale-x:1.8;--un-scale-y:1.8;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.right-side .unread-num-dot[data-v-186523c5]{position:absolute;top:-2px;right:-2px;border-radius:var(--ib-badge-radius);padding-left:calc(var(--ib-base-font-size) * .25)!important;padding-right:calc(var(--ib-base-font-size) * .25)!important;z-index:6;min-width:14px;height:14px;font-size:calc(var(--ib-base-font-size) * .75);line-height:calc(var(--ib-base-font-size) * 1);line-height:1;display:grid;place-items:center;background-color:var(--ib-theme-color);--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));--un-shadow:var(--ib-shadow-1);box-shadow:var(--un-ring-offset-shadow),var(--un-ring-shadow),var(--un-shadow)}.right-side .unread-dot[data-v-186523c5]{position:absolute;right:2px;top:2px;width:8px;height:8px;border-radius:var(--ib-badge-radius);background-color:var(--ib-theme-color)}.right-side .right-side-item[data-v-186523c5]{position:relative;display:flex;align-items:center;color:var(--ib-text-1)}.right-side .right-side-item:not(.avatar) a[data-v-186523c5],.right-side .right-side-item .notifications[data-v-186523c5]{position:relative;z-index:5;display:grid;place-items:center;transition-duration:.3s;width:var(--ib-control-height);height:var(--ib-control-height);border-radius:var(--ib-control-radius);font-size:var(--ib-control-icon-size);filter:drop-shadow(0 0 4px var(--ib-bg))}.right-side .right-side-item.active>a[data-v-186523c5],.right-side .right-side-item.active>.top-bar-item-editor>a[data-v-186523c5],.right-side .right-side-item>a[data-v-186523c5]:hover,.right-side .right-side-item>.top-bar-item-editor>a[data-v-186523c5]:hover,.right-side .right-side-item .notifications[data-v-186523c5]:hover,.right-side .right-side-item .notifications[data-v-186523c5]:active{background-color:var(--ib-fill-2)}.right-side .right-side-item.active>a.white-icon[data-v-186523c5],.right-side .right-side-item.active>.top-bar-item-editor>a.white-icon[data-v-186523c5],.right-side .right-side-item>a:hover.white-icon[data-v-186523c5],.right-side .right-side-item>.top-bar-item-editor>a:hover.white-icon[data-v-186523c5],.right-side .right-side-item .notifications:hover.white-icon[data-v-186523c5],.right-side .right-side-item .notifications:active.white-icon[data-v-186523c5]{--un-bg-opacity:1;background-color:rgb(255 255 255 / var(--un-bg-opacity));--un-bg-opacity:.2}.right-side .right-side-item a.upload[data-v-186523c5]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.right-side .right-side-item a.upload[data-v-186523c5]:hover,.right-side .right-side-item.active a.upload[data-v-186523c5]{background-color:var(--ib-theme-color-40)}.right-side .right-side-item.active a.upload.white-icon[data-v-186523c5]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .white-icon[data-v-186523c5]{--un-text-opacity:1;color:rgb(255 255 255 / var(--un-text-opacity));filter:drop-shadow(0 0 4px rgba(0,0,0,.6))!important}.right-side .right-side-item .white-icon.upload[data-v-186523c5]{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.2 !important;filter:none!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.right-side .right-side-item .white-icon.upload[data-v-186523c5]:hover{--un-bg-opacity:1 !important;background-color:rgb(255 255 255 / var(--un-bg-opacity))!important;--un-bg-opacity:.4 !important}.right-side .right-side-item .login[data-v-186523c5]{width:auto!important;display:flex!important;align-items:center;background-color:var(--ib-theme-color-10);border-radius:9999px;padding-left:calc(var(--ib-base-font-size) * 1)!important;padding-right:calc(var(--ib-base-font-size) * 1)!important;font-size:calc(var(--ib-base-font-size) * 1)!important;line-height:calc(var(--ib-base-font-size) * 1.5)!important;color:var(--ib-theme-color)!important}.right-side .right-side-item .login[data-v-186523c5]:hover{background-color:var(--ib-theme-color)!important;--un-text-opacity:1 !important;color:rgb(255 255 255 / var(--un-text-opacity))!important}.top-bar-container[data-v-186523c5]{position:relative;width:100%}.top-bar[data-v-186523c5]{top:0;left:0;right:var(--ib-page-scrollbar-gutter, 0px);z-index:999;position:fixed;min-height:var(--ib-top-bar-height);transition:opacity var(--ib-duration-moderate) var(--ib-ease-standard),transform var(--ib-duration-moderate) var(--ib-ease-standard)}.top-area-listener[data-v-186523c5]{cursor:default;position:fixed;z-index:998;top:0;left:0;right:var(--ib-page-scrollbar-gutter, 0px);height:var(--ib-space-5)}.top-area-listener--compact[data-v-186523c5]{height:var(--ib-space-3)}.user-avatar-link[data-v-bc6cd610]{position:relative;display:inline-flex;flex-shrink:0;pointer-events:auto}.user-avatar-link.is-live[data-v-bc6cd610]:before,.user-avatar-link.is-live[data-v-bc6cd610]:after{content:\"\";position:absolute;inset:calc(-1 * var(--ib-space-1));border:2px solid var(--ib-theme-color);border-radius:50%;pointer-events:none;animation:live-avatar-ripple-bc6cd610 2s var(--ib-ease-standard) infinite}.user-avatar-link.is-live[data-v-bc6cd610]:after{animation-delay:-1s}@media (prefers-reduced-motion: reduce){.user-avatar-link.is-live[data-v-bc6cd610]:before{animation:none;opacity:.9}.user-avatar-link.is-live[data-v-bc6cd610]:after{display:none}}.live-badge[data-v-bc6cd610]{position:absolute;z-index:1;bottom:calc(-1 * var(--ib-space-1));left:50%;transform:translate(-50%);padding:0 var(--ib-space-2);border-radius:var(--ib-badge-radius);background:var(--ib-theme-color);color:var(--ib-text-auto);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-caption);white-space:nowrap}.user-card[data-v-ef98490f]{text-decoration:none;color:inherit;transition:background-color var(--ib-duration-moderate) var(--ib-ease-standard),box-shadow var(--ib-duration-moderate) var(--ib-ease-standard),transform var(--ib-duration-moderate) var(--ib-ease-emphasized)}.user-card[data-v-ef98490f]:not(.compact):hover{transform:translateY(-2px);box-shadow:var(--ib-shadow-2)}.user-card.horizontal[data-v-ef98490f]{padding:.75rem}.user-card.horizontal .avatar-wrapper[data-v-ef98490f]{width:3rem;height:3rem}.user-card.compact[data-v-ef98490f]{display:flex;cursor:pointer;transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-emphasized)}.user-card.compact[data-v-ef98490f]:hover{transform:translateY(-2px);box-shadow:var(--ib-shadow-2)}.user-card.compact[data-v-ef98490f]:active{transform:translateY(0) scale(.98)}.sign-compact[data-v-ef98490f]{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.user-level-icon[data-v-ef98490f]{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.user-level-icon[data-v-ef98490f] svg{width:25px;height:16px}.gender-icon[data-v-ef98490f]{display:inline-flex;align-items:center;justify-content:center;font-size:var(--ib-font-size-body);flex-shrink:0}.gender-icon.gender-male[data-v-ef98490f]{color:#5dc1ff}.gender-icon.gender-female[data-v-ef98490f]{color:#ff87b6}.verify-compact[data-v-ef98490f]{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.follow-button[data-v-ef98490f]{min-height:var(--ib-control-height);padding:0 var(--ib-space-5);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);border:none;cursor:pointer;transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard),border-color var(--ib-duration-normal) var(--ib-ease-standard),filter var(--ib-duration-normal) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-emphasized);white-space:nowrap;min-width:80px}.follow-button[data-v-ef98490f]:hover:not(:disabled){filter:brightness(1.1)}.follow-button[data-v-ef98490f]:disabled{opacity:.6;cursor:not-allowed}.follow-button.followed[data-v-ef98490f]{background:var(--ib-fill-2);color:var(--ib-text-2);border:1px solid var(--ib-border-color)}.follow-button.followed[data-v-ef98490f]:hover:not(:disabled){background:var(--ib-fill-3);color:var(--ib-text-1)}.sample-list[data-v-ef98490f]{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--ib-space-3);margin-top:var(--ib-space-3)}.sample-card[data-v-ef98490f]{display:flex;flex-direction:column;gap:var(--ib-space-2);cursor:pointer}.sample-card:hover .sample-title[data-v-ef98490f]{color:var(--ib-theme-color)}.sample-cover[data-v-ef98490f]{position:relative;width:100%;aspect-ratio:16/9;border-radius:var(--ib-radius-sm);overflow:hidden;background:var(--ib-skeleton)}.sample-cover img[data-v-ef98490f]{width:100%;height:100%;object-fit:cover}.sample-duration[data-v-ef98490f]{position:absolute;bottom:var(--ib-space-2);right:var(--ib-space-2);padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-badge-radius);font-size:var(--ib-font-size-control);background:#000000a6;color:#fff}.sample-play[data-v-ef98490f]{position:absolute;left:var(--ib-space-2);bottom:var(--ib-space-2);display:inline-flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-0-5) var(--ib-space-2);border-radius:var(--ib-badge-radius);font-size:var(--ib-font-size-control);color:#fff;background:#00000080}.sample-play i[data-v-ef98490f]{font-size:.9em}.sample-title[data-v-ef98490f]{font-size:var(--ib-font-size-control);color:var(--ib-text-1);line-height:var(--ib-line-height-control);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.avatar-wrapper-compact[data-v-ef98490f]{position:relative}.bili-avatar-icon[data-v-ef98490f]{position:absolute;display:block;border-radius:50%;border:2px solid var(--ib-elevated)}.bili-avatar-right-icon[data-v-ef98490f]{right:-2px;bottom:-2px}.bili-avatar-size-86[data-v-ef98490f]{width:22px;height:22px}.bili-avatar-icon-business[data-v-ef98490f]{background:linear-gradient(135deg,#f69,#ff8cb6)}.bili-avatar-icon-business[data-v-ef98490f]:before{content:\"\";display:block;width:100%;height:100%;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='white'%3E%3Cpath d='M8 0L10.5 5.5L16 6.5L11.5 10.5L13 16L8 13L3 16L4.5 10.5L0 6.5L5.5 5.5L8 0Z'/%3E%3C/svg%3E\") center/60% no-repeat}.bili-avatar-icon-personal[data-v-ef98490f]{background:linear-gradient(135deg,#23ade5,#3db8f5)}.bili-avatar-icon-personal[data-v-ef98490f]:before{content:\"\";display:block;width:100%;height:100%;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='white'%3E%3Cpath d='M13 5L6 12L3 9L4 8L6 10L12 4L13 5Z'/%3E%3C/svg%3E\") center/70% no-repeat}.follow-button-compact[data-v-ef98490f]{min-height:28px;padding:0 var(--ib-space-3);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);border:1px solid var(--ib-theme-color);cursor:pointer;transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard),border-color var(--ib-duration-normal) var(--ib-ease-standard),filter var(--ib-duration-normal) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-emphasized);white-space:nowrap;min-width:60px;-webkit-user-select:none;user-select:none}.follow-button-compact[data-v-ef98490f]:hover:not(:disabled){filter:brightness(1.1)}.follow-button-compact[data-v-ef98490f]:disabled{opacity:.6;cursor:not-allowed}.follow-button-compact[data-v-ef98490f]:active:not(:disabled){transform:scale(.98)}.follow-button-compact.followed[data-v-ef98490f]{background:var(--ib-fill-1);color:var(--ib-text-2);border:1px solid transparent}.follow-button-compact.followed[data-v-ef98490f]:hover:not(:disabled){background:var(--ib-fill-2)}.video-card-rank-badge[data-v-3b52e6d5],.video-card-live-badge[data-v-3b52e6d5]{font-weight:var(--ib-font-weight-bold)}.video-card-overlay-transition[data-v-3b52e6d5]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.video-card-overlay-transform-transition[data-v-3b52e6d5]{transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),transform var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.video-card-playback-progress[data-v-3b52e6d5]{position:absolute;right:var(--ib-media-radius);bottom:0;left:var(--ib-media-radius);z-index:3;pointer-events:none}.video-card-preview--scrubbable[data-v-3b52e6d5]{cursor:ew-resize;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}.video-card-preview--scrubbable video[data-v-3b52e6d5]{-webkit-user-drag:none}.video-card-preview__scrub-progress[data-v-3b52e6d5]{position:absolute;right:.5rem;bottom:.5rem;left:.5rem;z-index:3;height:.25rem;overflow:hidden;border-radius:var(--ib-radius-full);background:#ffffff59;pointer-events:none}.video-card-preview__scrub-progress-value[data-v-3b52e6d5]{width:100%;height:100%;border-radius:inherit;background:var(--ib-theme-color);transform-origin:left center;will-change:transform}.video-card-cover-stats[data-v-3b52e6d5]{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;justify-content:space-between;gap:.4rem;padding:calc(var(--video-card-stats-font-size, .75rem) * .55) calc(var(--video-card-stats-font-size, .75rem) * .6) calc(var(--video-card-stats-font-size, .75rem) * .45);color:#fff;font-size:var(--video-card-stats-font-size, .75rem);line-height:var(--video-card-stats-line-height, 1rem);opacity:1;transition:opacity .2s ease;pointer-events:none;border-bottom-left-radius:inherit;border-bottom-right-radius:inherit;overflow:hidden}.video-card-cover-stats[data-v-3b52e6d5]:before{content:\"\";position:absolute;left:0;right:0;bottom:0;background:linear-gradient(to top,#000c,#000000b3 30%,#0000);height:100%;border-bottom-left-radius:inherit;border-bottom-right-radius:inherit;pointer-events:none}.video-card-cover-stats[data-v-3b52e6d5]>*{position:relative;z-index:1}.video-card-cover-stats__items[data-v-3b52e6d5]{display:flex;flex:1 1 0;align-items:center;align-content:flex-start;gap:.4rem;height:var(--video-card-stats-line-height, 1rem);min-width:0;overflow:hidden;white-space:nowrap;flex-wrap:wrap}.video-card-cover-stats__item[data-v-3b52e6d5]{display:inline-flex;align-items:center;gap:.25rem;white-space:nowrap;flex-shrink:0}.video-card-cover-stats__icon[data-v-3b52e6d5]{font-size:var(--video-card-stats-icon-size, calc(var(--video-card-stats-font-size, .75rem) * 1.1));color:currentColor}.video-card-cover-stats__value[data-v-3b52e6d5]{font-size:var(--video-card-stats-font-size, .75rem);line-height:var(--video-card-stats-line-height, 1rem)}.video-card-cover-stats__item--duration[data-v-3b52e6d5]{margin-left:auto;font-size:var(--video-card-stats-font-size, .75rem);flex-shrink:0}.video-card-cover-stats--hidden[data-v-3b52e6d5]{opacity:0;visibility:hidden}.loading-spinner[data-v-3b52e6d5]{width:40px;height:40px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin-3b52e6d5 .8s linear infinite}.video-card-stat-separator[data-v-308da06c]{font-weight:var(--ib-font-weight-regular)}.video-card-title.keep-two-lines[data-v-308da06c]{min-height:calc(var(--ib-title-line-height, 1.35) * 2em);min-height:2lh}.video-card-title.keep-one-line[data-v-308da06c]{min-height:auto}.video-card__more-btn[data-v-308da06c]{position:relative;border-radius:50%;overflow:hidden;transition:opacity var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease),background-color var(--ib-duration-moderate, .3s) var(--ib-ease-standard, ease)}.video-card__more-btn[data-v-308da06c]:before,.video-card__more-btn[data-v-308da06c]:after{border-radius:inherit}.more-active[data-v-308da06c]{opacity:1}.video-card-meta[data-v-308da06c]{min-height:46px;max-height:46px;overflow:hidden}.video-card-meta>div[data-v-308da06c]:last-child{min-width:0}.video-card-meta--compact[data-v-308da06c]{min-height:24px;max-height:24px}.video-card-meta--compact .video-card-meta__author[data-v-308da06c]{flex:0 1 auto;max-width:50%}.video-card-meta--compact .video-card-meta__author[data-v-308da06c]:only-child{max-width:100%}.video-card-meta--compact .video-card-meta__author[data-v-308da06c] .channel-name{margin-right:0}.video-card-meta--compact .video-card-meta-row[data-v-308da06c]{flex:1 1 0;min-width:0}.video-card-meta>div:last-child>div[data-v-308da06c]:last-child{overflow:hidden;max-width:100%}.video-card-meta-row[data-v-308da06c]{align-content:flex-start;flex-wrap:nowrap;overflow:hidden;width:100%;max-width:100%;min-height:24px;max-height:24px}.video-card-meta__chip[data-v-308da06c]{display:inline-flex;align-items:center;font-size:inherit;line-height:inherit;padding-block:calc(var(--ib-base-font-size) * .12)}.video-card-meta-row[data-v-308da06c]>*{flex:0 0 auto;white-space:nowrap}.video-card-tag--searchable[data-v-308da06c]:hover{background:var(--ib-theme-color-30)}.video-card-container[data-v-86aa3360]{contain:layout style;min-width:0;content-visibility:auto;contain-intrinsic-size:360px 260px;text-rendering:optimizeSpeed;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;min-height:fit-content}.video-card-container--skeleton[data-v-86aa3360]{pointer-events:none}.video-card-container--layout-stable[data-v-86aa3360]{content-visibility:visible;contain-intrinsic-size:none}.video-card-container--interactive[data-v-86aa3360]{position:relative;background-color:transparent;box-shadow:0 0 0 0 transparent;transition:background-color .2s ease,box-shadow .2s ease}@media (hover: hover) and (pointer: fine){.video-card-container--interactive[data-v-86aa3360]:hover{background-color:var(--ib-fill-2);box-shadow:0 0 0 6px var(--ib-fill-2)}}.video-card-container--interactive[data-v-86aa3360]:active{background-color:var(--ib-fill-3);box-shadow:0 0 0 6px var(--ib-fill-3)}.horizontal-card-cover[data-v-86aa3360]{aspect-ratio:16/9;width:100%;flex:var(--video-card-cover-flex, 50) 1 0;min-width:0}.horizontal-card-info[data-v-86aa3360]{flex:var(--video-card-info-flex, 50) 1 0;min-width:0}.vertical-card-cover[data-v-86aa3360]{width:100%}.ib-title-auto[data-v-86aa3360]{font-size:clamp(var(--ib-font-size-control),2.5vw,var(--ib-font-size-heading));line-height:1.35}.video-card-title[data-v-86aa3360]{min-height:calc(var(--ib-title-line-height, 1.35) * 2em);max-height:calc(var(--ib-title-line-height, 1.35) * 2em);overflow:hidden}[data-v-86aa3360] .video-card-stats{--video-card-stats-font-size: var(--ib-font-size-control);--video-card-stats-line-height: var(--ib-line-height-control);--video-card-stats-icon-size: .825rem}.horizontal-card-cover[data-v-3849c33c]{width:200px}@media (min-width: 768px){.horizontal-card-cover[data-v-3849c33c]{width:200px}}@media (min-width: 1024px){.horizontal-card-cover[data-v-3849c33c]{width:250px}}@media (min-width: 1280px){.horizontal-card-cover[data-v-3849c33c]{width:280px}}.vertical-card-cover[data-v-3849c33c]{width:100%}.video-card-grid-root[data-v-ea367578]{container-type:inline-size}.grid-state-actions[data-v-ea367578]{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--ib-space-2)}.video-card-slot[data-v-ea367578]{display:flow-root;min-width:0;overflow-anchor:none}.video-card-spacer[data-v-ea367578]{grid-column:1/-1;pointer-events:none;overflow-anchor:none}.grid-adaptive[data-v-ea367578]{display:grid;gap:20px;grid-template-columns:repeat(var(--grid-cols-base, 1),1fr);contain:layout style;align-items:stretch}@container (min-width: 640px){.grid-adaptive[data-v-ea367578]{grid-template-columns:repeat(var(--grid-cols-sm, 2),1fr)}}@container (min-width: 768px){.grid-adaptive[data-v-ea367578]{grid-template-columns:repeat(var(--grid-cols-md, 3),1fr)}}@container (min-width: 1024px){.grid-adaptive[data-v-ea367578]{grid-template-columns:repeat(var(--grid-cols-lg, 4),1fr)}}@container (min-width: 1280px){.grid-adaptive[data-v-ea367578]{grid-template-columns:repeat(var(--grid-cols-xl, 5),1fr)}}@container (min-width: 1536px){.grid-adaptive[data-v-ea367578]{grid-template-columns:repeat(var(--grid-cols-xxl, 6),1fr)}}.grid-two-columns[data-v-ea367578]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;contain:layout style;align-items:stretch}.grid-one-column[data-v-ea367578]{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:16px;contain:layout style;align-items:stretch}.grid-two-columns.grid-list-auto-switch-single[data-v-ea367578]{grid-template-columns:repeat(1,minmax(0,1fr))}.video-card-grid-container[data-v-ea367578]{overflow-anchor:none}.video-card-grid-container.is-firefox[data-v-ea367578] .video-card-container{content-visibility:visible;contain-intrinsic-size:auto none}[data-v-ea367578] .video-card-container{contain:layout style;content-visibility:auto;overflow-anchor:none;contain-intrinsic-size:auto 360px 260px;min-width:0}.load-more-sentinel[data-v-ea367578]{grid-column:1/-1;width:100%;height:1px;overflow-anchor:none}.load-more-loading[data-v-ea367578],.load-more-loading[data-v-ea367578] .loading-container{overflow-anchor:none}.video-dialog-frame[data-v-fb6653d7]{position:relative;width:100%;height:100%;min-height:0;max-height:100%;border-radius:var(--ib-panel-radius);overflow:hidden;background:#000}.video-dialog-frame__loading[data-v-fb6653d7]{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;gap:var(--ib-space-2);color:var(--ib-text-2);background:var(--ib-bg);font-size:var(--ib-font-size-control);pointer-events:auto;opacity:1;transition:opacity .18s ease}.video-dialog-frame__loading-icon[data-v-fb6653d7]{width:36px;height:36px;object-fit:contain;flex-shrink:0}.video-dialog-frame:not(.is-loading) .video-dialog-frame__loading[data-v-fb6653d7]{opacity:0;pointer-events:none}.video-dialog-frame__iframe[data-v-fb6653d7]{display:block;width:100%;height:100%;border:0;background:var(--ib-bg);overflow:auto}.video-dialog-actions[data-v-fb6653d7]{position:absolute;top:50%;left:50%;z-index:3;pointer-events:none;transform:translate(-50%,-50%)}.video-dialog-actions__bar[data-v-fb6653d7]{position:absolute;right:0;bottom:0;display:flex;align-items:center;gap:var(--ib-space-2);pointer-events:auto;transform:translateY(calc(100% + var(--ib-space-3)))}.video-dialog-actions__close[data-v-fb6653d7]{display:grid;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:var(--ib-radius-full);place-items:center;color:var(--ib-text-1);background:var(--ib-elevated-solid);box-shadow:var(--ib-shadow-2);cursor:pointer;font-size:var(--ib-icon-size-md)}.video-dialog-actions__close[data-v-fb6653d7]:hover{background:var(--ib-elevated-solid-hover)}.video-dialog-actions__close[data-v-fb6653d7]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.video-dialog-actions__open[data-v-fb6653d7]{display:inline-flex;align-items:center;gap:var(--ib-space-1);min-height:var(--ib-control-height);padding:0 var(--ib-space-3);border:0;border-radius:var(--ib-radius-full);color:var(--ib-text-1);background:var(--ib-elevated-solid);box-shadow:var(--ib-shadow-2);text-decoration:none;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);opacity:.92;transition:opacity .2s ease}.video-dialog-actions__open[data-v-fb6653d7]:hover{opacity:1}.video-dialog-actions__open.is-hidden[data-v-fb6653d7]{display:none}.settings-section-heading[data-v-54c8e082]{display:flex;gap:var(--ib-space-3);align-items:center;margin-bottom:var(--ib-space-4);padding:0 var(--ib-space-0-5)}.settings-section-heading__icon[data-v-54c8e082]{width:24px;height:24px;flex:0 0 auto;color:var(--ib-theme-color);font-size:var(--ib-icon-size-lg)}.settings-section-heading__content[data-v-54c8e082]{min-width:0}h2[data-v-54c8e082]{color:var(--ib-text-1);font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title);transition:color var(--ib-duration-normal) var(--ib-ease-standard)}.settings-risk-badge[data-v-54c8e082]{margin-left:var(--ib-space-2);vertical-align:middle}p[data-v-54c8e082]{margin-top:var(--ib-space-1);color:var(--ib-text-2);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}p.warning[data-v-54c8e082]{color:var(--ib-warning-color)}.settings-category-layout[data-v-51a74a56]{display:grid;grid-template-columns:180px minmax(0,1fr);gap:var(--ib-space-6);margin-left:calc(var(--ib-space-8) * -1);overflow-anchor:none}.settings-category-nav[data-v-51a74a56]{position:sticky;top:0;display:flex;flex-direction:column;align-self:start;gap:var(--ib-space-2);overflow-anchor:none}.settings-category-group[data-v-51a74a56]{display:flex;flex-direction:column;gap:var(--ib-space-1)}.settings-category-group-label[data-v-51a74a56]{padding:0 var(--ib-space-3) var(--ib-space-0-5);color:var(--ib-text-3);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);letter-spacing:.02em;line-height:1.4}.settings-category-button[data-v-51a74a56]{display:flex;gap:var(--ib-space-2);align-items:center;width:100%;min-height:40px;padding:var(--ib-space-2) var(--ib-space-3);color:var(--ib-text-1);text-align:left;border-radius:var(--ib-interactive-radius);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-body);overflow-anchor:none;transition:background-color var(--ib-duration-normal) var(--ib-ease-standard),color var(--ib-duration-normal) var(--ib-ease-standard)}.settings-category-button[data-v-51a74a56]:hover:not(.active){background:var(--ib-fill-2)}.settings-category-button.active[data-v-51a74a56]{color:var(--ib-text-auto);background:var(--ib-theme-color-auto)}.settings-category-button>span[data-v-51a74a56]:last-child{min-width:0;line-height:1.3}.settings-category-icon[data-v-51a74a56]{width:20px;height:20px;flex:0 0 auto;font-size:var(--ib-icon-size-md)}.settings-category-content[data-v-51a74a56]{min-width:0}@media (max-width: 760px){.settings-category-layout[data-v-51a74a56]{display:block;margin-left:0}.settings-category-nav[data-v-51a74a56]{position:static;display:grid;grid-template-columns:1fr;margin-bottom:20px}.settings-category-group[data-v-51a74a56]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}.settings-category-group-label[data-v-51a74a56]{grid-column:1/-1;padding:4px 6px 2px}}.settings-search-status[data-v-5d8f948b]{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;white-space:nowrap;border:0;clip:rect(0 0 0 0)}.settings-search-results[data-v-5d8f948b]{display:flex;flex-direction:column;gap:var(--ib-space-6)}.settings-search-results[data-v-5d8f948b] .settings-section-heading{display:none}.settings-search-result-section[data-v-5d8f948b]{min-width:0}.settings-search-result-section[data-v-5d8f948b]:not(:has(.settings-search-match)){display:none}.settings-search-result-section+.settings-search-result-section[data-v-5d8f948b]{padding-top:var(--ib-space-6);border-top:1px solid var(--ib-border-color)}.settings-search-result-source[data-v-5d8f948b]{display:flex;gap:var(--ib-space-1);align-items:center;margin-bottom:var(--ib-space-3);color:var(--ib-text-2);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.settings-search-result-source__menu[data-v-5d8f948b]{color:var(--ib-text-2)}.settings-search-result-source__page[data-v-5d8f948b]{color:var(--ib-text-1);font-weight:var(--ib-font-weight-semibold)}.settings-search-result-source>i[data-v-5d8f948b]{width:14px;height:14px;flex:0 0 auto}.settings-search-empty[data-v-5d8f948b]{display:flex;flex-direction:column;align-items:center;gap:var(--ib-space-2);padding:var(--ib-space-12) var(--ib-space-4);color:var(--ib-text-2);text-align:center}.settings-search-empty__icon[data-v-5d8f948b]{color:var(--ib-text-3);font-size:var(--ib-icon-size-xl)}.settings-search-empty__title[data-v-5d8f948b]{color:var(--ib-text-1);font-size:var(--ib-font-size-heading);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-heading)}[data-v-5d8f948b] .settings-search-target{position:relative;z-index:2;isolation:isolate;border-radius:var(--ib-panel-radius)}[data-v-5d8f948b] .settings-search-target>*{position:relative;z-index:1}[data-v-5d8f948b] .settings-search-target:before{position:absolute;inset:0 -12px;z-index:0;background:var(--ib-theme-color);border-radius:var(--ib-panel-radius);content:\"\";opacity:0;pointer-events:none;animation:settings-search-target-flash-5d8f948b 2.4s ease-in-out}[data-v-5d8f948b] .settings-search-target:after{position:absolute;top:-13px;right:12px;z-index:3;padding:var(--ib-space-1) var(--ib-space-2);color:#fff;background:var(--ib-theme-color);border-radius:var(--ib-badge-radius);box-shadow:var(--ib-shadow-2);content:attr(data-settings-search-highlight);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);pointer-events:none;white-space:nowrap;animation:settings-search-target-label-5d8f948b 2.4s ease-out}.settings-item-content[data-v-fb075efd]{font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.settings-item-desc[data-v-fb075efd]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.right-width-auto .left-content[data-v-fb075efd]{width:auto;min-width:0;flex:1 1 0%}.right-width-auto .right-content[data-v-fb075efd]{width:auto;flex-shrink:0}[data-v-fb075efd] .right-content>*{float:right;clear:both}.b-settings-item+.b-settings-item[data-v-fb075efd]{border-top-width:1px;border-color:var(--ib-border-color)}.settings-item-title[data-v-fb075efd]{color:var(--ib-text-1);display:inline-flex;gap:var(--ib-space-2);align-items:center;flex-wrap:wrap}.b-settings-item-group+.b-settings-item-group[data-v-7e098bf2]{margin-top:calc(var(--ib-base-font-size) * 1.5)}.group-heading[data-v-7e098bf2]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-4);width:100%;min-width:0}.group-heading-main[data-v-7e098bf2]{flex:1;min-width:0}.group-heading-action[data-v-7e098bf2]{flex-shrink:0}.group-title[data-v-7e098bf2]{display:inline-flex;align-items:center;gap:var(--ib-space-2);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-body)}.group-desc[data-v-7e098bf2]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.group-title>i[data-v-7e098bf2]{color:var(--ib-theme-color);font-size:var(--ib-icon-size-md)}.warning-desc[data-v-7e098bf2]{color:var(--ib-warning-color)}.title[data-v-5b1caa62]{margin-bottom:calc(var(--ib-base-font-size) * .5);font-weight:var(--ib-font-weight-bold)}.about-brand[data-v-5b1caa62]{margin-top:var(--ib-space-2);font-size:var(--ib-font-size-display);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-data)}.about-info-card[data-v-5b1caa62]{display:flex;flex-direction:column;gap:var(--ib-space-6);margin:var(--ib-space-6) calc(var(--ib-space-4) * -1) 0;padding:var(--ib-space-4);background:var(--ib-fill-alt);border-radius:var(--ib-panel-radius);box-shadow:var(--ib-shadow-1),var(--ib-shadow-edge-glow-1)}.contributors-image-link[data-v-5b1caa62]{display:block}.contributors-image-link img[data-v-5b1caa62]{display:block;max-width:100%;height:auto}.about-maintenance[data-v-5b1caa62]{margin-top:var(--ib-space-6)}.contributors-error[data-v-5b1caa62]{padding:var(--ib-space-4);color:var(--ib-error-color);text-align:center;background:var(--ib-fill-1);border-radius:var(--ib-panel-radius)}.license-desc[data-v-5b1caa62]{margin-bottom:var(--ib-space-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-2)}.license-copyrights[data-v-5b1caa62]{margin-bottom:var(--ib-space-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-2)}.license-copyrights a[data-v-5b1caa62]{color:var(--ib-theme-color)}.license-actions[data-v-5b1caa62]{display:flex;flex-wrap:wrap;gap:var(--ib-space-3);align-items:center}.license-text[data-v-5b1caa62]{margin:0;font-family:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-2);white-space:pre-wrap;overflow-wrap:anywhere}.third-party-license-list[data-v-5b1caa62]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.third-party-license-item[data-v-5b1caa62]{padding:var(--ib-space-2) var(--ib-space-3);background:var(--ib-fill-1);border-radius:var(--ib-radius)}.third-party-license-item summary[data-v-5b1caa62]{display:flex;gap:var(--ib-space-2);align-items:baseline;cursor:pointer}.third-party-license-item[open] summary[data-v-5b1caa62]{margin-bottom:var(--ib-space-2)}.third-party-license-item .license-text[data-v-5b1caa62]{margin-top:var(--ib-space-2)}.third-party-license-name[data-v-5b1caa62]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-1)}.third-party-license-meta[data-v-5b1caa62]{font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);color:var(--ib-text-3)}.third-party-license-link[data-v-5b1caa62]{font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);color:var(--ib-theme-color);overflow-wrap:anywhere}.link-card[data-v-5b1caa62]{width:100%;height:48px;display:flex;align-items:center;border-radius:var(--ib-radius);padding-left:calc(var(--ib-base-font-size) * 1);padding-right:calc(var(--ib-base-font-size) * 1);padding-top:calc(var(--ib-base-font-size) * .5);padding-bottom:calc(var(--ib-base-font-size) * .5);transition-duration:.3s}.link-card>div[data-v-5b1caa62]{margin-right:calc(var(--ib-base-font-size) * .5);flex-shrink:0}.selected-wallpaper[data-v-964a166e]{border-color:var(--ib-theme-color-60)}.slider-control[data-v-964a166e]{width:220px}.color-option[data-v-0ba94139]{transition:border-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard),filter var(--ib-duration-normal) var(--ib-ease-standard),outline-color var(--ib-duration-normal) var(--ib-ease-standard),transform var(--ib-duration-normal) var(--ib-ease-standard)}.color-option[data-v-0ba94139]:hover{filter:brightness(1.12);outline:1px solid var(--ib-border-color);outline-offset:2px}.theme-color-options[data-v-0ba94139]{width:312px}.dark-mode-base-color-options[data-v-0ba94139]{width:252px}.theme-schedule input[data-v-0ba94139]{min-height:var(--ib-control-height);padding:0 var(--ib-space-3);color:var(--ib-text-1);background:var(--ib-fill-1);border:1px solid var(--ib-fill-3);border-radius:var(--ib-interactive-radius);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body);color-scheme:inherit}.slider-control[data-v-0ba94139]{width:220px}.settings-item-subgroup[data-v-520f5163]{display:block;width:100%;min-width:0;padding:.75rem 0;border-top:1px solid var(--ib-border-color)}.settings-item-subgroup[data-v-520f5163]:first-child{border-top:0}.subgroup-heading[data-v-520f5163]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-4);width:100%;min-width:0;padding:var(--ib-space-0-5) 0 var(--ib-space-2)}.subgroup-heading-main[data-v-520f5163]{flex:1;min-width:0}.subgroup-heading-action[data-v-520f5163]{flex-shrink:0}.subgroup-title[data-v-520f5163]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-body)}.subgroup-desc[data-v-520f5163]{margin-top:var(--ib-space-0-5);color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.subgroup-content[data-v-520f5163]{margin-top:var(--ib-space-1)}.subgroup-content[data-v-520f5163] .b-settings-item{padding:var(--ib-space-3) 0}.slider-control[data-v-34d38dcc]{width:260px}.slider-control[data-v-34d38dcc] .b-slider{--b-slider-label-width: var(--b-slider-input-width)}.settings-toggle-tag[data-v-1206fbb9]{display:inline-flex;min-height:var(--ib-control-height);align-items:center;gap:var(--ib-control-gap);padding:var(--ib-control-padding) var(--ib-control-item-padding-x);border:1px solid color-mix(in oklab,var(--ib-border-color),transparent 32%);border-radius:var(--ib-badge-radius);color:var(--ib-text-3);background:var(--ib-fill-1);font:inherit;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);cursor:pointer;transition:color .18s ease,border-color .18s ease,background-color .18s ease}.settings-toggle-tag[data-v-1206fbb9]:hover{color:var(--ib-text-2);background:var(--ib-fill-2)}.settings-toggle-tag[data-v-1206fbb9]:focus-visible{box-shadow:inset 0 0 0 1px currentColor;outline:0}.settings-toggle-tag.is-active[data-v-1206fbb9]{border-color:var(--ib-theme-color-30);color:var(--ib-theme-color);background:color-mix(in oklab,var(--ib-theme-color-20),transparent 28%)}.settings-toggle-tag.is-active[data-v-1206fbb9]:hover{border-color:var(--ib-theme-color);color:var(--ib-theme-color);background:color-mix(in oklab,var(--ib-theme-color-20),transparent 10%)}.settings-toggle-tag__state[data-v-1206fbb9]{margin-left:var(--ib-space-0-5);font-size:var(--ib-font-size-body)}.ai-dimension-tags[data-v-6d921e1b]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.slider-control[data-v-6d921e1b]{width:260px}.custom-prompt-textarea[data-v-6d921e1b]{width:100%;box-sizing:border-box;padding:var(--ib-space-2) var(--ib-space-3);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1);color:var(--ib-text-1);font-family:inherit;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);resize:vertical;transition:border-color var(--ib-duration-fast) var(--ib-ease-standard),box-shadow var(--ib-duration-fast) var(--ib-ease-standard)}.custom-prompt-textarea[data-v-6d921e1b]:focus{outline:none;border-color:var(--ib-theme-color);box-shadow:0 0 0 2px var(--ib-theme-color-20)}.test-result[data-v-6d921e1b]{display:flex;align-items:flex-start;gap:var(--ib-space-2);margin:0;padding:var(--ib-space-2) var(--ib-space-3);border-radius:var(--ib-interactive-radius);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);word-break:break-word}.test-result.is-success[data-v-6d921e1b]{color:var(--ib-success-color);background:var(--ib-success-color-10)}.test-result.is-error[data-v-6d921e1b]{color:var(--ib-error-color);background:var(--ib-error-color-10)}.comment-setting-tags[data-v-299eb3c6]{display:flex;flex-wrap:wrap;gap:8px;padding:1rem 0}.slider-control[data-v-299eb3c6]{width:260px}.user-search-picker[data-v-411a7039]{--user-search-picker-height: 40px;width:100%;min-width:0}.user-search-picker--small[data-v-411a7039]{--user-search-picker-height: 28px}.user-search-picker__field[data-v-411a7039]{position:relative;display:flex;align-items:center}.user-search-picker__icon[data-v-411a7039]{position:absolute;left:var(--ib-space-3);width:16px;height:16px;color:var(--ib-text-3);pointer-events:none}.user-search-picker--small .user-search-picker__icon[data-v-411a7039]{left:var(--ib-space-2);width:14px;height:14px}.user-search-picker__field input[data-v-411a7039]{box-sizing:border-box;width:100%;height:var(--user-search-picker-height);padding:0 var(--ib-space-3) 0 calc(var(--ib-space-3) + 16px + var(--ib-space-2));border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);outline:none;color:var(--ib-text-1);background:var(--ib-fill-1);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.user-search-picker--small .user-search-picker__field input[data-v-411a7039]{padding:0 var(--ib-space-2) 0 calc(var(--ib-space-2) + 14px + var(--ib-space-1));font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.user-search-picker__field input[data-v-411a7039]:focus{border-color:var(--ib-theme-color)}.user-search-picker__error[data-v-411a7039]{display:flex;gap:var(--ib-space-1);align-items:center;margin:var(--ib-space-2) 0 0;color:var(--ib-error-color);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.user-search-picker__list[data-v-411a7039]{position:fixed;z-index:calc(var(--ib-z-dialog) + 2);box-sizing:border-box;padding:var(--ib-space-1);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}.user-search-picker__list button[data-v-411a7039]{display:flex;align-items:center;gap:var(--ib-space-2);width:100%;min-width:0;padding:var(--ib-space-1) var(--ib-space-2);border:0;border-radius:var(--ib-interactive-radius);color:inherit;background:transparent;text-align:left;cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.user-search-picker__list button.active[data-v-411a7039]{background:var(--ib-fill-2)}.user-search-picker__list button.is-disabled[data-v-411a7039]{opacity:.5}.user-search-picker__list img[data-v-411a7039]{width:32px;height:32px;flex:0 0 auto;border-radius:50%;object-fit:cover}.user-search-picker__list button>span[data-v-411a7039]{display:flex;min-width:0;flex:1;flex-direction:column}.user-search-picker__list strong[data-v-411a7039],.user-search-picker__list em[data-v-411a7039]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.user-search-picker__list strong[data-v-411a7039]{color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-control)}.user-search-picker__list small[data-v-411a7039]{margin-left:var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-caption)}.user-search-picker__list em[data-v-411a7039]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption);font-style:normal;line-height:var(--ib-line-height-caption)}.user-search-picker__status[data-v-411a7039]{margin:0;padding:var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.user-search-picker-popover-enter-active[data-v-411a7039],.user-search-picker-popover-leave-active[data-v-411a7039]{transition:opacity var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-standard)}.user-search-picker-popover-enter-from[data-v-411a7039],.user-search-picker-popover-leave-to[data-v-411a7039]{opacity:0;transform:translateY(-4px)}.zone-input[data-v-e39b01e7]{position:relative;min-width:0}.zone-input input[data-v-e39b01e7]{box-sizing:border-box;width:100%;height:28px;padding:0 var(--ib-space-2);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);outline:none;color:var(--ib-text-1);background:var(--ib-fill-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.zone-input input[data-v-e39b01e7]:focus{border-color:var(--ib-theme-color)}.zone-input__list[data-v-e39b01e7]{position:fixed;z-index:calc(var(--ib-z-dialog) + 2);box-sizing:border-box;padding:var(--ib-space-1);overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}.zone-input__list button[data-v-e39b01e7]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-3);width:100%;min-height:30px;padding:var(--ib-space-1) var(--ib-space-2);border:0;border-radius:var(--ib-interactive-radius);color:inherit;background:transparent;text-align:left;cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.zone-input__list button.active[data-v-e39b01e7]{background:var(--ib-fill-2)}.zone-input__list strong[data-v-e39b01e7]{min-width:0;overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-control);text-overflow:ellipsis;white-space:nowrap}.zone-input__list span[data-v-e39b01e7]{flex:0 0 auto;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.zone-input__list p[data-v-e39b01e7]{margin:0;padding:var(--ib-space-2);color:var(--ib-text-3);font-size:var(--ib-font-size-control)}.zone-input-popover-enter-active[data-v-e39b01e7],.zone-input-popover-leave-active[data-v-e39b01e7]{transition:opacity var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-standard)}.zone-input-popover-enter-from[data-v-e39b01e7],.zone-input-popover-leave-to[data-v-e39b01e7]{opacity:0;transform:translateY(-4px)}.rule-editor[data-v-a2043023]{display:flex;flex-direction:column;gap:var(--ib-space-4);padding-bottom:var(--ib-space-2)}.rule-editor__desc[data-v-a2043023]{margin:0;color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.rule-editor__row[data-v-a2043023]{display:grid;grid-template-columns:88px minmax(0,1fr);gap:var(--ib-space-3);align-items:start}.rule-editor__label[data-v-a2043023]{color:var(--ib-text-2);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:28px}.rule-editor__values[data-v-a2043023]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-2)}.rule-editor__chips[data-v-a2043023]{display:flex;flex-wrap:wrap;gap:var(--ib-space-1)}.rule-editor__chip[data-v-a2043023]{display:inline-flex;align-items:center;gap:var(--ib-space-1);min-height:26px;padding:0 var(--ib-space-1) 0 var(--ib-space-2);border-radius:var(--ib-badge-radius);color:var(--ib-theme-color);background:var(--ib-theme-color-10);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.rule-editor__chip button[data-v-a2043023]{display:grid;width:22px;height:22px;border:0;border-radius:var(--ib-radius-full);color:inherit;background:transparent;place-items:center;cursor:pointer}.rule-editor__chip button[data-v-a2043023]:hover{background:var(--ib-theme-color-20)}.rule-editor__message[data-v-a2043023]{display:flex;gap:var(--ib-space-2);margin:0;padding:var(--ib-space-2) var(--ib-space-3);border-radius:var(--ib-interactive-radius);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.rule-editor__message>i[data-v-a2043023]{flex:0 0 auto;width:16px;height:16px;margin-top:1px}.rule-editor__message p[data-v-a2043023],.rule-editor__message ul[data-v-a2043023]{margin:0}.rule-editor__message ul[data-v-a2043023]{padding-left:var(--ib-space-4);color:var(--ib-text-2)}.rule-editor__message--error[data-v-a2043023]{color:var(--ib-error-color);background:var(--ib-error-color-10)}.rule-editor__message--warning[data-v-a2043023]{color:var(--ib-warning-color);background:var(--ib-fill-1)}@media (max-width: 560px){.rule-editor__row[data-v-a2043023]{grid-template-columns:minmax(0,1fr);gap:var(--ib-space-1)}.rule-editor__label[data-v-a2043023]{line-height:var(--ib-line-height-control)}}.organizer-rules[data-v-6c05c363]{display:flex;flex-direction:column;gap:var(--ib-space-3);padding:var(--ib-space-4) 0}.organizer-rules__toolbar[data-v-6c05c363]{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ib-space-2)}.organizer-rules__hint[data-v-6c05c363],.organizer-rules__error[data-v-6c05c363]{margin:0;color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.organizer-rules__error[data-v-6c05c363]{color:var(--ib-error-color)}.organizer-rules__list[data-v-6c05c363]{margin:0;padding:0;overflow:hidden;border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);list-style:none}.organizer-rule-row[data-v-6c05c363]{display:flex;align-items:center;gap:var(--ib-space-3);min-height:52px;padding:var(--ib-space-2) var(--ib-space-2) var(--ib-space-2) var(--ib-space-3);background:var(--ib-fill-1);transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.organizer-rule-row+.organizer-rule-row[data-v-6c05c363]{border-top:1px solid var(--ib-border-color)}.organizer-rule-row[data-v-6c05c363]:hover{background:var(--ib-fill-2)}.organizer-rule-row__main[data-v-6c05c363]{display:flex;min-width:0;flex:1;flex-direction:column;gap:var(--ib-space-0-5)}.organizer-rule-row__folder[data-v-6c05c363]{display:flex;align-items:center;gap:var(--ib-space-1);min-width:0;color:var(--ib-text-1);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.organizer-rule-row__folder i[data-v-6c05c363]{flex:0 0 auto;color:var(--ib-theme-color)}.organizer-rule-row__folder strong[data-v-6c05c363]{overflow:hidden;min-width:0;font-weight:var(--ib-font-weight-semibold);text-overflow:ellipsis;white-space:nowrap}.organizer-rule-row__conditions[data-v-6c05c363]{display:flex;flex-wrap:wrap;gap:var(--ib-space-0-5) var(--ib-space-3);margin:0;color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.organizer-rule-row__conditions span[data-v-6c05c363]{min-width:0;overflow-wrap:anywhere}.organizer-rule-row__conditions em[data-v-6c05c363]{margin-right:var(--ib-space-1);color:var(--ib-text-3);font-style:normal}.organizer-rule-row__warning[data-v-6c05c363]{color:var(--ib-warning-color);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.organizer-rule-row__actions[data-v-6c05c363]{display:flex;flex:0 0 auto;gap:var(--ib-space-0-5)}.organizer-rule-row__actions button[data-v-6c05c363]{display:grid;width:30px;height:30px;border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-text-3);background:transparent;place-items:center;cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.organizer-rule-row__actions button[data-v-6c05c363]:hover:not(:disabled){color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.organizer-rule-row__actions button[data-v-6c05c363]:disabled{opacity:.45;cursor:not-allowed}.organizer-rule-row__actions .organizer-rule-row__delete[data-v-6c05c363]:hover:not(:disabled){color:var(--ib-error-color);background:var(--ib-error-color-10)}.organizer-status[data-v-d844a23f]{display:flex;flex-direction:column;gap:var(--ib-space-1);color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.organizer-status p[data-v-d844a23f],.organizer-status ul[data-v-d844a23f]{margin:0}.organizer-status ul[data-v-d844a23f]{padding-left:var(--ib-space-5)}.organizer-status__progress[data-v-d844a23f]{display:flex;align-items:center;gap:var(--ib-space-2)}.organizer-status__error[data-v-d844a23f]{color:var(--ib-error-color)}.moment-filter-tags[data-v-e6a32c36]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.moment-keyword-filter[data-v-e6a32c36]{display:flex;gap:var(--ib-space-2);align-items:center;justify-content:flex-end}.moment-keyword-filter--enabled[data-v-e6a32c36]{width:min(360px,40vw)}.moment-keyword-filter__input[data-v-e6a32c36]{flex:1;min-width:0}@media (max-width: 640px){.moment-keyword-filter--enabled[data-v-e6a32c36]{width:min(280px,48vw)}}.moment-setting-tags[data-v-26869112]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.video-setting-tags[data-v-774870fb]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2);padding:var(--ib-space-4) 0}.danger-button[data-v-1a947293]{color:var(--ib-error-color)}.data-maintenance[data-v-028ccaf4]{margin-top:var(--ib-space-6)}.settings-draggable-tags[data-v-dd83730b]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.settings-draggable-tags[data-v-dd83730b] .settings-toggle-tag{cursor:grab}.unrestricted-width-settings-item[data-v-dd83730b] .left-content{width:100%}.unrestricted-width-settings-item[data-v-dd83730b] .right-content,.filter-control[data-v-dd83730b]{width:auto}.filter-control--enabled[data-v-dd83730b]{width:220px}.pinned-users-manager[data-v-35cbabd4]{width:100%}.pinned-users-manager__list[data-v-35cbabd4]{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;margin-top:var(--ib-space-4)}.pinned-users-manager__list article[data-v-35cbabd4]{display:flex;align-items:center;gap:var(--ib-space-3);min-width:0;padding:8px;border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1)}.pinned-users-manager__list img[data-v-35cbabd4]{width:40px;height:40px;flex:0 0 auto;border-radius:50%;object-fit:cover}.pinned-users-manager__list article>span[data-v-35cbabd4]{display:flex;min-width:0;flex:1;flex-direction:column}.pinned-users-manager__list strong[data-v-35cbabd4],.pinned-users-manager__list small[data-v-35cbabd4]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pinned-users-manager__list strong[data-v-35cbabd4]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.pinned-users-manager__list small[data-v-35cbabd4],.pinned-users-manager__empty[data-v-35cbabd4]{color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.pinned-users-manager__list button[data-v-35cbabd4]{display:grid;width:32px;height:32px;border:0;border-radius:var(--ib-interactive-radius);color:var(--ib-text-3);background:transparent;place-items:center;cursor:pointer}.pinned-users-manager__list button[data-v-35cbabd4]:hover{color:var(--ib-error-color);background:var(--ib-error-color-10)}.pinned-users-manager__empty[data-v-35cbabd4]{margin:12px 0 0}.moment-setting-tags[data-v-6b61356b]{display:flex;flex-wrap:wrap;gap:8px}.selected-wallpaper[data-v-4a4a560e]{border-color:var(--ib-theme-color-60)}.pinned-manager[data-v-122c03c7]{display:grid;padding-block:var(--ib-space-3);gap:var(--ib-space-2);min-width:0;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.pinned-manager button[data-v-122c03c7]:not(.ib-segment-control__item){border-radius:var(--ib-interactive-radius);min-height:var(--ib-control-height);padding:var(--ib-space-1) var(--ib-space-2)}.pinned-manager button[data-v-122c03c7]:hover:not(:disabled){background:var(--ib-fill-2)}.pinned-manager button[data-v-122c03c7]:disabled{opacity:.45;cursor:not-allowed}.pinned-manager button[aria-pressed=true][data-v-122c03c7]{background:var(--ib-theme-color-20)}.pinned-manager__toolbar[data-v-122c03c7]{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ib-space-2)}.pinned-manager__panels[data-v-122c03c7]{display:grid;min-width:0;gap:var(--ib-space-3);align-items:start}.pinned-manager__selection[data-v-122c03c7],.pinned-manager__picker[data-v-122c03c7],.pinned-manager__picker-controls[data-v-122c03c7]{display:grid;min-width:0;gap:var(--ib-space-2)}.pinned-manager__selected[data-v-122c03c7],.pinned-manager__candidates[data-v-122c03c7]{display:flex;flex-wrap:wrap;align-content:start;align-items:flex-start;gap:var(--ib-space-2);max-height:min(40vh,320px);overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:var(--ib-space-1)}.pinned-manager__selected[data-v-122c03c7]{display:grid}.pinned-manager__row[data-v-122c03c7]{display:flex;align-items:center;gap:var(--ib-space-1);padding:var(--ib-space-1);min-height:36px;max-width:100%;border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1)}.pinned-manager__row button[data-v-122c03c7]:not(.ib-segment-control__item){flex:none;min-width:24px;min-height:24px;padding:var(--ib-space-1)}.pinned-manager__name[data-v-122c03c7]{flex:1;min-width:0;overflow-wrap:anywhere}.pinned-manager__handle[data-v-122c03c7]{display:grid;place-items:center;flex:none;min-width:24px;min-height:24px;cursor:grab;touch-action:none}.pinned-manager__hint[data-v-122c03c7]{color:var(--ib-text-2)}.pinned-manager__picker[data-v-122c03c7]{padding:var(--ib-space-3);border:1px solid var(--ib-border-color);border-radius:var(--ib-panel-radius);gap:var(--ib-space-3)}.pinned-manager__search[data-v-122c03c7]{flex-wrap:nowrap;border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1)}.pinned-manager__search input[data-v-122c03c7]{width:100%;min-width:0;min-height:var(--ib-control-height);padding:var(--ib-space-2);background:transparent}.pinned-manager__search input[data-v-122c03c7]::-webkit-search-cancel-button{display:none}.pinned-manager__categories[data-v-122c03c7]{flex-wrap:wrap;height:auto;justify-self:start}.pinned-manager__candidates button[data-v-122c03c7]:not(.ib-segment-control__item){max-width:100%;border-radius:var(--ib-radius-full);padding-inline:var(--ib-space-3);background:var(--ib-fill-1);display:flex;align-items:center;gap:var(--ib-space-2);text-align:start}.pinned-manager__candidates button:not(.ib-segment-control__item)[aria-pressed=true][data-v-122c03c7]{background:var(--ib-theme-color-20)}.pinned-manager__candidates button[data-v-122c03c7]:not(.ib-segment-control__item):hover{background:var(--ib-fill-2)}.pinned-manager__check[data-v-122c03c7]{flex:none;width:1em;color:var(--ib-theme-color)}.pinned-manager__empty[data-v-122c03c7]{width:100%}.topbar-settings-groups[data-v-711a0bbb]{min-width:0}.topbar-item-title-with-action[data-v-711a0bbb]{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ib-space-3)}.topbar-component-title[data-v-711a0bbb]{display:inline-flex;align-items:center;gap:var(--ib-space-2)}.topbar-component-icon[data-v-711a0bbb]{flex:0 0 auto;color:var(--ib-theme-color);font-size:var(--ib-icon-size-md)}.topbar-component-controls[data-v-711a0bbb]{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:var(--ib-space-4)}.topbar-component-control[data-v-711a0bbb]{display:flex;align-items:center;gap:var(--ib-space-2);min-height:var(--ib-control-height)}.topbar-component-control--visibility[data-v-711a0bbb]{margin-left:auto}.topbar-component-control__label[data-v-711a0bbb]{color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);white-space:nowrap}.topbar-section-actions[data-v-711a0bbb]{display:flex;justify-content:flex-end;padding:var(--ib-space-3) 0 var(--ib-space-4)}.logo-style-picker[data-v-711a0bbb]{--ib-segment-item-active-bg: var(--ib-theme-color-20);--ib-segment-item-active-color: var(--ib-theme-color);--ib-segment-item-active-shadow: inset 0 0 0 1px var(--ib-theme-color-30)}.logo-style-picker__brand-option[data-v-711a0bbb]{padding-inline:var(--ib-space-3)}.logo-style-picker__icon[data-v-711a0bbb]{width:var(--ib-icon-size-md);height:var(--ib-icon-size-md);font-size:var(--ib-icon-size-md)}.logo-style-picker__brand[data-v-711a0bbb]{display:block;width:calc(var(--ib-control-icon-size) * 4);height:var(--ib-control-icon-size);flex:none;background:currentColor;mask-position:center;mask-repeat:no-repeat;mask-size:contain;-webkit-mask-position:center;-webkit-mask-repeat:no-repeat;-webkit-mask-size:contain}@media (max-width: 640px){.topbar-component-controls[data-v-711a0bbb]{justify-content:flex-start}}.video-card-content-editor[data-v-1d45dd1c]{padding:var(--ib-space-3) 0;border-bottom:1px solid var(--ib-border-color)}.content-row[data-v-1d45dd1c]{display:grid;grid-template-columns:3.5rem minmax(0,1fr);align-items:center;gap:var(--ib-space-3);min-height:3rem}.content-row+.content-row[data-v-1d45dd1c]{border-top:1px solid var(--ib-border-color)}.content-row__label[data-v-1d45dd1c]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body)}.content-row__elements[data-v-1d45dd1c]{display:flex;flex-wrap:wrap;gap:var(--ib-space-1);padding:var(--ib-space-2) 0}@media (max-width: 520px){.content-row[data-v-1d45dd1c]{grid-template-columns:1fr;gap:0;padding:.5rem 0}.content-row__elements[data-v-1d45dd1c]{padding-bottom:0}}.context-menu-editor[data-v-3bdc067f]{padding:var(--ib-space-3) 0}.context-menu-row[data-v-3bdc067f]{display:grid;grid-template-columns:4.5rem minmax(0,1fr);align-items:center;gap:var(--ib-space-3);min-height:3rem}.context-menu-row+.context-menu-row[data-v-3bdc067f]{border-top:1px solid var(--ib-border-color)}.context-menu-row__label[data-v-3bdc067f]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body)}.context-menu-row__elements[data-v-3bdc067f]{display:flex;flex-wrap:wrap;gap:var(--ib-space-1);padding:var(--ib-space-2) 0}@media (max-width: 520px){.context-menu-row[data-v-3bdc067f]{grid-template-columns:1fr;gap:0;padding:var(--ib-space-2) 0}.context-menu-row__elements[data-v-3bdc067f]{padding-bottom:0}}.grid-breakpoints[data-v-6fb36c49]{display:grid;width:100%;gap:var(--ib-space-3);grid-template-columns:repeat(auto-fit,minmax(min(100%,13.5rem),1fr))}.grid-breakpoints__item[data-v-6fb36c49]{display:grid;align-items:center;grid-template-columns:5rem 5rem max-content;gap:var(--ib-space-2);min-width:0}.grid-breakpoints__label[data-v-6fb36c49]{min-width:5rem;font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-1);white-space:nowrap}.grid-breakpoints__input[data-v-6fb36c49]{width:100%;min-width:4.5rem;border:1px solid color-mix(in oklab,var(--ib-border-color),var(--ib-fill-2) 60%);background:var(--ib-fill-1)}.grid-breakpoints__input[data-v-6fb36c49] input[type=number]{appearance:textfield;background:transparent;color:var(--ib-text-1)}.grid-breakpoints__input[data-v-6fb36c49] input[type=number]::-webkit-inner-spin-button,.grid-breakpoints__input[data-v-6fb36c49] input[type=number]::-webkit-outer-spin-button{margin:0;appearance:none}.grid-breakpoints__unit[data-v-6fb36c49]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);color:var(--ib-text-2);white-space:nowrap}.grid-breakpoints__actions[data-v-6fb36c49]{display:flex;gap:var(--ib-space-2);margin-top:var(--ib-space-3)}.list-layout-control[data-v-6fb36c49]{display:flex;align-items:center;gap:var(--ib-space-2)}.list-layout-control__input[data-v-6fb36c49]{width:150px}.list-layout-control__label[data-v-6fb36c49],.list-layout-control__unit[data-v-6fb36c49]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);white-space:nowrap}.cover-ratio-controls[data-v-6fb36c49]{display:grid;width:min(320px,100%);gap:var(--ib-space-3)}.cover-ratio-control[data-v-6fb36c49]{display:grid;align-items:center;grid-template-columns:64px minmax(120px,1fr) 40px;gap:var(--ib-space-2)}.cover-ratio-control__label[data-v-6fb36c49],.cover-ratio-control__value[data-v-6fb36c49]{color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);white-space:nowrap}.cover-ratio-control__value[data-v-6fb36c49]{color:var(--ib-text-1);text-align:right}.cover-ratio-control__slider[data-v-6fb36c49]{height:4px;appearance:none;background:linear-gradient(to right,var(--ib-theme-color) 0,var(--ib-theme-color) var(--cover-ratio-progress),var(--ib-fill-2) var(--cover-ratio-progress),var(--ib-fill-2) 100%);border-radius:var(--ib-radius-full);cursor:pointer;accent-color:var(--ib-theme-color)}.cover-ratio-control__slider[data-v-6fb36c49]::-webkit-slider-thumb{width:16px;height:16px;appearance:none;background:var(--ib-theme-color);border:2px solid var(--ib-elevated-solid);border-radius:50%;box-shadow:var(--ib-shadow-1)}.cover-ratio-control__slider[data-v-6fb36c49]::-moz-range-track{height:4px;background:var(--ib-fill-2);border-radius:var(--ib-radius-full)}.cover-ratio-control__slider[data-v-6fb36c49]::-moz-range-progress{height:4px;background:var(--ib-theme-color);border-radius:var(--ib-radius-full)}.cover-ratio-control__slider[data-v-6fb36c49]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:4px}.shortcuts-group[data-v-159fc617]{margin-top:var(--ib-space-6)}.shortcuts-group summary[data-v-159fc617]{display:flex;align-items:center;gap:var(--ib-space-2);min-height:var(--ib-space-6);color:var(--ib-text-1);cursor:pointer;font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-body);list-style:none;border-radius:var(--ib-interactive-radius)}.shortcuts-group summary[data-v-159fc617]::-webkit-details-marker{display:none}.shortcuts-group summary[data-v-159fc617]:before{content:\"›\"}.shortcuts-group summary[data-v-159fc617]:hover{color:var(--ib-theme-color)}.shortcuts-group summary[data-v-159fc617]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.shortcuts-group[open]>summary[data-v-159fc617]:before{transform:rotate(90deg)}.shortcut-reset-actions[data-v-d3571c55]{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--ib-space-2)}.shortcut-key-readonly[data-v-d3571c55],.shortcut-key[data-v-d3571c55]{background-color:var(--ib-elevated-solid);min-width:60px;text-align:center}.shortcut-config-row[data-v-d3571c55]{display:flex;align-items:center;gap:.5rem}.shortcut-key[data-v-d3571c55],.shortcut-edit-box[data-v-d3571c55]{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shortcut-edit-box[data-v-d3571c55]{min-width:120px}.shortcut-edit-box[data-v-d3571c55]{background-color:var(--ib-elevated-solid);cursor:text;-webkit-user-select:none;user-select:none;outline:none}.shortcut-edit-box[data-v-d3571c55]:focus{outline:2px solid var(--ib-theme-color)}.shortcut-edit-box[data-v-d3571c55]:focus-visible{outline:2px solid var(--ib-theme-color)}.shortcut-actions button[data-v-d3571c55]{display:inline-flex;align-items:center;justify-content:center}.shortcut-actions[data-v-d3571c55],.shortcut-config-row[data-v-d3571c55] label{flex-shrink:0}[data-v-d3571c55] .settings-item .content{padding-top:.5rem;padding-bottom:.5rem}.menu-item-activated[data-v-feaffc7c]{background-color:var(--ib-theme-color-auto);color:var(--ib-text-auto)}.settings-primary-navigation__list[data-v-feaffc7c]{--settings-primary-nav-inset: var(--ib-space-2);--settings-primary-nav-item-size: 40px;--settings-primary-nav-expanded-item-width: 190px;display:flex;box-sizing:border-box;width:calc(var(--settings-primary-nav-item-size) + var(--settings-primary-nav-inset) + var(--settings-primary-nav-inset));padding:var(--settings-primary-nav-inset);flex-direction:column;align-items:stretch;gap:var(--ib-space-2);border-radius:28px;transition:width var(--ib-duration-moderate) var(--ib-ease-standard),border-radius var(--ib-duration-moderate) var(--ib-ease-standard),background-color var(--ib-duration-moderate) var(--ib-ease-standard),transform var(--ib-duration-moderate) var(--ib-ease-standard)}.settings-primary-navigation__list>li[data-v-feaffc7c]{width:100%;flex:0 0 auto}.settings-primary-navigation__surface[data-v-feaffc7c]{position:absolute;inset:0;box-sizing:border-box;border:1px solid var(--ib-border-color)}.settings-primary-navigation__item[data-v-feaffc7c]{position:relative;z-index:1;display:flex;width:100%;height:var(--settings-primary-nav-item-size);align-items:center;overflow-x:hidden;border-radius:var(--ib-space-5);transition:border-radius var(--ib-duration-moderate) var(--ib-ease-standard),color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.settings-primary-navigation__item[data-v-feaffc7c]:hover:not(.menu-item-activated){background:var(--ib-fill-2)}.settings-primary-navigation__item[data-v-feaffc7c]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:-2px}.settings-primary-navigation:hover .settings-primary-navigation__list[data-v-feaffc7c]{width:calc(var(--settings-primary-nav-expanded-item-width) + var(--settings-primary-nav-inset) + var(--settings-primary-nav-inset));border-radius:var(--ib-radius-2xl);transform:scale(1.05)}.settings-breadcrumb[data-v-feaffc7c]{position:relative;z-index:1;display:flex;overflow:hidden;gap:var(--ib-space-2);align-items:center;flex:1 1 auto;min-width:0;color:var(--ib-text-2);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body)}.settings-breadcrumb i[data-v-feaffc7c]{width:16px;height:16px;flex:0 0 auto}.settings-breadcrumb strong[data-v-feaffc7c]{min-width:0;flex:0 1 auto;overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-heading);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-heading);text-overflow:ellipsis;white-space:nowrap}.settings-breadcrumb strong[data-v-feaffc7c]:last-child{flex:1 1 auto}.settings-content .settings-usage-guide[data-v-feaffc7c]{position:absolute;right:var(--ib-space-4);bottom:var(--ib-space-4);z-index:1}.settings-content .settings-usage-guide a[data-v-feaffc7c]{display:flex;box-sizing:border-box;align-items:center;justify-content:center;width:32px;height:32px;color:var(--ib-text-2);font-size:16px;background:var(--ib-elevated);border:1px solid var(--ib-border-color);border-radius:50%;box-shadow:var(--ib-shadow-edge-glow-1),var(--ib-shadow-2);transition:color var(--ib-duration-moderate) var(--ib-ease-standard),background-color var(--ib-duration-moderate) var(--ib-ease-standard)}.settings-content .settings-usage-guide a[data-v-feaffc7c]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-30)}.settings-content .settings-usage-guide a[data-v-feaffc7c]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:2px}.dark .settings-content .settings-usage-guide a[data-v-feaffc7c]:not(:hover){background:var(--ib-fill-1)}.settings-header-actions[data-v-feaffc7c]{display:flex;flex:0 0 auto;gap:var(--ib-space-2);align-items:center}.settings-header-action[data-v-feaffc7c]{appearance:none;padding:0;margin:0}.settings-header-action__icon[data-v-feaffc7c]{display:flex;align-items:center;justify-content:center;width:18px;height:18px;font-size:18px;line-height:1;flex:0 0 auto}.settings-search[data-v-feaffc7c]{position:relative;display:flex;box-sizing:border-box;align-items:center;flex:0 1 auto;width:min(320px,38%);min-width:42px;height:var(--ib-control-height);padding:0 var(--ib-space-3);color:var(--ib-text-1);background:var(--ib-content);border:1px solid var(--ib-border-color);border-radius:calc(var(--ib-control-height) / 2);box-shadow:var(--ib-shadow-edge-glow-1);transition:width var(--ib-duration-moderate) var(--ib-ease-standard),border-radius var(--ib-duration-moderate) var(--ib-ease-standard),border-color var(--ib-duration-normal) var(--ib-ease-standard),box-shadow var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard)}.settings-search[data-v-feaffc7c]:hover{border-color:var(--ib-theme-color-40)}.settings-search[data-v-feaffc7c]:focus-within{border-color:var(--ib-theme-color);border-radius:var(--ib-radius);box-shadow:var(--ib-shadow-edge-glow-1),0 0 0 2px var(--ib-theme-color)}.settings-search>i[data-v-feaffc7c]{width:18px;height:18px;flex:0 0 auto;color:var(--ib-text-2);pointer-events:none}.settings-search input[data-v-feaffc7c]{width:100%;min-width:0;margin-left:var(--ib-space-2);color:var(--ib-text-1);background:transparent;border:0;outline:0;font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-body)}.settings-search input[data-v-feaffc7c]:focus-visible{outline:0}@media (max-width: 1279px){#settings-window[data-v-feaffc7c]{width:min(1072px,100% - var(--ib-space-6));max-width:none;margin-left:calc(-1 * var(--ib-space-1))}.settings-primary-navigation[data-v-feaffc7c]{position:relative;left:auto!important;width:72px;box-sizing:border-box;padding-inline:var(--ib-space-2)}}@media (max-width: 760px){.settings-header[data-v-feaffc7c]{gap:var(--ib-space-2);padding-inline:var(--ib-space-4)}.settings-primary-navigation li[data-v-feaffc7c]{width:100%}.settings-primary-navigation button[data-v-feaffc7c]{justify-content:center}.settings-primary-navigation button>div[data-v-feaffc7c]:last-child{display:none}.settings-primary-navigation button>div[data-v-feaffc7c]:first-child,.settings-primary-navigation button>div[data-v-feaffc7c]:nth-child(2){width:40px;flex:0 0 40px}.settings-primary-navigation:hover .settings-primary-navigation__list[data-v-feaffc7c]{width:calc(var(--settings-primary-nav-item-size) + var(--settings-primary-nav-inset) + var(--settings-primary-nav-inset));border-radius:28px}.settings-primary-navigation:hover .settings-primary-navigation__item[data-v-feaffc7c]{border-radius:var(--ib-space-5)}.settings-search[data-v-feaffc7c]{width:42px;flex:0 0 42px;cursor:pointer}.settings-search input[data-v-feaffc7c]{width:0;margin-left:0;opacity:0;pointer-events:none;transition:width var(--ib-duration-moderate) var(--ib-ease-standard),margin-left var(--ib-duration-moderate) var(--ib-ease-standard),opacity var(--ib-duration-normal) var(--ib-ease-standard)}.settings-search[data-v-feaffc7c]:focus-within,.settings-search.has-query[data-v-feaffc7c]{position:absolute;right:calc(var(--ib-space-4) + 32px + var(--ib-space-2));left:var(--ib-space-4);z-index:3;width:auto}.settings-search:focus-within input[data-v-feaffc7c],.settings-search.has-query input[data-v-feaffc7c]{width:100%;margin-left:var(--ib-space-2);opacity:1;pointer-events:auto}}.menu-section-start[data-v-feaffc7c]{position:relative;padding-top:calc(var(--ib-space-2) + 1px)}.menu-section-start[data-v-feaffc7c]:before{position:absolute;top:0;right:8px;left:8px;height:1px;background:var(--ib-border-color);content:\"\"}.top-bar-layer[data-v-2212c889]{z-index:var(--ib-z-top-bar)}.layout-edit-backdrop[data-v-2212c889]{position:fixed;z-index:10000;inset:0;width:100%;height:100%;cursor:default;pointer-events:auto}.layout-edit-target-layer[data-v-2212c889]{position:fixed;z-index:10002;inset:0;pointer-events:none}.layout-edit-target-proxy[data-v-2212c889]{position:fixed;box-sizing:border-box;padding:0;border:1px solid var(--ib-theme-color);border-radius:var(--ib-interactive-radius);background:transparent;box-shadow:0 0 0 1px var(--ib-theme-color-20);cursor:pointer;pointer-events:auto}.layout-edit-target-proxy[data-v-2212c889]:hover,.layout-edit-target-proxy[data-v-2212c889]:focus-visible{border-color:var(--ib-theme-color);background:var(--ib-theme-color-10);box-shadow:0 0 0 2px var(--ib-theme-color-30);outline:none}.layout-edit-helper[data-v-2212c889]{position:fixed;z-index:10005;bottom:max(var(--ib-space-4),env(safe-area-inset-bottom));left:max(var(--ib-space-4),env(safe-area-inset-left));display:flex;max-height:calc(100vh - var(--ib-space-8));max-width:min(360px,100vw - var(--ib-space-8));align-items:flex-start;flex-direction:column;gap:var(--ib-space-2);pointer-events:auto}.layout-edit-helper--dock-left[data-v-2212c889]{right:max(var(--ib-space-4),env(safe-area-inset-right));left:auto;align-items:flex-end}.layout-edit-quick-actions[data-v-2212c889]{display:flex;max-height:calc(100vh - var(--ib-control-height) - var(--ib-space-8));max-width:100%;overflow-y:auto;align-items:flex-start;flex-direction:column;gap:var(--ib-space-1);overscroll-behavior:contain}.layout-edit-quick-action[data-v-2212c889],.layout-edit-hint[data-v-2212c889]{display:inline-flex;min-height:var(--ib-control-height);align-items:center;gap:var(--ib-space-2);padding:0 var(--ib-space-3);color:var(--ib-text-1);background:var(--ib-elevated-alt-solid);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);box-shadow:var(--ib-shadow-3),var(--ib-shadow-edge-glow-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.layout-edit-quick-action[data-v-2212c889]{max-width:100%;border-color:var(--ib-theme-color-30);color:var(--ib-text-1);cursor:pointer;text-align:left}.layout-edit-quick-action[data-v-2212c889]:hover{border-color:var(--ib-theme-color-60);background:color-mix(in oklab,var(--ib-elevated-alt-solid) 88%,var(--ib-theme-color) 12%);color:var(--ib-theme-color)}.layout-edit-quick-action[data-v-2212c889]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:var(--ib-space-0-5)}.layout-edit-hint[data-v-2212c889]{pointer-events:none}.layout-edit-quick-action[data-v-2212c889] .ib-local-icon,.layout-edit-hint[data-v-2212c889] .ib-local-icon{width:var(--ib-icon-size-sm);height:var(--ib-icon-size-sm);flex:none}.dock-sidebar-host--editing[data-v-2212c889],.top-bar-host--editing[data-v-2212c889]{pointer-events:none!important}.dock-sidebar-host--editing[data-v-2212c889] [data-layout-edit-control],.top-bar-host--editing[data-v-2212c889] [data-layout-edit-control],.dock-sidebar-host--editing[data-v-2212c889] [data-layout-edit-direct],.top-bar-host--editing[data-v-2212c889] [data-layout-edit-direct]{pointer-events:auto!important}.dock-sidebar-host--editing[data-v-2212c889] [data-layout-edit-target=dock-component][data-layout-edit-active=true]{outline:1px solid var(--ib-theme-color);outline-offset:3px;border-radius:var(--ib-interactive-radius)}.top-bar-host--editing[data-v-2212c889] [data-layout-edit-target=topbar-component][data-layout-edit-active=true]{outline:1px solid var(--ib-theme-color);outline-offset:-1px;box-shadow:inset 0 0 0 1px var(--ib-theme-color-20)}.dock-sidebar-host--editing[data-v-2212c889] [data-layout-edit-target]:not([data-layout-edit-active=true]),.top-bar-host--editing[data-v-2212c889] [data-layout-edit-target]:not([data-layout-edit-active=true]){opacity:.12!important}.dock-sidebar-host--editing[data-v-2212c889],.top-bar-host--editing .top-bar-layer[data-v-2212c889]{z-index:10001}.top-bar-host--behind-search-overlay[data-v-2212c889]{position:relative;z-index:0}.ib-wrapper[data-v-2212c889]>*>*{filter:var(--ib-filter-force-dark)}.ib-video-page-background[data-v-2212c889]{position:fixed;inset:0;z-index:-2;pointer-events:none}.ib-video-page-background--widescreen[data-v-2212c889]{z-index:999}.ib-video-page-background--overlay[data-v-2212c889]:after{content:\"\";position:absolute;inset:0;background:color-mix(in oklab,var(--ib-bg) calc(var(--ib-content-opacity) * 74%),transparent);-webkit-backdrop-filter:var(--ib-filter-glass-2);backdrop-filter:var(--ib-filter-glass-2)}.ib-wrapper--viewport[data-v-2212c889]{position:relative;width:100%;min-width:0;height:100%;overflow:hidden}.ib-scroll-viewport[data-v-2212c889]{outline:none;scrollbar-gutter:stable}.ib-scroll-viewport--repainted-scrollbar[data-v-2212c889]{scrollbar-width:none}.version-reminder-trigger[data-v-a3966a41]{appearance:none;position:fixed;left:var(--ib-space-6);bottom:var(--ib-space-6);z-index:50;display:flex;gap:var(--ib-space-2);align-items:center;min-height:42px;padding:var(--ib-space-2) var(--ib-space-3);color:#fff;background:var(--ib-theme-color);border:1px solid var(--ib-theme-color);border-radius:var(--ib-panel-radius);box-shadow:var(--ib-shadow-2);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),box-shadow var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-emphasized)}.version-reminder-trigger[data-v-a3966a41]:hover{color:#fff;background:var(--ib-theme-color-80);border-color:var(--ib-theme-color-80);box-shadow:var(--ib-shadow-4)}.version-reminder-trigger[data-v-a3966a41]:focus-visible{outline:2px solid var(--ib-theme-color-40);outline-offset:var(--ib-space-0-5)}.version-reminder-trigger[data-v-a3966a41]:active{box-shadow:var(--ib-shadow-1)}.version-reminder-trigger__icon[data-v-a3966a41]{width:20px;height:20px;color:#fff}.version-reminder-trigger__text[data-v-a3966a41]{display:flex;flex-direction:column;align-items:flex-start;line-height:var(--ib-line-height-control)}.version-reminder-trigger__text strong[data-v-a3966a41]{font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-bold)}.version-reminder-trigger__text small[data-v-a3966a41]{margin-top:var(--ib-space-0-5);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);color:#ffffffc7}.version-reminder-dialog[data-v-a3966a41]{display:flex;flex-direction:column;gap:var(--ib-space-4);padding:var(--ib-space-0-5) 0 0}.version-reminder-dialog__columns[data-v-a3966a41]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--ib-space-4);align-items:stretch}.version-reminder-dialog__updates[data-v-a3966a41]{display:flex;flex-direction:column;gap:var(--ib-space-3);min-width:0;padding-left:var(--ib-space-4);border-left:1px solid var(--ib-border-color)}.version-reminder-dialog__guide[data-v-a3966a41]{display:flex;flex-direction:column;overflow:hidden;color:var(--ib-text-1);background:var(--ib-fill-1);border:1px solid var(--ib-border-color);border-radius:var(--ib-card-radius);transition:color .16s ease,background-color .16s ease,border-color .16s ease}.version-reminder-dialog__guide[data-v-a3966a41]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-10);border-color:var(--ib-theme-color)}.version-reminder-dialog__guide-cover[data-v-a3966a41]{position:relative;display:block}.version-reminder-dialog__guide-cover[data-v-a3966a41] picture{border-radius:0}.version-reminder-dialog__guide-play[data-v-a3966a41]{position:absolute;top:50%;left:50%;width:44px;height:44px;padding:10px;color:#fff;background:#00000073;border-radius:50%;transform:translate(-50%,-50%);transition:background-color .16s ease,transform .16s ease}.version-reminder-dialog__guide:hover .version-reminder-dialog__guide-play[data-v-a3966a41]{background:var(--ib-theme-color);transform:translate(-50%,-50%) scale(1.06)}.version-reminder-dialog__guide-body[data-v-a3966a41]{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 18px;gap:var(--ib-space-3);align-items:center;padding:var(--ib-space-3)}.version-reminder-dialog__guide strong[data-v-a3966a41],.version-reminder-dialog__guide small[data-v-a3966a41]{display:block}.version-reminder-dialog__guide strong[data-v-a3966a41]{font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-body)}.version-reminder-dialog__guide small[data-v-a3966a41]{margin-top:var(--ib-space-1);color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.version-reminder-dialog__intro[data-v-a3966a41]{margin:0;color:var(--ib-text-2);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.version-reminder-dialog__links[data-v-a3966a41]{flex:1;display:grid;grid-auto-rows:1fr;gap:var(--ib-space-3)}.version-reminder-dialog__link[data-v-a3966a41]{display:grid;grid-template-columns:38px minmax(0,1fr) 18px;gap:var(--ib-space-3);align-items:center;min-height:64px;padding:var(--ib-space-3);color:var(--ib-text-1);background:var(--ib-fill-1);border:1px solid var(--ib-border-color);border-radius:var(--ib-card-radius);transition:color .16s ease,background-color .16s ease,border-color .16s ease}.version-reminder-dialog__link[data-v-a3966a41]:hover{color:var(--ib-theme-color);background:var(--ib-theme-color-10);border-color:var(--ib-theme-color)}.version-reminder-dialog__link-icon[data-v-a3966a41]{width:38px;height:38px;padding:8px;background:currentColor;border-radius:var(--ib-interactive-radius)}.version-reminder-dialog__link-icon--github[data-v-a3966a41]{color:var(--ib-text-1)}.version-reminder-dialog__link-icon--bilibili[data-v-a3966a41]{color:var(--ib-theme-color)}.version-reminder-dialog__link strong[data-v-a3966a41],.version-reminder-dialog__link small[data-v-a3966a41]{display:block}.version-reminder-dialog__link strong[data-v-a3966a41]{font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-body)}.version-reminder-dialog__link small[data-v-a3966a41]{margin-top:var(--ib-space-1);color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.version-reminder-dialog__arrow[data-v-a3966a41]{width:18px;height:18px}.version-reminder-dialog__hint[data-v-a3966a41]{margin:calc(var(--ib-space-1) * -1) 0 0;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);text-align:center}.version-reminder-enter-active[data-v-a3966a41],.version-reminder-leave-active[data-v-a3966a41]{transition:opacity .18s ease,transform .18s ease}.version-reminder-enter-from[data-v-a3966a41],.version-reminder-leave-to[data-v-a3966a41]{opacity:0;transform:translateY(12px)}@media (max-width: 640px){.version-reminder-dialog__columns[data-v-a3966a41]{grid-template-columns:minmax(0,1fr)}.version-reminder-dialog__updates[data-v-a3966a41]{padding-top:var(--ib-space-4);padding-left:0;border-top:1px solid var(--ib-border-color);border-left:0}}@media (max-width: 560px){.version-reminder-trigger[data-v-a3966a41]{left:16px;bottom:16px}}.home-header-item--edit-hidden[data-v-f78ac728]{opacity:.45}.bg-enter-active[data-v-f78ac728],.bg-leave-active[data-v-f78ac728]{transition-duration:.5s;transition-timing-function:cubic-bezier(.4,0,.2,1)}.bg-enter-from[data-v-f78ac728],.bg-leave-to[data-v-f78ac728]{height:100vh}.bg-leave-to[data-v-f78ac728]{display:none}.content-enter-active[data-v-f78ac728],.content-leave-active[data-v-f78ac728]{transition-duration:.5s;transition-timing-function:cubic-bezier(.4,0,.2,1)}.content-enter-from[data-v-f78ac728],.content-leave-to[data-v-f78ac728]{height:100vh;opacity:0}.content-leave-to[data-v-f78ac728]{display:none}.home-tab-enter-active[data-v-f78ac728],.home-tab-leave-active[data-v-f78ac728]{transition:opacity var(--ib-duration-fast, .15s) var(--ib-ease-standard, ease)}.home-tab-enter-from[data-v-f78ac728],.home-tab-leave-to[data-v-f78ac728]{opacity:0}.glass-panel[data-v-f78ac728]{isolation:isolate}.home-header[data-v-f78ac728]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:var(--ib-space-4);margin-bottom:var(--ib-space-4)}.home-tabs-panel[data-v-f78ac728]{grid-column:1;max-width:100%;justify-self:start}.home-header-actions[data-v-f78ac728]{grid-column:2;justify-self:end;display:inline-flex;align-items:center;justify-content:flex-end;gap:var(--ib-space-4)}.home-header-actions>.ib-segment-control[data-v-f78ac728]{flex-shrink:0}.home-header--tabs-center[data-v-f78ac728]{grid-template-columns:minmax(0,1fr) minmax(0,auto) minmax(max-content,1fr)}.home-header--tabs-center .home-tabs-panel[data-v-f78ac728]{grid-column:2;max-width:100%;justify-self:center}.home-header--tabs-center .home-header-actions[data-v-f78ac728]{grid-column:3}.home-grid-layout-item__icon[data-v-f78ac728]{pointer-events:none}.home-tabs-scroll[data-v-f78ac728]{scrollbar-width:none}.home-tabs-scroll[data-v-f78ac728]::-webkit-scrollbar{display:none}.home-tabs-inside[data-v-f78ac728]{position:relative;box-sizing:border-box;gap:var(--ib-control-gap)}.home-page[data-v-f78ac728]{--home-header-sticky-top: calc(var(--ib-top-bar-height) + 10px)}.home-page--search-mode[data-v-f78ac728]{--home-header-sticky-top: calc(var(--ib-top-bar-height) + var(--ib-space-4))}.home-page--top-bar-hidden[data-v-f78ac728]{--home-header-sticky-top: var(--ib-space-3)}.home-page--top-bar-hidden.home-page--top-bar-mouse[data-v-f78ac728]{--home-header-sticky-top: var(--ib-space-4)}.home-header-fixed[data-v-f78ac728]{position:sticky;top:var(--home-header-sticky-top);transition:top var(--ib-duration-moderate) var(--ib-ease-standard)}@media (max-width: 1000px){.home-header--tabs-center[data-v-f78ac728]{grid-template-columns:minmax(0,1fr) auto}.home-header--tabs-center .home-tabs-panel[data-v-f78ac728]{grid-column:1;max-width:100%}.home-header--tabs-center .home-header-actions[data-v-f78ac728]{grid-column:2}}@media (max-width: 600px){.home-header--recommendation-switcher[data-v-f78ac728]{grid-template-columns:minmax(0,1fr)}.home-header--recommendation-switcher .home-tabs-panel[data-v-f78ac728],.home-header--recommendation-switcher .home-header-actions[data-v-f78ac728]{grid-column:1}.home-header--recommendation-switcher .home-header-actions[data-v-f78ac728]{max-width:100%;flex-wrap:wrap}}@media (prefers-reduced-motion: reduce){.home-tab-enter-active[data-v-f78ac728],.home-tab-leave-active[data-v-f78ac728]{transition:opacity 1ms linear}.home-header-fixed[data-v-f78ac728]{transition:none}}.search-categories[data-v-f56996b8]{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ib-space-4)}.search-categories__actions[data-v-f56996b8]{display:inline-flex;flex-shrink:0;align-items:center;gap:var(--ib-space-4)}.search-category-control[data-v-f56996b8]{max-width:100%;overflow-x:auto;scrollbar-width:none}.search-category-control[data-v-f56996b8]::-webkit-scrollbar{display:none}@media (max-width: 600px){.search-categories[data-v-f56996b8]{flex-direction:column}}.category-tab__count[data-v-f56996b8]{margin-left:var(--ib-space-1);color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.sub-category-tab.active[data-v-b6c07a9e]{background-color:var(--ib-theme-color-20);color:var(--ib-theme-color)}.pagination[data-v-e2640004]{display:flex;align-items:center;justify-content:center;gap:.5rem;padding:2rem 0;-webkit-user-select:none;user-select:none}.pagination-btn[data-v-e2640004]{min-width:2.5rem;height:2.5rem;padding:0 .75rem;display:flex;align-items:center;justify-content:center;border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);background-color:var(--ib-elevated-1);color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-body);cursor:pointer;transition:background-color .3s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease,transform .3s ease}.pagination-btn[data-v-e2640004]:hover:not(:disabled):not(.active){background-color:var(--ib-elevated-2);border-color:var(--ib-theme-color)}.pagination-btn.active[data-v-e2640004]{background-color:var(--ib-theme-color);color:#fff;border-color:var(--ib-theme-color)}.pagination-btn[data-v-e2640004]:disabled{cursor:not-allowed;opacity:.4}.pagination-btn.loading[data-v-e2640004]{pointer-events:none}.animate-spin[data-v-e2640004]{animation:spin-e2640004 1s linear infinite}.pagination-ellipsis[data-v-e2640004]{display:flex;align-items:center;justify-content:center;min-width:2.5rem;height:2.5rem;color:var(--ib-text-2);font-size:var(--ib-font-size-body)}.esports-match-card[data-v-2e007771]{background:var(--ib-elevated);transition:background-color .3s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease,transform .3s ease;aspect-ratio:5/3;overflow:hidden}.esports-match-card[data-v-2e007771]:hover{transform:translateY(-2px);box-shadow:0 2px 8px #00000014}.card-content[data-v-2e007771]{height:100%;padding:.75rem;display:flex;flex-direction:column;justify-content:space-between}.header-container[data-v-2e007771]{display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}.season-title[data-v-2e007771]{color:var(--ib-text-1);flex:1;min-width:0}.status-badge[data-v-2e007771]{padding:.125rem .5rem;border-radius:var(--ib-radius-sm);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);white-space:nowrap;flex-shrink:0;line-height:1.2}.status-badge.finished[data-v-2e007771]{background:var(--ib-fill-2);color:var(--ib-text-3)}.status-badge.live[data-v-2e007771]{background:#ff4d4f;color:#fff}.status-badge.upcoming[data-v-2e007771]{background:var(--ib-theme-color-20);color:var(--ib-theme-color)}.match-info[data-v-2e007771]{display:flex;align-items:center;justify-content:center;gap:.5rem;margin-bottom:.5rem;color:var(--ib-text-3)}.game-stage-inline[data-v-2e007771],.match-time[data-v-2e007771]{color:var(--ib-text-3)}.teams-container[data-v-2e007771]{display:flex;align-items:center;justify-content:center;gap:1rem;flex:1}.team[data-v-2e007771]{display:flex;flex-direction:column;align-items:center;width:28%;min-width:0}.team-logo[data-v-2e007771]{width:100%;max-width:4rem;aspect-ratio:1;border-radius:var(--ib-media-radius);object-fit:cover;margin-bottom:.375rem}.team-name[data-v-2e007771]{color:var(--ib-text-1);text-align:center;width:100%}.score-container[data-v-2e007771]{display:flex;align-items:center;justify-content:center;gap:.5rem;flex-shrink:0;min-width:5rem}.score[data-v-2e007771]{font-size:var(--ib-font-size-data-emphasis);font-weight:var(--ib-font-weight-bold);color:var(--ib-text-1);line-height:var(--ib-line-height-data);min-width:1.5rem;text-align:center}.score-divider[data-v-2e007771]{font-size:var(--ib-font-size-heading);color:var(--ib-text-3);line-height:1}.vs-text[data-v-2e007771]{font-size:var(--ib-font-size-data);font-weight:var(--ib-font-weight-bold);color:var(--ib-text-2);line-height:var(--ib-line-height-data)}.footer-container[data-v-2e007771]{display:flex;align-items:center;justify-content:center;margin-top:.75rem}.game-stage[data-v-2e007771]{font-size:var(--ib-font-size-control);color:var(--ib-text-3);padding:.25rem .5rem;background:var(--ib-fill-2);border-radius:var(--ib-badge-radius);text-align:center}.all-search-page[data-v-6a8435df]{width:100%;padding-bottom:2rem}.activity-card[data-v-6a8435df]{display:flex;gap:1rem;padding:1rem;background:var(--ib-elevated);border-radius:var(--ib-card-radius);text-decoration:none;color:inherit}.activity-cover[data-v-6a8435df]{width:120px;min-width:120px;aspect-ratio:4/3;border-radius:var(--ib-media-radius);overflow:hidden;background:var(--ib-skeleton)}.activity-cover img[data-v-6a8435df]{width:100%;height:100%;object-fit:cover}.activity-info[data-v-6a8435df]{display:flex;flex-direction:column;gap:.5rem}.activity-title[data-v-6a8435df]{font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);color:var(--ib-text-1);line-height:var(--ib-line-height-title)}.activity-desc[data-v-6a8435df]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:3;line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.activity-badge[data-v-6a8435df]{align-self:flex-start;padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:var(--ib-theme-color-20);color:var(--ib-theme-color);font-size:var(--ib-font-size-control)}.bangumi-highlight-grid[data-v-6a8435df],.media-ft-highlight-grid[data-v-6a8435df]{display:grid;gap:1.5rem;grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width: 1024px){.bangumi-highlight-grid[data-v-6a8435df],.media-ft-highlight-grid[data-v-6a8435df]{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}}.bangumi-highlight-card[data-v-6a8435df],.media-ft-highlight-card[data-v-6a8435df]{display:flex;gap:1rem;padding:1rem;background:var(--ib-elevated);border-radius:var(--ib-card-radius)}.bangumi-highlight-cover[data-v-6a8435df],.media-ft-highlight-cover[data-v-6a8435df]{display:block;width:160px;min-width:160px;aspect-ratio:3/4;border-radius:var(--ib-media-radius);overflow:hidden;position:relative}.bangumi-highlight-cover img[data-v-6a8435df],.media-ft-highlight-cover img[data-v-6a8435df]{width:100%;height:100%;object-fit:cover}.bangumi-highlight-badge[data-v-6a8435df],.media-ft-highlight-badge[data-v-6a8435df]{position:absolute;top:.75rem;left:.75rem;padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:#000000a6;color:#fff;font-size:var(--ib-font-size-control)}.bangumi-highlight-info[data-v-6a8435df],.media-ft-highlight-info[data-v-6a8435df]{display:flex;flex-direction:column;gap:.5rem;flex:1}.bangumi-highlight-desc[data-v-6a8435df],.media-ft-highlight-desc[data-v-6a8435df]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:3;line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.bangumi-highlight-tags[data-v-6a8435df]{display:flex;flex-wrap:wrap;gap:.5rem}.bangumi-highlight-tags span[data-v-6a8435df]{padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:var(--ib-fill-1);color:var(--ib-text-3);font-size:var(--ib-font-size-control)}.bangumi-highlight-actions[data-v-6a8435df],.media-ft-highlight-actions[data-v-6a8435df]{display:flex;align-items:center;gap:.75rem;margin-top:.5rem}.bangumi-highlight-button[data-v-6a8435df],.media-ft-highlight-button[data-v-6a8435df]{display:inline-flex;align-items:center;justify-content:center;padding:.5rem 1.25rem;min-height:var(--ib-control-height);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);text-decoration:none;transition:background-color .2s ease}.bangumi-highlight-button[data-v-6a8435df]:hover,.media-ft-highlight-button[data-v-6a8435df]:hover{filter:brightness(.9)}.user-highlight-grid[data-v-6a8435df]{display:grid;gap:1rem}.user-highlight-card[data-v-6a8435df]{background:var(--ib-elevated);border-radius:var(--ib-card-radius);padding:1rem;display:flex;flex-direction:column;gap:.75rem}.user-highlight-avatar[data-v-6a8435df]{width:56px;height:56px;border-radius:50%;object-fit:cover;cursor:pointer}.user-highlight-verify[data-v-6a8435df]{margin-left:.5rem;padding:.1rem .5rem;border-radius:var(--ib-badge-radius);background:var(--ib-theme-color-20);color:var(--ib-theme-color);font-size:var(--ib-font-size-control)}.user-highlight-follow[data-v-6a8435df]{margin-left:auto;padding:.5rem 1.25rem;min-height:var(--ib-control-height);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);border:1px solid var(--ib-theme-color);cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease;white-space:nowrap;min-width:80px;-webkit-user-select:none;user-select:none}.user-highlight-follow[data-v-6a8435df]:hover:not(:disabled){filter:brightness(1.1)}.user-highlight-follow[data-v-6a8435df]:disabled{opacity:.6;cursor:not-allowed}.user-highlight-follow.followed[data-v-6a8435df]{background:var(--ib-fill-1);color:var(--ib-text-2);border:1px solid transparent}.user-highlight-follow.followed[data-v-6a8435df]:hover:not(:disabled){background:var(--ib-fill-2)}.user-highlight-desc[data-v-6a8435df]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body)}.user-level-badge-icon[data-v-6a8435df]{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.user-level-badge-icon[data-v-6a8435df] svg{width:25px;height:16px}.gender-icon-badge[data-v-6a8435df]{display:inline-flex;align-items:center;justify-content:center;font-size:var(--ib-font-size-title);flex-shrink:0}.gender-icon-badge.gender-male[data-v-6a8435df]{color:#5dc1ff}.gender-icon-badge.gender-female[data-v-6a8435df]{color:#ff87b6}.user-highlight-samples[data-v-6a8435df]{display:grid;gap:1rem}.user-highlight-sample-placeholder[data-v-6a8435df]{min-height:1px;visibility:hidden}.more-esports-button[data-v-6a8435df]{display:block;text-align:center;padding:.5rem;font-size:var(--ib-font-size-control);color:var(--ib-theme-color);text-decoration:none;border-radius:var(--ib-interactive-radius);transition:background-color .3s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease,transform .3s ease}.more-esports-button[data-v-6a8435df]:hover{background:var(--ib-theme-color-10)}.article-results[data-v-6a8435df]{display:grid}.article-search-page[data-v-e3f396e3]{width:100%;padding-bottom:2rem}.article-grid[data-v-e3f396e3]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}@media (max-width: 768px){.article-grid[data-v-e3f396e3]{grid-template-columns:1fr}}.error-message[data-v-e3f396e3]{padding:2rem;text-align:center;color:var(--ib-error-color)}.empty-state[data-v-e3f396e3]{padding:2rem;text-align:center;color:var(--ib-text-2)}.bangumi-search-page[data-v-71afdb31]{width:100%;padding-bottom:2rem}.bangumi-results[data-v-71afdb31]{width:100%}.bangumi-highlight-grid[data-v-71afdb31]{display:grid;gap:1.5rem;grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width: 1024px){.bangumi-highlight-grid[data-v-71afdb31]{grid-template-columns:repeat(1,1fr)}}@media (min-width: 640px) and (max-width: 1024px){.bangumi-highlight-grid[data-v-71afdb31]{grid-template-columns:repeat(2,1fr)}}.bangumi-highlight-card[data-v-71afdb31]{display:flex;gap:1rem;padding:1rem;background:var(--ib-elevated);border-radius:var(--ib-card-radius)}.bangumi-highlight-cover[data-v-71afdb31]{display:block;width:160px;min-width:160px;aspect-ratio:3/4;border-radius:var(--ib-media-radius);overflow:hidden;position:relative}.bangumi-highlight-cover img[data-v-71afdb31]{width:100%;height:100%;object-fit:cover}.bangumi-highlight-badge[data-v-71afdb31]{position:absolute;top:.75rem;left:.75rem;padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:#000000a6;color:#fff;font-size:var(--ib-font-size-control)}.bangumi-highlight-info[data-v-71afdb31]{display:flex;flex-direction:column;gap:.5rem;flex:1}.bangumi-highlight-desc[data-v-71afdb31]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.bangumi-highlight-tags[data-v-71afdb31]{display:flex;flex-wrap:wrap;gap:.5rem}.bangumi-highlight-tags span[data-v-71afdb31]{padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:var(--ib-fill-1);color:var(--ib-text-3);font-size:var(--ib-font-size-control)}.bangumi-highlight-actions[data-v-71afdb31]{display:flex;align-items:center;gap:.75rem;margin-top:.5rem}.bangumi-highlight-button[data-v-71afdb31]{display:inline-flex;align-items:center;justify-content:center;padding:.5rem 1.25rem;min-height:var(--ib-control-height);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);text-decoration:none;transition:background-color .2s ease}.bangumi-highlight-button[data-v-71afdb31]:hover{filter:brightness(.9)}.error-message[data-v-71afdb31]{padding:2rem;text-align:center;color:var(--ib-error-color)}.empty-state[data-v-71afdb31]{padding:2rem;text-align:center;color:var(--ib-text-2)}.live-search-page[data-v-832fecf6]{width:100%;padding-bottom:2rem}.live-results[data-v-832fecf6]{width:100%}.view-more-btn[data-v-832fecf6]{cursor:pointer;border:none;outline:none}.error-message[data-v-832fecf6]{padding:2rem;text-align:center;color:var(--ib-error-color)}.media-ft-search-page[data-v-93a70ec3]{width:100%;padding-bottom:2rem}.media-ft-results[data-v-93a70ec3]{width:100%}.media-ft-highlight-grid[data-v-93a70ec3]{display:grid;gap:1.5rem;grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width: 1024px){.media-ft-highlight-grid[data-v-93a70ec3]{grid-template-columns:repeat(1,1fr)}}@media (min-width: 640px) and (max-width: 1024px){.media-ft-highlight-grid[data-v-93a70ec3]{grid-template-columns:repeat(2,1fr)}}.media-ft-highlight-card[data-v-93a70ec3]{display:flex;gap:1rem;padding:1rem;background:var(--ib-elevated);border-radius:var(--ib-card-radius)}.media-ft-highlight-cover[data-v-93a70ec3]{display:block;width:160px;min-width:160px;aspect-ratio:3/4;border-radius:var(--ib-media-radius);overflow:hidden;position:relative}.media-ft-highlight-cover img[data-v-93a70ec3]{width:100%;height:100%;object-fit:cover}.media-ft-highlight-badge[data-v-93a70ec3]{position:absolute;top:.75rem;left:.75rem;padding:.25rem .5rem;border-radius:var(--ib-badge-radius);background:#000000a6;color:#fff;font-size:var(--ib-font-size-control)}.media-ft-highlight-info[data-v-93a70ec3]{display:flex;flex-direction:column;gap:.5rem;flex:1}.media-ft-highlight-desc[data-v-93a70ec3]{font-size:var(--ib-font-size-body);color:var(--ib-text-2);line-height:var(--ib-line-height-body);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.media-ft-highlight-actions[data-v-93a70ec3]{display:flex;align-items:center;gap:.75rem;margin-top:.5rem}.media-ft-highlight-button[data-v-93a70ec3]{display:inline-flex;align-items:center;justify-content:center;padding:.5rem 1.25rem;min-height:var(--ib-control-height);border-radius:var(--ib-interactive-radius);background:var(--ib-theme-color);color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);text-decoration:none;transition:background-color .2s ease}.media-ft-highlight-button[data-v-93a70ec3]:hover{filter:brightness(.9)}.error-message[data-v-93a70ec3]{padding:2rem;text-align:center;color:var(--ib-error-color)}.empty-state[data-v-93a70ec3]{padding:2rem;text-align:center;color:var(--ib-text-2)}.user-search-page[data-v-41885bbc]{width:100%;padding-bottom:2rem}.user-grid[data-v-41885bbc]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}@media (max-width: 1024px){.user-grid[data-v-41885bbc]{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width: 640px){.user-grid[data-v-41885bbc]{grid-template-columns:1fr}}.error-message[data-v-41885bbc]{padding:2rem;text-align:center;color:var(--ib-error-color)}.empty-state[data-v-41885bbc]{padding:2rem;text-align:center;color:var(--ib-text-2)}.video-search-page[data-v-7676eaf0]{width:100%;padding-bottom:2rem}.error-message[data-v-7676eaf0]{padding:2rem;text-align:center;color:var(--ib-error-color)}.search-results-panel[data-v-bad68b96]{width:100%}.filter-btn[data-v-8ce4f8e2]{padding:.35rem .75rem;border-radius:var(--ib-radius-half);background:var(--ib-fill-1);color:var(--ib-text-2);font-size:var(--ib-base-font-size);border:1px solid transparent;cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease;white-space:nowrap;-webkit-user-select:none;user-select:none}.filter-btn[data-v-8ce4f8e2]:hover{background:var(--ib-fill-2)}.filter-btn.active[data-v-8ce4f8e2]{background:var(--ib-theme-color);color:#fff;border-color:var(--ib-theme-color)}.filter-btn[data-v-8ce4f8e2]:active{transform:scale(.98)}.more-filters-btn[data-v-8ce4f8e2]{background:transparent;border:none;cursor:pointer;padding:.35rem .75rem;-webkit-user-select:none;user-select:none;white-space:nowrap;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.more-filters-btn:hover span[data-v-8ce4f8e2]{color:var(--ib-text-1)}.toggle-icon[data-v-8ce4f8e2]{display:flex;align-items:center;justify-content:center;transition:transform .2s ease}.toggle-icon.expanded[data-v-8ce4f8e2]{transform:rotate(180deg)}.date-picker[data-v-445729b3]{display:inline-block}.date-picker-input-wrapper[data-v-445729b3]{position:relative;display:inline-flex;align-items:center;width:115px}.date-picker-input[data-v-445729b3]{flex:1;width:100%;min-height:28px;padding:0 var(--ib-space-6) 0 var(--ib-space-2);background:var(--ib-fill-1);border:1px solid transparent;border-radius:var(--ib-interactive-radius);color:var(--ib-text-3);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-control);letter-spacing:-.01em;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease;outline:none}.date-picker-input[data-v-445729b3]::placeholder{color:var(--ib-text-3)}.date-picker-input.has-value[data-v-445729b3]{color:var(--ib-text-1)}.date-picker-input[data-v-445729b3]:hover{background:var(--ib-fill-2)}.date-picker-input[data-v-445729b3]:focus{background:var(--ib-fill-2);border-color:var(--ib-theme-color)}.calendar-icon[data-v-445729b3]{position:absolute;right:.25rem;display:flex;align-items:center;justify-content:center;padding:.2rem;background:transparent;border:none;color:var(--ib-text-3);cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.calendar-icon[data-v-445729b3]:hover{color:var(--ib-theme-color)}.calendar-icon[data-v-445729b3]:active{transform:scale(.95)}.date-picker-panel[data-v-445729b3]{position:absolute;top:calc(100% + 4px);left:0;z-index:1000;width:280px;padding:var(--ib-space-3)}.picker-header[data-v-445729b3]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-3);margin-bottom:var(--ib-space-3);padding:0 var(--ib-space-1)}.year-controls[data-v-445729b3],.month-controls[data-v-445729b3]{display:flex;align-items:center;gap:var(--ib-space-1)}.year-text[data-v-445729b3],.month-text[data-v-445729b3]{min-width:60px;text-align:center;font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-body);color:var(--ib-text-1)}.header-btn[data-v-445729b3]{display:flex;align-items:center;justify-content:center;width:24px;height:24px;background:transparent;border:none;border-radius:var(--ib-interactive-radius);color:var(--ib-text-2);cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.header-btn[data-v-445729b3]:hover{background:var(--ib-fill-1);color:var(--ib-text-1)}.header-btn[data-v-445729b3]:active{transform:scale(.95)}.picker-weekdays[data-v-445729b3]{display:grid;grid-template-columns:repeat(7,1fr);gap:var(--ib-space-1);margin-bottom:var(--ib-space-1)}.weekday[data-v-445729b3]{display:flex;align-items:center;justify-content:center;height:32px;font-size:var(--ib-font-size-control);color:var(--ib-text-3);font-weight:var(--ib-font-weight-medium)}.picker-days[data-v-445729b3]{display:grid;grid-template-columns:repeat(7,1fr);gap:var(--ib-space-1);margin-bottom:var(--ib-space-3)}.day-cell[data-v-445729b3]{display:flex;align-items:center;justify-content:center;height:32px;background:transparent;border:none;border-radius:var(--ib-interactive-radius);color:var(--ib-text-1);font-size:var(--ib-font-size-body);cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.day-cell[data-v-445729b3]:hover:not(.disabled){background:var(--ib-fill-1)}.day-cell.other-month[data-v-445729b3]{color:var(--ib-text-4)}.day-cell.disabled[data-v-445729b3]{color:var(--ib-text-4);cursor:not-allowed;opacity:.5}.day-cell.today[data-v-445729b3]{color:var(--ib-theme-color);font-weight:var(--ib-font-weight-semibold)}.day-cell.selected[data-v-445729b3]{background:var(--ib-theme-color);color:#fff;font-weight:var(--ib-font-weight-semibold)}.day-cell.selected[data-v-445729b3]:hover{background:var(--ib-theme-color)}.day-cell[data-v-445729b3]:active:not(.disabled){transform:scale(.95)}.picker-footer[data-v-445729b3]{display:flex;justify-content:space-between;padding-top:var(--ib-space-2);border-top:1px solid var(--ib-border-color)}.footer-btn[data-v-445729b3]{min-height:28px;padding:0 var(--ib-space-3);background:transparent;border:none;border-radius:var(--ib-interactive-radius);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.footer-btn.clear[data-v-445729b3]{color:var(--ib-text-2)}.footer-btn.clear[data-v-445729b3]:hover{background:var(--ib-fill-1);color:var(--ib-text-1)}.footer-btn.today[data-v-445729b3]{color:var(--ib-theme-color)}.footer-btn.today[data-v-445729b3]:hover{background:var(--ib-theme-color-10)}.footer-btn[data-v-445729b3]:active{transform:scale(.95)}.picker-fade-enter-active[data-v-445729b3],.picker-fade-leave-active[data-v-445729b3]{transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.picker-fade-enter-from[data-v-445729b3],.picker-fade-leave-to[data-v-445729b3]{opacity:0;transform:translateY(-8px)}.filter-btn[data-v-badb184e]{padding:.35rem .75rem;border-radius:var(--ib-radius-half);background:var(--ib-fill-1);color:var(--ib-text-2);font-size:var(--ib-base-font-size);border:1px solid transparent;cursor:pointer;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease;white-space:nowrap;-webkit-user-select:none;user-select:none}.filter-btn[data-v-badb184e]:hover{background:var(--ib-fill-2)}.filter-btn.active[data-v-badb184e]{background:var(--ib-theme-color);color:#fff;border-color:var(--ib-theme-color)}.filter-btn[data-v-badb184e]:active{transform:scale(.98)}.more-filters-btn[data-v-badb184e]{background:transparent;border:none;cursor:pointer;padding:.35rem .75rem;-webkit-user-select:none;user-select:none;white-space:nowrap;transition:background-color .2s ease,color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .2s ease}.more-filters-btn:hover span[data-v-badb184e]{color:var(--ib-text-1)}.toggle-icon[data-v-badb184e]{display:flex;align-items:center;justify-content:center;transition:transform .2s ease}.toggle-icon.expanded[data-v-badb184e]{transform:rotate(180deg)}.search-results-container[data-v-eac8919c]{padding:0}.anime-timetable__day[data-v-f11372c9]{font-size:var(--ib-font-size-display);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-data)}.anime-section[data-v-dab92c0e]{margin-bottom:calc(var(--ib-base-font-size) * 2);margin-top:calc(var(--ib-base-font-size) * 3.5)}.anime-section[data-v-dab92c0e]:first-child{margin-top:0}.history-grid .history-date-group[data-v-5a222187]{display:grid;grid-template-columns:112px minmax(0,1fr);column-gap:var(--ib-space-6)}.history-grid .history-date[data-v-5a222187]{position:relative;padding:var(--ib-space-2) 0 var(--ib-space-8) var(--ib-space-4);margin-left:var(--ib-space-1);border-left:2px dashed var(--ib-fill-2);color:var(--ib-text-2);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control)}.history-grid .history-date[data-v-5a222187]:before{content:\"\";position:absolute;top:var(--ib-space-3);left:-1px;width:var(--ib-space-2);height:var(--ib-space-2);border-radius:50%;background:var(--ib-theme-color);transform:translate(-50%)}.history-grid .history-cards[data-v-5a222187]{min-width:0;padding-bottom:var(--ib-space-8)}.history-heading-row[data-v-5a222187]{display:flex;align-items:center;justify-content:space-between;gap:var(--ib-space-4)}.history-remove-action[data-v-5a222187]{display:grid;place-items:center;width:var(--ib-control-item-height);height:var(--ib-control-item-height);margin:var(--ib-space-1);color:#fff;background:#0000009e;border:0;border-radius:var(--ib-interactive-radius);font-size:var(--ib-icon-size-sm);cursor:pointer;opacity:0;pointer-events:none;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.history-remove-action[data-v-5a222187]:hover{background:var(--ib-error-color)}.history-cards[data-v-5a222187] .video-card-container:hover .history-remove-action,.history-cards[data-v-5a222187] .video-card-container:focus-within .history-remove-action{opacity:1;pointer-events:auto}.history-card:focus-within button[data-v-5a222187]{opacity:1}@media (hover: none){.history-remove-action[data-v-5a222187]{opacity:1;pointer-events:auto}.history-card button[data-v-5a222187]{opacity:1}}@media (max-width: 640px){.history-grid .history-date-group[data-v-5a222187]{grid-template-columns:88px minmax(0,1fr);column-gap:var(--ib-space-2)}.history-grid .history-date[data-v-5a222187]{padding-left:var(--ib-space-2);font-size:var(--ib-font-size-caption)}}.history-sidebar-panel[data-v-5a222187]{padding:var(--ib-space-6)}.history-sidebar-panel>input[data-v-5a222187]{background:var(--ib-fill-1)}.history-sidebar-panel[data-v-5a222187]>.b-button{--b-button-color: var(--ib-fill-1);--b-button-color-hover: var(--ib-fill-2);flex-shrink:0;min-height:var(--ib-control-height)}.watch-later-list-description[data-v-4043c4a1]{display:flex;align-self:stretch;flex:1;min-width:0;width:100%;justify-content:space-between;gap:var(--ib-space-2)}.watch-later-list-details[data-v-4043c4a1]{flex:1;min-width:0}.watch-later-list-actions[data-v-4043c4a1]{display:flex;flex-shrink:0;align-items:center;gap:var(--ib-space-1)}.watch-later-list-action[data-v-4043c4a1]{opacity:0}.watch-later-list-action--active[data-v-4043c4a1],.watch-later-list-item:hover .watch-later-list-action[data-v-4043c4a1],.watch-later-list-item:focus-within .watch-later-list-action[data-v-4043c4a1]{opacity:1}@media (hover: none){.watch-later-list-action[data-v-4043c4a1]{opacity:1}}.watch-later-sidebar-panel[data-v-4043c4a1]{position:sticky;top:120px;width:100%;height:230px;margin:var(--ib-space-10) 0;overflow:hidden;border-radius:var(--ib-panel-radius)}@media (min-width: 768px){.watch-later-sidebar-panel[data-v-4043c4a1]{height:calc(100vh - 160px);min-height:230px}}.watch-later-sidebar-background[data-v-4043c4a1]{position:absolute;inset:0;z-index:-1}.watch-later-sidebar-panel--cover[data-v-4043c4a1]{isolation:isolate}.watch-later-sidebar-panel--cover .ib-page-heading[data-v-4043c4a1]{color:#fff;text-shadow:0 0 12px rgba(0,0,0,.3)}.watch-later-sidebar-content[data-v-4043c4a1]{position:relative;width:100%;height:100%;overflow:auto;box-sizing:border-box;overscroll-behavior:contain}.watch-later-sidebar-content[data-v-4043c4a1]>*{flex-shrink:0}.watch-later-sidebar-content[data-v-4043c4a1] .b-button{flex-shrink:0;min-height:var(--ib-control-height)}.watch-later-layout-item__icon[data-v-4043c4a1]{pointer-events:none}.watch-later-remove-action[data-v-4043c4a1]{display:grid;place-items:center;min-width:34px;height:30px;margin:var(--ib-space-1);padding:0 var(--ib-space-2);color:#fff;border:0;border-radius:var(--ib-interactive-radius);background:#0000009e;cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.watch-later-remove-action[data-v-4043c4a1]:hover{background:var(--ib-error-color)}.watch-later-play-action[data-v-4043c4a1]{display:grid;place-items:center;min-width:34px;height:30px;margin:var(--ib-space-1);padding:0 var(--ib-space-2);color:#fff;border:0;border-radius:var(--ib-interactive-radius);background:#0000009e;cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.watch-later-play-action[data-v-4043c4a1]:hover{background:var(--ib-theme-color)}.moments-filter-tags[data-v-1cd54baa]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2)}.moments-hot-search[data-v-698fa53b]{overflow:auto;overscroll-behavior:contain;padding:var(--ib-space-4);border-radius:var(--ib-panel-radius);background:var(--ib-elevated);scrollbar-width:thin}.moments-hot-search__header[data-v-698fa53b]{display:flex;align-items:center;gap:var(--ib-space-2);margin-bottom:var(--ib-space-3);color:var(--ib-text-1)}.moments-hot-search__header strong[data-v-698fa53b]{font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.moments-hot-search__header [class^=i-][data-v-698fa53b]{font-size:var(--ib-icon-size-sm);color:var(--ib-theme-color)}.moments-hot-search__list[data-v-698fa53b]{display:flex;flex-direction:column;gap:var(--ib-space-1)}.moments-hot-search__item[data-v-698fa53b]{display:flex;min-width:0;min-height:32px;align-items:center;gap:var(--ib-space-2);padding:var(--ib-space-1) var(--ib-space-2);border-radius:var(--ib-interactive-radius);color:inherit;text-decoration:none;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moments-hot-search__item[data-v-698fa53b]:hover{background:var(--ib-fill-2)}.moments-hot-search__item[data-v-698fa53b]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moments-hot-search__rank[data-v-698fa53b]{flex:0 0 16px;width:16px;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-caption);text-align:center}.moments-hot-search__rank--1[data-v-698fa53b]{color:#f25d8e}.moments-hot-search__rank--2[data-v-698fa53b]{color:#ff7f24}.moments-hot-search__rank--3[data-v-698fa53b]{color:#f5b301}.moments-hot-search__keyword[data-v-698fa53b]{flex:1 1 auto;min-width:0;overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-regular);line-height:var(--ib-line-height-control);text-overflow:ellipsis;white-space:nowrap}.moments-hot-search__icon[data-v-698fa53b]{flex:0 0 auto;width:auto;height:16px;max-width:24px;object-fit:contain}.moments-hot-search__skeleton[data-v-698fa53b]{display:block;height:18px;margin:var(--ib-space-2);border-radius:var(--ib-radius-sm);background:var(--ib-skeleton-color, var(--ib-fill-2))}.moments-page[data-v-ed5817ce]{padding:var(--ib-space-2) var(--ib-space-5) var(--ib-space-12)}.moments-layout[data-v-ed5817ce]{display:grid;justify-content:center;align-items:start;column-gap:var(--ib-space-6);row-gap:var(--ib-space-6);width:100%;grid-template-columns:auto;grid-template-areas:\"header\" \"center\"}.moments-layout--with-sidebar[data-v-ed5817ce]{grid-template-columns:248px auto;grid-template-areas:\". header\" \"sidebar center\"}.moments-layout--with-rightbar[data-v-ed5817ce]{grid-template-columns:auto 248px;grid-template-areas:\"header .\" \"center rightbar\"}.moments-layout--with-sidebar.moments-layout--with-rightbar[data-v-ed5817ce]{grid-template-columns:248px auto 248px;grid-template-areas:\". header .\" \"sidebar center rightbar\"}.moments-center[data-v-ed5817ce]{grid-area:center;min-width:0}.moments-feed[data-v-ed5817ce]{min-width:0}.moments-newer-bar[data-v-ed5817ce]{position:sticky;top:calc(var(--ib-top-bar-height, 64px) + var(--ib-space-3));z-index:6;display:flex;height:0;justify-content:center;pointer-events:none}.moments-newer-bar__button[data-v-ed5817ce]{display:inline-flex;align-items:center;gap:var(--ib-space-1);height:fit-content;padding:var(--ib-space-1) var(--ib-space-3);border:1px solid var(--ib-border-color);border-radius:var(--ib-badge-radius);background-color:var(--ib-elevated);color:var(--ib-text-1);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);box-shadow:var(--ib-shadow-2);cursor:pointer;pointer-events:auto;transition:background-color var(--ib-duration-fast, .15s) var(--ib-ease-standard, ease)}.moments-newer-bar__button[data-v-ed5817ce]:hover{background-color:var(--ib-fill-2)}.moments-up-list[data-v-ed5817ce]{display:flex;align-items:stretch;gap:0;margin-bottom:var(--ib-space-4);padding:var(--ib-space-4);border-radius:var(--ib-card-radius);background:var(--ib-elevated);box-shadow:none}.moments-up-list__main[data-v-ed5817ce]{position:relative;min-width:64px;flex:1 1 0}.moments-up-list__start[data-v-ed5817ce]{display:flex;flex:0 0 auto;align-items:center;gap:var(--ib-space-1);margin-right:var(--ib-space-2)}.moments-up-list__scroller[data-v-ed5817ce]{display:flex;gap:var(--ib-space-1);overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none}.moments-up-list__scroller[data-v-ed5817ce]::-webkit-scrollbar{display:none}.moments-up-list__fade[data-v-ed5817ce]{position:absolute;top:0;bottom:0;z-index:1;width:32px;opacity:0;pointer-events:none;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moments-up-list__fade--prev[data-v-ed5817ce]{left:0;background:linear-gradient(90deg,var(--ib-elevated),transparent)}.moments-up-list__fade--visible[data-v-ed5817ce]{opacity:1}.moments-up-list__arrow[data-v-ed5817ce]{position:absolute;top:50%;z-index:2;display:grid;width:28px;height:28px;border:0;border-radius:50%;color:var(--ib-text-1);background:color-mix(in oklab,var(--ib-elevated-solid, var(--ib-elevated)) 88%,var(--ib-text-1) 12%);box-shadow:var(--ib-shadow-1, 0 2px 8px rgba(0, 0, 0, .12));opacity:0;place-items:center;pointer-events:none;transform:translateY(-50%);transition:opacity var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard);cursor:pointer}.moments-up-list__arrow--prev[data-v-ed5817ce]{left:4px}.moments-up-list__arrow--next[data-v-ed5817ce]{right:4px}.moments-up-list:hover .moments-up-list__arrow[data-v-ed5817ce],.moments-up-list:focus-within .moments-up-list__arrow[data-v-ed5817ce]{opacity:1;pointer-events:auto}.moments-up-list__arrow[data-v-ed5817ce]:hover{background:color-mix(in oklab,var(--ib-elevated-solid, var(--ib-elevated)) 78%,var(--ib-text-1) 22%)}.moments-up-list__arrow[data-v-ed5817ce]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px;opacity:1;pointer-events:auto}.moments-up-list__pinned[data-v-ed5817ce]{display:flex;flex:0 0 auto;align-items:center;gap:var(--ib-space-1);overflow:hidden;background:transparent;transition:width var(--ib-duration-moderate) var(--ib-ease-standard)}.moments-up-list__editor-placeholder[data-v-ed5817ce]{display:inline-flex;min-width:80px;min-height:40px;align-items:center;justify-content:center;padding:0 var(--ib-space-2);color:var(--ib-text-2);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-caption);white-space:nowrap}.moments-up-list__divider[data-v-ed5817ce]{flex:0 0 auto;width:2px;height:28px;margin:0 var(--ib-space-1);border-radius:var(--ib-radius-full);background:color-mix(in oklab,var(--ib-border-color),transparent 24%)}.moments-up-list__item[data-v-ed5817ce]{display:flex;flex:0 0 auto;flex-direction:column;align-items:center;gap:var(--ib-space-1);width:72px;min-width:72px;padding:var(--ib-space-1);border:0;border-radius:var(--ib-interactive-radius);background:transparent;color:inherit;cursor:pointer;font:inherit;text-decoration:none;transition:color var(--ib-duration-fast) var(--ib-ease-standard),transform var(--ib-duration-fast) var(--ib-ease-standard)}.moments-up-list__item[data-v-ed5817ce]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moments-up-list__item--active .moments-up-list__name[data-v-ed5817ce],.moments-up-list__item:hover:not(:disabled) .moments-up-list__name[data-v-ed5817ce]{color:var(--ib-theme-color)}.moments-up-list__item--active .moments-up-list__avatar>img[data-v-ed5817ce],.moments-up-list__item--active .moments-up-list__avatar--all[data-v-ed5817ce],.moments-up-list__item:hover:not(:disabled) .moments-up-list__avatar>img[data-v-ed5817ce],.moments-up-list__item:hover:not(:disabled) .moments-up-list__avatar--all[data-v-ed5817ce]{box-shadow:0 0 0 2px var(--ib-elevated),0 0 0 4px var(--ib-theme-color)}.moments-up-list__item--active .moments-up-list__avatar--all[data-v-ed5817ce],.moments-up-list__item:hover:not(:disabled) .moments-up-list__avatar--all[data-v-ed5817ce]{border-color:var(--ib-theme-color);color:#fff;background:var(--ib-theme-color)}.moments-up-list__item--skeleton[data-v-ed5817ce]{pointer-events:none}.moments-up-list__avatar[data-v-ed5817ce]{position:relative;width:48px;height:48px;flex:0 0 auto}.moments-up-list__avatar>img[data-v-ed5817ce],.moments-up-list__item--skeleton .moments-up-list__avatar[data-v-ed5817ce]{display:block;width:48px;height:48px;border-radius:50%;object-fit:cover;background:var(--ib-fill-1);transition:box-shadow var(--ib-duration-fast) var(--ib-ease-standard)}.moments-up-list__avatar--all[data-v-ed5817ce]{display:grid;place-items:center;width:48px;height:48px;box-sizing:border-box;border:2px solid transparent;border-radius:50%;color:var(--ib-theme-color);background:var(--ib-theme-color-20);transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),box-shadow var(--ib-duration-fast) var(--ib-ease-standard)}.moments-up-list__item[data-v-ed5817ce]:disabled{opacity:.45;cursor:not-allowed}.moments-up-list__all-icon[data-v-ed5817ce]{display:block;width:22px;height:22px;line-height:1}.moments-up-list__dot[data-v-ed5817ce]{position:absolute;top:0;right:0;width:10px;height:10px;border:2px solid var(--ib-elevated);border-radius:50%;background:var(--ib-bili-pink);box-sizing:border-box}.moments-up-list__name[data-v-ed5817ce]{display:block;max-width:100%;overflow:hidden;color:var(--ib-text-2);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-caption);text-align:center;text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard)}.moments-up-list__item--skeleton .moments-up-list__name[data-v-ed5817ce]{width:40px;height:12px;border-radius:var(--ib-radius-sm)}.moments-sidebar[data-v-ed5817ce],.moments-rightbar[data-v-ed5817ce]{position:sticky;top:calc(var(--ib-top-bar-height, 64px) + var(--ib-space-3));z-index:7;display:flex;width:248px;max-width:100%;max-height:calc(100dvh - var(--ib-top-bar-height, 64px) - var(--ib-space-6));flex-direction:column;gap:var(--ib-space-5);min-width:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}.moments-sidebar[data-v-ed5817ce]{grid-area:sidebar}.moments-sidebar--with-live[data-v-ed5817ce]{max-height:calc(100dvh - max(var(--moments-sidebar-top),var(--ib-top-bar-height, 64px) + var(--ib-space-3)) - var(--ib-space-3))}.moments-sidebar[data-v-ed5817ce]>:not(.moments-live-card){flex-shrink:0}.moments-rightbar[data-v-ed5817ce]{grid-area:rightbar}.moments-rightbar-placeholder[data-v-ed5817ce]{min-height:160px;border-radius:var(--ib-panel-radius);background:var(--ib-elevated)}.moments-user-card[data-v-ed5817ce],.moments-live-card[data-v-ed5817ce],.moments-sidebar-skeleton[data-v-ed5817ce]{overflow:hidden;border:0;border-radius:var(--ib-panel-radius);background:var(--ib-elevated);box-shadow:none}.moments-user-card[data-v-ed5817ce]{padding:var(--ib-space-4)}.moments-sidebar-editor-placeholder[data-v-ed5817ce]{display:flex;min-height:72px;align-items:center;justify-content:center;color:var(--ib-text-2);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);text-align:center}.moments-user-card__profile[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-3);color:inherit;text-decoration:none}.moments-user-card__profile>img[data-v-ed5817ce]{flex:0 0 auto;width:58px;height:58px;border-radius:50%;background:var(--ib-fill-1);object-fit:cover}.moments-user-card__identity[data-v-ed5817ce]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-2)}.moments-user-card__identity>strong[data-v-ed5817ce]{overflow:hidden;color:var(--ib-text-1);font-size:var(--ib-font-size-heading);font-weight:var(--ib-font-weight-medium);text-overflow:ellipsis;white-space:nowrap;transition:color var(--ib-duration-fast) var(--ib-ease-standard)}.moments-user-card__profile:hover .moments-user-card__identity>strong[data-v-ed5817ce]{color:var(--ib-theme-color)}.moments-user-card__badges[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-1)}.moments-user-card__badges em[data-v-ed5817ce],.moments-user-card__badges i[data-v-ed5817ce]{display:inline-flex;align-items:center;height:20px;padding:0 var(--ib-space-1);border-radius:var(--ib-radius-half);font-size:var(--ib-font-size-caption);font-style:normal;font-weight:var(--ib-font-weight-bold);line-height:var(--ib-line-height-caption)}.moments-user-card__badges em[data-v-ed5817ce]{color:#fff;background:#fb7299}.moments-user-card__badges i[data-v-ed5817ce]{color:#fb7299;border:1px solid currentcolor}.moments-user-card__stats[data-v-ed5817ce]{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--ib-space-2);margin-top:var(--ib-space-4)}.moments-user-card__stat[data-v-ed5817ce]{display:flex;min-width:0;flex-direction:column;align-items:center;gap:var(--ib-space-1);color:inherit;text-decoration:none}.moments-user-card__stat:hover strong[data-v-ed5817ce],.moments-user-card__stat:hover small[data-v-ed5817ce]{color:var(--ib-theme-color)}.moments-user-card__stat strong[data-v-ed5817ce]{overflow:hidden;max-width:100%;color:var(--ib-text-1);font-size:var(--ib-font-size-heading);font-weight:var(--ib-font-weight-semibold);text-overflow:ellipsis;transition:color var(--ib-duration-normal) var(--ib-ease-standard)}.moments-user-card__stat small[data-v-ed5817ce]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-caption);transition:color var(--ib-duration-normal) var(--ib-ease-standard)}.moments-publish-link[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-2);min-height:44px;padding:0 var(--ib-space-4);border:0;border-radius:var(--ib-panel-radius);color:var(--ib-text-1);background:var(--ib-elevated);box-shadow:none;font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-body);text-decoration:none;transition:color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moments-publish-link[data-v-ed5817ce]>:last-child{margin-left:auto;color:var(--ib-text-3)}.moments-publish-link[data-v-ed5817ce]:hover{color:var(--ib-text-1);background:color-mix(in oklab,var(--ib-elevated-solid) 92%,var(--ib-text-1) 8%)}.moments-live-card[data-v-ed5817ce]{display:flex;min-height:0;flex:1 1 auto;flex-direction:column;padding:var(--ib-space-4) 0 var(--ib-space-3)}.moments-live-card>header[data-v-ed5817ce]{flex-shrink:0;padding:0 var(--ib-space-4) var(--ib-space-2)}.moments-live-card>header strong[data-v-ed5817ce]{color:var(--ib-text-1);font-size:var(--ib-font-size-title);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-title)}.moments-live-card>header span[data-v-ed5817ce]{color:var(--ib-text-3);font-weight:var(--ib-font-weight-medium)}.moments-live-card__list[data-v-ed5817ce]{display:flex;min-height:0;flex:1 1 auto;flex-direction:column;gap:var(--ib-space-1);overflow-y:auto;overflow-anchor:none;overscroll-behavior:contain;padding-inline:var(--ib-space-4)}.moments-live-card__status[data-v-ed5817ce]{flex-shrink:0;margin:0;padding:var(--ib-space-1) 0;color:var(--ib-text-3);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);text-align:center}.moments-live-card__list>a[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-3);height:72px;min-width:0;flex:0 0 72px;padding:var(--ib-space-2);border-radius:var(--ib-interactive-radius);color:inherit;text-decoration:none;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moments-live-card__list>a[data-v-ed5817ce]:hover{background:var(--ib-fill-1)}.moments-live-card__avatar[data-v-ed5817ce]{position:relative;flex:0 0 auto;width:48px;height:48px}.moments-live-card__avatar[data-v-ed5817ce]:before,.moments-live-card__avatar[data-v-ed5817ce]:after{content:\"\";position:absolute;inset:-2px;border:2px solid var(--ib-theme-color);border-radius:50%;pointer-events:none;animation:moments-live-ripple-ed5817ce 2s var(--ib-ease-standard) infinite}.moments-live-card__avatar[data-v-ed5817ce]:after{animation-delay:-1s}.moments-live-card__avatar img[data-v-ed5817ce]{display:block;width:48px;height:48px;border-radius:50%;background:var(--ib-fill-1);object-fit:cover}@media (prefers-reduced-motion: reduce){.moments-live-card__avatar[data-v-ed5817ce]:before{animation:none;opacity:.8}.moments-live-card__avatar[data-v-ed5817ce]:after{display:none}}.moments-live-card__info[data-v-ed5817ce]{display:flex;min-width:0;flex-direction:column;gap:var(--ib-space-1)}.moments-live-card__info strong[data-v-ed5817ce],.moments-live-card__info small[data-v-ed5817ce]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.moments-live-card__info strong[data-v-ed5817ce]{color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-body)}.moments-live-card__info small[data-v-ed5817ce]{color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.moments-sidebar-skeleton[data-v-ed5817ce]{padding:var(--ib-space-4)}.moments-sidebar-skeleton__profile[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-3)}.moments-sidebar-skeleton__avatar[data-v-ed5817ce]{width:58px;height:58px;border-radius:50%}.moments-sidebar-skeleton__name[data-v-ed5817ce]{width:104px;height:17px;border-radius:var(--ib-radius-half)}.moments-sidebar-skeleton__stats[data-v-ed5817ce]{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--ib-space-4);margin-top:var(--ib-space-5)}.moments-sidebar-skeleton__stats>span[data-v-ed5817ce]{height:34px;border-radius:var(--ib-radius-md)}.moments-sidebar-skeleton__button[data-v-ed5817ce]{display:block;height:44px;margin-top:var(--ib-space-4);border-radius:var(--ib-radius-lg)}.moments-sidebar-skeleton__live[data-v-ed5817ce]{display:flex;flex-direction:column;gap:var(--ib-space-1);margin-top:var(--ib-space-4)}.moments-sidebar-skeleton__live>span[data-v-ed5817ce]{height:72px;border-radius:var(--ib-interactive-radius)}.moments-page__initial-loading[data-v-ed5817ce]{position:relative;min-height:calc(100dvh - var(--ib-top-bar-height) - 90px)}.moments-skeleton-grid[data-v-ed5817ce]{display:grid;align-items:start;justify-content:center;width:100%}.moments-skeleton-column[data-v-ed5817ce]{display:flex;flex-direction:column;gap:var(--ib-space-4);width:100%;max-width:100%;min-width:0}.moments-skeleton-card[data-v-ed5817ce]{container-type:inline-size;min-height:316px;overflow:hidden;border-radius:var(--ib-card-radius);background:color-mix(in oklab,var(--ib-elevated),transparent 42%);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--ib-border-color),transparent 72%)}.moments-skeleton-block[data-v-ed5817ce]{background:linear-gradient(100deg,color-mix(in oklab,var(--ib-fill-1),transparent 24%) 25%,color-mix(in oklab,var(--ib-fill-2),transparent 14%) 38%,color-mix(in oklab,var(--ib-fill-1),transparent 24%) 63%);background-size:400% 100%;animation:moment-bridgemer-ed5817ce 1.5s ease infinite}.moments-skeleton-card__header[data-v-ed5817ce]{display:flex;align-items:center;gap:var(--ib-space-3);padding:var(--ib-space-3) var(--ib-space-4)}.moments-skeleton-card__identity[data-v-ed5817ce]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.moments-skeleton-card__main[data-v-ed5817ce]{display:grid;grid-template-columns:minmax(170px,1fr) minmax(0,1fr);gap:var(--ib-space-3);min-height:0;padding:0 var(--ib-space-4) var(--ib-space-4)}.moments-skeleton-card__cover[data-v-ed5817ce]{width:100%;min-height:0;border-radius:var(--ib-media-radius);aspect-ratio:16/9;opacity:.68}.moments-skeleton-card__body[data-v-ed5817ce]{padding:var(--ib-space-1) 0 0}.moments-skeleton-card__title[data-v-ed5817ce]{width:72%;height:16px;border-radius:var(--ib-radius-half)}.moments-skeleton-card__line[data-v-ed5817ce]{width:94%;height:11px;margin-top:var(--ib-space-3);border-radius:var(--ib-radius-sm)}.moments-skeleton-card__line--short[data-v-ed5817ce]{width:58%;margin-top:var(--ib-space-2)}.moments-skeleton-card__footer[data-v-ed5817ce]{display:grid;grid-template-columns:repeat(3,1fr);align-items:center;gap:var(--ib-space-6);height:42px;padding:0 34px;border-top:1px solid color-mix(in oklab,var(--ib-border-color),transparent 72%)}.moments-skeleton-card__avatar[data-v-ed5817ce]{width:36px;height:36px;border-radius:50%}.moments-skeleton-card__author[data-v-ed5817ce]{display:block;width:92px;height:12px;border-radius:var(--ib-radius-sm)}.moments-skeleton-card__time[data-v-ed5817ce]{display:block;width:58px;height:8px;border-radius:var(--ib-radius-sm)}.moments-skeleton-card__action[data-v-ed5817ce]{height:11px;border-radius:var(--ib-radius-sm)}.moments-filter-header[data-v-ed5817ce]{position:relative;grid-area:header;display:flex;justify-content:flex-start;justify-self:start;align-items:center;gap:var(--ib-space-3);width:100%;min-width:0}.moments-filter-header--center[data-v-ed5817ce]{justify-content:center}.moments-filter-panel[data-v-ed5817ce]{flex:0 1 auto;min-width:0;max-width:100%}.moments-filter-entry[data-v-ed5817ce]{flex-shrink:0}.moments-filter-scroll[data-v-ed5817ce]{height:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.moments-filter-scroll[data-v-ed5817ce]::-webkit-scrollbar{display:none}.moments-filter-inside[data-v-ed5817ce]{position:relative;display:flex;align-items:center;gap:var(--ib-control-gap);width:max-content;height:100%;box-sizing:border-box}@media (max-width: 1000px){.moments-filter-panel[data-v-ed5817ce]{max-width:100%}}.moments-grid[data-v-ed5817ce]{display:grid;width:100%;justify-content:center;justify-items:stretch;overflow-anchor:none}.moments-grid__column[data-v-ed5817ce]{display:flex;width:100%;max-width:100%;min-width:0;flex-direction:column;gap:var(--ib-space-4)}.moments-grid[data-v-ed5817ce] .moment-card{width:100%;max-width:100%}.moments-grid__spacer[data-v-ed5817ce]{flex:0 0 auto;width:100%;pointer-events:none}@container (max-width: 359px){.moments-skeleton-card__main[data-v-ed5817ce]{display:block}.moments-skeleton-card__cover[data-v-ed5817ce]{min-height:0}.moments-skeleton-card__body[data-v-ed5817ce]{padding-top:16px}}@media (max-width: 720px){.moments-page[data-v-ed5817ce]{padding-right:8px;padding-left:8px}}.moments-page__loading[data-v-ed5817ce]{display:flex;align-items:center;justify-content:center;gap:var(--ib-space-2);height:32px;margin:var(--ib-space-5) 0 0;color:var(--ib-text-2);text-align:center;font-size:var(--ib-font-size-control);visibility:hidden;opacity:0;overflow-anchor:none;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moments-page__loading.is-visible[data-v-ed5817ce]{visibility:visible;opacity:1}.moments-load-more[data-v-ed5817ce]{display:flex;align-items:center;justify-content:center;gap:var(--ib-space-2);min-width:124px;height:var(--ib-control-height);margin:var(--ib-space-5) auto var(--ib-space-12);padding:0 var(--ib-space-4);border:1px solid var(--ib-border-color);border-radius:var(--ib-radius-full);color:var(--ib-text-1);background:var(--ib-elevated);font:inherit;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);cursor:pointer;transition:color var(--ib-duration-normal) var(--ib-ease-standard),background-color var(--ib-duration-normal) var(--ib-ease-standard),border-color var(--ib-duration-normal) var(--ib-ease-standard),opacity var(--ib-duration-normal) var(--ib-ease-standard)}.moments-load-more[data-v-ed5817ce]:hover{color:#fff;border-color:var(--ib-theme-color);background:var(--ib-theme-color)}.moments-page__empty[data-v-ed5817ce]{min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--ib-space-3);color:var(--ib-text-2)}.moments-page__empty p[data-v-ed5817ce]{margin:0}.moment-detail-frame[data-v-ed5817ce]{position:relative;width:100%;height:100%;min-height:0;border-radius:var(--ib-panel-radius);overflow:hidden;background:var(--ib-bg)}.moment-detail-frame--player[data-v-ed5817ce]{overflow:hidden;background:#000;min-height:0;max-height:100%}.moment-detail-frame--opus[data-v-ed5817ce]{min-height:0;border-radius:inherit;background:var(--ib-bg)}.moment-detail-frame__loading[data-v-ed5817ce]{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;gap:var(--ib-space-2);color:var(--ib-text-2);background:var(--ib-bg);font-size:var(--ib-font-size-control);pointer-events:auto;opacity:1;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moment-detail-frame__loading-icon[data-v-ed5817ce]{width:36px;height:36px;object-fit:contain;flex-shrink:0}.moment-detail-frame:not(.is-loading) .moment-detail-frame__loading[data-v-ed5817ce]{opacity:0;pointer-events:none}.moment-detail-frame__iframe[data-v-ed5817ce]{display:block;width:100%;height:100%;border:0;background:var(--ib-bg);overflow:auto}.moment-detail-actions[data-v-ed5817ce]{position:absolute;top:50%;left:50%;z-index:3;pointer-events:none;transform:translate(-50%,-50%)}.moment-detail-actions__bar[data-v-ed5817ce]{position:absolute;right:0;bottom:0;display:flex;align-items:center;gap:var(--ib-space-2);pointer-events:auto;transform:translateY(calc(100% + var(--ib-space-3)))}.moment-detail-actions__close[data-v-ed5817ce]{display:grid;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:var(--ib-radius-full);place-items:center;color:var(--ib-text-1);background:var(--ib-elevated-solid);box-shadow:var(--ib-shadow-2);cursor:pointer;font-size:var(--ib-icon-size-md)}.moment-detail-actions__close[data-v-ed5817ce]:hover{background:var(--ib-elevated-solid-hover)}.moment-detail-actions__close[data-v-ed5817ce]:focus-visible{outline:2px solid var(--ib-theme-color);outline-offset:2px}.moment-detail-actions__open[data-v-ed5817ce]{display:inline-flex;align-items:center;gap:var(--ib-space-1);min-height:var(--ib-control-height);padding:0 var(--ib-space-3);border:0;border-radius:var(--ib-radius-full);color:var(--ib-text-1);background:var(--ib-elevated-solid);box-shadow:var(--ib-shadow-2);text-decoration:none;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);opacity:.92;transition:opacity var(--ib-duration-fast) var(--ib-ease-standard)}.moment-detail-actions__open[data-v-ed5817ce]:hover{opacity:1}.moment-detail-actions__open.is-hidden[data-v-ed5817ce]{display:none}.moment-image-viewer[data-v-ed5817ce]{position:fixed;inset:0;z-index:var(--ib-z-image-viewer);overflow:hidden;color:#fff;background:#121212c2;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);touch-action:none}.moment-image-viewer__stage[data-v-ed5817ce]{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:24px 72px 96px;overflow:hidden}.moment-image-viewer__image[data-v-ed5817ce]{display:block;width:auto;height:auto;max-width:100%;max-height:100%;border:0!important;outline:0!important;border-radius:0;box-shadow:none!important;object-fit:contain;transform-origin:center center;transition:transform .12s ease-out;-webkit-user-select:none;user-select:none;cursor:zoom-in}.moment-image-viewer__image.is-zoomed[data-v-ed5817ce]{cursor:grab}.moment-image-viewer__image.is-dragging[data-v-ed5817ce]{cursor:grabbing;transition:none}.moment-image-viewer__close[data-v-ed5817ce],.moment-image-viewer__nav[data-v-ed5817ce],.moment-image-viewer__toolbar button[data-v-ed5817ce]{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:0;border:0!important;outline:0;color:#fff;background:#0000007a;box-shadow:none!important;font-family:inherit;cursor:pointer}.moment-image-viewer__toolbar button[data-v-ed5817ce]:hover{background:#000000b8}.moment-image-viewer__close[data-v-ed5817ce],.moment-image-viewer__nav[data-v-ed5817ce]{width:42px;height:42px;border-radius:50%;background:#00000094;font-size:var(--ib-icon-size-md)}.moment-image-viewer__close[data-v-ed5817ce]:hover,.moment-image-viewer__nav[data-v-ed5817ce]:hover{color:var(--brand_pink, #f69)}.moment-image-viewer__close[data-v-ed5817ce]{position:absolute;top:16px;right:16px;z-index:4;opacity:.85}.moment-image-viewer__close[data-v-ed5817ce]:hover{opacity:1}.moment-image-viewer.is-close-bottom .moment-image-viewer__close[data-v-ed5817ce]{inset:auto auto 84px 50%;transform:translate(-50%)}.moment-image-viewer.is-close-bottom .moment-image-viewer__stage[data-v-ed5817ce]{padding-bottom:140px}.moment-image-viewer__counter[data-v-ed5817ce]{position:absolute;top:20px;left:16px;z-index:4;height:30px;font-size:14px;line-height:30px;font-variant-numeric:tabular-nums;text-shadow:1px 1px 3px #4f4f4f;opacity:.85;-webkit-user-select:none;user-select:none}.moment-image-viewer__nav[data-v-ed5817ce]{position:absolute;top:calc(50% - 50px);z-index:4;line-height:1}.moment-image-viewer__nav--prev[data-v-ed5817ce]{left:16px}.moment-image-viewer__nav--next[data-v-ed5817ce]{right:16px}.moment-image-viewer__toolbar[data-v-ed5817ce]{position:absolute;left:50%;bottom:24px;z-index:4;display:flex;align-items:center;gap:var(--ib-space-2);padding:var(--ib-space-2) var(--ib-space-3);border:0;border-radius:var(--ib-radius-full);background:#00000094;box-shadow:0 8px 30px #00000047;transform:translate(-50%);white-space:nowrap}.moment-image-viewer__toolbar button[data-v-ed5817ce]{width:34px;height:34px;border-radius:50%;background:transparent;font-size:var(--ib-icon-size-md)}.moment-image-viewer__zoom[data-v-ed5817ce]{min-width:48px;text-align:center;font-size:var(--ib-font-size-control);font-variant-numeric:tabular-nums;width:64px;height:30px;padding:0 var(--ib-space-1);border:0;border-radius:var(--ib-radius-full);outline:none;color:inherit;background:transparent;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.moment-image-viewer__zoom[data-v-ed5817ce]:hover,.moment-image-viewer__zoom[data-v-ed5817ce]:focus{background:#ffffff24}@media (max-width: 640px){.moment-image-viewer__stage[data-v-ed5817ce]{padding:68px 12px 92px}.moment-image-viewer__nav[data-v-ed5817ce]{top:auto;bottom:24px;width:36px;height:36px}}.immersive-feed[data-v-5d8792fb]{position:fixed;inset:0;z-index:var(--ib-z-immersive-feed);background:#0f1115;outline:none;overscroll-behavior:contain}.immersive-feed__frame[data-v-5d8792fb]{position:absolute;inset:0;z-index:1;display:block;width:100%;height:100%;border:none;background:#0f1115}.immersive-feed__frame--preload[data-v-5d8792fb]{z-index:0;opacity:0;pointer-events:none}.immersive-feed__cover[data-v-5d8792fb]{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;gap:var(--ib-space-3);padding:0 var(--ib-space-6);background:#0f1115;color:#ffffffe0}.immersive-feed__cover-icon[data-v-5d8792fb]{flex-shrink:0;width:46px;height:46px;object-fit:contain}.immersive-feed__cover-text[data-v-5d8792fb]{display:flex;flex-direction:column;gap:var(--ib-space-1);min-width:0;max-width:560px}.immersive-feed__cover-label[data-v-5d8792fb]{font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);font-weight:var(--ib-font-weight-medium)}.immersive-feed__cover-title[data-v-5d8792fb]{overflow:hidden;color:#fff9;font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);text-overflow:ellipsis;white-space:nowrap}.immersive-feed-cover-leave-active[data-v-5d8792fb]{transition:opacity var(--ib-duration-normal, .2s) var(--ib-ease-standard, ease)}.immersive-feed-cover-leave-to[data-v-5d8792fb]{opacity:0}.immersive-feed__placeholder[data-v-5d8792fb]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--ib-space-3);height:100%;color:#ffffffb8;font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.immersive-feed__placeholder p[data-v-5d8792fb]{margin:0}.immersive-feed__spinner[data-v-5d8792fb]{font-size:32px;animation:immersive-feed-spin-5d8792fb 1s linear infinite}.immersive-feed__exit[data-v-5d8792fb]{display:inline-flex;align-items:center;gap:var(--ib-space-1);height:var(--ib-control-height);padding:0 var(--ib-space-4);border:none;border-radius:var(--ib-radius-full);background:#ffffff29;color:#fff;font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);cursor:pointer}.immersive-feed__exit[data-v-5d8792fb]:hover{background:#ffffff3d}@media (prefers-reduced-motion: reduce){.immersive-feed__spinner[data-v-5d8792fb]{animation-duration:3s}.immersive-feed-cover-leave-active[data-v-5d8792fb]{transition:none}}.filtered-feed-load-more[data-v-01ce0e4e]{display:flex;justify-content:center;padding:var(--ib-space-6) 0 var(--ib-space-4)}.group-form[data-v-cc2f4fc6]{display:flex;flex-direction:column;gap:var(--ib-space-3);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.group-form input[data-v-cc2f4fc6]{width:100%;min-height:var(--ib-control-height);padding:var(--ib-space-2) var(--ib-space-3);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1);color:var(--ib-text-1)}.group-form input[data-v-cc2f4fc6]:hover:not(:disabled){background:var(--ib-fill-2)}.group-form input[data-v-cc2f4fc6]:disabled{opacity:.5}.unfollow-confirm-content[data-v-cc204e0b]{display:flex;flex-direction:column;gap:var(--ib-space-4);font-size:var(--ib-font-size-body);line-height:var(--ib-line-height-body)}.unfollow-confirm-warning[data-v-cc204e0b]{color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.video-search[data-v-a3e5a25f]{display:flex;align-items:center;gap:var(--ib-space-2);margin-bottom:var(--ib-space-6)}.video-search-field[data-v-a3e5a25f]{flex:1;min-width:0}.video-search-pagination[data-v-a3e5a25f]{display:flex;flex-direction:column;align-items:center;gap:var(--ib-space-3);padding-block:var(--ib-space-4);color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.following-layout[data-v-a3e5a25f]{min-height:calc(100vh - var(--ib-space-2))}.uploader-sidebar[data-v-a3e5a25f]{--following-sidebar-top: calc( var(--home-header-sticky-top, calc(var(--ib-top-bar-height) + 10px)) + var(--ib-control-height) + var(--ib-space-4) );position:sticky;top:var(--following-sidebar-top);align-self:flex-start;height:calc(100vh - var(--following-sidebar-top) - var(--ib-space-2));transition:top var(--ib-duration-moderate) var(--ib-ease-standard),height var(--ib-duration-moderate) var(--ib-ease-standard)}@media (prefers-reduced-motion: reduce){.uploader-sidebar[data-v-a3e5a25f]{transition:none}}.uploader-scroll[data-v-a3e5a25f]{display:flex;flex-direction:column;height:100%;overflow:hidden;padding:0 var(--ib-space-2) var(--ib-space-2);overflow-anchor:none;overscroll-behavior-y:contain}.uploader-scroll[data-v-a3e5a25f]>:not(.uploader-list){flex-shrink:0}.following-display-toggle[data-v-a3e5a25f]{width:100%;margin-bottom:var(--ib-space-3)}.following-display-toggle .ib-segment-control__item[data-v-a3e5a25f]{flex:1;min-width:0;padding-inline:var(--ib-space-1)}.uploader-list[data-v-a3e5a25f]{flex:1;min-height:0;overflow:hidden auto;scrollbar-gutter:stable;overscroll-behavior-y:contain}.uploader-list>li[data-v-a3e5a25f]{flex-shrink:0}.uploader-group[data-v-a3e5a25f]{display:flex;flex-direction:column}.uploader-group>.uploader-group-heading[data-v-a3e5a25f]{flex-shrink:0}.group-members[data-v-a3e5a25f]{display:flex;flex-direction:column;gap:var(--ib-space-2)}.group-members>li[data-v-a3e5a25f]{flex-shrink:0}.group-status[data-v-a3e5a25f]{display:flex;flex-direction:column;align-items:flex-start;gap:var(--ib-space-2);color:var(--ib-control-surface-muted);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.group-status[data-v-a3e5a25f]:not(:empty){margin-bottom:var(--ib-space-3)}.uploader-button[data-v-a3e5a25f]{width:100%;text-align:start}.all-uploader-labels[data-v-a3e5a25f]{display:flex;flex-direction:column;justify-content:center;min-height:calc(var(--ib-line-height-control) + var(--ib-line-height-caption));font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.uploader-group-heading[data-v-a3e5a25f],.group-status-actions[data-v-a3e5a25f]{display:flex;flex-wrap:wrap;gap:var(--ib-space-1)}.video-search-actions[data-v-a3e5a25f]{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--ib-space-2)}.group-retry[data-v-a3e5a25f]{display:flex;align-items:center;gap:var(--ib-space-2);min-height:var(--ib-control-height);padding:var(--ib-space-2);border-radius:var(--ib-interactive-radius);color:var(--ib-control-surface-muted);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control);cursor:pointer}.group-retry[data-v-a3e5a25f]:hover:not(:disabled){background:var(--ib-fill-2);color:var(--ib-text-1)}.group-retry[data-v-a3e5a25f]:active:not(:disabled){background:var(--ib-fill-3)}.group-retry[data-v-a3e5a25f]:disabled{cursor:default}.create-group-button[data-v-a3e5a25f]{border:1px dashed var(--ib-border-color)}.create-group-button[data-v-a3e5a25f]:hover:not(:disabled){border-color:var(--ib-theme-color)}.create-group-button[data-v-a3e5a25f]:disabled{opacity:.5;cursor:not-allowed}.uploader-group-heading[data-v-a3e5a25f]{width:100%;text-align:start}.uploader-group-heading[data-v-a3e5a25f]>:first-child{flex-shrink:0;font-size:var(--ib-icon-size-sm)}.group-name[data-v-a3e5a25f]{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.group-count[data-v-a3e5a25f]{flex-shrink:0}.secondary-text[data-v-a3e5a25f]{color:var(--ib-control-surface-muted);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.uploader-button[data-active=true] .secondary-text[data-v-a3e5a25f]{color:var(--ib-text-auto);opacity:.85}.ranking-sidebar[data-v-09afa334]{align-self:flex-start}.ranking-scroll[data-v-09afa334]{max-height:100%;padding:var(--ib-space-2);overscroll-behavior-y:contain}.hide[data-v-09afa334]{height:calc(100vh - 70px);--un-translate-y:-70px;transform:translate(var(--un-translate-x)) translateY(var(--un-translate-y)) translateZ(var(--un-translate-z)) rotate(var(--un-rotate)) rotateX(var(--un-rotate-x)) rotateY(var(--un-rotate-y)) rotate(var(--un-rotate-z)) skew(var(--un-skew-x)) skewY(var(--un-skew-y)) scaleX(var(--un-scale-x)) scaleY(var(--un-scale-y)) scaleZ(var(--un-scale-z))}.grid-adaptive-bangumi[data-v-09afa334]{display:grid;gap:calc(var(--ib-base-font-size) * 1.25);grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.grid-two-columns[data-v-09afa334]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.grid-one-column[data-v-09afa334]{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:20px}.grid-two-columns.grid-list-auto-switch-single[data-v-09afa334]{grid-template-columns:repeat(1,minmax(0,1fr))}.series-item.active[data-v-2ad4d9d4]{background-color:var(--ib-theme-color-auto);color:var(--ib-text-auto);font-weight:600}.dropdown-enter-active[data-v-2ad4d9d4]{transition:opacity .2s ease-out,transform .2s ease-out}.dropdown-leave-active[data-v-2ad4d9d4]{transition:opacity .15s ease-out,transform .15s ease-out}.dropdown-enter-from[data-v-2ad4d9d4]{opacity:0;transform:translateY(-8px)}.dropdown-leave-to[data-v-2ad4d9d4]{opacity:0;transform:translateY(-4px)}.favorites-old-page[data-v-f4c9e38e]{display:flex;flex-direction:column;gap:var(--ib-space-4);align-items:stretch}.favorites-old-main[data-v-f4c9e38e]{order:2;width:100%;min-width:0;min-height:100vh;margin-bottom:var(--ib-space-6)}.favorites-main-heading[data-v-f4c9e38e]{margin:0 0 var(--ib-space-6);color:var(--ib-text-1)}.favorites-old-sidebar[data-v-f4c9e38e]{position:relative;order:1;width:100%;align-self:stretch}.favorites-sidebar-panel[data-v-f4c9e38e]{position:relative;width:100%;height:230px;margin:var(--ib-space-10) 0;overflow:hidden;color:var(--favorites-sidebar-text);--favorites-sidebar-text: var(--ib-text-1);--favorites-sidebar-text-muted: var(--ib-control-surface-muted);--favorites-sidebar-text-subtle: var(--ib-control-surface-muted);--favorites-sidebar-hover: var(--ib-fill-2);--favorites-sidebar-active: var(--ib-fill-2);--favorites-sidebar-active-text: var(--ib-text-1);--favorites-sidebar-control: var(--ib-fill-1);--favorites-sidebar-control-hover: var(--ib-fill-2);--favorites-sidebar-control-border: var(--ib-border-color);--favorites-sidebar-scrollbar: var(--ib-fill-3)}.favorites-sidebar-panel--cover[data-v-f4c9e38e]{--favorites-sidebar-text: #fff;--favorites-sidebar-text-muted: rgba(255, 255, 255, .82);--favorites-sidebar-text-subtle: rgba(255, 255, 255, .72);--favorites-sidebar-hover: rgba(255, 255, 255, .16);--favorites-sidebar-active: rgba(255, 255, 255, .35);--favorites-sidebar-active-text: #fff;--favorites-sidebar-control: rgba(255, 255, 255, .28);--favorites-sidebar-control-hover: rgba(255, 255, 255, .36);--favorites-sidebar-control-border: rgba(255, 255, 255, .32);--favorites-sidebar-scrollbar: rgba(255, 255, 255, .35);background:transparent;border-radius:var(--ib-panel-radius);box-shadow:none}.favorites-sidebar-background[data-v-f4c9e38e]{position:absolute;z-index:0;inset:0}.favorites-sidebar-background div[data-v-f4c9e38e]{position:absolute;z-index:1;background:var(--ib-sidebar-cover-mask);inset:0}.favorites-sidebar-background img[data-v-f4c9e38e]{position:absolute;z-index:0;width:100%;height:100%;object-fit:cover;filter:blur(40px);transform:scale(1.12)}.favorites-sidebar-content[data-v-f4c9e38e]{position:absolute;z-index:1;display:flex;flex-direction:column;gap:var(--ib-space-4);padding:var(--ib-space-6);overflow:auto;overscroll-behavior:contain;inset:0}.favorites-sidebar-cover[data-v-f4c9e38e]{display:none;place-items:center;flex:0 0 auto;width:100%;overflow:hidden;color:var(--favorites-sidebar-text-subtle);background:var(--ib-skeleton);border-radius:var(--ib-media-radius);box-shadow:0 16px 24px -12px #0000005c;aspect-ratio:16/9}.favorites-sidebar-content[data-v-f4c9e38e]>.b-button{flex:0 0 auto;min-height:var(--ib-control-height)}.favorites-sidebar-title[data-v-f4c9e38e]{flex-shrink:0}.favorites-sidebar-cover img[data-v-f4c9e38e]{width:100%;height:100%;object-fit:cover}.favorites-sidebar-cover span[data-v-f4c9e38e]{width:var(--ib-icon-size-xl);height:var(--ib-icon-size-xl)}.favorites-sidebar-title h3[data-v-f4c9e38e],.favorites-sidebar-title p[data-v-f4c9e38e]{margin:0;color:var(--favorites-sidebar-text)}.favorites-sidebar-panel--cover .favorites-sidebar-title h3[data-v-f4c9e38e],.favorites-sidebar-panel--cover .favorites-sidebar-title p[data-v-f4c9e38e]{text-shadow:0 0 12px rgba(0,0,0,.3)}.favorites-sidebar-title p[data-v-f4c9e38e]{margin-top:var(--ib-space-1);color:var(--favorites-sidebar-text-muted);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);opacity:.76}.favorite-view-control[data-v-f4c9e38e]{--ib-segment-surface-background: var(--favorites-sidebar-control);--ib-segment-surface-shadow: none;--ib-control-border-color: var(--favorites-sidebar-control-border);--ib-control-radius: var(--ib-interactive-radius);--ib-control-item-radius: var(--ib-radius-sm);--ib-segment-item-color: var(--favorites-sidebar-text-muted);--ib-segment-item-hover-current-color: var(--favorites-sidebar-text);--ib-segment-item-hover-current-bg: var(--favorites-sidebar-hover);--ib-segment-item-focus-color: var(--favorites-sidebar-text);--ib-segment-item-focus-bg: var(--favorites-sidebar-hover);--ib-segment-item-current-color: var(--favorites-sidebar-active-text);--ib-segment-item-active-bg: var(--favorites-sidebar-active);--ib-segment-item-active-shadow: none;--ib-liquid-indicator-radius: var(--ib-radius-sm);--ib-liquid-indicator-bg: var(--favorites-sidebar-active);--ib-liquid-indicator-shadow: none;--ib-segment-item-focus-ring-color: var(--ib-theme-color-80);flex:1 1 auto;min-width:0}.favorites-sidebar-panel--cover .favorite-view-control[data-v-f4c9e38e]{--ib-segment-item-active-bg: var(--ib-segment-item-active-bg-white);--ib-segment-item-active-shadow: var(--ib-segment-item-active-shadow-white);--ib-liquid-indicator-bg: var(--ib-segment-item-active-bg-white);--ib-liquid-indicator-shadow: var(--ib-segment-item-active-shadow-white);--ib-segment-item-focus-ring-color: rgba(255, 255, 255, .72);text-shadow:0 1px 6px rgba(0,0,0,.24)}.favorite-view-control.ib-segment-control--solid[data-v-f4c9e38e]{--ib-segment-surface-background: var(--favorites-sidebar-control)}.favorite-view-option[data-v-f4c9e38e]{flex:1 1 0;min-width:0;padding-inline:var(--ib-space-2)}.sidebar-mode-row[data-v-f4c9e38e]{display:flex;flex:0 0 auto;gap:var(--ib-space-2);align-items:center}.sidebar-manage-toggle[data-v-f4c9e38e],.sidebar-manage-action[data-v-f4c9e38e]{display:grid;place-items:center;flex:0 0 auto;width:28px;height:28px;padding:0;color:var(--favorites-sidebar-text);border:var(--ib-control-border-width) solid var(--favorites-sidebar-control-border);border-radius:var(--ib-interactive-radius);background:var(--favorites-sidebar-control);-webkit-backdrop-filter:var(--ib-filter-glass-1);backdrop-filter:var(--ib-filter-glass-1);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard),opacity var(--ib-duration-fast) var(--ib-ease-standard)}.sidebar-manage-toggle[data-v-f4c9e38e]{box-sizing:border-box;width:var(--ib-control-height);height:var(--ib-control-height)}.sidebar-manage-toggle[data-v-f4c9e38e]:hover:not(:disabled),.sidebar-manage-toggle.active[data-v-f4c9e38e]:not(:disabled),.sidebar-manage-action[data-v-f4c9e38e]:hover:not(:disabled){color:var(--favorites-sidebar-text);background:var(--favorites-sidebar-control-hover)}.sidebar-manage-toggle[data-v-f4c9e38e]:disabled{cursor:not-allowed;opacity:.4}.sidebar-manage-action.danger[data-v-f4c9e38e]:hover:not(:disabled){background:var(--ib-error-color)}.sidebar-manage-toggle span[data-v-f4c9e38e],.sidebar-manage-action span[data-v-f4c9e38e],.sidebar-manage-select span[data-v-f4c9e38e]{width:var(--ib-control-icon-size);height:var(--ib-control-icon-size)}.sidebar-manage-action[data-v-f4c9e38e]:disabled{cursor:default;opacity:.4}.sidebar-manage-bar[data-v-f4c9e38e]{display:flex;flex:0 0 auto;gap:var(--ib-space-1);align-items:center;min-height:var(--ib-control-height)}.sidebar-manage-select[data-v-f4c9e38e]{display:flex;flex:1 1 auto;gap:var(--ib-space-1);align-items:center;min-width:0;padding:0;overflow:hidden;color:var(--favorites-sidebar-text-muted);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);white-space:nowrap;border:0;background:transparent;cursor:pointer}.sidebar-manage-select[data-v-f4c9e38e]:hover{color:var(--favorites-sidebar-text)}.sidebar-selected-count[data-v-f4c9e38e]{color:var(--favorites-sidebar-text-subtle);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.favorites-old-nav[data-v-f4c9e38e]{flex:1 1 auto;min-height:0;overflow:hidden}.category-list[data-v-f4c9e38e]{display:flex;flex-direction:column;gap:var(--ib-space-1);height:100%;min-height:0;margin:0;padding:0;overflow:auto;list-style:none}.category-item[data-v-f4c9e38e]{display:flex;align-items:center;width:100%;border-radius:var(--ib-interactive-radius);transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.category-item .category-nav-item[data-v-f4c9e38e]{flex:1 1 auto;min-width:0}.category-item[data-v-f4c9e38e]:hover:not(.row-disabled):not(.row-active){background:var(--favorites-sidebar-hover)}.category-item.row-active[data-v-f4c9e38e],.category-item.row-selected[data-v-f4c9e38e]{background:var(--favorites-sidebar-active)}.item-more-btn[data-v-f4c9e38e],.item-more-placeholder[data-v-f4c9e38e]{flex:0 0 auto;width:var(--ib-control-item-height);height:var(--ib-control-item-height);margin-right:var(--ib-space-1)}.item-more-btn[data-v-f4c9e38e]{display:grid;place-items:center;padding:0;overflow:hidden;color:var(--favorites-sidebar-text-subtle);border:0;border-radius:var(--ib-interactive-radius);background:transparent;cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.item-more-btn[data-v-f4c9e38e]:hover{color:var(--favorites-sidebar-text);background:var(--favorites-sidebar-hover)}.item-more-btn span[data-v-f4c9e38e]{width:var(--ib-control-icon-size);height:var(--ib-control-icon-size)}.category-nav-item[data-v-f4c9e38e],.article-nav-item[data-v-f4c9e38e]{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:var(--ib-space-2);align-items:center;width:100%;min-height:var(--ib-control-height);padding:0 var(--ib-space-3);color:var(--favorites-sidebar-text-muted);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-control);text-align:left;border:0;border-radius:var(--ib-interactive-radius);background:transparent}.category-nav-item[data-v-f4c9e38e]{cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.category-nav-item--folder[data-v-f4c9e38e]{grid-template-columns:20px minmax(0,1fr) auto auto}.category-item:hover .category-nav-item[data-v-f4c9e38e]:not(:disabled):not(.active){color:var(--favorites-sidebar-text);background:transparent}.category-nav-item.active[data-v-f4c9e38e],.category-nav-item.selected[data-v-f4c9e38e]{color:var(--favorites-sidebar-active-text);background:transparent}.article-nav-item[data-v-f4c9e38e]{color:var(--favorites-sidebar-active-text);background:var(--favorites-sidebar-active)}.category-nav-item.locked[data-v-f4c9e38e]{cursor:default;opacity:.5}.category-nav-item[data-v-f4c9e38e]:disabled{cursor:default;opacity:.56}.category-icon[data-v-f4c9e38e]{width:var(--ib-control-icon-size);height:var(--ib-control-icon-size)}.category-visibility[data-v-f4c9e38e]{width:var(--ib-icon-size-sm);height:var(--ib-icon-size-sm);color:var(--favorites-sidebar-text-subtle);opacity:1}.category-title[data-v-f4c9e38e]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.category-count[data-v-f4c9e38e]{font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption);opacity:.72}.folder-edit-dialog[data-v-f4c9e38e]{display:flex;flex-direction:column;gap:var(--ib-space-4)}.folder-visibility-field[data-v-f4c9e38e]{display:flex;gap:var(--ib-space-4);align-items:center;justify-content:space-between;padding:var(--ib-space-3) var(--ib-space-4);border:1px solid var(--ib-border-color);border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1)}.folder-visibility-copy[data-v-f4c9e38e]{display:flex;flex-direction:column;gap:var(--ib-space-1);min-width:0}.folder-visibility-copy strong[data-v-f4c9e38e]{color:var(--ib-text-1);font-size:var(--ib-font-size-control);font-weight:var(--ib-font-weight-semibold);line-height:var(--ib-line-height-control)}.folder-visibility-copy span[data-v-f4c9e38e]{color:var(--ib-text-2);font-size:var(--ib-font-size-caption);line-height:var(--ib-line-height-caption)}.favorites-toolbar[data-v-f4c9e38e]{position:relative;display:flex;gap:var(--ib-space-2);align-items:center;flex-wrap:wrap;justify-content:space-between;box-sizing:border-box;width:100%;max-width:100%;margin:var(--ib-space-3) 0}.favorites-toolbar .fade-leave-active[data-v-f4c9e38e]{position:absolute;top:0;left:0}.toolbar-search-group[data-v-f4c9e38e],.toolbar-batch-group[data-v-f4c9e38e],.toolbar-action-group[data-v-f4c9e38e]{display:flex;flex-wrap:wrap;gap:var(--ib-space-2);align-items:center}.toolbar-search-group[data-v-f4c9e38e]{flex:1 1 auto;min-width:0}.toolbar-action-group[data-v-f4c9e38e]{flex:0 0 auto}.batch-selected-count[data-v-f4c9e38e]{color:var(--ib-text-2);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control);white-space:nowrap}.search-scope-select[data-v-f4c9e38e]{flex:0 0 120px}.favorites-search-input[data-v-f4c9e38e]{width:min(250px,100%)}.article-favorites-content[data-v-f4c9e38e],.article-favorites-grid[data-v-f4c9e38e]{width:100%}.article-favorites-content[data-v-f4c9e38e],.favorites-old-main[data-v-f4c9e38e]>.video-card-grid-root{margin-top:var(--ib-space-3)}.article-favorites-grid[data-v-f4c9e38e]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ib-space-4)}.content-loading[data-v-f4c9e38e]{display:grid;place-items:center;min-height:64px;padding:var(--ib-space-4)}.content-loading--initial[data-v-f4c9e38e]{min-height:240px}.favorite-card-action[data-v-f4c9e38e]{display:grid;place-items:center;min-width:34px;height:30px;margin:var(--ib-space-1);padding:0 var(--ib-space-2);color:#fff;border:0;border-radius:var(--ib-interactive-radius);background:#0000009e;cursor:pointer;transition:background-color var(--ib-duration-fast) var(--ib-ease-standard)}.favorite-card-action[data-v-f4c9e38e]:hover,.favorite-card-action.selected[data-v-f4c9e38e]{background:var(--ib-theme-color)}.favorite-card-action.danger[data-v-f4c9e38e]:hover{background:var(--ib-error-color)}.batch-transfer-dialog[data-v-f4c9e38e]{display:grid;grid-template-columns:1fr;gap:var(--ib-space-2);padding:var(--ib-space-0-5) 0 var(--ib-space-2)}.batch-target-folder[data-v-f4c9e38e]{display:grid;grid-template-columns:22px minmax(0,1fr) auto 20px;gap:var(--ib-space-3);align-items:center;width:100%;min-height:46px;padding:0 var(--ib-space-4);color:var(--ib-text-1);font-size:var(--ib-font-size-body);font-weight:var(--ib-font-weight-medium);line-height:var(--ib-line-height-body);text-align:left;border:1px solid transparent;border-radius:var(--ib-interactive-radius);background:var(--ib-fill-1);cursor:pointer;transition:color var(--ib-duration-fast) var(--ib-ease-standard),border-color var(--ib-duration-fast) var(--ib-ease-standard),background-color var(--ib-duration-fast) var(--ib-ease-standard)}.batch-target-folder[data-v-f4c9e38e]:hover{background:var(--ib-fill-2)}.batch-target-folder.active[data-v-f4c9e38e]{color:var(--ib-theme-color);border-color:var(--ib-theme-color);background:var(--ib-theme-color-10)}.batch-target-folder-icon[data-v-f4c9e38e],.batch-target-folder-check[data-v-f4c9e38e]{width:18px;height:18px}.batch-target-folder-title[data-v-f4c9e38e]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.batch-target-folder-count[data-v-f4c9e38e]{color:var(--ib-text-3);font-size:var(--ib-font-size-control);line-height:var(--ib-line-height-control)}.category-list[data-v-f4c9e38e]::-webkit-scrollbar{width:8px;height:8px}.category-list[data-v-f4c9e38e]::-webkit-scrollbar-track{background:transparent}.category-list[data-v-f4c9e38e]::-webkit-scrollbar-thumb{background-color:var(--favorites-sidebar-scrollbar);border-radius:var(--ib-radius-full)}.category-list[data-v-f4c9e38e]::-webkit-scrollbar-corner{background:transparent}@media (min-width: 768px){.favorites-old-page[data-v-f4c9e38e]{flex-direction:row}.favorites-old-main[data-v-f4c9e38e]{order:1;width:60%}.favorites-old-sidebar[data-v-f4c9e38e]{position:sticky;top:calc(var(--ib-top-bar-height, 64px) + var(--ib-space-4));order:2;width:40%;align-self:flex-start}.favorites-sidebar-panel[data-v-f4c9e38e]{height:calc(100vh - 160px)}.favorites-sidebar-cover[data-v-f4c9e38e]{display:grid}}@media (min-width: 1024px){.favorites-old-main[data-v-f4c9e38e]{width:70%}.favorites-old-sidebar[data-v-f4c9e38e]{width:30%}}@media (min-width: 1280px){.favorites-old-main[data-v-f4c9e38e]{width:75%}.favorites-old-sidebar[data-v-f4c9e38e]{width:25%}}@media (max-width: 767px){.favorites-toolbar[data-v-f4c9e38e]{flex-wrap:wrap;width:100%}.favorites-search-input[data-v-f4c9e38e]{flex:1 1 200px}}@media (max-width: 640px){.article-favorites-grid[data-v-f4c9e38e]{grid-template-columns:1fr}}";

  function ibSetCss() {
    if (MENU_UI.css) return;
    MENU_UI.css = true;
    var hosts = [document];
    try { var r = ibRoot(); if (r) hosts.push(r); } catch (e) {}
    hosts.forEach(function (root) {
      try {
        var head = root.head || root.querySelector('head') || root;
        if (head.querySelector && head.querySelector('#ib-settings-root-css')) return;
        var st = document.createElement('style');
        st.id = 'ib-settings-root-css';
        st.textContent = IB_SETTINGS_CSS + IB_SETTINGS_CSS_4301 + IB_NATIVE_FULL_CSS;
        head.appendChild(st);
      } catch (e) {}
    });
  }
  function ibSetTreeTop(id) {
    for (var i = 0; i < IB_MENU_TREE.length; i++) if (IB_MENU_TREE[i].id === id) return IB_MENU_TREE[i];
    return IB_MENU_TREE[0];
  }
  function ibSetTopLabel(id) {
    for (var i = 0; i < IB_SETTINGS_TOPS.length; i++)
      if (IB_SETTINGS_TOPS[i].id === id) return settingsText(IB_SETTINGS_TOPS[i].key);
    return id;
  }
  function ibSetFindL2(topId, l2Id) {
    var t = ibSetTreeTop(topId);
    if (!t.l2 || !t.l2.length) return null;
    for (var i = 0; i < t.l2.length; i++) if (t.l2[i].id === l2Id) return t.l2[i];
    return t.l2[0];
  }
  function ibSetNativeMain(win) {
/* 缓存引用：ibSetContent 每轮 textContent='' 会把搬来的原生 main 摘掉，
       若不缓存，下次定位就找不到它，native 页的功能行会整片消失。 */
    try {
      if (win.__v5NativeMainEl &&
          String(win.__v5NativeMainEl.tagName).toLowerCase() === 'main')
        return win.__v5NativeMainEl;
    } catch (e) {}
    var found = null;
    try {
      var c = settingsContent(win); if (!c) return null;
      var direct = c.querySelector(':scope > main');
      if (direct && !direct.closest('#ib-settings-root')) found = direct;
      if (!found) {
        var list = c.querySelectorAll('main');
        for (var i = 0; i < list.length; i++) {
          if (!list[i].closest('#ib-settings-root') && !list[i].closest('.ib-host')) {
            found = list[i]; break;
          }
        }
      }
      if (found) win.__v5NativeMainEl = found;
    } catch (e) {}
    return found;
  }
/* 结构自愈：节点缺失时按自有骨架补回。 */
  function ibSetEnsureParts(root) {
    var island = root.querySelector('.ibs-island');
    if (!island) {
      island = ibSetEl('aside', 'ibs-island');
      island.setAttribute('data-ibs-island', '1');
      root.appendChild(island); ibSetBindIsland(island);
    }
    var stage = root.querySelector('.ibs-stage');
    if (!stage) { stage = ibSetEl('div', 'ibs-stage'); root.appendChild(stage); }
    var crumb = stage.querySelector('.ibs-crumb');
    if (!crumb) {
      crumb = ibSetEl('header', 'ibs-crumb');
      crumb.setAttribute('data-ibs-crumb', '1');
      stage.appendChild(crumb);
    }
    var body = stage.querySelector('.ibs-body');
    if (!body) { body = ibSetEl('div', 'ibs-body'); stage.appendChild(body); }
    var l2 = body.querySelector('.ibs-l2');
    if (!l2) {
      l2 = ibSetEl('nav', 'ibs-l2');
      l2.setAttribute('data-ibs-l2', '1');
      body.appendChild(l2);
    }
    var mainEl = body.querySelector('.ibs-main');
    if (!mainEl) {
      mainEl = ibSetEl('main', 'ibs-main');
      mainEl.setAttribute('data-ibs-main', '1');
      body.appendChild(mainEl);
    }
    if (!root.querySelector('a.ibs-guide')) {
      var g = document.createElement('a');
      g.className = 'ibs-guide'; g.href = IB_GUIDE_URL;
      g.target = '_blank'; g.rel = 'noopener noreferrer';
      g.title = settingsText('ibSet_help'); g.setAttribute('aria-label', settingsText('ibSet_help'));
      g.setAttribute('data-ib-guide', '1');
      g.appendChild(ibSetIcon('about', '18'));
      root.appendChild(g);
    }
/* 问号是常驻节点，语言切换后同步 title / aria-label */
    try {
      var g2 = root.querySelector('a.ibs-guide');
      if (g2) {
        var hl = settingsText('ibSet_help');
        if (g2.title !== hl) g2.title = hl;
        if (g2.getAttribute('aria-label') !== hl) g2.setAttribute('aria-label', hl);
      }
    } catch (e) {}
    return mainEl;
  }
  function ibSetRoot(win) {
    var content = settingsContent(win);
    try { win.setAttribute('data-ib-settings-root', '1'); } catch (e) {}
    var root = content.querySelector(':scope > #ib-settings-root');
    if (!root) {
      root = ibSetEl('div', '');
      root.id = 'ib-settings-root';
      content.appendChild(root);
      var island = ibSetEl('aside', 'ibs-island');
      island.setAttribute('data-ibs-island', '1');
      root.appendChild(island);
      var stage = ibSetEl('div', 'ibs-stage');
      var crumb = ibSetEl('header', 'ibs-crumb');
      crumb.setAttribute('data-ibs-crumb', '1');
      var body = ibSetEl('div', 'ibs-body');
      var l2 = ibSetEl('nav', 'ibs-l2');
      l2.setAttribute('data-ibs-l2', '1');
      var main = ibSetEl('main', 'ibs-main');
      main.setAttribute('data-ibs-main', '1');
      body.appendChild(l2); body.appendChild(main);
      stage.appendChild(crumb); stage.appendChild(body);
      root.appendChild(stage);
/* 右下角帮助入口每页显示。 */
      var guide = document.createElement('a');
      guide.className = 'ibs-guide';
      guide.href = IB_GUIDE_URL;
      guide.target = '_blank';
      guide.rel = 'noopener noreferrer';
      guide.title = settingsText('ibSet_help');
      guide.setAttribute('aria-label', settingsText('ibSet_help'));
      guide.setAttribute('data-ib-guide', '1');
      guide.appendChild(ibSetIcon('about', '18'));
      root.appendChild(guide);
      ibSetBindIsland(island);
/* 统一事件委托：一级 / 二级 / 搜索结果，重建 DOM 也不失效 */
      root.addEventListener('click', function (ev) {
        var t = ev.target; if (!t || !t.closest) return;
        var a = t.closest('.ibs-l1[data-ibs-top]');
        if (a) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          ibSetGo(a.getAttribute('data-ibs-top'), null); return; }
        var b = t.closest('.ibs-l2b[data-ibs-l2]');
        if (b) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          ibSetGo(MENU_UI.top, b.getAttribute('data-ibs-l2')); return; }
        var hit = t.closest('.ibs-hit[data-ibs-go]');
        if (hit) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          try { var d = JSON.parse(hit.getAttribute('data-ibs-go'));
            MENU_UI.q = ''; ibSetGo(d.top, d.l2, true); } catch (e) {}
          return;
        }
        var kb = t.closest('.ib-panel-kbd[data-kbd-key]');
        if (kb) {
          try { ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation(); }
          catch (e) {}
          ibSetRecStart(kb, kb.getAttribute('data-kbd-key'),
                     kb.getAttribute('data-kbd-cur') || '');
        }
      }, true);
    }
    return root;
  }
/* 岛：桌面 hover 由 CSS 负责；触屏点开展 1.5s 收，单一 class，不抽不抖 */
  function ibSetBindIsland(island) {
    if (island.__v5Bound) return;
    island.__v5Bound = 1;
    island.__bpBound = true;
    island.classList.add('ib-tree-list');   /* 保留旧探针别名。 */
    /*旧实现只绑 touch 的 pointerdown，桌面 hover 全靠 CSS，
       且 CSS 又被后续规则覆盖 → 鼠标拖上去 / 点击 / 触屏点都没反应。
       这里补齐 mouseenter / mouseleave / focus / click / 任意 pointerdown。 */
    function open(ms) {
      try { island.classList.add('ibs-open'); } catch (e) {}
      try { clearTimeout(island.__v5Timer); } catch (e) {}
      if (ms) island.__v5Timer = setTimeout(function () {
        try { island.classList.remove('ibs-open'); } catch (e) {}
      }, ms);
    }
    function close() {
      try { clearTimeout(island.__v5Timer); } catch (e) {}
      try { island.classList.remove('ibs-open'); } catch (e) {}
    }
    island.addEventListener('mouseenter', function () { open(0); }, true);
    island.addEventListener('mouseleave', function (ev) {
      try { if (island.contains(ev.relatedTarget)) return; } catch (e) {}
      close();
    }, true);
    island.addEventListener('focusin', function () { open(0); }, true);
    island.addEventListener('focusout', function (ev) {
      try { if (island.contains(ev.relatedTarget)) return; } catch (e) {}
      close();
    }, true);
    island.addEventListener('pointerdown', function (ev) {
      var touch = false;
      try { touch = ibInputTouch(ev); } catch (e) {}
      open(touch ? 1500 : 0);
    }, true);
    island.addEventListener('click', function (ev) {
      /* 点一级项仍然切页（事件委托在 root 上），这里只保证展开态可见。 */
      open(1200);
    }, true);
  }
  function ibSetIsland(root) {
    var island = root.querySelector('.ibs-island');
/* MENU_UI.2：触屏点岛「任意位置」（含一级项）都保持展开 1.5s，
       由 ibSetBindIsland 的 pointerdown 统一计时；绝不在 click 里立刻收。 */
    if (island.querySelectorAll('.ibs-l1').length === IB_SETTINGS_TOPS.length) {
/* 节点不重建（单击不丢），但语言切换后要逐项刷新译文 */
      Array.prototype.forEach.call(island.querySelectorAll('.ibs-l1'), function (b, i) {
        b.classList.toggle('ibs-on', b.getAttribute('data-ibs-top') === MENU_UI.top);
        try {
          var lab = settingsText(IB_SETTINGS_TOPS[i].key);
          var sp = b.querySelector('span');
          if (sp && sp.textContent !== lab) sp.textContent = lab;
          if (b.getAttribute('aria-label') !== lab) b.setAttribute('aria-label', lab);
        } catch (e) {}
      });
      return;
    }
    island.textContent = '';
    IB_SETTINGS_TOPS.forEach(function (t) {
      var b = ibSetEl('button', 'ibs-l1' + (MENU_UI.top === t.id ? ' ibs-on' : ''));
      b.type = 'button';
      b.setAttribute('data-ibs-top', t.id);
      var label = settingsText(t.key);
      b.setAttribute('aria-label', label);
      b.appendChild(ibSetIcon(t.icon));
      b.appendChild(ibSetEl('span', '', label));
      island.appendChild(b);
    });
  }
  function ibSetCrumb(root) {
    var cr = root.querySelector('.ibs-crumb');
    var l2 = (MENU_UI.top === '__search__' || MENU_UI.top === 'about') ? null
             : ibSetFindL2(MENU_UI.top, MENU_UI.l2);
    var sig = MENU_UI.top + '|' + (l2 ? iaLabel(l2) : '') + '|' + String(lang || '');
    if (MENU_UI.crumbSig === sig && cr.childNodes.length) return;  /* 不重建 DOM，单击不丢 */
    MENU_UI.crumbSig = sig;
    cr.textContent = '';
    cr.appendChild(ibSetEl('span', '', settingsText('ibSet_settings')));
    cr.appendChild(ibSetEl('span', '', '›'));
    cr.appendChild(ibSetEl('strong', '', ibSetTopLabel(MENU_UI.top)));
    if (l2) {
      cr.appendChild(ibSetEl('span', '', '›'));
      cr.appendChild(ibSetEl('span', '', iaLabel(l2)));
    }
  }
  function ibSetL2(root) {
    var nav = root.querySelector('.ibs-l2');
    var t = ibSetTreeTop(MENU_UI.top);
    var hide = (MENU_UI.top === '__search__' || MENU_UI.top === 'about');
    var items = hide ? [] : (t.l2 || []);
    var sig = MENU_UI.top + '|' + MENU_UI.l2 + '|' + String(lang || '') + '|' +
      items.map(function (n) { return n.id + iaLabel(n); }).join(',');
    if (MENU_UI.l2Sig === sig && nav.childNodes.length === items.length && !hide) {
/* 只同步激活态，绝不重建按钮 —— 这是「要双击才能点」的根因 */
      Array.prototype.forEach.call(nav.querySelectorAll('.ibs-l2b'), function (b) {
        b.classList.toggle('ibs-on', b.getAttribute('data-ibs-l2') === MENU_UI.l2);
      });
      return;
    }
    MENU_UI.l2Sig = sig;
    nav.textContent = '';
    if (hide) {
      nav.style.setProperty('display', 'none', 'important');
      return;
    }
    nav.style.removeProperty('display');
    (t.l2 || []).forEach(function (n, i) {
      var b = ibSetEl('button', 'ibs-l2b' + (MENU_UI.l2 === n.id ? ' ibs-on' : ''));
      b.type = 'button';
      b.setAttribute('data-ibs-l2', n.id);
      b.appendChild(ibSetIcon(['general','playback','pages','looks','interact','content'][i % 6], '16'));
      b.appendChild(ibSetEl('span', '', iaLabel(n)));
      nav.appendChild(b);
    });
    if (!(t.l2 || []).length) nav.style.setProperty('display', 'none');
    else nav.style.removeProperty('display');
  }
/* 控件原样搬进内置行壳：只换外壳，功能节点一个不动 */
  /* Vue SFC scoped 节点：class + data-v-* + UnoCSS 属性选择器所需的同名属性 */
  function ibSetVue(tag, cls, attrs, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      try { e.setAttribute(k, attrs[k] === true ? '' : String(attrs[k])); } catch (err) {}
    });
    if (txt != null) e.textContent = String(txt);
    return e;
  }
  var S_ITEM = 'data-v-fb075efd', S_GRP = 'data-v-7e098bf2', S_SW = 'data-v-21355980',
      S_SLD = 'data-v-562519b2', S_BTN = 'data-v-05a62db3', S_INPUT = 'data-v-23ece461',
      S_SELECT = 'data-v-66ff3f8a';
  function ibScope(node, h) { try { if (node && !node.hasAttribute(h)) node.setAttribute(h, ''); } catch (e) {} }
  /* 就地归一化：只改 class/属性与替换无事件的装饰子元素，绝不重建 input/button/select，
     因此事件监听、checked/value 状态全部保留。覆盖全部手写来源（含内联散落的 buildCat）。 */
  function ibNormalizeCtl(root) {
    if (!root) return root;
    var all;
    try { all = [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))); }
    catch (e) { all = [root]; }
    all.forEach(function (n) {
      if (!n.classList) return;
      var c = n.className || '';
      /* 旧开关 .ib-sw / .ib-switch → RadioSwitch 契约 */
      if (/\bib-sw\b|\bib-switch\b/.test(c)) {
        ibScope(n, S_SW); n.removeAttribute('class');
        var inp = n.querySelector('input');
        if (inp) { inp.className = 'radio-input'; ibScope(inp, S_SW); }
        var th = n.querySelector('i, span');
        if (th) {
          var sp = document.createElement('span');
          sp.className = 'radio-switch'; ibScope(sp, S_SW);
          try { n.replaceChild(sp, th); } catch (e) {}
        }
        return;
      }
      /* 手写按钮 → Button 契约 */
      if (/\bib-panel-btn\b|\bib-float-btn\b|\bib-btn\b/.test(c)) {
        var type = /ib-primary|primary/.test(c) ? 'primary' :
                   /ib-danger|danger/.test(c) ? 'error' : 'secondary';
        n.className = 'b-button b-button--type-' + type +
          (/ib-sm| sm/.test(c) ? ' b-button--size-small' : '');
        ibScope(n, S_BTN);
        return;
      }
      /* 原生 <select> 手写皮 → 复用 Button 的 --b-button-* token 体系 */
      if (String(n.tagName).toLowerCase() === 'select' && /\bib-sel\b|\bib-select\b/.test(c)) {
        n.className = 'b-button b-button--type-secondary'; ibScope(n, S_BTN);
        return;
      }
      /* 手写输入框 → Input 契约 */
      if (/\bib-panel-input\b|\bib-txt\b|\bib-float-input\b/.test(' ' + c + ' ')) {
        n.className = 'b-input b-input--small'; ibScope(n, S_INPUT);
        return;
      }
      /* 旧滑块 .ib-range → BSlider 契约 */
      if (/\bib-range\b/.test(c)) {
        n.className = ''; ibScope(n, S_SLD);
        return;
      }
      /* 已是原生契约的控件补齐 scope */
      if (/\bradio-switch\b/.test(c)) ibScope(n, S_SW);
      if (/\bb-slider\b/.test(c)) ibScope(n, S_SLD);
      if (/\bslider-label\b/.test(c)) ibScope(n, S_SLD);
      if (/\bb-button\b/.test(c)) ibScope(n, S_BTN);
      if (/\bb-input\b/.test(c)) ibScope(n, S_INPUT);
      if (/\bselect-trigger\b/.test(c)) ibScope(n, S_SELECT);
    });
    return root;
  }
  function itemAttrs(o) { var a = {}; a[S_ITEM] = true; if (o) Object.keys(o).forEach(function (k) { a[k] = o[k]; }); return a; }
  function groupAttrs(o) { var a = {}; a[S_GRP] = true; if (o) Object.keys(o).forEach(function (k) { a[k] = o[k]; }); return a; }

  function ibSetConvertCard(card, title, iconKey) {
    /* SettingsItemGroup 同款：b-settings-item-group > group-heading + main(卡片容器) */
    var g = ibSetVue('div', 'ibs-grp b-settings-item-group', groupAttrs({'data-settings-title': title}));
    var gh = ibSetVue('div', 'group-heading', groupAttrs());
    var ghm = ibSetVue('div', 'group-heading-main', groupAttrs());
    var gt = ibSetVue('p', 'group-title', groupAttrs({'text': '$ib-text-1'}));
    gt.appendChild(ibSetIcon(iconKey || 'general', '17'));
    gt.appendChild(document.createTextNode(' ' + title));
    ghm.appendChild(gt); gh.appendChild(ghm); g.appendChild(gh);
    var tip = card.querySelector('.ib-tip');
    if (tip) gh.appendChild(ibSetVue('p', 'group-desc', groupAttrs({'text': '$ib-text-2'}), String(tip.textContent || '').trim()));
    /* main: mt-2 px-4 mx--4 rounded=$ib-radius bg=$ib-fill-alt shadow=$ib-shadow-edge-glow-1 */
    var box = ibSetVue('main', '', groupAttrs({
      'mt-2': true, 'px-4': true, 'mx--4': true,
      'rounded': '$ib-radius', 'bg': '$ib-fill-alt', 'shadow': '$ib-shadow-edge-glow-1'
    }));
    try { box.style.boxShadow = 'var(--ib-shadow-edge-glow-1), var(--ib-shadow-1)'; } catch (e) {}
    g.appendChild(box);
    var rows = Array.prototype.slice.call(card.querySelectorAll('.ib-panel-row'));
    var whole = !rows.length;
    if (whole) rows = [card];
    rows.forEach(function (r) {
      /* SettingsItem 同款：b-settings-item(py-4) > b-settings-item-row > left/right-content */
      var lab = r.querySelector('.lab .n') || r.querySelector('.ib-card-title');
      var desc = r.querySelector('.lab .d');
      var ctl = r.querySelector('.ctl');
      var rowTitle = lab ? String(lab.textContent || '').trim() : title;
      var rowEl = ibSetVue('div', 'b-settings-item', itemAttrs({'py-4': true, 'data-settings-title': rowTitle}));
      var rowInner = ibSetVue('div', 'b-settings-item-row settings-item-content right-width-default',
        itemAttrs({'flex': '~ gap-4', 'justify-between': true, 'items-center': true}));
      var left = ibSetVue('div', 'left-content flex-1 min-w-0', itemAttrs());
      var titleWrap = ibSetVue('div', '', itemAttrs());
      var nameEl = ibSetVue('span', 'settings-item-title', itemAttrs(), rowTitle);
      var badge = r.querySelector('.ib-warning-badge, .ib-badge, [class*=badge]');
      if (badge && badge.textContent && badge.textContent.trim())
        nameEl.appendChild(ibSetVue('span', 'settings-item-badge ib-warning-badge', itemAttrs(), badge.textContent.trim()));
      titleWrap.appendChild(nameEl); left.appendChild(titleWrap);
      if (desc) {
        var d = ibSetVue('div', 'settings-item-desc', itemAttrs({'text': '$ib-text-2', 'break-words': true}),
                         String(desc.textContent || '').trim());
        try { d.style.marginTop = '0.25rem'; } catch (e) {}
        left.appendChild(d);
      }
      var right = ibSetVue('div', 'right-content w-auto shrink-0', itemAttrs());
      if (ctl) { while (ctl.firstChild) right.appendChild(ibNormalizeCtl(ctl.firstChild)); }
      else if (whole) {
        Array.prototype.slice.call(card.children).forEach(function (c) {
          if (c.classList && (c.classList.contains('ib-card-title') ||
                              c.classList.contains('ib-tip'))) return;
          try { right.appendChild(c); } catch (e) {}
        });
      } else {
        Array.prototype.slice.call(r.children).forEach(function (c) {
          if (c !== lab && c !== desc) try { right.appendChild(c); } catch (e) {}
        });
      }
      rowInner.appendChild(left); rowInner.appendChild(right);
      rowEl.appendChild(rowInner);
      box.appendChild(rowEl);
    });
    return g;
  }

    function ibSetLanguageGroup() {
    var g = ibSetVue('div', 'ibs-grp b-settings-item-group', groupAttrs({'data-settings-title': settingsText('ui_language_title', settingsText('ibSet_lang'))}));
    var gh = ibSetVue('div', 'group-heading', groupAttrs());
    var ghm = ibSetVue('div', 'group-heading-main', groupAttrs());
    var gt = ibSetVue('p', 'group-title', groupAttrs({'text': '$ib-text-1'}));
    gt.appendChild(ibSetIcon('general', '17'));
    gt.appendChild(document.createTextNode(' ' + settingsText('ui_language_title', settingsText('ibSet_lang'))));
    ghm.appendChild(gt); gh.appendChild(ghm); g.appendChild(gh);
    var box = ibSetVue('main', '', groupAttrs({
      'mt-2': true, 'px-4': true, 'mx--4': true,
      'rounded': '$ib-radius', 'bg': '$ib-fill-alt', 'shadow': '$ib-shadow-edge-glow-1'
    }));
    try { box.style.boxShadow = 'var(--ib-shadow-edge-glow-1), var(--ib-shadow-1)'; } catch (e) {}
    g.appendChild(box);
    var langTitle = settingsText('ui_language_title', settingsText('ibSet_lang'));
    var rowEl = ibSetVue('div', 'b-settings-item', itemAttrs({'py-4': true, 'data-settings-title': langTitle}));
    var rowInner = ibSetVue('div', 'b-settings-item-row settings-item-content right-width-default',
      itemAttrs({'flex': '~ gap-4', 'justify-between': true, 'items-center': true}));
    var left = ibSetVue('div', 'left-content flex-1 min-w-0', itemAttrs());
    var tw = ibSetVue('div', '', itemAttrs()); tw.appendChild(ibSetVue('span', 'settings-item-title', itemAttrs(), langTitle));
    left.appendChild(tw);
    left.appendChild(ibSetVue('div', 'settings-item-desc', itemAttrs({'text': '$ib-text-2', 'break-words': true}), settingsText('ibSet_lang_desc')));
    var right = ibSetVue('div', 'right-content w-auto shrink-0', itemAttrs());
    var sel = document.createElement('select');
    sel.className = 'b-button b-button--type-secondary'; ibScope(sel, S_BTN);
    try {
      (typeof LANGS !== 'undefined' ? LANGS : []).forEach(function (L) {
        var o = document.createElement('option');
        o.value = L.id; o.textContent = L.name || L.id;
        if (L.id === lang) o.selected = true;
        sel.appendChild(o);
      });
    } catch (e) {}
    sel.addEventListener('change', function () {
      try { setLanguage(sel.value); } catch (e) {}
      try { ibSetGo(MENU_UI.top, MENU_UI.l2, true); } catch (e2) {}
    }, true);
    right.appendChild(sel);
    rowInner.appendChild(left); rowInner.appendChild(right);
    rowEl.appendChild(rowInner);
    box.appendChild(rowEl);
    return g;
  }

/* 原生页只保留功能行。 */
  function ibSetNativeInto(win, mainEl, idx) {
    var host = ibSetEl('div', 'ibs-native');
    var nm = ibSetNativeMain(win);
    if (nm) {
      try {
        var junk = nm.querySelectorAll(
          '[data-ib-lang-chips], .ib-lang-item, [data-ib-section], .ib-section-wrap, ' +
          '[data-ib-ib-entry], .ib-ib-entry, .ib-tabs, .ib-tab, ' +
          '.ib-tree-bar, .ib-tree-list, .ib-searchmode, [data-ib-cat-hidden], ' +
          '.settings-section-heading, .settings-category-nav, .group-heading, ' +
          '.settings-usage-guide, .version-reminder-trigger');
        for (var ji = 0; ji < junk.length; ji++) {
          try { if (junk[ji].parentNode) junk[ji].parentNode.removeChild(junk[ji]); } catch (e) {}
        }
      } catch (e) {}
      try { host.appendChild(nm); } catch (e) {}
      try {
        var hidden = host.querySelectorAll('[data-ibs-legacy-hidden]');
        for (var hi = 0; hi < hidden.length; hi++) {
          try {
            hidden[hi].removeAttribute('data-ibs-legacy-hidden');
            hidden[hi].style.removeProperty('display');
          } catch (e) {}
        }
      } catch (e) {}
/* Vue 重绘把 main 归位时再搬回来 */
      if (!win.__v5NativeObs) {
        win.__v5NativeObs = new MutationObserver(function () {
          try {
            var c = settingsContent(win), m = ibSetNativeMain(win);
            var h2 = c.querySelector('#ib-settings-root .ibs-native');
            if (m && h2 && m.parentElement !== h2) h2.appendChild(m);
          } catch (e) {}
        });
        try { win.__v5NativeObs.observe(settingsContent(win), { childList: true, subtree: false }); } catch (e) {}
      }
    } else {
      host.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_loading')));
    }
    mainEl.appendChild(host); try { if (window.IB_B413) window.IB_B413.hideIn(host); } catch (e) {}
  }
  function ibSetSearchRows(win) {
    var out = [], seen = Object.create(null), blockTitles = Object.create(null);
    IB_SETTINGS_TOPS.forEach(function (tp) {
      var t = ibSetTreeTop(tp.id);
      (t.l2 || []).forEach(function (n) {
        var path = ibSetTopLabel(tp.id) + ' › ' + iaLabel(n);
        out.push({ top: tp.id, l2: n.id, text: iaLabel(n), path: path });
        (n.blocks || []).forEach(function (b) {
          try {
            var c = cardsOf(b[0], b[1]); if (!c) return;
            var gname = ibMenuSec(b[2]);
            Array.prototype.slice.call(c.querySelectorAll('.ib-panel-row')).forEach(function (r) {
              var lab = r.querySelector('.lab .n');
              var txt = lab ? String(lab.textContent || '').trim() : '';
              if (!txt) return;
              var key = tp.id + n.id + txt;
              if (seen[key]) return; seen[key] = 1; blockTitles[txt] = 1;
              out.push({ top: tp.id, l2: n.id, text: txt,
                         path: path + ' › ' + gname, group: gname });
            });
          } catch (e) {}
        });
/* 扫描已渲染的设置行。手写行现在也带 data-settings-title，走同一口径。 */
        if (typeof n.native === 'number') {
          try {
            Array.prototype.slice.call(win.querySelectorAll('.b-settings-item[data-settings-title]'))
              .forEach(function (x) {
                var txt = String(x.getAttribute('data-settings-title') || '').trim();
                if (!txt || seen['native' + txt] || blockTitles[txt] || (window.IB_B413 && window.IB_B413.hiddenRow(x, txt))) return;
                seen['native' + txt] = 1;
                out.push({ top: tp.id, l2: n.id, text: txt, path: path });
              });
          } catch (e) {}
        }
      });
    });
/* 运行时新增设置：不改索引也能搜到 */
    try {
      Array.prototype.slice.call(win.querySelectorAll('.ib-panel-row .lab .n, .ibs-row .ibs-n'))
        .forEach(function (n) {
          var txt = String(n.textContent || '').trim();
          if (!txt || seen['dom' + txt]) return;
          seen['dom' + txt] = 1;
          out.push({ top: MENU_UI.top, l2: MENU_UI.l2, text: txt, path: ibSetTopLabel(MENU_UI.top) });
        });
    } catch (e) {}
    return out;
  }

  /* ──：布局编辑模式逐按钮精确跳转 ─────────────────────────────
     原生 layout editor 给所有 Dock / 顶栏元素都打同一组
     data-layout-settings-menu="IbComponents" / -page="dock"，点谁都把
     pending-navigation 交给原生设置组件；而我们的三级树不读它，于是恒停默认页。
     这里在捕获阶段拿到被点的 proxy，按 bbox 反查真实目标元素，再按
     data-layout-edit-target 的 key 映射到我们自己的 (top,l2)，面板打开后切过去。 */
  var IB_EDIT_NAV = {
    'dock-component':        ['general',  'g_eng'],
    'dock-theme':            ['looks',    'l_theme'],
    'dock-settings':         ['about',    null],
    'dock-edit':             ['general',  'g_eng'],
    'dock-focus':            ['content',  'c_focus'],
    'dock-navigation-Home':  ['pages',    'pg_home'],
    'dock-navigation-Search':['interact', 'i_search'],
    'video-card':            ['pages',    'pg_home'],
    'moments':               ['pages',    'pg_home'],
    'page-comments':         ['playback', 'p_player']
  };
  function ibEditResolve(key, menu, page) {
    if (IB_EDIT_NAV[key]) return IB_EDIT_NAV[key];
    if (/^dock-navigation-/.test(key)) {
      var p = key.slice(16);
      if (/Search/i.test(p)) return ['interact', 'i_search'];
      return ['pages', 'pg_home'];
    }
    if (/topbar/i.test(key)) return ['pages', 'pg_topbar'];
    if (/search/i.test(key)) return ['pages', 'pg_spm'];
    if (/video-card/i.test(key) || /moments/i.test(key)) return ['pages', 'pg_home'];
    var MM = { General: ['general', 'g_eng'], Appearance: ['looks', 'l_theme'],
      Shortcuts: ['interact', 'i_keys'], Data: ['general', 'g_eng'],
      About: ['about', null], IbPages: ['pages', 'pg_home'],
      IbComponents: ['interact', 'i_feedback'], Bilibili: ['playback', 'p_player'],
      Compatibility: ['general', 'g_eng'] };
    return MM[menu] || null;
  }
  function ibEditOnClick(ev) {
    var path = ev.composedPath ? ev.composedPath() : [ev.target];
    var proxy = null;
    for (var i = 0; i < path.length; i++) {
      var nd = path[i];
      if (nd && nd.classList && nd.classList.contains('layout-edit-target-proxy')) { proxy = nd; break; }
    }
    if (!proxy) return;
    var r = proxy.getBoundingClientRect();
    var rs = [document];
    try { cardRoots().forEach(function (x) { if (rs.indexOf(x) < 0) rs.push(x); }); } catch (e) {}
    try {
      document.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot && rs.indexOf(el.shadowRoot) < 0) rs.push(el.shadowRoot);
      });
    } catch (e) {}
    var best = null, score = 1e9;
    rs.forEach(function (rt) {
      if (!rt || !rt.querySelectorAll) return;
      try {
        Array.prototype.forEach.call(rt.querySelectorAll('[data-layout-edit-target]'), function (el) {
          var b = el.getBoundingClientRect();
          var d = Math.abs(b.left - (r.left + 3)) + Math.abs(b.top - (r.top + 3)) +
                  Math.abs(b.width - (r.width - 6)) + Math.abs(b.height - (r.height - 6));
          if (d < score) { score = d; best = el; }
        });
      } catch (e) {}
    });
    if (!best || score > 44) return;
    var key = best.getAttribute('data-layout-edit-target') || '';
    var menu = best.getAttribute('data-layout-settings-menu') || '';
    var page = best.getAttribute('data-layout-settings-page') || '';
    var hit = ibEditResolve(key, menu, page);
    if (!hit) return;
    setTimeout(function () {
      try { ibSetGo(hit[0], hit[1], true); } catch (e) {}
      try {
        var w = findWin();
        if (w) {
          var c = settingsContent(w);
          var m = c && c.querySelector('.ibs-main, .ibs-content, main');
          if (m) m.scrollTop = 0;
        }
      } catch (e) {}
    }, 90);
  }
  try { document.addEventListener('click', ibEditOnClick, true); } catch (e) {}

  function ibSetFinder(win, mainEl, root) {
    mainEl.appendChild((function () {
      var box = ibSetEl('div', 'ibs-find');
      var f = ibSetEl('div', 'ibs-findbox');
      f.appendChild(ibSetIcon('search', '18'));
      var inp = document.createElement('input');
      inp.type = 'search';
      var ph = settingsText('ui_search_hint');
      inp.placeholder = ph;
      inp.setAttribute('aria-label', ph);
      inp.value = MENU_UI.q || '';
      f.appendChild(inp);          
      box.appendChild(f);
      var list = ibSetEl('div', '');
      list.style.cssText = 'width:min(560px,90%);margin-top:6px';
      box.appendChild(list);
      function paint() {
        MENU_UI.q = inp.value;
        list.textContent = '';
        var q = String(MENU_UI.q || '').trim().toLowerCase();
        if (!q) { list.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_search_empty'))); return; }
        var hits = ibSetSearchRows(win).filter(function (r) {
          return (r.text + ' ' + r.path + ' ' + (r.group || '')).toLowerCase().indexOf(q) >= 0;
        }).slice(0, 80);
        if (!hits.length) { list.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_no_hit'))); return; }
        hits.forEach(function (h2) {
          var b = ibSetEl('button', 'ibs-hit');
          b.type = 'button';
          b.setAttribute('data-ibs-go', JSON.stringify({ top: h2.top, l2: h2.l2 }));
          b.appendChild(document.createTextNode(h2.text));
          b.appendChild(ibSetEl('small', '', h2.path));
          list.appendChild(b);
        });
      }
      /*查找设置同样提交式：敲字不重绘，IME 选词 Enter 不提交 */
      inp.__ibIme = false;
      inp.addEventListener('compositionstart', function () { inp.__ibIme = true; }, true);
      inp.addEventListener('compositionend', function () { inp.__ibIme = false; }, true);
      var submitFind = function () { try { paint(); } catch (e) {} };
      inp.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        if (ev.isComposing || ev.keyCode === 229 || inp.__ibIme) return;
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        submitFind();
      }, true);
      f.addEventListener('click', function (ev) {
        try {
          if (ev.target && ev.target.closest && ev.target.closest('svg')) submitFind();
        } catch (e) {}
      }, true);
      paint();
/* 原生搜索框已收起，只保留一个。 */
      setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
      return box;
    })());
  }
/* 关于：内嵌字标与说明卡片 */
  /*Ibili 自有关于页恢复（logo / 项目主页 / B 站空间 / QQ 群 /
     打赏收款码 / 工程菜单 / 首次引导）。 */
  function ibSetAbout(mainEl) {
    var wrap = ibSetEl('div', 'ibs-about');
    var img = document.createElement('img');
    img.className = 'ibs-aboutlogo';
    img.alt = 'Ibili';
    img.setAttribute('data-ib-about-logo', '1');
    img.setAttribute('data-ib-keep-visible', '1');
    try { img.src = IB_ASSETS.brand; } catch (e) {}
    img.addEventListener('click', function () {
      try { showLightbox(IB_ASSETS.brand); } catch (e) {}
    });
    wrap.appendChild(img);
    var c1 = ibSetEl('div', 'ibs-card');
    c1.appendChild(ibSetEl('h3', '', settingsText('ibSet_about_title')));
    c1.appendChild(ibSetEl('p', '', settingsText('about_brand_desc', settingsText('ibSet_brand_desc'))));
    c1.appendChild(ibSetEl('p', '', settingsText('about_free')));
    wrap.appendChild(c1);
    var ca = ibSetEl('div', 'ibs-card');
    ca.appendChild(ibSetEl('h3', '', settingsText('about_author', 'by Xi/Elio X. Blaze')));
    ca.appendChild(ibSetEl('p', '', 'Xi / ElioXBlaze · GPL-3.0 · Ibili · GPL-3.0'));
    var la = ibSetEl('div', 'ibs-btns');
    var links = [
      [settingsText('ibSet_bili_space'), IB_GUIDE_URL],
      [settingsText('ibSet_support'), null],
      [settingsText('ibSet_repo'), 'https://github.com/ElioXBlaze/Ibili']
    ];
    links.forEach(function (x) {
      /* QQ 群号是纯文本项，不建 a[href] 跳转 */
      var a = x[1] ? document.createElement('a') : document.createElement('span');
      a.className = 'ibs-btn';
      if (x[1]) { a.href = x[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      else { a.style.cursor = 'default'; }
      a.textContent = x[0];
      a.style.textDecoration = 'none';
      la.appendChild(a);
    });
    ca.appendChild(la);
    ca.appendChild(ibSetEl('p', '', settingsText('about_donate_desc', settingsText('ibSet_donate_desc'))));
    wrap.appendChild(ca);
    var c2 = ibSetEl('div', 'ibs-card');
    c2.appendChild(ibSetEl('h3', '', settingsText('ibSet_diag')));
    var btns = ibSetEl('div', 'ibs-btns');
    [[settingsText('ibSet_selftest'), function () {
       var E = settingsEngineer(); if (E && typeof E.check === 'function') E.check('all'); }],
     [settingsText('ibSet_export'), function () { settingsCall(settingsEngineer(), 'exportSettings'); }],
     [settingsText('ibSet_import'), function () { settingsCall(settingsEngineer(), 'importSettings'); }],
     [settingsText('ibSet_reset'), function () { settingsCall(settingsEngineer(), 'factoryReset'); }],
/* 菜单未注册时的备用入口，点击均有回显。 */
     [settingsText('ibSet_engpanel'), function () {
       try { if (window.__IB_ENGINEER_PANEL__) window.__IB_ENGINEER_PANEL__(); } catch (e) {} }],
     [settingsText('ibSet_forcescript'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('forcescript'); } catch (e) {} }],
     [settingsText('ibSet_forcedock'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('forcedock'); } catch (e) {} }],
     [settingsText('ibSet_clearcache'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('clearcache'); } catch (e) {} }]
    ].forEach(function (x) {
      var b = ibSetEl('button', 'ibs-btn', x[0]);
      b.type = 'button'; b.addEventListener('click', x[1], true); btns.appendChild(b);
    });
    c2.appendChild(btns); wrap.appendChild(c2);
    var c3 = ibSetEl('div', 'ibs-card');
    c3.appendChild(ibSetEl('h3', '', settingsText('ibSet_onboarding')));
    var b3 = ibSetEl('div', 'ibs-btns');
    [[settingsText('ibSet_replay'), function () {
/* 重看问候语轮播：界面接口的 replayWelcome 会清 welcomeV4 并调 showWelcome */
       var U = settingsApi();
       if (U && typeof U.replayWelcome === 'function') U.replayWelcome();
       else settingsCall(U, 'showWelcome');
     }],
     [settingsText('ibSet_relang'), function () {
       var U = settingsApi();
       if (U && typeof U.openSettingsAtLanguage === 'function') U.openSettingsAtLanguage();
       else settingsCall(U, 'showWelcome');
     }],
     [settingsText('ibSet_redonate'), function () {
       var U = settingsApi();
       if (U && typeof U.showFirstDonate === 'function') U.showFirstDonate(true);
     }]
    ].forEach(function (x) {
      var b = ibSetEl('button', 'ibs-btn', x[0]);
      b.type = 'button'; b.addEventListener('click', x[1], true); b3.appendChild(b);
    });
    c3.appendChild(b3); wrap.appendChild(c3);
    mainEl.appendChild(wrap);
  }

  function ibSetContent(win, root) {
    var mainEl = ibSetEnsureParts(root);
    mainEl.textContent = '';
    mainEl.style.removeProperty('display');
    if (MENU_UI.top === '__search__') { ibSetFinder(win, mainEl, root); return; }
    /*Ibili 自有关于页的两个入口。 */
    if (MENU_UI.top === 'about') { ibSetAbout(mainEl); return; }
    var l2 = ibSetFindL2(MENU_UI.top, MENU_UI.l2);
    if (l2 && typeof l2.native === 'number') {
      if (MENU_UI.lastNativeIdx !== l2.native) {
        MENU_UI.lastNativeIdx = l2.native;
        try {
          var ul = findMenuList(win), nl = iaNativeLis(ul);
          var li = nl[l2.native];
          if (li) { var b = li.querySelector('button'); if (b) b.click(); }
        } catch (e) {}
      }
      ibSetNativeInto(win, mainEl, l2.native);
      /*语言已独立成二级，不再往任何页面自动补语言组。 */
      return;
    }
    MENU_UI.lastNativeIdx = null;
    if (l2 && l2.blocks) {
      l2.blocks.forEach(function (b, i) {
        try {
          var c = cardsOf(b[0], b[1]);
          if (c) mainEl.appendChild(ibSetConvertCard(c, ibMenuSec(b[2]),
            ['general','playback','pages','looks','interact','content'][i % 6]));
        } catch (e) {}
      });
    }
    /*语言只在「界面语言」二级出现，不再挤进会员设置等页面。 */
    if (!mainEl.childNodes.length)
      mainEl.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ui_empty')));
  }
  function ibSetGo(topId, l2Id, force) {
    MENU_UI.top = topId || MENU_UI.top;
    var t = ibSetTreeTop(MENU_UI.top);
    MENU_UI.l2 = l2Id || (t.l2[0] && t.l2[0].id) || null;
    if (MENU_UI.l2 === 'ibMenu_basic' || MENU_UI.l2 === 'ibMenu_export')
      MENU_UI.l2 = (t.l2[0] && t.l2[0].id) || null;
    if (MENU_UI.top === '__search__' || MENU_UI.top === 'about') MENU_UI.l2 = null;
    try { ibSetRender(findWin(), true); } catch (e) {
      try { MENU_UI.lastErr = String(e && e.message || e); } catch (e2) {}
    }
  }
  function ibSetHideLegacy(win, root) {
    if (!win || !root) return 0;
    var content = settingsContent(win), n = 0;
    function hide(el) {
      try {
        if (!el || el.nodeType !== 1 || el === root) return;
        if (el.contains && el.contains(root)) return;       /* 承载设置面板的容器 */
        if (el.closest && el.closest('#ib-settings-root')) return;  /* 已经搬进设置面板 */
        if (el.getAttribute('data-ibs-legacy-hidden') === '1') return;
        el.setAttribute('data-ibs-legacy-hidden', '1');
        el.style.setProperty('display', 'none', 'important');
        n++;
      } catch (e) {}
    }
    try { Array.prototype.forEach.call(content.children, hide); } catch (e) {}
    try {
      Array.prototype.forEach.call(win.children, function (el) {
        if (el === content) return;
        hide(el);
      });
    } catch (e) {}
    try {
      var sel = '.ib-host, .ib-tree-bar, .ib-tree-list, .ib-lang-item, ' +
        '[data-ib-lang-chips], [data-ib-section], .ib-section-wrap, .ib-tabs, ' +
        '[data-ib-ib-entry], .ib-ib-entry, .ib-searchmode, ' +
        '.settings-category-nav, .settings-primary-navigation, ' +
        '.settings-section-heading, .group-heading, .settings-usage-guide, ' +
        '.version-reminder-trigger, .version-reminder-dialog';
      Array.prototype.forEach.call(content.querySelectorAll(sel), function (el) {
        if (el.closest && el.closest('#ib-settings-root')) return;
        hide(el);
      });
    } catch (e) {}
    try {
      window.__IB_V5_LEGACY__ = {
        hidden: ((window.__IB_V5_LEGACY__ || {}).hidden || 0) + n,
        last: n, at: Date.now()
      };
    } catch (e) {}
    return n;
  }
  function ibSetLegacyGuard(win, root) {
    if (!win || win.__v5LegacyObs) return;
    var timer = null;
    var run = function () {
      try { ibSetHideLegacy(win, root); } catch (e) {}
    };
    try {
      win.__v5LegacyObs = new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () { timer = null; run(); }, 140);
      });
      win.__v5LegacyObs.observe(settingsContent(win), {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['style', 'class']
      });
    } catch (e) {}
/* Vue 首帧挂载晚于脚本时，定时补压几轮 */
    [120, 400, 1000, 2500, 6000].forEach(function (ms) { setTimeout(run, ms); });
  }
  function ibSetPurgeLegacy(win, root) {
    if (!win) return 0;
    var content = settingsContent(win), n = 0;
    try {
      var sel = '[data-ib-lang-chips], .ib-lang-item, [data-ib-section], ' +
        '.ib-section-wrap, [data-ib-ib-entry], .ib-ib-entry, .ib-tabs, ' +
        '.ib-tree-bar, .ib-searchmode';
      Array.prototype.forEach.call(content.querySelectorAll(sel), function (el) {
        if (el.closest && el.closest('#ib-settings-root')) return;
        try { el.parentNode.removeChild(el); n++; } catch (e) {}
      });
    } catch (e) {}
    return n;
  }
  
  


  /* 从内到外复刻：把手写壳就地归一化为打包层 SettingsOverlay 的真实契约。
     DOM 层级与 .ibs-* 钩子全部保留（状态机依赖），只叠加原生类名 / UnoCSS 属性 /
     data-v-* scope / 原生 inline 驱动，视觉完全交给 IB_NATIVE_SHELL_CSS。
     毛玻璃开关直接读 __IB_SETTINGS__.value，与原生 render 里的
     `enableFrostedGlass ? var(--ib-filter-glass-1) : none` 逐字一致。 */
  function ibSetNativeShell(root) {
    if (!root) return;
    var SC = 'data-v-feaffc7c', SCL = 'data-v-51a74a56';
    var st = window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value;
    var glass = !!(st && (typeof st.enableFrostedGlass === 'boolean'
      ? st.enableFrostedGlass : !st.disableFrostedGlass));
    function sc(el, h) { try { if (el && !el.hasAttribute(h)) el.setAttribute(h, ''); } catch (e) {} }
    function at(el, o) {
      if (!el || !o) return;
      Object.keys(o).forEach(function (k) {
        try { el.setAttribute(k, o[k] === true ? '' : String(o[k])); } catch (e) {}
      });
    }
    function ensure(parent, tag, cls, first) {
      var el = parent.querySelector(':scope > ' + tag + '.' + cls.split(' ')[0]);
      if (!el) {
        el = document.createElement(tag); el.className = cls;
        if (first && parent.firstChild) parent.insertBefore(el, parent.firstChild);
        else parent.appendChild(el);
      }
      return el;
    }
    /* #settings-window 外层契约（root 保留自己的 id，仅取原生 UnoCSS 属性与 scope） */
    sc(root, SC);
    at(root, {'pos': 'fixed top-1/2 left-1/2', 'w': '90%', 'h': '90%',
      'max-w-1000px': true, 'max-h-900px': true,
      'transform': '~ translate-x--1/2 translate-y--1/2 gpu',
      'flex': '~ justify-between items-center'});
    /* aside.settings-primary-navigation（p5e / f5e） */
    var island = root.querySelector('.ibs-island');
    if (island) {
      sc(island, SC);
      island.classList.add('settings-primary-navigation', 'group');
      at(island, {'shrink-0': true, 'p': 'x-4',
        'pos': 'absolute xl:left--84px left--44px', 'z-2': true});
      var ul = island.querySelector(':scope > ul');
      if (!ul) { ul = document.createElement('ul'); island.insertBefore(ul, island.firstChild); }
      ul.className = 'settings-primary-navigation__list'; sc(ul, SC);
      at(ul, {relative: true,
        'bg': '$ib-content-alt group-hover:$ib-elevated dark:$ib-elevated dark-group-hover:$ib-elevated',
        'overflow-hidden': true, antialiased: true});
      try { ul.style.boxShadow = 'var(--ib-shadow-4)'; } catch (e) {}
      var surf = ensure(ul, 'div', 'settings-primary-navigation__surface', true);
      sc(surf, SC);
      at(surf, {'z--1': true, 'pointer-events-none': true, 'rounded-inherit': true});
      try {
        surf.style.boxShadow = 'var(--ib-shadow-edge-glow-2)';
        surf.style.backdropFilter = glass ? 'var(--ib-filter-glass-2)' : 'none';
      } catch (e) {}
      /* 原生是 ul > li > button.settings-primary-navigation__item */
      Array.prototype.slice.call(island.querySelectorAll('button.ibs-l1')).forEach(function (b) {
        if (b.parentElement && String(b.parentElement.tagName).toLowerCase() === 'li' &&
            b.parentElement.parentElement === ul) return;
        var li = document.createElement('li'); sc(li, SC);
        ul.appendChild(li); li.appendChild(b);
      });
      Array.prototype.slice.call(island.querySelectorAll('button.ibs-l1')).forEach(function (b) {
        sc(b, SC);
        b.classList.add('settings-primary-navigation__item');
        b.classList.toggle('menu-item-activated', b.classList.contains('ibs-on'));
        at(b, {'cursor-pointer': true});
      });
    }
    /* .settings-content 的视觉由原生容器承担；手写 stage 只取原生 inline 驱动 */
    var stage = root.querySelector('.ibs-stage');
    if (stage) {
      sc(stage, SC);
      try {
        stage.style.setProperty('--un-shadow', 'var(--ib-shadow-4), var(--ib-shadow-edge-glow-2)');
        stage.style.backdropFilter = glass ? 'var(--ib-filter-glass-1)' : 'none';
      } catch (e) {}
      at(stage, {relative: true, 'overflow-hidden': true, 'flex-1': true, 'min-w-0': true,
        'h-full': true, rounded: '$ib-modal-radius'});
    }
    /* header.settings-header > nav.settings-breadcrumb（h5e） */
    var cr = root.querySelector('.ibs-crumb');
    if (cr) {
      sc(cr, SC); cr.classList.add('settings-header');
      at(cr, {flex: '', 'justify-between': true, 'items-center': true, 'w-full': true,
        'h-92px': true, 'pos': 'absolute top-0 left-0', 'p': 'x-11',
        'box-border': true, 'gap-4': true, 'z-1': true, rounded: 't-$ib-modal-radius'});
      try { cr.style.textShadow = '0 0 10px var(--ib-elevated-solid), 0 0 15px var(--ib-elevated-solid)'; } catch (e) {}
      var nb = cr.querySelector(':scope > nav.settings-breadcrumb');
      if (!nb) {
        nb = document.createElement('nav'); nb.className = 'settings-breadcrumb';
        sc(nb, SC);
        while (cr.firstChild) nb.appendChild(cr.firstChild);
        cr.appendChild(nb);
      }
      at(nb, {'aria-label': 'breadcrumb'});
    }
    /* .settings-category-layout > nav.settings-category-nav + .settings-category-content */
    var body = root.querySelector('.ibs-body');
    if (body) { sc(body, SCL); body.classList.add('settings-category-layout'); }
    var l2 = root.querySelector('.ibs-l2');
    if (l2) {
      sc(l2, SCL); l2.classList.add('settings-category-nav');
      at(l2, {'aria-label': 'category navigation'});
      var grp = ensure(l2, 'div', 'settings-category-group', true);
      sc(grp, SCL);
      Array.prototype.slice.call(l2.querySelectorAll('button.ibs-l2b')).forEach(function (b) {
        if (b.parentElement !== grp) grp.appendChild(b);
        sc(b, SCL);
        b.classList.add('settings-category-button');
        b.classList.toggle('active', b.classList.contains('ibs-on'));
      });
    }
    var main = root.querySelector('.ibs-main');
    if (main) {
      sc(main, SCL); main.classList.add('settings-category-content');
      at(main, {'w-full': true, 'min-h': '[calc(100%-92px)]', 'p': 'x-12 b-20'});
    }
  }


  /* 第三轮：把「关于 / 查找设置」两个自有内容页也接到原生组件契约上。
     上一轮删掉了 .ibs-card/.ibs-btn/.ibs-findbox/.ibs-hit 的仿制视觉值，
     这里用已注入的原生 scoped CSS 补齐，绝不重新写一套近似样式。 */
  function ibNormalizeContent(root) {
    if (!root) return;
    var S_ABOUT = 'data-v-5b1caa62', S_BTN = 'data-v-05a62db3',
        S_OVERLAY = 'data-v-feaffc7c', S_MENU = 'data-v-da496ad6', S_SR = 'data-v-5d8f948b';
    function sc(el, h) { try { if (el && !el.hasAttribute(h)) el.setAttribute(h, ''); } catch (e) {} }
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-card'), function (c) {
      c.classList.add('about-info-card'); sc(c, S_ABOUT);
      Array.prototype.forEach.call(c.querySelectorAll('h3'), function (e) {
        e.classList.add('title'); sc(e, S_ABOUT);
      });
      Array.prototype.forEach.call(c.querySelectorAll('p'), function (e) {
        e.classList.add('license-desc'); sc(e, S_ABOUT);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-btn'), function (b) {
      if (b.classList.contains('b-button')) return;
      b.classList.add('b-button', 'b-button--type-secondary'); sc(b, S_BTN);
    });
    var fb = root.querySelector('.ibs-findbox');
    if (fb) {
      fb.classList.add('settings-search'); sc(fb, S_OVERLAY);
      var inp = fb.querySelector('input');
      if (inp) sc(inp, S_OVERLAY);
    }
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-hit'), function (b) {
      b.classList.add('context-menu-item'); sc(b, S_MENU);
      var sm = b.querySelector('small');
      if (sm) { sm.classList.add('item-label'); sc(sm, S_MENU); }
    });
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-empty'), function (e) {
      e.classList.add('settings-search-empty'); sc(e, S_SR);
    });
  }

  function ibSetRender(win, force) {
    if (!win) {
      try { window.__IB_SETTINGS_OPEN__ = false; } catch (e) {}
      try { if (!window.__IB_V5_KEEP__) ibSetRecStop(); } catch (e) {}
      return false;
    }
    try { window.__IB_SETTINGS_OPEN__ = true; } catch (e) {}
    try { ibSetCss(); } catch (e) {}
    var root = null;
    try { root = ibSetRoot(win); } catch (e) { return false; }
    var sig = [MENU_UI.top, MENU_UI.l2, MENU_UI.q, String(lang || '')].join('|');
/* 先补回结构再对齐。 */
    try { ibSetEnsureParts(root); } catch (e) {}
/* 每轮只对齐岛/面包屑/二级，不重建内容：断空转、不销毁正在输入的节点 */
    try { ibSetIsland(root); } catch (e) {}
    try { ibSetCrumb(root); } catch (e) {}
    try { ibSetL2(root); } catch (e) {}
    try { ibSetPurgeLegacy(win, root); } catch (e) {}
    try { ibSetHideLegacy(win, root); } catch (e) {}
    try { ibSetLegacyGuard(win, root); } catch (e) {}
    if (!force && sig === MENU_UI.lastSig) return true;
    MENU_UI.lastSig = sig;
    try { ibSetContent(win, root); } catch (e) {}
/* 搬完原生 main 再压一次（搬入的节点已在 #ib-settings-root 内，会被跳过） */
    try { ibSetHideLegacy(win, root); } catch (e) {}
    /* 壳归一化禁用：#ib 的 shadow root 内本就有完整打包层 CSS，
       ibSetNativeShell 给 .ibs-* 壳打 data-v-feaffc7c 后会被它命中，
       把 island 改成 relative/72px、body 改成 grid（实机复现）。
       内部控件/设置项/内容页的原生推广不受影响。 */
    try { ibNormalizeContent(root); } catch (e) {}
    MENU_UI.renders++; MENU_UI.ready = true;
    return true;
  }
  try {
    window.__IB_SETTINGS_INTERNAL__ = {
      selfBuilt: true, nativeUiHidden: true, clonedNativeLi: false,
      copiedIbCss: false, aboutSelfDrawn: true, v52: true,
      i18nLangs: Object.keys(IB_TEXT_SETTINGS).length,
      i18nKeys: Object.keys(IB_TEXT_SETTINGS['en'] || {}).length,
      t: settingsText,
      render: function () { try { return ibSetRender(findWin()); } catch (e) { return false; } },
      go: ibSetGo,
      state: function () { return { top: MENU_UI.top, l2: MENU_UI.l2, q: MENU_UI.q,
        renders: MENU_UI.renders, ready: MENU_UI.ready, css: MENU_UI.css }; }
    };
  } catch (e) {}


  function ensureInjected(force) {
    const now = Date.now();
    const win = findWin();
    if (!force && now - lastEnsure < 400) return !!win;
    lastEnsure = now;
    injectCss();
    if (win) {
/* 统一设置页入口，只渲染自有界面。 */
      try { ibSetRender(win); } catch (e) {}
      bindWindow(win);
      const ul = findMenuList(win);
      if (ul) { injectMenuItems(win, ul); try { bindIslandPreview(ul); } catch (e) {} }
      try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
        try { syncNativeMerge(); } catch (e) {}
      try { applyNativeI18n(); } catch (e) {}
      try { iaForceBarVisible(); } catch (e) {}
      try { unifySettingsSearch(win); } catch (e) {}
      try { installIASearchBridge(win); } catch (e) {}
      try { installUpdateUI(); } catch (e) {}
      try { stripCantonese(win); } catch (e) {}
      try { scheduleGlobalI18n(); } catch (e) {}
      hideBpeRoot(true);
      return true;
    }
    if (UI.win && !UI.win.isConnected) {
      UI.win = null; UI.host = null; UI.active = false; activeCat = null;
      window.__IB_SETTINGS_OPEN__ = false;
    }
    hideBpeRoot(false);
    return false;
  }

  function waitForWin(cb, tries, interval) {
    let n = 0;
    (function tick() {
      const w = findWin();
      if (w) { cb(w); return; }
      if (++n > (tries || 40)) { cb(null); return; }
      setTimeout(tick, interval || 100);
    })();
  }

  function ibStandaloneWin() {
    var w = findWin();
    if (w) return w;
    var host;
    try { host = ibRoot() || document.body || document.documentElement; } catch (e) { host = document.body; }
    if (!host) return null;
    w = document.createElement('div');
    w.id = 'settings-window';
    w.className = 'ib-standalone';
    var aside = document.createElement('aside');
    var ul = document.createElement('ul');
    ul.className = 'settings-primary-navigation__list';
    ['general','pages','components','about'].forEach(function (id) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.className = 'settings-primary-navigation__item';
      var sp = document.createElement('span'); sp.textContent = id;
      b.appendChild(sp); li.appendChild(b); ul.appendChild(li);
    });
    aside.appendChild(ul);
    var content = document.createElement('div');
    content.className = 'settings-content';
    var hdr = document.createElement('header');
    var title = document.createElement('div'); title.className = 'settings-title'; title.textContent = 'Ibili';
    hdr.appendChild(title);
    var close = document.createElement('button');
    close.className = 'ib-standalone-close'; close.textContent = '×';
    close.setAttribute('aria-label', 'Close');
    close.onclick = function () { try { w.remove(); window.__IB_SETTINGS_OPEN__ = false; } catch (e) {} };
    hdr.appendChild(close);
    content.appendChild(hdr);
    var main = document.createElement('main'); content.appendChild(main);
    w.appendChild(aside); w.appendChild(content);
    try { host.appendChild(w); } catch (e) { return null; }
    try {
      var st = document.createElement('style');
      st.id = 'ib-standalone-css';
      st.textContent = '#settings-window.ib-standalone{position:fixed;inset:0;z-index:2147483000;display:flex;overflow:auto;'
        + 'background:var(--ib-bg,#fff);color:var(--ib-text-1,#18191c);font-family:inherit;box-sizing:border-box}'
        + '#settings-window.ib-standalone > aside{width:210px;flex:none;border-right:1px solid var(--ib-border-color,rgba(128,128,128,.2));padding:16px 8px}'
        + '#settings-window.ib-standalone > .settings-content{flex:1;min-width:0;position:relative;padding:0 24px 40px}'
        + '#settings-window.ib-standalone .settings-primary-navigation__list{list-style:none;margin:0;padding:0}'
        + '#settings-window.ib-standalone .settings-primary-navigation__item{display:block;width:100%;text-align:left;padding:10px 12px;border:0;background:transparent;color:inherit;border-radius:10px;cursor:pointer;font:inherit}'
        + '#settings-window.ib-standalone .ib-standalone-close{float:right;border:0;background:transparent;color:inherit;font-size:24px;cursor:pointer}';
      (document.head || document.documentElement).appendChild(st);
      var r = ibRoot();
      if (r) { var s2 = st.cloneNode(true); s2.id = 'ib-standalone-css-sh'; try { r.appendChild(s2); } catch (e) {} }
    } catch (e) {}
    return w;
  }

  function findSettingsTrigger() {
    const scopes = [];
    const r = ibRoot(); if (r) scopes.push(r);
    scopes.push(document);
    for (let k = 0; k < scopes.length; k++) {
      try {
        const el = scopes[k].querySelector('[i-mingcute~="settings-3-line"], [class*="settings-3-line"]');
        if (el) return el.closest('button,a,[role="button"],[class*="cursor-pointer"]') || el;
      } catch (e) {}
    }
    return null;
  }
/* 语言切换后刷新全部注入文案。 */
  function refreshSettingsChrome() {
    const win = findWin();
/* 先摘掉旧文案节点，随后 syncNativeMerge / injectLanguageChips 会用新语言补回 */
    try {
      const mn = win && settingsContent(win).querySelector('main');
      if (mn) {
      }
    } catch (e) {}
    if (win) {
      const ul = findMenuList(win);
      if (ul) { ul.__bpSig = ''; injectMenuItems(win, ul); syncMenuActive(ul); }
    }
    try { syncNativeMerge(true); } catch (e) {}
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
    try { applyNativeI18n(); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
    try { renderPanel(); } catch (e) {}
  }

/* 外部入口：Stay / 浏览器菜单调它，直接落到「视频播放」分类 */
  function openSettingsPanel() {
    injectCss();
    if (!findWin()) { const trig = findSettingsTrigger(); if (trig) { try { trig.click(); } catch (e) {} } }
    ensureInjected(true);
    waitForWin((win) => {
      win = win || ibStandaloneWin();
      if (!win) return;
      bindWindow(win);
      try { ensureInjected(true); } catch (e) {}
      setTimeout(() => showCat('playback'), 80);
    }, 12, 80);
    return true;
  }
  window.__IB_OPEN_SETTINGS__ = openSettingsPanel;
  /*带落点的设置入口。旧 openSettingsPanel 无条件 showCat('playback')，
     打包层「自定义菜单」跳进来后只会停在播放体验页 → 「跳转个寂寞」。 */
  window.__IB_OPEN_SETTINGS_AT__ = function (top, l2) {
    try { if (window.__IB_OPEN_SETTINGS__) window.__IB_OPEN_SETTINGS__(); } catch (e) {}
    [140, 300, 560].forEach(function (ms) {
      setTimeout(function () {
        try {
          var I = window.__IB_SETTINGS_INTERNAL__;
          if (I && typeof I.go === 'function') I.go(top, l2);
        } catch (e) {}
      }, ms);
    });
  };


  function openSettingsAtLanguage() {
    try {
      const trig = findSettingsTrigger();
      if (trig) trig.click();
      ensureInjected(true);
      waitForWin((win) => {
        if (!win) return;
        try { bindWindow(win); } catch (e) {}
        setTimeout(() => {
          try {
            const c = settingsContent(win);
            const chips = c.querySelector('[data-ib-lang-chips]');
            if (chips && chips.scrollIntoView) chips.scrollIntoView({ block: 'center' });
          } catch (e) {}
        }, 280);
      }, 80, 80);
    } catch (e) {}
  }
  

/* ── 首次启动语言选择 ── */
  const WEL = {
    el: null,
    chosen: '',
    phase: 0,
    ready: false,        /* 语言选择面板是否已显示 */
    timers: [],          /* 问候轮播的定时器，快进时全部取消 */
    gone: false          /* 整个欢迎层是否已收起 */
  };

  function greetings() {
    const seen = {};
    const out = [];
    LANGS.forEach((l) => {
      if (seen[l.hello]) return;
      seen[l.hello] = 1;
      out.push({ text: l.hello, id: l.id });
    });
    return out;
  }

  function refreshWelcomeText() {
    if (!WEL.el) return;
    const hint = WEL.el.querySelector('.ib-wel-hint');
    const go = WEL.el.querySelector('.ib-wel-go');
    const title = WEL.el.querySelector('.ib-wel-title');
    const sub = WEL.el.querySelector('.ib-wel-sub');
    if (hint) { var _v1 = t('ui_language_hint'); if (hint.textContent !== _v1) hint.textContent = _v1; }
    if (go) go.disabled = !WEL.chosen;
    if (go) { var _v2 = t('ui_continue'); if (go.textContent !== _v2) go.textContent = _v2; }
    if (title) { var _v3 = t('ui_language_welcome_hint'); if (title.textContent !== _v3) title.textContent = _v3; }
    if (sub) { var _v4 = 'Ibili'; if (sub.textContent !== _v4) sub.textContent = _v4; }
    Array.prototype.forEach.call(WEL.el.querySelectorAll('.ib-langb'), (b) => {
      b.classList.toggle('ib-on', b.getAttribute('data-lang') === (WEL.chosen || lang));
    });
  }

  let __ibOverlayDone = false;
  function injectOverlayCss() {
    if (__ibOverlayDone) return;
    __ibOverlayDone = true;
    const css = `
.ib-welcome.ib-scope, .ib-firstdonate.ib-scope {
  background: var(--ib-content-solid, var(--ib-content, hsl(0 0% 100% / .82))) !important;
  color: var(--ib-text-1, #18191c) !important;
  color-scheme: light dark;
}
:root.dark .ib-welcome.ib-scope, :root.dark .ib-firstdonate.ib-scope,
html.dark .ib-welcome.ib-scope, html.dark .ib-firstdonate.ib-scope {
  background: var(--ib-content-solid, hsl(230 12% 10% / .92)) !important;
  color: var(--ib-text-1, hsl(220 13% 95%)) !important;
}
.ib-wel-panel, .ib-fd-card {
  background: var(--ib-elevated, hsl(0 0% 100% / .72)) !important;
  border: 1px solid var(--ib-border-color, rgba(128,128,128,.2)) !important;
  border-radius: var(--ib-radius, 16px) !important;
  box-shadow: var(--ib-shadow-4, 0 18px 54px rgba(0,0,0,.18)) !important;
  backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  -webkit-backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  color: var(--ib-text-1, #18191c) !important;
}
.ib-wel-title, .ib-wel-sub, .ib-fd-title, .ib-fd-desc, .ib-wel-head {
  color: var(--ib-text-1, #18191c) !important; }
.ib-langcard {
  background: var(--ib-fill-1, rgba(128,128,128,.1)) !important;
  border: 1px solid var(--ib-border-color, rgba(128,128,128,.2)) !important;
  color: var(--ib-text-1, #18191c) !important;
  border-radius: var(--ib-radius-half, 10px) !important; }
.ib-langcard.ib-on {
  border-color: var(--ib-theme-color, #22c55e) !important;
  background: var(--ib-theme-color-10, rgba(34,197,94,.1)) !important;
  color: var(--ib-theme-color, #22c55e) !important; }
.ib-fd-badge { color: var(--ib-theme-color, #22c55e) !important; }
`;
    try {
      const st = document.createElement('style');
      st.id = 'ib-overlay-css';
      st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  const IB_TEXT_UPDATE = {"zh-CN":["新版本说明","当前版本 v","Ibili 已更新","查看本版本的更新记录与最新动态。确认后，本版本将不再显示提醒。","使用帮助","观看 Ibili 功能讲解视频合集，了解各项功能的用法","GitHub","查看项目主页与源码","B站 动态","查看作者最新动态","知道了","可在设置中重新开启版本提醒"],"zh-HK":["新版本說明","目前版本 v","Ibili 已更新","查看本版本的更新記錄與最新動態。確認後，本版本將不再顯示提醒。","使用說明","觀看 Ibili 功能講解影片合集，了解各項功能用法","GitHub","查看項目主頁與源碼","B站 動態","查看作者最新動態","知道了","可在設定中重新開啟版本提醒"],"zh-TW":["新版本說明","目前版本 v","Ibili 已更新","檢視本版本的更新記錄與最新動態。確認後，本版本將不再顯示提醒。","使用說明","觀看 Ibili 功能講解影片合集，了解各項功能用法","GitHub","查看項目主頁與源碼","B站 動態","查看作者最新動態","知道了","可在設定中重新開啟版本提醒"],"en":["What's new","Current version v","Ibili has been updated","See what changed in this version and the latest news. This reminder will not appear again once confirmed.","Usage guide","Watch the Ibili feature walkthrough playlist","GitHub","View the project repository","Bilibili dynamic","Latest posts from the author","Got it","You can re-enable version reminders in Settings"],"ja":["新着情報","現在のバージョン v","Ibili が更新されました","このバージョンの更新内容と最新情報を見る。確認するとこのバージョンでは再表示されません。","使い方ガイド","Ibili の機能解説動画を見る","GitHub","プロジェクトのリポジトリを見る","B站 ダイナミック","作者の最新投稿","了解","設定からバージョン通知を再度有効にできます"],"ko":["새 소식","현재 버전 v","Ibili 가 업데이트되었습니다","이 버전의 변경 사항과 최신 소식을 확인하세요. 확인하면 이 버전에서는 다시 표시되지 않습니다.","사용 안내","Ibili 기능 안내 영상 보기","GitHub","프로젝트 저장소 보기","B站 다이내믹","작성자의 최신 게시물","확인","설정에서 버전 알림을 다시 켤 수 있습니다"],"es":["Novedades","Versión actual v","Ibili se ha actualizado","Consulta los cambios de esta versión y las últimas noticias. Una vez confirmado, no volverá a mostrarse.","Guía de uso","Ver la lista de vídeos de Ibili","GitHub","Ver el repositorio del proyecto","Dinámica de Bilibili","Últimas publicaciones del autor","Entendido","Puedes reactivar el aviso en Ajustes"],"th":["มีอะไรใหม่","เวอร์ชันปัจจุบัน v","Ibili อัปเดตแล้ว","ดูการเปลี่ยนแปลงในเวอร์ชันนี้และข่าวล่าสุด เมื่อยืนยันแล้วจะไม่แจ้งเตือนอีก","คู่มือใช้งาน","ดูวิดีโอแนะนำฟีเจอร์ Ibili","GitHub","ดูที่เก็บโปรเจกต์","ไดนามิก B站","โพสต์ล่าสุดของผู้พัฒนา","เข้าใจแล้ว","เปิดการแจ้งเตือนเวอร์ชันได้อีกครั้งในการตั้งค่า"],"vi":["Có gì mới","Phiên bản hiện tại v","Ibili đã được cập nhật","Xem thay đổi của phiên bản này và tin mới. Sau khi xác nhận sẽ không hiển thị lại.","Hướng dẫn sử dụng","Xem danh sách video giới thiệu Ibili","GitHub","Xem kho mã nguồn của dự án","Dynamic B站","Bài mới nhất của tác giả","Đã hiểu","Có thể bật lại thông báo phiên bản trong Cài đặt"],"id":["Yang baru","Versi saat ini v","Ibili telah diperbarui","Lihat perubahan versi ini dan kabar terbaru. Setelah dikonfirmasi tidak akan muncul lagi.","Panduan penggunaan","Tonton daftar video fitur Ibili","GitHub","Lihat repositori proyek","Dinamis Bilibili","Posting terbaru penulis","Mengerti","Pengingat versi dapat diaktifkan lagi di Pengaturan"],"ru":["Что нового","Текущая версия v","Ibili обновлён","Посмотрите изменения этой версии и последние новости. После подтверждения напоминание не появится снова.","Руководство","Смотреть плейлист с обзором функций Ibili","GitHub","Открыть репозиторий проекта","Динамика Bilibili","Последние записи автора","Понятно","Напоминание можно снова включить в настройках"]};
  const IB_UPDATE_KEYS = ["trigger","current_version","title","description","usage_guide","usage_guide_desc","github_releases","github_releases_desc","bilibili_dynamic","bilibili_dynamic_desc","acknowledge","settings_hint"];
  const IB_UPDATE_STATE = { shown:false, acks:0, renders:0 };
  try { window.__IB_UPDATE__ = IB_UPDATE_STATE; } catch (e) {}
  function vr(key) {
    const i = IB_UPDATE_KEYS.indexOf(key);
    const row = IB_TEXT_UPDATE[lang] || IB_TEXT_UPDATE.en;
    return (i >= 0 && row[i]) ? row[i] : (IB_TEXT_UPDATE.en[i] || key);
  }
  function vrVersion() {
    try { const v = globalThis.__IB_VER__;
      return (typeof v === 'string' && /^\d+\.\d+\.\d+(?:\.\d+)?$/.test(v)) ? v : null; } catch (e) { return null; }
  }
  function vrShouldShow() {
    /*设置被重置 / Vue ref 尚未就绪时不能把提示一起吞掉：
       优先读运行时 ref，缺失时回落 localStorage，仍缺失则默认显示。 */
    var off = false, ack = null;
    try {
      const z = ibSettings();
      if (z) { off = z.enableVersionReminder === false; ack = z.lastAcknowledgedVersion; }
    } catch (e) {}
    if (off) return false;
    if (ack === null || ack === undefined) {
      try {
        const raw = window.localStorage.getItem('ib:local:settings') ||
                    window.localStorage.getItem('settings') ||
                    window.localStorage.getItem('ib.recovery.ib:local:settings');
        const o = raw ? JSON.parse(raw) : null;
        if (o) {
          if (o.enableVersionReminder === false) return false;
          ack = o.lastAcknowledgedVersion;
        }
      } catch (e) {}
    }
    const v = vrVersion();
    if (v === null) return false;
    if (ack === null || ack === undefined || ack === '') return true;
    return ack !== v;
  }
  function vrAck() {
    const v = vrVersion();
    try { const z = ibSettings();
      if (z && v !== null) { z.lastAcknowledgedVersion = v; IB_UPDATE_STATE.acks++; }
      try { window.dispatchEvent(new CustomEvent('IB_SETTINGS_UPDATE')); } catch (e) {}
    } catch (e) {}
    try { const tr = document.getElementById('ib-update-trigger'); if (tr) tr.hidden = true; } catch (e) {}
    try { const dl = document.getElementById('ib-update-dialog'); if (dl) dl.hidden = true; } catch (e) {}
    IB_UPDATE_STATE.shown = false;
  }
  function vrOpen() {
    let dl = document.getElementById('ib-update-dialog');
    if (!dl) { buildUpdateDialog(); dl = document.getElementById('ib-update-dialog'); }
    if (dl) { dl.hidden = false; IB_UPDATE_STATE.shown = true; refreshUpdateUI(); }
  }
  function buildUpdateTrigger() {
    if (document.getElementById('ib-update-trigger')) return;
    const b = document.createElement('button');
    b.id = 'ib-update-trigger'; b.type = 'button';
    b.className = 'version-reminder-trigger ib-update-trigger';
    b.setAttribute('data-ib-ui', '1');
    b.innerHTML = '<span class="version-reminder-trigger__icon i-mingcute:notification-newdot-line"></span>' +
                  '<span class="version-reminder-trigger__text"><strong data-vr="trigger"></strong>' +
                  '<small data-vr="ver"></small></span>';
    b.addEventListener('click', function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (_) {} vrOpen(); }, true);
    (document.body || document.documentElement).appendChild(b);
  }
  function buildUpdateDialog() {
    if (document.getElementById('ib-update-dialog')) return;
    const w = document.createElement('div');
    w.id = 'ib-update-dialog'; w.className = 'ib-update-dialog'; w.hidden = true;
    w.setAttribute('data-ib-ui', '1');
    w.innerHTML =
      '<div class="ib-update-mask" data-vr-close="1"></div>' +
      '<div class="ib-update-card" role="dialog" aria-modal="true">' +
      '  <div class="ib-update-head"><strong data-vr="title"></strong>' +
      '    <small data-vr="current_version"></small>' +
      '    <button type="button" class="ib-update-x" data-vr-close="1" aria-label="×">×</button></div>' +
      '  <p class="ib-update-desc" data-vr="description"></p>' +
      '  <div class="ib-update-links">' +
        '    <!-- 备份恢复入口在关于页 -->' +
      '    <a href="https://github.com/ElioXBlaze/Ibili" target="_blank" rel="noopener noreferrer"><strong data-vr="github_releases"></strong><small data-vr="github_releases_desc"></small></a>' +
      '    <a href="https://space.bilibili.com/589758859" target="_blank" rel="noopener noreferrer"><strong data-vr="bilibili_dynamic"></strong><small data-vr="bilibili_dynamic_desc"></small></a>' +
      '  </div>' +
      '  <p class="ib-update-hint" data-vr="settings_hint"></p>' +
      '  <button type="button" class="ib-update-ok" data-vr-ack="1"></button>' +
      '</div>';
    w.addEventListener('click', function (e) {
      const t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-vr-ack') === '1') { vrAck(); return; }
      if (t && t.getAttribute && t.getAttribute('data-vr-close') === '1') {
        try { w.hidden = true; IB_UPDATE_STATE.shown = false; } catch (_) {}
      }
    }, true);
    (document.body || document.documentElement).appendChild(w);
  }
  function refreshUpdateUI() {
    IB_UPDATE_STATE.renders++;
    const tr = document.getElementById('ib-update-trigger');
    const dl = document.getElementById('ib-update-dialog');
    if (!tr && vrShouldShow()) buildUpdateTrigger();
    if (tr) {
      tr.hidden = !vrShouldShow();
      const st = tr.querySelector('[data-vr="trigger"]');
      if (st && st.textContent !== vr('trigger')) st.textContent = vr('trigger');
      const sm = tr.querySelector('[data-vr="ver"]');
      const vv = 'v' + vrVersion();
      if (sm && sm.textContent !== vv) sm.textContent = vv;
    }
    if (dl) {
      const put = function (sel, key) {
        const el = dl.querySelector(sel); if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('settings.versionRow'); return; }
        const v = key === 'current_version' ? (vr('current_version') + vrVersion()) : vr(key);
        if (el.textContent !== v) el.textContent = v;
      };
      put('[data-vr="title"]','title'); put('[data-vr="current_version"]','current_version');
      put('[data-vr="description"]','description');
      /*使用帮助入口已移除，不再回填其槽位，避免每次刷新误报选择器哨兵。 */
      put('[data-vr="github_releases"]','github_releases');
      put('[data-vr="github_releases_desc"]','github_releases_desc');
      put('[data-vr="bilibili_dynamic"]','bilibili_dynamic');
      put('[data-vr="bilibili_dynamic_desc"]','bilibili_dynamic_desc');
      put('[data-vr="settings_hint"]','settings_hint');
      const ok = dl.querySelector('[data-vr-ack]');
      if (ok && ok.textContent !== vr('acknowledge')) ok.textContent = vr('acknowledge');
    }
  }
  function hideNativeVersionReminder() {
    try {
      wallRoots().forEach(function (r) {
        let ts = [];
        try { ts = r.querySelectorAll('.version-reminder-trigger:not(.ib-update-trigger)'); } catch (e) { return; }
        Array.prototype.forEach.call(ts, function (t) {
          t.setAttribute('data-ib-vr-hidden','1');
          t.style.setProperty('display','none','important');
        });
      });
    } catch (e) {}
  }
  function installUpdateUI() {
    /*不再被设置页内部标记一刀切跳过；trigger 建在 body 下，幂等。 */
    try { buildUpdateTrigger(); buildUpdateDialog(); hideNativeVersionReminder(); refreshUpdateUI(); } catch (e) {}
  }
  /* Vue 挂载 / 设置重置后迟到补跑，保证左下角提示始终有机会出现 */
  [500, 1800, 4500].forEach(function (ms) {
    setTimeout(function () { try { buildUpdateTrigger(); buildUpdateDialog(); refreshUpdateUI(); } catch (e) {} }, ms);
  });

  function showWelcome(onDone) {
    if (WEL.el) return;
    injectCss();
    try { injectOverlayCss(); } catch (e) {}
    WEL.ready = false; WEL.gone = false; WEL.timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); WEL.timers.push(id); return id; };
    const clearCarousel = () => { WEL.timers.forEach((id) => clearTimeout(id)); WEL.timers = []; };
    WEL.chosen = WEL.chosen || lang;
// Ibili 的 #ib-root 是 2147483647，比语言页更高：先让位，选完再回来
    try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = 'hidden'; } catch (e) {}
    const wrap = h('div', 'ib-welcome ib-scope');
    const stage = h('div', 'ib-wel-stage');
    const hello = h('div', 'ib-wel-hello', greetings()[0].text);
    stage.appendChild(hello);

    const panel = h('div', 'ib-wel-panel');
    const head = h('div', 'ib-wel-head');
    head.appendChild(h('div', 'ib-wel-title', t('ui_language_welcome_hint')));
    head.appendChild(h('div', 'ib-wel-sub', 'Ibili'));
    panel.appendChild(head);

    const grid = h('div', 'ib-wel-grid');
    LANGS.forEach((l) => {
      const b = h('button', 'ib-langcard');
      b.type = 'button';
      b.setAttribute('data-lang', l.id);
      b.appendChild(h('span', 'n', l.name));
      b.appendChild(h('span', 'h', l.hello));
      b.addEventListener('click', () => {
        WEL.chosen = l.id;
        Array.prototype.forEach.call(grid.children, (c) => c.classList.toggle('ib-sel', c === b));
        setLanguage(l.id, { toast: false });   /* 预览，不刷新；点「继续」才统一刷新 */
        refreshWelcomeText();
      });
      grid.appendChild(b);
    });
    panel.appendChild(grid);

    const foot = h('div', 'ib-wel-foot');
    foot.appendChild(h('div', 'ib-wel-hint', t('ui_language_hint')));
    const go = h('button', 'ib-wel-go', t('ui_continue'));
    go.type = 'button';
    go.disabled = !WEL.chosen;
    go.addEventListener('click', () => {
      if (!WEL.chosen) return;
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setLanguage(WEL.chosen, { toast: false });
      sset('langDone', true);
      markFirstDonatePending();
      WEL.gone = true; clearCarousel();
      setTimeout(() => {
        wrap.remove();
        WEL.el = null;
        try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
        if (onDone) onDone();
/* 首次选完语言也走一次整页刷新，让偏好立刻生效；刷新后不弹欢迎页 */
        try { window.sessionStorage.setItem('ib.reopenLang', WEL.chosen); } catch (e) {}
        setTimeout(() => {
          const firstTarget = null;
          if (typeof window.__IB_ON_LANG_RELOAD__ === 'function') {
            try { window.__IB_ON_LANG_RELOAD__({ id: WEL.chosen, target: firstTarget, welcome: true }); } catch (e) {}
            return;
          }
          if (firstTarget) { try { location.replace(firstTarget); return; } catch (e) {} }
          try { location.reload(); } catch (e) {}
        }, 120);
      }, 700);
    });
    foot.appendChild(go);
    const skipBtn = h('button', 'ib-wel-skip', t('ui_skip'));
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', () => {
      WEL.gone = true; clearCarousel();
      sset('langDone', true);
      try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setTimeout(() => { try { wrap.remove(); } catch (e) {} WEL.el = null; if (onDone) onDone(); }, 260);
    });
    foot.appendChild(skipBtn);
    panel.appendChild(foot);

    wrap.appendChild(stage);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);
    WEL.el = wrap;
    const closeNow = () => {
      if (WEL.gone || !WEL.el || WEL.el !== wrap) return;
      WEL.gone = true; clearCarousel();
      sset('langDone', true);
      try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
      wrap.classList.remove('ib-in'); wrap.classList.add('ib-out');
      setTimeout(() => { try { wrap.remove(); } catch (e) {} if (WEL.el === wrap) WEL.el = null; if (onDone) onDone(); }, 260);
    };
    const finishGreeting = () => {
      if (WEL.ready || WEL.gone || !WEL.el || WEL.el !== wrap) return;
      WEL.ready = true; clearCarousel();
      stage.style.transition = 'opacity .35s ease';
      stage.style.opacity = '0';
      stage.style.pointerEvents = 'none';
      hello.classList.remove('ib-show'); hello.classList.add('ib-panel-hide');
      panel.classList.add('ib-show');
      refreshWelcomeText();
    };
    wrap.addEventListener('click', (ev) => {
      const onBlank = ev.target === wrap || ev.target === stage ||
        (stage && stage.contains && stage.contains(ev.target));
      if (!onBlank) return;
      if (!WEL.ready) { finishGreeting(); return; }   /* 快进 */
    });
    const onEsc = (ev) => {
      if (ev.key !== 'Escape') return;
      if (!WEL.ready) { finishGreeting(); return; }
      closeNow(); document.removeEventListener('keydown', onEsc, true);
    };
    document.addEventListener('keydown', onEsc, true);

    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    later(() => {
      if (WEL.gone || !WEL.el || WEL.el !== wrap) return;
      if (!WEL.ready) { finishGreeting(); later(closeNow, 30000); return; }
      closeNow();
    }, 24000);

// 多语言问候动画（简繁「你好」相同，已去重，不重复出现）
    const list = greetings();
    let i = 0;
    (function step() {
      if (WEL.gone || WEL.ready || !WEL.el) return;
      hello.textContent = list[i % list.length].text;
      hello.classList.remove('ib-panel-hide');
      hello.classList.add('ib-show');
      later(() => {
        if (WEL.gone || WEL.ready || !WEL.el) return;
        hello.classList.remove('ib-show');
        hello.classList.add('ib-panel-hide');
      }, 780);
      i++;
      if (i < list.length) {
        later(step, 900);
      } else {
        later(finishGreeting, 900);
      }
    })();
  }

/* ── 启动 ── */
  function boot() {
    injectCss();
    try { seedBaselineIfFresh(); } catch (e) {}
    setTimeout(() => {
      try {
        const bd = document.body;
        if (!bd) return;
        if (getComputedStyle(bd).display === 'none') bd.style.display = '';
        Array.prototype.forEach.call(document.querySelectorAll('style'), (st) => {
          const css = st.textContent || '';
          if (css.length < 2000 && /\bbody\s*\{[^}]*display:\s*none/i.test(css)) st.remove();
        });
      } catch (e) {}
    }, 3000);
// 语言：首帧先按「上次的选择 / 系统语言」渲染，之后按需弹首次语言页
    const done = !!sget('langDone', false);
    applyHostLang(lang);
    if (done) {
      setTimeout(() => syncBiliLocale(lang, { autoReload: false }), 600);
      (function healNow() {
        const go = () => {
          try {
            const dest = healUrlSeg404();
            if (dest) { try { window.sessionStorage.setItem('ib.reopenLang', lang); } catch (e) {} location.replace(dest); return true; }
          } catch (e) {}
          return false;
        };
        if (go()) return;
        let n = 0;
        const tm = setInterval(() => {
          n++;
          if (go() || n >= 10) clearInterval(tm);
        }, 400);
      })();
      try {
        if (window.sessionStorage.getItem('ib.forceDock')) {
          window.sessionStorage.removeItem('ib.forceDock');
          setTimeout(() => { try { if (typeof window.__IB_REMOUNT__ === 'function') window.__IB_REMOUNT__(); } catch (e) {} }, 1200);
        }
      } catch (e) {}
      setTimeout(() => {
        try {
          if (firstDonateDone()) { takeFirstDonatePending(); return; }
          if (takeFirstDonatePending()) showFirstDonate();
        } catch (e) {}
      }, 1600);
    } else {
      setTimeout(() => {
        if (!sget('langDone', false) && !WEL.el) { showWelcome(); return; }
        if (!sget('welcomeV4', false) && !WEL.el) {
          try { sset('welcomeV4', true); } catch (e) {}
          showWelcome();
        }
      }, 1400);
    }

/* 每次 DOM 变化都要补回注入节点：Vue 切页会重建 main，
       ensureInjected 的 400ms 节流会漏掉，所以这里直接做幂等同步。 */
    const onAnyChange = () => {
      try { trackWindowVisibility(); } catch (e) {}
      /* 4.1.10.3 伽马计划 P3R5 · A 级：不再每次 DOM 变动都同步重跑 injectCss()。
         CSS 注入仍由 boot 末尾 ensureInjected(true) / openSettingsPanel / 2000ms pollTimer 保证；
         切断 bodyMo → injectCss → 写 style/class → 再触发 MO 的自激链。 */
      /* 4.1.10.0 正式版定稿 · 伽马计划 A 级（P4R4 引入，P5 收敛复核）：
         CSS 节点缺失时才注入（幂等检查），切断「DOM 变动 → 全量注入 → 再触发 MO」自激链。
         P3R5 删掉同步注入后，人为删节点只能等 400ms 节流兜底；此处补回廉价检查，
         删节点自愈实测 147/152ms（对照 BASE 154/160ms），且不恢复自激链。 */
      try {
        const __need = !styleEl || !styleEl.isConnected || !shadowStyleEl || !shadowStyleEl.isConnected;
        if (__need) injectCss();
      } catch (e) {}
      try { syncIbGlassVars(); } catch (e) {}
      try { ensureInjected(); } catch (e) {}
      const win = findWin();
      if (!win) return;
      const ul = findMenuList(win);
      if (ul) { try { injectMenuItems(win, ul); } catch (e) {} }
      try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
        try { syncNativeMerge(); } catch (e) {}
      try { applyNativeI18n(); } catch (e) {}
      try { scheduleGlobalI18n(); } catch (e) {}
    };
    const bodyMo = new MutationObserver(onAnyChange);
    bodyMo.observe(document.body, { childList: true, subtree: true,
      attributes: true, attributeFilter: ['style', 'class'] });
    let shadowMo = null;
    const attachShadowObserver = () => {
      const r = ibRoot();
      if (!r || (shadowMo && shadowMo.__root === r)) return;
      if (shadowMo) { try { shadowMo.disconnect(); } catch (e) {} }
      shadowMo = new MutationObserver(onAnyChange);
      shadowMo.__root = r;
      try { shadowMo.observe(r, { childList: true, subtree: true,
        attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
    };
    attachShadowObserver();
/* 容器可能晚挂载，轮询接管。 */
    let poll = 0;
    const pollTimer = setInterval(() => {
      poll++;
      attachShadowObserver();
      onAnyChange();
      if (poll > 300) clearInterval(pollTimer);
    }, 2000);
    ensureInjected(true);
    try { applyGlobalI18n(); } catch (e) {}

/* 刚切完语言刷新回来：自动把设置窗口恢复到语言那一组 */
    try {
      const reopenLang = window.sessionStorage.getItem('ib.reopenLang');
      if (reopenLang) {
        window.sessionStorage.removeItem('ib.reopenLang');
        setTimeout(openSettingsAtLanguage, 900);
      }
    } catch (e) {}

    try {
      const E = window.__IB_ENGINEER__;
      const REG = [];
      if (typeof GM_registerMenuCommand === 'function') REG.push(['sync', GM_registerMenuCommand]);
      try {
        const GMO = (typeof GM !== 'undefined' && GM) ? GM : (window.GM || null);
        if (GMO && typeof GMO.registerMenuCommand === 'function')
          REG.push(['modern', GMO.registerMenuCommand.bind(GMO)]);
      } catch (e) {}
      const ITEMS = [
        ['eng_menu_all',      () => E.check('all')],
        ['eng_menu_touch',    () => E.check('touch')],
        ['eng_menu_autoplay', () => E.check('autoplay')],
        ['eng_menu_refresh',  () => E.check('refresh')],
        ['eng_menu_volume',   () => E.check('volume')],
        ['eng_menu_bg',       () => E.check('bg')],
        ['eng_menu_login',    () => E.check('login')],
        ['eng_menu_i18n',     () => E.check('i18n')],
        ['eng_menu_dock',     () => E.forceDock()],
        ['eng_menu_reset',    () => E.factoryReset()],
        ['eng_menu_export',   () => E.exportSettings()],
        ['eng_menu_import',   () => E.importSettings()],
        ['eng_menu_settings', () => openSettingsPanel()],
        ['eng_menu_lang',     () => showWelcome()],
        ['eng_menu_help',     () => { try { window.open(
          'https://space.bilibili.com/589758859', '_blank'); } catch (e) {} },
                              'Ibili · 帮助与反馈']
      ];
      const diag = { sync: 0, modern: 0, items: ITEMS.length, fallback: true,
        engines: REG.map(x => x[0]) };
      const early = window.__IB_MENU_EARLY__ || { count: 0 };
      if (early.count > 0) {
        diag[early.engine] = early.count;
        diag.items = early.items || ITEMS.length;
        diag.engines = [early.engine];
        diag.early = early.count;
      }
      diag.legacyBootRegistration = 'removed';
      diag.syncRegistered = early.count;
      window.__IB_MENU_REG__ = diag;
      if (window.__IB_BOOT__) window.__IB_BOOT__.menu = diag;
      try { LOG('Menu', '工程菜单注册 · 同步=' + diag.sync + ' 现代=' + diag.modern +
        ' 页内保底=设置→工程'); } catch (e) {}
    } catch (e) {}
  }

/* 主题真值源守护只启一次 */
  try { setTimeout(function () { themeSourceGuard(); }, 900); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

// 暴露少量接口给调试 / 其它脚本
  window.__IB_UI_API__ = {
    t: t,
    setLanguage: setLanguage,
    open: openSettingsPanel,
    showWelcome: showWelcome,
    showFirstDonate: showFirstDonate,
    openSettingsAtLanguage: openSettingsAtLanguage,
    showEngineer: () => { try { return showEngineerPanel('all', true); } catch (e) { return null; } },
    replayWelcome: () => { try { sset('welcomeV4', false); } catch (e) {} showWelcome(); },
    engineer: () => window.__IB_ENGINEER__,
    alignSettings: () => { const w = findWin(); return w ? alignSettingsWidth(w, settingsContent(w), true) : null; },
    bindIsland: bindIslandPreview,
    firstDonateDone: firstDonateDone,
    markFirstDonateDone: markFirstDonateDone,
    markFirstDonatePending: markFirstDonatePending,
    takeFirstDonatePending: takeFirstDonatePending,
    lang: () => lang,
    applyBaseline: applyBaseline,
    seedBaseline: () => { try { return seedBaselineIfFresh(); } catch (e) { return { seeded: false, error: e.message }; } },
    xhrBridge: () => ({ xhr: XHR_BRIDGE, fetch: FETCH_BRIDGE, forcedFetch: true }),
    routeHeal: () => { try { return healHistoryRoute('manual'); } catch (e) { return { error: e.message }; } },
    shadowCss: () => { try {
      const roots = [];
      document.querySelectorAll('*').forEach(e => { if (e.shadowRoot) roots.push(e.shadowRoot); });
      const fn = window.__IB_INJECT_PAGE_CSS__;
      let injected = null, withStyle = 0;
      if (typeof fn === 'function') injected = fn(true);
      roots.forEach(r => { try {
        const st = r.getElementById ? r.getElementById('ib-page-css-sh') : r.querySelector('#ib-page-css-sh');
        if (st && st.isConnected) withStyle++;
      } catch (e) {} });
      return { available: typeof fn === 'function', injected: injected,
        roots: roots.length, withStyle: withStyle };
    } catch (e) { return { error: e.message }; } },
    wallpaperViewport: () => { try {
      const r = syncHomeWallpaperToRoot();
      injectViewportPatch();
      try { syncScrollGear(); markTopSearch(); } catch (e) {}
      return Object.assign({}, r, { wallpaper: {
        pinned: WALL_STATE.pinned, wraps: WALL_STATE.wraps,
        scans: WALL_STATE.scans, resizes: WALL_STATE.resizes,
        observed: WALL_STATE.observed, vh: WALL_STATE.vh || window.innerHeight || 0,
        vhVar: lastVh, legacyLvhRule: false,
        tiles: WALL_STATE.tiles, content: WALL_STATE.content,
        srcSyncs: WALL_STATE.srcSyncs,
        polls: WALL_STATE.polls, pollTriggers: WALL_STATE.pollTriggers },
        gear: { p: GEAR_STATE.p, hits: GEAR_STATE.hits,
          topSearch: GEAR_STATE.topSearch, dockFocus: GEAR_STATE.dockFocus,
          darkMirror: document.documentElement.classList.contains('ib-dark'),
          theme: GEAR_STATE.theme, switchesHidden: GEAR_STATE.switchesHidden } });
    } catch (e) { return { applied: false, error: e.message }; } },
    viewportState: () => { try { return viewportState(); } catch (e) { return { error: e.message }; } },
    scrollGear: () => { try { syncThemeGuard(); syncDarkMirror(); syncScrollGear(); markTopSearch();
       return { p: GEAR_STATE.p, hits: GEAR_STATE.hits,
         topSearch: GEAR_STATE.topSearch, dockFocus: GEAR_STATE.dockFocus,
         darkClicks: GEAR_STATE.darkClicks, darkFallback: GEAR_STATE.darkFallback,
         darkMirror: document.documentElement.classList.contains('ib-dark'),
         logoNodes: GEAR_STATE.logoNodes, theme: GEAR_STATE.theme,
         themeSyncs: GEAR_STATE.themeSyncs, switchForces: GEAR_STATE.switchForces,
         switchesHidden: GEAR_STATE.switchesHidden,
         frameSyncs: GEAR_STATE.frameSyncs, framesSeen: GEAR_STATE.framesSeen };
     } catch (e) { return { error: e.message }; } },
    logoZone: (on) => {
      if (typeof on === 'boolean') logoSetEnabled(on);
      const st = window.__IB_LOGO_ZONE__ || {};
      return { enabled: logoZoneEnabled(), installed: !!st.installed,
        ui: st.ui || 'fallback', channels: LOGO_CHANNELS.length,
        clicks: st.clicks || 0, dbls: st.dbls || 0,
        panelOpen: !!st.panelOpen, covered: st.covered || 0,
        hidden: st.hidden || 0, positions: st.positions || 0, last: st.last || null };
    },
    deviceCheck() {
      const roots = [document];
      try { document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); }); } catch (e) {}
      const count = sel => roots.reduce((n, r) => {
        try { return n + r.querySelectorAll(sel).length; } catch (e) { return n; }
      }, 0);
      const out = { version: ENG_VERSION, lang: lang, shadowRoots: roots.length - 1 };
      try { out.injectedX = count('.ib-native-x--injected'); } catch (e) {}
      try { out.nativeX = count('.ib-native-x'); } catch (e) {}
      try { out.plusButtons = count('.ib-blk'); } catch (e) {}
      try { const b = this.xhrBridge(); out.fetchPatched = !!(b.fetch && b.fetch.patched);
            out.forcedFetch = !!b.forcedFetch; } catch (e) { out.xhrError = e.message; }
      try { const api = IB(); const c = api && api.cfg ? api.cfg() : null;
            if (c) { out.learnMode = !!c.learnMode; out.showBlockButtons = !!c.showBlockButtons;
                     out.blockedUps = (c.blockedUps || []).length; } } catch (e) {}
      try { out.baselineKeys = Object.keys(IB_DEFAULTS).length; } catch (e) {}
      try {
        const nx = window.__IB_NATIVE_X_STATE__;
        if (nx) out.nativeX = { clicks: nx.clicks, menuHit: nx.menuHit,
          dialogEnter: nx.dialogEnter, reported: nx.reported,
          degraded: nx.degraded, last: nx.last };
      } catch (e) {}
      try {
        const f = window.__IB_FETCH_BRIDGE__;
        if (f) out.fetch = { patched: f.patched, keepOrigin: f.keepOrigin,
          wwwRetry: f.wwwRetry, rewrites: f.rewrites };
      } catch (e) {}
      try {
        const z = window.__IB_LOGO_ZONE__;
        if (z) out.logoZone = { enabled: logoZoneEnabled(), installed: z.installed,
          ui: z.ui, channels: LOGO_CHANNELS.length, clicks: z.clicks,
          dbls: z.dbls, panelOpen: z.panelOpen, hidden: z.hidden };
      } catch (e) {}
      try {
        const w = window.__IB_WALL_STATE__;
        if (w) out.wallpaper = { pinned: w.pinned, wraps: w.wraps,
          resizes: w.resizes, observed: w.observed, vh: window.innerHeight || 0 };
      } catch (e) {}
      try {
        const g = window.__IB_GEAR__;
        if (g) out.gear = { p: g.p, hits: g.hits, topSearch: g.topSearch,
          dockFocus: g.dockFocus, darkMirror: document.documentElement.classList.contains('ib-dark'),
          logoNodes: g.logoNodes, darkFallback: g.darkFallback,
          theme: g.theme, switchesHidden: g.switchesHidden };
      } catch (e) {}
      return out;
    },

    baseline: () => IB_DEFAULTS,
    baseLang: BASE_LANG,
    syncGlass: syncIbGlassVars,
    searchPageMode() {
      const st = spmSettings();
      return { available: !!st,
        useSearchPageModeOnHomePage: !!(st && st.useSearchPageModeOnHomePage),
        searchPageModeWallpaperFixed: !!(st && st.searchPageModeWallpaperFixed),
        searchPageShowLogo: !!(st && st.searchPageShowLogo),
        searchPageDarkenOnSearchFocus: !!(st && st.searchPageDarkenOnSearchFocus),
        searchPageBlurredOnSearchFocus: !!(st && st.searchPageBlurredOnSearchFocus),
        injected: !!(findWin() && settingsContent(findWin()).querySelector('[data-ib-searchmode]')) };
    },
    setSearchPageMode(on) { return spmWrite('useSearchPageModeOnHomePage', !!on); },
    injectSearchPageMode: injectSearchPageMode,
    lastRenderError() { return { error: UI.lastRenderErr || '',
      bodyChildren: UI.body ? UI.body.childNodes.length : -1,
      bodyConnected: !!(UI.body && UI.body.isConnected),
      hostHidden: !!(UI.host && UI.host.classList.contains('ib-hidden')),
      activeCat: activeCat }; },
    session() {
      let win = null; try { win = findWin(); } catch (e) {}
      const c = win ? settingsContent(win) : null;
      const m = c ? nativeMain(c) : null;
      return { activeCat: activeCat, winVisible: UI.winVisible,
        catOn: !!(win && win.classList.contains('ib-cat-on')),
        dataCat: win ? win.getAttribute('data-ib-cat') : null,
        contentOn: !!(c && c.classList.contains('ib-cat-on')),
        mainInline: m ? m.style.getPropertyValue('display') : null,
        mainMarked: !!(m && m.hasAttribute('data-ib-cat-hidden')),
        hostHidden: !!(UI.host && UI.host.classList.contains('ib-hidden')) };
    },
    resetSession() { try { return trackWindowVisibility(); } catch (e) { return null; } },
    biliRedirectFor: biliRedirectFor,
    alignBiliUrl: alignBiliUrl,
    urlSegHealTarget: urlSegHealTarget,
    healUrlSeg404: healUrlSeg404,
    siteT: siteT,
    applyGlobalI18n: applyGlobalI18n,
    auditI18n: () => window.__IB_I18N_AUDIT__()
  };
})();

} catch (e) {
  try { console.error("[Ibili] 设置界面 初始化失败", e); } catch (_) {}
}


/* Ibili · by Xi/ElioXBlaze · GPL-3.0 */


