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
