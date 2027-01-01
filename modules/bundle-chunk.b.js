
/* ── manifest 引导器 ──────────────────────────────────────────
   单一配置文件 assets/manifest.json 与脚本同一仓库、同一 main 分支。
   启动拉一次（GM_xhr 主通道），只接管语言包 tag 根；素材/脚本订阅地址不动。
   失败静默降级到脚本内嵌 ASSETS_TAG，不影响任何既有功能。            */
(function (W) {
  'use strict';
  var SRC = W.__IB_SOURCE__ || 'stable-version-source';
  var LR = W.__IB_LOCAL_ROOT__;
  var U = (LR || ('https://raw.githubusercontent.com/ElioXBlaze/Ibili/' + SRC + '/')) + 'assets/manifest.json',
      U2 = (LR || ('https://github.com/ElioXBlaze/Ibili/raw/' + SRC + '/')) + 'assets/manifest.json';
  function done(txt) {
    try {
      var m = JSON.parse(txt);
      if (!m || m.schema !== 1 || !m.assets_tag) return;
      W.__IB_MANIFEST__ = m;
      /*资源已不依赖 tag；manifest 仅作记录，不触发重拉 */
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.parse', e); }
  }
  function fail() { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.fetch'); }
  try {
    var g = W.__IB_RAW_GET__;
    /*@main 根失败 / 冻结时降级 raw 根，防 manifest 漂移 */
    if (typeof g === 'function') g(U, done, function () { g(U2, done, fail); });
    else fail();
  } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.boot', e); }
})(typeof window !== 'undefined' ? window : this);
/* ─────────────────────────────────────────────────────────────────────────
 * Ibili 4.3.1.0 · 代码导览
 *
 *  引导与资源 元数据、素材地址、菜单命令
 *  页面渲染           Vue3 应用：首页改版、Dock、动态、设置窗口
 *  配置中心           统一读写用户设置，向各功能模块提供取值与变更通知
 *  播放增强           探测 → 样式 → 命令总线 → 播放器 / 手势 / 搜索 / 屏蔽 / 截帧 / 直链
 *  设置界面           设置窗口、工程菜单、多语言与首次启动引导
 *  页面细节           卡片操作、懒加载同步、点击反馈、布局微调
 *
 *  设置窗口优先复用页面容器，缺席时自行创建。
 *  用户设置按命名空间分组存放。
 *  壁纸与角色图按相对路径索引，从项目素材目录加载。
 *  内嵌的第三方依赖各自随附许可声明，见文内对应头部；主许可为 GPL-3.0-or-later。
 * ───────────────────────────────────────────────────────────────────────── */
/* ── 静态素材 ──────────────────────────────────────────────────────────────
 * 壁纸与角色图共 20 张，按相对路径索引。
 * 配置中的旧素材路径按文件名解析。
 * ───────────────────────────────────────────────────────────────────────── */
/* 配置升级时保留旧字段原值。 */
(function () {
  try {
    var W = window, L;
    try { L = W.localStorage; } catch (e) { return; }
    /* 早期字段命名与当前只差一段前缀；按主干归到当前名，保留原值。 */
    var TAILS = [
      ['WidescreenCenterVerticalVideo', 'ibWidescreenCenterVerticalVideo'],
      ['WidescreenSidebarPosition', 'ibWidescreenSidebarPosition'],
      ['WidescreenSidebarPriority', 'ibWidescreenSidebarPriority'],
      ['WidescreenSidebarResize', 'enableIbWidescreenSidebarResize'],
      ['OrBiliPageSwitcherOnMorePages', 'showIbOrBiliPageSwitcherOnMorePages'],
      ['OrBiliPageSwitcher', 'showIbOrBiliPageSwitcher'],
      ['WidescreenButton', 'showIbWidescreenButton'],
      ['Widescreen', 'ibWidescreen'],
      ['Components', 'IbComponents'],
      ['Pages', 'IbPages'],
      ['Cat', 'IbCat']
    ];
    /* 同主干的常规字段不参与归并。 */
    var KEEP = { dockPosition: 1, enableGridLayoutSwitcher: 1, homeTabsPosition: 1,
      momentsTabsPosition: 1, showRecommendationModeSwitcher: 1,
      showSearchIdentitySwitcher: 1, sidebarPosition: 1 };
    var CURRENT = { openTopBarItemsInIb: 1, originalMomentsUseIbFilters: 1 };
    TAILS.forEach(function (r) { CURRENT[r[1]] = 1; });
    function upgrade(x) {
      x = String(x);
      if (CURRENT[x] || KEEP[x]) return x;
      /* 早期命名空间标识形如 <前缀>-cat: / <前缀>-design，前缀统一到 ib。 */
      var seg = /^[A-Za-z]+(?=-(?:cat|design|settings|page|toast|dock|hud|wallpaper|cache|theme|viewport|lang)(?:[-:]|$))/.exec(x);
      if (seg) return 'ib' + x.slice(seg[0].length);
      if (x.indexOf('openTopBarItemsIn') === 0 && x.length > 17) return 'openTopBarItemsInIb';
      if (x.indexOf('originalMomentsUse') === 0 && /Filters$/.test(x) && x.length > 22)
        return 'originalMomentsUseIbFilters';
      if (!/^[A-Za-z]+$/.test(x)) return x;
      for (var i = 0; i < TAILS.length; i++) {
        var t = TAILS[i][0];
        if (x.length > t.length && x.slice(-t.length) === t) {
          var head = x.slice(0, -t.length);
          if (head.length >= 5 && /^[A-Za-z]+$/.test(head) && !KEEP[x]) return TAILS[i][1];
        }
      }
      return x;
    }
    function walk(v) {
      if (typeof v === 'string') return upgrade(ibResolveAsset(v));
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') {
        var o = {};
        Object.keys(v).forEach(function (k) { o[upgrade(k)] = walk(v[k]); });
        return o;
      }
      return v;
    }
    var guard = {};
    /* 早期命名空间键并留：旧键保留，启动时复制到当前前缀。 */
    try {
      var OLD_NS = /^ib[A-Za-z]{3}(?=[:_\-]|$)/;
      for (var j0 = 0; j0 < L.length; j0++) {
        var k0 = L.key(j0);
        if (!k0) continue;
        var mm = OLD_NS.exec(k0);
        if (!mm) continue;
        var n0 = 'ib' + k0.slice(mm[0].length);
        if (L.getItem(n0) === null) { try { L.setItem(n0, L.getItem(k0)); } catch (e) {} }
      }
    } catch (e) {}
    /* 旧键保留，读取时按新键取值。 */
    try {
      for (var i = 0; i < L.length; i++) {
        var k = L.key(i);
        if (!k) continue;
        var nk = upgrade(k);
        if (nk !== k && L.getItem(nk) === null) {
          var raw = L.getItem(k);
          try { L.setItem(nk, raw); } catch (e) {}
        }
      }
    } catch (e) {}
    /* 三处设置存档展开后写回。 */
    ['settings', 'ib:local:settings', 'ib:local:localSettings'].forEach(function (k) {
      var r; try { r = L.getItem(k); } catch (e) { return; }
      if (!r) return;
      try {
        var o = JSON.parse(r);
        if (typeof o === 'string') o = JSON.parse(o);
        var s = JSON.stringify(walk(o));
        if (s !== r) { guard[k] = s; try { L.setItem(k, s); } catch (e) {} }
      } catch (e) {}
    });
    /* 键前缀统一到 ib:local:*；GM 侧同名处理 */
    var N = 'ib:local:', SUF = ':local:', O = {};
    try {
      for (var j = 0; j < L.length; j++) {
        var key = L.key(j);
        if (!key || key.indexOf(N) === 0) continue;
        var p = key.indexOf(SUF);
        if (p < 0) continue;
        O[N + key.slice(p + SUF.length)] = L.getItem(key);
      }
    } catch (e) {}
    Object.keys(O).forEach(function (n) {
      if (L.getItem(n) === null) { try { L.setItem(n, O[n]); } catch (e) {} }
    });
    try {
      if (typeof GM_listValues === 'function' && typeof GM_getValue === 'function' && typeof GM_setValue === 'function') {
        var a = GM_listValues();
        if (Array.isArray(a)) a.forEach(function (k) {
          k = String(k);
          if (k.indexOf(N) === 0) return;
          var p = k.indexOf(SUF);
          if (p < 0) return;
          var n = N + k.slice(p + SUF.length);
          if (GM_getValue(n, undefined) === undefined) GM_setValue(n, GM_getValue(k, undefined));
        });
      }
    } catch (e) {}
    /* 启动阶段保留已迁移的字段值。 */
    try {
      var _set = Storage.prototype.setItem, c = 0;
      Storage.prototype.setItem = function (k, v) {
        var ks = String(k);
        if (c < 40 && Object.prototype.hasOwnProperty.call(guard, ks)) { c++; return _set.call(this, ks, guard[ks]); }
        if (c >= 40) Storage.prototype.setItem = _set;
        return _set.apply(this, arguments);
      };
    } catch (e) {}
  } catch (e) {}
})();