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
