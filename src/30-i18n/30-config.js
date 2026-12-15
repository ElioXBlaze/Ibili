/* Ibili 4.3.4.0 · 配置升级（4.3.4.0 L894-1026） */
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
