/* S 按上下文聚焦，Shift+S 固定浮层。 */
  Bus.register('searchZoom', () => smartSearchFocus('S'));
  Bus.register('floatSearch', () => smartSearchFocus('Shift+S', true));
  
  
  Bus.register('searchRetry', () => {
    if (CORE.nativeSearch.open) closeNativeSearch('重试前先复原', { silent: true });
    nsPokeHeader(true);
    setTimeout(() => openNativeSearch(1), 60);
    void 0; 
  });
  

  /* 4.1.10.2 伽马计划 P2R5 · A 级：补齐本 IIFE 内缺失的翻译函数；调用点字面量保持原样，避免切片/契约失效。 */
  function t(key) {
    try { var f = window.__IB_ZONE_T__; if (f) { var v = f(key); if (v && v !== key) return v; } } catch (e) {}
    return key;
  }
  const CARD_SEL = [
    '.bili-video-card', '.video-card', '.video-page-card-small', '.video-page-card',
    '.rank-item', '.bili-rank-list-video__item', '.video-list__item', '.feed-card',
    '.feed2-card', '.bili-space-video-item', '.m-video-card', '.video.i_wrapper', '.search-page .video-list-i',
    /*播放页「接下来播放」有几张卡片不走上面的类名（图55 第二张
       连 ×＋ 都没有），补齐变体选择器，配合每轮幂等补建自愈。 */
    '[class*="video-page-card"]', '.recommend-card', '[class*="recommend-card"]',
    '.recommend-list-container .card', '[class*="next-play"] .card'
  ].join(',');
  function cardInfo(card) {
    const a = card.querySelector('a[href*="/video/"], a[href*="BV"]');
    const href = a ? (a.getAttribute('href') || '') : '';
    const bvid = (href.match(/BV[0-9A-Za-z]{10}/) || [])[0] || '';
    const upA = card.querySelector('.channel-name, a[href*="space.bilibili.com"], [data-mid], [data-up-mid]');
    let mid = (upA && (upA.getAttribute('href') || '').match(/space\.bilibili\.com\/(\d+)/) || [])[1] || '';
    if (!mid && upA) {
      try { mid = upA.getAttribute('data-mid') || upA.getAttribute('data-up-mid') || ''; } catch (e) {}
    }
    if (!mid) {
      try { mid = ((card.innerHTML.match(/space\.bilibili\.com\/(\d+)/) || [])[1] || ''); } catch (e) {}
    }
    if (!mid) {
      try {
        const any = card.querySelector('[data-mid], [data-up-mid]');
        if (any) mid = any.getAttribute('data-mid') || any.getAttribute('data-up-mid') || '';
      } catch (e) {}
    }
    const au = card.querySelector('.channel-name, [class*="channel-name"], [class*="author-name"], ' +
      '.bili-video-card__info--author, .up-name, .author, .up-info-name, a[href*="space.bilibili.com"]');
    const author = (au && (au.textContent || '').trim()) || '';
    const tag = card.querySelector('.bili-video-card__info--tag, .rcmd-tag, [class*="partition"], [class*="tname"]');
    const tagText = (tag && (tag.textContent || '').trim()) || '';
    const ti = card.querySelector('.bili-video-card__info--tit, .title, h3, h4');
    const title = (ti && ((ti.getAttribute('title') || ti.textContent || '').trim())) || '';
    return { bvid, mid, author, tagText, title };
  }
  function findPh(card) {
    const kids = card.children || [];
    for (let i = 0; i < kids.length; i++) {
      if (kids[i].classList && kids[i].classList.contains('ib-hide-ph')) return kids[i];
    }
    return null;
  }
  function dropPh(card) {
    const ph = findPh(card);
    if (ph && ph.remove) ph.remove();
    card.classList.remove('ib-ph');
    card.removeAttribute('data-ib-ph-why');
  }
  function focusText() {
    const custom = String(CFG.focusText == null ? '' : CFG.focusText).trim();
    if (custom) return custom;
    try { return t('focusPlaceholder') || '已收起 · 保持专注'; } catch (e) { return '已收起 · 保持专注'; }
  }
  function focusImg() {
    const custom = String(CFG.focusImage == null ? '' : CFG.focusImage).trim();
    return custom || IB_FOCUS_DEFAULT_IMG;
  }
  function syncHidePh(card, why) {
    if (!CFG.hidePlaceholder) { dropPh(card); return; }
    card.classList.add('ib-ph');
    let ph = findPh(card);
    if (!ph) {
      ph = document.createElement('div');
      ph.className = 'ib-hide-ph';
      const img = document.createElement('img');
      img.className = 'ib-ph-art'; img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
      const txt = document.createElement('span'); txt.className = 'ib-ph-txt';
      const sub = document.createElement('span'); sub.className = 'ib-ph-why';
      ph.appendChild(img); ph.appendChild(txt); ph.appendChild(sub);
      ph.__img = img; ph.__txt = txt; ph.__sub = sub;
      card.appendChild(ph);
    }
    const wantText = focusText(), wantImg = focusImg();
    if (ph.__txt && ph.__txt.textContent !== wantText) ph.__txt.textContent = wantText;
    if (ph.__img && ph.__img.getAttribute('src') !== wantImg) ph.__img.setAttribute('src', wantImg);
    const w = why || '';
    if (card.getAttribute('data-ib-ph-why') !== w) {
      if (ph.__sub) { ph.__sub.textContent = w; ph.__sub.style.display = w ? '' : 'none'; }
      card.setAttribute('data-ib-ph-why', w);
    }
  }
  function hideCard(card, why, fromList) {
    const was = card.classList.contains('ib-float-hide');
    card.setAttribute('data-ib-why', why);
/* 名单屏蔽与分区屏蔽统一走占位卡；原生不感兴趣也用同一套外观 */
    
    try { card.style.removeProperty('display'); } catch (e) {}
    syncHidePh(card, why);
    if (!was) {
      card.classList.add('ib-float-hide');
      CORE.hiddenCount++;
      scheduleBar();
    }
  }
  function unhideCard(card) {
    try { card.removeAttribute('data-ib-focus-decided'); } catch (e) {}
    if (!card.classList.contains('ib-float-hide')) return;
    card.classList.remove('ib-float-hide');
    
    try { card.style.removeProperty('display'); } catch (e) {}   
    card.removeAttribute('data-ib-why');
    dropPh(card);
    CORE.hiddenCount = Math.max(0, CORE.hiddenCount - 1);
    scheduleBar();
  }
  function evaluateCard(card) {
    if (!CFG.learnMode) { unhideCard(card); return; }
    const info = cardInfo(card);
    let why = '', decided = false;
    for (const u of CFG.blockedUps) {
      if ((u.mid && info.mid && String(u.mid) === String(info.mid)) ||
          (u.bvid && info.bvid && u.bvid === info.bvid) ||
          (u.name && info.author && u.name.toLowerCase() === info.author.toLowerCase())) {
        why = t('focusWhyUp') + (u.name || info.author); decided = true; break;
      }
    }
    const z = info.bvid ? zoneCache[info.bvid] : null;
    const tid = z && z.tid ? (TID_PARENT[z.tid] || z.tid) : null;
    const zoneName = (z && z.tname) || info.tagText || '';
    if (!why && tid && CFG.blockedTids.indexOf(tid) >= 0) {
      why = t('focusWhyZone') + ((ZONES.find(x => x.tid === tid) || {}).name || z.tname || tid);
      decided = true;
    }
    if (!why && zoneName) {
      for (const zz of ZONES) {
        if (CFG.blockedTids.indexOf(zz.tid) >= 0 && (zoneName.indexOf(zz.name) >= 0 || zz.name.indexOf(zoneName) >= 0)) {
          why = t('focusWhyZone') + zoneName; break;   /* 标签猜测，不锁定 */
        }
      }
    }
    if (!why && info.bvid && CFG.zoneLookup && !z) enqueueZone(info.bvid, card);
    /* 4.1.9.0 单向判定：分区未返回时保持原卡片可见，接口回来只对命中的
       增量收起；确定性命中（UP 名单 / tid）锁定，绝不「先全收起再放行」。
       关闭专注模式时 unhideCard 清锁并全部恢复。 */
    if (why) {
      hideCard(card, why, false);
      if (decided) { try { card.setAttribute('data-ib-focus-decided', '1'); } catch (e) {} }
    } else if (card.getAttribute && card.getAttribute('data-ib-focus-decided') === '1') {
      return;
    } else unhideCard(card);
  }
  const zoneQ = [];
  let zoneRunning = 0;
  function enqueueZone(bvid, card) {
    if (zoneCache[bvid] || zoneQ.some(j => j.bvid === bvid)) return;
    zoneQ.push({ bvid, card }); pumpZone();
  }
  function pumpZone() {
    while (zoneRunning < 6 && zoneQ.length) {
      const job = zoneQ.shift(); zoneRunning++;
      biliFetch('https://api.bilibili.com/x/web-interface/view?bvid=' + encodeURIComponent(job.bvid))
        .then(j => {
          const tid = j && j.data && j.data.tid;
          const tname = (j && j.data && j.data.tname) || '';
          zoneCache[job.bvid] = { tid: tid || 0, tname: tname };
          const keys = Object.keys(zoneCache);
          if (keys.length > 600) delete zoneCache[keys[0]];
          Store.set('zoneCache', zoneCache);
          if (job.card && job.card.isConnected) evaluateCard(job.card);
        })
        .catch(e => { zoneCache[job.bvid] = { tid: 0, tname: '' }; LOG('Zone', job.bvid + ' 查询失败：' + e.message + '（降级为标签匹配）'); })
        .finally(() => { zoneRunning--; pumpZone(); });
    }
  }
  function scanCards() {
    try { injectPageCssToShadows(); } catch (e) {}   
    try { injectFocusCss(); } catch (e) {}   /* #ib shadow 也必须有 */
    const cards = cardFind(CARD_SEL);   /* 首页容器在 shadow 内。 */
    const focusOn = !!CFG.learnMode;
    /* 4.1.10.2 伽马计划 P2R5 · A 级：取消 160 张硬上限，按实际卡片数处理（超限后永久漏放按钮 / 原生关闭按钮）。 */
    let budget = cards.length;
    for (const card of cards) {
      if (budget-- <= 0) break;
      if (card.dataset.bpeSeen !== '1') {
        card.dataset.bpeSeen = '1';
        card.classList.add('ib-float-card');
      }
      /*每轮都重算并强制互斥：从播放页 SPA 切回首页时旧类不掉。 */
      try {
        var sideNow = isSideCard(card);
        card.classList.toggle('ib-card--side', sideNow);
        card.classList.toggle('ib-card--feed', !sideNow);
      } catch (e) {}
      /*不受 bpeSeen 门控：Vue 重渲染把按钮冲掉后能自己长回来
         （图55 第二张连 ×＋ 都没有，就是旧版只在首次注入的后果）。
         三个函数内部都有 :scope 幂等检查，重复调用零开销。 */
      if (CFG.showBlockButtons && !focusOn) {
        try { addBlockButton(card); } catch (e) {}
        try { ensureMoreProxy(card); } catch (e) {}
      }
      /* 专注模式开启：按钮整体静态退场，不再注入 / 重定位，杜绝错位与闪烁 */
      card.classList.toggle('ib-focus-card', focusOn);
      if (!focusOn) placeNativeX(card);
      evaluateCard(card);
    }
  }
  const NATIVE_X_SEL = [
    '[class*="dislike"]', '[class*="uninterested"]',
    '[class*="not-interested"]', '[class*="feed-card__close"]',
    '[title*="不感兴趣"]', '[aria-label*="不感兴趣"]'
  ].join(',');
  const INJECTED_X_CLS = 'ib-native-x--injected';
  const SIDE_CARD_SEL = '.video-page-card-small, .video-page-card, .video-list__item, ' +
    '#reco_list, .recommend-list-container, [class*="recommend-list"], [class*="right-side"]';
  /*× 的文案独立成一套，不再复用专注模式占位卡的「已收起 · 保持专注」。
     × = 向 B 站申报「不感兴趣 / 减少此类推荐」；＋ = 写屏蔽名单，两者互不相干。 */
  const DISLIKE_I18N = {
    'zh-CN': { ph: '不感兴趣 · 已向 B 站反馈，将减少此类推荐', undo: '撤销反馈',
               toast: '不感兴趣 · 已向 B 站反馈，减少此类推荐',
               tip: '不感兴趣 · 减少此类推荐（向 B 站反馈）' },
    'zh-HK': { ph: '不感興趣 · 已向 B 站回報，將減少此類推薦', undo: '撤回回報',
               toast: '不感興趣 · 已向 B 站回報，減少此類推薦',
               tip: '不感興趣 · 減少此類推薦（向 B 站回報）' },
    'zh-TW': { ph: '不感興趣 · 已向 B 站回報，將減少此類推薦', undo: '撤回回報',
               toast: '不感興趣 · 已向 B 站回報，減少此類推薦',
               tip: '不感興趣 · 減少此類推薦（向 B 站回報）' },
    'en':    { ph: 'Not interested · reported to Bilibili, fewer recommendations like this',
               undo: 'Undo feedback', toast: 'Not interested · reported, fewer recommendations like this',
               tip: 'Not interested · fewer recommendations (report to Bilibili)' },
    'ja':    { ph: '興味なし · B站に報告、この種の推薦を減らします', undo: '報告を取り消す',
               toast: '興味なし · B站に報告しました', tip: '興味なし · 推薦を減らす（B站へ報告）' },
    'ko':    { ph: '관심 없음 · B站에 신고, 이런 추천을 줄입니다', undo: '신고 취소',
               toast: '관심 없음 · B站에 신고했습니다', tip: '관심 없음 · 추천 줄이기 (B站 신고)' },
    'es':    { ph: 'No me interesa · informado a B站, menos recomendaciones así',
               undo: 'Deshacer', toast: 'No me interesa · informado a B站',
               tip: 'No me interesa · menos recomendaciones (informar a B站)' },
    'th':    { ph: 'ไม่สนใจ · แจ้ง B站 แล้ว จะลดคำแนะนำแบบนี้', undo: 'เลิกแจ้ง',
               toast: 'ไม่สนใจ · แจ้ง B站 แล้ว', tip: 'ไม่สนใจ · ลดคำแนะนำ (แจ้ง B站)' },
    'vi':    { ph: 'Không quan tâm · đã báo B站, giảm đề xuất dạng này', undo: 'Hoàn báo',
               toast: 'Không quan tâm · đã báo B站', tip: 'Không quan tâm · giảm đề xuất (báo B站)' },
    'id':    { ph: 'Tidak tertarik · dilaporkan ke B站, rekomendasi serupa dikurangi',
               undo: 'Batalkan', toast: 'Tidak tertarik · dilaporkan ke B站',
               tip: 'Tidak tertarik · kurangi rekomendasi (laporkan ke B站)' },
    'ru':    { ph: 'Не интересно · жалоба отправлена в B站, таких рекомендаций станет меньше',
               undo: 'Отменить', toast: 'Не интересно · жалоба отправлена в B站',
               tip: 'Не интересно · меньше рекомендаций (жалоба в B站)' }
  };
  function dislikeText(k) {
    try {
      var l = nativeXCurrentLang();
      var d = DISLIKE_I18N[l] || DISLIKE_I18N.en;
      return (d && d[k]) || (DISLIKE_I18N.en && DISLIKE_I18N.en[k]) || '';
    } catch (e) { return ''; }
  }
  const NATIVE_X_TIPS = {
    'zh-CN': '不感兴趣 · 减少此类推荐（向 B 站反馈）',
    'zh-HK': '不感興趣 · 減少此類推薦（向 B 站回報）',
    'zh-TW': '不感興趣 · 減少此類推薦（向 B 站回報）',
    'en': 'Not interested · fewer recommendations (report to Bilibili)',
    'ja': '興味なし · 推薦を減らす（B站へ報告）',
    'ko': '관심 없음 · 추천 줄이기 (B站 신고)',
    'es': 'No me interesa · menos recomendaciones (informar a B站)',
    'th': 'ไม่สนใจ · ลดคำแนะนำ (แจ้ง B站)',
    'vi': 'Không quan tâm · giảm đề xuất (báo B站)',
    'id': 'Tidak tertarik · kurangi rekomendasi (laporkan ke B站)',
    'ru': 'Не интересно · меньше рекомендаций (жалоба в B站)'
  };
  function nativeXCurrentLang() {
    try {
      const api = window.__IB_UI_API__;
      if (api && typeof api.lang === 'function') { const v = api.lang(); if (v) return String(v); }
    } catch (e) {}
    try { const v = GM_getValue('ib.lang', ''); if (v) return String(v); } catch (e) {}
    return 'zh-CN';
  }
  function nativeXTooltip() {
    const id = nativeXCurrentLang();
    try {
      const L = window.IB_TEXT_MAIN;
      const d = L && (L[id] || L['en']);
      if (d && typeof d.item_nativeX === 'string' && d.item_nativeX) return d.item_nativeX;
    } catch (e) {}
    return NATIVE_X_TIPS[id] || NATIVE_X_TIPS['zh-CN'];
  }
  function dispatchNativeContextMenu(card, btn) {
    try {
      const r = btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
      const init = {
        bubbles: true, cancelable: true, composed: true,
        clientX: r ? (r.left + r.width / 2) : 0,
        clientY: r ? (r.top + r.height / 2) : 0,
        button: 2, buttons: 2
      };
      let ev;
      try { ev = new MouseEvent('contextmenu', init); }
      catch (e2) {
        ev = new Event('contextmenu', { bubbles: true, cancelable: true, composed: true });
        try { ev.clientX = init.clientX; ev.clientY = init.clientY; } catch (e3) {}
      }
      return card.dispatchEvent(ev);
    } catch (e) { return false; }
  }
  const NATIVE_X_STATE = { clicks: 0, menuHit: 0, dialogEnter: 0,
    reported: 0, degraded: 0, last: null };
  try { window.__IB_NATIVE_X_STATE__ = NATIVE_X_STATE; } catch (e) {}
  const DISLIKE_ITEM_WORDS = ['不感兴趣', '不感興趣', '興味なし', 'Not interested',
    'No me interesa', 'Pas intéressé', 'Не интересно', '관심 없음'];
  function ibDislikeMenuItem() {
    try {
      const items = deepFind('li.context-menu-item, [class*="context-menu-item"]');
      for (let i = 0; i < items.length; i++) {
        const t = String(items[i].textContent || '').trim();
        if (t && DISLIKE_ITEM_WORDS.some(w => t.indexOf(w) >= 0)) return items[i];
      }
      return items[0] || null;   
    } catch (e) { return null; }
  }
  function ibDislikeReported() {
    try {
      const f = window.__IB_FETCH_BRIDGE__, x = window.__IB_XHR_BRIDGE__;
      const hit = u => /\/x\/feed\/dislike/i.test(String(u || ''));
      if (f && Array.isArray(f.last) && f.last.some(e => hit(e.url))) return true;
      if (f && Array.isArray(f.last) && f.last.some(e => /\/history\/toview\/add/i.test(String(e.url || '')))) return false;
      if (x && x.last && hit(x.last.url)) return true;
    } catch (e) {}
    return false;
  }
  const ICON_PATHS = {
    plus:  'M12 5v14M5 12h14',                    /* 完整加号 */
    minus: 'M5 12h14',                            
    close: 'M6 6l12 12M18 6L6 18',                /* 叉号 */
    undo:  'M9 14L4 9l5-5M4 9h9a7 7 0 0 1 0 14h-3'  /* 还原（纯路径，无 emoji） */
  };
  function iconSvg(kind) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ICON_PATHS[kind] || ICON_PATHS.plus);
    svg.appendChild(p);
    return svg;
  }
  function setBtnIcon(btn, kind) {
    if (!btn) return;
    try {
      const old = btn.querySelector('svg');
      if (old && old.remove) old.remove();
      btn.appendChild(iconSvg(kind));
      btn.setAttribute('data-ib-icon', kind);
    } catch (e) {}
  }

  function removedPh(card) {
    try { return card.querySelector(':scope > .ib-removed-ph'); } catch (e) { return null; }
  }
  function hideCardAsRemoved(card, why) {
    if (!card || removedPh(card)) return false;
    /*why='dislike' 时占位卡走「不感兴趣 / 减少推荐」独立文案与标记，
       不再复用专注模式（屏蔽名单 / 分区）的「已收起 · 保持专注」。 */
    const isDislike = why === 'dislike';
    try {
      card.classList.add('ib-removed');
      const kids = Array.prototype.slice.call(card.children);
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        if (k.classList && k.classList.contains('ib-removed-ph')) continue;
        try {
          k.__bpePrevVis = k.style.visibility;
          k.__bpePrevOpacity = k.style.opacity;
          k.__bpePrevPE = k.style.pointerEvents;
          k.style.visibility = 'hidden'; k.style.opacity = '0'; k.style.pointerEvents = 'none';
        } catch (e) {}
      }
      const ph = document.createElement('div');
      ph.className = 'ib-removed-ph ib-hide-ph' + (isDislike ? ' ib-dislike-ph' : '');
      if (isDislike) { try { ph.setAttribute('data-ib-ph-why', 'dislike'); } catch (e) {} }
      try { ph.style.setProperty('--ib-focus-img', 'url("' + focusImg() + '")'); } catch (e) {}
      const ttl = document.createElement('div');
      ttl.className = 'ib-removed-title';
      ttl.textContent = isDislike ? dislikeText('ph') : focusText();
      const undo = document.createElement('button');
      undo.type = 'button'; undo.className = 'ib-removed-undo ib-ph-undo';
      undo.textContent = isDislike ? dislikeText('undo')
        : (function () { try { return t('focusUndo') || '撤销'; } catch (e) { return '撤销'; } })();
/* 禁止 emoji / 几何字符：用内嵌 SVG 还原箭头 */
      const ico = iconSvg('undo');
      undo.appendChild(ico);
      undo.addEventListener('click', function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e2) {}
        restoreCard(card);
      }, false);
      ph.appendChild(ttl); ph.appendChild(undo);
      card.appendChild(ph);
      return true;
    } catch (e) { return false; }
  }
  function restoreCard(card) {
    if (!card) return false;
    const ph = removedPh(card);
    if (ph && ph.remove) { try { ph.remove(); } catch (e) {} }
    card.classList.remove('ib-removed');
    try {
      const kids = card.children;
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        try {
          if (k.__bpePrevVis !== undefined) k.style.visibility = k.__bpePrevVis;
          if (k.__bpePrevOpacity !== undefined) k.style.opacity = k.__bpePrevOpacity;
          if (k.__bpePrevPE !== undefined) k.style.pointerEvents = k.__bpePrevPE;
        } catch (e) {}
      }
    } catch (e) {}
    return true;
  }

  const DISLIKE_REASON_ID = 1;   /* 关于视频：内容不感兴趣 */
  const SILENT_DISLIKE = { calls: 0, uiHidden: 0, posted: 0, ok: 0,
    undone: 0, degraded: 0, last: null, requests: [] };
  
  function cardTrackId(card) {
    try {
/* 属性常常就挂在卡片自身，querySelector 查不到自身 */
      let v = card.getAttribute && (card.getAttribute('data-track-id') ||
                                    card.getAttribute('data-trackid') ||
                                    card.getAttribute('track-id'));
      if (v) return v;
      const el = card.querySelector('[data-track-id], [data-trackid], [track-id]');
      if (el) return el.getAttribute('data-track-id') || el.getAttribute('data-trackid') ||
                     el.getAttribute('track-id') || '';
      const m = String(card.innerHTML || '').match(/"track_id"\s*:\s*"([^"]+)"/);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  }
  function cardAid(card, info) {
    try {
/* 先读卡片自身的 data-aid / data-id，再找子节点，最后正则 */
      const own = card.getAttribute && (card.getAttribute('data-aid') ||
                                        card.getAttribute('data-avid') ||
                                        card.getAttribute('data-id'));
      if (/^\d+$/.test(String(own || ''))) return String(own);
      const el = card.querySelector('[data-aid], [data-avid], [data-id]');
      if (el) {
        const v = el.getAttribute('data-aid') || el.getAttribute('data-avid') || el.getAttribute('data-id');
        if (/^\d+$/.test(String(v || ''))) return String(v);
      }
      const m = String(card.innerHTML || '').match(/"aid"\s*:\s*(\d+)/);
      if (m) return m[1];
    } catch (e) {}
    return '';
  }
  function postDislike(aid, info, card) {
    const csrf = getCookie('bili_jct');
    const body = {
      app_id: 100, platform: 5, from_spmid: '', spmid: '333.1007.0.0',
      goto: 'av', id: aid, mid: info.mid || 0,
      track_id: cardTrackId(card), feedback_page: 1,
      reason_id: DISLIKE_REASON_ID, csrf: csrf
    };
    SILENT_DISLIKE.posted++;
    SILENT_DISLIKE.last = { at: Date.now(), aid: aid, reason_id: DISLIKE_REASON_ID, csrf: !!csrf };
    if (SILENT_DISLIKE.requests.length < 12) SILENT_DISLIKE.requests.push(body);
    return biliPostSmart('/x/web-interface/feedback/dislike', body)
      .then(function (r) {
        if (r && r.code === 0) SILENT_DISLIKE.ok++;
        else SILENT_DISLIKE.degraded++;
        SILENT_DISLIKE.last.code = r && r.code;
        SILENT_DISLIKE.last.msg = r && r.message;
        return r;
      })
      .catch(function (e) { SILENT_DISLIKE.degraded++; SILENT_DISLIKE.last.err = String(e); return null; });
  }
  function resolveAidThenPost(card, info) {
    let aid = cardAid(card, info);
    if (aid) return postDislike(aid, info, card);
    if (info.bvid) {
      return biliFetch('https://api.bilibili.com/x/web-interface/view?bvid=' + encodeURIComponent(info.bvid))
        .then(function (r) {
          const a = r && r.data && r.data.aid;
          return a ? postDislike(String(a), info, card) : null;
        })
        .catch(function () { SILENT_DISLIKE.degraded++; return null; });
    }
    SILENT_DISLIKE.degraded++;
    return Promise.resolve(null);
  }
/* 4.3.1.0 统一（源自 4.2.6.0）：优先让打包层 VideoCard 自己进入 removed 状态
   （模板渲染「视频已移除 / 还原」），这才是最原生的那层遮罩；没有 Vue 实例
   （如 B 站原生侧栏卡）才落到脚本独立遮罩，且走 dislike 专用外观/文案，
   绝不显示「保持专注」。 */
 function ibTryNativeRemoved(card) {
   try {
     var nodes = [card], up = card, g0 = 0;
     while (up && g0++ < 6) { nodes.push(up); up = up.parentElement; }
     nodes = nodes.concat(Array.prototype.slice.call(card.querySelectorAll('*')).slice(0, 60));
     for (var i = 0; i < nodes.length; i++) {
       var inst = nodes[i] && nodes[i].__vueParentComponent, g = 0;
       while (inst && g++ < 10) {
         var st = inst.setupState;
         if (st) {
           if (typeof st.handleRemoved === 'function') { st.handleRemoved(); return true; }
           var r = st.removed;
           if (r && typeof r === 'object' && 'value' in r) { r.value = true; return true; }
         }
         inst = inst.parent;
       }
     }
   } catch (e) {}
   return false;
 }
   function silentDislike(card, btn) {
    /* 4.3.1.0 统一：× 只做「向 B 站申报不感兴趣以减少推荐」，不写 CFG.blockedUps，
       也不复用专注模式占位文案。＋ / 专注模式屏蔽逻辑一行都不碰。
       UI 优先用打包层原生 removed；失败才落脚本独立遮罩（dislike 专用外观）。 */
    SILENT_DISLIKE.calls++;
    var native = false;
    try { native = ibTryNativeRemoved(card); } catch (e) {}
    if (!native && hideCardAsRemoved(card, 'dislike')) SILENT_DISLIKE.uiHidden++;
    try { toast(dislikeText('toast')); } catch (e) {}
    const info = cardInfo(card);
    try {
      resolveAidThenPost(card, info);
      SILENT_DISLIKE.last = Object.assign({}, SILENT_DISLIKE.last || {},
        { at: Date.now(), via: native ? 'native-removed' : 'standalone-ph',
          officialApi: '/x/web-interface/feedback/dislike' });
    } catch (e) { SILENT_DISLIKE.degraded++; }
    try { LOG('SilentDislike', JSON.stringify(SILENT_DISLIKE.last)); } catch (e) {}
  }
  function onNativeXClickCapture(e) {
    if (e && e.__bpeXHandled) return;
    const b = pathFind(e, '.ib-native-x');
    if (!b) return;
    if (e) e.__bpeXHandled = true;
    const card = (function () {
      try {
        const path = (e.composedPath && e.composedPath()) || [];
        for (let i = 0; i < path.length; i++) {
          const n = path[i];
          if (n && n.closest) { const c = n.closest(CARD_SEL); if (c) return c; }
        }
      } catch (err) {}
      try { return (b.closest && b.closest(CARD_SEL)) || b.parentElement; } catch (err) { return b.parentElement; }
    })();
    const injected = b.classList.contains(INJECTED_X_CLS);
    if (injected) {
      try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
      try { silentDislike(card, b); } catch (err) { try { runIbDislike(card, b); } catch (e2) {} }
    } else {
      SILENT_DISLIKE.calls++;
      try {
        const info = cardInfo(card);
        resolveAidThenPost(card, info);
        SILENT_DISLIKE.last = Object.assign({}, SILENT_DISLIKE.last || {},
          { at: Date.now(), via: 'native-x', reason_id: DISLIKE_REASON_ID });
        LOG('SilentDislike', 'ib 原生 × 放行 UI + 补站点层申报');
      } catch (err) { SILENT_DISLIKE.degraded++; }
    }
  }

  function runIbDislike(card, btn) {
    NATIVE_X_STATE.clicks++;
    NATIVE_X_STATE.last = { at: Date.now(), menuHit: false, enter: false, reported: false };
    try { dispatchNativeContextMenu(card, btn); } catch (e) {}
    setTimeout(function () {
      const item = ibDislikeMenuItem();
      if (!item) {
        NATIVE_X_STATE.degraded++;
        return;   
      }
      try { item.click(); NATIVE_X_STATE.menuHit++; NATIVE_X_STATE.last.menuHit = true; } catch (e) {}
      setTimeout(function () {
        try {
          const ev = new KeyboardEvent('keydown',
            { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
          try { ev.__bpeDislikeEnter = true; } catch (e2) {}
          document.dispatchEvent(ev);
          NATIVE_X_STATE.dialogEnter++;
          NATIVE_X_STATE.last.enter = true;
        } catch (e) {}
        setTimeout(function () {
          const ok = ibDislikeReported();
          NATIVE_X_STATE.last.reported = ok;
          if (ok) NATIVE_X_STATE.reported++;
          LOG('Dislike', '× 申报 ' + (ok ? '已发出' : '未捕获到请求（可能仍在队）'));
        }, 280);
      }, 120);
    }, 90);
  }
  function injectNativeX(card) {
    let b = null;
    try { b = card.querySelector(':scope > .' + INJECTED_X_CLS); } catch (e) {}
    if (b) {
      try {
        const tip = nativeXTooltip();
        if (b.title !== tip) { b.title = tip; b.setAttribute('aria-label', tip); }
      } catch (e) {}
      return b;
    }
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'ib-native-x ' + INJECTED_X_CLS;
    setBtnIcon(b, 'close');                       /* 完整叉号 SVG */
    b.title = nativeXTooltip();
    try { b.setAttribute('aria-label', b.title); } catch (e) {}
/* 红圈位 inline 双重保障，理由同 ＋ */
    const sideX = isSideCard(card);
    b.style.cssText =
      'position:absolute;margin:0;border:0;background:transparent;' +
      /*side 三键竖排左列：× 在第一档，＋ 第二档，⋮ 第三档。 */
      (sideX ? 'left:1px;top:8px;' : 'right:10px;bottom:28px;left:auto;top:auto;') +
      'display:flex;align-items:center;justify-content:center;' +
      'box-sizing:border-box;border-radius:50%;width:26px;height:26px;' +
      'z-index:40;opacity:.9;cursor:pointer;pointer-events:auto;' +
      '-webkit-tap-highlight-color:transparent;';
    card.appendChild(b);
    
    return b;
  }
  /*大菜单统一治理：
     (a) 拦截遗留的「自定义菜单」入口 → 跳到我们真实存在的「更多菜单」设置页；
     (b) 把 .context-menu-container 锚定到三点右下角（JS 算位置，CSS 做动画）；
     (c) 不再自建任何菜单，4.3.0.1 的兜底小菜单已整条删除。 */
  var IB_CUST_MENU_LABELS = ['自定义菜单','自訂菜單','自定義菜單','Customize menu','Customize Menu',
    'メニューをカスタマイズ','메뉴 사용자 지정','Personalizar menú','ปรับแต่งเมนู',
    'Tùy chỉnh menu','Sesuaikan menu','Настроить меню'];
  function ibCardCfg(k, dflt) {
    try {
      var C = window.__IB_CARD_MENU_CFG__;
      if (C && C.get) { var v = C.get(k); if (v !== undefined && v !== null) return !!v; }
    } catch (e) {}
    return dflt;
  }
  function ibSyncCardMenuFlags() {
    try {
      document.documentElement.classList.toggle('ib-hide-more-proxy', !ibCardCfg('moreMenuShowMoreBtn', true));
    } catch (e) {}
  }
  try { ibSyncCardMenuFlags(); } catch (e) {}

  function ibAnchorMoreMenu(btn, menu) {
    try {
      var anchorOn = ibCardCfg('moreMenuAnchor', true);
      var animOn = ibCardCfg('moreMenuAnim', true);
      var hideCustom = ibCardCfg('moreMenuHideCustom', false);
      if (hideCustom) {
        Array.prototype.forEach.call(menu.querySelectorAll('[role="menuitem"]'), function (it) {
          try {
            var tx = String(it.textContent || '').trim();
            if (IB_CUST_MENU_LABELS.indexOf(tx) >= 0)
              it.style.setProperty('display', 'none', 'important');
          } catch (e) {}
        });
      }
      if (!anchorOn && !animOn) return;
      if (anchorOn) {
        var r = btn.getBoundingClientRect(), m = menu.getBoundingClientRect();
        var vw = window.innerWidth, vh = window.innerHeight;
        var w = m.width || parseFloat(menu.style.width) || 240;
        var h = m.height || 480;
        if (w > 0 && h > 0) {
          var left = Math.max(8, Math.min(r.right - w, vw - w - 8));
          var top = Math.max(8, Math.min(r.bottom - h, vh - h - 8));
          menu.style.setProperty('left', left + 'px', 'important');
          menu.style.setProperty('top', top + 'px', 'important');
          menu.style.setProperty('bottom', 'auto', 'important');
          menu.style.setProperty('right', 'auto', 'important');
          menu.classList.remove('context-menu-container--up');
        }
      }
      if (animOn) menu.classList.add('ib-more-anchored');
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('card.anchor', e); }
  }

  function ibWatchMoreMenu(btn) {
    if (!btn) return;
    var tries = 0;
    (function tick() {
      tries++;
      var menu = null;
      try { menu = document.querySelector('.context-menu-container'); } catch (e) {}
      if (menu && menu.getBoundingClientRect().height > 20) {
        ibAnchorMoreMenu(btn, menu);
        /* Vue 重绘会回写 inline style；监听到就重新施加，带防自激标记。 */
        if (!menu.__ibAnchorObs) {
          menu.__ibAnchorObs = true;
          try {
            var busy = false;
            new MutationObserver(function () {
              if (busy) return;
              busy = true;
              try { ibAnchorMoreMenu(btn, menu); } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('card.anchorObserver', e); }
              setTimeout(function () { busy = false; }, 0);
            }).observe(menu, { attributes: true, attributeFilter: ['style', 'class'] });
          } catch (e) {}
        }
        return;
      }
      if (tries < 24) requestAnimationFrame(tick);
      else if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('card.moreMenu');
    })();
  }

  /* 捕获阶段拦「自定义菜单」：不再让打包层 openSettings 跳到被我们隐藏的空页。 */
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[role="menuitem"]') : null;
    if (!b) return;
    var tx = '';
    try { tx = String(b.textContent || '').trim(); } catch (e) {}
    if (IB_CUST_MENU_LABELS.indexOf(tx) < 0) return;
    try { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); } catch (e) {}
    /* 让 Vue 的 outside-close 自己收起菜单 */
    setTimeout(function () {
      try {
        document.body.dispatchEvent(new PointerEvent('pointerdown', {
          bubbles: true, pointerType: 'mouse', isPrimary: true }));
      } catch (e) {}
    }, 0);
    try {
      if (window.__IB_OPEN_SETTINGS_AT__) window.__IB_OPEN_SETTINGS_AT__('pages', 'pg_cardmenu');
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('card.customMenuRoute', e); }
  }, true);

  function placeNativeX(card) {
    let els = [];
    try { els = Array.prototype.slice.call(card.querySelectorAll(NATIVE_X_SEL)); } catch (e) {}
    try {
      Array.prototype.forEach.call(card.querySelectorAll('button, [role="button"], i, span'), el => {
        if (els.indexOf(el) >= 0) return;
        if (el.classList.contains('ib-native-x') || el.classList.contains('ib-blk')) return;
        const txt = (el.textContent || '').trim();
        if (txt !== '×' && txt !== '✕' && txt !== '✖') return;
        const meta = String(el.className || '') + ' ' +
          String((el.getAttribute && (el.getAttribute('title') || el.getAttribute('aria-label'))) || '');
        if (!/(?:dislike|uninterested|not-interested|feed-card__close|不感兴趣)/i.test(meta)) return;
        const r0 = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (r0 && (r0.width > 48 || r0.height > 48)) return;
        els.push(el);
      });
    } catch (e) {}
    let found = 0;
    els.forEach(el => {
      if (el === card || el.classList.contains('ib-blk') || el.classList.contains(INJECTED_X_CLS)) return;
      if (/^(MAIN|SECTION|ARTICLE|HEADER|FOOTER)$/.test(String(el.tagName))) return;
      try {
        const r = el.getBoundingClientRect && el.getBoundingClientRect();
        if (r && r.width > 64 && r.height > 64) return;
      } catch (e) {}
      found++;
      if (!el.classList.contains('ib-native-x')) el.classList.add('ib-native-x');
      if (el.hasAttribute('data-ib-native-x')) el.removeAttribute('data-ib-native-x');
/* 原生关闭按钮按背景亮度反色。 */
      
    });
/* 首页缺少关闭按钮时补一枚。 */
    if (!found) injectNativeX(card);
    try { card.style.position = card.style.position || 'relative'; } catch (e) {}
    return found || 1;
  }
  function syncNativeXAll() {
    if (CFG.enabled === false) return;
    try {
      const cards = cardFind(CARD_SEL);   /**/
      /* 4.1.10.2 伽马计划 P2R5 · A 级：同上，syncNativeXAll 路径原本 160 之后完全不执行。 */
      let budget = cards.length;
      for (const card of cards) {
        if (budget-- <= 0) break;
        placeNativeX(card);
      }
    } catch (e) {}
  }
  function isSideCard(card) {
    /*首页/非播放页一律横排。SIDE_CARD_SEL 里的
       [class*="recommend-list"] / [class*="right-side"] 在首页也会命中。 */
    try {
      if (!/\/video\//.test(location.pathname)) return false;
      return !!(card.matches(SIDE_CARD_SEL) || card.closest(SIDE_CARD_SEL));
    } catch (e) { return false; }
  }
  function blockedThisCard(card, info) {
    try {
      const list = Array.isArray(CFG.blockedUps) ? CFG.blockedUps : [];
      for (let i = 0; i < list.length; i++) {
        const u = list[i] || {};
        if (info.mid && String(u.mid) === String(info.mid)) return true;
        if (!info.mid && info.bvid && u.bvid === info.bvid) return true;
      }
    } catch (e) {}
    return false;
  }
  /*第三键 ⋮：脚本自建，与 ＋/× 同为卡片直接子元素。
     首页的 .video-card__more-btn 是打包层 Vue 组件 VideoCardInfo 条件渲染的
     （紧跟标题 <a>，由 moreBtn prop 决定在不在），天生不在 UP 名行、且并非
     每张都有；给它写 right 永远拉不动。这里不碰 Vue 节点、不搬 DOM，
     自建代理节点，三键天然共享同一个包含块。
     4.2.4.10 · 菜单只走打包层原生 VideoCardContextMenu（大菜单、左侧带图标）。
     旧的「先派发 contextmenu 再降级」链会同时唤起 B 站纯文字小菜单，
     两个菜单抢同一个按钮，已整条物理删除，不留开关、不留兜底。 */
  const MORE_TIPS_42310 = {
    'zh-CN': '更多选项', 'zh-HK': '更多選項', 'zh-TW': '更多選項',
    'en': 'More options', 'ja': 'その他の操作', 'ko': '더 보기',
    'es': 'Más opciones', 'th': 'ตัวเลือกเพิ่มเติม', 'vi': 'Thêm tùy chọn',
    'id': 'Opsi lainnya', 'ru': 'Ещё'
  };
  function moreTip42310() {
    try { var a = window.__IB_UI_API__; var l = a && typeof a.lang === 'function' ? String(a.lang() || '') : '';
      if (!l) l = document.documentElement.getAttribute('data-ib-lang') || 'zh-CN';
      return MORE_TIPS_42310[l] || MORE_TIPS_42310['en']; } catch (e) { return 'More options'; }
  }
  function ensureMoreProxy(card) {
    if (!card || card.nodeType !== 1) return null;
    var b = null;
    try { b = card.querySelector(':scope > .ib-more-proxy'); } catch (e) {}
    if (b) return b;
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'ib-more-proxy';
    b.setAttribute('data-ib-btn', 'more');
    b.setAttribute('data-ib-icon', 'more');
    try { b.title = moreTip42310(); b.setAttribute('aria-label', b.title); } catch (e) {}
    /* 三点图标：三个圆点，用 SVG circle，不用 innerHTML 破坏任何 vnode。 */
    try {
      var NS = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
      [[12, 5], [12, 12], [12, 19]].forEach(function (p) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', '1.6');
        c.setAttribute('fill', 'currentColor'); svg.appendChild(c);
      });
      b.appendChild(svg);
    } catch (e) {}
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (t) {
      b.addEventListener(t, function (ev) { try { ev.stopPropagation(); } catch (e) {} }, true);
    });
    b.addEventListener('click', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      /*⋮ 唯一动作：打开打包层原生 VideoCardContextMenu 大菜单。
         不再派发 contextmenu —— 那个纯文字小菜单正是由它唤起的；
         也不自建任何菜单、不做 toast 兜底。 */
      var native = null;
      try {
        native = card.querySelector('.video-card__more-btn, [data-layout-edit-target="video-card-more"]');
      } catch (e) {}
      if (native && native !== b) {
        /*不冒泡合成 click：旧 native.click() 冒泡到卡片触发按压态（整卡闪一下）；
           转发前临时恢复被隐藏的 opacity/pointer-events，避免菜单定位飞走；
           320ms 后仍无可见菜单 → 自建兜底菜单，保证「按了看得到」。 */
        var restore = [];
        try {
          ['opacity', 'pointer-events', 'visibility'].forEach(function (p) {
            try {
              var old = native.style.getPropertyValue(p), pr = native.style.getPropertyPriority(p);
              restore.push([p, old, pr]);
              native.style.setProperty(p, p === 'opacity' ? '1' : (p === 'visibility' ? 'visible' : 'auto'), 'important');
            } catch (e) {}
          });
        } catch (e) {}
        try {
          native.dispatchEvent(new MouseEvent('click', { bubbles: false, cancelable: true, view: window }));
        } catch (e) { try { native.click(); } catch (e2) {} }
        try { ibWatchMoreMenu(b); } catch (e) {}
        setTimeout(function () {
          restore.forEach(function (r) {
            try { if (r[1]) native.style.setProperty(r[0], r[1], r[2]); else native.style.removeProperty(r[0]); } catch (e) {}
          });
        }, 80);
        return;
      }
      /* 播放页「接下来播放」是 B 站原生 DOM，没有打包层 Vue ⋮：
         转发给卡片自带的原生 more 按钮（不是右键菜单、不是自建菜单）。 */
      try {
        var own = card.querySelector('button[class*="more"], [class*="more-btn"], ' +
          '[aria-label*="更多"], [title*="更多"]');
        if (own && own !== b && own.getAttribute && own.getAttribute('data-ib-btn') !== 'more') {
          try { own.click(); } catch (e) {}
        }
      } catch (e) {}
    });
    try { card.appendChild(b); } catch (e) { return null; }
    return b;
  }
  function addBlockButton(card) {
    if (card.querySelector(':scope > .ib-blk')) return;
    const info = cardInfo(card);
    const b = document.createElement('button');
    b.className = 'ib-blk ' + (isSideCard(card) ? 'ib-blk--side' : 'ib-blk--feed');
    b.type = 'button';
    setBtnIcon(b, blockedThisCard(card, info) ? 'minus' : 'plus');
    b.title = b.getAttribute('data-ib-icon') === 'minus'
      ? t('focusBlockRemove') : t('focusBlockAdd');
    b.setAttribute('data-ib-mid', info.mid || '');
    b.setAttribute('data-ib-name', info.author || '');
    const side = isSideCard(card);
    /*这是脚本自己的「屏蔽 UP」按钮，没有原生对应物，
       但皮肤必须跟着设置走：毛玻璃开关 / 透明度 / 模糊强度 / 主题色
       改的是 --ib-* 变量，写死 rgba 或 blur() 就会脱节。 */
    b.style.cssText =
      'position:absolute;margin:0;border:0;' +
      'background:var(--ib-fill-2, transparent);' +
      'color:var(--ib-text-1, inherit);' +
      'backdrop-filter:var(--ib-filter-glass-1, none);' +
      '-webkit-backdrop-filter:var(--ib-filter-glass-1, none);' +
      /*side 时 ＋ 落在左列第二档；首页仍保持原右下横排。 */
      (side ? 'left:1px;top:32px;'
            : 'right:calc(var(--ib-i, 10px) + 36px);bottom:var(--ib-i, 10px);left:auto;top:auto;') +
      'display:inline-flex;align-items:center;justify-content:center;' +
      'box-sizing:border-box;border-radius:var(--ib-radius-full, 9999px);' +
      'width:var(--ib-control-height, 26px);height:var(--ib-control-height, 26px);' +
      'z-index:auto;cursor:pointer;pointer-events:auto;' +
      '-webkit-tap-highlight-color:transparent;';
    card.appendChild(b);
    
    try { card.style.position = card.style.position || 'relative'; } catch (e) {}
  }
  function pathFind(e, sel) {
    try {
      const path = (e.composedPath && e.composedPath()) || [];
      for (let i = 0; i < path.length; i++) {
        const n = path[i];
        if (n && n.closest) { const x = n.closest(sel); if (x) return x; }
      }
    } catch (err) {}
    try { return (e.target && e.target.closest) ? e.target.closest(sel) : null; }
    catch (err) { return null; }
  }
  function onBlockClickCapture(e) {
    if (e && e.__bpeBlockHandled) return;
    const b = pathFind(e, '.ib-blk');
    if (!b) return;
    if (e) e.__bpeBlockHandled = true;
    try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
    const card = (function () {
      try {
        const path = (e.composedPath && e.composedPath()) || [];
        for (let i = 0; i < path.length; i++) {
          const n = path[i];
          if (n && n.closest) { const c = n.closest(CARD_SEL); if (c) return c; }
        }
      } catch (err) {}
      try { return (b.closest && b.closest(CARD_SEL)) || b.parentElement; } catch (err) { return b.parentElement; }
    })();
/* 减号（已在名单）再点一次 = 取消屏蔽；加号点完变完整减号 */
    const info0 = cardInfo(card);
    if (blockedThisCard(card, info0)) {
      try {
        const list = (Array.isArray(CFG.blockedUps) ? CFG.blockedUps : []).filter(function (u) {
          if (info0.mid && String(u.mid) === String(info0.mid)) return false;
          if (!info0.mid && info0.bvid && u.bvid === info0.bvid) return false;
          return true;
        });
        CFG.blockedUps = list; save(); applyCfg();
        setBtnIcon(b, 'plus'); b.title = t('focusBlockAdd');
        toast(t('focusBlockRemovedToast'));
        try { scanCards(); } catch (e2) {}
      } catch (e2) {}
    } else {
      const ok = addUpFromCard(card);
      if (ok) { setBtnIcon(b, 'minus'); b.title = t('focusBlockRemove'); }
    }
  }
  function addUpFromCard(card) {
    if (!card) return false;
    const info = cardInfo(card);
    const mid = info.mid || '';
    const name = info.author || (info.title ? info.title.slice(0, 14) : (info.bvid || '该视频'));
    const label = info.author ? ('「' + info.author + '」') : ('该视频 ' + (info.bvid || ''));
    const bvid = info.bvid || '';
    if ((mid && CFG.blockedUps.some(u => String(u.mid) === String(mid))) ||
        (!mid && bvid && CFG.blockedUps.some(u => u.bvid === bvid)) ||
        (!mid && !bvid && CFG.blockedUps.some(u => u.name === name))) { toast(t('focusAlreadyBlocked')); return false; }
    CFG.blockedUps.push({ mid: mid, name: name, bvid: bvid });
    save(); applyCfg();
    try { scanCards(); } catch (e) {}   /* 是否真的隐藏由 learnMode 决定 */
    toast(CFG.learnMode
      ? ('已屏蔽 ' + label + ' · 可在「页面 → 屏蔽 UP 主」移除')
      : ('已把 ' + label + ' 加入名单 · 开启专注模式后才屏蔽'));
/* 设置窗口若开着，名单即时刷新，不用退出再进来 */
    try { if (typeof window.__IB_REFRESH_SETTINGS__ === 'function') window.__IB_REFRESH_SETTINGS__(); } catch (e) {}
    return true;
  }
  const SEARCH_BIND = { p: 0, ticks: 0, heroFound: 0, topFound: 0,
    blocked: 0, last: null, enabled: true,
    focusThreshold: 0.5 };   
  function searchBindRoots() {
    const out = [document];
    try {
      const bw = document.getElementById('ib');
      if (bw && bw.shadowRoot && out.indexOf(bw.shadowRoot) < 0) {
        out.push(bw.shadowRoot);
        bw.shadowRoot.querySelectorAll('*').forEach(function (el) {
          if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
        });
      }
    } catch (e) {}
    return out;
  }
  function findAll(sel) {
    const out = [];
    searchBindRoots().forEach(function (r) {
      try { out.push.apply(out, r.querySelectorAll(sel)); } catch (e) {}
    });
    return out;
  }
  function findTopSearch() {
    const list = findAll('[data-top-bar-search], [data-top-bar-search-content]');
    const out = [];
    for (let i = 0; i < list.length; i++) {
      let r = null; try { r = list[i].getBoundingClientRect(); } catch (e) {}
      if (r && r.width > 120 && r.height > 10) out.push(list[i]);
    }
    return out;
  }
  function findHeroSearch(tops) {
    const cands = findAll('.search-bar, .search-input-container, input[type="search"], ' +
      '[class*="search-input"], [class*="search-bar"]');
    const vw = window.innerWidth || 1200, vh = window.innerHeight || 900;
    let best = null;
    for (let i = 0; i < cands.length; i++) {
      const el = cands[i];
      if (tops && tops.some(function (t) { return t === el || t.contains(el); })) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 180 || r.height < 20) continue;
      if (r.bottom < 0 || r.top > vh) continue;
/* 搜索页模式那个框：在页面上半部、宽度占屏 25% 以上 */
      if (r.width < vw * 0.22) continue;
      if (!best || r.top < best.getBoundingClientRect().top) best = el;
    }
    return best;
  }
  function heroRangeOf(hero) {
    let el = hero;
    for (let i = 0; i < 6 && el && el.parentElement; i++) {
      const r = el.getBoundingClientRect();
      if (r.height >= 180 && r.width >= (window.innerWidth || 1200) * 0.35) return el;
      el = el.parentElement;
    }
    return hero;
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function searchBindSync() {
    if (!SEARCH_BIND.enabled) return SEARCH_BIND;
    SEARCH_BIND.ticks++;
    let tops = [], hero = null, range = null, p = 0;
    try {
      tops = findTopSearch();
      hero = findHeroSearch(tops);
      if (tops.length) SEARCH_BIND.topFound++;
      if (hero) SEARCH_BIND.heroFound++;
      const vh = window.innerHeight || 900;
      const topH = Math.max(56, Math.min(120,
        parseFloat(getComputedStyle(document.documentElement)
          .getPropertyValue('--ib-top-bar-height')) || 64));
      if (tops.length && hero) {
        const hr = hero.getBoundingClientRect();
        const rr = heroRangeOf(hero).getBoundingClientRect();
        range = heroRangeOf(hero);
/* 齿轮：hero 的 bottom 从 start 降到 end，progress 0→1。
           end 取负值（完全滑出后再走 60px 才咬合到底），让渐入更平顺。 */
        const start = Math.min(vh * 0.62, Math.max(topH + 110, rr.height * 0.6));
        const end = -60;
        p = clamp01((start - hr.bottom) / Math.max(1, start - end));
/* 互斥硬约束：hero 搜索框仍完整在屏内 → 顶部栏必须 0 */
        if (hr.top >= topH && hr.bottom <= vh && hr.bottom > topH + 8) {
          if (p > 0) SEARCH_BIND.blocked++;
          p = 0;
        }
/* range 还整体在视口内（未开始滑出）也不许出 */
        if (rr.top < vh && rr.bottom > vh * 0.92 && hr.bottom > topH + 8) p = 0;
      } else if (tops.length) {
        p = 1;   /* 没有搜索页模式时，顶部栏正常显示 */
      }
      tops.forEach(function (top) {
        const h = Math.max(24, (top.getBoundingClientRect().height || 0) || 46);
        const s = top.style;
        s.setProperty('opacity', String(+p.toFixed(3)), 'important');
        s.setProperty('transform', 'translateY(' + (-(1 - p) * h).toFixed(1) + 'px)', 'important');
        s.setProperty('visibility', p > 0.01 ? 'visible' : 'hidden', 'important');
        s.setProperty('pointer-events', p > 0.6 ? 'auto' : 'none', 'important');
        s.setProperty('transition', 'none', 'important');
      });
      SEARCH_BIND.p = +p.toFixed(3);
      SEARCH_BIND.last = { p: SEARCH_BIND.p,
        heroBottom: hero ? Math.round(hero.getBoundingClientRect().bottom) : null,
        topFound: tops.length, heroFound: !!hero, bound: tops.length };
    } catch (e) { SEARCH_BIND.last = { err: String(e) }; }
    return SEARCH_BIND;
  }
  try {
    window.__IB_SEARCH_BIND__ = SEARCH_BIND;
    window.__IB_SEARCH_BIND_SYNC__ = searchBindSync;
    let raf = 0;
    const onScroll = function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; searchBindSync(); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
  } catch (e) {}
  setTimeout(searchBindSync, 700);

  document.addEventListener('click', onBlockClickCapture, true);
  document.addEventListener('click', onNativeXClickCapture, true);   /**/
  let barTimer = null;
  function scheduleBar() { if (barTimer) return; barTimer = setTimeout(() => { barTimer = null; updateBar(); }, 120); }
  function applyBarPos() {
    const bar = $('.ib-filterbar', sr); if (!bar) return;
    if (CORE.barPos && typeof CORE.barPos.x === 'number') {
      bar.style.left = CORE.barPos.x + 'px';
      bar.style.top = CORE.barPos.y + 'px';
      bar.style.right = 'auto'; bar.style.bottom = 'auto';
    } else {
      bar.style.left = ''; bar.style.top = ''; bar.style.right = ''; bar.style.bottom = '';
    }
    setTimeout(() => avoidSearchBox(bar), 60);
  }
  function avoidSearchBox(bar) {
    if (!CFG.barAvoidSearch || !bar || bar.hidden) return;
    const s = firstMatch(['#nav-searchform', '.bili-header__search', '.nav-search',
      '.center-search-container', '[class*="nav-search"]', '[class*="header-search"]']);
    if (!s || !s.getBoundingClientRect) return;
    const a = s.getBoundingClientRect(), b = bar.getBoundingClientRect ? bar.getBoundingClientRect() : null;
    if (!a.width || !a.height || !b || !b.width) return;
    const overlap = !(b.right < a.left || b.left > a.right || b.bottom < a.top || b.top > a.bottom);
    if (overlap) {
      bar.style.top = Math.max(6, window.innerHeight - (b.height || 44) - 18) + 'px';
      bar.style.bottom = 'auto';
      LOG('Bar', '已自动避开顶部搜索框');
    }
  }
  function updateBar() {
    try {
      const pb = $('.ib-pip-btn', sr);
      if (pb) {
        const v = findVideo && findVideo();
        const show = !!(CFG.enabled !== false && CFG.bgPlay !== false &&
          CFG.bgPipButton !== false && v && v.readyState >= 2 && !v.ended);
        pb.style.display = show ? 'block' : 'none';
        if (show) pb.title = BgPlay.isPip(v) ? '已在画中画 · 点按退出' : '建立画中画小窗（切走后继续播放）';
      }
    } catch (_) {}
    const bar = $('.ib-filterbar', sr); if (!bar) return;
    bar.hidden = !CFG.learnMode;
    if (!CFG.learnMode) return;
    bar.classList.toggle('min', !!CFG.barMinimized);
    if (CFG.barMinimized) {
      bar.innerHTML = '<button class="ib-bar-restore" data-act="barmax" title="展开">展开</button>';
    } else {
      bar.innerHTML = '<span class="ib-bar-handle" data-drag="1" title="按住拖动，避开搜索框"></span>' +
        '<span><b>专注模式</b> · 已隐藏 <b>' + CORE.hiddenCount + '</b> 项</span>' +
        '<button data-act="peek">临时显示</button>' +
        '<button data-act="cmd:learn">关闭</button>' +
        '<button data-act="barmin" title="收起">—</button>' +
        '<button data-act="panel">设置</button>';
    }
    applyBarPos();
  }
  function setupBarDrag() {
    const bar = $('.ib-filterbar', sr); if (!bar) return;
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    bar.addEventListener('pointerdown', e => {
      const handle = e.target && e.target.closest ? e.target.closest('[data-drag]') : null;
      if (!handle || CFG.barMinimized) return;
      e.preventDefault(); e.stopPropagation();
      const r = bar.getBoundingClientRect ? bar.getBoundingClientRect() : { left: 14, top: 400 };
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      bar.classList.add('dragging');
      try { if (bar.setPointerCapture && e.pointerId != null) bar.setPointerCapture(e.pointerId); } catch (_) {}
    });
    bar.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      const w = bar.offsetWidth || 300, hgt = bar.offsetHeight || 44;
      const x = Math.max(6, Math.min(window.innerWidth - w - 6, ox + dx));
      const y = Math.max(6, Math.min(window.innerHeight - hgt - 6, oy + dy));
      bar.style.left = x + 'px'; bar.style.top = y + 'px';
      bar.style.right = 'auto'; bar.style.bottom = 'auto';
      CORE.barPos = { x: x, y: y };
    });
    const end = () => {
      if (!dragging) return;
      dragging = false; bar.classList.remove('dragging');
      if (moved && CORE.barPos) { Store.set('barPos', CORE.barPos); LOG('Bar', '位置已记住'); }
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }
  function setKbdState(on) {
    const el = $('.ib-kbdstate', sr); if (el) el.hidden = !on;
  }
  function updateKbdState() {
    const a = document.activeElement;
    setKbdState(!!(a && isEditable(a)));
  }
  function peekHidden() {
    const list = deepFind('.ib-float-hide');
    list.forEach(c => c.classList.remove('ib-float-hide'));
    toast('临时显示 ' + list.length + ' 项，10 秒后恢复');
    setTimeout(() => list.forEach(c => { if (CFG.learnMode && c.getAttribute('data-ib-why')) c.classList.add('ib-float-hide'); }), 10000);
  }

/* ── 截帧（CORS 污染探针 + 系统分享优先） ── */
  Bus.register('capture', captureFrame);
  async function captureFrame() {
    const v = findVideo();
    if (!v || !v.videoWidth) { toast('没有可截取的画面'); return; }
    const scale = Math.min(1, (Number(CFG.captureMaxWidth) || 1920) / v.videoWidth);
    const w = Math.max(1, Math.round(v.videoWidth * scale));
    const h = Math.max(1, Math.round(v.videoHeight * scale));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    let ok = false, err = '';
    try { ctx.drawImage(v, 0, 0, w, h); ctx.getImageData(0, 0, 1, 1); ok = true; }
    catch (e) { err = e.message; }
    if (!ok) {
      try {
        const clone = document.createElement('video');
        clone.crossOrigin = 'anonymous'; clone.muted = true; clone.playsInline = true; clone.preload = 'auto';
        clone.src = v.currentSrc;
        await new Promise((res, rej) => {
          const to = setTimeout(() => rej(new Error('加载超时')), 4500);
          clone.addEventListener('loadeddata', () => { clearTimeout(to); res(); }, { once: true });
          clone.addEventListener('error', () => { clearTimeout(to); rej(new Error('视频源不允许跨域读取')); }, { once: true });
        });
        clone.currentTime = v.currentTime;
        await new Promise(r => setTimeout(r, 140));
        ctx.drawImage(clone, 0, 0, w, h); ctx.getImageData(0, 0, 1, 1); ok = true;
      } catch (e) { err = e.message; }
    }
    if (!ok) {
      toast('截帧失败：' + err + '。请改用 iPad 截屏组合键');
      LOG('Capture', '失败 ' + err); return;
    }
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    if (!blob) { toast('PNG 生成失败'); return; }
    CORE.previewBlob = blob;
    const url = URL.createObjectURL(blob);
    const box = $('.ib-preview', sr);
    box.hidden = false;
    const img = $('.ib-preview img', sr);
    img.src = url;
    LOG('Capture', w + '×' + h + ' PNG ' + Math.round(blob.size / 1024) + 'KB');
    toast('已截取当前帧 · 长按图片或点「保存到文件」');
  }
  async function saveCapture() {
    const blob = CORE.previewBlob; if (!blob) return toast('请先截帧');
    const name = 'Ibili_' + (currentBvid() || 'frame') + '_' + Date.now() + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (CAP.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Ibili 截帧' }); toast('已交给系统分享'); return; }
      catch (e) {  }
    }
    if (CAP.download) {
      try { GM_download({ url: URL.createObjectURL(blob), name: name }); toast('已创建下载任务'); return; } catch (e) {}
    }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      toast('已触发下载');
    } catch (e) { toast('请长按预览图片保存到相册'); }
  }

  function pagePlayInfo() {
    try {
      const pw = pageWindow();
      return pw.__playinfo__ || (pw.__INITIAL_STATE__ && pw.__INITIAL_STATE__.playinfo) || window.__playinfo__ || null;
    } catch (e) { return null; }
  }
  function mediaFromPlayInfo(p) {
    const out = [];
    const d = p && p.data;
    if (!d) return out;
    (d.durl || []).forEach((x, i) => out.push({
      kind: '合成 MP4（单文件）', label: '画质 ' + (d.quality || i) + ' · ' + (x.size ? (x.size / 1048576).toFixed(1) + 'MB' : '未知大小'),
      url: x.url || (x.backup_url || [])[0] || '', ext: 'mp4'
    }));
    if (d.dash) {
      (d.dash.video || []).forEach((x, i) => out.push({
        kind: 'DASH 视频（无音轨）', label: 'id ' + (x.id || i) + ' · ' + (x.width || '?') + '×' + (x.height || '?') + (x.codecs ? ' · ' + x.codecs : ''),
        url: x.baseUrl || x.base_url || '', ext: 'm4s'
      }));
      (d.dash.audio || []).forEach((x, i) => out.push({
        kind: 'DASH 音频', label: 'audio ' + (x.id || i), url: x.baseUrl || x.base_url || '', ext: 'm4s'
      }));
    }
    return out.filter(x => x.url);
  }
  async function refreshMedia() {
    let list = mediaFromPlayInfo(pagePlayInfo());
    if (!list.length && CFG.downloadEnabled) {
      const bvid = currentBvid();
      if (!bvid) { toast('请先打开一个视频播放页'); return; }
      toast('正在读取当前视频的播放地址…');
      try {
        const v = await biliFetch('https://api.bilibili.com/x/web-interface/view?bvid=' + encodeURIComponent(bvid));
        if (!v || v.code !== 0 || !v.data) throw new Error(v && v.message ? v.message : '视频信息不可访问');
        const cid = v.data.cid || (v.data.pages && v.data.pages[0] && v.data.pages[0].cid);
        CORE.mediaMeta = { bvid: bvid, cid: cid, title: v.data.title || '', tid: v.data.tid };
        const j = await biliFetch('https://api.bilibili.com/x/player/playurl?bvid=' + encodeURIComponent(bvid) + '&cid=' + cid + '&fnval=1&fnver=0&fourk=1&qn=64');
        if (!j || j.code !== 0 || !j.data) throw new Error(j && j.message ? j.message : '播放地址不可访问');
        list = mediaFromPlayInfo(j);
      } catch (e) {
        toast('读取失败：' + e.message + '（可先播放视频再回来点刷新）');
        LOG('Media', '失败 ' + e.message);
      }
    }
    CORE.media = list;
    render();
    if (list.length) toast('已列出 ' + list.length + ' 条可用直链');
  }
  function downloadAt(i) {
    const it = CORE.media[i]; if (!it || !it.url) return toast('直链不可用');
    const name = 'Ibili_' + (CORE.mediaMeta && CORE.mediaMeta.bvid ? CORE.mediaMeta.bvid : (currentBvid() || 'video')) + '_' + i + '.' + it.ext;
    if (CAP.download) {
      try {
        GM_download({ url: it.url, name: name, headers: { Referer: 'https://www.bilibili.com/' } });
        toast('已创建下载任务 · 在 Stay 下载管理器查看');
        LOG('Media', 'GM_download ' + name); return;
      } catch (e) { LOG('Media', 'GM_download 不可用：' + e.message); }
    }
    try {
      const a = document.createElement('a');
      a.href = it.url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      toast('已触发直链下载；若 403 请复制链接用带 Referer 的工具');
    } catch (e) { toast('请复制直链后自行下载'); }
  }

  const TAB_ALIAS = { play:'switches', keys:'switches', focus:'switches', media:'switches', help:'selfcheck' };
  let sr = null, host = null, toastTimer = null, recording = null;
  let activeTab = (function () {
    try {
      const v = Store.get('activeTab', 'home');
      if (['home','switches','selfcheck','log','donate'].indexOf(v) >= 0) return v;
      if (TAB_ALIAS[v]) return TAB_ALIAS[v];
      return 'home';
    } catch (e) { return 'home'; }
  })();
  function buildUI() {
    host = document.createElement('div');
    host.id = 'ib-root';
// z-index 只在 host 的层叠上下文里生效，会被 B 站播放器层整体盖住。
    host.style.cssText = 'position:fixed;inset:0;width:0;height:0;pointer-events:none;z-index:2147483647;';
    (document.body || document.documentElement).appendChild(host);
    (function guardIbiliHost() {
      const putBack = () => {
        try { if (!host.isConnected) (document.body || document.documentElement).appendChild(host); } catch (e) {}
      };
      [0, 80, 200, 500, 1000, 2000, 4000].forEach(ms => setTimeout(putBack, ms));
      try { setInterval(function () { if (document.hidden) return; putBack(); }, 10000); } catch (e) {}
    })();
    sr = host.attachShadow({ mode: 'open' });
    sr.innerHTML = '<style>' + UI_CSS +
      '.ib-fab,.ib-dock,.ib-mask,.ib-panel,.ib-ratepop,.ib-filterbar,' +
      '.ib-pip-btn,.ib-kbdstate{display:none!important}' +
      '</style>' +
      '<div class="ib-stage">' +
        '<div class="ib-float-toast" hidden></div>' +
        '<div class="ib-touch-hud center" hidden><div class="ib-th-main"></div><div class="ib-th-sub"></div><div class="ib-th-bar"><i></i></div></div>' +
        '<div class="ib-tv-level ib-tv-bright"><span class="ib-tv-emo ib-tv-ico-bright"></span><div class="ib-tv-track"><i></i></div><span class="ib-tv-pct">100%</span></div>' +
        '<div class="ib-tv-level ib-tv-vol"><span class="ib-tv-emo ib-tv-ico-vol"></span><div class="ib-tv-track"><i></i></div><span class="ib-tv-pct">0%</span></div>' +
        '<div class="ib-tv-rate"></div>' +
        '<button class="ib-rate-lock" data-act="cmd:touchUnlock" hidden></button>' +
        '<div class="ib-float-search ib-overlay" hidden>' +
          '<div class="ib-fs">' +
            '<div class="ib-fs-top">' +
              '<div class="ib-fs-inwrap"><span class="ib-fs-ic" data-ib-search-ic="1"></span>' +
                '<input class="ib-float-search-input ib-fs-input" type="search" placeholder="搜索视频、UP 主、番剧…" autocomplete="off" spellcheck="false">' +
                '<button class="ib-fs-clear" data-act="fsclear" title="清空">✕</button></div>' +
              '<button class="ib-fs-go" data-act="searchgo">搜索</button>' +
            '</div>' +
            '<div class="ib-fs-sub"><b>零跳转</b> · 结果直接列在这里，不打开任何 search / m 域名 · ↑↓ 选联想词 · Esc 关闭</div>' +
            '<div class="ib-fs-tabs"></div>' +
            '<div class="ib-fs-body"></div>' +
            '<div class="ib-fs-foot"><span><b>' + esc(CFG.shortcuts.floatSearch || 'Shift+S') + '</b> 浮层搜索 · <b>S</b> 原生搜索</span><span>点结果在新标签打开</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="ib-preview ib-overlay" hidden>' +
          '<div class="ib-searchbox"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2L9 4h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg><span>当前画面</span></h3>' +
          '<p>长按图片可存入相册，或保存到「文件」</p>' +
          '<img alt="视频当前帧"><div class="ib-actions">' +
          '<button class="ib-float-btn primary" data-act="savecap">保存到文件</button>' +
          '<button class="ib-float-btn ghost" data-act="closepreview">关闭</button></div></div>' +
        '</div>' +
        '<div class="ib-confirm ib-overlay" hidden>' +
          '<div class="ib-searchbox"><h3>确认操作</h3><p class="ib-confirm-text"></p>' +
          '<div class="ib-actions"><button class="ib-float-btn primary" data-act="confirmyes">确认</button>' +
          '<button class="ib-float-btn ghost" data-act="confirmno">取消</button></div></div>' +
        '</div>' +
      '</div>';
    let confirmCb = null;
    CORE.confirm = (text, cb) => { confirmCb = cb; $('.ib-confirm-text', sr).textContent = text; $('.ib-confirm', sr).hidden = false; };
    CORE.confirmResolve = yes => { $('.ib-confirm', sr).hidden = true; const cb = confirmCb; confirmCb = null; if (yes && cb) cb(); };
    bindUI();
    setupBarDrag();
    setupConsoleDrag();   
    syncDockKeys();       
  }
  function toast(msg) {
    if (CFG.uiToast === false) return;
    if (!sr) return;
    const t = $('.ib-float-toast', sr);
    try {
      const _L = document.documentElement.getAttribute('data-ib-lang') || 'zh-CN';
      const _S = (window.IB_TEXT_TOAST && (window.IB_TEXT_TOAST[_L] || window.IB_TEXT_TOAST.en)) || {};
      let _v = _S[msg];
      if (!_v) {
        const _P = (window.IB_TOAST_PREFIX && (window.IB_TOAST_PREFIX[_L] || window.IB_TOAST_PREFIX.en)) || {};
        const _ks = Object.keys(_P);
        for (let _i = 0; _i < _ks.length; _i++) {
          if (msg.indexOf(_ks[_i]) === 0) { _v = _P[_ks[_i]] + msg.slice(_ks[_i].length); break; }
        }
      }
      t.textContent = _v || msg;
    } catch (e) { t.textContent = msg; }
    t.hidden = false;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('show'); setTimeout(() => { t.hidden = true; }, 260); }, 2600);
  }
  function showConfirm(text, cb) { if (CORE.confirm) CORE.confirm(text, cb); else if (window.confirm(text)) cb(); }

  const TABS = [
    { id: 'home',      icon: '⌂',  label: '概览' },
    { id: 'switches',  icon: '⚙',  label: '功能开关' },
    { id: 'selfcheck', icon: '🩺', label: '自检' },
    { id: 'log',       icon: '🕘', label: '更新日志' },
    { id: 'donate',    icon: '♡',  label: '打赏' }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function detectConflicts() {
    const checks = [
      ['Ibili', () => !!document.querySelector('#ib-companion, [id*="ib-companion"], [class*="ib-companion"]') || !!pageWindow().__IB_COMPANION__],
      ['站点页面 / 页面环境', () => !!document.querySelector('[class*="ib"], #ib')],
      ['Bilib-Gate / 首页改版', () => !!document.querySelector('.bilib-gate-video-card, [class*="bilib-gate"]')],
      ['BilibiliSponsorBlock', () => !!document.querySelector('[class*="sponsorblock"], #bsb')]
    ];
    const out = [];
    checks.forEach(c => { try { if (c[1]()) out.push(c[0]); } catch (e) {} });
    return out;
  }

  function render() {
    try { if (window.__IB_RENDER_SETTINGS__) window.__IB_RENDER_SETTINGS__(); } catch (e) {}
  }
/* 页面未提供设置窗口时自行创建。 */
  function openPanel() {
/* 唯一入口：直接打开站点设置窗口里的 Ibili 分类 */
    if (window.__IB_OPEN_SETTINGS__) { try { window.__IB_OPEN_SETTINGS__(); return; } catch (e) {} }
  }
  function closePanel() { /*补齐关闭入口，点 × 与 Esc 共用 */
     try { const p = $('.ib-panel', sr); if (p) p.hidden = true; } catch (e) {}
     try { setKbdState(false); } catch (e) {}
   }
  function switchTab(id) {
    id = TAB_ALIAS[id] || id;                   
    if (!TABS.some(t => t.id === id)) return;   // 防拼错 / 旧值造成空白页
    activeTab = id;
    try { Store.set('activeTab', id); } catch (e) {}
    if ($('.ib-panel', sr) && $('.ib-panel', sr).hidden) openPanel();
    else render();                              // 已打开时只重绘内容，不重复收浮层
  }

  function bindUI() {
    sr.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
      if (!t) return;
      const act = t.dataset.act;
      if (act === 'cmd:dock' || (act.startsWith('cmd:') && t.classList.contains('ib-fab'))) {
        e.stopPropagation(); e.preventDefault();
        return Bus.exec('dock');
      }
// 点二级菜单里的命令后保持展开（不收起 dock），方便连点
      if (act.startsWith('cmd:')) { e.stopPropagation(); return Bus.exec(act.slice(4)); }
      if (act.startsWith('fssort:')) { e.stopPropagation(); CORE.floatSearch.sort = act.slice(7); fsRenderBody(); return; }
    if (act.startsWith('fstab:')) { e.stopPropagation(); return fsTab(act.slice(6)); }
      if (act.startsWith('fssug:')) { e.stopPropagation(); return fsPickSuggest(Number(act.slice(6))); }
      if (act.startsWith('fsopen:')) {
        e.stopPropagation();
        const seg = act.slice(7).split(':');
        return fsOpen(seg[0], seg.slice(1).join(':'));
      }
      if (act.startsWith('fshist:')) {
        e.stopPropagation();
        const w = fsHistory()[Number(act.slice(7))];
        if (w) doFloatSearch(w);
        return;
      }
      if (act.startsWith('fshot:')) {
        e.stopPropagation();
        const w = CORE.floatSearch.hot[Number(act.slice(6))];
        if (w) doFloatSearch(w);
        return;
      }
      if (act.startsWith('tab:')) return switchTab(act.slice(4));
      if (act.startsWith('rate:')) { const p = $('.ib-ratepop', sr); if (p) p.hidden = true; return Bus.exec('rate', Number(act.slice(5))); }
      if (act.startsWith('zone:')) {
        const tid = Number(act.slice(5));
        const i = CFG.blockedTids.indexOf(tid);
        if (i >= 0) CFG.blockedTids.splice(i, 1); else CFG.blockedTids.push(tid);
        save(); applyCfg(); render(); return;
      }
      if (act.startsWith('updel:')) { CFG.blockedUps.splice(Number(act.slice(6)), 1); save(); applyCfg(); render(); return; }
      if (act === 'logincheck') return Bus.exec('loginCheck');
      if (act.startsWith('dl:')) return downloadAt(Number(act.slice(3)));
      if (act.startsWith('copy:')) return copyText((CORE.media[Number(act.slice(5))] || {}).url || '');
      switch (act) {
        case 'close': closePanel(); break;
        case 'panel': openPanel(); break;
        case 'ratepop': showRatePop(t); break;
        case 'peek': peekHidden(); break;
        case 'rec': recording = t.dataset.key; toast('请按下想绑定的按键…'); break;
        case 'searchgo': doFloatSearch(); break;
        case 'searchclose': closeFloatSearch(); break;
        case 'fsclear': {
          const i = $('.ib-search-input', sr);
          if (i) { i.value = ''; fsSyncClear(); fsScheduleSuggest(''); try { i.focus(); } catch (_) {} }
          break;
        }
        case 'fshclear': fsClearHistory(); break;
        case 'barmin': CFG.barMinimized = true; save(); updateBar(); break;
        case 'barmax': CFG.barMinimized = false; save(); updateBar(); break;
        case 'barreset': CORE.barPos = null; Store.del('barPos'); CFG.barMinimized = false; save(); updateBar(); toast('专注条已回到左下角'); break;
        case 'savecap': saveCapture(); break;
        case 'closepreview': $('.ib-preview', sr).hidden = true; break;
        case 'confirmyes': CORE.confirmResolve(true); break;
        case 'confirmno': CORE.confirmResolve(false); break;
        case 'mediarefresh': refreshMedia(); break;
        case 'copycmd': copyText('ffmpeg -i video.m4s -i audio.m4s -c copy output.mp4'); break;
        case 'upadd': {
          const mid = ($('#ib-upmid', sr) || {}).value ? $('#ib-upmid', sr).value.trim() : '';
          const name = ($('#ib-upname', sr) || {}).value ? $('#ib-upname', sr).value.trim() : '';
          if (!mid && !name) return toast('请至少填 mid 或昵称');
          CFG.blockedUps.push({ mid: mid, name: name || ('mid ' + mid) });
          save(); applyCfg(); render(); toast('已加入名单'); break;
        }
        case 'diag': {
          const diag = { version: CORE.version, ua: navigator.userAgent, href: location.href.split('?')[0],
            caps: CAP, conflicts: detectConflicts(), video: curVideo ? (curVideo.videoWidth + 'x' + curVideo.videoHeight) : null,
            hidden: CORE.hiddenCount, zoneCache: Object.keys(zoneCache).length, cfg: CFG, logs: CORE.logs.slice(-30) };
          copyText(JSON.stringify(diag, null, 2)); break;
        }
        case 'reset':
          if (typeof window.__IB_BASELINE_APPLY__ === 'function') {
            window.__IB_BASELINE_APPLY__();
          } else {
            CFG = JSON.parse(JSON.stringify(DEFAULTS)); zoneCache = {}; CORE.barPos = null;
            Store.del('zoneCache'); Store.del('barPos'); save(); applyCfg(); updateBar(); render();
          }
          try { toast(window.__IB_UI_API__.t('ui_reset_ok')); }
          catch (e) { toast('已还原 Ibili 默认设定'); }
          break;
        case 'closestyle': {
          const s = document.getElementById('ib-page-css');
          if (s) { s.disabled = !s.disabled; toast(s.disabled ? '已临时移除注入样式' : '已恢复注入样式'); }
          break;
        }
      }
    });
    sr.addEventListener('input', e => {
      const t = e.target;
      if (t && t.classList && t.classList.contains('ib-search-input')) {
        fsSyncClear();
        fsScheduleSuggest(t.value || '');
      }
    }, true);
    sr.addEventListener('change', e => {
      const t = e.target;
      if (!t.dataset) return;
      if (t.dataset.cfg) {
        const k = t.dataset.cfg;
        CFG[k] = t.type === 'checkbox' ? t.checked : (t.type === 'number' ? Number(t.value) : t.value);
        if (k === 'preferredVolume') CFG[k] = Math.min(1, Math.max(0, CFG[k] || 0));
        if (k === 'holdThresholdMs') CFG[k] = Math.min(1200, Math.max(120, Number(CFG[k]) || 340));
        if (k === 'touchHoldMs') CFG[k] = Math.min(1200, Math.max(120, Number(CFG[k]) || 280));
        if (k === 'touchLockSec') CFG[k] = Math.min(60, Math.max(3, Number(CFG[k]) || 10));
        if (k === 'touchSlidePx') CFG[k] = Math.min(160, Math.max(16, Number(CFG[k]) || 44));
        save(); applyCfg(); render();
      }
      if (t.dataset.key) {
        CFG.shortcuts[t.dataset.key] = t.value.trim() || DEFAULTS.shortcuts[t.dataset.key];
        save(); rebuildKeyMap(); render();
      }
    });
    $('.ib-mask', sr).addEventListener('click', closePanel);
  }
  function showRatePop(anchor) {
    if (!sr || !sr.querySelector('.ib-ratepop')) return;
    const p = $('.ib-ratepop', sr);
    if (!p.hidden) { p.hidden = true; return; }
    p.className = 'ib-ratepop ib-searchbox';
    p.style.cssText = 'position:fixed;right:20px;bottom:calc(140px + env(safe-area-inset-bottom));width:min(320px,86vw);padding:16px;'
      + 'border-radius:var(--ib-radius, 12px);'
      + 'background:var(--ib-elevated, rgba(128,128,128,.12));'
      + 'border:1px solid var(--ib-border-color, rgba(128,128,128,.18));'
      + 'color:var(--ib-text-1, #1b1c20);'
      + 'backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));'
      + '-webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));'
      + 'box-shadow:var(--ib-shadow-4, 0 22px 60px rgba(0,0,0,.28));pointer-events:auto;z-index:7;';
    p.innerHTML = '<h3 style="margin:0 0 10px;font-size:14px;display:flex;align-items:center;gap:8px;color:var(--ib-text-1, #1b1c20)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg><span>选择倍速</span></h3><div class="ib-chips">' +
      CFG.rateList.map(r => '<button class="ib-chip ' + (Math.abs((CFG.rate || 1) - r) < 1e-6 ? 'cur' : '') + '" data-act="rate:' + r + '">' + r + '×</button>').join('') + '</div>';
    p.hidden = false;
  }

/* ── 键盘：唯一一处捕获监听 + 改键录制 ── */
  let keyMap = {};
  function eatKey(e) {
    try { e.preventDefault(); } catch (_) {}
    if (CFG.keyExclusive !== false) {
      try { e.stopImmediatePropagation(); } catch (_) {}
      try { e.stopPropagation(); } catch (_) {}
    }
  }
  function rebuildKeyMap() {
    keyMap = {};
    Object.keys(CFG.shortcuts).forEach(id => {
      const k = CFG.shortcuts[id];
      if (k) keyMap[k] = id;
    });
  }
  function keyName(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return '';
    const k = e.key;
    if (!k || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Dead', 'Unidentified'].indexOf(k) >= 0) return '';
    if (k === ' ') return e.shiftKey ? 'Shift+Space' : 'Space';
    if (k.length === 1) return e.shiftKey ? 'Shift+' + k.toUpperCase() : k.toLowerCase();
    return e.shiftKey ? 'Shift+' + k : k;   // 支持 Shift+Enter / Shift+F
  }
  function isEditable(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable === true ||
      (el.getAttribute && el.getAttribute('contenteditable') === 'true');
  }
  document.addEventListener('pointerdown', () => { CORE.lastRealTap = Date.now(); }, true);
  function isOfficialDmInput(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'div') return false;
    const sig = (el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' +
      ((el.getAttribute && ((el.getAttribute('placeholder') || '') + ' ' + (el.getAttribute('data-dm') || ''))) || '');
    return /danmaku|dm-input|bpx-player-dm|弹幕/i.test(sig);
  }
  function restoreShortcuts(reason) {
    let blurred = false;
    try { const a = document.activeElement; if (a && isEditable(a) && !isOfficialDmInput(a)) { a.blur(); blurred = true; } } catch (e) {}
    try { const sa = sr && sr.activeElement; if (sa && isEditable(sa)) { sa.blur(); blurred = true; } } catch (e) {}
    if (CORE.nativeSearch.open || CORE.nativeSearch.revealed) {
      nsRestoreForced();               
      CORE.nativeSearch.open = false;
      CORE.nativeSearch.input = null;
      CORE.nativeSearch.prevFocus = null;
      CORE.nativeSearchDiag = Object.assign({}, CORE.nativeSearchDiag || {}, {
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        result: '切回页面已复原', reason: reason, page: location.pathname
      });
    }
    if (CORE.floatSearch.open) closeFloatSearch();
    closeSearch();
    setKbdState(false);
    if (blurred) {
      LOG('Focus', '已从输入框夺回焦点（' + reason + '）');
      setTimeout(() => toast('⌨ 快捷键已恢复'), 140);
    }
    setTimeout(updateKbdState, 160);
  }
  document.addEventListener('focusin', e => {
    if (isEditable(e.target)) { CORE.lastInputFocusAt = Date.now(); updateKbdState(); }
  }, true);
  document.addEventListener('focusout', () => setTimeout(updateKbdState, 80), true);
  window.addEventListener('keydown', e => {
    if (e && e.__bpeDislikeEnter) return;
    if (e.isComposing || e.keyCode === 229) return;
    if (window.__IB_SETTINGS_OPEN__ || window.__IB_RECORDING__) return;
    const real = (e.composedPath && e.composedPath()[0]) || e.target;
    if (!recording && isOfficialDmInput(real)) return;
    if (!recording) {
      const kk = keyName(e);
      const cmd = kk && keyMap[kk];
      if (cmd === 'searchZoom' || cmd === 'floatSearch') {
        const layerOpen = !!(CORE.nativeSearch.open || CORE.floatSearch.open);
        if (cmd === 'searchZoom') {
/* S 在任意输入框里都让行（要能打 s）；层已开但焦点丢了 → 重新聚焦 */
          if (isEditable(real)) return;
          if (layerOpen) {
            e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
            smartSearchFocus('重新聚焦');
            return;
          }
/* 层未开：不拦截，继续走下面正常的 keyMap 派发 */
        } else {
/* Shift+S 始终进入浮层，仅搜索框与弹幕框让行。 */
          if (isOfficialDmInput(real)) return;
          let inFloat = false;
          try { inFloat = !!(real && real.closest && real.closest('.ib-float-search')); } catch (e2) {}
          if (inFloat) return;
          e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
          smartSearchFocus('Shift+S', true);
          return;
        }
      }
    }
// Esc 任何位置夺回快捷键：blur 两层输入框 + 收掉所有浮层
    if (e.key === 'Escape' && !recording) {
      if (CORE.nativeSearch.open) closeNativeSearch('Esc', { silent: true, noRestoreFocus: true });
      try { const a = document.activeElement; if (a && isEditable(a) && !isOfficialDmInput(a)) a.blur(); } catch (_) {}
      try { const sa = sr && sr.activeElement; if (sa && isEditable(sa)) sa.blur(); } catch (_) {}
      closeFloatSearch();
      ['.ib-preview', '.ib-confirm', '.ib-ratepop'].forEach(s => { const el = $(s, sr); if (el) el.hidden = true; });
      closePanel();                       
      
      return;
    }
    if (!recording && sr && $('.ib-panel', sr) && !$('.ib-panel', sr).hidden) return;
    if (recording) {
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Escape') { recording = null; toast('已取消录键'); return; }
      const k = keyName(e);
      if (k) { CFG.shortcuts[recording] = k; recording = null; save(); rebuildKeyMap(); render(); toast('已绑定 ' + k); }
      return;
    }
    const inPanel = real && real.closest && (real.closest('.ib-panel') || real.closest('.ib-ratepop'));
    if (inPanel && isEditable(real)) return;
    if (real && real.closest && real.closest('.ib-float-search')) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeFloatSearch(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); fsMoveSuggest(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); fsMoveSuggest(-1); }
      else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
        const f = CORE.floatSearch;
        if (f.suggest.length && f.sugIndex >= 0) fsPickSuggest(f.sugIndex);
        else doFloatSearch();
      }
      return;
    }
    if (real && real.closest && (real.closest('.ib-preview') || real.closest('.ib-confirm'))) {
      if (e.key === 'Escape') { $('.ib-preview', sr).hidden = true; $('.ib-confirm', sr).hidden = true; }
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.metaKey && !e.ctrlKey && officialSearchInput(real)) {
      if (!searchShouldHijack()) {
        releaseNativeSearchOrigin();
        LOG('Search', 'S 已选原生搜索 → Enter 交还 B 站，不弹浮层');
        return;
      }
      e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
      const kw = (real.value || '').trim();
      try { real.blur(); } catch (_) {}
      hijackOfficialSearch(kw);
      LOG('Search', '已拦截官方搜索框回车');
      return;
    }
    if (isEditable(real)) { setKbdState(true); return; }
      const k = keyName(e);  if (window.IB_KEY414) window.IB_KEY414.guard(e, k, CFG.shortcuts, CFG.keyTakeAll !== false); if (e.__bpRemap) return; if (CFG.legacyRemap === true && typeof Key413 !== "undefined" && Key413.onKeydown(e, k)) return; if (typeof window.IB_B413 !== "undefined" && window.IB_B413.hotkey(k, e, CFG.shortcuts)) return;  if (typeof Dm412 !== "undefined" && !e.repeat && k === Dm412.key() && !isEditable((e.composedPath && e.composedPath()[0]) || e.target)) { Dm412.arm(); eatKey(e); return; } if (typeof Dm412 !== "undefined" && Dm412.armed() && /^[0-9]$/.test(k) && CFG.dmPresets !== false) { Dm412.markPicked(); Dm412.pick(k === "0" ? 9 : Number(k) - 1); eatKey(e); return; }
    if (!k) return;
    if (CFG.enabled && CFG.officialHoldToNormal && e.key === 'ArrowRight' && !keyMap['ArrowRight']) {
      if (!e.repeat) {
        const v0 = findVideo();
        CORE.rightHold = { since: Date.now(), long: false, baseRate: v0 ? v0.playbackRate : 1 };
      } else if (CORE.rightHold) {
        CORE.rightHold.long = true;
        if (!CORE.officialHold) {
          CORE.officialHold = { active: true, since: Date.now(), baseRate: CORE.rightHold.baseRate, official3xSeen: false };
          LOG('Rate', '检测到长按右方向键 → 交给 B 站官方 3×（脚本不抢写 playbackRate）');
        }
      }
    }
    const cmd = keyMap[k];
    if (!cmd) return;                 // 右方向键未绑命令 → 从这里自然放行给官方
    const always = ['fullscreen', 'fillReset', 'dock'];
    if (!CFG.enabled && always.indexOf(cmd) < 0) return;
    if (CFG.longPressCancelRate && (cmd === 'rateUp' || cmd === 'rateDown')) {
      const dir = cmd === 'rateUp' ? 1 : -1;
      eatKey(e);
      if (e.repeat) {
        const h = CORE.rateHold;
        if (!h || h.fired) return;
        if (h.opposite) { maybeCancelOnLongPress('repeat'); return; }
        Bus.exec(cmd);
        return;
      }
      const v = findVideo();
      const cur = v ? v.playbackRate : 1;
      const opposite = isOppositeStep(dir, cur);
      const h = CORE.rateHold = {
        dir: dir, opposite: opposite, base: cur, key: k, fired: false,
        timer: null, startAt: Date.now()
      };
      Bus.exec(cmd);                 // 首次按下立即一档，短按手感不变
      if (opposite) {
        h.timer = setTimeout(() => maybeCancelOnLongPress('timer'), Math.max(120, Number(CFG.holdThresholdMs) || 340));
      }
      return;
    }
    eatKey(e);
    Bus.exec(cmd);
  }, true);

  window.addEventListener('keyup', e => {
      const k = keyName(e); if (window.IB_KEY414) window.IB_KEY414.guardUp(e, k, CFG.shortcuts, CFG.keyTakeAll !== false); if (e.__bpRemap) return; if (typeof Dm412 !== "undefined") Dm412.commit(k);
    if (CFG.keyExclusive !== false && k && keyMap[k] &&
        !window.__IB_SETTINGS_OPEN__ && !isEditable((e.composedPath && e.composedPath()[0]) || e.target)) {
      try { e.stopImmediatePropagation(); } catch (_) {}
      try { e.stopPropagation(); } catch (_) {}
    }
    if (CORE.rateHold) {
      const h = CORE.rateHold;
      const same = k === h.key || e.key === '[' || e.key === ']';
      if (same) {
        if (h.timer) { clearTimeout(h.timer); h.timer = null; }
        if (!h.fired && h.opposite && (Date.now() - h.startAt) >= Math.max(120, Number(CFG.holdThresholdMs) || 340)) {
          maybeCancelOnLongPress('keyup');
        }
        CORE.rateHold = null;
      }
    }
    if (e.key === 'ArrowRight' && CORE.rightHold) {
      const h = CORE.rightHold;
      CORE.rightHold = null;
      const long = h.long || (Date.now() - h.since) >= Math.max(120, Number(CFG.holdThresholdMs) || 340);
      if (long && CFG.enabled && CFG.officialHoldToNormal) {
        if (!CORE.officialHold) {
          CORE.officialHold = { active: true, since: h.since, baseRate: h.baseRate, official3xSeen: false };
        }
        endOfficialHold();
      } else if (CORE.officialHold) {
        CORE.officialHold = null;    // 短按快进：不归原速，脚本恢复正常倍速管理
      }
    }
  }, true);
  window.addEventListener('blur', () => {
    if (CORE.rateHold) { if (CORE.rateHold.timer) clearTimeout(CORE.rateHold.timer); CORE.rateHold = null; }
    if (CORE.rightHold) {
      CORE.rightHold = null;
      if (CORE.officialHold) endOfficialHold();
    }
  });

  let scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = null; scan(); },
      (CFG.learnMode && Date.now() < (CORE.focusGraceUntil || 0)) ? 40 : 180);
  }
  function scan() {
    findVideo();
    GestureLayer.apply('scan');      
    TouchV3.install();               
    try { BgPlay.install(findVideo()); } catch (e) {}
    if (CFG.enabled && CFG.autoPlay) autoPlayVideo(findVideo());  // 晚插入的 video 也能自动起播
    fillWatchdog();   // B 站切全屏会改 DOM 类名，这里比 900ms 定时更及时
    if (CFG.enabled && (CFG.learnMode || CFG.showBlockButtons)) scanCards();
    else syncNativeXAll();
    updateBar();
    try { FocusDock.sync(); } catch (e) {}
  }
  const observer = new MutationObserver(records => {
    try {
      if (records && records.length && records.every(r => GestureLayer.contains(r.target))) return;
    } catch (e) {}
    try { VolHud.onMutation(); } catch (e) {}
    try { BgPlay.updateMetadata(); } catch (e) {}
    scheduleScan();
  });
  function applyCfg() {
    document.documentElement.classList.toggle('ib-enabled', !!CFG.enabled);
    try { syncFloatFocusBlur(); } catch (e) {}   /* 设置开关即时生效 */
    try { VolHud.apply(); } catch (e) {}
    try { BgPlay.onCfgChange(); } catch (e) {}
    try { updateBar(); } catch (e) {}
    GestureLayer.apply('applyCfg');  
    if (!CFG.touchBrightVolume && document.documentElement.classList.contains('ib-bright')) {
      document.documentElement.classList.remove('ib-bright');
      document.documentElement.style.removeProperty('--ib-bright');
      CORE.bright.value = 1;
    }
    try { const __h = document.getElementById('ib-root'); if (__h) __h.style.display = ''; } catch (_) {}
    try { document.documentElement.classList.toggle('ib-noselect', CFG.uiNoSelect !== false); } catch (_) {}
    if (!CFG.enabled || !CFG.fillEnabled) resetVideoFill(true);
    else if (Fill.active) { Fill.lastMode = ''; updateVideoFill(); }
    if (!CFG.learnMode) {
      try { cardFind('.ib-focus-card').forEach(c => c.classList.remove('ib-focus-card')); } catch (e) {}
      deepFind('.ib-float-hide').forEach(c => {
        c.classList.remove('ib-float-hide');  dropPh(c);
        try { c.style.removeProperty('display'); } catch (e) {}
      });
      CORE.hiddenCount = 0;
    }
    if (CFG.enabled === false) {
      try { deepFind('.ib-native-x--injected').forEach(b => b.remove()); } catch (e) {}
    }
    scheduleScan();
    LOG('Cfg', '设置已应用（learnMode=' + CFG.learnMode + '）');
  }

/* ── 启动 ── */
  function boot() {
    addStyle(PAGE_CSS, 'ib-page-css');
    try { injectFocusCss(); } catch (e) {}   
    try { injectPageCssToShadows(true); } catch (e) {}   
    buildUI();
    try { FocusDock.install(); } catch (e) {}
    rebuildKeyMap();
    clearLegacyFill();          
    if (CFG.searchGuard !== false) installSearchGuard();       
    if (CAP.menu) { try { LOG('Menu', '工程菜单由设置层统一注册'); } catch (e) {} }
    observer.observe(document.documentElement, { childList: true, subtree: true });
    function holdUnmute(v, ms) {
      CORE.unmuteHoldUntil = Date.now() + (ms || 1800);
      const tick = () => {
        if (Date.now() > CORE.unmuteHoldUntil) return;
        try {
          if (!v || !v.isConnected) return;
          if (CORE.userMutedExplicit) return;
          if (v.muted || (typeof v.volume === 'number' && v.volume < 0.01)) {
            CORE.applyingVolume = true;
            try {
              v.muted = false;
              applyPreferredVolume(v);
              raiseVolumeIfZero(v);
              CORE.unmuteHoldHits++;
            } catch (e2) {}
            setTimeout(() => { CORE.applyingVolume = false; }, 0);
          }
        } catch (e) {}
        setTimeout(tick, 120);
      };
      setTimeout(tick, 120);
    }
    function onUserGesture(e, layer) {
      const U = CORE.unmuteProbe;
      U.events++; U.lastLayer = layer;
      const first = !CORE.gestureSeen;
      CORE.gestureSeen = true;
      CORE.lastGestureAt = Date.now();
      try { BgPlay.prewarm(); } catch (_) {}
      const v = findVideo();
      if (!v) { U.lastReason = '未找到视频'; return; }
      let inVolume = false;
      try {
        inVolume = !!(e.target && e.target.closest && e.target.closest(
          '[class*="volume-panel"],[class*="volume-control"],[class*="voice-panel"],' +
          '[aria-label*="音量"],[class*="bpx-player-ctrl-volume"],[class*="bpx-player-ctrl-muted"]'));
      } catch (_) {}
      const real = !e || e.isTrusted !== false;
      const silent = v.muted || (typeof v.volume === 'number' && v.volume < 0.01);
      if (real && CFG.enabled && CFG.autoUnmute && silent && !inVolume) {
        if (CORE.userMuted && !CORE.userMutedExplicit) {
          CORE.userMuted = false;
          U.clearedMisjudge = (U.clearedMisjudge || 0) + 1;
        }
        U.attempts++;
        const ok = unmuteNow(v, '真实手势同步 · ' + layer);
        U.lastReason = ok ? '已在手势回调内同步解除静音（任意位置，一次即生效）'
                          : '未解除（显式静音让位 / 已非静音）';
        U.stillMuted = !!v.muted;
        if (ok) holdUnmute(v, 1800);
      } else {
/* 同一次真实手势会在 window + document 两层、多种事件上连发；
           已经成功解除后别让后到的那层把诊断文案覆盖成「本来就没静音」。 */
        if (!(U.attempts > 0 && !v.muted)) {
          U.lastReason = v.muted ? ('仍静音：' + (inVolume ? '落在音量控件内' : '自动解除静音已关 / 用户主动静音'))
                                : '视频本来就没静音';
          if (!real) U.lastReason = '忽略合成事件（isTrusted=false，不产生用户激活）';
        }
        U.stillMuted = !!v.muted;
      }
      if (first) apNote('已捕获首次真实手势 · ' + layer, { readyState: v.readyState, layer: layer });
    }
    ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'].forEach(t => {
      window.addEventListener(t, e => onUserGesture(e, 'window'), { capture: true, passive: true });
      document.addEventListener(t, e => onUserGesture(e, 'document'), { capture: true, passive: true });
    });
    ['input', 'change', 'wheel'].forEach(t =>
      document.addEventListener(t, e => {
        const el = e.target;
        if (!el || !el.closest) return;
        const inVol = el.closest('[class*="volume"], [aria-label*="音量"], [data-volume]');
        if (!inVol) return;
        CORE.lastGestureAt = Date.now();
        let raw = el.value !== undefined ? Number(el.value) : NaN;
        if (!isFinite(raw) && el.getAttribute) raw = Number(el.getAttribute('aria-valuenow'));
        if (!isFinite(raw)) {
          CORE.volDiag = Object.assign({}, CORE.volDiag || {}, { sliderSeen: true, sliderValueUnreadable: true });
          return;
        }
        rememberVolume(raw > 1 ? raw / 100 : raw, 'bili-slider');
      }, { capture: true, passive: true }));
    window.addEventListener('popstate', () => {
      curVideo = null; unmuteTries = 0; scheduleScan(); restoreShortcuts('popstate');
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { restoreShortcuts('visibilitychange'); scheduleScan(); }
    });
    window.addEventListener('pageshow', () => restoreShortcuts('pageshow'));
    window.addEventListener('focus', () => restoreShortcuts('focus'));
// 任何全屏状态变化都由 watchdog 统一判定：进则加 inline，退则原样还原
    ['fullscreenchange', 'webkitfullscreenchange', 'webkitbeginfullscreen', 'webkitendfullscreen', 'resize', 'orientationchange']
      .forEach(t => document.addEventListener(t, () => setTimeout(() => {
        fillWatchdog();
        GestureLayer.apply(t);
      }, 180)));
    let lastUrl = location.href;  var Dm412 = (function () { var T = window.IB_DANMAKU_T || function (k, fb) { return fb || k; }; var DEF = window.IB_DANMAKU_DEFAULTS || []; var st = { armed: false, armAt: 0, picked: false, wasPlaying: false, active: 0, taps: [], basePaused: null, bound: new WeakSet(), cssDone: false }; function L(k, fb) { return T(k, fb); } function roots() { try { return collectRoots(); } catch (e) { return [document]; } } function q(sel) { var o = null; try { roots().forEach(function (r) { if (!o && r && r.querySelector) { try { o = r.querySelector(sel); } catch (e) {} } }); } catch (e) {} return o; } function qa(sel) { var a = [], seen = []; try { roots().forEach(function (r) { if (!r || !r.querySelectorAll) return; try { Array.prototype.forEach.call(r.querySelectorAll(sel), function (el) { if (seen.indexOf(el) < 0) { seen.push(el); a.push(el); } }); } catch (e) {} }); } catch (e) {} return a; } function vid() { try { return findVideo(); } catch (e) { return null; } } function presets() { var p = CFG.dmPresetList; return (Array.isArray(p) && p.length === 10) ? p : DEF; } function key() { return (CFG.shortcuts && CFG.shortcuts.dmInput) || "i"; } var INPUT_SELS = [ "input.bpx-player-dm-input", ".bpx-player-video-inputbar input", ".bpx-player-dm-input", "input[placeholder*='弹幕']", "input[placeholder*='danmaku']", "[class*='dm-input'] input", "[class*='inputbar'] input", "[class*='danmaku-input'] input" ]; function inputEl() { for (var i = 0; i < INPUT_SELS.length; i++) { var el = q(INPUT_SELS[i]); if (el && !el.disabled && (el.tagName || "").toLowerCase() === "input") return el; } return null; } function isDm(el) { if (!el || (el.tagName || "").toLowerCase() !== "input") return false; try { var sig = ((el.className || "") + " " + (el.getAttribute("placeholder") || "") + " " + (el.id || "")).toLowerCase(); return /dm-input|danmaku|弹幕|inputbar/.test(sig); } catch (e) { return false; } } function pauseForInput() { if (CFG.dmPauseOnInput === false) return; var v = vid(); if (!v || v.paused) return; st.wasPlaying = true; try { v.pause(); } catch (e) {} toast(L("dmPaused", "输入弹幕 · 已暂停")); } function resumeAfterInput() { if (!st.wasPlaying) return; st.wasPlaying = false; var v = vid(); if (!v || !v.paused) return; try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} toast(L("dmResumed", "弹幕输入结束 · 已继续播放")); } function bindInput(el) { if (!el || st.bound.has(el)) return; st.bound.add(el); try { el.addEventListener("focus", function () { pauseForInput(); }); } catch (e) {} try { el.addEventListener("blur", function () { setTimeout(resumeAfterInput, 140); }); } catch (e) {} try { el.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.keyCode === 13) setTimeout(resumeAfterInput, 220); else if (ev.key === "Escape" || ev.keyCode === 27) { try { el.blur(); } catch (e2) {} resumeAfterInput(); } }); } catch (e) {} } function focusInput() { var el = inputEl(); if (!el) { toast(L("dmInFail", "未找到官方弹幕输入框")); return false; } bindInput(el); try { el.focus(); } catch (e) {} try { el.click(); } catch (e) {} pauseForInput(); toast(L("dmInOk", "弹幕输入已聚焦")); return true; } function hex2rgb(h) { var s = String(h || "").replace("#", "").trim(); if (/^\d+$/.test(s) && s.length > 3) { var n = Number(s); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]; if (!/^[0-9a-fA-F]{6}$/.test(s)) return null; return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; } function rgbText(t) { var m = String(t || "").match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null; } function dist(a, b) { return a && b ? Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) : 1e9; } function sigOf(el) { var s = ""; try { s = (el.getAttribute("data-color") || "") + " " + (el.getAttribute("data-value") || "") + " " + (el.getAttribute("data-fontsize") || "") + " " + (el.getAttribute("data-mode") || "") + " " + (el.getAttribute("title") || "") + " " + (el.getAttribute("aria-label") || "") + " " + (el.textContent || "") + " " + (el.className || ""); } catch (e) {} return String(s).toLowerCase(); } function clickables() { var scopes = []; [".bpx-player-dm-setting-wrap", ".bpx-player-dm-setting-expand-interaction-area", ".bpx-player-dm-setting-left", ".bpx-player-dm-function", ".bpx-player-video-inputbar", "[class*='dm-setting']", "[class*='dm-panel']"].forEach(function (s) { var el = q(s); if (el) scopes.push(el); }); if (!scopes.length) scopes.push(document); var out = [], seen = []; var sel = "button,li,[role='button'],[data-color],[data-fontsize],[data-mode],[data-value]," + "[class*='color'],[class*='font'],[class*='mode'],[class*='position'],[class*='dm-opt']"; scopes.forEach(function (sc) { if (!sc.querySelectorAll) return; try { Array.prototype.forEach.call(sc.querySelectorAll(sel), function (el) { if (seen.indexOf(el) < 0 && !el.disabled) { seen.push(el); out.push(el); } }); } catch (e) {} }); return out; } function clickOne(pred) { var list = clickables(), best = null, score = 1e9; list.forEach(function (el) { var s = pred(el); if (s < score) { score = s; best = el; } }); if (best && score < 1e8) { try { best.click(); return true; } catch (e) {} } return false; } function applyOfficial(p) { var hit = 0; var want = hex2rgb(p.color || "#FFFFFF"); hit += clickOne(function (el) { var d = el.getAttribute && (el.getAttribute("data-color") || el.getAttribute("data-value")); var rgb = hex2rgb(d) || rgbText(el.getAttribute && el.getAttribute("style")) || rgbText(el.style && el.style.backgroundColor); if (rgb && want) return dist(rgb, want); var sg = sigOf(el); if (!/color|颜色|色|colour/.test(sg)) return 1e9; var d2 = hex2rgb((el.getAttribute && el.getAttribute("data-color")) || ""); return d2 && want ? dist(d2, want) : 1e9; }) ? 1 : 0; var fs = Number(p.fontsize) || 25; hit += clickOne(function (el) { var d = el.getAttribute && (el.getAttribute("data-fontsize") || el.getAttribute("data-value")); if (d && Number(d) === fs) return 0; var sg = sigOf(el); if (/font|size|字号|大小/.test(sg) && sg.indexOf(String(fs)) >= 0) return 1; var label = fs <= 18 ? /小|small|12|16|18/ : fs >= 36 ? /大|large|36|45|64/ : /标准|默认|normal|25/; return /font|size|字号|大小/.test(sg) && label.test(sg) ? 2 : 1e9; }) ? 1 : 0; var md = Number(p.mode) || 1; hit += clickOne(function (el) { var d = el.getAttribute && (el.getAttribute("data-mode") || el.getAttribute("data-value")); if (d && Number(d) === md) return 0; var sg = sigOf(el); if (!/mode|pos|位置|滚动|顶部|底部|roll|top|bottom/.test(sg)) return 1e9; var wanted = md === 5 ? /顶部|top|5/ : md === 4 ? /底部|bottom|4/ : /滚动|普通|roll|1/; return wanted.test(sg) ? 1 : 1e9; }) ? 1 : 0; return hit; } function pick(idx) { if (CFG.dmPresets === false) return; if (idx < 0 || idx > 9) return; var list = presets(), p = list[idx] || list[0]; st.active = idx; try { CFG.dmActive = idx; save(); } catch (e) {} var run = function () { var hit = 0; try { hit = applyOfficial(p); } catch (e) {} if (hit > 0) toast(L("dmPicked", "已切换弹幕预设") + " " + (idx + 1) + " · " + L("dmPart", "官方样式控件命中") + " " + hit + "/3"); else toast(L("dmPicked", "已切换弹幕预设") + " " + (idx + 1) + " · " + L("dmMiss", "未识别到官方样式控件，仅保存预设")); if (st.panelOpened) { try { var b = q(".bpx-player-dm-setting,[class*='dm-setting']"); if (b) b.click(); } catch (e) {} st.panelOpened = false; } }; var panel = q(".bpx-player-dm-setting-wrap,[class*='dm-setting-wrap']"); var visible = false; try { if (panel && panel.getBoundingClientRect) { var r = panel.getBoundingClientRect(); visible = r.width > 4 && r.height > 4; } } catch (e) {} if (!visible) { var btn = q(".bpx-player-dm-setting,[class*='dm-setting']"); if (btn) { st.panelOpened = true; try { btn.click(); } catch (e) {} setTimeout(run, 110); return; } } run(); } function arm() { st.armed = true; st.armAt = Date.now(); st.picked = false; } function armed() { return st.armed; } function commit(k) { if (!st.armed) return; st.armed = false; if (k === key() && !st.picked) focusInput(); } function markPicked() { st.picked = true; } function initVolHudCss() { if (st.cssDone) return; st.cssDone = true; try { var el = document.createElement("style"); el.id = "ib-412-volhud-css"; el.textContent = [ "[class*='volume-hint'],[class*='volume-tip'],[class*='volume-toast'],", "[class*='volume-hud'],[class*='volume-bubble'],[class*='volume-notice'],", "[class*='volume-indicator'],[class*='volume-percent'],[class*='volume-num'],", "[class*='VolumeHint'],[class*='volumeTip'],[class*='volumeToast'],", ".bpx-player-ctrl-volume-hint,.bpx-player-video-volume-hint,", ".squirtle-volume-hint,[data-ib-vol-hud-kill]", "{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}" ].join(""); (document.head || document.documentElement).appendChild(el); } catch (e) {} } if (CFG.keyVolHudHide !== false) initVolHudCss(); document.addEventListener("keydown", function (e) { if (CFG.keyVolHudHide === false) return; if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; if (isEditable((e.composedPath && e.composedPath()[0]) || e.target)) return; initVolHudCss(); try { VolHud.sweep("key"); VolHud.startWatch(700); } catch (err) {} }, true); /* 4.3.1.0 统一（源自 4.2.6.0）：三击全屏后播放状态配平。
   「回到序列开始前的状态」补翻转：只在偏离时补一次，累计必然是偶数次，
   播放状态恢复原状。三次复核是为了等 B 站延迟的双击判定 / 全屏 watchdog
   落地，不硬补、不乱翻。 */
 function restoreTriplePlayback(v, base) {
   if (typeof base !== 'boolean') return;
   var cur = v || vid(), checks = [220, 480, 820], i = 0, flips = 0;
   function tick() {
     try { if (!cur || cur.isConnected === false) cur = vid(); } catch (e) {}
     if (!cur) return;
     var paused = null;
     try { paused = !!cur.paused; } catch (e) {}
     if (paused === null) return;
     if (paused !== base && flips < 3) {
       try { paused ? cur.play() : cur.pause(); flips++; } catch (e) {}
     }
     i++;
     if (i < checks.length) setTimeout(tick, checks[i] - checks[i - 1]);
   }
   setTimeout(tick, checks[0]);
 }
 document.addEventListener("click", function (e) { if (!CFG.enabled || CFG.tripleTapFs === false || (e.button && e.button !== 0)) return; var t = e.target; if (t && t.closest && t.closest("input,textarea,select,button,a,[contenteditable='true'],[role='button']," + "[class*='bpe-'],[class*='ctrl-'],[class*='progress'],[class*='inputbar'],[class*='sendbar']," + "[class*='dm-input'],[class*='setting'],#ib-logo-btn")) return; var v = vid(); if (!v || !v.getBoundingClientRect) return; var r = v.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; var now = Date.now(); st.taps = st.taps.filter(function (p) { return now - p.t < 460 && Math.abs(p.x - e.clientX) < 44 && Math.abs(p.y - e.clientY) < 44; }); /* 4.3.1.0 统一（源自 4.2.6.0）：序列第一击记下原状，此刻是捕获阶段，
     B 站还没处理这一击；全屏切换完成后按需补一次暂停/播放，累计偶数次翻转。 */
   if (st.taps.length === 0) { try { st.basePaused = !!v.paused; } catch (err) {} }
   st.taps.push({ t: now, x: e.clientX, y: e.clientY }); if (st.taps.length >= 3) {
     var base = st.basePaused; st.taps = []; st.basePaused = null;
     try { e.preventDefault(); e.stopImmediatePropagation(); } catch (err) {}
     Bus.exec("fullscreen"); toast(L("triple_fs", "三击 · 已切换网页全屏"));
     restoreTriplePlayback(v, base);
   } }, true); document.addEventListener("focusin", function (e) { if (isDm(e.target)) { bindInput(e.target); pauseForInput(); } }, true); document.addEventListener("focusout", function (e) { if (isDm(e.target)) setTimeout(resumeAfterInput, 140); }, true); Bus.register("dmInput", function () { return focusInput(); }); Bus.register("dmPreset", function (n) { pick(Number(n) || 0); });  return { key: key, arm: arm, armed: armed, commit: commit, pick: pick, markPicked: markPicked, focus: focusInput, presets: presets }; })();  var Key413 = (function () { var T = window.IB_SHORTCUT_T || function (k, fb) { return fb || k; }; var ACT = window.IB_SHORTCUT_ACT || function (o) { return o.zh || o.en; }; var OFF = window.IB_SHORTCUT_OFFICIAL || []; var SCRIPT_LABELS = { refresh:["刷新推荐","Refresh feed"], danmu:["弹幕开关 / 三态","Danmaku toggle"], dmInput:["弹幕输入 / 预设","Danmaku input / presets"], searchZoom:["站内搜索","Search"], floatSearch:["浮层搜索","Overlay search"], triple:["一键三连","Triple"], capture:["截帧","Capture"], fullscreen:["网页全屏","Web fullscreen"], fillToggle:["填充方式切换","Fill mode"], fillReset:["填充复位","Fill reset"], mute:["静音","Mute"], rateDown:["倍速降档","Rate down"], rateUp:["倍速升档","Rate up"], learn:["专注模式","Focus mode"], bgPip:["后台画中画","Background PiP"], playPause:["播放 / 暂停","Play / Pause"], seekBack:["快退","Seek back"], seekFwd:["快进","Seek forward"], volUp:["音量 +","Volume up"], volDn:["音量 -","Volume down"], prevPart:["上一 P","Previous part"], nextPart:["下一 P","Next part"], rateSet1:["1 倍速","Speed 1x"], rateSet2:["2 倍速","Speed 2x"], like:["点赞","Like"], coin:["投币","Coin"], fav:["收藏","Favorite"], follow:["关注 UP 主","Follow UP"], tripleHold:["一键三连","Triple"], wideMode:["宽屏模式","Widescreen"] }; /* 这三个与官方键重合是「同功能 / 有意改道」，不算需要避让的冲突 */ var TAKEOVER_OK = { danmu:1, fullscreen:1, mute:1, dmInput:1, bgPip:1, rateDown:1, rateUp:1, playPause:1, seekBack:1, seekFwd:1, volUp:1, volDn:1, rateSet1:1, rateSet2:1, like:1, coin:1, fav:1, follow:1, tripleHold:1, wideMode:1, prevPart:1, nextPart:1 }; var POOL = ["-","=",";","'",",",".","/","Shift+A","Shift+B","Shift+C","Shift+D", "Shift+E","Shift+G","Shift+H","Shift+I","Shift+J","Shift+K","Shift+L","Shift+M", "Shift+N","Shift+O","Shift+P","Shift+Q","Shift+T","Shift+U","Shift+V","Shift+X", "Shift+Y","Shift+Z"]; function aliasMap() { if (!CFG.officialKeys || typeof CFG.officialKeys !== "object") CFG.officialKeys = {}; return CFG.officialKeys; } function scriptLabel(id) { var a = SCRIPT_LABELS[id]; if (!a) return id; var lg = document.documentElement.getAttribute("data-ib-lang") || "zh-CN"; return (lg === "zh-CN" || lg === "zh-HK" || lg === "zh-TW") ? a[0] : a[1]; } function offById(id) { for (var i = 0; i < OFF.length; i++) if (OFF[i].id === id) return OFF[i]; return null; } /* 占用表：键 → {kind, owner, label}。alias 优先于 script 先登记，便于精确提示 */ function occupancy() { var m = {}; var al = aliasMap(); OFF.forEach(function (o) { if (o.def) m[o.def] = { kind: "official", owner: o.id, label: ACT(o) + " · " + T("officialDefault", "Default") }; }); Object.keys(al).forEach(function (id) { var k = al[id], o = offById(id); if (k) m[k] = { kind: "alias", owner: id, label: (o ? ACT(o) : id) + " · " + T("officialAlias", "Alias") }; }); Object.keys(CFG.shortcuts || {}).forEach(function (id) { var k = CFG.shortcuts[id]; if (k && !m[k]) m[k] = { kind: "script", owner: id, label: scriptLabel(id) }; else if (k && m[k] && m[k].kind === "official") { m[k] = { kind: "script", owner: id, label: scriptLabel(id) + " · " + (TAKEOVER_OK[id] ? T("conflictSame", "same action") : T("conflictClash", "clash")) }; } }); return m; } /* 快捷键冲突判定。 */ function conflict(key, ownerId) { if (!key) return { taken: false, by: "", kind: "" }; var m = occupancy(), hit = m[key]; if (!hit || hit.owner === ownerId) return { taken: false, by: "", kind: "" }; if (hit.kind === "script" && TAKEOVER_OK[hit.owner] && offById(ownerId)) { return { taken: false, by: hit.label, kind: "same" }; } return { taken: true, by: hit.label, kind: hit.kind }; } function clashes() { var out = [], m = occupancy(), seen = {}; Object.keys(CFG.shortcuts || {}).forEach(function (id) { var k = CFG.shortcuts[id]; if (!k || seen[id]) return; var o = null; for (var i = 0; i < OFF.length; i++) if (OFF[i].def === k) { o = OFF[i]; break; } if (!o || TAKEOVER_OK[id]) return; seen[id] = 1; out.push({ id: id, key: k, label: scriptLabel(id), with: ACT(o) }); }); Object.keys(aliasMap()).forEach(function (id) { var k = aliasMap()[id]; if (!k) return; var c = conflict(k, id); if (c.taken) out.push({ id: id, key: k, label: ACT(offById(id) || { zh: id, en: id }), with: c.by }); }); return out; } function setAlias(id, key) { var o = offById(id); if (!o) return { ok: false, why: "unknown id" }; if (key) { var c = conflict(key, id); if (c.taken) return { ok: false, why: T("conflictReject", "Key already used by ") + c.by }; } var al = aliasMap(); if (key) al[id] = key; else delete al[id]; try { save(); } catch (e) {} return { ok: true, key: key || "" }; } /* 冲突时自动改用空闲键。 */ function avoid() { var m = occupancy(), moved = [], used = {}; Object.keys(m).forEach(function (k) { used[k] = 1; }); Object.keys(CFG.shortcuts || {}).forEach(function (id) { var k = CFG.shortcuts[id]; if (!k || TAKEOVER_OK[id]) return; var hit = false; for (var i = 0; i < OFF.length; i++) if (OFF[i].def === k) { hit = true; break; } if (!hit) return; var free = null; for (var j = 0; j < POOL.length; j++) if (!used[POOL[j]]) { free = POOL[j]; break; } if (!free) return; used[free] = 1; delete used[k]; CFG.shortcuts[id] = free; moved.push({ id: id, label: scriptLabel(id), from: k, to: free }); }); if (moved.length) { try { rebuildKeyMap(); } catch (e) {} try { save(); } catch (e) {} } return moved; } /* 解析键名为事件字段。 */ function decode(def) { var parts = String(def || "").split("+"), raw = parts.pop(); var shift = parts.indexOf("Shift") >= 0; var key = raw, code = "", kc = 0; if (raw === "Space") { key = " "; code = "Space"; kc = 32; } else if (raw === "!") { code = "Digit1"; kc = 49; } else if (raw === "@") { code = "Digit2"; kc = 50; } else if (/^[a-z]$/i.test(raw)) { code = "Key" + raw.toUpperCase(); kc = raw.toUpperCase().charCodeAt(0); } else if (raw === "[") { code = "BracketLeft"; kc = 219; } else if (raw === "]") { code = "BracketRight"; kc = 221; } else if (raw === "Enter") { code = "Enter"; kc = 13; } else if (raw === "Escape") { code = "Escape"; kc = 27; } else if (raw.indexOf("Arrow") === 0) { code = raw; kc = { ArrowLeft:37, ArrowUp:38, ArrowRight:39, ArrowDown:40 }[raw] || 0; } else { code = raw; } return { key: key, code: code, keyCode: kc, shiftKey: shift }; } function dispatchOfficial(o) { var d = decode(o.def), base = { key: d.key, code: d.code, keyCode: d.keyCode, which: d.keyCode, shiftKey: d.shiftKey, ctrlKey: false, altKey: false, metaKey: false, bubbles: true, cancelable: true, composed: true }; var down, up; try { down = new KeyboardEvent("keydown", base); up = new KeyboardEvent("keyup", base); } catch (e) { return false; } try { down.__bpRemap = 1; up.__bpRemap = 1; } catch (e) {} var target = document.body || document.documentElement; try { target.dispatchEvent(down); target.dispatchEvent(up); } catch (e) { return false; } return true; } /* keydown 入口：返回 true 表示这个键已被本引擎消费，主分发应 return */ function onKeydown(e, k) { if (!k || e.__bpRemap) return false;                 /* 自己发出的模拟事件放行给 B 站 */ if (CFG.officialRemap === false) return false; if (isEditable((e.composedPath && e.composedPath()[0]) || e.target)) return false; var al = aliasMap(), hitId = null; Object.keys(al).forEach(function (id) { if (al[id] === k) hitId = id; }); if (hitId) { var o = offById(hitId); if (o) { dispatchOfficial(o); eatKey(e); } return true; } /* 别名模式优先保留脚本自身命令。 */ if (CFG.officialTakeOver === true) { var scriptOwns = false; Object.keys(CFG.shortcuts || {}).forEach(function (id) { if (CFG.shortcuts[id] === k) scriptOwns = true; }); if (!scriptOwns) { for (var i = 0; i < OFF.length; i++) { if (OFF[i].def === k && al[OFF[i].id]) { eatKey(e); return true; } } } } return false; } /* 设置通过统一接口读写。 */ window.IB_SHORTCUT_API = { list: function () { var al = aliasMap(); return OFF.map(function (o) { var c = al[o.id] ? conflict(al[o.id], o.id) : { taken: false, by: "", kind: "" }; return { id: o.id, def: o.def, zh: o.zh, en: o.en, label: ACT(o), group: o.g, note: !!o.note, alias: al[o.id] || "", clash: c }; }); }, scriptList: function () { return Object.keys(CFG.shortcuts || {}).map(function (id) { var k = CFG.shortcuts[id], c = k ? conflict(k, id) : { taken: false, by: "", kind: "" }; return { id: id, key: k, label: scriptLabel(id), clash: c }; }); }, clashes: clashes, conflict: conflict, setAlias: setAlias, avoid: avoid, remapOn: function () { return CFG.officialRemap !== false; }, setRemap: function (v) { CFG.officialRemap = !!v; try { save(); } catch (e) {} }, takeOver: function () { return CFG.officialTakeOver === true; }, setTakeOver: function (v) { CFG.officialTakeOver = !!v; try { save(); } catch (e) {} }, decode: decode }; return { conflict: conflict, clashes: clashes, avoid: avoid, onKeydown: onKeydown, dispatchOfficial: dispatchOfficial }; })();
    setInterval(() => {
       if (document.hidden) return; 
       updateKbdState();
      fillWatchdog();
      if (location.href !== lastUrl) {
        lastUrl = location.href; curVideo = null; unmuteTries = 0;
// 新视频重新进入 20 秒起播窗口；apPlayed / apPaused 按 key 隔离，旧片记录不影响新片
        CORE.apStart = {}; CORE.apKicked = {}; CORE.apTries = 0; CORE.apOfficialClicked = false;
        stopAutoPlay();
        LOG('Nav', location.pathname); scheduleScan(); restoreShortcuts('spa');
      }
// 起播统一由 attachVideo 元数据事件 + scan()（MutationObserver / 2.5s tick）驱动，
    }, 900);
    setInterval(function () { if (document.hidden) return; scheduleScan(); }, 2500);
    window.__BPE_H__ = {
      touch(t, e) {
        const P = CORE.touchProbe;
        P.window++; P.lastLayer = 'window';
        if (t === 'pointerdown') { P.pointerdown++; Touch.start(e); }
        else if (t === 'pointermove') Touch.move(e);
        else if (t === 'pointerup') Touch.end(e, false);
        else if (t === 'pointercancel') {
          const s = Touch.session;
          if (s && s.touchSeen) return;
          Touch.end(e, true);
        } else if (t === 'touchstart') {
          P.touchstart++;
          const ev = touchEv(e, 'touchstart');
          const s = Touch.session;
          if (s) { s.touchSeen = true; s.source = 'touch'; s.startY = ev.clientY; s.startX = ev.clientX; return; }
          Touch.start(ev);
        } else if (t === 'touchmove') {
          Touch.move(touchEv(e, 'touchmove'));
          const s = Touch.session;
          if (s && (s.active || s.mode === 'bright' || s.mode === 'volume')) {
            try { e.preventDefault(); } catch (_) {}
          }
        } else if (t === 'touchend') Touch.end(touchEv(e, 'touchend'), false);
        else Touch.end(touchEv(e, 'touchcancel'), true);
      },
      gesture(e, layer) { onUserGesture(e, layer); }
    };
    CORE.earlyRegistered = !!(window.__BPE_EARLY__ && window.__BPE_EARLY__.registered);
    CORE.bootReadyState = document.readyState;
    LOG('Boot', '前置接口已就绪 · window 捕获层在 B 站脚本之前注册 = ' + CORE.earlyRegistered +
      ' · boot 时 readyState=' + CORE.bootReadyState);
    applyCfg();
    render();
    updateBar();
    window.__IB_SUITE__ = {
      version: CORE.version,
      booted() { return !!CORE.booted; },
    caps() { return CAP; },
      cfg() { return JSON.parse(JSON.stringify(CFG)); },
      get(k) { return CFG[k]; },
      set(k, v) {
        if (k === 'shortcuts' || k === 'schema') return false;
        CFG[k] = v;
        try { save(); } catch (e) {}
        try { applyCfg(); } catch (e) {}
        try { render(); } catch (e) {}
        return CFG[k];
      },
      setKey(id, key) {
        if (!CFG.shortcuts) return false;
        CFG.shortcuts[id] = key || '';
        try { save(); } catch (e) {}
        try { rebuildKeyMap(); } catch (e) {}
        try { render(); } catch (e) {}
        return CFG.shortcuts[id];
      },
      exec(id, payload) { return Bus.exec(id, payload); },
      toast(m) { try { toast(m); } catch (e) {} },
      media() { try { refreshMedia(); return true; } catch (e) { return false; } },
      saveCap() { try { saveCapture(); return true; } catch (e) { return false; } },
      diagData() {
        const safe = (fn) => { try { return fn(); } catch (e) { return null; } };
        return {
          version: CORE.version, booted: !!CORE.booted, caps: CAP,
          hidden: CORE.hiddenCount, logs: (CORE.logs || []).slice(-40),
          cfg: safe(() => JSON.parse(JSON.stringify(CFG))),
          touch: CORE.touchDiag || null, touchProbe: CORE.touchProbe || null,
          vol: CORE.volDiag || null, ap: CORE.apDiag || null,
          refresh: CORE.refreshDiag || null, switchDiag: CORE.switchDiag || null,
          pip: safe(() => BgPlay.diag()),
          unmute: CORE.earlyUnmute || null, dmClip: CORE.dmClip || null
        };
      },
      diag() {
        try {
          const d = { version: CORE.version, caps: CAP, cfg: CFG, hidden: CORE.hiddenCount, logs: (CORE.logs || []).slice(-40) };
          copyText(JSON.stringify(d, null, 2));
          toast('已复制 Ibili 完整诊断');
          return true;
        } catch (e) { return false; }
      },
      importCfg(obj) {
        try {
          if (!obj || typeof obj !== 'object') return false;
          CFG = Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), obj);
          zoneCache = {};
          save(); applyCfg();
          try { rebuildKeyMap(); } catch (e) {}
          try { render(); } catch (e) {}
          try { updateBar(); } catch (e) {}
          return true;
        } catch (e) { return false; }
      },
      resetAll() {
        try {
          if (typeof window.__IB_BASELINE_APPLY__ === 'function') return !!window.__IB_BASELINE_APPLY__().ok;
        } catch (e) {}
        try {
          CFG = JSON.parse(JSON.stringify(DEFAULTS));
          zoneCache = {};
          CORE.barPos = null;
          try { Store.del('zoneCache'); } catch (e) {}
          try { Store.del('barPos'); } catch (e) {}
          save(); applyCfg(); updateBar(); render();
          return true;
        } catch (e) { return false; }
      }};
    CORE.booted = true;
    LOG('Boot', 'Ibili v' + CORE.version + ' 启动完成 · 全局选中限制 / 控制台避右下角 / 设置居中 / 一级菜单热键 · 短按仍放行 · Stay 能力 ' + Object.keys(CAP).filter(k => CAP[k]).length + '/9');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
