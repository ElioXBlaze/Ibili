(function () {
    var N = window.IB_TEXT_NATIVE, L = window.IB_TEXT_MAIN;
    if (!N || !L) return;
    var zh = L['zh-CN'] || {}, en = N.en || {}, byText = {};
    Object.keys(zh).forEach(function (k) {
      var v = zh[k];
      if (typeof v === 'string' && v && !byText[v]) byText[v] = k;
    });
    var diag = {};
    ['ko', 'th', 'vi', 'id'].forEach(function (id) {
      var d = L[id] || {}, out = {};
      Object.keys(en).forEach(function (cn) {
        var k = byText[cn]; if (!k) return;
        var v = d[k];
        if (typeof v === 'string' && v && v !== cn) out[cn] = v;
      });
      N[id] = Object.assign({}, en, N[id] || {}, out);
      diag[id] = Object.keys(out).length;
    });
    
  })();
