/* Ibili 4.3.4.0 · 语包预解析与索引（ISOLATED world 的 Worker 线程）
 * 只做 JSON.parse + 索引统计；不发起任何网络请求、不加载远程代码。
 */
'use strict';
var CACHE = Object.create(null), STATS = null;
function indexOf(pack) {
  var d = pack && pack.dicts || {}, t = pack && pack.tables || {}, entries = 0;
  Object.keys(d).forEach(function (k) { entries += d[k] && typeof d[k] === 'object' ? Object.keys(d[k]).length : 0; });
  return { dicts: Object.keys(d).sort(), tables: Object.keys(t).sort(), entries: entries,
           schema: pack && pack.schema, id: pack && pack.id };
}
self.onmessage = function (e) {
  var d = e.data || {};
  if (d.op === 'preload') {
    STATS = {};
    Object.keys(d.packs || {}).forEach(function (id) {
      try { CACHE[id] = JSON.parse(d.packs[id]); STATS[id] = indexOf(CACHE[id]); }
      catch (err) { STATS[id] = { error: String(err) }; }
    });
    self.postMessage({ op: 'ready', stats: STATS });
    return;
  }
  if (d.op === 'stats') { self.postMessage({ op: 'stats', stats: STATS }); return; }
  if (d.op === 'pack') { self.postMessage({ op: 'pack', id: d.id, pack: CACHE[d.id] || null }); return; }
};
