/* Ibili 扩展版启动器 · MV3 MAIN world · document_start
 * 骨架不承载业务；业务由构建期从源分支 modules/ 装配为 launcher 同域内联块。
 */
'use strict';
(function () {
  var READY = 'ib.launcher.v2';
  if (globalThis[READY]) return;
  globalThis[READY] = true;
  // 构建期插入点：__IB_LAUNCHER_CHUNKS__ 由 build-info.json 的 modules[] 顺序生成
  function inject(t) { try { (0, eval)(t); return true; } catch (e) { return false; } }
  var chunks = globalThis.__IB_LAUNCHER_CHUNKS__ || [];
  for (var i = 0; i < chunks.length; i++) inject(chunks[i]);
  globalThis.__IB_LAUNCHER_READY__ = chunks.length;
})();
