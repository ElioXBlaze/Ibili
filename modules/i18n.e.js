  /* 展开态 = 原生 :hover 的同款浮层；绝对地「不撑开 aside、不粘内容区」 */
  .settings-primary-navigation:hover ul.ib-tree-list,
  ul.ib-tree-list.ib-tree-open {
    position: relative !important; z-index: 40 !important;
    width: calc(var(--settings-primary-nav-expanded-item-width, 190px) +
               var(--settings-primary-nav-inset, 8px) + var(--settings-primary-nav-inset, 8px)) !important;
    max-width: none !important;
    border-radius: var(--ib-radius-2xl, 28px) !important;
    transform: scale(1.05) !important;
    transform-origin: left center !important;
    max-height: min(72vh, 620px) !important;
    overflow-y: auto !important; overflow-x: hidden !important;
    background: var(--ib-elevated-solid, var(--ib-elevated, hsl(0 0% 100% / .96))) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    box-shadow: var(--ib-shadow-3, 0 12px 36px rgba(0,0,0,.16)) !important; }
  /* 收起态：文字彻底藏住（原生规则 + 我们兜底，避免 inline 残留） */
  ul.ib-tree-list:not(.ib-tree-open):not(:hover) .ib-tree-l1 > div:last-child {
    display: none !important; }
  .settings-primary-navigation:hover ul.ib-tree-list .ib-tree-l1 > div:last-child,
  ul.ib-tree-list.ib-tree-open .ib-tree-l1 > div:last-child {
    display: block !important;
    flex: 1 1 auto !important; min-width: 0 !important;
    white-space: nowrap !important; overflow: hidden !important;
    text-overflow: ellipsis !important; }
  ul.ib-tree-list .ib-tree-l1 > div:last-child span {
    display: inline !important; visibility: visible !important; opacity: 1 !important;
    white-space: nowrap !important; }
  .ib-tree-l1 > .ib-tree-icon { flex: 0 0 40px !important;
    margin-left: 0 !important; margin-right: 0 !important; }
  button.ib-tree-on {
    background-color: var(--ib-theme-color-auto, var(--ib-theme-color)) !important;
    color: var(--ib-text-auto, #fff) !important; }
  button.ib-tree-on > .ib-tree-icon { background-color: var(--ib-text-auto, #fff) !important; }
  .ib-tree-bar {
    position: absolute !important; left: 0 !important; top: 0 !important;
    bottom: 0 !important; width: 188px !important; margin: 0 !important;
    display: flex !important; flex-direction: column !important;
    flex-wrap: nowrap !important; gap: 3px !important;
    padding: 14px 10px !important; box-sizing: border-box !important;
    overflow-y: auto !important; overflow-x: hidden !important;
    background: transparent !important; border: 0 !important;
    backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
    z-index: 6 !important; }
  .ib-tree-l2 {
    display: flex !important; align-items: center !important; gap: 10px !important;
    width: 100% !important; box-sizing: border-box !important;
    padding: 9px 12px !important; cursor: pointer !important;
    font-size: 13.5px !important; line-height: 1.4 !important;
    text-align: left !important; white-space: nowrap !important;
    color: var(--ib-text-2, #71757f) !important;
    background: transparent !important; border: 0 !important;
    border-radius: 10px !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tree-l2:hover { background: var(--ib-fill-2, rgba(128,128,128,.14)) !important; }
  .ib-tree-l2-ic { width: 17px !important; height: 17px !important;
    flex: 0 0 17px !important; opacity: .82 !important;
    display: inline-flex !important; align-items: center !important; justify-content: center !important; }
  .ib-tree-l2-ic svg { width: 17px !important; height: 17px !important;
    fill: none !important; stroke: currentColor !important; stroke-width: 1.9 !important;
    stroke-linecap: round !important; stroke-linejoin: round !important; }
  .ib-tree-l2-tx { flex: 1 1 auto !important; min-width: 0 !important;
    overflow: hidden !important; text-overflow: ellipsis !important; }
  button.ib-tree-l2.ib-tree-on {
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border: 0 !important; box-shadow:var(--ib-shadow-3) !important; }
  .ib-tree-l2.ib-tree-on .ib-tree-l2-ic { opacity: 1 !important; }
  .ib-panel-kbd {
    display: inline-block !important; padding: .18rem .5rem !important;
    font-family: ui-monospace, Menlo, monospace !important; font-size: 12px !important;
    color: var(--ib-text-1, #18191c) !important;
    background: var(--ib-fill-2, rgba(128,128,128,.18)) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius-half, 8px) !important; }
  .settings-breadcrumb[data-ib-tree-crumb] strong {
    min-width: 0 !important; overflow: hidden !important;
    text-overflow: ellipsis !important; white-space: nowrap !important; }
  .settings-search-result-section[data-ib-tree-search] {
    display: block !important; min-width: 0 !important;
    padding-bottom: var(--ib-space-6, 1.5rem) !important; }
  [data-ib-tree-search] .settings-search-result-source {
    display: flex !important; align-items: center !important; gap: .4rem !important;
    margin-bottom: .5rem !important; color: var(--ib-text-2, #71757f) !important;
    font-size: 12.5px !important; font-weight: 600 !important; }
  [data-ib-tree-search] .ia-search-item {
    cursor: pointer !important; border-radius: var(--ib-radius-half, 8px) !important;
    background: var(--ib-fill-1, rgba(128,128,128,.08)) !important;
    margin-bottom: .35rem !important; padding: .55rem .8rem !important; }
  [data-ib-tree-search] .ia-search-item:hover {
    background: var(--ib-fill-2, rgba(128,128,128,.16)) !important; }
  [data-ib-tree-search] .settings-item-title {
    color: var(--ib-text-1, #18191c) !important; font-weight: 600 !important; }
  [data-ib-tree-search] .settings-item-desc {
    color: var(--ib-text-2, #71757f) !important; font-size: 12px !important; }
  [data-ib-tree-search] .ia-search-go {
    width: 28px !important; height: 28px !important; line-height: 1 !important;
    font-size: 20px !important; cursor: pointer !important;
    color: var(--ib-theme-color, #00a1d6) !important;
    background: transparent !important; border: 0 !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tree-flash { animation: bpIaFlash 1.6s ease-out !important; }
  @keyframes bpIaFlash {
    0%, 100% { background-color: transparent; }
    18% { background-color: var(--ib-theme-color-20, rgba(0,161,214,.2)); }
  }
  /* 左下角更新入口与多语言弹窗。 */  .version-reminder-dialog{text-align:center!important} .version-reminder-dialog__columns{grid-template-columns:minmax(0,1fr)!important;justify-items:center!important} .version-reminder-dialog__updates{padding-left:0!important;border-left:0!important;padding-top:0!important;text-align:center!important;align-items:center!important} .version-reminder-dialog__intro,.version-reminder-dialog__hint{text-align:center!important} .version-reminder-dialog__links{display:flex!important;flex-direction:column!important;align-items:center!important;width:100%;max-width:420px;margin-left:auto!important;margin-right:auto!important} .version-reminder-dialog__link{justify-content:center!important;text-align:center!important} .version-reminder-dialog__arrow{margin-left:0!important}
  .version-reminder-trigger.ib-update-trigger,.ib-update-trigger { z-index: 60 !important; }
  .ib-update-dialog,.ib-update-dialog { position: fixed !important; inset: 0 !important; z-index: 2147483620 !important;
    display: flex !important; align-items: center !important; justify-content: center !important; }
  .ib-update-dialog[hidden] { display: none !important; }
  .ib-update-mask { position: absolute; inset: 0; background:#0006; }
  .ib-update-card { position: relative; width: min(680px, calc(100vw - 32px)); max-height: calc(100vh - 120px);
    overflow: auto; padding: 22px; border-radius: var(--ib-panel-radius, 16px);
    background: var(--ib-elevated, var(--ib-content-solid, #fff)); color: var(--ib-text-1, #18191c);
    box-shadow: var(--ib-shadow-4, 0 18px 60px rgba(0,0,0,.3));
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%));
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)); }
  .ib-update-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .ib-update-head strong { font-size: 18px; font-weight: 700; }
  .ib-update-head small { color: var(--ib-text-2, #71757f); }
  .ib-update-x { margin-left: auto; border: 0; background: transparent; cursor: pointer;
    font-size: 24px; line-height: 1; color: var(--ib-text-2, #71757f);
    -webkit-appearance: none; appearance: none; }
  .ib-update-desc { margin: 14px 0 18px; color: var(--ib-text-2, #71757f); line-height: 1.6; }
  .ib-update-links { display: grid; gap: 10px; }
  .ib-update-links a { display: flex; flex-direction: column; gap: 3px; text-decoration: none;
    padding: 11px 14px; border-radius: var(--ib-radius, 10px);
    background: var(--ib-fill-1, rgba(128,128,128,.08)); color: var(--ib-text-1, #18191c); }
  .ib-update-links a:hover { background: var(--ib-fill-2, rgba(128,128,128,.16)); }
  .ib-update-links small { color: var(--ib-text-2, #71757f); }
  .ib-update-hint { margin: 16px 0 12px; font-size: 12px; color: var(--ib-text-3, #9499a0); }
  .ib-update-ok { width: 100%; padding: 11px; border: 0; border-radius: var(--ib-radius, 10px);
    cursor: pointer; font-weight: 600; color: #fff; background: var(--ib-theme-color, #00a1d6);
    -webkit-appearance: none; appearance: none; }
  .ib-tree-bar + main .ib-sec > summary.ib-sec-title,
  .ib-host .ib-sec > summary.ib-sec-title {
    font-weight: 600 !important; color: var(--ib-text-1, #18191c) !important; }
  li.ib-menu-section[data-ib-section] {
    list-style: none !important; flex: 0 0 auto !important;
    padding: .55rem .75rem .2rem !important; margin: 0 !important;
    font-size: 11px !important; font-weight: 600 !important; letter-spacing: .06em;
    color: var(--ib-text-3, #9297a0) !important;
    white-space: nowrap !important; overflow: hidden !important;
    text-overflow: ellipsis !important; pointer-events: none !important; }
  /* 注入项沿用按钮结构，激活态由类名控制。 */
  #settings-window aside ul > li[data-ib-cat] {
    border: 0 !important; background: transparent !important;
    box-shadow: none !important; outline: 0 !important;
    width: auto !important; min-width: 0 !important;
    clear: none !important; float: none !important;
    position: static !important; isolation: auto !important;
    display: list-item !important; }
  #settings-window aside ul > li[data-ib-cat] .menu-item-activated {
    background-color: var(--ib-theme-color-auto, var(--ib-theme-color)) !important;
    color: var(--ib-text-auto, #fff) !important; }
  .ib-ib-entry {
    display: flex !important; align-items: center !important; justify-content: space-between !important;
    gap: 1rem !important; flex-wrap: wrap !important;
    margin: calc(var(--ib-base-font-size) * 1.5) 0 0 !important;
    padding: 1rem 1.1rem !important;
    position: relative !important; float: none !important; clear: both !important;
    width: 100% !important; box-sizing: border-box !important;
    background: var(--ib-elevated, var(--ib-content, rgba(128,128,128,.12))) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius, 12px) !important;
    backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)) !important;
    -webkit-backdrop-filter: var(--ib-filter-glass-1, blur(20px) saturate(180%)) !important;
    box-shadow: var(--ib-shadow-edge-glow-1, none) !important;
    color: var(--ib-text-1, #18191c) !important; }
  .ib-ib-entry-left { min-width: 0 !important; flex: 1 1 60% !important; }
  .ib-ib-entry-title { font-size: 15px !important; font-weight: 700 !important;
    color: var(--ib-text-1, #18191c) !important; letter-spacing: .02em; }
  .ib-ib-entry-desc { margin-top: .25rem !important; font-size: 12px !important;
    line-height: 1.5 !important; color: var(--ib-text-2, #71757f) !important; }
  .ib-ib-entry-btn {
    flex: 0 0 auto !important; padding: .5rem .9rem !important; cursor: pointer !important;
    font-size: 13px !important; font-weight: 600 !important;
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border: 0 !important; border-radius: var(--ib-radius-half, 8px) !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tabs {
    display: flex !important; align-items: center !important; gap: .4rem !important;
    flex-wrap: wrap !important; padding: .5rem 0 0 !important;
    width: 100% !important; box-sizing: border-box !important; }
  .ib-tab {
    padding: .4rem .75rem !important; cursor: pointer !important;
    font-size: 12.5px !important; line-height: 1.4 !important;
    color: var(--ib-text-2, #71757f) !important;
    background: var(--ib-fill-1, rgba(128,128,128,.12)) !important;
    border: 1px solid var(--ib-border-color, rgba(128,128,128,.18)) !important;
    border-radius: var(--ib-radius-half, 8px) !important;
    -webkit-appearance: none !important; appearance: none !important; }
  .ib-tab.ib-on {
    color: var(--ib-text-auto, #fff) !important;
    background: var(--ib-theme-color, #00a1d6) !important;
    border-color: transparent !important; }
  .ib-tab.ib-back { background: transparent !important; }
  /* 收起态图标条里，注入的入口卡 / tab 不许被压成纯色胶囊 */
  .ib-cat-on .ib-tabs { visibility: visible !important; opacity: 1 !important; }
  /* 动效裁剪补漏：欢迎层 / 语言卡 / 继续按钮 / 首次捐赠层；0.01ms 保留事件链，普通偏好不受影响。 */
  @media (prefers-reduced-motion: reduce){.ib-wel-hello,.ib-wel-panel,.ib-langcard,.ib-wel-go,.ib-fd-card{transition-duration:0.01ms!important;animation-duration:0.01ms!important}}
  `;

  let __bpGlassSig = '';
  function syncIbGlassVars(force) {
    try {
      const st = window.__IB_SETTINGS__;
      const v = st && st.value;
      if (!v) return null;
/* 优先读取新字段，缺失时回落到旧字段。 */
      const glassOn = (typeof v.enableFrostedGlass === 'boolean') ? v.enableFrostedGlass : !v.disableFrostedGlass;
      const lowBlur = (typeof v.frostedGlassBlurIntensity === 'number') ? (v.frostedGlassBlurIntensity <= 10) : !!v.reduceFrostedGlassBlur;
      const sig = [glassOn, lowBlur, v.themeColor || '', v.theme || ''].join('|');
      if (!force && sig === __bpGlassSig) return null;
      __bpGlassSig = sig;
      const R = document.documentElement.style;
      if (!glassOn) {
        R.setProperty('--ib-filter-glass-1', 'none');
        R.setProperty('--ib-filter-glass-2', 'none');
        R.setProperty('--ib-content-opacity', '1');
      } else if (lowBlur) {
        R.setProperty('--ib-filter-glass-1', 'blur(10px) saturate(180%)');
        R.setProperty('--ib-filter-glass-2', 'blur(20px) saturate(180%)');
        R.removeProperty('--ib-content-opacity');
      } else {
        R.removeProperty('--ib-filter-glass-1');
        R.removeProperty('--ib-filter-glass-2');
        R.removeProperty('--ib-content-opacity');
      }
      if (v.themeColor) R.setProperty('--ib-theme-color', v.themeColor);
      try {
        const cs = getComputedStyle(document.documentElement);
        const FALLBACK = {
          '--ib-elevated': 'hsl(0 0% 100% / var(--ib-content-opacity, .68))',
          '--ib-elevated-solid': 'hsl(0 0% 100%)',
          '--ib-fill-1': 'rgba(128,128,128,.12)',
          '--ib-fill-2': 'rgba(128,128,128,.18)',
          '--ib-border-color': 'rgba(128,128,128,.18)',
          '--ib-radius': '12px',
          '--ib-shadow-4': '0 22px 60px rgba(0,0,0,.28)',
          '--ib-text-1': 'hsl(217 19% 10%)',
          '--ib-text-2': 'hsl(215 19% 24% / 80%)',
          '--ib-text-3': 'hsl(215 19% 28% / 60%)',
          '--ib-text-4': 'hsl(215 19% 36% / 40%)'
        };
        Object.keys(FALLBACK).forEach(k => {
          if (!cs.getPropertyValue(k).trim()) R.setProperty(k, FALLBACK[k]);
        });
      } catch (e) {}
      return { sig: sig, glass2: R.getPropertyValue('--ib-filter-glass-2'),
        opacity: R.getPropertyValue('--ib-content-opacity'), theme: R.getPropertyValue('--ib-theme-color') };
    } catch (e) { return null; }
  }

  var IB_SETTINGS_EARLY_CSS = "[rounded~=\"$ib-modal-radius\"]{border-radius:var(--ib-modal-radius)}.ibs-island{border-radius:var(--ib-radius-2xl,28px)}.ibs-l1{border-radius:14px}.ibs-l2{border-radius:18px}.ibs-l2b{border-radius:12px}.ibs-findbox{border-radius:16px}.ibs-hit{border-radius:14px}.ibs-card{border-radius:18px}.ibs-btn{border-radius:12px}.ibs-guide{border-radius:12px}";
  let styleEl = null, shadowStyleEl = null;
  function injectCss() {
    /* 首帧圆角：设置窗口 DOM 由 Vue 先挂载，#ib-settings-root-css 由 ibSetRender 后置注入
       （ensureInjected 400ms 轮询），中间存在方角空窗。圆角规则前置，不依赖 findWin/ibSetRender。 */
    try {
      if (!document.getElementById('ib-settings-early-css')) {
        var es = document.createElement('style');
        es.id = 'ib-settings-early-css';
        es.textContent = IB_SETTINGS_EARLY_CSS;
        (document.head || document.documentElement).appendChild(es);
      }
      var er = ibRoot();
      if (er && !er.getElementById('ib-settings-early-css')) {
        var es2 = document.createElement('style');
        es2.id = 'ib-settings-early-css';
        es2.textContent = IB_SETTINGS_EARLY_CSS;
        er.appendChild(es2);
      }
    } catch (e) {}
    if (!styleEl || !styleEl.isConnected) {
      styleEl = document.createElement('style');
      styleEl.id = 'ib-ui-css';
      styleEl.textContent = CSS;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    const r = ibRoot();
    if (r && (!shadowStyleEl || !shadowStyleEl.isConnected)) {
      shadowStyleEl = document.createElement('style');
      shadowStyleEl.id = 'ib-ui-css-shadow';
      shadowStyleEl.setAttribute('data-ib-css', '1');
      shadowStyleEl.textContent = CSS;
      r.appendChild(shadowStyleEl);
    }
    try {
      const w = findWin();
      if (w) alignSettingsWidth(w, settingsContent(w), true);
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('ui.injectCssAlign', e); }
    try { injectViewportPatch(); syncHomeWallpaperToRoot(); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('ui.viewportPatch', e); }
    try { syncIbGlassVars(); } catch (e) {}
  }

  function ibRoot() {
    try {
      const el = document.querySelector('#ib');
      return (el && el.shadowRoot) ? el.shadowRoot : null;
    } catch (e) { return null; }
  }
  function findInIb(sel) {
    const r = ibRoot();
    try { if (r) { const n = r.querySelector(sel); if (n) return n; } } catch (e) {}
    try { return document.querySelector(sel); } catch (e) { return null; }
  }
  function findWin() {
    const r = ibRoot();
    try { if (r) { const w = r.getElementById ? r.getElementById('settings-window') : r.querySelector('#settings-window'); if (w) return w; } } catch (e) {}
    try { return document.getElementById('settings-window'); } catch (e) { return null; }
  }

/* ── DOM 工具 ── */
  function h(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function row(labelKey, ctl, descKey) {
    const r = h('div', 'ib-panel-row');
    const lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', t(labelKey)));
    if (descKey) lab.appendChild(h('div', 'd', t(descKey)));
    r.appendChild(lab);
    const c = h('div', 'ctl');
    if (ctl) c.appendChild(ctl);
    r.appendChild(c);
    return r;
  }
/* 操作按钮短标签按语言定义。 */
  const BTN_LANGS = ['en','zh-CN','zh-HK','zh-TW','ja','ko','es','th','vi','id','ru'];
  const BTN_LABELS = window.__IB_REG__("BTN_LABELS", {"🌐": {"zh-CN": "同步", "en": "Sync"}, "👁": {"zh-CN": "预览", "en": "Peek"}, "👍": {"zh-CN": "三连", "en": "Triple"}, "💾": {"zh-CN": "保存", "en": "Save"}, "📷": {"zh-CN": "截帧", "en": "Capture"}, "🔄": {"zh-CN": "刷新", "en": "Refresh"}, "🔐": {"zh-CN": "登录", "en": "Login"}, "🔓": {"zh-CN": "解锁", "en": "Unlock"}, "🔔": {"zh-CN": "测试", "en": "Test"}, "🧹": {"zh-CN": "清除", "en": "Clear"}, "🪟": {"zh-CN": "浮层", "en": "Float"}, "🎛": {"zh-CN": "重置", "en": "Reset"}}, "table");
  const BTN_SHORT_BY_KEY = window.__IB_REG__("BTN_SHORT_BY_KEY", {"item_searchRetry": {"zh-CN": "重试", "en": "Retry"}, "item_barReset": {"zh-CN": "复位", "en": "Reset"}, "item_peekHidden": {"zh-CN": "预览", "en": "Peek"}}, "table");
  function btnLabel(sym, titleKey) {
    const short = titleKey && BTN_SHORT_BY_KEY[titleKey];
    if (short) return typeof short === "string" ? short : (short[lang] || short.en || sym);
    const row = BTN_LABELS[sym];
    if (row) return typeof row === "string" ? row : (row[lang] || row.en || sym);
    if (sym) return sym;
    return titleKey ? t(titleKey) : '·';
  }

  function rowRaw(label, ctl) {
    const r = h('div', 'ib-panel-row');
    const lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', label));
    r.appendChild(lab);
    const box = h('div', 'ctl');
    if (ctl) box.appendChild(ctl);
    r.appendChild(box);
    return r;
  }

  /*读写原生宿主设置（非脚本 CFG）的开关。
     用于从已删除的原生 About 页迁出的「新版本提醒」。 */
  function hostSwitchEl(key) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    try { const z = ibSettings(); input.checked = !z || z[key] !== false; }
    catch (e) { input.checked = true; }
    input.addEventListener('change', () => {
      try {
        const z = ibSettings();
        if (z) z[key] = input.checked;
        const o = {}; o[key] = input.checked;
        if (typeof window.__IB_PERSIST__ === 'function') window.__IB_PERSIST__(o);
      } catch (e) {}
      toastSaved();
      try { refreshUpdateUI(); } catch (e) {}
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }

  function switchEl(key, onChange) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    input.checked = !!getVal(key);
    input.addEventListener('change', () => {
      setVal(key, input.checked);
      if (onChange) onChange(input.checked, input);
      toastSaved();
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }
// 这部分偏好单独存放，不写入主配置。
  function prefSwitch(key, defVal, onChange) {
    /* RadioSwitch 同款：label[data-v-21355980] > input.radio-input + span.radio-switch */
    const wrap = ibSetVue('label', '', ((function(){var a={};a[S_SW]=true;return a;})()));
    const input = ibSetVue('input', 'radio-input', ((function(){var a={};a[S_SW]=true;return a;})()));
    input.type = 'checkbox';
    input.checked = sget(key, defVal) !== false;
    input.addEventListener('change', () => {
      sset(key, input.checked);
      if (onChange) onChange(input.checked);
      toastSaved();
    });
    wrap.appendChild(input);
    wrap.appendChild(ibSetVue('span', 'radio-switch', ((function(){var a={};a[S_SW]=true;return a;})())));
    return wrap;
  }
  function selectEl(key, opts, onCommit) {
    const sel = h('select', 'ib-sel');
    opts.forEach(([v, label]) => {
      const o = document.createElement('option');
      o.value = String(v);
      o.textContent = label;
      sel.appendChild(o);
    });
    sel.value = String(getVal(key));
    sel.addEventListener('change', () => {
      const raw = sel.value;
      const num = opts.length && typeof opts[0][0] === 'number';
      const v = num ? Number(raw) : raw;
      setVal(key, v);
      if (onCommit) onCommit(v);
      toastSaved();
    });
    return sel;
  }
  function textEl(key, placeholder) {
    const input = document.createElement('input');
    input.type = 'text'; input.className = 'ib-txt';
    input.value = String(getVal(key) == null ? '' : getVal(key));
    if (placeholder) input.placeholder = placeholder;
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setVal(key, input.value);
        toastSaved();
        try { scanCards(); } catch (e) {}
      }, 400);
    });
    return input;
  }

  /* 与主题外观「选择你的背景」同款素材网格：方形缩略图 + 选中描边 + 自定义入口。 */
  function assetGrid(items, current, onPick) {
    const box = h('div', 'ib-media-grid');
    items.forEach(function (it) {
      const tile = h('button', 'ib-media-tile' + (String(it.value) === String(current) ? ' ib-on' : ''));
      tile.type = 'button';
      tile.title = it.label || '';
      if (it.value) {
        const pic = h('span', 'ib-media-pic');
        const img = document.createElement('img');
        img.src = it.value; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        pic.appendChild(img); tile.appendChild(pic);
      } else {
        tile.appendChild(h('span', 'ib-media-none', '—'));
      }
      tile.appendChild(h('span', 'ib-media-name', it.label || ''));
      tile.addEventListener('click', function () {
        box.querySelectorAll('.ib-media-tile').forEach(function (x) { x.classList.remove('ib-on'); });
        tile.classList.add('ib-on');
        try { onPick(it.value); } catch (e) {}
        toastSaved();
      });
      box.appendChild(tile);
    });
    return box;
  }
  function focusImagePicker() {
    const wrap = h('div', 'ib-media-wrap');
    const cur = ibResolveAsset(String(getVal('focusImage') == null ? '' : getVal('focusImage')).trim());
    const presets = [
      { value: IB_MEDIA['/characters/iris/cross.png'], label: t('focusPresetCross') },
      { value: IB_MEDIA['/characters/iris/surprise.png'], label: t('focusPresetSurprise') }
    ];
    const picked = presets.some(function (p) { return p.value === cur; }) ? cur : (cur ? '' : presets[0].value);
    wrap.appendChild(assetGrid(presets, picked, function (v) {
      setVal('focusImage', v);
      try { scanCards(); } catch (e) {}
    }));
    wrap.appendChild(h('div', 'ib-media-custom', t('item_focusImageCustom')));
    wrap.appendChild(textEl('focusImage'));
    return wrap;
  }
  function searchCharPicker() {
    const wrap = h('div', 'ib-media-wrap');
    const cur = ibResolveAsset(String(getVal('searchPageSearchBarFocusCharacter') == null ? '' : getVal('searchPageSearchBarFocusCharacter')).trim());
    const items = [
      { value: IB_MEDIA['/characters/iris/surprise.png'], label: t('charPresetIris') },
      { value: IB_MEDIA['/characters/figures/a.png'], label: t('charPresetA') },
      { value: IB_MEDIA['/characters/figures/c.png'], label: t('charPresetB') },
      { value: IB_MEDIA['/characters/figures/b.png'], label: t('charPresetC') },
      { value: IB_MEDIA['/characters/figures/d.png'], label: t('charPresetD') },
      { value: '', label: t('charPresetNone') }
    ];
    const sel = items.some(function (p) { return p.value === cur; }) ? cur : items[0].value;
    wrap.appendChild(assetGrid(items, sel, function (v) {
      setVal('searchPageSearchBarFocusCharacter', v);
      try {
        const st = window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value;
        if (st) st.searchPageSearchBarFocusCharacter = v;
      } catch (e) {}
    }));
    wrap.appendChild(h('div', 'ib-media-custom', t('charPickerHint')));
    return wrap;
  }

  function rangeEl(key, min, max, step, fmt, onCommit) {
    /* BSlider 同款：.b-slider[data-v-562519b2] > input[type=range] + .slider-label */
    const wrap = ibSetVue('div', 'ctl b-slider', (function(){var a={};a[S_SLD]=true;a['flex']='~ gap-4';a['items-center']=true;return a;})());
    const input = ibSetVue('input', '', (function(){var a={};a[S_SLD]=true;return a;})());
    input.type = 'range';
    input.min = String(min); input.max = String(max); input.step = String(step);
    input.value = String(getVal(key));
    try { input.style.setProperty('--b-slider-progress', ((Number(input.value)-Number(min))/(Number(max)-Number(min))*100)+'%'); } catch (e) {}
    const val = ibSetVue('span', 'slider-label', (function(){var a={};a[S_SLD]=true;return a;})(), fmt(Number(input.value)));
    let timer = null;
    input.addEventListener('input', () => {
      val.textContent = fmt(Number(input.value));
      try { input.style.setProperty('--b-slider-progress', ((Number(input.value)-Number(min))/(Number(max)-Number(min))*100)+'%'); } catch (e) {}
    });
    input.addEventListener('change', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setVal(key, Number(input.value));
        if (onCommit) onCommit(Number(input.value));
        toastSaved();
      }, 120);
    });
    wrap.appendChild(input);
    wrap.appendChild(val);
    return wrap;
  }
  function iconBtn(symbol, titleKey, onClick, cls) {
    const text = btnLabel(symbol, titleKey);
    const b = h('button', 'ib-panel-btn' + (cls ? ' ' + cls : ''), text);
    b.type = 'button';
    if (titleKey) b.title = t(titleKey);
    b.addEventListener('click', onClick);
    return b;
  }
  function buttonEl(label, cls, onClick) {
/* 只对「纯符号」调用做去 emoji；已经是文字标签的直接保留 */
    const text = (typeof label === 'string' && label.length <= 3) ? btnLabel(label, '') : label;
    const b = h('button', 'ib-panel-btn' + (cls ? ' ' + cls : ''), text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  let savedTimer = null;
  let savedHide = null;
  function toastSaved() {
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => {
// 设置页打开时悬浮层是被隐藏的，Ibili 的 toast 看不见 → 面板里自己也提示一下
      if (UI.savedTip) {
        UI.savedTip.textContent = t('ui_saved');
        UI.savedTip.classList.add('ib-on');
        clearTimeout(savedHide);
        savedHide = setTimeout(() => UI.savedTip.classList.remove('ib-on'), 1100);
      } else {
        const api = IB();
        if (api && api.toast) { try { api.toast(t('ui_saved')); } catch (e) {} }
      }
    }, 160);
  }

/* ── 设置页数据 ── */
  const RATE_LIST = (window.__IB_RATE_TABLE__||[]).slice();

  const ZONES = [
    [1, '动画'], [3, '音乐'], [4, '游戏'], [5, '娱乐'], [11, '电视剧'], [23, '电影'], [36, '知识'],
    [119, '鬼畜'], [129, '舞蹈'], [155, '时尚'], [160, '生活'], [177, '纪录片'], [181, '影视'],
    [188, '科技'], [202, '资讯'], [211, '美食'], [217, '动物圈'], [223, '汽车'], [234, '运动']
  ];

  const SHORTCUTS = [
    ['refresh', 'key_refresh'], ['danmu', 'key_danmu'], ['searchZoom', 'key_searchZoom'],
    ['floatSearch', 'key_floatSearch'], ['triple', 'key_triple'], ['capture', 'key_capture'],
    ['fullscreen', 'key_fullscreen'], ['fillToggle', 'key_fillToggle'], ['fillReset', 'key_fillReset'],
    ['mute', 'key_mute'], ['rateDown', 'key_rateDown'], ['rateUp', 'key_rateUp'],
    ['learn', 'key_learn'], ['bgPip', 'key_bgPip']
  ];

  const MENU = [ { id: 'ip', label: 'IP 属地', cls: 'i-mingcute:map-pin-line', clsOn: 'i-mingcute:map-pin-fill', svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [ ['ip', 0, 'sec_ip'] ] },
    { id: 'playback', label: 'cat_playback',
      cls: 'i-mingcute:play-circle-line', clsOn: 'i-mingcute:play-circle-fill',
      svg: IB_ASSETS.icon_play, svgOn: IB_ASSETS.icon_play_on, blocks: [
      ['play', 0, 'sec_start'], ['play', 1, 'sec_rate'], ['@rate', 0, 'sec_rate_table'],
      ['play', 2, 'sec_fill'], ['play', 3, 'sec_background']
    ]},
    { id: 'shortcuts', label: 'cat_shortcuts',
      cls: 'i-mingcute:keyboard-line', clsOn: 'i-mingcute:keyboard-fill',
      svg: IB_ASSETS.icon_keys, svgOn: IB_ASSETS.icon_keys_on, blocks: [
      ['keys', 0, 'sec_shortcuts'], ['@official', 0, 'sec_official_keys']
    ]},
    { id: 'gestures', label: 'cat_gestures',
      cls: 'i-mingcute:hand-line', clsOn: 'i-mingcute:hand-fill',
      svg: IB_ASSETS.icon_gesture, svgOn: IB_ASSETS.icon_gesture_on, blocks: [
      ['gesture', 0, 'sec_gesture'], ['gesture', 1, 'sec_gesture_tune'], ['gesture', 2, 'sec_gesture_tools']
    ]},
    { id: 'tools', label: 'cat_tools',
      cls: 'i-mingcute:search-2-line', clsOn: 'i-mingcute:search-2-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['search', 0, 'sec_search'], ['search', 1, 'sec_search_actions'],
      ['danmaku', 0, 'sec_danmaku'], ['media', 0, 'sec_media']
    ]},
    { id: 'vip', label: 'cat_vip', cls: 'i-mingcute:crown-line', clsOn: 'i-mingcute:crown-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['vip', 0, 'sec_vip'] ]},
    { id: 'eng', label: 'cat_engineer', cls: 'i-mingcute:tool-line', clsOn: 'i-mingcute:tool-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['eng', 0, 'sec_engineer'] ]},
    { id: 'content', label: '内容与屏蔽',
      cls: 'i-mingcute:filter-line', clsOn: 'i-mingcute:filter-fill',
      svg: IB_ASSETS.icon_tools, svgOn: IB_ASSETS.icon_tools_on, blocks: [
      ['filter', 0, 'grp_feed'], ['filter', 1, 'sec_blockedZones'],
      ['filter', 2, 'sec_blockedUps'], ['@filter', 0, 'sec_feed'], ['ui', 0, 'grp_interaction']
    ]}
  ];
  const IB_SECTIONS = {};
  try { window.__IB_MENU_INFO__ = { menu: MENU.length, sections: Object.keys(IB_SECTIONS).length }; } catch (e) {}
/* 诊断入口：直接渲染新增分类，不依赖菜单点击时序 */
  
  const MENU_BY_ID = {};
  MENU.forEach(m => { MENU_BY_ID[m.id] = m; });
/* 默认倍速档位 */
  const DEFAULT_RATE_LIST = (window.__IB_RATE_TABLE__||[]).slice();

  let activeCat = null;   /* null = 当前停在站点站点设置页 */
  let query = '';
  let __kbdRecCleanup = null;
  function __kbdRecStop() {
    const f = __kbdRecCleanup;
    __kbdRecCleanup = null;
    if (f) { try { f(); } catch (e) {} }
  }

/* ── 渲染 ── */
  function card(titleKey) {
    const c = h('div', 'ib-panel-card');
    if (titleKey) c.appendChild(h('div', 'ib-card-title', t(titleKey)));
    return c;
  }
  function buildCat(id) {
    const frag = document.createDocumentFragment();
    const cfg = readCfg();
    const add = (c, r) => { c.appendChild(r); return c; }; if (id === 'ip') {     var IPA = window.__IB_IP__, IPT = window.IB_IP_T || function (k, fb) { return fb || k; };     try { if (IPA && typeof IPA.setLang === 'function') IPA.setLang(lang); } catch (e) {}     var ipc = card(), ipr = h('div', 'ib-panel-row'), ipl = h('div', 'lab'), ipctl = h('div', 'ctl');     ipl.appendChild(h('div', 'n', IPT('title', '显示 IP 属地')));     ipl.appendChild(h('div', 'd', IPT('desc', '')));     var ipsw = h('label', 'ib-sw'), ipin = document.createElement('input');     ipin.type = 'checkbox';     ipin.checked = !!(IPA && IPA.get().enabled);     ipin.addEventListener('change', function () {       try { if (IPA) IPA.set({ enabled: ipin.checked }); } catch (e) {}       try { toastSaved(); } catch (e) {}     });     ipsw.appendChild(ipin); ipsw.appendChild(h('i'));     ipctl.appendChild(ipsw); ipr.appendChild(ipl); ipr.appendChild(ipctl); add(ipc, ipr);     var ipr2 = h('div', 'ib-panel-row'), ipl2 = h('div', 'lab'), ipctl2 = h('div', 'ctl');     ipl2.appendChild(h('div', 'n', IPT('format', '显示格式')));     var ipsel = h('select', 'ib-sel');     [['raw', 'raw'], ['region', 'region'], ['country', 'country']].forEach(function (p) {       var o = document.createElement('option'); o.value = p[0];       o.textContent = IPT(p[1], p[1]); ipsel.appendChild(o);     });     try { ipsel.value = IPA ? IPA.get().format : 'raw'; } catch (e) { ipsel.value = 'raw'; }     ipsel.addEventListener('change', function () {       try { if (IPA) IPA.set({ format: ipsel.value }); } catch (e) {}       try { toastSaved(); } catch (e) {}     });     ipctl2.appendChild(ipsel); ipr2.appendChild(ipl2); ipr2.appendChild(ipctl2); add(ipc, ipr2);
     /*显示场景（视频页 / 预览卡 / 个人空间），复用 __IB_IP__ 的 scenes。 */
     var _SC = (IPA && IPA.scenes) ? IPA.scenes() : { video:true, hover:true, space:true };
     var _SL = (IPA && IPA.sceneLabels) ? IPA.sceneLabels() :
       { title:'显示场景', video:'视频播放页', hover:'用户预览卡', space:'个人空间', desc:'选择哪些页面显示 B 站已公开的 IP 属地' };
     ipc.appendChild(h('div', 'ib-card-title', _SL.title));
     [['video', _SL.video], ['hover', _SL.hover], ['space', _SL.space]].forEach(function (p) {
       var sr = h('div', 'ib-panel-row'), sl = h('div', 'lab'), sc = h('div', 'ctl');
       sl.appendChild(h('div', 'n', p[1])); sl.appendChild(h('div', 'd', _SL.desc));
       var sw = h('label', 'ib-sw'), inp = document.createElement('input');
       inp.type = 'checkbox'; inp.checked = !!_SC[p[0]];
       inp.addEventListener('change', function () {
         _SC[p[0]] = inp.checked;
         try { if (IPA && IPA.setScenes) IPA.setScenes(_SC); } catch (e) {}
         try { toastSaved(); } catch (e) {}
       });
       sw.appendChild(inp); sw.appendChild(h('i')); sc.appendChild(sw);
       sr.appendChild(sl); sr.appendChild(sc); add(ipc, sr);
     });
     var ipr3 = h('div', 'ib-panel-row'), ipl3 = h('div', 'lab');     ipl3.appendChild(h('div', 'n', IPT('note', '')));     ipr3.appendChild(ipl3); add(ipc, ipr3);     frag.appendChild(ipc);   }

    if (id === 'play') {
      let c = card();
      add(c, row('item_autoPlay', switchEl('autoPlay')));
      add(c, row('item_autoUnmute', switchEl('autoUnmute')));
      add(c, row('item_rememberVolume', switchEl('rememberVolume')));
      add(c, row('item_preferredVolume', rangeEl('preferredVolume', 0, 1, 0.01, (v) => Math.round(v * 100) + '%')));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('keyVolHide','键盘调音量隐藏音量条') : '键盘调音量隐藏音量条'), switchEl('keyVolHudHide')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_rateEnabled', switchEl('rateEnabled')));
      add(c, row('item_rememberRate', switchEl('rememberRate')));
      add(c, row('item_rate', selectEl('rate', RATE_LIST.map((r) => [r, r + '×']),
        (v) => exec('rate', v))));
      const btns = h('div', 'ctl');
      btns.appendChild(buttonEl('−', '', () => exec('rateDown')));
      btns.appendChild(buttonEl('+', '', () => exec('rateUp')));
      btns.appendChild(buttonEl('1×', '', () => exec('rateNormal')));
      add(c, row('item_longPressCancelRate', switchEl('longPressCancelRate')));
      add(c, row('item_officialHoldToNormal', switchEl('officialHoldToNormal')));
      add(c, row('item_rateCoalesce', switchEl('rateCoalesce')));
      add(c, row('item_rateCoalesceMs', rangeEl('rateCoalesceMs', 0, 600, 10, (v) => v + ' ms')));
      add(c, row('item_rateNoPitch', switchEl('rateNoPitch')));
      add(c, row('item_rateMuteSwap', switchEl('rateMuteSwap')));
      add(c, row('item_holdThresholdMs', rangeEl('holdThresholdMs', 120, 1200, 10, (v) => v + ' ms')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_fillEnabled', switchEl('fillEnabled')));
      add(c, row('item_fillMode', selectEl('fillMode', [
        ['auto', t('fill_auto')], ['cover', t('fill_cover')], ['contain', t('fill_contain')]
      ])));
      const fr = h('div', 'ctl');
      fr.appendChild(buttonEl('⛶', '', () => exec('fullscreen')));
      fr.appendChild(buttonEl('🧹', '', () => exec('fillReset')));
      add(c, row('key_fullscreen', fr));
      frag.appendChild(c);

      c = card();
      add(c, row('item_bgPlay', switchEl('bgPlay')));
      add(c, row('item_bgPipButton', switchEl('bgPipButton')));
      const pr = h('div', 'ctl');
      pr.appendChild(buttonEl('⧉', '', () => exec('bgPip')));
      pr.appendChild(buttonEl('↩', '', () => exec('bgPipExit')));
      add(c, row('key_bgPip', pr));
      add(c, row('item_bgAutoPip', switchEl('bgAutoPip')));
      add(c, row('item_bgExitOnReturn', switchEl('bgExitOnReturn')));
      add(c, row('item_bgMediaSession', switchEl('bgMediaSession')));
      add(c, row('item_bgMetadata', switchEl('bgMetadata')));
      add(c, row('item_bgPrewarm', switchEl('bgPrewarm')));
      add(c, row('item_bgNativePlayer', switchEl('bgNativePlayer', (v) => {
        if (v) { try { window.__IB_SUITE__.toast(t('ui_restart_needed')); } catch (e) {} }
      })));
      c.textContent = ''; c.appendChild(h('div', 'ib-tip', t('ui_bgPipNativeTip'))); var bb = h('div', 'ctl'); bb.appendChild(buttonEl('⧉', '', () => { if (window.IB_B413) window.IB_B413.betaAction('pip'); })); c.appendChild(rowRaw(t('key_bgPip'), bb)); frag.appendChild(c);
    }

    if (id === 'vip') {
      let c = card();
      add(c, h('div', 'ib-card-title', t('sec_vip')));
      add(c, row('item_vip_exp', spmToggle('autoReceiveVipExp', 'ui_on', 'ui_off'),
        'item_vip_exp_desc'));
      add(c, row('item_vip_bcoin', spmToggle('autoReceiveBCoinCoupon', 'ui_on', 'ui_off'),
        'item_vip_bcoin_desc'));
      add(c, row('item_vip_reminder', spmToggle('showBCoinReceiveReminder', 'ui_on', 'ui_off'),
        'item_vip_reminder_desc'));
      frag.appendChild(c);
    }

    if (id === 'lang') {
      let c = card();
      add(c, h('div', 'ib-card-title', t('sec_lang')));
      const sel = h('select', 'ib-sel');
      LANGS.forEach(l => {
        const o = document.createElement('option');
        o.value = l.id; o.textContent = l.name;
        if (l.id === lang) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        try { setLanguage(sel.value, { toast: true, autoReload: true }); } catch (e) {}
      });
      add(c, row('ui_ib_lang_title', sel, 'ui_ib_lang_desc'));
      frag.appendChild(c);
    }

    if (id === 'eng') {
      let c = card();
      const acts = [
        ['eng_menu_all', 'all'], ['eng_menu_touch', 'touch'],
        ['eng_menu_autoplay', 'autoplay'], ['eng_menu_refresh', 'refresh'],
        ['eng_menu_volume', 'volume'], ['eng_menu_bg', 'bg'],
        ['eng_menu_login', 'login'], ['eng_menu_i18n', 'i18n']
      ];
      const g1 = h('div', 'ctl ib-eng-grid');
      acts.forEach(([key, focus]) => {
        g1.appendChild(iconBtn('', key, () => {
          const E = window.__IB_ENGINEER__;
          try { if (E && E.check) E.check(focus); } catch (e) {}
        }));
      });
      add(c, h('div', 'ib-card-title', t('sec_engineer')));
/* 从已移除的原生 About 页迁来：版本/更新类开关归到维护自检。 */
      add(c, row('item_versionReminder', hostSwitchEl('enableVersionReminder'),
        'item_versionReminder_desc'));
      add(c, row('eng_menu_all', g1));
      const g2 = h('div', 'ctl ib-eng-grid');
      [['eng_menu_dock', 'forceDock'], ['eng_menu_settings', 'openSettingsPanel'],
       ['eng_menu_export', 'exportSettings'], ['eng_menu_import', 'importSettings'],
       ['eng_menu_reset', 'factoryReset']].forEach(([key, fn]) => {
        g2.appendChild(iconBtn('', key, () => {
          const E = window.__IB_ENGINEER__;
          try {
            if (fn === 'openSettingsPanel' && window.__IB_OPEN_SETTINGS__) window.__IB_OPEN_SETTINGS__();
            else if (E && typeof E[fn] === 'function') E[fn]();
          } catch (e) {}
        }));
      });
      add(c, row('eng_menu_dock', g2));
      frag.appendChild(c);
    }

    if (id === 'search') {
      let c = card();
      add(c, row('item_nativeSearchToggle', switchEl('nativeSearchToggle')));
      add(c, row('item_nativeFallbackFloat', switchEl('nativeFallbackFloat')));
      add(c, row('item_floatSuggest', switchEl('floatSuggest')));
      add(c, row('item_floatHot', switchEl('floatHot')));
      add(c, row('item_floatHistory', switchEl('floatHistory')));
      add(c, row('item_searchGuard', switchEl('searchGuard')));
/* 聚焦模式开关放在搜索设置首张卡内。 */
      add(c, row('item_floatFocusBlur', switchEl('floatFocusBlur'), 'item_floatFocusBlur_desc'));
      frag.appendChild(c);

      c = card();
      const b1 = h('div', 'ctl');
      b1.appendChild(iconBtn('', 'item_searchZoom', () => exec('searchZoom')));
      b1.appendChild(iconBtn('🪟', 'item_floatSearch', () => exec('floatSearch')));
      b1.appendChild(iconBtn('🔄', 'item_searchRetry', () => exec('searchRetry')));
      b1.appendChild(iconBtn('🧹', 'item_searchClearHistory', () => {
        try { if (GM_SET) GM_SET('ibx.fsHistory', '[]'); else window.localStorage.removeItem('ibx.fsHistory'); } catch (e) {}
        toastSaved();
      }));
      add(c, row('item_searchZoom', b1));
      frag.appendChild(c);
    }

    if (id === 'gesture') {
      let c = card();
      add(c, row('item_touchV3', switchEl('touchV3')));
      add(c, row('item_touchBrightVolume', switchEl('touchBrightVolume')));
      add(c, row('item_touchBlockNative', switchEl('touchBlockNative')));
      add(c, row('item_touchSeekPass', switchEl('touchSeekPass')));
      add(c, row('item_touchKillVolHud', switchEl('touchKillVolHud')));
      add(c, row('item_touchOwnVolume', switchEl('touchOwnVolume')));
      add(c, row('item_touchVolumeHold', switchEl('touchVolumeHold')));
      add(c, row('item_touchVolumePin', switchEl('touchVolumePin')));
      add(c, row('item_touchReleaseEnd', switchEl('touchReleaseEnd')));
      add(c, row('item_touchNeutralizeNativeEnd', switchEl('touchNeutralizeNativeEnd')));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('tripleFs','三击画面切换全屏') : '三击画面切换全屏'), switchEl('tripleTapFs')));
      frag.appendChild(c);

      c = card();
      add(c, row('item_touchV3HoldMs', rangeEl('touchV3HoldMs', 120, 1200, 10, (v) => v + ' ms')));
      add(c, row('item_touchV3LockSec', rangeEl('touchV3LockSec', 3, 60, 1, (v) => v + ' s')));
      add(c, row('item_touchV3SlidePx', rangeEl('touchV3SlidePx', 16, 160, 2, (v) => v + ' px')));
      add(c, row('item_touchAxisPx', rangeEl('touchAxisPx', 12, 80, 1, (v) => v + ' px')));
      add(c, row('item_touchAxisRatio', rangeEl('touchAxisRatio', 1.05, 3, 0.05, (v) => v.toFixed(2))));
      add(c, row('item_touchSlideScale', rangeEl('touchSlideScale', 160, 900, 10, (v) => String(v))));
      add(c, row('item_touchHudSec', rangeEl('touchHudSec', 1, 10, 1, (v) => v + ' s')));
      add(c, row('item_touchRateCap', selectEl('touchRateCap', [2, 3, 4, 5, 6, 8].map((v) => [v, v + '×']))));  add(c, rowRaw((window.IB_DANMAKU_T ? window.IB_DANMAKU_T('brightSmooth','亮度滑动跟手优化') : '亮度滑动跟手优化'), switchEl('brightSmooth')));
      frag.appendChild(c);

      c = card();
      const g = h('div', 'ctl');
      g.appendChild(buttonEl('🔓', '', () => exec('touchV3Unlock')));
      g.appendChild(buttonEl('亮度复位', '', () => exec('brightReset')));
      g.appendChild(buttonEl('🔔', '', () => exec('touchHudTest')));
      g.appendChild(buttonEl('手势诊断', '', () => exec('touchV3Diag')));
      add(c, row('item_touchUnlock', g));
      frag.appendChild(c);
    }

if (id === 'danmaku') {  (function () { var T = window.IB_DANMAKU_T || function (k, fb) { return fb || k; }; var DEF = window.IB_DANMAKU_DEFAULTS || []; var c1 = card(); c1.appendChild(h('div', 'ib-card-title', T('dmPresets', '弹幕预设'))); c1.appendChild(h('div', 'ib-tip', T('dmPresets_desc', '按住弹幕快捷键 + 数字 1~9 / 0 切换 10 套官方样式'))); c1.appendChild(rowRaw(T('dmPresets', '弹幕预设'), switchEl('dmPresets'))); c1.appendChild(rowRaw(T('dmPause', '输入弹幕时暂停视频'), switchEl('dmPauseOnInput'))); c1.appendChild(h('div', 'ib-tip', T('dmPause_desc', '聚焦官方弹幕框自动暂停，Enter 发送或 Esc 退出后继续播放'))); var b0 = h('div', 'ctl'); b0.appendChild(iconBtn('⇄', 'item_danmu', function () { exec('danmu'); }, 'ib-primary')); b0.appendChild(iconBtn('API', 'item_danmuBackup', function () { exec('danmuBackup'); })); c1.appendChild(rowRaw(t('item_danmu'), b0)); var pres = getVal('dmPresetList'); if (!Array.isArray(pres) || pres.length !== 10) { try { pres = JSON.parse(JSON.stringify(DEF)); } catch (e) { pres = []; } while (pres.length < 10) pres.push({ color: '#FFFFFF', fontsize: 25, mode: 1 }); } var COLORS = [['#FFFFFF', '白'], ['#FE0302', '红'], ['#FF7204', '橙'], ['#FFAA02', '黄'], ['#FFD302', '金'], ['#A0EE00', '绿'], ['#019899', '青'], ['#4266BE', '蓝'], ['#89D5FF', '浅蓝'], ['#CC0273', '紫'], ['#FF69B4', '粉'], ['#666666', '灰']]; var SIZES = [[12, '极小'], [16, '超小'], [18, '小'], [25, '标准'], [36, '大'], [45, '超大'], [64, '极大']]; var POSES = [[1, T('roll', '滚动')], [5, T('top', '顶部')], [4, T('bottom', '底部')]]; function mkSel(opts, val, onPick) { var sel = h('select', 'ib-sel'); opts.forEach(function (o2) { var op = document.createElement('option'); op.value = String(o2[0]); op.textContent = o2[1]; sel.appendChild(op); }); sel.value = String(val); sel.addEventListener('change', function () { var raw = sel.value; onPick(typeof opts[0][0] === 'number' ? Number(raw) : raw); setVal('dmPresetList', pres); toastSaved(); }); return sel; } c1.appendChild(h('div', 'ib-card-title', T('dmPresetTitle', '10 套弹幕预设（颜色 / 字号 / 位置）'))); c1.appendChild(h('div', 'ib-tip', T('dmPresetTip', '切换预设时驱动 B 站官方弹幕样式控件；未识别到控件只记录预设并提示。'))); for (var i = 0; i < 10; i++) { (function (idx) { var box = h('div', 'ctl'); box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center'; box.appendChild(mkSel(COLORS, pres[idx].color, function (v) { pres[idx].color = v; })); box.appendChild(mkSel(SIZES, pres[idx].fontsize, function (v) { pres[idx].fontsize = v; })); box.appendChild(mkSel(POSES, pres[idx].mode, function (v) { pres[idx].mode = v; })); c1.appendChild(rowRaw(T('preset', '预设') + ' ' + (idx + 1), box)); })(i); } frag.appendChild(c1); })();
      const c = card();
      const b = h('div', 'ctl');
      b.appendChild(iconBtn('⇄', 'item_danmu', () => exec('danmu'), 'ib-primary'));
      b.appendChild(iconBtn('API', 'item_danmuBackup', () => exec('danmuBackup')));
      add(c, row('item_danmu', b));
      frag.appendChild(c);
    }

    if (id === 'filter') {
      /* 卡 0：推荐过滤（图一那个空页，设置原本被错挂到专注模式页）。 */
      let c = card();
      add(c, row('item_learnMode', switchEl('learnMode')));
      add(c, row('item_zoneLookup', switchEl('zoneLookup')));
      add(c, row('item_showBlockButtons', switchEl('showBlockButtons')));
      add(c, h('div', 'ib-tip', t('item_showBlockButtonsHint')));
      add(c, row('item_hidePlaceholder', switchEl('hidePlaceholder')));
      add(c, row('item_confirmTriple', switchEl('confirmTriple')));
      const rf = h('div', 'ctl');
      rf.appendChild(iconBtn('🔄', 'item_refresh', () => exec('refresh')));
      add(c, row('item_refresh', rf));
      frag.appendChild(c);

      /* 卡 1：专注模式（文案 + Dock 按钮显隐 / 顺序）。 */
      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_learnMode')));
      add(c, row('item_focusText', textEl('focusText')));
      add(c, h('div', 'ib-tip', t('focusHint')));
    add(c, h('div', 'ib-tip', t('focusRule')));
      add(c, row('item_dockFocusShow', switchEl('dockFocusShow', () => {
        try { FocusDock.sync(); } catch (e) {}
      })));
      add(c, row('item_dockFocusOrder', selectEl('dockFocusOrder', [
        [-1, t('focusOrderLast')], [0, '1'], [1, '2'], [2, '3'], [3, '4'],
        [4, '5'], [5, '6'], [6, '7'], [7, '8'], [8, '9']
      ], () => { try { FocusDock.sync(); } catch (e) {} })));
      frag.appendChild(c);

      /* 卡 2：占位插画（原来和专注模式挤一张卡，单独成页）。 */
      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_focusImage')));
      add(c, row('item_focusImage', focusImagePicker()));
      frag.appendChild(c);

      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_blockedTids')));
      const zw = h('div', 'ib-zonewrap');
      const blocked = Array.isArray(cfg.blockedTids) ? cfg.blockedTids.slice() : [];
      ZONES.forEach(([tid, name]) => {
        const z = h('div', 'ib-zone' + (blocked.indexOf(tid) >= 0 ? ' ib-on' : ''), siteT(name));
        z.addEventListener('click', () => {
          const cur = (Array.isArray(getVal('blockedTids')) ? getVal('blockedTids') : []).slice();
          const i = cur.indexOf(tid);
          if (i >= 0) cur.splice(i, 1); else cur.push(tid);
          setVal('blockedTids', cur);
          z.classList.toggle('ib-on', i < 0);
          toastSaved();
        });
        zw.appendChild(z);
      });
      c.appendChild(zw);
      frag.appendChild(c);

      c = card();
      c.appendChild(h('div', 'ib-card-title', t('item_blockedUps')));
      const list = Array.isArray(cfg.blockedUps) ? cfg.blockedUps : [];
      if (!list.length) c.appendChild(h('div', 'ib-tip', '—'));
      list.forEach((u, idx) => {
        const r = h('div', 'ib-uprow');
        const nm = h('div', 'nm', (u && u.name) || (u && u.mid) || '?');
        r.appendChild(nm);
        if (u && u.mid) r.appendChild(h('span', 'mid', 'MID ' + u.mid));
        r.appendChild(buttonEl(t('ui_remove'), 'ib-danger', () => {
          const cur = (getVal('blockedUps') || []).slice();
          cur.splice(idx, 1);
          setVal('blockedUps', cur);
          refreshMergedBlocks();
        }));
        c.appendChild(r);
      });
      const adder = h('div', 'ib-uprow');
      const nameIn = h('input', 'ib-panel-input');
      nameIn.placeholder = t('item_upNamePlaceholder');
      const midIn = h('input', 'ib-panel-input');
      midIn.placeholder = t('item_upMidPlaceholder');
      midIn.style.width = '110px';
      adder.appendChild(nameIn);
      adder.appendChild(midIn);
      adder.appendChild(buttonEl(t('item_addUp'), 'ib-primary', () => {
        const name = (nameIn.value || '').trim();
        const mid = (midIn.value || '').trim();
        if (!name && !mid) return;
        const cur = (getVal('blockedUps') || []).slice();
        const dup = cur.some(u => mid
          ? String(u && u.mid) === String(mid)
          : (!u || !u.mid) && String((u && u.name) || '') === String(name));
        if (dup) return;
        cur.push({ name: name, mid: mid });
        setVal('blockedUps', cur);
        refreshMergedBlocks();
      }));
      c.appendChild(adder);
      frag.appendChild(c);

    }

    if (id === 'media') {
      const cc = card();
      cc.appendChild(h('div', 'ib-card-title', t('charPickerTitle')));
      cc.appendChild(searchCharPicker());
      frag.appendChild(cc);
      const c = card();
      const b = h('div', 'ctl');
      b.appendChild(iconBtn('🔄', 'item_mediaRefresh', () => call('media')));
      b.appendChild(iconBtn('📷', 'item_capture', () => { if (!(window.IB_B413 && window.IB_B413.betaAction('capture'))) exec('capture'); }));
      b.appendChild(iconBtn('💾', 'item_saveCapture', () => call('saveCap')));
      add(c, row('item_mediaRefresh', b));
      const b2 = h('div', 'ctl');
      b2.appendChild(iconBtn('👍', 'item_triple', () => exec('triple'), 'ib-primary'));
      add(c, row('item_triple', b2));
      frag.appendChild(c);
    }

    if (id === 'keys') {
      const c = card(); /* A 类收敛 · keys 卡 0：冲突总览 + 一键避让（官方两个总开关归位到官方按键速查卡） */ (function () { var T = window.IB_SHORTCUT_T || function (k, fb) { return fb || k; }; var API = window.IB_SHORTCUT_API; if (!API) return; c.appendChild(h('div', 'ib-card-title', T('scriptKeys', 'Ibili 键位（可改键）'))); c.appendChild(h('div', 'ib-tip', T('scriptDesc', '与官方键撞车时脚本会抢走该键。'))); var cl = API.clashes() || []; var tip = cl.length ? T('conflictClash', '冲突') + ' ×' + cl.length + '：' + cl.map(function (x) { return x.label + ' [' + x.key + '] ' + T('conflictWith', 'vs') + ' ' + x.with; }).join(' · ') : T('conflictFree', '当前无冲突'); c.appendChild(h('div', 'ib-tip', tip)); c.appendChild(rowRaw(T('volStep', '音量步进 / Volume step'), rangeEl('volStep', 1, 50, 1, function (v) { return v + '%'; }))); c.appendChild(rowRaw(T('seekStep', '快进退步进 / Seek step'), rangeEl('seekStep', 1, 60, 1, function (v) { return v + ' s'; }))); var tools = h('div', 'ctl'); tools.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap'; tools.appendChild(buttonEl(T('conflictAvoid', '一键避让冲突键'), '', function () { var moved = API.avoid() || []; if (!moved.length) { toast(T('conflictAvoidNone', '没有需要避让的键')); return; } toast(T('conflictAvoidDone', '已避让') + ' ×' + moved.length + '：' + moved.map(function (m) { return m.label + ' ' + m.from + ' → ' + m.to; }).join(' · ')); try { renderPanel(); } catch (e) {} })); c.appendChild(rowRaw(T('conflictAvoid', '一键避让冲突键'), tools)); /* A01/A02：两个总开关只在「官方按键速查」卡顶部出现一次 */ })();
      c.appendChild(h('div', 'ib-tip', t('ui_tap_to_bind') + ' · ' + t('ui_press_esc')));
/* 其它脚本把同一个键绑了别的功能（例如 d = 镜像屏幕）：列出检测到的对手，
         并用一行开关控制「命中我们的键位就独占事件」。 */
      const rivals = [];
      try {
        if (document.querySelector('#ib-companion, [id*="ib-companion"], [class*="ib-companion"]') ||
            window.__IB_COMPANION__) rivals.push('Ibili');
        if (document.querySelector('#ib, [class*="ib"]')) rivals.push(t('key_rival_ext'));
      } catch (e) {}
      c.appendChild(h('div', 'ib-tip', t('key_conflict_tip') + (rivals.length ? ' · ' + rivals.join(' / ') : '')));
      add(c, row('item_keyExclusive', switchEl('keyExclusive'), 'item_keyExclusive_desc'));
      const known = {};
      SHORTCUTS.forEach(x => { known[x[0]] = 1; });
      const extraKeys = Object.keys(cfg.shortcuts || {}).filter(k => !known[k]);
      const allShortcuts = SHORTCUTS.slice();
      extraKeys.forEach(k => allShortcuts.push([k, k === 'dmInput' ? (window.IB_DANMAKU_T ? window.IB_DANMAKU_T('key_dmInput', '弹幕输入 / 预设') : '弹幕输入 / 预设') : 'raw:' + (window.IB_KEY414 ? window.IB_KEY414.T(k) : k)]));
      allShortcuts.forEach(([key, labelKey]) => {
        const cur = (cfg.shortcuts && cfg.shortcuts[key]) || '';
        const kb = h('div', 'ib-panel-kbd', cur || '—');
/* 录键在捕获阶段处理，需读取键名与当前值。 */
        kb.setAttribute('data-kbd-key', key);
        kb.setAttribute('data-kbd-cur', cur || '');
        kb.addEventListener('click', () => {
          __kbdRecStop();          
          kb.classList.add('ib-rec');
          kb.textContent = '…';
          const recWasOpen = window.__IB_SETTINGS_OPEN__ === true;
          const detach = () => {
            try { document.removeEventListener('keydown', onKey, true); } catch (e) {}
          };
          const onKey = (ev) => {
            if (!kb.isConnected || (recWasOpen && window.__IB_SETTINGS_OPEN__ === false)) {
              detach();
              if (__kbdRecCleanup === detach) __kbdRecCleanup = null;
              return;
            }
            ev.preventDefault();
            ev.stopPropagation();
            if (ev.key === 'Escape') {
              __kbdRecStop();
              kb.classList.remove('ib-rec');
              kb.textContent = cur || '—';
              return;
            }
            const name = keyName(ev);
            if (!name) return;
            __kbdRecStop();
            kb.classList.remove('ib-rec');
            kb.textContent = name;
             var _api = window.IB_SHORTCUT_API, _c = _api && _api.conflict(name, key); if (_c && _c.taken) { toast((window.IB_SHORTCUT_T ? window.IB_SHORTCUT_T('conflictReject','该键已被占用：') : '该键已被占用：') + _c.by); kb.textContent = cur || '—'; return; } call('setKey', key, name);
            toastSaved();
          };
          document.addEventListener('keydown', onKey, true);
          __kbdRecCleanup = detach;
        });
        if (String(labelKey).indexOf('raw:') === 0) add(c, rowRaw(String(labelKey).slice(4), kb));
        else add(c, row(labelKey, kb));
      });
      frag.appendChild(c);
    }

    if (id === 'ui') {
      /*从旧配置导入时两个开关可能同时为 true：先归一化，保证 UI 与模块一致。 */
      try {
        if (getVal('dockHalfHideGlobal') && getVal('dockHalfHideSmart'))
          setVal('dockHalfHideSmart', false);
      } catch (e) {}
      const c = card();
      add(c, row('item_enabled', switchEl('enabled')));
      add(c, row('item_uiToast', switchEl('uiToast')));
      add(c, row('item_uiTouchHud', switchEl('uiTouchHud')));
      add(c, row('item_uiNoSelect', switchEl('uiNoSelect')));

      /*两个开关直接放第一张卡（index 0），不再单开第二张卡。
         上一轮挂在 index 1，部分入口的 blocks 只取 index 0，用户根本看不到。 */
      c.appendChild(h('div', 'ib-card-title', t('sec_dockHalf')));
      let swG = null, swS = null;
      const dockApply = function () {
        try { window.__IB_DOCK_HALF__ && window.__IB_DOCK_HALF__.apply(); } catch (e) {}
      };
      /* 互斥：开一个 → 自动关另一个；关一个 → 不自动开另一个（只处理 v=true 分支） */
      swG = switchEl('dockHalfHideGlobal', function (v) {
        if (v && swS) {
          const si = swS.querySelector('input');
          if (si && si.checked) { si.checked = false; setVal('dockHalfHideSmart', false); }
        }
        dockApply();
      });
      swS = switchEl('dockHalfHideSmart', function (v) {
        if (v && swG) {
          const gi = swG.querySelector('input');
          if (gi && gi.checked) { gi.checked = false; setVal('dockHalfHideGlobal', false); }
        }
        dockApply();
      });
      add(c, row('item_dockHalfGlobal', swG, 'item_dockHalfGlobalDesc'));
      add(c, row('item_dockHalfSmart', swS, 'item_dockHalfSmartDesc'));
      add(c, h('div', 'ib-tip', t('item_dockHalfHint')));
      frag.appendChild(c);
    }

    if (id === 'lang') {
      let c = card();
      c.appendChild(h('div', 'ib-card-title', t('ui_language_title')));
      c.appendChild(h('div', 'ib-tip', t('ui_language_desc')));
      const g = h('div', 'ib-langg');
      LANGS.forEach((l) => {
        const b = h('button', 'ib-langb' + (l.id === lang ? ' ib-on' : ''));
        b.type = 'button';
        b.appendChild(h('span', 'n', l.name));
        b.appendChild(h('span', 'h', l.hello));
        b.addEventListener('click', () => {
          setLanguage(l.id);
          renderPanel();
        });
        g.appendChild(b);
      });
      c.appendChild(g);
      frag.appendChild(c);

    }

    return frag;
  }

  function keyName(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return '';
    const k = e.key;
    if (!k) return '';
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Dead', 'Unidentified'].indexOf(k) >= 0) return '';
    if (k === ' ') return e.shiftKey ? 'Shift+Space' : 'Space';
    if (k.length === 1) return e.shiftKey ? 'Shift+' + k.toUpperCase() : k.toLowerCase();
    return e.shiftKey ? 'Shift+' + k : k;
  }

/* ── 设置页容器 ── */
  const UI = {
    win: null, host: null, body: null, search: null, savedTip: null,
    active: false, observer: null, nativePage: null
  };

  function buildHost(content) {
/* 设置界面统一渲染 */
    if (window.__IB_SETTINGS_INTERNAL__) return;
    const root = content || document.body;
    try {
      Array.prototype.slice.call(root.querySelectorAll('.ib-host')).forEach(n => {
        if (!UI.host || n !== UI.host) n.remove();
      });
    } catch (e) {}
    if (UI.host && UI.host.isConnected && UI.host.parentElement === root) return;
    const host = h('div', 'ib-host ib-scope ib-hidden');
    const bar = h('div', 'ib-bar');
    const savedTip = h('span', 'ib-saved', t('ui_saved'));
    bar.appendChild(savedTip);
    const body = h('div', 'ib-panel-body');
    host.appendChild(bar);
    host.appendChild(body);
/* 挂在 .settings-content（relative 容器），和站点 main 同一坐标系 */
    root.appendChild(host);
    UI.host = host; UI.body = body; UI.search = null; UI.savedTip = savedTip;
  }

  /* ── Ibili Addon Standard 1 · 声明式接入（docs/addon-standard.md） ──
     公版拼装：JSON manifest + CustomEvent/postMessage 桥 + 宿主渲染控件 + data-ib-addon-* 命名空间。
     宿主只做形态校验与隔离，不做行为沙箱；不新增全局量以外的机制、观察者或常驻定时器。 */
  const IB_ADDON_STD = 1, IB_ADDON_FILE_MAX = 512 * 1024;
  const ibAddons = new Map(), ibAddonValues = new Map();
  let ibAddonStatus = '', ibAddonLastId = '';
  function ibAddonSafe(s) { return String(s).replace(/[^a-z0-9_-]/gi, '_'); }
  function ibAddonErr(id, reason) {
    try { ibAddonEmit('ib:addon:error', { standard: IB_ADDON_STD, id: id || '', reason: reason }); } catch (e) {}
  }
  function ibAddonEmit(type, detail) {
    if (String(type).indexOf('ib:addon:') !== 0) return;
    try { window.dispatchEvent(new CustomEvent(type, { detail: detail })); } catch (e) {}
    try { window.postMessage({ __ibAddon: 1, type: type, detail: detail }, location.origin); } catch (e) {}
  }
  function ibAddonValidate(m) {
    if (!m || typeof m !== 'object' || m.standard !== IB_ADDON_STD) return 'standard';
    if (typeof m.id !== 'string' || !/^[a-z0-9][a-z0-9._-]{2,63}$/.test(m.id)) return 'id';
    if (/^(ib|ibili|__loader__)/i.test(m.id)) return 'id-reserved';
    if (typeof m.name !== 'string' || !m.name.trim() || m.name.length > 40) return 'name';
    if (typeof m.version !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(m.version)) return 'version';
    if (!Array.isArray(m.controls) || !m.controls.length || m.controls.length > 32) return 'controls';
    const seen = Object.create(null);
    for (const c of m.controls) {
      if (!c || typeof c !== 'object') return 'control';
      const ty = String(c.type || '');
      if (['button','switch','slider','text','label'].indexOf(ty) < 0) continue;
      if (ty !== 'label') {
        if (typeof c.key !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(c.key)) return 'key';
        if (seen[c.key]) return 'key-dup'; seen[c.key] = 1;
      }
      if (ty === 'slider' && (!isFinite(c.min) || !isFinite(c.max) || c.min >= c.max || !(c.step > 0))) return 'slider';
    }
    return '';
  }
  function ibAddonI18n(m, key, fallback) {
    try { const l = m.i18n && m.i18n[String(lang || '')];
      if (l && typeof l[key] === 'string') return l[key]; } catch (e) {}
    return fallback;
  }
  function ibAddonRow(label, ctl, desc) {
    const r = h('div', 'ib-panel-row'), lab = h('div', 'lab');
    lab.appendChild(h('div', 'n', label));
    if (desc) lab.appendChild(h('div', 'd', desc));
    r.appendChild(lab); const c = h('div', 'ctl');
    if (ctl) c.appendChild(ctl); r.appendChild(c); return r;
  }
  function ibAddonControl(cardEl, id, c, vals, m) {
    const ty = String(c.type || ''), key = c.key || '';
    const lab = ibAddonI18n(m, 'label:' + key, c.label || key);
    const desc = ibAddonI18n(m, 'description:' + key, c.description || '');
    if (ty === 'label') {
      cardEl.appendChild(h('div', 'ib-tip', ibAddonI18n(m, 'text:' + key, c.text || ''))); return;
    }
    if (ty === 'button') {
      cardEl.appendChild(ibAddonRow(lab, buttonEl(lab, 'ib-primary', () => {
        ibAddonEmit('ib:addon:action', { standard: IB_ADDON_STD, id: id, key: key });
      }), desc)); return;
    }
    if (ty === 'switch') {
      const el = h('input', 'ib-panel-input'); el.type = 'checkbox'; el.setAttribute('role', 'switch');
      el.checked = !!vals[key];
      el.addEventListener('change', () => ibAddonSet(id, key, !!el.checked, 'switch'));
      cardEl.appendChild(ibAddonRow(lab, el, desc)); return;
    }
    if (ty === 'slider') {
      const box = h('div', 'ib-uprow'), el = h('input', 'ib-panel-input');
      el.type = 'range'; el.min = c.min; el.max = c.max; el.step = c.step;
      const step = Number(c.step) || 1, lo = Number(c.min), hi = Number(c.max);
      let v = Number(vals[key]); if (!isFinite(v)) v = lo;
      v = Math.min(hi, Math.max(lo, lo + Math.round((v - lo) / step) * step));
      el.value = String(v); const out = h('span', 'ib-ratechip', String(v));
      el.addEventListener('input', () => { out.textContent = el.value; });
      el.addEventListener('change', () => ibAddonSet(id, key, Number(el.value), 'slider'));
      box.appendChild(el); box.appendChild(out); cardEl.appendChild(ibAddonRow(lab, box, desc)); return;
    }
    if (ty === 'text') {
      const el = h('input', 'ib-panel-input'); el.type = 'text';
      el.placeholder = ibAddonI18n(m, 'placeholder:' + key, c.placeholder || '');
      if (c.maxlength) el.maxLength = Number(c.maxlength) || 0;
      el.value = vals[key] == null ? '' : String(vals[key]);
      el.addEventListener('change', () => ibAddonSet(id, key, el.value, 'text'));
      cardEl.appendChild(ibAddonRow(lab, el, desc)); return;
    }
    ibAddonErr(id, 'unknown-control:' + ty);
  }
  function ibAddonCard(key) {
    const c = card(); c.setAttribute('data-ib-addon-host', '1');
    if (key === '__loader__') {
      c.appendChild(h('div', 'ib-card-title', '加载选项'));
      c.appendChild(h('div', 'ib-tip', '选择本机 .js 文件；按接入标准声明后自动生成二级菜单与控件。仅本会话生效，不上传、不持久化。'));
      const inp = h('input', 'ib-panel-input'); inp.type = 'file'; inp.accept = '.js,text/javascript';
      inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) ibAddonLoadFile(f); });
      c.appendChild(ibAddonRow('选择脚本', inp, '上限 512 KiB'));
      if (ibAddonStatus) c.appendChild(h('div', 'ib-tip', ibAddonStatus));
      const list = h('div', 'ib-tip', ibAddons.size ? '已载入：' + Array.from(ibAddons.keys()).join('、') : '尚未载入');
      c.appendChild(list);
      ibAddons.forEach((a, id) => {
        c.appendChild(ibAddonRow(id, buttonEl('卸载', '', () => ibAddonUnregister(id)), a.m.name + ' · ' + a.m.version));
      });
      return c;
    }
    const a = ibAddons.get(key);
    if (!a) { c.appendChild(h('div', 'ib-tip', '未找到该扩展')); return c; }
    c.appendChild(h('div', 'ib-card-title', ibAddonI18n(a.m, 'name', a.m.name)));
    const d = ibAddonI18n(a.m, 'description', a.m.description);
    if (d) c.appendChild(h('div', 'ib-tip', d));
    const vals = ibAddonValues.get(key) || {};
    for (const ctl of a.m.controls) {
      try { ibAddonControl(c, key, ctl, vals, a.m); } catch (e) { ibAddonErr(key, 'render'); }
    }
    return c;
  }
  function ibAddonRefreshMenu() {
    try {
      const w = findWin(), ul = w && findMenuList(w);
      if (ul) { ul.__bpIASig = ''; try { renderUnifiedIA(w, ul); } catch (e) {} try { syncIAActive(ul); } catch (e) {} }
      try { refreshMergedBlocks(); } catch (e) {}
    } catch (e) {}
  }
  function ibAddonRegister(m) {
    const bad = ibAddonValidate(m);
    if (bad) { ibAddonErr(m && m.id, bad); return { ok: false, error: bad }; }
    const id = m.id, safe = ibAddonSafe(id), nId = 'addon_' + safe;
    if (ibAddons.has(id)) ibAddonUnregister(id);
    ibAddons.set(id, { m: m, cleanups: [] });
    const vals = Object.create(null);
    for (const c of m.controls) {
      const ty = String(c.type || '');
      if (ty === 'label') continue;
      if (ty === 'slider') {
        const lo = Number(c.min), hi = Number(c.max), st = Number(c.step) || 1;
        let v = Number(c.default); if (!isFinite(v)) v = lo;
        vals[c.key] = Math.min(hi, Math.max(lo, lo + Math.round((v - lo) / st) * st));
      } else if (ty === 'switch') vals[c.key] = !!c.default;
      else if (ty === 'text') vals[c.key] = c.default == null ? '' : String(c.default);
    }
    ibAddonValues.set(id, vals);
    const blocks = [['@addon:' + id, 0]];
    const node = { id: nId, k: nId, label: ibAddonI18n(m, 'name', m.name), glyph: 'wrench',
                   desc: ibAddonI18n(m, 'description', m.description || ''), blocks: blocks, addonId: id };
    try {
      const top = IB_MENU_TREE.find(t => t.id === 'a11y');
      if (top) { top.l2 = top.l2.filter(n => n.addonId !== id); top.l2.push(node); }
      MENU_BY_ID[nId] = { id: nId, label: node.label, blocks: blocks, addonId: id };
    } catch (e) {}
    ibAddonLastId = id;
    ibAddonEmit('ib:addon:ready', { standard: IB_ADDON_STD, id: id });
    ibAddonRefreshMenu();
    return { ok: true, id: id };
  }
  function ibAddonUnregister(id) {
    const a = ibAddons.get(id); if (!a) return;
    const cs = a.cleanups || [];
    for (let i = cs.length - 1; i >= 0; i--) { try { cs[i](); } catch (e) {} }
    try { const st = document.getElementById('ib-addon-css-' + ibAddonSafe(id)); if (st) st.remove(); } catch (e) {}
    ibAddonEmit('ib:addon:unload', { standard: IB_ADDON_STD, id: id, reason: 'unregister' });
    ibAddons.delete(id); ibAddonValues.delete(id);
    try {
      const top = IB_MENU_TREE.find(t => t.id === 'a11y');
      if (top) top.l2 = top.l2.filter(n => n.addonId !== id);
      delete MENU_BY_ID['addon_' + ibAddonSafe(id)];
    } catch (e) {}
    ibAddonRefreshMenu();
  }
  function ibAddonSet(id, key, value, type) {
    const vals = ibAddonValues.get(id); if (!vals) return;
    vals[key] = value;
    ibAddonEmit(type === 'set' ? 'ib:addon:set' : 'ib:addon:change',
                { standard: IB_ADDON_STD, id: id, key: key, value: value, type: type || 'set' });
  }
  function ibAddonStyle(id, css) {
    const s = String(css || '');
    if (!/data-ib-addon-/.test(s) || /(:root|html\s*\{|body\s*\{|\*\s*\{|!important)/i.test(s)) {
      ibAddonErr(id, 'style-scope'); return false;
    }
    try {
      const el = document.getElementById('ib-addon-css-' + ibAddonSafe(id)) || document.createElement('style');
      el.id = 'ib-addon-css-' + ibAddonSafe(id); el.textContent = s;
      if (!el.isConnected) document.head.appendChild(el);
      return true;
    } catch (e) { return false; }
  }
  function ibAddonApi() {
    return Object.freeze({
      standard: IB_ADDON_STD,
      version: String(globalThis.__IB_VER__ || ''),
      register: ibAddonRegister,
      unregister: ibAddonUnregister,
      list: () => Array.from(ibAddons.keys()),
      on: (type, fn) => {
        if (String(type).indexOf('ib:addon:') !== 0 || typeof fn !== 'function') return () => {};
        const w = e => { try { fn(e); } catch (err) {} };
        window.addEventListener(type, w);
        return () => window.removeEventListener(type, w);
      },
      emit: ibAddonEmit,
      set: (id, key, v) => ibAddonSet(id, key, v, 'set'),
      cleanup: fn => { try { const a = ibAddons.get(ibAddonLastId); if (a && typeof fn === 'function') a.cleanups.push(fn); } catch (e) {} },
      ui: Object.freeze({ injectStyle: ibAddonStyle, toast: txt => { try { toastSaved(String(txt)); } catch (e) {} } })
    });
  }
  function ibAddonRun(code, name) {
    const fn = new Function('Ibili', '"use strict";\n' + String(code));
    fn(ibAddonApi());
    ibAddonStatus = '已载入 ' + String(name || '');
    ibAddonRefreshMenu();
  }
  function ibAddonLoadFile(f) {
    ibAddonStatus = '';
    if (!f || !/\.js$/i.test(f.name || '')) { ibAddonStatus = '仅支持 .js 文件'; ibAddonRefreshMenu(); return; }
    if (f.size > IB_ADDON_FILE_MAX) { ibAddonStatus = '文件超过 512 KiB'; ibAddonRefreshMenu(); return; }
    if (f.type && !/^(text|application)\/(javascript|plain)$/i.test(f.type)) { ibAddonStatus = '文件类型不符'; ibAddonRefreshMenu(); return; }
    const rd = new FileReader();
    rd.onload = () => { try { ibAddonRun(String(rd.result || ''), f.name); } catch (e) { ibAddonStatus = '执行失败'; ibAddonErr('', 'exec'); ibAddonRefreshMenu(); } };
    rd.onerror = () => { ibAddonStatus = '读取失败'; ibAddonRefreshMenu(); };
    try { rd.readAsText(f); } catch (e) { ibAddonStatus = '读取失败'; ibAddonRefreshMenu(); }
  }
  try {
    window.IBILI_ADDONS = Object.freeze({
      standard: IB_ADDON_STD, register: ibAddonRegister, unregister: ibAddonUnregister,
      list: () => Array.from(ibAddons.keys()), emit: ibAddonEmit,
      set: (id, key, v) => ibAddonSet(id, key, v, 'set')
    });
    window.addEventListener('ib:addon:register', e => { try { ibAddonRegister(e.detail); } catch (err) {} });
    window.addEventListener('ib:addon:unregister', e => { try { ibAddonUnregister(e.detail && e.detail.id); } catch (err) {} });
    window.addEventListener('ib:addon:set', e => {
      try { const d = e.detail || {}; ibAddonSet(d.id, d.key, d.value, 'set'); } catch (err) {}
    });
    window.addEventListener('message', e => {
      if (e.source !== window || e.origin !== location.origin) return;
      const d = e.data; if (!d || d.__ibAddon !== 1) return;
      if (d.type === 'ib:addon:register') { try { ibAddonRegister(d.manifest); } catch (err) {} }
      else if (d.type === 'ib:addon:unregister') { try { ibAddonUnregister(d.detail && d.detail.id); } catch (err) {} }
      else if (d.type === 'ib:addon:set') { try { ibAddonSet(d.detail.id, d.detail.key, d.detail.value, 'set'); } catch (err) {} }
    });
  } catch (e) {}
  function extraCards(id) {
    const out = [];
    try {
      if (String(id).indexOf('addon:') === 0) { const c = ibAddonCard(String(id).slice(6)); if (c) out.push(c); return out; }
      if (id === 'rate') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title', t('item_rateList')));
        c.appendChild(h('div', 'ib-tip', t('item_rateListDesc')));
        const wrap = h('div', 'ib-ratewrap');
        (getVal('rateList') || []).forEach(r => wrap.appendChild(h('span', 'ib-ratechip', r + '×')));
        c.appendChild(wrap);
        const inp = h('input', 'ib-panel-input');
        inp.placeholder = t('item_rateListPlaceholder');
        inp.style.flex = '1';
        const line = h('div', 'ib-uprow');
        line.appendChild(inp);
        line.appendChild(buttonEl(t('item_rateListApply'), 'ib-primary', () => {
          const arr = Array.from(new Set(
            (inp.value || '').split(/[,，\s]+/).map(Number)
              .filter(v => isFinite(v) && v > 0 && v <= 32)
          ));
          if (arr.length < 2) return;
          arr.sort((a, b) => a - b);
          if (arr.length > 64) arr.length = 64;
          call('set', 'rateList', arr);
          try { window.__IB_RATE_SET_LIST__(arr); } catch (e) {}
          renderPanel(); toastSaved();
        }));
        line.appendChild(buttonEl(t('item_rateListReset'), '', () => {
          call('set', 'rateList', DEFAULT_RATE_LIST.slice());
          try { window.__IB_RATE_SET_LIST__(DEFAULT_RATE_LIST); } catch (e) {}
          renderPanel(); toastSaved();
        }));
        c.appendChild(line);
        out.push(c);
      }
      /*「更多菜单」真实设置页。四个开关都连到脚本自有 CFG，
         通过 __IB_CARD_MENU_CFG__ 暴露给菜单锚定模块，改动即时生效。 */
      window.__IB_CARD_MENU_CFG__ = {
        get: function (k) { try { return getVal(k); } catch (e) { return undefined; } },
        set: function (k, v) { try { call('set', k, v); } catch (e) {} return v; }
      };
      if (id === 'cardmenu') {
        /* 文案自带双语：extraCards 与 IB_TEXT_SETTINGS 不在同一 IIFE，
           这里的 t() 查的是另一套字典，直接用本地表最稳。 */
        var cmZh = /^zh/i.test(document.documentElement.lang || navigator.language || 'zh');
        var CM_TXT = cmZh ? {
          title: '更多菜单', desc: '控制首页卡片三点按钮与大菜单的行为。改动即时生效。',
          on: '开启', off: '关闭',
          anchor: '菜单右下角对齐三点', anchorD: '大菜单从三点向左上展开，右下角正好压住按钮。',
          anim: '左上展开动画', animD: '以三点为原点缩放淡入；系统开启减弱动效时自动关闭。',
          showbtn: '显示三点按钮', showbtnD: '关闭后首页卡片不再显示三点，其余两个按钮保留。',
          hidecustom: '隐藏菜单里的「自定义菜单」', hidecustomD: '隐藏那个指向已替换设置页的遗留入口。'
        } : {
          title: 'More menu', desc: 'Control the card more-button and the large menu. Changes apply instantly.',
          on: 'ON', off: 'OFF',
          anchor: 'Anchor to the button', anchorD: 'The menu opens up-left with its bottom-right corner on the more button.',
          anim: 'Up-left expand animation', animD: 'Scale and fade from the button; respects reduced-motion.',
          showbtn: 'Show the more button', showbtnD: 'Hide the more button on home cards; the other two stay.',
          hidecustom: 'Hide Customize menu entry', hidecustomD: 'Remove the legacy entry that points at a replaced settings page.'
        };
        var cm = card();
        cm.appendChild(h('div', 'ib-card-title', CM_TXT.title));
        cm.appendChild(h('div', 'ib-tip', CM_TXT.desc));
        var CM_ROWS = [
          ['moreMenuAnchor', CM_TXT.anchor, CM_TXT.anchorD],
          ['moreMenuAnim', CM_TXT.anim, CM_TXT.animD],
          ['moreMenuShowMoreBtn', CM_TXT.showbtn, CM_TXT.showbtnD],
          ['moreMenuHideCustom', CM_TXT.hidecustom, CM_TXT.hidecustomD]
        ];
        CM_ROWS.forEach(function (r) {
          var line = h('div', 'ib-panel-row');
          var lab = h('div', 'lab');
          lab.appendChild(h('div', 'n', r[1]));
          lab.appendChild(h('div', 'd', r[2]));
          var ctl = h('div', 'ctl');
          var dflt = (r[0] === 'moreMenuHideCustom') ? false : true;
          var cur = getVal(r[0]);
          var on = (cur === undefined || cur === null) ? dflt : !!cur;
          var b = buttonEl(on ? CM_TXT.on : CM_TXT.off, '', function () {
            var nv = !on; on = nv;
            call('set', r[0], nv);
            try { b.textContent = nv ? CM_TXT.on : CM_TXT.off; } catch (e) {}
            try { ibSyncCardMenuFlags(); } catch (e2) {}
            renderPanel(); toastSaved();
          });
          ctl.appendChild(b);
          line.appendChild(lab); line.appendChild(ctl);
          cm.appendChild(line);
        });
        out.push(cm);
      }
      if (id === 'spm') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title', t('ui_spm_title')));
        c.appendChild(h('div', 'ib-tip', t('ui_spm_desc')));
        const line = h('div', 'ib-panel-row');
        const lab = h('div', 'lab');
        lab.appendChild(h('div', 'n', t('ui_spm_group')));
        lab.appendChild(h('div', 'd', t('ui_spm_note')));
        const ctl = h('div', 'ctl');
        ctl.appendChild(spmToggle('useSearchPageModeOnHomePage', 'ui_spm_on', 'ui_spm_off'));
        line.appendChild(lab); line.appendChild(ctl);
        c.appendChild(line);  var line2=h('div','ib-panel-row'), lab2=h('div','lab'), ctl2=h('div','ctl'); lab2.appendChild(h('div','n',t('ui_spm_fixed'))); lab2.appendChild(h('div','d',t('ui_spm_note'))); ctl2.appendChild(spmToggle('searchPageModeWallpaperFixed','ui_spm_on','ui_spm_off')); line2.appendChild(lab2); line2.appendChild(ctl2); c.appendChild(line2);
        out.push(c);
      }
 if (id === 'official') { (function () { var T = window.IB_SHORTCUT_T || function (k, fb) { return fb || k; }; var cc = card(); cc.appendChild(h('div', 'ib-card-title', T('officialTitle', '官方键位（已收编）'))); cc.appendChild(h('div', 'ib-tip', '22 项 B 站官方动作已全部收编为 Ibili 命令，统一在「键位绑定」改键；这里只列官方默认键供对照。 / All 22 native actions are now Ibili commands; rebind them in the Keys card above.')); cc.appendChild(rowRaw(T('takeAll', '只用 Ibili 键位（屏蔽官方快捷键） / Only Ibili keys'), switchEl('keyTakeAll'))); cc.appendChild(h('div', 'ib-tip', '开启后官方默认键全被吞掉，只由我们的键位表执行；输入框、Esc、F1–F12、Cmd/Ctrl 组合键始终放行。')); cc.appendChild(rowRaw(T('legacyRemap', '早期版本别名兼容 / Legacy alias'), switchEl('legacyRemap'))); cc.appendChild(h('div', 'ib-tip', '仅调试用：打开后恢复 4.1.3 的「别名键模拟官方原键」旧引擎。')); var OFF = window.IB_SHORTCUT_OFFICIAL || []; var ACT = window.IB_SHORTCUT_ACT || function (o) { return o && (o.zh || o.en) || ''; }; var GT = { play:'groupPlay', rate:'groupRate', dm:'groupDm', social:'groupSocial', view:'groupView' }; var last = ''; OFF.forEach(function (o) { var g = T(GT[o.g] || 'groupPlay', o.g); if (g !== last) { cc.appendChild(h('div', 'ib-card-title', g)); last = g; } cc.appendChild(rowRaw((o.note ? '※ ' : '') + ACT(o), h('span', '', o.def || '—'))); }); out.push(cc); })(); } if (id === '__IB_LEGACY_KEYS_OFF__') {
        const c = card();
        c.appendChild(h('div', 'ib-card-title',
          t('ibMenu_official_title')));
        c.appendChild(h('div', 'ib-tip',
          t('ibMenu_official_desc')));
        const pairs = [
          ['Space / K', ibiliText('播放 / 暂停', 'Play / Pause')],
          ['← / →',    ibiliText('快退 / 快进', 'Step backward / forward')],
          ['↑ / ↓',    ibiliText('音量增 / 减', 'Volume up / down')],
          ['F',         ibiliText('全屏', 'Fullscreen')],
          ['D',         ibiliText('弹幕开关', 'Danmaku on / off')],
          ['Esc',       ibiliText('退出全屏 / 网页全屏', 'Exit fullscreen')],
          ['T',         ibiliText('宽屏模式', 'Widescreen')],
          ['P',         ibiliText('画中画', 'Picture-in-Picture')]
        ];
        pairs.forEach(([k, v]) => {
          const r = h('div', 'ib-panel-row');
          const lab = h('div', 'lab'); lab.appendChild(h('div', 'n', v));
          const ctl = h('div', 'ctl'); const kbd = h('kbd', 'ib-panel-kbd', k);
          ctl.appendChild(kbd);
          r.appendChild(lab); r.appendChild(ctl); c.appendChild(r);
        });
        out.push(c);
      }
      if (id === 'about') {
        const c = card();
        try {
          const a = buildAbout();
          if (a) c.appendChild(a);
          else c.appendChild(h('div', 'ib-card-title', t('ibSet_about_title')));
        } catch (e) {
          c.appendChild(h('div', 'ib-card-title', t('ibSet_about_title')));
        }
        out.push(c);
      }
      if (id === 'filter') {
        const c = card();
        const b = h('div', 'ctl');
        b.appendChild(iconBtn('🔄', 'item_refresh', () => exec('refresh')));
        add(c, row('item_refresh', b));
        out.push(c);
      }
    } catch (e) {}
    return out;
  }
  function cardsOf(src, idx) {
    if (String(src).charAt(0) === '@') {
      const a = extraCards(String(src).slice(1));
      return a[idx] || null;
    }
    const frag = buildCat(src);
    const all = Array.prototype.slice.call(frag.querySelectorAll('.ib-panel-card'));
    return all[idx] || null;
  }
  function blocksFor(pageId) {
    if (MENU_BY_ID[pageId]) return MENU_BY_ID[pageId].blocks;
    return IB_SECTIONS[pageId] || [];
  }

  /* ── 设置内搜索统一改为「提交式」 ──────────────────────────────────
     敲字只更新草稿；按 Enter 或点右侧同源线性放大镜才真正检索，
     避免每输入一个字符就重绘整个设置页打断操作。 */
  var IB_SEARCH_GO_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" style="display:block;width:18px;height:18px;' +
    'pointer-events:none"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M16 16l5 5"/></svg>';
  function ibSearchSubmitButton(input, commit) {
    if (!input || !input.parentNode) return null;
    var box = input.parentNode;
    var old = box.querySelector('[data-ib-search-go]');
    if (old) return old;
    try {
      var pos = getComputedStyle(box).position;
      if (pos !== 'relative' && pos !== 'absolute' && pos !== 'fixed')
        box.style.position = 'relative';
    } catch (e) {}
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ib-search-go';
    b.setAttribute('data-ib-search-go', '1');
    b.setAttribute('aria-label', '搜索');
    b.setAttribute('title', '按此或回车检索');
    b.innerHTML = IB_SEARCH_GO_SVG;
    b.addEventListener('click', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      try { commit(String(input.value || '').trim()); } catch (e) {}
    }, true);
    try { box.appendChild(b); } catch (e) {}
    /* Vue 重渲染可能把按钮摘掉：轻量守护，掉了就挂回去 */
    try {
      if (typeof MutationObserver === 'function' && !box.__ibSearchGoMo) {
        box.__ibSearchGoMo = new MutationObserver(function () {
          if (!b.isConnected) { try { box.appendChild(b); } catch (e) {} }
        });
        box.__ibSearchGoMo.observe(box, { childList: true });
      }
    } catch (e) {}
    return b;
  }
  function ibBindSearchSubmit(input, commit) {
    if (!input || input.__ibSearchSubmitBound) return;
    input.__ibSearchSubmitBound = true;
    ibSearchSubmitButton(input, commit);
    /*输入法拼音组合期间按 Enter 是「选词上屏」，绝不能当提交，
       否则拼音没上屏就被拿去检索、重绘还会把输入框换掉导致打不了字。 */
    input.__ibIme = false;
    input.addEventListener('compositionstart', function () { input.__ibIme = true; }, true);
    input.addEventListener('compositionend', function () { input.__ibIme = false; }, true);
    input.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      if (ev.isComposing || ev.keyCode === 229 || input.__ibIme) return;
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      try { commit(String(input.value || '').trim()); } catch (e) {}
    }, true);
    input.addEventListener('ib-search-submit', function () {
      try { commit(String(input.value || '').trim()); } catch (e) {}
    });
  }

  function section(box, titleKey) {
    const d = h('details', 'ib-sec');
    d.open = true;
    const sm = h('summary', 'ib-sec-title');
    let meta = null;
    try {
      meta = (typeof IB_SECTION_META_85 !== 'undefined') &&
             IB_SECTION_META_85[titleKey || ''] || null;
    } catch (e) {}
    if (meta) {
      const ico = h('span', 'ib-sec-ico');
      ico.innerHTML = ibMenuIconSvg(meta.g || 'settings');
      sm.appendChild(ico);
    }
    sm.appendChild(h('span', 'ib-sec-name', t(titleKey || 'ui_section')));
    if (meta) {
      const ds = h('span', 'ib-sec-desc', ibMenuDesc(meta.d));
      if (ds.textContent) sm.appendChild(ds);
    }
    d.appendChild(sm);
    d.appendChild(box);
    return d;
  }

  const ENG_VERSION = globalThis.__IB_VER__ || '4.4.0.0';

  const IB_DEFAULTS = { config: JSON.parse(JSON.stringify(window.__IB_DEFAULT_CFG__)), hostSettings: JSON.parse(JSON.stringify(window.__IB_DEFAULT_HOST__)), localStorage: {"bili_lang":"zh-hans","bilibili_lang":"zh-hans"}, cookies: {"always_translate":"0","bili_lang":"zh-hans","lang":"zh-hans","intl_locale":"zh-hans","bilibili_lang":"zh-hans","i18n_locale":"zh-hans"} };
/* 默认值展开为完整配置。 */
  try { IB_DEFAULTS.hostSettings = window.__IB_NORMALIZE_SETTINGS__(IB_DEFAULTS.hostSettings); } catch (e) {}

  const BASE_LANG = 'zh-CN';   /* 默认语言：简体中文 */
  function applyBaseline() {
    const B = IB_DEFAULTS;
    const out = { ok: true, config: 0, host: 0, lang: BASE_LANG, marksKept: true };
    try {
      const A = window.__IB_SUITE__;
      if (A && A.importCfg) A.importCfg(JSON.parse(JSON.stringify(B.config)));
      out.config = Object.keys(B.config).length;
    } catch (e) { out.cfgError = e.message; }
    try { if (GM_SET) GM_SET('ib.lang', BASE_LANG); } catch (e) {}
/* 首次流程标记保留：恢复默认不等于重装，绝不重弹语言 / 打赏 */
    try { sset('langDone', true); sset('donateDone', true); } catch (e) {}
    try { window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings)); } catch (e) {}
    Object.keys(B.localStorage || {}).forEach(function (k) {
      try { window.localStorage.setItem(k, B.localStorage[k]); } catch (e) {}
    });
    Object.keys(B.cookies || {}).forEach(function (n) {
      try {
        const v = encodeURIComponent(String(B.cookies[n]));
        document.cookie = n + '=' + v + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + v + '; path=/; max-age=31536000';
      } catch (e) {}
    });
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
      out.host = Object.keys(B.hostSettings).length;
    } catch (e) { out.hostError = e.message; }
/* 让 主界面 9 语文案、html lang、语言 chips 选中态立即回到默认 */
    try { setLanguage(BASE_LANG, { toast: false, autoReload: false, syncBili: false }); } catch (e) {}
    try { renderPanel(); } catch (e) {}
    try { syncIbGlassVars(true); } catch (e) {}
    try { injectLanguageChips(); } catch (e) {}
    try { injectSearchPageMode(); } catch (e) {}
    try { if (window.__IB_SUITE__ && window.__IB_SUITE__.toast) window.__IB_SUITE__.toast(t('ui_reset_ok')); } catch (e) {}
    return out;
  }
  window.__IB_BASELINE_APPLY__ = applyBaseline;
  function rawCfgExists() {
    /*换通道/重装时 GM 库可能为空，但页面 localStorage 是共享的：
       只要存在任意历史键，就绝不灌默认值覆盖现场。 ib.recovery.* 不算历史键。 */
    try {
      var L0 = window.localStorage, i0, k0;
      for (i0 = 0; i0 < L0.length; i0++) {
        k0 = L0.key(i0);
        if (k0 && k0.indexOf('ib.recovery.') !== 0 &&
            /^(ibx\.|ib\.|ib:|settings$|gridLayout$|bili_lang$|bilibili_lang$)/i.test(k0)) return true;
      }
    } catch (e) {}
    try {
      if (typeof GM_listValues === 'function') {
        var gl = GM_listValues() || [];
        for (var gi = 0; gi < gl.length; gi++) {
          if (/^(ibx\.|ib\.|ib:|ibx\.cfg$)/i.test(String(gl[gi]))) return true;
        }
      }
    } catch (e) {}
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue('ibx.cfg', null);
        if (v !== null && v !== undefined && v !== '') return true;
      }
      if (window.localStorage.getItem('ibx.cfg')) return true;
      if (window.localStorage.getItem('ib:local:settings')) return true;
      if (typeof GM_getValue === 'function' && GM_getValue('ib:local:settings', null)) return true;
      var st = window.__IB_SETTINGS__;
      if (st && st.value && typeof st.value === 'object' && Object.keys(st.value).length > 20) return true;
    } catch (e) {}
    return false;
  }
  function seedBaselineIfFresh(retry) {
    const B = IB_DEFAULTS;
    if (rawCfgExists() || sget('langDone', false)) {
      return { seeded: false, reason: rawCfgExists() ? 'existing-config' : 'lang-done' };
    }
    /*真·全新安装也要先把现场留底，再写默认值 */
    try { if (window.__IB_SNAPSHOT_SETTINGS__) window.__IB_SNAPSHOT_SETTINGS__(false); } catch (e) {}
    const A = window.__IB_SUITE__;
    if (!A || !A.importCfg) {
/* 界面尚未就绪，稍后重试。 */
      if (!retry) setTimeout(() => { try { seedBaselineIfFresh(true); } catch (e) {} }, 320);
      return { seeded: false, reason: 'bridge-pending' };
    }
    const out = { seeded: true, config: false, host: false, cookies: 0, marksWritten: false };
    try { out.config = !!A.importCfg(JSON.parse(JSON.stringify(B.config))); }
    catch (e) { out.cfgError = e.message; }
/* 启动时写入默认值，此处同步为响应式状态。 */
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) { Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings)); out.host = true; }
    } catch (e) { out.hostError = e.message; }
    try { if (window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings))) out.host = true; } catch (e) {}
    Object.keys(B.localStorage || {}).forEach(function (k) {
      try { window.localStorage.setItem(k, B.localStorage[k]); } catch (e) {}
    });
    Object.keys(B.cookies || {}).forEach(function (n) {
      try {
        const v = encodeURIComponent(String(B.cookies[n]));
        document.cookie = n + '=' + v + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + v + '; path=/; max-age=31536000';
        out.cookies++;
      } catch (e) {}
    });
/* 运行时晚暴露时补一次，保证外观不落回出厂旧值 */
    setTimeout(function () {
      try {
        const st = window.__IB_SETTINGS__;
        if (st && st.value) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
        window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(B.hostSettings));
      } catch (e) {}
    }, 1400);
    try { syncIbGlassVars(true); } catch (e) {}
    
    return out;
  }

  const ENG = { el: null, last: '', onEsc: null };
  const GM_DEL = typeof GM_deleteValue === 'function' ? GM_deleteValue : null;
  const IB_GM_KEYS = ['lang','langDone','donateDone','biliSeg','langChosen','prefs',
    'activeTab','cfg','fsHistory','barPos','consolePos','zoneCache','preferredVolume',
    'uiTheme','homePrefs','firstDonatePending','uiConsole','uiToast','learnMode','searchFallbackTab','bgAutoPip','bgNativePlayer','rateList','shortcuts'];
  const BPE_GM_KEYS = ['cfg','fsHistory','barPos','consolePos','zoneCache','activeTab',
    'preferredVolume','volDiag','touchDiag','switchDiag','refreshDiag','consolePosSide','enabled','schema','rateList','shortcuts'];
  const BILI_COOKIES = ['always_translate','bili_lang','lang','intl_locale','bilibili_lang','i18n_locale','theme_style']; const COOKIE_DENY = /^(?:SESSDATA|bili_jct|DedeUserID(?:__ckMd5)?|sid|buvid[34](?:_fp)?|ac_time_value|refresh_token|LIVE_BUVID|_uuid|blackbox)$/i; /* 第二批 F02：补 theme_style */
  const IB_LOCAL_KEYS = ['settings','gridLayout','sidePanel','accessKey','webext-demo'];
  const SESSION_KEYS = ['ib.firstDonatePending','ib.reopenLang','ib.urlSegHealed','ib.forceDock',
    'ib.routeReloaded','__bp_store__','ib:startup:auto-reload']; /* 第三批 K03：会话启动标记，三端统一排除 */
  const SESSION_EPHEMERAL = SESSION_KEYS.slice(); const SENSITIVE_KEY = /(?:^|[:._-])(?:SESSDATA|bili_jct|DedeUserID(?:__ckMd5)?|sid|buvid[34](?:_fp)?|ac_time_value|refresh_token|refreshToken|LIVE_BUVID|_uuid|blackbox|appAuthTokens|accessKey|authToken)(?:$|[:._-])/i; /* 第二批 E01/E02：统一凭证排除 */

  function engPrefix() { return t('eng_prefix'); }
  function engCopy(text) {
    let ok = false;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0;width:1px;height:1px';
      (document.body || document.documentElement).appendChild(ta);
      ta.focus(); ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) {}
      ok = !!document.execCommand('copy');
      ta.remove();
    } catch (e) {}
    if (!ok) {
      try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).catch(() => {}); ok = true; } } catch (e) {}
    }
    ENG.last = text;
    
    return ok;
  }
  function engStripSeg(href) {
    try {
      const u = new URL(href);
      const m = u.pathname.match(/^\/([^/]+)(?=\/|$)/);
      if (!m || !BILI_SEGS.has(String(m[1]).toLowerCase())) return null;
      const rest = u.pathname.slice(m[1].length + 1) || '/';
      return (rest.charAt(0) === '/' ? rest : '/' + rest) + u.search + u.hash;
    } catch (e) { return null; }
  }
  function engJson(v, limit) {
    try { const x = JSON.stringify(v, null, 2); return x && x.length > (limit || 3600) ? x.slice(0, limit || 3600) + '\n… (已截断)' : (x || 'null'); }
    catch (e) { return 'null'; }
  }
  function engMark(v) { return v ? '[OK] ' : '[!!] '; }
  function engStatus(v) { return v ? t('eng_ok') : t('eng_fail'); }

  function engCollect(focus) {
    const ua = navigator.userAgent || '';
    const safariVer = (ua.match(/Version\/([\d.]+)/) || [])[1] || 'n/a';
    const isIPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
    let tz = 'n/a';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'n/a'; } catch (e) {}
    const api = window.__IB_SUITE__ || null;
    let d = {}, caps = {}, cfg = null;
    try { d = api && api.diagData ? api.diagData() : {}; } catch (e) {}
    try { caps = (api && api.caps && api.caps()) || d.caps || {}; } catch (e) {}
    try { cfg = api && api.cfg ? api.cfg() : (d.cfg || null); } catch (e) {}
    const ib = document.querySelector('#ib');
    const root = ib && ib.shadowRoot;
    const dock = root ? root.querySelector('[class*="dock"],[data-ib-dock]') : null;
    const win = findInIb ? findInIb('#settings-window') : null;
    let audit = null;
    try { if (typeof window.__IB_I18N_AUDIT__ === 'function') audit = window.__IB_I18N_AUDIT__({ limit: 0 }); } catch (e) {}
    let login = null;
    try {
      const has = (n) => new RegExp('(?:^|;\\s*)' + n + '=').test(document.cookie || '');
      login = { DedeUserID: has('DedeUserID'), SESSDATA: has('SESSDATA'), bili_jct: has('bili_jct'),
        host: location.hostname, logged: has('DedeUserID') && has('SESSDATA') };
    } catch (e) {}
    const marks = {
      langDone: sget('langDone', false), donateDone: sget('donateDone', false),
      biliSeg: sget('biliSeg', undefined), lang: lang,
      pending: (() => { try { return window.sessionStorage.getItem('ib.firstDonatePending'); } catch (e) { return null; } })(),
      urlSegHealed: (() => { try { return window.sessionStorage.getItem('ib.urlSegHealed'); } catch (e) { return null; } })(),
      urlSeg: (() => { const m = location.pathname.match(/^\/([^/]+)(?=\/|$)/); return m && BILI_SEGS.has(m[1].toLowerCase()) ? m[1] : null; })()
    };
    const capRows = [
      ['store', 'GM 存储', caps.store], ['style', '样式注入', caps.style],
      ['menu', '菜单命令', caps.menu], ['download', '下载', caps.download],
      ['xhr', '跨域请求', caps.xhr], ['share', '系统分享', caps.share],
      ['clipboard', '剪贴板', caps.clipboard], ['fullscreen', '元素全屏', caps.fullscreen],
      ['nativeVideoFullscreen', '原生视频全屏（脚本按设计不放行）', caps.nativeVideoFullscreen]
    ];
    const runtime = [
      ['Ibili booted', !!(d.booted || (api && api.booted && api.booted()))],
      ['#ib host', !!ib], ['#ib shadowRoot', !!root],
      ['Dock 节点', !!dock], ['设置窗口可达', !!win],
      ['11 语字典', !!(window.IB_TEXT_MAIN && Object.keys(window.IB_TEXT_MAIN).length === LANG_IDS.length)],
      ['原生映射表', !!(window.IB_TEXT_NATIVE && window.IB_TEXT_NATIVE.en)],
      ['运行时重挂载接口', typeof window.__IB_REMOUNT__ === 'function']
    ];
    const focusMap = {
      touch: ['触控', () => ({ touchDiag: d.touch, touchProbe: d.touchProbe, dmClip: d.dmClip })],
      autoplay: ['起播', () => ({ apDiag: d.ap, unmute: d.unmute })],
      refresh: ['刷新', () => ({ refreshDiag: d.refresh, switchDiag: d.switchDiag })],
      volume: ['音量', () => ({ volDiag: d.vol })],
      bg: ['后台 / 画中画', () => ({ pip: d.pip })],
      login: ['登录状态', () => ({ login: login })],
      i18n: ['翻译覆盖层', () => ({ audit: audit })],
      danmaku: ['弹幕', () => ({ dmClip: d.dmClip, danmakuDiag: d.danmaku || null, dmState: d.dm || null })],
      theme: ['主题 / 外观', () => ({ uiTheme: d.uiTheme || null,
        hostSettingKeys: (window.__IB_SETTINGS__ && window.__IB_SETTINGS__.value)
          ? Object.keys(window.__IB_SETTINGS__.value).length : null })],
      search: ['搜索', () => ({ searchDiag: d.search || null, iaTop: d.ia || null })],
      storage: ['设置 / 存储', () => ({ cfgKeys: cfg ? Object.keys(cfg).length : 0,
        store: d.store || null, marks: marks })],
      shortcut: ['快捷键', () => ({ shortcuts: cfg && cfg.shortcuts, touchDiag: d.touch })],
      network: ['网络 / 接口', () => ({ xhr: d.xhr || null, net: d.net || null,
        forcedFetch: d.forcedFetch || null })],
      all: ['全部', () => ({
        touchDiag: d.touch, volDiag: d.vol, apDiag: d.ap, refreshDiag: d.refresh,
        pip: d.pip, login: login, audit: audit
      })]
    };
    const f = focusMap[focus] || focusMap.all;
    const L = [];
    L.push('Ibili ' + ENG_VERSION + ' · 工程自检日志');
    L.push('生成时间: ' + new Date().toLocaleString());
    L.push('焦点: ' + f[0]);
    L.push('');
    L.push('── 设备 / Device ──');
    L.push('UA: ' + ua);
    L.push('平台: ' + (navigator.platform || 'n/a') + ' | 触点: ' + (navigator.maxTouchPoints || 0) + ' | iPad 判定: ' + (isIPad ? 'yes' : 'no'));
    L.push('屏幕: ' + (screen.width || 0) + 'x' + (screen.height || 0) + ' @dpr ' + (window.devicePixelRatio || 1) +
      ' | 视口: ' + (window.innerWidth || 0) + 'x' + (window.innerHeight || 0));
    L.push('Safari Version: ' + safariVer + ' | 系统语言: ' + (navigator.language || 'n/a') + ' | 时区: ' + tz);
    L.push('');
    L.push('── 版本 / Version ──');
    L.push('脚本 @version: ' + ENG_VERSION);
    L.push('播放模块: ' + (d.version || (api && api.version) || 'n/a') + '（Ibili 播放模块）');
    L.push('Ibili ' + ENG_VERSION + ' · 页面');
    L.push('当前界面语言 ib.lang: ' + lang);
    L.push('');
    L.push('── 通路 / Capabilities ──');
    capRows.forEach((r) => L.push(engMark(r[2]) + r[1] + ' (' + r[0] + '): ' + engStatus(r[2])));
    L.push('');
    L.push('── 运行时 / Runtime ──');
    runtime.forEach((r) => L.push(engMark(r[1]) + r[0] + ': ' + engStatus(r[1])));
    L.push('');
    L.push('── 标记 / Marks ──');
    L.push('langDone=' + marks.langDone + ' donateDone=' + marks.donateDone + ' biliSeg=' + String(marks.biliSeg));
    L.push('待弹打赏=' + marks.pending + ' 404自愈=' + marks.urlSegHealed + ' URL语言段=' + marks.urlSeg);
    L.push('');
    L.push('── 焦点数据 / ' + f[0] + ' ──');
    L.push(engJson(f[1](), 5200));
    L.push('');
    L.push('── 配置摘要 / Config ──');
    if (cfg) {
      L.push('schema=' + cfg.schema + ' 档位数=' + ((cfg.rateList || []).length) +
        ' 快捷键数=' + Object.keys(cfg.shortcuts || {}).length +
        ' 自动起播=' + cfg.autoPlay + ' 触控=' + cfg.touchV3On +
        ' 后台画中画=' + cfg.bgAutoPip + ' 音量记忆=' + cfg.preferredVolume);
    } else L.push('未取到配置');
    L.push('');
    L.push('── 最近日志 / Recent logs ──');
    ((d.logs || []).slice(-20)).forEach((x) => L.push(x));
    L.push('');
    L.push('（此日志由 Stay「Ibili 工程菜单」点击后自动复制，可直接粘贴到 QQ 群 1134860332）');
    const text = L.join('\n');
    return { text: text, caps: capRows, runtime: runtime, marks: marks, audit: audit, focus: focus };
  }

  function engClose() {
    if (ENG.onEsc) { try { document.removeEventListener('keydown', ENG.onEsc, true); } catch (e) {} ENG.onEsc = null; } if (!ENG.el) return;
    const el = ENG.el; ENG.el = null;
    el.classList.remove('ib-in'); el.classList.add('ib-out');
    setTimeout(() => { try { el.remove(); } catch (e) {} }, 420);
  }
  function showEngineerPanel(focus, autoCopy) {
    injectCss();
    const data = engCollect(focus || 'all');
    const copied = autoCopy !== false ? engCopy(data.text) : false;
    if (ENG.el) { if (ENG.onEsc) { try { document.removeEventListener('keydown', ENG.onEsc, true); } catch (e) {} ENG.onEsc = null; } try { ENG.el.remove(); } catch (e) {} } /* 第二批 E06：重入先走同一条清理路径 */
    const wrap = h('div', 'ib-eng ib-scope');
    wrap.setAttribute('data-ib-eng', '1');
    const card = h('div', 'ib-eng-card');
    const head = h('div', 'ib-eng-head');
    head.appendChild(h('div', 'ib-eng-title', t('eng_title')));
    head.appendChild(h('div', 'ib-eng-copied', copied ? t('eng_copied') : ''));
    const x = h('button', 'ib-eng-x', '×'); x.type = 'button';
    x.addEventListener('click', engClose);
    head.appendChild(x);
    card.appendChild(head);
    const stats = h('div', 'ib-eng-stats');
    data.caps.slice(0, 8).forEach((r) => stats.appendChild(
      h('span', 'ib-eng-chip ' + (r[2] ? 'ib-ok' : 'ib-no'), r[1] + ' · ' + engStatus(r[2]))));
    data.runtime.forEach((r) => stats.appendChild(
      h('span', 'ib-eng-chip ' + (r[1] ? 'ib-ok' : 'ib-no'), r[0] + ' · ' + engStatus(r[1]))));
    card.appendChild(stats);
    const pre = h('pre', 'ib-eng-pre', data.text);
    card.appendChild(pre);
    const foot = h('div', 'ib-eng-foot');
    const again = h('button', 'ib-eng-btn', t('eng_recopy'));
    again.type = 'button';
    again.addEventListener('click', () => { engCopy(data.text); head.lastChild.previousSibling.textContent = t('eng_copied'); });
    const close = h('button', 'ib-eng-btn ib-ghost', t('eng_close'));
    close.type = 'button'; close.addEventListener('click', engClose);
    foot.appendChild(again); foot.appendChild(close);
    card.appendChild(foot);
    wrap.appendChild(card);
    (document.body || document.documentElement).appendChild(wrap);
    ENG.el = wrap;
    requestAnimationFrame(() => wrap.classList.add('ib-in'));
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) engClose(); });
    const onEsc = (ev) => { if (ev.key === 'Escape') engClose(); };
    document.addEventListener('keydown', onEsc, true); ENG.onEsc = onEsc;
    try { const A = window.__IB_SUITE__; if (A && A.toast) A.toast(t('eng_copied')); } catch (e) {}
    return { text: data.text, copied: copied, panel: wrap };
  }

  const ENG_IB_GM = ['lang','langDone','donateDone','biliSeg','langChosen','prefs',
    'activeTab','cfg','fsHistory','barPos','consolePos','zoneCache','preferredVolume',
    'uiTheme','homePrefs','firstDonatePending','uiConsole','uiToast','learnMode',
    'searchFallbackTab','bgAutoPip','bgNativePlayer','rateList','shortcuts'];
  const ENG_BPE_GM = ['cfg','fsHistory','barPos','consolePos','zoneCache','activeTab',
    'preferredVolume','volDiag','touchDiag','switchDiag','refreshDiag','consolePosSide',
    'enabled','schema','rateList','shortcuts'];
  const ENG_IB_LOCAL = ['settings','gridLayout','sidePanel','accessKey','webext-demo',
    'bili_lang','bilibili_lang','intl_locale','i18n_locale'];
  const ENG_LOCAL_PREFIX = /^(ibx\.|ib\.|ib|settings$|gridLayout$|sidePanel$|accessKey$|webext-demo$|bili_lang$|bilibili_lang$|intl_locale$|i18n_locale$)/;

  function engCollectSettings() {
    const out = {
      format: 'ib-settings', version: ENG_VERSION, schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      ua: navigator.userAgent || '', url: location.href,
      note: 'Ibili · 全局设定备份（自动枚举；以后新增设置/功能无需改导出代码）',
      config: null, hostSettings: null,
      gm: {}, localStorage: {}, cookies: {}, session: {},
/* 新增命名空间在此登记，导入端对称回写。 */
      ext: {},
      dynamic: { autoEnumerated: true, futureProof: true,
        gmKeys: [], gmListed: 0, localKeys: [], cookieNames: [],
        sessionKeys: [], configKeys: 0, hostSettingKeys: 0 }
    };
    try {
      const A = window.__IB_SUITE__;
      if (A && A.cfg) out.config = JSON.parse(JSON.stringify(A.cfg()));
      if (out.config && typeof out.config === 'object')
        out.dynamic.configKeys = Object.keys(out.config).length;
    } catch (e) {}
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value) {
        out.hostSettings = JSON.parse(JSON.stringify(st.value));
        out.dynamic.hostSettingKeys = Object.keys(out.hostSettings).length;
      }
    } catch (e) {}
    try {
      ENG_IB_GM.forEach(function (k) {
        try { const v = sget(k, undefined); if (v !== undefined) out.gm['ib.' + k] = v; } catch (e) {}
      });
      ENG_BPE_GM.forEach(function (k) {
        try {
          const v = (typeof GM_getValue === 'function') ? GM_getValue('ibx.' + k, undefined) : undefined;
          if (v !== undefined && v !== null) out.gm['ibx.' + k] = v;
        } catch (e) {}
      });
      let list = [];
      try { if (typeof GM_listValues === 'function') list = GM_listValues() || []; } catch (e) {}
      out.dynamic.gmListed = list.length;
      list.forEach(function (k) {
        if (!k || Object.prototype.hasOwnProperty.call(out.gm, k)) return;
/* 仅备份自有命名空间下的数据。 */
        if (!/^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(String(k))) return;
        try {
          const v = (typeof GM_getValue === 'function') ? GM_getValue(k, undefined) : undefined;
          if (v !== undefined && v !== null && !SENSITIVE_KEY.test(String(k))) out.gm[k] = v; /* 第二批 E01 */
        } catch (e) {}
      });
      out.dynamic.gmKeys = Object.keys(out.gm);
    } catch (e) {}
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        try { if (!SENSITIVE_KEY.test(k)) out.localStorage[k] = window.localStorage.getItem(k); } catch (e) {} /* 第二批 E02 */
      }
      out.dynamic.localKeys = Object.keys(out.localStorage);
    } catch (e) {}
    try {
      (document.cookie || '').split(';').forEach(function (part) {
        const i = part.indexOf('=');
        if (i < 1) return;
        const n = part.slice(0, i).trim();
        if (!n || COOKIE_DENY.test(n)) return;
        try { out.cookies[n] = decodeURIComponent(part.slice(i + 1).trim()); } catch (e) {}
      });
      out.dynamic.cookieNames = Object.keys(out.cookies);
    } catch (e) {}
    try {
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const k = window.sessionStorage.key(i);
        if (!k || SESSION_EPHEMERAL.indexOf(k) >= 0) continue;
        try {
          const v = window.sessionStorage.getItem(k);
          if (v !== null) out.session[k] = v;
        } catch (e) {}
      }
      out.dynamic.sessionKeys = Object.keys(out.session);
    } catch (e) {}
    return out;
  }

  function engDownload(text) {
    try {
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'Ibili-settings-' + new Date().toISOString().slice(0, 10) + '.json';
      (document.body || document.documentElement).appendChild(a);
      a.click();
      try { a.remove(); } catch (e) {}
      setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) {} }, 3000);
      return true;
    } catch (e) { return false; }
  }

  function engExportSettings() {
    const data = engCollectSettings();
    const text = JSON.stringify(data, null, 2);
    const copied = engCopy(text);
    const downloaded = engDownload(text);
    try {
      const A = window.__IB_SUITE__;
      if (A && A.toast) A.toast(t('eng_io_ok') + (copied ? '' : ' · ' + t('eng_recopy')));
    } catch (e) {}
    
    return { ok: true, bytes: text.length, copied: copied, downloaded: downloaded, data: data, text: text };
  }

  function engApplyImport(text) {
    let data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (!data || data.format !== 'ib-settings' || !data.version) {
      try {
        const A = window.__IB_SUITE__;
        if (A && A.toast) A.toast(t('eng_io_bad'));
      } catch (e) {}
      return { ok: false, reason: 'bad format' };
    }
    try {
      Object.keys(data.gm || {}).forEach(function (k) {
        try { const nk = String(k).replace(/^bp\./, 'ib.').replace(/^bpe\./, 'ibx.'); if (GM_SET && /^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(nk) && !SENSITIVE_KEY.test(nk)) GM_SET(nk, data.gm[k]); } catch (e) {} 
      });
    } catch (e) {}
    try {
      Object.keys(data.localStorage || {}).forEach(function (k) {
        try { if (!SENSITIVE_KEY.test(k)) window.localStorage.setItem(k, data.localStorage[k]); } catch (e) {} /* 第二批 E02 */
      });
      if (data.hostSettings) {
        try { window.__IB_PERSIST__(window.__IB_NORMALIZE_SETTINGS__(data.hostSettings)); } catch (e) {}
      }
    } catch (e) {}
    try {
      Object.keys(data.cookies || {}).forEach(function (n) {
        if (COOKIE_DENY.test(n) || !/^[A-Za-z0-9_-]+$/.test(n)) return; const v = String(data.cookies[n]); /* 第三批 G04 */
        document.cookie = n + '=' + encodeURIComponent(v) + '; path=/; domain=.bilibili.com; max-age=31536000';
        document.cookie = n + '=' + encodeURIComponent(v) + '; path=/; max-age=31536000';
      });
    } catch (e) {}
    try {
      Object.keys(data.session || {}).forEach(function (k) {
        if (SESSION_EPHEMERAL.indexOf(k) >= 0 || SENSITIVE_KEY.test(k)) return; /* 第三批 J01 */
        try { window.sessionStorage.setItem(k, data.session[k]); } catch (e) {}
      });
    } catch (e) {}
    try {
      const A = window.__IB_SUITE__;
      if (A && A.importCfg && data.config) A.importCfg(data.config);
    } catch (e) {}
    try {
      Object.keys(data.ext || {}).forEach(function (k) {
        try { const nk = String(k).replace(/^bp\./, 'ib.').replace(/^bpe\./, 'ibx.'); if (/^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:)/i.test(nk) && !SENSITIVE_KEY.test(nk)) window.localStorage.setItem(nk, String(data.ext[k])); } catch (e) {} 
      });
    } catch (e) {}
    
    try {
      const st = window.__IB_SETTINGS__;
      if (st && st.value && data.hostSettings) Object.assign(st.value, window.__IB_NORMALIZE_SETTINGS__(data.hostSettings));
    } catch (e) {}
    try {
      const A = window.__IB_SUITE__;
      if (A && A.toast) A.toast(t('eng_io_imported'));
    } catch (e) {}
    const dest = engStripSeg(location.href) || location.href;
    if (typeof window.__IB_ON_SETTINGS_IMPORT__ === 'function') {
      try { window.__IB_ON_SETTINGS_IMPORT__({ dest: dest, bytes: String(text).length }); } catch (e) {}
      return { ok: true, reloading: false, dest: dest };
    }
    try { location.replace(dest); } catch (e) { try { location.reload(); } catch (e2) {} }
    return { ok: true, reloading: true, dest: dest };
  }

  function engImportSettings(text) {
    if (text && typeof text === 'string') return engApplyImport(text);
    injectCss();
    const wrap = h('div', 'ib-eng ib-scope');
    wrap.setAttribute('data-ib-io', '1');
    const card = h('div', 'ib-eng-card');
    const head = h('div', 'ib-eng-head');
    head.appendChild(h('div', 'ib-eng-title', t('eng_io_title')));
    head.appendChild(h('div', 'ib-eng-copied', t('eng_io_key')));
    const x = h('button', 'ib-eng-x', '×'); x.type = 'button';
    head.appendChild(x); card.appendChild(head);
    card.appendChild(h('div', 'ib-eng-copied', t('eng_io_hint')));
    const ta = h('textarea', 'ib-io-ta');
    ta.placeholder = '{ "format": "ib-settings", ... }';
    ta.setAttribute('spellcheck', 'false');
    card.appendChild(ta);
    const fileRow = h('div', 'ib-io-file');
    const fi = document.createElement('input');
    fi.type = 'file'; fi.accept = '.json,application/json,text/plain';
    fi.addEventListener('change', function () {
      const f = fi.files && fi.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = function () { ta.value = String(rd.result || ''); };
      try { rd.readAsText(f); } catch (e) {}
    });
    fileRow.appendChild(fi);
    card.appendChild(fileRow);
    card.appendChild(h('div', 'ib-io-note', t('eng_io_desc')));
    const foot = h('div', 'ib-eng-foot');
    const cancel = h('button', 'ib-eng-btn ib-ghost', t('eng_io_cancel'));
    cancel.type = 'button';
    const doBtn = h('button', 'ib-eng-btn', t('eng_io_do'));
    doBtn.type = 'button';
    const close = function () {
      wrap.classList.remove('ib-in'); wrap.classList.add('ib-out');
      setTimeout(function () { try { wrap.remove(); } catch (e) {} }, 420);
    };
    x.addEventListener('click', close);
    cancel.addEventListener('click', close);
    doBtn.addEventListener('click', function () { engApplyImport(ta.value); close(); });
    foot.appendChild(cancel); foot.appendChild(doBtn);
    card.appendChild(foot);
    wrap.appendChild(card);
    (document.body || document.documentElement).appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('ib-in'); });
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) close(); });
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText().then(function (v) {
          if (v && /ib-settings/.test(v)) ta.value = v;
        }).catch(function () {});
      }
    } catch (e) {}
    return { ok: true, panel: wrap };
  }

  function engForceDock() {
