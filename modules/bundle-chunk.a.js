


/*关键链失败可见性（分级，非全量）。同 label 只 warn 一次，计数入
   __IB_SW_LOG__；选择器失效计数同表。控制台 __IB_SW_DUMP__() 可取全量，工程自检面板可挂。
   刻意不包裹另外 1700+ 处预期型空 catch（typeof 探测 / 可选 API / 事件支持性），避免刷屏。 */
(function (G) {
  'use strict';
  var LOG = Object.create(null), WARNED = Object.create(null);
  G.__IB_SW_LOG__ = LOG;
  G.__IB_SW__ = function (label, err) {
    try { LOG[label] = (LOG[label] || 0) + 1; } catch (e) { /* 诊断计数失败不影响业务 */ }
    if (WARNED[label]) return;
    WARNED[label] = 1;
    try {
      if (typeof console !== 'undefined' && console.warn)
        console.warn('[Ibili] ' + label, err && err.message ? err.message : err);
    } catch (e) { /* console 不可用，静默 */ }
  };
  G.__IB_SEL_MISS__ = function (label) {
    G.__IB_SW__('sel:' + label, 'mount point not found');
  };
  G.__IB_SW_DUMP__ = function () {
    var o = {}; Object.keys(LOG).forEach(function (k) { o[k] = LOG[k]; }); return o;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
/*运行时可观测基线（只观测，不改注册方式）。
   baseline 是构建期静态计数（第三批核验实测值），live 是真运行时计数。
   刻意不包装 EventTarget.prototype：油猴沙箱与页面 realm 分离，包装会给出误导数字，
   也会撞 4.3.0.3 定的产物只读约束。 */
(function (G) {
  'use strict';
  var B = Object.freeze({
    addEventListener: 702, removeEventListener: 228, once: 48, signalOptions: 80,
    signalRegistrations: 62, abort: 50, vueTeardown: 77,
    setInterval: 32, clearInterval: 27, setTimeout: 421, clearTimeout: 305,
    mutationObserver: 66, disconnect: 109, windowDocListeners: 297
  });
  var live = { attachBound: 0, attachSkipped: 0 };
  G.__IB_RT_STATS__ = {
    baseline: B,
    live: live,
    bump: function (k) { try { live[k] = (live[k] || 0) + 1; } catch (e) { /* 诊断计数失败不影响业务 */ } },
    snapshot: function () {
      return {
        schema: 1, version: '4.4.0.0', baseline: B,
        live: { attachBound: live.attachBound, attachSkipped: live.attachSkipped },
        guardedPolls: 14, unguardedPolls: 0,
        hidden: (typeof document !== 'undefined' && !!document.hidden),
        env: (function () {
          try {
            var w = (typeof window !== 'undefined') ? window : G;
            return {
              carrier: (function () {
                try { if (typeof GM_info !== 'undefined' && GM_info && GM_info.scriptHandler) return 'userscript'; } catch (e) {}
                try { if (w.chrome && w.chrome.runtime && w.chrome.runtime.id) return 'extension'; } catch (e) {}
                return 'unknown';
              })(),
              top: (function () { try { return w.top === w; } catch (e) { return false; } })(),
              input: (function () {
                var t = 0, fine = false;
                try { t = (w.navigator && w.navigator.maxTouchPoints) || 0; } catch (e) {}
                try { fine = !!(w.matchMedia && w.matchMedia('(hover:hover) and (pointer:fine)').matches); } catch (e) {}
                return { maxTouchPoints: t, fine: fine, hybrid: t > 0 && fine };
              })(),
              viewport: (function () { try { return { w: w.innerWidth, h: w.innerHeight, dpr: w.devicePixelRatio || 1 }; } catch (e) { return null; } })(),
              reducedMotion: (function () { try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })(),
              visibility: (function () { try { return (w.document && w.document.visibilityState) || ''; } catch (e) { return ''; } })()
            };
          } catch (e) { return null; }
        })(),
        ts: Date.now()
      };
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);