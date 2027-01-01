    /* 分区入口固定在左上角；页面重绘出现的新 Logo 立即移除。 */
    let left = 40, top = 18, w = 100, h = Math.round(w / LOGO_AR);
    const hit = findLogoEl();
    if (hit) {
      const r = hit.rect;
      w = Math.max(72, Math.min(128, Math.round(Math.max(r.width || 92, (r.height || 55) * LOGO_AR))));
      h = Math.round(w / LOGO_AR);
      left = Math.max(8, r.left + (r.width - w) / 2);
      top = Math.max(12, r.top + (r.height - h) / 2);
      LOGO_ZONE.ui = hit.root;
    } else {
      LOGO_ZONE.ui = 'anchor';
    }
    try { removeOtherLogos(); } catch (e) {}
    btn.style.left = left + 'px'; btn.style.top = top + 'px';
    btn.style.width = w + 'px'; btn.style.height = h + 'px';
    if (LOGO_ZONE.panelOpen) placeLogoPanel(left, top + h + 8);
    LOGO_ZONE.last = { at: Date.now(), ui: LOGO_ZONE.ui, left: Math.round(left), top: Math.round(top) };
  }
  let logoRaf = 0;
  function scheduleLogoPos() {
    if (logoRaf) return;
    const run = function () { logoRaf = 0; try { positionLogoZone(); } catch (e) {} };
    try {
      if (window.requestAnimationFrame) logoRaf = window.requestAnimationFrame(run);
      else logoRaf = setTimeout(run, 32);
    } catch (e) { logoRaf = 0; }
  }
  function closeZonePanel() {
    const panel = logoPanel();
    if (panel) panel.hidden = true;
    LOGO_ZONE.panelOpen = false;
  }
  function closeZoneAll() {
    try { closeZonePanel(); } catch (e) {}
    try { if (LOGO_ZONE.autoTimer) { clearTimeout(LOGO_ZONE.autoTimer); LOGO_ZONE.autoTimer = 0; } } catch (e) {}
    try {
      const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      roots.forEach(function (r) {
        let el = null;
        try { el = r.querySelector('a.logo[aria-label="Bilibili"], a.group.logo, a[href="//www.bilibili.com"], [data-top-bar-editor-anchor]'); } catch (e) {}
        if (!el) return;
        ['mouseleave', 'pointerleave', 'mouseout'].forEach(function (tp) {
          try { el.dispatchEvent(new MouseEvent(tp, { bubbles: true, cancelable: true, view: window, button: 0 })); } catch (e) {}
        });
      });
      const pop = popVisible();
      if (pop) {
        try { pop.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true, cancelable: true, view: window })); } catch (e) {}
        try { pop.style.setProperty('display', 'none', 'important'); } catch (e) {}
      }
    } catch (e) {}
    try { LOGO_ZONE.nativePop = false; } catch (e) {}
    try { window.__IB_ZONE_NATIVE__ = false; } catch (e) {}
  }
  try { window.__IB_CLOSE_ZONE__ = closeZoneAll; } catch (e) {}
  const IB_CHANNELS = [["anime","#channel-anime","https://www.bilibili.com/anime","番剧"],["movies","#channel-movie","https://www.bilibili.com/movie","电影"],["chinese_anime","#channel-guochuang","https://www.bilibili.com/guochuang","中国动画"],["tv_shows","#channel-teleplay","https://www.bilibili.com/tv","电视剧"],["variety_shows","#channel-zongyi","https://www.bilibili.com/variety","综艺"],["documentary_films","#channel-documentary","https://www.bilibili.com/documentary","纪录片"],["animations","#channel-douga","https://www.bilibili.com/c/douga","动画"],["gaming","#channel-game","https://www.bilibili.com/c/game","游戏"],["kichiku","#channel-kichiku","https://www.bilibili.com/c/kichiku","鬼畜"],["music","#channel-music","https://www.bilibili.com/c/music","音乐"],["dance","#channel-dance","https://www.bilibili.com/c/dance","舞蹈"],["cinephile","#channel-cinephile","https://www.bilibili.com/c/cinephile","cinephile"],["showbiz","#channel-ent","https://www.bilibili.com/c/ent","showbiz"],["knowledge","#channel-knowledge","https://www.bilibili.com/c/knowledge","知识"],["technology","#channel-tech","https://www.bilibili.com/c/tech","科技数码"],["news","#channel-information","https://www.bilibili.com/c/information","news"],["foods","#channel-food","https://www.bilibili.com/c/food","foods"],["shortplay","#channel-shortplay","https://www.bilibili.com/c/shortplay","小剧场"],["cars","#channel-car","https://www.bilibili.com/c/car","cars"],["fashion","#channel-fashion","https://www.bilibili.com/c/fashion","时尚美妆"],["sports","#channel-sports","https://www.bilibili.com/c/sports","体育运动"],["animals","#channel-animal","https://www.bilibili.com/c/animal","animals"],["vlog","#channel-vlog","https://www.bilibili.com/c/vlog","VLOG"],["painting","#channel-painting","https://www.bilibili.com/c/painting","painting"],["ai","#channel-ai","https://www.bilibili.com/c/ai","AI"],["home","#channel-home","https://www.bilibili.com/c/home","家居"],["outdoors","#channel-outdoors","https://www.bilibili.com/c/outdoors","户外"],["gym","#channel-gym","https://www.bilibili.com/c/gym","gym"],["handmake","#channel-handmake","https://www.bilibili.com/c/handmake","handmake"],["travel","#channel-travel","https://www.bilibili.com/c/travel","旅游"],["rural","#channel-rural","https://www.bilibili.com/c/rural","三农"],["parenting","#channel-parenting","https://www.bilibili.com/c/parenting","亲子"],["health","#channel-health","https://www.bilibili.com/c/health","健康"],["emotion","#channel-emotion","https://www.bilibili.com/c/emotion","情感"],["life_joy","#channel-life-joy","https://www.bilibili.com/c/life_joy","life_joy"],["life_experience","#channel-life-experience","https://www.bilibili.com/c/life_experience","life_experience"],["charitable_events","#channel-love","https://love.bilibili.com","charitable_events"],["articles","#channel-read","https://www.bilibili.com/read/home","专栏"],["live","#channel-live","https://live.bilibili.com","直播"],["activities","#channel-activity","https://www.bilibili.com/blackboard/activity-list.html","活动"],["paid_courses","#channel-zhishi","https://www.bilibili.com/cheese","课堂"],["community","#channel-blackroom","https://www.bilibili.com/blackboard/activity-5zJxM3spoS.html","社区中心"],["music_plus","#channel-musicplus","https://music.bilibili.com/pc/music-center","新歌热榜"]];
  try { window.__IB_CHANNEL_COUNT__ = IB_CHANNELS.length; } catch (e) {}
  function popVisible() {
    try {
      const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      for (let k = 0; k < roots.length; k++) {
        let list = [];
        try { list = roots[k].querySelectorAll('.channels-pop, [data-key="channels"]'); } catch (e) { continue; }
        for (let i = 0; i < list.length; i++) {
          const el = list[i];
          if (el.hasAttribute('hidden')) continue;
          try { if (el.id === 'ib-zone-panel') continue; } catch (e) {}
          const cs = roots[k].defaultView ? roots[k].defaultView.getComputedStyle(el) : getComputedStyle(el);
          if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
          const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
          if (r && r.height > 20 && r.width > 20) return el;
        }
      }
    } catch (e) {}
    return null;
  }
  function tryIbChannelsPop() {
    return new Promise(function (resolve) {
      let logo = null, anchor = null;
      try {
        const roots = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
        for (let k = 0; k < roots.length; k++) {
          try {
            const a = roots[k].querySelector('a.logo[aria-label="Bilibili"], a.group.logo, a[href="//www.bilibili.com"]');
            if (a) { logo = a; anchor = a.closest('[data-top-bar-editor-anchor]') || a.parentElement; break; }
          } catch (e) {}
        }
        if (!logo) {
          for (let k = 0; k < roots.length; k++) {
            try { const d = roots[k].querySelector('[data-top-bar-editor-anchor]');
                  if (d) { anchor = d; logo = d.querySelector('a') || d; break; } } catch (e) {}
          }
        }
      } catch (e) {}
      const fire = function (el, types) {
        if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('topbar.logoHover'); return; }
        types.forEach(function (tp) {
          try {
            const E = tp === 'click' ? MouseEvent : MouseEvent;
            let navGuard = null;
            if (tp === 'click') {
              navGuard = function (ev) { try { ev.preventDefault(); } catch (e) {} };
              try { el.addEventListener('click', navGuard, { capture: true, once: true }); } catch (e) {}
            }
            el.dispatchEvent(new E(tp, { bubbles: true, cancelable: true, view: window,
                                        button: 0, buttons: tp === 'click' ? 1 : 0 }));
            if (navGuard) { try { el.removeEventListener('click', navGuard, true); } catch (e) {} }
          } catch (e) {}
        });
      };
      const check = function (n) {
        const el = popVisible();
        if (el) { resolve({ ok: true, el: el, tries: n }); return true; }
        return false;
      };
      if (check(0)) return;
      if (anchor) fire(anchor, ['mouseenter', 'mouseover', 'pointerenter']);
      setTimeout(function () {
        if (check(1)) return;
        if (logo) fire(logo, ['click']);
        setTimeout(function () { if (!check(2)) resolve({ ok: false, hadLogo: !!logo, tries: 2 }); }, 180);
      }, 160);
    });
  }
  function ensureChannelSprite(tries) {
    try {
      if (document.getElementById('ib-channel-sprite') ||
          document.querySelector('#channel-ai')) return true;
      const roots = wallRoots();
      for (let i = 0; i < roots.length; i++) {
        let sym = null;
        try { sym = roots[i].querySelector('#channel-ai'); } catch (e) { continue; }
        if (!sym) continue;
        const svg = sym.closest ? sym.closest('svg') : null;
        const html = svg && svg.outerHTML ? svg.outerHTML : null;
        if (!html || html.indexOf('channel-ai') < 0) continue;
        const holder = document.createElement('div');
        holder.id = 'ib-channel-sprite';
        holder.setAttribute('aria-hidden', 'true');
        holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
        holder.innerHTML = html;
        (document.body || document.documentElement).appendChild(holder);
        
        return true;
      }
    } catch (e) {}
/* 组件可能晚挂载，按递增间隔重试。 */
    const n = tries || 0;
    if (n < 8) {
      try { setTimeout(function () { ensureChannelSprite(n + 1); }, [80, 240, 560, 1200, 2000, 3000, 4000, 4000][n]); } catch (e) {}
    }
    return false;
  }
  

  const ZONE_LABELS = {
    'zh-CN': {
      ibMenu_about:'关于 Ibili',
      cinephile:'影视', showbiz:'娱乐', news:'资讯', foods:'美食', cars:'汽车',
      animals:'动物', painting:'绘画', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活记录', charitable_events:'公益'
    },
    'zh-HK': {
      ibMenu_about:'關於 Ibili',
      cinephile:'影視', showbiz:'娛樂', news:'資訊', foods:'美食', cars:'汽車',
      animals:'動物', painting:'繪畫', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活紀錄', charitable_events:'公益'
    },
    'zh-TW': {
      ibMenu_about:'關於 Ibili',
      cinephile:'影視', showbiz:'娛樂', news:'資訊', foods:'美食', cars:'汽車',
      animals:'動物', painting:'繪畫', gym:'健身', handmake:'手工',
      life_joy:'生活', life_experience:'生活紀錄', charitable_events:'公益'
    },
    'en': {
      ibMenu_about:'About Ibili',
      anime:'Anime', movies:'Movies', chinese_anime:'Chinese Anime',
      tv_shows:'TV Series', variety_shows:'Variety', documentary_films:'Documentary',
      animations:'Animation', gaming:'Games', kichiku:'Kichiku', music:'Music',
      dance:'Dance', cinephile:'Film & TV', showbiz:'Entertainment',
      knowledge:'Knowledge', technology:'Tech', news:'News', foods:'Food',
      shortplay:'Short Plays', cars:'Cars', fashion:'Fashion & Beauty',
      sports:'Sports', animals:'Animals', vlog:'VLOG', painting:'Painting',
      ai:'AI', home:'Home', outdoors:'Outdoors', gym:'Fitness',
      handmake:'Handcraft', travel:'Travel', rural:'Rural', parenting:'Parenting',
      health:'Health', emotion:'Emotion', life_joy:'Life & Joy',
      life_experience:'Life Stories', charitable_events:'Charity',
      articles:'Articles', live:'Live', activities:'Events',
      paid_courses:'Courses', community:'Community', music_plus:'New Music'
    }
  };
  function zoneName(c) {
    let L = '';
    try { L = (document.documentElement.getAttribute('data-ib-lang') || '').trim(); } catch (e) {}
    const m = ZONE_LABELS[L] ||
      (L.indexOf('zh') === 0 ? ZONE_LABELS['zh-CN'] : ZONE_LABELS['en']);
    const v = m && m[c[0]];
    return v || c[3] || c[0];
  }

function buildNativeLikePanel(panel) {
    try { ensureChannelSprite(0); } catch (e) {}
    let grid = panel.querySelector('.ibz-grid');
    if (!grid) return;
    grid.textContent = '';
    grid.className = 'ibz-grid ib-popover-inset';
    try { panel.classList.add('channels-pop', 'ib-popover'); } catch (e) {}
    for (let col = 0; col < 4; col++) {
      const ul = document.createElement('ul'); ul.className = 'link-list';
      const part = IB_CHANNELS.slice(col * 11, col * 11 + 11);
      part.forEach(function (c) {
        const li = document.createElement('li'); li.className = 'link-item';
        const a = document.createElement('a');
        a.className = 'ibz-item'; a.href = c[2];
        a.target = '_blank'; a.rel = 'noopener noreferrer';
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'svg-icon'); svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('xlink:href', c[1]); use.setAttribute('href', c[1]);
        svg.appendChild(use);
        const sp = document.createElement('span'); sp.textContent = zoneName(c);
        a.appendChild(svg); a.appendChild(sp);
        a.addEventListener('click', function () { closeZonePanel(); }, false);
        li.appendChild(a); ul.appendChild(li);
      });
      grid.appendChild(ul);
    }
  }
function openZonePanel() {
    if (LOGO_ZONE.pending) return;
    const __now = Date.now();
    if (__now - (LOGO_ZONE.lastPopAt || 0) < 400) return;
    LOGO_ZONE.lastPopAt = __now;
    LOGO_ZONE.pending = true;
    try {
      const rs = [document].concat(wallRoots().filter(function (r) { return r !== document; }));
      rs.forEach(function (r) {
        try {
          Array.prototype.forEach.call(
            r.querySelectorAll('.channels-pop, [data-key="channels"]'),
            function (el) { try { el.style.removeProperty('display'); } catch (e) {} });
        } catch (e) {}
      });
    } catch (e) {}
    tryIbChannelsPop().then(function (r) {
      LOGO_ZONE.pending = false;
      LOGO_ZONE.nativePop = !!r.ok;
      LOGO_ZONE.popTries = r.tries;
      try { window.__IB_ZONE_NATIVE__ = !!r.ok; } catch (e) {}
      if (r.ok) {
/* 原生 pop 已经弹出：我们自己的面板保持隐藏，什么都不画 */
        const p = logoPanel(); if (p) p.hidden = true;
        LOGO_ZONE.panelOpen = true;
        return;      /* 不自动收起 */
      }
      const panel = logoPanel(); if (!panel) return;
      buildNativeLikePanel(panel);
      panel.hidden = false;
      LOGO_ZONE.panelOpen = true;
      const btn = logoBtn();
      if (btn) {
        const r2 = btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
        placeLogoPanel(r2 ? r2.left : 14, r2 ? r2.bottom + 8 : 60);
      }
/* 不自动收起 */
    }).catch(function () { LOGO_ZONE.pending = false; });
  }
  function logoGoHome(forceReload) {
    LOGO_ZONE.dbls++;
    closeZonePanel();
    const now = Date.now();
    if (now - LOGO_ZONE.lastGoHomeAt < 220) return;   /* click2 + dblclick 去重 */
    LOGO_ZONE.lastGoHomeAt = now;
    const url = 'https://www.bilibili.com/';
    const isHome = /^\/(?:index\.html)?$/.test(location.pathname);
    if (isHome && !/[?&]page=/.test(location.search)) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
/* 首页滚动容器一并回顶。 */
      try {
        wallRoots().forEach(function (r) {
          let all = [];
          try { all = r.querySelectorAll('[data-overlayscrollbars-viewport], .os-viewport'); } catch (e) {}
          for (let i = 0; i < all.length; i++) { try { if (all[i].scrollTop) all[i].scrollTop = 0; } catch (e) {} }
        });
      } catch (e) {}
      if (forceReload) { try { LOGO_ZONE.reload(); } catch (e) {} }
      return;
    }
    try { LOGO_ZONE.nav(url); } catch (e) {}
  }
  function onLogoClick(e) {
    try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
    LOGO_ZONE.clicks++;
    if (LOGO_ZONE.clickTimer) { try { clearTimeout(LOGO_ZONE.clickTimer); } catch (err) {} LOGO_ZONE.clickTimer = 0; }
    if (LOGO_ZONE.panelOpen) return;
    openZonePanel();
  }
  function onLogoDblClick(e) {
    try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
    if (LOGO_ZONE.clickTimer) { try { clearTimeout(LOGO_ZONE.clickTimer); } catch (err) {} LOGO_ZONE.clickTimer = 0; }
    LOGO_ZONE.lastClick = 0;
    logoGoHome(true);          /* 双击 = 回首页 + 刷新 */
  }
  function teardownLogoZone() {
    const btn = logoBtn(), panel = logoPanel();
    try { if (btn && btn.remove) btn.remove(); } catch (e) {}
    try { if (panel && panel.remove) panel.remove(); } catch (e) {}
    LOGO_ZONE.installed = false;
    LOGO_ZONE.panelOpen = false;
  }
  function dedupeLogoNodes() {
    let removed = 0, kept = 0;
    const PNGSIG = IB_LOGO_PNG.slice(0, 64);
/* 跨 iframe 去重（动态页 iframe 里可能残留第二枚 ibili 按钮） */
    const roots = logoRoots();
    roots.forEach(function (root) {
      let list = [];
      try { list = Array.prototype.slice.call(root.querySelectorAll(
        '#ib-logo-btn, [data-ib-logo-instance], img[alt="Ibili"]')); } catch (e) { return; }
      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        if (!el || !el.isConnected) continue;
        try { if (el.closest && el.closest('#ib-zone-panel')) continue; } catch (e) {}
        const isBtn = el.id === 'ib-logo-btn' ||
                      el.getAttribute('data-ib-logo-instance') === 'main';
        const isOurImg = String(el.tagName).toLowerCase() === 'img' &&
                         String(el.getAttribute('src') || '').indexOf(PNGSIG) === 0;
        if (isBtn) {
          const isFrameDoc = (root !== document && root.nodeType === 9 &&
                              root.defaultView && root.defaultView !== window);
          if (isFrameDoc) { try { el.remove(); removed++; } catch (e) {} continue; }
/* 主文档 / 主 shadow 里的分区入口一律保留 */
          kept = 1; continue;
        }
        if (isOurImg) {
/* 图标本体：iframe 里的直接连父按钮一起摘；父 document 的保留 */
          const isFrameDoc2 = (root !== document && root.nodeType === 9 &&
                               root.defaultView && root.defaultView !== window);
          if (isFrameDoc2) {
            try { const host = el.closest && el.closest('button, [data-ib-logo-instance]');
                  if (host) host.remove(); } catch (e) {}
            try { el.remove(); removed++; } catch (e) {}
            continue;
          }
          try {
            const host = el.closest && el.closest('button, [data-ib-logo-instance]');
            if (host && host !== document.getElementById('ib-logo-btn')) {
              host.remove(); removed++;
            }
          } catch (e) {}
          continue;
        }
        /* 页面中的 Logo 直接移除。 */
        try {
          if ((el.getAttribute && el.getAttribute('data-ib-about-logo') === '1') ||
              (el.closest && el.closest('[data-ib-about-logo]'))) return;
        } catch (e) {}
        try { if (el.remove) { el.remove(); removed++; } } catch (e) {}
      }
    });
    try {
      roots.forEach(function (root) {
        let bs = []; try { bs = root.querySelectorAll('#ib-logo-btn'); } catch (e) { return; }
        Array.prototype.forEach.call(bs, function (b) {
          b.style.setProperty('transform','none','important');
          b.style.setProperty('will-change','auto','important');
          b.style.setProperty('backface-visibility','hidden','important');
        });
      });
    } catch (e) {}
    LOGO_ZONE.deduped = (LOGO_ZONE.deduped || 0) + removed;
    LOGO_ZONE.logoNodes = roots.reduce(function (n, r) {
      try { return n + r.querySelectorAll('#ib-logo-btn').length; } catch (e) { return n; }
    }, 0);
    return removed;
  }
  function zt(k, fb) {
    try {
      const f = window.__IB_ZONE_T__;
      if (f) { const v = f(k); if (v && v !== k) return v; }
    } catch (e) {}
    return fb;
  }
  function installLogoZone() {
    LOGO_ZONE.enabled = logoZoneEnabled();
    if (!LOGO_ZONE.enabled) {
      try { removeOtherLogos(); } catch (e) {}   /* 入口关了，原生小电视照样移除 */
      teardownLogoZone(); return LOGO_ZONE;
    }
    dedupeLogoNodes();
    addLogoCss();
    let btn = logoBtn();
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'ib-logo-btn'; btn.type = 'button';
      try { btn.setAttribute('data-ib-logo-instance', 'main'); } catch (e) {}
      btn.title = zt('ui_zone_btn_title', '悬停 / 单击展开分区 · 双击回首页并刷新');
      try { btn.setAttribute('aria-label', zt('ui_zone_btn_aria', 'Ibili 分区入口')); } catch (e) {}
      btn.style.cssText =
        'position:fixed;z-index:2147483600;margin:0;padding:0;border:0;background:transparent;' +
        'display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;' +
        '-webkit-tap-highlight-color:transparent;';
      const img = document.createElement('img');
      img.alt = 'Ibili';
      img.draggable = false;
      img.src = IB_LOGO_PNG;
/* 图标自身是真透明 PNG，按钮无壳无底，透明通道直接透出壁纸 */
      img.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;';
      btn.appendChild(img);
      (document.body || document.documentElement).appendChild(btn);
    }
    let panel = logoPanel();
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'ib-zone-panel';
      panel.hidden = true;
      panel.style.cssText =
        'position:fixed;z-index:2147483601;overflow:auto;padding:16px;pointer-events:auto;';
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;';
      const ttl = document.createElement('b');
      ttl.className = 'ibz-title';
      ttl.style.cssText = 'font-size:15px;font-weight:750;';
      ttl.textContent = zt('ui_zone_panel_title', '全部分区 · 点开直达');
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = '×';
      close.title = zt('ui_zone_collapse', '收起');
      close.className = 'ibz-close';
      close.style.cssText = 'border:0;background:transparent;font-size:20px;line-height:1;cursor:pointer;';
      close.addEventListener('click', function (e) {
        try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
        closeZonePanel();
      }, false);
      head.appendChild(ttl); head.appendChild(close);
      const grid = document.createElement('div');
      grid.className = 'ibz-grid';
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;';
      panel.appendChild(head); panel.appendChild(grid);
      (document.body || document.documentElement).appendChild(panel);
    }
    if (!btn.dataset.ibzBound) {
      btn.dataset.ibzBound = '1';
      btn.addEventListener('click', onLogoClick, false);
      btn.addEventListener('dblclick', onLogoDblClick, false);
      btn.addEventListener('mouseenter', function () {
        try { if (LOGO_ZONE.leaveTimer) { clearTimeout(LOGO_ZONE.leaveTimer); LOGO_ZONE.leaveTimer = 0; } } catch (e) {}
        if (LOGO_ZONE.panelOpen) return;
        try { openZonePanel(); } catch (e) {}
      }, false);
/* 鼠标移开不收起；由点击外部、Esc 或关闭按钮收起。 */
    }
    if (!LOGO_ZONE.docBound) {
      LOGO_ZONE.docBound = true;
      document.addEventListener('click', function (e) {
        if (!LOGO_ZONE.panelOpen) return;
        const p = logoPanel(), b = logoBtn();
        if (!p || !b) return;
        const t = e.target;
        if (p.contains(t) || b.contains(t)) return;
/* 原生 pop 内部也算「面板里」，点它不该闪没 */
        try {
          const pop = popVisible();
          if (pop && (pop === t || pop.contains(t))) return;
        } catch (err) {}
        try { closeZoneAll(); } catch (err) { closeZonePanel(); }
      }, true);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && LOGO_ZONE.panelOpen) { try { closeZoneAll(); } catch (err) { closeZonePanel(); } }
      }, false);
    }
    LOGO_ZONE.installed = true;
    positionLogoZone();
    return LOGO_ZONE;
  }

  const GEAR_STATE = { p: 0, hits: 0, topSearch: 0, dockFocus: 0,
    darkClicks: 0, darkFallback: 0, logoNodes: 0, scrolls: 0, last: null,
    themeSyncs: 0, switchForces: 0, switchesHidden: 0, theme: null,
    frameSyncs: 0, framesSeen: 0 };
  try { window.__IB_GEAR__ = GEAR_STATE; } catch (e) {}

  function ibSettings() {
    try {
      const z = window.__IB_SETTINGS__;
      if (z && z.value && typeof z.value === 'object') return z.value;
    } catch (e) {}
    return null;
  }
  function cookieTheme() {
    try {
/* www 与 .bilibili.com 可能同时存在两条 theme_style，
         String.match 拿第一条会读到旧值 → 主题判断翻来覆去。取最后一条。 */
      const parts = document.cookie.split(';');
      let last = null;
      for (let i = 0; i < parts.length; i++) {
        const m = parts[i].trim().match(/^theme_style=(dark|light)$/);
        if (m) last = m[1];
      }
      if (last) return last === 'dark';
    } catch (e) {}
    return null;
  }
  function readUserTheme() {
    try { if (typeof GM_getValue === 'function') {
      const v = GM_getValue('ib.themeOverride', '');
      if (v === 'dark' || v === 'light') return v; } } catch (e) {}
    try { const v = window.localStorage.getItem('ib.themeOverride');
      if (v === 'dark' || v === 'light') return v; } catch (e) {}
    return null;
  }
  function setUserTheme(w) {
    try { GEAR_STATE.userTheme = w; } catch (e) {}
    try { if (typeof GM_setValue === 'function') GM_setValue('ib.themeOverride', w); } catch (e) {}
    try { window.localStorage.setItem('ib.themeOverride', w); } catch (e) {}
  }
  try { GEAR_STATE.userTheme = readUserTheme(); } catch (e) {}
  function systemDark() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch (e) { return false; }
  }
  function currentDark() {
    const c = cookieTheme();
    if (c !== null) {
      const w = c ? 'dark' : 'light';
      try { if (GEAR_STATE.userTheme !== w) setUserTheme(w); } catch (e) {}
      return c;
    }
    try { const u = GEAR_STATE.userTheme;
          if (u === 'dark' || u === 'light') return u === 'dark'; } catch (e) {}
    try { const z = ibSettings();
          if (z && z.theme === 'dark') return true;
          if (z && z.theme === 'light') return false; } catch (e) {}
    try {
      const h = document.documentElement, b = document.getElementById('ib');
      if (h.classList.contains('dark')) return true;
      if (b && (b.classList.contains('dark') || b.hasAttribute('dark'))) return true;
      if (h.classList.contains('ib-dark')) return true;
      if (h.classList.contains('light') || (b && b.classList.contains('light'))) return false;
    } catch (e) {}
    return systemDark();
  }
/* 深色状态同步到 html，避免动态页背景不生效。 */
  function syncDarkMirror() {
    const dark = currentDark();
    let changed = false;
    try {
      const cl = document.documentElement.classList;
      const had = cl.contains('ib-dark');
      if (dark && !had) { cl.add('ib-dark'); changed = true; }
      else if (!dark && had) { cl.remove('ib-dark'); changed = true; }
    } catch (e) {}
    return changed;
  }

  function themeFrames() {
    const out = [];
    try {
      wallRoots(false).forEach(function (r) {
        let list = [];
        try { list = Array.prototype.slice.call(r.querySelectorAll('iframe')); } catch (e) { return; }
        list.forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); });
      });
    } catch (e) {}
    return out;
  }
  function framesDarkAligned(want) {
    const frames = themeFrames();
    GEAR_STATE.framesSeen = frames.length;
    for (let i = 0; i < frames.length; i++) {
      let d = null;
      try { d = frames[i].contentDocument; } catch (e) { continue; }  /* 跨域 */
      if (!d || !d.documentElement) continue;
      try {
        if (d.documentElement.classList.contains('dark') !== want) return false;
      } catch (e) {}
    }
    return true;
  }
  let __themeGuardStarted = false;
  function themeSourceGuard() {
    if (__themeGuardStarted) return;
    __themeGuardStarted = true;
    const read = function () {
      try { return currentDark() ? 'dark' : 'light'; } catch (e) { return null; }
    };
    const check = function () {
      const want = read(); if (!want) return;
      if (GEAR_STATE.theme !== want) {
        try { applyIbTheme(want === 'dark', 'guard', false); } catch (e) {}
        GEAR_STATE.guardSyncs = (GEAR_STATE.guardSyncs || 0) + 1;
      } else {
/* 即使主题没变，动态页 iframe 可能被重建过，补一次广播 */
        /*加签名缓存：帧状态未变时不再重复改 class，避免周期性无谓重绘。 */
        try {
          var _fs = themeFrames();
          var _sig = '';
          for (var _i = 0; _i < _fs.length; _i++) {
            try { var _d = _fs[_i].contentDocument; _sig += _d && _d.documentElement
              ? (_d.documentElement.classList.contains('dark') ? '1' : '0') : 'x'; } catch (e) { _sig += 'x'; }
          }
          _sig = want + '|' + _fs.length + '|' + _sig;
          if (GEAR_STATE.__frameSig !== _sig) {
            GEAR_STATE.__frameSig = _sig;
            if (_fs.length) broadcastToFrames(want === 'dark', want);
          }
        } catch (e) {}
      }
    };
    try { window.addEventListener('storage', check, false); } catch (e) {}
    try { window.addEventListener('IB_SETTINGS_UPDATE', check, false); } catch (e) {}
    /*700ms 主题广播会反复改 iframe 的 dark class，与 B 站自身主题切换对撞。 */
    try { setInterval(function () { if (document.hidden) return; check(); }, 2000); } catch (e) {}
    try { setTimeout(check, 600); } catch (e) {}
  }
  function broadcastToFrames(dark, want) {
    let n = 0;
    const frames = themeFrames();
    for (let i = 0; i < frames.length; i++) {
      let d = null, w = null;
      try { w = frames[i].contentWindow; d = frames[i].contentDocument; } catch (e) { continue; }
      if (!d || !d.documentElement) continue;
      try {
        const cl = d.documentElement.classList;
        if (dark) { cl.add('dark'); cl.add('bili_dark'); cl.add('ib-dark'); }
        else { cl.remove('dark'); cl.remove('bili_dark'); cl.remove('ib-dark'); }
        try { d.documentElement.style.colorScheme = dark ? 'dark' : 'light'; } catch (e) {}
        try { if (d.body) { if (dark) { d.body.classList.add('dark'); d.body.classList.add('bili_dark'); }
                             else { d.body.classList.remove('dark'); d.body.classList.remove('bili_dark'); } } } catch (e) {}
/* 动态页 / 站点原生页内部还读 theme_style cookie 判主题 */
        try { w.document.cookie = 'theme_style=' + want + '; path=/; domain=.bilibili.com; max-age=' + (3650*86400); } catch (e) {}
/* 站点原生页面常用 .bili-dark / #app[data-theme] 这类钩子，一并镜像 */
        try {
          const app = d.getElementById('app') || d.querySelector('#app, .bili-layout, body > div');
          if (app) { if (dark) app.setAttribute('data-ib-theme','dark');
                     else app.setAttribute('data-ib-theme','light'); }
        } catch (e) {}
      } catch (e) {}
      try { w.dispatchEvent(new CustomEvent('global.themeChange', { detail: want })); } catch (e) {}
      try { w.postMessage({ type: 'ibili:theme', detail: want }, '*'); } catch (e) {}
      try { w.postMessage({ type: 'iframeDarkModeChange', isDark: !!dark }, '*'); } catch (e) {}
      try {
        if (!w.__ibiliFramePmPatched) {
          const orig = w.postMessage && w.postMessage.bind(w);
          if (orig) {
            w.postMessage = function (data, targetOrigin, transfer) {
              try {
                if (data && data.type === 'iframeDarkModeChange') {
                  data = Object.assign({}, data, { isDark: currentDark() });
                }
              } catch (e) {}
              return orig(data, targetOrigin, transfer);
            };
            w.__ibiliFramePmPatched = true;
            GEAR_STATE.framePmPatched = (GEAR_STATE.framePmPatched || 0) + 1;
          }
        }
      } catch (e) {}
      n++;
    }
    GEAR_STATE.frameSyncs += n;
    return n;
  }

  function applyIbTheme(dark, why, writeSetting) {
    const want = dark ? 'dark' : 'light';
    if (writeSetting !== false) {
      try {
        const z = ibSettings();
        if (z && z.theme !== want) z.theme = want;
      } catch (e) {}
      try { setUserTheme(want); } catch (e) {}
    }
    try {
      const h = document.documentElement, b = document.getElementById('ib'), bd = document.body;
      [h, b, bd].forEach(function (el) {
        if (!el || !el.classList) return;
        if (dark) el.classList.add('dark'); else el.classList.remove('dark');
      });
    } catch (e) {}
    try {
      document.cookie = 'theme_style=' + want + '; path=/; domain=.bilibili.com; max-age=' + (3650 * 86400);
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('global.themeChange', { detail: want })); } catch (e) {}
    try { broadcastToFrames(dark, want); } catch (e) {}
    try { syncDarkMirror(); } catch (e) {}
    GEAR_STATE.themeSyncs++;
    GEAR_STATE.theme = want;
    GEAR_STATE.last = { at: Date.now(), why: why || 'theme', theme: want };
    return want;
  }
  function syncThemeGuard() {
    const z = ibSettings();
    const want = currentDark();
    GEAR_STATE.theme = want ? 'dark' : 'light';
    const h = document.documentElement;
    const bd = document.body;
    const b = document.getElementById('ib');
    const same = (h.classList.contains('dark') === want) &&
      (h.classList.contains('ib-dark') === want) &&
      (!bd || bd.classList.contains('dark') === want) &&
      (!b || b.classList.contains('dark') === want);
    const framesSame = framesDarkAligned(want);
    if (same && framesSame) return false;
    applyIbTheme(want, framesSame ? 'guard-sync' : 'guard-sync-frames', false);
    return true;
  }

  function gearScrollTop() {
    let st = 0;
    try { st = Math.max(st, Math.round(window.scrollY || window.pageYOffset || 0)); } catch (e) {}
    try {
      wallRoots(false).forEach(function (r) {
        let vps = [];
        try { vps = r.querySelectorAll('[data-overlayscrollbars-viewport], .os-viewport, [class*="viewport"]'); } catch (e) { return; }
        for (let i = 0; i < vps.length; i++) {
          try { if (vps[i].scrollTop > st) st = Math.round(vps[i].scrollTop); } catch (e) {}
        }
      });
    } catch (e) {}
    return st;
  }
  function gearHero() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('#search-wrap'); } catch (e) {}
        if (el && el.isConnected && el.getBoundingClientRect().width > 120) return el;
      }
    } catch (e) {}
    return null;
  }
  function measureTopBarH() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('[data-ib-topsearch="1"]'); } catch (e) {}
        if (el && el.isConnected) {
          const r = el.getBoundingClientRect();
          if (r.height > 10) return Math.round(r.bottom);
        }
      }
    } catch (e) {}
    return 76;
  }
  function syncScrollGear() {
    const st = gearScrollTop();
    const hero = gearHero();
    let p = 1;
    if (hero) {
      try {
        const r = hero.getBoundingClientRect();
        const h = Math.max(1, r.height || 46);
        p = Math.min(1, Math.max(0, (measureTopBarH() - r.top) / h));
      } catch (e) { p = 1; }
    }
    const val = String(Math.round(p * 1000) / 1000);
    try { document.documentElement.style.setProperty('--ib-gear-p', val); } catch (e) {}
    try {
      const host = document.getElementById('ib') || (ibRoot() && ibRoot().host);
      if (host && host.style) host.style.setProperty('--ib-gear-p', val);
    } catch (e) {}
    GEAR_STATE.p = Number(val);
    GEAR_STATE.hits++;
    GEAR_STATE.last = { at: Date.now(), st: st, p: GEAR_STATE.p, hero: !!hero };
    return GEAR_STATE.p;
  }
/* 顶栏搜索条按宽度打标，脚本自己的大搜索栏不处理。 */
  const TOPSEARCH_SEL = '#nav-searchform, .center-search__bar, .nav-search, ' +
    '[class*="center-search"], [class*="nav-search"], ' +
    '.top-bar-header__search, .top-bar-header__search-content, ' +
    '[data-top-bar-search], [data-top-bar-search-content], ' +
    '.search-wrap--top-bar';
  function markTopSearch() {
    let n = 0;
    try {
      wallRoots(false).forEach(function (root) {
        let list = [];
        try { list = Array.prototype.slice.call(root.querySelectorAll(TOPSEARCH_SEL)); } catch (e) { return; }
        for (let i = 0; i < list.length; i++) {
          const el = list[i];
          try {
            if (el.closest && el.closest('#search-wrap')) continue;
            if (el.parentElement && el.parentElement.closest &&
                el.parentElement.closest(TOPSEARCH_SEL)) continue;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') continue;
            const r = el.getBoundingClientRect();
            if (!r.width || r.width < 180 || r.height < 20 || r.top > 200) continue;
            if (el.getAttribute('data-ib-topsearch') !== '1') {
              el.setAttribute('data-ib-topsearch', '1');
            }
/* 顶栏别把「探出」的那一段裁掉 */
            try {
              if (el.parentElement &&
                  el.parentElement.getAttribute('data-ib-topsearch-wrap') !== '1') {
                el.parentElement.setAttribute('data-ib-topsearch-wrap', '1');
              }
            } catch (e) {}
            n++;
          } catch (e) {}
        }
      });
    } catch (e) {}
    GEAR_STATE.topSearch = n;
    try { countLogoNodes(); } catch (e) {}
    try { enforceDisabledSwitches(); } catch (e) {}
    return n;
  }
  let gearRaf = 0;
  function onGearScroll() {
    GEAR_STATE.scrolls++;
    if (gearRaf) return;
    const run = function () {
      gearRaf = 0;
      try { syncScrollGear(); } catch (e) {}
      try { markTopSearch(); } catch (e) {}
    };
    try {
      if (window.requestAnimationFrame) gearRaf = window.requestAnimationFrame(run);
      else gearRaf = setTimeout(run, 16);
    } catch (e) { gearRaf = 0; }
  }
  function bindGearScroll() {
    try { window.addEventListener('scroll', onGearScroll, true); } catch (e) {}
/* 自定义滚动事件不冒泡出 shadow。 */
    try { window.addEventListener('overlayScrollBarScroll', onGearScroll, true); } catch (e) {}
    try {
      wallRoots(true).forEach(function (r) {
        try { r.addEventListener('scroll', onGearScroll, true); } catch (e) {}
      });
    } catch (e) {}
  }

  function findIbBigInput() {
    try {
      const roots = wallRoots(false);
      for (let i = 0; i < roots.length; i++) {
        let el = null;
        try { el = roots[i].querySelector('#search-wrap input, .search-bar input[type="text"]'); } catch (e) {}
        if (el && el.isConnected) return el;
      }
    } catch (e) {}
    return null;
  }
  function focusIbBigInput(why) {
    const el = findIbBigInput();
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('search.bigInput'); return false; }
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
    try { el.click(); } catch (e) {}
    GEAR_STATE.dockFocus++;
    GEAR_STATE.last = { at: Date.now(), why: why || 'dock', focused: true };
    return true;
  }
  function scheduleDarkFallback() {
    const _now = Date.now();
    if (_now - (GEAR_STATE.lastThemeGestureAt || 0) < 420) return;
    GEAR_STATE.lastThemeGestureAt = _now;
    const before = currentDark();
    GEAR_STATE.darkClicks++;
/* 手势触发时锁定目标值，避免延迟回写覆盖。 */
    try { setUserTheme(before ? 'light' : 'dark'); } catch (e) {}
    try { GEAR_STATE.themeClicks = (GEAR_STATE.themeClicks || 0) + 1; } catch (e) {}
    try {
      setTimeout(function () {
/* 页面自行切换时只对齐状态，不重复取反。 */
        if (currentDark() !== before) { try { syncThemeGuard(); } catch (e) {} return; }
/* 页面未响应时按目标值广播一次。 */
        applyIbTheme(!before, 'dock-fallback');
        GEAR_STATE.darkFallback++;
      }, 260);
    } catch (e) {}
  }
/* 捕获阶段处理 Dock 快捷键，不阻止原有事件。 */
  function onDockGesture(e) {
    let path = [];
    try { path = e.composedPath ? e.composedPath() : [e.target]; } catch (_) { path = [e.target]; }
    let inDock = false, isSearch = false, isDark = false;
    for (let i = 0; i < path.length; i++) {
      const n = path[i];
      if (!n || n.nodeType !== 1) continue;
      let txt = '';
      try {
        txt = (String(n.className || '') + ' ' + String(n.id || '') + ' ' +
          String(n.getAttribute && n.getAttribute('icon') || '') + ' ' +
/* 主题切换按钮靠 data-layout-edit-target="dock-theme" /
             "sidebar-theme" 识别，旧正则只看 class/id/icon 永远漏掉。 */
          String(n.getAttribute && n.getAttribute('data-layout-edit-target') || '') + ' ' +
          String(n.getAttribute && n.getAttribute('aria-label') || '') + ' ' +
          String(n.getAttribute && n.getAttribute('title') || '')).toLowerCase();
      } catch (_) {}
      if (/dock|sidebar-content|ib-sidebar/.test(txt)) inDock = true;
      if (/search/.test(txt)) isSearch = true;
      if (/sunny|moon|sun-|light-dark|theme-mode|dock-theme|sidebar-theme|亮色|暗色|深色|light mode|dark mode|theme_mode/.test(txt)) isDark = true;
    }
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (inDock && isSearch) {
      focusIbBigInput('dock-search-sync');
      let tries = 0;
      try {
        const timer = setInterval(function () {
          tries++;
          if (focusIbBigInput('dock-search-deferred') || tries >= 10) clearInterval(timer);
        }, 60);
      } catch (e) {}
    }
    if (inDock && isDark) scheduleDarkFallback();
  }
  function installDockGestures() {
    try { document.addEventListener('click', onDockGesture, true); } catch (e) {}
    try { document.addEventListener('pointerup', onDockGesture, true); } catch (e) {}
  }
  const DISABLED_SWITCH_LABELS = [
    '使用早期版本顶栏', '使用舊版頂欄', 'Use the old top bar', 'Use Old Top Bar',
    '显示 Ibili/Bilibili 页面切换器', '顯示 Ibili/Bilibili 頁面切換器',
    'Show Ibili/Bilibili page switcher', 'Show Ibili/Bilibili Page Switcher'
  ];
  const DISABLED_SWITCH_KEYS = ['useOriginalBilibiliTopBar',
    'showIbOrBiliPageSwitcher', 'showIbOrBiliPageSwitcherOnMorePages'];
  function enforceDisabledSwitches() {
    try {
      const z = ibSettings();
      if (z) DISABLED_SWITCH_KEYS.forEach(function (k) {
        try { if (z[k] !== false) { z[k] = false; GEAR_STATE.switchForces++; } } catch (e) {}
      });
    } catch (e) {}
    let hidden = 0;
    const now = Date.now();
    try {
      const roots = wallRoots(false);
      let panels = [];
      roots.forEach(function (r) {
        let list = [];
        try { list = Array.prototype.slice.call(r.querySelectorAll(
          '[class*="settings-content"], [class*="settings-item-group"]')); } catch (e) { return; }
        panels = panels.concat(list);
      });
      const cached = GEAR_STATE._switchPanels || [];
      const changed = cached.length !== panels.length ||
        (!!panels.length && cached[0] !== panels[0]);
      GEAR_STATE._switchPanels = panels.slice(0, 8);
      if (!panels.length || (!changed && now - (GEAR_STATE._switchScanAt || 0) < 400)) return hidden;
      GEAR_STATE._switchScanAt = now;
      panels.forEach(function (panel) {
        let all = [];
        try { all = panel.querySelectorAll('span, div, p, label, b, h3, h4'); } catch (e) { return; }
        for (let i = 0; i < all.length; i++) {
          const el = all[i];
          if (el.childElementCount !== 0) continue;
          let txt = '';
          try { txt = String(el.textContent || '').trim(); } catch (e) { continue; }
          if (DISABLED_SWITCH_LABELS.indexOf(txt) < 0) continue;
/* 向上找第一个含开关控件的行容器 */
          let cur = el, row = null;
          for (let k = 0; k < 6 && cur; k++) {
            try {
              if (cur.querySelector && cur.querySelector(
                'input, [role="switch"], button, [class*="switch"]')) { row = cur; break; }
            } catch (e) {}
            cur = cur.parentElement;
          }
          const target = row || el.parentElement || el;
          try {
            if (target.getAttribute('data-ib-hidden-switch') !== '1') {
              target.setAttribute('data-ib-hidden-switch', '1');
              hidden++;
            }
          } catch (e) {}
        }
      });
    } catch (e) {}
    GEAR_STATE.switchesHidden += hidden;
    return hidden;
  }

  function countLogoNodes() {
    let n = 0;
    try {
      wallRoots(false).forEach(function (r) {
        try { n += r.querySelectorAll('#ib-logo-btn, img[alt="Ibili"], [data-ib-logo-instance]').length; } catch (e) {}
      });
    } catch (e) {}
    GEAR_STATE.logoNodes = n;
    return n;
  }

  try {
    bindGearScroll();
    installDockGestures();
    syncThemeGuard();
    syncDarkMirror();
    syncScrollGear();
    markTopSearch();
    enforceDisabledSwitches();
    countLogoNodes();
  } catch (e) {}

  const ROUTE_HEAL = { runs: 0, normalized: 0, reloads: 0, last: null };
  
  function healHistoryRoute(reason) {
    ROUTE_HEAL.runs++;
    ROUTE_HEAL.last = { reason: reason, href: location.href, at: Date.now() };
    try {
      if (/^https?:\/\/(?:www\.)?bilibili\.com\/index\.html/i.test(location.href)) {
        const u = new URL(location.href);
        history.replaceState(history.state, '', '/' + u.search + u.hash);
        ROUTE_HEAL.normalized++;
      }
    } catch (e) {}
    try { injectViewportPatch(); } catch (e) {}
    try { syncHomeWallpaperToRoot(); } catch (e) {}
    try { ensureInjected(true); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
/* 只派发自定义事件，由相关逻辑自行对齐。 */
    try { window.dispatchEvent(new CustomEvent('ibili:route-heal', { detail: ROUTE_HEAL.last })); } catch (e) {}
    try {
      const allowReload = (reason === 'popstate' || reason === 'bfcache');
      const isHome = /^https?:\/\/(?:www\.)?bilibili\.com\/(?:index\.html)?(?:\?|$)/i.test(location.href);
      if (allowReload && isHome && !sessionStorage.getItem('ib.routeReloaded')) {
        setTimeout(function () {
          try {
            if (document.querySelector('#ib')) return;   /* 晚挂载成功就不重载 */
            if (document.readyState !== 'complete') return;
            sessionStorage.setItem('ib.routeReloaded', '1');
            setTimeout(function () { try { sessionStorage.removeItem('ib.routeReloaded'); } catch (e) {} }, 10000);
            ROUTE_HEAL.reloads++;
            setTimeout(function () { try { location.reload(); } catch (e) {} }, 120);
          } catch (e) {}
        }, 1400);
      }
    } catch (e) {}
    return Object.assign({}, ROUTE_HEAL.last, { runs: ROUTE_HEAL.runs,
      normalized: ROUTE_HEAL.normalized, reloads: ROUTE_HEAL.reloads });
  }
  try {
    window.addEventListener('popstate', function () { healHistoryRoute('popstate'); });
    window.addEventListener('pageshow', function (e) { healHistoryRoute(e && e.persisted ? 'bfcache' : 'pageshow'); });
  } catch (e) {}

  function syncHomeWallpaperToRoot() {
    const de = document.documentElement;
    if (!de) return { applied: false, singleLayer: true, cleaned: 0, reason: 'no-root' };
    let cleaned = 0;
    try {
      ['background-image', 'background-size', 'background-position',
       'background-repeat', 'background-attachment', 'background-color',
       'min-height'].forEach(k => {
        if (de.style.getPropertyValue(k)) { de.style.removeProperty(k); cleaned++; }
      });
      if (de.hasAttribute('data-ib-rootwall')) {
        de.removeAttribute('data-ib-rootwall'); cleaned++;
      }
    } catch (e) {}
    return { applied: false, singleLayer: true, cleaned: cleaned, reason: 'single-layer' };
  }

/* ── 存储 ── */
  const GM_GET = typeof GM_getValue === 'function' ? GM_getValue : null;
  const GM_SET = typeof GM_setValue === 'function' ? GM_setValue : null;
  const PREFIX = 'ib.';;(function(){try{var O='ib.',N='ib.',L=window.localStorage;if(L)for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(O)===0){var n=N+k.slice(O.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k))}}if(typeof GM_listValues==='function'&&typeof GM_getValue==='function'&&typeof GM_setValue==='function'){var a=GM_listValues();if(Array.isArray(a))a.forEach(function(k){if(String(k).indexOf(O)===0){var n=N+String(k).slice(O.length);if(GM_getValue(n,undefined)===undefined)GM_setValue(n,GM_getValue(k,undefined))}})}}catch(e){}})();

  function sget(key, fallback) {
    try {
      if (GM_GET) {
        const v = GM_GET(PREFIX + key, undefined);
        if (v !== undefined && v !== null) return v;
      }
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function sset(key, value) {
    try {
      if (GM_SET) { GM_SET(PREFIX + key, value); return; }
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {}
  }

/* ── 语言与 i18n ── */
  const LANGS = [
    { id: "zh-CN", name: "简体中文", hello: "你好", ib: "cmn-CN", seg: "zh-hans", url: "zh-Hans", bili: true },
    { id: "zh-HK", name: "繁體中文（香港）", hello: "你好", ib: "cmn-TW", seg: "zh-hant", url: "zh-Hant", bili: true },
    { id: "zh-TW", name: "繁體中文（台灣）", hello: "你好", ib: "cmn-TW", seg: "zh-hant", url: "zh-Hant", bili: true },
    { id: "en", name: "English", hello: "Hello", ib: "en", seg: "en", url: "en", bili: true },
    { id: "ja", name: "日本語", hello: "こんにちは", ib: "en", seg: "ja", url: "ja", bili: true },
    { id: "ko", name: "한국어", hello: "안녕하세요", ib: "en", seg: "", url: "", bili: false },
    { id: "es", name: "Español", hello: "Hola", ib: "en", seg: "es", url: "es", bili: true },
    { id: "th", name: "ไทย", hello: "สวัสดี", ib: "en", seg: "th", url: "th", bili: true },
    { id: "vi", name: "Tiếng Việt", hello: "Xin chào", ib: "en", seg: "vi", url: "vi", bili: true },
    { id: "id", name: "Bahasa Indonesia", hello: "Halo", ib: "en", seg: "id", url: "id", bili: true },
    { id: "ru", name: "Русский", hello: "Привет", ib: "en", seg: "ru", url: "ru", bili: true }
  ];
  const LANG_IDS = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
  const LANG_BY_ID = {};
  LANGS.forEach((l) => { LANG_BY_ID[l.id] = l; });

  function detectLang() {
    const nav = String(navigator.language || 'zh-CN').toLowerCase();
    if (/^zh/.test(nav)) {
      if (/hant|tw|hk|mo/i.test(nav)) return /hk|mo/i.test(nav) ? 'zh-HK' : 'zh-TW';
      return 'zh-CN';
    }
    if (/^ja/.test(nav)) return 'ja';
    if (/^ko/.test(nav)) return 'ko';
    if (/^ru/.test(nav)) return 'ru';
    if (/^es/.test(nav)) return 'es';
    if (/^th/.test(nav)) return 'th';
    if (/^vi/.test(nav)) return 'vi';
    if (/^id|^in/.test(nav)) return 'id';
    return 'en';
  }

  let lang = (function () {
    const saved = sget('lang', '');
    if (saved && LANG_BY_ID[saved]) return saved;
    if (saved) { try { sset('lang', 'en'); } catch (e) {} return 'en'; }
    return detectLang();
  })(); try { window.__IB_I18N_BOOT__ && window.__IB_I18N_BOOT__(lang); } catch (e) {}

  const IB_TEXT_EXTRA = window.__IB_REG__("IB_TEXT_EXTRA", {"zh-CN":{"ui_lang_default":"默认","ui_reset_confirm":"按 Ibili 默认设定还原全部选项（含界面语言回到简体中文）？","ui_reset_ok":"已还原 Ibili 默认设定 · 语言 → 简体中文"},"en":{"ui_lang_default":"Default","ui_reset_confirm":"Reset all Ibili options to defaults (interface language back to Simplified Chinese)?","ui_reset_ok":"Ibili defaults restored · Language → Simplified Chinese"}}, "dict");

  const IB_TEXT_SPM = window.__IB_REG__("IB_TEXT_SPM", {"zh-CN":{"ui_spm_group":"搜索页模式","ui_spm_title":"首页使用搜索页模式","ui_spm_desc":"开启后首页变成大搜索栏；下方 LOGO、聚焦暗化/模糊、聚焦人物、背景图片全部生效","ui_spm_fixed":"将搜索页模式的壁纸固定","ui_spm_note":"总开关原本藏在「页面 → 首页 → 搜索页模式」，这里同步一份；与搜索页共用配置","ui_spm_on":"已开启首页搜索页模式 · 首页将显示大搜索栏","ui_spm_off":"已关闭首页搜索页模式 · 回到推荐首页"},"en":{"ui_spm_group":"Search Page Mode","ui_spm_title":"Use search page mode on homepage","ui_spm_desc":"Turn the homepage into a big search bar; the LOGO, focus dim/blur, character and wallpaper settings below all apply","ui_spm_fixed":"Fix the search page mode wallpaper","ui_spm_note":"The master switch normally lives in Pages → Home → Search Page Mode; mirrored here. Shares settings with the search page","ui_spm_on":"Search page mode on · homepage now shows the big search bar","ui_spm_off":"Search page mode off · back to the recommendation feed"}}, "dict");
  Object.keys(IB_TEXT_SPM).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_SPM[L]);
  });
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_title="设置内容没能加载";
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_desc="这一页的某个设置项读取失败了，其它项不受影响。点下面的按钮重试，或复制错误信息反馈。";
  IB_TEXT_SPM["zh-CN"].ui_render_fallback_retry="重试加载";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_title="設定內容沒能載入";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_desc="這一頁的某個設定項讀取失敗了，其它項不受影響。點下面的按鈕重試，或複製錯誤訊息回報。";
  IB_TEXT_SPM["zh-TW"].ui_render_fallback_retry="重試載入";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_title="設定內容載唔到";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_desc="呢頁有個設定項讀取失敗，其它項唔受影響。撳下面個掣重試，或者複製錯誤訊息回報。";
  IB_TEXT_SPM["zh-HK"].ui_render_fallback_retry="重試載入";
  IB_TEXT_SPM["en"].ui_render_fallback_title="Settings failed to load";
  IB_TEXT_SPM["en"].ui_render_fallback_desc="One item on this page could not be read; the others are unaffected. Retry below, or copy the error to report it.";
  IB_TEXT_SPM["en"].ui_render_fallback_retry="Retry";
  IB_TEXT_SPM["ja"].ui_render_fallback_title="設定を読み込めませんでした";
  IB_TEXT_SPM["ja"].ui_render_fallback_desc="このページの一部の項目が読み取れませんでした。他の項目は影響を受けません。下のボタンで再試行するか、エラーをコピーして報告してください。";
  IB_TEXT_SPM["ja"].ui_render_fallback_retry="再読み込み";
  IB_TEXT_SPM["ru"].ui_render_fallback_title="Настройки не загрузились";
  IB_TEXT_SPM["ru"].ui_render_fallback_desc="Один пункт на этой странице не удалось прочитать; остальные не затронуты. Нажмите «Повторить» или скопируйте ошибку для отчёта.";
  IB_TEXT_SPM["ru"].ui_render_fallback_retry="Повторить";
  IB_TEXT_SPM["es"].ui_render_fallback_title="No se pudieron cargar los ajustes";
  IB_TEXT_SPM["es"].ui_render_fallback_desc="Un elemento de esta página no se pudo leer; los demás no se ven afectados. Reintenta abajo o copia el error para informarlo.";
  IB_TEXT_SPM["es"].ui_render_fallback_retry="Reintentar";
  Object.keys(IB_TEXT_SPM).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_SPM[L]);
  });


  (function () {
    var Z = window.__IB_REG__("Z", {}, "table"), ids = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
    ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
      if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
      Object.keys(Z).forEach(function (k) { IB_TEXT_EXTRA[L][k] = Z[k]; });
    });
  })();
  const IB_TEXT_MENU = window.__IB_REG__("IB_TEXT_MENU", {"zh-CN":{"ibMenu_focus":"专注模式","sec_focus":"专注模式与屏蔽","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","ibMenu_top_general":"通用","ibMenu_top_playback":"播放","ibMenu_top_speed":"倍速","ibMenu_top_pages":"页面","ibMenu_top_looks":"外观","ibMenu_top_interact":"交互","ibMenu_top_keys":"快捷键","ibMenu_top_gesture":"手势","ibMenu_top_content":"内容","ibMenu_top_shield":"屏蔽","ibMenu_top_search":"搜索","ibMenu_top_tools":"工具","ibMenu_top_data":"数据","ibMenu_top_about":"关于","ibMenu_lang":"语言","ibMenu_theme":"主题","ibMenu_start":"起播","ibMenu_fill":"画面填充","ibMenu_player":"播放器增强","ibMenu_rates":"倍速档位","ibMenu_rmem":"记忆倍速","ibMenu_home":"首页","ibMenu_moment":"动态页","ibMenu_spage":"搜索页","ibMenu_look":"外观设置","ibMenu_topbar":"顶栏","ibMenu_dock":"Dock","ibMenu_inter":"页面交互","ibMenu_touch":"触屏体验","ibMenu_keys":"键位","ibMenu_gest":"长按","ibMenu_gtune":"参数","ibMenu_gtools":"工具","ibMenu_feed":"推荐过滤","ibMenu_ui":"界面交互","ibMenu_zones":"屏蔽分区","ibMenu_ups":"屏蔽 UP 主","ibMenu_search":"浮层搜索","ibMenu_spm":"搜索页模式","ibMenu_danmaku":"弹幕","ibMenu_media":"素材","ibMenu_reset":"恢复默认","ibMenu_about":"关于 Ibili","ibMenu_credit":"许可与致谢","ibMenu_section":"Ibili 设置","ibMenu_expand":"展开侧栏","ibMenu_collapse":"收起侧栏","ibMenu_official_title":"B 站官方快捷键（只读）","ibMenu_official_desc":"以下由 B 站播放器提供，不可在 Ibili 中修改；与上方 Ibili 快捷键彼此独立。","ibMenu_zone_title":"分区导航","ibMenu_zone_tip":"点一下进分区 · 双击图标回首页","ibMenu_welcome_badge":"Ibili · 4.0","ibMenu_welcome_sub":"整站美化 · 九种语言 · 深色模式","ibMenu_donate_badge":"支持 Ibili","ibMenu_cantonese_hidden":"已移除粤语选项（Ibili 使用九语体系）","ibMenu_theme_hint":"主题会同步到动态页与原版页面","ibMenu_vip":"大会员","ibMenu_top_engineer":"工程","ibMenu_eng":"工程自检"},"en":{"ibMenu_focus":"Focus Mode","sec_focus":"Focus Mode & Blocking","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","ibMenu_top_general":"General","ibMenu_top_playback":"Playback","ibMenu_top_speed":"Speed","ibMenu_top_pages":"Pages","ibMenu_top_looks":"Appearance","ibMenu_top_interact":"Interaction","ibMenu_top_keys":"Shortcuts","ibMenu_top_gesture":"Gestures","ibMenu_top_content":"Content","ibMenu_top_shield":"Blocking","ibMenu_top_search":"Search","ibMenu_top_tools":"Tools","ibMenu_top_data":"Data","ibMenu_top_about":"About","ibMenu_lang":"Language","ibMenu_theme":"Theme","ibMenu_start":"Auto Play","ibMenu_fill":"Frame Fill","ibMenu_player":"Player Enhance","ibMenu_rates":"Speed Steps","ibMenu_rmem":"Remember Speed","ibMenu_home":"Home","ibMenu_moment":"Moments","ibMenu_spage":"Search Page","ibMenu_look":"Appearance","ibMenu_topbar":"Top Bar","ibMenu_dock":"Dock","ibMenu_inter":"Page Interaction","ibMenu_touch":"Touch Feel","ibMenu_keys":"Key Bindings","ibMenu_gest":"Long Press","ibMenu_gtune":"Tuning","ibMenu_gtools":"Helpers","ibMenu_feed":"Feed Filter","ibMenu_ui":"UI Behavior","ibMenu_zones":"Blocked Zones","ibMenu_ups":"Blocked Uploaders","ibMenu_search":"Overlay Search","ibMenu_spm":"Search Page Mode","ibMenu_danmaku":"Danmaku","ibMenu_media":"Media","ibMenu_reset":"Reset Defaults","ibMenu_about":"About Ibili","ibMenu_credit":"License & Credits","ibMenu_section":"Ibili Settings","ibMenu_expand":"Expand sidebar","ibMenu_collapse":"Collapse sidebar","ibMenu_official_title":"Bilibili built-in keys (read-only)","ibMenu_official_desc":"Provided by Bilibili player; independent from the Ibili keys above.","ibMenu_zone_title":"Channels","ibMenu_zone_tip":"Tap a channel · double-tap the logo to go home","ibMenu_welcome_badge":"Ibili · 4.0","ibMenu_welcome_sub":"Redesigned Bilibili · 11 languages · Dark mode","ibMenu_donate_badge":"Support Ibili","ibMenu_cantonese_hidden":"Cantonese option removed (Ibili uses 11 languages)","ibMenu_theme_hint":"Theme syncs to Moments and original pages","ibMenu_vip":"VIP","ibMenu_top_engineer":"Engineer","ibMenu_eng":"Diagnostics"}}, "dict");

  (function () {
    var IA = window.__IB_REG__("IA", {}, "table"), FORCE = window.__IB_REG__("FORCE", {}, "table"), EX = window.__IB_REG__("EX", {}, "table"), ids = ["zh-CN","zh-HK","zh-TW","en","ja","ko","es","th","vi","id","ru"];
    function apply(dict, table, force) {
      ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
        var d = dict[L]; if (!d) return;
        Object.keys(table).forEach(function (k) {
          var en = dict.en ? dict.en[k] : null;
          if (force || en == null || d[k] == null || d[k] === en || d[k] === k) d[k] = table[k];
        });
      });
    }
/* 印尼语表按显式优先级写入，避免本地词被英文占位判定跳过。 */
    apply(IB_TEXT_MENU, IA, true);
    apply(IB_TEXT_MENU, FORCE, true);
    apply(IB_TEXT_EXTRA, EX, false);
/* 文案取值统一收敛到 IB_TEXT_EXTRA，保证各表优先级一致。 */
    ids.forEach(function (L, i) { if (L !== ((typeof lang !== "undefined" && lang) || "en")) return;
      if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
      [IA, FORCE, EX].forEach(function (tb) {
        Object.keys(tb).forEach(function (k) { IB_TEXT_EXTRA[L][k] = tb[k]; });
      });
    });
    try {
      window.__IB_MENU_ITEMS_AUDIT__ = Object.keys(IA).length +
        Object.keys(FORCE).length + Object.keys(EX).length;
    } catch (e) {}
  })();

  Object.keys(IB_TEXT_MENU).forEach(function (L) {
    if (LANG_IDS.indexOf(L) < 0) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    Object.assign(IB_TEXT_EXTRA[L], IB_TEXT_MENU[L]);
  });
  function t(key) {
    const sl = ((typeof IB_SECTION_LABELS_85 !== 'undefined' &&
                 (IB_SECTION_LABELS_85[lang] || IB_SECTION_LABELS_85.en)) || {})[key];
    if (sl != null) return sl;
    const eh = (IB_TEXT_EXTRA[lang] || {})[key];
    const ex = eh != null ? eh : (IB_TEXT_EXTRA['en'] || {})[key];
    if (ex != null) return ex;
    const dict = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN[lang]) || {};
    const fb = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN['en']) || {};
    const dv = dict[key];
    const v = dv != null ? dv : fb[key];
    return v == null ? key : v;
  }
  try { window.__IB_ZONE_T__ = t; } catch (e) {}
  function refreshZoneTexts() {
    try {
      const setIfChanged = function (el, prop, attr, key) {
        const v = t(key);
        if (attr) { if (el.getAttribute(attr) !== v) el.setAttribute(attr, v); }
        else if (el[prop] !== v) el[prop] = v;
      };
      const btn = document.getElementById('ib-logo-btn');
      if (btn) {
        setIfChanged(btn, 'title', null, 'ui_zone_btn_title');
        setIfChanged(btn, null, 'aria-label', 'ui_zone_btn_aria');
      }
      Array.prototype.forEach.call(document.querySelectorAll('.ibz-title'), function (n) {
        setIfChanged(n, 'textContent', null, 'ui_zone_panel_title');
      });
      Array.prototype.forEach.call(document.querySelectorAll('.ibz-close'), function (n) {
        setIfChanged(n, 'title', null, 'ui_zone_collapse');
      });
      try { window.__IB_ZONE_REFRESHED__ = (window.__IB_ZONE_REFRESHED__ || 0) + 1; } catch (e) {}
    } catch (e) {}
  }
  function tIn(id, key) {
    const dict = (window.IB_TEXT_MAIN && window.IB_TEXT_MAIN[id]) || {};
    const v = dict[key];
    return v == null ? t(key) : v;
  }

/* ── 与站点联动 ── */
// 站点设置引用，按语言映射。
  function applyHostLang(id) {
/* html lang 按语言表统一设置。 */
    try { document.documentElement.lang = id; } catch (e) {}
    try { document.documentElement.setAttribute('data-ib-lang', id); } catch (e) {}
  }

// 哔哩哔哩网页版的语言 = URL 语言段（/ja/video/BV… 这种）。规则来自
// bilibili 前端脚本：支持 en/th/vi/id/ja/zh-hant/zh-hans/ar/pt/es/tr/ru/ms。
// （/en/ /ja/ /zh-Hant/，会按浏览器语言把 / 导过去），左上角还有
// 「普通版/国际版」转换键；/video/ /list/ 则是最稳定按语言段渲染的路径。
// 「视频播放页能切、首页不行」的脚本侧原因。
  const BILI_SEGS = new Set(['en', 'th', 'vi', 'id', 'ja', 'zh-hant', 'zh-hans', 'ar', 'pt', 'es', 'tr', 'ru', 'ms']);
  const AUTO_TRANSLATE = new Set(['en', 'ja', 'es', 'pt', 'id', 'th', 'ar', 'vi', 'tr', 'ru', 'ms']);

  const URL_SEG_NAV = false;
  function biliPrefOn() {
    const v = sget('biliSeg', undefined);
    return v === undefined ? true : v !== false;
  }

  function biliRedirectFor(href, seg) {
    try {
      const u = new URL(href);
      if (!/^(www\.)?bilibili\.com$/.test(u.hostname)) return null;
      if (!seg) return null;
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      const cur = m && BILI_SEGS.has(String(m[1]).toLowerCase()) ? String(m[1]).toLowerCase() : '';
      const rest = cur ? u.pathname.slice(cur.length + 1) : u.pathname;
      const isVideo = /^\/(video|list)\//.test(rest);
      const isHome = /^\/(?:index\.html)?$/.test(rest);
      if (!isVideo && !isHome) return null;
      if (cur === seg) return null;
// 简体中文是哔哩哔哩的默认语言：本来没语言段就别多此一举跳一次
      if (!cur && seg === 'zh-hans') return null;
      return '/' + seg + (isHome ? '/' : rest) + u.search + u.hash;
    } catch (e) { return null; }
  }

  function syncIbLanguage(id) {
    const m = LANG_BY_ID[id] || LANG_BY_ID.en;
    try { const z = ibSettings();
      if (z && z.language !== m.ib) z.language = m.ib; } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('IB_SETTINGS_UPDATE', { detail: { language: m.ib } })); } catch (e) {}
    try { window.__IB_LOCALE__ = m.ib; } catch (e) {}
  }
  function biliSegFor(id) {
    const m = LANG_BY_ID[id] || LANG_BY_ID.en;
    return (m.bili && m.seg) ? m.seg : 'en';
  }
  
  
  function syncBiliLocale(id, opts) {
    const meta = LANG_BY_ID[id] || LANG_BY_ID.en;
    try {
      if (!/bilibili\.com$/.test(location.hostname)) return;
      if (!biliPrefOn()) return;
      const supported = !!(meta.bili && meta.seg);
      const seg = supported ? meta.seg : 'en';
      const tv = AUTO_TRANSLATE.has(seg) ? '1' : '0';
      const jar = [['always_translate', tv], ['bili_lang', seg], ['lang', seg],
                   ['intl_locale', seg], ['bilibili_lang', seg], ['i18n_locale', seg]];
      jar.forEach((kv) => {
        try { document.cookie = kv[0] + '=' + kv[1] + '; path=/; domain=.bilibili.com; max-age=31536000'; } catch (e) {}
        try { document.cookie = kv[0] + '=' + kv[1] + '; path=/; max-age=31536000'; } catch (e) {}
      });
      try { window.localStorage.setItem('bili_lang', seg); window.localStorage.setItem('bilibili_lang', seg); } catch (e) {}
      if (document.documentElement.getAttribute('data-ib-bili-locale') !== seg)
        document.documentElement.setAttribute('data-ib-bili-locale', seg);
      try { document.documentElement.lang = seg; } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('global.localeChange', { detail: seg })); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('bili:languageChange', { detail: seg })); } catch (e) {}
      try { window.__IB_BILI_LOCALE__ = { id: id, seg: seg, supported: supported,
              urlSeg: supported ? meta.url : 'en', ib: meta.ib }; } catch (e) {}
      if (typeof window.__IB_ON_BILI_LOCALE__ === 'function') {
        window.__IB_ON_BILI_LOCALE__({ id: id, seg: seg, supported: supported, target: null });
      }
    } catch (e) {}
  }
  function syncHostLanguage(id) {
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
  }
  function spmSettings() {
    try {
      const st = window.__IB_SETTINGS__;
      if (!st) return null;
/* 支持三种取值形态。 */
      const v = st.value;
      if (v && typeof v === 'object') return v;
      if (typeof st === 'object') return st;
      return null;
    } catch (e) { return null; }
  }
  function spmWrite(key, val) {
    const st = spmSettings();
    if (!st) return false;
    try { st[key] = !!val; } catch (e) { return false; }
/* Safari 下可能延迟落盘，显式补写一次。 */
    try {
      const raw = ((window.localStorage.getItem('ib:local:settings')) || window.localStorage.getItem('settings'));
      if (raw) {
        const o = JSON.parse(raw);
        o[key] = !!val;
        window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(o));
      }
    } catch (e) {}
    return true;
  }
  function spmToggle(key, titleOn, titleOff) {
    try {
      const lab = h('label', 'ib-sw');
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      let st = null;
      try { st = spmSettings(); } catch (e) {}
      let on = false;
      try { on = !!(st && st[key]); } catch (e) {}
      inp.checked = on;
      inp.setAttribute('data-spm-key', key);
      inp.addEventListener('change', () => {
        try {
          const ok = spmWrite(key, inp.checked);
          if (!ok) { inp.checked = !inp.checked; return; }
          try { window.__IB_SUITE__ && window.__IB_SUITE__.toast(inp.checked ? t(titleOn) : t(titleOff)); } catch (e2) {}
        } catch (e) {}
      });
      lab.appendChild(inp);
      lab.appendChild(h('i'));
      return lab;
    } catch (e) {
      UI.lastRenderErr = 'spmToggle: ' + (e && e.message || e);
      return h('span', 'ib-sw ib-sw-broken');
    }
  }
  function injectSearchPageMode() {
    if (window.__IB_SETTINGS_INTERNAL__) return null;
    const win = findWin();
    const scope = win ? settingsContent(win) : null;
    if (!scope) return null;
    let main = null;
    try { main = nativeMain(scope); } catch (e) {}
    if (!main) {
      try {
        const list = scope.querySelectorAll('main');
        for (let i = 0; i < list.length; i++) {
          if (!list[i].closest('.ib-host') && !list[i].classList.contains('ib-searchmode-main')) {
            main = list[i]; break;
          }
        }
      } catch (e) {}
    }
    if (!main) return null;
    const groups = main.querySelectorAll('.b-settings-item-group');
/* Logo 组为搜索页独有，匹配时放宽写法差异。 */
    let target = null;
    const RE = /(^|\s)(LOGO|Logo|ロゴ|標誌|标志|ЛОГО|ЛОГОТИП)(\s|$)/i;
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].closest('.ib-host') || groups[i].hasAttribute('data-ib-searchmode')) continue;
      const p = groups[i].querySelector('p');
      const tx = p ? (p.textContent || '').trim() : '';
      if (RE.test(tx) || /搜[尋索]欄|搜索栏|Search Bar|検索バー|Barra de b/i.test(tx)) { target = groups[i]; break; }
    }
    if (!target) return null;
/* 幂等：已存在则只同步开关状态与文案，值没变一个字节都不写 */
    const existing = scope.querySelector('[data-ib-searchmode]');
    if (existing) {
      const st = spmSettings();
      Array.prototype.forEach.call(existing.querySelectorAll('input[data-spm-key]'), inp => {
        let v = false;
        try { v = !!(st && st[inp.getAttribute('data-spm-key')]); } catch (e) {}
        if (inp.checked !== v) inp.checked = v;
      });
      const ttl = existing.querySelector('[data-spm-title]');
      const tv = t('ui_spm_title');
      if (ttl && ttl.textContent !== tv) ttl.textContent = tv;
      const dsc = existing.querySelector('[data-spm-desc]');
      const dv = t('ui_spm_desc');
      if (dsc && dsc.textContent !== dv) dsc.textContent = dv;
      const fx = existing.querySelector('[data-spm-fixed]');
      const fv = t('ui_spm_fixed');
      if (fx && fx.textContent !== fv) fx.textContent = fv;
      const nt = existing.querySelector('[data-spm-note]');
      const nv = t('ui_spm_note');
      if (nt && nt.textContent !== nv) nt.textContent = nv;
      const gt = existing.querySelector('[data-spm-group]');
      const gv = t('ui_spm_group');
      if (gt && gt.textContent !== gv) gt.textContent = gv;
      return existing;
    }
    const g = h('div', 'b-settings-item-group ib-searchmode-group');
    g.setAttribute('data-ib-searchmode', '1');
    const p = h('p', '', t('ui_spm_group'));
    p.setAttribute('data-spm-group', '1');
    g.appendChild(p);
    const card = h('main', 'ib-searchmode-main');
    const r1 = h('div', 'b-settings-item ib-searchmode-item');
    const left1 = h('div', 'left-content');
    const ttl = h('div', '', t('ui_spm_title')); ttl.setAttribute('data-spm-title', '1');
    const dsc = h('div', 'ib-searchmode-desc', t('ui_spm_desc')); dsc.setAttribute('data-spm-desc', '1');
    left1.appendChild(ttl); left1.appendChild(dsc);
    const right1 = h('div', 'right-content');
    right1.appendChild(spmToggle('useSearchPageModeOnHomePage', 'ui_spm_on', 'ui_spm_off'));
    r1.appendChild(left1); r1.appendChild(right1);
    const r2 = h('div', 'b-settings-item ib-searchmode-item');
    const left2 = h('div', 'left-content');
    const fx = h('div', '', t('ui_spm_fixed')); fx.setAttribute('data-spm-fixed', '1');
    left2.appendChild(fx);
    const right2 = h('div', 'right-content');
    right2.appendChild(spmToggle('searchPageModeWallpaperFixed', 'ui_spm_on', 'ui_spm_off'));
    r2.appendChild(left2); r2.appendChild(right2);
    const note = h('div', 'ib-searchmode-note', t('ui_spm_note'));
    note.setAttribute('data-spm-note', '1');
    card.appendChild(r1); card.appendChild(r2); card.appendChild(note);
    g.appendChild(card);
    try { target.insertAdjacentElement('beforebegin', g); }
    catch (e) { (target.parentElement || main).insertBefore(g, target); }
    return g;
  }

  function injectLanguageChips() {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const win = findWin();
    const scope = win || ibRoot() || document;
    const groups = scope.querySelectorAll('.b-settings-item-group');
    let target = null;
    for (let i = 0; i < groups.length; i++) {
      const p = groups[i].querySelector('p');
      if (p && /语言和字体|語言和字體|語言同字體|语言|語言|Language|言語|Langue|Idioma|Язык|언어|ภาษา|Ngôn ngữ|Bahasa/i.test((p.textContent || ''))) { target = groups[i]; break; }
    }
    if (!target) return;
/* 只留一套语言选择：站点自带那一行收起来，自动同步全部由脚本完成 */
    try { hideNativeLangRow(target); } catch (e) {}
    const existing = scope.querySelector('[data-ib-lang-chips]') ||
      (target.parentElement && target.parentElement.querySelector('[data-ib-lang-chips]'));
    if (existing) {
/* 语言切换后刷新文案 + 选中态：chips 常驻 DOM，不能只靠重建 */
      const tt = existing.querySelector('[data-ib-lang-title]');
      const ttv = t('ui_ib_lang_title');
      if (tt && tt.textContent !== ttv) tt.textContent = ttv;
      const dd = existing.querySelector('[data-ib-lang-desc]');
      const ddv = t('ui_ib_lang_desc');
      if (dd && dd.textContent !== ddv) dd.textContent = ddv;
      const btns = existing.querySelectorAll('button[data-lang-id]');
      for (let i = 0; i < btns.length; i++) {
        const id = btns[i].getAttribute('data-lang-id');
        const on = id === '__default__' ? (lang === BASE_LANG) : (id === lang);
        if (btns[i].classList.contains('ib-on') !== on) btns[i].classList.toggle('ib-on', on);
      }
      const db = existing.querySelector('[data-lang-id="__default__"]');
      const dv = t('ui_lang_default') + ' · ' + LANGS[0].name;
      if (db && db.textContent !== dv) db.textContent = dv;
      const sl = existing.querySelector('[data-ib-lang-seg-lab]');
      const slv = t('item_biliSeg') + ' · ' + t('item_biliSeg_desc');
      if (sl && sl.textContent !== slv) sl.textContent = slv;
      return;
    }
    const item = h('div', 'b-settings-item ib-lang-item');
    item.setAttribute('data-ib-lang-chips', '1');
    const wrap = h('div', 'ib-lang-item-row');
    const left = h('div', 'ib-lang-item-left');
    const tt = h('div', '', t('ui_ib_lang_title'));
    tt.setAttribute('data-ib-lang-title', '1');
    left.appendChild(tt);
    const desc = h('div', '', t('ui_ib_lang_desc'));
    desc.setAttribute('data-ib-lang-desc', '1');
    left.appendChild(desc);
    const grid = h('div', 'ib-langg');
    const defBtn = h('button', 'ib-langb ib-langdef' + (lang === BASE_LANG ? ' ib-on' : ''),
      t('ui_lang_default') + ' · ' + LANGS[0].name);
    defBtn.type = 'button';
    defBtn.setAttribute('data-lang-id', '__default__');
    defBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      setLanguage(BASE_LANG, { toast: false, autoReload: true });
      try { renderPanel(); } catch (e) {}
    });
    grid.appendChild(defBtn);
    LANGS.forEach(l => {
      const b = h('button', 'ib-langb' + (l.id === lang ? ' ib-on' : ''), l.name);
      b.type = 'button';
      b.setAttribute('data-lang-id', l.id);
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        setLanguage(l.id, { toast: false, autoReload: true });   /* 选完自动整页刷新 + 窗口恢复 */
        try { renderPanel(); } catch (e) {}
      });
      grid.appendChild(b);
    });
    wrap.appendChild(left); wrap.appendChild(grid);
    item.appendChild(wrap);
/* 默认关闭；开启后切换站点语言段，Dock 可能不显示。 */
    const segRow = h('div', 'ib-lang-seg');
    segRow.setAttribute('data-ib-lang-seg', '1');
    const segLab = h('div', 'ib-lang-seg-lab', t('item_biliSeg') + ' · ' + t('item_biliSeg_desc'));
    segLab.setAttribute('data-ib-lang-seg-lab', '1');
    segRow.appendChild(segLab);
    try { segRow.appendChild(prefSwitch('biliSeg', true)); } catch (e) {}  /* 语义已改为「只同步偏好，不改 URL」 */
    item.appendChild(segRow);
    try { target.insertAdjacentElement('afterend', item); }
    catch (e) { (target.parentElement || target).appendChild(item); }
  }

/* 站点自带那行「界面语言 / Language」收起，只保留一套语言选择。
     Vue 重渲染会重建 DOM，所以每次 injectLanguageChips 调用都重新打标记。 */
  function normText(x) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); }
  function nativeMap() {
    const N = window.IB_TEXT_NATIVE;
    if (!N) return null;
    return N[lang] || N.en || null;
  }

  const UGC_SKIP = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],[data-ib-native-html],'
    + '.ib-host,.ib-scope,.ib-welcome,.bili-video-card__info--tit,'
    + '.bili-video-card__info--author,.bili-video-card__stats,.bili-cover-card__stats,'
    + '[class*="comment"],[class*="reply-content"],[class*="danmaku"],[class*="dm-"],'
    + '[class*="video-title"],[class*="desc"],[class*="intro"],textarea,input,script,style,noscript';
  const TOAST_SEL = '.ib-float-toast,[class*="ib-float-hud"],[class*="ib-panel-hud"],[data-ib-toast],[data-ib-hud]';
  let __bpRoots = [], __bpRootsAt = 0;
  function i18nRoots() {
    const now = Date.now();
    if (__bpRoots.length && now - __bpRootsAt < 2500) return __bpRoots;
    const out = [document];
    try {
      document.querySelectorAll('*').forEach((el) => { if (el.shadowRoot) out.push(el.shadowRoot); });
    } catch (e) {}
    try {
      document.querySelectorAll('iframe').forEach((f) => {
        try { if (f.contentDocument) out.push(f.contentDocument); } catch (e) {}
      });
    } catch (e) {}
    __bpRoots = out; __bpRootsAt = now;
    return out;
  }
  function siteT(cn) {
    const m = (window.IB_SITE_UI && window.IB_SITE_UI[lang]) || null;
    return (m && m[cn]) || (nativeMap() && nativeMap()[cn]) || cn;
  }
  function phraseMap() { return (window.IB_TOAST_PHRASES && window.IB_TOAST_PHRASES[lang]) || null; }
  let __bpPhraseKeys = null;
  function phraseKeys() {
    if (__bpPhraseKeys) return __bpPhraseKeys;
    __bpPhraseKeys = (window.IB_SITE_PHRASE_KEYS || []).slice().sort((a, b) => b.length - a.length);
    return __bpPhraseKeys;
  }
  function replacePhrases(raw, pm, keys) {
    if (!raw || !pm) return raw;
    let out = raw;
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (out.indexOf(k) === -1) continue;
      const v = pm[k];
      if (!v || v === k) continue;
      out = out.split(k).join(v);
    }
    return out;
  }
/* 单个 root 的文本 / 属性遍历。返回改动数。 */
  function walkRoot(root, map, pm, keys) {
    let n = 0;
    const skip = UGC_SKIP;
    const isSkipped = (p) => !p || (p.closest && p.closest(skip));
    const isUgc = (p) => !!(p && p.closest && p.closest(UGC_SKIP));
    let walker;
    try { walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false); } catch (e) { return 0; }
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i], p = node.parentElement;
      if (!p || isSkipped(p)) continue;
      const raw = node.nodeValue;
      if (!raw) continue;
      const key = normText(raw);
      if (!key) continue;
      const src = node.__bpI18nSrc || key;
      let next = raw;
      let hit = false;
      if (Object.prototype.hasOwnProperty.call(map, src) && map[src] !== key) {
        const lead = (raw.match(/^\s*/) || [''])[0];
        const trail = (raw.match(/\s*$/) || [''])[0];
        next = lead + map[src] + trail; hit = true;
      } else if (!isUgc(p) && p.closest && p.closest(TOAST_SEL)) {
/* 提示文案每次从中文原文生成。 */
        const base = node.__bpI18nSrc || raw;
        next = replacePhrases(base, pm, keys); hit = true;
        if (!node.__bpI18nSrc) node.__bpI18nSrc = base;
      }
      if (hit) {
        if (!node.__bpI18nSrc) node.__bpI18nSrc = src;
        if (next !== node.nodeValue) { node.nodeValue = next; n++; }
      }
    }
/* 属性文案 */
    try {
      const attrs = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[placeholder]') : [];
      for (let i = 0; i < attrs.length; i++) {
        const el = attrs[i];
        if (el.closest && el.closest(skip)) continue;
        ['title', 'aria-label', 'placeholder'].forEach((a) => {
          const v = el.getAttribute(a);
          if (!v) return;
          const k = normText(v);
          const asrc = el.getAttribute('data-ib-i18n-src-' + a) || k;
          if (!Object.prototype.hasOwnProperty.call(map, asrc) || map[asrc] === k) return;
          try {
            el.setAttribute(a, map[asrc]);
            if (!el.hasAttribute('data-ib-i18n-src-' + a)) el.setAttribute('data-ib-i18n-src-' + a, asrc);
            n++;
          } catch (e) {}
        });
      }
    } catch (e) {}
    return n;
  }
  function applyGlobalI18n() {
    const map = nativeMap();
    if (!map) return 0;
    const pm = phraseMap(), keys = phraseKeys();
    const roots = i18nRoots();
    let n = 0;
    for (let i = 0; i < roots.length; i++) {
      try { n += walkRoot(roots[i], map, pm, keys); } catch (e) {}
    }
    return n;
  }
  let __bpGlobalTimer = null;
/* 只翻译脚本自己注入的界面文案。 */
  function applyGlobalI18n() { return 0; }
  function scheduleGlobalI18n() {
    if (__bpGlobalTimer) return;
    __bpGlobalTimer = setTimeout(() => {
      __bpGlobalTimer = null;
      try { applyAllI18n(); } catch (e) {}
    }, 60);
  }

  let __bpLongKeys = null;
  function nativeLongKeys(map) {
    if (__bpLongKeys && __bpLongKeys.__src === map) return __bpLongKeys;
    const idx = {};
    Object.keys(map).forEach((k) => {
      if (k.length < 8 || !/[\u3400-\u9fff]/.test(k)) return;
      const c = k.charAt(0);
      (idx[c] || (idx[c] = [])).push(k);
    });
    Object.keys(idx).forEach((c) => idx[c].sort((a, b) => b.length - a.length));
    const chars = Object.keys(idx);
    __bpLongKeys = { __src: map, idx: idx, chars: chars };
    return __bpLongKeys;
  }
  function nativeReplaceRaw(raw, map, longKeys) {
    if (!raw) return { text: raw, hit: false };
    const norm = normText(raw);
    if (!norm) return { text: raw, hit: false };
/* 1) 精确匹配，保留首尾空白。 */
    if (Object.prototype.hasOwnProperty.call(map, norm) && map[norm] !== norm) {
      const lead = (raw.match(/^\s*/) || [''])[0];
      const trail = (raw.match(/\s*$/) || [''])[0];
      return { text: lead + map[norm] + trail, hit: true };
    }
/* 2) 长说明子串命中：处理文本节点里带前后缀 / 中间多余空格的情况 */
    for (let ci = 0; ci < longKeys.chars.length; ci++) {
      const c = longKeys.chars[ci];
      if (norm.indexOf(c) === -1) continue;
      const group = longKeys.idx[c];
      for (let i = 0; i < group.length; i++) {
        const k = group[i];
        if (norm.indexOf(k) === -1) continue;
        const v = map[k];
        if (!v || v === k) continue;
        return { text: raw.split(k).join(v), hit: true };
      }
    }
    return { text: raw, hit: false };
  }
  function applyNativeI18n() {
    if (window.__IB_SETTINGS_INTERNAL__) return 0;
    const win = findWin();
    const map = nativeMap();
    if (!win || !map) return 0;
    const skip = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],[data-ib-native-html],.ib-host,.ib-scope,.ib-welcome';
    const longKeys = nativeLongKeys(map);
    const htmlMap = (window.IB_NATIVE_HTML && window.IB_NATIVE_HTML[lang]) || null;
    let n = 0;
    try {
      if (htmlMap) {
        const all = win.querySelectorAll('div,span,p,li,label');
        for (let i = 0; i < all.length; i++) {
          const el = all[i];
          if (el.closest && el.closest(skip)) continue;
          const key = normText(el.innerHTML);
          if (!Object.prototype.hasOwnProperty.call(htmlMap, key)) continue;
          const val = htmlMap[key];
          if (val && val !== el.innerHTML) {
            try { el.innerHTML = val; el.setAttribute('data-ib-native-html', '1'); n++; } catch (e) {}
          }
        }
      }
      const nodes = [];
      const walker = document.createTreeWalker(win, NodeFilter.SHOW_TEXT, null, false);
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const p = node.parentElement;
        if (!p || (p.closest && p.closest(skip))) continue;
        const r = nativeReplaceRaw(node.nodeValue, map, longKeys);
        if (r.hit && r.text !== node.nodeValue) { node.nodeValue = r.text; n++; }
      }
      const els = win.querySelectorAll('div,span,p,li,a,label,button,h1,h2,h3,h4,td,th');
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (el.closest && el.closest(skip)) continue;
        let onlyText = true; const tn = [];
        for (let c = el.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3) tn.push(c);
          else if (c.nodeType === 1) { onlyText = false; break; }
        }
        if (!onlyText || tn.length < 2) continue;
        const joined = tn.map(x => x.nodeValue).join('');
        const r = nativeReplaceRaw(joined, map, longKeys);
        if (!r.hit || r.text === joined) continue;
        tn[0].nodeValue = r.text;
        for (let j = 1; j < tn.length; j++) tn[j].nodeValue = '';
        n++;
      }
/* 属性文案：title / aria-label / placeholder */
      const attrs = win.querySelectorAll('[title],[aria-label],[placeholder]');
      for (let i = 0; i < attrs.length; i++) {
        const el = attrs[i];
        if (el.closest && el.closest(skip)) continue;
        ['title', 'aria-label', 'placeholder'].forEach((a) => {
          const v = el.getAttribute(a);
          if (!v) return;
          const r = nativeReplaceRaw(v, map, longKeys);
          if (r.hit && r.text !== v) { try { el.setAttribute(a, r.text); n++; } catch (e) {} }
        });
      }
    } catch (e) {}
    return n;
  }

  window.__IB_I18N_AUDIT__ = function (opts) {
    const o = opts || {};
    const map = nativeMap() || {};
    const meta = window.IB_NATIVE_META || {};
    const out = { lang: lang, meta: meta, covered: 0, uncovered: [], biliMain: [], layers: {} };
    const skip = '[data-ib-lang-chips],[data-ib-section],[data-ib-cat],.ib-host,.ib-scope,.ib-welcome,script,style';
    const limit = o.limit || 200;
/* 品牌 / 技术名词在各语言里都保持原样，不算「漏网」 */
    const KEEP = /^(?:Ibili|BiliBili|Bili|Bilibili|Dock|CSS|VLOG|LOGO|Esc|MID|BV|AV|URL|QR|access key|HTML|APP|PR|Safari|Apple Developer|Shanggu|jQuery|GitHub)$/i;
    const scan = (root, layer) => {
      let w;
      try { w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false); } catch (e) { return; }
      const seen = {};
      while (w.nextNode()) {
        const node = w.currentNode, p = node.parentElement;
        if (!p || (p.closest && p.closest(skip))) continue;
        const v = normText(node.nodeValue);
        if (!v || v.length > 160 || seen[v]) continue;
        seen[v] = 1;
/* 全连接表：任意语言的任意写法都是 key，命中即「已覆盖 / 已是目标语言」 */
        if (Object.prototype.hasOwnProperty.call(map, v) || KEEP.test(v)) { out.covered++; continue; }
        const rec = { layer: layer, text: v.slice(0, 120), tag: p.tagName.toLowerCase() };
        if (layer === 'ib-shadow') {
          if (out.uncovered.length < limit) out.uncovered.push(rec);
        } else {
          if (out.biliMain.length < limit) out.biliMain.push(rec);
        }
        out.layers[layer] = (out.layers[layer] || 0) + 1;
      }
    };
    const roots = i18nRoots();
    roots.forEach((rt) => {
      const layer = rt === document ? 'bili-main' : (rt.host ? 'shadow:' + (rt.host.id || rt.host.tagName) : 'shadow');
      scan(rt, layer);
    });
    out.roots = roots.length;
    out.ugcExcluded = true;
    out.siteUi = (window.IB_NATIVE_META || {}).siteUi || 0;
    out.toastPhrases = (window.IB_NATIVE_META || {}).toastPhrases || 0;
    out.hint = 'uncovered = 全页可见文本里仍未命中 11 语字典的条目（UGC/品牌/调试串除外）；roots = 已遍历的 DOM 根数';
    return out;
  };

  function hideNativeLangRow(group) {
    const main = group.querySelector('main') || group;
    const items = main.querySelectorAll('.b-settings-item');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.hasAttribute('data-ib-lang-chips')) continue;
      const left = it.querySelector('.left-content') || it;
      const txt = (left.textContent || '').trim();
      if (/界面语言|介面語言|語言|语言|Language|Langue|Idioma|Язык|言語/i.test(txt)) {
        if (!it.hasAttribute('data-ib-lang-native-hidden')) it.setAttribute('data-ib-lang-native-hidden', '1');
        return;
      }
    }
  }

  let langReloadTimer = null;
/* 多语言统一刷新入口。 */
  function applyAllI18n() {
    try { refreshZoneTexts(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[0]', e); }
    try { renderPanel(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[1]', e); }
    try { refreshSettingsChrome(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[2]', e); }
    try { injectLanguageChips(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[3]', e); }
    try { refreshWelcomeText(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[4]', e); }
    try { refreshUpdateUI(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[5]', e); }
    try { applyNativeI18n(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[6]', e); }
    try {
      const w = findWin(), ul = w && findMenuList(w);
      if (ul) { renderUnifiedIA(w, ul); }
      renderIABar(); syncIAActive();
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[7]', e); }
    try { window.__IB_I18N_APPLIES__ = (window.__IB_I18N_APPLIES__ || 0) + 1; } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.applyAll[8]', e); }
/* 诊断数据经统一接口传值。 */
    try {
      window.__IB_I18N_DIAG__ = {
        count: LANGS.length, ids: LANG_IDS.slice(), lang: String(lang || ''),
        localeLangs: Object.keys(window.IB_TEXT_MAIN || {}).length,
        iaLangs: Object.keys(IB_TEXT_MENU).length,
        extraLangs: Object.keys(IB_TEXT_EXTRA).length,
        vrLangs: Object.keys(IB_TEXT_UPDATE).length,
        untranslated: (function () {
          var r = {}, D = window.IB_TEXT_MAIN || {}, en = D.en || {};
          var keep = { app:1, about_author:1, about_alipay:1, cat_danmaku:1 };
          Object.keys(D).forEach(function (L) {
            if (L === 'en') { r[L] = 0; return; }
            var d = D[L] || {}, n = 0;
            Object.keys(en).forEach(function (k) {
              if (!keep[k] && d[k] === en[k]) n++;
            });
            r[L] = n;
          });
          return r;
        })(),
        spmKeys: (function () {
          var r = {};
          Object.keys(IB_TEXT_EXTRA).forEach(function (L) {
            r[L] = Object.keys(IB_TEXT_EXTRA[L] || {}).length;
          });
          return r;
        })(),
        aliasLangs: window.__IB_IA_ALIAS_LANGS__ || 0,
        i18nFilled: (window.__IB_I18N_P1M__ || {}).filled || 0,
        secKeys: (window.__IB_I18N_P1M__ || {}).secKeys || 0,
        toastStatic: Object.keys((window.IB_TEXT_TOAST || {}).en || {}).length,
        toastPrefix: Object.keys((window.IB_TOAST_PREFIX || {}).en || {}).length,
        nativeLangs: Object.keys(window.IB_TEXT_NATIVE || {}).length,
        nativeFallback: !!(window.IB_TEXT_NATIVE && !window.IB_TEXT_NATIVE[String(lang || '')]),
        zoneRefreshed: window.__IB_ZONE_REFRESHED__ || 0,
        iaFixed: window.__IB_MENU_ITEMS_AUDIT__ || 0,
        metaLangs: 11
      };
    } catch (e) {}
  } try { window.__IB_APPLY_ALL_I18N__ = applyAllI18n; } catch (e) {}
  function setLanguage(id, opts) {
    const o = opts || {};
    if (!LANG_BY_ID[id]) id = 'en';
    const changed = lang !== id;
    lang = id;
    sset('lang', id);
    /*运行时切语言必须重新引导 11 语包：旧版只在启动 probeLang()
       boot 一次，切换后 9 语字典仍是空对象，t()/nativeMap 全回退英文。
       APPLIED/PENDING 门控保证来回切换不会重复拉包。 */
    try { if (window.__IB_I18N_BOOT__) window.__IB_I18N_BOOT__(id); } catch (e) {}
    /* 双写 ibx.lang：兼容旧引导器（只读 ibx.lang）与下次启动。 */
    try { if (typeof GM_SET !== 'undefined' && GM_SET) GM_SET('ibx.lang', id); } catch (e) {}
    try { window.localStorage.setItem('ibx.lang', JSON.stringify(id)); } catch (e) {}
    applyHostLang(id);
    if (o.syncBili !== false) syncBiliLocale(id, o);
    try { syncIbLanguage(id); } catch (e) {}
    try { applyAllI18n(); } catch (e) {}
    try { scheduleGlobalI18n(); } catch (e) {}
    if (o.toast !== false && changed && window.__IB_SUITE__ && window.__IB_SUITE__.toast) {
      try { window.__IB_SUITE__.toast(t('ui_language_title') + ' · ' + (LANG_BY_ID[id] || {}).name); } catch (e) {}
    }
    if (o.autoReload) {
      try { window.sessionStorage.setItem('ib.reopenLang', id); } catch (e) {}
      const target = URL_SEG_NAV ? biliRedirectFor(location.href, (LANG_BY_ID[id] || LANG_BY_ID.en).seg) : null;
/* 连点多个语言时只刷新最后一次，不排一串 reload */
      if (langReloadTimer) clearTimeout(langReloadTimer);
      langReloadTimer = setTimeout(() => {
        langReloadTimer = null;
        if (typeof window.__IB_ON_LANG_RELOAD__ === 'function') {
          try { window.__IB_ON_LANG_RELOAD__({ id: id, target: target }); } catch (e) {}
          return;
        }
        if (target) { try { location.replace(target); return; } catch (e) {} }
        if (o.autoReload) { try { location.reload(); } catch (e) {} }
      }, 220);
    }
  }

/* 刷新后再同步一次。 */
  try { syncIbLanguage(lang); } catch (e) {}
  try { syncBiliLocale(lang, {}); } catch (e) {}
  function alignBiliUrl() {
    return null;
  }

  function urlSegHealTarget(href, bodyText, title) {
    try {
      const u = new URL(href);
      if (!/^(www\.)?bilibili\.com$/.test(u.hostname)) return null;
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      if (!m || !BILI_SEGS.has(String(m[1]).toLowerCase())) return null;
      const t = String(bodyText || '') + ' ' + String(title || '');
      if (!/你要找的页面不见了|肥肠抱歉|页面不见了|页面不存在|页面走丢了|404|Page not found|Not Found|お探しのページ|ページが見つかり|Страница не найдена|Página no encontrada|Page introuvable/.test(t)) return null;
      const seg = m[1];
      const rest = u.pathname.slice(seg.length + 1) || '/';
      return (rest.charAt(0) === '/' ? rest : '/' + rest) + u.search + u.hash;
    } catch (e) { return null; }
  }
  function healUrlSeg404() {
    try {
      const raw = window.sessionStorage.getItem('ib.urlSegHealed');
      if (raw) {
        const at = Number(raw) || 0;
        if (at && Date.now() - at < 60000) return null;
        window.sessionStorage.removeItem('ib.urlSegHealed');
      }
      const txt = (document.body && (document.body.innerText || document.body.textContent)) || '';
      const dest = urlSegHealTarget(location.href, txt, document.title);
      if (!dest) return null;
      window.sessionStorage.setItem('ib.urlSegHealed', String(Date.now()));
      return dest;
    } catch (e) { return null; }
  }

/* ── 配置中心 ── */
  function IB() { return window.__IB_SUITE__ || null; }
  function readCfg() {
    const api = IB();
    if (api && api.cfg) { try { return api.cfg(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.readCfg', e); } }
    try {
      const raw = GM_GET ? GM_GET('ibx.cfg', null) : window.localStorage.getItem('ibx.cfg');
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function getVal(key) {
    const api = IB();
    if (api && api.get) { try { return api.get(key); } catch (e) {} }
    return readCfg()[key];
  }
  function setVal(key, value) {
    const api = IB();
    if (api && api.set) { try { return api.set(key, value); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.setVal', e); } }
// 接口尚未就绪（页面刚开）：直接写持久化，下一次 boot 生效
    try {
      const cfg = readCfg();
      cfg[key] = value;
      const json = JSON.stringify(cfg);
      if (GM_SET) GM_SET('ibx.cfg', json); else window.localStorage.setItem('ibx.cfg', json);
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('settings.persist', e); }
    return value;
  }
  function exec(id, payload) {
    const api = IB();
    if (!api || !api.exec) return false;
    try { return api.exec(id, payload); } catch (e) { return false; }
  }
  function call(name, a, b) {
    const api = IB();
    if (!api || typeof api[name] !== 'function') return false;
    try { return api[name](a, b); } catch (e) { return false; }
  }
  function waitBridge(cb, tries) {
    let n = 0;
    const max = tries || 60;
    (function tick() {
      if (IB() && IB().cfg) { cb(); return; }
      if (++n > max) { cb(); return; }
      setTimeout(tick, 100);
    })();
  }

/* ── 样式表 ── */
  const CSS = `
  .ib-scope, .ib-scope * { box-sizing: border-box; -webkit-user-select: text !important; user-select: text !important; }
  .ib-scope { font-family: -apple-system, "SF Pro Text", "PingFang SC", "Shanghai", "Noto Sans CJK", sans-serif;
    color: var(--ib-text-1, #18191c); font-size: 14px; line-height: 1.5; }

  /* 语言选择（首次启动） */
  .ib-welcome { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 0;
    background:var(--ib-bg);
    color: #fff; opacity: 0; transition: opacity .7s ease; }
  .ib-welcome.ib-in { opacity: 1; }
  .ib-welcome.ib-out { opacity: 0; pointer-events: none; }
  .ib-wel-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
  .ib-wel-hello { font-size: clamp(46px, 9vw, 120px); font-weight: 700; letter-spacing: -.02em;
    opacity: 0; transform: translateY(14px) scale(.96); filter: blur(6px); transition: all .55s cubic-bezier(.22,.8,.2,1); }
  .ib-wel-hello.ib-show { opacity: 1; transform: none; filter: none; }
  .ib-wel-hello.ib-panel-hide { opacity: 0; transform: translateY(-16px) scale(1.04); filter: blur(8px); }
  .ib-wel-panel { width: min(720px, 90vw); max-height: 78vh; display: flex; flex-direction: column; gap: 18px;
    opacity: 0; transform: translateY(20px); transition: all .6s cubic-bezier(.22,.8,.2,1); pointer-events: none; }
  .ib-wel-panel.ib-show { opacity: 1; transform: none; pointer-events: auto; }
  .ib-wel-head { text-align: center; }
  .ib-wel-title { font-size: 22px; font-weight: 600; letter-spacing: .01em; }
  .ib-wel-sub { margin-top: 6px; font-size: 13px; opacity: .62; }
  .ib-wel-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 8px;
    overflow: auto; padding: 4px; }
  .ib-langcard { display: flex; flex-direction: column; gap: 2px; padding: 14px 16px; border-radius: 14px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); cursor: pointer;
    transition: all .22s ease; text-align: left; color: #fff; }
  .ib-langcard:hover { background:var(--ib-fill-2); }
  .ib-langcard.ib-sel { background: var(--ib-theme-color-20); color: var(--ib-theme-color); border-color: var(--ib-theme-color);
    box-shadow: var(--ib-shadow-3); }
  .ib-langcard .n { font-size: 15px; font-weight: 600; }
  .ib-langcard .h { font-size: 12px; opacity: .5; }
  .ib-langcard.ib-sel .h { opacity: .55; }
  .ib-wel-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 6px; }
  .ib-wel-hint { font-size: 12px; opacity: .45; line-height: 1.5; }
  .ib-wel-go { appearance: none; border: 0; border-radius: 999px; padding: 12px 30px; font-size: 15px; font-weight: 600;
    background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer; transition: all .2s ease; }
  .ib-wel-go[disabled] { opacity: .32; cursor: default; }
  .ib-wel-go:not([disabled]):active { transform: scale(.96); }
  .ib-lang-seg { display: flex; align-items: center; justify-content: space-between; gap: 1rem;
    margin-top: .75rem; padding-top: .75rem;
    border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-lang-seg-lab { flex: 1 1 71%; min-width: 0;
    font-size: var(--ib-font-size-control); line-height: var(--ib-line-height-control);
    color: var(--ib-text-2); }
  .ib-lang-seg .ib-sw { flex: 0 0 auto; }

  /* 设置页样式：分组卡片与行布局。 */
  .ib-host { position: absolute; top: 80px; left: 0; right: 0; bottom: 0; z-index: 6;
    display: flex; flex-direction: column; background: transparent; overflow: hidden; }
  .ib-host.ib-hidden { display: none; }
  .ib-bar { flex: 0 0 auto; display: flex; align-items: center; justify-content: flex-end; padding: 0 3rem .5rem; }
  .ib-saved { font-size: 12px; color: var(--ib-theme-color, #00a1d6); opacity: 0;
    transition: opacity .25s ease; margin-right: 12px; }
  .ib-saved.ib-on { opacity: .9; }
  .ib-panel-search { width: 170px; height: 35px; box-sizing: border-box;
    border-radius: var(--ib-radius, 12px); padding: .5rem 1rem;
    background: var(--ib-fill-1, rgba(128,128,128,.12)); border: 1px solid transparent;
    color: inherit; font-size: 14px; outline: none; }
  .ib-panel-search:focus { border-color: var(--ib-theme-color, #00a1d6); }
  .ib-panel-body { flex: 1 1 auto; overflow: auto; padding: .25rem 3rem 2.5rem; -webkit-overflow-scrolling: touch; }

  /* 仿制样式已删除：设置项/分组/开关/下拉/滑块/按钮一律由 IB_NATIVE_UI_CSS
     （打包层 22 个通用组件的原生 scoped CSS）直接命中，不再有第二套近似值。 */
  .ib-zonewrap { display: flex; flex-wrap: wrap; gap: .5rem; padding: .25rem 0 .75rem; }
  .ib-zone { min-height: 35px; padding: 0 14px; border-radius: 18px; font-size: 14px; cursor: pointer;
    display: inline-flex; align-items: center;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); border: 1px solid transparent; }
  .ib-zone.ib-on { background: var(--ib-error-color-20); color: var(--ib-error-color); border-color: var(--ib-error-color-40); }
  .ib-panel-input { height: 35px; border-radius: var(--ib-radius, 12px); padding: .5rem 1rem;
    font-size: 14px; width: 130px; box-sizing: border-box;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); color: inherit; border: 0; outline: none; }
  .ib-panel-input:focus { box-shadow: 0 0 0 2px var(--ib-theme-color, #00a1d6); }
  .ib-uprow { display: flex; align-items: center; gap: .75rem; padding: .75rem 0;
    border-bottom: 1px dashed var(--ib-border-color, rgba(128,128,128,.16)); }
  .ib-uprow .nm { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .875rem; }
  .ib-uprow .mid { font-size: .875rem; opacity: .45; }
  .ib-panel-kbd { min-width: 64px; height: 35px; padding: 0 14px; border-radius: var(--ib-radius, 12px);
    font-size: .875rem; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    background: var(--ib-fill-1, rgba(128,128,128,.1)); border: 1px solid transparent;
    display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .ib-panel-kbd.ib-rec { background: var(--ib-theme-color, #00a1d6); color: #fff; }
  .ib-lang-item { padding: var(--ib-space-3) 0 var(--ib-space-3);
    font-family: inherit; }
  .ib-lang-item-row { display: flex; align-items: center; justify-content: space-between;
    gap: var(--ib-space-4); }
  .ib-lang-item-left { flex: 1 1 71%; min-width: 0; }
  .ib-lang-item-left > div:first-child { font-size: var(--ib-font-size-body);
    font-weight: var(--ib-font-weight-regular); line-height: var(--ib-line-height-body);
    color: inherit; }
  .ib-lang-item-left > div:last-child { font-size: var(--ib-font-size-control);
    color: var(--ib-text-2);
    margin-top: .25rem; line-height: var(--ib-line-height-control); }
  .ib-lang-item-row > .ib-langg { flex: 0 1 29%; justify-content: flex-end; }
  .ib-langg { display: flex; flex-wrap: wrap; gap: .5rem; padding: .5rem 0; }
  .ib-langb { min-height: 35px; padding: 0 14px; border-radius: var(--ib-radius, 12px); text-align: left;
    background: var(--ib-fill-1, rgba(128,128,128,.08)); border: 1px solid transparent;
    cursor: pointer; color: var(--ib-text-1, #18191c); font-size: 14px; }
  .ib-langb.ib-on { background: var(--ib-theme-color, #00a1d6); color: #fff; border-color: transparent; }
  .ib-empty { padding: 3.75rem 0; text-align: center; opacity: .45; font-size: .875rem; }
  .ib-tip { font-size: .875rem; color: var(--ib-text-2, rgba(128,128,128,.75)); padding: .5rem .125rem .875rem; line-height: 1.7; }
  .ib-caps { display: flex; flex-wrap: wrap; gap: .5rem; padding: .25rem 0 .75rem; }
  .ib-cap { font-size: .875rem; padding: 0 12px; min-height: 30px; display: inline-flex; align-items: center;
    border-radius: var(--ib-radius, 12px); background: var(--ib-fill-1, rgba(128,128,128,.1)); opacity: .85; }
  .ib-cap.ib-ok { color: var(--ib-success-color); }
  .ib-cap.ib-no { color: var(--ib-error-color); }
  .ib-link { display: block; margin: .5rem 0; color: var(--ib-theme-color, #00a1d6); font-size: .875rem; text-decoration: none; }
  .ib-ratewrap { display: flex; flex-wrap: wrap; gap: .5rem; margin: .5rem 0; }
  .ib-ratechip { font-size: .875rem; padding: 0 12px; min-height: 30px; display: inline-flex; align-items: center;
    border-radius: var(--ib-radius, 12px); background: var(--ib-fill-1, rgba(128,128,128,.12)); color: var(--ib-text-2, #444); }

  /* 容器保持透明，玻璃效果由主题变量控制。 */
  .settings-content > .ib-host:not(.ib-hidden),
  .ib-cat-on > .ib-host,
  #settings-window[data-ib-cat] > .ib-host,
  .ib-host {
    background: transparent !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    isolation: auto; }
  /* 分类内的 <main> 保持可见。 */
  .ib-host main, .ib-host .ib-panel-body, .ib-host .ib-panel-card, .ib-host .ib-sec {
    display: block !important; visibility: visible !important; }
  .ib-host .ib-panel-body:empty::after { content: ''; display: block; min-height: 1px; }
  .ib-render-fallback { padding: 28px 20px; text-align: center; line-height: 1.7; }
  .ib-fb-title { font-size: 15px; font-weight: 700; color: var(--ib-text-1, #1b1c20); margin-bottom: 6px; }
  .ib-fb-desc { font-size: 12px; color: var(--ib-text-3, #9297a0); max-width: 460px; margin: 0 auto 12px; }
  .ib-fb-err { display: block; padding: 8px 10px; margin: 0 auto 12px; max-width: 460px;
    border-radius: var(--ib-radius-half, 8px); background: var(--ib-fill-1, rgba(128,128,128,.12));
    color: var(--ib-text-2, #71757f); font-size: 11px; word-break: break-all;
    font-family: ui-monospace, Menlo, monospace; }


  /* 二级菜单 hover / 点按预览：和站点 group-hover:w-190px 同宽 */
  aside.ib-island-expand ul > li > a, aside.ib-island-expand ul > li > button { width: 190px !important; }
  aside.ib-island-expand ul > li > a > span, aside.ib-island-expand ul > li > button span { opacity: 1; visibility: visible; }
  #settings-window aside ul > li[data-ib-cat] {
    border: 0 !important; background: transparent !important;
    box-shadow: none !important; outline: 0 !important;
    width: auto !important; min-width: 0 !important;
    clear: none !important; float: none !important;
    position: static !important; isolation: auto !important;
    display: list-item !important; }
  #settings-window aside ul > li[data-ib-cat] .ib-island-icon {
    border-radius: inherit; }

  /* 只保留一套语言选择：站点自带那一行隐藏，自动同步由脚本完成 */
  [data-ib-lang-native-hidden] { display: none !important; }

  .settings-content > main { position: relative; }
  .settings-content main :is(.b-settings-item-group,
      [class*="settings-item-group"],
      [data-ib-section], [data-ib-about], [data-ib-lang-chips]) {
    width: 100% !important; box-sizing: border-box !important; }
  .settings-content main > * {
    margin-left: 0 !important; margin-right: 0 !important;
    -webkit-margin-start: 0 !important; -webkit-margin-end: 0 !important;
    box-sizing: border-box !important; }
  .settings-content main [data-ib-neg] {
    margin-left: 0 !important; margin-right: 0 !important;
    -webkit-margin-start: 0 !important; -webkit-margin-end: 0 !important;
    margin-inline: 0 !important; }
  /* 注入块：文档流独占一行 + 不透明底 + 独立层叠上下文 */
  .settings-content > main > [data-ib-section],
  .settings-content > main > [data-ib-about] {
    display: block !important; position: relative !important; float: none !important;
    clear: both !important; z-index: 1 !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12)));
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18));
    border-radius: var(--ib-radius, 12px);
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    overflow: hidden; }
  .settings-content > main > [data-ib-section] .ib-sec > .ib-panel-card,
  .settings-content > main > [data-ib-about] .ib-panel-card {
    margin-left: 0 !important; margin-right: 0 !important; }
  /* 语言 chips 独占一行（挂在「语言和字体」组之后），不再插进组内 */
  .settings-content > main > [data-ib-lang-chips] {
    position: relative !important; float: none !important; clear: both !important;
    display: block !important; z-index: 1 !important;
    margin: calc(var(--ib-base-font-size) * 1.5) 0 0 !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12)));
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18));
    border-radius: var(--ib-radius, 12px);
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)); }
  .ib-searchmode-group > p { font-weight: 700; margin: 0 0 .5rem; }
  .ib-searchmode-main { padding: 0 16px; border-radius: var(--ib-radius, 12px);
    background: var(--ib-fill-alt, rgba(128,128,128,.08));
    box-shadow: var(--ib-shadow-edge-glow-1, none); }
  .ib-searchmode-item { display: flex; align-items: center; justify-content: space-between;
    gap: 1rem; padding: 1rem 0; font-size: var(--ib-font-size-body);
    line-height: var(--ib-line-height-body); color: inherit; }
  .ib-searchmode-item + .ib-searchmode-item { border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-searchmode-item .left-content { flex: 1 1 71%; min-width: 0; }
  .ib-searchmode-item .right-content { flex: 0 1 29%; display: flex; justify-content: flex-end; }
  .ib-searchmode-desc { margin-top: .25rem; font-size: var(--ib-font-size-control);
    color: var(--ib-text-2);
    line-height: 1.5; }
  .ib-searchmode-note { padding: .75rem 0 1rem; font-size: .8125rem;
    color: var(--ib-text-3, rgba(128,128,128,.6)); line-height: 1.6;
    border-top: 1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
  .ib-langb.ib-langdef { border: 1px solid var(--ib-theme-color, #00a1d6); }
  .ib-langb.ib-langdef.ib-on { background: var(--ib-theme-color, #00a1d6);
    color: var(--ib-text-auto, #fff); }
  /* 正 margin 分隔是安全的；负 margin 一律不许出现 */
  .settings-content > main > [data-ib-section]:not(:first-child) {
    margin-top: calc(var(--ib-base-font-size) * 1.5) !important; }

  /* 新增项沿用现有布局类。 */
  .ib-island-icon { background-color: currentColor; }

  /* 「关于」页：站点原内容整体隐藏，换成 Ibili 自有内容 */
  .ib-about-mode main > :not([data-ib-about]) { display: none !important; }
  .ib-about-head { display: flex; flex-direction: column; align-items: stretch; gap: 10px; padding: 0 0 8px; }
  .ib-about-logo { width: 100%; height: auto; max-height: none; object-fit: contain;
    border-radius: 0; display: block; cursor: zoom-in; background: transparent; }
  .ib-about-logo[data-ib-about-logo="1"] { visibility:visible!important; opacity:1!important;
    display:block!important; pointer-events:auto!important; }
  .ib-about-meta { width: 100%; text-align: center; }
  .ib-about-name { font-size: 22px; font-weight: 700; letter-spacing: .01em; }
  .ib-about-ver { font-size: 12px; opacity: .55; margin-top: 4px; }
  .ib-about-author { font-size: 12px; opacity: .55; margin-top: 2px; }
  .ib-about-desc { font-size: 13px; line-height: 1.75; opacity: .72; margin: 6px 0 18px; width: 100%; }
  .ib-caps-line { width: 100%; padding: 2px 0 14px; }
  .ib-lightbox { position: fixed; inset: 0; z-index: 99999; background: #0006;
    display: flex; align-items: center; justify-content: center; padding: 24px; cursor: zoom-out; }
  .ib-lightbox img { max-width: 92vw; max-height: 88vh; object-fit: contain; border-radius: 12px; }

  .ib-firstdonate { position: fixed; inset: 0; z-index: 2147483001; display: flex;
    align-items: center; justify-content: center; padding: 24px;
    background:var(--ib-bg);
    color: #fff; opacity: 0; transition: opacity .45s ease; }
  .ib-firstdonate.ib-in { opacity: 1; }
  .ib-firstdonate.ib-out { opacity: 0; pointer-events: none; }
  .ib-fd-card { position: relative; width: min(640px, 92vw); max-height: 88vh; overflow: auto;
    padding: 30px 32px 26px; border-radius: 22px;
    background:var(--ib-elevated); border: 1px solid var(--ib-border-color);
    box-shadow:var(--ib-shadow-4);
    transform: translateY(18px) scale(.98); transition: all .5s cubic-bezier(.22,.8,.2,1); }
  .ib-firstdonate.ib-in .ib-fd-card { transform: none; }
  .ib-fd-x { position: absolute; top: 14px; right: 16px; width: 32px; height: 32px;
    border: 0; border-radius: 50%; background:var(--ib-fill-2); color:var(--ib-text-1);
    font-size: 18px; line-height: 30px; cursor: pointer; }
  .ib-fd-x:hover { background:var(--ib-fill-2); }
  .ib-fd-badge { font-size: 11px; letter-spacing: .08em; color:var(--ib-theme-color); opacity: .9; }
  .ib-fd-title { font-size: 24px; font-weight: 700; margin-top: 10px; }
  .ib-fd-desc { font-size: 13px; line-height: 1.75; opacity: .7; margin: 10px 0 20px; }
  .ib-fd-foot { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 22px; }
  .ib-fd-later { appearance: none; border: 0; border-radius: 999px; padding: 12px 34px;
    font-size: 15px; font-weight: 600; background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer;
    transition: transform .2s ease; }
  .ib-fd-later:active { transform: scale(.96); }
  .ib-fd-hint { font-size: 11.5px; opacity: .45; text-align: center; line-height: 1.6; }

  .ib-eng { position: fixed; inset: 0; z-index: 2147483002; display: flex;
    align-items: center; justify-content: center; padding: 24px;
    background:var(--ib-bg);
    opacity: 0; transition: opacity .4s ease; }
  .ib-eng.ib-in { opacity: 1; }
  .ib-eng.ib-out { opacity: 0; pointer-events: none; }
  .ib-eng-card { width: min(860px, 94vw); max-height: 88vh; display: flex; flex-direction: column;
    padding: 24px 26px 20px; border-radius: 22px; background:var(--ib-elevated);
    border: 1px solid var(--ib-border-color); box-shadow: var(--ib-shadow-4);
     backdrop-filter:var(--ib-filter-glass-2); -webkit-backdrop-filter:var(--ib-filter-glass-2);
    color:var(--ib-text-1); transform: translateY(16px); transition: transform .45s cubic-bezier(.22,.8,.2,1); }
  .ib-eng.ib-in .ib-eng-card { transform: none; }
  .ib-eng-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .ib-eng-title { font-size: 19px; font-weight: 700; }
  .ib-eng-copied { font-size: 12px; color:var(--ib-success-color); }
  .ib-eng-stats { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0; }
  .ib-eng-chip { font-size: 11.5px; padding: 5px 10px; border-radius: 999px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); }
  .ib-eng-chip.ib-ok { color:var(--ib-success-color); }
  .ib-eng-chip.ib-no { color:var(--ib-error-color); }
  .ib-eng-pre { flex: 1 1 auto; min-height: 180px; max-height: 56vh; overflow: auto;
    margin: 0; padding: 16px; border-radius: 14px; background:var(--ib-fill-1);
    border: 1px solid var(--ib-border-color); color:var(--ib-text-2);
    font: 12px/1.65 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    white-space: pre-wrap; word-break: break-word; user-select: text; -webkit-user-select: text; }
  .ib-eng-foot { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 14px; }
  .ib-eng-btn { appearance: none; border: 0; border-radius: 999px; padding: 9px 20px;
    font-size: 13px; font-weight: 600; background:var(--ib-content-solid); color:var(--ib-text-1); cursor: pointer; }
  .ib-eng-btn.ib-ghost { background:var(--ib-fill-2); color:var(--ib-text-1); }
  .ib-eng-x { width: 30px; height: 30px; border: 0; border-radius: 50%;
    background:var(--ib-fill-2); color:var(--ib-text-1); cursor: pointer; font-size: 17px; }
  .ib-io-ta { flex: 1 1 auto; min-height: 180px; max-height: 50vh; width: 100%;
    box-sizing: border-box; resize: vertical; padding: 14px; border-radius: 14px;
    background:var(--ib-fill-1); border: 1px solid var(--ib-border-color); color:var(--ib-text-2);
    font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    user-select: text; -webkit-user-select: text; }
  .ib-io-file { font-size: 12px; opacity: .78; margin: 12px 0 0; }
  .ib-io-file input { font-size: 12px; max-width: 100%; }
  .ib-io-note { font-size: 11.5px; opacity: .5; margin-top: 10px; line-height: 1.6; }

  @media (max-width: 720px) {
    .ib-bar { padding: 0 3rem .5rem; }
    .ib-panel-body { padding: .25rem 3rem 2.5rem; }
    .ib-panel-search { width: 100%; }
    .ib-about-head { gap: 12px; }
    .ib-about-logo { width: 100%; max-height: none; }
    .ib-fd-card { padding: 24px 18px 20px; border-radius: 18px; }
    .ib-eng-card { padding: 18px 14px 16px; border-radius: 18px; }
    .ib-eng-pre { font-size: 11px; }
  }

  ul.ib-tree-list > li { width: 100% !important; flex: 0 0 auto !important; list-style: none !important; }
  aside ul > li.ib-tree-native-hidden { display: none !important; }
  .ib-tree-l1 {
    -webkit-appearance: none !important; appearance: none !important;
    display: flex !important; width: 100% !important;
    height: var(--settings-primary-nav-item-size, 40px) !important;
    align-items: center !important; overflow: hidden !important;
    box-sizing: border-box !important; white-space: nowrap !important; }
