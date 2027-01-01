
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
try {

(function () {
  'use strict';

/* ── 单实例守卫 ── */
  const NS = '__IB_SUITE__';
  if (window[NS] && window[NS].booted) {
    console.warn('[Ibili] 检测到重复实例，本次注入已跳过，避免倍速/快捷键/样式被二次覆盖。');
    return;
  }
  window.__BPE_EARLY__ = { registered: true, at: Date.now(), events: 0, beforeBoot: 0 };
  (function installEarlyBridge() {
    const E = window.__BPE_EARLY__;
    const TOUCH = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel',
      'touchstart', 'touchmove', 'touchend', 'touchcancel'];
    const GESTURE = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'];
    const forward = (t, e, kind) => {
      E.events++;
      const h = window.__BPE_H__;
      if (!h) { E.beforeBoot++; return; }
      try { if (kind === 'gesture') h.gesture(e, 'early'); else h.touch(t, e); }
      catch (err) { /* 此处不抛错，避免影响页面。 */ }
    };
// 不 preventDefault / 不 stopPropagation，不会碰 B 站任何原生交互。
    if (false) TOUCH.forEach(t => window.addEventListener(t, e => forward(t, e, 'touch'),
      { capture: true, passive: t !== 'touchmove' }));
    GESTURE.forEach(t => window.addEventListener(t, e => forward(t, e, 'gesture'),
      { capture: true, passive: true }));
  })();
  const CORE = window[NS] = {
    booted: false, version: '4.4.0.0', started: Date.now(), loginDiag: null,
    modules: new Map(), logs: [], hiddenCount: 0,
// officialHold=B 站官方「长按右方向键 3×」生效期间（脚本此间绝不写 playbackRate）。
    rateHold: null, rightHold: null, officialHold: null, rateDiag: null,
// prevFocus / prevValue=按下前的焦点与输入内容，关闭时用于「复原」。
    nativeSearch: { open: false, input: null, prevFocus: null, prevValue: '',
      forced: [], revealed: false, revealAttempts: 0 },
    nativeSearchDiag: null,
    dockOpen: false, dockToggledAt: 0,
  consolePos: null, consoleDir: 'up', consoleDragAt: 0,
    searchOrigin: null,
    floatSearch: { open: false, kw: '', tab: 'all', counts: null, results: [],
      suggest: [], sugIndex: -1, sugSeq: 0, sugChannel: '', history: [], hot: [], sort: 'default',
      busy: false, lastError: '' },
    floatDiag: null,
    media: [], mediaMeta: null, previewBlob: null, userMuted: false,
    lastInputFocusAt: 0, lastRealTap: 0, searchLock: false, barPos: null,
    wbiKeys: null, wbiAt: 0,
    apStart: {}, apTries: 0, apDiag: null, gestureSeen: false,
    apPlayed: {}, apPaused: {},
// volDiag=音量诊断；volSaveTimer=拖动音量条时的写入防抖。
    volSettable: null, applyingVolume: false, lastGestureAt: 0, lastMuted: null,
    volDiag: null, volSaveTimer: null,
   touchVolGuardActive: false,
     touchVolOwned: false,
    results: [], switchDiag: null, refreshDiag: null, refreshLock: false,
// active=倍速手势进行中；touchDiag=最近一次结算；touchLock.rate=0 表示未锁定。
    touchRate: { active: false, session: 'idle', rate: 1 }, touchDiag: null,
    touchLock: { rate: 0 }, bright: { value: 1 }, touchZoneEl: null,
    sysFullBlocked: 0, fsRedirecting: false, apUnmuteProbing: null,
    touchProbe: { window: 0, document: 0, element: 0, pointerdown: 0, touchstart: 0,
      startAccepted: 0, lastReject: null, lastLayer: null },
    unmuteProbe: { events: 0, attempts: 0, lastReason: null, lastLayer: null, stillMuted: null },
    earlyRegistered: false, bootReadyState: null,
    dmClip: { enabled: true, area: 0.25, source: '默认 1/4 屏', applied: 0,
      masks: [], lastAt: null, clipped: 0,
      layerMounted: false, layerRect: null, tiles: 0, controls: [],
      state: 'inline', touchSeen: 0, blockedBySite: 0, rateWritable: null,
      rateTestedAt: null, hudAvoid: null,
      tapForwarded: 0, dblForwarded: 0, tapSwallowed: 0,
      lastTapTarget: null, lastTapReason: null, lastTapAt: 0 },
    earlyUnmute: { tried: 0, ok: 0, reverted: 0, lastReason: null, keys: {} },
    biliAutoMuteUntil: 0, userMutedExplicit: false,
    unmuteHoldUntil: 0, unmuteHoldHits: 0,
  };
  const LOG = (tag, msg) => {
    const line = '[' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '] ' + tag + ' · ' + msg;
    CORE.logs.push(line);
    if (CORE.logs.length > 80) CORE.logs.shift();
    try { console.debug('%c[Ibili]', 'color:#fb7299', tag, msg); } catch (_) {}
  };

  const CAP = {
    store: typeof GM_getValue === 'function' && typeof GM_setValue === 'function',
    style: typeof GM_addStyle === 'function',
    menu: typeof GM_registerMenuCommand === 'function',
    download: typeof GM_download === 'function',
    xhr: typeof GM_xmlhttpRequest === 'function',
    share: typeof navigator.share === 'function',
    clipboard: !!(navigator.clipboard && navigator.clipboard.writeText),
    fullscreen: !!(document.documentElement && (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)),
    nativeVideoFullscreen: typeof document.createElement('video').webkitEnterFullscreen === 'function'
  };
  function pageWindow() {
    try { return (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window; } catch (e) { return window; }
  }

  const PREFIX = 'ibx.';;(function(){try{var O='ib.',N='ibx.',L=window.localStorage;if(L)for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(O)===0){var n=N+k.slice(O.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k))}}if(typeof GM_listValues==='function'&&typeof GM_getValue==='function'&&typeof GM_setValue==='function'){var a=GM_listValues();if(Array.isArray(a))a.forEach(function(k){if(String(k).indexOf(O)===0){var n=N+String(k).slice(O.length);if(GM_getValue(n,undefined)===undefined)GM_setValue(n,GM_getValue(k,undefined))}})}}catch(e){}})();
  const Store = {
    get(k, d) {
      try {
        const raw = CAP.store ? GM_getValue(PREFIX + k, null) : localStorage.getItem(PREFIX + k);
        if (raw === null || raw === undefined || raw === '') return d;
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) { return d; }
    },
    set(k, v) {
      try {
        const raw = JSON.stringify(v);
        if (CAP.store) GM_setValue(PREFIX + k, raw);
        else localStorage.setItem(PREFIX + k, raw);
      } catch (e) { LOG('Store', '写入失败：' + e.message); }
    },
    del(k) {
      try { if (CAP.store && typeof GM_deleteValue === 'function') GM_deleteValue(PREFIX + k); else localStorage.removeItem(PREFIX + k); } catch (e) {}
    }
  };

/* ── 配置 ── */
  const ZONES = [
    { tid: 1, name: '动画' }, { tid: 3, name: '音乐' }, { tid: 4, name: '游戏' },
    { tid: 5, name: '娱乐' }, { tid: 11, name: '电视剧' }, { tid: 23, name: '电影' },
    { tid: 36, name: '知识' }, { tid: 119, name: '鬼畜' }, { tid: 129, name: '舞蹈' },
    { tid: 155, name: '时尚' }, { tid: 160, name: '生活' }, { tid: 177, name: '纪录片' },
    { tid: 181, name: '影视' }, { tid: 188, name: '科技' }, { tid: 202, name: '资讯' },
    { tid: 211, name: '美食' }, { tid: 217, name: '动物圈' }, { tid: 223, name: '汽车' },
    { tid: 234, name: '运动' }
  ];
// 子分区 tid → 一级分区 tid（分区映射表）
  const TID_PARENT = (function () {
    const m = {};
    const put = (p, cs) => { m[p] = p; cs.forEach(c => { m[c] = p; }); };
    put(1, [24, 25, 47, 210, 86, 253]);
    put(3, [28, 31, 30, 194, 59, 193, 29]);
    put(4, [17, 171, 172, 65, 173, 121, 136, 19, 240]);
    put(5, [71, 241, 137]);
    put(36, [201, 124, 228, 207, 208, 209, 229, 122, 230, 231, 232]);
    put(188, [95, 189, 96, 97, 176]);
    put(234, [235, 249, 250, 251, 252]);
    put(160, [138, 239, 161, 162, 21]);
    put(211, [76, 212, 213]);
    put(217, [218, 219, 220, 221, 222]);
    put(119, [22, 26, 126, 127]);
    put(155, [157, 158, 159]);
    put(129, [20, 154, 156, 257, 258]);
    put(181, [182, 183, 184, 85]);
    [11, 23, 177, 202].forEach(t => { m[t] = t; });
    return m;
  })();

const TOUCH_OFF = true;   


/* 专注模式占位卡默认插画：原创 Q 版双子风、双臂比叉，内嵌零请求；设置可换。 */
var IB_FOCUS_DEFAULT_IMG = IB_MEDIA["/characters/iris/cross.png"]; /* 艾尔丽丝 · 比叉，随包分发于项目素材目录 */

const DEFAULTS = {
    schema: 14, enabled: true,
    /*Dock 右半截自动隐藏：全局常隐 / 智能不遮挡。 */
    dockHalfHideGlobal: false, dockHalfHideSmart: true,
    nativeSearchToggle: true,
// floatSearch 是「无论何时都画浮层」的独立快捷键。
    nativeFallbackFloat: true, floatSuggest: true, floatHot: true, floatHistory: true,
    rateEnabled: true, rememberRate: true, rate: 1,
    rateList: (window.__IB_RATE_TABLE__||[]).slice(),
    touchRateCap: 6, touchV3Rates: (window.__IB_RATE_TABLE__||[]).filter(function(r){return r>=1&&r<=6}),

// 专注模式隐藏时保留容器并显示占位卡。holdThresholdMs 为长按判定阈值。
    longPressCancelRate: true, officialHoldToNormal: true,
  rateCoalesce: true, rateCoalesceMs: 160, rateNoPitch: false, rateMuteSwap: false,
    hidePlaceholder: true, holdThresholdMs: 340,
    touchRate: true, touchHoldMs: 280, touchLockSec: 10,
    touchSlidePx: 44, touchSlideLocks: true,
    touchBrightVolume: true, touchLockRate: 0,
    fillEnabled: true, fillMode: 'auto',
    autoPlay: true, autoUnmute: true, rememberVolume: true, preferredVolume: 0.8,
  dmClipEnabled: true, dmArea: 0.25,
  gestureLayer: true,
  tapPassthrough: true,
  touchV3: true, touchV3HoldMs: 280, touchV3LockSec: 10, touchV3SlidePx: 44,
  touchAxisPx: 28, touchAxisRatio: 1.35, touchSlideScale: 420,
  touchHudSec: 3, touchSeekPass: true,
  touchNeutralizeNativeEnd: false,
  touchVolumeHold: true, touchVolumeHoldMs: 900, touchVolumePin: false,
  touchKillVolHud: true, touchOwnVolume: true,
  bgPlay: true, bgAutoPip: false, bgExitOnReturn: false,
  bgMediaSession: true, bgMetadata: true, bgPrewarm: true,
  bgPipButton: true, bgNativePlayer: false,
  touchBlockNative: true, touchVolume: 0.8,
  touchReleaseEnd: true,
    learnMode: false, barMinimized: false, barAvoidSearch: true,
    focusText: "", focusImage: "", dockFocusShow: true, dockFocusOrder: -1,
// 专注模式默认屏蔽"非专注"分区，保留 知识36 / 科技188 / 资讯202 / 纪录片177
    blockedTids: [1, 3, 4, 5, 11, 23, 119, 129, 155, 160, 181, 211, 217, 223, 234],
    blockedUps: [], zoneLookup: true, showBlockButtons: true,
/* 图标反色（自动按背景 HSB.B 取补 100−B 判定） */
    
    shortcuts: {
        refresh: ',', danmu: 'd', dmInput: 'i', searchZoom: 's', floatSearch: 'Shift+S', triple: 'b', capture: 'c', playPause: 'Space',
        fullscreen: 'f', fillToggle: 'Shift+F', fillReset: 'Shift+R', mute: 'm', rateDown: '[', rateUp: ']', learn: ';', bgPip: 'p', seekBack: 'ArrowLeft', seekFwd: 'ArrowRight',
        volUp: 'ArrowUp', volDn: 'ArrowDown', prevPart: '-', nextPart: '=', rateSet1: 'Shift+!', rateSet2: 'Shift+@', like: 'q', coin: 'w',
        fav: 'e', follow: 'g', tripleHold: 'r', wideMode: 't'
    },
    confirmTriple: false,
// 搜索：永远零导航，页内渲染结果；官方提交一律拦截
    searchMode: 'panel', searchNewTab: false, searchFallbackTab: false,
    captureMaxWidth: 1920, downloadEnabled: true,
    uiConsole: true, uiToast: true, uiTouchHud: true, uiNoSelect: true, searchGuard: true,
    floatFocusBlur: false,
    keyExclusive: true, dmPresets: true, dmPauseOnInput: true, dmPresetList: null, dmActive: 0, tripleTapFs: true, keyVolHudHide: true, brightSmooth: true, officialRemap: true, officialTakeOver: false, officialKeys: {}, keyTakeAll: true, legacyRemap: false, volStep: 10, seekStep: 5
  };  Object.assign(DEFAULTS, window.__IB_DEFAULT_CFG__);

  const H = (k, v) => (window.__IB_HUD__ ? window.__IB_HUD__(k, v) : k);
  const ERGO = {
      holdThresholdMs: 340, rateCoalesceMs: 160,
      touchV3HoldMs: 280, touchV3LockSec: 10, touchV3SlidePx: 44,
      touchVolumeHoldMs: 900, touchAxisPx: 28, touchAxisRatio: 1.35,
      touchSlideScale: 420, touchHudSec: 3
    }

  const CORNER_SAFE = 140;

  const savedCfg = Store.get('cfg', null);
  let CFG = Object.assign({}, DEFAULTS, savedCfg || {});
  CFG.shortcuts = Object.assign({}, DEFAULTS.shortcuts, (savedCfg && savedCfg.shortcuts) || {});
  const upgrading = savedCfg && (!savedCfg.schema || savedCfg.schema < 2);
  if (upgrading) {
    CFG.fillMode = 'cover';
    CFG.searchMode = 'mobile';   
    CFG.searchFallbackTab = false;
    CFG.schema = 2;
    CFG.shortcuts.fillToggle = CFG.shortcuts.fillToggle || 'Shift+F';
    LOG('Migrate', 'v1.0 → v1.1：裁切铺满 / 移动版搜索已启用（弹幕键位随后由 v1.3 统一）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 3)) {
    CFG.fillMode = 'auto';            // 智能：横屏裁切 / 竖屏完整
    CFG.shortcuts = Object.assign({}, DEFAULTS.shortcuts, CFG.shortcuts);
    LOG('Migrate', 'v1.1 → v1.2：全屏改为「转发 B 站按钮 + video inline 样式」，已启用智能填充');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 4)) {
    CFG.searchMode = 'panel';        // 废弃 mobile / desktop / inpage 三种会跳转的落地方式
    CFG.searchFallbackTab = false;
    CFG.searchNewTab = false;
    CFG.autoPlay = true;
    LOG('Migrate', 'v1.2 → v1.3：零导航页内搜索 / 官方接口三连 / 自动播放');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 6)) {
    CFG.autoPlay = true;
    CORE.apStart = {}; CORE.apTries = 0;
    CORE.apPlayed = {}; CORE.apPaused = {};
    LOG('Migrate', 'v1.5 → v1.6：删除整套快捷发弹幕（交还官方）/ 自动起播改为静音起播 + 手势恢复音量');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 7)) {
    CORE.refreshDiag = null;
    LOG('Migrate', 'v1.6 → v1.6.1：R 刷新推荐限定首页 / 找真实 button.roll-btn / 验证卡片变化');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 8)) {
    CORE.apPlayed = {}; CORE.apPaused = {};
    LOG('Migrate', 'v1.6.1 → v1.6.2：起播成功后永久收手 / 用户暂停绝不抢播');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 9)) {
    CFG.rememberVolume = true;
    CORE.apPlayed = {}; CORE.apPaused = {};
    delete CFG.volumeTouched;
    LOG('Migrate', 'v1.6.2 → v1.6.3：音量记忆（用户调整即记 / 特性探测 / 防自反馈）+ 解除静音移出手势回调');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 10)) {
    CFG.hidePlaceholder = true;
    CFG.longPressCancelRate = true;
    CFG.officialHoldToNormal = true;
    CFG.holdThresholdMs = 340;
    LOG('Migrate', 'v1.6.3 → v1.7：空白容器填「占位提示」/ 长按相反档键回原速 / 官方长按 3× 松开回 1×');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 11)) {
    CFG.nativeSearchToggle = true;
    LOG('Migrate', 'v1.7 → v1.8：S 键改为唤出 B 站原生搜索下拉，再按一次关闭复原');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 12)) {
    CFG.nativeFallbackFloat = true;
    CFG.floatSuggest = true; CFG.floatHot = true; CFG.floatHistory = true;
    LOG('Migrate', 'v1.8.1 → v1.9：Shift+S 浮层搜索 / S 无原生框自动降级 / 联想词 + 分类结果');
  }
  delete CORE.autoPlayDone;
  delete CFG.volumeTouched;
  CFG.schema = 40;
// 无论旧配置存过什么，这版一律清干净，确保 A / Shift+Enter 不被任何残留键位占用
  ['dmQuick', 'dmQuickAlt', 'dmQuick2', 'danmuFocus', 'danmuQuick', 'danmuSend'].forEach(k => delete CFG.shortcuts[k]);
  CFG.shortcuts.floatSearch = CFG.shortcuts.floatSearch || 'Shift+S';
  ['dmColor', 'dmMode', 'dmFontsize', 'dmRemember', 'dmColorful', 'dmHex', 'dmAutoDowngrade'].forEach(k => delete CFG[k]);
  delete CFG.nativeFirst;
  CFG.rateList = (Array.isArray(CFG.rateList) && CFG.rateList.length) ? CFG.rateList : DEFAULTS.rateList.slice();
  /*档位表换代：只重置「从未自定义过」的旧默认 41 档表，自定义表原样保留。 */
  if (Array.isArray(CFG.rateList) && CFG.rateList.length === 41 &&
      Math.abs(Number(CFG.rateList[0]) - 0.0312) < 1e-9) {
    CFG.rateList = (window.__IB_RATE_TABLE__ || DEFAULTS.rateList).slice();
  }
  /* 运行时唯一镜像：桥 / 播放器 / 设置页都从这里读，杜绝「这头换挡那头没动」。 */
  try { window.__IB_RATE_SET_LIST__(CFG.rateList); } catch (e) {}
  try { window.__IB_RATE_LIST__ = CFG.rateList.slice(); } catch (e) {}
  /* 单一档位表：触控倍速档位由唯一档位表派生，不再维护第二套字面表。 */
  CFG.touchV3Rates = CFG.rateList.filter(function (r) { return r >= 1 && r <= (Number(CFG.touchRateCap) || 6); });
  CFG.blockedTids = Array.isArray(CFG.blockedTids) ? CFG.blockedTids : DEFAULTS.blockedTids.slice();
  CFG.blockedUps = Array.isArray(CFG.blockedUps) ? CFG.blockedUps : [];
  if (savedCfg && (savedCfg.blockAppBanner !== undefined || savedCfg.blockAppJump !== undefined)) {
    delete CFG.blockAppBanner;
    delete CFG.blockAppJump;
    LOG('Migrate', 'v2.0.5：已彻底移除防跳转 / 去 App 横幅全部功能、命令与配置键');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 16)) {
    ['touchRate', 'touchHoldMs', 'touchLockSec', 'touchSlidePx', 'touchSlideLocks'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    LOG('Migrate', 'v2.0.5 → v2.1.0：新增触控倍速（长按 2× / 锁定 / 滑动调档）与倍速写入仲裁');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 17)) {
    ['touchBrightVolume'].forEach(k => { if (CFG[k] === undefined) CFG[k] = DEFAULTS[k]; });
    LOG('Migrate', 'v2.1.1 → v2.1.2：移动端手势（左亮度 / 右音量 / 下滑解锁）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 18)) {
    delete CFG.webFullscreenFirst;
    LOG('Migrate', 'v2.1.2 → v2.1.3：弃用系统全屏 / 原生视频全屏');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 39)) {
    try {
      const cp = Store.get('consolePos', null);
      if (cp && cp.side === 'right') {
        const vh = window.innerHeight || 1024;
        const maxY = vh - 56 - CORNER_SAFE;
        if (!isFinite(cp.y) || cp.y > maxY) {
          cp.y = Math.round((vh - 56) / 2);
          Store.set('consolePos', cp);
          LOG('Migrate', '控制台位置：右下角禁区 → 右侧中部');
        }
      }
    } catch (_) {}
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 38)) {
    CFG.rateList = DEFAULTS.rateList.slice();
    CFG.touchRateCap = 6;
    CFG.touchV3Rates = DEFAULTS.rateList.filter(function (r) { return r >= 1 && r <= (Number(CFG.touchRateCap) || 6); });
    Object.keys(ERGO).forEach(k => { CFG[k] = ERGO[k]; });
    if (CFG.shortcuts && !CFG.shortcuts.bgPip) CFG.shortcuts.bgPip = 'p';
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.4.1 → v2.5.0：41 档倍速 / 触控上限 6× / 10 项微调固定 / 小窗快捷键 P');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 37)) {
    CFG.bgAutoPip = false;                 // 纠错写回，不是缺省补值
    ['bgPipButton', 'bgNativePlayer'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.4.0 → v2.4.1：停用假自动 PiP / 新增手势内建窗与原生播放器开关');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 36)) {
    ['bgPlay', 'bgAutoPip', 'bgExitOnReturn', 'bgMediaSession', 'bgMetadata', 'bgPrewarm'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.10 → v2.4.0：新增后台小窗 / Media Session 控制中心');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 35)) {
    ['touchKillVolHud', 'touchOwnVolume'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.9 → v2.3.10：新增白胶囊屏蔽 / 实例层音量接管');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 34)) {
    CFG.touchNeutralizeNativeEnd = false;      // 不是「缺省补值」，是纠错写回
    ['touchVolumeHold', 'touchVolumeHoldMs', 'touchVolumePin'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.8 → v2.3.9：净化 end 强制关 / 启用音量巩固守卫');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 33)) {
    if (CFG.touchNeutralizeNativeEnd === undefined) CFG.touchNeutralizeNativeEnd = DEFAULTS.touchNeutralizeNativeEnd;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.7 → v2.3.8：松手净化原生 HUD / 竖条去过渡');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 32)) {
    ['touchAxisPx', 'touchAxisRatio', 'touchSlideScale', 'touchHudSec', 'touchSeekPass'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.6 → v2.3.7：轴向锁定 / 长按提示 3s / 水平让行 B 站 seek');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 29)) {
    CFG.touchReleaseEnd = true;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.3 → v2.3.4：松手事件完整放行给 B 站，防止手势状态机卡死');
  }
// 改为手势激活后独占事件（capture + stopImmediatePropagation），并补新音量档位。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 27)) {
    CFG.touchBlockNative = true;
    if (typeof CFG.touchVolume !== 'number' || !isFinite(CFG.touchVolume)) CFG.touchVolume = 0.8;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.1 → v2.3.2：独占原生音量手势 / 下滑锁定语义 / 亮度与音量百分比 HUD');
  }
// 定位到旧 inControl() 的 [class*=] 宽通配沿祖先链误杀全部 touchstart。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 26)) {
    CFG.touchBrightVolume = true;
    CFG.touchV3 = true;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.0 → v2.3.1：控件判定改几何 / 亮度手势恢复 / 诊断记录 rejectTarget');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 25)) {
    CFG.touchBrightVolume = true; CFG.touchSlideLocks = true; CFG.touchRate = true;
    CFG.touchV3 = true; CFG.touchLockRate = 0;
    CFG.gestureLayer = false; CFG.tapPassthrough = false;   
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.2.0 → v2.3.0：按调研重装移动端触控（绑元素 / passive:false / 放行元素全屏）');
  }
// 触控键默认关闭，并清理残留状态。
// 相关容器在启动时清除。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 24)) {
    ['gestureLayer', 'tapPassthrough', 'touchRate', 'touchBrightVolume',
     'touchSlideLocks', 'dmClipEnabled'].forEach(k => { CFG[k] = false; });
    CFG.touchLockRate = 0;
    delete CFG.dmArea;
    try { Store.set('cfg', CFG); } catch (e) {}   
    LOG('Migrate', 'v2.1.8 → v2.2.0：触控层整套停用 / B 站原生交互完整恢复');
    try {
      document.querySelectorAll('.ib-touchzone,.ib-dm-pass,.ib-dm-clip,.ib-gl-host')
        .forEach(el => el.classList.remove('ib-touchzone', 'ib-dm-pass', 'ib-dm-clip', 'ib-gl-host'));
    } catch (e) {}
  }
// 无法暂停。补「短按透传」：未成手势的短按合成 click / dblclick 到下层 B 站元素。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 23)) {
    if (CFG.tapPassthrough === undefined) CFG.tapPassthrough = true;
    LOG('Migrate', 'v2.1.7 → v2.1.8：短按透传（单击显隐工具栏 / 双击暂停交还 B 站）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 22)) {
    if (CFG.gestureLayer === undefined) CFG.gestureLayer = (savedCfg.dmClipEnabled !== false);
    delete CFG.dmArea;                  
    LOG('Migrate', 'v2.1.6 → v2.1.7：独占顶层手势区 / 屏占比联动 B 站设置 / 倍速可写性诊断');
    try {
      document.querySelectorAll('.ib-dm-pass,.ib-dm-clip').forEach(el =>
        el.classList.remove('ib-dm-pass', 'ib-dm-clip'));
    } catch (e) {}
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 21)) {
    if (CFG.dmClipEnabled === undefined) CFG.dmClipEnabled = true;
    if (!CFG.dmArea) CFG.dmArea = 0.25;
    LOG('Migrate', 'v2.1.5 → v2.1.6：document-start 前置注册 / 弹幕遮罩裁剪 / 零点击解除静音');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 20)) {
    LOG('Migrate', 'v2.1.4 → v2.1.5：触控监听提升 window 层 / 修 shadow DOM 误杀 / unmute 手势层');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 19)) {
    try {
      document.querySelectorAll('.ib-webfull,.ib-webfull-on').forEach(el => {
        el.classList.remove('ib-webfull');
      });
      document.documentElement.classList.remove('ib-webfull-on');
    } catch (e) {}
    LOG('Migrate', 'v2.1.3 → v2.1.4：撤回播放器容器布局强改，清理残留 class');
  }
  CORE.barPos = Store.get('barPos', null);
  if (CORE.barPos && typeof CORE.barPos.y === 'number' && CORE.barPos.y < 160) {
    CORE.barPos = null; Store.del('barPos');
    LOG('Migrate', '已复位会遮挡搜索框的专注条位置');
  }
  let zoneCache = Store.get('zoneCache', {}) || {};
  const save = () => Store.set('cfg', CFG);

/* ── 通用工具 ── */
  const $ = (s, r) => {
    const el = (r || document).querySelector(s);
    if (el) return el;
/* 对已不存在的节点返回脱离文档的占位元素，让属性赋值 / 事件绑定静默失效。 */
    if (!$.__ghost) $.__ghost = document.createElement('div');
    return $.__ghost;
  };
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  let rootsCache = null, rootsAt = 0;
  function collectRoots() {
    const now = Date.now();
    if (rootsCache && now - rootsAt < 900) return rootsCache;
    const roots = [document];
    try { document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); }); } catch (e) {}
    rootsCache = roots; rootsAt = now;
    return roots;
  }
  function deepFind(sel) {
    const out = [];
    collectRoots().forEach(r => { try { out.push.apply(out, r.querySelectorAll(sel)); } catch (e) {} });
    return out;
  }
  function cardRoots() {
    const out = collectRoots().slice();
    try {
      const bw = document.getElementById('ib');
      const sr = bw && bw.shadowRoot;
      if (sr) {
        if (out.indexOf(sr) < 0) out.push(sr);
        try {
          sr.querySelectorAll('*').forEach(function (el) {
            if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
          });
        } catch (e) {}
      }
    } catch (e) {}
    return out;
  }
  function cardFind(sel) {
    const out = [];
    cardRoots().forEach(function (r) {
      try { out.push.apply(out, r.querySelectorAll(sel)); } catch (e) {}
    });
    return out;
  }
  function firstMatch(sels) {
    for (const s of sels) { try { const el = $(s) || deepFind(s)[0]; if (el) return el; } catch (e) {} }
    return null;
  }
  function addStyle(css, id) {
    if (document.getElementById(id)) return document.getElementById(id);
    if (CAP.style) {
      try { const el = GM_addStyle(css); if (el) { el.id = id; return el; } } catch (e) {}
    }
    const s = document.createElement('style');
    s.id = id; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
    return s;
  }
  const SHADOW_STYLE_ID = 'ib-page-css-sh';
  const SHADOW_BOUND = (typeof WeakSet === 'function') ? new WeakSet() : null;
  let shadowCssAt = 0;
  const IB_CARD_SHADOW_CSS = `
    /* 卡片操作按钮横排等距。 */
    /*三键都是卡片直接子元素，卡片必须自己是包含块。 */
    .ib-card--feed { --ib-i: 10px; --ib-s: 30px; position:relative!important; }
    .ib-card--feed > .ib-blk,
    .ib-card--feed > .ib-native-x,
    .ib-card--feed > .ib-more-proxy {
      position:absolute!important;
      top:var(--ib-btn-top,auto)!important; left:auto!important; bottom:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important;
      width:26px!important; height:26px!important; z-index:41!important;
    }
    /*从右往左：× / ＋ / ⋮，三档共用 bottom，与 UP 名同一行。 */
    .ib-card--feed > .ib-native-x  { right:var(--ib-i, 10px)!important; }
    .ib-card--feed > .ib-blk       { right:calc(var(--ib-i, 10px) + 36px)!important; }
    .ib-card--feed > .ib-more-proxy{ right:calc(var(--ib-i, 10px) + 72px)!important; }
    /* 打包层 Vue ⋮ 保留 DOM（click 转发要用、布局盒不塌），只隐身不移除，
       避免破坏 vnode；opacity 而非 display:none 才能让菜单定位不飞到左上角。 */
    .ib-card--feed .video-card__more-btn,
    .ib-card--feed [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important;
    }
    .ib-more-proxy { border:0; padding:0; margin:0; cursor:pointer;
      background:transparent; color:var(--ib-text-1, inherit);
      border-radius:var(--ib-radius-full, 9999px); box-sizing:border-box; }
    .ib-more-proxy > svg { width:15px!important; height:15px!important; display:block!important;
      pointer-events:none!important; }
    .ib-more-proxy:hover, .ib-more-proxy:active { background:var(--ib-fill-2, transparent); }
    /*播放页右侧视频栏：× / ＋ / ⋮ 三个按钮竖排在视频容器左侧。
       用卡片 padding-left + box-sizing:border-box 让内容区自己收缩 24px，
       总宽不变 → 不会像 4.2.3.5 之前给封面写 margin-left:24px 那样把画面
       撑出卡片、盖住标题。按钮皮肤仍走 --ib-* 变量，随毛玻璃 / 透明度 /
       模糊强度 / 主题色一起变化（4.2.3.5 的 UI 统一化不被破坏）。 */
    .ib-card--side { --ib-i: 6px; --ib-s: 30px;
      position:relative!important; padding-left:24px!important; box-sizing:border-box!important; }
    .ib-card--side :is(video, img) { max-width:100%!important; box-sizing:border-box!important; }
    .ib-card--side > .ib-blk[class],
    .ib-card--side > .ib-native-x[class],
    .ib-card--side > .ib-more-proxy[class] {
      position:absolute!important; left:1px!important; right:auto!important;
      bottom:auto!important; margin:0!important;
      width:20px!important; height:20px!important;
      min-width:20px!important; min-height:20px!important;
      z-index:41!important; pointer-events:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important; }
    .ib-card--side > .ib-native-x[class] { top:8px!important; }
    .ib-card--side > .ib-blk[class] { top:32px!important; }
    .ib-card--side > .ib-more-proxy[class] { top:56px!important; }
    .ib-card--side .video-card__more-btn,
    .ib-card--side [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important; }
    .ib-card--side > .ib-more-proxy[class] > svg { width:12px!important; height:12px!important; }
    .ib-card--side > .ib-blk[class] > svg,
    .ib-card--side > .ib-native-x[class] > svg { width:13px!important; height:13px!important; }
    .ib-blk, .ib-native-x { display:flex!important; align-items:center!important; justify-content:center!important;
      box-sizing:border-box!important; border-radius:50%!important; width:26px!important; height:26px!important;
      line-height:1!important; font-size:19px!important; padding:0!important; }
    .ib-blk svg, .ib-native-x svg { width:15px!important; height:15px!important; display:block!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2.2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important; pointer-events:none!important; }
    .ib-removed { position:relative!important; }
    .ib-removed-ph { position:absolute!important; inset:0!important; z-index:2!important;
      display:flex!important; flex-direction:column!important; align-items:center!important;
      justify-content:center!important; gap:8px!important; box-sizing:border-box!important;
      padding:12px!important; text-align:center!important; cursor:default!important;
      border-radius:var(--ib-media-radius, var(--ib-radius, 12px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1, #18191c)!important;
      backdrop-filter:blur(20px)!important; -webkit-backdrop-filter:blur(20px)!important;
      font-size:13px!important; font-weight:600!important; }
    .ib-removed-ph .ib-removed-title { opacity:.92; letter-spacing:.5px; }
    /*× 的占位卡与专注模式占位卡视觉上分开 */
    .ib-dislike-ph .ib-removed-title { color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-dislike-ph { border-color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-removed-undo { display:inline-flex!important; align-items:center!important; gap:5px!important;
      padding:4px 12px!important; border:0!important; border-radius:999px!important;
      background:var(--ib-fill-2, rgba(128,128,128,.18))!important;
      color:var(--ib-text-1, #18191c)!important; font-size:12.5px!important;
      font-weight:600!important; cursor:pointer!important; pointer-events:auto!important; }
    .ib-removed-undo svg { width:13px!important; height:13px!important; fill:none!important;
      stroke:currentColor!important; stroke-width:2!important; stroke-linecap:round!important; }
    /*跟随主题变量，不写死白色文字 */
    .ib-removed-undo:hover { background:var(--ib-theme-color, #00a1d6)!important; color:var(--ib-bg, #fff)!important; }
    /* 顶部搜索栏注入到独立 shadow，外部样式不生效。 */
    [data-top-bar-search], [data-top-bar-search-content] {
      opacity:0!important; transition:none!important; will-change:transform,opacity;
    }
  `;

  /* ──专注模式专用样式 ────────────────────────────────────────
     必须注入 cardRoots()（含 #ib 的 shadowRoot）：首页视频卡片与原生 Dock
     都住在那里，PAGE_CSS 因历史原因被排除，写在里面等于没写。 */
  const IB_FOCUS_CSS = `
    .ib-float-hide:not(.ib-ph) { display:none!important; }
    .ib-float-hide.ib-ph { position:relative!important; overflow:hidden!important; }
    .ib-float-hide.ib-ph > *:not(.ib-hide-ph) {
      visibility:hidden!important; opacity:0!important; pointer-events:none!important; }
    .ib-hide-ph { display:none!important; }
    .ib-float-hide.ib-ph > .ib-hide-ph,
    .ib-removed > .ib-removed-ph.ib-hide-ph {
      display:flex!important; position:absolute!important; inset:0!important;
      z-index:2147483001!important; flex-direction:column!important;
      align-items:center!important; justify-content:center!important; gap:4px!important;
      padding:10px 12px!important; box-sizing:border-box!important; text-align:center!important;
      pointer-events:none!important; overflow:hidden!important;
      border:1px solid var(--ib-border-color, rgba(127,130,145,.22))!important;
      border-radius:var(--ib-media-radius, var(--ib-radius, 14px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1, #18191c)!important;
      backdrop-filter:blur(24px) saturate(.8)!important;
      -webkit-backdrop-filter:blur(24px) saturate(.8)!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.10)!important; }
    .ib-hide-ph .ib-ph-art { width:min(46%, 108px)!important; height:auto!important;
      max-height:48%!important; object-fit:contain!important; opacity:.94!important;
      margin-bottom:4px!important; border-radius:12px!important; }
    .ib-removed-ph.ib-hide-ph::before { content:''!important;
      width:96px!important; height:96px!important; max-height:46%!important;
      background:var(--ib-focus-img) center/contain no-repeat!important;
      opacity:.94!important; margin-bottom:4px!important; }
    .ib-hide-ph .ib-ph-txt, .ib-removed-ph .ib-removed-title {
      font-size:13px!important; font-weight:700!important; letter-spacing:.04em!important;
      line-height:1.45!important; opacity:.94!important; }
    .ib-hide-ph .ib-ph-why { font-size:10.5px!important; line-height:1.35!important;
      opacity:.62!important; max-width:92%!important; overflow:hidden!important;
      text-overflow:ellipsis!important; white-space:nowrap!important; margin-top:2px!important; }
    .ib-hide-ph .ib-ph-undo, .ib-removed-undo { pointer-events:auto!important;
      margin-top:5px!important; padding:2px 10px!important; font-size:10.5px!important;
      line-height:1.5!important; color:inherit!important; opacity:.55!important;
      background:transparent!important; border:0!important; border-radius:999px!important;
      cursor:pointer!important; }
    .ib-hide-ph .ib-ph-undo:hover { opacity:.9!important; text-decoration:underline!important; }
    /* 开启专注模式：× / ＋ / ⋮ 三个按钮一次性静态退场，不再反复改 inline style */
    .ib-focus-card :is(.ib-blk, .ib-native-x, .ib-native-x--injected, [data-ib-blk],
      .video-card__more-btn, [data-layout-edit-target="video-card-more"]),
    .ib-float-hide.ib-ph :is(.ib-blk, .ib-native-x, [data-ib-blk],
      .video-card__more-btn, [data-layout-edit-target="video-card-more"]) {
      display:none!important; }
    /* Dock 专注按钮：皮肤完全来自原生 .dock-item，这里只约束内部图标与状态点 */
    [data-ib-focus-dock] .dock-item-icon-wrap { display:flex!important;
      align-items:center!important; justify-content:center!important; }
    [data-ib-focus-dock] svg { width:22px!important; height:22px!important;
      display:block!important; pointer-events:none!important; }
    [data-ib-focus-dock] .ib-focus-dock-txt { display:none!important; }
    [data-ib-focus-dock]::after { content:''!important; position:absolute!important;
      right:5px!important; top:5px!important; width:6px!important; height:6px!important;
      border-radius:50%!important; background:var(--ib-theme-color, #22c55e)!important;
      opacity:0!important; transition:opacity .2s ease!important; }
    [data-ib-focus-dock].active::after { opacity:1!important; background:#fff!important; }
    .ib-tree-desc { display:block!important; font-size:10px!important; line-height:1.25!important;
      font-weight:400!important; opacity:.56!important; margin-top:1px!important;
      overflow:hidden!important; text-overflow:ellipsis!important; white-space:nowrap!important; }
    .ib-tree-l1-ico, .ib-tree-l2-ico { display:flex!important; align-items:center!important;
      justify-content:center!important; flex:0 0 20px!important; width:20px!important;
      height:20px!important; margin-right:8px!important; color:inherit!important; }
    .ib-tree-l1-ico svg, .ib-tree-l2-ico svg { width:20px!important; height:20px!important;
      display:block!important; pointer-events:none!important; }
    .ib-sec-title { display:flex!important; align-items:center!important; gap:8px!important;
      flex-wrap:wrap!important; }
    .ib-sec-name { font-weight:600!important; }
    .ib-sec-ico { display:inline-flex!important; flex:0 0 18px!important;
      color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-sec-ico svg { width:18px!important; height:18px!important; display:block!important;
      pointer-events:none!important; }
    .ib-sec-desc { font-size:11px!important; font-weight:400!important; opacity:.56!important; }
    .ib-search-go { position:absolute!important; right:8px!important; top:50%!important;
      transform:translateY(-50%)!important; display:flex!important; align-items:center!important;
      justify-content:center!important; width:30px!important; height:30px!important;
      padding:0!important; border:0!important; border-radius:50%!important;
      background:transparent!important; color:var(--ib-text-3, #9499a0)!important;
      cursor:pointer!important; pointer-events:auto!important; z-index:3!important; }
    .ib-search-go:hover { color:var(--ib-theme-color, #00a1d6)!important;
      background:var(--ib-fill-2, rgba(127,130,145,.16))!important; }
    .settings-search, .ib-settings-finder-box, .ib-panel-search-wrap { position:relative!important; }
    .ib-settings-finder-input { padding-right:44px!important; box-sizing:border-box!important; }
    /* 只封 BewlyBewly 原生 About 残留内容，不碰 Ibili 自有关于页。 */
    img[src*="contributors"], .link-card,
    .third-party-license-list, .third-party-license-item,
    [class*="contributors"], .version-reminder-trigger { display:none!important; }
    /* Dock 与原生同构：单列不换行，注入按钮不撑宽 */
    .dock-content-inner { display:flex!important; flex-direction:column!important;
      flex-wrap:nowrap!important; align-items:center!important; }
    .ib-focus-dock-host { flex:none!important; width:auto!important; }
    .ib-focus-dock-host .dock-item-icon-wrap,
    [data-ib-focus-dock] .dock-item-icon-wrap { display:grid!important;
      place-items:center!important; }
    [data-ib-focus-dock] svg { width:1.2em!important; height:1.2em!important;
      font-size:calc(var(--ib-base-font-size, 16px) * 1.25)!important; }
    /* 向左显示文字：hover 与点击后聚焦都生效（iPad 无 hover） */
    .ib-focus-dock-host:hover > .b-tooltip,
    .ib-focus-dock-host:focus-within > .b-tooltip,
    .ib-focus-dock-host .dock-item:focus-visible ~ .b-tooltip { opacity:1!important;
      visibility:visible!important; }
    /*显示态必须保留垂直居中位移。上一版在这里写 transform:none，
       把下面 top:50% + translateY(-50%) 覆盖掉了，文字整体偏下。 */
    .ib-focus-dock-host:hover > .b-tooltip,
    .ib-focus-dock-host:focus-within > .b-tooltip,
    .ib-focus-dock-host .dock-item:focus-visible ~ .b-tooltip {
      transform:translateY(-50%)!important; margin-top:0!important; }
    .ib-focus-dock-host > .b-tooltip { right:calc(100% + .5em)!important;
      left:auto!important; top:50%!important; bottom:auto!important;
      transform:translateY(-50%)!important; margin-top:0!important;
      line-height:1.25!important; white-space:nowrap!important; }

    .ib-media-wrap { display:flex!important; flex-direction:column!important; gap:8px!important; }
    .ib-media-grid { display:grid!important; grid-template-columns:repeat(auto-fill,minmax(84px,1fr))!important;
      gap:8px!important; width:100%!important; }
    .ib-media-tile { display:flex!important; flex-direction:column!important; align-items:center!important;
      gap:5px!important; padding:6px 4px 7px!important; box-sizing:border-box!important;
      border:2px solid transparent!important; border-radius:12px!important; cursor:pointer!important;
      background:var(--ib-fill-1, rgba(127,130,145,.08))!important; color:inherit!important;
      font:inherit!important; transition:border-color .18s ease,transform .18s ease!important; }
    .ib-media-tile:hover { transform:translateY(-2px)!important; }
    .ib-media-tile.ib-on { border-color:var(--ib-theme-color, #22c55e)!important;
      background:var(--ib-fill-2, rgba(127,130,145,.16))!important; }
    .ib-media-pic { display:flex!important; align-items:center!important; justify-content:center!important;
      width:100%!important; aspect-ratio:1/1!important; overflow:hidden!important;
      border-radius:8px!important; background:var(--ib-fill-2, rgba(127,130,145,.12))!important; }
    .ib-media-pic img { width:100%!important; height:100%!important; object-fit:contain!important; display:block!important; }
    .ib-media-none { display:flex!important; align-items:center!important; justify-content:center!important;
      width:100%!important; aspect-ratio:1/1!important; border-radius:8px!important;
      background:var(--ib-fill-2, rgba(127,130,145,.12))!important; color:var(--ib-text-3,#9499a0)!important;
      font-size:18px!important; }
    .ib-media-name { font-size:10.5px!important; line-height:1.25!important; opacity:.78!important;
      max-width:100%!important; overflow:hidden!important; text-overflow:ellipsis!important;
      white-space:nowrap!important; text-align:center!important; }
    .ib-media-custom { font-size:11px!important; opacity:.66!important; margin-top:3px!important; }
    .ib-txt { width:100%; box-sizing:border-box; padding:7px 10px; border-radius:10px;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.22));
      background:var(--ib-fill-1, rgba(127,130,145,.08)); color:inherit; font-size:12px; }
  `;
  /*兜底守护收窄。原生 Vue 菜单项已删除；万一旧存档让 Vue 又渲染出
     BewlyBewly 残留的 About 组件，只精确隐藏它特有的贡献者墙 / 链接卡 / 第三方
     许可列表。绝不再按「关于」标题一刀切隐藏，也绝不再删除 [data-ib-about]、
     .ibs-about —— 那两个是 Ibili 自有关于页。 */
  function ibBanAboutNodes() {
    var SEL = 'img[src*="contributors"], .link-card,' +
      '.third-party-license-list, .third-party-license-item,' +
      '[class*="contributors"], .version-reminder-trigger';
    try {
      cardRoots().forEach(function (r) {
        if (!r.querySelectorAll) return;
        try {
          Array.prototype.forEach.call(r.querySelectorAll(SEL), function (n) {
            n.style.setProperty('display', 'none', 'important');
          });
        } catch (e) {}
      });
    } catch (e) {}
  }
  function injectFocusCss() {
    try { ibBanAboutNodes(); } catch (e) {}
    let n = 0;
    try {
      cardRoots().forEach(function (r) {
        try {
          const head = (r === document) ? (document.head || document.documentElement) : r;
          let st = r.getElementById ? r.getElementById('ib-focus-css') :
            (r.querySelector ? r.querySelector('#ib-focus-css') : null);
          if (!st || !st.isConnected) {
            st = document.createElement('style');
            st.id = 'ib-focus-css';
            st.setAttribute('data-ib-focus', '1');
            st.textContent = IB_FOCUS_CSS;
            head.appendChild(st); n++;
          }
        } catch (e) {}
      });
    } catch (e) {}
    try {
      if (typeof MutationObserver === 'function' && !window.__ibAboutBanMo) {
        window.__ibAboutBanMo = new MutationObserver(function () {
          try { ibBanAboutNodes(); } catch (e) {}
        });
        var tg = [document.documentElement];
        try {
          cardRoots().forEach(function (r) { if (r !== document && r.documentElement) tg.push(r.documentElement); });
        } catch (e) {}
        tg.forEach(function (t) {
          try { window.__ibAboutBanMo.observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-settings-title'] }); } catch (e) {}
        });
      }
    } catch (e) {}
    return n;
  }

  function injectP1xCssToAllRoots() {
    let n = 0;
    cardRoots().forEach(function (r) {
      try {
        const head = (r === document) ? (document.head || document.documentElement) : r;
        const get = r.getElementById ? r.getElementById.bind(r) : null;
        let st = get ? get('ib-p1x-css') : (r.querySelector ? r.querySelector('#ib-p1x-css') : null);
        if (!st || !st.isConnected) {
          st = document.createElement('style'); st.id = 'ib-p1x-css';
          st.setAttribute('data-ib-p1x', '1'); st.textContent = IB_CARD_SHADOW_CSS;
          head.appendChild(st); n++;
        }
      } catch (e) {}
    });
    return n;
  }
  function injectPageCssToShadows(force) {
    const now = Date.now();
    if (!force && now - shadowCssAt < 900) return 0;
    shadowCssAt = now;
    try { injectP1xCssToAllRoots(); } catch (e) {}
    let n = 0;
    try {
      const roots = [];
      document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); });
      roots.forEach(r => {
        try {
          let st = r.getElementById ? r.getElementById(SHADOW_STYLE_ID) : r.querySelector('#' + SHADOW_STYLE_ID);
          if (!st || !st.isConnected) {
            st = document.createElement('style');
            st.id = SHADOW_STYLE_ID;
            st.setAttribute('data-ib-page-css', '1');
            st.textContent = PAGE_CSS;
            r.appendChild(st);
            n++;
            try { rootsCache = null; } catch (e) {}
          }
          if (SHADOW_BOUND && !SHADOW_BOUND.has(r)) {
            SHADOW_BOUND.add(r);
            r.addEventListener('click', onBlockClickCapture, true);
            try { r.addEventListener('click', onNativeXClickCapture, true); } catch (e) {}
          }
        } catch (e) {}
      });
    } catch (e) {}
    return n;
  }
  try { window.__IB_INJECT_PAGE_CSS__ = injectPageCssToShadows; } catch (e) {}
  function fire(el, type) {
    try {
      const E = (typeof PointerEvent === 'function') ? PointerEvent : MouseEvent;
      el.dispatchEvent(new E(type, { bubbles: true, cancelable: true, view: window, pointerType: 'touch' }));
    } catch (e) {
      try { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window })); } catch (_) {}
    }
  }
  async function copyText(text) {
    if (!text) return toast('没有可复制的内容');
    try {
      if (CAP.clipboard) await navigator.clipboard.writeText(text);
      else throw new Error('no clipboard api');
      toast('已复制到剪贴板');
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        toast('已复制到剪贴板');
      } catch (_) { toast('复制失败，请长按链接手动复制'); }
    }
  }
  function biliFetch(url) {
    return new Promise((resolve, reject) => {
      fetch(url, { credentials: 'include' })
        .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
        .then(resolve)
        .catch(err => {
          if (CAP.xhr) {
            try {
              GM_xmlhttpRequest({
                method: 'GET', url: url,
                onload: r => { try { resolve(JSON.parse(r.responseText)); } catch (e) { reject(e); } },
                onerror: () => reject(err)
              });
              return;
            } catch (e) {}
          }
          reject(err);
        });
    });
  }
  function currentBvid() {
    const m = (location.pathname + location.search).match(/BV[0-9A-Za-z]{10}/);
    if (m) return m[0];
    try { return pageWindow().__INITIAL_STATE__?.bvid || ''; } catch (e) { return ''; }
  }

  function getCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  function md5(str) {
    const b = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) b.push(c);
      else if (c < 0x800) b.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        b.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else b.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    const bitLen = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    for (let i = 0; i < 8; i++) b.push(Math.floor(bitLen / Math.pow(256, i)) & 255);
    const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
      4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    const K = [];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    const W = new Array(16);
    for (let off = 0; off < b.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = (b[off+i*4] | (b[off+i*4+1] << 8) | (b[off+i*4+2] << 16) | (b[off+i*4+3] << 24)) >>> 0;
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5*i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3*i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7*i) % 16; }
        const sum = (A + F + K[i] + W[g]) >>> 0;
        const rot = ((sum << S[i]) | (sum >>> (32 - S[i]))) >>> 0;
        const t = D; D = C; C = B; B = (B + rot) >>> 0; A = t;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const hex = n => { let s = ''; for (let i = 0; i < 4; i++) s += ((n >>> (i*8)) & 255).toString(16).padStart(2, '0'); return s; };
    return hex(a0) + hex(b0) + hex(c0) + hex(d0);
  }
  const MIXIN_KEY_ENC_TAB = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,
    12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52];
  async function getWbiKey() {
    if (CORE.wbiKeys && Date.now() - CORE.wbiAt < 3600000) return CORE.wbiKeys;
    const r = await biliFetch('https://api.bilibili.com/x/web-interface/nav');
    const img = (r && r.data && r.data.wbi_img && (r.data.wbi_img.img_url || r.data.wbi_img.imgUrl)) || '';
    const sub = (r && r.data && r.data.wbi_img && (r.data.wbi_img.sub_url || r.data.wbi_img.subUrl)) || '';
    const ik = img.split('/').pop().split('.')[0], sk = sub.split('/').pop().split('.')[0];
    if (!ik || !sk) throw new Error('无法取得 WBI 密钥（可能未登录或网络受限）');
    const raw = ik + sk;
    CORE.wbiKeys = MIXIN_KEY_ENC_TAB.map(i => raw[i]).join('').slice(0, 32);
    CORE.wbiAt = Date.now();
    return CORE.wbiKeys;
  }
  function signWbi(params, mixin) {
    const p = Object.assign({}, params, { wts: Math.round(Date.now() / 1000) });
    const q = Object.keys(p).sort().map(k =>
      encodeURIComponent(k) + '=' + encodeURIComponent(String(p[k]).replace(/[!'()*]/g, ''))
    ).join('&');
    return q + '&w_rid=' + md5(q + mixin);
  }
  const POST_BASES = ['https://www.bilibili.com', 'https://api.bilibili.com'];
  const postBody = obj => Object.keys(obj).map(k =>
    encodeURIComponent(k) + '=' + encodeURIComponent(obj[k])).join('&');
  function biliPostOnce(url, obj) {
    return fetch(url, { method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: postBody(obj) })
      .then(r => r.text())
      .then(txt => {
        try { return JSON.parse(txt); }
        catch (e) { return { code: -999, message: '响应不是 JSON（可能被风控拦截或返回 HTML）' }; }
      });
  }
  async function biliPostSmart(path, obj) {
    /* 收敛：拿到业务响应即结束；仅传输层失败（抛错 / 非 JSON）才换通道 */
    async function once(url) {
      try { return await biliPostOnce(url, obj); }
      catch (e) { return { code: -998, message: e.message }; }
    }
    let r = await once(POST_BASES[0] + path);
    if (r && r.code !== -998 && r.code !== -999) return Object.assign({}, r, { __via: 'www.bilibili.com' });
    let last = r;
    r = await once(POST_BASES[1] + path);
    if (r && r.code !== -998 && r.code !== -999) return Object.assign({}, r, { __via: 'api.bilibili.com' });
    last = r || last;
    if (CAP.xhr && typeof GM_xmlhttpRequest === 'function') {
      try {
        const g = await new Promise(resolve => {
          GM_xmlhttpRequest({
            method: 'POST', url: 'https://api.bilibili.com' + path, data: postBody(obj),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded',
              'Cookie': document.cookie, 'Referer': 'https://www.bilibili.com/' },
            onload: x => { try { resolve(JSON.parse(x.responseText)); } catch (e) { resolve({ code: -999, message: '扩展通道响应异常' }); } },
            onerror: () => resolve({ code: -998, message: '扩展通道网络失败' })
          });
        });
        if (g && g.code === 0) { LOG('Post', '成功通道 GM_xhr'); return Object.assign({}, g, { __via: 'GM_xhr' }); }
        last = g || last;
      } catch (e) { LOG('Post', 'GM_xhr 兜底异常：' + e.message); }
    }
    return last || { code: -998, message: '所有请求通道均失败' };
  }
// 支持完整 URL 调用。
  function biliPost(url, obj) {
    try { const u = new URL(url, location.href); return biliPostSmart(u.pathname + u.search, obj); }
    catch (e) { return biliPostSmart(url, obj); }
  }

  const PAGE_CSS = `
    /* 浮层打开时保持容器可见，确保快捷键可输入。 */
    html.ib-float-open #ib-root { visibility: visible !important; }
    /* 聚焦模式：浮层外模糊并禁交互，浮层自身不参与滤镜。 */
    html.ib-fs-focus-blur body > *:not(#ib-root) {
      filter: blur(9px) saturate(.86) brightness(.94) !important;
      -webkit-filter: blur(9px) saturate(.86) brightness(.94) !important;
      pointer-events: none !important;
      transition: filter .18s ease, -webkit-filter .18s ease !important;
    }
    /* 顶部搜索栏初始 0，由 --ib-search-p / inline 进度驱动渐入，
       搜索页模式范围在屏内时绝不同时出现两个搜索框。 */
    [data-top-bar-search], [data-top-bar-search-content] {
      opacity:0!important; transition:none!important;
      will-change:transform,opacity;
    }
    html.ib-noselect body, html.ib-noselect body *:not(input):not(textarea):not(select):not([contenteditable]) {
      -webkit-user-select:none!important; user-select:none!important; }
    html body input, html body textarea, html body select,
    html body [contenteditable]:not([contenteditable="false"]) {
      -webkit-user-select:text!important; user-select:text!important; }
    img, svg, canvas, video, audio, picture, iframe, button, [role="button"],
    [data-ib-noselect], [class*="icon"], [class*="bpx-player-ctrl-btn"] {
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-touch-callout:none!important; }
    img, svg, a { -webkit-user-drag:none!important; }
    @supports selector(:has(*)) {
      html body :is(p,span,div,h1,h2,h3,h4,h5,h6,li,dd,dt,blockquote,figcaption,td,th,label,code,pre,time,small,em,strong,b,i,a):not(:has(*)):not(:empty):not(button):not([role="button"]):not([data-ib-noselect]):not([class*="icon"]):not([class*="btn"]):not([class*="ctrl"]) {
        -webkit-user-select:text!important; user-select:text!important; }
    }
    @supports not (selector(:has(*))) {
      html body :is(p,h1,h2,h3,h4,h5,h6,li,dd,dt,blockquote,figcaption,td,th,label,code,pre,time,small,em,strong,b,i):not(:empty):not(button):not([data-ib-noselect]):not([class*="icon"]):not([class*="btn"]):not([class*="ctrl"]) {
        -webkit-user-select:text!important; user-select:text!important; }
    }
    /* 专注模式样式统一由 IB_FOCUS_CSS 注入（含 #ib shadow root） */
    .ib-float-card { position:relative; }
    .ib-blk { position:absolute; z-index:30; width:24px; height:24px; padding:0;
      border:none; border-radius:50%; background:transparent;
      color:var(--ib-text-3, #9499a0); font-size:19px; line-height:24px; text-align:center;
      cursor:pointer; opacity:.9; -webkit-tap-highlight-color:transparent;
      transition:opacity .15s ease, color .15s ease, background .15s ease; }
    .ib-blk:hover, .ib-blk:active { opacity:1; color:var(--ib-theme-color); background:var(--ib-theme-color-10); }
    .ib-blk--feed, .ib-blk--side { left:6px; bottom:5px; right:auto; top:auto; }
    .ib-native-x {
      position:absolute!important; right:8px; bottom:5px; left:auto!important; top:auto!important;
      z-index:40!important; width:24px!important; height:24px!important; padding:0!important;
      border:none!important; background:transparent!important;
      color:var(--ib-text-3, #9499a0)!important; font-size:19px!important;
      line-height:24px!important; text-align:center!important;
      opacity:.9!important; cursor:pointer!important; pointer-events:auto!important;
    }
    .ib-native-x:hover, .ib-native-x:active { opacity:1!important; color:var(--ib-theme-color)!important; }
    html.ib-fill::before { display:none!important; }
    /* 视觉亮度用样式表 !important + CSS 变量，不会被 Fill 重写 inline style 冲掉 */
    html.ib-bright video {
      filter:brightness(var(--ib-bright,1))!important;
      -webkit-filter:brightness(var(--ib-bright,1))!important; }
    .ib-touchzone { -webkit-touch-callout:none!important; -webkit-user-select:none!important;
      user-select:none!important; -webkit-tap-highlight-color:transparent!important; }
    .ib-touchzone video { touch-action:none!important; }
    .ib-dm-pass { pointer-events:none!important; }
    .ib-dm-clip {
      clip-path: inset(0 0 calc(100% - var(--ib-dm-keep, 25%)) 0)!important;
      -webkit-clip-path: inset(0 0 calc(100% - var(--ib-dm-keep, 25%)) 0)!important;
      pointer-events:none!important; }
    .ib-gl-host { position:fixed; pointer-events:none; z-index:2147483640;
      background:transparent; border:0; margin:0; padding:0; }
    .ib-gl-tile { position:absolute; pointer-events:auto; background:transparent;
      touch-action:none!important; -webkit-touch-callout:none!important;
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-tap-highlight-color:transparent!important; }
    .ib-tv3 { touch-action:none!important; overscroll-behavior:contain!important;
      overflow-anchor:none!important; -webkit-touch-callout:none!important;
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-tap-highlight-color:transparent!important; }
  
    /* 卡片操作按钮横排等距。 */
    /*三键都是卡片直接子元素，卡片必须自己是包含块。 */
    .ib-card--feed { --ib-i: 10px; --ib-s: 30px; position:relative!important; }
    .ib-card--feed > .ib-blk,
    .ib-card--feed > .ib-native-x,
    .ib-card--feed > .ib-more-proxy {
      position:absolute!important;
      top:var(--ib-btn-top,auto)!important; left:auto!important; bottom:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important;
      width:26px!important; height:26px!important; z-index:41!important;
    }
    /*从右往左：× / ＋ / ⋮，三档共用 bottom，与 UP 名同一行。 */
    .ib-card--feed > .ib-native-x  { right:var(--ib-i, 10px)!important; }
    .ib-card--feed > .ib-blk       { right:calc(var(--ib-i, 10px) + 36px)!important; }
    .ib-card--feed > .ib-more-proxy{ right:calc(var(--ib-i, 10px) + 72px)!important; }
    /* 打包层 Vue ⋮ 保留 DOM（click 转发要用、布局盒不塌），只隐身不移除，
       避免破坏 vnode；opacity 而非 display:none 才能让菜单定位不飞到左上角。 */
    .ib-card--feed .video-card__more-btn,
    .ib-card--feed [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important;
    }
    .ib-more-proxy { border:0; padding:0; margin:0; cursor:pointer;
      background:transparent; color:var(--ib-text-1, inherit);
      border-radius:var(--ib-radius-full, 9999px); box-sizing:border-box; }
    .ib-more-proxy > svg { width:15px!important; height:15px!important; display:block!important;
      pointer-events:none!important; }
    .ib-more-proxy:hover, .ib-more-proxy:active { background:var(--ib-fill-2, transparent); }
    /*播放页右侧视频栏：× / ＋ / ⋮ 三个按钮竖排在视频容器左侧。
       用卡片 padding-left + box-sizing:border-box 让内容区自己收缩 24px，
       总宽不变 → 不会像 4.2.3.5 之前给封面写 margin-left:24px 那样把画面
       撑出卡片、盖住标题。按钮皮肤仍走 --ib-* 变量，随毛玻璃 / 透明度 /
       模糊强度 / 主题色一起变化（4.2.3.5 的 UI 统一化不被破坏）。 */
    .ib-card--side { --ib-i: 6px; --ib-s: 30px;
      position:relative!important; padding-left:24px!important; box-sizing:border-box!important; }
    .ib-card--side :is(video, img) { max-width:100%!important; box-sizing:border-box!important; }
    .ib-card--side > .ib-blk[class],
    .ib-card--side > .ib-native-x[class],
    .ib-card--side > .ib-more-proxy[class] {
      position:absolute!important; left:1px!important; right:auto!important;
      bottom:auto!important; margin:0!important;
      width:20px!important; height:20px!important;
      min-width:20px!important; min-height:20px!important;
      z-index:41!important; pointer-events:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important; }
    .ib-card--side > .ib-native-x[class] { top:8px!important; }
    .ib-card--side > .ib-blk[class] { top:32px!important; }
    .ib-card--side > .ib-more-proxy[class] { top:56px!important; }
    .ib-card--side .video-card__more-btn,
    .ib-card--side [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important; }
    .ib-card--side > .ib-more-proxy[class] > svg { width:12px!important; height:12px!important; }
    .ib-card--side > .ib-blk[class] > svg,
    .ib-card--side > .ib-native-x[class] > svg { width:13px!important; height:13px!important; }
    /* 圆形按钮视觉统一，两枚都是 26px 圆底描边，图标居中不残缺 */
    .ib-blk, .ib-native-x {
      display:flex!important; align-items:center!important; justify-content:center!important;
      box-sizing:border-box!important; border-radius:50%!important;
      width:26px!important; height:26px!important; line-height:1!important;
      font-size:19px!important; padding:0!important;
    }
    .ib-blk svg, .ib-native-x svg {
      width:15px!important; height:15px!important; display:block!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2.2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important;
      pointer-events:none!important;
    }
    /* 反色 CSS 已删除：三键图标统一用 --ib-text-1 自适应深浅色，
       圆底 + 加粗描边保证明显，不再依赖 filter:invert。 */
    .ib-removed { position:relative!important; }
    .ib-removed-ph {
      position:absolute!important; inset:0!important; z-index:2!important;
      display:flex!important; flex-direction:column!important;
      align-items:center!important; justify-content:center!important; gap:8px!important;
      box-sizing:border-box!important; padding:12px!important; text-align:center!important;
      cursor:default!important;
      /* 与站点卡片共用同一套变量。 */
      border-radius:var(--ib-media-radius, var(--ib-radius, 12px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1,#18191c)!important;
      backdrop-filter:blur(20px)!important;
      -webkit-backdrop-filter:blur(20px)!important;
      font-size:13px!important; font-weight:600!important;
    }
    .ib-removed-ph .ib-removed-title { opacity:.92; letter-spacing:.5px; }
    /*× 的占位卡与专注模式占位卡视觉上分开 */
    .ib-dislike-ph .ib-removed-title { color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-dislike-ph { border-color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-removed-undo {
      display:inline-flex!important; align-items:center!important; gap:5px!important;
      padding:4px 12px!important; border:0!important; border-radius:999px!important;
      background:var(--ib-fill-2,rgba(128,128,128,.18))!important;
      color:var(--ib-text-1,#18191c)!important; font-size:12.5px!important;
      font-weight:600!important; cursor:pointer!important; pointer-events:auto!important;
    }
    .ib-removed-undo svg { width:13px!important; height:13px!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important; }
    .ib-removed-undo:hover { background:var(--ib-theme-color,#00a1d6)!important; color:#fff!important; }
`;

  const UI_CSS = `
    /* 第二套 token 已消灭：8 个自造变量全部别名到打包层实时 --ib-* token。
       深色由 :root.dark / :host(.dark) 改 --ib-* 驱动，主题色由 themeColor watch 驱动，
       阴影由 disable-shadow 驱动，毛玻璃由 --ib-content-opacity 驱动 —— 不再有独立深色判断。 */
    :host { --pink:var(--ib-theme-color); --pink2:var(--ib-theme-color-60);
      --bg:var(--ib-elevated-alt); --fg:var(--ib-text-1); --sub:var(--ib-text-2);
      --line:var(--ib-border-color); --card:var(--ib-fill-alt); --soft:var(--ib-fill-1);
      --shadow:var(--ib-shadow-4);
      font-family:var(--ib-fonts, -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",sans-serif); }
    * { box-sizing:border-box; -webkit-tap-highlight-color:transparent;
      -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
    .ib-stage input, .ib-stage textarea, .ib-stage select, .ib-code {
      -webkit-user-select:text; user-select:text; }
    @supports selector(:has(*)) {
      .ib-stage :not(:has(*)):not(:empty):not(button):not(input):not(textarea):not(select):not([class*="icon"]):not([class*="btn"]) {
        -webkit-user-select:text; user-select:text; }
    }
    .ib-stage { position:fixed; inset:0; z-index:2147483600; pointer-events:none; color:var(--fg); font-size:14px; }
    .ib-stage button, .ib-stage input, .ib-stage select { font-family:inherit; }
    .ib-stage button { cursor:pointer; }
    .ib-mask { position:fixed; inset:0; z-index:2147483605;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-1, blur(20px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-1, blur(20px) saturate(180%)); pointer-events:auto; }
    .ib-fab { position:fixed; right:18px; bottom:calc(18px + env(safe-area-inset-bottom)); width:56px; height:56px;
      border-radius:20px; border:1px solid var(--ib-border-color); pointer-events:auto; touch-action:none;
      background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; font-size:23px;
      box-shadow:0 12px 34px var(--ib-theme-color-60);
      transition:left .26s cubic-bezier(.2,.9,.3,1.1), top .26s cubic-bezier(.2,.9,.3,1.1), transform .22s cubic-bezier(.2,.9,.3,1.3); }
    .ib-fab.dragging { transition:none; }
    .ib-fab:active { transform:scale(.9) rotate(-12deg); }
    .ib-dock { position:fixed; right:20px; bottom:calc(84px + env(safe-area-inset-bottom)); pointer-events:auto;
      display:flex; flex-direction:column; gap:10px; align-items:flex-end;
      transition:top .26s cubic-bezier(.2,.9,.3,1.1), bottom .26s cubic-bezier(.2,.9,.3,1.1); }
    .ib-dock.at-left { align-items:flex-start; }
    .ib-dock.expand-down { flex-direction:column; }
    .ib-dock .ib-mini { min-width:44px; height:44px; padding:0 10px 0 12px; border-radius:14px; border:1px solid var(--line);
      display:inline-flex; align-items:center; gap:9px; justify-content:space-between;
      background:var(--bg); color:var(--fg); font-size:13px; font-weight:600; backdrop-filter:blur(18px);
      -webkit-backdrop-filter:blur(18px); box-shadow:var(--ib-shadow-2); }
    .ib-dock .ib-mini.on { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; border-color:transparent; }
    .ib-mini-key { font-style:normal; font-size:10.5px; font-weight:700; line-height:1;
      min-width:19px; padding:3px 6px; border-radius:6px; background:var(--soft);
      color:var(--sub); border:1px solid var(--line); text-align:center; white-space:nowrap; }
    .ib-mini-key:empty { display:none; }
    .ib-dock .ib-mini.on .ib-mini-key { background:var(--ib-fill-2); color:#fff; border-color:transparent; }
    .ib-panel { position:fixed; left:50%; top:50%; right:auto; bottom:auto;
      transform:translate(-50%,-50%); z-index:2147483610;
      width:min(760px,calc(100vw - 28px)); height:min(620px,calc(100dvh - 120px)); pointer-events:auto;
      display:flex; flex-direction:column; border-radius:24px; overflow:hidden;
      background:var(--bg); backdrop-filter:blur(28px); -webkit-backdrop-filter:blur(28px);
      border:1px solid var(--line); box-shadow:var(--shadow); }
    .ib-head { display:flex; align-items:center; gap:12px; padding:16px 18px; border-bottom:1px solid var(--line); }
    .ib-logo { width:38px; height:38px; border-radius:13px; flex:0 0 38px; color:#fff; font-weight:800; font-size:20px;
      display:grid; place-items:center; background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); box-shadow:0 6px 18px var(--ib-theme-color-40); }
    .ib-title { font-size:16px; font-weight:750; letter-spacing:.2px; }
    .ib-sub { font-size:11px; color:var(--sub); margin-top:2px; }
    .ib-x { margin-left:auto; width:34px; height:34px; border-radius:11px; border:none; background:var(--soft); color:var(--fg); font-size:15px; }
    .ib-float-body { display:flex; flex:1; min-height:0; }
    .ib-nav { width:132px; flex:0 0 132px; padding:12px 8px; border-right:1px solid var(--line); overflow:auto; }
    .ib-nav button { width:100%; display:flex; align-items:center; gap:8px; padding:10px 10px; margin-bottom:4px;
      border:none; border-radius:12px; background:transparent; color:var(--sub); font-size:12.5px; text-align:left; font-weight:600; }
    .ib-nav button.active { background:linear-gradient(100deg,var(--ib-theme-color-20),var(--ib-theme-color-10)); color:var(--pink); }
    .ib-content { flex:1; padding:18px 20px 26px; overflow:auto; -webkit-overflow-scrolling:touch; }
    .ib-foot { padding:9px 18px; border-top:1px solid var(--line); font-size:10.5px; color:var(--sub); text-align:center; }
    .ib-tabchips { display:flex; flex-wrap:wrap; gap:6px; margin:0 0 14px; }
    .ib-tabchips button { border:1px solid var(--line); border-radius:999px; padding:6px 11px; font-size:11px;
      font-weight:600; background:var(--card); color:var(--sub); cursor:pointer; font-family:inherit; }
    .ib-tabchips button.on { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; border-color:transparent; }
    .ib-grouptitle { margin:18px 2px 8px; font-size:11px; font-weight:800; letter-spacing:.6px; color:var(--pink);
      text-transform:uppercase; display:flex; align-items:center; gap:8px; }
    .ib-grouptitle::after { content:''; flex:1; height:1px; background:var(--line); }
    .ib-details { margin-bottom:10px; border:1px solid var(--line); border-radius:14px; background:var(--card); overflow:hidden; }
    .ib-details > summary { padding:12px 14px; font-size:12.5px; font-weight:700; cursor:pointer;
      list-style:none; display:flex; align-items:center; gap:8px; }
    .ib-details > summary::-webkit-details-marker { display:none; }
    .ib-details > summary::before { content:'▸'; color:var(--pink); transition:transform .2s; }
    .ib-details[open] > summary::before { transform:rotate(90deg); }
    .ib-details > .ib-float-card { margin:0; border:0; border-top:1px solid var(--line); border-radius:0; background:transparent; }
    .ib-log .ib-float-card > p { font-size:11px; }
    .ib-log .ib-float-card > h3 { font-size:12.5px; }
    .ib-nav .sep { height:1px; background:var(--line); margin:8px 6px; }
    .ib-hint { margin:9px 2px 0; font-size:10.8px; line-height:1.6; color:var(--sub); }
    .ib-hint b { color:var(--fg); font-weight:650; }
    .ib-hint code { font-family:ui-monospace,Menlo,monospace; font-size:10px; padding:1px 4px;
      border-radius:5px; background:var(--soft); color:var(--fg); }
    /* 打赏二维码样式已删除：IB_ASSETS 无 qr 键，全脚本无渲染点（死代码）。 */
    .ib-h1 { font-size:19px; font-weight:780; margin:0 0 4px; }
    .ib-lead { color:var(--sub); font-size:12.5px; line-height:1.65; margin:0 0 16px; }
    .ib-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); gap:10px; margin-bottom:16px; }
    .ib-tile { padding:13px; border-radius:16px; border:1px solid var(--line); background:var(--card); }
    .ib-tile b { display:block; font-size:12.5px; margin-bottom:5px; }
    .ib-tile small { color:var(--sub); font-size:11px; line-height:1.5; display:block; }
    .ib-tile .dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--ib-success-color); margin-right:6px; }
    .ib-tile .dot.off { background:var(--ib-warning-color); }
    .ib-float-card { padding:14px 16px; border-radius:17px; border:1px solid var(--line); background:var(--card); margin-bottom:12px; }
    .ib-float-card > h3 { margin:0 0 4px; font-size:13.5px; font-weight:720; }
    .ib-float-card > p { margin:0 0 12px; font-size:11.5px; color:var(--sub); line-height:1.6; }
    .ib-float-row { display:flex; align-items:center; gap:12px; padding:9px 0; border-top:1px solid var(--line); }
    .ib-float-row:first-of-type { border-top:none; }
    .ib-row-t { flex:1; min-width:0; }
    .ib-row-t b { display:block; font-size:12.5px; font-weight:640; }
    .ib-row-t small { display:block; color:var(--sub); font-size:10.8px; line-height:1.5; margin-top:2px; }
    .ib-switch { position:relative; width:44px; height:26px; flex:0 0 44px; }
    .ib-switch input { opacity:0; width:100%; height:100%; margin:0; position:absolute; z-index:2; }
    .ib-switch span { position:absolute; inset:0; border-radius:20px; background:var(--soft); border:1px solid var(--line); transition:.2s; }
    .ib-switch span::after { content:''; position:absolute; left:3px; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:var(--ib-shadow-2); transition:.2s; }
    .ib-switch input:checked + span { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); border-color:transparent; }
    .ib-switch input:checked + span::after { transform:translateX(18px); }
    .ib-float-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:9px 14px; min-height:36px;
      border-radius:var(--ib-radius-half, 8px);
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:12px; font-weight:650; }
    .ib-float-btn.primary { background:var(--ib-theme-color, #00a1d6); color:var(--ib-text-auto, #fff);
      border-color:transparent; box-shadow:var(--ib-shadow-2, 0 6px 18px rgba(0,0,0,.18)); }
    .ib-float-btn.ghost { background:transparent; border-color:var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-float-btn.sm { padding:6px 10px; min-height:30px; font-size:11px; border-radius:10px; }
    .ib-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }
    .ib-float-input, .ib-select { padding:8px 11px; border-radius:var(--ib-radius-half, 8px);
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:12px; outline:none; min-height:36px; }
    .ib-float-input:focus { border-color:var(--ib-theme-color, #00a1d6); }
    .ib-chips { display:flex; flex-wrap:wrap; gap:7px; margin-top:8px; }
    .ib-chip { padding:6px 11px; border-radius:999px;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-2, #71757f); font-size:11.5px; font-weight:600; }
    .ib-chip.on { background:var(--ib-theme-color, #00a1d6); color:var(--ib-text-auto, #fff); border-color:transparent; }
    .ib-chip.cur { outline:2px solid var(--ib-theme-color, #00a1d6); outline-offset:2px;
      color:var(--ib-theme-color, #00a1d6); }
    .ib-float-kbd { display:inline-block; min-width:24px; padding:3px 7px; border-radius:7px;
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      color:var(--ib-text-1, #1b1c20);
      font-size:11px; font-weight:700; text-align:center; font-family:ui-monospace,Menlo,monospace; }
    .ib-kt { width:100%; border-collapse:collapse; font-size:12px; }
    .ib-kt td { padding:8px 4px; border-bottom:1px solid var(--line); }
    .ib-kt td:last-child { text-align:right; }
    .ib-note { padding:11px 13px; border-radius:13px; background:var(--ib-warning-color-20); border:1px solid var(--ib-warning-color-30);
      color:var(--fg); font-size:11.5px; line-height:1.65; margin:10px 0; }
    .ib-note.pink { background:var(--ib-theme-color-10); border-color:var(--ib-theme-color-30); }
    .ib-float-toast { position:fixed; left:50%; bottom:calc(96px + env(safe-area-inset-bottom)); z-index:2147483620;
      transform:translateX(-50%) translateY(10px);
      max-width:min(460px,86vw); padding:11px 17px; border-radius:14px; pointer-events:none; opacity:0;
      background:var(--ib-elevated); color:var(--ib-text-1);
       backdrop-filter:var(--ib-filter-glass-1); -webkit-backdrop-filter:var(--ib-filter-glass-1); font-size:12.5px; line-height:1.5; text-align:center;
      box-shadow:var(--ib-shadow-4); transition:.24s; }
    .ib-float-toast.show { opacity:1; transform:translateX(-50%) translateY(0); }
    .ib-touch-hud { position:fixed; top:max(11%, min(calc(var(--ib-dm-keep, 25%) + 12px), 78%));
      z-index:2147483622; min-width:172px; max-width:250px;
      padding:9px 13px 10px; border-radius:13px; pointer-events:none;
      opacity:0; color:#fff; background:var(--ib-fill-alt);
      border:1px solid var(--ib-border-color); box-shadow:var(--ib-shadow-4);
      transition:opacity .16s, transform .16s; }
    .ib-touch-hud.left { left:14px; transform:translateY(-8px); }
    .ib-touch-hud.right { right:14px; transform:translateY(-8px); }
    .ib-touch-hud.center { left:50%; margin-left:-96px; transform:translateY(-8px); }
    .ib-touch-hud.on { opacity:1; transform:translateY(0); }
    .ib-touch-hud.center.on { transform:translateY(0); }
    .ib-th-main { font-size:14px; font-weight:800; letter-spacing:.3px; line-height:1.3; }
    .ib-th-sub { font-size:10px; opacity:.80; margin-top:3px; line-height:1.45; }
    .ib-th-bar { height:4px; margin-top:8px; border-radius:99px;
      background:var(--ib-fill-2); overflow:hidden; }
    .ib-th-bar > i { display:block; height:100%; width:0%; border-radius:99px;
      background:linear-gradient(90deg,var(--ib-theme-color),var(--ib-theme-color-60)); transition:width .12s linear; }
  .ib-tv-level { position:fixed; z-index:2147483622; pointer-events:none;
      display:none; flex-direction:column; align-items:center; gap:9px;
      width:56px; padding:14px 10px 12px; opacity:1; transition:opacity .18s;
      color:var(--ib-text-1,#fff);
      background:var(--ib-fill-alt,rgba(28,30,40,.72));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16));
      border-radius:calc(var(--ib-radius,12px) + 8px);
      -webkit-backdrop-filter:var(--ib-filter-glass-2,blur(30px) saturate(180%));
      backdrop-filter:var(--ib-filter-glass-2,blur(30px) saturate(180%));
      box-shadow:var(--ib-shadow-4), var(--ib-shadow-edge-glow-1); }
    .ib-tv-level.on { display:flex; }
    .ib-tv-emo { width:18px; height:18px; display:block; font-size:0;
      background-color:var(--ib-text-1,#fff);
      -webkit-mask-repeat:no-repeat; mask-repeat:no-repeat;
      -webkit-mask-position:center; mask-position:center;
      -webkit-mask-size:contain; mask-size:contain; }
    .ib-tv-ico-bright { -webkit-mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIvPjxwYXRoIGQ9Ik0xMiAydjJNMTIgMjB2Mk00LjkgNC45bDEuNCAxLjRNMTcuNyAxNy43bDEuNCAxLjRNMiAxMmgyTTIwIDEyaDJNNC45IDE5LjFsMS40LTEuNE0xNy43IDYuM2wxLjQtMS40Ii8+PC9zdmc+'); mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIvPjxwYXRoIGQ9Ik0xMiAydjJNMTIgMjB2Mk00LjkgNC45bDEuNCAxLjRNMTcuNyAxNy43bDEuNCAxLjRNMiAxMmgyTTIwIDEyaDJNNC45IDE5LjFsMS40LTEuNE0xNy43IDYuM2wxLjQtMS40Ii8+PC9zdmc+'); }
    .ib-tv-ico-vol { -webkit-mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTExIDVMNiA5SDN2NmgzbDUgNHoiLz48cGF0aCBkPSJNMTUuNSA4LjVhNSA1IDAgMCAxIDAgN00xOC41IDUuNWE5IDkgMCAwIDEgMCAxMyIvPjwvc3ZnPg=='); mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTExIDVMNiA5SDN2NmgzbDUgNHoiLz48cGF0aCBkPSJNMTUuNSA4LjVhNSA1IDAgMCAxIDAgN00xOC41IDUuNWE5IDkgMCAwIDEgMCAxMyIvPjwvc3ZnPg=='); }
    .ib-tv-track { width:10px; height:156px; border-radius:999px;
      background:var(--ib-fill,rgba(255,255,255,.14)); overflow:hidden;
      display:flex; align-items:flex-end;
      box-shadow:var(--ib-shadow-1);
      border:1px solid var(--ib-border-color,rgba(255,255,255,.10)); }
    .ib-tv-track > i { display:block; width:100%; height:0%; border-radius:999px;
      background:var(--ib-theme-color,#00a1d6);
      background:linear-gradient(180deg, var(--ib-theme-color,#00a1d6), color-mix(in srgb, var(--ib-theme-color,#00a1d6) 62%, #fff));
      box-shadow:0 0 12px color-mix(in srgb, var(--ib-theme-color,#00a1d6) 55%, transparent);
      transition:none; }
    .ib-tv-pct { font-size:11px; font-weight:700; letter-spacing:.2px;
      font-variant-numeric:tabular-nums; color:var(--ib-text-1,#fff);
      padding:3px 7px; border-radius:999px; min-width:38px; text-align:center;
      background:var(--ib-fill,rgba(255,255,255,.12));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.10)); }
    .ib-tv-rate { position:fixed; z-index:2147483622; pointer-events:none;
      display:none; color:var(--ib-text-1,#fff); font-size:15px; font-weight:700;
      letter-spacing:.4px; padding:7px 14px; white-space:nowrap;
      border-radius:999px; background:var(--ib-fill-alt,rgba(28,30,40,.72));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16));
      -webkit-backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%));
      backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%));
      box-shadow:var(--ib-shadow-4); }
    .ib-tv-rate.on { display:block; }
    /* 倍速/亮度/音量提示胶囊同步换肤 */
    .ib-touch-hud { padding:10px 14px !important; border-radius:calc(var(--ib-radius,12px) + 4px) !important;
      color:var(--ib-text-1,#fff) !important;
      background:var(--ib-fill-alt,rgba(28,30,40,.72)) !important;
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16)) !important;
      -webkit-backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%)) !important;
      backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%)) !important;
      box-shadow:var(--ib-shadow-4) !important; }
    .ib-th-bar { border-radius:999px !important; overflow:hidden;
      background:var(--ib-fill,rgba(255,255,255,.14)) !important; }
    .ib-th-bar > i { border-radius:999px !important;
      background:linear-gradient(90deg,var(--ib-theme-color,#00a1d6),color-mix(in srgb,var(--ib-theme-color,#00a1d6) 60%,#fff)) !important; }
    /* 锁定徽标：右侧偏下，避开搜索框与专注条；可点按解除 */
    .ib-rate-lock { position:fixed; right:14px; top:38%; z-index:2147483623;
      pointer-events:auto; padding:8px 13px; border-radius:999px; cursor:pointer;
      font-size:12px; font-weight:700; color:#fff; border:1px solid var(--ib-border-color);
      background:linear-gradient(135deg,var(--ib-theme-color),var(--ib-theme-color-60)); box-shadow:var(--ib-shadow-3); }
    .ib-rate-lock:active { transform:scale(.96); }
    /* 默认左下角，彻底避开顶部 B 站搜索框；可拖动，位置持久化 */
    .ib-filterbar { position:fixed; left:14px; bottom:calc(14px + env(safe-area-inset-bottom));
      pointer-events:auto; display:flex; align-items:center; gap:8px; padding:7px 9px 7px 7px; border-radius:14px;
      background:var(--bg); border:1px solid var(--line); backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
      box-shadow:var(--ib-shadow-3); font-size:11.5px; z-index:4; white-space:nowrap; touch-action:none;
      max-width:calc(100vw - 28px); transition:box-shadow .18s; }
    .ib-filterbar.dragging { box-shadow:var(--ib-shadow-4); cursor:grabbing; opacity:.94; }
    .ib-bar-handle { width:20px; height:28px; flex:0 0 20px; border-radius:8px; cursor:grab;
      background:repeating-linear-gradient(90deg,var(--sub) 0 2px,transparent 2px 5px); opacity:.45; }
    .ib-filterbar.dragging .ib-bar-handle { opacity:.8; }
    .ib-filterbar button { border:none; background:var(--soft); color:var(--fg); border-radius:9px; padding:5px 9px; font-size:11px; font-weight:650; }
    .ib-filterbar button.hi { background:var(--pink); color:#fff; }
    .ib-filterbar.min { width:44px; height:44px; padding:0; border-radius:14px; justify-content:center; }
    .ib-filterbar.min > *:not(.ib-bar-restore) { display:none; }
    .ib-bar-restore { width:100%; height:100%; border:none; background:transparent; color:var(--pink); font-size:20px; }
    /* 焦点在输入框时的提示，解释「为什么按键变成打字」 */
    .ib-kbdstate { position:fixed; left:50%; bottom:calc(96px + env(safe-area-inset-bottom)); transform:translateX(-50%);
      pointer-events:none; padding:7px 13px; border-radius:999px; font-size:11px; font-weight:650; z-index:2147483620;
      background:var(--ib-elevated); color:var(--ib-text-1); box-shadow:var(--ib-shadow-3); }
    .ib-overlay { position:fixed; inset:0;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      pointer-events:auto; display:grid; place-items:center; z-index:6; padding:20px; }
    .ib-searchbox { width:min(620px,100%); padding:22px;
      border-radius:var(--ib-radius, 12px);
      background:var(--ib-elevated, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      box-shadow:var(--ib-shadow-4, 0 22px 60px rgba(0,0,0,.28)), var(--ib-shadow-edge-glow-2, none);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      color:var(--ib-text-1, #1b1c20); }
    .ib-searchbox h3 { margin:0 0 4px; font-size:16px; color:var(--ib-text-1, #1b1c20);
      display:flex; align-items:center; gap:8px; }
    .ib-searchbox h3 svg { width:18px; height:18px; flex:0 0 18px;
      color:var(--ib-theme-color, #00a1d6); }
    .ib-searchbox p { margin:0 0 16px; font-size:11.5px; color:var(--ib-text-3, #71757f); }
    .ib-search-input { width:100%; padding:15px 17px; font-size:19px; border-radius:15px; border:2px solid var(--line);
      background:var(--card); color:var(--fg); outline:none; }
    .ib-search-input:focus { border-color:var(--pink); box-shadow:0 0 0 4px var(--ib-theme-color-20); }
    .ib-float-search.ib-overlay { align-items:flex-start; padding:clamp(56px,9dvh,110px) 16px 20px;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%)); }
    .ib-fs { width:min(780px,100%); max-height:min(76dvh,760px); display:flex; flex-direction:column;
      border-radius:var(--ib-radius, 12px); overflow:hidden; pointer-events:auto;
      color:var(--ib-text-1, #e3e5e7);
      background:var(--ib-elevated, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      box-shadow:var(--ib-shadow-4, 0 22px 60px rgba(0,0,0,.28)), var(--ib-shadow-edge-glow-2, none);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      font-size:var(--ib-base-font-size, 14.8px); }
    .ib-fs-top { display:flex; gap:10px; padding:16px 16px 12px; align-items:center; flex:0 0 auto; }
    .ib-fs-inwrap { flex:1; min-width:0; display:flex; align-items:center; gap:9px; height:44px;
      padding:0 14px; border-radius:var(--ib-radius-half, 8px); background:var(--ib-fill-1, rgba(128,128,128,.12)); border:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-inwrap:focus-within { border-color:var(--ib-theme-color, #00aeec); background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    /* 放大镜用纯 CSS 画，不再用 emoji */
    .ib-fs-ic { color:var(--ib-text-3, #9aa0aa); flex:0 0 auto;
      width:15px; height:15px; margin-right:8px; position:relative; display:inline-block; }
    .ib-fs-ic::before { content:''; position:absolute; left:1px; top:1px;
      width:10px; height:10px; border:1.8px solid currentColor; border-radius:50%; }
    .ib-fs-ic::after { content:''; position:absolute; left:11px; top:11px;
      width:5px; height:1.8px; background:currentColor; transform:rotate(45deg); }
    .ib-fs-input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:var(--ib-text-1, #e3e5e7);
      font-size:16px; font-family:inherit; -webkit-appearance:none; }
    .ib-fs-input::placeholder { color:var(--ib-text-3, #8b8f98); }
    .ib-fs-clear { border:0; background:transparent; color:var(--ib-text-3, #9aa0aa); font-size:17px; cursor:pointer;
      padding:2px 4px; display:none; }
    .ib-fs-clear.show { display:block; }
    .ib-fs-go { height:44px; min-width:76px; padding:0 20px; border:0; border-radius:var(--ib-radius-half, 8px); cursor:pointer;
      background:var(--ib-theme-color, #00aeec); color:var(--ib-text-auto, #fff); font-size:15px; font-weight:600; font-family:inherit; flex:0 0 auto; }
    .ib-fs-go:active { background:var(--ib-theme-color-80, #009dd4); }
    .ib-fs-sub { padding:0 16px 10px; font-size:11.5px; color:var(--ib-text-3, #8b8f98); flex:0 0 auto; }
    .ib-fs-sub b { color:var(--ib-theme-color, #00aeec); font-weight:600; }
    .ib-fs-body { flex:1; min-height:0; overflow:auto; -webkit-overflow-scrolling:touch; padding:0 12px 14px; }
    .ib-fs-tabs { display:flex; gap:2px; overflow-x:auto; border-bottom:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      margin:0 -12px 10px; padding:0 12px; flex:0 0 auto; scrollbar-width:none; }
    .ib-fs-tabs::-webkit-scrollbar { display:none; }
    .ib-fs-tab { position:relative; white-space:nowrap; border:0; background:transparent; color:var(--ib-text-2, #a2a6ae);
      font-size:14px; font-family:inherit; padding:11px 13px 12px; cursor:pointer; }
    .ib-fs-tab:hover { color:var(--ib-text-1, #e3e5e7); }
    .ib-fs-tab.on { color:var(--ib-theme-color, #00aeec); font-weight:650; }
    .ib-fs-tab.on::after { content:''; position:absolute; left:13px; right:13px; bottom:0; height:3px;
      border-radius:3px 3px 0 0; background:var(--ib-theme-color, #00aeec); }
    .ib-fs-tab i { font-style:normal; font-size:10.5px; margin-left:4px; color:var(--ib-text-4, #7c818b); }
    .ib-fs-sec { margin:6px 4px 9px; font-size:12px; color:var(--ib-text-2, #a2a6ae); display:flex; justify-content:space-between; align-items:center; }
    .ib-fs-sec button { border:0; background:transparent; color:var(--ib-text-3, #8b8f98); font-size:11px; cursor:pointer; font-family:inherit; }
    .ib-fs-chips { display:flex; flex-wrap:wrap; gap:8px; margin:0 4px 14px; }
    .ib-fs-chip { border:0; border-radius:6px; background:var(--ib-fill-1, rgba(128,128,128,.12)); color:var(--ib-text-1, #c9ccd2); padding:7px 12px;
      font-size:13px; cursor:pointer; font-family:inherit; max-width:100%; overflow:hidden;
      text-overflow:ellipsis; white-space:nowrap; }
    .ib-fs-chip:active { background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-chip.hot b { color:var(--ib-error-color); font-weight:700; margin-right:6px; font-size:11px; }
    /* 实时联想词条：紧贴输入框下方，和原生下拉同一观感 */
    .ib-fs-sort { display:flex; align-items:center; gap:6px; padding:2px 4px 12px; flex-wrap:wrap; }
    .ib-fs-sort button { border:0; background:var(--ib-fill-1, rgba(128,128,128,.12)); color:var(--ib-text-2, #a9abb6); font-size:12px; padding:6px 12px;
      border-radius:6px; cursor:pointer; font-family:inherit; }
    .ib-fs-sort button.on { background:color-mix(in srgb, var(--ib-theme-color, #00aeec) 16%, transparent); color:var(--ib-theme-color, #00aeec); font-weight:700; }
    .ib-fs-more { margin-left:auto; color:var(--ib-text-3, #8b8d98); font-size:12px; }
    .ib-fs-head { display:flex; align-items:baseline; gap:10px; margin:8px 4px 10px; }
    .ib-fs-head b { font-size:14px; color:var(--ib-text-1, #e3e5e7); }
    .ib-fs-head span { font-size:11.5px; color:var(--ib-text-3, #8b8d98); }
    .ib-fs-pgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:0 4px 8px; }
    .ib-fs-pcard { display:flex; gap:10px; background:var(--ib-fill-1, rgba(128,128,128,.12)); border-radius:10px; padding:8px; cursor:pointer; min-width:0; }
    .ib-fs-pcard > img, .ib-fs-pcard > .ph { width:86px; height:116px; object-fit:cover; border-radius:7px; flex:0 0 86px; background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-pcard .tx { display:flex; flex-direction:column; gap:4px; min-width:0; flex:1; }
    .ib-fs-pcard .tx b { font-size:13px; line-height:1.35; color:var(--ib-text-1, #e3e5e7); display:-webkit-box; -webkit-line-clamp:2;
      -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-pcard .tx small { font-size:11px; color:var(--ib-text-3, #9496a0); line-height:1.4; display:-webkit-box; -webkit-line-clamp:3;
      -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-pcard .tag { background:var(--ib-theme-color-20); color:var(--ib-theme-color); border-radius:4px; padding:1px 5px; font-size:10.5px; margin-right:4px; }
    .ib-fs-score { color:var(--ib-warning-color); font-size:12px; font-weight:700; }
    .ib-fs-watch { align-self:flex-start; background:var(--ib-theme-color, #00aeec); color:var(--ib-text-auto, #fff); font-size:11px; padding:4px 10px; border-radius:5px; }
    .ib-fs-seeall { text-align:center; color:var(--ib-theme-color, #00aeec); font-size:12px; padding:9px; margin:0 4px 14px;
      background:var(--ib-fill-1, rgba(128,128,128,.12)); border-radius:8px; cursor:pointer; }
    .ib-fs-vgrid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin:0 4px 14px; }
    .ib-fs-vcard { cursor:pointer; min-width:0; }
    .ib-fs-vthumb { position:relative; width:100%; aspect-ratio:16/10; border-radius:7px; overflow:hidden; background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-vthumb img { width:100%; height:100%; object-fit:cover; }
    .ib-fs-dur { position:absolute; right:5px; bottom:5px; background:var(--ib-fill-1); color:#fff;
      font-size:10px; padding:1px 5px; border-radius:3px; }
    .ib-fs-vcard b { display:block; font-size:12px; line-height:1.35; color:var(--ib-text-1, #e3e5e7); margin-top:6px;
      display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-vcard small { display:block; font-size:10.5px; color:var(--ib-text-3, #9496a0); margin-top:3px;
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ib-fs-sug { margin:0 4px 12px; border-radius:10px; background:var(--ib-fill-1, rgba(128,128,128,.12)); overflow:hidden;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-sugrow { display:flex; align-items:center; gap:10px; padding:10px 13px; cursor:pointer;
      font-size:14px; color:var(--ib-text-1, #d6d8dd); border-bottom:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-sugrow:last-child { border-bottom:0; }
    .ib-fs-sugrow:hover, .ib-fs-sugrow.on { background:var(--ib-fill-2, rgba(128,128,128,.18)); color:var(--ib-text-1, #fff); }
    .ib-fs-sugrow em { color:var(--ib-theme-color, #00aeec); font-style:normal; }
    .ib-fs-sugrow span { margin-left:auto; color:var(--ib-text-4, #7c818b); font-size:11px; }
    .ib-fs-hint { padding:10px 13px; font-size:11px; color:var(--ib-text-3, #8b8f98); }
    .ib-fs-res { display:flex; gap:11px; align-items:flex-start; padding:9px 7px; border-radius:10px; cursor:pointer; }
    .ib-fs-res:hover { background:var(--ib-fill-1, rgba(128,128,128,.12)); }
    .ib-fs-res img { width:120px; height:70px; object-fit:cover; border-radius:7px; background:var(--ib-fill-2);
      flex:0 0 120px; }
    .ib-fs-res .ph { width:120px; height:70px; border-radius:7px; background:var(--ib-fill-2); flex:0 0 120px; }
    .ib-fs-res .tx { min-width:0; flex:1; padding-top:2px; }
    .ib-fs-res b { display:block; font-size:14px; line-height:1.45; margin-bottom:6px; color:var(--ib-text-1, #e3e5e7);
      font-weight:600; overflow:hidden; text-overflow:ellipsis; display:-webkit-box;
      -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .ib-fs-res small { font-size:11.5px; color:var(--ib-text-3, #9297a0); display:block; line-height:1.6; }
    .ib-fs-res .tag { display:inline-block; font-size:10px; color:var(--ib-theme-color, #00aeec); border:1px solid color-mix(in srgb, var(--ib-theme-color, #00aeec) 50%, transparent);
      border-radius:4px; padding:0 5px; margin-right:6px; vertical-align:1px; }
    .ib-fs-busy, .ib-fs-empty { padding:22px 8px; text-align:center; font-size:12.5px; color:var(--ib-text-3, #9297a0); line-height:1.8; }
    .ib-fs-foot { flex:0 0 auto; padding:9px 16px; border-top:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      font-size:11px; color:var(--ib-text-4, #7c818b); display:flex; justify-content:space-between; gap:10px; }
    .ib-fs-foot b { color:var(--ib-text-2, #a2a6ae); font-weight:600; }
    .ib-preview img { max-width:100%; max-height:64dvh; border-radius:var(--ib-radius, 12px);
      display:block; margin:0 auto 14px; background:var(--ib-fill-2, #000); }
    .ib-code { display:block; padding:10px 12px; border-radius:var(--ib-radius-half, 8px);
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:10.8px;
      font-family:ui-monospace,Menlo,monospace; word-break:break-all; line-height:1.6; margin:8px 0; }
    .ib-hero { padding:18px; border-radius:var(--ib-radius, 12px); margin-bottom:16px;
      color:var(--ib-text-auto, #fff);
      background:linear-gradient(125deg, var(--ib-theme-color, #00a1d6) 0%,
        color-mix(in srgb, var(--ib-theme-color, #00a1d6) 55%, var(--ib-theme-color-30)) 100%);
      box-shadow:var(--ib-shadow-3, 0 14px 38px rgba(0,0,0,.2)); }
    .ib-hero h2 { margin:0 0 6px; font-size:20px; font-weight:800; letter-spacing:.3px; }
    .ib-hero p { margin:0; font-size:12px; line-height:1.6; opacity:.94; }
    .ib-tags { display:flex; gap:6px; flex-wrap:wrap; margin-top:12px; }
    .ib-tags span { padding:4px 9px; border-radius:999px;
      background:var(--ib-fill-2, rgba(255,255,255,.22)); font-size:10.5px; font-weight:650; }
    [hidden] { display:none!important; }
    @media (max-width:560px) { .ib-nav { width:56px; flex-basis:56px; } .ib-nav button { justify-content:center; font-size:0; }
      .ib-nav button::first-letter { font-size:16px; } .ib-content { padding:14px; } }
  `;

  const Bus = {
    handlers: new Map(),
    register(id, fn) { this.handlers.set(id, fn); CORE.modules.set(id, true); },
    exec(id, payload) {
      LOG('Cmd', id + (payload !== undefined ? ' ' + payload : ''));
      const h = this.handlers.get(id);
      if (!h) { toast('未注册命令：' + id); return; }
      try { return h(payload); }
      catch (e) { LOG('Error', id + ' → ' + e.message); toast('执行失败：' + e.message); }
    }
  };

