(function () {
  'use strict';
  var W = window, D = document;
  var TAG = '4.3.8.0';  /* 布局微调 */
  var diag = { rev: TAG, css: 0, engineerKilled: 0, glass: 0, collapse: 0,
    searchLi: 0, searchPage: 0, hiddenHeader: 0, fullIndex: 0, fullPages: 0,
    searchProxy: 0, dockShift: 0 };
  

  function roots() {
    var out = [D];
    try {
      var all = D.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        if (all[i].shadowRoot && out.indexOf(all[i].shadowRoot) < 0) out.push(all[i].shadowRoot);
      }
    } catch (e) {}
    return out;
  }
  function win() {
    var rs = roots(), w = null;
    for (var i = 0; i < rs.length; i++) {
      try { w = rs[i].getElementById && rs[i].getElementById('settings-window'); } catch (e) {}
      if (w) return w;
    }
    return null;
  }
  function each(sel, fn) {
    var rs = roots();
    for (var i = 0; i < rs.length; i++) {
      var list = [];
      try { list = rs[i].querySelectorAll(sel); } catch (e) { continue; }
      for (var j = 0; j < list.length; j++) { try { fn(list[j]); } catch (e) {} }
    }
  }
  function force(el, pairs) {
    pairs.forEach(function (p) {
      try { var k = p[0], v = p[1], c = el.__ibCss || (el.__ibCss = {}), cur = el.style.getPropertyValue(k); if (c[k] === undefined || (cur !== c[k] && cur !== v)) { el.style.setProperty(k, v, 'important'); c[k] = el.style.getPropertyValue(k); } } catch (e) {}
    });
  }

  function installHudCss() {
    var st = D.getElementById('ib-gesture-hud-css');
    if (st) {  }
    else { st = D.createElement('style');
    st.id = 'ib-gesture-hud-css';
    st.textContent = [
/* 屏幕中央的手势提示不显示。 */
      '.ib-touch-player-gesture-hud,',
      '[class*="gesture-hud"] { display:none!important; opacity:0!important;',
      '  visibility:hidden!important; pointer-events:none!important; }',
      '.ib-tv-level:not(.on), .ib-touch-hud:not(.on),',
      '.ib-tv-rate:not(.on) { display:none!important; }',
      '.ib-stage { background:transparent!important; backdrop-filter:none!important;',
      '  -webkit-backdrop-filter:none!important; }',
      '.ib-mask, .ib-panel, .ib-ratepop, [class*="gesture-mask"],',
      '[class*="gesture-hud"] { display:none!important; opacity:0!important;',
      '  visibility:hidden!important; pointer-events:none!important; }',
/*只中和历史硬写，不再给按钮定义任何皮肤。
   按钮保留 B 站原生类名 → 原生样式；毛玻璃开关 / 透明度 / 模糊强度 /
   主题色等设置改的是 --ib-* 变量，原生样式天然跟随。 */
      '.ib-card-actions[hidden] { display:none!important; }',
      '.ib-card-actions { position:static!important; z-index:auto!important;',
      '  left:auto!important; top:auto!important; right:auto!important; bottom:auto!important;',
      '  transform:none!important; max-height:none!important;',
      '  background:transparent!important; border:0!important; box-shadow:none!important;',
      '  -webkit-backdrop-filter:none!important; backdrop-filter:none!important;',
      '  isolation:auto!important; }',
      '.ib-card-actions > button:not([data-ib-dup="1"]) { display:inline-flex!important; }'
    ].join('');
    try { (D.head || D.documentElement).appendChild(st); diag.css++; } catch (e) {}
    }
    roots().forEach(function (r) {
      if (r === D) return;
      try {
        if (r.getElementById && r.getElementById('ib-gesture-hud-shadow')) return;
        var s = D.createElement('style');
        s.id = 'ib-gesture-hud-shadow'; s.textContent = st.textContent;
        r.appendChild(s);
      } catch (e) {}
    });
  }

  function normalizePctText() {
    each('.ib-tv-bright .ib-tv-pct', function (n) {
      var m = String(n.textContent || '').match(/(\d{1,3})\s*%/);
      if (!m) return;
      var raw = Number(m[1]);
      var shown = raw > 100 ? Math.round((raw - 40) / 1.4) : raw;
      shown = Math.max(0, Math.min(100, shown));
      if (String(n.textContent).indexOf(String(shown) + '%') < 0) n.textContent = shown + '%';
    });
  }

  function killEngineer() {
    var killed = 0;
    ['li[data-ib-tree-top="engineer"]', '[data-ib-tree-l2="ibMenu_eng"]',
     '.ib-tree-l2[data-ib-tree-l2="ibMenu_eng"]'].forEach(function (sel) {
      each(sel, function (n) { try { n.remove(); killed++; } catch (e) {} });
    });
/* 面包屑若停在「设置 › 工程」也重置 */
    each('.settings-breadcrumb', function (n) {
      try {
        var tx = String(n.textContent || '');
        if (tx.indexOf('工程') >= 0 && tx.indexOf('自检') >= 0) {
          var st = n.querySelector('strong');
          if (st) st.textContent = '';
        }
      } catch (e) {}
    });
    diag.engineerKilled += killed;
  }

  function installGlassCss() {
    var st = D.getElementById('ib-layout-glass-css');
    if (!st) {
      st = D.createElement('style');
      st.id = 'ib-layout-glass-css';
      st.textContent = [
      '.settings-primary-navigation__list,',
      '.settings-primary-navigation:hover .settings-primary-navigation__list,',
      '.settings-primary-navigation__surface {',
/*旧版写死 rgba + blur(24px)，设置里关毛玻璃/改透明度/改模糊强度
       完全无效。改用 Ibili 设计变量：:root.disable-frosted-glass 会把
       --ib-filter-glass-* 置为 none、--ib-content-* 改为实心，自动跟随。 */
      '  background: var(--ib-content, var(--ib-elevated, rgba(28,30,38,.52)))!important;',
      '  background-color: var(--ib-content, var(--ib-elevated, rgba(28,30,38,.52)))!important;',
      '  -webkit-backdrop-filter: var(--ib-filter-glass-2, none)!important;',
      '  backdrop-filter: var(--ib-filter-glass-2, none)!important;',
      '  box-shadow: var(--ib-shadow-3, 0 12px 36px rgba(0,0,0,.22))!important; }',
/* 点完自动收回：临时 class 抑制 :hover 展开 */
      '.settings-primary-navigation.ib-nav-collapse,.ib-nav-collapse:hover .settings-primary-navigation__list {',
      '  width: var(--settings-primary-nav-item-size, 56px)!important;',
      '  transform: none!important; }',
      '.settings-primary-navigation.ib-nav-collapse .settings-primary-navigation__item > div:last-child {',
      '  opacity: 0!important; pointer-events: none!important; }',
      '.settings-content.ib-has-ia-bar,.ib-has-ia-bar { position: relative!important; }',
      '.settings-content:has(.ib-tree-bar) > main,',
      '.settings-content.ib-has-ia-bar > main {',
      '  margin-left: 196px!important; }',
      '.settings-content.ib-has-ia-bar > .ib-host {',
      '  margin-left: 196px!important; width: calc(100% - 196px)!important; }',
      '.settings-header .settings-search, .settings-search {',
      '  position:absolute!important; left:-9999px!important; top:0!important;',
      '  width:1px!important; height:1px!important; overflow:hidden!important;',
      '  opacity:0!important; pointer-events:none!important; }',
/* 搜索一级页 */
      '#ib-search-page { position:relative; z-index:7; display:block;',
      '  padding: 4px 12px 24px; box-sizing:border-box; margin-left:196px; }',
      '#ib-search-page .ib-find-box,.ib-find-box { width:100%; max-width:620px;',
      '  height:44px; box-sizing:border-box; padding:0 16px; font-size:15px;',
      '  border-radius:12px; border:1px solid var(--ib-border-color, rgba(128,128,128,.24));',
      '  background: var(--ib-fill-1, rgba(128,128,128,.10));',
      '  color: var(--ib-text-1, #18191c); outline:none; }',
      '#ib-search-page .ib-find-box:focus {',
      '  border-color: var(--ib-theme-color, #00a1d6); }',
      '#ib-search-page .ib-find-tip,.ib-find-tip { margin:10px 0 14px; font-size:12.5px;',
      '  opacity:.72; line-height:1.6; }',
      '.ia-search-item .ia-search-path { font-size:11.5px!important; opacity:.72!important; }'
      ].join('\n');
      try { (D.head || D.documentElement).appendChild(st); diag.glass++; } catch (e) {}
    }
    roots().forEach(function (r) {
      try {
        if (!r.getElementById) return;
        if (r.getElementById('ib-layout-glass-shadow')) return;
        var sh = D.createElement('style');
        sh.id = 'ib-layout-glass-shadow'; sh.textContent = st.textContent;
        r.appendChild(sh);
      } catch (e) {}
    });
  }

  function bindNavCollapse() {
    each('.settings-primary-navigation', function (aside) {
      if (aside.__ibiliLayoutBound) return;
      aside.__ibiliLayoutBound = '1';
      aside.addEventListener('click', function (ev) {
        try {
          var it = ev.target && ev.target.closest && ev.target.closest('.settings-primary-navigation__item');
          if (!it) return;
/* 触屏点完立刻收回；下次 hover 仍能展开 */
          aside.classList.add('ib-nav-collapse');
          diag.collapse++;
          clearTimeout(aside.__ibiliLayoutT);
          aside.__ibiliLayoutT = setTimeout(function () {
            try { aside.classList.remove('ib-nav-collapse'); } catch (e) {}
          }, 620);
        } catch (e) {}
      }, true);
    });
  }

  function shiftContent() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    var w = win(); if (!w) return;
    var content = w.querySelector('.settings-content');
    var bar = content && content.querySelector('.ib-tree-bar');
    if (!content) return;
    if (bar) {
      content.classList.add('ib-has-ia-bar');
/* 让位靠 CSS；同时把 bar 自身位置强制成竖列，抵抗运行时 inline */
      force(bar, [['position', 'absolute'], ['left', '0'], ['top', '0'],
                  ['width', '188px'], ['flex-direction', 'column'],
                  ['flex-wrap', 'nowrap']]);
      diag.dockShift++;
    } else {
      content.classList.remove('ib-has-ia-bar');
    }
  }

  function hideHeaderSearch() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    var n = 0;
    ['.settings-header .settings-search', '.settings-search'].forEach(function (sel) {
      each(sel, function (el) {
        if (el.closest && el.closest('#ib-search-page')) return;
        force(el, [['position', 'absolute'], ['left', '-9999px'], ['top', '0'],
                   ['width', '1px'], ['height', '1px'], ['overflow', 'hidden'],
                   ['opacity', '0'], ['pointer-events', 'none']]);
        n++;
      });
    });
/* 只有「额外的副本搜索框」才真的 display:none；正式框与页面内框放行 */
    each('input[type="search"]', function (el) {
      try {
        if (el === W.__IB_SEARCH_INPUT__) return;
        if (el.getAttribute && el.getAttribute('data-ib-search') === '1') return;
        if (el.closest && el.closest('#ib-search-page')) return;
        var w = win();
        if (!w || !w.contains(el)) return;          /* 不动 B 站主站搜索框 */
        force(el, [['display', 'none']]); n++;
      } catch (e) {}
    });
    diag.hiddenHeader += n;
  }

  function buildFullIndex(done) {
    try { if (done) done(); } catch (e) {}
  }

  var SEARCH_SVG = '<svg viewBox="0 0 24 24" style="width:22px;height:22px;' +
    'fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;' +
    'stroke-linejoin:round"><circle cx="10.5" cy="10.5" r="6.5"/>' +
    '<path d="M15.4 15.4L21 21"/></svg>';

  function addSearchTop() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    var w = win(); if (!w) return;
    var ul = w.querySelector('.settings-primary-navigation__list') ||
             w.querySelector('ul');
    if (!ul) return;
    if (ul.querySelector('li[data-ib-find="1"]')) { diag.searchLi = 1; return; }
    var model = ul.querySelector('li[data-ib-tree-top]');
    var li;
    if (model) {
      li = model.cloneNode(true);
      li.removeAttribute('data-ib-tree-top');
      li.removeAttribute('data-native-idx');
      li.setAttribute('data-ib-find', '1');
      li.className = model.className;
/* 抹掉克隆来的激活态与事件标记 */
      try { li.classList.remove('ib-tree-active'); } catch (e) {}
      var btn = li.querySelector('button');
      if (btn) {
        try { btn.classList.remove('menu-item-activated'); } catch (e) {}
/* 同款一级图标：替换第一个图标 div */
        var ic = btn.querySelector('div');
        if (ic) { ic.className = ''; ic.innerHTML = SEARCH_SVG; }
        var last = btn.querySelector('div:last-child');
        if (last) last.innerHTML = '<span>搜索</span>';
        btn.setAttribute('aria-label', '搜索设置');
        btn.setAttribute('data-ib-find', '1');
      }
    } else {
      li = D.createElement('li');
      li.setAttribute('data-ib-find', '1');
      var b = D.createElement('button');
      b.className = 'settings-primary-navigation__item';
      b.innerHTML = SEARCH_SVG + '<div><span>搜索</span></div>';
      b.setAttribute('data-ib-find', '1');
      li.appendChild(b);
    }
    try { ul.appendChild(li); diag.searchLi = 1; } catch (e) {}
  }

  function bridgeInput() {
/* 事件绑定在（被我们隐藏但保留 DOM 的）正式框 */
    var u = W.__IB_SEARCH_INPUT__;
    var w = win();
    if (!u || !u.isConnected) {
      if (!w) return null;
      u = w.querySelector('.settings-header input[type="search"], .settings-search input[type="search"]');
    }
    return u;
  }

  function openSearchPage() {
    var w = win(); if (!w) return;
    var content = w.querySelector('.settings-content'); if (!content) return;
/* 收起其它内容：ib-host / native main / 二级栏都不占位 */
    each('.ib-host', function (h) { force(h, [['display', 'none']]); });
    each('.settings-content > main', function (m) { force(m, [['display', 'none']]); });
    each('.ib-tree-bar', function (b) { force(b, [['display', 'none']]); });
    var page = content.querySelector('#ib-search-page');
    if (!page) {
      page = D.createElement('div');
      page.id = 'ib-search-page';
      var tip = D.createElement('div');
      tip.className = 'ib-find-tip';
      tip.textContent = '索引覆盖全部一级 / 二级 / 分组下的每一项设置。' +
        '输入关键词即可看到「设置 › 一级 › 二级 · 分组」的完整路径，点结果直接跳转。';
      page.appendChild(tip);
      content.appendChild(page);
    }
    var u = bridgeInput();
    if (u && u.parentElement !== page) {
      try { page.insertBefore(u, page.firstChild); } catch (e) {}
    }
    if (u) {
      try { u.classList.add('ib-find-box'); } catch (e) {}
      u.setAttribute('placeholder', '搜索任意设置 · 支持标题 / 描述 / 分类名');
      u.setAttribute('aria-label', '搜索设置');
      force(u, [['display', 'block'], ['visibility', 'visible'],
                ['opacity', '1'], ['width', '100%'], ['max-width', '620px']]);
      diag.searchPage++;
      try { u.focus(); } catch (e) {}
/* 跑一次 render() 让主脚本建好全量索引（离屏，无切页） */
      try { u.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }
    force(page, [['display', 'block'], ['visibility', 'visible'], ['opacity', '1']]);
    content.classList.add('ib-has-ia-bar');
  }


  var CARD_SEL_P2F = '[data-ib-float-card], .ib-card--feed, .ib-card--side, ' +
    '.video-card, .bili-video-card, .video-page-card, ' +
    '.recommend-list .card, .recommend-card';
  var BTN_SEL_P2F = '.ib-blk, .ib-plus, [data-ib-add], .ib-native-x, ' +
    '[data-ib-block], .video-card__more-btn, .video-card__more, ' +
    '[data-layout-edit-target="video-card-more"], .ib-more-generated, .ib-more-proxy, ' +
    '[data-ib-btn]';
  
  /*按钮皮肤整体删除。旧版把 28px 圆球 / 半透明底 / 写死边框
     以 !important 写进 inline，脱离了 Ibili 的设计变量体系：设置里关毛玻璃、
     改透明度、改模糊强度，按钮完全不跟随。现在按钮保留 B 站原生类名与样式，
     原生随设置怎么变就怎么变。 */
  
  function kindOfLayout(n) {
    if (!n) return 'plus';
    try {
      var k = n.getAttribute && n.getAttribute('data-ib-btn');
      if (k) return k;
      var c = String(n.className || '');
      if ((n.getAttribute && n.getAttribute('data-layout-edit-target') === 'video-card-more') ||
          c.indexOf('video-card__more') >= 0 || c.indexOf('more-btn') >= 0 ||
          c.indexOf('ib-more-generated') >= 0 || c.indexOf('ib-more-proxy') >= 0) return 'more';
      if (c.indexOf('ib-native-x') >= 0 ||
          (n.getAttribute && n.getAttribute('data-ib-block') === '1')) return 'cross';
    } catch (e) {}
    return 'plus';
  }
  function setIconLayout(n, k) {
    /*不再覆盖按钮 innerHTML。B 站 Vue 的 vnode 持有子节点引用，
       脚本换图标后菜单点击就找不到目标 / 事件失效（三点按上没反应）。 */
    if (!n || !n.setAttribute) return;
    if (n.getAttribute('data-ib-btn') === k) return;
    n.setAttribute('data-ib-btn', k);
/* 仅在缺失时补齐按钮。 */
    if (!n.getAttribute('data-ib-icon'))
      n.setAttribute('data-ib-icon', k === 'cross' ? 'close' : (k === 'plus' ? 'plus' : 'more'));
    ['aria-hidden'].forEach(function(a){
      try { n.removeAttribute(a); } catch (e) {} });
    /*不再压皮肤，按钮用 B 站原生样式。 */
  }
  function hideNodeLayout(n) {
    if (!n) return;
/* 观察器会回写 display，因此每轮都重写。 */
    try { n.setAttribute('data-ib-dup', '1'); } catch (e) {}
    force(n, [['display', 'none']]);
  }
  function cardRootLayout(n) {
    var p = n && n.parentElement, g = 0, best = null;
    while (p && g++ < 9) {
      try {
        if (p.matches && p.matches(CARD_SEL_P2F)) return p;
        var isPage = (p === D.body || p === D.documentElement ||
                      (p.tagName && p.tagName === 'BODY'));
        var w = p.getBoundingClientRect ? p.getBoundingClientRect().width : 0;
        if (!isPage && !best && w > 150 && w < 900 &&
            p.querySelector && p.querySelector(
              'a[href*="space.bilibili.com"], .channel-name, ' +
              '[class*="author"], [class*="up-name"]')) best = p;
      } catch (e) {}
      p = p.parentElement;
    }
    return best;
  }
  function authorLineLayout(card) {
    var up = null;
    try {
      up = card.querySelector('a[href*="space.bilibili.com"], .channel-name, ' +
        '[class*="author"], [class*="up-name"], .up-name');
    } catch (e) {}
    if (!up) return null;
    var p = up.parentElement, g = 0;
    while (p && p !== card && g++ < 4) {
      try { if (p.getBoundingClientRect().width > 90) return p; } catch (e) {}
      p = p.parentElement;
    }
    return (up.parentElement && up.parentElement !== card) ? up.parentElement : null;
  }
  function ensureBoxLayout(card) {
    var box = card.querySelector('.ib-card-actions');
    if (box && box.parentElement === card) return box;
    if (!box) {
      box = D.createElement('div');
      box.className = 'ib-card-actions';
      box.setAttribute('data-ib-actions-box', '1');
    }
    try { card.appendChild(box); diag.boxesMade = (diag.boxesMade || 0) + 1; } catch (e) {}
    applyBoxLayoutLayout(card, box);
    return box;
  }
  function mkBtnLayout(k) {
    var b = D.createElement('button');
    b.type = 'button';
/* 注入的关闭按钮必须带标记类，否则会被当作原生按钮放行。 */
    b.className = k === 'cross' ? 'ib-native-x ib-native-x--injected' :
                  (k === 'plus' ? 'ib-blk' : 'ib-more-generated');
    b.setAttribute('aria-label', (function () {
      try {
        var a = W.__IB_UI_API__, l = '';
        if (a && typeof a.lang === 'function') l = String(a.lang() || '');
        if (!l) l = document.documentElement.getAttribute('data-ib-lang') || 'en';
        var d = (W.__IB_MENU_I18N__ || {})[l] ||
                (W.__IB_MENU_I18N__ || {}).en || {};
        return k === 'cross' ? (d.dislike || 'Not interested') :
               (k === 'plus' ? (d.addlist || 'Add to list') : (d.more || 'More'));
      } catch (e) { return 'More'; }
    })());
    setIconLayout(b, k);
    return b;
  }
    function fixRealCardsLayout() {
    /*纯去重模式。旧版把所有「不在 .ib-card-actions 盒里」的原生按钮
       display:none，再用 mkBtnLayout 造一个没有任何事件的 ib-more-generated 顶上
       → 三点按上没菜单。同时把按钮搬出原生容器、force 写死皮肤 → 不跟随设置。
       现在只隐藏「脚本自造的重复副本」，原生按钮一个不动，DOM 一个不搬。 */
    var candidates = [], MAX = 400;
    each(BTN_SEL_P2F, function (n) {
      if (candidates.length > MAX) return;
      var cr = cardRootLayout(n);
      if (cr && candidates.indexOf(cr) < 0) candidates.push(cr);
    });
    candidates = candidates.filter(function (c) {
      if (!c || c === D.body || c === D.documentElement) return false;
      for (var i = 0; i < candidates.length; i++) {
        var o = candidates[i];
        if (o !== c && o !== D.body && o.contains && o.contains(c)) return false;
      }
      return true;
    });
    var isInjected = function (n) {
      try {
        var c = String(n.className || '') + ' ' + (n.getAttribute('data-ib-btn') || '');
        return /ib-blk|ib-plus|ib-native-x|ib-more-generated|data-ib-btn|ib-card-actions/.test(c) &&
               !/video-card__more-btn|data-layout-edit-target/.test(c);
      } catch (e) { return false; }
    };
    candidates.forEach(function (card) {
      var nodes = [];
      try { nodes = Array.prototype.slice.call(card.querySelectorAll(BTN_SEL_P2F)); } catch (e) {}
      var seen = { cross: false, plus: false, more: false };
      /* 原生按钮优先保留；脚本自造副本一律隐藏。 */
      nodes.sort(function (a, b) {
        return (isInjected(a) ? 1 : 0) - (isInjected(b) ? 1 : 0);
      });
      nodes.forEach(function (n) {
        var k = kindOfLayout(n);
        if (k === 'more') return; /*⋮（含代理）一律不隐藏 */
        if (!seen[k]) { seen[k] = true; return; }
        hideNodeLayout(n);
      });
      diag.realCards = (diag.realCards || 0) + 1;
    });
    /* 全屏 / 网页全屏时不让按钮压在画面上：用 hidden 属性而非 inline 样式，
       不会被皮肤清理擦掉，也不参与皮肤。 */
    try {
      var _fs = isFullViewLayout();
      each('.ib-card-actions', function (b) {
        try { if (_fs) b.setAttribute('hidden', ''); else b.removeAttribute('hidden'); } catch (e) {}
      });
    } catch (e) {}
    diag.orphanHidden = (diag.orphanHidden || 0);
  }

  function isFullViewLayout() {
    try {
      if (D.fullscreenElement || D.webkitFullscreenElement) return true;
      var _h = D.documentElement, _b = D.body,
          _ds = (_h.getAttribute && _h.getAttribute("data-screen")) || "";
      if (_ds === "full" || _ds === "web" || (_h.classList && _h.classList.contains("player-fullscreen")) ||
          (_b && _b.classList && _b.classList.contains("player-fullscreen"))) return true;
      if (D.querySelector(".bpx-player-container[data-screen=\"full\"], .bpx-player-container[data-screen=\"web\"], "
        + ".bpx-player-container.is-fullscreen, #bilib-player.full-screen, [class*=\"player-full-win\"], "
        + "[class*=\"web-fullscreen\"], .squirtle-video-pagefullscreen.bpx-state-entered, "
        + ".squirtle-video-fullscreen.bpx-state-entered, .bilib-player-video-web-fullscreen.bpx-state-entered, "
        + ".bpx-player-ctrl-web.bpx-state-entered")) return true;
      var _box = D.querySelector("#playerWrap, #bilib-player, .bpx-player-container, #player_module");
      if (_box && _box.getBoundingClientRect) {
        var _r = _box.getBoundingClientRect();
        return _r.width >= W.innerWidth * 0.98 && _r.height >= W.innerHeight * 0.96;
      }
    } catch (e) {}
    return false;
  }

  var LOGO_UNHIDE_SEL_P2F = '#ib-logo-btn, [data-ib-logo-instance], img[alt="Ibili"]';
  function unhideOneLayout(el) {
    if (!el || !el.setAttribute) return false;  if (!W.__IB_FS_LOGO_HOOK__) { W.__IB_FS_LOGO_HOOK__ = 1; try { ['fullscreenchange', 'webkitfullscreenchange', 'orientationchange', 'resize'].forEach(function (t) { D.addEventListener(t, function () { setTimeout(restoreTopLogoLayout, 60); }, true); }); } catch (e) {} } var _fs = isFullViewLayout(); if (_fs) { try { el.style.setProperty('display', 'none', 'important'); el.style.setProperty('visibility', 'hidden', 'important'); el.style.setProperty('opacity', '0', 'important'); el.style.setProperty('pointer-events', 'none', 'important'); } catch (e) {} return false; }
    try {
      if (el.closest && el.closest('[class*="home-entry-arrow"]')) return false;
      if (el.closest && el.closest('[data-ib-about-logo]')) return false;
      var rc = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (rc && rc.width > 480) return false;
      ['data-ib-dup','aria-hidden','tabindex'].forEach(function (a) {
        try { el.removeAttribute(a); } catch (e) {} });
      force(el, [['visibility', 'visible'], ['opacity', '1'],
        ['display', 'inline-flex'], ['pointer-events', 'auto']]);
      return true;
    } catch (e) { return false; }
  }
  function restoreTopLogoLayout() {
    var n = 0;
    each(LOGO_UNHIDE_SEL_P2F, function (el) { if (unhideOneLayout(el)) n++; });
    diag.logoRestored = (diag.logoRestored || 0) + n;
  }

    function guardCardClicksLayout() {
    /*整体停用。旧版在 document capture 阶段对 .ib-card-actions > button
       调 ev.preventDefault()，B 站依赖默认行为触发的「更多」菜单直接被掐掉。 */
    return;
  }


  function isSideLayoutLayout(card) {
    try {
      if (/\/video\//.test(location.pathname)) return true;
      if (card.closest('.recommend-list, .recommend-list-container, ' +
                       '[class*="recommend-list"], #reco_list, ' +
                       '.video-page-card, .video-page-card-small, ' +
                       '[class*="video-page-card"], [class*="next-play"], ' +
                       '.watch-later, [class*="right-side"]')) return true;
    } catch (e) {}
    return false;
  }
    function applyBoxLayoutLayout(card, box) {
    /*撤掉整套硬写布局。旧版 side 模式给封面写 margin-left:24px，
       配合预览 video 的 100%!important 宽高，把画面推出卡片、盖住标题文字；
       盒子自己还绝对定位 + z-index:2147483000。现在只保留「全屏时隐藏」这一条，
       其余全部交给 B 站原生布局。 */
    if (!card || !box) return;
    if (isFullViewLayout()) {
      try { box.style.setProperty('display', 'none', 'important'); } catch (e) {}
      return;
    }
    try { box.style.removeProperty('display'); } catch (e) {}
  }

  function watchCardsLayout() {
    /*奥密克戎 P0-01：这两个变量全文零声明，所在 IIFE 是 use strict，
       原实现在 MutationObserver 回调首行即抛 ReferenceError（真跑 8s / 67 次），
       fixRealCardsLayout() 永远走不到。补声明后 A/B 实测 67 → 0。 */
    var __layoutMoBusy = false, __layoutMoAt = 0;
    roots().forEach(function (r) {
      if (r.__ibiliCardMoLayout) return;
      r.__ibiliCardMoLayout = true;
      var target = (r === D) ? (D.documentElement || D.body) : r;
      if (!target) return;
      try {
        var mo = new MutationObserver(function (recs) {
          if (__layoutMoBusy) return;
          var hit = false;
          for (var i = 0; i < recs.length && !hit; i++) {
            var add = recs[i].addedNodes;
            for (var j = 0; j < add.length; j++) {
              var n = add[j];
              if (!n || n.nodeType !== 1) continue;
              try {
                if ((n.matches && n.matches(CARD_SEL_P2F)) ||
                    (n.querySelector && n.querySelector(CARD_SEL_P2F)) ||
                    (n.querySelector && n.querySelector(BTN_SEL_P2F))) { hit = true; break; }
              } catch (e) {}
            }
          }
          if (!hit) return;
          var now = Date.now();
          if (now - __layoutMoAt < 50) return;
          __layoutMoAt = now; __layoutMoBusy = true;
          try { fixRealCardsLayout(); } catch (e) {}
          setTimeout(function () {
            __layoutMoBusy = false;
            try { fixRealCardsLayout(); } catch (e) {}
          }, 110);
        });
        mo.observe(target, { childList: true, subtree: true });
        diag.cardMo = (diag.cardMo || 0) + 1;
      } catch (e) {}
    });
  }

    function installCardFeedbackLayout() {
    /*停用。ib-pressed 依赖 installHudCss 里写死的
       background:var(--ib-theme-color)!important / color:#fff，脱离原生皮肤。 */
    return;
  }


  function cleanOverlaysLayout() {
/* 整页发灰：旧遮罩 / 面板本来就该隐藏，任何页面状态都清一遍 */
    each('.ib-mask, .ib-panel, .ib-ratepop, [class*="gesture-mask"]',
      function (n) {
        force(n, [['display', 'none'], ['opacity', '0'],
                 ['pointer-events', 'none']]);
      });
/* 不在手势中的竖条：连默认 80% 文本也别留 */
    each('.ib-tv-level:not(.on) .ib-tv-pct', function (n) {
      try { if (n.textContent) n.textContent = ''; } catch (e) {}
    });
  }

  function tick() {
    try {
      installHudCss(); normalizePctText();
      killEngineer(); installGlassCss(); bindNavCollapse();
      shiftContent(); hideHeaderSearch(); addSearchTop();
      fixRealCardsLayout(); cleanOverlaysLayout();
      restoreTopLogoLayout(); guardCardClicksLayout();
      watchCardsLayout(); installCardFeedbackLayout();
      try {
        var settingsMod = W.__IB_SETTINGS_INTERNAL__;
        if (settingsMod) { settingsMod.render(); }
      } catch (e) {}
/* 收尾再压一次，避免观察器写回按钮。 */
      setTimeout(function () {
        try { fixRealCardsLayout(); restoreTopLogoLayout(); } catch (e) {}
      }, 160);
    } catch (e) {}
  }

  if (D.readyState === 'loading') {
    try { D.addEventListener('DOMContentLoaded', tick, { once: true }); } catch (e) {}
  }
  setTimeout(tick, 160);
  [400, 900, 2200, 5000].forEach(function (ms) { setTimeout(tick, ms); });
  var polls = 0;
  var poll = setInterval(function () {
    if (++polls > 12) { clearInterval(poll); return; }
    tick();
  }, 1800);
/* 一级岛点击其它项时退出搜索页，恢复正常内容 */
  D.addEventListener('click', function (ev) {
    try {
/* 全量索引巡检会依次点遍所有一级，这期间绝不能把搜索页收起来 */
      if (W.__IB_INDEX_RUNNING__) return;
      var path = (ev.composedPath && ev.composedPath()) || [];
      var isFind = false, otherTop = null;
      for (var pi = 0; pi < path.length; pi++) {
        var pn = path[pi];
        if (!pn || !pn.getAttribute) continue;
        if (pn.getAttribute('data-ib-find') === '1') isFind = true;
        var tv = pn.getAttribute('data-ib-tree-top');
        if (tv && !otherTop) otherTop = pn;
      }
      if (!isFind && !otherTop) {
        try {
          var c = ev.target && ev.target.closest && ev.target.closest('li[data-ib-tree-top]');
          if (c) otherTop = c;
          var f = ev.target && ev.target.closest && ev.target.closest('[data-ib-find="1"]');
          if (f) isFind = true;
        } catch (e) {}
      }
      if (isFind) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        openSearchPage();
        return;
      }
      if (!otherTop) return;
      var w = win(); if (!w) return;
      var page = w.querySelector('#ib-search-page');
      if (page) force(page, [['display', 'none'], ['visibility', 'hidden']]);
      each('.ib-host', function (h) { try { h.style.removeProperty('display'); } catch (e) {} });
      each('.settings-content > main', function (m) { try { m.style.removeProperty('display'); } catch (e) {} });
      each('.ib-tree-bar', function (b) { try { b.style.removeProperty('display'); } catch (e) {} });
    } catch (e) {}
  }, true);
  
  try {
    setInterval(function () {
      if (D.hidden) return;
      try {
        restoreTopLogoLayout(); guardCardClicksLayout();
        fixRealCardsLayout(); watchCardsLayout(); installCardFeedbackLayout();
      } catch (e) {}
      /* 4.1.10.1 伽马计划 P1R5 · A 级：1100ms 永久布局巡检降为 2500ms。
         四轮反事实与方差复测：真稳态 rect/setAttr/gcs 减半；MO 正常时补位行为不变。 */
    }, 2500);
  } catch (e) {}
})();

/*Dock 防御层：图标去重（旧补丁 svg 与新版图标并存）+ 缺失重挂载。 */
