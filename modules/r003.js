(function (G) {
  'use strict';
  if (G.__IB_OMICRON_OBS__) return;
  G.__IB_OMICRON_OBS__ = 1;
  var W = G.window || G;
  var tally = { total: 0, by: Object.create(null) };
  function bump(k) {
    try { tally.total++; tally.by[k] = (tally.by[k] || 0) + 1; } catch (e) {}
    try {
      var st = G.__IB_RT_STATS__;
      if (st && typeof st.bump === 'function') st.bump('obsErrors');
    } catch (e) {}
    try {
      var sw = G.__IB_SW_LOG__;
      if (sw) sw['runtime:' + k] = (sw['runtime:' + k] || 0) + 1;
    } catch (e) {}
  }
  G.__IB_ERR_TALLY__ = {
    snapshot: function() {
      var by = {};
      for (var k in tally.by) by[k] = tally.by[k];
      return { total: tally.total, by: by };
    },
    reset: function () { tally.total = 0; tally.by = Object.create(null); }
  };
  try {
    W.addEventListener('error', function (e) {
      var msg = e && e.message;
      if (msg) bump('script:' + String(msg).slice(0, 120));
      else if (e && e.target && e.target !== W.document && e.target !== W)
        bump('resource:' + String((e.target && e.target.tagName) || 'unknown').toLowerCase());
      else bump('error');
    }, true);
  } catch (e) {}
  try {
    W.addEventListener('unhandledrejection', function (e) {
      var r = e && e.reason;
      bump('unhandledrejection:' + String((r && r.message) || r || '').slice(0, 100));
    }, true);
  } catch (e) {}
  /* CSS 侧哨兵：按场景分组的关键选择器清单。只在调用 / DOMContentLoaded 后抽查一次，
     不常驻、不改 DOM —— 避免给已经 622 处几何读取的运行时再加常驻开销。 */
  var SEL = {
    home: ['.bili-header__bar', '.bili-feed-card', '#ib', '.ib-viewport-host'],
    video: ['.bpx-player-container', '.video-pod__item'],
    ui: ['[data-ib-ui]', '.ib-on', '.ib-wrapper']
  };
  function roots() {
    var out = [W.document];
    try {
      var all = W.document.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) out.push(all[i].shadowRoot);
    } catch (e) {}
    return out;
  }
  function check() {
    var rs = roots(), res = { at: Date.now(), href: (W.location && W.location.href) || '', groups: {} };
    for (var g in SEL) {
      var miss = [];
      for (var i = 0; i < SEL[g].length; i++) {
        var q = SEL[g][i], hit = false;
        for (var j = 0; j < rs.length; j++) {
          try { if (rs[j].querySelector(q)) { hit = true; break; } } catch (e) {}
        }
        if (!hit) miss.push(q);
      }
      res.groups[g] = { checked: SEL[g].length, missing: miss };
    }
    G.__IB_CSS_SEL_LAST__ = res;
    return res;
  }
  G.__IB_CSS_SEL_MISS__ = check;
  function attach() {
    var E = G.__IB_ENGINEER__;
    if (E && typeof E === 'object' && !E.cssSelMiss) {
      try { E.cssSelMiss = check; } catch (e) {}
    }
  }
  try { attach(); } catch (e) {}
  try {
    if (W.document && W.document.readyState === 'loading') {
      W.document.addEventListener('DOMContentLoaded', function () {
        try { check(); attach(); } catch (e) {}
      }, { once: true });
    } else {
      W.setTimeout(function () { try { check(); attach(); } catch (e) {} }, 1500);
    }
  } catch (e) {}
})(typeof globalThis !== 'undefined' ? globalThis : this);


/*关键链失败可见性（分级，非全量）。同 label 只 warn 一次，计数入
   __IB_SW_LOG__；选择器失效计数同表。控制台 __IB_SW_DUMP__() 可取全量，工程自检面板可挂。
   刻意不包裹另外 1700+ 处预期型空 catch（typeof 探测 / 可选 API / 事件支持性），避免刷屏。 */
