

(function () {
  'use strict';
  var W = window;
  var BRIDGE_KEY = 'ib:local:settings';

/* 移除废弃简写项，并补齐对应开关。 */
  var DROP = ['alwaysShowTabsOnHomePage','autoHideTopBar','customizeCSS','customizeCSSContent',
    'disableDockGlowingEffect','disableFrostedGlass','disableLightDarkModeSwitcherOnDock',
    'disableShadow','dockItemVisibilityList','locallyUploadedWallpaper','reduceFrostedGlassBlur',
    'showIbOrBiliTopBarSwitcher','showTopBar','topBarIconBadges','useOldTopBar'];

  W.__IB_NORMALIZE_SETTINGS__ = function (host) {
    var o = {}, k;
    if (!host || typeof host !== 'object') return o;
    var legacy = Object.prototype.hasOwnProperty.call(host, 'disableFrostedGlass') ||
                 Object.prototype.hasOwnProperty.call(host, 'showTopBar') ||
                 Object.prototype.hasOwnProperty.call(host, 'useOldTopBar');
    if (!legacy) return host;
    for (k in host) if (Object.prototype.hasOwnProperty.call(host, k) && DROP.indexOf(k) < 0) o[k] = host[k];
/* 4 个开关取反后写入。 */
    o.enableFrostedGlass             = !host.disableFrostedGlass;
    o.enableShadow                   = !host.disableShadow;
    o.enableDockGlowingEffect        = !host.disableDockGlowingEffect;
    o.enableLightDarkModeSwitcherOnDock = !host.disableLightDarkModeSwitcherOnDock;
    o.frostedGlassBlurIntensity      = host.reduceFrostedGlassBlur ? 8 : 20;
/* 顶栏 / 首页标签 / 三开关锁死 */
    o.enableTopBar                   = !!host.showTopBar;
    o.enableTopBarModule             = !!host.showTopBar;
    o.fixedHomeTabsOnHomePage        = !!host.alwaysShowTabsOnHomePage;
    o.useOriginalBilibiliTopBar      = !!host.useOldTopBar;
    o.showIbOrBiliPageSwitcher    = !!host.showIbOrBiliPageSwitcher;
    o.showIbOrBiliPageSwitcherOnMorePages = false;
/* 4 个默认值相反的项显式赋值。 */
    if (o.themeColor === undefined)                 o.themeColor = '#22c55e';
    if (o.useSearchPageModeOnHomePage === undefined) o.useSearchPageModeOnHomePage = true;
    if (o.enableWallpaperMasking === undefined)    o.enableWallpaperMasking = true;
/* 其余项保持原值。 */
    return o;
  };

  /*迁移：playbackRateStep 是死配置（快捷键走 35 档表），
     从用户已有存档里彻底抹掉，不留残键。 */
  (function () {
    try {
      ['ib:local:settings', 'settings'].forEach(function (k) {
        try {
          var raw = window.localStorage.getItem(k);
          if (!raw) return;
          var o = JSON.parse(raw);
          if (o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, 'playbackRateStep')) {
            delete o.playbackRateStep;
            window.localStorage.setItem(k, JSON.stringify(o));
          }
        } catch (e) {}
      });
      if (typeof GM_getValue === 'function' && typeof GM_setValue === 'function') {
        try {
          var g = GM_getValue('ib:local:settings', null);
          if (g && typeof g === 'object' && Object.prototype.hasOwnProperty.call(g, 'playbackRateStep')) {
            delete g.playbackRateStep; GM_setValue('ib:local:settings', g);
          }
        } catch (e) {}
      }
    } catch (e) {}
  })();

/*设置现场保护：换通道 / 重装 / GM 库失效时，绝不销毁 localStorage 里的旧设置。
   快照键 ib.recovery.* 只增不删，可作为「恢复上次设置」的数据源。 */
  (function () {
    var W = window, S = 'ib.recovery.';
    var HIST = /^(ibx\.|ib\.|ib:|settings$|gridLayout$|sidePanel$|bili_lang$|bilibili_lang$|intl_locale$|i18n_locale$)/i;
    var MAIN = ['ibx.cfg', 'ib:local:settings', 'settings'];
    function snap(force) {
      try {
        var L = W.localStorage;
        if (!force && L.getItem(S + 'at')) return 0;
        var n = 0, i, k, v;
        for (i = 0; i < L.length; i++) {
          k = L.key(i);
          if (!k || k.indexOf(S) === 0 || !HIST.test(k)) continue;
          try { v = L.getItem(k); if (v != null) { L.setItem(S + k, v); n++; } } catch (e) {}
        }
        try { L.setItem(S + 'at', String(Date.now())); } catch (e) {}
        return n;
      } catch (e) { return 0; }
    }
    W.__IB_SNAPSHOT_SETTINGS__ = function (force) { return snap(!!force); };
    /* 手动恢复：把快照里的历史键写回主配置，并重新灌入运行时。
       不会删除任何现有键；恢复后刷新页面生效。 */
    W.__IB_RECOVER_SETTINGS__ = function () {
      var out = { found: 0, cfg: false, host: false, marks: 0, error: '' };
      try {
        var L = W.localStorage, i, k, raw, o, best = null, bestN = 0;
        /* 找出键数最多的那份 host settings 快照 */
        for (i = 0; i < MAIN.length; i++) {
          raw = L.getItem(S + MAIN[i]) || L.getItem(MAIN[i]);
          if (!raw) continue;
          try {
            o = JSON.parse(raw);
            if (o && typeof o === 'object' && Object.keys(o).length > bestN) { best = o; bestN = Object.keys(o).length; }
          } catch (e) {}
        }
        /* 所有 ibx.* / ib.* / ib:* 小键原样还原（快捷键、倍速档、名单、位置等） */
        for (i = 0; i < L.length; i++) {
          k = L.key(i);
          if (!k || k.indexOf(S) !== 0 || k === S + 'at') continue;
          var dst = k.slice(S.length);
          try {
            if (L.getItem(dst) !== L.getItem(k)) { L.setItem(dst, L.getItem(k)); out.found++; }
          } catch (e) {}
        }
        if (best) {
          try {
            if (typeof W.__IB_PERSIST__ === 'function') {
              W.__IB_PERSIST__(W.__IB_NORMALIZE_SETTINGS__ ? W.__IB_NORMALIZE_SETTINGS__(best) : best);
              out.host = true;
            }
          } catch (e) { out.error += 'persist:' + e.message + ';'; }
        }
        var cfgRaw = L.getItem(S + 'ibx.cfg') || L.getItem('ibx.cfg');
        if (cfgRaw) {
          try {
            var A = W.__IB_SUITE__;
            if (A && typeof A.importCfg === 'function') { A.importCfg(JSON.parse(cfgRaw)); out.cfg = true; }
          } catch (e) { out.error += 'import:' + e.message + ';'; }
        }
        out.marks = bestN;
      } catch (e) { out.error += e.message; }
      return out;
    };
    /* 启动即留一次快照：只在首次（没有 at 标记）时写，之后不覆盖 */
    try { snap(false); } catch (e) {}
  })();

  W.__IB_PERSIST__ = function (obj) {
    if (!obj || typeof obj !== 'object') return false;
    var ok = false;
    try {
      /*局部 patch 必须与现有完整设置合并后再落盘；
         以前把 {alwaysUseDock:true,...} 这类 4 字段对象整体写入，
         下一次页面加载就会补齐默认值 —— 表现为「设置全部回默认 / Dock 消失」。
         键数 >= 30 视为全量写入（恢复出厂等），保持覆盖语义。 */
      var full = obj, keys = Object.keys(obj);
      if (keys.length < 30) {
        var base = {};
        try {
          if (typeof GM_getValue === 'function') {
            var g = GM_getValue(BRIDGE_KEY, null);
            if (g && typeof g === 'object') base = g;
            else if (typeof g === 'string' && g) { var gj = JSON.parse(g); if (gj && typeof gj === 'object') base = gj; }
          }
        } catch (e) {}
        if (!Object.keys(base).length) {
          try {
            var raw = W.localStorage.getItem(BRIDGE_KEY) || W.localStorage.getItem('settings');
            if (raw) { var q = JSON.parse(raw); if (q && typeof q === 'object') base = q; }
          } catch (e) {}
        }
        var rt = W.__IB_SETTINGS__;
        if (rt && rt.value && typeof rt.value === 'object' && Object.keys(rt.value).length > Object.keys(base).length) {
          var snap = {};
          Object.keys(rt.value).forEach(function (k) { snap[k] = rt.value[k]; });
          base = snap;
        }
        full = Object.assign({}, base, obj);
      }
      var s = JSON.stringify(full);
      if (typeof GM_setValue === 'function') GM_setValue(BRIDGE_KEY, full);
      W.localStorage.setItem(BRIDGE_KEY, s);
      W.localStorage.setItem('settings', s);
      ok = true;
    } catch (e) {}
    try {
      var r = W.__IB_SETTINGS__;
      if (r && r.value && typeof r.value === 'object') Object.assign(r.value, obj);
    } catch (e) {}
    return ok;
  };


  W.__IB_RUNTIME_STATE__ = function () {
    var out = {
      version: globalThis.__IB_VER__ || '4.4.0.0',
      bridge: !!W.__IB_BRIDGE_INSTALLED__,
      nativeFetch: typeof W.__IB_NATIVE_FETCH__,
      fetchName: (W.fetch && W.fetch.name) || '',
      host: !!document.getElementById('ib'),
      shadowRoot: false, groups: {}, vhVar: ''
    };
    try { out.vhVar = document.documentElement.style.getPropertyValue('--ib-vh'); } catch (e) {}
    try {
      var h = document.getElementById('ib'), r = h && h.shadowRoot;
      out.shadowRoot = !!r;
      out.viewportHostClass = !!(h && h.classList && h.classList.contains('ib-viewport-host'));
      out.hostOverflow = h ? getComputedStyle(h).overflow : '';
      if (r) {
        var q = function (s) { try { return r.querySelectorAll(s).length; } catch (e) { return -1; } };
        out.groups.settingsWindow = q('#settings-window');
        out.groups.settingsContent = q('.settings-content, .b-settings-item-group');
        out.groups.searchWrap = q('#search-wrap, .search-bar');
        out.groups.topBarSearch = q('.top-bar-header__search, [data-top-bar-search], .search-wrap--top-bar');
        out.groups.logoCandidates = q('.top-bar-logo, [class*="top-bar-logo"], .bili-logo, [class*="bili-logo"], .ib-bili-logo-entry, [class*="logo--brand"]');
        out.groups.wallCandidates = q('[style*="background-image"], [class*="homepage-bg-mask"], [class*="wallpaper"]');
        out.groups.viewportCss = q('#ib-viewport-css');
        out.groups.bpePageCss = q('#ib-page-css-sh');
        out.groups.shadowStyles = q('style');
        out.groups.catMenuItems = q('li[data-ib-cat]');
        out.groups.ibiliEntry = q('[data-ib-ib-entry]');
        out.groups.ibiliTabs = q('.ib-tabs');
        out.groups.ibiliMenuItems = q('li[data-ib-cat]');
        out.groups.menuSections = q('li[data-ib-section]');
        out.groups.entryCards = q('[data-ib-ib-entry]');
        out.groups.iaL1 = q('li[data-ib-tree-top]');
        out.groups.iaL2 = q('[data-ib-tree-l2]');
        out.groups.iaBar = q('.ib-tree-bar');
        out.groups.nativeHidden = q('li.ib-tree-native-hidden');
        out.groups.iaExpanded = q('ul.ib-tree-list');
        out.groups.iaCrumb = q('[data-ib-tree-crumb]');
        out.groups.iaToggle = q('[data-ib-tree-toggle]');
        out.groups.iaIsland = (function(){
          try { var r=document.getElementById('ib').shadowRoot;
                var w=r&&r.getElementById('settings-window');
                var u=w&&w.querySelector('ul.ib-tree-list');
                if(!u) return null;
                var cs=getComputedStyle(u);
                return { inlineW:u.style.width||'', maxH:u.style.maxHeight||'',
                         h:Math.round(u.getBoundingClientRect().height),
                         w:cs.width, open:u.classList.contains('ib-tree-open') };
          } catch(e){ return null; } })();
        out.groups.zoneNative = !!(window.__IB_ZONE_NATIVE__);
        out.groups.zoneTries = (window.__IB_LOGO_ZONE__ || {}).popTries;
        out.groups.ibChannels = window.__IB_CHANNEL_COUNT__ || 0;

        out.groups.iaOpen = q('ul.ib-tree-list.ib-tree-open');
        out.groups.iaIcons = q('.ib-tree-icon');
        var _iad = window.__IB_IA_DIAG__ || {};
        out.groups.iaL2Total = _iad.l2 || 0;
        out.groups.searchIndex = _iad.index || 0;
        out.groups.searchHits = (window.__IB_IA_SEARCH__ || {}).hits;
        out.groups.searchInstalled = !!(window.__IB_IA_SEARCH__ || {}).installed;
        out.groups.searchRenders = (window.__IB_IA_SEARCH__ || {}).renders;
        out.groups.dupBlocks = 0;
        out.groups.iaTops = _iad.tops || 0;
        out.groups.themeUser = (window.__IB_GEAR__ || {}).userTheme || null;
        out.groups.themeClicks = (window.__IB_GEAR__ || {}).themeClicks || 0;
        out.groups.themeDark = document.documentElement.classList.contains('dark');
        out.groups.logoFrames = window.__IB_LOGO_FRAMES__ || 0;
        out.groups.iaAutoCollapseMs = window.__IB_IA_AUTO_COLLAPSE_MS__ || 0;
        out.groups.rowIndex = window.__IB_IA_ROWS__ || 0;
        out.groups.searchRows = (window.__IB_IA_SEARCH__ || {}).rows || 0;
        out.groups.bridgeNativeOnly = !!(window.__IB_IA_SEARCH__ || {}).nativeInput;
        var _p1m = window.__IB_I18N_DIAG__ || {};
        out.groups.i18nUntranslated = _p1m.untranslated || {};
        out.groups.i18nFilled = _p1m.i18nFilled || 0;
        out.groups.aliasLangs = _p1m.aliasLangs || 0;
        out.groups.spmMin = (function () {
          var ks = Object.keys(_p1m.spmKeys || {}), m = 999;
          ks.forEach(function (L) { if (_p1m.spmKeys[L] < m) m = _p1m.spmKeys[L]; });
          return ks.length ? m : 0;
        })();
        out.groups.secKeys = _p1m.secKeys || 0;
        out.groups.toastStatic = _p1m.toastStatic || 0;
        out.groups.toastPrefix = _p1m.toastPrefix || 0;
        out.groups.nativeLangs = _p1m.nativeLangs || 0;
        out.groups.nativeFallback = !!_p1m.nativeFallback;
        out.groups.zoneRefreshed = _p1m.zoneRefreshed || 0;
        out.groups.iaFixed = _p1m.iaFixed || 0;
        var _id = window.__IB_I18N_DIAG__ || {};
        out.groups.langCount = _id.count || 0;
        out.groups.lang = _id.lang || '';
        out.groups.langIds = (_id.ids || []).join(',');
        out.groups.localeLangs = _id.localeLangs || 0;
        out.groups.iaLangs = _id.iaLangs || 0;
        out.groups.extraLangs = _id.extraLangs || 0;
        out.groups.vrLangs = _id.vrLangs || 0;
        out.groups.i18nApplies = window.__IB_I18N_APPLIES__ || 0;
        out.groups.biliLocale = window.__IB_BILI_LOCALE__ || null;
        out.groups.ibLang = window.__IB_LOCALE__ || null;
        out.groups.updateRenders = (window.__IB_UPDATE__ || {}).renders || 0;
        out.groups.globalOverlay = 'disabled';
        out.groups.aboutTop = (function(){ try {
          var r=document.getElementById('ib').shadowRoot;
          return !!r.querySelector('li[data-ib-tree-top="about"]'); } catch(e){ return null; } })();
        out.groups.iaSectionLabel = (function(){ try {
          var r=document.getElementById('ib').shadowRoot;
          return !!r.querySelector('li[data-ib-section]'); } catch(e){ return null; } })();

        out.groups.logoNodes = (window.__IB_LOGO_ZONE__ || {}).logoNodes;
        out.groups.cantoneseRemoved = (window.__IB_GEAR__ || {}).cantoneseRemoved;
        out.groups.guardSyncs = (window.__IB_GEAR__ || {}).guardSyncs;
        out.groups.welcomeV4 = !!(window.__IB_UI_API__ && window.__IB_UI_API__.replayWelcome);
        out.groups.iaLang = String(lang || '');
        out.groups.iaL1WithScoped = (function(){
          try { var r = document.getElementById('ib').shadowRoot;
                var w = r && r.getElementById('settings-window');
                return w ? w.querySelectorAll('li[data-ib-tree-top] button.ib-tree-l1[data-v-feaffc7c]').length : 0;
          } catch(e){ return 0; } })();
        try {
          out.ia = {
            menu: q('li[data-ib-tree-top]'),
            tree: (window.__IB_MENU_TREE_INFO__ || null),
            merge: (window.__IB_MENU_INFO__ && typeof window.__IB_MENU_INFO__.merge === 'number')
              ? window.__IB_MENU_INFO__.merge : -1,
            nativePage: (typeof window.__IB_NATIVE_PAGE__ === 'function')
              ? window.__IB_NATIVE_PAGE__() : 'unset'
          };
        } catch (e) { out.ia = { error: String((e && e.message) || e) }; }
      }
    } catch (e) { out.error = String((e && e.message) || e); }
    try {
      var x = W.__IB_XHR_BRIDGE__;
      out.xhrBridge = x ? { installed: x.installed, bridgeMode: x.bridgeMode,
        rewrites: x.rewrites, viaFetch: x.viaFetch, viaFallback: x.viaFallback,
        errors: (x.errors || []).slice(0, 3) } : null;
    } catch (e) {}
    try { out.settingsRef = typeof W.__IB_SETTINGS__; } catch (e) {}
    return out;
  };

/* 页面重建时先释放再挂载。 */
  W.__IB_REMOUNT__ = function () {
    try {
      if (typeof W.__IB_RECREATE__ === 'function') { W.__IB_RECREATE__(); return true; }
    } catch (e) {}
    try {
      var h = document.getElementById('ib');
      if (h && typeof h.__ibDisposeApp__ === 'function') { h.__ibDisposeApp__(); return true; }
    } catch (e) {}
    return false;
  };

  (function () {
    try {
      var stateFn = W.__IB_RUNTIME_STATE__;
      var KEY = 'ib:runtime';
      var mirror = function () {
        try {
          var d = W.document;
          var root = d.documentElement || d.head || d.body;
          if (!root || typeof root.setAttribute !== 'function') return false;
          var out = (typeof stateFn === 'function') ? stateFn()
            : { version: (globalThis.__IB_VER__ || '4.4.0.0'), error: 'state fn missing' };
          out.diagBuild = 14;
          out.build = '4.4.0.0';
          out.probedAt = Date.now();
          out.api = typeof W.__IB_UI_API__;
          out.bridge = typeof W.__IB_XHR_BRIDGE__;
          var txt = JSON.stringify(out);
          try { root.setAttribute('data-ib-runtime', txt); } catch (e) {}
          try { W.localStorage.setItem(KEY, txt); } catch (e) {}
          try {
            var n = d.getElementById('ib-runtime-json');
            if (!n) {
              n = d.createElement('div'); n.id = 'ib-runtime-json';
              n.hidden = true; n.setAttribute('aria-hidden', 'true');
              (d.body || d.documentElement || d).appendChild(n);
            }
            n.textContent = txt;
          } catch (e) {}
          return true;
        } catch (e) { return false; }
      };
      try {
        if (typeof unsafeWindow !== 'undefined' && unsafeWindow) {
          unsafeWindow.__IB_RUNTIME_STATE__ = stateFn;
        }
      } catch (e) {}
      mirror();
      try {
        [0, 120, 400, 900, 1800, 3500, 6000].forEach(function (t) {
          W.setTimeout(mirror, t);
        });
      } catch (e) {}
      try { W.document.addEventListener('ib-fusion-probe', mirror, false); } catch (e) {}
      try { W.addEventListener('ib-fusion-probe', mirror, false); } catch (e) {}
      try { W.document.addEventListener('readystatechange', mirror, false); } catch (e) {}
      try { W.document.addEventListener('DOMContentLoaded', mirror, false); } catch (e) {}
      try { W.addEventListener('load', mirror, false); } catch (e) {}
    } catch (e) {}
  })();
})();