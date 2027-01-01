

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