/* Ibili 4.3.4.0 · 资源清单读取（4.3.4.0 L859-878） */
(function (W) {
  'use strict';
  var U = 'https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/assets/manifest.json',
      U2 = 'https://github.com/ElioXBlaze/Ibili/raw/main/assets/manifest.json';
  function done(txt) {
    try {
      var m = JSON.parse(txt);
      if (!m || m.schema !== 1 || !m.assets_tag) return;
      W.__IB_MANIFEST__ = m;
      /* 4.3.1.0 · 资源已不依赖 tag；manifest 仅作记录，不触发重拉 */
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.parse', e); }
  }
  function fail() { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.fetch'); }
  try {
    var g = W.__IB_RAW_GET__;
    /* 4.3.1.0 · @main 根失败 / 冻结时降级 raw 根，防 manifest 漂移 */
    if (typeof g === 'function') g(U, done, function () { g(U2, done, fail); });
    else fail();
  } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.boot', e); }
})(typeof window !== 'undefined' ? window : this);
