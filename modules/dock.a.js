

/* ═══════════════════════════════════════════════════════════════════════════
   4.2.3.10 · 右侧 Dock 自动隐藏半边（页面规则版）
   ─────────────────────────────────────────────────────────────────────────────
   设置 › 界面反馈（第一张卡）›「Dock 栏 · 自动半隐」两个互斥开关：
     dockHalfHideGlobal  全局：含首页在内所有页面都半隐
     dockHalfHideSmart   智能（默认开）：除首页外全部页面半隐，首页完整显示
   互斥由设置界面保证（开 A 自动关 B；关 A 不自动开 B），模块内再做一次兜底。

   本轮按用户要求把「智能」从「抽样判断遮挡」改成「页面预设：首页除外全隐」：
   不再逐帧/滚动抽样，apply() 只读一次 location.pathname，零 elementsFromPoint、
   零轮询、零 MutationObserver、连 scroll 监听都不需要。probe() 保留为诊断接口。

   视觉仍完全复用站点原生 half-hide（--un-translate-x:50%），不碰 Vue settings ref、
   不覆盖 class，只加 data 属性 + 注入 CSS；过渡走 --ib-duration-moderate。
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var W = window, D = document;
  var DOCK_SEL = '.dock-content.right, .dock-content.left';
  var CSS_ID = 'ib-dock-half-css';
  var CSS_TEXT = [
    '.dock-content[data-ib-half="1"] {',
    '  transition-property: opacity, transform!important;',
    '  transition-duration: var(--ib-duration-moderate, .32s)!important;',
    '  transition-timing-function: cubic-bezier(.2,.9,.3,1.1)!important; }',
    '.dock-content.right[data-ib-half="1"] { --un-translate-x: 50%!important; }',
    '.dock-content.left[data-ib-half="1"]  { --un-translate-x: -50%!important; }',
    '.dock-content[data-ib-half="1"]:hover,',
    '.dock-wrap:hover .dock-content[data-ib-half="1"],',
    '.dock-content[data-ib-half="1"].hover,',
    '.dock-content[data-ib-half="1"][data-ib-peek="1"] {',
    '  --un-translate-x: 0%!important; }'
  ].join('\n');

  function isHome() {
    try {
      var p = String(W.location.pathname || '/');
      if (p === '/' || p === '/index.html' || p === '/index.htm') return true;
      if (/^\/\?/.test(p)) return true;
      if (/^\/(#\/?)?$/.test(p)) return true;
    } catch (e) {}
    return false;
  }
  /* 页面预设：首页例外，其余全部半隐（视频播放页、动态、空间、搜索…都在内）。
     以后要加例外，往 PRESETS 前面插一条 hide:false 即可。 */
  var PRESETS = [
    { id: 'home', name: '首页 · 保持完整显示', hide: false,
      match: function () { return isHome(); } },
    { id: 'all-other', name: '除首页外全部页面（含视频播放页）· 自动半隐', hide: true,
      match: function () { return true; } }
  ];
  function routeHide() {
    for (var i = 0; i < PRESETS.length; i++) {
      try { if (PRESETS[i].match()) return PRESETS[i]; } catch (e) {}
    }
    return PRESETS[PRESETS.length - 1];
  }
  var TEXT_SEL = [
    '.bili-video-card__info--tit', '.bili-video-card__title',
    '.video-page-card__title', '.video-page-card__info',
    '[class*="video-page-card"] [class*="title"]',
    '[class*="recommend-list"] [class*="title"]', '[class*="card"] [class*="tit"]',
    '.video-card__title', '[class*="video-title"]', '[class*="video-name"]',
    'h1', 'h2', 'h3'
  ].join(',');
  var SKIP_SEL = [
    '#ib', '#bewlybewly', '.dock-wrap', '.dock-content', '.dock-edge',
    '.ib-dock', '.ib-fab', '.ib-panel', '.ib-mask', '.ib-stage',
    '#settings-window', '.settings-content', '[class*="gesture-"]'
  ].join(',');

  var state = { hidden: false, preset: '', probes: 0, samples: 0,
                applies: 0, peeks: 0, last: null, installed: 0 };
  var cachedRoots = null, busy = false, resizeT = 0, peekT = 0;

  function roots() {
    var out = [D];
    try {
      var all = D.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        if (all[i].shadowRoot && out.indexOf(all[i].shadowRoot) < 0) out.push(all[i].shadowRoot);
      }
    } catch (e) {}
    return out;
  }
  function getRoots(refresh) {
    if (!cachedRoots || refresh) cachedRoots = roots();
    return cachedRoots;
  }
  function eachDock(fn, refresh) {
    var rs = getRoots(refresh), n = 0;
    for (var i = 0; i < rs.length; i++) {
      var list = [];
      try { list = rs[i].querySelectorAll(DOCK_SEL); } catch (e) { continue; }
      for (var j = 0; j < list.length; j++) { try { fn(list[j]); n++; } catch (e) {} }
    }
    return n;
  }
  function getDock() {
    var found = null;
    eachDock(function (d) { if (!found) found = d; });
    if (!found) { found = null; eachDock(function (d) { if (!found) found = d; }, true); }
    return found;
  }
  function installCss() {
    var rs = getRoots(false), n = 0;
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      try {
        var st = (r.getElementById && r.getElementById(CSS_ID)) ||
                 (r.querySelector && r.querySelector('#' + CSS_ID));
        if (st) continue;
        st = D.createElement('style');
        st.id = CSS_ID;
        st.setAttribute('data-ib-dock-half', '1');
        st.textContent = CSS_TEXT;
        (r.head || r).appendChild(st);
        n++;
      } catch (e) {}
    }
    state.installed += n;
    return n;
  }
  function cfg(k, def) {
    try {
      var a = W.__IB_SUITE__;
      if (a && typeof a.get === 'function') { var v = a.get(k); return v == null ? def : !!v; }
    } catch (e) {}
    return def;
  }
  function nativeSettings() {
    try { var v = W.__IB_SETTINGS__ && W.__IB_SETTINGS__.value; return v || {}; } catch (e) { return {}; }
  }
  function setHalf(dock, want) {
    try {
      if (want) dock.setAttribute('data-ib-half', '1');
      else { dock.removeAttribute('data-ib-half'); dock.removeAttribute('data-ib-peek'); }
    } catch (e) {}
  }
  function apply() {
    state.applies++;
    var g = cfg('dockHalfHideGlobal', false);
    var smart = cfg('dockHalfHideSmart', true);
    /* 兜底：互斥由设置界面保证，这里防旧配置 / 导入文件同时为 true —— 全局优先 */
    if (g && smart) smart = false;
    var ns = nativeSettings();
    if (ns.autoHideDock || ns.halfHideDock) {
      eachDock(function (d) { setHalf(d, false); });
      state.hidden = false; state.preset = 'native';
      return false;
    }
    installCss();
    var dock = getDock();
    if (!dock) { state.hidden = false; state.preset = ''; return false; }
    if (!g && !smart) {
      eachDock(function (d) { setHalf(d, false); });
      state.hidden = false; state.preset = '';
      return false;
    }
    var rule = routeHide();
    var want = g ? true : !!rule.hide;   /* 全局含首页；智能走页面规则（首页除外） */
    eachDock(function (d) { setHalf(d, want); });
    state.hidden = want; state.preset = g ? 'global' : rule.id;
    state.last = { at: Date.now(), want: want, preset: state.preset,
                   home: isHome(), url: String(W.location.pathname || '') };
    return want;
  }
  function schedule() {
    if (busy) return;
    busy = true;
    var run = function () { busy = false; try { apply(); } catch (e) {} };
    try { (W.requestAnimationFrame || function (f) { setTimeout(f, 16); })(run); }
    catch (e) { busy = false; }
  }
  /* 保留 probe 作为手动诊断接口；apply() 不再调用，日常零抽样。 */
  function probe(dock) {
    if (!dock) return false;
    var r;
    try { r = dock.getBoundingClientRect && dock.getBoundingClientRect(); } catch (e) { return false; }
    if (!r || !r.width || !r.height) return false;
    var half = r.width * 0.5;
    var halfOn = dock.getAttribute && dock.getAttribute('data-ib-half') === '1';
    try { if (!halfOn && dock.classList && dock.classList.contains('half-hide')) halfOn = true; } catch (e) {}
    var fullLeft = halfOn ? (r.left - half) : r.left;
    var x = fullLeft + r.width * 0.25;
    var vw = W.innerWidth || 1024, vh = W.innerHeight || 768;
    if (x < 1 || x > vw - 1) return false;
    var ys = [0.2, 0.5, 0.8], hit = false;
    for (var i = 0; i < ys.length && !hit; i++) {
      var y = r.top + r.height * ys[i];
      if (y < 1 || y > vh - 1) continue;
      var list = null;
      try {
        list = D.elementsFromPoint ? D.elementsFromPoint(x, y) :
               (D.elementFromPoint ? [D.elementFromPoint(x, y)] : null);
      } catch (e) { list = null; }
      if (!list || !list.length) continue;
      state.samples++;
      for (var j = 0; j < list.length && j < 8; j++) {
        var el = list[j];
        if (!el || !el.closest) continue;
        try { if (el.closest(SKIP_SEL)) continue; } catch (e) {}
        try { if (el.closest(TEXT_SEL)) hit = true; } catch (e) {}
        break;
      }
    }
    state.probes++;
    return hit;
  }
  function bindEvents() {
    /* 常驻只有路由 / 显隐 / 触屏；页面规则不随滚动变化，无需 scroll 监听 */
    ['popstate', 'hashchange', 'pageshow', 'visibilitychange'].forEach(function (t) {
      try { W.addEventListener(t, schedule, { passive: true }); } catch (e) {}
    });
    ['pushState', 'replaceState'].forEach(function (k) {
      try {
        var h = W.history && W.history[k];
        if (!h || h.__ibDockHalfWrapped) return;
        var wrapped = function () { var r = h.apply(this, arguments); try { schedule(); } catch (e) {} return r; };
        wrapped.__ibDockHalfWrapped = true;
        W.history[k] = wrapped;
      } catch (e) {}
    });
    /* resize 只补注入可能随 shadow root 重建丢掉的 CSS，不做任何命中测试 */
    try {
      W.addEventListener('resize', function () {
        if (resizeT) clearTimeout(resizeT);
        resizeT = setTimeout(function () {
          resizeT = 0;
          try { getRoots(true); installCss(); } catch (e) {}
        }, 180);
      }, { passive: true });
    } catch (e) {}
    /* 触屏：点 Dock 任意部位滑回；不阻止默认，图标功能照常触发 */
    try {
      D.addEventListener('pointerdown', function (ev) {
        var path = (ev.composedPath && ev.composedPath()) || [];
        var dock = null;
        for (var i = 0; i < path.length; i++) {
          var n = path[i];
          if (!n || n.nodeType !== 1 || !n.closest) continue;
          try { var c = n.closest('.dock-content'); if (c) { dock = c; break; } } catch (e) {}
        }
        if (!dock) return;
        try {
          dock.setAttribute('data-ib-peek', '1');
          state.peeks++;
          if (peekT) clearTimeout(peekT);
          peekT = setTimeout(function () {
            peekT = 0;
            try { dock.removeAttribute('data-ib-peek'); } catch (e) {}
          }, 2600);
        } catch (e) {}
      }, { capture: true, passive: true });
    } catch (e) {}
  }
  try {
    W.__IB_DOCK_HALF__ = {
      apply: apply, schedule: schedule, probe: probe, presets: PRESETS,
      isHome: isHome, state: state, css: CSS_TEXT, version: '4.4.0.0'
    };
    
  } catch (e) {}
  bindEvents();
  [350, 1100, 2400, 5000, 10000].forEach(function (ms) {
    try { setTimeout(schedule, ms); } catch (e) {}
  });
})();