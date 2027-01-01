/* 埃利奥 10.3 · 扩展版玻璃补片（MAIN world，js[] 末条静态注入）
   与脚本版启动器 applyGlassScope 同一套口径：源侧真值为主、设置 ref 为粘性辅证；
   以 :root.disable-frosted-glass 与 --ib-filter-glass-1 判空；purge() 连 shadowRoot 一起清。
   由 scripts/build-extension.py 用清单 linkage.glassTargets 注入 __GLASS_TARGETS__ 生成，
   源侧改目标只动清单，不硬编码块名、不改血肉字节、不动三层 sha。 */
(function (W, D) {
  'use strict';
  var TARGETS = __GLASS_TARGETS__;
  // 埃利奥 10.8：effective/hits 区分「声明 on / 打了补片」与「实际有目标命中」，
  // 治 10.7 的 TARGETS=[] 误报（on=patched=1 但 backdrop-filter 实际 none）。
  var S = { on: false, varOn: false, rootOff: false, refOn: false,
            patched: 0, roots: 0, purged: 0, targets: TARGETS.length,
            ticks: 0, hits: 0, effective: false };
  function mark() { try { W.__IB_GLASS__ = S; } catch (e) {} }
  function purge() {
    var n = 0;
    try { D.querySelectorAll('#ib-elastic-glass-css').forEach(function (x) {
      if (x.parentNode) { x.parentNode.removeChild(x); n++; } }); } catch (e) {}
    try { D.querySelectorAll('*').forEach(function (el) {
      if (!el.shadowRoot || !el.shadowRoot.getElementById) return;
      var x = el.shadowRoot.getElementById('ib-elastic-glass-css');
      if (x && x.parentNode) { x.parentNode.removeChild(x); n++; } }); } catch (e) {}
    return n;
  }
  function once() {
    try {
      S.ticks++;
      var de = D.documentElement, cs = W.getComputedStyle(de);
      var f = cs.getPropertyValue('--ib-filter-glass-1').trim();
      var varOn = !!f && f !== 'none';
      var rootOff = de.classList.contains('disable-frosted-glass');
      var st = W.__IB_SETTINGS__ && W.__IB_SETTINGS__.value;
      var refOn = !!(st && (typeof st.enableFrostedGlass === 'boolean'
        ? st.enableFrostedGlass : !st.disableFrostedGlass));
      var on = (varOn || refOn) && !rootOff && f !== 'none';
      S.varOn = varOn; S.rootOff = rootOff; S.refOn = refOn;
      if (!on) { S.on = false; S.purged = purge(); S.patched = 0; S.roots = 0;
        S.hits = 0; S.effective = false; mark(); return; }
      var bg = cs.getPropertyValue('--ib-content').trim() || 'rgba(28,30,38,.52)';
      var css = [
        ':where(' + TARGETS.join(',') + '){',
        '  background:' + bg + '!important;',
        '  -webkit-backdrop-filter:' + f + '!important;backdrop-filter:' + f + '!important;',
        ' }',
        ':root.disable-frosted-glass .ib-elastic-glass{display:none!important}'
      ].join('\n');
      function put(r) {
        try {
          if (!r.getElementById || r.getElementById('ib-elastic-glass-css')) return;
          var n = D.createElement('style'); n.id = 'ib-elastic-glass-css';
          n.className = 'ib-elastic-glass'; n.textContent = css;
          (r.head || r.documentElement || r).appendChild(n);
        } catch (e) {}
      }
      put(D);
      try { D.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot) put(el.shadowRoot); }); } catch (e) {}
      S.on = true; S.patched = D.querySelectorAll('#ib-elastic-glass-css').length;
      var sel = TARGETS.length ? TARGETS.join(',') : '';
      S.hits = 0;
      try { if (sel) S.hits = D.querySelectorAll(sel).length; } catch (e) {}
      try { D.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot && el.shadowRoot.querySelectorAll && sel)
          try { S.hits += el.shadowRoot.querySelectorAll(sel).length; } catch (e2) {}
      }); } catch (e) {}
      S.effective = !!(S.patched > 0 && S.hits > 0);
      S.roots = 0;
      try { D.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot && el.shadowRoot.getElementById &&
            el.shadowRoot.getElementById('ib-elastic-glass-css')) S.roots++; }); } catch (e) {}
      mark();
    } catch (e) { try { S.err = String(e); mark(); } catch (e2) {} }
  }
  // 装配瞬间设置 ref 可能尚未就绪：补齐延迟与低频跟随（用户之后开启毛玻璃也生效）
  [400, 1600, 4000].forEach(function (ms) { W.setTimeout(once, ms); });
  var iv = W.setInterval(once, 8000);
  W.setTimeout(function () { W.clearInterval(iv); }, 600000);
  once(); mark();
})(window, document);
