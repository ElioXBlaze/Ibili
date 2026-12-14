/* Ibili 4.3.3.0 · 35 档倍速唯一权威源（4.3.3.0 L1031-1134） */
/* 4.2.3.2 · 倍速档位唯一权威源：小于 1 的档位按「单位一逐级换档」递推，
   每段以当前单位一的 0.2 倍为步长连减四次，最低档成为下一段的新单位一；
   递推到不低于 1/180 为止，并把 1/180 收为最小档。≥1 沿用既有档位。
   全脚本所有入口（快捷键 / 工具栏 / 设置页 / 播放器 / 触控派生）只读这一处。 */
(function () {
  var W = window;
  function buildRateTable() {
    var LOW_MIN = 1 / 180, low = [], U = 1, guard = 0;
    while (guard++ < 24) {
      var step = U * 0.2, produced = 0;
      for (var k = 1; k <= 4; k++) {
        var v = U - step * k;
        if (v < LOW_MIN - 1e-12) break;
        low.push(Math.round(v * 1e10) / 1e10); produced++;
      }
      if (produced < 4) break;
      U = U * 0.2;
      if (U < LOW_MIN) break;
    }
    var minRound = Math.round(LOW_MIN * 1e10) / 1e10;
    if (low.indexOf(minRound) < 0) low.push(minRound);
    var high = [1,1.25,1.5,1.75,2,2.5,3,3.5,4,5,6,7,8,10,12,14,16,20,24,28,32];
    return low.concat(high).sort(function (a, b) { return a - b; });
  }
  W.__IB_RATE_TABLE__ = buildRateTable();
  W.__IB_RATE_LIST__ = null;            /* 运行时当前生效表，由主模块同步 */
  W.__IB_RATE_SET_LIST__ = function (list) {
    if (!Array.isArray(list) || !list.length) return;
    W.__IB_RATE_LIST__ = list.slice();
  };
  W.__IB_RATE_BOUNDS__ = function () {
    var L = (Array.isArray(W.__IB_RATE_LIST__) && W.__IB_RATE_LIST__.length)
      ? W.__IB_RATE_LIST__ : W.__IB_RATE_TABLE__;
    var lo = Infinity, hi = -Infinity;
    for (var i = 0; i < L.length; i++) {
      var x = Number(L[i]);
      if (!isFinite(x)) continue;
      if (x < lo) lo = x;
      if (x > hi) hi = x;
    }
    if (!isFinite(lo)) { lo = 1 / 180; hi = 32; }
    return { lo: lo, hi: hi, list: L };
  };
  function table() {
    try {
      if (Array.isArray(W.__IB_RATE_LIST__) && W.__IB_RATE_LIST__.length)
        return W.__IB_RATE_LIST__.slice();
    } catch (e) {}
    return W.__IB_RATE_TABLE__.slice();
  }
  /* 按「排序表相邻索引」升降档，不再用固定 0.001 容差 —— 慢速档间距远小于它。 */
  W.__IB_RATE_NEXT__ = function (cur, dir) {
    var list = table().sort(function (a, b) { return a - b; });
    var c = Number(cur);
    if (!isFinite(c)) c = 1;
    var i, best = 0, bd = Infinity;
    for (i = 0; i < list.length; i++) {
      var d = Math.abs(list[i] - c);
      if (d < bd) { bd = d; best = i; }
    }
    if (bd < 1e-9) {
      var j = best + (dir > 0 ? 1 : -1);
      return list[Math.max(0, Math.min(list.length - 1, j))];
    }
    if (dir > 0) {
      for (i = 0; i < list.length; i++) if (list[i] > c + 1e-9) return list[i];
      return list[list.length - 1];
    }
    for (i = list.length - 1; i >= 0; i--) if (list[i] < c - 1e-9) return list[i];
    return list[0];
  };
  W.__IB_RATE_SYNC__ = function (rate) {
    try {
      var r = Number(rate) || 1;
      W.__IB_RATE_HUB__ = { inputAt: Date.now(), rate: r, at: Date.now() };
      W.__IB_NATIVE_RATE__ = { rate: r, at: Date.now() };
    } catch (e) {}
  };
  /* 4.2.3.4 · 倍速单一真值源总开关 + BewlyBewly 残留链路的唯一出口。
     残留模块（打包进来的原生 Vue player_state / 快捷键 / 设置页）之前自己写
     <video>.playbackRate、savedPlaybackRate、defaultPlaybackRate，还自己弹一个
     居中 HUD，和本脚本的 Rate.apply 互相拉扯。现在它只发命令，不碰真值。 */
  
  W.__IB_NO_LEGACY_RATE_HUD__ = true;
  W.__IB_RATE_AUDIT__ = { singleSource: true, legacyHudOff: true, cmd: 0, set: 0, blockedHud: 0 };
  var _lastCmdAt = 0, _lastCmdDir = null;
  W.__IB_RATE_CMD__ = function (dir) {
    try {
      var d = Number(dir) || 0, now = Date.now();
      if (_lastCmdDir === d && now - _lastCmdAt < 60) return false;
      _lastCmdDir = d; _lastCmdAt = now;
      W.dispatchEvent(new CustomEvent('ib-rate-cmd', { detail: { dir: d } }));
      return true;
    } catch (e) { return false; }
  };
  W.__IB_RATE_SET__ = function (rate) {
    try {
      var r = Number(rate);
      if (!isFinite(r) || r <= 0) return false;
      W.dispatchEvent(new CustomEvent('ib-rate-set', { detail: { rate: r } }));
      return true;
    } catch (e) { return false; }
  };
})();
