/* 1) 先把会隐藏 Dock 的设置项恢复；settings ref 是运行时暴露的 */
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) {
        st.value.alwaysUseDock = true; st.value.autoHideDock = false;
        st.value.halfHideDock = false; st.value.useOriginalBilibiliHomepage = false;
        st.value.enableTopBar = true; st.value.enableTopBarModule = true;
      }
    } catch (e) {}
/* 2) 重新挂载页面（提供最小接口） */
    let called = false;
    try { if (typeof window.__IB_REMOUNT__ === 'function') { window.__IB_REMOUNT__(); called = true; } } catch (e) {}
    try { if (document.body && getComputedStyle(document.body).display === 'none') document.body.style.display = ''; } catch (e) {}
    return new Promise((resolve) => {
      setTimeout(() => {
        const ib = document.querySelector('#ib');
        const root = ib && ib.shadowRoot;
        const dock = root ? root.querySelector('[class*="dock"],[data-ib-dock]') : null;
        if (ib && root) {
          try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_dock_ok')); } catch (e) {}
          resolve({ ok: true, remountCalled: called, host: true, dock: !!dock });
        } else {
          const dest = engStripSeg(location.href) || location.href;
          try { window.sessionStorage.setItem('ib.forceDock', '1'); } catch (e) {}
          try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_dock_reload')); } catch (e) {}
          if (typeof window.__IB_ON_FORCE_DOCK__ === 'function') {
            try { window.__IB_ON_FORCE_DOCK__({ dest: dest, remountCalled: called }); } catch (e) {}
            resolve({ ok: false, reloading: false, remountCalled: called }); /* 第三批 G10 */
          } else {
            try { location.replace(dest); } catch (e) {}
            resolve({ ok: false, reloading: true, remountCalled: called });
          }
        }
      }, 650);
    });
  }

  function engFactoryReset() {
    if (!window.confirm(t('eng_reset_confirm'))) return { cancelled: true };
/* 第三批 G01：GM 存储可用 GM_listValues 枚举（见 L23705）；本段暂按已知键名逐个删，localStorage 按前缀全扫 */
    try { IB_GM_KEYS.forEach((k) => { if (GM_DEL) GM_DEL('ib.' + k); }); } catch (e) {}
    try { BPE_GM_KEYS.forEach((k) => { if (GM_DEL) GM_DEL('ibx.' + k); }); } catch (e) {}
    try {
      const del = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        if (/^(ibx\.|ib\.|ib)/i.test(k) || IB_LOCAL_KEYS.indexOf(k) >= 0 ||
            /^(bili_lang|bilibili_lang|intl_locale|i18n_locale)$/.test(k)) del.push(k);
      }
      del.forEach((k) => window.localStorage.removeItem(k));
    } catch (e) {}
    try { SESSION_KEYS.forEach((k) => window.sessionStorage.removeItem(k)); } catch (e) {}
    try {
      BILI_COOKIES.forEach((n) => {
        document.cookie = n + '=; path=/; domain=.bilibili.com; max-age=0';
        document.cookie = n + '=; path=/; max-age=0';
      });
    } catch (e) {}
    const dest = engStripSeg(location.href) || location.href;
    try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_reset_done')); } catch (e) {}
    if (typeof window.__IB_ON_FACTORY_RESET__ === 'function') {
      try { window.__IB_ON_FACTORY_RESET__({ dest: dest }); } catch (e) {}
      return { ok: true, reloading: false, dest: dest };
    }
    try { location.replace(dest); } catch (e) { try { location.reload(); } catch (e2) {} }
    return { ok: true, reloading: true, dest: dest };
  }

  window.__IB_ENGINEER__ = {
    version: ENG_VERSION,
    check: (focus) => showEngineerPanel(focus || 'all', true),
    runtimeStats: () => (globalThis.__IB_RT_STATS__ ? globalThis.__IB_RT_STATS__.snapshot() : null),
    collect: engCollect,
    copy: engCopy,
    close: engClose,
    forceDock: engForceDock,
    factoryReset: engFactoryReset,
    exportSettings: engExportSettings,
    importSettings: engImportSettings,
    collectSettings: engCollectSettings,
    stripSeg: engStripSeg,
    label: (key) => engPrefix() + t(key)
  };

  const FD = { el: null };
  const FD_PENDING = 'ib.firstDonatePending';

  function firstDonateDone() { return sget('donateDone', false) === true; }
  function markFirstDonateDone() { sset('donateDone', true); }
  function markFirstDonatePending() {
    try { window.sessionStorage.setItem(FD_PENDING, '1'); } catch (e) {}
  }
  function takeFirstDonatePending() {
    try {
      if (window.sessionStorage.getItem(FD_PENDING)) {
        window.sessionStorage.removeItem(FD_PENDING);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function showFirstDonate(force) {
    if ((!force && firstDonateDone()) || FD.el) return null;
    injectCss();
    try { injectOverlayCss(); } catch (e) {}
    const wrap = h('div', 'ib-firstdonate ib-scope');
    wrap.setAttribute('data-ib-firstdonate', '1');
    const card = h('div', 'ib-fd-card');

    const x = h('button', 'ib-fd-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', t('ui_donate_later'));
    card.appendChild(x);

    card.appendChild(h('div', 'ib-fd-badge', t('ui_donate_first_badge')));
    card.appendChild(h('div', 'ib-fd-title', t('ui_donate_first_title')));
    card.appendChild(h('div', 'ib-fd-desc', t('about_donate_desc')));


    const foot = h('div', 'ib-fd-foot');
    const later = h('button', 'ib-fd-later', t('ui_donate_later'));
    later.type = 'button';
    foot.appendChild(later);
    foot.appendChild(h('div', 'ib-fd-hint', t('ui_donate_hint')));
    card.appendChild(foot);

    wrap.appendChild(card);
    document.body.appendChild(wrap);
    FD.el = wrap;

    let closed = false, onEsc = null, fuse = null;
    const close = () => {
      if (closed) return;
      closed = true;
      markFirstDonateDone();
      try { window.sessionStorage.removeItem(FD_PENDING); } catch (e) {}
      if (onEsc) document.removeEventListener('keydown', onEsc, true);
      if (fuse) clearTimeout(fuse);
      wrap.classList.remove('ib-in');
      wrap.classList.add('ib-out');
      setTimeout(() => {
        try { wrap.remove(); } catch (e) {}
        if (FD.el === wrap) FD.el = null;
      }, 460);
    };
    x.addEventListener('click', close);
    later.addEventListener('click', close);
    onEsc = (ev) => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc, true);
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) close(); });
    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    fuse = setTimeout(close, 90000);
    return wrap;
  }

  function showLightbox(src) {
    const light = h('div', 'ib-lightbox');
    const im = h('img'); im.src = src;
    light.appendChild(im);
    light.addEventListener('click', () => light.remove());
    (ibRoot() || document.body).appendChild(light);
  }
  /*这是 **Ibili 自己的** 关于页（品牌字标、能力检测、打赏收款码、
     QQ 群号、工程导入导出、诊断与重置），与 BewlyBewly 残留的原生 Vue About
     组件（贡献者头像墙 / 小红书 / 复制环境信息 / 开源协议）不是同一个东西。
     上一轮误删，本轮完整恢复；原生残留仍保持封禁。 */
  function aboutGroup(titleKey, fill) {
    const sec = h('details', 'ib-sec');
    sec.open = true;
    sec.appendChild(h('summary', 'ib-sec-title', t(titleKey)));
    const c = h('div', 'ib-panel-card');
    fill(c);
    sec.appendChild(c);
    return sec;
  }
  function buildAbout() {
    const root = h('div', 'ib-about ib-scope');
    root.setAttribute('data-ib-about', '1');
    const head = h('div', 'ib-about-head');
    const logo = h('img', 'ib-about-logo');
    logo.src = IB_ASSETS.brand; logo.alt = 'Ibili 品牌字标';
    logo.setAttribute('data-ib-about-logo', '1');
    logo.setAttribute('data-ib-keep-visible', '1');
    logo.addEventListener('click', () => showLightbox(IB_ASSETS.brand));
    head.appendChild(logo);
    const meta = h('div', 'ib-about-meta');
    meta.appendChild(h('div', 'ib-about-name', 'Ibili'));
    const api = IB();
    meta.appendChild(h('div', 'ib-about-ver', t('about_free')));
    meta.appendChild(h('div', 'ib-about-author', t('about_author')));
    head.appendChild(meta);
    root.appendChild(head);
    try {
      window.__IB_STRIP_EMPTY__ = (node) => {
        Array.prototype.slice.call(node.childNodes).forEach(n => {
          if (n.nodeType === 3 && !n.textContent.trim()) { try { n.remove(); } catch (e) {} return; }
          if (n.nodeType !== 1) return;
          if (!n.textContent.trim() && !n.querySelector('img,input,button,a,svg') &&
              /^(BR|P|DIV|SPAN)$/.test(n.tagName)) { try { n.remove(); } catch (e) {} return; }
          window.__IB_STRIP_EMPTY__(n);
        });
      };
      window.__IB_STRIP_EMPTY__(root);
    } catch (e) {}
    root.appendChild(h('div', 'ib-about-desc', t('about_brand_desc')));
    

    const keepAboutLogo = () => {
      try {
        const dirty = logo.style.visibility !== 'visible' || logo.style.opacity !== '1' ||
          (logo.style.display && logo.style.display !== 'block');
        if (!dirty) return;
        logo.style.setProperty('visibility', 'visible', 'important');
        logo.style.setProperty('opacity', '1', 'important');
        logo.style.setProperty('display', 'block', 'important');
      } catch (e) {}
    };
    keepAboutLogo();
    [0, 80, 300, 900, 2200].forEach(ms => setTimeout(keepAboutLogo, ms));
    try {
      const mo = new MutationObserver(keepAboutLogo);
      mo.observe(logo, { attributes: true, attributeFilter: ['style', 'class'] });
    } catch (e) {}

/* 能力检测：说明文字独立一行、chips 独立一行。
       之前塞在 .ib-panel-row 的 flex 里，9 个 chip 把 .lab 挤成一列竖排文字。 */
    const caps = (api && api.caps && api.caps()) || {};
    root.appendChild(aboutGroup('about_capability', (c) => {
      c.appendChild(h('div', 'ib-tip', t('about_note')));
      const wrap = h('div', 'ib-caps ib-caps-line');
      Object.keys(caps).forEach(k => wrap.appendChild(
        h('span', 'ib-cap ' + (caps[k] ? 'ib-ok' : 'ib-no'), (caps[k] ? '✓ ' : '✗ ') + k)));
      c.appendChild(wrap);
    }));

/* 联系：QQ 群号（纯文本，不跳转） */
    root.appendChild(aboutGroup('grp_contact', (c) => {
      const r = h('div', 'ib-panel-row');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('about_qq')));
      lab.appendChild(h('div', 'd', t('about_qq_desc')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      /* QQ 群号只展示文本，不提供跳转链接 */
      const num = h('span', 'ib-link', '1134860332');
      num.style.color = 'inherit';
      num.style.cursor = 'default';
      ctl.appendChild(num);
      r.appendChild(ctl);
      c.appendChild(r);
    }));

    root.appendChild(aboutGroup('eng_io_group', (c) => {
      c.appendChild(h('div', 'ib-tip', t('eng_io_desc')));
      const r = h('div', 'ib-panel-row ib-stack');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('eng_io_key')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      ctl.appendChild(buttonEl(t('eng_io_export_btn'), '', () => {
        try { window.__IB_ENGINEER__.exportSettings(); } catch (e) {}
      }));
      ctl.appendChild(buttonEl(t('eng_io_import_btn'), '', () => {
        try { window.__IB_ENGINEER__.importSettings(); } catch (e) {}
      }));
      r.appendChild(ctl);
      c.appendChild(r);
    }));

/* 诊断与重置 */
    root.appendChild(aboutGroup('grp_diag', (c) => {
      const r = h('div', 'ib-panel-row');
      const lab = h('div', 'lab');
      lab.appendChild(h('div', 'n', t('about_diag')));
      r.appendChild(lab);
      const ctl = h('div', 'ctl');
      ctl.appendChild(buttonEl(t('about_diag'), '', () => call('diag')));
      ctl.appendChild(buttonEl(t('about_login'), '', () => exec('loginCheck')));
      ctl.appendChild(buttonEl(t('ui_reset_default'), 'ib-danger', () => {
        if (window.confirm(t('ui_reset_confirm'))) { call('resetAll'); renderPanel(); }
      }));
      r.appendChild(ctl);
      c.appendChild(r);
    }));
    try { window.__IB_STRIP_EMPTY__ && window.__IB_STRIP_EMPTY__(root); } catch (e) {}
    return root;
  }

  function currentNativePage() {
    const win = findWin();
    if (!win) return null;
    const ul = findMenuList(win);
    if (!ul) return null;
    const act = ul.querySelector('li:not([data-ib-cat]) button.menu-item-activated') ||
                ul.querySelector('li:not([data-ib-cat]) .menu-item-activated') ||
                ul.querySelector('li:not([data-ib-cat]) [aria-current="page"]');
    if (!act) return null;
    let cls = '';
    try { Array.prototype.forEach.call(act.querySelectorAll('div'), d => { cls += ' ' + String(d.className || ''); }); } catch (e) {}
    const txt = String((act.textContent || '')).replace(/\s/g, '');
    if (/paint-brush|外观|外觀|Appearance|版面/.test(cls + txt)) return 'Appearance';
    if (/save-2|数据与备份|資料與備份|Data&Sync|Data/.test(cls + txt)) return 'Data';
    if (/keyboard|快捷键|捷徑|Shortcuts/.test(cls + txt)) return 'Shortcuts';
    if (/table-2|页面|頁面|Pages|首頁/.test(cls + txt)) return 'IbPages';
    if (/tool-line|组件|元件|Components/.test(cls + txt)) return 'IbComponents';
    if (/shield|通用与净化|相容|Compatibility/.test(cls + txt)) return 'Compatibility';
    if (/sparkles-2|Bilibili 功能|BilibiliFeatures/.test(cls + txt)) return 'Bilibili';
    if (/settings-3|通用|一般|General|常規/.test(cls + txt)) return 'General';
    return null;
  }
  try { window.__IB_NATIVE_PAGE__ = currentNativePage; } catch (e) {}  
  /* mirrorNativeStyles 已退役：过去靠 getComputedStyle 抄原生计算样式写进一层镜像变量，
     现由同一份原生 scoped CSS 直接渲染，字体/行距/间距/颜色不再有近似层。 */
  function ibiliText(cn, en) {
    let l = 'zh-CN';
    try { l = String((typeof lang === 'string' && lang) || 'zh-CN'); } catch (err) {}
    l = l.toLowerCase();
    return (l.indexOf('en') === 0 || l.indexOf('fr') === 0 ||
            l.indexOf('es') === 0 || l.indexOf('ru') === 0) ? en : cn;
  }
  function ensureIbiliEntry(main) {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      if (!main || !window.__IB_BRIDGE_INSTALLED__) return;
      let e = main.querySelector('[data-ib-ib-entry]');
      if (e) { syncTabs(); return; }
      e = h('div', 'ib-ib-entry ib-scope');
      e.setAttribute('data-ib-ib-entry', '1');
      const left = h('div', 'ib-ib-entry-left');
      left.appendChild(h('div', 'ib-ib-entry-title', 'Ibili'));
      const desc = h('div', 'ib-ib-entry-desc', '');
      desc.textContent = ibiliText('播放器、35 档倍速、触控手势、快捷键、屏蔽名单',
        'Player, 35 speed steps, gestures, shortcuts, block list');
      left.appendChild(desc);
      const btn = h('button', 'ib-ib-entry-btn', '');
      btn.type = 'button';
      btn.textContent = ibiliText('打开 Ibili 设置 →', 'Open Ibili settings →');
      btn.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
        try { showCat(MENU[0].id); } catch (err) {}
      }, false);
      e.appendChild(left); e.appendChild(btn);
      main.appendChild(e);
      syncTabs();
    } catch (err) {}
  }
  function buildIbiliTabs(bar) {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      if (!bar || bar.querySelector('.ib-tabs')) return;
      const wrap = h('div', 'ib-tabs');
      const back = h('button', 'ib-tab ib-back', '');
      back.type = 'button';
      back.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
        try { showNative(); } catch (err) {}
      }, false);
      wrap.appendChild(back);
      MENU.forEach(m => {
        const b = h('button', 'ib-tab', '');
        b.type = 'button';
        b.setAttribute('data-ib-tab', m.id);
        b.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (err) {}
          try { showCat(m.id); } catch (err) {}
        }, false);
        wrap.appendChild(b);
      });
      bar.appendChild(wrap);
      syncTabs();
    } catch (err) {}
  }
  let __bpTabsSig = '';
  function syncTabs() {
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const wrap = UI.host && UI.host.querySelector('.ib-tabs');
      if (!wrap) return;
      const sig = String(activeCat || '') + '|' + String(lang || '') + '|' + MENU.length;
      if (wrap.__bpSig === sig) return;
      wrap.__bpSig = sig;
      const setTxt = (el, v) => { if (el && el.textContent !== v) el.textContent = v; };
      const back = wrap.querySelector('.ib-back');
      setTxt(back, '← ' + ibiliText('返回', 'Back'));
      MENU.forEach(m => {
        const b = wrap.querySelector('[data-ib-tab="' + m.id + '"]');
        if (!b) return;
        let label = '';
        try { label = t(m.label); } catch (err) {}
        setTxt(b, (label && label !== m.label) ? label : m.id);
        const on = activeCat === m.id;
        if (b.classList.contains('ib-on') !== on) b.classList.toggle('ib-on', on);
      });
    } catch (err) {}
  }

  function syncNativeMerge(force) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const win = findWin();
    if (!win) return;
    const content = settingsContent(win);
    const main = content.querySelector('main');
    if (!main) return;
    if (!activeCat) {
      /* 原生 CSS 已全局命中，不再需要运行时抄计算样式到镜像变量 */
      try { alignSettingsWidth(win, content); } catch (e) {}
    }
/* 每次 observer 回调都按 activeCat 校准一次，Vue 重建 DOM 也不会漏。
       class + data 属性双写：class 可能被 Vue 的 :class 覆盖，属性不会。 */
    if (activeCat) {
      if (!content.classList.contains('ib-cat-on')) content.classList.add('ib-cat-on');
      if (!win.classList.contains('ib-cat-on')) win.classList.add('ib-cat-on');
      if (win.getAttribute('data-ib-cat') !== activeCat) win.setAttribute('data-ib-cat', activeCat);
    } else {
      if (content.classList.contains('ib-cat-on')) content.classList.remove('ib-cat-on');
      if (win.classList.contains('ib-cat-on')) win.classList.remove('ib-cat-on');
      if (win.hasAttribute('data-ib-cat')) win.removeAttribute('data-ib-cat');
    }
    try {
      const hosts = content.querySelectorAll(':scope > .ib-host');
      for (let i = 1; i < hosts.length; i++) hosts[i].remove();
      if (hosts.length > 1) UI.host = hosts[0];
    } catch (e) {}
    const page = currentNativePage();
    if (page && activeCat && UI.nativePage && page !== UI.nativePage) {
      activeCat = null;
      UI.active = false;
      window.__IB_SETTINGS_OPEN__ = false;
      restoreHeaderTitle(win);
      syncMenuActive(findMenuList(win));
    }
    UI.nativePage = page;
    if (!activeCat && !window.__IB_BRIDGE_INSTALLED__) {
      try { ensureIbiliEntry(main); } catch (err) {}
    }
/* 停在设置页时自定义页收起。 */
    if (!activeCat) {
      if (UI.host && !UI.host.classList.contains('ib-hidden')) UI.host.classList.add('ib-hidden');
      if (main.style.visibility && main.style.visibility !== '') main.style.visibility = '';
    }
    /*若旧存档误触原生 About，只显示 Ibili 自有关于页。 */
    if (page === 'About') {
      if (!content.classList.contains('ib-about-mode')) content.classList.add('ib-about-mode');
      let about = main.querySelector('[data-ib-about]');
      if (!about) { about = buildAbout(); if (about) main.appendChild(about); }
      return;
    }
    if (content.classList.contains('ib-about-mode')) content.classList.remove('ib-about-mode');
    const oldAbout = main.querySelector('[data-ib-about]');
    if (oldAbout) oldAbout.remove();
    const blocks = page ? IB_SECTIONS[page] : null;
    let wrap = main.querySelector('[data-ib-section]');
    if (force && wrap) { wrap.remove(); wrap = null; }
    if (wrap && wrap.getAttribute('data-page') !== String(page)) { wrap.remove(); wrap = null; }
    if (!blocks || !blocks.length) { if (wrap) wrap.remove(); return; }
    try {
      const dup = main.querySelectorAll(':scope > [data-ib-section]');
      for (let i = 0; i < dup.length; i++) if (dup[i] !== wrap) dup[i].remove();
    } catch (e) {}
    if (!wrap) {
      wrap = h('div', 'ib-merge ib-scope');
      wrap.setAttribute('data-ib-section', '1');
      wrap.setAttribute('data-page', String(page));
      blocks.forEach(([src, idx, title]) => {
        const c = cardsOf(src, idx);
        if (c) wrap.appendChild(section(c, title));
      });
      main.appendChild(wrap);
    }
  }

  let __bpAlignAt = 0, __bpAlignBusy = false;
  function alignSettingsWidth(win, content, force) {
    if (__bpAlignBusy) return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, busy: true };
    const now = Date.now();
    if (!force && now - __bpAlignAt < 220) return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, throttled: true };
    __bpAlignAt = now; __bpAlignBusy = true;
    const main = content && content.querySelector('main');
    if (!main) { __bpAlignBusy = false; return { aligned: 0, overlapFixed: 0, mode: 'css-only', negTagged: 0, blocks: 0 }; }
    let cleaned = 0, negTagged = 0;
    const kids = Array.prototype.slice.call(main.children);
    kids.forEach((el) => {
      try {
        const mt = el.style.marginTop;
        if (mt && parseFloat(mt) < 0) { el.style.marginTop = ''; cleaned++; }
        if (el.style.marginLeft && parseFloat(el.style.marginLeft) < 0) el.style.marginLeft = '';
        if (el.style.width) el.style.width = '';
      } catch (e) {}
    });
    try {
      const all = main.querySelectorAll('*');
      const lim = Math.min(all.length, 600);
      for (let i = 0; i < lim; i++) {
        const el = all[i];
        if (el.hasAttribute('data-ib-neg')) continue;
        let ml = 0, mr = 0;
        try {
          const cs = getComputedStyle(el);
          ml = parseFloat(cs.marginLeft) || 0;
          mr = parseFloat(cs.marginRight) || 0;
        } catch (e) { continue; }
        if (ml < -0.5 || mr < -0.5) {
          el.setAttribute('data-ib-neg', '1'); negTagged++;
        }
      }
    } catch (e) {}
    const rects = kids.map((el) => {
      try { return el.getBoundingClientRect(); } catch (e) { return null; }
    }).filter(Boolean);
    const lefts = rects.map((r) => Math.round(r.left));
    const rights = rects.map((r) => Math.round(r.right));
    __bpAlignBusy = false;
    return {
      aligned: 0, overlapFixed: 0, mode: 'css-only', cleaned: cleaned,
      negTagged: negTagged,
      width: Math.round(main.getBoundingClientRect().width), blocks: kids.length,
      leftSpread: lefts.length ? Math.max.apply(null, lefts) - Math.min.apply(null, lefts) : 0,
      rightSpread: rights.length ? Math.max.apply(null, rights) - Math.min.apply(null, rights) : 0
    };
  }

  UI.lastRenderErr = '';
  function safeBlock(src, idx, title) {
    try {
      const c = cardsOf(src, idx);
      if (!c) return null;
      return section(c, title);
    } catch (e) {
      UI.lastRenderErr = String(src) + '#' + idx + ': ' + (e && e.message || e);
      try { console.warn('[Ibili] renderBlock failed', UI.lastRenderErr); } catch (e2) {}
      return null;
    }
  }
  function renderFallback(__target) {
    try {
      const box = h('div', 'ib-empty ib-render-fallback');
      box.appendChild(h('div', 'ib-fb-title', t('ui_render_fallback_title')));
      box.appendChild(h('div', 'ib-fb-desc', t('ui_render_fallback_desc')));
      if (UI.lastRenderErr) box.appendChild(h('code', 'ib-fb-err', UI.lastRenderErr));
      const btn = buttonEl(t('ui_render_fallback_retry'), 'ib-primary', () => {
        UI.lastRenderErr = '';
        try { renderPanel(); } catch (e) {}
      });
      box.appendChild(btn);
      (__target || UI.body).appendChild(box);
    } catch (e) {}
  }
  function renderBody() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!UI.body) return;
/* host 可能被 Vue 重新挂载时摘掉：先确保 body 还连在文档里 */
    if (!UI.body.isConnected) {
      try { buildHost(settingsContent(findWin())); } catch (e) {}
    }
    const __body = UI.body;
    const __box = document.createElement('div');
    if (query) {
      let hit = 0;
      const seen = Object.create(null);
      const allBlocks = MENU.map(m => m.blocks)
        .concat(Object.keys(IB_SECTIONS).map(k => IB_SECTIONS[k]));
      allBlocks.forEach(blocks => blocks.forEach(([src, idx]) => {
        const key = src + '#' + idx;
        if (seen[key]) return;
        seen[key] = 1;
        let c = null;
        try { c = cardsOf(src, idx); } catch (e) {
          UI.lastRenderErr = String(src) + '#' + idx + ': ' + (e && e.message || e);
        }
        if (!c) return;
        const rows = Array.prototype.slice.call(c.querySelectorAll('.ib-panel-row'));
        const keep = document.createDocumentFragment();
        rows.forEach(r => {
          if ((r.textContent || '').toLowerCase().indexOf(query) >= 0) { keep.appendChild(r); hit++; }
        });
        if (keep.childNodes.length) {
          const box = h('div', 'ib-panel-card');
          Array.prototype.slice.call(keep.childNodes).forEach(n => box.appendChild(n));
          __box.appendChild(section(box, 'ui_search_results'));
        }
      }));
      if (!hit) __box.appendChild(h('div', 'ib-empty', t('ui_empty')));
/* 搜索分支也要做同一道比对才返回 */
      const __html1 = __box.innerHTML;
      if (__body.innerHTML !== __html1) {
        __body.textContent = '';
        while (__box.firstChild) __body.appendChild(__box.firstChild);
      }
      return;
    }
    const blocks = blocksFor(activeCat || 'General');
    blocks.forEach(([src, idx, title]) => {
      const sec = safeBlock(src, idx, title);
      if (sec) __box.appendChild(sec);
    });
    if (activeCat === 'tools') {
      const spm = safeBlock('@spm', 0, 'ui_spm_group');
      if (spm) __box.appendChild(spm);
    }
    if (!__box.childNodes.length) renderFallback(__box);
    const __html = __box.innerHTML;
    if (__body.innerHTML === __html) return;   /* 输出一致：保留全部现有节点 */
    __body.textContent = '';
    while (__box.firstChild) __body.appendChild(__box.firstChild);
  }
  function renderPanel() {
    if (!UI.host) return;
    renderBody();
    if (UI.search) UI.search.placeholder = t('ui_search_placeholder');
  }
  window.__IB_RENDER_SETTINGS__ = () => {
    try { renderPanel(); } catch (e) {}
    try { syncNativeMerge(); } catch (e) {}
  };
  function refreshMergedBlocks() {
    try { renderPanel(); } catch (e) {}
    try { syncNativeMerge(true); } catch (e) {}
  }
  window.__IB_REFRESH_SETTINGS__ = refreshMergedBlocks;

  function findMenuList(win) {
    if (!win) return null;
    const cands = [];
    Array.prototype.forEach.call(win.querySelectorAll('ul'), ul => {
/* 二级侧边栏不当作主菜单列表。 */
      try { if (ul.closest && ul.closest('.ib-tree-bar')) return; } catch (e) {}
      const lis = Array.prototype.filter.call(ul.children,
        n => String(n.tagName).toLowerCase() === 'li');
      if (!lis.length) return;
      let score = 0;
      if (ul.parentElement && String(ul.parentElement.tagName).toLowerCase() === 'aside') score += 4;
      if (ul.querySelector('.menu-item-activated')) score += 3;
      if (lis.some(li => li.querySelector('span'))) score += 2;
      if (lis.some(li => li.querySelector('button.settings-primary-navigation__item'))) score += 3;
      if (lis.some(li => /mingcute/.test(li.innerHTML))) score += 2;
      if (lis.length >= 4 && lis.length <= 12) score += 1;
      cands.push({ ul, score });
    });
    cands.sort((a, b) => b.score - a.score);
    return cands.length ? cands[0].ul : null;
  }
  function settingsContent(win) {
    return (win && win.querySelector('.settings-content')) || win;
  }
  function nativeMain(content) {
    if (!content) return null;
    try {
      const direct = content.querySelector(':scope > main');
      if (direct && !direct.closest('.ib-host')) return direct;
    } catch (e) {}
    try {
      const list = content.querySelectorAll('main');
      for (let i = 0; i < list.length; i++) {
        if (!list[i].closest('.ib-host')) return list[i];
      }
    } catch (e) {}
    return null;
  }

  function injectIbiliMenuV2(win, ul) {
    if (!ul) return;
    const nativeLis = Array.prototype.filter.call(ul.children, n =>
      String(n.tagName).toLowerCase() === 'li' && !n.hasAttribute('data-ib-cat') &&
      !n.hasAttribute('data-ib-section'));
    const proto = Array.prototype.filter.call(nativeLis, n =>
      !!n.querySelector('button.settings-primary-navigation__item'))[0];
    if (!proto) return;                      /* 结构不符：安静退出 */
    const sig = 'p1e|' + String(lang || '') + '|' + MENU.length + '|' + nativeLis.length;
    const existing = ul.querySelectorAll('li[data-ib-cat], li[data-ib-section]');
    if (existing.length === MENU.length + 1 && ul.__bpSig === sig) return;
    Array.prototype.slice.call(existing).forEach(n => n.remove());

/* 分节标题区分自有分类与站点项。 */
    const sec = document.createElement('li');
    sec.setAttribute('data-ib-section', '1');
    sec.className = 'ib-menu-section';
    sec.textContent = ibiliText('Ibili 增强', 'Ibili');
    ul.appendChild(sec);

    MENU.forEach(m => {
      let li;
      try { li = proto.cloneNode(true); } catch (e) { return; }
      li.setAttribute('data-ib-cat', m.id);
      li.removeAttribute('aria-current');
      const btn = li.querySelector('button.settings-primary-navigation__item');
      if (!btn) return;
      btn.classList.remove('menu-item-activated');
      btn.removeAttribute('aria-current');
      btn.setAttribute('type', 'button');
      btn.setAttribute('title', ibiliText(
        ({ playback:'播放与倍速', shortcuts:'快捷键', gestures:'触控手势',
           tools:'搜索与工具', content:'内容与屏蔽' })[m.id] || m.id, m.id));
      const divs = li.querySelectorAll('button > div');
/* 两个图标 div：未激活(线) / 激活(填充)，清掉 v-show 内联 display */
      if (divs.length >= 2) {
        divs[0].className = m.cls; divs[1].className = m.clsOn;
        divs[0].style.removeProperty('display');
        divs[1].style.removeProperty('display');
      }
      const span = li.querySelector('button span');
      if (span) {
        let label = '';
        try { label = t(m.label); } catch (e) {}
        span.textContent = (label && label !== m.label) ? label : m.label;
      }
/* 点击交给 bindWindow 里既有的 ul 捕获监听（认 data-ib-cat） */
      ul.appendChild(li);
    });
    ul.__bpSig = sig;
  }

  const IB_MENU_TREE = [
    { id:'general', k:'ibMenu_top_general', label:'通用', icon:'settings', glyph:'settings', desc:'语言、会员与维护，脚本的全局偏好', l2:[
      { id:'g_lang', k:'g_lang', label:'界面语言', glyph:'globe', desc:'g_lang', blocks:[['lang',0,'sec_lang']] },
      { id:'g_vip', k:'g_vip', label:'会员权益', glyph:'crown', desc:'g_vip', blocks:[['vip',0,'sec_vip']] },
      { id:'g_eng', k:'g_eng', label:'维护自检', glyph:'wrench', desc:'g_eng', blocks:[['eng',0,'sec_engineer']] }
    ]},
    { id:'playback', k:'ibMenu_top_playback', label:'播放', icon:'play', glyph:'play', desc:'起播、倍速、画面、弹幕与小窗', l2:[
      { id:'p_start', k:'p_start', label:'起播与音量', glyph:'volume', desc:'p_start', blocks:[['play',0,'sec_start']] },
      { id:'p_rate', k:'p_rate', label:'倍速档位', glyph:'speed', desc:'p_rate', blocks:[['play',1,'sec_rate']] },
      { id:'p_table', k:'p_table', label:'倍速档表', glyph:'table', desc:'p_table', blocks:[['@rate',0,'sec_rate_table']] },
      { id:'p_fill', k:'p_fill', label:'画面填充', glyph:'expand', desc:'p_fill', blocks:[['play',2,'sec_fill']] },
      { id:'p_bg', k:'p_bg', label:'后台与小窗', glyph:'pip', desc:'p_bg', blocks:[['play',3,'sec_background']] },
      { id:'p_danmaku', k:'p_danmaku', label:'弹幕联动', glyph:'chat', desc:'p_danmaku', blocks:[['danmaku',0,'sec_danmaku']] },
      { id:'p_player', k:'p_player', label:'播放器外观', glyph:'monitor', desc:'p_player', native:3 }
    ]},
    { id:'pages', k:'ibMenu_top_pages', label:'页面', icon:'layout', glyph:'layout', desc:'首页、顶栏、搜索页与 IP 属地', l2:[
      { id:'pg_home', k:'pg_home', label:'首页布局', glyph:'home', desc:'pg_home', native:1 },
      { id:'pg_topbar', k:'pg_topbar', label:'顶栏组件', glyph:'layers', desc:'pg_topbar', native:2 },
      { id:'pg_spm', k:'pg_spm', label:'搜索页样式', glyph:'search', desc:'pg_spm', blocks:[['@spm',0,'ui_spm_group']] },
      { id:'pg_ip', k:'pg_ip', label:'IP 属地', glyph:'map', desc:'pg_ip', blocks:[['ip',0,'sec_ip']] },
      { id:'pg_cardmenu', k:'pg_cardmenu', label:'更多菜单', glyph:'more', desc:'pg_cardmenu', blocks:[['@cardmenu',0,'sec_cardmenu']] }
    ]},
    { id:'looks', k:'ibMenu_top_looks', label:'外观', icon:'brush', glyph:'brush', desc:'主题、壁纸、素材与艾尔丽丝插画', l2:[
      { id:'l_theme', k:'l_theme', label:'主题外观', glyph:'brush', desc:'l_theme', native:4 },
      { id:'l_char', k:'l_char', label:'聚焦角色', glyph:'star', desc:'l_char', blocks:[['media',0,'charPickerTitle']] },
      { id:'l_media', k:'l_media', label:'素材与截图', glyph:'image', desc:'l_media', blocks:[['media',1,'sec_media']] }
    ]},
    { id:'interact', k:'ibMenu_top_interact', label:'交互', icon:'hand', glyph:'hand', desc:'键位、手势、浮层搜索与界面反馈', l2:[
      { id:'i_keys', k:'i_keys', label:'键位绑定', glyph:'keyboard', desc:'i_keys', blocks:[['keys',0,'sec_shortcuts']] },
      { id:'i_official', k:'i_official', label:'官方键位速查', glyph:'list', desc:'i_official', blocks:[['@official',0,'sec_official_keys']] },
      { id:'i_gesture', k:'i_gesture', label:'触控手势', glyph:'hand', desc:'i_gesture', blocks:[['gesture',0,'sec_gesture']] },
      { id:'i_tune', k:'i_tune', label:'手势灵敏度', glyph:'sliders', desc:'i_tune', blocks:[['gesture',1,'sec_gesture_tune']] },
      { id:'i_tools', k:'i_tools', label:'快捷操作', glyph:'zap', desc:'i_tools', blocks:[['gesture',2,'sec_gesture_tools']] },
      { id:'i_search', k:'i_search', label:'浮层搜索', glyph:'search', desc:'i_search', blocks:[['search',0,'sec_search']] },
      { id:'i_actions', k:'i_actions', label:'搜索动作', glyph:'cursor', desc:'i_actions', blocks:[['search',1,'sec_search_actions']] },
      { id:'i_feedback', k:'i_feedback', label:'界面反馈', glyph:'eye', desc:'i_feedback', blocks:[['ui',0,'grp_interaction']] }
    ]},
    { id:'content', k:'ibMenu_top_content', label:'内容', icon:'filter', glyph:'filter', desc:'推荐过滤、专注模式与屏蔽名单', l2:[
      { id:'c_feed', k:'c_feed', label:'推荐过滤', glyph:'filter', desc:'c_feed', blocks:[['filter',0,'sec_feed']] },
      { id:'c_focus', k:'c_focus', label:'专注模式', glyph:'target', desc:'c_focus', blocks:[['filter',1,'sec_focus']] },
      { id:'c_art', k:'c_art', label:'占位插画', glyph:'palette', desc:'c_art', blocks:[['filter',2,'item_focusImage']] },
      { id:'c_zones', k:'c_zones', label:'屏蔽分区', glyph:'block', desc:'c_zones', blocks:[['filter',3,'sec_focus_zones']] },
      { id:'c_ups', k:'c_ups', label:'屏蔽 UP 主', glyph:'user', desc:'c_ups', blocks:[['filter',4,'sec_focus_ups']] }
    ]},
    { id:'a11y', k:'ibMenu_top_a11y', label:'辅助功能', icon:'wrench', glyph:'wrench', desc:'符合接入标准的外部脚本与扩展', l2:[
      { id:'a_load', k:'a_load', label:'加载选项', glyph:'wrench', desc:'a_load', blocks:[['@addon:__loader__',0]] }
    ]}
  ];
  const IB_NAV_STATE = { top:'general', l2:'g_lang' };
  const IB_NAV_ICONS = {"general":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMyIvPjxwYXRoIGQ9Ik0xOS40IDE1YTEuNyAxLjcgMCAwIDAgLjM0IDEuODhsLjA2LjA2YTIgMiAwIDEgMS0yLjgzIDIuODNsLS4wNi0uMDZBMS43IDEuNyAwIDAgMCAxNSAxOS40YTEuNyAxLjcgMCAwIDAtMSAxLjU1VjIxYTIgMiAwIDEgMS00IDB2LS4wOUExLjcgMS43IDAgMCAwIDkgMTkuNGExLjcgMS43IDAgMCAwLTEuODguMzRsLS4wNi4wNmEyIDIgMCAxIDEtMi44My0yLjgzbC4wNi0uMDZBMS43IDEuNyAwIDAgMCA0LjYgMTVhMS43IDEuNyAwIDAgMC0xLjU1LTFIM2EyIDIgMCAxIDEgMC00aC4wOUExLjcgMS43IDAgMCAwIDQuNiA5YTEuNyAxLjcgMCAwIDAtLjM0LTEuODhsLS4wNi0uMDZhMiAyIDAgMSAxIDIuODMtMi44M2wuMDYuMDZBMS43IDEuNyAwIDAgMCA5IDQuNmExLjcgMS43IDAgMCAwIDEtMS41NVYzYTIgMiAwIDEgMSA0IDB2LjA5QTEuNyAxLjcgMCAwIDAgMTUgNC42YTEuNyAxLjcgMCAwIDAgMS44OC0uMzRsLjA2LS4wNmEyIDIgMCAxIDEgMi44MyAyLjgzbC0uMDYuMDZBMS43IDEuNyAwIDAgMCAxOS40IDljLjE0LjYyLjY3IDEuMDcgMS41NSAxSDIxYTIgMiAwIDEgMSAwIDRoLS4wOWExLjcgMS43IDAgMCAwLTEuNTEgMXoiLz48L3N2Zz4=","playback":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik0xMCA4bDYgNC02IDR6Ii8+PC9zdmc+","speed":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgMTdhOCA4IDAgMSAxIDE2IDAiLz48cGF0aCBkPSJNMTIgMTdsNC01Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxNyIgcj0iMSIvPjwvc3ZnPg==","pages":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iNCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE2IiByeD0iMiIvPjxwYXRoIGQ9Ik0zIDloMThNOCAxNGg4Ii8+PC9zdmc+","looks":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iOCIgY3k9IjEyIiByPSI0Ii8+PHBhdGggZD0iTTEyIDEyaDlNMTggMTJ2NE0xNSAxMnYzIi8+PC9zdmc+","interact":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTQgM2wxNSA5LTcgMS0zIDd6Ii8+PGNpcmNsZSBjeD0iMTciIGN5PSIxOSIgcj0iMiIvPjwvc3ZnPg==","keys":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMiIgeT0iNiIgd2lkdGg9IjIwIiBoZWlnaHQ9IjEyIiByeD0iMiIvPjxwYXRoIGQ9Ik02IDEwaC4wMU0xMCAxMGguMDFNMTQgMTBoLjAxTTE4IDEwaC4wMU03IDE0aDEwIi8+PC9zdmc+","gesture":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTggMTNWNmExLjUgMS41IDAgMCAxIDMgMHY1TTExIDExVjQuNWExLjUgMS41IDAgMCAxIDMgMFYxMU0xNCAxMVY2YTEuNSAxLjUgMCAwIDEgMyAwdjdNOCAxM2wtMi0yYTEuNiAxLjYgMCAwIDAtMi4zIDIuMmw0LjUgNS4zQTUgNSAwIDAgMCAxMiAyMWE1IDUgMCAwIDAgNS01di00Ii8+PC9zdmc+","content":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTkgNmgxMU05IDEyaDExTTkgMThoMTFNNCA2aC4wMU00IDEyaC4wMU00IDE4aC4wMSIvPjwvc3ZnPg==","shield":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDJsOCAzdjZjMCA1LTMuNCA4LjYtOCAxMS00LjYtMi40LTgtNi04LTExVjV6Ii8+PHBhdGggZD0iTTkgMTJsMiAyIDQtNCIvPjwvc3ZnPg==","search":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTEiIGN5PSIxMSIgcj0iNyIvPjxwYXRoIGQ9Ik0xNiAxNmw1IDUiLz48L3N2Zz4=","tools":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE0LjcgNi4zYTQgNCAwIDAgMC01LjQgNS40TDMgMThhMiAyIDAgMCAwIDMgM2w2LjMtNi4zYTQgNCAwIDAgMCA1LjQtNS40bC0zIDMtMy0zeiIvPjwvc3ZnPg==","data":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHJlY3QgeD0iMyIgeT0iMyIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiByeD0iMiIvPjxwYXRoIGQ9Ik03IDN2NmgxMFYzTTcgMjF2LTdoMTB2NyIvPjwvc3ZnPg==","about":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIvPjxwYXRoIGQ9Ik0xMiAxMXY1TTEyIDhoLjAxIi8+PC9zdmc+"};
  var IB_TEXT_MENU_ITEMS = window.__IB_REG__("IB_TEXT_MENU_ITEMS", {"zh-CN":{"general":"基础配置","playback":"播放体验","pages":"页面布局","looks":"视觉外观","interact":"交互操作","content":"内容治理","about":"关于信息","__search__":"查找设置","__finderHint":"搜索全部设置…","__finderEmpty":"没有找到相关设置","pg_cardmenu":"更多菜单","sec_cardmenu":"更多菜单","ibMenu_vip":"会员中心","ibMenu_start":"起播策略","ibMenu_fill":"画面呈现","ibMenu_rates":"倍速控制","ibMenu_danmaku":"弹幕行为","ibMenu_player":"播放器外观","ibMenu_home":"首页布局","ibMenu_topbar":"顶栏组件","ibMenu_spm":"搜索页样式","ibMenu_look":"主题外观","ibMenu_media":"素材外观","ibMenu_keys":"键盘映射","ibMenu_gest":"手势控制","ibMenu_search":"搜索浮层","ibMenu_inter":"交互反馈","ibMenu_focus":"专注模式","sec_focus":"专注模式与屏蔽","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","ibMenu_feed":"推荐流","ibMenu_zones":"分区名单","ibMenu_ups":"屏蔽名单","sec_start":"起播与音量","sec_background":"后台与小窗","sec_rate":"倍速档位","sec_rate_table":"倍速档表","sec_fill":"画面填充","sec_danmaku":"弹幕联动","sec_vip":"会员权益","sec_shortcuts":"键位绑定","sec_official_keys":"官方键位速查","sec_gesture":"触控手势","sec_gesture_tune":"手势灵敏度","sec_gesture_tools":"快捷操作","sec_search":"浮层搜索","sec_search_actions":"搜索动作","sec_media":"素材与截图","grp_feed":"推荐过滤","sec_feed":"推荐刷新","sec_blockedZones":"分区屏蔽","sec_blockedUps":"UP 主屏蔽","grp_interaction":"界面反馈","ui_spm_group":"搜索页模式","sec_all":"全部设置","sec_engineer":"维护自检"},"en":{"general":"Essentials","playback":"Playback","pages":"Page Layout","looks":"Appearance","interact":"Interaction","content":"Content","about":"About","__search__":"Find a Setting","__finderHint":"Search all settings…","__finderEmpty":"No matching settings","pg_cardmenu":"More menu","sec_cardmenu":"More menu","ibMenu_vip":"Membership","ibMenu_start":"Startup","ibMenu_fill":"Picture","ibMenu_rates":"Speed Control","ibMenu_danmaku":"Danmaku","ibMenu_player":"Player Skin","ibMenu_home":"Home Layout","ibMenu_topbar":"Top Bar","ibMenu_spm":"Search Page Style","ibMenu_look":"Theme","ibMenu_media":"Media Skin","ibMenu_keys":"Key Mapping","ibMenu_gest":"Gestures","ibMenu_search":"Search Overlay","ibMenu_inter":"Feedback","ibMenu_focus":"Focus Mode","sec_focus":"Focus Mode & Blocking","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","ibMenu_feed":"Feed","ibMenu_zones":"Blocked Zones","ibMenu_ups":"Blocked Uploaders","sec_start":"Startup & Volume","sec_background":"Background & PiP","sec_rate":"Speed Steps","sec_rate_table":"Speed Table","sec_fill":"Picture Fill","sec_danmaku":"Danmaku Actions","sec_vip":"Membership Perks","sec_shortcuts":"Key Bindings","sec_official_keys":"Built-in Keys","sec_gesture":"Touch Gestures","sec_gesture_tune":"Sensitivity","sec_gesture_tools":"Quick Actions","sec_search":"Overlay Search","sec_search_actions":"Search Actions","sec_media":"Media & Capture","grp_feed":"Feed Filters","sec_feed":"Feed Refresh","sec_blockedZones":"Blocked Zones","sec_blockedUps":"Blocked Uploaders","grp_interaction":"UI Feedback","ui_spm_group":"Search Page Mode","sec_all":"All Settings","sec_engineer":"Maintenance"}}, "dict");
  /* 4.1.9.0 三级分类标题与描述：合并进现有字典，旧键全部保留。 */
  var IB_MENU_EXTRA_85 = window.__IB_REG__("IB_MENU_EXTRA_85", {"zh-CN":{"general":"通用","general_d":"语言、会员与维护，脚本的全局偏好","g_vip":"会员权益","g_vip_d":"大会员权益与状态","g_eng":"维护自检","g_eng_d":"工程自检、备份恢复与版本提醒","playback":"播放","playback_d":"起播、倍速、画面、弹幕与小窗","p_start":"起播与音量","p_start_d":"自动起播、默认音量与记忆","p_rate":"倍速档位","p_rate_d":"35 档倍速与快捷键","p_table":"倍速档表","p_table_d":"逐档查看与自定义倍速","p_fill":"画面填充","p_fill_d":"宽屏、填充与比例适配","p_bg":"后台与小窗","p_bg_d":"后台播放与画中画","p_danmaku":"弹幕联动","p_danmaku_d":"弹幕预设、暂停与增强","p_player":"播放器外观","p_player_d":"播放器皮肤与控制栏","pages":"页面","pages_d":"首页、顶栏、搜索页与 IP 属地","pg_home":"首页布局","pg_home_d":"首页栏目与卡片排列","pg_topbar":"顶栏组件","pg_topbar_d":"顶栏图标、徽标与显隐","pg_spm":"搜索页样式","pg_spm_d":"搜索页模式与背景","pg_ip":"IP 属地","pg_ip_d":"评论区 IP 归属地显示","looks":"外观","looks_d":"主题、壁纸、素材与艾尔丽丝插画","l_theme":"主题外观","l_theme_d":"深浅色、壁纸与遮罩","l_char":"聚焦角色","l_char_d":"搜索框聚焦时的艾尔丽丝立绘","l_media":"素材与截图","l_media_d":"媒体刷新、三连与截帧","interact":"交互","interact_d":"键位、手势、浮层搜索与界面反馈","i_keys":"键位绑定","i_keys_d":"自定义快捷键与冲突避让","i_official":"官方键位速查","i_official_d":"B 站原生快捷键速查表","i_gesture":"触控手势","i_gesture_d":"滑动、长按与手势开关","i_tune":"手势灵敏度","i_tune_d":"阈值、方向与灵敏度","i_tools":"快捷操作","i_tools_d":"手势工具与快捷动作","i_search":"浮层搜索","i_search_d":"页内零导航搜索浮层","i_actions":"搜索动作","i_actions_d":"搜索框动作与零导航","i_feedback":"界面反馈","i_feedback_d":"提示、动画与交互反馈","content":"内容","content_d":"推荐过滤、专注模式与屏蔽名单","c_feed":"推荐过滤","c_feed_d":"推荐流刷新与过滤规则","c_focus":"专注模式","c_focus_d":"总开关、分区查询与三连确认","c_art":"占位插画","c_art_d":"艾尔丽丝插画、提示词与 Dock 按钮","c_zones":"屏蔽分区","c_zones_d":"按分区屏蔽推荐内容","c_ups":"屏蔽 UP 主","c_ups_d":"按 UP 主屏蔽推荐内容","__search___d":"按回车或右侧图标检索全部设置","g_lang":"界面语言","g_lang_d":"切换 Ibili 界面语言与默认语种","g_about":"关于 Ibili","g_about_d":"品牌信息、工程菜单、打赏与项目主页"},"en":{"general":"Essentials","general_d":"Language, membership and maintenance","g_vip":"Membership","g_vip_d":"Membership perks and status","g_eng":"Maintenance","g_eng_d":"Diagnostics, backup and version reminders","playback":"Playback","playback_d":"Startup, speed, picture, danmaku and PiP","p_start":"Startup & Volume","p_start_d":"Autoplay, default volume and memory","p_rate":"Speed Steps","p_rate_d":"35 speed steps and shortcuts","p_table":"Speed Table","p_table_d":"Inspect and customize each step","p_fill":"Picture Fill","p_fill_d":"Widescreen, fill and aspect fit","p_bg":"Background & PiP","p_bg_d":"Background play and picture-in-picture","p_danmaku":"Danmaku Actions","p_danmaku_d":"Danmaku presets, pause and extras","p_player":"Player Skin","p_player_d":"Player skin and control bar","pages":"Pages","pages_d":"Home, top bar, search page and IP location","pg_home":"Home Layout","pg_home_d":"Home sections and card layout","pg_topbar":"Top Bar","pg_topbar_d":"Top bar icons, badges and visibility","pg_spm":"Search Page Style","pg_spm_d":"Search page mode and wallpaper","pg_ip":"IP Location","pg_ip_d":"Show IP location in comments","looks":"Appearance","looks_d":"Theme, wallpaper, art and Iris","l_theme":"Theme","l_theme_d":"Light/dark, wallpaper and mask","l_char":"Focus Character","l_char_d":"Iris art shown on search focus","l_media":"Media & Capture","l_media_d":"Media refresh, triple and capture","interact":"Interaction","interact_d":"Keys, gestures, overlay search and feedback","i_keys":"Key Bindings","i_keys_d":"Custom shortcuts and conflict handling","i_official":"Built-in Keys","i_official_d":"Bilibili built-in key reference","i_gesture":"Touch Gestures","i_gesture_d":"Swipes, long press and toggles","i_tune":"Sensitivity","i_tune_d":"Thresholds, direction and sensitivity","i_tools":"Quick Actions","i_tools_d":"Gesture tools and quick actions","i_search":"Overlay Search","i_search_d":"In-page search without navigation","i_actions":"Search Actions","i_actions_d":"Search box actions and zero-nav","i_feedback":"UI Feedback","i_feedback_d":"Toasts, animation and feedback","content":"Content","content_d":"Feed filters, Focus mode and block lists","c_feed":"Feed Filters","c_feed_d":"Feed refresh and filter rules","c_focus":"Focus Mode","c_focus_d":"Master switch, zone lookup and confirm","c_art":"Placeholder Art","c_art_d":"Iris art, hint text and Dock button","c_zones":"Blocked Zones","c_zones_d":"Block recommendations by zone","c_ups":"Blocked Uploaders","c_ups_d":"Block recommendations by uploader","__search___d":"Press Enter or the search icon","g_lang":"Language","g_lang_d":"Switch the Ibili UI language and default locale","g_about":"About Ibili","g_about_d":"Brand, engineering menu, donate and project home"}}, "dict");
  Object.keys(IB_MENU_EXTRA_85).forEach(function (L) {
    if (IB_TEXT_MENU_ITEMS[L]) Object.assign(IB_TEXT_MENU_ITEMS[L], IB_MENU_EXTRA_85[L]);
  });
  var IB_SECTION_LABELS_85 = window.__IB_REG__("IB_SECTION_LABELS_85", {"zh-CN":{"sec_vip":"会员权益","sec_engineer":"维护自检","sec_start":"起播与音量","sec_rate":"倍速档位","sec_rate_table":"倍速档表","sec_fill":"画面填充","sec_background":"后台与小窗","sec_danmaku":"弹幕联动","ui_spm_group":"搜索页样式","sec_ip":"IP 属地","charPickerTitle":"聚焦角色","sec_media":"素材与截图","sec_shortcuts":"键位绑定","sec_official_keys":"官方键位速查","sec_gesture":"触控手势","sec_gesture_tune":"手势灵敏度","sec_gesture_tools":"快捷操作","sec_search":"浮层搜索","sec_search_actions":"搜索动作","grp_interaction":"界面反馈","sec_feed":"推荐过滤","sec_focus":"专注模式","item_focusImage":"占位插画","sec_focus_zones":"屏蔽分区","sec_focus_ups":"屏蔽 UP 主","sec_lang":"界面语言","sec_about":"关于 Ibili"},"en":{"sec_vip":"Membership","sec_engineer":"Maintenance","sec_start":"Startup & Volume","sec_rate":"Speed Steps","sec_rate_table":"Speed Table","sec_fill":"Picture Fill","sec_background":"Background & PiP","sec_danmaku":"Danmaku Actions","ui_spm_group":"Search Page Style","sec_ip":"IP Location","charPickerTitle":"Focus Character","sec_media":"Media & Capture","sec_shortcuts":"Key Bindings","sec_official_keys":"Built-in Keys","sec_gesture":"Touch Gestures","sec_gesture_tune":"Sensitivity","sec_gesture_tools":"Quick Actions","sec_search":"Overlay Search","sec_search_actions":"Search Actions","grp_interaction":"UI Feedback","sec_feed":"Recommendation filter","sec_focus":"Focus Mode","item_focusImage":"Placeholder Art","sec_focus_zones":"Blocked Zones","sec_focus_ups":"Blocked Uploaders","sec_lang":"Language","sec_about":"About Ibili"}}, "dict");
  var IB_SECTION_META_85 = {"sec_vip": {"g": "crown", "d": "g_vip"}, "sec_engineer": {"g": "wrench", "d": "g_eng"}, "sec_start": {"g": "volume", "d": "p_start"}, "sec_rate": {"g": "speed", "d": "p_rate"}, "sec_rate_table": {"g": "table", "d": "p_table"}, "sec_fill": {"g": "expand", "d": "p_fill"}, "sec_background": {"g": "pip", "d": "p_bg"}, "sec_danmaku": {"g": "chat", "d": "p_danmaku"}, "ui_spm_group": {"g": "search", "d": "pg_spm"}, "sec_ip": {"g": "map", "d": "pg_ip"}, "charPickerTitle": {"g": "star", "d": "l_char"}, "sec_media": {"g": "image", "d": "l_media"}, "sec_shortcuts": {"g": "keyboard", "d": "i_keys"}, "sec_official_keys": {"g": "list", "d": "i_official"}, "sec_gesture": {"g": "hand", "d": "i_gesture"}, "sec_gesture_tune": {"g": "sliders", "d": "i_tune"}, "sec_gesture_tools": {"g": "zap", "d": "i_tools"}, "sec_search": {"g": "search", "d": "i_search"}, "sec_search_actions": {"g": "cursor", "d": "i_actions"}, "grp_interaction": {"g": "eye", "d": "i_feedback"}, "sec_feed": {"g": "filter", "d": "c_feed"}, "sec_focus": {"g": "target", "d": "c_focus"}, "item_focusImage": {"g": "palette", "d": "c_art"}, "sec_focus_zones": {"g": "block", "d": "c_zones"}, "sec_focus_ups": {"g": "user", "d": "c_ups"}, "sec_lang": {"g": "globe", "d": "g_lang"}, "sec_about": {"g": "info", "d": "g_about"}};
  function ibMenuDesc(id) {
    var L = IB_MENU_EXTRA_85[String(lang || "")] || IB_MENU_EXTRA_85.en;
    var k = String(id || "") + "_d";
    var v = L && L[k];
    if (!v && L !== IB_MENU_EXTRA_85.en) v = IB_MENU_EXTRA_85.en[k];
    return v || "";
  }

  

  /*新版本提醒开关从原生 About 页迁到手写设置，补齐 11 语文案。 */
  var IB_VR_I18N_86 = window.__IB_REG__("IB_VR_I18N_86", {"zh-CN":["新版本提醒","在插件首页提醒尚未确认的新版本；每个版本只提醒一次。"],"en":["New version reminders","Show unacknowledged version updates on the script home page; each version is shown only once."]}, "array");
  Object.keys(IB_VR_I18N_86).forEach(function (L) { if (!Array.isArray(IB_VR_I18N_86[L])) return;
    if (!IB_TEXT_EXTRA[L]) IB_TEXT_EXTRA[L] = {};
    IB_TEXT_EXTRA[L].item_versionReminder = IB_VR_I18N_86[L][0];
    IB_TEXT_EXTRA[L].item_versionReminder_desc = IB_VR_I18N_86[L][1];
  });

  function ibMenuName(id) {
    var L = IB_TEXT_MENU_ITEMS[String(lang || '')] || IB_TEXT_MENU_ITEMS['en'];
    var v = L && L[id];
    if (!v && L !== IB_TEXT_MENU_ITEMS['en']) v = IB_TEXT_MENU_ITEMS['en'][id];
    return v || '';
  }
  function ibMenuSec(sk) { return ibMenuName(sk) || t(sk); }
  var IB_MENU_ICONS = {
    general:['i-mingcute:settings-3-line','i-mingcute:settings-3-fill','settings'],
    playback:['i-mingcute:play-circle-line','i-mingcute:play-circle-fill','play'],
    pages:['i-mingcute:layout-line','i-mingcute:layout-fill','layout'],
    looks:['i-mingcute:brush-line','i-mingcute:brush-fill','brush'],
    interact:['i-mingcute:hand-line','i-mingcute:hand-fill','hand'],
    content:['i-mingcute:filter-line','i-mingcute:filter-fill','filter'],
    about:['i-mingcute:information-line','i-mingcute:information-fill','info'],
    __search__:['i-mingcute:search-2-line','i-mingcute:search-2-fill','search']
  };
  var IB_MENU_L2_ICONS = [
    ['i-mingcute:home-1-line','home'], ['i-mingcute:download-line','download'],
    ['i-mingcute:crown-line','crown'], ['i-mingcute:play-line','play'],
    ['i-mingcute:fullscreen-line','layout'], ['i-mingcute:speed-line','speed'],
    ['i-mingcute:message-line','message'], ['i-mingcute:monitor-line','monitor'],
    ['i-mingcute:grid-line','grid'], ['i-mingcute:align-left-line','list'],
    ['i-mingcute:keyboard-line','keyboard'], ['i-mingcute:eye-line','eye'],
    ['i-mingcute:image-line','image'], ['i-mingcute:clock-line','clock'],
    ['i-mingcute:lock-line','lock'], ['i-mingcute:refresh-line','refresh'],
    ['i-mingcute:close-circle-line','block'], ['i-mingcute:user-line','user'],
    ['i-mingcute:edit-line','edit'], ['i-mingcute:star-line','star'],
    ['i-mingcute:search-line','search']
  ];
  var IB_MENU_SVG = {
    settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9 7 7 M17 17l2.1 2.1 M19.1 4.9 17 7 M7 17l-2.1 2.1',
    play:'M8 5v14l11-7z', layout:'M3 4h18v16H3z M3 9h18 M9 9v11',
    brush:'M4 20c3 0 4-2 4-4l8-8 2 2-8 8c-2 0-4 1-4 4z M14 6l4 4',
    hand:'M8 13V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 10V6a1.5 1.5 0 0 1 3 0v7 M17 13a5 5 0 0 1-5 5h-1a6 6 0 0 1-6-6v-3a1.5 1.5 0 0 1 3 0',
    filter:'M3 5h18l-7 8v6l-4 2v-8z',
    info:'M12 12v6 M12 8h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
    search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M16 16l5 5',
    crown:'M3 7l4 4 5-7 5 7 4-4v11H3z', download:'M12 3v12 M7 11l5 5 5-5 M4 20h16',
    speed:'M12 12l4-4 M4 18a9 9 0 1 1 16 0 M12 12a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    home:'M3 11l9-8 9 8 M6 10v10h12V10', message:'M4 5h16v11H9l-5 4z',
    monitor:'M3 4h18v13H3z M8 21h8',
    grid:'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    list:'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    keyboard:'M3 6h18v12H3z M7 10h.01 M11 10h.01 M15 10h.01 M7 14h10',
    eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    image:'M3 4h18v16H3z M8 11l3-3 5 5 M16 15h.01',
    clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l3 2',
    lock:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
    refresh:'M20 11a8 8 0 1 0-2 6 M20 5v6h-6',
    block:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M5.6 5.6l12.8 12.8',
    user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21c0-4 3.6-6 8-6s8 2 8 6',
    edit:'M4 20h4l11-11-4-4L4 16z M14 5l4 4',
    star:'M12 3l2.7 5.6 6.3.9-4.5 4.4 1 6.1-5.5-3-5.5 3 1-6.1L3 9.5l6.3-.9z',
    volume:'M4 9v6h4l5 4V5L8 9H4z M17 9a4 4 0 0 1 0 6 M19.5 6.5a7 7 0 0 1 0 11',
    table:'M3 4h18v16H3z M3 9h18 M9 9v11 M15 9v11',
    expand:'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M3 16v5h5 M3 3l6 6 M21 3l-6 6 M3 21l6-6 M21 21l-6-6',
    pip:'M3 5h18v14H3z M12 11h8v7h-8z',
    chat:'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
    layers:'M12 3l9 5-9 5-9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
    map:'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    wrench:'M14 6a4 4 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l9-9 M14 6l-2 2',
    sliders:'M4 7h10 M18 7h2 M4 12h4 M12 12h8 M4 17h12 M20 17h.01 M14 5v4 M8 10v4 M16 15v4',
    zap:'M13 2L4 14h7l-1 8 9-12h-7z',
    cursor:'M5 3l14 8-6 2-2 6z',
    target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    palette:'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2 0-1.5-1-2-1-3 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4-4-6.5-9-6.5Z M7 11h.01 M9.5 7.5h.01 M14.5 7.5h.01 M17 10h.01',
    globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c2.5 2.5 3.8 5.6 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.6-3.8-9S9.5 5.5 12 3Z'
  };
  function ibMenuIconSvg(glyph) {
    var d = IB_MENU_SVG[glyph] || IB_MENU_SVG.settings;
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
      'stroke-linejoin="round" style="display:block;width:20px;height:20px;' +
      'pointer-events:none"><path d="' + d + '"/></svg>';
  }
  function ibMenuEnsureIcons(root) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!root || !root.querySelectorAll) return 0;
    var n = 0, list = root.querySelectorAll('[data-ib-tree-a-glyph]');
    for (var i = 0; i < list.length; i++) {
      var d = list[i], cs = null;
      try { cs = getComputedStyle(d); } catch (e) {}
      var has = cs && ((cs.backgroundImage && cs.backgroundImage !== 'none') ||
                       (cs.webkitMaskImage && cs.webkitMaskImage !== 'none') ||
                       (cs.maskImage && cs.maskImage !== 'none'));
      if (!has && !d.querySelector('svg')) {
        try {
          d.innerHTML = ibMenuIconSvg(d.getAttribute('data-ib-tree-a-glyph'));
          d.classList.add('ib-tree-a-generated'); n++;
        } catch (e) {}
      }
    }
    return n;
  }
  function iaLabel(node) {
    if (!node) return '';
/* 菜单名称统一，旧键仅作搜索别名。 */
    var nv = '';
    try { nv = ibMenuName(node.id); } catch (e) {}
    if (nv) return nv;
    const k = node.k || node.id;
    const v = t(k);
    return (v && v !== k) ? v : (node.label || k);
  }
  function iaIcon(id) { return IB_NAV_ICONS[id] || IB_NAV_ICONS.general; }

  const IB_NAV_TOPS = IB_MENU_TREE.length;
  const IB_NAV_L2S = IB_MENU_TREE.reduce((n,t)=>n+t.l2.length,0);
  try {
    window.__IB_MENU_TREE_INFO__ = {
      tops: IB_NAV_TOPS, l2: IB_NAV_L2S, cloudSyncRemoved: true,
      expanded: true, cloned: true, build: '4.4.0.0',
      stageA: true, stageB: true, stageC: true, selfBuilt: true, nativeUiHidden: true,
      l3: 30, searchTop: true, l2Sidebar: true, reorganized: true,
      aboutRemoved: false, ownAboutRestored: true, languageSplit: true,
      filterRefilled: true, focusDockNative: true, editNavFixed: true,
      ipScenes: 3, ipSceneSwitches: true, spaceBtnsDateRow: true, sideBtnsOffCover: true,
      focusOneWay: true, dockTooltipCentered: true, i18nFullAudit: true,
      irisRenamed: true, irisTransliterated: true, assetsOnMain: true,    };
  } catch (e) {}
  try {
    window.__IB_MENU_DIAG__ = {
      decorate: function () { try { return ibMenuDecorateGroups(); } catch (e) { return 0; } },
      icons: function () { try {
        var w = findWin(), u = findMenuList(w), n = 0;
        n += ibMenuEnsureIcons(u);
        n += ibMenuEnsureIcons(settingsContent(w));
        return n;
      } catch (e) { return 0; } },
      name: ibMenuName, sec: ibMenuSec, l3: 0, finder: false,
      css: function () { try { ibMenuFinderCss(); } catch (e) {} },
/* 一级项去重并补齐缺失项。 */
      dedupe: function () {
        try {
          var w = findWin(), u = findMenuList(w); if (!u) return 0;
          var seen = Object.create(null), n = 0;
          Array.prototype.slice.call(u.querySelectorAll('li[data-ib-tree-top]'))
            .forEach(function (li) {
              var id = li.getAttribute('data-ib-tree-top');
              if (seen[id]) { li.remove(); n++; } else seen[id] = 1;
            });
          iaNativeLis(u).forEach(function (li) {
            try {
              if (!li.hasAttribute('data-ib-native-hidden'))
                li.setAttribute('data-ib-native-hidden', '1');
            } catch (e) {}
          });
          return n;
        } catch (e) { return 0; }
      },
      keepAlive: function () {
        try {
          var w = findWin(); if (!w) return;
          var c = settingsContent(w);
          if (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.v2Search &&
              c && !c.querySelector('.ib-settings-finder')) {
            ibMenuShowFinder();
            try { window.__IB_MENU_STATE__.finderRebuilt =
              (window.__IB_MENU_STATE__.finderRebuilt || 0) + 1; } catch (e) {}
          }
        } catch (e) {}
      }
    };
  } catch (e) {}
  try {
    window.__IB_MENU_STATE__ = {
      native: true, cloned: true, l2Sidebar: true,
      selfMadeSkinRemoved: true, bars: 0, finder: false, finderRebuilt: 0
    };
  } catch (e) {}

  function iaFindL2(l2Id) {
    for (let i = 0; i < IB_MENU_TREE.length; i++) {
      const t = IB_MENU_TREE[i];
      for (let j = 0; j < t.l2.length; j++) if (t.l2[j].id === l2Id) return { top:t, node:t.l2[j] };
    }
    return null;
  }
  function iaNativeLis(ul) {
    return Array.prototype.filter.call(ul.children, n =>
      String(n.tagName).toLowerCase() === 'li' &&
      !n.hasAttribute('data-ib-tree-top') && !n.hasAttribute('data-ib-cat') &&
      !n.hasAttribute('data-ib-section'));
  }
  function iaExpandList(ul) {
    try {
      const aside = ul.closest('aside') || ul.parentElement;
      if (aside && aside.classList) aside.classList.add('ib-tree-expanded');
      ul.classList.add('ib-tree-list');
/* 清掉 早期 inline（重绘时旧节点可能仍带 inline 样式） */
      ['width','max-width','max-height','overflow-y','overflow-x','transform'].forEach(function (k) {
        try { ul.style.removeProperty(k); } catch (e) {}
      });
      if (aside && aside.style) {
        try { aside.style.removeProperty('width'); } catch (e) {}
      }
    } catch (e) {}
    iaApplyCollapse(ul, false);
  }
/* 只切 class。收起态文字隐藏由原生 button>div:last-child{display:none} 负责；
     展开态由我们的 !important 规则打开。绝不写 inline display（会赢过 CSS）。 */
  function iaApplyCollapse(ul, open) {
    if (!ul) return;
    if (open) ul.classList.add('ib-tree-open'); else ul.classList.remove('ib-tree-open');
    
  }
  function iaToggle(ul) {
    if (!ul) return false;
    const on = !ul.classList.contains('ib-tree-open');
    iaApplyCollapse(ul, on);
    try { syncIAActive(); } catch (e) {}
    return on;
  }
/* 触屏没有 hover：收起态下第一次点任意一级项 = 只展开、不切页；
     展开态（或桌面 hover 已展开）点击才正常切页并收起。 */
  /* 输入意图判定：事件优先、能力级次之、设备级末位兜底。
     可信且 pointerType 有效时按本次输入来源定；合成事件按设备级读数保住触屏语义；
     事件缺失或空 pointerType 才用主输入媒体查询决定。只读、无副作用、无需常驻监听。 */
  function ibInputTouch(ev) {
    var pt = '', trusted = false;
    try { pt = (ev && ev.pointerType) || ''; trusted = !!(ev && ev.isTrusted === true); } catch (e) {}
    if (trusted && (pt === 'mouse' || pt === 'touch' || pt === 'pen')) return pt === 'touch';
    if (pt === 'touch') return true;
    if (ev && ev.isTrusted === false) {
      try { return (navigator.maxTouchPoints || 0) > 0; } catch (e) {}
    }
    try {
      var fine = !!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches);
      return (navigator.maxTouchPoints || 0) > 0 && !fine;
    } catch (e) {}
    try { return (navigator.maxTouchPoints || 0) > 0; } catch (e) { return false; }
  }
  function iaScheduleAutoCollapse(ul, ms) {
    try { if (ul.__bpIATimer) clearTimeout(ul.__bpIATimer); } catch (e) {}
    ul.__bpIATimer = setTimeout(function () {
      ul.__bpIATimer = 0;
      try { iaApplyCollapse(ul, false); } catch (e) {}
    }, ms || 1500);
  }
  function iaInstallTapExpand(ul) {
    if (!ul || ul.__bpIATap) return;
    ul.__bpIATap = true;
/* 监听挂在整个 aside 上：点栏内「任意位置」（含 ul 的 padding、li 间隙、
       aside 背景）都能展开；挂 ul 上会漏掉 aside 的空白区。 */
    const box = (ul.closest && ul.closest('aside')) || ul.parentElement || ul;
    const touchLike = function (ev) {
      if (ibInputTouch(ev)) return true;
      try { if (ev.sourceCapabilities && ev.sourceCapabilities.firesTouchEvents) return true; } catch (e) {}
      try { if (ev.pointerType === 'touch') return true; } catch (e) {}
      return false;
    };
    box.addEventListener('click', function (ev) {
      if (ev.isTrusted === false) return;
      const b = ev.target && ev.target.closest ? ev.target.closest('li[data-ib-tree-top] > button') : null;
      const touch = touchLike(ev);
      try { ul.__bpIATapAt = Date.now(); } catch (e) {}
      if (b) {
/* 图标：单击一次即切页；这里只管展开态的收起时机，不碰事件本身 */
        iaApplyCollapse(ul, true);
        if (touch) {
          iaScheduleAutoCollapse(ul, 1500);
          try { window.__IB_IA_AUTO_COLLAPSE_MS__ = 1500; } catch (e) {}
        } else {
          try { if (ul.__bpIATimer) { clearTimeout(ul.__bpIATimer); ul.__bpIATimer = 0; } } catch (e) {}
          setTimeout(function () { try { iaApplyCollapse(ul, false); } catch (e) {} }, 80);
        }
        return;   /* 放行：bindWindow 的捕获监听会 activateIA */
      }
/* 点栏内空白（非图标）：只展开，不切页 */
      if (!box.contains(ev.target)) return;
      iaApplyCollapse(ul, true);
      if (touch) {
        iaScheduleAutoCollapse(ul, 1500);
        try { window.__IB_IA_AUTO_COLLAPSE_MS__ = 1500; } catch (e) {}
      } else {
        setTimeout(function () { try { iaApplyCollapse(ul, false); } catch (e) {} }, 80);
      }
    }, true);
    const onLeave = function () {
      try {
        const tapAt = ul.__bpIATapAt || 0;
        if (ul.__bpIATimer && Date.now() - tapAt < 1500) return;
        if (ul.__bpIATimer) { clearTimeout(ul.__bpIATimer); ul.__bpIATimer = 0; }
        iaApplyCollapse(ul, false);
      } catch (e) {}
    };
    try { box.addEventListener('mouseleave', onLeave, false); } catch (e) {}
    try { ul.addEventListener('mouseleave', onLeave, false); } catch (e) {}
  }

  function iaDressButton(btn, label, iconId, glyph, desc) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!btn) return;
    btn.classList.add('ib-tree-l1');
    btn.setAttribute('type','button');
    btn.setAttribute('title', label);
    btn.removeAttribute('aria-current');
    btn.classList.remove('menu-item-activated');
    ['display','width','height','align-items','overflow','box-sizing',
     'white-space','border-radius'].forEach(k=>btn.style.removeProperty(k));
    btn.style.setProperty('display','flex','important');
    btn.style.setProperty('width','100%','important');
    btn.style.setProperty('min-height','46px','important');
    btn.style.removeProperty('height');
    btn.style.setProperty('align-items','center','important');
    btn.style.setProperty('overflow','hidden','important');
    btn.style.setProperty('box-sizing','border-box','important');
    btn.style.setProperty('white-space','nowrap','important');
    const divs = Array.prototype.filter.call(btn.children,
      n => String(n.tagName).toLowerCase() === 'div');
    for (let i = 0; i < divs.length; i++) {
      const d = divs[i];
      if (i === 0) {
        try {
          d.innerHTML = ibMenuIconSvg(glyph || 'settings');
          d.classList.add('ib-tree-l1-ico');
        } catch (e) {}
        d.classList.remove('ib-tree-icon','ib-tree-a-icon','ib-tree-a-generated');
        d.removeAttribute('data-ib-tree-a-glyph');
        ['-webkit-mask-image','mask-image','-webkit-mask-size','mask-size',
         '-webkit-mask-repeat','mask-repeat','-webkit-mask-position','mask-position',
         'background-color','width','height','flex','margin-left','display',
         'background-image'].forEach(function (k) {
          try { d.style.removeProperty(k); } catch (e) {}
        });
      } else if (i === 1 && divs.length >= 3) {
        d.className = ''; d.style.cssText='';
        d.style.setProperty('display','none','important');
      } else {
/* 文字 div：display 交给原生/展开 CSS，绝不写 inline !important */
        d.style.removeProperty('display');
        d.style.setProperty('flex','1 1 auto','important');
        d.style.setProperty('width','auto','important');
        d.style.setProperty('min-width','0','important');
        d.style.setProperty('white-space','nowrap','important');
        d.style.setProperty('overflow','hidden','important');
        d.style.setProperty('text-overflow','ellipsis','important');
        const sp = d.querySelector('span') || d;
        sp.textContent = label;
        try {
          const old = d.querySelector('.ib-tree-desc');
          if (old) old.remove();
          if (desc) {
            const ds = document.createElement('span');
            ds.className = 'ib-tree-desc';
            ds.textContent = desc;
            d.appendChild(ds);
          }
        } catch (e) {}
        sp.style.setProperty('white-space','nowrap','important');
        sp.style.setProperty('display','inline','important');
        sp.style.setProperty('visibility','visible','important');
      }
    }
  }
  function syncIAActive() {
    try {
      const win = findWin(); if (!win) return;
      const ul = findMenuList(win);
      if (ul) Array.prototype.forEach.call(ul.querySelectorAll('li[data-ib-tree-top] > button'), b => {
        const tid = b.parentElement.getAttribute('data-ib-tree-top');
        const on = tid === '__search__' ? !!IB_NAV_STATE.v2Search : tid === IB_NAV_STATE.top;
        if (b.classList.contains('ib-tree-on') !== on) b.classList.toggle('ib-tree-on', on);
      });
      const bar = win.querySelector('.ib-tree-bar');
      if (bar) Array.prototype.forEach.call(bar.querySelectorAll('[data-ib-tree-l2]'), b => {
        const on = b.getAttribute('data-ib-tree-l2') === IB_NAV_STATE.l2;
        if (b.classList.contains('ib-tree-on') !== on) b.classList.toggle('ib-tree-on', on);
      });
    } catch (e) {}
  }
  function syncIACrumb(topLabel, l2Label, l3Label) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return;
      const crumb = win.querySelector('.settings-breadcrumb');
      if (!crumb) return;
      const sig = String(topLabel) + '|' + String(l2Label) + '|' +
        String(l3Label || '') + '|' + String(lang || '');
      if (crumb.__bpIASig === sig) return;
      crumb.__bpIASig = sig;
      crumb.setAttribute('data-ib-tree-crumb', '1');
      const strongs = crumb.querySelectorAll('strong');
      if (strongs.length) {
        strongs[0].textContent = topLabel;
        for (let i = 1; i < strongs.length; i++) strongs[i].remove();
      } else {
        const s1 = document.createElement('strong'); s1.textContent = topLabel;
        crumb.appendChild(s1);
      }
      const s2 = document.createElement('strong'); s2.textContent = l2Label;
      crumb.appendChild(s2);
      if (l3Label) {
        const s3 = document.createElement('strong');
        s3.setAttribute('data-ib-tree-crumb-l3', '1');
        s3.textContent = l3Label;
        crumb.appendChild(s3);
      }
      try { window.__IB_CRUMB_WRITES__ = (window.__IB_CRUMB_WRITES__ || 0) + 1; } catch (e) {}
    } catch (e) {}
  }

  const IB_NAV_SEARCH_ALIASES = {
    sec_vip:       ['大会员','经验','B 币','B币','领取','VIP','exp','coupon','auto claim'],
    sec_engineer:  ['工程','自检','诊断','菜单','engineer','diagnostics','menu'],
    sec_all:       ['全部设置','所有设置','新增设置','every setting','all settings'],
    sec_start:      ['起播','自动播放','自动起播','音量','autoplay','volume','startup'],
    sec_background: ['后台','后台播放','画中画','小窗','pip','picture in picture','background'],
    sec_rate:       ['倍速','速度','记忆倍速','播放速度','speed','playback rate'],
    sec_rate_table: ['41','35','41档','35档','41 档','35 档','档位','倍速档','speed steps','rate table'],
    sec_fill:       ['铺满','填充','画面','全屏','fill','fit'],
    sec_danmaku:    ['弹幕','三连','一键三连','danmaku','triple'], sec_focus: ['专注模式','专注模式','屏蔽分区','屏蔽UP','focus','study'],
    sec_shortcuts:  ['快捷键','改键','键位','热键','shortcut','keybinding'],
    sec_official_keys:['官方快捷键','官方','只读','built-in','bilibili keys'],
    sec_gesture:    ['手势','长按','触控','gesture','long press'],
    sec_gesture_tune:['灵敏度','阈值','参数','sensitivity','threshold','tuning'],
    sec_gesture_tools:['快捷操作','手势工具','quick action'],
    sec_search:     ['浮层搜索','搜索行为','overlay search','search behavior',
                    '聚焦模式','背景模糊','浮层模糊','blur','focus mode','focus',
                    'S 键','搜索快捷键','智能聚焦'],
    sec_search_actions:['搜索操作','搜索动作','search actions'],
    sec_media:      ['下载','截帧','截图','素材','download','screenshot','media'],
    grp_feed:       ['推荐','推荐过滤','首页过滤','feed','filter','recommend'],
    sec_feed:       ['推荐刷新','刷新推荐','refresh'],
    sec_blockedZones:['屏蔽分区','分区','屏蔽','blocked zones','blocked categories'],
    sec_blockedUps: ['屏蔽 UP 主','屏蔽up主','拉黑','UP 主','blocked uploaders','blocked up'],
    grp_interaction:['页面交互','界面交互','交互提示','interaction','ui behavior'],
    ui_spm_group:   ['搜索页模式','大搜索框','搜索页','search page mode','spm']
  };

  (function () {
    var D = window.IB_TEXT_MAIN || {}, langs = Object.keys(D);
    Object.keys(IB_NAV_SEARCH_ALIASES).forEach(function (k) {
      var a = IB_NAV_SEARCH_ALIASES[k];
      langs.forEach(function (L) {
        var v = D[L] && D[L][k];
        if (v && a.indexOf(v) < 0) a.push(v);
      });
    });
    try {
      window.__IB_IA_ALIAS_LANGS__ = langs.length;
      
    } catch (e) {}
  })();

  function iaBuildSearchIndex() {
    const out = [], seen = {};
    const push = function (o) {
      const key = o.top + '|' + o.l2 + '|' + o.sec + '|' + o.kind;
      if (seen[key]) return; seen[key] = 1; out.push(o);
    };
    IB_MENU_TREE.forEach(function (top) {
      const tl = iaLabel(top);
      push({ top:top.id, l2:top.l2[0].id, sec:'', kind:'top', text:tl,
             topLabel:tl, l2Label:'' });
      top.l2.forEach(function (n) {
        const nl = iaLabel(n);
        push({ top:top.id, l2:n.id, sec:'', kind:'l2', text:nl,
               topLabel:tl, l2Label:nl });
        (n.blocks || []).forEach(function (b) {
          const sk = b[2];
          const label = t(sk);
          const txt = (label && label !== sk) ? label : sk;
          push({ top:top.id, l2:n.id, sec:sk, kind:'sec', text:txt,
                 topLabel:tl, l2Label:nl, alias:IB_NAV_SEARCH_ALIASES[sk] || [] });
        });
      });
    });
    return out;
  }
  let __bpRowIndexCache = null;
  function iaBuildRowIndex() {
    const langKey = String(lang || '');
    if (__bpRowIndexCache && __bpRowIndexCache.lang === langKey) return __bpRowIndexCache.rows;
    const rows = [], seen = {};
    try {
      IB_MENU_TREE.forEach(function (top) {
        const tl = iaLabel(top);
        top.l2.forEach(function (n) {
          const nl = iaLabel(n);
          (n.blocks || []).forEach(function (b) {
            const sk = b[2];
            const sv = t(sk), secLabel = (sv && sv !== sk) ? sv : sk;
            let card = null;
            try { card = cardsOf(b[0], b[1]); } catch (e) { return; }
            if (!card || !card.querySelectorAll) return;
            const rr = card.querySelectorAll('.ib-panel-row');
            for (let i = 0; i < rr.length; i++) {
              const name = rr[i].querySelector('.lab .n');
              const desc = rr[i].querySelector('.lab .d');
              const text = String(name && name.textContent || '').trim();
              if (!text) continue;
              const k = top.id + '|' + n.id + '|' + sk + '|' + text;
              if (seen[k]) continue; seen[k] = 1;
              rows.push({
                top:top.id, l2:n.id, sec:sk, kind:'row',
                text:text, rowText:text, secLabel:secLabel,
                desc:String(desc && desc.textContent || '').trim(),
                topLabel:tl, l2Label:nl, alias:[]
              });
            }
          });
        });
      });
    } catch (e) {}
    __bpRowIndexCache = { lang:langKey, rows:rows };
    try { window.__IB_IA_ROWS__ = rows.length; } catch (e) {}
       /* 索引可观测 */
    return rows;
  }
  function iaBuildMenuRowIndex() {
    const out = [], seen = Object.create(null);
    const LOC = Object.create(null);
    try {
      IB_MENU_TREE.forEach(function (top) {
        top.l2.forEach(function (n2) {
          (n2.blocks || []).forEach(function (b) {
            if (!LOC[b[2]]) LOC[b[2]] = { top: top.id, l2: n2.id,
              tl: iaLabel(top), nl: iaLabel(n2) };
          });
        });
      });
    } catch (e) {}
    const pushRows = function (c, secKey) {
      if (!c || !c.querySelectorAll) return;
      const loc = LOC[secKey] || null;
      const sv = t(secKey), secLabel = (sv && sv !== secKey) ? sv : secKey;
      const rr = c.querySelectorAll('.ib-panel-row');
      for (let i = 0; i < rr.length; i++) {
        const name = rr[i].querySelector('.lab .n');
        const desc = rr[i].querySelector('.lab .d');
        const text = String(name && name.textContent || '').trim();
        if (!text) continue;
        const k = (loc ? loc.top + '|' + loc.l2 : secKey) + '|' + secLabel + '|' + text;
        if (seen[k]) continue; seen[k] = 1;
        out.push({
          kind: 'row', text: text, rowText: text, secLabel: secLabel,
          desc: String(desc && desc.textContent || '').trim(),
          top: loc ? loc.top : '', l2: loc ? loc.l2 : '',
          topLabel: loc ? loc.tl : t('ui_search_results'),
          l2Label: loc ? loc.nl : secLabel,
          alias: []
        });
      }
    };
    try {
      const groups = MENU.map(m => m.blocks || [])
        .concat(Object.keys(IB_SECTIONS).map(k => IB_SECTIONS[k] || []));
      groups.forEach(function (blocks) {
        blocks.forEach(function (b) {
          let c = null;
          try { c = cardsOf(b[0], b[1]); } catch (e) { return; }
          pushRows(c, b[2]);
        });
      });
    } catch (e) {}
    return out;
  }
  function iaScanAllRows(win) {
    const out = [], seen = Object.create(null);
    const LOC = Object.create(null);
    try {
      IB_MENU_TREE.forEach(function (top) {
        top.l2.forEach(function (n2) {
          (n2.blocks || []).forEach(function (b) {
            if (!LOC[b[2]]) LOC[b[2]] = { top: top.id, l2: n2.id, sec: b[2] };
          });
        });
      });
    } catch (e) {}
    const labelOf = function (id) {
      try {
        for (let i = 0; i < IB_MENU_TREE.length; i++) {
          if (IB_MENU_TREE[i].id === id) return iaLabel(IB_MENU_TREE[i]);
          for (let j = 0; j < IB_MENU_TREE[i].l2.length; j++)
            if (IB_MENU_TREE[i].l2[j].id === id) return iaLabel(IB_MENU_TREE[i].l2[j]);
        }
      } catch (e) {}
      return '';
    };
    try {
      const nodes = win.querySelectorAll('.ib-panel-row, [data-settings-title]');
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        try {
          if (n.closest && n.closest('[data-ib-tree-search], .settings-search-results, ' +
              '.settings-search-result-section, .settings-search-empty, ' +
              '#ib-unified-results')) continue;
        } catch (e) {}
        try { if (!n.classList.contains('ib-panel-row') && !n.hasAttribute('data-settings-title')) continue; } catch (e) {}
        try { if (n.closest && n.closest('.ib-tree-native-hidden, [hidden]')) continue; } catch (e) {}
        try {
          const cs0 = getComputedStyle(n);
          if (cs0 && (cs0.display === 'none' || cs0.visibility === 'hidden')) continue;
        } catch (e) {}
        let loc = null;
        try {
          const secEl = n.closest('[data-ib-tree-sec]');
          if (secEl) loc = LOC[secEl.getAttribute('data-ib-tree-sec')];
        } catch (e) {}
        if (!loc) {
          try {
            const card0 = n.closest('.ib-panel-card, .b-settings-item-group, section');
            const tt0 = card0 && card0.querySelector('.ib-card-title, .group-title, h2');
            const tx = String(tt0 && tt0.textContent || '').trim();
            if (tx) Object.keys(LOC).forEach(function (k) {
              if (!loc && t(k) === tx) loc = LOC[k];
            });
          } catch (e) {}
        }
        if (!loc) {
          try {
            loc = {
              top: (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.top) || 'general',
              l2: (typeof IB_NAV_STATE !== 'undefined' && IB_NAV_STATE.l2) || 'ibMenu_vip',
              sec: 'sec_all'
            };
          } catch (e) { loc = { top: 'general', l2: 'ibMenu_vip', sec: 'sec_all' }; }
        }
        let text = '';
        try {
          const t1 = n.querySelector('.lab .n, .settings-item-title, .n');
          text = String((t1 && t1.textContent) || n.getAttribute('data-settings-title') || '').trim();
        } catch (e) {}
        if (!text || (window.IB_B413 && window.IB_B413.hiddenRow(n, text))) continue;
        let desc = '';
        try { const d1 = n.querySelector('.lab .d, .settings-item-desc, .d'); desc = String(d1 && d1.textContent || '').trim(); } catch (e) {}
        let card = null, sec = '';
        try { card = n.closest('.ib-panel-card, .b-settings-item-group, section'); } catch (e) {}
        try {
          const tt = card && card.querySelector('.ib-card-title, .group-title, h2');
          sec = String(tt && tt.textContent || '').trim();
        } catch (e) {}
        const key = text + '|' + sec + '|' + desc;
        if (seen[key]) continue; seen[key] = 1;
        out.push({ top:loc.top, l2:loc.l2, sec:loc.sec, kind:'row',
          text:text, rowText:text, secLabel:sec || labelOf(loc.l2),
          desc:desc, topLabel:labelOf(loc.top), l2Label:labelOf(loc.l2), alias:[] });
      }
    } catch (e) {}
    
    return out;
  }
  const IB_NAV_SEARCH_STATE = { hits:0, last:'', installed:false, renders:0 };
  try { window.__IB_IA_SEARCH__ = IB_NAV_SEARCH_STATE; } catch (e) {}
  try {
    window.__IB_IA_DIAG__ = {
      tops: IB_NAV_TOPS, l2: IB_NAV_L2S, index: iaBuildSearchIndex().length,
      dupBlocks: 0, dupNative: 0,
/* 三级项命名与图标优先规则 */
      l3: Object.keys(IB_NAV_SEARCH_ALIASES).length, stageA: true, stageB: true,
      l2Sidebar: true, nativeUI: true,
      searchTop: true, names: 'v2', icons: 'native-only'
    };
  } catch (e) {}
  function iaSearchGoto(win, input, h) {
/* 退出原生搜索：清 input 并派 input 事件让 Vue 的 isSearching 翻回 false */
    try { input.value = ''; input.dispatchEvent(new Event('input', { bubbles:true })); } catch (e) {}
    try {
      Array.prototype.forEach.call(win.querySelectorAll('[data-ib-tree-search]'), n => n.remove());
      const empty = win.querySelector('.settings-search-empty');
      if (empty && empty.style) empty.style.removeProperty('display');
    } catch (e) {}
    setTimeout(function () {
      try { activateIA(h.top, h.l2); } catch (e) {}
      try { syncIACrumb(h.topLabel || '', h.l2Label || ''); } catch (e) {}
      if (!h.sec) return;
      setTimeout(function () {
        try {
          const content = settingsContent(win);
          let target = content.querySelector('[data-ib-tree-sec="' + h.sec + '"]');
          if (!target && h.rowText) {
            const rows = content.querySelectorAll('.ib-panel-row');
            for (let i = 0; i < rows.length; i++) {
              const n = rows[i].querySelector('.lab .n');
              if (n && String(n.textContent || '').trim() === h.rowText) { target = rows[i]; break; }
            }
          }
          if (!target) {
            const nodes = content.querySelectorAll(
              '.ib-sec-title, summary, .group-title, .b-settings-item .settings-item-title, h3, h4');
            for (let i = 0; i < nodes.length; i++) {
              if (String(nodes[i].textContent || '').indexOf(h.text) >= 0) { target = nodes[i]; break; }
            }
          }
          if (!target) return;
          try { target.scrollIntoView({ block:'center', behavior:'smooth' }); } catch (e) {}
          try {
            target.classList.add('ib-tree-flash');
            setTimeout(function () { target.classList.remove('ib-tree-flash'); }, 1700);
          } catch (e) {}
        } catch (e) {}
      }, 260);
    }, 70);
  }
  function installIASearchBridge(win) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!win) return false;
    let input = null;
    try {
      const u = window.__IB_SEARCH_INPUT__;
      if (u && u.isConnected && win.contains(u) &&
          u.getAttribute('data-ib-search-dup') !== '1') input = u;
    } catch (e) {}
    if (!input) {
      try {
        input = win.querySelector(
          '.settings-header input[type="search"]:not([data-ib-search-dup]), ' +
          '.settings-search input[type="search"]:not([data-ib-search-dup])');
      } catch (e) {}
    }
    if (!input) {
      const list = win.querySelectorAll('input[type="search"]');
      for (let i = 0; i < list.length; i++) {
        const n = list[i];
        try { if (n.getAttribute('data-ib-search-dup') === '1') continue; } catch (e) {}
        try { if (n.closest && n.closest('.ib-host')) continue; } catch (e) {}
        try { if (n.classList && n.classList.contains('ib-panel-search')) continue; } catch (e) {}
        input = n; break;
      }
    }
    if (!input) return false;                 /* Vue 晚渲染 → 由 ensureInjected 重试 */
    if (win.__bpIASearchBound) return true;
    win.__bpIASearchBound = true;
    IB_NAV_SEARCH_STATE.installed = true;
    try {
      UI.search = input;
      if (!input.__ibiliQueryBound) {
        input.__ibiliQueryBound = true;
        ibBindSearchSubmit(input, function (q) {
          try { query = String(q || '').toLowerCase(); renderBody(); } catch (e) {}
        });
      }
    } catch (e) {}
    try {
      IB_NAV_SEARCH_STATE.nativeInput = !input.closest('.ib-host') &&
                                    !input.classList.contains('ib-panel-search');
    } catch (e) { IB_NAV_SEARCH_STATE.nativeInput = true; }
    let rendering = false;
    const clearOurs = function () {
      try {
        Array.prototype.forEach.call(win.querySelectorAll('[data-ib-tree-search]'), n => n.remove());
      } catch (e) {}
    };
    const ibiliUnifiedChrome = function (q) {
      const content = settingsContent(win);
      const host = content.querySelector('.ib-host') || win.querySelector('.ib-host');
      const saved = win.__ibiliSearchSaved || (win.__ibiliSearchSaved = []);
      function force(node, props) {
        if (!node) return;
        let touched = false;
        props.forEach(function (p) {
          let cur = '', pri = '';
          try { cur = node.style.getPropertyValue(p[0]);
                pri = node.style.getPropertyPriority(p[0]); } catch (e) { return; }
          if (cur === p[1] && pri === 'important') return;
          if (!node.__ibiliForced) {
            try { node.__ibiliSavedStyle = node.getAttribute('style') || ''; } catch (e) {}
            node.__ibiliForced = '1';
            saved.push(node);
          }
          try { node.style.setProperty(p[0], p[1], 'important'); touched = true; } catch (e) {}
        });
        return touched;
      }
      function restore() {
        saved.forEach(function (n) {
          try {
            if (n.__ibiliSavedStyle) n.setAttribute('style', n.__ibiliSavedStyle);
            else n.removeAttribute('style');
          } catch (e) {}
          try { delete n.__ibiliForced; } catch (e) {}
        });
        saved.length = 0;
        try {
          const d0 = content.querySelector('#ib-unified-results');
          if (d0) d0.remove();
        } catch (e) {}
        try { window.__IB_SEARCH_DOCK__ = null; } catch (e) {}
      }
      if (!q) { restore(); return null; }
      if (host) force(host, [['display', 'none']]);
      const allDocks = Array.prototype.slice.call(
        win.querySelectorAll('.settings-search-results'));
      let dock = null, best = -1, ours = false;
      allDocks.forEach(function (d) {
        let score = 0;
        try {
          score = d.querySelectorAll(
            '.settings-search-match, .b-settings-item, .ia-search-item').length;
        } catch (e) {}
        if (score > best) { best = score; dock = d; }
        let n = d, guard = 0;
        while (n && guard++ < 8) {
          force(n, [['display', n === d ? 'flex' : 'block'],
                    ['visibility', 'visible'], ['opacity', '1']]);
          if (n === content || !n.parentElement) break;
          n = n.parentElement;
          if (n === content) break;
        }
        try {
          d.style.setProperty('flex-direction', 'column', 'important');
          d.style.setProperty('gap', 'var(--ib-space-6, 1.5rem)', 'important');
        } catch (e) {}
      });
      if (!dock) {
        dock = content.querySelector('#ib-unified-results');
        if (!dock) {
          dock = document.createElement('div');
          dock.id = 'ib-unified-results';
          dock.className = 'settings-search-results';
          dock.setAttribute('data-ib-tree-search-dock', '1');
          const bar = content.querySelector(':scope > .ib-tree-bar');
          if (bar && bar.nextSibling) content.insertBefore(dock, bar.nextSibling);
          else content.appendChild(dock);
        }
        ours = true;
        force(dock, [['display', 'flex'], ['visibility', 'visible'], ['opacity', '1']]);
        try { dock.style.setProperty('flex-direction', 'column', 'important'); } catch (e) {}
      }
      try {
        const empty = win.querySelector('.settings-search-empty');
        if (empty && empty.style) empty.style.setProperty('display', 'none', 'important');
      } catch (e) {}
      try {
        window.__IB_SEARCH_DOCK__ = dock;
        window.__IB_P2E__ = window.__IB_P2E__ || {};
        window.__IB_P2E__.dockOurs = ours;
        window.__IB_P2E__.forcedNodes = saved.length;
      } catch (e) {}
      return dock;
    };
    const render = function () {
      if (rendering) return;
      rendering = true;
      try {
        const q = String(input.value || '').trim();
        clearOurs();
        const dock = ibiliUnifiedChrome(q);
        IB_NAV_SEARCH_STATE.last = q;
        if (!q) { IB_NAV_SEARCH_STATE.hits = 0; return; }
        const ql = q.toLowerCase();
        let rowIdx = [];
        try { rowIdx = iaBuildRowIndex(); } catch (e) {}
        try { rowIdx = rowIdx.concat(iaBuildMenuRowIndex()); } catch (e) {}
        try { window.__IB_FULL_INDEX__ = rowIdx.slice(); } catch (e) {}
        IB_NAV_SEARCH_STATE.rows = rowIdx.length;
        const scored = [];
        const allIdx = iaBuildSearchIndex().concat(rowIdx, iaScanAllRows(win),
          (window.__IB_FULL_INDEX__ || []));
        const dedup = Object.create(null);
        allIdx.forEach(function (x) {
          const hay = [x.text, x.topLabel, x.l2Label, x.secLabel || '',
                       x.desc || '', (x.alias || []).join(' ')]
                      .filter(Boolean).join(' ').toLowerCase();
          const dk = x.text + '|' + (x.secLabel || '') + '|' + (x.desc || '');
          if (dedup[dk]) return; dedup[dk] = 1;   
          if (hay.indexOf(ql) < 0) return;
          const tt = String(x.text || '').toLowerCase();
          let sc = (tt === ql) ? 100 : (tt.indexOf(ql) === 0) ? 80 :
                   (tt.indexOf(ql) >= 0) ? 60 : 20;
          if (x.kind === 'row') sc -= 2;
          scored.push({ x:x, sc:sc });
        });
        scored.sort(function (a, b) { return b.sc - a.sc; });
        const uniq = [], useen = Object.create(null);
        scored.forEach(function (o) {
          const k = (o.x.text || '') + '|' + (o.x.secLabel || '') + '|' + (o.x.desc || '');
          if (useen[k]) return; useen[k] = 1; uniq.push(o);
        });
        scored.length = 0;
        uniq.forEach(function (o) { scored.push(o); });
        try { IB_NAV_SEARCH_STATE.indexed = allIdx.length; IB_NAV_SEARCH_STATE.allRows = iaScanAllRows(win).length; } catch (e) {}
        scored.sort(function (a, b) { return b.sc - a.sc; });
        const hits = scored.slice(0, 40).map(function (o) { return o.x; });
        IB_NAV_SEARCH_STATE.hits = hits.length;
        IB_NAV_SEARCH_STATE.renders++;
        if (!hits.length) {
          try {
            const empty0 = win.querySelector('.settings-search-empty');
            const nativeHit = dock && dock.querySelector(
              '.settings-search-match, .b-settings-item, .ia-search-item');
            if (empty0 && empty0.style) {
              if (nativeHit) empty0.style.setProperty('display', 'none', 'important');
              else empty0.style.removeProperty('display');
            }
          } catch (e) {}
          return;
        }
        const box = dock || win.querySelector('.settings-content') || win;
        const sec = document.createElement('section');
        sec.className = 'settings-search-result-section';
        sec.setAttribute('data-ib-tree-search', '1');
        const head = document.createElement('div');
        head.className = 'settings-search-result-source';
        head.textContent = t('ui_search_results');
        sec.appendChild(head);
        hits.forEach(function (h) {
          const item = document.createElement('div');
          item.className = 'b-settings-item settings-search-match ia-search-item' +
                           (h.kind === 'row' ? ' ia-search-row' : '');
          item.setAttribute('data-settings-title', h.text);
          if (h.rowText) item.setAttribute('data-ib-tree-row', h.rowText);
          const row = document.createElement('div');
          row.className = 'b-settings-item-row settings-item-content';
          const left = document.createElement('div'); left.className = 'left-content';
          const title = document.createElement('div');
          title.className = 'settings-item-title'; title.textContent = h.text;
          const desc = document.createElement('div');
          desc.className = 'settings-item-desc';
          desc.textContent = '设置 › ' + (h.topLabel || '') +
                             (h.l2Label ? ' › ' + h.l2Label : '') +
                             (h.kind === 'row' && h.secLabel
                               ? ' · ' + h.secLabel : '');
          left.appendChild(title); left.appendChild(desc);
          const right = document.createElement('div'); right.className = 'right-content';
          const go = document.createElement('button');
          go.type = 'button'; go.className = 'ia-search-go';
          go.textContent = '›';
          go.setAttribute('aria-label', h.text);
          row.appendChild(left); row.appendChild(right);
          right.appendChild(go); item.appendChild(row);
          const jump = function (ev) {
            try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
            iaSearchGoto(win, input, h);
          };
          item.addEventListener('click', jump, true);
          go.addEventListener('click', jump, true);
          sec.appendChild(item);
        });
        box.appendChild(sec);
/* 原生「没有找到」与我们的结果不能并存 */
        try {
          const empty = win.querySelector('.settings-search-empty');
          if (empty && empty.style) empty.style.setProperty('display','none','important');
        } catch (e) {}
      } finally { rendering = false; }
    };
    ibBindSearchSubmit(input, function (q) { try { render(q); } catch (e) {} });
/* Vue 重渲染会清空 .settings-search-results → 补回，且不自激 */
    try {
      const mo = new MutationObserver(function () {
        if (String(input.value || '').trim() && !win.querySelector('[data-ib-tree-search]')) render();
      });
      mo.observe(win.querySelector('.settings-content') || win,
                 { childList:true, subtree:true });
    } catch (e) {}
    render();
    return true;
  }

  function iaForceBarVisible() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return false;
      const bar = settingsContent(win).querySelector(':scope > .ib-tree-bar') ||
                  win.querySelector('.ib-tree-bar');
      if (!bar) return false;
      if (bar.__ibiliBarForced === '1') return true;
      [['display', 'flex'], ['visibility', 'visible'], ['opacity', '1'],
       ['flex-direction', 'column'], ['flex-wrap', 'nowrap'],
       ['z-index', '6'], ['pointer-events', 'auto']].forEach(function (p) {
        try { bar.style.setProperty(p[0], p[1], 'important'); } catch (e) {}
      });
      try { if (bar.hasAttribute('hidden')) bar.removeAttribute('hidden'); } catch (e) {}
      try { if (bar.hasAttribute('aria-hidden')) bar.removeAttribute('aria-hidden'); } catch (e) {}
      
      try { if (bar.classList.contains('ib-hidden')) bar.classList.remove('ib-hidden'); } catch (e) {}
      bar.__ibiliBarForced = '1';
      try {
        window.__IB_P2D__ = window.__IB_P2D__ || {};
        window.__IB_P2D__.barForced = (window.__IB_P2D__.barForced || 0) + 1;
      } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  const IB_NAV_L2_ICONS = [
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M10 9l5 3-5 3z"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h7"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M9 18h6"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4m0-12.8-1.4 1.4m-10 10-1.4 1.4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 3l2.4 5.4L20 9l-4 3.9.9 5.6-4.9-2.7-4.9 2.7.9-5.6L4 9l5.6-.6z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z"/><path d="M9 9h6v6H9z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L21 21"/></svg>'
  ];
/* 每个设置项独立成组，沿用站点分组样式。 */
  function ibMenuDecorateGroups() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      var win = findWin(); if (!win) return 0;
      var content = settingsContent(win); if (!content) return 0;
      var hit = iaFindL2(IB_NAV_STATE.l2);
      if (!hit || !hit.node.blocks) return 0;
      var blocks = hit.node.blocks, n = 0;
      var cards = content.querySelectorAll('.ib-panel-card:not([data-ib-tree-l3])');
      for (var i = 0; i < cards.length; i++) {
        var b = blocks[i] || blocks[blocks.length - 1];
        var sk = b[2], name = ibMenuSec(sk), card = cards[i];
        var prev = card.previousElementSibling;
        if (prev && prev.classList && prev.classList.contains('ib-tree-b-l3')) {
          prev.textContent = name;
        } else {
          var ttl = document.createElement('h2');
          ttl.className = 'group-title ib-tree-b-l3';
          ttl.setAttribute('data-ib-tree-l3', sk);
          ttl.textContent = name;
          if (card.parentElement) card.parentElement.insertBefore(ttl, card);
        }
        card.setAttribute('data-ib-tree-l3', sk);
        n++;
      }
      try { window.__IB_MENU_DIAG__ && (window.__IB_MENU_DIAG__.l3 = n); } catch (e) {}
      return n;
    } catch (e) { return 0; }
  }
  function ibMenuProtoLi(win, bar) {
    try {
      if (bar && bar.__v3Proto) return bar.__v3Proto.cloneNode(true);
      var u = findMenuList(win);
      var li = u && (iaNativeLis(u)[0] || u.querySelector('li[data-ib-tree-top]'));
      if (!li) return null;
      var c = li.cloneNode(true);
      c.classList.remove('ib-tree-native-hidden');
      c.removeAttribute('data-ib-native-hidden');
      c.removeAttribute('data-ib-tree-top');
      c.removeAttribute('aria-current');
      c.style.removeProperty('display');
      return c;
    } catch (e) { return null; }
  }
  function renderIABar() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try {
      const win = findWin(); if (!win) return;
      const content = settingsContent(win);
      let bar = content.querySelector(':scope > .ib-tree-bar');
      if (!bar) {
        bar = document.createElement('aside');
        bar.className = 'settings-primary-navigation ib-tree-bar ib-tree-b-bar';
        bar.setAttribute('data-ib-tree-bar', '1');
        const list = document.createElement('ul');
        list.className = 'settings-primary-navigation__list ib-tree-b-list';
        bar.appendChild(list);
/* 缓存原生 li 原型：真·复制粘贴图一那一列 */
        var pr = ibMenuProtoLi(win, null);
        if (pr) bar.__v3Proto = pr;
        const main0 = nativeMain(content);
        if (main0 && main0.parentElement === content) content.insertBefore(bar, main0);
        else content.appendChild(bar);
        bar.addEventListener('click', ev => {
          const b = ev.target && ev.target.closest ? ev.target.closest('[data-ib-tree-l2]') : null;
          if (!b) return;
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          activateIA(null, b.getAttribute('data-ib-tree-l2'));
        }, true);
      }
      const top = IB_MENU_TREE.filter(t => t.id === IB_NAV_STATE.top)[0] || IB_MENU_TREE[0];
      const sig = 'v3|' + top.id + '|' + IB_NAV_STATE.l2 + '|' + String(lang || '');
      const list = bar.querySelector('.ib-tree-b-list') || bar;
      if (bar.__bpIASig === sig) { iaForceBarVisible(); return; }
      bar.__bpIASig = sig;
      list.textContent = '';
/* 图一顶部的分组标题（「顶档」那一类），文字用一级新名 */
      const cap = document.createElement('div');
      cap.className = 'ib-tree-b-caption';
      cap.textContent = iaLabel(top);
      list.appendChild(cap);
      const proto = ibMenuProtoLi(win, bar);
      top.l2.forEach((n, ix) => {
        const on = IB_NAV_STATE.l2 === n.id;
        if (!proto) {
          const li = h('li', 'settings-primary-navigation__item');
          li.setAttribute('data-ib-tree-l2', n.id);
          const b = h('button', 'settings-primary-navigation__item' +
            (on ? ' menu-item-activated' : ''));
          b.type = 'button'; b.setAttribute('data-ib-tree-l2', n.id);
          b.appendChild(h('span', '', iaLabel(n)));
          const dd = h('span', 'ib-tree-desc', ibMenuDesc(n.id));
          b.appendChild(dd);
          const ico = h('span', 'ib-tree-l2-ico');
          ico.innerHTML = ibMenuIconSvg(n.glyph || 'settings');
          b.insertBefore(ico, b.firstChild);
          li.appendChild(b); list.appendChild(li); return;
        }
        const li = proto.cloneNode(true);
        li.setAttribute('data-ib-tree-l2', n.id);
        li.classList.remove('menu-item-activated','ib-tree-on');
        if (on) li.classList.add('menu-item-activated');
        li.classList.add('ib-tree-l2');   /* 保留旧 API：搜索/验证/索引仍认它 */
        li.style.setProperty('display','list-item','important');
        const btn = li.querySelector('button.settings-primary-navigation__item') ||
                    li.querySelector('button, a');
        if (btn) {
          btn.setAttribute('data-ib-tree-l2', n.id);
          const ds = Array.prototype.filter.call(btn.children,
            x => String(x.tagName).toLowerCase() === 'div');
/* 图标 div 原样保留；只改最后一个文字 div */
          const tx = ds[ds.length - 1];
          if (tx) {
            tx.style.removeProperty('display');
            const sp = tx.querySelector('span') || tx;
            sp.textContent = iaLabel(n);
            sp.style.removeProperty('display');
            try {
              const old = tx.querySelector('.ib-tree-desc');
              if (old) old.remove();
              const ds = document.createElement('span');
              ds.className = 'ib-tree-desc';
              ds.textContent = ibMenuDesc(n.id);
              tx.appendChild(ds);
            } catch (e) {}
          }
          try {
            const icd = ds[0];
            if (icd) { icd.innerHTML = ibMenuIconSvg(n.glyph || 'settings');
                       icd.classList.add('ib-tree-l2-ico'); }
          } catch (e) {}
        }
        list.appendChild(li);
      });
      iaForceBarVisible();
      try { window.__IB_MENU_STATE__ && (window.__IB_MENU_STATE__.bars =
        (window.__IB_MENU_STATE__.bars || 0) + 1); } catch (e) {}
    } catch (e) {}
  }
  function ibMenuFinderCss() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    var css = '.ib-settings-finder,.ib-settings-finder{display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;justify-content:center!important;min-height:62vh!important;' +
      'gap:18px!important;padding:24px!important;box-sizing:border-box!important;}' +
      '.ib-settings-finder-box,.ib-settings-finder-box{width:min(520px,84%)!important;display:flex!important;' +
      'align-items:center!important;justify-content:center!important;}' +
      '.ib-settings-finder-input,.ib-settings-finder-input{width:100%!important;height:44px!important;' +
      'border-radius:22px!important;border:1px solid var(--ib-border-color,rgba(128,128,128,.3))!important;' +
      'background:var(--ib-fill-2,rgba(128,128,128,.12))!important;' +
      'color:var(--ib-text-1,#18191c)!important;text-align:center!important;' +
      'font-size:16px!important;outline:none!important;padding:0 18px!important;}' +
      '.ib-settings-finder-results-results,.ib-settings-finder{width:min(720px,90%)!important;max-height:42vh!important;' +
      'overflow-y:auto!important;}' +
      '.ib-settings-finder-results .settings-search-result-section{margin-bottom:10px!important;}' +
      '.ib-tree-a-group-title{font-size:15px!important;font-weight:600!important;' +
      'margin:14px 0 8px!important;color:var(--ib-text-1,#18191c)!important;}' +
      '.ib-tree-a-generated{display:inline-flex!important;align-items:center!important;' +
      'justify-content:center!important;color:currentColor!important;}' +
      '.ib-tree-bar.ib-tree-b-bar{position:absolute!important;left:0!important;' +
      'top:0!important;bottom:0!important;width:190px!important;' +
      'display:block!important;padding:12px 8px!important;margin:0!important;' +
      'box-sizing:border-box!important;overflow-y:auto!important;' +
      'overflow-x:hidden!important;z-index:6!important;background:transparent!important;' +
      'border:0!important;backdrop-filter:none!important;' +
      '-webkit-backdrop-filter:none!important;}' +
      '.ib-tree-b-list{display:flex!important;flex-direction:column!important;' +
      'gap:2px!important;width:100%!important;padding:0!important;margin:0!important;' +
      'list-style:none!important;transform:none!important;}' +
      '.ib-tree-b-list > li{display:list-item!important;width:100%!important;' +
      'flex:0 0 auto!important;}' +
      '.ib-tree-b-list > li > button{width:100%!important;}' +
      '.ib-tree-b-list > li > button > div:last-child{display:block!important;' +
      'visibility:visible!important;}' +
      '.ib-tree-b-caption{font-size:12px!important;opacity:.72!important;' +
      'padding:8px 12px 10px!important;white-space:nowrap!important;}' +
      '.ib-tree-b-l3{display:block!important;font-size:15px!important;' +
      'font-weight:600!important;margin:14px 0 8px!important;}' +
/* 右侧内容让出二级侧边栏的宽度（图一比例） */
      '.settings-content > main, .settings-content > .ib-host{' +
      'margin-left:200px!important;}' +
      '.ib-tree-native-hidden,[data-ib-native-hidden="1"]{' +
      'display:none!important;}' +
      '.ib-settings-finder{display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;justify-content:center!important;' +
      'min-height:56vh!important;gap:16px!important;padding:24px!important;' +
      'margin-left:200px!important;box-sizing:border-box!important;' +
      'visibility:visible!important;opacity:1!important;}' +
      '.ib-settings-finder-box{width:min(520px,84%)!important;' +
      'display:flex!important;justify-content:center!important;}' +
      '.ib-settings-finder-input{width:100%!important;height:44px!important;' +
      'border-radius:22px!important;text-align:center!important;' +
      'font-size:16px!important;padding:0 18px!important;}' +
      '.ib-settings-finder-results{width:min(720px,90%)!important;' +
      'max-height:40vh!important;overflow-y:auto!important;}';
    var hosts = [document];
    try {
      var bw = document.getElementById('ib');
      if (bw && bw.shadowRoot) hosts.push(bw.shadowRoot);
    } catch (e) {}
    hosts.forEach(function (r) {
      try {
        if (r.querySelector && r.querySelector('#ib-tree-a-css')) return;
        var st = document.createElement('style');
        st.id = 'ib-tree-a-css'; st.textContent = css;
        (r.head || r.documentElement || r).appendChild(st);
      } catch (e) {}
    });
  }
  function ibMenuFinderRows(win) {
    var out = [], seen = Object.create(null);
    var add = function (o) {
      var k = (o.text || '') + '|' + (o.l3 || '');
      if (seen[k]) return; seen[k] = 1; out.push(o);
    };
    try { iaBuildSearchIndex().forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    try { iaBuildRowIndex().forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    try { iaScanAllRows(win).forEach(function (x) { add({
      text:x.text, top:x.top, l2:x.l2, l3:x.sec, topLabel:x.topLabel, l2Label:x.l2Label
    }); }); } catch (e) {}
    return out;
  }
  function ibMenuShowFinder() {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    try { ibMenuFinderCss(); } catch (e) {}
    var win = findWin(); if (!win) return;
    var content = settingsContent(win); if (!content) return;
    var main = nativeMain(content);
    if (main) try { main.style.setProperty('visibility','hidden','important'); } catch (e) {}
    var old = content.querySelector('.ib-settings-finder');
    if (old) old.remove();
    var wrap = h('div', 'ib-settings-finder');
    wrap.setAttribute('data-ib-tree-finder', '1');
    wrap.style.setProperty('display','flex','important');
    wrap.style.setProperty('visibility','visible','important');
    wrap.style.setProperty('opacity','1','important');
    var box = h('div', 'ib-settings-finder-box settings-search');
    var inp = document.createElement('input');
    inp.type = 'search'; inp.className = 'ib-settings-finder-input';
    inp.placeholder = ibMenuName('__finderHint') || '搜索全部设置…';
    inp.setAttribute('aria-label', ibMenuName('__search__') || '查找设置');
    box.appendChild(inp);
    var res = h('div', 'settings-search-results ib-settings-finder-results');
    res.setAttribute('data-ib-tree-search', '1');
    wrap.appendChild(box); wrap.appendChild(res);
    content.appendChild(wrap);
    var rows = ibMenuFinderRows(win);
    var render = function (q) {
      res.textContent = '';
      var s = String(q || '').trim().toLowerCase();
      if (!s) return;
      var hits = rows.filter(function (r) {
        return String(r.text || '').toLowerCase().indexOf(s) >= 0 ||
               String(ibMenuSec(r.l3) || '').toLowerCase().indexOf(s) >= 0 ||
               String(r.topLabel || '').toLowerCase().indexOf(s) >= 0 ||
               String(r.l2Label || '').toLowerCase().indexOf(s) >= 0;
      }).slice(0, 60);
      if (!hits.length) {
        var em = h('div', 'settings-search-empty', ibMenuName('__finderEmpty') || '没有找到相关设置');
        res.appendChild(em); return;
      }
      hits.forEach(function (x) {
        var sec = h('div', 'settings-search-result-section ib-tree-a-hit');
        sec.setAttribute('data-ib-tree-search', '1');
        var a = h('button', 'settings-search-match');
        a.type = 'button';
        a.textContent = (x.topLabel ? x.topLabel + ' › ' : '') +
          (x.l2Label ? x.l2Label + ' › ' : '') + (ibMenuSec(x.l3) || '') + ' · ' + x.text;
        a.addEventListener('click', function (ev) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
          IB_NAV_STATE.v2Search = false;
          try { activateIA(x.top, x.l2); } catch (e) {}
          setTimeout(function () {
            try { ibMenuDecorateGroups(); } catch (e) {}
            var c = settingsContent(win);
            var g = c && c.querySelector('[data-ib-tree-l3="' + String(x.l3 || '') + '"]');
            if (g && g.scrollIntoView) try { g.scrollIntoView({ block:'center' }); } catch (e) {}
          }, 120);
        }, true);
        sec.appendChild(a); res.appendChild(sec);
      });
    };
    ibBindSearchSubmit(inp, function (q) { try { render(q); } catch (e) {} });
    try { inp.focus(); } catch (e) {}
    try { window.__IB_MENU_DIAG__ && (window.__IB_MENU_DIAG__.finder = true); } catch (e) {}
    try { window.__IB_MENU_STATE__ && (window.__IB_MENU_STATE__.finder = true); } catch (e) {}
  }
  function activateIA(topId, l2Id) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
/* 点「查找设置」显示居中搜索框。 */
    if (topId === '__search__' && !l2Id) {
      IB_NAV_STATE.v2Search = true;
      try { ibMenuShowFinder(); syncIAActive(); } catch (e) {}
      try { syncIACrumb(ibMenuName('__search__'), '', ''); } catch (e) {}
      return;
    }
    if (IB_NAV_STATE.v2Search) {
      IB_NAV_STATE.v2Search = false;
      try {
        var fw = findWin(), fc = settingsContent(fw);
        var f = fc && fc.querySelector('.ib-settings-finder');
        if (f) f.remove();
        var fm = fc && nativeMain(fc);
        if (fm) fm.style.removeProperty('visibility');
/* 二级栏常驻，无需恢复显示。 */
      } catch (e) {}
    }
    let hit = l2Id ? iaFindL2(l2Id) : null;
    if (!hit && topId) {
      const t = IB_MENU_TREE.filter(x => x.id === topId)[0];
      if (t) hit = { top:t, node:t.l2[0] };
    }
    if (!hit) return;
    IB_NAV_STATE.top = hit.top.id; IB_NAV_STATE.l2 = hit.node.id;
    renderIABar(); syncIAActive();
    try {
      const tl = iaLabel(hit.top), nl = iaLabel(hit.node);
      const l3 = hit.node.blocks && hit.node.blocks.length
        ? ibMenuSec(hit.node.blocks[0][2]) : '';
      if (hit.node.native != null) {
/* P2-E：Vue 会在切页后再改一次面包屑，两拍覆盖才稳 */
        setTimeout(function () { try { syncIACrumb(tl, nl, l3); } catch (e) {} }, 90);
        setTimeout(function () { try { syncIACrumb(tl, nl, l3); } catch (e) {} }, 320);
      } else {
        try { syncIACrumb(tl, nl, l3); } catch (e) {}
      }
    } catch (e) {}
    try {
      window.__IB_P2D__ = window.__IB_P2D__ || {};
      window.__IB_P2D__.crumbSyncs = (window.__IB_P2D__.crumbSyncs || 0) + 1;
    } catch (e) {}
    if (hit.node.native != null) {
      try { showNative(); } catch (e) {}
      const win = findWin(); const ul = findMenuList(win);
      if (ul) {
        const lis = iaNativeLis(ul);
        const li = lis[hit.node.native];
        const btn = li && (li.querySelector('button') || li.querySelector('a'));
        if (btn) { try { btn.click(); } catch (e) {} }
      }
      setTimeout(() => { try { syncNativeMerge(); } catch (e) {} }, 60);
    } else if (hit.node.blocks) {
      MENU_BY_ID[hit.node.id] = { id:hit.node.id, label:iaLabel(hit.node), blocks:hit.node.blocks };
      try { showCat(hit.node.id); } catch (e) {}
    }
  }
  function renderUnifiedIA(win, ul) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    if (!ul) return;
    const sig = '4.3.1.0|' + String(lang || '') + '|' + IB_NAV_TOPS + '|' + IB_NAV_L2S;
    if (ul.__bpIASig === sig) { renderIABar(); syncIAActive(); return; }
    const natives = iaNativeLis(ul);
    const proto = Array.prototype.filter.call(natives, n =>
      !!n.querySelector('button.settings-primary-navigation__item'))[0];
    if (!proto) return;   /* 结构不符：安静退出，绝不造第三套皮 */
    Array.prototype.slice.call(ul.querySelectorAll(
      'li[data-ib-tree-top], li[data-ib-cat], li[data-ib-section]')).forEach(n => n.remove());
    iaExpandList(ul);
    iaInstallTapExpand(ul);
    IB_MENU_TREE.forEach(t => {
      let li;
      try { li = proto.cloneNode(true); } catch (e) { return; }
      li.setAttribute('data-ib-tree-top', t.id);
      li.removeAttribute('aria-current');
      li.classList.remove('ib-tree-native-hidden');
      li.removeAttribute('data-ib-native-hidden');
      li.style.setProperty('display','list-item','important');
      li.style.setProperty('width','100%','important');
      li.style.setProperty('flex','0 0 auto','important');
      const btn = li.querySelector('button.settings-primary-navigation__item');
      if (!btn) return;
      iaDressButton(btn, iaLabel(t), t.id, t.glyph, ibMenuDesc(t.id));
      ul.appendChild(li);
    });
