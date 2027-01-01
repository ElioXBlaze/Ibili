    /* 全屏 / 网页全屏时不让按钮压在画面上：用 hidden 属性而非 inline 样式，
       不会被皮肤清理擦掉，也不参与皮肤。 */
    try {
      var _fs = isFullViewLayout();
      each('.ib-card-actions', function (b) {
        try { if (_fs) b.setAttribute('hidden', ''); else b.removeAttribute('hidden'); } catch (e) {}
      });
    } catch (e) {}
    diag.orphanHidden = (diag.orphanHidden || 0);
  }

  function isFullViewLayout() {
    try {
      if (D.fullscreenElement || D.webkitFullscreenElement) return true;
      var _h = D.documentElement, _b = D.body,
          _ds = (_h.getAttribute && _h.getAttribute("data-screen")) || "";
      if (_ds === "full" || _ds === "web" || (_h.classList && _h.classList.contains("player-fullscreen")) ||
          (_b && _b.classList && _b.classList.contains("player-fullscreen"))) return true;
      if (D.querySelector(".bpx-player-container[data-screen=\"full\"], .bpx-player-container[data-screen=\"web\"], "
        + ".bpx-player-container.is-fullscreen, #bilib-player.full-screen, [class*=\"player-full-win\"], "
        + "[class*=\"web-fullscreen\"], .squirtle-video-pagefullscreen.bpx-state-entered, "
        + ".squirtle-video-fullscreen.bpx-state-entered, .bilib-player-video-web-fullscreen.bpx-state-entered, "
        + ".bpx-player-ctrl-web.bpx-state-entered")) return true;
      var _box = D.querySelector("#playerWrap, #bilib-player, .bpx-player-container, #player_module");
      if (_box && _box.getBoundingClientRect) {
        var _r = _box.getBoundingClientRect();
        return _r.width >= W.innerWidth * 0.98 && _r.height >= W.innerHeight * 0.96;
      }
    } catch (e) {}
    return false;
  }

  var LOGO_UNHIDE_SEL_P2F = '#ib-logo-btn, [data-ib-logo-instance], img[alt="Ibili"]';
  function unhideOneLayout(el) {
    if (!el || !el.setAttribute) return false;  if (!W.__IB_FS_LOGO_HOOK__) { W.__IB_FS_LOGO_HOOK__ = 1; try { ['fullscreenchange', 'webkitfullscreenchange', 'orientationchange', 'resize'].forEach(function (t) { D.addEventListener(t, function () { setTimeout(restoreTopLogoLayout, 60); }, true); }); } catch (e) {} } var _fs = isFullViewLayout(); if (_fs) { try { el.style.setProperty('display', 'none', 'important'); el.style.setProperty('visibility', 'hidden', 'important'); el.style.setProperty('opacity', '0', 'important'); el.style.setProperty('pointer-events', 'none', 'important'); } catch (e) {} return false; }
    try {
      if (el.closest && el.closest('[class*="home-entry-arrow"]')) return false;
      if (el.closest && el.closest('[data-ib-about-logo]')) return false;
      var rc = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rc && rc.width > 480) return false;
      ['data-ib-dup','aria-hidden','tabindex'].forEach(function (a) {
        try { el.removeAttribute(a); } catch (e) {} });
      force(el, [['visibility', 'visible'], ['opacity', '1'],
        ['display', 'inline-flex'], ['pointer-events', 'auto']]);
      return true;
    } catch (e) { return false; }
  }
  function restoreTopLogoLayout() {
    var n = 0;
    each(LOGO_UNHIDE_SEL_P2F, function (el) { if (unhideOneLayout(el)) n++; });
    diag.logoRestored = (diag.logoRestored || 0) + n;
  }

    function guardCardClicksLayout() {
    /*整体停用。旧版在 document capture 阶段对 .ib-card-actions > button
       调 ev.preventDefault()，B 站依赖默认行为触发的「更多」菜单直接被掐掉。 */
    return;
  }


  function isSideLayoutLayout(card) {
    try {
      if (/\/video\//.test(location.pathname)) return true;
      if (card.closest('.recommend-list, .recommend-list-container, ' +
                       '[class*="recommend-list"], #reco_list, ' +
                       '.video-page-card, .video-page-card-small, ' +
                       '[class*="video-page-card"], [class*="next-play"], ' +
                       '.watch-later, [class*="right-side"]')) return true;
    } catch (e) {}
    return false;
  }
    function applyBoxLayoutLayout(card, box) {
    /*撤掉整套硬写布局。旧版 side 模式给封面写 margin-left:24px，
       配合预览 video 的 100%!important 宽高，把画面推出卡片、盖住标题文字；
       盒子自己还绝对定位 + z-index:2147483000。现在只保留「全屏时隐藏」这一条，
       其余全部交给 B 站原生布局。 */
    if (!card || !box) return;
    if (isFullViewLayout()) {
      try { box.style.setProperty('display', 'none', 'important'); } catch (e) {}
      return;
    }
    try { box.style.removeProperty('display'); } catch (e) {}
  }

  function watchCardsLayout() {
    /*奥密克戎 P0-01：这两个变量全文零声明，所在 IIFE 是 use strict，
       原实现在 MutationObserver 回调首行即抛 ReferenceError（真跑 8s / 67 次），
       fixRealCardsLayout() 永远走不到。补声明后 A/B 实测 67 → 0。 */
    var __layoutMoBusy = false, __layoutMoAt = 0;
    roots().forEach(function (r) {
      if (r.__ibiliCardMoLayout) return;
      r.__ibiliCardMoLayout = true;
      var target = (r === D) ? (D.documentElement || D.body) : r;
      if (!target) return;
      try {
        var mo = new MutationObserver(function (recs) {
          if (__layoutMoBusy) return;
          var hit = false;
          for (var i = 0; i < recs.length && !hit; i++) {
            var add = recs[i].addedNodes;
            for (var j = 0; j < add.length; j++) {
              var n = add[j];
              if (!n || n.nodeType !== 1) continue;
              try {
                if ((n.matches && n.matches(CARD_SEL_P2F)) ||
                    (n.querySelector && n.querySelector(CARD_SEL_P2F)) ||
                    (n.querySelector && n.querySelector(BTN_SEL_P2F))) { hit = true; break; }
              } catch (e) {}
            }
          }
          if (!hit) return;
          var now = Date.now();
          if (now - __layoutMoAt < 50) return;
          __layoutMoAt = now; __layoutMoBusy = true;
          try { fixRealCardsLayout(); } catch (e) {}
          setTimeout(function () {
            __layoutMoBusy = false;
            try { fixRealCardsLayout(); } catch (e) {}
          }, 110);
        });
        mo.observe(target, { childList: true, subtree: true });
        diag.cardMo = (diag.cardMo || 0) + 1;
      } catch (e) {}
    });
  }

    function installCardFeedbackLayout() {
    /*停用。ib-pressed 依赖 installHudCss 里写死的
       background:var(--ib-theme-color)!important / color:#fff，脱离原生皮肤。 */
    return;
  }


  function cleanOverlaysLayout() {
/* 整页发灰：旧遮罩 / 面板本来就该隐藏，任何页面状态都清一遍 */
    each('.ib-mask, .ib-panel, .ib-ratepop, [class*="gesture-mask"]',
      function (n) {
        force(n, [['display', 'none'], ['opacity', '0'],
                 ['pointer-events', 'none']]);
      });
/* 不在手势中的竖条：连默认 80% 文本也别留 */
    each('.ib-tv-level:not(.on) .ib-tv-pct', function (n) {
      try { if (n.textContent) n.textContent = ''; } catch (e) {}
    });
  }

  function tick() {
    try {
      installHudCss(); normalizePctText();
      killEngineer(); installGlassCss(); bindNavCollapse();
      shiftContent(); hideHeaderSearch(); addSearchTop();
      fixRealCardsLayout(); cleanOverlaysLayout();
      restoreTopLogoLayout(); guardCardClicksLayout();
      watchCardsLayout(); installCardFeedbackLayout();
      try {
        var settingsMod = W.__IB_SETTINGS_INTERNAL__;
        if (settingsMod) { settingsMod.render(); }
      } catch (e) {}
/* 收尾再压一次，避免观察器写回按钮。 */
      setTimeout(function () {
        try { fixRealCardsLayout(); restoreTopLogoLayout(); } catch (e) {}
      }, 160);
    } catch (e) {}
  }

  if (D.readyState === 'loading') {
    try { D.addEventListener('DOMContentLoaded', tick, { once: true }); } catch (e) {}
  }
  setTimeout(tick, 160);
  [400, 900, 2200, 5000].forEach(function (ms) { setTimeout(tick, ms); });
  var polls = 0;
  var poll = setInterval(function () {
    if (++polls > 12) { clearInterval(poll); return; }
    tick();
  }, 1800);
/* 一级岛点击其它项时退出搜索页，恢复正常内容 */
  D.addEventListener('click', function (ev) {
    try {
/* 全量索引巡检会依次点遍所有一级，这期间绝不能把搜索页收起来 */
      if (W.__IB_INDEX_RUNNING__) return;
      var path = (ev.composedPath && ev.composedPath()) || [];
      var isFind = false, otherTop = null;
      for (var pi = 0; pi < path.length; pi++) {
        var pn = path[pi];
        if (!pn || !pn.getAttribute) continue;
        if (pn.getAttribute('data-ib-find') === '1') isFind = true;
        var tv = pn.getAttribute('data-ib-tree-top');
        if (tv && !otherTop) otherTop = pn;
      }
      if (!isFind && !otherTop) {
        try {
          var c = ev.target && ev.target.closest && ev.target.closest('li[data-ib-tree-top]');
          if (c) otherTop = c;
          var f = ev.target && ev.target.closest && ev.target.closest('[data-ib-find="1"]');
          if (f) isFind = true;
        } catch (e) {}
      }
      if (isFind) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        openSearchPage();
        return;
      }
      if (!otherTop) return;
      var w = win(); if (!w) return;
      var page = w.querySelector('#ib-search-page');
      if (page) force(page, [['display', 'none'], ['visibility', 'hidden']]);
      each('.ib-host', function (h) { try { h.style.removeProperty('display'); } catch (e) {} });
      each('.settings-content > main', function (m) { try { m.style.removeProperty('display'); } catch (e) {} });
      each('.ib-tree-bar', function (b) { try { b.style.removeProperty('display'); } catch (e) {} });
    } catch (e) {}
  }, true);
  
  try {
    setInterval(function () {
      if (D.hidden) return;
      try {
        restoreTopLogoLayout(); guardCardClicksLayout();
        fixRealCardsLayout(); watchCardsLayout(); installCardFeedbackLayout();
      } catch (e) {}
      /* 4.1.10.1 伽马计划 P1R5 · A 级：1100ms 永久布局巡检降为 2500ms。
         四轮反事实与方差复测：真稳态 rect/setAttr/gcs 减半；MO 正常时补位行为不变。 */
    }, 2500);
  } catch (e) {}
})();

/*Dock 防御层：图标去重（旧补丁 svg 与新版图标并存）+ 缺失重挂载。 */
(function () {
  var W = window, D = document;
  function roots() {
    var rs = [D];
    try { D.querySelectorAll('*').forEach(function (el) { if (el.shadowRoot) rs.push(el.shadowRoot); }); } catch (e) {}
    return rs;
  }
  function dedupe() {
    var rs = roots();
    for (var k = 0; k < rs.length; k++) {
      var r = rs[k], nodes;
      try { nodes = r.querySelectorAll('[data-ib-btn],[class*="dock-item"],[class*="dock-btn"]'); } catch (e) { continue; }
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], svgs, icos;
        try { svgs = n.querySelectorAll('svg'); icos = n.querySelectorAll('[class*="i-mingcute"],[class*="i-tabler"],[i-mingcute],[i-tabler]'); } catch (e) { continue; }
        if (svgs.length && icos.length) {
          for (var j = 0; j < svgs.length; j++) { try { var p = svgs[j].parentNode; if (p) p.removeChild(svgs[j]); } catch (e) {} }
        } else if (svgs.length > 1) {
          for (var j = 1; j < svgs.length; j++) { try { var p = svgs[j].parentNode; if (p) p.removeChild(svgs[j]); } catch (e) {} }
        }
      }
    }
  }
  var tries = 0, last = 0;
  function dockPresent() {
    var rs = roots();
    for (var k = 0; k < rs.length; k++) {
      try { if (rs[k].querySelector('[class*="dock-item"],[class*="ib-dock"],[data-ib-dock]')) return true; } catch (e) {}
    }
    return false;
  }
  function watch() {
    try {
      var st = W.__IB_SETTINGS__, v = st && st.value;
      if (v && v.alwaysUseDock && !v.autoHideDock && !dockPresent() &&
          Date.now() - last > 5000 && tries < 3) {
        last = Date.now(); tries++;
        if (typeof W.__IB_REMOUNT__ === 'function') W.__IB_REMOUNT__();
        else if (W.__IB_ENGINEER__ && typeof W.__IB_ENGINEER__.forceDock === 'function') W.__IB_ENGINEER__.forceDock();
      }
    } catch (e) {}
  }
  try { dedupe(); } catch (e) {}
  /*全文档无节流 MO 每帧跑 dedupe() 删 svg，B 站 Vue 补回 →
     图标「粗一下细一下」闪烁。改为 250ms 节流 + 观察范围收窄到 Dock 容器，
     并把周期巡检降频到 8s。 */
  var _dedupePend = false, _dedupeBusy = false;
  function safeDedupe() {
    if (_dedupeBusy || _dedupePend) return;
    _dedupePend = true;
    setTimeout(function () {
      _dedupePend = false;
      if (_dedupeBusy) return;
      _dedupeBusy = true;
      try { dedupe(); } finally { _dedupeBusy = false; }
    }, 250);
  }
  try {
    if (W.MutationObserver) {
      var mo = new MutationObserver(safeDedupe);
      var moTarget = D.getElementById('ib') ||
        D.querySelector('[class*="ib-dock"], [class*="dock-item"]') ||
        D.documentElement || D.body || D;
      mo.observe(moTarget, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 60000);
    }
  } catch (e) {}
  setTimeout(watch, 2500);
  setInterval(function () { if (document.hidden) return;  try { safeDedupe(); } catch (e) {} watch(); }, 8000);
})();


/*全局皮肤/布局残留清理。历史版本用 force() / forceCss() 把
   定位、尺寸、毛玻璃底、边框、z-index 以 !important 写进 inline；升级后
   逻辑已撤，但 inline 不会自己消失。这里按 __ibCss 记录 + 明确属性白名单
   一次性擦干净，让 B 站原生样式与 --ib-* 设计变量完全接管。 */
(function () {
  var VIDEO_KEYS = ['width', 'height', 'object-fit', 'display', 'margin',
                    'background', 'position', 'transform', 'max-width', 'max-height'];
  var BOX_KEYS = ['position', 'left', 'top', 'right', 'bottom', 'transform',
                  'display', 'flex-direction', 'flex-wrap', 'align-items',
                  'justify-content', 'gap', 'margin', 'padding', 'float',
                  'white-space', 'max-height', 'z-index', 'pointer-events',
                  'isolation', 'background', 'border', 'box-shadow',
                  'backdrop-filter', '-webkit-backdrop-filter', 'visibility', 'opacity'];
  var BTN_KEYS = ['position', 'top', 'right', 'bottom', 'left', 'display',
                  'align-items', 'justify-content', 'width', 'height',
                  'min-width', 'min-height', 'max-width', 'max-height',
                  'padding', 'margin', 'border', 'border-color',
                  'border-radius', 'box-sizing', 'background',
                  'background-color', 'color', 'font-size', 'line-height',
                  'text-align', 'pointer-events', 'z-index', 'flex', 'float',
                  'transform', 'box-shadow', 'opacity', 'visibility',
                  'backdrop-filter', '-webkit-backdrop-filter',
                  '-webkit-tap-highlight-color', 'cursor'];
  function strip(el, keys) {
    if (!el || !el.style) return;
    for (var i = 0; i < keys.length; i++) {
      try { el.style.removeProperty(keys[i]); } catch (e) {}
    }
  }
  function clean() {
    try {
      /* ① 不做全文档 __ibCss 撤销：设置界面的 shiftContent / hideHeaderSearch
         也依赖 force() 写 inline，全清会破坏设置页布局。卡片相关残留由下面
         ②~⑤ 的属性白名单精确处理。 */
      /* ② 所有 <video> 及其父级 */
      document.querySelectorAll('video').forEach(function (v) {
        strip(v, VIDEO_KEYS);
        if (v.parentElement) strip(v.parentElement, VIDEO_KEYS);
      });
      /* ③ 卡片封面：旧版 side 模式写过 margin-left:24px，把预览推出容器 */
      document.querySelectorAll('.bili-video-card__image, .video-page-card__cover, ' +
        '[class*="card-cover"], [class*="cover-wrap"], img[class*="cover"], .pic')
        .forEach(function (c) { strip(c, ['margin-left', 'margin', 'transform', 'width', 'height']); });
      /* ④ 按钮盒 */
      document.querySelectorAll('.ib-card-actions').forEach(function (b) { strip(b, BOX_KEYS); });
      /* ⑤ 按钮本体：只清皮肤属性，保留去重用的 display:none */
      document.querySelectorAll('[data-ib-btn], .ib-blk, .ib-plus, .ib-native-x, ' +
        '.ib-more-generated, .video-card__more-btn, [data-layout-edit-target="video-card-more"]')
        .forEach(function (b) {
          /* 去重副本的 display:none 必须保留，否则假按钮又冒出来 */
          if (b.getAttribute('data-ib-dup') === '1') return;
          strip(b, BTN_KEYS);
        });
      /* ⑥ 让旧 CSS 节点重新注入（内容已在 4.2.3.5 改过） */
      ['ib-gesture-hud-css', 'ib-layout-glass-css', 'ib-layout-glass-shadow'].forEach(function (id) {
        try { var n = document.getElementById(id); if (n) n.remove(); } catch (e) {}
      });
    } catch (e) {}
  }
  try { [600, 1600, 3200, 6000, 12000].forEach(function (ms) { setTimeout(clean, ms); }); } catch (e) {}
  ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange', 'resize', 'orientationchange']
    .forEach(function (t) {
      try { document.addEventListener(t, function () { setTimeout(clean, 260); }); } catch (e) {}
    });
  try {
    
      /* 兼容旧调用点 */
  } catch (e) {}
})();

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
