/* 缓存引用：ibSetContent 每轮 textContent='' 会把搬来的原生 main 摘掉，
       若不缓存，下次定位就找不到它，native 页的功能行会整片消失。 */
    try {
      if (win.__v5NativeMainEl &&
          String(win.__v5NativeMainEl.tagName).toLowerCase() === 'main')
        return win.__v5NativeMainEl;
    } catch (e) {}
    var found = null;
    try {
      var c = settingsContent(win); if (!c) return null;
      var direct = c.querySelector(':scope > main');
      if (direct && !direct.closest('#ib-settings-root')) found = direct;
      if (!found) {
        var list = c.querySelectorAll('main');
        for (var i = 0; i < list.length; i++) {
          if (!list[i].closest('#ib-settings-root') && !list[i].closest('.ib-host')) {
            found = list[i]; break;
          }
        }
      }
      if (found) win.__v5NativeMainEl = found;
    } catch (e) {}
    return found;
  }
/* 结构自愈：节点缺失时按自有骨架补回。 */
  function ibSetEnsureParts(root) {
    var island = root.querySelector('.ibs-island');
    if (!island) {
      island = ibSetEl('aside', 'ibs-island');
      island.setAttribute('data-ibs-island', '1');
      root.appendChild(island); ibSetBindIsland(island);
    }
    var stage = root.querySelector('.ibs-stage');
    if (!stage) { stage = ibSetEl('div', 'ibs-stage'); root.appendChild(stage); }
    var crumb = stage.querySelector('.ibs-crumb');
    if (!crumb) {
      crumb = ibSetEl('header', 'ibs-crumb');
      crumb.setAttribute('data-ibs-crumb', '1');
      stage.appendChild(crumb);
    }
    var body = stage.querySelector('.ibs-body');
    if (!body) { body = ibSetEl('div', 'ibs-body'); stage.appendChild(body); }
    var l2 = body.querySelector('.ibs-l2');
    if (!l2) {
      l2 = ibSetEl('nav', 'ibs-l2');
      l2.setAttribute('data-ibs-l2', '1');
      body.appendChild(l2);
    }
    var mainEl = body.querySelector('.ibs-main');
    if (!mainEl) {
      mainEl = ibSetEl('main', 'ibs-main');
      mainEl.setAttribute('data-ibs-main', '1');
      body.appendChild(mainEl);
    }
    if (!root.querySelector('a.ibs-guide')) {
      var g = document.createElement('a');
      g.className = 'ibs-guide'; g.href = IB_GUIDE_URL;
      g.target = '_blank'; g.rel = 'noopener noreferrer';
      g.title = settingsText('ibSet_help'); g.setAttribute('aria-label', settingsText('ibSet_help'));
      g.setAttribute('data-ib-guide', '1');
      g.appendChild(ibSetIcon('about', '18'));
      root.appendChild(g);
    }
/* 问号是常驻节点，语言切换后同步 title / aria-label */
    try {
      var g2 = root.querySelector('a.ibs-guide');
      if (g2) {
        var hl = settingsText('ibSet_help');
        if (g2.title !== hl) g2.title = hl;
        if (g2.getAttribute('aria-label') !== hl) g2.setAttribute('aria-label', hl);
      }
    } catch (e) {}
    return mainEl;
  }
  function ibSetRoot(win) {
    var content = settingsContent(win);
    try { win.setAttribute('data-ib-settings-root', '1'); } catch (e) {}
    var root = content.querySelector(':scope > #ib-settings-root');
    if (!root) {
      root = ibSetEl('div', '');
      root.id = 'ib-settings-root';
      content.appendChild(root);
      var island = ibSetEl('aside', 'ibs-island');
      island.setAttribute('data-ibs-island', '1');
      root.appendChild(island);
      var stage = ibSetEl('div', 'ibs-stage');
      var crumb = ibSetEl('header', 'ibs-crumb');
      crumb.setAttribute('data-ibs-crumb', '1');
      var body = ibSetEl('div', 'ibs-body');
      var l2 = ibSetEl('nav', 'ibs-l2');
      l2.setAttribute('data-ibs-l2', '1');
      var main = ibSetEl('main', 'ibs-main');
      main.setAttribute('data-ibs-main', '1');
      body.appendChild(l2); body.appendChild(main);
      stage.appendChild(crumb); stage.appendChild(body);
      root.appendChild(stage);
/* 右下角帮助入口每页显示。 */
      var guide = document.createElement('a');
      guide.className = 'ibs-guide';
      guide.href = IB_GUIDE_URL;
      guide.target = '_blank';
      guide.rel = 'noopener noreferrer';
      guide.title = settingsText('ibSet_help');
      guide.setAttribute('aria-label', settingsText('ibSet_help'));
      guide.setAttribute('data-ib-guide', '1');
      guide.appendChild(ibSetIcon('about', '18'));
      root.appendChild(guide);
      ibSetBindIsland(island);
/* 统一事件委托：一级 / 二级 / 搜索结果，重建 DOM 也不失效 */
      root.addEventListener('click', function (ev) {
        var t = ev.target; if (!t || !t.closest) return;
        var a = t.closest('.ibs-l1[data-ibs-top]');
        if (a) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          ibSetGo(a.getAttribute('data-ibs-top'), null); return; }
        var b = t.closest('.ibs-l2b[data-ibs-l2]');
        if (b) { try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          ibSetGo(MENU_UI.top, b.getAttribute('data-ibs-l2')); return; }
        var hit = t.closest('.ibs-hit[data-ibs-go]');
        if (hit) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          try { var d = JSON.parse(hit.getAttribute('data-ibs-go'));
            MENU_UI.q = ''; ibSetGo(d.top, d.l2, true); } catch (e) {}
          return;
        }
        var kb = t.closest('.ib-panel-kbd[data-kbd-key]');
        if (kb) {
          try { ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation(); }
          catch (e) {}
          ibSetRecStart(kb, kb.getAttribute('data-kbd-key'),
                     kb.getAttribute('data-kbd-cur') || '');
        }
      }, true);
    }
    return root;
  }
/* 岛：桌面 hover 由 CSS 负责；触屏点开展 1.5s 收，单一 class，不抽不抖 */
  function ibSetBindIsland(island) {
    if (island.__v5Bound) return;
    island.__v5Bound = 1;
    island.__bpBound = true;
    island.classList.add('ib-tree-list');   /* 保留旧探针别名。 */
    /*旧实现只绑 touch 的 pointerdown，桌面 hover 全靠 CSS，
       且 CSS 又被后续规则覆盖 → 鼠标拖上去 / 点击 / 触屏点都没反应。
       这里补齐 mouseenter / mouseleave / focus / click / 任意 pointerdown。 */
    function open(ms) {
      try { island.classList.add('ibs-open'); } catch (e) {}
      try { clearTimeout(island.__v5Timer); } catch (e) {}
      if (ms) island.__v5Timer = setTimeout(function () {
        try { island.classList.remove('ibs-open'); } catch (e) {}
      }, ms);
    }
    function close() {
      try { clearTimeout(island.__v5Timer); } catch (e) {}
      try { island.classList.remove('ibs-open'); } catch (e) {}
    }
    island.addEventListener('mouseenter', function () { open(0); }, true);
    island.addEventListener('mouseleave', function (ev) {
      try { if (island.contains(ev.relatedTarget)) return; } catch (e) {}
      close();
    }, true);
    island.addEventListener('focusin', function () { open(0); }, true);
    island.addEventListener('focusout', function (ev) {
      try { if (island.contains(ev.relatedTarget)) return; } catch (e) {}
      close();
    }, true);
    island.addEventListener('pointerdown', function (ev) {
      var touch = false;
      try { touch = ibInputTouch(ev); } catch (e) {}
      open(touch ? 1500 : 0);
    }, true);
    island.addEventListener('click', function (ev) {
      /* 点一级项仍然切页（事件委托在 root 上），这里只保证展开态可见。 */
      open(1200);
    }, true);
  }
  function ibSetIsland(root) {
    var island = root.querySelector('.ibs-island');
/* MENU_UI.2：触屏点岛「任意位置」（含一级项）都保持展开 1.5s，
       由 ibSetBindIsland 的 pointerdown 统一计时；绝不在 click 里立刻收。 */
    if (island.querySelectorAll('.ibs-l1').length === IB_SETTINGS_TOPS.length) {
/* 节点不重建（单击不丢），但语言切换后要逐项刷新译文 */
      Array.prototype.forEach.call(island.querySelectorAll('.ibs-l1'), function (b, i) {
        b.classList.toggle('ibs-on', b.getAttribute('data-ibs-top') === MENU_UI.top);
        try {
          var lab = settingsText(IB_SETTINGS_TOPS[i].key);
          var sp = b.querySelector('span');
          if (sp && sp.textContent !== lab) sp.textContent = lab;
          if (b.getAttribute('aria-label') !== lab) b.setAttribute('aria-label', lab);
        } catch (e) {}
      });
      return;
    }
    island.textContent = '';
    IB_SETTINGS_TOPS.forEach(function (t) {
      var b = ibSetEl('button', 'ibs-l1' + (MENU_UI.top === t.id ? ' ibs-on' : ''));
      b.type = 'button';
      b.setAttribute('data-ibs-top', t.id);
      var label = settingsText(t.key);
      b.setAttribute('aria-label', label);
      b.appendChild(ibSetIcon(t.icon));
      b.appendChild(ibSetEl('span', '', label));
      island.appendChild(b);
    });
  }
  function ibSetCrumb(root) {
    var cr = root.querySelector('.ibs-crumb');
    var l2 = (MENU_UI.top === '__search__' || MENU_UI.top === 'about') ? null
             : ibSetFindL2(MENU_UI.top, MENU_UI.l2);
    var sig = MENU_UI.top + '|' + (l2 ? iaLabel(l2) : '') + '|' + String(lang || '');
    if (MENU_UI.crumbSig === sig && cr.childNodes.length) return;  /* 不重建 DOM，单击不丢 */
    MENU_UI.crumbSig = sig;
    cr.textContent = '';
    cr.appendChild(ibSetEl('span', '', settingsText('ibSet_settings')));
    cr.appendChild(ibSetEl('span', '', '›'));
    cr.appendChild(ibSetEl('strong', '', ibSetTopLabel(MENU_UI.top)));
    if (l2) {
      cr.appendChild(ibSetEl('span', '', '›'));
      cr.appendChild(ibSetEl('span', '', iaLabel(l2)));
    }
  }
  function ibSetL2(root) {
    var nav = root.querySelector('.ibs-l2');
    var t = ibSetTreeTop(MENU_UI.top);
    var hide = (MENU_UI.top === '__search__' || MENU_UI.top === 'about');
    var items = hide ? [] : (t.l2 || []);
    var sig = MENU_UI.top + '|' + MENU_UI.l2 + '|' + String(lang || '') + '|' +
      items.map(function (n) { return n.id + iaLabel(n); }).join(',');
    if (MENU_UI.l2Sig === sig && nav.childNodes.length === items.length && !hide) {
/* 只同步激活态，绝不重建按钮 —— 这是「要双击才能点」的根因 */
      Array.prototype.forEach.call(nav.querySelectorAll('.ibs-l2b'), function (b) {
        b.classList.toggle('ibs-on', b.getAttribute('data-ibs-l2') === MENU_UI.l2);
      });
      return;
    }
    MENU_UI.l2Sig = sig;
    nav.textContent = '';
    if (hide) {
      nav.style.setProperty('display', 'none', 'important');
      return;
    }
    nav.style.removeProperty('display');
    (t.l2 || []).forEach(function (n, i) {
      var b = ibSetEl('button', 'ibs-l2b' + (MENU_UI.l2 === n.id ? ' ibs-on' : ''));
      b.type = 'button';
      b.setAttribute('data-ibs-l2', n.id);
      b.appendChild(ibSetIcon(['general','playback','pages','looks','interact','content'][i % 6], '16'));
      b.appendChild(ibSetEl('span', '', iaLabel(n)));
      nav.appendChild(b);
    });
    if (!(t.l2 || []).length) nav.style.setProperty('display', 'none');
    else nav.style.removeProperty('display');
  }
/* 控件原样搬进内置行壳：只换外壳，功能节点一个不动 */
  /* Vue SFC scoped 节点：class + data-v-* + UnoCSS 属性选择器所需的同名属性 */
  function ibSetVue(tag, cls, attrs, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      try { e.setAttribute(k, attrs[k] === true ? '' : String(attrs[k])); } catch (err) {}
    });
    if (txt != null) e.textContent = String(txt);
    return e;
  }
  var S_ITEM = 'data-v-fb075efd', S_GRP = 'data-v-7e098bf2', S_SW = 'data-v-21355980',
      S_SLD = 'data-v-562519b2', S_BTN = 'data-v-05a62db3', S_INPUT = 'data-v-23ece461',
      S_SELECT = 'data-v-66ff3f8a';
  function ibScope(node, h) { try { if (node && !node.hasAttribute(h)) node.setAttribute(h, ''); } catch (e) {} }
  /* 就地归一化：只改 class/属性与替换无事件的装饰子元素，绝不重建 input/button/select，
     因此事件监听、checked/value 状态全部保留。覆盖全部手写来源（含内联散落的 buildCat）。 */
  function ibNormalizeCtl(root) {
    if (!root) return root;
    var all;
    try { all = [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))); }
    catch (e) { all = [root]; }
    all.forEach(function (n) {
      if (!n.classList) return;
      var c = n.className || '';
      /* 旧开关 .ib-sw / .ib-switch → RadioSwitch 契约 */
      if (/\bib-sw\b|\bib-switch\b/.test(c)) {
        ibScope(n, S_SW); n.removeAttribute('class');
        var inp = n.querySelector('input');
        if (inp) { inp.className = 'radio-input'; ibScope(inp, S_SW); }
        var th = n.querySelector('i, span');
        if (th) {
          var sp = document.createElement('span');
          sp.className = 'radio-switch'; ibScope(sp, S_SW);
          try { n.replaceChild(sp, th); } catch (e) {}
        }
        return;
      }
      /* 手写按钮 → Button 契约 */
      if (/\bib-panel-btn\b|\bib-float-btn\b|\bib-btn\b/.test(c)) {
        var type = /ib-primary|primary/.test(c) ? 'primary' :
                   /ib-danger|danger/.test(c) ? 'error' : 'secondary';
        n.className = 'b-button b-button--type-' + type +
          (/ib-sm| sm/.test(c) ? ' b-button--size-small' : '');
        ibScope(n, S_BTN);
        return;
      }
      /* 原生 <select> 手写皮 → 复用 Button 的 --b-button-* token 体系 */
      if (String(n.tagName).toLowerCase() === 'select' && /\bib-sel\b|\bib-select\b/.test(c)) {
        n.className = 'b-button b-button--type-secondary'; ibScope(n, S_BTN);
        return;
      }
      /* 手写输入框 → Input 契约 */
      if (/\bib-panel-input\b|\bib-txt\b|\bib-float-input\b/.test(' ' + c + ' ')) {
        n.className = 'b-input b-input--small'; ibScope(n, S_INPUT);
        return;
      }
      /* 旧滑块 .ib-range → BSlider 契约 */
      if (/\bib-range\b/.test(c)) {
        n.className = ''; ibScope(n, S_SLD);
        return;
      }
      /* 已是原生契约的控件补齐 scope */
      if (/\bradio-switch\b/.test(c)) ibScope(n, S_SW);
      if (/\bb-slider\b/.test(c)) ibScope(n, S_SLD);
      if (/\bslider-label\b/.test(c)) ibScope(n, S_SLD);
      if (/\bb-button\b/.test(c)) ibScope(n, S_BTN);
      if (/\bb-input\b/.test(c)) ibScope(n, S_INPUT);
      if (/\bselect-trigger\b/.test(c)) ibScope(n, S_SELECT);
    });
    return root;
  }
  function itemAttrs(o) { var a = {}; a[S_ITEM] = true; if (o) Object.keys(o).forEach(function (k) { a[k] = o[k]; }); return a; }
  function groupAttrs(o) { var a = {}; a[S_GRP] = true; if (o) Object.keys(o).forEach(function (k) { a[k] = o[k]; }); return a; }

  function ibSetConvertCard(card, title, iconKey) {
    /* SettingsItemGroup 同款：b-settings-item-group > group-heading + main(卡片容器) */
    var g = ibSetVue('div', 'ibs-grp b-settings-item-group', groupAttrs({'data-settings-title': title}));
    var gh = ibSetVue('div', 'group-heading', groupAttrs());
    var ghm = ibSetVue('div', 'group-heading-main', groupAttrs());
    var gt = ibSetVue('p', 'group-title', groupAttrs({'text': '$ib-text-1'}));
    gt.appendChild(ibSetIcon(iconKey || 'general', '17'));
    gt.appendChild(document.createTextNode(' ' + title));
    ghm.appendChild(gt); gh.appendChild(ghm); g.appendChild(gh);
    var tip = card.querySelector('.ib-tip');
    if (tip) gh.appendChild(ibSetVue('p', 'group-desc', groupAttrs({'text': '$ib-text-2'}), String(tip.textContent || '').trim()));
    /* main: mt-2 px-4 mx--4 rounded=$ib-radius bg=$ib-fill-alt shadow=$ib-shadow-edge-glow-1 */
    var box = ibSetVue('main', '', groupAttrs({
      'mt-2': true, 'px-4': true, 'mx--4': true,
      'rounded': '$ib-radius', 'bg': '$ib-fill-alt', 'shadow': '$ib-shadow-edge-glow-1'
    }));
    try { box.style.boxShadow = 'var(--ib-shadow-edge-glow-1), var(--ib-shadow-1)'; } catch (e) {}
    g.appendChild(box);
    var rows = Array.prototype.slice.call(card.querySelectorAll('.ib-panel-row'));
    var whole = !rows.length;
    if (whole) rows = [card];
    rows.forEach(function (r) {
      /* SettingsItem 同款：b-settings-item(py-4) > b-settings-item-row > left/right-content */
      var lab = r.querySelector('.lab .n') || r.querySelector('.ib-card-title');
      var desc = r.querySelector('.lab .d');
      var ctl = r.querySelector('.ctl');
      var rowTitle = lab ? String(lab.textContent || '').trim() : title;
      var rowEl = ibSetVue('div', 'b-settings-item', itemAttrs({'py-4': true, 'data-settings-title': rowTitle}));
      var rowInner = ibSetVue('div', 'b-settings-item-row settings-item-content right-width-default',
        itemAttrs({'flex': '~ gap-4', 'justify-between': true, 'items-center': true}));
      var left = ibSetVue('div', 'left-content flex-1 min-w-0', itemAttrs());
      var titleWrap = ibSetVue('div', '', itemAttrs());
      var nameEl = ibSetVue('span', 'settings-item-title', itemAttrs(), rowTitle);
      var badge = r.querySelector('.ib-warning-badge, .ib-badge, [class*=badge]');
      if (badge && badge.textContent && badge.textContent.trim())
        nameEl.appendChild(ibSetVue('span', 'settings-item-badge ib-warning-badge', itemAttrs(), badge.textContent.trim()));
      titleWrap.appendChild(nameEl); left.appendChild(titleWrap);
      if (desc) {
        var d = ibSetVue('div', 'settings-item-desc', itemAttrs({'text': '$ib-text-2', 'break-words': true}),
                         String(desc.textContent || '').trim());
        try { d.style.marginTop = '0.25rem'; } catch (e) {}
        left.appendChild(d);
      }
      var right = ibSetVue('div', 'right-content w-auto shrink-0', itemAttrs());
      if (ctl) { while (ctl.firstChild) right.appendChild(ibNormalizeCtl(ctl.firstChild)); }
      else if (whole) {
        Array.prototype.slice.call(card.children).forEach(function (c) {
          if (c.classList && (c.classList.contains('ib-card-title') ||
                              c.classList.contains('ib-tip'))) return;
          try { right.appendChild(c); } catch (e) {}
        });
      } else {
        Array.prototype.slice.call(r.children).forEach(function (c) {
          if (c !== lab && c !== desc) try { right.appendChild(c); } catch (e) {}
        });
      }
      rowInner.appendChild(left); rowInner.appendChild(right);
      rowEl.appendChild(rowInner);
      box.appendChild(rowEl);
    });
    return g;
  }

    function ibSetLanguageGroup() {
    var g = ibSetVue('div', 'ibs-grp b-settings-item-group', groupAttrs({'data-settings-title': settingsText('ui_language_title', settingsText('ibSet_lang'))}));
    var gh = ibSetVue('div', 'group-heading', groupAttrs());
    var ghm = ibSetVue('div', 'group-heading-main', groupAttrs());
    var gt = ibSetVue('p', 'group-title', groupAttrs({'text': '$ib-text-1'}));
    gt.appendChild(ibSetIcon('general', '17'));
    gt.appendChild(document.createTextNode(' ' + settingsText('ui_language_title', settingsText('ibSet_lang'))));
    ghm.appendChild(gt); gh.appendChild(ghm); g.appendChild(gh);
    var box = ibSetVue('main', '', groupAttrs({
      'mt-2': true, 'px-4': true, 'mx--4': true,
      'rounded': '$ib-radius', 'bg': '$ib-fill-alt', 'shadow': '$ib-shadow-edge-glow-1'
    }));
    try { box.style.boxShadow = 'var(--ib-shadow-edge-glow-1), var(--ib-shadow-1)'; } catch (e) {}
    g.appendChild(box);
    var langTitle = settingsText('ui_language_title', settingsText('ibSet_lang'));
    var rowEl = ibSetVue('div', 'b-settings-item', itemAttrs({'py-4': true, 'data-settings-title': langTitle}));
    var rowInner = ibSetVue('div', 'b-settings-item-row settings-item-content right-width-default',
      itemAttrs({'flex': '~ gap-4', 'justify-between': true, 'items-center': true}));
    var left = ibSetVue('div', 'left-content flex-1 min-w-0', itemAttrs());
    var tw = ibSetVue('div', '', itemAttrs()); tw.appendChild(ibSetVue('span', 'settings-item-title', itemAttrs(), langTitle));
    left.appendChild(tw);
    left.appendChild(ibSetVue('div', 'settings-item-desc', itemAttrs({'text': '$ib-text-2', 'break-words': true}), settingsText('ibSet_lang_desc')));
    var right = ibSetVue('div', 'right-content w-auto shrink-0', itemAttrs());
    var sel = document.createElement('select');
    sel.className = 'b-button b-button--type-secondary'; ibScope(sel, S_BTN);
    try {
      (typeof LANGS !== 'undefined' ? LANGS : []).forEach(function (L) {
        var o = document.createElement('option');
        o.value = L.id; o.textContent = L.name || L.id;
        if (L.id === lang) o.selected = true;
        sel.appendChild(o);
      });
    } catch (e) {}
    sel.addEventListener('change', function () {
      try { setLanguage(sel.value); } catch (e) {}
      try { ibSetGo(MENU_UI.top, MENU_UI.l2, true); } catch (e2) {}
    }, true);
    right.appendChild(sel);
    rowInner.appendChild(left); rowInner.appendChild(right);
    rowEl.appendChild(rowInner);
    box.appendChild(rowEl);
    return g;
  }

/* 原生页只保留功能行。 */
  function ibSetNativeInto(win, mainEl, idx) {
    var host = ibSetEl('div', 'ibs-native');
    var nm = ibSetNativeMain(win);
    if (nm) {
      try {
        var junk = nm.querySelectorAll(
          '[data-ib-lang-chips], .ib-lang-item, [data-ib-section], .ib-section-wrap, ' +
          '[data-ib-ib-entry], .ib-ib-entry, .ib-tabs, .ib-tab, ' +
          '.ib-tree-bar, .ib-tree-list, .ib-searchmode, [data-ib-cat-hidden], ' +
          '.settings-section-heading, .settings-category-nav, .group-heading, ' +
          '.settings-usage-guide, .version-reminder-trigger');
        for (var ji = 0; ji < junk.length; ji++) {
          try { if (junk[ji].parentNode) junk[ji].parentNode.removeChild(junk[ji]); } catch (e) {}
        }
      } catch (e) {}
      try { host.appendChild(nm); } catch (e) {}
      try {
        var hidden = host.querySelectorAll('[data-ibs-legacy-hidden]');
        for (var hi = 0; hi < hidden.length; hi++) {
          try {
            hidden[hi].removeAttribute('data-ibs-legacy-hidden');
            hidden[hi].style.removeProperty('display');
          } catch (e) {}
        }
      } catch (e) {}
/* Vue 重绘把 main 归位时再搬回来 */
      if (!win.__v5NativeObs) {
        win.__v5NativeObs = new MutationObserver(function () {
          try {
            var c = settingsContent(win), m = ibSetNativeMain(win);
            var h2 = c.querySelector('#ib-settings-root .ibs-native');
            if (m && h2 && m.parentElement !== h2) h2.appendChild(m);
          } catch (e) {}
        });
        try { win.__v5NativeObs.observe(settingsContent(win), { childList: true, subtree: false }); } catch (e) {}
      }
    } else {
      host.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_loading')));
    }
    mainEl.appendChild(host); try { if (window.IB_B413) window.IB_B413.hideIn(host); } catch (e) {}
  }
  function ibSetSearchRows(win) {
    var out = [], seen = Object.create(null), blockTitles = Object.create(null);
    IB_SETTINGS_TOPS.forEach(function (tp) {
      var t = ibSetTreeTop(tp.id);
      (t.l2 || []).forEach(function (n) {
        var path = ibSetTopLabel(tp.id) + ' › ' + iaLabel(n);
        out.push({ top: tp.id, l2: n.id, text: iaLabel(n), path: path });
        (n.blocks || []).forEach(function (b) {
          try {
            var c = cardsOf(b[0], b[1]); if (!c) return;
            var gname = ibMenuSec(b[2]);
            Array.prototype.slice.call(c.querySelectorAll('.ib-panel-row')).forEach(function (r) {
              var lab = r.querySelector('.lab .n');
              var txt = lab ? String(lab.textContent || '').trim() : '';
              if (!txt) return;
              var key = tp.id + n.id + txt;
              if (seen[key]) return; seen[key] = 1; blockTitles[txt] = 1;
              out.push({ top: tp.id, l2: n.id, text: txt,
                         path: path + ' › ' + gname, group: gname });
            });
          } catch (e) {}
        });
/* 扫描已渲染的设置行。手写行现在也带 data-settings-title，走同一口径。 */
        if (typeof n.native === 'number') {
          try {
            Array.prototype.slice.call(win.querySelectorAll('.b-settings-item[data-settings-title]'))
              .forEach(function (x) {
                var txt = String(x.getAttribute('data-settings-title') || '').trim();
                if (!txt || seen['native' + txt] || blockTitles[txt] || (window.IB_B413 && window.IB_B413.hiddenRow(x, txt))) return;
                seen['native' + txt] = 1;
                out.push({ top: tp.id, l2: n.id, text: txt, path: path });
              });
          } catch (e) {}
        }
      });
    });
/* 运行时新增设置：不改索引也能搜到 */
    try {
      Array.prototype.slice.call(win.querySelectorAll('.ib-panel-row .lab .n, .ibs-row .ibs-n'))
        .forEach(function (n) {
          var txt = String(n.textContent || '').trim();
          if (!txt || seen['dom' + txt]) return;
          seen['dom' + txt] = 1;
          out.push({ top: MENU_UI.top, l2: MENU_UI.l2, text: txt, path: ibSetTopLabel(MENU_UI.top) });
        });
    } catch (e) {}
    return out;
  }

  /* ──：布局编辑模式逐按钮精确跳转 ─────────────────────────────
     原生 layout editor 给所有 Dock / 顶栏元素都打同一组
     data-layout-settings-menu="IbComponents" / -page="dock"，点谁都把
     pending-navigation 交给原生设置组件；而我们的三级树不读它，于是恒停默认页。
     这里在捕获阶段拿到被点的 proxy，按 bbox 反查真实目标元素，再按
     data-layout-edit-target 的 key 映射到我们自己的 (top,l2)，面板打开后切过去。 */
  var IB_EDIT_NAV = {
    'dock-component':        ['general',  'g_eng'],
    'dock-theme':            ['looks',    'l_theme'],
    'dock-settings':         ['about',    null],
    'dock-edit':             ['general',  'g_eng'],
    'dock-focus':            ['content',  'c_focus'],
    'dock-navigation-Home':  ['pages',    'pg_home'],
    'dock-navigation-Search':['interact', 'i_search'],
    'video-card':            ['pages',    'pg_home'],
    'moments':               ['pages',    'pg_home'],
    'page-comments':         ['playback', 'p_player']
  };
  function ibEditResolve(key, menu, page) {
    if (IB_EDIT_NAV[key]) return IB_EDIT_NAV[key];
    if (/^dock-navigation-/.test(key)) {
      var p = key.slice(16);
      if (/Search/i.test(p)) return ['interact', 'i_search'];
      return ['pages', 'pg_home'];
    }
    if (/topbar/i.test(key)) return ['pages', 'pg_topbar'];
    if (/search/i.test(key)) return ['pages', 'pg_spm'];
    if (/video-card/i.test(key) || /moments/i.test(key)) return ['pages', 'pg_home'];
    var MM = { General: ['general', 'g_eng'], Appearance: ['looks', 'l_theme'],
      Shortcuts: ['interact', 'i_keys'], Data: ['general', 'g_eng'],
      About: ['about', null], IbPages: ['pages', 'pg_home'],
      IbComponents: ['interact', 'i_feedback'], Bilibili: ['playback', 'p_player'],
      Compatibility: ['general', 'g_eng'] };
    return MM[menu] || null;
  }
  function ibEditOnClick(ev) {
    var path = ev.composedPath ? ev.composedPath() : [ev.target];
    var proxy = null;
    for (var i = 0; i < path.length; i++) {
      var nd = path[i];
      if (nd && nd.classList && nd.classList.contains('layout-edit-target-proxy')) { proxy = nd; break; }
    }
    if (!proxy) return;
    var r = proxy.getBoundingClientRect();
    var rs = [document];
    try { cardRoots().forEach(function (x) { if (rs.indexOf(x) < 0) rs.push(x); }); } catch (e) {}
    try {
      document.querySelectorAll('*').forEach(function (el) {
        if (el.shadowRoot && rs.indexOf(el.shadowRoot) < 0) rs.push(el.shadowRoot);
      });
    } catch (e) {}
    var best = null, score = 1e9;
    rs.forEach(function (rt) {
      if (!rt || !rt.querySelectorAll) return;
      try {
        Array.prototype.forEach.call(rt.querySelectorAll('[data-layout-edit-target]'), function (el) {
          var b = el.getBoundingClientRect();
          var d = Math.abs(b.left - (r.left + 3)) + Math.abs(b.top - (r.top + 3)) +
                  Math.abs(b.width - (r.width - 6)) + Math.abs(b.height - (r.height - 6));
          if (d < score) { score = d; best = el; }
        });
      } catch (e) {}
    });
    if (!best || score > 44) return;
    var key = best.getAttribute('data-layout-edit-target') || '';
    var menu = best.getAttribute('data-layout-settings-menu') || '';
    var page = best.getAttribute('data-layout-settings-page') || '';
    var hit = ibEditResolve(key, menu, page);
    if (!hit) return;
    setTimeout(function () {
      try { ibSetGo(hit[0], hit[1], true); } catch (e) {}
      try {
        var w = findWin();
        if (w) {
          var c = settingsContent(w);
          var m = c && c.querySelector('.ibs-main, .ibs-content, main');
          if (m) m.scrollTop = 0;
        }
      } catch (e) {}
    }, 90);
  }
  try { document.addEventListener('click', ibEditOnClick, true); } catch (e) {}

  function ibSetFinder(win, mainEl, root) {
    mainEl.appendChild((function () {
      var box = ibSetEl('div', 'ibs-find');
      var f = ibSetEl('div', 'ibs-findbox');
      f.appendChild(ibSetIcon('search', '18'));
      var inp = document.createElement('input');
      inp.type = 'search';
      var ph = settingsText('ui_search_hint');
      inp.placeholder = ph;
      inp.setAttribute('aria-label', ph);
      inp.value = MENU_UI.q || '';
      f.appendChild(inp);          
      box.appendChild(f);
      var list = ibSetEl('div', '');
      list.style.cssText = 'width:min(560px,90%);margin-top:6px';
      box.appendChild(list);
      function paint() {
        MENU_UI.q = inp.value;
        list.textContent = '';
        var q = String(MENU_UI.q || '').trim().toLowerCase();
        if (!q) { list.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_search_empty'))); return; }
        var hits = ibSetSearchRows(win).filter(function (r) {
          return (r.text + ' ' + r.path + ' ' + (r.group || '')).toLowerCase().indexOf(q) >= 0;
        }).slice(0, 80);
        if (!hits.length) { list.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ibSet_no_hit'))); return; }
        hits.forEach(function (h2) {
          var b = ibSetEl('button', 'ibs-hit');
          b.type = 'button';
          b.setAttribute('data-ibs-go', JSON.stringify({ top: h2.top, l2: h2.l2 }));
          b.appendChild(document.createTextNode(h2.text));
          b.appendChild(ibSetEl('small', '', h2.path));
          list.appendChild(b);
        });
      }
      /*查找设置同样提交式：敲字不重绘，IME 选词 Enter 不提交 */
      inp.__ibIme = false;
      inp.addEventListener('compositionstart', function () { inp.__ibIme = true; }, true);
      inp.addEventListener('compositionend', function () { inp.__ibIme = false; }, true);
      var submitFind = function () { try { paint(); } catch (e) {} };
      inp.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        if (ev.isComposing || ev.keyCode === 229 || inp.__ibIme) return;
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        submitFind();
      }, true);
      f.addEventListener('click', function (ev) {
        try {
          if (ev.target && ev.target.closest && ev.target.closest('svg')) submitFind();
        } catch (e) {}
      }, true);
      paint();
/* 原生搜索框已收起，只保留一个。 */
      setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
      return box;
    })());
  }
/* 关于：内嵌字标与说明卡片 */
  /*Ibili 自有关于页恢复（logo / 项目主页 / B 站空间 / QQ 群 /
     打赏收款码 / 工程菜单 / 首次引导）。 */
  function ibSetAbout(mainEl) {
    var wrap = ibSetEl('div', 'ibs-about');
    var img = document.createElement('img');
    img.className = 'ibs-aboutlogo';
    img.alt = 'Ibili';
    img.setAttribute('data-ib-about-logo', '1');
    img.setAttribute('data-ib-keep-visible', '1');
    try { img.src = IB_ASSETS.brand; } catch (e) {}
    img.addEventListener('click', function () {
      try { showLightbox(IB_ASSETS.brand); } catch (e) {}
    });
    wrap.appendChild(img);
    var c1 = ibSetEl('div', 'ibs-card');
    c1.appendChild(ibSetEl('h3', '', settingsText('ibSet_about_title')));
    c1.appendChild(ibSetEl('p', '', settingsText('about_brand_desc', settingsText('ibSet_brand_desc'))));
    c1.appendChild(ibSetEl('p', '', settingsText('about_free')));
    wrap.appendChild(c1);
    var ca = ibSetEl('div', 'ibs-card');
    ca.appendChild(ibSetEl('h3', '', settingsText('about_author', 'by Xi/Elio X. Blaze')));
    ca.appendChild(ibSetEl('p', '', 'Xi / ElioXBlaze · GPL-3.0 · Ibili · GPL-3.0'));
    var la = ibSetEl('div', 'ibs-btns');
    var links = [
      [settingsText('ibSet_bili_space'), IB_GUIDE_URL],
      [settingsText('ibSet_support'), null],
      [settingsText('ibSet_repo'), 'https://github.com/ElioXBlaze/Ibili']
    ];
    links.forEach(function (x) {
      /* QQ 群号是纯文本项，不建 a[href] 跳转 */
      var a = x[1] ? document.createElement('a') : document.createElement('span');
      a.className = 'ibs-btn';
      if (x[1]) { a.href = x[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      else { a.style.cursor = 'default'; }
      a.textContent = x[0];
      a.style.textDecoration = 'none';
      la.appendChild(a);
    });
    ca.appendChild(la);
    ca.appendChild(ibSetEl('p', '', settingsText('about_donate_desc', settingsText('ibSet_donate_desc'))));
    wrap.appendChild(ca);
    var c2 = ibSetEl('div', 'ibs-card');
    c2.appendChild(ibSetEl('h3', '', settingsText('ibSet_diag')));
    var btns = ibSetEl('div', 'ibs-btns');
    [[settingsText('ibSet_selftest'), function () {
       var E = settingsEngineer(); if (E && typeof E.check === 'function') E.check('all'); }],
     [settingsText('ibSet_export'), function () { settingsCall(settingsEngineer(), 'exportSettings'); }],
     [settingsText('ibSet_import'), function () { settingsCall(settingsEngineer(), 'importSettings'); }],
     [settingsText('ibSet_reset'), function () { settingsCall(settingsEngineer(), 'factoryReset'); }],
/* 菜单未注册时的备用入口，点击均有回显。 */
     [settingsText('ibSet_engpanel'), function () {
       try { if (window.__IB_ENGINEER_PANEL__) window.__IB_ENGINEER_PANEL__(); } catch (e) {} }],
     [settingsText('ibSet_forcescript'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('forcescript'); } catch (e) {} }],
     [settingsText('ibSet_forcedock'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('forcedock'); } catch (e) {} }],
     [settingsText('ibSet_clearcache'), function () {
       try { window.__IB_MENU_ACT__ && window.__IB_MENU_ACT__('clearcache'); } catch (e) {} }]
    ].forEach(function (x) {
      var b = ibSetEl('button', 'ibs-btn', x[0]);
      b.type = 'button'; b.addEventListener('click', x[1], true); btns.appendChild(b);
    });
    c2.appendChild(btns); wrap.appendChild(c2);
    var c3 = ibSetEl('div', 'ibs-card');
    c3.appendChild(ibSetEl('h3', '', settingsText('ibSet_onboarding')));
    var b3 = ibSetEl('div', 'ibs-btns');
    [[settingsText('ibSet_replay'), function () {
/* 重看问候语轮播：界面接口的 replayWelcome 会清 welcomeV4 并调 showWelcome */
       var U = settingsApi();
       if (U && typeof U.replayWelcome === 'function') U.replayWelcome();
       else settingsCall(U, 'showWelcome');
     }],
     [settingsText('ibSet_relang'), function () {
       var U = settingsApi();
       if (U && typeof U.openSettingsAtLanguage === 'function') U.openSettingsAtLanguage();
       else settingsCall(U, 'showWelcome');
     }],
     [settingsText('ibSet_redonate'), function () {
       var U = settingsApi();
       if (U && typeof U.showFirstDonate === 'function') U.showFirstDonate(true);
     }]
    ].forEach(function (x) {
      var b = ibSetEl('button', 'ibs-btn', x[0]);
      b.type = 'button'; b.addEventListener('click', x[1], true); b3.appendChild(b);
    });
    c3.appendChild(b3); wrap.appendChild(c3);
    mainEl.appendChild(wrap);
  }

  function ibSetContent(win, root) {
    var mainEl = ibSetEnsureParts(root);
    mainEl.textContent = '';
    mainEl.style.removeProperty('display');
    if (MENU_UI.top === '__search__') { ibSetFinder(win, mainEl, root); return; }
    /*Ibili 自有关于页的两个入口。 */
    if (MENU_UI.top === 'about') { ibSetAbout(mainEl); return; }
    var l2 = ibSetFindL2(MENU_UI.top, MENU_UI.l2);
    if (l2 && typeof l2.native === 'number') {
      if (MENU_UI.lastNativeIdx !== l2.native) {
        MENU_UI.lastNativeIdx = l2.native;
        try {
          var ul = findMenuList(win), nl = iaNativeLis(ul);
          var li = nl[l2.native];
          if (li) { var b = li.querySelector('button'); if (b) b.click(); }
        } catch (e) {}
      }
      ibSetNativeInto(win, mainEl, l2.native);
      /*语言已独立成二级，不再往任何页面自动补语言组。 */
      return;
    }
    MENU_UI.lastNativeIdx = null;
    if (l2 && l2.blocks) {
      l2.blocks.forEach(function (b, i) {
        try {
          var c = cardsOf(b[0], b[1]);
          if (c) mainEl.appendChild(ibSetConvertCard(c, ibMenuSec(b[2]),
            ['general','playback','pages','looks','interact','content'][i % 6]));
        } catch (e) {}
      });
    }
    /*语言只在「界面语言」二级出现，不再挤进会员设置等页面。 */
    if (!mainEl.childNodes.length)
      mainEl.appendChild(ibSetEl('p', 'ibs-empty', settingsText('ui_empty')));
  }
  function ibSetGo(topId, l2Id, force) {
    MENU_UI.top = topId || MENU_UI.top;
    var t = ibSetTreeTop(MENU_UI.top);
    MENU_UI.l2 = l2Id || (t.l2[0] && t.l2[0].id) || null;
    if (MENU_UI.l2 === 'ibMenu_basic' || MENU_UI.l2 === 'ibMenu_export')
      MENU_UI.l2 = (t.l2[0] && t.l2[0].id) || null;
    if (MENU_UI.top === '__search__' || MENU_UI.top === 'about') MENU_UI.l2 = null;
    try { ibSetRender(findWin(), true); } catch (e) {
      try { MENU_UI.lastErr = String(e && e.message || e); } catch (e2) {}
    }
  }
  function ibSetHideLegacy(win, root) {
    if (!win || !root) return 0;
    var content = settingsContent(win), n = 0;
    function hide(el) {
      try {
        if (!el || el.nodeType !== 1 || el === root) return;
        if (el.contains && el.contains(root)) return;       /* 承载设置面板的容器 */
        if (el.closest && el.closest('#ib-settings-root')) return;  /* 已经搬进设置面板 */
        if (el.getAttribute('data-ibs-legacy-hidden') === '1') return;
        el.setAttribute('data-ibs-legacy-hidden', '1');
        el.style.setProperty('display', 'none', 'important');
        n++;
      } catch (e) {}
    }
    try { Array.prototype.forEach.call(content.children, hide); } catch (e) {}
    try {
      Array.prototype.forEach.call(win.children, function (el) {
        if (el === content) return;
        hide(el);
      });
    } catch (e) {}
    try {
      var sel = '.ib-host, .ib-tree-bar, .ib-tree-list, .ib-lang-item, ' +
        '[data-ib-lang-chips], [data-ib-section], .ib-section-wrap, .ib-tabs, ' +
        '[data-ib-ib-entry], .ib-ib-entry, .ib-searchmode, ' +
        '.settings-category-nav, .settings-primary-navigation, ' +
        '.settings-section-heading, .group-heading, .settings-usage-guide, ' +
        '.version-reminder-trigger, .version-reminder-dialog';
      Array.prototype.forEach.call(content.querySelectorAll(sel), function (el) {
        if (el.closest && el.closest('#ib-settings-root')) return;
        hide(el);
      });
    } catch (e) {}
    try {
      window.__IB_V5_LEGACY__ = {
        hidden: ((window.__IB_V5_LEGACY__ || {}).hidden || 0) + n,
        last: n, at: Date.now()
      };
    } catch (e) {}
    return n;
  }
  function ibSetLegacyGuard(win, root) {
    if (!win || win.__v5LegacyObs) return;
    var timer = null;
    var run = function () {
      try { ibSetHideLegacy(win, root); } catch (e) {}
    };
    try {
      win.__v5LegacyObs = new MutationObserver(function () {
        if (timer) return;
        timer = setTimeout(function () { timer = null; run(); }, 140);
      });
      win.__v5LegacyObs.observe(settingsContent(win), {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['style', 'class']
      });
    } catch (e) {}
/* Vue 首帧挂载晚于脚本时，定时补压几轮 */
    [120, 400, 1000, 2500, 6000].forEach(function (ms) { setTimeout(run, ms); });
  }
  function ibSetPurgeLegacy(win, root) {
    if (!win) return 0;
    var content = settingsContent(win), n = 0;
    try {
      var sel = '[data-ib-lang-chips], .ib-lang-item, [data-ib-section], ' +
        '.ib-section-wrap, [data-ib-ib-entry], .ib-ib-entry, .ib-tabs, ' +
        '.ib-tree-bar, .ib-searchmode';
      Array.prototype.forEach.call(content.querySelectorAll(sel), function (el) {
        if (el.closest && el.closest('#ib-settings-root')) return;
        try { el.parentNode.removeChild(el); n++; } catch (e) {}
      });
    } catch (e) {}
    return n;
  }
  
  


  /* 从内到外复刻：把手写壳就地归一化为打包层 SettingsOverlay 的真实契约。
     DOM 层级与 .ibs-* 钩子全部保留（状态机依赖），只叠加原生类名 / UnoCSS 属性 /
     data-v-* scope / 原生 inline 驱动，视觉完全交给 IB_NATIVE_SHELL_CSS。
     毛玻璃开关直接读 __IB_SETTINGS__.value，与原生 render 里的
     `enableFrostedGlass ? var(--ib-filter-glass-1) : none` 逐字一致。 */
  function ibSetNativeShell(root) {
    if (!root) return;
    var SC = 'data-v-feaffc7c', SCL = 'data-v-51a74a56';
    var st = window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value;
    var glass = !!(st && (typeof st.enableFrostedGlass === 'boolean'
      ? st.enableFrostedGlass : !st.disableFrostedGlass));
    function sc(el, h) { try { if (el && !el.hasAttribute(h)) el.setAttribute(h, ''); } catch (e) {} }
    function at(el, o) {
      if (!el || !o) return;
      Object.keys(o).forEach(function (k) {
        try { el.setAttribute(k, o[k] === true ? '' : String(o[k])); } catch (e) {}
      });
    }
    function ensure(parent, tag, cls, first) {
      var el = parent.querySelector(':scope > ' + tag + '.' + cls.split(' ')[0]);
      if (!el) {
        el = document.createElement(tag); el.className = cls;
        if (first && parent.firstChild) parent.insertBefore(el, parent.firstChild);
        else parent.appendChild(el);
      }
      return el;
    }
    /* #settings-window 外层契约（root 保留自己的 id，仅取原生 UnoCSS 属性与 scope） */
    sc(root, SC);
    at(root, {'pos': 'fixed top-1/2 left-1/2', 'w': '90%', 'h': '90%',
      'max-w-1000px': true, 'max-h-900px': true,
      'transform': '~ translate-x--1/2 translate-y--1/2 gpu',
      'flex': '~ justify-between items-center'});
    /* aside.settings-primary-navigation（p5e / f5e） */
    var island = root.querySelector('.ibs-island');
    if (island) {
      sc(island, SC);
      island.classList.add('settings-primary-navigation', 'group');
      at(island, {'shrink-0': true, 'p': 'x-4',
        'pos': 'absolute xl:left--84px left--44px', 'z-2': true});
      var ul = island.querySelector(':scope > ul');
      if (!ul) { ul = document.createElement('ul'); island.insertBefore(ul, island.firstChild); }
      ul.className = 'settings-primary-navigation__list'; sc(ul, SC);
      at(ul, {relative: true,
        'bg': '$ib-content-alt group-hover:$ib-elevated dark:$ib-elevated dark-group-hover:$ib-elevated',
        'overflow-hidden': true, antialiased: true});
      try { ul.style.boxShadow = 'var(--ib-shadow-4)'; } catch (e) {}
      var surf = ensure(ul, 'div', 'settings-primary-navigation__surface', true);
      sc(surf, SC);
      at(surf, {'z--1': true, 'pointer-events-none': true, 'rounded-inherit': true});
      try {
        surf.style.boxShadow = 'var(--ib-shadow-edge-glow-2)';
        surf.style.backdropFilter = glass ? 'var(--ib-filter-glass-2)' : 'none';
      } catch (e) {}
      /* 原生是 ul > li > button.settings-primary-navigation__item */
      Array.prototype.slice.call(island.querySelectorAll('button.ibs-l1')).forEach(function (b) {
        if (b.parentElement && String(b.parentElement.tagName).toLowerCase() === 'li' &&
            b.parentElement.parentElement === ul) return;
        var li = document.createElement('li'); sc(li, SC);
        ul.appendChild(li); li.appendChild(b);
      });
      Array.prototype.slice.call(island.querySelectorAll('button.ibs-l1')).forEach(function (b) {
        sc(b, SC);
        b.classList.add('settings-primary-navigation__item');
        b.classList.toggle('menu-item-activated', b.classList.contains('ibs-on'));
        at(b, {'cursor-pointer': true});
      });
    }
    /* .settings-content 的视觉由原生容器承担；手写 stage 只取原生 inline 驱动 */
    var stage = root.querySelector('.ibs-stage');
    if (stage) {
      sc(stage, SC);
      try {
        stage.style.setProperty('--un-shadow', 'var(--ib-shadow-4), var(--ib-shadow-edge-glow-2)');
        stage.style.backdropFilter = glass ? 'var(--ib-filter-glass-1)' : 'none';
      } catch (e) {}
      at(stage, {relative: true, 'overflow-hidden': true, 'flex-1': true, 'min-w-0': true,
        'h-full': true, rounded: '$ib-modal-radius'});
    }
    /* header.settings-header > nav.settings-breadcrumb（h5e） */
    var cr = root.querySelector('.ibs-crumb');
    if (cr) {
      sc(cr, SC); cr.classList.add('settings-header');
      at(cr, {flex: '', 'justify-between': true, 'items-center': true, 'w-full': true,
        'h-92px': true, 'pos': 'absolute top-0 left-0', 'p': 'x-11',
        'box-border': true, 'gap-4': true, 'z-1': true, rounded: 't-$ib-modal-radius'});
      try { cr.style.textShadow = '0 0 10px var(--ib-elevated-solid), 0 0 15px var(--ib-elevated-solid)'; } catch (e) {}
      var nb = cr.querySelector(':scope > nav.settings-breadcrumb');
      if (!nb) {
        nb = document.createElement('nav'); nb.className = 'settings-breadcrumb';
        sc(nb, SC);
        while (cr.firstChild) nb.appendChild(cr.firstChild);
        cr.appendChild(nb);
      }
      at(nb, {'aria-label': 'breadcrumb'});
    }
    /* .settings-category-layout > nav.settings-category-nav + .settings-category-content */
    var body = root.querySelector('.ibs-body');
    if (body) { sc(body, SCL); body.classList.add('settings-category-layout'); }
    var l2 = root.querySelector('.ibs-l2');
    if (l2) {
      sc(l2, SCL); l2.classList.add('settings-category-nav');
      at(l2, {'aria-label': 'category navigation'});
      var grp = ensure(l2, 'div', 'settings-category-group', true);
      sc(grp, SCL);
      Array.prototype.slice.call(l2.querySelectorAll('button.ibs-l2b')).forEach(function (b) {
        if (b.parentElement !== grp) grp.appendChild(b);
        sc(b, SCL);
        b.classList.add('settings-category-button');
        b.classList.toggle('active', b.classList.contains('ibs-on'));
      });
    }
    var main = root.querySelector('.ibs-main');
    if (main) {
      sc(main, SCL); main.classList.add('settings-category-content');
      at(main, {'w-full': true, 'min-h': '[calc(100%-92px)]', 'p': 'x-12 b-20'});
    }
  }


  /* 第三轮：把「关于 / 查找设置」两个自有内容页也接到原生组件契约上。
     上一轮删掉了 .ibs-card/.ibs-btn/.ibs-findbox/.ibs-hit 的仿制视觉值，
     这里用已注入的原生 scoped CSS 补齐，绝不重新写一套近似样式。 */
  function ibNormalizeContent(root) {
    if (!root) return;
    var S_ABOUT = 'data-v-5b1caa62', S_BTN = 'data-v-05a62db3',
        S_OVERLAY = 'data-v-feaffc7c', S_MENU = 'data-v-da496ad6', S_SR = 'data-v-5d8f948b';
    function sc(el, h) { try { if (el && !el.hasAttribute(h)) el.setAttribute(h, ''); } catch (e) {} }
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-card'), function (c) {
      c.classList.add('about-info-card'); sc(c, S_ABOUT);
      Array.prototype.forEach.call(c.querySelectorAll('h3'), function (e) {
        e.classList.add('title'); sc(e, S_ABOUT);
      });
      Array.prototype.forEach.call(c.querySelectorAll('p'), function (e) {
        e.classList.add('license-desc'); sc(e, S_ABOUT);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-btn'), function (b) {
      if (b.classList.contains('b-button')) return;
      b.classList.add('b-button', 'b-button--type-secondary'); sc(b, S_BTN);
    });
    var fb = root.querySelector('.ibs-findbox');
    if (fb) {
      fb.classList.add('settings-search'); sc(fb, S_OVERLAY);
      var inp = fb.querySelector('input');
      if (inp) sc(inp, S_OVERLAY);
    }
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-hit'), function (b) {
      b.classList.add('context-menu-item'); sc(b, S_MENU);
      var sm = b.querySelector('small');
      if (sm) { sm.classList.add('item-label'); sc(sm, S_MENU); }
    });
    Array.prototype.forEach.call(root.querySelectorAll('.ibs-empty'), function (e) {
      e.classList.add('settings-search-empty'); sc(e, S_SR);
    });
  }

  function ibSetRender(win, force) {
    if (!win) {
      try { window.__IB_SETTINGS_OPEN__ = false; } catch (e) {}
      try { if (!window.__IB_V5_KEEP__) ibSetRecStop(); } catch (e) {}
      return false;
    }
    try { window.__IB_SETTINGS_OPEN__ = true; } catch (e) {}
    try { ibSetCss(); } catch (e) {}
    var root = null;
    try { root = ibSetRoot(win); } catch (e) { return false; }
    var sig = [MENU_UI.top, MENU_UI.l2, MENU_UI.q, String(lang || '')].join('|');
/* 先补回结构再对齐。 */
    try { ibSetEnsureParts(root); } catch (e) {}
/* 每轮只对齐岛/面包屑/二级，不重建内容：断空转、不销毁正在输入的节点 */
    try { ibSetIsland(root); } catch (e) {}
    try { ibSetCrumb(root); } catch (e) {}
    try { ibSetL2(root); } catch (e) {}
    try { ibSetPurgeLegacy(win, root); } catch (e) {}
    try { ibSetHideLegacy(win, root); } catch (e) {}
    try { ibSetLegacyGuard(win, root); } catch (e) {}
    if (!force && sig === MENU_UI.lastSig) return true;
    MENU_UI.lastSig = sig;
    try { ibSetContent(win, root); } catch (e) {}
/* 搬完原生 main 再压一次（搬入的节点已在 #ib-settings-root 内，会被跳过） */
    try { ibSetHideLegacy(win, root); } catch (e) {}
    /* 壳归一化禁用：#ib 的 shadow root 内本就有完整打包层 CSS，
       ibSetNativeShell 给 .ibs-* 壳打 data-v-feaffc7c 后会被它命中，
       把 island 改成 relative/72px、body 改成 grid（实机复现）。
       内部控件/设置项/内容页的原生推广不受影响。 */
    try { ibNormalizeContent(root); } catch (e) {}
    MENU_UI.renders++; MENU_UI.ready = true;
    return true;
  }
  try {
    window.__IB_SETTINGS_INTERNAL__ = {
      selfBuilt: true, nativeUiHidden: true, clonedNativeLi: false,
      copiedIbCss: false, aboutSelfDrawn: true, v52: true,
      i18nLangs: Object.keys(IB_TEXT_SETTINGS).length,
      i18nKeys: Object.keys(IB_TEXT_SETTINGS['en'] || {}).length,
      t: settingsText,
      render: function () { try { return ibSetRender(findWin()); } catch (e) { return false; } },
      go: ibSetGo,
      state: function () { return { top: MENU_UI.top, l2: MENU_UI.l2, q: MENU_UI.q,
        renders: MENU_UI.renders, ready: MENU_UI.ready, css: MENU_UI.css }; }
    };
  } catch (e) {}


  function ensureInjected(force) {
    const now = Date.now();
    const win = findWin();
    if (!force && now - lastEnsure < 400) return !!win;
    lastEnsure = now;
    injectCss();
    if (win) {
/* 统一设置页入口，只渲染自有界面。 */
      try { ibSetRender(win); } catch (e) {}
      bindWindow(win);
      const ul = findMenuList(win);
      if (ul) { injectMenuItems(win, ul); try { bindIslandPreview(ul); } catch (e) {} }
      try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
        try { syncNativeMerge(); } catch (e) {}
      try { applyNativeI18n(); } catch (e) {}
      try { iaForceBarVisible(); } catch (e) {}
      try { unifySettingsSearch(win); } catch (e) {}
      try { installIASearchBridge(win); } catch (e) {}
      try { installUpdateUI(); } catch (e) {}
      try { stripCantonese(win); } catch (e) {}
      try { scheduleGlobalI18n(); } catch (e) {}
      hideBpeRoot(true);
      return true;
    }
    if (UI.win && !UI.win.isConnected) {
      UI.win = null; UI.host = null; UI.active = false; activeCat = null;
      window.__IB_SETTINGS_OPEN__ = false;
    }
    hideBpeRoot(false);
    return false;
  }

  function waitForWin(cb, tries, interval) {
    let n = 0;
    (function tick() {
      const w = findWin();
      if (w) { cb(w); return; }
      if (++n > (tries || 40)) { cb(null); return; }
      setTimeout(tick, interval || 100);
    })();
  }

  function ibStandaloneWin() {
    var w = findWin();
    if (w) return w;
    var host;
    try { host = ibRoot() || document.body || document.documentElement; } catch (e) { host = document.body; }
    if (!host) return null;
    w = document.createElement('div');
    w.id = 'settings-window';
    w.className = 'ib-standalone';
    var aside = document.createElement('aside');
    var ul = document.createElement('ul');
    ul.className = 'settings-primary-navigation__list';
    ['general','pages','components','about'].forEach(function (id) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.className = 'settings-primary-navigation__item';
      var sp = document.createElement('span'); sp.textContent = id;
      b.appendChild(sp); li.appendChild(b); ul.appendChild(li);
    });
    aside.appendChild(ul);
    var content = document.createElement('div');
    content.className = 'settings-content';
    var hdr = document.createElement('header');
    var title = document.createElement('div'); title.className = 'settings-title'; title.textContent = 'Ibili';
    hdr.appendChild(title);
    var close = document.createElement('button');
    close.className = 'ib-standalone-close'; close.textContent = '×';
    close.setAttribute('aria-label', 'Close');
    close.onclick = function () { try { w.remove(); window.__IB_SETTINGS_OPEN__ = false; } catch (e) {} };
    hdr.appendChild(close);
    content.appendChild(hdr);
    var main = document.createElement('main'); content.appendChild(main);
    w.appendChild(aside); w.appendChild(content);
    try { host.appendChild(w); } catch (e) { return null; }
    try {
      var st = document.createElement('style');
      st.id = 'ib-standalone-css';
      st.textContent = '#settings-window.ib-standalone{position:fixed;inset:0;z-index:2147483000;display:flex;overflow:auto;'
        + 'background:var(--ib-bg,#fff);color:var(--ib-text-1,#18191c);font-family:inherit;box-sizing:border-box}'
        + '#settings-window.ib-standalone > aside{width:210px;flex:none;border-right:1px solid var(--ib-border-color,rgba(128,128,128,.2));padding:16px 8px}'
        + '#settings-window.ib-standalone > .settings-content{flex:1;min-width:0;position:relative;padding:0 24px 40px}'
        + '#settings-window.ib-standalone .settings-primary-navigation__list{list-style:none;margin:0;padding:0}'
        + '#settings-window.ib-standalone .settings-primary-navigation__item{display:block;width:100%;text-align:left;padding:10px 12px;border:0;background:transparent;color:inherit;border-radius:10px;cursor:pointer;font:inherit}'
        + '#settings-window.ib-standalone .ib-standalone-close{float:right;border:0;background:transparent;color:inherit;font-size:24px;cursor:pointer}';
      (document.head || document.documentElement).appendChild(st);
      var r = ibRoot();
      if (r) { var s2 = st.cloneNode(true); s2.id = 'ib-standalone-css-sh'; try { r.appendChild(s2); } catch (e) {} }
    } catch (e) {}
    return w;
  }

  function findSettingsTrigger() {
    const scopes = [];
    const r = ibRoot(); if (r) scopes.push(r);
    scopes.push(document);
    for (let k = 0; k < scopes.length; k++) {
      try {
        const el = scopes[k].querySelector('[i-mingcute~="settings-3-line"], [class*="settings-3-line"]');
        if (el) return el.closest('button,a,[role="button"],[class*="cursor-pointer"]') || el;
      } catch (e) {}
    }
    return null;
  }
/* 语言切换后刷新全部注入文案。 */
  function refreshSettingsChrome() {
    const win = findWin();
/* 先摘掉旧文案节点，随后 syncNativeMerge / injectLanguageChips 会用新语言补回 */
    try {
      const mn = win && settingsContent(win).querySelector('main');
      if (mn) {
      }
    } catch (e) {}
    if (win) {
      const ul = findMenuList(win);
      if (ul) { ul.__bpSig = ''; injectMenuItems(win, ul); syncMenuActive(ul); }
    }
    try { syncNativeMerge(true); } catch (e) {}
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
    try { applyNativeI18n(); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
    try { renderPanel(); } catch (e) {}
  }

/* 外部入口：Stay / 浏览器菜单调它，直接落到「视频播放」分类 */
  function openSettingsPanel() {
    injectCss();
    if (!findWin()) { const trig = findSettingsTrigger(); if (trig) { try { trig.click(); } catch (e) {} } }
    ensureInjected(true);
    waitForWin((win) => {
      win = win || ibStandaloneWin();
      if (!win) return;
      bindWindow(win);
      try { ensureInjected(true); } catch (e) {}
      setTimeout(() => showCat('playback'), 80);
    }, 12, 80);
    return true;
  }
  window.__IB_OPEN_SETTINGS__ = openSettingsPanel;
  /*带落点的设置入口。旧 openSettingsPanel 无条件 showCat('playback')，
     打包层「自定义菜单」跳进来后只会停在播放体验页 → 「跳转个寂寞」。 */
  window.__IB_OPEN_SETTINGS_AT__ = function (top, l2) {
    try { if (window.__IB_OPEN_SETTINGS__) window.__IB_OPEN_SETTINGS__(); } catch (e) {}
    [140, 300, 560].forEach(function (ms) {
      setTimeout(function () {
        try {
          var I = window.__IB_SETTINGS_INTERNAL__;
          if (I && typeof I.go === 'function') I.go(top, l2);
        } catch (e) {}
      }, ms);
    });
  };


  function openSettingsAtLanguage() {
    try {
      const trig = findSettingsTrigger();
      if (trig) trig.click();
      ensureInjected(true);
      waitForWin((win) => {
        if (!win) return;
        try { bindWindow(win); } catch (e) {}
        setTimeout(() => {
          try {
            const c = settingsContent(win);
            const chips = c.querySelector('[data-ib-lang-chips]');
            if (chips && chips.scrollIntoView) chips.scrollIntoView({ block: 'center' });
          } catch (e) {}
        }, 280);
      }, 80, 80);
    } catch (e) {}
  }
  

/* ── 首次启动语言选择 ── */
  const WEL = {
    el: null,
    chosen: '',
    phase: 0,
    ready: false,        /* 语言选择面板是否已显示 */
    timers: [],          /* 问候轮播的定时器，快进时全部取消 */
    gone: false          /* 整个欢迎层是否已收起 */
  };

  function greetings() {
    const seen = {};
    const out = [];
    LANGS.forEach((l) => {
      if (seen[l.hello]) return;
      seen[l.hello] = 1;
      out.push({ text: l.hello, id: l.id });
    });
    return out;
  }

  function refreshWelcomeText() {
    if (!WEL.el) return;
    const hint = WEL.el.querySelector('.ib-wel-hint');
    const go = WEL.el.querySelector('.ib-wel-go');
    const title = WEL.el.querySelector('.ib-wel-title');
    const sub = WEL.el.querySelector('.ib-wel-sub');
    if (hint) { var _v1 = t('ui_language_hint'); if (hint.textContent !== _v1) hint.textContent = _v1; }
    if (go) go.disabled = !WEL.chosen;
    if (go) { var _v2 = t('ui_continue'); if (go.textContent !== _v2) go.textContent = _v2; }
    if (title) { var _v3 = t('ui_language_welcome_hint'); if (title.textContent !== _v3) title.textContent = _v3; }
    if (sub) { var _v4 = 'Ibili'; if (sub.textContent !== _v4) sub.textContent = _v4; }
    Array.prototype.forEach.call(WEL.el.querySelectorAll('.ib-langb'), (b) => {
      b.classList.toggle('ib-on', b.getAttribute('data-lang') === (WEL.chosen || lang));
    });
  }

  let __ibOverlayDone = false;
  function injectOverlayCss() {
    if (__ibOverlayDone) return;
    __ibOverlayDone = true;
    const css = `
.ib-welcome.ib-scope, .ib-firstdonate.ib-scope {
  background: var(--ib-content-solid, var(--ib-content, hsl(0 0% 100% / .82))) !important;
  color: var(--ib-text-1, #18191c) !important;
  color-scheme: light dark;
}
:root.dark .ib-welcome.ib-scope, :root.dark .ib-firstdonate.ib-scope,
html.dark .ib-welcome.ib-scope, html.dark .ib-firstdonate.ib-scope {
  background: var(--ib-content-solid, hsl(230 12% 10% / .92)) !important;
  color: var(--ib-text-1, hsl(220 13% 95%)) !important;
}
.ib-wel-panel, .ib-fd-card {
  background: var(--ib-elevated, hsl(0 0% 100% / .72)) !important;
  border: 1px solid var(--ib-border-color, rgba(128,128,128,.2)) !important;
  border-radius: var(--ib-radius, 16px) !important;
  box-shadow: var(--ib-shadow-4, 0 18px 54px rgba(0,0,0,.18)) !important;
  backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  -webkit-backdrop-filter: var(--ib-filter-glass-2, blur(30px) saturate(180%)) !important;
  color: var(--ib-text-1, #18191c) !important;
}
.ib-wel-title, .ib-wel-sub, .ib-fd-title, .ib-fd-desc, .ib-wel-head {
  color: var(--ib-text-1, #18191c) !important; }
.ib-langcard {
  background: var(--ib-fill-1, rgba(128,128,128,.1)) !important;
  border: 1px solid var(--ib-border-color, rgba(128,128,128,.2)) !important;
  color: var(--ib-text-1, #18191c) !important;
  border-radius: var(--ib-radius-half, 10px) !important; }
.ib-langcard.ib-on {
  border-color: var(--ib-theme-color, #22c55e) !important;
  background: var(--ib-theme-color-10, rgba(34,197,94,.1)) !important;
  color: var(--ib-theme-color, #22c55e) !important; }
.ib-fd-badge { color: var(--ib-theme-color, #22c55e) !important; }
`;
    try {
      const st = document.createElement('style');
      st.id = 'ib-overlay-css';
      st.textContent = css;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  const IB_TEXT_UPDATE = {"zh-CN":["新版本说明","当前版本 v","Ibili 已更新","查看本版本的更新记录与最新动态。确认后，本版本将不再显示提醒。","使用帮助","观看 Ibili 功能讲解视频合集，了解各项功能的用法","GitHub","查看项目主页与源码","B站 动态","查看作者最新动态","知道了","可在设置中重新开启版本提醒"],"zh-HK":["新版本說明","目前版本 v","Ibili 已更新","查看本版本的更新記錄與最新動態。確認後，本版本將不再顯示提醒。","使用說明","觀看 Ibili 功能講解影片合集，了解各項功能用法","GitHub","查看項目主頁與源碼","B站 動態","查看作者最新動態","知道了","可在設定中重新開啟版本提醒"],"zh-TW":["新版本說明","目前版本 v","Ibili 已更新","檢視本版本的更新記錄與最新動態。確認後，本版本將不再顯示提醒。","使用說明","觀看 Ibili 功能講解影片合集，了解各項功能用法","GitHub","查看項目主頁與源碼","B站 動態","查看作者最新動態","知道了","可在設定中重新開啟版本提醒"],"en":["What's new","Current version v","Ibili has been updated","See what changed in this version and the latest news. This reminder will not appear again once confirmed.","Usage guide","Watch the Ibili feature walkthrough playlist","GitHub","View the project repository","Bilibili dynamic","Latest posts from the author","Got it","You can re-enable version reminders in Settings"],"ja":["新着情報","現在のバージョン v","Ibili が更新されました","このバージョンの更新内容と最新情報を見る。確認するとこのバージョンでは再表示されません。","使い方ガイド","Ibili の機能解説動画を見る","GitHub","プロジェクトのリポジトリを見る","B站 ダイナミック","作者の最新投稿","了解","設定からバージョン通知を再度有効にできます"],"ko":["새 소식","현재 버전 v","Ibili 가 업데이트되었습니다","이 버전의 변경 사항과 최신 소식을 확인하세요. 확인하면 이 버전에서는 다시 표시되지 않습니다.","사용 안내","Ibili 기능 안내 영상 보기","GitHub","프로젝트 저장소 보기","B站 다이내믹","작성자의 최신 게시물","확인","설정에서 버전 알림을 다시 켤 수 있습니다"],"es":["Novedades","Versión actual v","Ibili se ha actualizado","Consulta los cambios de esta versión y las últimas noticias. Una vez confirmado, no volverá a mostrarse.","Guía de uso","Ver la lista de vídeos de Ibili","GitHub","Ver el repositorio del proyecto","Dinámica de Bilibili","Últimas publicaciones del autor","Entendido","Puedes reactivar el aviso en Ajustes"],"th":["มีอะไรใหม่","เวอร์ชันปัจจุบัน v","Ibili อัปเดตแล้ว","ดูการเปลี่ยนแปลงในเวอร์ชันนี้และข่าวล่าสุด เมื่อยืนยันแล้วจะไม่แจ้งเตือนอีก","คู่มือใช้งาน","ดูวิดีโอแนะนำฟีเจอร์ Ibili","GitHub","ดูที่เก็บโปรเจกต์","ไดนามิก B站","โพสต์ล่าสุดของผู้พัฒนา","เข้าใจแล้ว","เปิดการแจ้งเตือนเวอร์ชันได้อีกครั้งในการตั้งค่า"],"vi":["Có gì mới","Phiên bản hiện tại v","Ibili đã được cập nhật","Xem thay đổi của phiên bản này và tin mới. Sau khi xác nhận sẽ không hiển thị lại.","Hướng dẫn sử dụng","Xem danh sách video giới thiệu Ibili","GitHub","Xem kho mã nguồn của dự án","Dynamic B站","Bài mới nhất của tác giả","Đã hiểu","Có thể bật lại thông báo phiên bản trong Cài đặt"],"id":["Yang baru","Versi saat ini v","Ibili telah diperbarui","Lihat perubahan versi ini dan kabar terbaru. Setelah dikonfirmasi tidak akan muncul lagi.","Panduan penggunaan","Tonton daftar video fitur Ibili","GitHub","Lihat repositori proyek","Dinamis Bilibili","Posting terbaru penulis","Mengerti","Pengingat versi dapat diaktifkan lagi di Pengaturan"],"ru":["Что нового","Текущая версия v","Ibili обновлён","Посмотрите изменения этой версии и последние новости. После подтверждения напоминание не появится снова.","Руководство","Смотреть плейлист с обзором функций Ibili","GitHub","Открыть репозиторий проекта","Динамика Bilibili","Последние записи автора","Понятно","Напоминание можно снова включить в настройках"]};
  const IB_UPDATE_KEYS = ["trigger","current_version","title","description","usage_guide","usage_guide_desc","github_releases","github_releases_desc","bilibili_dynamic","bilibili_dynamic_desc","acknowledge","settings_hint"];
  const IB_UPDATE_STATE = { shown:false, acks:0, renders:0 };
  try { window.__IB_UPDATE__ = IB_UPDATE_STATE; } catch (e) {}
  function vr(key) {
    const i = IB_UPDATE_KEYS.indexOf(key);
    const row = IB_TEXT_UPDATE[lang] || IB_TEXT_UPDATE.en;
    return (i >= 0 && row[i]) ? row[i] : (IB_TEXT_UPDATE.en[i] || key);
  }
  function vrVersion() {
    try { const v = globalThis.__IB_VER__;
      return (typeof v === 'string' && /^\d+\.\d+\.\d+(?:\.\d+)?$/.test(v)) ? v : null; } catch (e) { return null; }
  }
  function vrShouldShow() {
    /*设置被重置 / Vue ref 尚未就绪时不能把提示一起吞掉：
       优先读运行时 ref，缺失时回落 localStorage，仍缺失则默认显示。 */
    var off = false, ack = null;
    try {
      const z = ibSettings();
      if (z) { off = z.enableVersionReminder === false; ack = z.lastAcknowledgedVersion; }
    } catch (e) {}
    if (off) return false;
    if (ack === null || ack === undefined) {
      try {
        const raw = window.localStorage.getItem('ib:local:settings') ||
                    window.localStorage.getItem('settings') ||
                    window.localStorage.getItem('ib.recovery.ib:local:settings');
        const o = raw ? JSON.parse(raw) : null;
        if (o) {
          if (o.enableVersionReminder === false) return false;
          ack = o.lastAcknowledgedVersion;
        }
      } catch (e) {}
    }
    const v = vrVersion();
    if (v === null) return false;
    if (ack === null || ack === undefined || ack === '') return true;
    return ack !== v;
  }
  function vrAck() {
    const v = vrVersion();
    try { const z = ibSettings();
      if (z && v !== null) { z.lastAcknowledgedVersion = v; IB_UPDATE_STATE.acks++; }
      try { window.dispatchEvent(new CustomEvent('IB_SETTINGS_UPDATE')); } catch (e) {}
    } catch (e) {}
    try { const tr = document.getElementById('ib-update-trigger'); if (tr) tr.hidden = true; } catch (e) {}
    try { const dl = document.getElementById('ib-update-dialog'); if (dl) dl.hidden = true; } catch (e) {}
    IB_UPDATE_STATE.shown = false;
  }
  function vrOpen() {
    let dl = document.getElementById('ib-update-dialog');
    if (!dl) { buildUpdateDialog(); dl = document.getElementById('ib-update-dialog'); }
    if (dl) { dl.hidden = false; IB_UPDATE_STATE.shown = true; refreshUpdateUI(); }
  }
  function buildUpdateTrigger() {
    if (document.getElementById('ib-update-trigger')) return;
    const b = document.createElement('button');
    b.id = 'ib-update-trigger'; b.type = 'button';
    b.className = 'version-reminder-trigger ib-update-trigger';
    b.setAttribute('data-ib-ui', '1');
    b.innerHTML = '<span class="version-reminder-trigger__icon i-mingcute:notification-newdot-line"></span>' +
                  '<span class="version-reminder-trigger__text"><strong data-vr="trigger"></strong>' +
                  '<small data-vr="ver"></small></span>';
    b.addEventListener('click', function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (_) {} vrOpen(); }, true);
    (document.body || document.documentElement).appendChild(b);
  }
  function buildUpdateDialog() {
    if (document.getElementById('ib-update-dialog')) return;
    const w = document.createElement('div');
    w.id = 'ib-update-dialog'; w.className = 'ib-update-dialog'; w.hidden = true;
    w.setAttribute('data-ib-ui', '1');
    w.innerHTML =
      '<div class="ib-update-mask" data-vr-close="1"></div>' +
      '<div class="ib-update-card" role="dialog" aria-modal="true">' +
      '  <div class="ib-update-head"><strong data-vr="title"></strong>' +
      '    <small data-vr="current_version"></small>' +
      '    <button type="button" class="ib-update-x" data-vr-close="1" aria-label="×">×</button></div>' +
      '  <p class="ib-update-desc" data-vr="description"></p>' +
      '  <div class="ib-update-links">' +
        '    <!-- 备份恢复入口在关于页 -->' +
      '    <a href="https://github.com/ElioXBlaze/Ibili" target="_blank" rel="noopener noreferrer"><strong data-vr="github_releases"></strong><small data-vr="github_releases_desc"></small></a>' +
      '    <a href="https://space.bilibili.com/589758859" target="_blank" rel="noopener noreferrer"><strong data-vr="bilibili_dynamic"></strong><small data-vr="bilibili_dynamic_desc"></small></a>' +
      '  </div>' +
      '  <p class="ib-update-hint" data-vr="settings_hint"></p>' +
      '  <button type="button" class="ib-update-ok" data-vr-ack="1"></button>' +
      '</div>';
    w.addEventListener('click', function (e) {
      const t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-vr-ack') === '1') { vrAck(); return; }
      if (t && t.getAttribute && t.getAttribute('data-vr-close') === '1') {
        try { w.hidden = true; IB_UPDATE_STATE.shown = false; } catch (_) {}
      }
    }, true);
    (document.body || document.documentElement).appendChild(w);
  }
  function refreshUpdateUI() {
    IB_UPDATE_STATE.renders++;
    const tr = document.getElementById('ib-update-trigger');
    const dl = document.getElementById('ib-update-dialog');
    if (!tr && vrShouldShow()) buildUpdateTrigger();
    if (tr) {
      tr.hidden = !vrShouldShow();
      const st = tr.querySelector('[data-vr="trigger"]');
      if (st && st.textContent !== vr('trigger')) st.textContent = vr('trigger');
      const sm = tr.querySelector('[data-vr="ver"]');
      const vv = 'v' + vrVersion();
      if (sm && sm.textContent !== vv) sm.textContent = vv;
    }
    if (dl) {
      const put = function (sel, key) {
        const el = dl.querySelector(sel); if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('settings.versionRow'); return; }
        const v = key === 'current_version' ? (vr('current_version') + vrVersion()) : vr(key);
        if (el.textContent !== v) el.textContent = v;
      };
      put('[data-vr="title"]','title'); put('[data-vr="current_version"]','current_version');
      put('[data-vr="description"]','description');
      /*使用帮助入口已移除，不再回填其槽位，避免每次刷新误报选择器哨兵。 */
      put('[data-vr="github_releases"]','github_releases');
      put('[data-vr="github_releases_desc"]','github_releases_desc');
      put('[data-vr="bilibili_dynamic"]','bilibili_dynamic');
      put('[data-vr="bilibili_dynamic_desc"]','bilibili_dynamic_desc');
      put('[data-vr="settings_hint"]','settings_hint');
      const ok = dl.querySelector('[data-vr-ack]');
      if (ok && ok.textContent !== vr('acknowledge')) ok.textContent = vr('acknowledge');
    }
  }
  function hideNativeVersionReminder() {
    try {
      wallRoots().forEach(function (r) {
        let ts = [];
        try { ts = r.querySelectorAll('.version-reminder-trigger:not(.ib-update-trigger)'); } catch (e) { return; }
        Array.prototype.forEach.call(ts, function (t) {
          t.setAttribute('data-ib-vr-hidden','1');
          t.style.setProperty('display','none','important');
        });
      });
    } catch (e) {}
  }
  function installUpdateUI() {
    /*不再被设置页内部标记一刀切跳过；trigger 建在 body 下，幂等。 */
    try { buildUpdateTrigger(); buildUpdateDialog(); hideNativeVersionReminder(); refreshUpdateUI(); } catch (e) {}
  }
  /* Vue 挂载 / 设置重置后迟到补跑，保证左下角提示始终有机会出现 */
  [500, 1800, 4500].forEach(function (ms) {
    setTimeout(function () { try { buildUpdateTrigger(); buildUpdateDialog(); refreshUpdateUI(); } catch (e) {} }, ms);
  });

  function showWelcome(onDone) {
    if (WEL.el) return;
    injectCss();
    try { injectOverlayCss(); } catch (e) {}
    WEL.ready = false; WEL.gone = false; WEL.timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); WEL.timers.push(id); return id; };
    const clearCarousel = () => { WEL.timers.forEach((id) => clearTimeout(id)); WEL.timers = []; };
    WEL.chosen = WEL.chosen || lang;
// Ibili 的 #ib-root 是 2147483647，比语言页更高：先让位，选完再回来
    try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = 'hidden'; } catch (e) {}
    const wrap = h('div', 'ib-welcome ib-scope');
    const stage = h('div', 'ib-wel-stage');
    const hello = h('div', 'ib-wel-hello', greetings()[0].text);
    stage.appendChild(hello);

    const panel = h('div', 'ib-wel-panel');
    const head = h('div', 'ib-wel-head');
    head.appendChild(h('div', 'ib-wel-title', t('ui_language_welcome_hint')));
    head.appendChild(h('div', 'ib-wel-sub', 'Ibili'));
    panel.appendChild(head);

    const grid = h('div', 'ib-wel-grid');
    LANGS.forEach((l) => {
      const b = h('button', 'ib-langcard');
      b.type = 'button';
      b.setAttribute('data-lang', l.id);
      b.appendChild(h('span', 'n', l.name));
      b.appendChild(h('span', 'h', l.hello));
      b.addEventListener('click', () => {
        WEL.chosen = l.id;
        Array.prototype.forEach.call(grid.children, (c) => c.classList.toggle('ib-sel', c === b));
        setLanguage(l.id, { toast: false });   /* 预览，不刷新；点「继续」才统一刷新 */
        refreshWelcomeText();
      });
      grid.appendChild(b);
    });
    panel.appendChild(grid);

    const foot = h('div', 'ib-wel-foot');
    foot.appendChild(h('div', 'ib-wel-hint', t('ui_language_hint')));
    const go = h('button', 'ib-wel-go', t('ui_continue'));
    go.type = 'button';
    go.disabled = !WEL.chosen;
    go.addEventListener('click', () => {
      if (!WEL.chosen) return;
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setLanguage(WEL.chosen, { toast: false });
      sset('langDone', true);
      markFirstDonatePending();
      WEL.gone = true; clearCarousel();
      setTimeout(() => {
        wrap.remove();
        WEL.el = null;
        try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
        if (onDone) onDone();
/* 首次选完语言也走一次整页刷新，让偏好立刻生效；刷新后不弹欢迎页 */
        try { window.sessionStorage.setItem('ib.reopenLang', WEL.chosen); } catch (e) {}
        setTimeout(() => {
          const firstTarget = null;
          if (typeof window.__IB_ON_LANG_RELOAD__ === 'function') {
            try { window.__IB_ON_LANG_RELOAD__({ id: WEL.chosen, target: firstTarget, welcome: true }); } catch (e) {}
            return;
          }
          if (firstTarget) { try { location.replace(firstTarget); return; } catch (e) {} }
          try { location.reload(); } catch (e) {}
        }, 120);
      }, 700);
    });
    foot.appendChild(go);
    const skipBtn = h('button', 'ib-wel-skip', t('ui_skip'));
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', () => {
      WEL.gone = true; clearCarousel();
      sset('langDone', true);
      try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setTimeout(() => { try { wrap.remove(); } catch (e) {} WEL.el = null; if (onDone) onDone(); }, 260);
    });
    foot.appendChild(skipBtn);
    panel.appendChild(foot);

    wrap.appendChild(stage);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);
    WEL.el = wrap;
    const closeNow = () => {
      if (WEL.gone || !WEL.el || WEL.el !== wrap) return;
      WEL.gone = true; clearCarousel();
      sset('langDone', true);
      try { const r = document.getElementById('ib-root'); if (r) r.style.visibility = ''; } catch (e) {}
      wrap.classList.remove('ib-in'); wrap.classList.add('ib-out');
      setTimeout(() => { try { wrap.remove(); } catch (e) {} if (WEL.el === wrap) WEL.el = null; if (onDone) onDone(); }, 260);
    };
    const finishGreeting = () => {
      if (WEL.ready || WEL.gone || !WEL.el || WEL.el !== wrap) return;
      WEL.ready = true; clearCarousel();
      stage.style.transition = 'opacity .35s ease';
      stage.style.opacity = '0';
      stage.style.pointerEvents = 'none';
      hello.classList.remove('ib-show'); hello.classList.add('ib-panel-hide');
      panel.classList.add('ib-show');
      refreshWelcomeText();
    };
    wrap.addEventListener('click', (ev) => {
      const onBlank = ev.target === wrap || ev.target === stage ||
        (stage && stage.contains && stage.contains(ev.target));
      if (!onBlank) return;
      if (!WEL.ready) { finishGreeting(); return; }   /* 快进 */
    });
    const onEsc = (ev) => {
      if (ev.key !== 'Escape') return;
      if (!WEL.ready) { finishGreeting(); return; }
      closeNow(); document.removeEventListener('keydown', onEsc, true);
    };
    document.addEventListener('keydown', onEsc, true);

    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    later(() => {
      if (WEL.gone || !WEL.el || WEL.el !== wrap) return;
      if (!WEL.ready) { finishGreeting(); later(closeNow, 30000); return; }
      closeNow();
    }, 24000);

// 多语言问候动画（简繁「你好」相同，已去重，不重复出现）
    const list = greetings();
    let i = 0;
    (function step() {
      if (WEL.gone || WEL.ready || !WEL.el) return;
      hello.textContent = list[i % list.length].text;
      hello.classList.remove('ib-panel-hide');
      hello.classList.add('ib-show');
      later(() => {
        if (WEL.gone || WEL.ready || !WEL.el) return;
        hello.classList.remove('ib-show');
        hello.classList.add('ib-panel-hide');
      }, 780);
      i++;
      if (i < list.length) {
        later(step, 900);
      } else {
        later(finishGreeting, 900);
      }
    })();
  }

/* ── 启动 ── */
  function boot() {
    injectCss();
    try { seedBaselineIfFresh(); } catch (e) {}
    setTimeout(() => {
      try {
        const bd = document.body;
        if (!bd) return;
        if (getComputedStyle(bd).display === 'none') bd.style.display = '';
        Array.prototype.forEach.call(document.querySelectorAll('style'), (st) => {
          const css = st.textContent || '';
          if (css.length < 2000 && /\bbody\s*\{[^}]*display:\s*none/i.test(css)) st.remove();
        });
      } catch (e) {}
    }, 3000);
// 语言：首帧先按「上次的选择 / 系统语言」渲染，之后按需弹首次语言页
    const done = !!sget('langDone', false);
    applyHostLang(lang);
    if (done) {
      setTimeout(() => syncBiliLocale(lang, { autoReload: false }), 600);
      (function healNow() {
        const go = () => {
          try {
            const dest = healUrlSeg404();
            if (dest) { try { window.sessionStorage.setItem('ib.reopenLang', lang); } catch (e) {} location.replace(dest); return true; }
          } catch (e) {}
          return false;
        };
        if (go()) return;
        let n = 0;
        const tm = setInterval(() => {
          n++;
          if (go() || n >= 10) clearInterval(tm);
        }, 400);
      })();
      try {
        if (window.sessionStorage.getItem('ib.forceDock')) {
          window.sessionStorage.removeItem('ib.forceDock');
          setTimeout(() => { try { if (typeof window.__IB_REMOUNT__ === 'function') window.__IB_REMOUNT__(); } catch (e) {} }, 1200);
        }
      } catch (e) {}
      setTimeout(() => {
        try {
          if (firstDonateDone()) { takeFirstDonatePending(); return; }
          if (takeFirstDonatePending()) showFirstDonate();
        } catch (e) {}
      }, 1600);
    } else {
      setTimeout(() => {
        if (!sget('langDone', false) && !WEL.el) { showWelcome(); return; }
        if (!sget('welcomeV4', false) && !WEL.el) {
          try { sset('welcomeV4', true); } catch (e) {}
          showWelcome();
        }
      }, 1400);
    }

/* 每次 DOM 变化都要补回注入节点：Vue 切页会重建 main，
       ensureInjected 的 400ms 节流会漏掉，所以这里直接做幂等同步。 */
    const onAnyChange = () => {
      try { trackWindowVisibility(); } catch (e) {}
      /* 4.1.10.3 伽马计划 P3R5 · A 级：不再每次 DOM 变动都同步重跑 injectCss()。
         CSS 注入仍由 boot 末尾 ensureInjected(true) / openSettingsPanel / 2000ms pollTimer 保证；
         切断 bodyMo → injectCss → 写 style/class → 再触发 MO 的自激链。 */
      /* 4.1.10.0 正式版定稿 · 伽马计划 A 级（P4R4 引入，P5 收敛复核）：
         CSS 节点缺失时才注入（幂等检查），切断「DOM 变动 → 全量注入 → 再触发 MO」自激链。
         P3R5 删掉同步注入后，人为删节点只能等 400ms 节流兜底；此处补回廉价检查，
         删节点自愈实测 147/152ms（对照 BASE 154/160ms），且不恢复自激链。 */
      try {
        const __need = !styleEl || !styleEl.isConnected || !shadowStyleEl || !shadowStyleEl.isConnected;
        if (__need) injectCss();
      } catch (e) {}
      try { syncIbGlassVars(); } catch (e) {}
      try { ensureInjected(); } catch (e) {}
      const win = findWin();
      if (!win) return;
      const ul = findMenuList(win);
      if (ul) { try { injectMenuItems(win, ul); } catch (e) {} }
      try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
        try { syncNativeMerge(); } catch (e) {}
      try { applyNativeI18n(); } catch (e) {}
      try { scheduleGlobalI18n(); } catch (e) {}
    };
    const bodyMo = new MutationObserver(onAnyChange);
    bodyMo.observe(document.body, { childList: true, subtree: true,
      attributes: true, attributeFilter: ['style', 'class'] });
    let shadowMo = null;
    const attachShadowObserver = () => {
      const r = ibRoot();
      if (!r || (shadowMo && shadowMo.__root === r)) return;
      if (shadowMo) { try { shadowMo.disconnect(); } catch (e) {} }
      shadowMo = new MutationObserver(onAnyChange);
      shadowMo.__root = r;
      try { shadowMo.observe(r, { childList: true, subtree: true,
        attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
    };
    attachShadowObserver();
/* 容器可能晚挂载，轮询接管。 */
    let poll = 0;
    const pollTimer = setInterval(() => {
      poll++;
      attachShadowObserver();
      onAnyChange();
      if (poll > 300) clearInterval(pollTimer);
    }, 2000);
    ensureInjected(true);
    try { applyGlobalI18n(); } catch (e) {}

/* 刚切完语言刷新回来：自动把设置窗口恢复到语言那一组 */
    try {
      const reopenLang = window.sessionStorage.getItem('ib.reopenLang');
      if (reopenLang) {
        window.sessionStorage.removeItem('ib.reopenLang');
        setTimeout(openSettingsAtLanguage, 900);
      }
    } catch (e) {}

    try {
      const E = window.__IB_ENGINEER__;
      const REG = [];
      if (typeof GM_registerMenuCommand === 'function') REG.push(['sync', GM_registerMenuCommand]);
      try {
        const GMO = (typeof GM !== 'undefined' && GM) ? GM : (window.GM || null);
        if (GMO && typeof GMO.registerMenuCommand === 'function')
          REG.push(['modern', GMO.registerMenuCommand.bind(GMO)]);
      } catch (e) {}
      const ITEMS = [
        ['eng_menu_all',      () => E.check('all')],
        ['eng_menu_touch',    () => E.check('touch')],
        ['eng_menu_autoplay', () => E.check('autoplay')],
        ['eng_menu_refresh',  () => E.check('refresh')],
        ['eng_menu_volume',   () => E.check('volume')],
        ['eng_menu_bg',       () => E.check('bg')],
        ['eng_menu_login',    () => E.check('login')],
        ['eng_menu_i18n',     () => E.check('i18n')],
        ['eng_menu_dock',     () => E.forceDock()],
        ['eng_menu_reset',    () => E.factoryReset()],
        ['eng_menu_export',   () => E.exportSettings()],
        ['eng_menu_import',   () => E.importSettings()],
        ['eng_menu_settings', () => openSettingsPanel()],
        ['eng_menu_lang',     () => showWelcome()],
        ['eng_menu_help',     () => { try { window.open(
          'https://space.bilibili.com/589758859', '_blank'); } catch (e) {} },
                              'Ibili · 帮助与反馈']
      ];
      const diag = { sync: 0, modern: 0, items: ITEMS.length, fallback: true,
        engines: REG.map(x => x[0]) };
      const early = window.__IB_MENU_EARLY__ || { count: 0 };
      if (early.count > 0) {
        diag[early.engine] = early.count;
        diag.items = early.items || ITEMS.length;
        diag.engines = [early.engine];
        diag.early = early.count;
      }
      diag.legacyBootRegistration = 'removed';
      diag.syncRegistered = early.count;
      window.__IB_MENU_REG__ = diag;
      if (window.__IB_BOOT__) window.__IB_BOOT__.menu = diag;
      try { LOG('Menu', '工程菜单注册 · 同步=' + diag.sync + ' 现代=' + diag.modern +
        ' 页内保底=设置→工程'); } catch (e) {}
    } catch (e) {}
  }

/* 主题真值源守护只启一次 */
  try { setTimeout(function () { themeSourceGuard(); }, 900); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

// 暴露少量接口给调试 / 其它脚本
  window.__IB_UI_API__ = {
    t: t,
    setLanguage: setLanguage,
    open: openSettingsPanel,
    showWelcome: showWelcome,
    showFirstDonate: showFirstDonate,
    openSettingsAtLanguage: openSettingsAtLanguage,
    showEngineer: () => { try { return showEngineerPanel('all', true); } catch (e) { return null; } },
    replayWelcome: () => { try { sset('welcomeV4', false); } catch (e) {} showWelcome(); },
    engineer: () => window.__IB_ENGINEER__,
    alignSettings: () => { const w = findWin(); return w ? alignSettingsWidth(w, settingsContent(w), true) : null; },
    bindIsland: bindIslandPreview,
    firstDonateDone: firstDonateDone,
    markFirstDonateDone: markFirstDonateDone,
    markFirstDonatePending: markFirstDonatePending,
    takeFirstDonatePending: takeFirstDonatePending,
    lang: () => lang,
    applyBaseline: applyBaseline,
    seedBaseline: () => { try { return seedBaselineIfFresh(); } catch (e) { return { seeded: false, error: e.message }; } },
    xhrBridge: () => ({ xhr: XHR_BRIDGE, fetch: FETCH_BRIDGE, forcedFetch: true }),
    routeHeal: () => { try { return healHistoryRoute('manual'); } catch (e) { return { error: e.message }; } },
    shadowCss: () => { try {
      const roots = [];
      document.querySelectorAll('*').forEach(e => { if (e.shadowRoot) roots.push(e.shadowRoot); });
      const fn = window.__IB_INJECT_PAGE_CSS__;
      let injected = null, withStyle = 0;
      if (typeof fn === 'function') injected = fn(true);
      roots.forEach(r => { try {
        const st = r.getElementById ? r.getElementById('ib-page-css-sh') : r.querySelector('#ib-page-css-sh');
        if (st && st.isConnected) withStyle++;
      } catch (e) {} });
      return { available: typeof fn === 'function', injected: injected,
        roots: roots.length, withStyle: withStyle };
    } catch (e) { return { error: e.message }; } },
    wallpaperViewport: () => { try {
      const r = syncHomeWallpaperToRoot();
      injectViewportPatch();
      try { syncScrollGear(); markTopSearch(); } catch (e) {}
      return Object.assign({}, r, { wallpaper: {
        pinned: WALL_STATE.pinned, wraps: WALL_STATE.wraps,
        scans: WALL_STATE.scans, resizes: WALL_STATE.resizes,
        observed: WALL_STATE.observed, vh: WALL_STATE.vh || window.innerHeight || 0,
        vhVar: lastVh, legacyLvhRule: false,
        tiles: WALL_STATE.tiles, content: WALL_STATE.content,
        srcSyncs: WALL_STATE.srcSyncs,
        polls: WALL_STATE.polls, pollTriggers: WALL_STATE.pollTriggers },
        gear: { p: GEAR_STATE.p, hits: GEAR_STATE.hits,
          topSearch: GEAR_STATE.topSearch, dockFocus: GEAR_STATE.dockFocus,
          darkMirror: document.documentElement.classList.contains('ib-dark'),
          theme: GEAR_STATE.theme, switchesHidden: GEAR_STATE.switchesHidden } });
    } catch (e) { return { applied: false, error: e.message }; } },
    viewportState: () => { try { return viewportState(); } catch (e) { return { error: e.message }; } },
    scrollGear: () => { try { syncThemeGuard(); syncDarkMirror(); syncScrollGear(); markTopSearch();
       return { p: GEAR_STATE.p, hits: GEAR_STATE.hits,
         topSearch: GEAR_STATE.topSearch, dockFocus: GEAR_STATE.dockFocus,
         darkClicks: GEAR_STATE.darkClicks, darkFallback: GEAR_STATE.darkFallback,
         darkMirror: document.documentElement.classList.contains('ib-dark'),
         logoNodes: GEAR_STATE.logoNodes, theme: GEAR_STATE.theme,
         themeSyncs: GEAR_STATE.themeSyncs, switchForces: GEAR_STATE.switchForces,
         switchesHidden: GEAR_STATE.switchesHidden,
         frameSyncs: GEAR_STATE.frameSyncs, framesSeen: GEAR_STATE.framesSeen };
     } catch (e) { return { error: e.message }; } },
    logoZone: (on) => {
      if (typeof on === 'boolean') logoSetEnabled(on);
      const st = window.__IB_LOGO_ZONE__ || {};
      return { enabled: logoZoneEnabled(), installed: !!st.installed,
        ui: st.ui || 'fallback', channels: LOGO_CHANNELS.length,
        clicks: st.clicks || 0, dbls: st.dbls || 0,
        panelOpen: !!st.panelOpen, covered: st.covered || 0,
        hidden: st.hidden || 0, positions: st.positions || 0, last: st.last || null };
    },
    deviceCheck() {
      const roots = [document];
      try { document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); }); } catch (e) {}
      const count = sel => roots.reduce((n, r) => {
        try { return n + r.querySelectorAll(sel).length; } catch (e) { return n; }
      }, 0);
      const out = { version: ENG_VERSION, lang: lang, shadowRoots: roots.length - 1 };
      try { out.injectedX = count('.ib-native-x--injected'); } catch (e) {}
      try { out.nativeX = count('.ib-native-x'); } catch (e) {}
      try { out.plusButtons = count('.ib-blk'); } catch (e) {}
      try { const b = this.xhrBridge(); out.fetchPatched = !!(b.fetch && b.fetch.patched);
            out.forcedFetch = !!b.forcedFetch; } catch (e) { out.xhrError = e.message; }
      try { const api = IB(); const c = api && api.cfg ? api.cfg() : null;
            if (c) { out.learnMode = !!c.learnMode; out.showBlockButtons = !!c.showBlockButtons;
                     out.blockedUps = (c.blockedUps || []).length; } } catch (e) {}
      try { out.baselineKeys = Object.keys(IB_DEFAULTS).length; } catch (e) {}
      try {
        const nx = window.__IB_NATIVE_X_STATE__;
        if (nx) out.nativeX = { clicks: nx.clicks, menuHit: nx.menuHit,
          dialogEnter: nx.dialogEnter, reported: nx.reported,
          degraded: nx.degraded, last: nx.last };
      } catch (e) {}
      try {
        const f = window.__IB_FETCH_BRIDGE__;
        if (f) out.fetch = { patched: f.patched, keepOrigin: f.keepOrigin,
          wwwRetry: f.wwwRetry, rewrites: f.rewrites };
      } catch (e) {}
      try {
        const z = window.__IB_LOGO_ZONE__;
        if (z) out.logoZone = { enabled: logoZoneEnabled(), installed: z.installed,
          ui: z.ui, channels: LOGO_CHANNELS.length, clicks: z.clicks,
          dbls: z.dbls, panelOpen: z.panelOpen, hidden: z.hidden };
      } catch (e) {}
      try {
        const w = window.__IB_WALL_STATE__;
        if (w) out.wallpaper = { pinned: w.pinned, wraps: w.wraps,
          resizes: w.resizes, observed: w.observed, vh: window.innerHeight || 0 };
      } catch (e) {}
      try {
        const g = window.__IB_GEAR__;
        if (g) out.gear = { p: g.p, hits: g.hits, topSearch: g.topSearch,
          dockFocus: g.dockFocus, darkMirror: document.documentElement.classList.contains('ib-dark'),
          logoNodes: g.logoNodes, darkFallback: g.darkFallback,
          theme: g.theme, switchesHidden: g.switchesHidden };
      } catch (e) {}
      return out;
    },

    baseline: () => IB_DEFAULTS,
    baseLang: BASE_LANG,
    syncGlass: syncIbGlassVars,
    searchPageMode() {
      const st = spmSettings();
      return { available: !!st,
        useSearchPageModeOnHomePage: !!(st && st.useSearchPageModeOnHomePage),
        searchPageModeWallpaperFixed: !!(st && st.searchPageModeWallpaperFixed),
        searchPageShowLogo: !!(st && st.searchPageShowLogo),
        searchPageDarkenOnSearchFocus: !!(st && st.searchPageDarkenOnSearchFocus),
        searchPageBlurredOnSearchFocus: !!(st && st.searchPageBlurredOnSearchFocus),
        injected: !!(findWin() && settingsContent(findWin()).querySelector('[data-ib-searchmode]')) };
    },
    setSearchPageMode(on) { return spmWrite('useSearchPageModeOnHomePage', !!on); },
    injectSearchPageMode: injectSearchPageMode,
    lastRenderError() { return { error: UI.lastRenderErr || '',
      bodyChildren: UI.body ? UI.body.childNodes.length : -1,
      bodyConnected: !!(UI.body && UI.body.isConnected),
      hostHidden: !!(UI.host && UI.host.classList.contains('ib-hidden')),
      activeCat: activeCat }; },
    session() {
      let win = null; try { win = findWin(); } catch (e) {}
      const c = win ? settingsContent(win) : null;
      const m = c ? nativeMain(c) : null;
      return { activeCat: activeCat, winVisible: UI.winVisible,
        catOn: !!(win && win.classList.contains('ib-cat-on')),
        dataCat: win ? win.getAttribute('data-ib-cat') : null,
        contentOn: !!(c && c.classList.contains('ib-cat-on')),
        mainInline: m ? m.style.getPropertyValue('display') : null,
        mainMarked: !!(m && m.hasAttribute('data-ib-cat-hidden')),
        hostHidden: !!(UI.host && UI.host.classList.contains('ib-hidden')) };
    },
    resetSession() { try { return trackWindowVisibility(); } catch (e) { return null; } },
    biliRedirectFor: biliRedirectFor,
    alignBiliUrl: alignBiliUrl,
    urlSegHealTarget: urlSegHealTarget,
    healUrlSeg404: healUrlSeg404,
    siteT: siteT,
    applyGlobalI18n: applyGlobalI18n,
    auditI18n: () => window.__IB_I18N_AUDIT__()
  };
})();

} catch (e) {
  try { console.error("[Ibili] 设置界面 初始化失败", e); } catch (_) {}
}


/* Ibili · by Xi/ElioXBlaze · GPL-3.0 */


(function () {
  'use strict';
  var W = window, D = document;
  var TAG = '4.4.0.0';  /* 布局微调 */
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
