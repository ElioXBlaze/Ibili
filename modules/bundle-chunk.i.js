    /*只有真的进了全屏/网页全屏才铺满。旧版在「网页全屏」状态
       残留、或退出全屏后来不及还原时，会把 100%!important 宽高留在
       <video> 及其父级上 → 非全屏时画面向右撑破卡片容器、盖住文字。 */
    if (!isBiliFullscreen()) return;
    const mode = currentMode();
    const p = v.parentElement;
    if (p) {
      p.style.setProperty('width', '100%', 'important');
      p.style.setProperty('height', '100%', 'important');
      p.style.removeProperty('background');
    }
    v.style.setProperty('width', '100%', 'important');
    v.style.setProperty('height', '100%', 'important');
    v.style.setProperty('object-fit', mode, 'important');
    v.style.setProperty('display', 'block', 'important');
    v.style.setProperty('margin', '0', 'important');
    if (mode !== Fill.lastMode) {
      Fill.lastMode = mode;
      LOG('Fill', 'video inline 铺满 · ' + mode + ' · ' + (v.videoWidth || '?') + '×' + (v.videoHeight || '?'));
    }
  }
  function applyVideoFill() {
    if (!CFG.enabled || !CFG.fillEnabled) return;
    const v = findVideo();
    if (!v) return;
    if (Fill.active && Fill.video === v) { updateVideoFill(); return; }
    if (Fill.active) resetVideoFill(true);   // 换片了，先把旧的还原干净
    Fill.video = v; Fill.parent = v.parentElement;
    Fill.snapV = snapshotStyle(v);
    Fill.snapP = snapshotStyle(Fill.parent);
    Fill.active = true; Fill.lastMode = '';
    updateVideoFill();
  }
  function clearLegacyFill() {
    ['ib-fill', 'ib-fill-cover', 'ib-fill-contain'].forEach(c => {
      try { document.documentElement.classList.remove(c); document.body.classList.remove(c); } catch (e) {}
    });
    try {
      deepFind('.ib-fill-host,.ib-chain').forEach(el => {
        el.classList.remove('ib-fill-host'); el.classList.remove('ib-chain');
      });
    } catch (e) {}
  }
  function resetVideoFill(silent) {
    clearLegacyFill();
    if (!Fill.active) return;
    try { restoreStyle(Fill.video, Fill.snapV); } catch (e) {}
    try { restoreStyle(Fill.parent, Fill.snapP); } catch (e) {}
    Fill.active = false; Fill.video = null; Fill.parent = null;
    Fill.snapV = null; Fill.snapP = null; Fill.lastMode = '';
    LOG('Fill', '已逐属性还原 video 与父级原始样式');
    if (!silent) toast('🧹 已复位全屏状态');
  }
  function fillWatchdog() {
// （不改容器 / 不改祖先链 / 不加黑底，结构上不可能黑屏或撑破布局）。
    if (!CFG.enabled) { if (Fill.active) resetVideoFill(true); return; }
    const full = isBiliFullscreen();
    if (full && CFG.fillEnabled) applyVideoFill();
    else if (!full && Fill.active) resetVideoFill(true);
    else if (full && !CFG.fillEnabled && Fill.active) resetVideoFill(true);
  }
  Bus.register('fullscreen', () => {
    if (!WebFull.toggle('F 键')) return;
    /*提示词跟随真实状态：旧版无论进退都弹「已切换网页全屏」，
       退出全屏后仍像停在「进入全屏」。等 B 站 toggle 落地后按实际状态给文案。 */
    setTimeout(() => {
      try {
        const on = isBiliFullscreen();
        toast(on ? '⛶ 已进入 B 站网页全屏 · 手指长按 2× / 左亮度 / 右音量'
                 : '⛶ 已退出网页全屏 · 恢复默认视图');
      } catch (e) {}
    }, 280);
    setTimeout(fillWatchdog, 200);
    setTimeout(fillWatchdog, 700);
  });
  
  Bus.register('fillToggle', () => {
    const order = ['auto', 'cover', 'contain'];
    CFG.fillMode = order[(order.indexOf(CFG.fillMode) + 1) % 3];
    save(); Fill.lastMode = '';
    if (Fill.active) updateVideoFill();
    render();
    toast('填充模式：' + ({ auto: '智能（横屏裁切 / 竖屏完整）', cover: '裁切铺满', contain: '适应（带黑边）' }[CFG.fillMode]));
  });
  Bus.register('fillReset', () => { resetVideoFill(true); toast('🧹 全屏状态已复位，video 样式已还原'); });

/* ── 快捷键命令实现 ── */
  Bus.register('rateUp', () => stepRate(1));
  Bus.register('rateDown', () => stepRate(-1));
  function stepRate(dir) {
    const v = curVideo || findVideo(); if (!v) return toast('未找到视频');
    const list = CFG.rateList.slice().sort((a, b) => a - b);
    const cur = (Rate.intent !== null && Rate.intent !== undefined)
      ? Number(Rate.intent) : v.playbackRate;
    /* 与工具栏 / 播放器共用同一套相邻档算法，不再各自写一份容差判断。 */
    const next = window.__IB_RATE_NEXT__
      ? window.__IB_RATE_NEXT__(cur, dir)
      : (dir > 0 ? list.find(r => r > cur + 1e-9) || list[list.length - 1]
                 : list.filter(r => r < cur - 1e-9).pop() || list[0]);
    window.__IB_RATE_SET_LIST__(list); if (window.__IB_RATE_SYNC__) window.__IB_RATE_SYNC__(next); Rate.apply(v, next, true);
  }
  /*残留倍速链路的唯一出口。所有换挡都汇到 Bus → Rate.apply，
     只弹一次 .ib-float-toast，不再有第二套写回与第二个居中 HUD。 */
  window.addEventListener('ib-rate-cmd', function (ev) {
    try {
      var d = Number(ev && ev.detail && ev.detail.dir) || 0;
      if (window.__IB_RATE_AUDIT__) window.__IB_RATE_AUDIT__.cmd++;
      if (d > 0) Bus.exec('rateUp');
      else if (d < 0) Bus.exec('rateDown');
      else Bus.exec('rateNormal');
    } catch (e) {}
  });
  window.addEventListener('ib-rate-set', function (ev) {
    try {
      var r = Number(ev && ev.detail && ev.detail.rate);
      if (!isFinite(r) || r <= 0) return;
      if (window.__IB_RATE_AUDIT__) window.__IB_RATE_AUDIT__.set++;
      Bus.exec('rate', r);
    } catch (e) {}
  });
  Bus.register('rate', r => { const v = findVideo(); if (!v) return toast('未找到视频'); Rate.apply(v, r, true); });
  Bus.register('rateNormal', () => {
    if (resetRateToNormal('手动命令')) toast('↩︎ 已回到 1× 原速（已清掉旧档位记忆）');
    else toast('倍速记忆已清空，画面倍速待视频加载后生效');
  });
  

  const Touch = {
    session: null, hudTimer: null,
    cfg() {
      return {
        enabled: !!CFG.touchRate,
        bvEnabled: !!CFG.touchBrightVolume,
        holdMs: Math.min(1200, Math.max(120, Number(CFG.touchHoldMs) || 280)),
        lockSec: Math.min(60, Math.max(3, Number(CFG.touchLockSec) || 10)),
        slidePx: Math.min(160, Math.max(16, Number(CFG.touchSlidePx) || 44)),
        slideLocks: !!CFG.touchSlideLocks
      };
    },
    hud() { return sr ? sr.querySelector('.ib-touch-hud') : null; },
    lockEl() { return sr ? sr.querySelector('.ib-rate-lock') : null; },
/* side=left / right / center；pct=0~1 时显示 B 站移动版风格细进度条 */
    showHud(main, sub, pct, side, sticky) {
      const h = this.hud(); if (!h) return;
      h.classList.remove('left', 'right', 'center');
      h.classList.add(side || 'center');
      const m = h.querySelector('.ib-th-main'), u = h.querySelector('.ib-th-sub');
      const bar = h.querySelector('.ib-th-bar');
      const fill = bar ? (bar.firstElementChild || bar.querySelector('i')) : null;
      if (m) m.textContent = main;
      if (u) u.textContent = sub || '';
      if (bar) bar.hidden = !(typeof pct === 'number');
      if (fill && typeof pct === 'number') fill.style.width = Math.max(0, Math.min(100, pct * 100)) + '%';
      h.hidden = false;
      raf(() => h.classList.add('on'));
      if (this.hudTimer) { clearTimeout(this.hudTimer); this.hudTimer = null; }
      if (!sticky) {
        this.hudTimer = setTimeout(() => {
          this.hudTimer = null;
          if (!this.session) this.hideHud();
        }, 1600);
      }
    },
    hideHud() {
      const h = this.hud(); if (h) { h.classList.remove('on'); h.hidden = true; }
      if (this.hudTimer) { clearTimeout(this.hudTimer); this.hudTimer = null; }
    },
    showLock(rate) {
      const b = this.lockEl(); if (!b) return;
      b.textContent = '🔒 ' + rate + '× · 点按解除';
      b.hidden = false;
    },
    hideLock() { const b = this.lockEl(); if (b) b.hidden = true; },
    isInteractive(t) {
      if (!t || !t.closest) return false;
      try {
        return !!t.closest('input,textarea,select,button,a,[contenteditable="true"],' +
          '[role="button"],[class*="bpe-"],' +
          '[class*="control-bottom"],[class*="ctrl-bottom"],[class*="ctrl-btn"],' +
          '[class*="ctrl-setting"],[class*="ctrl-quality"],[class*="ctrl-time"],' +
          '[class*="progress"],[class*="dm-input"],[class*="inputbar"],[class*="sendbar"],' +
          '[class*="bili-header"],[class*="nav-search"]');
      } catch (e) { return true; }
    },
/* 从当前 <video> 向上找播放器根，不依赖固定类名；顺手标记 touchzone */
    playerRoot() {
      const v = curVideo || findVideo();
      if (!v) return null;
      let best = null, n = v, hop = 0;
      while (n && hop < 8) {
        const cname = String(n.className || '');
        if (/bpx-player|bilib-player|player-(container|wrap|primary|video|area|row)/i.test(cname)) best = n;
        n = n.parentElement; hop++;
      }
      return best || v.parentElement || v;
    },
    ensureTouchZone() {
    if (TOUCH_OFF) return;   // 不给 video 父级加 touch-action:none
// 给 video 设 touch-action:none）。这个类不改任何定位 / 尺寸 / 层级，
      try {
        const v = curVideo || findVideo();
        const el = v && v.parentElement;
        if (el && el.classList && !el.classList.contains('ib-touchzone')) {
          el.classList.add('ib-touchzone');
          CORE.touchZoneEl = el;
          LOG('Touch', '已标记 video 父级 · 关闭 iPad 长按系统菜单');
        }
      } catch (e) {}
    },
    inVideoArea(e) {
      const t = e.target; if (!t) return false;
      if (this.isInteractiveStrict(t)) return false;
      const v = curVideo || findVideo() ||
        (document.querySelector ? document.querySelector('video') : null);
      if (!v || !v.getBoundingClientRect) return false;
      let r = null;
      try { r = v.getBoundingClientRect(); } catch (_) { return false; }
      const W = window.innerWidth || 1366, H = window.innerHeight || 1024;
      const x = e.clientX, y = e.clientY;
      const root = this.playerRoot();
      let rr = null;
      if (root && root.getBoundingClientRect) {
        try { rr = root.getBoundingClientRect(); } catch (_) {}
      }
//    只看这两个 rect，不用 isBiliFullscreen()（它可能被 body 之类的大祖先误命中）。
      if (r.width >= W * 0.86 && r.height >= H * 0.70) return true;
      if (rr && rr.width >= W * 0.90 && rr.height >= H * 0.85) return true;
//    用 left+width / top+height 计算边界，不依赖 DOMRect 的 right/bottom
//    （某些 WebKit 版本 / 伪对象可能不给这两个字段）。
      if (r.width > 0 && r.height > 0 &&
          x >= r.left - 14 && x <= r.left + r.width + 14 &&
          y >= r.top - 14 && y <= r.top + r.height + 14) return true;
      if (rr && rr.width > 0 && rr.height > 0 &&
          x >= rr.left && x <= rr.left + rr.width &&
          y >= rr.top && y <= rr.top + rr.height) return true;
      return false;
    },
    isInteractiveStrict(t) {
      if (!t || !t.closest) return false;
      try {
        return !!t.closest('input,textarea,select,button,a,[contenteditable="true"],' +
          '[role="button"],[class*="bpe-"],[class*="ctrl-btn"],[class*="progress"],' +
          '[class*="dm-input"],[class*="inputbar"],[class*="sendbar"]');
      } catch (e) { return true; }
    },
    canStart(e) {
      const c = this.cfg();
      const P = CORE.touchProbe;
      const rej = (r) => { P.lastReject = r; return false; };
      if (!CFG.enabled || !(c.enabled || c.bvEnabled)) return rej('总开关或触控开关关闭');
      if (this.session) return rej('已有手势会话');
      if (e.pointerType === 'mouse' && e.button !== 0) return rej('鼠标非左键');
      if (e.isPrimary === false) return rej('非主指针');
      if (e.touchCount && e.touchCount > 1) return rej('多指');
      if (CORE.officialHold && CORE.officialHold.active) return rej('官方长按 3× 期间让位');
      if (sr) {
        const panel = sr.querySelector('.ib-panel'), search = sr.querySelector('.ib-float-search');
        if ((panel && !panel.hidden) || (search && !search.hidden)) return rej('设置面板 / 搜索浮层打开');
      }
      const path = (e.composedPath && e.composedPath()) || [e.target];
      if (path.some(n => n && n === sr)) return rej('落在脚本自身 UI 内');
      if (typeof GestureLayer !== 'undefined' && GestureLayer.isHole(e.clientX, e.clientY))
        return rej('落在控件让行区（控制栏 / 输入框 / 进度条）');
      if (!this.inVideoArea(e)) return rej('落点不在 video / 播放器几何热区内');
      P.lastReject = null;
      P.startAccepted++;
      return true;
    },
    stepFrom(base, steps) {
      /*与快捷键 / 工具栏 / 播放器共用同一张表与相邻档算法，不再自己写一份 0.001 定位。 */
      const list = CFG.rateList.slice().sort((a, b) => a - b);
      try { window.__IB_RATE_SET_LIST__(list); } catch (e) {}
      let cur = Number(base) || 1;
      const dir = steps >= 0 ? 1 : -1;
      const n = Math.min(8, Math.abs(steps));
      for (let i = 0; i < n; i++) {
        cur = window.__IB_RATE_NEXT__ ? window.__IB_RATE_NEXT__(cur, dir)
          : (dir > 0 ? list.find(r => r > cur + 1e-9) || list[list.length - 1]
                     : list.filter(r => r < cur - 1e-9).pop() || list[0]);
      }
      return cur;
    },
    start(e) {
      if (TOUCH_OFF) return;   
      if (!this.canStart(e)) return;
      const v = curVideo || findVideo() || (document.querySelector ? document.querySelector('video') : null);
      if (!v) { LOG('Touch', '未找到 <video>，本次手势不启动'); return; }
      this.ensureTouchZone();
      const c = this.cfg();
      const locked = Number(CFG.touchLockRate) || 0;
      CORE.touchLock = { rate: locked };
      const s = this.session = {
        pointerId: e.pointerId, source: e.kind === 'touch' ? 'touch' : 'pointer',
        touchSeen: e.kind === 'touch', startY: e.clientY, startX: e.clientX,
        baseRate: v.playbackRate, lockedRate: locked,
        rateBase: locked > 0 ? 1 : 2, targetRate: locked > 0 ? 1 : 2,
        mode: 'pending', active: false, moved: false, slidRate: false, slidDown: false,
        steps: 0, startedAt: Date.now(), video: v,
        brightBase: CORE.bright.value, volBase: v.volume,
        holdTimer: null, lockTimer: null, tickTimer: null
      };
      CORE.touchRate = { active: false, session: 'pending', rate: s.baseRate };
      s.holdTimer = setTimeout(() => this.activateRate(s), c.holdMs);
      s.lockTimer = setTimeout(() => this.lockNow(s, '按住到时'), c.lockSec * 1000);
      LOG('Touch', '按下画面 · 待判长按 / 左右分区滑动');
    },
/* 长按到时：未锁定→临时 2×；已锁定→临时回 1× 原速 */
    activateRate(s) {
      if (this.session !== s || s.active || s.mode !== 'pending') return;
      if (!this.cfg().enabled) { s.mode = 'none'; return; }
      s.mode = 'rate'; s.active = true;
      s.video = curVideo || findVideo() || s.video;
      CORE.touchRate = { active: true, session: s.lockedRate > 0 ? 'hold-normal' : 'hold', rate: s.rateBase };
      Rate.set(s.video, s.rateBase, { quiet: true, tag: '触控' });
      const c = this.cfg();
      if (s.lockedRate > 0) {
        this.showHud(H('rate_temp'), H('rate_temp_sub', { v: s.lockedRate }), null, 'center', true);
      } else {
        this.showHud(H('rate_2x', { v: 2 }), H('rate_2x_sub', { b: s.baseRate }), null, 'center', true);
      }
      s.tickTimer = setInterval(() => {
        if (this.session !== s || s.locked) { clearInterval(s.tickTimer); s.tickTimer = null; return; }
        const left = Math.max(0, c.lockSec - Math.floor((Date.now() - s.startedAt) / 1000));
        if (!s.slidDown && !s.slidRate && left > 0) {
          this.showHud(s.lockedRate > 0 ? H('rate_hold') : H('rate_hold_fast', { v: s.targetRate }),
            H('rate_hold_sub', { n: left }), null, 'center', true);
        }
      }, 1000);
      LOG('Touch', s.lockedRate > 0 ? '已锁定态长按 → 临时回 1×（松手恢复锁定档）' : '已进入临时 2×');
    },
/* 未到长按时长就滑动 → 左半屏亮度 / 右半屏音量，完全不碰倍速 */
    startSlide(s, e) {
      const c = this.cfg();
      if (s.holdTimer) { clearTimeout(s.holdTimer); s.holdTimer = null; }
      if (s.lockTimer) { clearTimeout(s.lockTimer); s.lockTimer = null; }
      if (!c.bvEnabled) { s.mode = 'none'; return; }
      s.mode = (s.startX < (window.innerWidth || 1366) / 2) ? 'bright' : 'volume';
      CORE.touchRate = { active: false, session: s.mode, rate: s.baseRate };
      LOG('Touch', '进入' + (s.mode === 'bright' ? '左半屏亮度' : '右半屏音量') + '手势');
    },
    applySlide(s, e) {
      const dy = s.startY - e.clientY;
      if (s.mode === 'bright') {
        const x = Math.max(0.3, Math.min(1.6, s.brightBase + dy / 300));
        CORE.bright.value = x;
        document.documentElement.classList.add('ib-bright');
           if (CFG.brightSmooth !== false) { if (!this._b412raf) { this._b412raf = requestAnimationFrame(() => { this._b412raf = 0; try { document.documentElement.style.setProperty('--ib-bright', String(Number(CORE.bright.value.toFixed(4)))); } catch (e2) {} }); } } else { document.documentElement.style.setProperty('--ib-bright', x.toFixed(2)); }
        this.showHud(H('brightness', { v: Math.round(x / 1.6 * 100) }),
          H('brightness_sub'), x / 1.6, 'left');
      } else if (s.mode === 'volume') {
        const v = curVideo || findVideo() || s.video;
        if (volumeIsSettable()) {
          const x = Math.max(0, Math.min(1, s.volBase + dy / 300));
          CORE.applyingVolume = true;
          try { v.volume = x; } catch (_) {}
          setTimeout(() => { CORE.applyingVolume = false; }, 0);
          this.showHud(H('volume', { v: Math.round(x * 100) }), H('volume_sub'), x, 'right');
        } else {
          this.showHud(H('volume_system'), H('volume_system_sub'), null, 'right');
        }
      }
    },
    move(e) {
      const s = this.session;
      if (!s) return;
      const c = this.cfg();
      const dy = s.startY - e.clientY;
      if (s.mode === 'pending' && !s.active) {
        if (Math.abs(dy) < 12) {
          if (Math.abs(e.clientX - s.startX) > 24) {
            s.moved = true; s.mode = 'none';
            [s.holdTimer, s.lockTimer].forEach(t => { if (t) { clearTimeout(t); } });
            s.holdTimer = s.lockTimer = null;
          }
          return;
        }
        s.moved = true;
        this.startSlide(s, e);
      }
      if (s.mode === 'bright' || s.mode === 'volume') { this.applySlide(s, e); return; }
      if (s.mode !== 'rate' || !s.active) return;
      const steps = Math.max(-8, Math.min(8, Math.trunc(dy / c.slidePx)));
      if (steps === s.steps) return;
      s.steps = steps;
      if (steps < 0) {
        s.slidDown = true; s.slidRate = false;
        s.targetRate = 1;
        this.showHud(H('rate_slide'), H('rate_slide_sub'), null, 'center', true);
        LOG('Touch', '下滑 → 松手将解除锁定回到 1×');
        return;
      }
      if (steps === 0) return;
      s.slidRate = true; s.slidDown = false;
      s.targetRate = this.stepFrom(s.rateBase, steps);
      s.video = curVideo || findVideo() || s.video;
      Rate.set(s.video, s.targetRate, { quiet: true, tag: '触控升档' });
      CORE.touchRate = { active: true, session: 'hold', rate: s.targetRate };
      this.showHud('⚡ ' + s.targetRate + '×', '松手锁定当前档 · 上滑继续升', null, 'center', true);
      LOG('Touch', '上滑 ' + steps + ' 档 → ' + s.targetRate + '×');
    },
    lockNow(s, why) {
      if (this.session !== s || s.locked || s.mode !== 'rate') return;
      if (!s.active) this.activateRate(s);
      if (s.slidDown) return;                       // 下滑松手才解锁，不被定时锁定抢先
      s.locked = true;
      const rate = s.slidRate ? s.targetRate : s.rateBase;
      CFG.rate = rate; CFG.touchLockRate = rate; save();
      CORE.touchLock = { rate: rate };
      CORE.touchRate = { active: true, session: 'locked', rate: rate };
      s.video = curVideo || findVideo() || s.video;
      Rate.set(s.video, rate, { quiet: true, tag: '触控锁定' });
      this.showHud(rate === 1 ? '🔓 已回到 1× 原速' : '🔒 已锁定 ' + rate + '×',
        rate === 1 ? '原速已生效' : '松手仍保持 · 长按可临时回原速', null, 'center', true);
      if (rate !== 1) this.showLock(rate); else this.hideLock();
      toast(rate === 1 ? '🔓 已回到 1× 原速' : '🔒 已锁定 ' + rate + '×（' + why + '）');
      LOG('Touch', '倍速已锁定 ' + rate + '× · ' + why);
    },
    unlockToNormal(s) {
      CFG.rate = 1; CFG.touchLockRate = 0; save();
      CORE.touchLock = { rate: 0 };
      s.video = curVideo || findVideo() || s.video;
      Rate.set(s.video, 1, { quiet: true, tag: '下滑解锁' });
      this.hideLock();
      return 1;
    },
    end(e, cancelled) {
      const s = this.session;
      if (!s) return;
      if (cancelled && s.mode === 'rate' && s.active) cancelled = false;
      this.session = null;
      [s.holdTimer, s.lockTimer].forEach(t => { if (t) clearTimeout(t); });
      if (s.tickTimer) { clearInterval(s.tickTimer); s.tickTimer = null; }
      const c = this.cfg();
      let result = '短按 / 未触发', finalRate = s.baseRate;

      if (s.mode === 'bright' || s.mode === 'volume') {
        result = s.mode === 'bright' ? '亮度已调整（画面视觉）' : '音量手势（iPad 由系统控制）';
        finalRate = s.baseRate;
        CORE.touchDiag = { at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          result: result, mode: s.mode, source: s.source, touchSeen: s.touchSeen,
          bright: CORE.bright.value, volumeSettable: volumeIsSettable() };
      } else if (s.mode === 'rate' && s.active) {
        s.video = curVideo || findVideo() || s.video;
        if (!cancelled && s.slidDown) {
          finalRate = this.unlockToNormal(s);
          result = '下滑松手 → 已解除锁定回到 1×';
        } else if (!cancelled && s.locked) {
          finalRate = Number(CFG.touchLockRate) || s.rateBase;
          Rate.set(s.video, finalRate, { quiet: true, tag: '锁定保持' });
          if (finalRate !== 1) this.showLock(finalRate);
          result = '锁定保持 ' + finalRate + '×';
        } else if (!cancelled && s.slidRate && c.slideLocks) {
          finalRate = s.targetRate;
          CFG.rate = finalRate; CFG.touchLockRate = finalRate; save();
          CORE.touchLock = { rate: finalRate };
          Rate.set(s.video, finalRate, { quiet: true, tag: '上滑锁定' });
          this.showLock(finalRate);
          result = '上滑松手 → 已锁定 ' + finalRate + '×';
        } else {
// 纯长按：松手恢复「手势前状态」——已锁定回锁定档，未锁定回原档
          finalRate = s.lockedRate > 0 ? s.lockedRate : s.baseRate;
          Rate.set(s.video, finalRate, { quiet: true, tag: '松手恢复' });
          if (s.lockedRate > 0) this.showLock(s.lockedRate); else this.hideLock();
          result = cancelled ? '系统打断 → 已恢复手势前状态'
            : (s.lockedRate > 0 ? '临时原速结束 → 恢复锁定 ' + finalRate + '×' : '临时 2× 结束 → 恢复 ' + finalRate + '×');
        }
        CORE.touchDiag = { at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          result: result, rate: finalRate, baseRate: s.baseRate,
          lockedRate: s.lockedRate, steps: s.steps, downSlide: s.slidDown,
          source: s.source, touchSeen: s.touchSeen };
      }
      this.hideHud();
      CORE.touchRate = { active: false, session: 'idle', rate: finalRate };
      LOG('Touch', (cancelled ? '手势结束（打断）→ ' : '松手 → ') + result);
    },
    unlock(why) {
      if (this.session) this.end(null, true);
      CFG.rate = 1; CFG.touchLockRate = 0; save();
      CORE.touchLock = { rate: 0 };
      const v = curVideo || findVideo();
      if (v) Rate.set(v, 1, { quiet: true, immediate: true, tag: '解除锁定' });
      this.hideLock(); this.hideHud();
      CORE.touchRate = { active: false, session: 'idle', rate: 1 };
      CORE.touchDiag = Object.assign({}, CORE.touchDiag || {}, {
        unlockedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        unlockedTo: 1, unlockReason: why || '手动'
      });
      toast('🔓 已解除锁定 · 回到 1× 原速');
      LOG('Touch', '解除锁定 → 1× · ' + (why || '手动'));
    },
    resetBright() {
      CORE.bright.value = 1;
      try {
        document.documentElement.classList.remove('ib-bright');
        document.documentElement.style.removeProperty('--ib-bright');
      } catch (e) {}
      this.showHud('亮度已复位 100%', '画面视觉亮度恢复默认', 1 / 1.6, 'left');
    }
  };
  function touchEv(e, type) {
    const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || {};
    return {
      type: type, kind: 'touch',
      clientY: t.clientY !== undefined ? t.clientY : (e.clientY || 0),
      clientX: t.clientX !== undefined ? t.clientX : (e.clientX || 0),
      target: e.target, pointerId: 'touch', pointerType: 'touch', isPrimary: true, button: 0,
      touchCount: (e.touches && e.touches.length) || (e.changedTouches && e.changedTouches.length) || 0,
      composedPath: () => (e.composedPath ? e.composedPath() : [e.target]), _raw: e
    };
  }
  function installTouchLayer(target, label) {
    if (TOUCH_OFF) return;   
    if (!target || !target.addEventListener || target.__bpeLayer === label) return;
    target.__bpeLayer = label;
    const bump = (kind) => {
      const P = CORE.touchProbe;
      P[label]++; P.lastLayer = label;
      if (kind === 'pointerdown') P.pointerdown++;
      if (kind === 'touchstart') P.touchstart++;
    };
    const on = (type, passive, fn) => target.addEventListener(type, e => {
      bump(type);
      fn(e, type);
    }, { capture: true, passive: passive });
    on('pointerdown', true, e => Touch.start(e));
    on('pointermove', true, e => Touch.move(e));
    on('pointerup', true, e => Touch.end(e, false));
    on('pointercancel', true, e => {
      const s = Touch.session;
      if (s && s.touchSeen) return;      // 触屏通道仍在继续，交给 touchend 结算
      Touch.end(e, true);
    });
    on('touchstart', true, e => {
      const ev = touchEv(e, 'touchstart');
      const s = Touch.session;
      if (s) { s.touchSeen = true; s.source = 'touch'; s.startY = ev.clientY; s.startX = ev.clientX; return; }
      Touch.start(ev);
    });
    on('touchmove', false, e => {
      Touch.move(touchEv(e, 'touchmove'));
      const s = Touch.session;
      if (s && (s.active || s.mode === 'bright' || s.mode === 'volume')) {
        try { e.preventDefault(); } catch (_) {}
      }
    });
    on('touchend', true, e => Touch.end(touchEv(e, 'touchend'), false));
    on('touchcancel', true, e => Touch.end(touchEv(e, 'touchcancel'), true));
    LOG('Touch', '触控层已安装 · ' + label);
  }
// 这里只装 document 层；元素层在 attachVideo() 里绑定。
  installTouchLayer(document, 'document');
  window.addEventListener('blur', () => { if (Touch.session) Touch.end(null, true); });
  Bus.register('touchUnlock', () => Touch.unlock('徽标 / 设置 / 菜单'));
  Bus.register('brightReset', () => Touch.resetBright());
  

  const nap = ms => new Promise(r => setTimeout(r, ms));
  function isHomeFeedPage() {
    try {
      const u = new URL(location.href);
      const onHome = u.hostname === 'www.bilibili.com' &&
        (u.pathname === '/' || u.pathname === '' || u.pathname === '/index.html' || u.pathname === '/index.php');
      if (onHome) return true;
      return !!firstMatch(['button.roll-btn', '.feed-roll-btn', '.bili-feed-card .roll-btn', '.primary-btn.roll-btn']);
    } catch (e) { return false; }
  }
  function feedSnapshot() {
    const ids = [], titles = [];
    collectRoots().forEach(r => {
      try {
        Array.from(r.querySelectorAll('a[href*="/video/"]')).forEach(a => {
          const m = String(a.getAttribute('href') || '').match(/(BV[0-9A-Za-z]{10}|av\d+)/i);
          if (m) ids.push(m[1]);
        });
      } catch (e) {}
      try {
        Array.from(r.querySelectorAll('[data-bvid], [data-aid]')).forEach(el => {
          const v = el.getAttribute('data-bvid') || el.getAttribute('data-aid');
          if (v) ids.push(String(v));
        });
      } catch (e) {}
      try {
        Array.from(r.querySelectorAll('.bili-video-card__info--tit, .bili-video-card__title, [class*="video-card"] [class*="title"]'))
          .forEach(t => { const s = String(t.textContent || '').trim(); if (s) titles.push(s); });
      } catch (e) {}
    });
// 只取首屏前 12 张：滚动懒加载追加在末尾，不会被误判成「换一换成功」
    return { ids: Array.from(new Set(ids)).slice(0, 12), titles: Array.from(new Set(titles)).slice(0, 12) };
  }
  function feedVerifiable(s) { return !!s && (s.ids.length + s.titles.length) >= 4; }
  function feedChanged(a, b) {
    if (!feedVerifiable(a) || !feedVerifiable(b)) return false;
    return a.ids.join(',') !== b.ids.join(',') || a.titles.join('|') !== b.titles.join('|');
  }
  function elVisible(el) {
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('player.videoVisible'); return false; }
    if (el.disabled) return false;
    try { if (el.closest && el.closest('#ib-root, .ib-panel, .ib-dock')) return false; } catch (e) {}
    try {
      const cs = window.getComputedStyle ? getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)) return false;
    } catch (e) {}
    try {
      const r = el.getBoundingClientRect && el.getBoundingClientRect();
      if (r && r.width === 0 && r.height === 0) return false;
    } catch (e) {}
    return true;
  }
  function findRollButton(diag) {
    const sels = [
      'button.roll-btn', '.primary-btn.roll-btn', '.feed-roll-btn',
      '.bili-feed-card .roll-btn', '[class*="roll-btn"]',
      'button[title*="换一换"]', 'button[aria-label*="换一换"]', '[aria-label*="换一换"]'
    ];
    const raw = [];
    sels.forEach(s => {
      try { (deepFind(s) || []).forEach(el => { if (raw.indexOf(el) < 0) raw.push(el); }); } catch (e) {}
    });
    try {
      (deepFind('button, a, [role="button"]') || []).forEach(el => {
        const t = String(el.textContent || '').trim();
        if ((t === '换一换' || t === '刷新内容') && raw.indexOf(el) < 0) raw.push(el);
      });
    } catch (e) {}
    diag.candidates = raw.length;
    const seen = [];
    for (const el of raw) {
// 外层 div 不算按钮：向内找真实可点元素
      let target = el;
      try {
        if (!el.matches || !el.matches('button, a, [role="button"]')) {
          target = el.querySelector('button, a, [role="button"]') || el;
        }
      } catch (e) { target = el; }
      if (seen.indexOf(target) >= 0) continue;
      seen.push(target);
      if (!elVisible(target)) continue;
      diag.button = {
        sel: (typeof el.matches === 'function' && el.matches('button.roll-btn')) ? 'button.roll-btn' : 'dom',
        tag: target.tagName, cls: String(target.className || '').slice(0, 90),
        text: String(target.textContent || '').trim().slice(0, 30),
        html: String(target.outerHTML || '').slice(0, 200)
      };
      return target;
    }
    return null;
  }
  function fullClick(el, diag) {
    const base = { bubbles: true, cancelable: true, composed: true };
    const done = [];
    try { el.scrollIntoView && el.scrollIntoView({ block: 'center' }); } catch (e) {}
    try { el.focus && el.focus(); } catch (e) {}
    const emit = (Ctor, type, extra) => {
      try { el.dispatchEvent(new Ctor(type, Object.assign({}, base, extra || {}))); done.push(type); } catch (e) {}
    };
    const PE = (typeof PointerEvent === 'function') ? PointerEvent : null;
    if (PE) {
      emit(PE, 'pointerdown', { pointerId: 1, pointerType: 'mouse', isPrimary: true });
      emit(PE, 'pointerup', { pointerId: 1, pointerType: 'mouse', isPrimary: true });
    }
    emit(MouseEvent, 'mousedown'); emit(MouseEvent, 'mouseup'); emit(MouseEvent, 'click');
    diag.fullClick = done.join('>');
  }
  async function waitFeedChange(before, ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      await nap(250);
      const cur = feedSnapshot();
      if (feedChanged(before, cur)) return cur;
    }
    return feedSnapshot();
  }
  Bus.register('refresh', async () => {
    if (CORE.refreshLock) return toast('⏳ 正在确认推荐是否刷新，稍等一下');
    CORE.refreshLock = true;
    const diag = {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      href: location.href, path: location.pathname, candidates: 0,
      button: null, steps: [], before: null, after: null, result: ''
    };
    try {
      const home = isHomeFeedPage();
      diag.home = home;
      if (!home) {
        diag.result = '不在首页';
        CORE.refreshDiag = diag;
        toast('️ R 只在 B 站首页刷新推荐；当前在 ' + location.pathname + '（视频页右侧推荐没有「换一换」）');
        return;
      }
      const before = feedSnapshot();
      diag.before = { ids: before.ids.slice(0, 6), titles: before.titles.slice(0, 3), verifiable: feedVerifiable(before) };
      if (!feedVerifiable(before)) {
        diag.result = '推荐卡片未加载';
        CORE.refreshDiag = diag;
        toast('️ 还没读到首页推荐卡片，等页面加载完再按 R（不会假装已刷新）');
        return;
      }
      const btn = findRollButton(diag);
      if (!btn) {
        diag.result = '未找到换一换';
        CORE.refreshDiag = diag;
        toast('️ 没找到「换一换」按钮，未执行刷新 · 可复制「刷新诊断」给我定位');
        return;
      }
      try { btn.click(); diag.steps.push('native click'); } catch (e) { diag.steps.push('native click 失败：' + e.message); }
      let after = await waitFeedChange(before, 1400);
      if (!feedChanged(before, after)) {
        fullClick(btn, diag); diag.steps.push('fullClick');
        after = await waitFeedChange(before, 1800);
      }
      if (!feedChanged(before, after)) {
        let inner = null;
        try { inner = btn.querySelector('svg, i, span, [class*="icon"]'); } catch (e) {}
        if (inner && elVisible(inner)) { fullClick(inner, diag); diag.steps.push('inner fullClick'); after = await waitFeedChange(before, 1600); }
      }
      diag.after = { ids: after.ids.slice(0, 6), titles: after.titles.slice(0, 3), verifiable: feedVerifiable(after) };
      if (feedChanged(before, after)) {
        const goneIds = before.ids.filter(x => after.ids.indexOf(x) < 0).length;
        const goneTitles = before.titles.filter(x => after.titles.indexOf(x) < 0).length;
        const gone = Math.max(goneIds, goneTitles);
        diag.result = '已刷新并验证';
        diag.changed = gone;
        CORE.refreshDiag = diag;
        toast(gone ? ('✅ 推荐已刷新（首屏 ' + gone + ' 张卡片已换掉，已核对列表）')
                   : '✅ 推荐已刷新（首屏卡片内容已变化，已核对列表）');
        LOG('Refresh', '卡片列表已变化 · ' + diag.steps.join(' → '));
      } else {
        diag.result = '已点击但列表未变';
        CORE.refreshDiag = diag;
        toast('️ 已点「换一换」但推荐列表没变化，未报成功 · 复制「刷新诊断」给我定位');
        LOG('Refresh', '点击后未检测到卡片变化 · ' + diag.steps.join(' → '));
      }
    } finally { CORE.refreshLock = false; }
  });
  
  const DM_SW_BTN = '.bpx-player-ctrl-btn.bpx-player-ctrl-danmaku-switch';
  const DM_SW_INPUT = '.bui-danmaku-switch-input, input.bui-switch-input';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function dmSwNodes() {
    const btn = firstMatch([
      DM_SW_BTN,
      '.bpx-player-ctrl-danmaku-switch', '.bui-danmaku-switch',   // 次级：去掉外层容器
      '.bpx-player-ctrl-danmaku', '.bilib-player-video-danmaku-switch'  
    ]);
    let input = null;
    if (btn) { try { input = btn.querySelector(DM_SW_INPUT); } catch (e) {} }
    if (!input) input = firstMatch([DM_SW_INPUT]);
    return { btn, input };
  }
  function dmToastText(after) {
    let st = 'off';
    try {
      if (window.__IB_DM_STATE__) st = window.__IB_DM_STATE__();
      else if (after && after.on === true) st = 'on';
    } catch (e) { if (after && after.on === true) st = 'on'; }
    try { return window.__IB_DM_TEXT__(st); }
    catch (e) { return st === 'on' ? '弹幕已开' : (st === 'half' ? '弹幕已半开' : '弹幕已关'); }
  }
  function dmSwState(n) {
    if (n && n.input) return { on: !!n.input.checked, via: 'input.checked' };
    if (n && n.btn) return {
      on: n.btn.classList.contains('bpx-state-active') ||
        n.btn.getAttribute('data-active') === 'true' ||
        n.btn.getAttribute('aria-checked') === 'true',
      via: 'bpx-state-active'
    };
    return { on: null, via: 'none' };
  }
  function waitDmSw(timeout) {
    return new Promise(resolve => {
      const t0 = Date.now();
      const tick = () => {
        const n = dmSwNodes();
        if (n.btn) return resolve(n);
        if (Date.now() - t0 >= timeout) return resolve(null);
        setTimeout(tick, 200);
      };
      tick();
    });
  }
  function fireFullClick(el) {
    const o = { bubbles: true, cancelable: true, view: window, pointerId: 1, pointerType: 'mouse', isPrimary: true };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(type => {
      try {
        const Ctor = type.indexOf('pointer') === 0 && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
        el.dispatchEvent(new Ctor(type, o));
      } catch (e) { try { el.dispatchEvent(new MouseEvent(type, o)); } catch (_) {} }
    });
  }
  function dmSwSnapshot(n) {
    return {
      btnHTML: n && n.btn ? String(n.btn.outerHTML || '').slice(0, 200) : null,
      inputHTML: n && n.input ? String(n.input.outerHTML || '').slice(0, 160) : null,
      cls: n && n.btn ? String(n.btn.className || '') : null
    };
  }
  Bus.register('danmu', async () => {
    try {
      const n = await waitDmSw(10000);
      if (!n || !n.btn) {
        CORE.switchDiag = { result: '按钮未挂载', hint: '等播放器控制栏出现再按 D；或点 🎛 → 教程/诊断 复制诊断' };
        toast('弹幕开关按钮未挂载，请等播放器加载完再按 D');
        LOG('DanmuSwitch', '按钮未挂载（10 秒内）'); render(); return;
      }
      const snap = dmSwSnapshot(n);
      const before = dmSwState(n);
      const diag = Object.assign({ result: '进行中', attempts: [] }, snap,
        { stateVia: before.via, before: before.on, after: null,
          dmNodes: (() => { try { return document.querySelectorAll('.bpx-player-dm-root, .bpx-dm, [class*="danmaku-layer"]').length; } catch (e) { return -1; } })() });
      CORE.switchDiag = diag;
      try { n.btn.click(); } catch (e) {}
      diag.attempts.push('btn.click');
      await sleep(300);
      let cur = dmSwNodes(), after = dmSwState(cur);
      if (before.on !== null && after.on === before.on && n.input) {
        try { n.input.click(); } catch (e) {}
        diag.attempts.push('input.click');
        await sleep(320);
        cur = dmSwNodes(); after = dmSwState(cur);
      }
      if (before.on !== null && after.on === before.on) {
        fireFullClick(n.btn);
        diag.attempts.push('full-pointer-sequence');
        await sleep(360);
        cur = dmSwNodes(); after = dmSwState(cur);
      }
      if (before.on !== null && after.on === before.on) {
        await sleep(700);
        cur = dmSwNodes(); after = dmSwState(cur);
      }
      diag.after = after.on;
      diag.result = before.on === null ? '页面未提供可读状态' :
        (after.on !== before.on ? '已切换并验证' : '点击成功但未验证状态');
      CORE.switchDiag = diag;
      if (diag.result === '已切换并验证') {
        toast(dmToastText(after));
      } else if (diag.result === '页面未提供可读状态') {
        toast('已点击弹幕开关 · 页面未提供可读状态，请观察画面是否变化');
      } else {
        toast('️ 已点击但状态未变（' + before.via + ' 仍是 ' + before.on + '）→ 🎛 教程/诊断 看开关诊断');
      }
      LOG('DanmuSwitch', diag.result + ' · ' + diag.attempts.join(' → ') +
        ' · before=' + before.on + ' after=' + after.on);
      render();
    } catch (e) {
      LOG('DanmuSwitch', '异常：' + e.message);
      toast('弹幕开关异常：' + e.message);
    }
  });
/* 备用：个人弹幕配置接口的 dm_switch。社区文档确认外链播放器 danmaku=false，
     站内 bpx-player 是否立即生效未验证 —— 所以只做显式按钮，不自动调用。 */
  Bus.register('danmuBackup', async () => {
    const csrf = getCookie('bili_jct');
    if (!csrf) return toast('未读取到 bili_jct，请先登录');
    toast('正在尝试「接口关弹幕」备用通道…');
    try {
      const r = await biliPostSmart('/x/v2/dm/web/config', { dm_switch: false, csrf: csrf });
      toast(r && r.code === 0 ? '接口已返回成功（站内播放器是否即时生效需你观察画面）'
        : '接口未成功：' + ((r && r.message) || 'code ' + (r && r.code)));
      LOG('DanmuBackup', JSON.stringify({ code: r && r.code, msg: r && r.message }));
    } catch (e) { toast('备用通道失败：' + e.message); }
  });
  
  
  
  
  

  Bus.register('mute', () => {
    const v = findVideo(); if (!v) return toast('未找到视频');
    v.muted = !v.muted;
    CORE.userMuted = v.muted;
    CORE.userMutedExplicit = v.muted;
    CORE.biliAutoMuteUntil = 0;
    toast(v.muted ? '已静音（自动恢复已让位）' : '已取消静音');
  });
  Bus.register('triple', () => {
    if (CFG.confirmTriple) { showConfirm('确认对当前视频一键三连？', doTriple); return; }
    doTriple();
  });
  async function doPartialTriple(bvid, csrf, already) {
    const out = [];
    if (!already.like) {
      try {
        const r = await biliPostSmart('/x/web-interface/archive/like', { bvid: bvid, like: 1, csrf: csrf });
        out.push('赞' + (r && r.code === 0 ? '✓' : '✗'));
        LOG('Triple', '补点赞 code=' + (r && r.code));
      } catch (e) { out.push('赞✗'); }
    } else out.push('赞✓(已)');
    if (!already.fav) {
      let ok = false;
      try {
        const view = await biliFetch('https://api.bilibili.com/x/web-interface/view?bvid=' + encodeURIComponent(bvid));
        const aid = view && view.data && view.data.aid;
        const mid = getCookie('DedeUserID');
        const folders = await biliFetch('https://api.bilibili.com/x/v3/fav/folder/created/list-all?up_mid=' + mid + '&type=2');
        const list = folders && folders.data && (folders.data.list || folders.data);
        const mlid = Array.isArray(list) && list[0] && (list[0].id || list[0].media_id);
        if (aid && mlid) {
          const r = await biliPostSmart('/x/v3/fav/resource/deal', {
            rid: aid, type: 2, add_media_ids: mlid, del_media_ids: '', csrf: csrf
          });
          ok = !!(r && r.code === 0);
          LOG('Triple', '补收藏 code=' + (r && r.code));
        }
      } catch (e) { LOG('Triple', '补收藏接口异常：' + e.message); }
      if (!ok) {
// 接口拿不到收藏夹时，点 B 站自己的收藏按钮（会弹收藏夹面板，尽力自动确认）
        const btn = firstMatch(['.video-toolbar .collect', '[class*="toolbar"] [class*="collect"]',
          '[class*="toolbar"] [class*="favorite"]', '[class*="fav-btn"]', '[title*="收藏"]']);
        if (btn) {
          try {
            btn.click(); ok = true;
            setTimeout(() => {
              const yes = firstMatch(['[class*="fav"] [class*="confirm"]', '[class*="collect"] [class*="confirm"]',
                '.bili-dialog [class*="confirm"]', '[class*="fav-dialog"] [class*="btn primary"]']);
              if (yes) { try { yes.click(); } catch (e) {} }
              else toast('收藏面板已弹出，请点一下要存的收藏夹');
            }, 420);
          } catch (e) {}
        }
      }
      out.push('藏' + (ok ? '✓' : '✗请手动'));
    } else out.push('藏✓(已)');
    toast('已补做：' + out.join(' · ') + '（投币跳过：无硬币或接口失败）');
  }
  async function doTriple() {
    const bvid = currentBvid();
    const csrf = getCookie('bili_jct');
    if (!bvid) return toast('未识别当前视频 BV 号，请在视频页操作');
    if (!csrf) return toast('未读取到 bili_jct，请在 www.bilibili.com 重新登录后刷新');
    toast('正在三连…');
    try {
      const r = await biliPostSmart('/x/web-interface/archive/like/triple', { bvid: bvid, csrf: csrf });
      if (r && r.code === 0) {
        const d = r.data || {};
        toast('✅ 三连完成 · 赞' + (d.like ? '✓' : '✗') + ' 币' + (d.coin ? '✓' : '✗') + ' 藏' + (d.fav ? '✓' : '✗'));
        LOG('Triple', '官方接口成功 · ' + JSON.stringify(d));
        if (!d.coin || !d.like || !d.fav) await doPartialTriple(bvid, csrf, { like: !!d.like, fav: !!d.fav });
      } else {
        const msg = (r && r.message) || ('code ' + (r && r.code));
        toast('三连接口：' + msg + ' → 自动补做点赞 + 收藏');
        LOG('Triple', '接口返回 ' + (r && r.code) + ' ' + msg);
        await doPartialTriple(bvid, csrf, { like: false, fav: false });
      }
    } catch (e) {
      toast('三连请求失败：' + e.message + ' → 自动补做点赞 + 收藏');
      LOG('Triple', '失败：' + e.message);
      await doPartialTriple(bvid, csrf, { like: false, fav: false });
    }
  }
  Bus.register('learn', () => {
    CFG.learnMode = !CFG.learnMode;
    /*宽限期只用于开启后的高频扫描，不再用于「先隐藏未知分区」。 */
    CORE.focusGraceUntil = CFG.learnMode ? Date.now() + 2500 : 0;
    save(); applyCfg();
    if (CFG.learnMode) { try { scanCards(); } catch (e) {} }
    updateBar(); render();
    try { FocusDock.install(); } catch (e) {}
    toast(CFG.learnMode ? '专注模式已开启' : '已关闭专注模式，全部恢复');
  });

  /* ── 专注模式 Dock 按钮（同源重做） ─────────────────────────
     不再 createElement 一个「类 dock-item」：直接 cloneNode(true) 真实按钮，
     保留 scoped 属性 / 内部结构 / 原生皮肤，插进 .dock-content-inner 与
     其它按钮同列同级。之前用 createElement 且插到外层容器，才会在 Dock
     右边多出一个白色胶囊。 */
  /* ── 专注模式 Dock 按钮（常驻重做） ─────────────────────────
     真机上按钮消失的根因：① dock 由 Vue 晚渲染，首次 sync 时容器还不存在；
     ② Vue 的虚拟 DOM 在下次 patch 时会把外部 insertBefore 的节点摘掉。
     因此这里用「多级容器兜底 + MutationObserver 持续守护 + 低频重试」，
     按钮一旦掉出 DOM 立刻按原顺序挂回去；显隐只读脚本自己的开关，
     不再被原生 dockItemsConfig 里不存在的 Focus 项误判。 */
  /*与原生完全同构的线性「对焦框」图标（原生 dock 也是
     .dock-item-icon.dock-svg-icon 的 inline SVG，不再是三个实心同心圆）。 */
  const FOCUS_DOCK_SVG = '<svg class="dock-item-icon dock-svg-icon" viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="3.1"/>' +
    '<path d="M4 9V6a2 2 0 0 1 2-2h3 M20 9V6a2 2 0 0 0-2-2h-3 ' +
    'M4 15v3a2 2 0 0 0 2 2h3 M20 15v3a2 2 0 0 1-2 2h-3"/></svg>';
  const FocusDock = (function () {
  /* 4.1.10.2 伽马计划 P2R5 · A 级：补齐本 IIFE 内缺失的翻译函数；调用点字面量保持原样，避免切片/契约失效。 */
  function t(key) {
    try { var f = window.__IB_ZONE_T__; if (f) { var v = f(key); if (v && v !== key) return v; } } catch (e) {}
    return key;
  }
    let host = null, btn = null, mo = null, timer = 0, tries = 0, installed = false;
    const DIAG = { syncs: 0, found: 0, reattached: 0, missing: 0, last: null };
    
    function label() { try { return t('item_learnMode') || '专注模式'; } catch (e) { return '专注模式'; } }
    function config() {
      let show = CFG.dockFocusShow !== false;
      let order = Number(CFG.dockFocusOrder);
      if (!isFinite(order)) order = -1;
      return { show: show, order: order };
    }
    function roots() {
      const out = [document];
      try { cardRoots().forEach(function (r) { if (out.indexOf(r) < 0) out.push(r); }); } catch (e) {}
      try {
        document.querySelectorAll('*').forEach(function (el) {
          if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
        });
      } catch (e) {}
      return out;
    }
    /* 关键修正：上一版用「直接子元素里 class 含 dock-item」打分，可原生
       .dock-content-inner 的直接子元素是 span.b-tooltip-wrapper（按钮是孙子），
       得 0 分，兜底竟把某个 tooltip wrapper 当成容器返回，按钮被塞进别人 wrapper
       里 —— 图标叠样式 / 不弹文字 / Dock 撑宽 / 绿框错位全由此而来。
       本版只认包含 >=1 个 .dock-item 的 .dock-content-inner。 */
    function findDock() {
      let best = null, score = 0;
      const rs = roots();
      for (let i = 0; i < rs.length; i++) {
        const r = rs[i];
        if (!r || !r.querySelectorAll) continue;
        let list = [];
        try { list = r.querySelectorAll('.dock-content-inner, [class*="dock-content-inner"]'); } catch (e) {}
        for (let j = 0; j < list.length; j++) {
          const n = list[j].querySelectorAll('.dock-item').length;
          if (n > score) { score = n; best = list[j]; }
        }
      }
      DIAG.last = { dock: !!best, items: score, roots: rs.length };
      if (best) DIAG.found++;
      return best;
    }
    function make(sample) {
      let wrap = null;
      try {
        const p = sample && sample.parentElement;
        if (p && p.classList && p.classList.contains('b-tooltip-wrapper')) wrap = p.cloneNode(true);
      } catch (e) {}
      if (!wrap) {
        /* 兜底也 clone sample 本身，保留 scoped 属性与内部结构。 */
        wrap = document.createElement('span');
        wrap.className = 'b-tooltip-wrapper';
        const bb = sample ? sample.cloneNode(true) : document.createElement('button');
        if (!sample) bb.className = 'dock-item';
        wrap.appendChild(bb);
      }
      wrap.classList.add('ib-focus-dock-host');
      wrap.setAttribute('data-ib-focus-dock-host', '1');
      const b = wrap.querySelector('.dock-item') || wrap;
      /* 保留 data-v-* scoped 属性：原生皮肤才能生效。 */
      ['id', 'href', 'data-active', 'aria-pressed', 'aria-current',
       'data-key', 'key', 'data-layout-edit-direct'].forEach(function (k) {
        try { b.removeAttribute(k); } catch (e) {}
      });
      b.classList.remove('active', 'inactive');
      b.setAttribute('data-ib-focus-dock', '1');
      /* 编辑模式认这个按钮：有绿框、能点、能跳到「内容 › 专注模式」。 */
      b.setAttribute('data-layout-edit-target', 'dock-focus');
      b.setAttribute('data-layout-settings-menu', 'Content');
      b.setAttribute('data-layout-settings-page', 'focus');
      b.setAttribute('data-layout-settings-title-key', 'item_dockFocusShow');
      b.setAttribute('role', 'button');
      b.setAttribute('tabindex', '0');
      b.setAttribute('title', label());
      b.setAttribute('aria-label', label());
      let iw = b.querySelector('.dock-item-icon-wrap, [class*="dock-item-icon-wrap"]');
      if (!iw) {
        iw = document.createElement('span');
        iw.className = 'dock-item-icon-wrap';
        b.appendChild(iw);
      }
      iw.innerHTML = FOCUS_DOCK_SVG;
      /* 清掉 sample 图标自带的动画 / 角标，但保留 wrap 层的 tooltip。 */
      try {
        b.querySelectorAll('[class*="dock-anime"], [class*="badge"], [class*="sparkle"]').forEach(function (x) { x.remove(); });
      } catch (e) {}
      try {
        const tips = wrap.querySelectorAll('.b-tooltip');
        if (tips.length) {
          Array.prototype.forEach.call(tips, function (n) { n.textContent = label(); });
        } else {
          const tip = document.createElement('div');
          tip.className = 'b-tooltip b-tooltip--placement-left b-tooltip--type-default';
          tip.textContent = label();
          wrap.appendChild(tip);
        }
      } catch (e) {}
      b.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        try { Bus.exec('learn'); } catch (e) {}
      }, true);
      b.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          try { Bus.exec('learn'); } catch (e) {}
        }
      }, true);
      return { host: wrap, btn: b };
    }
    function siblingKey(x) {
      if (!x) return '';
      try {
        if (x.getAttribute) {
          const k = x.getAttribute('data-layout-edit-target');
          if (k) return k;
        }
        const t = x.querySelector && x.querySelector('[data-layout-edit-target]');
        if (t) return t.getAttribute('data-layout-edit-target') || '';
      } catch (e) {}
      return '';
    }
    function place(dock, obj, order) {
      const h = obj.host;
      if (h.parentNode !== dock) dock.appendChild(h);
      const kids = Array.prototype.filter.call(dock.children, function (x) {
        return x !== h && !x.hasAttribute('data-ib-focus-dock-host');
      });
      let ref = null;
      if (order >= 0) {
        ref = kids[Math.min(order, kids.length)] || null;
      } else {
        /* 默认位置：深色模式之后、设置之前。 */
        let settings = null, theme = null;
        kids.forEach(function (x) {
          const k = siblingKey(x);
          if (/^dock-settings$/i.test(k)) settings = x;
          if (/^dock-theme$/i.test(k) || /theme-mode/i.test(k)) theme = x;
        });
        if (settings) ref = settings;
        else if (theme && theme.nextElementSibling) ref = theme.nextElementSibling;
      }
      if (ref) { if (h.nextSibling !== ref) dock.insertBefore(h, ref); }
      else if (dock.lastElementChild !== h) dock.appendChild(h);
    }
    function editing() {
      try {
        return !!document.querySelector('.layout-edit-helper, .layout-edit-target-proxy') ||
          !!(document.getElementById('ib') && document.getElementById('ib').shadowRoot &&
             document.getElementById('ib').shadowRoot.querySelector('.layout-edit-helper'));
      } catch (e) { return false; }
    }
    function sync() {
      DIAG.syncs++;
      const cfg = config();
      if (!cfg.show) {
        if (host) host.style.setProperty('display', 'none', 'important');
        return;
      }
      let dock = host && host.parentNode ? host.parentNode : null;
      if (!dock || !host.isConnected || !btn || !btn.isConnected) {
        if (host && !host.isConnected) DIAG.reattached++;
        host = null; btn = null; dock = findDock();
      }
      if (!dock) { DIAG.missing++; return; }
      if (!host) {
        const made = make(dock.querySelector('.dock-item'));
        host = made.host; btn = made.btn;
      }
      /* 编辑模式期间不再反复搬动节点，绿框 bbox 才稳定。 */
      if (!editing()) place(dock, { host: host, btn: btn }, cfg.order);
      host.style.removeProperty('display');
      btn.classList.toggle('active', !!CFG.learnMode);
      btn.setAttribute('data-active', CFG.learnMode ? 'true' : 'false');
      btn.setAttribute('aria-pressed', CFG.learnMode ? 'true' : 'false');
      btn.title = (CFG.learnMode ? '✓ ' : '') + label();
      /* G-C2R3：字典在 L16860 赋值，早于它的 install/make 只能取到 key；
         sync 原本只刷 title，这里补齐 aria-label 与 tooltip，避免读屏/悬浮看到 key。 */
      try { btn.setAttribute('aria-label', label()); } catch (e) {}
      try {
        if (host && host.querySelectorAll) {
          var _tp = host.querySelectorAll('.b-tooltip');
          for (var _i = 0; _i < _tp.length; _i++) _tp[_i].textContent = label();
        }
      } catch (e) {}
      DIAG.last.dockReady = true;
      DIAG.last.btnConnected = btn.isConnected;
      DIAG.last.hostIsInner = /dock-content-inner/.test(String(dock.className || ''));
    }
    function guard() {
      try {
        if (typeof MutationObserver !== 'function' || mo) return;
        mo = new MutationObserver(function () {
          if (!host) return;
          if (!host.isConnected || !host.parentNode) { try { sync(); } catch (e) {} }
        });
        const targets = [document.documentElement];
        try {
          document.querySelectorAll('*').forEach(function (el) { if (el.shadowRoot) targets.push(el.shadowRoot); });
        } catch (e) {}
        targets.forEach(function (x) {
          try { mo.observe(x, { childList: true, subtree: true }); } catch (e) {}
        });
      } catch (e) {}
    }
    function install() {
      if (installed) { try { sync(); } catch (e) {} return; }
      installed = true;
      try { sync(); } catch (e) {}
      try { guard(); } catch (e) {}
      if (timer) return;
      const tick = function () {
        try { sync(); } catch (e) {}
        tries++;
        const found = !!(host && host.isConnected);
        timer = setTimeout(tick, found ? 3000 : (tries < 30 ? 700 : 3000));
      };
      timer = setTimeout(tick, 700);
      try { window.addEventListener('pageshow', function () { try { sync(); } catch (e) {} }); } catch (e) {}
    }
    return { sync: sync, install: install, diag: DIAG };
  })();
    (function () { var V = function () { try { return findVideo(); } catch (e) { return null; } }; var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }; var num = function (v, d, lo, hi) { var n = Number(v); return isFinite(n) ? clamp(n, lo, hi) : d; }; var click = function (sels, label) { var b = firstMatch(sels); if (!b) { toast('未找到「' + label + '」按钮，请在页面点一下'); return false; } try { b.click(); } catch (e) { return false; } return true; }; Bus.register('playPause', function () { var v = V(); if (!v) return; try { v.paused ? v.play() : v.pause(); } catch (e) {} }); Bus.register('seekBack', function () { var v = V(); if (!v) return; try { v.currentTime = clamp(v.currentTime - num(CFG.seekStep, 5, 1, 60), 0, v.duration || 1e9); } catch (e) {} }); Bus.register('seekFwd',  function () { var v = V(); if (!v) return; try { v.currentTime = clamp(v.currentTime + num(CFG.seekStep, 5, 1, 60), 0, v.duration || 1e9); } catch (e) {} }); Bus.register('volUp',    function () { var v = V(); if (!v) return; try { v.volume = clamp(v.volume + num(CFG.volStep, 10, 1, 50) / 100, 0, 1); } catch (e) {} }); Bus.register('volDn',    function () { var v = V(); if (!v) return; try { v.volume = clamp(v.volume - num(CFG.volStep, 10, 1, 50) / 100, 0, 1); } catch (e) {} }); Bus.register('rateSet1', function () { var v = V(); if (!v) return; try { v.playbackRate = 1; } catch (e) {} CFG.rate = 1; save(); }); Bus.register('rateSet2', function () { var v = V(); if (!v) return; try { v.playbackRate = 2; } catch (e) {} CFG.rate = 2; save(); }); Bus.register('like', function () { click(['.video-toolbar .like', '[class*="toolbar"] [class*="like"]', '#arc-toolbar-report [class*="like"]', '[title*="点赞"]'], '点赞'); }); Bus.register('coin', function () { click(['.video-toolbar .coin', '[class*="toolbar"] [class*="coin"]', '[title*="投币"]'], '投币'); }); Bus.register('fav',  function () { click(['.video-toolbar .collect', '[class*="toolbar"] [class*="collect"]', '[class*="fav-btn"]', '[title*="收藏"]'], '收藏'); }); Bus.register('follow', function () { click(['[class*="follow-btn"]', '.up-info [class*="follow"]', '[class*="btn-follow"]', '[title*="关注"]'], '关注'); }); Bus.register('tripleHold', function () { Bus.exec('triple'); }); Bus.register('prevPart', function () { click(['[class*="part"] [class*="prev"]', '[class*="eplist"] [class*="prev"]', '[title*="上一"]'], '上一 P'); }); Bus.register('nextPart', function () { click(['[class*="part"] [class*="next"]', '[class*="eplist"] [class*="next"]', '[title*="下一"]'], '下一 P'); }); Bus.register('wideMode', function () { click(['[class*="widescreen"]', '[title*="宽屏"]', '[title*="宽螢幕"]'], '宽屏'); }); })();
  function dockKeyOf(act) {
    const m = String(act || '').match(/^cmd:([A-Za-z0-9_]+)$/);
    if (!m) return '';
    return (CFG.shortcuts && CFG.shortcuts[m[1]]) || '';
  }
  function syncDockKeys() {
    if (!sr) return;
    try {
      $$('.ib-dock .ib-mini', sr).forEach(b => {
        const k = dockKeyOf(b.dataset.act);
        const badge = b.querySelector('.ib-mini-key');
        if (badge) badge.textContent = k;
        b.dataset.keyLabel = k;      // 诊断 / 冒烟可读，不影响界面
      });
    } catch (_) {}
  }
  const CONSOLE_GAP = 14;
  function clampCornerY(py, G, nearRight) {
    if (!nearRight) return py;
    const maxY = G.vh - G.H - CORNER_SAFE;
    return maxY > CONSOLE_GAP ? Math.min(py, maxY) : py;
  }
  function consoleGeom() {
    const fab = $('.ib-fab', sr);
    return {
      W: (fab && fab.offsetWidth) || 56,
      H: (fab && fab.offsetHeight) || 56,
      vw: window.innerWidth || 1366,
      vh: window.innerHeight || 1024
    };
  }
  function applyConsolePos(free, dragX, dragY) {
    const fab = $('.ib-fab', sr); if (!fab) return { px: 0, py: 0, up: true };
    const G = consoleGeom();
    const pos = CORE.consolePos;
    const side = (pos && pos.side === 'left') ? 'left' : 'right';
    const rawX = free ? dragX : (side === 'left' ? CONSOLE_GAP : G.vw - G.W - CONSOLE_GAP);
    const hasPos = !!(pos && isFinite(pos.y));
    const rawY = free ? dragY : (hasPos ? pos.y : Math.round((G.vh - G.H) / 2));
    const px = Math.max(6, Math.min(G.vw - G.W - 6, rawX));
    const nearRight = free ? (dragX + G.W / 2 > G.vw / 2) : (side === 'right');
    const py = clampCornerY(Math.max(CONSOLE_GAP, Math.min(G.vh - G.H - CONSOLE_GAP, rawY)), G, nearRight);
    fab.style.left = px + 'px'; fab.style.top = py + 'px';
    fab.style.right = 'auto'; fab.style.bottom = 'auto';

    try {
      const pb = $('.ib-pip-btn', sr);
      if (pb) {
        pb.style.left = (px + (G.W - 38) / 2) + 'px';
        pb.style.top = (py - 48) + 'px';
        pb.style.right = 'auto'; pb.style.bottom = 'auto';
      }
    } catch (_) {}

    const dock = $('.ib-dock', sr);
    if (!dock) return { px: px, py: py, up: true };
    const n = $$('.ib-dock .ib-mini', sr).length || 8;
    const dockH = Math.max(dock.offsetHeight || 0, n * 54);
    const above = py;                  // FAB 上方空间
    const below = G.vh - (py + G.H);   // FAB 下方空间
/* 优先向上（常规手感）；上方不够才向下；两边都不够选较大的一侧 */
    const up = (above >= dockH + 12) || (above >= below);
    dock.style.left = side === 'left' ? CONSOLE_GAP + 'px' : 'auto';
    dock.style.right = side === 'right' ? CONSOLE_GAP + 'px' : 'auto';
    dock.style.top = 'auto'; dock.style.bottom = 'auto';
    if (up) dock.style.bottom = (G.vh - py + 10) + 'px';
    else dock.style.top = (py + G.H + 10) + 'px';
    dock.classList.toggle('at-left', side === 'left');
    dock.classList.toggle('expand-down', !up);
    CORE.consoleDir = up ? 'up' : 'down';
    return { px: px, py: py, up: up };
  }
  function setupConsoleDrag() {
    const fab = $('.ib-fab', sr); if (!fab) return;
    try {
      const saved = Store.get('consolePos', null);
      if (saved && (saved.side === 'left' || saved.side === 'right') && isFinite(saved.y))
        CORE.consolePos = { side: saved.side, y: Number(saved.y) };
    } catch (_) {}
    applyConsolePos(false);
    let drag = null;
    const down = e => {
      if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
      try { e.preventDefault(); e.stopPropagation(); } catch (_) {}
      const r = fab.getBoundingClientRect ? fab.getBoundingClientRect() : { left: 0, top: 0 };
      drag = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false, x: r.left, y: r.top };
      fab.classList.add('dragging');
      try { if (fab.setPointerCapture && e.pointerId != null) fab.setPointerCapture(e.pointerId); } catch (_) {}
    };
    const move = e => {
      if (!drag) return;
/* CSS 已全局禁止选中；这里再拦一次默认行为，覆盖鼠标拖过文本的场景 */
      try { if (e.cancelable && e.preventDefault) e.preventDefault(); } catch (_) {}
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      const G = consoleGeom();
      const x = Math.max(6, Math.min(G.vw - G.W - 6, drag.ox + dx));
      const y = Math.max(6, Math.min(G.vh - G.H - 6, drag.oy + dy));
      drag.x = x; drag.y = y;
/* 拖动中不吸附，dock 也实时跟随，视觉上是一个整体 */
      applyConsolePos(true, x, y);
    };
    const up = () => {
      if (!drag) return;
      const d = drag; drag = null;
      fab.classList.remove('dragging');
      if (!d.moved) return;               // 没拖动 → 不拦 click，正常展开菜单
      const G = consoleGeom();
      const side = (d.x + G.W / 2 < G.vw / 2) ? 'left' : 'right';
      CORE.consolePos = { side: side, y: d.y };
      const r = applyConsolePos(false);
      CORE.consolePos.y = r.py;
      CORE.consoleDragAt = Date.now();
      CORE.dockToggledAt = Date.now();
      try { Store.set('consolePos', CORE.consolePos); } catch (_) {}
      LOG('Console', '已拖动并吸附到' + (side === 'left' ? '左' : '右') + '边缘 · 菜单' + (r.up ? '向上' : '向下') + '展开');
    };
    fab.addEventListener('pointerdown', down, { passive: false });
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    window.addEventListener('resize', () => { try { applyConsolePos(false); } catch (_) {} }, { passive: true });
    LOG('Console', '可拖动控制台已就绪 · 吸附边缘 / 菜单方向自适应');
  }
  function setDock(on) {
    const d = $('.ib-dock', sr);
    CORE.dockOpen = !!on;
    if (host) host.style.zIndex = '2147483647';
    if (d) {
      d.hidden = !on;
      if (on) d.style.zIndex = '2147483600';
    }
    if (on) { syncDockKeys(); try { applyConsolePos(false); } catch (_) {} }
  }
  Bus.register('dock', () => {
    const now = Date.now();
    if (now - (CORE.dockToggledAt || 0) < 320) return;   // 同一手势的重复 click 直接忽略
    CORE.dockToggledAt = now;
    setDock(!CORE.dockOpen);
  });
  Bus.register('loginCheck', async () => {
    const has = n => !!getCookie(n);
    const d = {
      host: location.hostname || (String(location.href).match(/\/\/(?:www\.)?([^/]+)/) || [])[1] || '?',
      bili_jct: has('bili_jct'), SESSDATA: has('SESSDATA'), DedeUserID: has('DedeUserID'),
      nav: '查询中…'
    };
    CORE.loginDiag = d; render();
    try {
      const r = await biliFetch('https://www.bilibili.com/x/web-interface/nav');
      d.nav = (r && r.code === 0) ? ((r.data && r.data.isLogin) ? '已登录' : '未登录') : ('code ' + (r && r.code));
    } catch (e) { d.nav = '查询失败：' + e.message; }
    CORE.loginDiag = d;
    const bad = (d.nav !== '已登录') || !d.SESSDATA || !d.bili_jct;
    toast('🔐 ' + d.nav + ' · ' + d.host + (bad ? ' → 建议用 www.bilibili.com 重新登录后刷新' : ' → 登录态正常，接口已走页面通道'));
    LOG('Login', JSON.stringify(d));
    render();
  });

  function stripTags(s) { return String(s == null ? '' : s).replace(/<[^>]*>/g, ''); }
  function openSearch() { return openFloatSearch(); }
  function closeSearch() {
    const box = $('.ib-float-search', sr); if (box) box.hidden = true;
    if (host) host.style.zIndex = '2147483647';
    CORE.floatSearch.open = false;
    CORE.floatSearch.suggest = []; CORE.floatSearch.sugIndex = -1;
    try { syncFloatFocusBlur(); } catch (e) {}   
  }
  const NS_INPUT_SEL = [
    '#nav-searchform input.nav-search-input', '.nav-search-input',
    '.center-search__bar input.nav-search-input', '.center-search__bar input',
    '#nav-searchform input', '.bili-header__search input',
    '.search-input-wrap input.search-input-el', 'input.search-input-el',
    'input.search-input', '[class*="search-input-wrap"] input',
    '[class*="nav-search"] input', 'input[placeholder*="搜索"]',
    'input[type="search"]'
  ];
  const NS_OPENER_SEL = [
    '.nav-search-btn', '#nav-searchform button', '.center-search__bar',
    '.bili-header__search', '[class*="search-entry"]',
    '[aria-label*="搜索"]', '.bili-header__bar [class*="search"]'
  ];
  const NS_PANEL_SEL = '.search-panel, [class*="search-panel"]';
  function nsSig(el) {
    return ((el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' +
      ((el.getAttribute && el.getAttribute('placeholder')) || '')).toLowerCase();
  }
  function nsInputOK(el) {
    if (!el || el.disabled || (el.tagName || '').toLowerCase() !== 'input') return false;
    if (el.classList && el.classList.contains('ib-search-input')) return false;  // 脚本自己的浮层
    if (/danmaku|dm-input|bpx-player-dm|弹幕/.test(nsSig(el))) return false;      // 官方弹幕框不抢
    return officialSearchInput(el);
  }
  function nsVisible(el) {
    try {
      const cs = getComputedStyle(el);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) return false;
    } catch (e) {}
    try {
      const r = el.getBoundingClientRect && el.getBoundingClientRect();
      if (r && r.width === 0 && r.height === 0) return false;
    } catch (e) {}
    return true;
  }
  function findNativeSearchInput() {
    let hiddenHit = null;
    for (const sel of NS_INPUT_SEL) {
      let list = [];
      try { list = deepFind(sel); } catch (e) { continue; }
      for (const el of list) {
        if (!nsInputOK(el)) continue;
        if (nsVisible(el)) return { el: el, hidden: false, sel: sel };
        if (!hiddenHit) hiddenHit = { el: el, hidden: true, sel: sel };
      }
    }
    let all = [];
    try { all = deepFind('input'); } catch (e) {}
    for (const el of all) {
      if (!nsInputOK(el)) continue;
      if (nsVisible(el)) return { el: el, hidden: false, sel: 'input(兜底)' };
      if (!hiddenHit) hiddenHit = { el: el, hidden: true, sel: 'input(兜底)' };
    }
    const hostile = /danmaku|dm-input|弹幕|comment|reply|login|verify|captcha|code|bpe-/i;
    let headers = [];
    try { headers = deepFind('.bili-header, .bili-header__bar, #biliMainHeader, .mini-header, [class*="bili-header"], [class*="mini-header"], header'); } catch (e) {}
    for (const h of headers) {
      let ins = [];
      try { ins = h.querySelectorAll('input'); } catch (e) { continue; }
      for (const el of ins) {
        if (el.disabled || hostile.test(nsSig(el))) continue;
        if (nsVisible(el)) return { el: el, hidden: false, sel: 'header input(宽兜底)' };
        if (!hiddenHit) hiddenHit = { el: el, hidden: true, sel: 'header input(宽兜底)' };
      }
    }
    let forms = [];
    try { forms = deepFind('form'); } catch (e) {}
    for (const f of forms) {
      let ins = [];
      try { ins = f.querySelectorAll('input'); } catch (e) { continue; }
      for (const el of ins) {
        if (el.disabled || hostile.test(nsSig(el))) continue;
        if (nsVisible(el)) return { el: el, hidden: false, sel: 'form input(宽兜底)' };
        if (!hiddenHit) hiddenHit = { el: el, hidden: true, sel: 'form input(宽兜底)' };
      }
    }
    return hiddenHit;
  }
  function ensureSearchCaret(preferred) {
    let best = null, area = 0;
/* 只在「同一类搜索输入框」里挑可见面积最大的那个，
       不误选评论框 / 登录框 / 设置里的搜索框。 */
    const SEARCH_CARET_SEL = '[data-top-bar-search] input, [data-top-bar-search-content] input, ' +
      '.top-bar-header__search-content input, .bili-header__search input, ' +
      '.center-search__bar input, .nav-search-input, input.search-input-el, ' +
      '#search-wrap input, .search-bar input, input[placeholder*="搜索"]';
    let list = [];
    try { list = deepFind(SEARCH_CARET_SEL); } catch (e) {}
    if (!list || !list.length) { try { list = deepFind('input'); } catch (e) {} }
    try {
      for (const el of list) {
        try {
          if (!nsInputOK(el) || !nsVisible(el)) continue;
          const r = el.getBoundingClientRect();
          const a = (r.width || 0) * (r.height || 0);
          if (a > area) { area = a; best = el; }
        } catch (e) {}
      }
    } catch (e) {}
    const el = best || preferred;
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('player.mainVideo'); return null; }
    try {
      try { el.removeAttribute('readonly'); } catch (e) {}
      try { el.style.setProperty('caret-color', '#00a1d6', 'important'); } catch (e) {}
      try { el.style.setProperty('-webkit-user-select', 'text', 'important'); } catch (e) {}
      try { el.style.setProperty('user-select', 'text', 'important'); } catch (e) {}
      try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
      try { const n = (el.value || '').length; el.setSelectionRange(n, n); } catch (e) {}
/* 不额外派发 focus / input：真实 focus 本身就会让 B 站展开建议面板
         并闪光标，重复派发反而会把热搜面板刷两次。 */
      
    } catch (e) {}
    return el;
  }
  function nsPanelVisible() {
    let list = [];
    try { list = deepFind(NS_PANEL_SEL); } catch (e) {}
    for (const p of list) if (nsVisible(p)) return true;
    return false;
  }
  function clickNativeOpener() {
    for (const sel of NS_OPENER_SEL) {
      let list = [];
      try { list = deepFind(sel); } catch (e) { continue; }
      for (const b of list) {
        if (!nsVisible(b)) continue;
        try { b.click(); LOG('Search', '已点击原生搜索展开入口 ' + sel); return true; }
        catch (e) {}
      }
    }
    return false;
  }
  function nsPokeHeader(hard) {
    if (hard) { try { window.scrollTo(0, 0); } catch (e) {} }
    try { window.dispatchEvent(new Event('scroll', { bubbles: true })); } catch (e) {}
    let hs = [];
    try { hs = deepFind('.bili-header, .bili-header__bar, #biliMainHeader, .mini-header, [class*="bili-header"], header'); } catch (e) {}
    for (const h of hs.slice(0, 4)) {
      ['mouseenter', 'mousemove', 'pointerenter'].forEach(t => {
        try { h.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true })); } catch (e) {}
      });
    }
  }
  function nsForceReveal(input) {
    const ns = CORE.nativeSearch;
    if (ns.revealed) return true;
    const snaps = [];
    const SHOW = [['display', 'block'], ['visibility', 'visible'], ['opacity', '1'],
      ['overflow', 'visible'], ['clip', 'auto'], ['transform', 'none'],
      ['pointer-events', 'auto']];
    const snap = el => {
      if (el && el.style && !snaps.some(s => s.el === el)) snaps.push({ el: el, cssText: el.style.cssText });
    };
    const force = el => {
      if (!el || !el.style) return;
      snap(el);
      SHOW.forEach(p => { try { el.style.setProperty(p[0], p[1], 'important'); } catch (e) {} });
    };
    force(input);                                     // 输入框本体
    let cur = input, chain = [];
    for (let i = 0; i < 8 && cur; i++) {
      if (cur === document.body || cur === document.documentElement) break;
      chain.push(cur); cur = cur.parentElement;
    }
    chain.slice(1).forEach(force);                    // 所有祖先（含 header 大容器）
// 把搜索表单 / 最近包装变成顶部浮动条，视觉上就是 B 站自己的 mini header
    let bar = null;
    try { bar = input.closest && input.closest('form'); } catch (e) {}
    if (!bar) bar = chain.find(x => /search|header|nav/i.test(String(x.className || ''))) || chain[1] || null;
    if (bar && bar.style) {
      snap(bar);
      [['position', 'fixed'], ['top', '0'], ['left', '50%'], ['transform', 'translateX(-50%)'],
       ['width', 'min(620px, 92vw)'], ['max-width', '92vw'], ['z-index', '2147483000'],
       ['margin', '0'], ['display', 'flex'], ['visibility', 'visible'], ['opacity', '1'],
       ['pointer-events', 'auto'], ['box-shadow', '0 10px 34px rgba(0,0,0,.28)']]
        .forEach(p => { try { bar.style.setProperty(p[0], p[1], 'important'); } catch (e) {} });
    }
    ns.forced = snaps; ns.revealed = snaps.length > 0;
    ns.revealAttempts++;
    LOG('Search', '已强制亮出 B 站顶栏搜索框 · 快照 ' + snaps.length + ' 层');
    return ns.revealed;
  }
  function nsRestoreForced() {
    const ns = CORE.nativeSearch;
    const list = ns.forced || [];
    for (let i = list.length - 1; i >= 0; i--) {
      try { list[i].el.style.cssText = list[i].cssText; } catch (e) {}
    }
    ns.forced = []; ns.revealed = false;
    return list.length;
  }
  function openNativeSearch(attempt) {
    if (ibBigSearchInput()) return focusIbSearchPage('原生搜索入口改道');
    attempt = attempt || 0;
    const ns = CORE.nativeSearch;
    if (attempt > 0) nsPokeHeader(true);
    const hit = findNativeSearchInput();
    if (!hit) {
      if (attempt < 3) { setTimeout(() => openNativeSearch(attempt + 1), 180); return true; }
      CORE.nativeSearchDiag = {
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), result: 'B 站未渲染顶栏搜索框',
        page: location.pathname, retries: attempt, pokedHeader: true,
        tip: '播放页顶栏被 B 站收起，已滚到顶部并派发 hover 重试；可点「重试唤出」或刷新页面'
      };
      ns.open = false;
      CORE.floatDiag = {
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        reason: '没有原生搜索框，已自动降级浮层', page: location.pathname,
        retries: attempt, pokedHeader: true, fallback: CFG.nativeFallbackFloat
      };
      LOG('Search', 'B 站未渲染顶栏（已戳顶栏 + 重试 ' + attempt + ' 次）→ 降级浮层');
      if (CFG.nativeFallbackFloat) {
        openFloatSearch();
      } else {
      }
      return false;
    }
    let wasHidden = !!hit.hidden, revealed = false;
    if (hit.hidden) {
      clickNativeOpener(); nsPokeHeader(false);
      const now = findNativeSearchInput();
      const target = (now && !now.hidden) ? now.el : hit.el;
      if (!nsVisible(target)) revealed = nsForceReveal(target);
      hit.el = target; hit.hidden = false;
      if (!revealed && ns.revealed) revealed = true;
    }
    closeSearch();                       
    if (host) host.style.zIndex = '2147483647';
    if (!ns.open) {
      ns.prevFocus = document.activeElement || null;
      ns.prevValue = hit.el.value || '';
      ns.open = true;
      ns.input = hit.el;
    }
    CORE.searchOrigin = 'native';   
    try { hit.el.click(); } catch (e) {}
    try { hit.el.focus({ preventScroll: true }); } catch (e) { try { hit.el.focus(); } catch (_) {} }
    ensureSearchCaret(hit.el);
    let panel = false;
    try { panel = nsPanelVisible(); } catch (e) {}
    CORE.nativeSearchDiag = {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), result: '已唤出原生搜索',
      page: location.pathname, selector: hit.sel, wasHidden: wasHidden,
      forcedRevealed: revealed, forcedCount: (ns.forced || []).length,
      retries: attempt, panelVisible: panel,
      toggleKey: CFG.shortcuts.searchZoom || 'S'
    };
    LOG('Search', '原生搜索已展开 · ' + hit.sel + ' · 强制亮出=' + revealed +
      ' · 面板=' + panel + ' · 重试=' + attempt);
    return true;
  }
  function closeNativeSearch(why, opt) {
    opt = opt || {};
    const ns = CORE.nativeSearch;
    if (CORE.searchOrigin === 'native') CORE.searchOrigin = null;
    const wasOpen = ns.open;
    ns.open = false;                     // 先收标记，防重入
    const el = ns.input;
    const restored = nsRestoreForced();
    let panelBefore = false, panelAfter = false;
    try { panelBefore = nsPanelVisible(); } catch (e) {}
    if (el) {
      if (!opt.keepValue) { try { el.value = ns.prevValue || ''; } catch (e) {} }
      try { el.blur(); } catch (e) {}
// B 站原生下拉靠「失焦 / 点击外部」收起：合成一次指向 body / document 的空白点击
      try {
        if (document.body && typeof document.body.dispatchEvent === 'function') {
// 指向 body 的「空白点击」会冒泡到 document，B 站的外部点击监听据此收起 .search-panel；
          document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
          document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
      } catch (e) {}
    }
    if (!opt.noRestoreFocus && ns.prevFocus && ns.prevFocus !== el && ns.prevFocus.focus) {
      try { ns.prevFocus.focus({ preventScroll: true }); } catch (e) { try { ns.prevFocus.focus(); } catch (_) {} }
    }
    try { panelAfter = nsPanelVisible(); } catch (e) {}
    closeSearch();
    setKbdState(false);
    CORE.nativeSearchDiag = {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), result: '已关闭并复原',
      reason: why, page: location.pathname, panelBefore: panelBefore, panelAfter: panelAfter,
      forcedRestored: restored, restoredValue: !opt.keepValue,
      restoredFocus: !!(ns.prevFocus && ns.prevFocus !== el)
    };
    ns.input = null; ns.prevFocus = null;
    LOG('Search', '原生搜索已关闭（' + why + '）· 面板 前=' + panelBefore + ' 后=' + panelAfter);
    if (wasOpen && !opt.silent) void 0; 
  }
  function ibBigSearchInput() {
    try {
      const roots = collectRoots();
      for (const r of roots) {
        let el = null;
        try { el = r.querySelector('#search-wrap input, .search-bar input[type="text"], #search-wrap input[type="text"]'); }
        catch (e) {}
        if (el && el.isConnected) return el;
      }
    } catch (e) {}
    return null;
  }
  function focusIbSearchPage(why) {
    const input = ibBigSearchInput();
    if (!input) return false;
    try { if (CORE.nativeSearch && CORE.nativeSearch.revealed) nsRestoreForced(); } catch (e) {}
    try { if (CORE.nativeSearch && CORE.nativeSearch.open) closeNativeSearch('搜索页模式接管', { silent: true }); } catch (e) {}
    try { if (CORE.floatSearch && CORE.floatSearch.open) closeFloatSearch(); } catch (e) {}
    try { closeSearch(); } catch (e) {}
/* 回到顶部：同时处理窗口与页面滚动容器。 */
    try { window.scrollTo(0, 0); } catch (e) {}
    try {
      collectRoots().forEach(r => {
        let all = [];
        try { all = r.querySelectorAll('[data-overlayscrollbars-viewport], .os-viewport, [class*="viewport"]'); } catch (e) {}
        for (let i = 0; i < all.length; i++) {
          try { if (all[i].scrollTop > 0) all[i].scrollTop = 0; } catch (e) {}
        }
      });
    } catch (e) {}
/* 只聚焦脚本自己的输入框。 */
    try { input.focus({ preventScroll: true }); } catch (e) { try { input.focus(); } catch (_) {} }
    try { input.click(); } catch (e) {}
/* 交还站点：回车 / 点热搜 / window.open 都不弹我们的浮层 */
    CORE.searchOrigin = 'native';
    CORE.nativeSearchDiag = {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      result: '搜索页模式 · 回到顶部并聚焦 ib 大搜索栏',
      page: location.pathname, why: why || '', forcedRevealed: false
    };
    try { void 0;  } catch (e) {}
    LOG('Search', '搜索页模式 → 回顶 + 聚焦 ib 大搜索栏（不 reveal 原生顶栏）');
    return true;
  }
  const SEARCH_FOCUS_THRESHOLD = 0.5;   /* 整个过渡共用一个阈值 */
  const SEARCH_FOCUS = { threshold: SEARCH_FOCUS_THRESHOLD, decide: null,
    last: null, calls: 0, sync: 0 };
  

  function isVideoPageCtx() {
    const path = location.pathname || '';
    if (/^\/video\/|\/bangumi\/play\/|\/festival\/|\/list\//.test(path)) return true;
    try {
      if (document.querySelector('.bpx-player-container, #bilib-player, [class*="player-container"]')) return true;
    } catch (e) {}
    return false;
  }
  function isPlayerFullscreenCtx() {
    try { if (document.fullscreenElement || document.webkitFullscreenElement) return true; } catch (e) {}
    try { if (typeof WebFull !== 'undefined' && WebFull.isOn && WebFull.isOn()) return true; } catch (e) {}
    try {
      const c = document.querySelector('.bpx-player-container, [class*="player-container"]');
      const ds = c && c.getAttribute && c.getAttribute('data-screen');
      if (ds === 'full' || ds === 'web') return true;
    } catch (e) {}
    try {
      const roots = [document];
      const bw = document.getElementById('ib');
      if (bw && bw.shadowRoot) roots.push(bw.shadowRoot);
      for (const r of roots) {
        const c = r.querySelector && r.querySelector('[data-screen="full"], [data-screen="web"], :fullscreen');
        if (c) return true;
      }
    } catch (e) {}
    return false;
  }
  function topBarSearchRoots() {
    const out = [document];
    try {
      const bw = document.getElementById('ib');
      if (bw && bw.shadowRoot) {
        if (out.indexOf(bw.shadowRoot) < 0) out.push(bw.shadowRoot);
        bw.shadowRoot.querySelectorAll('*').forEach(function (el) {
          if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
        });
      }
    } catch (e) {}
    return out;
  }
  function heroSearchInput() {
    const roots = topBarSearchRoots();
    let best = null, bestTop = Infinity;
    const consider = function (i) {
      if (!i || i.disabled) return;
      if (i.classList && i.classList.contains('ib-search-input')) return;
      try { if (i.closest && i.closest('[data-top-bar-search], [data-top-bar-search-content], .settings-window, [data-ib-tree-search]')) return; } catch (e) {}
      let rc = null; try { rc = i.getBoundingClientRect(); } catch (e) {}
      if (!rc || rc.width < 180 || rc.height < 20 || rc.bottom < 0) return;
      try { const cs = getComputedStyle(i); if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return; } catch (e) {}
      if (rc.top < bestTop) { best = i; bestTop = rc.top; }
    };
    for (const r of roots) {
      let wraps = [];
      try { wraps = r.querySelectorAll ? r.querySelectorAll('#search-wrap') : []; } catch (e) {}
      wraps.forEach(function (w) {
        try { consider(w.querySelector('input')); } catch (e) {}
      });
    }
    if (!best) {
    for (const r of roots) {
      let list = [];
      try { list = r.querySelectorAll('.search-bar, .search-input-container, input[type="search"]'); } catch (e) { continue; }
      for (const el of list) {
        try { if (el.closest && el.closest('[data-top-bar-search], [data-top-bar-search-content]')) continue; } catch (e2) {}
        const i = (el.matches && el.matches('input')) ? el : (el.querySelector ? el.querySelector('input') : null);
        if (!i || i.disabled) continue;
        if (i.classList && i.classList.contains('ib-search-input')) continue;
        let rc = null; try { rc = i.getBoundingClientRect(); } catch (e2) {}
        if (!rc || rc.width < 180 || rc.bottom < 0) continue;
        if (rc.top < bestTop) { best = i; bestTop = rc.top; }
      }
    }
    }
    return best;
  }
  function findTopBarSearchInput() {
    const sel = '[data-top-bar-search] input, [data-top-bar-search-content] input, ' +
      '.top-bar-header__search-content input, .bili-header__search input, ' +
      '.center-search__bar input, .nav-search-input, input.search-input-el';
    const roots = topBarSearchRoots();
    for (const r of roots) {
      let list = [];
      try { list = r.querySelectorAll(sel); } catch (e) { continue; }
      for (const el of list) {
        if (!el || el.disabled) continue;
        if (el.classList && el.classList.contains('ib-search-input')) continue;
        try {
          const rc = el.getBoundingClientRect();
          if (!rc.width || !rc.height) continue;
          const cs = getComputedStyle(el);
          if (cs && cs.display === 'none') continue;
        } catch (e) {}
        return el;
      }
    }
    return null;
  }
  function forceTopBarSearchVisible(input) {
    let n = 0;
    try {
      topBarSearchRoots().forEach(function (r) {
        let list = [];
        try { list = r.querySelectorAll('[data-top-bar-search], [data-top-bar-search-content]'); } catch (e) { return; }
        list.forEach(function (box) {
          const s = box.style;
          s.setProperty('opacity', '1', 'important');
          s.setProperty('transform', 'none', 'important');
          s.setProperty('visibility', 'visible', 'important');
          s.setProperty('pointer-events', 'auto', 'important');
          n++;
        });
      });
    } catch (e) {}
/* 让齿轮联动下一次 scroll 之前不要立刻把顶部栏压回 0 */
    try { if (window.__IB_SEARCH_BIND__) window.__IB_SEARCH_BIND__.p = 1; } catch (e) {}
    return n;
  }
  function focusSearchInputEl(el, why) {
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('search.focusInput'); return false; }
    try { el.click(); } catch (e) {}
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (_) {} }
    try { if (el.select && typeof el.value === 'string') el.select(); } catch (e) {}
    let caretEl = el;
    try { caretEl = ensureSearchCaret(el) || el; } catch (e) {}
    try {
      const root = caretEl.getRootNode && caretEl.getRootNode();
      if (root && root.activeElement !== caretEl) {
        setTimeout(function () {
          try { caretEl.focus({ preventScroll: true }); } catch (_) { try { caretEl.focus(); } catch (__) {} }
        }, 0);
      }
    } catch (e) {}
    LOG('Search', 'S 智能聚焦 · ' + (why || '') + ' · ' + (el.className || el.tagName));
    return true;
  }
  function focusFloatSearchInput() {
    const i = fsEl('.ib-search-input');
    if (!i) return false;
    try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (_) {} }
    return true;
  }
  function decideSearchTarget(ctx) {
    const TH = SEARCH_FOCUS.threshold;
    const p = Number(ctx && ctx.p) || 0;
    if (!ctx) return 'float';
    if (ctx.forceFloat) return 'float';
    if (ctx.isVideo) return ctx.fullscreen ? 'float' : (ctx.top ? 'top' : 'float');
    if (ctx.hero && ctx.top) return p < TH ? 'hero' : 'top';
    if (ctx.hero) return p < TH ? 'hero' : 'float';
    if (ctx.top) return 'top';
    return 'float';
  }
  SEARCH_FOCUS.decide = decideSearchTarget;

  function smartSearchFocus(why, forceFloat) {
    SEARCH_FOCUS.calls++;
    const hero = heroSearchInput();
    const top = findTopBarSearchInput();
    const bind = window.__IB_SEARCH_BIND__ || {};
    const ctx = {
      p: Number(bind.p) || 0,
      hero: !!hero, top: !!top,
      isVideo: isVideoPageCtx(),
      fullscreen: false,
      floatOpen: !!(CORE.floatSearch && CORE.floatSearch.open),
      nativeOpen: !!(CORE.nativeSearch && CORE.nativeSearch.open),
      forceFloat: !!forceFloat
    };
    ctx.fullscreen = ctx.isVideo && isPlayerFullscreenCtx();
    let target = decideSearchTarget(ctx);
    let done = '';

    if (target === 'float') {
      if (ctx.floatOpen) { focusFloatSearchInput(); done = 'float-refocus'; }
      else { openFloatSearch(); done = 'float'; }
    } else if (target === 'hero') {
      if (hero && focusSearchInputEl(hero, '搜索页模式大搜索栏')) {
        try { if (CORE.nativeSearch && CORE.nativeSearch.revealed) nsRestoreForced(); } catch (e) {}
        done = 'hero';
      } else { openFloatSearch(); done = 'float(hero-fallback)'; }
    } else if (target === 'top') {
      if (top) {
        forceTopBarSearchVisible(top);
        if (focusSearchInputEl(top, '顶部搜索栏')) done = 'top';
      }
      if (!done) {
        if (ctx.nativeOpen) { focusSearchInputEl(CORE.nativeSearch.input, '原生顶栏'); done = 'top-native'; }
        else { openNativeSearch(0); done = 'top-native-open'; }
      }
    }
    SEARCH_FOCUS.last = { why: why || '', ctx: ctx, target: target, done: done,
      at: Date.now() };
    try { LOG('Search', 'S 智能聚焦 · p=' + ctx.p + ' · ' + target + ' → ' + done); } catch (e) {}
    return done;
  }
/* 旧调用名统一走当前实现。 */
  function toggleNativeSearch() { return smartSearchFocus('兼容入口'); }
  function toggleFloatSearch() { return smartSearchFocus('Shift+S 兼容入口', true); }

/* ── 悬浮搜索窗聚焦模式：除浮层外整页模糊 ── */
  function syncFloatFocusBlur() {
    const open = !!(CORE.floatSearch && CORE.floatSearch.open);
    const on = !!(CFG.floatFocusBlur && open);
    try { document.documentElement.classList.toggle('ib-fs-focus-blur', on); } catch (e) {}
    try { document.documentElement.classList.toggle('ib-float-open', open); } catch (e) {}
    SEARCH_FOCUS.sync++;
    SEARCH_FOCUS.blur = { on: on, cfg: !!CFG.floatFocusBlur,
      open: !!(CORE.floatSearch && CORE.floatSearch.open) };
    return on;
  }
  

  function officialSearchInput(el) {
    if (!el) { if (globalThis.__IB_SEL_MISS__) globalThis.__IB_SEL_MISS__('search.officialInput'); return false; }
    const tag = (el.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') return false;
    let formSig = '';
    try { const f = el.closest && el.closest('form'); if (f) formSig = (f.id || '') + ' ' + (f.className || ''); } catch (e) {}
    const sig = (el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '') + ' ' +
      (el.getAttribute && (el.getAttribute('placeholder') || '') || '') + ' ' + formSig;
    return /nav-search|search-input|search|搜索|bili-header/i.test(sig);
  }
  const FS_TABS = [
    { id: 'all',           label: '综合', type: '' },
    { id: 'video',         label: '视频', type: 'video' },
    { id: 'media_bangumi', label: '番剧', type: 'media_bangumi' },
    { id: 'media_ft',      label: '影视', type: 'media_ft' },
    { id: 'live_room',     label: '直播', type: 'live_room' },
    { id: 'article',       label: '专栏', type: 'article' },
    { id: 'bili_user',     label: '用户', type: 'bili_user' }
  ];
  function fsCount(n) {
    n = Number(n) || 0;
    if (!n) return '';
    return n > 99 ? '99+' : String(n);
  }
  function fsHistory() {
    const f = CORE.floatSearch;
    if (!f.history.length) {
      try { f.history = (Store.get('fsHistory', []) || []).filter(x => typeof x === 'string').slice(0, 12); }
      catch (e) { f.history = []; }
    }
    return f.history;
  }
  function fsPushHistory(kw) {
    const k = (kw || '').trim(); if (!k) return;
    const h = fsHistory().filter(x => x !== k);
    h.unshift(k);
    CORE.floatSearch.history = h.slice(0, 12);
    try { Store.set('fsHistory', CORE.floatSearch.history); } catch (e) {}
  }
  function fsClearHistory() {
    CORE.floatSearch.history = [];
    try { Store.del('fsHistory'); } catch (e) {}
    fsRenderBody();
  }
  function fsEl(sel) { return $(sel, sr); }
  function openFloatSearch(kw, autoSearch) {
    CORE.searchOrigin = 'float';   
    const f = CORE.floatSearch;
    const box = fsEl('.ib-float-search');
    if (!box) return;
    if (CORE.nativeSearch.open) closeNativeSearch('打开浮层前先复原', { silent: true });
    if (host) host.style.zIndex = '2147483647';
    box.hidden = false;
    f.open = true; f.suggest = []; f.sugIndex = -1; f.sugSeq++;
    f.busy = false; f.lastError = '';
    const input = fsEl('.ib-search-input');
    if (input) {
      input.value = kw || '';
      fsSyncClear();
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch (e) { try { input.focus(); } catch (_) {} } }, 40);
    }
    f.tab = 'all'; f.counts = null; f.results = []; f.kw = '';
    fsRenderTabs(); fsRenderBody();
    try { syncFloatFocusBlur(); } catch (e) {}   /* 聚焦模式即时生效 */
    if (!f.hot.length && CFG.floatHot) fetchHot();
    if (kw && autoSearch) { fsPushHistory(kw); runFloatSearch(kw, 'all'); }
    LOG('Search', '浮层搜索已打开' + (kw ? ' · 关键词=' + kw : ''));
    CORE.floatDiag = Object.assign({}, CORE.floatDiag || {}, {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      opened: true, page: location.pathname, kw: kw || '', tab: f.tab
    });
  }
  function closeFloatSearch() {
    if (CORE.searchOrigin === 'float') CORE.searchOrigin = null;
    const box = fsEl('.ib-float-search');
    closeSearch();                       // 复用既有的 host 层级保护
    CORE.floatSearch.busy = false;
    CORE.floatSearch.sugSeq++;           // 让在途的联想响应作废
    try { const i = fsEl('.ib-search-input'); if (i) i.blur(); } catch (e) {}
    setKbdState(false);
    LOG('Search', '浮层搜索已关闭');
  }
  function fsSyncClear() {
    const i = fsEl('.ib-search-input'), c = fsEl('.ib-fs-clear');
    if (c) c.classList.toggle('show', !!(i && i.value));
  }
/* ── 实时联想：防抖 180ms + 序号丢弃迟到响应；失败静默不打扰 ── */
  let fsSugTimer = null;
  function fsScheduleSuggest(kw) {
    const f = CORE.floatSearch;
    const k = (kw || '').trim();
    f.sugSeq++;
    if (fsSugTimer) clearTimeout(fsSugTimer);
    if (!CFG.floatSuggest || !k) { f.suggest = []; f.sugIndex = -1; fsRenderBody(); return; }
    const seq = f.sugSeq;
    fsSugTimer = setTimeout(() => fetchSuggest(k, seq), 180);
  }
  function fsSuggestTags(r) {
    if (!r) return [];
    const cands = [
      r && r.result && r.result.tag,
      r && r.tag,
      r && r.result && Array.isArray(r.result) && r.result,
      r && r.data && r.data.tag
    ];
    for (const arr of cands) {
      if (!Array.isArray(arr)) continue;
      const out = arr.map(x => (typeof x === 'string' ? x : (x && (x.value || x.name || x.term)) || ''))
        .map(x => stripTags(String(x))).filter(Boolean).slice(0, 10);
      if (out.length) return out;
    }
    return [];
  }
  async function fetchSuggest(kw, seq) {
    const f = CORE.floatSearch;
    const urls = [
      'https://s.search.bilibili.com/main/suggest?term=' + encodeURIComponent(kw) + '&main_ver=v1',
      'https://api.bilibili.com/x/web-interface/search/suggest?term=' + encodeURIComponent(kw)
    ];
    for (let i = 0; i < urls.length; i++) {
      try {
        const r = await biliFetch(urls[i]);
        if (seq !== f.sugSeq || !f.open) return;         // 迟到的响应直接丢
        const tags = fsSuggestTags(r);
        if (tags.length) {
          f.suggest = tags; f.sugIndex = -1; f.sugChannel = i === 0 ? 's.search/main/suggest' : 'api/search/suggest';
          fsRenderBody();
          LOG('Search', '联想词 ' + tags.length + ' 条 · 通道 ' + f.sugChannel);
          CORE.floatDiag = Object.assign({}, CORE.floatDiag || {}, {
            suggestChannel: f.sugChannel, suggestCount: tags.length, suggestKw: kw
          });
          return;
        }
      } catch (e) { /* 跨域被拦就试下一条，都挂就静默 */ }
    }
    if (seq !== f.sugSeq || !f.open) return;
    f.suggest = []; f.sugIndex = -1;
    CORE.floatDiag = Object.assign({}, CORE.floatDiag || {}, {
      suggestChannel: '不可用（跨域被拦，已静默降级）', suggestCount: 0, suggestKw: kw
    });
    fsRenderBody();
  }
  async function fetchHot() {
    try {
      const r = await biliFetch('https://api.bilibili.com/x/web-interface/search/square?limit=10');
      const list = (r && r.data && r.data.trending && r.data.trending.list) || [];
      CORE.floatSearch.hot = list.map(x => String(x.keyword || x.show_name || '')).filter(Boolean).slice(0, 10);
      if (CORE.floatSearch.hot.length && CORE.floatSearch.open && !CORE.floatSearch.kw) fsRenderBody();
      LOG('Search', '热搜 ' + CORE.floatSearch.hot.length + ' 条');
    } catch (e) { /* 拿不到就不显示热搜区，绝不编造 */ }
  }
/* ── 分类 tab ── */
  function fsRenderTabs() {
    const box = fsEl('.ib-fs-tabs'); if (!box) return;
    const f = CORE.floatSearch;
    box.innerHTML = FS_TABS.map(t => {
      let c = '';
      if (f.counts) {
        const ci = t.id === 'media_bangumi' ? 'media_bangumi' : t.id === 'media_ft' ? 'media_ft' : t.id;
        c = fsCount(f.counts[ci]);
      }
      return '<button class="ib-fs-tab ' + (f.tab === t.id ? 'on' : '') + '" data-act="fstab:' + t.id + '">' +
        esc(t.label) + (c ? '<i>' + esc(c) + '</i>' : '') + '</button>';
    }).join('');
  }
  function fsFlatten(list, forceType) {
    const out = [];
    (Array.isArray(list) ? list : []).forEach(g => {
      if (!g) return;
      if (g.result_type && Array.isArray(g.data)) {
        g.data.forEach(x => {
          const n = fsNormalize(x, forceType || g.result_type);
          if (n) { n.group = forceType || g.result_type; out.push(n); }
        });
      } else {
        const n = fsNormalize(g, forceType || g.result_type || '');
        if (n) { n.group = forceType || g.result_type || 'video'; out.push(n); }
      }
    });
    return out;
  }
/* ── 结果统一渲染为卡片 ── */
  function fsNormalize(raw, forceType) {
    const r = (raw && raw.result_type && raw.data) ? raw.data : (raw || {});
    const kind = String(forceType || raw?.result_type || r.type || '').toLowerCase();
    const urlOf = v => { let u = String(v || ''); if (u.indexOf('//') === 0) u = 'https:' + u; return u; };
    const title = stripTags(r.title || r.name || r.uname || r.show_name || r.keyword || '');
    if (!title) return null;
    let out = { title: title, pic: '', sub: '', kind: '', id: '', badge: '',
      play: Number(r.play || r.view || 0) || 0,
      pubdate: Number(r.pubdate || r.senddate || r.ctime || 0) || 0,
      danmaku: Number(r.danmaku || r.video_review || r.review || 0) || 0,
      favorites: Number(r.favorites || r.fav || 0) || 0,
      score: stripTags(String(r.score || r.rating || '')),
      epCount: Number(r.ep_size || (Array.isArray(r.eps) ? r.eps.length : 0)) || 0 };
    if (kind === 'bili_user' || kind === 'live_user' || kind === 'upuser') {
      out.kind = 'user'; out.id = String(r.mid || r.uid || ''); out.pic = urlOf(r.upic);
      out.sub = (r.usign ? stripTags(r.usign) + ' · ' : '') + (r.fans ? fsHuman(r.fans) + '粉丝' : '') +
        (r.videos ? ' · ' + r.videos + '个视频' : '');
      out.badge = '用户';
    } else if (kind === 'live_room' || kind === 'live') {
      out.kind = 'live'; out.id = String(r.roomid || r.room_id || r.id || '');
      out.pic = urlOf(r.user_cover || r.cover || r.pic);
      out.sub = (r.uname || r.nickname || '') + (r.online ? ' · ' + fsHuman(r.online) + '人气' : '');
      out.badge = '直播';
    } else if (kind === 'media_bangumi' || kind === 'media_ft' || kind === 'pgc') {
      out.kind = 'pgc'; out.id = String(r.season_id || r.media_id || '');
      out.pic = urlOf(r.cover || r.pic);
      out.sub = [r.season_type_name || (kind === 'media_ft' ? '影视' : '番剧'),
        r.areas || r.area, r.desc ? stripTags(r.desc) : ''].filter(Boolean).join(' · ');
      out.badge = kind === 'media_ft' ? '影视' : '番剧';
    } else if (kind === 'article' || kind === 'topic' || kind === 'photo') {
      out.kind = 'article'; out.id = String(r.id || r.cvid || '');
      out.pic = urlOf((Array.isArray(r.image_urls) && r.image_urls[0]) || r.pic || r.cover);
      out.sub = [r.author || r.uname, r.view ? fsHuman(r.view) + '阅读' : '', r.desc ? stripTags(r.desc) : '']
        .filter(Boolean).join(' · ');
      out.badge = '专栏';
    } else {
      out.kind = 'video'; out.id = String(r.bvid || '');
      out.pic = urlOf(r.pic);
      out.sub = [r.author, r.duration, r.play ? fsHuman(r.play) + '播放' : '', r.favorites ? r.favorites + '收藏' : '']
        .filter(Boolean).join(' · ');
      out.badge = '视频';
    }
    return out;
  }
  function fsHuman(n) {
    n = Number(n) || 0;
    if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    return String(n);
  }
  function fsUrl(kind, id) {
    if (kind === 'video' && /^BV[0-9A-Za-z]{10}$/.test(id)) return 'https://www.bilibili.com/video/' + id;
    if (kind === 'user' && /^\d{1,14}$/.test(id)) return 'https://space.bilibili.com/' + id;
    if (kind === 'live' && /^\d{1,14}$/.test(id)) return 'https://live.bilibili.com/' + id;
    if (kind === 'pgc' && /^\d{1,12}$/.test(id)) return 'https://www.bilibili.com/bangumi/play/ss' + id;
    if (kind === 'article' && /^\d{1,16}$/.test(id)) return 'https://www.bilibili.com/read/cv' + id;
    return '';
  }
  function fsOpen(kind, id) {
    const u = fsUrl(kind, id);
    if (!u) { toast('️ 这条结果没有可用的站内链接'); return; }
    try { window.open(u, '_blank'); } catch (e) { location.href = u; }
    LOG('Search', '打开结果 ' + u);
  }
/* ── 主体渲染 ── */
  const FS_SORTS = [
    { id: 'default', label: '综合排序' }, { id: 'play', label: '最多播放' },
    { id: 'pubdate', label: '最新发布' }, { id: 'danmaku', label: '最多弹幕' },
    { id: 'favorites', label: '最多收藏' }
  ];
  function fsSort(list, mode) {
    if (!mode || mode === 'default') return list;
    return list.slice().sort((a, b) => (Number(b[mode]) || 0) - (Number(a[mode]) || 0));
  }
  function fsCardVideo(r) {
    return '<div class="ib-fs-vcard" data-act="fsopen:' + r.kind + ':' + esc(r.id) + '">' +
      '<div class="ib-fs-vthumb">' +
        (r.pic ? '<img src="' + esc(r.pic) + '" referrerpolicy="no-referrer" alt="">' : '<div class="ph"></div>') +
        (r.sub ? '<span class="ib-fs-dur">' + esc(String(r.sub).split(' · ')[0]) + '</span>' : '') +
      '</div><b>' + esc(r.title) + '</b><small>' + esc(r.sub || '—') + '</small></div>';
  }
  function fsCardPgc(r) {
    return '<div class="ib-fs-pcard" data-act="fsopen:' + r.kind + ':' + esc(r.id) + '">' +
      (r.pic ? '<img src="' + esc(r.pic) + '" referrerpolicy="no-referrer" alt="">' : '<div class="ph"></div>') +
      '<div class="tx"><span class="tag">' + esc(r.badge) + '</span><b>' + esc(r.title) + '</b>' +
      '<small>' + esc(r.sub || '') + '</small>' +
      (r.score ? '<div class="ib-fs-score">' + esc(r.score) + '分</div>' : '') +
      '<span class="ib-fs-watch">立即观看' + (r.epCount ? ' · 全' + r.epCount + '话' : '') + '</span></div></div>';
  }
  function fsRenderAll(f) {
    const mode = f.sort || 'default';
    const pgc = f.results.filter(r => r.group === 'media_bangumi' || r.group === 'media_ft' || r.kind === 'pgc');
    const video = fsSort(f.results.filter(r => r.kind === 'video'), mode);
    const other = f.results.filter(r => r.kind !== 'video' && r.kind !== 'pgc');
    let h = '<div class="ib-fs-sort">' + FS_SORTS.map(o =>
      '<button data-act="fssort:' + o.id + '" class="' + (mode === o.id ? 'on' : '') + '">' + o.label + '</button>').join('') +
      '<span class="ib-fs-more">更多筛选 ⌄</span></div>';
    if (pgc.length) {
      h += '<div class="ib-fs-head"><b>' + (pgc[0].group === 'media_ft' ? '影视' : '番剧') + '</b>' +
        '<span>' + pgc.length + ' 部相关作品</span></div>' +
        '<div class="ib-fs-pgrid">' + pgc.slice(0, 4).map(fsCardPgc).join('') + '</div>' +
        '<div class="ib-fs-seeall" data-act="fstab:media_bangumi">查看全部 ' + pgc.length + ' 部相关番剧作品 ›</div>';
    }
    if (video.length) {
      h += '<div class="ib-fs-head"><b>视频</b><span>' + video.length + ' 条</span></div>' +
        '<div class="ib-fs-vgrid">' + video.slice(0, 12).map(fsCardVideo).join('') + '</div>';
    }
    if (other.length) {
      h += '<div class="ib-fs-head"><b>更多结果</b></div>' +
        other.slice(0, 10).map(r => '<div class="ib-fs-res" data-act="fsopen:' + r.kind + ':' + esc(r.id) + '">' +
          (r.pic ? '<img src="' + esc(r.pic) + '" referrerpolicy="no-referrer" alt="">' : '<div class="ph"></div>') +
          '<div class="tx"><b><span class="tag">' + esc(r.badge) + '</span>' + esc(r.title) + '</b>' +
          '<small>' + esc(r.sub || '—') + '</small></div></div>').join('');
    }
    if (!pgc.length && !video.length && !other.length) h += '<div class="ib-fs-empty">综合没有可展示的结果。</div>';
    return h;
  }
  function fsRenderBody() {
    const box = fsEl('.ib-fs-body'); if (!box) return;
    const f = CORE.floatSearch;
    if (f.suggest.length) {
      box.innerHTML = '<div class="ib-fs-sec"><span>🔎 联想词 · 实时</span><span>↑↓ 选择 · Enter 搜索</span></div>' +
        '<div class="ib-fs-sug">' + f.suggest.map((w, i) =>
          '<div class="ib-fs-sugrow ' + (i === f.sugIndex ? 'on' : '') + '" data-act="fssug:' + i + '">' +
            '<span class="ib-fs-sug-ic"></span><em>' + esc(w) + '</em><span>联想</span></div>').join('') + '</div>' +
        '<div class="ib-fs-hint">按 Enter 直接搜输入词，或 ↑↓ 选一条联想词再 Enter</div>';
      return;
    }
    if (f.busy) { box.innerHTML = '<div class="ib-fs-busy">正在搜索「' + esc(f.kw) + '」…<br>不跳转任何页面</div>'; return; }
    if (f.lastError) {
      box.innerHTML = '<div class="ib-fs-empty">搜索接口失败：' + esc(f.lastError) +
        '<br>若 Safari 反复重定向：设置 → Safari → 高级 → 网站数据 → 移除 bilibili.com → 刷新。</div>';
      return;
    }
    if (f.kw) {
      if (!f.results.length) {
        box.innerHTML = '<div class="ib-fs-empty">没找到「' + esc(f.kw) + '」在「' +
          esc((FS_TABS.find(t => t.id === f.tab) || {}).label || '综合') + '」下的结果。<br>换个分类或关键词试试。</div>';
        return;
      }
      box.innerHTML = f.tab === 'all'
        ? fsRenderAll(f)
        : '<div class="ib-fs-sec"><span>找到 ' + f.results.length + ' 条 · 点任意一条在新标签打开</span></div>' +
          f.results.map(r => '<div class="ib-fs-res" data-act="fsopen:' + r.kind + ':' + esc(r.id) + '">' +
            (r.pic ? '<img src="' + esc(r.pic) + '" referrerpolicy="no-referrer" alt="">' : '<div class="ph"></div>') +
            '<div class="tx"><b><span class="tag">' + esc(r.badge) + '</span>' + esc(r.title) + '</b>' +
            '<small>' + esc(r.sub || '—') + '</small></div></div>').join('');
      return;
    }
    const hist = CFG.floatHistory ? fsHistory() : [];
    const hot = CFG.floatHot ? (f.hot || []) : [];
    let h = '<div class="ib-fs-sec"><span>搜索历史</span>' +
      (hist.length ? '<button data-act="fshclear">清空</button>' : '') + '</div>';
    h += hist.length
      ? '<div class="ib-fs-chips">' + hist.map((w, i) => '<button class="ib-fs-chip" data-act="fshist:' + i + '">' + esc(w) + '</button>').join('') + '</div>'
      : '<div class="ib-fs-hint">还没有搜索历史 · 输入即出联想词</div>';
    if (hot.length) {
      h += '<div class="ib-fs-sec"><span>bilibili 热搜</span><span>来自 B 站官方接口</span></div>' +
        '<div class="ib-fs-chips">' + hot.map((w, i) =>
          '<button class="ib-fs-chip hot" data-act="fshot:' + i + '"><b>' + (i + 1) + '</b>' + esc(w) + '</button>').join('') + '</div>';
    }
    h += '<div class="ib-fs-hint">输入后按 <b>Enter</b> 出结果 · 结果页可切换 综合 / 视频 / 番剧 / 影视 / 直播 / 专栏 / 用户</div>';
    box.innerHTML = h;
  }
/* ── 搜索：综合 all/v2 + 分类 search/type ── */
  async function runFloatSearch(kw, tab) {
    const f = CORE.floatSearch;
    const k = (kw || '').trim(); if (!k) return;
    if (f.busy) return;
    f.busy = true; f.kw = k; f.tab = tab || 'all'; f.lastError = '';
    f.suggest = []; f.sugIndex = -1; f.sugSeq++;
    f.results = [];
    fsRenderBody();
    const t = FS_TABS.find(x => x.id === f.tab) || FS_TABS[0];
    let data = null, lastErr = '', channel = '';
    try {
      const mixin = await getWbiKey();
      const params = t.type
        ? { search_type: t.type, keyword: k, page: 1 }
        : { keyword: k };
      const q = signWbi(params, mixin);
      const path = t.type ? '/x/web-interface/wbi/search/type?' : '/x/web-interface/wbi/search/all/v2?';
      const r = await biliFetch('https://api.bilibili.com' + path + q);
      if (r && r.code === 0) { data = r.data; channel = 'wbi/' + (t.type || 'all/v2'); }
      else lastErr = (r && r.message) || ('code ' + (r && r.code));
    } catch (e) { lastErr = e.message; }
    if (!data) {
      try {
        const u = t.type
          ? 'https://api.bilibili.com/x/web-interface/search/type?search_type=' + t.type + '&keyword=' + encodeURIComponent(k) + '&page=1'
          : 'https://api.bilibili.com/x/web-interface/search/all/v2?keyword=' + encodeURIComponent(k);
        const r2 = await biliFetch(u);
        if (r2 && r2.code === 0) { data = r2.data; lastErr = ''; channel = 'old/' + (t.type || 'all/v2'); }
        else if (!lastErr) lastErr = (r2 && r2.message) || '接口返回异常';
      } catch (e) { lastErr = lastErr || e.message; }
    }
    f.busy = false;
    if (data) {
      if (!t.type && data.pageinfo) {
        const c = {};
        Object.keys(data.pageinfo).forEach(key => {
          const o = data.pageinfo[key];
          c[key] = (o && (o.numResults != null ? o.numResults : o.total)) || 0;
        });
        f.counts = c;
      }
      const list = Array.isArray(data.result) ? data.result : [];
      f.results = fsFlatten(list, t.type || '').slice(0, 40);
      f.sort = 'default';
      LOG('Search', '结果 ' + f.results.length + ' 条 · 分类=' + f.tab + ' · 通道=' + channel);
      CORE.floatDiag = Object.assign({}, CORE.floatDiag || {}, {
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        kw: k, tab: f.tab, channel: channel, count: f.results.length,
        counts: f.counts ? { video: f.counts.video, bili_user: f.counts.bili_user, article: f.counts.article } : null,
        lastError: ''
      });
    } else {
      f.lastError = lastErr || '未知错误';
      CORE.floatDiag = Object.assign({}, CORE.floatDiag || {}, {
        at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        kw: k, tab: f.tab, channel: '失败', count: 0, lastError: f.lastError
      });
    }
    fsRenderTabs(); fsRenderBody();
  }
  function doFloatSearch(kw) {
    const input = fsEl('.ib-search-input');
    const k = (kw || (input ? input.value : '') || '').trim();
    if (!k) return;
    if (input) input.value = k;
    fsSyncClear();
    fsPushHistory(k);
    runFloatSearch(k, CORE.floatSearch.tab);
  }
  function fsTab(id) {
    const t = FS_TABS.find(x => x.id === id); if (!t) return;
    CORE.floatSearch.tab = id;
    fsRenderTabs();
    if (CORE.floatSearch.kw) runFloatSearch(CORE.floatSearch.kw, id);
  }
  function fsPickSuggest(i) {
    const f = CORE.floatSearch;
    const w = f.suggest[i]; if (!w) return;
    const input = fsEl('.ib-search-input'); if (input) input.value = w;
    fsSyncClear(); fsPushHistory(w); runFloatSearch(w, f.tab);
  }
  function fsMoveSuggest(d) {
    const f = CORE.floatSearch;
    if (!f.suggest.length) return false;
    f.sugIndex = (f.sugIndex + d + f.suggest.length + 1) % (f.suggest.length + 1);
    if (f.sugIndex === f.suggest.length) f.sugIndex = -1;   // 回到「输入词本身」
    fsRenderBody();
    return true;
  }
  function searchShouldHijack() {
    return !!(CORE.floatSearch && CORE.floatSearch.open) || CORE.searchOrigin === 'float';
  }
  function releaseNativeSearchOrigin() {
/* 交还原生：只清脚本标记 + 还原被临时强制亮出的顶栏。
       绝不 blur、不派发空白点击、不拦事件，B 站完整收到这次提交。 */
    if (CORE.searchOrigin === 'native') CORE.searchOrigin = null;
    try { if (CORE.nativeSearch) CORE.nativeSearch.open = false; } catch (e) {}
    try { nsRestoreForced(); } catch (e) {}
  }
  function hijackOfficialSearch(kw) {
    if (!searchShouldHijack()) {
      releaseNativeSearchOrigin();
      LOG('Search', '本次不是浮层会话 → 提交交还 B 站原生，不弹浮层');
      return;
    }
    const k = (kw || '').trim();
    if (CORE.nativeSearch.open) closeNativeSearch('提交搜索', { silent: true, keepValue: true });
    if (!k) { openFloatSearch(); return; }
    openFloatSearch(k, true);
    toast('已在浮层里搜索「' + k + '」· 不跳页面');
  }
  function installSearchGuard() {
    document.addEventListener('submit', e => {
      const f = e.target;
      let input = null;
      try { input = f && f.querySelector && f.querySelector('input'); } catch (_) {}
      if (officialSearchInput(input) || (f && /nav-search|search/i.test((f.id || '') + ' ' + (f.className || '')))) {
        if (!searchShouldHijack()) {
          releaseNativeSearchOrigin();
          LOG('Search', 'S 已选原生搜索 → 表单提交交还 B 站，不弹浮层');
          return;
        }
        e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
        try { input && input.blur(); } catch (_) {}
        hijackOfficialSearch(input ? input.value : '');
        LOG('Search', '已拦截 B 站原生表单提交');
      }
    }, true);
    document.addEventListener('click', e => {
      const path = (e.composedPath && e.composedPath()) || [e.target];
      const a = path.find(n => n && n.tagName === 'A' && n.href);
      if (!a) return;
      if (/search\.bilibili\.com|m\.bilibili\.com\/search|\/search\?keyword|search\.bilibili/i.test(a.href)) {
        if (!searchShouldHijack()) {
          releaseNativeSearchOrigin();
          LOG('Search', 'S 已选原生搜索 → 搜索链接交还 B 站，不弹浮层');
          return;
        }
        e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation();
        let kw = '';
        try { kw = new URL(a.href, location.href).searchParams.get('keyword') || ''; } catch (_) {}
        if (!kw) { const i = firstMatch(['#nav-searchform input', '.nav-search-input', 'input[placeholder*="搜索"]']); kw = i ? i.value : ''; }
        hijackOfficialSearch(kw);
        LOG('Search', '已拦截搜索链接跳转');
      }
    }, true);
    try {
      const pw = pageWindow();
      const orig = pw.open;
      if (orig && !orig.__bpeWrapped) {
        const wrapped = function (u) {
          if (typeof u === 'string' && /search\.bilibili\.com|m\.bilibili\.com\/search|\/search\?keyword/i.test(u)) {
            if (!searchShouldHijack()) {
              releaseNativeSearchOrigin();
              LOG('Search', 'S 已选原生搜索 → window.open 交还 B 站，不弹浮层');
              return orig.apply(this, arguments);
            }
            let kw = '';
            try { kw = new URL(u, location.href).searchParams.get('keyword') || ''; } catch (_) {}
            hijackOfficialSearch(kw);
            LOG('Search', '已拦截 window.open 搜索跳转');
            return null;
          }
          return orig.apply(this, arguments);
        };
        wrapped.__bpeWrapped = true;
        pw.open = wrapped;
      }
    } catch (e) { LOG('Search', 'window.open 防护未安装：' + e.message); }
  }
