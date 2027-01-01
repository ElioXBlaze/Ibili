/* ── 播放器控制：倍速 / 音量 / 元素 ── */
  let curVideo = null, unmuteTries = 0;
  const raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window)
    : (f => setTimeout(f, 16));
  const Rate = {
    applying: false, intent: null, pending: null, frame: 0, watchdog: null,
    saveTimer: null, toastKey: '', toastAt: 0,
    writes: 0, coalesced: 0, suppressed: 0, verified: 0,
    silenceUntil: 0, silenceMs: 420, debounce: null, verifyTimer: null,
    lastVideo: null,
    pitch(off, v) {
      if (!v) return false;
      let did = false;
      try {
        if ('preservesPitch' in v) { v.preservesPitch = !off; did = true; }
        if ('webkitPreservesPitch' in v) { v.webkitPreservesPitch = !off; did = true; }
        if ('mozPreservesPitch' in v) { v.mozPreservesPitch = !off; did = true; }
      } catch (_) {}
      return did;
    },
    set(v, r, opts) {
      if (!v) return false;
      const o = opts || {};
    const RL = (Array.isArray(CFG.rateList) && CFG.rateList.length)
      ? CFG.rateList : (window.__IB_RATE_TABLE__ || [1/180, 32]);
    let _lo = Infinity, _hi = -Infinity;
    for (let _i = 0; _i < RL.length; _i++) {
      const _x = Number(RL[_i]);
      if (!isFinite(_x)) continue;
      if (_x < _lo) _lo = _x;
      if (_x > _hi) _hi = _x;
    }
    const rate = Math.min(_hi, Math.max(_lo, Number(r) || 1));
      this.pending = { v: v, rate: rate, remember: !!o.remember,
        quiet: !!o.quiet, tag: o.tag || '' };
/* 意图立刻同步：ratechange 里的 correct() 不能再拿旧 intent 把新档位改回去 */
      this.intent = rate;
      this.lastVideo = v;
      const ms = (CFG.rateCoalesce === false || o.immediate) ? 0
        : Math.max(0, Math.min(600, Number(CFG.rateCoalesceMs) || 0));
      if (ms > 0 && !(CORE.officialHold && CORE.officialHold.active)) {
        this.coalesced++;
        if (this.debounce) clearTimeout(this.debounce);
        this.debounce = setTimeout(() => { this.debounce = null; this.flush(); }, ms);
        return true;
      }
      if (this.debounce) { clearTimeout(this.debounce); this.debounce = null; }
      if (this.frame && this.watchdog) return true;
      this.frame = raf(() => {
        this.frame = 0;
        if (this.watchdog) { clearTimeout(this.watchdog); this.watchdog = null; }
        this.flush();
      });
      if (!this.watchdog) this.watchdog = setTimeout(() => {
        this.watchdog = null; this.frame = 0; this.flush();
      }, 90);
      return true;
    },
/* 静默期结束后只做一次「确实被改回」的复核；正常换档不会多写一次 */
    verify(v) { var _n=window.__IB_NATIVE_RATE__, _h=window.__IB_RATE_HUB__, _t=Date.now(), _act=!!(_n&&_n.rate&&_t-_n.at<1500)||!!(_h&&_t-_h.inputAt<1500); if(_act){ if(v&&this.intent!==null&&Math.abs(v.playbackRate-this.intent)>1e-6){ this.intent=v.playbackRate; this.remember(v.playbackRate); } if(this.verifyTimer){clearTimeout(this.verifyTimer);this.verifyTimer=null;} return; }
      if (this.verifyTimer) clearTimeout(this.verifyTimer);
      this.verifyTimer = setTimeout(() => {
        this.verifyTimer = null;
        if (!v || this.intent === null) return;
        if (CORE.officialHold && CORE.officialHold.active) return;
        if (Math.abs(v.playbackRate - this.intent) <= 1e-6) return;
        this.verified++;
        this.applying = true;
        try { v.playbackRate = this.intent; } catch (_) {}
        raf(() => { this.applying = false; });
        LOG('Rate', '静默期复核 → ' + this.intent + '×（仅被改回时才写）');
      }, this.silenceMs + 12);
    },
    flush() {
      const p = this.pending; this.pending = null;
      if (!p || !p.v) return;
      if (CORE.officialHold && CORE.officialHold.active) return;   
      if (Math.abs(p.v.playbackRate - p.rate) < 1e-6) {
        if (p.remember) this.remember(p.rate);
        return;
      }
      this.intent = p.rate;
      this.lastVideo = p.v;
/* 可选：关掉音高保持（默认关）——不做 time-stretch 重采样，
         可减轻音频侧开销；但声音会变尖，学习类视频不一定合适。
         注意：这不能消除 Bug 326890 的帧冻结，只减音频 DSP 负担。 */
      this.pitch(CFG.rateNoPitch === true, p.v);
/* 实验项：写入前后临时静音，试图绕开带音轨管线的重配。
         默认关，不承诺有效。 */
      let muteUndo = null;
      if (CFG.rateMuteSwap === true && !p.v.muted) {
        try { p.v.muted = true; muteUndo = () => { try { p.v.muted = false; } catch (_) {} }; } catch (_) {}
      }
      this.applying = true;
      this.writes++;
      try { p.v.playbackRate = p.rate; } catch (e) {}
      this.silenceUntil = Date.now() + this.silenceMs;
      this.verify(p.v);
      if (muteUndo) raf(muteUndo);
      raf(() => { this.applying = false; });
      if (p.remember) this.remember(p.rate);
      if (!p.quiet) this.toastRate(p.rate, p.tag);
      LOG('Rate', '写入 ' + p.rate + '×' + (p.quiet ? '（静默）' : '') + (p.tag ? ' · ' + p.tag : ''));
    },
    remember(rate) {
      CFG.rate = rate;
      if (this.saveTimer) clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => { this.saveTimer = null; save(); }, 160);
    },
    toastRate(rate, tag) {
      /*旧版 140ms 去重在两套倍速并发时会吞掉换挡提示。
         现在只在「完全相同的一次写入」极短间隔内去重，不同档位一律显示。 */
      const key = rate + '|' + (tag || ''), now = Date.now();
      if (key === this.toastKey && now - this.toastAt < 40) return;
      this.toastKey = key; this.toastAt = now;
      toast(H('rate_toast', { tag: tag ? tag + ' · ' : '', v: rate }));
    },
// 旧调用点统一处理；是否需修改不依赖读回判断。
    apply(v, r, remember, quiet, immediate) {
      if (!v) return false;
      const changed = Math.abs(v.playbackRate - (Number(r) || 1)) >= 1e-6;
      this.set(v, r, { remember: remember, quiet: quiet, immediate: !!immediate });
      return changed;
    },
// ratechange 校正：只排一次下一帧，绝不连写
    correct(v) { if ((CORE.officialHold&&CORE.officialHold.active)||(CORE.touchRate&&CORE.touchRate.active)) return; var _n=window.__IB_NATIVE_RATE__, _h=window.__IB_RATE_HUB__, _now=Date.now(), _fresh=!!(_n&&_n.rate&&_now-_n.at<1500), _input=!!(_h&&_now-_h.inputAt<1500), _off=!!(v&&this.intent!==null&&Math.abs(v.playbackRate-this.intent)>1e-6); if(!this.applying && !this.pending && !this.debounce && !(CORE.officialHold&&CORE.officialHold.active) && !(CORE.touchRate&&CORE.touchRate.active) && (_fresh||_input) && _off){ var _want=_fresh?_n.rate:v.playbackRate; this.intent=_want; this.remember(_want); if(this.verifyTimer){clearTimeout(this.verifyTimer);this.verifyTimer=null;} this.silenceUntil=Math.max(this.silenceUntil,_now+300); if(Math.abs(v.playbackRate-_want)>1e-6){ this.applying=true; try{v.playbackRate=_want;}catch(_e){} var _s=this; setTimeout(function(){_s.applying=false;},0); } return; }
      if (!v || this.intent === null || this.applying) return;
      if (Date.now() < this.silenceUntil) { this.suppressed++; return; }
      if (this.pending || this.debounce) { this.suppressed++; return; }
      if (CORE.officialHold && CORE.officialHold.active) return;
      if (Math.abs(v.playbackRate - this.intent) <= 1e-6) return;
      const target = this.intent;
      setTimeout(() => {
        if (this.intent !== target || Math.abs(v.playbackRate - target) < 1e-6) return;
        this.applying = true;
        try { v.playbackRate = target; } catch (e) {}
        setTimeout(() => { this.applying = false; }, 0);
        LOG('Rate', 'ratechange 校正一次 → ' + target + '×');
      }, 0);
    }
  };
  function findVideo() {
    /*只认主播放器 <video>。B 站右侧推荐卡片 hover 会生成预览 <video>，
       旧逻辑按「面积 + 有 src + 正在播放」打分，主播放器暂停/切页时预览 video 反而
       得分最高 → 被接管，fillWatchdog 随后把 width/height/object-fit 以 !important
       写到预览 video 及其父级 → 画面向右撑破卡片容器（蓝圈现象）。 */
    const isMainVideo = x => {
      try {
        if (!x || !x.isConnected) return false;
        const CARD = '.bili-video-card, .video-card, .recommend-card, ' +
          '[class*="video-card"], [class*="preview"], .ib-card--side, ' +
          '.bili-video-card__preview, .video-card__preview';
        if (x.closest(CARD)) return false;
        const PLAYER = '.bpx-player-container, #bilib-player, .bilibili-player, ' +
          '.bpx-player-video-area, .player-video-area, #bofqi, ' +
          '[class*="player-video"], [class*="bpx-player"]';
        if (x.closest(PLAYER)) return true;
        return (x.clientWidth >= 320 || x.videoWidth >= 640);
      } catch (e) { return false; }
    };
    const list = deepFind('video').filter(isMainVideo);
    if (!list.length) {
      return (curVideo && curVideo.isConnected && isMainVideo(curVideo)) ? curVideo : null;
    }
// 只处理可见且已在播的主播放器。
    const score = x => {
      let s = (x.clientWidth * x.clientHeight) || (x.videoWidth * x.videoHeight) || 0;
      if (x.currentSrc || x.src) s += 200000;
      if (!x.paused) s += 500000;
      try { if (window.getComputedStyle && getComputedStyle(x).display === 'none') s -= 1000000; } catch (e) {}
      return s;
    };
    list.sort((a, b) => score(b) - score(a));
    const v = list[0] || null;
    if (v && v !== curVideo) {
      curVideo = v; unmuteTries = 0;
      attachVideo(v);
      LOG('Video', '接管 <video> ' + (v.videoWidth || '?') + '×' + (v.videoHeight || '?'));
    }
    return curVideo;
  }
  function userHasGesture() {
    if (CORE.gestureSeen) return true;
    try {
      const ua = navigator.userActivation;   
      if (ua && (ua.isActive || ua.hasBeenActive)) return true;
    } catch (e) {}
    return CORE.lastGestureAt > 0 && (Date.now() - CORE.lastGestureAt) < 3000;
  }
  function apNote(msg, extra) {
    CORE.apDiag = Object.assign({
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), msg: msg,
      tries: CORE.apTries, gesture: userHasGesture()
    }, extra || {});
    LOG('AutoPlay', msg + (extra ? ' · ' + JSON.stringify(extra) : ''));
  }
  function volumeIsSettable() {
    if (CORE.volSettable !== null) return CORE.volSettable;
    try {
      const probe = document.createElement('audio');
      probe.volume = 0.5;   // 不用 0/1：忽略写入的浏览器恰好会读回 1，会误判为可写
      CORE.volSettable = Math.abs(probe.volume - 0.5) < 0.001;
    } catch (e) { CORE.volSettable = false; }
    return CORE.volSettable;
  }
  function userAdjusting() {
    try { if (navigator.userActivation && navigator.userActivation.isActive) return true; } catch (e) {}
    return CORE.lastGestureAt > 0 && (Date.now() - CORE.lastGestureAt) < 1500;
  }
  function rememberVolume(val, src) {
    if (src === 'volumechange' && CORE.touchVolGuardActive) return false;
    if (!CFG.enabled || !CFG.rememberVolume) return false;
    const x = Math.min(1, Math.max(0, Number(val)));
    if (!isFinite(x) || Math.abs(x - Number(CFG.preferredVolume)) < 0.001) return false;
    CFG.preferredVolume = x;
    CORE.volDiag = Object.assign({}, CORE.volDiag || {}, {
      savedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      savedValue: x, source: src, settable: volumeIsSettable()
    });
    if (CORE.volSaveTimer) clearTimeout(CORE.volSaveTimer);
    CORE.volSaveTimer = setTimeout(() => { CORE.volSaveTimer = null; save(); }, 220);
    LOG('Volume', '已记住用户音量 ' + Math.round(x * 100) + '%（来源 ' + src + '）');
    return true;
  }
  function applyPreferredVolume(v) {
    if (!v || !CFG.rememberVolume || !volumeIsSettable()) return false;
    const x = Math.min(1, Math.max(0, Number(CFG.preferredVolume)));
    CORE.applyingVolume = true;
    try { v.volume = x; } catch (e) {}
    setTimeout(() => { CORE.applyingVolume = false; }, 0);
    return true;
  }
  function raiseVolumeIfZero(v) {
    try {
      if (v && typeof v.volume === 'number' && v.volume < 0.01) {
        const x = Math.min(1, Math.max(0.05, Number(CFG.preferredVolume) || 0.8));
        v.volume = x;
        return true;
      }
    } catch (e) {}
    return false;
  }
  function unmuteNow(v, why) {
    const silent = v && (v.muted || (typeof v.volume === 'number' && v.volume < 0.01));
    if (!CFG.enabled || !CFG.autoUnmute || CORE.userMuted || !silent) return false;
    CORE.applyingVolume = true;
    try {
      v.muted = false;
      const wrote = applyPreferredVolume(v);
      raiseVolumeIfZero(v);          /* 门槛关掉时也要真的出声 */
      CORE.biliAutoMuteUntil = 0;
      LOG('Volume', '解除静音（' + why + '）· 记忆 ' + Math.round(CFG.preferredVolume * 100) + '% · volume 可写=' + volumeIsSettable());
      CORE.volDiag = Object.assign({}, CORE.volDiag || {}, {
        unmutedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        reason: why, muted: v.muted, actualVolume: v.volume,
        preferred: CFG.preferredVolume, wroteVolume: wrote,
        settable: volumeIsSettable(),
        systemVolume: '由 iPad 侧键 / 控制中心控制，网页脚本无权读取或设置'
      });
      return true;
    } finally { setTimeout(() => { CORE.applyingVolume = false; }, 0); }
  }
  let restoreQueued = false;
  function scheduleRestore(v) {
    if (restoreQueued) return;
    restoreQueued = true;
    raf(() => { restoreQueued = false; restoreRate(v); });
  }
  function restoreRate(v) {
    if (CORE.officialHold && CORE.officialHold.active) return;   
    if (CORE.touchRate && CORE.touchRate.active) return;         
    if (Date.now() < Rate.silenceUntil) { Rate.suppressed++; return; }
    if (Rate.pending || Rate.debounce) { Rate.suppressed++; return; }  // 同窗口内不抢写。
    const want = CFG.rate || 1;
    if (v && Math.abs(v.playbackRate - want) < 1e-6) return;
    const _hub = window.__IB_RATE_HUB__, _recent = !!(_hub && Date.now() - (_hub.inputAt || 0) < 2000);
    if (v && _recent && Math.abs(v.playbackRate - 1) > 1e-6) { CFG.rate = v.playbackRate; Rate.intent = v.playbackRate; save(); return; }
    if (CFG.rateEnabled && CFG.rememberRate && Math.abs(want - 1) > 1e-6) Rate.apply(v, want, false);
  }
  function resetRateToNormal(why) {
    CFG.rate = 1; save();                       // 必须：彻底抹掉「之前的档位」，换片也不会写回
    const v = findVideo();
    if (!v) { CORE.rateDiag = { at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), reason: why, result: '未找到视频', rememberedRate: 1 }; return false; }
    const before = v.playbackRate;
    const changed = Rate.apply(v, 1, true, true, true);
    CORE.rateDiag = {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }), reason: why,
      before: before, after: 1, changed: changed, rememberedRate: 1
    };
    CORE.touchRate = { active: false, session: 'idle', rate: 1 };
    CFG.touchLockRate = 0; CORE.touchLock = { rate: 0 };
    CORE.touchDiag = null;
    if (typeof Touch !== 'undefined') { Touch.hideLock(); Touch.hideHud(); }
    LOG('Rate', '回到 1× 原速（' + why + '）· 之前 ' + before + '×');
    return true;
  }
  function isOppositeStep(dir, cur) {
    return (cur > 1.001 && dir < 0) || (cur < 0.999 && dir > 0);
  }
  function maybeCancelOnLongPress(src) {
    const h = CORE.rateHold;
    if (!h || h.fired || !h.opposite) return false;
    h.fired = true;
    if (h.timer) { clearTimeout(h.timer); h.timer = null; }
    if (resetRateToNormal('长按相反档键 · ' + src)) toast('↩︎ 已取消倍速 · 回到 1× 原速');
    return true;
  }
  function endOfficialHold() {
    const h = CORE.officialHold, seen = h && h.official3xSeen;
    const back = (h && typeof h.baseRate === 'number' && h.baseRate > 0) ? h.baseRate
               : (Rate.intent !== null && Rate.intent !== undefined ? Number(Rate.intent) : (CFG.rate || 1));
    CORE.rateDiag = Object.assign({}, CORE.rateDiag || {}, {
      at: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      reason: '官方长按右方向键 3× 松开（统一倍速：恢复长按前档位）',
      official3xSeen: !!seen, restoredRate: back
    });
    CORE.officialHold = null;
/* 单一真值源：长按是临时覆盖，松手回到长按前的统一档位，不抹成 1×。 */
    CFG.rate = back; save();
    const v = curVideo || findVideo();
    if (v) Rate.apply(v, back, false, true, true);
    raf(() => {
      const v2 = curVideo || findVideo();
      if (v2 && Math.abs(v2.playbackRate - back) > 1e-6) Rate.apply(v2, back, false, true, true);
    });
    toast('↩︎ 松开右方向键 · 已回到 ' + back + '× 原速');
    LOG('Rate', '官方长按 3× 结束 → 恢复 ' + back + '×（检测到官方 3×=' + !!seen + '）');
  }

  const AP_WINDOW = 20000, AP_TICK = 320;
  let apTimer = null;
  function apKey(v) {
    if (!v) return '';
    return (currentBvid() || 'anon') + '|' + String(v.currentSrc || v.src || '').slice(-30);
  }
  function stopAutoPlay() {
    if (apTimer) { clearTimeout(apTimer); apTimer = null; }
  }
  function apAllowed(v, key) {
    if (!CFG.enabled || !CFG.autoPlay || !v || !v.paused) return false;
    if (CORE.apPlayed[key] || CORE.apPaused[key]) return false;
    return true;
  }
  function clickOfficialPlay() {
    const btn = firstMatch([
      '.bpx-player-ctrl-btn.bpx-player-ctrl-play', '.bpx-player-ctrl-play',
      '[class*="player"] [class*="play-btn"]', '.bilib-player-video-btn-start',
      '[class*="video-play"]', '[aria-label*="播放"]'
    ]);
    if (!btn) { apNote('未找到 B 站官方播放按钮（纯 play() 重试继续）', {}); return false; }
    try { btn.click(); apNote('已点 B 站官方播放按钮兜底', {}); return true; }
    catch (e) { apNote('点官方播放按钮失败：' + e.message, {}); return false; }
  }
  function tryEarlyUnmute(v, key) {
    const E = CORE.earlyUnmute;
    if (!CFG.enabled || !CFG.autoUnmute || CORE.userMuted || !v || !v.muted) return false;
    if (E.keys[key]) return false;
    E.keys[key] = 1; E.tried++;
    CORE.apUnmuteProbing = key;
    const ok = unmuteNow(v, '起播同步 · 零点击尝试');
    if (!ok) {
      CORE.apUnmuteProbing = null;
      E.lastReason = 'unmuteNow 未执行（已非静音 / 自动解除关闭）';
      return false;
    }
    setTimeout(() => {
      if (CORE.apUnmuteProbing !== key) return;
      CORE.apUnmuteProbing = null;
      if (CORE.apPaused[key]) { E.lastReason = '此间你主动暂停了，脚本让位不抢播'; return; }
      if (v.paused) {
        E.reverted++;
        CORE.biliAutoMuteUntil = Date.now() + 8000;
        CORE.userMutedExplicit = false;
        CORE.applyingVolume = true;
        try { v.muted = true; } catch (e) {}
        setTimeout(() => { CORE.applyingVolume = false; }, 0);
        const p = v.play(); if (p && p.catch) p.catch(() => {});
        E.lastReason = 'Safari 在无手势上下文暂停了播放 → 已回退静音续播；首次真实手势仍会出声';
        apNote('零点击解除静音被 Safari 回退（平台限制，画面不中断）', { key: key });
      } else {
        E.ok++;
        E.lastReason = '✅ 零点击已带声音起播（无需点画面）';
        apNote('零点击解除静音成功 · 进播放页即有声音', { key: key });
      }
    }, 160);
    return true;
  }
  function tryPlayOnce(v, key) {
    if (!apAllowed(v, key)) return;   // 唯一硬门槛：所有调用都会过这一关
    CORE.apTries++;
    const audible = CFG.autoUnmute && !CORE.userMuted;
    CORE.applyingVolume = true;
    try {
      v.autoplay = true; v.playsInline = true;
      if (audible) { v.muted = false; applyPreferredVolume(v); }
      else { v.muted = true; }
    } catch (e) {}
    let p;
    try { p = v.play(); }
    catch (e) {
      CORE.applyingVolume = false;
      apNote('调用 play() 抛错', { err: e.message, readyState: v.readyState });
      return;
    }
    setTimeout(() => { CORE.applyingVolume = false; }, 0);
    if (p && typeof p.then === 'function') {
      p.then(() => {
// 立刻把暂停状态还回去，绝不让「迟到的成功」把画面又拉起来。
        if (CORE.apPaused[key]) {
          try { v.pause(); } catch (e) {}
          stopAutoPlay();
          apNote('起播回调迟到，但检测到你已暂停 → 保持暂停', { key: key });
          return;
        }
        CORE.apPlayed[key] = 1;
        stopAutoPlay();
        apNote(audible ? '✅ 已带声音起播（零延迟）· 此后暂停完全归你'
                       : '✅ 已静音起播 · 首次手势同步恢复声音',
          { readyState: v.readyState, muted: v.muted, volume: CFG.preferredVolume });
        if (v.muted) tryEarlyUnmute(v, key);
      }).catch(err => {
        if (CORE.apPaused[key] || CORE.apPlayed[key]) return;
        const name = (err && err.name) || '';
// 带声音被拒 → 立刻静音起播（静音自动播放不需要手势，合法），
// 声音留到第一次真实手势里同步恢复；不提前标记收手，交给 playing / 重试链判断。
        if (audible && (name === 'NotAllowedError' || name === 'NotSupportedError')) {
          CORE.biliAutoMuteUntil = Date.now() + 8000;
          CORE.userMutedExplicit = false;
          CORE.applyingVolume = true;
          try {
            v.muted = true;
            const p2 = v.play();
            if (p2 && p2.catch) p2.catch(() => {});
          } catch (e) {}
          setTimeout(() => { CORE.applyingVolume = false; }, 0);
          apNote('带声音起播被浏览器拒绝 → 已静音起播（首次手势即恢复声音）',
            { err: name, readyState: v.readyState, hasSrc: !!(v.currentSrc || v.src) });
          return;
        }
        apNote('浏览器拒绝起播', {
          err: name, msg: (err && err.message) || '', readyState: v.readyState,
          hasSrc: !!(v.currentSrc || v.src), muted: v.muted
        });
        if (CORE.apTries === 3 && !CORE.apOfficialClicked && apAllowed(v, key)) {
          CORE.apOfficialClicked = true;
          clickOfficialPlay();
        }
      });
    } else {
      CORE.apPlayed[key] = 1;
      stopAutoPlay();
      apNote('✅ 已自动起播（同步 play）· 此后暂停完全归你', { readyState: v.readyState });
    }
  }
  function scheduleAutoPlay(v) {
    if (!apAllowed(v, apKey(v))) return;   // 已在播 / 已收手 → 连重试定时器都不排
    const key = apKey(v);
    if (!CORE.apStart[key]) {
      CORE.apStart[key] = Date.now(); CORE.apTries = 0; CORE.apOfficialClicked = false;
      CORE.apKicked = CORE.apKicked || {};
      apNote('开始自动起播重试（20 秒窗口）', { key: key, autoPlay: CFG.autoPlay });
    }
    if (!CORE.apKicked[key]) { CORE.apKicked[key] = 1; tryPlayOnce(v, key); }
    if (apTimer) return;
    apTimer = setTimeout(() => {
      apTimer = null;
      const cur = findVideo() || v;
      if (!cur) return;
      const k = apKey(cur);
      if (!apAllowed(cur, k)) return;   
      if (Date.now() - (CORE.apStart[k] || Date.now()) > AP_WINDOW) {
        apNote('20 秒窗口结束，停止自动重试（可点 🎬 立即尝试自动播放）', {});
        return;
      }
      tryPlayOnce(cur, k);
      scheduleAutoPlay(cur);
    }, AP_TICK);
  }
  function autoPlayVideo(v) { scheduleAutoPlay(v); }
  function attachVideo(v) { /*同一 <video> 只绑一次：B 站 SPA 复用元素重入时，监听器仍在元素上，跳过即可。 */
  if (!v || v.__ibAttached) { if (globalThis.__IB_RT_STATS__) globalThis.__IB_RT_STATS__.bump("attachSkipped"); return; }
  v.__ibAttached = true;
  if (globalThis.__IB_RT_STATS__) globalThis.__IB_RT_STATS__.bump("attachBound");

  // 都被 B 站的 stopImmediatePropagation 拦掉，at-target 这一层仍可能收到。
    try { installTouchLayer(v, 'element'); installTouchLayer(v.parentElement || v, 'element'); }
    catch (e) { LOG('Touch', '元素层绑定跳过：' + e.message); }
    const onMeta = () => {
      autoPlayVideo(v);
      scheduleRestore(v);
// 不覆盖系统音量、不制造假同步）。脚本写入由 applyingVolume 屏蔽，不会污染记忆。
      applyPreferredVolume(v);
    };
    ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough', 'durationchange']
      .forEach(t => v.addEventListener(t, onMeta, { passive: true }));
    v.addEventListener('playing', () => {
      const k = apKey(v);
      CORE.apPlayed[k] = 1;
      stopAutoPlay();
      scheduleRestore(v);
      applyPreferredVolume(v);
      if (v.muted && CFG.autoPlay) tryEarlyUnmute(v, k);
// Apple：unmute 必须在手势回调内同步完成；这里是 play() 已成功的续接，
    }, { passive: true });
    v.addEventListener('pause', () => {
      const k = apKey(v);
      if (CORE.apUnmuteProbing === k) {
        apNote('零点击 unmute 试探让 Safari 暂停了 · 交给看门狗回退', { key: k });
        return;
      }
      CORE.apPaused[k] = 1;
      stopAutoPlay();
      apNote('检测到暂停 · 自动起播已永久收手（不再补播）', { key: k, played: !!CORE.apPlayed[k] });
    }, { passive: true });
    v.addEventListener('volumechange', () => {
      const wasMuted = CORE.lastMuted;
      CORE.lastMuted = v.muted;
      if (CORE.applyingVolume || !userAdjusting()) return;   // 脚本写入 / B 站初始化 / 第三方脚本
      if (Date.now() < CORE.biliAutoMuteUntil) return;
      if (v.muted && wasMuted === false) {
        CORE.userMuted = true;                               // 推断值：首次真实手势会清掉
        CORE.userMutedExplicit = false;
        CORE.volDiag = Object.assign({}, CORE.volDiag || {}, {
          userMuted: true, userMutedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false })
        });
        LOG('Volume', '检测到用户主动静音 · 自动解除静音让位（按 M 或点音量按钮可恢复）');
        return;
      }
      if (!v.muted && wasMuted === true) {
        CORE.userMuted = false;                              
        CORE.userMutedExplicit = false;
        LOG('Volume', '检测到用户主动取消静音 · 恢复自动解除静音');
      }
      if (!volumeIsSettable()) return;                      // iPad：v.volume 恒为 1，数值不可信
      rememberVolume(v.volume, 'volumechange');             // 含 0%：只要调整就记
    }, { passive: true });
    v.addEventListener('ratechange', () => {
// 脚本不主动写 3×，完全交给 B 站官方响应。
      if (CORE.officialHold && CORE.officialHold.active && Math.abs(v.playbackRate - 3) < 0.75) {
        CORE.officialHold.official3xSeen = true;
      }
      if (!Rate.applying) {
        LOG('Rate', '播放器/其他脚本把倍速改为 ' + v.playbackRate + '×');
        Rate.correct(v);          
      }
    }, { passive: true });
    onMeta();
  }
  const Fill = {
    video: null, parent: null, snapV: null, snapP: null, active: false, lastMode: ''
  };
  const FILL_PROPS = ['width', 'height', 'object-fit', 'display', 'margin', 'background'];
  function snapshotStyle(el) {
    if (!el) return null;
    const o = {};
    FILL_PROPS.forEach(p => {
      try { o[p] = { v: el.style.getPropertyValue(p), pri: el.style.getPropertyPriority(p) }; } catch (e) {}
    });
    return o;
  }
  function restoreStyle(el, snap) {
    if (!el || !snap) return;
    FILL_PROPS.forEach(p => {
      try {
        const s = snap[p];
        if (!s) return;
        if (s.v) el.style.setProperty(p, s.v, s.pri || '');
        else el.style.removeProperty(p);
      } catch (e) {}
    });
  }
  const GestureLayer = {
    host: null, sig: '', tiles: [], holes: [],
    tap: null, lastTapAt: 0, lastTapX: 0, lastTapY: 0,

    area() {
      const C = CORE.dmClip;
      let val = null, source = '';
      try {
        const keys = ['bpx_player_profile', 'bilibili_player_settings',
          'bpx-player-setting', 'player_setting', 'bpx_player_settings'];
        for (const k of keys) {
          let raw = null;
          try { raw = localStorage.getItem(k); } catch (e) {}
          if (!raw) continue;
          let j = null; try { j = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { continue; }
          if (!j || typeof j !== 'object') continue;
          const cand = j.dmArea ?? j.danmakuArea ?? j.dm_area ?? j.dmScreen ??
            (j.dm && (j.dm.area ?? j.dm.dmArea ?? j.dm.screen)) ??
            (j.danmaku && (j.danmaku.area ?? j.danmaku.screen));
          if (cand !== undefined && cand !== null) {
            const n = Number(cand);
            if (isFinite(n) && n > 0) {
              val = n > 4 ? n / 100 : (n >= 1 && n <= 4 ? [0.25, 0.5, 0.75, 1][Math.round(n) - 1] : n);
              source = 'B 站播放器配置 ' + k;
              break;
            }
          }
        }
      } catch (e) {}
      if (val === null) {
        try {
          const el = document.querySelector('[data-dm-area],[data-danmaku-area],.bpx-player-dm-area,[class*="dm-area"],[class*="danmaku-area"]');
          if (el) {
            const raw = el.getAttribute('data-dm-area') || el.getAttribute('data-danmaku-area') ||
              el.getAttribute('data-value') || '';
            const txt = (el.textContent || '') + ' ' + raw;
            if (/1\/4|四分之一|25%/.test(txt)) val = 0.25;
            else if (/半屏|1\/2|50%/.test(txt)) val = 0.5;
            else if (/3\/4|75%/.test(txt)) val = 0.75;
            else if (/全屏|不限|100%/.test(txt)) val = 1;
            if (val !== null) source = 'B 站弹幕设置面板';
          }
        } catch (e) {}
      }
      if (val === null) { val = 0.25; source = '内置回退 1/4 屏（未读到 B 站配置）'; }
      val = Math.min(1, Math.max(0.15, val));
      C.area = val; C.source = source;
      C.hudAvoid = Math.round(val * 100) + '%';
      try {
        const ds = document.documentElement.style;
        if (ds.getPropertyValue('--ib-dm-keep') !== C.hudAvoid)
          ds.setProperty('--ib-dm-keep', C.hudAvoid);
      } catch (e) {}
      return val;
    },

    state() {
      if (document.fullscreenElement || document.webkitFullscreenElement) return 'system';
      let ds = '';
      try {
        const c = document.querySelector('.bpx-player-container,[class*="player-container"]');
        ds = (c && c.getAttribute('data-screen')) || '';
      } catch (e) {}
      if (ds === 'web' || (typeof WebFull !== 'undefined' && WebFull.isOn())) return 'web';
      if (ds === 'full') return 'full';
      return 'inline';
    },

    controlRects(R) {
      const sels = ['.bpx-player-control-bottom', '.bpx-player-control-entity',
        '.bpx-player-ctrl-bottom', '.bpx-player-progress', '.bpx-player-progress-wrap',
        '.bpx-player-video-inputbar', '.bpx-player-dm-input', '.bpx-player-dm-sendbar',
        '.bili-player-video-inputbar', '.bili-player-video-progress',
        '[class*="sendbar"]', '[class*="inputbar"]', '[class*="progress-wrap"]',
        '[class*="player-control-bottom"]', '[class*="danmaku-input"]'];
      const out = [], seen = new Set();
      const pad = 4;
      try {
        collectRoots().forEach(root => {
          sels.forEach(sel => {
            let list = [];
            try { list = Array.prototype.slice.call(root.querySelectorAll(sel)); } catch (e) {}
            list.forEach(el => {
              if (!el || seen.has(el)) return;
              seen.add(el);
              let e = null; try { e = el.getBoundingClientRect(); } catch (x) { return; }
              if (!e.width || !e.height) return;
              const l = Math.max(R.l, e.left - pad), t = Math.max(R.t, e.top - pad);
              const r = Math.min(R.r, e.right + pad), b = Math.min(R.b, e.bottom + pad);
              if (r - l < 12 || b - t < 8) return;
              if ((r - l) > R.w * 0.97 && (b - t) > R.h * 0.9) return;
              out.push({ l: l, t: t, r: r, b: b, cls: String(el.className || '').slice(0, 60) });
            });
          });
        });
      } catch (e) {}
// 控制栏常是 hover 才显形；读不到时按 B 站已知布局留底部安全条
      const hasBottom = out.some(h => h.b >= R.b - 8 && (h.r - h.l) > R.w * 0.5);
      if (!hasBottom) {
        const guard = Math.min(64, Math.round(R.h * 0.14));
        out.push({ l: R.l, t: R.b - guard, r: R.r, b: R.b, cls: '底部控件安全条（内置回退）' });
      }
      return out;
    },

    subtract(R, holes) {
      const cl = (x, a, b) => Math.max(a, Math.min(b, x));
      const hs = holes.map(h => ({ l: cl(h.l, R.l, R.r), t: cl(h.t, R.t, R.b),
        r: cl(h.r, R.l, R.r), b: cl(h.b, R.t, R.b) }))
        .filter(h => h.r - h.l > 1 && h.b - h.t > 1);
      const ys = new Set([R.t, R.b]);
      hs.forEach(h => { ys.add(h.t); ys.add(h.b); });
      const Y = Array.from(ys).sort((x, y) => x - y), out = [];
      for (let i = 0; i < Y.length - 1; i++) {
        const y0 = Y[i], y1 = Y[i + 1];
        if (y1 - y0 < 1) continue;
        const act = hs.filter(h => h.t <= y0 + 0.5 && h.b >= y1 - 0.5);
        const xs = new Set([R.l, R.r]);
        act.forEach(h => { xs.add(h.l); xs.add(h.r); });
        const X = Array.from(xs).sort((x, y) => x - y);
        for (let j = 0; j < X.length - 1; j++) {
          const x0 = X[j], x1 = X[j + 1];
          if (x1 - x0 < 1) continue;
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          if (act.some(h => cx > h.l && cx < h.r && cy > h.t && cy < h.b)) continue;
          out.push({ l: x0, t: y0, w: x1 - x0, h: y1 - y0 });
        }
      }
      return out;
    },

/* 所有事件路径（window 前置通道 / document / 元素层 / 手势层）共用的让行判定：
       落在控件洞内就不启动手势，B 站控制栏 / 输入框 / 进度条完全归 B 站。 */
    isHole(x, y) {
      const n = Number(x), m = Number(y);
      if (!isFinite(n) || !isFinite(m)) return false;
      return (this.holes || []).some(h => n >= h.l && n <= h.r && m >= h.t && m <= h.b);
    },
    contains(node) {
      let n = node;
      while (n) { if (n === this.host) return true; n = n.parentNode || n.parentElement; }
      return false;
    },

    install() {
      if (TOUCH_OFF) return null;   
      if (this.host && this.host.isConnected) return this.host;
      const h = document.createElement('div');
      h.className = 'ib-gl-host';
      h.setAttribute('data-bpe', 'gesture-layer');
      const self = this;
      ['pointerdown', 'pointermove', 'pointerup', 'pointercancel',
       'touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => {
        h.addEventListener(t, e => self.on(t, e),
          { capture: true, passive: t !== 'touchmove' });
      });
      ['click', 'dblclick'].forEach(t => {
        h.addEventListener(t, e => {
          if (!CFG.tapPassthrough) return;
          CORE.dmClip.tapSwallowed++;
          try { e.stopPropagation(); e.preventDefault(); } catch (_) {}
        }, { capture: true, passive: false });
      });
      (document.body || document.documentElement).appendChild(h);
      this.host = h;
      return h;
    },

    under(x, y) {
      try {
        if (document.elementsFromPoint) {
          const list = document.elementsFromPoint(x, y) || [];
          const el = list.find(n => n && !this.contains(n) && n !== document.body &&
            n !== document.documentElement && n !== document);
          if (el) return el;
        }
      } catch (e) {}
      try {
        const nodes = (this.host && this.host.children) ? Array.prototype.slice.call(this.host.children) : [];
        const saved = nodes.map(n => n.style && n.style.pointerEvents);
        nodes.forEach(n => { if (n.style) n.style.pointerEvents = 'none'; });
        if (this.host) this.host.style.pointerEvents = 'none';
        let el = null;
        try { el = document.elementFromPoint(x, y); } catch (e) {}
        nodes.forEach((n, i) => { if (n.style) n.style.pointerEvents = saved[i] || ''; });
        if (this.host) this.host.style.pointerEvents = '';
        return (el && !this.contains(el)) ? el : null;
      } catch (e) { return null; }
    },

    forwardTap(x, y, t0, src) {
      const C = CORE.dmClip;
      const now = Date.now(), dt = now - t0;
      const hold = Math.max(160, (Number(CFG.touchHoldMs) || 280) - 40);
      if (dt >= hold) { C.lastTapReason = '超过短按窗口（长按/滑动手势）'; return false; }
      if (CFG.tapPassthrough === false) { C.lastTapReason = '短按透传开关已关'; return false; }
// 控件洞内永远不合成点击：那块区域归 B 站控件，任何事件路径都守同一规则
      if (this.isHole(x, y)) { C.lastTapReason = '落在控件让行区，交还 B 站控件'; return false; }
      const el = this.under(x, y);
      if (!el) { C.lastTapReason = '穿透 tiles 后没找到下层元素'; return false; }
      const init = { bubbles: true, cancelable: true, view: window,
        clientX: x, clientY: y, button: 0, detail: 1 };
      try {
        el.dispatchEvent(new MouseEvent('click', init));
        C.tapForwarded++;
        C.lastTapTarget = (el.tagName || 'node') + '.' + String(el.className || '').slice(0, 46);
// 双击窗口：320ms 内、两点距离 < 30px
        if (now - this.lastTapAt < 320 && Math.abs(x - this.lastTapX) < 30 &&
            Math.abs(y - this.lastTapY) < 30) {
          el.dispatchEvent(new MouseEvent('dblclick', Object.assign({}, init, { detail: 2 })));
          C.dblForwarded++;
          this.lastTapAt = 0;
          C.lastTapReason = '已透传 单击 + 双击（B 站工具栏 / 暂停）';
        } else {
          this.lastTapAt = now; this.lastTapX = x; this.lastTapY = y;
          C.lastTapReason = '已透传 单击（B 站显隐工具栏）';
        }
        LOG('GestureLayer', '短按透传 → ' + C.lastTapTarget + ' · ' + C.lastTapReason + ' · src=' + src);
        return true;
      } catch (e) {
        C.lastTapReason = '合成 click 失败：' + e.message;
        return false;
      }
    },

    on(t, e) {
      const C = CORE.dmClip;
      C.touchSeen++;
      const ev = (e.touches || e.changedTouches) ? touchEv(e, t) : e;
      const isTouch = t.indexOf('touch') === 0;
      const tapSrc = isTouch ? 'touch' : 'pointer';
      if (t === 'touchstart' || t === 'pointerdown') {
        this.tap = { x: ev.clientX, y: ev.clientY, t0: Date.now(), src: tapSrc, gestured: false };
      } else if (t === 'touchmove' || t === 'pointermove') {
        const s = Touch.session;
        if (this.tap && (Math.abs(ev.clientY - this.tap.y) > 12 ||
            Math.abs(ev.clientX - this.tap.x) > 12 ||
            (s && (s.active || s.mode === 'bright' || s.mode === 'volume')))) {
          this.tap.gestured = true;
        }
      }
      try {
        if (t === 'pointerdown') Touch.start(ev);
        else if (t === 'pointermove') Touch.move(ev);
        else if (t === 'pointerup') Touch.end(ev, false);
        else if (t === 'pointercancel') {
          const s = Touch.session;
          if (!(s && s.touchSeen)) Touch.end(ev, true);
        }
        else if (t === 'touchstart') {
          const s = Touch.session;
          if (s) { s.touchSeen = true; s.source = 'touch'; s.startY = ev.clientY; s.startX = ev.clientX; }
          else Touch.start(ev);
        }
        else if (t === 'touchmove') Touch.move(ev);
        else if (t === 'touchend') Touch.end(ev, false);
        else Touch.end(ev, true);
      } catch (err) { LOG('GestureLayer', '转发跳过：' + err.message); }
// 只在手势真的激活后才拦，短按 / 控件点击完全放行
      if (t === 'touchmove' || t === 'pointermove') {
        const s = Touch.session;
        if (s && (s.active || s.mode === 'bright' || s.mode === 'volume')) {
          try { e.preventDefault(); } catch (_) {}
          try { e.stopPropagation(); C.blockedBySite++; } catch (_) {}
        }
      }
      if (t === 'touchend' || t === 'pointerup') {
        const tp = this.tap;
        this.tap = null;
        if (tp && !tp.gestured && CFG.tapPassthrough) {
// 只吞「紧跟同一次 touchend 的那个 pointerup」，绝不跨独立短按：
          if (t === 'touchend') {
            CORE.lastTouchEndAt = Date.now();
            this.forwardTap(tp.x, tp.y, tp.t0, tp.src);
          } else if (Date.now() - (CORE.lastTouchEndAt || 0) >= 90) {
// 纯鼠标 / 只有 pointer 的场景，独立转发一次
            this.forwardTap(tp.x, tp.y, tp.t0, tp.src);
          }
        }
      } else if (t === 'touchcancel' || t === 'pointercancel') {
        this.tap = null;
      }
    },

    mount(R, holes, tiles) {
      const h = this.install();
      h.style.left = Math.round(R.l) + 'px';
      h.style.top = Math.round(R.t) + 'px';
      h.style.width = Math.round(R.w) + 'px';
      h.style.height = Math.round(R.h) + 'px';
      const sig = JSON.stringify({ r: [Math.round(R.l), Math.round(R.t), Math.round(R.w), Math.round(R.h)],
        h: holes.map(x => [Math.round(x.l), Math.round(x.t), Math.round(x.r), Math.round(x.b)]) });
      if (sig === this.sig && this.tiles.length) return false;
      this.sig = sig;
      try { h.textContent = ''; } catch (e) { h.innerHTML = ''; }
      tiles.forEach(t => {
        const d = document.createElement('div');
        d.className = 'ib-gl-tile';
        d.style.left = Math.round(t.l - R.l) + 'px';
        d.style.top = Math.round(t.t - R.t) + 'px';
        d.style.width = Math.max(1, Math.round(t.w)) + 'px';
        d.style.height = Math.max(1, Math.round(t.h)) + 'px';
        h.appendChild(d);
      });
      this.tiles = tiles;
      return true;
    },

    clear() {
      try { if (this.host) this.host.remove(); } catch (e) {}
      this.host = null; this.tiles = []; this.sig = ''; this.holes = []; this.tap = null;
      try {
        document.querySelectorAll('.ib-dm-pass,.ib-dm-clip').forEach(el =>
          el.classList.remove('ib-dm-pass', 'ib-dm-clip'));
      } catch (e) {}
    },

/* Apple 官方：iOS 上 playbackRate 可能不可写。写一次 2× 再读回，
       立刻还原、不存档、不提示 —— 诊断里如实给出 true/false/null。 */
    rateTest() {
      const C = CORE.dmClip;
      const v = curVideo || findVideo();
      if (!v) { C.rateWritable = null; return null; }
      let supported = false;
      try {
        const proto = (typeof HTMLMediaElement !== 'undefined') ? HTMLMediaElement.prototype : null;
        const d = proto && Object.getOwnPropertyDescriptor(proto, 'playbackRate');
        supported = !!(d && d.set) || ('playbackRate' in v);
      } catch (_) { supported = ('playbackRate' in v); }
      C.rateWritable = supported ? (C.rateWritable !== false && Rate.writes > 0 ? true : null) : false;
      C.rateTestedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      C.rateProbeMode = 'no-write (v2.3.6)';
      return C.rateWritable;
    },

    apply(why) {
      const C = CORE.dmClip;
      if (TOUCH_OFF) {
        this.clear(); C.layerMounted = false; C.tiles = 0; C.controls = [];
        this.holes = []; this.tap = null;
        return false;
      }
      if (!CFG.enabled || !CFG.gestureLayer) {
        this.clear(); C.layerMounted = false; C.tiles = 0; C.controls = []; this.holes = [];
        return false;
      }
      let R = null;
      try {
        const v = curVideo || findVideo();
        const r = v && v.getBoundingClientRect();
        if (r && r.width > 80 && r.height > 60) R = { l: r.left, t: r.top, r: r.right, b: r.bottom,
          w: r.width, h: r.height };
      } catch (e) {}
      if (!R) { C.layerMounted = false; C.tiles = 0; this.holes = []; return false; }
      const area = this.area();
      C.state = this.state();
      const holes = this.controlRects(R);
      this.holes = holes;
      const tiles = this.subtract(R, holes);
      const rebuilt = this.mount(R, holes, tiles);
      C.layerMounted = true;
      C.layerRect = { l: Math.round(R.l), t: Math.round(R.t), w: Math.round(R.w), h: Math.round(R.h) };
      C.tiles = tiles.length;
      C.applied = tiles.length;
      C.controls = holes.map(h => ({ cls: h.cls, w: Math.round(h.r - h.l), h: Math.round(h.b - h.t) }));
      C.masks = [];
      C.clipped = 0;
      C.lastAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      if (C.rateWritable === null) this.rateTest();
      if (why === 'manual' || rebuilt) {
        LOG('GestureLayer', '独占顶层手势区 · ' + C.state + ' · ' + tiles.length + ' 块 tile · 让行 ' +
          holes.length + ' 处控件 · 弹幕区 ' + Math.round(area * 100) + '%（' + C.source + '）· 倍速可写=' + C.rateWritable);
      }
      return true;
    }
  };
  
  

  const BgPlay = {
    v: null, _visBound: false, _savedMeta: undefined, _boundHandlers: [],
    _metaT: 0, _posT: 0, _lastMetaKey: '',
    probe: {
      supported: null, standard: false, webkitMode: false, pipEnabled: false,
      supportsMode: null, autoPipAttr: null, disablePiP: null, playsInline: null,
      mode: null, active: false, tries: 0, enters: 0, exits: 0,
      lastError: null, lastReason: null, lastAt: 0,
      hiddenEvents: 0, pagehideEvents: 0, visibleEvents: 0,
      prewarm: 0, prewarmAt: 0, gestureAt: 0,
      session: false, sessionError: null, metadata: null,
      handlers: [], playbackState: null, positionUpdates: 0,
      armedAttrs: null, returnExit: 0,
      webkitCalled: 0, modeRequested: null, silentAttempts: 0,
      autoBlocked: null, pausedAtHidden: null, srcKind: null,
      pauseBeforeHidden: 0, pipBtnClicks: 0, nativePlayerAllowed: 0
    },
    cfg() {
      return {
        on: CFG.enabled !== false && CFG.bgPlay !== false,
        auto: CFG.bgAutoPip !== false,
        exitOnReturn: CFG.bgExitOnReturn === true,
        session: CFG.bgMediaSession !== false,
        metadata: CFG.bgMetadata !== false,
        prewarm: CFG.bgPrewarm !== false,
        pipButton: CFG.bgPipButton !== false,
        nativePlayer: CFG.bgNativePlayer === true
      };
    },
    isPip(v) {
      try {
        if (document.pictureInPictureElement === v) return true;
        if (v && v.webkitPresentationMode === 'picture-in-picture') return true;
      } catch (_) {}
      return false;
    },
    ensureAttrs(v) {
      const P = this.probe;
      if (!v) return false;
      const before = [];
      try {
        if (!v.hasAttribute('playsinline')) { v.setAttribute('playsinline', ''); before.push('playsinline'); }
        if (!v.hasAttribute('webkit-playsinline')) { v.setAttribute('webkit-playsinline', ''); before.push('webkit-playsinline'); }
        if (!v.hasAttribute('allowpictureinpicture')) { v.setAttribute('allowpictureinpicture', ''); before.push('allowpictureinpicture'); }
        if (v.hasAttribute('disablepictureinpicture')) { v.removeAttribute('disablepictureinpicture'); before.push('removed:disablepictureinpicture'); }
        try { if ('autoPictureInPicture' in v) v.autoPictureInPicture = true; } catch (_) {}
        P.armedAttrs = before;
        P.playsInline = v.hasAttribute('playsinline') || v.hasAttribute('webkit-playsinline');
        P.disablePiP = v.hasAttribute('disablepictureinpicture');
        P.autoPipAttr = ('autoPictureInPicture' in v) ? !!v.autoPictureInPicture : null;
        let src = ''; try { src = String(v.currentSrc || v.src || ''); } catch (_) {}
        P.srcKind = /^blob:/.test(src) ? 'blob: (MSE / ManagedMediaSource，系统 PiP 管道受限)'
          : /\.m3u8(\?|$)/i.test(src) ? 'HLS (原生，系统 PiP 友好)'
          : /^https?:/.test(src) ? 'http 直链' : (src ? src.slice(0, 60) : '未知/未设置');
      } catch (e) { P.lastError = 'ensureAttrs: ' + e.message; }
      return true;
    },
    capability(v) {
      const P = this.probe;
      try {
        P.standard = typeof v.requestPictureInPicture === 'function';
        P.webkitMode = typeof v.webkitSetPresentationMode === 'function';
        P.pipEnabled = !!document.pictureInPictureEnabled;
        P.supportsMode = (typeof v.webkitSupportsPresentationMode === 'function')
          ? !!v.webkitSupportsPresentationMode('picture-in-picture') : null;
        P.mode = v.webkitPresentationMode || (document.pictureInPictureElement ? 'picture-in-picture' : 'inline');
        P.supported = P.standard || P.webkitMode;
        P.active = this.isPip(v);
      } catch (e) { P.lastError = 'capability: ' + e.message; }
      return P.supported;
    },
    prewarm() {
      const C = this.cfg(); if (!C.on || !C.prewarm) return;
      const v = this.v || findVideo(); if (!v) return;
      const P = this.probe;
      P.prewarm++; P.prewarmAt = Date.now(); P.gestureAt = Date.now();
      this.ensureAttrs(v);
      this.capability(v);
      if (C.session) this.bindSession(v);
      try { if ('autoPictureInPicture' in v) v.autoPictureInPicture = true; } catch (_) {}
    },
    install(v) {
      if (!v) return false;
      const C = this.cfg();
      const isNew = this.v !== v;
      this.v = v;
      if (!C.on) return false;
      this.ensureAttrs(v);
      this.capability(v);
      if (isNew && !v.__bpeBgBound) {
        v.__bpeBgBound = true;
        const self = this;
        const state = () => { try { self.syncState(); } catch (_) {} };
        ['play', 'pause', 'ended', 'loadedmetadata', 'ratechange'].forEach(t =>
          v.addEventListener(t, state, { passive: true }));
        v.addEventListener('timeupdate', () => {
          try { self.setPosition(); } catch (_) {}
          try { self.ensureAttrs(v); } catch (_) {}
        }, { passive: true });
        ['enterpictureinpicture', 'leavepictureinpicture', 'webkitpresentationmodechanged'].forEach(t =>
          v.addEventListener(t, () => {
            self.probe.active = self.isPip(v);
            self.probe.mode = v.webkitPresentationMode || (document.pictureInPictureElement ? 'picture-in-picture' : 'inline');
            LOG('BgPlay', '画中画状态变化 · ' + String(self.probe.mode) + ' · active=' + self.probe.active);
            self.syncState();
          }, { passive: true }));
        LOG('BgPlay', '已绑定视频事件与 Media Session 同步');
      }
      if (!this._visBound) {
        this._visBound = true;
        const self = this;
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) self.onHidden('visibilitychange');
          else self.onVisible('visibilitychange');
        }, { passive: true });
        window.addEventListener('pagehide', () => self.onHidden('pagehide'), { passive: true });
      }
      if (C.session) this.bindSession(v);
      this.updateMetadata();
      this.syncState();
      return true;
    },
    async enter(reason) {
      const C = this.cfg(); if (!C.on) return false;
      const v = this.v || findVideo(); if (!v) { this.probe.lastError = '未找到视频'; return false; }
      const P = this.probe;
      this.ensureAttrs(v); this.capability(v);
      P.tries++; P.lastReason = reason || 'enter'; P.lastAt = Date.now();
      if (this.isPip(v)) { P.active = true; return true; }
      const fromHidden = /切后台|visibilitychange|pagehide/.test(P.lastReason);
      if (v.readyState < 2 || v.ended) {
        P.lastError = '视频未就绪（readyState=' + v.readyState + ' ended=' + v.ended + '）';
        LOG('BgPlay', '跳过建窗：' + P.lastError);
        return false;
      }
      if (v.paused && !fromHidden) { try { v.play(); } catch (_) {} }
      if (typeof v.webkitSetPresentationMode === 'function') {
        try {
          const ok = (typeof v.webkitSupportsPresentationMode === 'function')
            ? v.webkitSupportsPresentationMode('picture-in-picture') : true;
          if (!ok) throw new Error('webkitSupportsPresentationMode=false');
          v.webkitSetPresentationMode('picture-in-picture');
          P.webkitCalled++; P.modeRequested = 'picture-in-picture'; P.lastError = null;
          if (fromHidden) {
/* ★ 静默接受 ≠ 渲染：明确记成「实验性无效尝试」，绝不计 enters */
            P.silentAttempts++;
            P.autoBlocked = 'WebKit 限制：inline 播放态在无用户交互时不渲染 PiP（Apple DTS 819235）';
            LOG('BgPlay', '切后台尝试已记录为静默无效（不算成功）· 请用 ⧉ 手势内建窗');
            return false;
          }
          P.enters++; P.active = true;
          LOG('BgPlay', '✅ 手势内已建立画中画（' + P.lastReason + '）· 之后切走由系统继续');
          return true;
        } catch (e) {
          P.lastError = 'webkit: ' + String((e && (e.message || e.name)) || e).slice(0, 90);
        }
      } else P.lastError = '无 webkitSetPresentationMode';
      if (typeof v.requestPictureInPicture === 'function' && !fromHidden) {
        try {
          await v.requestPictureInPicture();
          P.enters++; P.active = true; P.lastError = null;
          LOG('BgPlay', '✅ 标准 API 已建立画中画（' + P.lastReason + '）');
          return true;
        } catch (e) {
          P.lastError = 'standard: ' + String((e && (e.name || e.message)) || e).slice(0, 90);
        }
      }
      LOG('BgPlay', '未能建立小窗：' + P.lastError);
      if (!fromHidden) { try { toast('未能建立小窗 · 看「后台诊断」的 pip.lastError'); } catch (_) {} }
      return false;
    },
    exit(reason) {
      const v = this.v || findVideo(); if (!v) return false;
      const P = this.probe;
      let done = false;
      try {
        if (typeof document.exitPictureInPicture === 'function') { document.exitPictureInPicture(); done = true; }
      } catch (_) {}
      try {
        if (typeof v.webkitSetPresentationMode === 'function') { v.webkitSetPresentationMode('inline'); done = true; }
      } catch (_) {}
      if (done) { P.exits++; P.active = false; P.lastReason = reason || 'exit'; LOG('BgPlay', '已退出画中画（' + P.lastReason + '）'); }
      return done;
    },
    onHidden(reason) {
      const C = this.cfg(); if (!C.on) return;
      const P = this.probe;
      if (reason === 'pagehide') P.pagehideEvents++; else P.hiddenEvents++;
      const v = this.v || findVideo();
      P.pausedAtHidden = v ? !!v.paused : null;
      if (v && v.paused) P.pauseBeforeHidden++;
      if (v) { try { this.ensureAttrs(v); } catch (_) {} }
      P.autoBlocked = 'WebKit 限制：playsinline(inline) 播放态无法在无用户交互时自动切 PiP（Apple DTS 819235）';
      if (!C.auto) {
        P.lastReason = reason + ': 停用自动 PiP（见 platform.autoPipFromInline）';
        LOG('BgPlay', '切后台：不尝试自动 PiP · 请用 ⧉ 在手势内先建窗');
        try { this.syncState(); } catch (_) {}
        return;
      }
      P.lastReason = reason + ': 切后台(实验)';
      if (v && v.readyState >= 2 && !v.ended) this.enter(P.lastReason);
    },
    onVisible(reason) {
      const C = this.cfg(); if (!C.on) return;
      this.probe.visibleEvents++;
      const v = this.v || findVideo();
      if (!v) return;
      this.capability(v); this.syncState();
      if (C.exitOnReturn && this.isPip(v)) { this.probe.returnExit++; this.exit('回到页面'); }
/* 默认保持系统小窗：点小窗可返回网页，符合 iOS 原生行为 */
    },
/* ── Media Session ── */
    snapshot() {
      if (this._savedMeta !== undefined) return;
      try { const MS = navigator.mediaSession; this._savedMeta = (MS && MS.metadata) || null; }
      catch (_) { this._savedMeta = null; }
    },
    bindSession(v) {
      const C = this.cfg(); if (!C.on || !C.session) return;
      const P = this.probe, MS = navigator.mediaSession;
      if (!MS) { P.session = false; P.sessionError = 'navigator.mediaSession 不存在'; return; }
      P.session = true; P.sessionError = null;
      this.snapshot();
      const self = this;
      const set = (a, fn) => {
        try {
          MS.setActionHandler(a, fn);
          if (P.handlers.indexOf(a) < 0) P.handlers.push(a);
          self._boundHandlers.push(a);
        } catch (e) { P.sessionError = a + ': ' + String((e && e.message) || e).slice(0, 60); }
      };
      set('play', () => { try { v.play().catch(() => {}); } catch (_) {} });
      set('pause', () => { try { v.pause(); } catch (_) {} });
      set('seekbackward', d => {
        try { v.currentTime = Math.max(0, v.currentTime - ((d && d.seekOffset) || 10)); } catch (_) {}
      });
      set('seekforward', d => {
        try { v.currentTime = Math.min(v.duration || 1e9, v.currentTime + ((d && d.seekOffset) || 10)); } catch (_) {}
      });
      set('seekto', d => {
        try { if (d && isFinite(d.seekTime)) v.currentTime = d.seekTime; } catch (_) {}
      });
      if (C.metadata) this.updateMetadata(true);
      this.syncState();
    },
    unbindSession() {
      const MS = navigator.mediaSession; if (!MS) return;
      this.snapshot();
      const P = this.probe;
      this._boundHandlers.forEach(a => { try { MS.setActionHandler(a, null); } catch (_) {} });
      this._boundHandlers = []; P.handlers = [];
      try { MS.metadata = this._savedMeta || null; } catch (_) {}
      try { MS.playbackState = 'none'; } catch (_) {}
      P.session = false; P.metadata = null; P.playbackState = null;
      LOG('BgPlay', 'Media Session 已注销并恢复 B 站原 metadata');
    },
    syncState() {
      const C = this.cfg(); if (!C.on || !C.session) return;
      const MS = navigator.mediaSession, v = this.v || findVideo();
      if (!MS || !v) return;
      try {
        MS.playbackState = (v.paused || v.ended) ? 'paused' : 'playing';
        this.probe.playbackState = MS.playbackState;
      } catch (e) { this.probe.sessionError = 'playbackState: ' + e.message; }
      this.setPosition();
    },
    setPosition() {
      const C = this.cfg(); if (!C.on || !C.session) return;
      if (Date.now() - this._posT < 900) return;
      this._posT = Date.now();
      const MS = navigator.mediaSession, v = this.v || findVideo();
      if (!MS || !v || typeof MS.setPositionState !== 'function') return;
      try {
        if (!isFinite(v.duration) || v.duration <= 0) return;
        MS.setPositionState({ duration: v.duration, playbackRate: v.playbackRate || 1,
          position: Math.min(v.duration, v.currentTime || 0) });
        this.probe.positionUpdates++;
      } catch (e) { /* seekto / positionState 在部分版本会抛，静默 */ }
    },
    absUrl(u) {
      try { const x = String(u || '').trim(); if (!x) return '';
        if (x.indexOf('//') === 0) return 'https:' + x;
        if (x.indexOf('http') === 0) return x;
        return new URL(x, location.href).href;
      } catch (_) { return ''; }
    },
/* 标题 / UP 主 / 封面：全部取自页面已有数据，不联网、不编造 */
    readMeta() {
      let title = '', artist = '', art = '';
      try {
        const st = window.__INITIAL_STATE__ || {};
        const vd = st.videoData || st.videoInfo || {};
        title = String(vd.title || '');
        artist = String((vd.owner && vd.owner.name) || vd.author || '');
        art = String(vd.pic || vd.cover || '');
      } catch (_) {}
      if (!title) { try { title = String(document.title || '').replace(/[_-]?哔哩哔哩.*$/i, '').replace(/_bilibili.*$/i, '').trim(); } catch (_) {} }
      if (!artist) {
        try { const el = document.querySelector('.up-name, .bpx-player-ctrl-up-name, [class*="up-name"]'); if (el) artist = String(el.textContent || '').trim(); } catch (_) {}
      }
      if (!art) {
        try { const m = document.querySelector('meta[itemprop="image"], meta[property="og:image"]'); if (m) art = m.getAttribute('content') || ''; } catch (_) {}
      }
      return { title: title || '哔哩哔哩', artist: artist || 'Ibili', art: this.absUrl(art) };
    },
    updateMetadata(force) {
      const C = this.cfg(); if (!C.on || !C.session || !C.metadata) return;
      if (!force && Date.now() - this._metaT < 500) return;
      this._metaT = Date.now();
      const MS = navigator.mediaSession, P = this.probe;
      if (!MS || typeof window.MediaMetadata !== 'function') { P.sessionError = 'MediaMetadata 不存在'; return; }
      this.snapshot();                       // 必须在写之前保存 B 站原值
      const m = this.readMeta();
      const key = m.title + '|' + m.artist + '|' + m.art;
      if (key === this._lastMetaKey) return;
      this._lastMetaKey = key;
      try {
        const artwork = m.art ? ['96x96', '256x256', '512x512'].map(sz => ({ src: m.art, sizes: sz, type: 'image/jpeg' })) : [];
        MS.metadata = new window.MediaMetadata({ title: m.title, artist: m.artist,
          album: 'Ibili', artwork: artwork });
        P.metadata = { title: m.title, artist: m.artist, artwork: m.art ? m.art.slice(0, 90) : null };
      } catch (e) { P.sessionError = 'metadata: ' + e.message; }
    },
    onCfgChange() {
      const C = this.cfg();
      if (!C.on || !C.session) { this.unbindSession(); return; }
      this.ensureAttrs(this.v || findVideo());
      this.capability(this.v || findVideo());
      if (this.v) this.bindSession(this.v);
      this.updateMetadata(true);
      this.syncState();
    },
    diag() {
      const C = this.cfg(), P = this.probe, v = this.v || findVideo();
      if (v) { this.ensureAttrs(v); this.capability(v); }
      return {
        checkedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        version: CORE.version, enabled: C.on, cfg: C,
        api: { standard: P.standard, webkitMode: P.webkitMode, pipEnabled: P.pipEnabled,
          supportsMode: P.supportsMode, autoPipAttr: P.autoPipAttr,
          disablePiP: P.disablePiP, playsInline: P.playsInline, armedAttrs: P.armedAttrs,
          mode: P.mode, active: P.active, supported: P.supported },
        pip: { tries: P.tries, enters: P.enters, exits: P.exits,
          webkitCalled: P.webkitCalled, modeRequested: P.modeRequested,
          silentAttempts: P.silentAttempts, autoBlocked: P.autoBlocked,
          pausedAtHidden: P.pausedAtHidden, pauseBeforeHidden: P.pauseBeforeHidden,
          srcKind: P.srcKind, pipBtnClicks: P.pipBtnClicks,
          lastError: P.lastError, lastReason: P.lastReason, lastAt: P.lastAt,
          hiddenEvents: P.hiddenEvents, pagehideEvents: P.pagehideEvents,
          visibleEvents: P.visibleEvents, returnExit: P.returnExit },
        platform: {
          autoPipFromInline: '不可用：Apple DTS 819235 —— inline(playsinline) 无用户交互时不能自动切 PiP；autopictureinpicture 属性 inline 不认，只有 fullscreen→后台才认',
          webkitSilentAccept: 'visibilitychange 里 webkitSetPresentationMode 不抛错、事件也派发，但 PiP 窗口不渲染（v2.4.0 误记为成功）',
          eventOrder: 'iOS 切后台：pause → visibilitychange hidden（对应「退出 Safari 会自动暂停」）',
          audioOnly: '控制中心 play 恢复的是音频会话，PiP 未渲染故只有声音（对应实机现象）',
          mseNote: 'B 站网页走 MSE / ManagedMediaSource（blob: 源）；行业约定：走 MSE 即放弃系统 PiP 管道，原生 HLS 才走 Apple 解码器与画中画路径',
          reliablePaths: [
            'A（默认）⧉ 手势内建窗：画面角落按钮 / Stay 菜单，click 同步栈里调 webkitSetPresentationMode；建好后切网页、退出 Safari、切 App 都由系统继续',
            'B（可选，默认关）恢复原生播放器：放开 webkitEnterFullscreen → AVPlayerViewController → 系统 fullscreen→后台自动 PiP；代价是该层网页收不到触摸，触控手势全失效'
          ],
          nativePlayerAllowed: C.nativePlayer, nativePlayerCalls: P.nativePlayerAllowed
        },
        prewarm: { count: P.prewarm, at: P.prewarmAt, lastGestureAt: P.gestureAt },
        session: { available: P.session, error: P.sessionError, savedMeta: this._savedMeta ? '(已保存)' : String(this._savedMeta), handlers: P.handlers.slice(),
          playbackState: P.playbackState, metadata: P.metadata, positionUpdates: P.positionUpdates },
        video: v ? { readyState: v.readyState, paused: v.paused, ended: v.ended,
          muted: v.muted, currentTime: Math.round(v.currentTime || 0), duration: Math.round(v.duration || 0) } : null,
        visibility: { hidden: !!document.hidden, pipElement: !!(document.pictureInPictureElement) },
        flagsToCheck: [
          '系统：设置 → 通用 → 画中画 → 「自动开启画中画」开（不开则所有网页 PiP 都无效）',
          'Safari 网站权限：地址栏 AA / 锁形 → 「画中画」→ 允许（按域名记忆）',
          '设置 →  Safari → 高级 → Experimental Features：Media Session API 保持开；若有 Picture-in-Picture 相关项也开',
          '改 Experimental Features 后关闭标签页重新打开才生效',
          '视频需播过至少一帧、且未静音（静音媒体系统不显示 Now Playing 控件）',
          'v2.4.1 更正：不要指望切后台那一刻自动小窗（WebKit 限制）；请先在页面内点 ⧉ 建立小窗，再切走',
          '若坚持自动，可开「临时恢复原生播放器」：进 B 站原生全屏后切后台由系统自动 PiP，但网页触控手势会失效'
        ],
        note: 'PiP 成功即由系统层继续解码播放，网页 JS 挂起不影响；控制中心 play/pause 由 Media Session handler 驱动'
      };
    }
  };

  const VOL_HUD_CSS = [
    '[data-ib-vol-hud-kill],',
    '.bpx-player-volume-hint,.bpx-player-volume-tip,.bpx-player-volume-toast,',
    '.bpx-player-volume-hud,.bpx-player-volume-notice,.bpx-player-volume-indicator,',
    '.bpx-player-volume-bubble,.bpx-player-mobile-volume-hint,',
    '.bpx-player-ctrl-volume-hint,.bpx-player-video-volume-hint,',
    '[class*="volume-hint"],[class*="volume-tip"],[class*="volume-toast"],',
    '[class*="volume-hud"],[class*="volume-notice"],[class*="volume-indicator"],',
    '[class*="volume-bubble"],[class*="volumeHint"],[class*="volumeTip"],',
    '[class*="volumeToast"],[class*="volumeHud"]',
    '{ display:none!important; visibility:hidden!important; opacity:0!important;',
    '  pointer-events:none!important; }'
  ].join('\n');
  const VolHud = {
    styleEl: null, _watchT: 0, _watchUntil: 0, _lastMoSweep: 0,
    probe: null,
    P() { if (!this.probe) this.probe = TouchV3.volHudProbe; return this.probe; },
    cfg() { return { kill: CFG.touchKillVolHud !== false, own: CFG.touchOwnVolume !== false }; },
    apply() {
      const C = this.cfg(), P = this.P();
      if (C.kill) {
        if (!this.styleEl) {
          try { this.styleEl = addStyle(VOL_HUD_CSS, 'ib-vol-hud-css'); } catch (_) {}
        }
        P.cssInstalled = !!this.styleEl;
        this.sweep('applyCfg');
        this.startWatch(500);
      } else {
        if (this.styleEl) { try { this.styleEl.remove(); } catch (_) {} this.styleEl = null; }
        P.cssInstalled = false;
/* 关开关：把扫描标记过的元素恢复显示 */
        try {
          (document.body.querySelectorAll('[data-ib-vol-hud-kill]') || []).forEach(el => {
            try {
              el.style.removeProperty('display'); el.style.removeProperty('visibility');
              el.style.removeProperty('pointer-events');
              delete el.dataset.bpeVolHudKill;
            } catch (_) {}
          });
        } catch (_) {}
      }
    },
    sweep(reason) {
      const C = this.cfg(); if (!C.kill) return 0;
      const P = this.P();
      P.sweeps++; P.lastReason = reason || 'sweep'; P.lastSweepAt = Date.now();
      let n = 0;
      try {
        const list = document.body ? document.body.querySelectorAll('div,span,section,p') : [];
        for (let i = 0; i < list.length && i < 3000; i++) {
          const el = list[i];
          if (!el || (el.dataset && el.dataset.bpeVolHudKill)) continue;
          let cls = ''; try { cls = String(el.className || ''); } catch (_) {}
          if (cls.indexOf('bpe-') >= 0) continue;                 // 脚本自身元素一律跳过
          let txt = ''; try { txt = String(el.textContent || '').trim(); } catch (_) {}
          const byCls = /(?:volume|音量)[-_ ]?(?:hint|tip|toast|hud|notice|indicator|bubble|popup)/i.test(cls)
                     || /(?:hint|tip|toast|hud|notice|indicator|bubble)[-_ ]?(?:volume|音量)/i.test(cls);
          const byText = /^[🔊🔉🔈🔇\s]*\d{1,3}\s*%?\s*$/.test(txt) && txt.length <= 9;
          if (!byCls && !byText) continue;
          let near = false;
          try {
            near = !!(el.closest && el.closest('.bpx-player-video-wrap, .bpx-player-container, #bilib-player'))
                || el.parentElement === document.body;
          } catch (_) {}
          if (!near) continue;
          let r = null; try { r = el.getBoundingClientRect(); } catch (_) {}
          if (r && (r.width > 340 || r.height > 170 || r.width < 8 || r.height < 8)) continue;
          try {
            el.dataset.bpeVolHudKill = '1';
            el.style.setProperty('display', 'none', 'important');
            el.style.setProperty('visibility', 'hidden', 'important');
            el.style.setProperty('pointer-events', 'none', 'important');
            n++;
            if (P.samples.length < 8) P.samples.push({ cls: cls.slice(0, 60), txt: txt.slice(0, 20), reason: P.lastReason });
          } catch (_) {}
        }
      } catch (_) {}
      P.killed += n;
      return n;
    },
/* 手势窗口内的短轮询：B 站 HUD 常在松手那一刻才动态插入 */
    startWatch(ms) {
      const C = this.cfg(); if (!C.kill) return;
      const P = this.P(), self = this;
      clearTimeout(this._watchT);
      this._watchUntil = Date.now() + Math.max(200, ms || 900);
      P.watchActive = true;
      const tick = () => {
        if (Date.now() >= self._watchUntil) { self._watchT = 0; P.watchActive = false; return; }
        self.sweep('watch');
        self._watchT = setTimeout(tick, 80);
      };
      tick();
    },
/* 供单 Observer 回调复用，节流 120ms，不新增 Observer */
    onMutation() {
      const C = this.cfg(); if (!C.kill) return;
      if (Date.now() - this._lastMoSweep < 120) return;
      this._lastMoSweep = Date.now();
      this.sweep('mutation');
    },
    own(v) {
      const C = this.cfg(); if (!C.own || !v) return false;
      if (v.__bpeVolOwned) return true;
      let d = null;
      try {
        let proto = Object.getPrototypeOf(v), hop = 0;
        while (proto && hop < 8 && !d) {
          d = Object.getOwnPropertyDescriptor(proto, 'volume');
          proto = Object.getPrototypeOf(proto); hop++;
        }
      } catch (_) {}
      if (!d || !d.get || !d.set) { TouchV3.probe.ownFail = 'no volume descriptor on prototype chain'; return false; }
      const self = this, ng = d.get, ns = d.set;
      try {
        Object.defineProperty(v, 'volume', {
          configurable: true, enumerable: true,
          get() { try { return ng.call(v); } catch (_) { return 1; } },
          set(x) {
            const num = Math.min(1, Math.max(0, Number(x) || 0));
            if (CORE.touchVolGuardActive && !CORE.applyingVolume) {
              TouchV3.probe.volWritesBlocked++;
              if (TouchV3.probe.volWriteAttempts.length < 12)
                TouchV3.probe.volWriteAttempts.push(Math.round(num * 100));
              return;                         // 忽略站点状态回写。
            }
            try { ns.call(v, num); } catch (_) {}
          }
        });
        v.__bpeVolOwned = true;
        TouchV3.probe.volumeOwned = true;
        CORE.touchVolOwned = true;
        LOG('Volume', 'v2.3.10：已在 video 实例层接管 volume 描述符（守卫窗口内屏蔽外部写入）');
        return true;
      } catch (e) {
        TouchV3.probe.ownFail = String((e && e.message) || e).slice(0, 60);
        return false;
      }
    },
    diag() {
      const P = this.P(), T = TouchV3.probe;
      return {
        cssInstalled: P.cssInstalled, cssId: P.cssId,
        sweeps: P.sweeps, killed: P.killed, samples: P.samples.slice(),
        lastReason: P.lastReason, watchActive: P.watchActive,
        volumeOwned: T.volumeOwned, ownFail: T.ownFail,
        volWritesBlocked: T.volWritesBlocked, volWriteAttempts: T.volWriteAttempts.slice(),
        guardActive: !!CORE.touchVolGuardActive,
        note: 'killed>0 ⇒ 白胶囊是 B 站 DOM，已隐藏；killed=0 且仍显示 ⇒ 才是系统层（网页层无法隐藏），但 element 音量仍由我们接管'
      };
    }
  };

  const TouchV3 = {
    root: null, session: null, _hudT: 0,
    probe: { events: 0, starts: 0, startsRejected: 0, moves: 0, ends: 0, prevented: 0,
      passiveWorks: null, rateWritable: null, acceptedRates: null,
      presentationMode: null, lastReject: null, rejectTarget: null,
      rejectCount: 0, endsByType: {}, nativeBlocked: 0, volumeWritable: null,
      brightPct: null, volumePct: null, lastHud: null,
      endVia: null, noButtonMoves: 0, dupSkipped: 0, leakedCleaned: 0,
      endReleased: 0, endBlocked: 0, hudKind: null, rateText: null,
      rateIdx0: null, rateCap: 6, lockDist: null, stepDist: null, levelVisible: false,
      globalGuard: false, rootSel: null, lastAt: null,
      axis: null, lastAxis: null, axisPx: null, slideScale: null, hudSec: null,
      seekPass: 0, ambiguous: 0, axisFlipBlocked: 0, rateHudAutoHide: 0,
      nativeEndNeutralized: 0, cleanEndDispatched: 0, placeSkipped: 0,
      volGuardWrites: 0, volGuardChecks: 0, volAfterRelease: null,
      volPrefSynced: 0, volGuardUntil: 0, volTarget: null,
      volWritesBlocked: 0, volWriteAttempts: [], volumeOwned: false, ownFail: null },
    volHudProbe: { sweeps: 0, killed: 0, cssInstalled: false, cssId: 'ib-vol-hud-css',
      samples: [], lastReason: null, lastSweepAt: 0, watchActive: false },
    clamp(x, a, b, d) { const n = Number(x); return isFinite(n) ? Math.max(a, Math.min(b, n)) : d; },
    cfg() {
      let rates = CFG.touchV3Rates;
      if (!Array.isArray(rates) || !rates.length) rates = [0.5, 1, 1.5, 2];
      return {
        on: CFG.enabled !== false && CFG.touchV3 !== false,
        holdMs: this.clamp(CFG.touchV3HoldMs, 120, 1200, 280),
        lockSec: this.clamp(CFG.touchV3LockSec, 3, 60, 10),
        px: this.clamp(CFG.touchV3SlidePx, 16, 160, 44),
        rates: rates.map(Number).filter(isFinite),
        bright: CFG.touchBrightVolume !== false,
        blockNative: CFG.touchBlockNative !== false,
        releaseEnd: CFG.touchReleaseEnd !== false,
        axisPx: this.clamp(CFG.touchAxisPx, 12, 80, 28),
        axisRatio: this.clamp(CFG.touchAxisRatio, 1.05, 3, 1.35),
        slideScale: this.clamp(CFG.touchSlideScale, 160, 900, 420),
        hudSec: this.clamp(CFG.touchHudSec, 1, 10, 3),
        seekPass: CFG.touchSeekPass !== false,
        neutralizeEnd: CFG.touchNeutralizeNativeEnd !== false,
        volHold: CFG.touchVolumeHold !== false,
        volHoldMs: this.clamp(CFG.touchVolumeHoldMs, 200, 3000, 900),
        volPin: CFG.touchVolumePin === true,
        killHud: CFG.touchKillVolHud !== false,
        ownVolume: CFG.touchOwnVolume !== false
      };
    },
    volGuard: null, _volGuardBound: null, _volCheckT: [], _prefSaveT: 0, _volGuardFlagT: 0,
    syncPreferredVolume(target) {
      try {
        if (Math.abs(Number(CFG.preferredVolume) - target) < 0.001) return;
        CFG.preferredVolume = target;
        CORE.volDiag = Object.assign({}, CORE.volDiag || {}, {
          savedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          savedValue: target, source: 'touchV3 (v2.3.9 巩固)', settable: true
        });
        clearTimeout(this._prefSaveT);
        this._prefSaveT = setTimeout(() => { try { save(); } catch (_) {} }, 220);
        this.probe.volPrefSynced++;
      } catch (_) {}
    },
    startVolGuard(target, ms, pin) {
/* 守卫期内屏蔽记忆监听器；每帧调用会不断续期，松手后自然到期 */
      CORE.touchVolGuardActive = true;
      clearTimeout(this._volGuardFlagT);
      if (!pin) {
        const self = this;
        this._volGuardFlagT = setTimeout(() => {
          CORE.touchVolGuardActive = false;
          self.volGuard = null;
        }, ms + 20);
      }
      this.volGuard = { target: target,
        until: pin ? Number.MAX_SAFE_INTEGER : (Date.now() + ms), pin: !!pin };
      this.probe.volTarget = target;
      this.probe.volGuardUntil = this.volGuard.until;
      this.syncPreferredVolume(target);
    },
    onVolumeChange() {
      const g = this.volGuard;
      if (!g || Date.now() >= g.until) { if (g && !g.pin) this.volGuard = null; return; }
      const v = this.video(); if (!v) return;
      let cur = 1;
      try { cur = Number(v.volume); } catch (_) { return; }
      if (Math.abs(cur - g.target) <= 0.01) return;
      CORE.applyingVolume = true;
      try { v.volume = g.target; } catch (_) {}
      setTimeout(() => { CORE.applyingVolume = false; }, 0);
      this.probe.volGuardWrites++;
      this.probe.volAfterRelease = cur;       // 记下「被谁改成了多少」
      LOG('Volume', '巩固守卫：检测到回写 ' + Math.round(cur * 100) + '% → 已写回 ' + Math.round(g.target * 100) + '%');
    },
    scheduleVolChecks(ms) {
      const self = this;
      this._volCheckT.forEach(t => clearTimeout(t)); this._volCheckT = [];
      [0, 120, 300, 600, Math.max(700, Math.round(ms * 0.9))].forEach(delay => {
        self._volCheckT.push(setTimeout(() => {
          const g = self.volGuard; if (!g || Date.now() >= g.until) return;
          const v = self.video(); if (!v) return;
          let cur = 1; try { cur = Number(v.volume); } catch (_) { return; }
          self.probe.volGuardChecks++;
          if (Math.abs(cur - g.target) <= 0.01) return;
          CORE.applyingVolume = true;
          try { v.volume = g.target; } catch (_) {}
          setTimeout(() => { CORE.applyingVolume = false; }, 0);
          self.probe.volGuardWrites++;
          self.probe.volAfterRelease = cur;
        }, delay));
      });
    },
    findRoot() {
      const v = curVideo || findVideo();
      if (!v) return null;
      let r = null;
      try { r = v.closest('.bpx-player-video-area,[class*="video-area"],[class*="player-video"]'); } catch (e) {}
      if (!r) r = v.parentElement;
// 绝不退化到 document / body —— 根上 passive 默认，前 9 版就栽在这
      if (!r || !r.addEventListener || r === document || r === document.body ||
          r === document.documentElement) return null;
      return r;
    },
    inControl(el, pt) {
      if (!el) return false;
      try {
        if (el.closest && el.closest(
          'button,a,input,textarea,select,[contenteditable="true"],[role="button"],[data-bpe]'))
          return true;
      } catch (e) {}
      try {
        const v = this.video();
        const r = v && v.getBoundingClientRect();
        if (r && r.height > 0 && pt) {
          const band = Math.min(76, r.height * 0.16);
          if (pt.y >= r.bottom - band) return true;   // 底部控制栏 / 进度条 / 弹幕输入条
        }
      } catch (e) {}
      return false;
    },
    point(e) {
      let x = 0, y = 0;
      if (e.touches && e.touches.length) { x = e.touches[0].clientX; y = e.touches[0].clientY; }
      else if (e.changedTouches && e.changedTouches.length) { x = e.changedTouches[0].clientX; y = e.changedTouches[0].clientY; }
      else { x = e.clientX || 0; y = e.clientY || 0; }
      return { x: x, y: y };
    },
    video() { return curVideo || findVideo(); },
    rateNow() { const v = this.video(); return v ? v.playbackRate : 1; },
    writeRate(r, immediate) {
      const v = this.video(); if (!v) return false;
      const before = v.playbackRate;
      try {
        Rate.pending = null;
        Rate.intent = r;
        CORE.touchRate = { active: true, session: 'touchV3', rate: r };
      } catch (_) {}
      Rate.set(v, r, { quiet: true, immediate: !!immediate, tag: 'touchV3' });
      LOG('Rate', 'TouchV3 ' + (immediate ? '立即写 ' : '合并排队 ') + r + '×');
      return true;
    },
    probeRates() {
      const v = this.video(); if (!v) return null;
      let supported = false;
      try {
        const proto = (typeof HTMLMediaElement !== 'undefined') ? HTMLMediaElement.prototype : null;
        const d = proto && Object.getOwnPropertyDescriptor(proto, 'playbackRate');
        supported = !!(d && d.set) || ('playbackRate' in v);
      } catch (_) { supported = ('playbackRate' in v); }
      const out = (Array.isArray(CFG.rateList) ? CFG.rateList : this.cfg().rates).slice();
      this.probe.acceptedRates = out;
      this.probe.rateWritable = supported ? (this.probe.rateWritable !== false) : false;
      this.probe.rateProbeMode = 'no-write (v2.3.6，档位表未逐档实测)';
      return out;
    },
    hud(main, sub, pct, side) {
      try { this.probe.lastHud = { main: main, sub: sub, pct: pct, side: side }; } catch (_) {}
      const h = sr ? sr.querySelector('.ib-touch-hud') : null;
      if (!h) return;
      try {
        h.hidden = false;
        h.classList.remove('left', 'right', 'center'); h.classList.add(side || 'center');
        h.classList.add('on');
        h.style.setProperty('opacity', '1', 'important');
        h.style.setProperty('display', 'block', 'important');
        const m = h.querySelector('.ib-th-main'), u = h.querySelector('.ib-th-sub');
        if (m) m.textContent = main; if (u) u.textContent = sub || '';
        const fill = h.querySelector('.ib-th-bar i');
        if (fill) fill.style.width = (pct === undefined ? 0 : Math.max(0, Math.min(100, pct * 100))) + '%';
      } catch (e) {}
      clearTimeout(this._hudT);
      this._hudT = setTimeout(() => {
        try {
          h.classList.remove('on'); h.hidden = true;
          h.style.removeProperty('opacity'); h.style.removeProperty('display');
        } catch (e) {}
      }, 1600);
    },
    geom() {
      let r = null;
      try { const v = this.video(); r = v && v.getBoundingClientRect(); } catch (_) {}
      const W = window.innerWidth || 1366, Hh = window.innerHeight || 1024;
      const full = !!(r && r.width >= W * 0.9 && r.height >= Hh * 0.82);
      return { r: r, W: W, Hh: Hh, full: full,
        vh: (r && r.height > 80 ? r.height : Hh) };
    },
    place() {
      if (!sr) return;
      const g = this.geom(), q = s => sr.querySelector(s);
      const r0 = g.r;
      const key = (g.full ? 'F' : 'I') + '|' + g.W + '|' + g.Hh + '|' +
        (r0 ? [r0.left, r0.top, r0.width, r0.height].map(n => Math.round(n)).join(',') : '-');
      if (key === this._placeKey) { this.probe.placeSkipped++; return; }
      this._placeKey = key;
      const B = q('.ib-tv-bright'), V = q('.ib-tv-vol'), T = q('.ib-tv-rate');
      try {
        if (g.full) {
          const ty = Math.round(g.Hh * 0.20);
          if (B) B.style.cssText = 'left:12px;right:auto;top:' + ty + 'px;';
          if (V) V.style.cssText = 'right:12px;left:auto;top:' + ty + 'px;';
          if (T) T.style.cssText = 'top:max(14px, env(safe-area-inset-top));left:50%;transform:translateX(-50%);';
        } else {
          const r = g.r;
          const lx = r ? Math.max(6, Math.round(r.left - 44)) : 8;
          const rx = r ? Math.min(g.W - 30, Math.round(r.right + 12)) : g.W - 30;
          const my = r ? Math.round(r.top + r.height / 2 - 70) : Math.round(g.Hh / 2 - 70);
          if (B) B.style.cssText = 'left:' + lx + 'px;right:auto;top:' + my + 'px;';
          if (V) V.style.cssText = 'left:' + rx + 'px;right:auto;top:' + my + 'px;';
          const cx = r ? Math.round(r.left + r.width / 2) : Math.round(g.W / 2);
          const ty = r ? Math.max(4, Math.round(r.top - 32)) : 8;
          if (T) T.style.cssText = 'top:' + ty + 'px;left:' + cx + 'px;transform:translateX(-50%);';
        }
      } catch (_) {}
    },
/* 竖条：emoji + XX% + 细轨，无副标题、无横进度条 */
    showLevel(kind, pct, val) {
      if (CFG.uiTouchHud === false) return;
      const disp = Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%';
      try { this.probe.lastHud = { main: disp, pct: pct, side: kind };
        this.probe.hudKind = 'level:' + kind; this.probe.levelVisible = true; } catch (_) {}
      if (!sr) return;
      const h = sr.querySelector(kind === 'bright' ? '.ib-tv-bright' : '.ib-tv-vol');
      if (!h) return;
      this.place();
      try {
        const f = h.querySelector('.ib-tv-track i'), t = h.querySelector('.ib-tv-pct');
        if (f) f.style.height = Math.max(0, Math.min(100, pct * 100)) + '%';
        if (t) t.textContent = disp;
        h.classList.add('on');
      } catch (_) {}
    },
    showRate(text, sec) {
      if (CFG.uiTouchHud === false) return;
      try { this.probe.lastHud = { main: text, side: 'center' };
        this.probe.hudKind = 'rate'; this.probe.rateText = text; } catch (_) {}
      if (!sr) return;
      const h = sr.querySelector('.ib-tv-rate'); if (!h) return;
      this.place();
      try { h.textContent = text; h.classList.add('on'); } catch (_) {}
      clearTimeout(this._rateHideT);
      const ms = Math.max(1000, Math.min(10000, (Number(sec) || this.cfg().hudSec || 3) * 1000));
      this.probe.hudSec = ms / 1000;
      const self = this;
      this._rateHideT = setTimeout(() => {
        self._rateHideT = 0;
        try { h.classList.remove('on'); self.probe.rateHudAutoHide++; } catch (_) {}
      }, ms);
    },
/* 松手 / 松鼠标立刻消失：直接关 display，不等任何淡出定时器 */
    hideGesture() {
      this.probe.levelVisible = false;
      clearTimeout(this._rateHideT); this._rateHideT = 0;
      if (!sr) return;
      try {
        ['.ib-tv-bright', '.ib-tv-vol', '.ib-tv-rate'].forEach(q => {
          const h = sr.querySelector(q); if (h) h.classList.remove('on');
        });
      } catch (_) {}
    },
    bright(delta) {
      const v = this.video(); if (!v) return;
      const cur = this.clamp(CORE.bright.value, 0.4, 1.8, 1);
      const val = this.clamp(cur + delta, 0.4, 1.8, 1);
      CORE.bright.value = val;
      try {
        document.documentElement.classList.add('ib-bright');
        document.documentElement.style.setProperty('--ib-bright', String(val));
      } catch (e) {}
      const npct = (val - 0.4) / 1.4;
      this.probe.brightPct = Math.round(npct * 100);
      this.showLevel('bright', npct, val);
    },
    volume(delta) {
      const C = this.cfg();
      const cur = this.clamp(Number(CFG.touchVolume), 0, 1, 0.8);
      const val = this.clamp(cur + delta, 0, 1, 0.8);
      CFG.touchVolume = val;
      clearTimeout(this._volSaveT);
      this._volSaveT = setTimeout(() => { try { save(); } catch (_) {} }, 220);
      const v = this.video(); let writable = null;
      if (v) {
        try { VolHud.own(v); } catch (_) {}
        try { VolHud.sweep('drag'); } catch (_) {}
        if (!v.__bpeVolGuardBound) {
          v.__bpeVolGuardBound = true;
          const self = this;
          v.addEventListener('volumechange', () => self.onVolumeChange(), { passive: true });
        }
        CORE.applyingVolume = true;
        try { v.volume = val; writable = Math.abs(v.volume - val) < 0.01; }
        catch (_) { writable = false; }
        setTimeout(() => { CORE.applyingVolume = false; }, 0);
      }
/* 拖期间每帧续期，松手时再由 finish() 从那一刻重新计时 */
      if (C.volHold) this.startVolGuard(val, C.volHoldMs, C.volPin);
      else if (this.volGuard) this.volGuard = null;
      this.probe.volumeWritable = writable;
      const pct = Math.round(val * 100);
      this.probe.volumePct = pct;
      this.showLevel('vol', val, val);
    },
    blockNative(e, active, P) {
      if (!active || this.cfg().blockNative === false) return false;
      let n = 0;
      try {
        if (e.preventDefault) { e.preventDefault(); P.prevented++; n++; }
        if (P.passiveWorks === null) P.passiveWorks = !!e.defaultPrevented;
      } catch (_) {}
      try {
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        else if (e.stopPropagation) e.stopPropagation();
        n++;
      } catch (_) {}
      if (n) P.nativeBlocked++;
      return true;
    },
    enterHold(s, C) {
      if (!s || s.mode) return;
      const v = this.video(); if (!v) return;
      s.baseRate = this.rateNow();
      s.mode = 'rate';
      const locked = Number(CFG.touchLockRate) || 0;
      s.wasLocked = locked;                 // 记住进入长按前是否已锁定（滑动中会改写 CFG）
      const target = locked ? 1 : (C.rates.indexOf(2) >= 0 ? 2 : C.rates[C.rates.length - 1]);
      const ok = this.writeRate(target, true);
      s.rate = target;
      const cap = Math.max(2, Number(CFG.touchRateCap) || 6);
      const list = (Array.isArray(CFG.rateList) && CFG.rateList.length)
        ? CFG.rateList.map(Number).filter(x => isFinite(x) && x >= 1 && x <= cap)
        : [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 5, 6];
      s.rateList = list;
      this.probe.rateCap = cap;
      s.rateIdx0 = list.indexOf(target);
      if (s.rateIdx0 < 0) {
        let best = 0;
        for (let i = 1; i < list.length; i++)
          if (Math.abs(list[i] - target) < Math.abs(list[best] - target)) best = i;
        s.rateIdx0 = best;
      }
      this.probe.rateIdx0 = s.rateIdx0;
      s.axis = 'v';                       // 长按即锁死垂直轴，之后横向偏移也不切模式
      this.showRate(ok ? (target + '×倍速中') : '倍速未写入', C.hudSec);
      LOG('TouchV3', '长按 → ' + target + '×倍速中 · 提示 ' + C.hudSec + 's · 自动锁定 ' + C.lockSec + 's');
    },
    start(s, C) { /* 占位：逻辑在 on() 内，保留便于诊断 */ },
    on(t, e) {
      if (e && e.__bpeCleanEnd) return;       
      const C = this.cfg(); if (!C.on) return;
      const P = this.probe; P.events++; P.lastAt = Date.now();
      const isStart = t === 'pointerdown' || t === 'touchstart';
      const isMove = t === 'pointermove' || t === 'touchmove';
      const isEnd = t === 'pointerup' || t === 'touchend' || t === 'pointercancel' || t === 'touchcancel';
      const pt = this.point(e);
      if (isStart) {
        const v = this.video();
        if (CFG.bgNativePlayer === true) return;   
        if (v && v.webkitPresentationMode === 'fullscreen') {
          P.presentationMode = 'fullscreen'; P.lastReject = '原生播放器全屏（网页收不到触摸）'; return;
        }
        if (this.inControl(e.target, pt)) {
          P.lastReject = '控件让行'; P.startsRejected++; P.rejectCount++;
          try {
            P.rejectTarget = (e.target && e.target.tagName ? e.target.tagName : '?') +
              '.' + String((e.target && e.target.className) || '').slice(0, 70);
          } catch (_) { P.rejectTarget = 'unreadable'; }
          return;
        }
        if (this.session) {
          P.leakedCleaned++;
          this.finish('leaked', e, 'start-cleanup', true);
        }
        const s = { x: pt.x, y: pt.y, t: Date.now(), mode: null, moved: false,
          locked: false, stepped: 0, slideDown: null, wasLocked: 0,
          rateList: null, rateIdx0: 0, axis: null,
          src: t.indexOf('touch') === 0 ? 'touch' : 'pointer' };
        this.session = s; P.starts++; P.lastReject = null;
        this.cleanEndUntil = 0;
        if (this.volGuard && !this.volGuard.pin && Date.now() >= this.volGuard.until) this.volGuard = null;
        if (!C.volPin && this.volGuard && this.volGuard.pin) this.volGuard = null;
        if (!C.volPin && !this.volGuard) {
          CORE.touchVolGuardActive = false;
          clearTimeout(this._volGuardFlagT);
        }
        P.axis = null;                       
        const self = this;
        s.holdTimer = setTimeout(() => self.enterHold(s, C), C.holdMs);
        s.lockTimer = setTimeout(() => {
          if (s.mode === 'rate' && !s.locked) {
            s.locked = true; CFG.touchLockRate = s.rate; save();
            self.showRate('🔒 ' + s.rate + '×倍速中', C.hudSec);
          }
        }, C.lockSec * 1000);
        return;
      }
      if (isMove) {
        const s = this.session; if (!s) return;
        if (s.lastEvent === e) { P.dupSkipped++; return; }   // 同一事件只结算一次
        s.lastEvent = e;
        P.moves++;
        const dy = s.y - pt.y, dx = pt.x - s.x;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        P.axisPx = C.axisPx; P.slideScale = C.slideScale; P.hudSec = C.hudSec;

        if (s.mode === 'rate') {
/* 长按倍速：垂直轴锁死；后续任何横向偏移都不改成 seek */
          if (s.axis !== 'v') s.axis = 'v';
          this.blockNative(e, true, P);
          if (s.slideDown) return;          
          const g = this.geom();
          const lockDist = Math.max(Math.round(g.vh / 5), C.px * 2);
          const stepDist = Math.max(Math.round(g.vh / 8), C.px);
          this.probe.lockDist = lockDist; this.probe.stepDist = stepDist;
          const dyUp = s.y - pt.y, dyDown = pt.y - s.y;
          const list = s.rateList || C.rates;
          if (s.wasLocked) {
/* 锁定倍速后长按：下滑 = 解除倍速 */
            if (dyDown > lockDist) {
              s.slideDown = 'unlock';
              CFG.touchLockRate = 0; save();
              this.writeRate(1, true);
              this.showRate('松开还原倍速', C.hudSec);
            }
          } else {
/* 未锁定长按：上滑 = 每跨一档提示「×多少」，下滑 = 锁定倍速 */
            const steps = Math.max(0, Math.trunc(dyUp / stepDist));
            if (steps !== s.stepped) {
              s.stepped = steps;
              const idx = Math.max(0, Math.min(list.length - 1, s.rateIdx0 + steps));
              const r = list[idx];
              const ok = this.writeRate(r); s.rate = r;
              this.showRate(ok === false ? '倍速未写入' : (r + '×倍速中'), C.hudSec);
            }
            if (dyDown > lockDist) {
              s.slideDown = 'lock';
              CFG.touchLockRate = s.rate; save();
              this.showRate('松开锁定倍速', C.hudSec);
            }
          }
          return;
        }

        if (!s.axis) {
          if (adx < C.axisPx && ady < C.axisPx) return;       
          if (adx >= C.axisPx && adx > ady * C.axisRatio) {
            s.axis = 'h'; s.mode = 'seek';
            P.axis = 'h';
          } else if (ady >= C.axisPx && ady > adx * C.axisRatio) {
            s.axis = 'v'; P.axis = 'v';
          } else {
            P.ambiguous++; return;                           // 斜向：继续等，不拦
          }
        } else {
          P.axis = s.axis;
        }

        if (s.axis === 'h') {
          if (C.seekPass) {
            P.seekPass++;
            return;                                          // 不 blockNative / 不 preventDefault
          }
          this.blockNative(e, true, P);
          return;
        }

        s.moved = true;
        this.blockNative(e, true, P);
        if (!s.mode) {
          if (!C.bright) return;                             
          s.mode = s.x < window.innerWidth / 2 ? 'bright' : 'volume';
          s.lastY = pt.y;
        }
        const delta = (s.lastY - pt.y) / C.slideScale;
        if (s.mode === 'bright') { this.bright(delta); s.lastY = pt.y; }
        else if (s.mode === 'volume') { this.volume(delta); s.lastY = pt.y; }
        return;
      }
      if (isEnd) { this.finish(t, e, 'root'); return; }
    },
    makeCleanEnd(type, x, y, target, real) {
      let ev = null;
      try {
        if (type === 'pointerup' && typeof PointerEvent === 'function') {
          ev = new PointerEvent('pointerup', { bubbles: true, cancelable: true,
            clientX: x, clientY: y, pointerType: 'touch',
            pointerId: (real && real.pointerId) || 1, isPrimary: true, button: 0, buttons: 0 });
        } else if (type === 'mouseup' && typeof MouseEvent === 'function') {
          ev = new MouseEvent('mouseup', { bubbles: true, cancelable: true,
            clientX: x, clientY: y, button: 0, buttons: 0 });
        } else {
          ev = document.createEvent('Event'); ev.initEvent('touchend', true, true);
          const pt = { clientX: x, clientY: y, pageX: x, pageY: y,
            screenX: x, screenY: y, identifier: 0, target: target, force: 0 };
          const def = (k, v) => { try { Object.defineProperty(ev, k, { value: v, configurable: true }); } catch (_) {} };
          def('changedTouches', [pt]); def('touches', []); def('targetTouches', []);
          def('clientX', x); def('clientY', y);
        }
        Object.defineProperty(ev, '__bpeCleanEnd', { value: true, configurable: true });
      } catch (_) { return null; }
      return ev;
    },
    neutralizeNativeEnd(e, s, noDispatch) {
      const C = this.cfg();
      if (!C.neutralizeEnd || !e || e.__bpeCleanEnd) return false;
      const x = s ? s.x : (Number(e.clientX) || 0);
      const y = s ? s.y : (Number(e.clientY) || 0);
      try {
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        else if (e.stopPropagation) e.stopPropagation();
      } catch (_) {}
/* 刻意不调 preventDefault：不抑制浏览器合成 click，
         短按路径根本不会进这里，垂直手势也没有 click 语义。 */
      this.probe.nativeEndNeutralized++;
      if (noDispatch) return true;
      const target = (e.target && e.target.isConnected) ? e.target : (this.root || document.body);
      const t = e.type || 'touchend';
      const types = [];
      if (t.indexOf('touch') === 0) { types.push('touchend', 'pointerup'); }
      else if (t.indexOf('pointer') === 0) { types.push('pointerup', 'touchend'); }
      else if (t === 'mouseup') { types.push('mouseup'); }
/* iPad 一次物理抬起常同时派 touchend + pointerup；
         两种都派，保证 B 站哪条通道监听都能收到「零位移结束」。 */
      types.forEach(tp => {
        const ev = this.makeCleanEnd(tp, x, y, target, e);
        if (ev) { try { target.dispatchEvent(ev); this.probe.cleanEndDispatched++; } catch (_) {} }
      });
      return true;
    },
    finish(t, e, via, quiet) {
      const s = this.session; if (!s) return;
      const C = this.cfg(), P = this.probe;
      P.ends++; P.endVia = via || 'root';
      try { P.endsByType[t] = (P.endsByType[t] || 0) + 1; } catch (_) {}
      clearTimeout(s.holdTimer); clearTimeout(s.lockTimer);
      P.lastAxis = s.axis;                   
      if (s.mode === 'volume' && C.volHold && !quiet) {
        const target = this.clamp(Number(CFG.touchVolume), 0, 1, 0.8);
        this.startVolGuard(target, C.volHoldMs, C.volPin);
        this.scheduleVolChecks(C.volHoldMs);
        P.volAfterRelease = null;
        try { VolHud.startWatch(C.volHoldMs + 200); VolHud.sweep('release'); } catch (_) {}
      }
      const wasVertical = s.axis === 'v' || s.mode === 'rate' ||
        s.mode === 'bright' || s.mode === 'volume';
      this.cleanEndUntil = (wasVertical && !quiet) ? (Date.now() + 260) : 0;
      this.session = null;
      this.hideGesture();
      try { CORE.touchRate = { active: false, session: 'idle', rate: this.rateNow() }; } catch (_) {}
// 短按：不 preventDefault、不 stopPropagation、不合成 click
// → B 站原生「单击显隐工具栏 / 双击播放暂停」照常。
      const short = !s.moved && !s.mode && !s.axis && (Date.now() - s.t) < C.holdMs;
      if (short || quiet) return;
      if (C.releaseEnd) {
        P.endReleased++;          // 完全放行，连 preventDefault 都不调
      } else {
        this.blockNative(e, true, P);
        P.endBlocked++;
      }
      if (s.mode === 'rate') {
        if (s.slideDown === 'lock') {
          this.writeRate(s.rate, true);
        } else if (s.slideDown === 'unlock') {
          this.writeRate(1, true);
        } else if (s.locked || s.stepped !== 0) {
          CFG.touchLockRate = s.rate; save(); this.writeRate(s.rate, true);
        } else {
          const back = s.wasLocked || s.baseRate;
          this.writeRate(back, true);
        }
// 结算后再隐藏一次（上面的 writeRate 不碰 HUD），保证松手即无 UI
        this.hideGesture();
      }
    },
/* 没按下却还在 move = end 丢了（拖出画面外松开 / 切标签 / 系统打断）。
       这是「松开后上下动鼠标还会调亮度音量」的直接判据。 */
    notPressed(e) {
      try {
        if (e.touches && e.touches.length === 0) return true;
        if (e.pointerType === 'mouse' && (e.buttons || 0) === 0) return true;
      } catch (_) {}
      return false;
    },
    installGlobalGuard() {
      if (this._guard) return;
      this._guard = true; this.probe.globalGuard = true;
      const self = this;
      const MOVE = { pointermove: 1, touchmove: 1 };
      const END = { pointerup: 1, touchend: 1, pointercancel: 1,
                    touchcancel: 1, mouseup: 1, blur: 1 };
      ['pointerdown', 'pointermove', 'pointerup', 'pointercancel',
       'touchstart', 'touchmove', 'touchend', 'touchcancel', 'mouseup', 'blur'].forEach(t =>
        window.addEventListener(t, e => {
          if (e && e.__bpeCleanEnd) return;        
          const s = self.session;
          if (END[t]) {
            if (t === 'blur') { if (s) self.finish(t, e, 'guard-end', true); return; }
            if (s) {
              const vert = s.axis === 'v' || s.mode === 'rate' ||
                s.mode === 'bright' || s.mode === 'volume';
              if (vert) self.neutralizeNativeEnd(e, s);  // 掐真实 end + 派零位移副本
              self.finish(t, e, 'guard-end', false);
            } else if (Date.now() < (self.cleanEndUntil || 0)) {
/* 同一次手势的结束事件只处理一次。 */
              self.neutralizeNativeEnd(e, null, true);
            }
            return;                                  // 其余（短按 / 水平）完全放行
          }
          if (!s) return;                            // 没有 session = 完全放行
          if (MOVE[t]) {
            if (self.notPressed(e)) {
              self.probe.noButtonMoves++;
/* quiet：只清 session / 定时器，不拦这个 hover move。
                 掐它同样会让 B 站状态机收不到后续事件而卡住。 */
              self.finish(t, e, 'guard-nobutton', true);
              return;
            }
            self.on(t, e);
          }
        }, { capture: true, passive: false }));
      LOG('TouchV3', 'window 捕获兜底已装 · 拖出画面外松开 / 未按下 hover 都会收手');
    },
    install() {
      if (!this.cfg().on) { this.uninstall(); return false; }
      const root = this.findRoot();
      if (!root) return false;
      if (this.root === root && root.__bpeV3) return false;
      if (this.root && this.root !== root) { try { this.root.classList.remove('ib-tv3'); } catch (e) {} }
      this.root = root;
      this.probe.rootSel = root.tagName + '.' + String(root.className || '').slice(0, 46);
      try { root.classList.add('ib-tv3'); } catch (e) {}
      if (!root.__bpeV3) {
        root.__bpeV3 = true;
        const self = this;
        ['pointerdown', 'pointermove', 'pointerup', 'pointercancel',
         'touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t =>
          root.addEventListener(t, e => self.on(t, e), { capture: true, passive: false }));
        LOG('TouchV3', '已绑定播放器元素（capture/passive:false）· ' + this.probe.rootSel + ' · 手势激活后独占');
        this.installGlobalGuard();
      }
      try {
        const v = this.video();
        if (v && !v.__bpeV3Mode) {
          v.__bpeV3Mode = true;
          const self2 = this;
          v.addEventListener('webkitpresentationmodechanged', () => {
            self2.probe.presentationMode = v.webkitPresentationMode || null;
            try { BgPlay.capability(v); } catch (_) {}
          }, { passive: true });
        }
        try { VolHud.own(v); VolHud.startWatch(400); } catch (_) {}
        if (v && !v.__bpeVolGuardBound) {
          v.__bpeVolGuardBound = true;
          v.addEventListener('volumechange', () => this.onVolumeChange(), { passive: true });
          LOG('TouchV3', '音量巩固守卫已绑定 volumechange');
        }
      } catch (e) {}
      return true;
    },
    uninstall() {
      if (this.root) { try { this.root.classList.remove('ib-tv3'); } catch (e) {} }
      this.root = null; this.session = null;
      this.volGuard = null;
      CORE.touchVolGuardActive = false;
      clearTimeout(this._volGuardFlagT);
      this._volCheckT.forEach(t => clearTimeout(t)); this._volCheckT = [];
    },
    diag() {
      const C = this.cfg();
      this.probeRates();
      const v = this.video();
      let computed = null;
      try {
        const cs = getComputedStyle(this.root || document.body);
        computed = { touchAction: cs.touchAction, overscrollBehavior: cs.overscrollBehavior,
          overflowAnchor: cs.overflowAnchor, userSelect: cs.userSelect };
      } catch (e) {}
      const d = {
        checkedAt: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
        version: CORE.version, enabled: C.on, cfg: C,
        brightEnabled: C.bright, blockNative: C.blockNative,
        volumePct: Math.round(Number(CFG.touchVolume || 0.8) * 100),
        touchLockRate: Number(CFG.touchLockRate) || 0,
        sessionActive: !!this.session,
        releaseEnd: C.releaseEnd, endReleased: this.probe.endReleased,
        endBlocked: this.probe.endBlocked,
        hudKind: this.probe.hudKind, rateText: this.probe.rateText,
        rateIdx0: this.probe.rateIdx0, rateCap: this.probe.rateCap,
        touchRates: (Array.isArray(CFG.rateList) ? CFG.rateList : []).filter(x => x >= 1 && x <= (Number(CFG.touchRateCap) || 6)),
        keyboardRates: CFG.rateList.length,
        lockDist: this.probe.lockDist,
        stepDist: this.probe.stepDist, levelVisible: this.probe.levelVisible,
        hudMode: 'v2.3.5 竖条 / 轻提示',
        axis: this.session ? this.session.axis : (this.probe.lastAxis || null),
        axisPx: C.axisPx, axisRatio: C.axisRatio,
        slideScale: C.slideScale, hudSec: C.hudSec,
        seekPass: this.probe.seekPass,
        nativeEndNeutralized: this.probe.nativeEndNeutralized,
        cleanEndDispatched: this.probe.cleanEndDispatched,
        placeSkipped: this.probe.placeSkipped,
        neutralizeEnd: C.neutralizeEnd,
        volumeGuard: {
          active: !!(this.volGuard && Date.now() < this.volGuard.until),
          target: this.probe.volTarget,
          untilLeft: this.volGuard && this.volGuard.until < Number.MAX_SAFE_INTEGER
            ? Math.max(0, this.volGuard.until - Date.now()) : (this.volGuard ? 'pin' : 0),
          writes: this.probe.volGuardWrites, checks: this.probe.volGuardChecks,
          afterRelease: this.probe.volAfterRelease, prefSynced: this.probe.volPrefSynced,
          hold: C.volHold, holdMs: C.volHoldMs, pin: C.volPin,
          preferredVolume: Number(CFG.preferredVolume),
          elementVolume: (() => { try { return Number(this.video().volume); } catch (_) { return null; } })(),
          layerNote: 'v2.3.10：白胶囊按 B 站 DOM 屏蔽（见 volHud.killed）；本条 = element.volume，已在实例层接管'
        },
        volWritesBlocked: this.probe.volWritesBlocked,
        volWriteAttempts: this.probe.volWriteAttempts.slice(),
        volumeOwned: this.probe.volumeOwned, ownFail: this.probe.ownFail,
        volHud: VolHud.diag(),
        hudTransition: 'none (v2.3.8)', axisBaseline: '定轴点 y',
        ambiguous: this.probe.ambiguous, rateHudAutoHide: this.probe.rateHudAutoHide,
        seekPassEnabled: C.seekPass, lockSec: C.lockSec,
        rateGate: { writes: Rate.writes, coalesced: Rate.coalesced,
          suppressed: Rate.suppressed, verified: Rate.verified,
          coalesceMs: Number(CFG.rateCoalesceMs) || 0,
          silenceLeft: Math.max(0, Rate.silenceUntil - Date.now()) },
        rateProbeMode: this.probe.rateProbeMode || null,
        hud: (() => {
          try {
            const h = sr ? sr.querySelector('.ib-touch-hud') : null;
            if (!h) return { found: false };
            const cs = getComputedStyle(h);
            return { found: true, hidden: !!h.hidden, on: h.classList.contains('on'),
              opacity: cs.opacity, display: cs.display, zIndex: cs.zIndex };
          } catch (err) { return { found: false, err: String(err && err.message || err) }; }
        })(),
        root: this.probe.rootSel, bound: !!(this.root && this.root.__bpeV3),
        computed: computed,
        probe: Object.assign({}, this.probe),
        elementFullscreenAPI: !!(document.documentElement.requestFullscreen ||
          document.documentElement.webkitRequestFullscreen),
        fsElementFull: !!(document.fullscreenElement || document.webkitFullscreenElement),
        presentationMode: v ? (v.webkitPresentationMode || null) : null,
        rateList: CFG.rateList, currentRate: v ? v.playbackRate : null,
        videoRect: (() => { try { const r = v && v.getBoundingClientRect();
          return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null; } catch (e) { return null; } })(),
        hint: 'events>0 但 starts=0 → 控件判定误杀，看 startsRejected / rejectTarget（v2.3.1 已修）；passiveWorks=false 说明 preventDefault 被 WebKit 忽略（监听仍绑在根上）；rateWritable=false 说明 iPadOS 拒绝了 playbackRate 写入（Apple 官方约定）；presentationMode=fullscreen 表示进了原生播放器，网页收不到触摸，请退出后用元素全屏 / 网页全屏。',
        flagsToCheck: ['设置 → Safari → 高级 → WebKit 功能开关：搜 touch / fullscreen / audio / scroll / select，逐项截图',
          'CSS Overscroll Behavior = 开、CSS Scroll Anchoring = 开、CSS Unprefixed User Select = 开（你截图里已是）',
          'Async Audio Session Activation = 开（默认）、AudioSession full API = 关（默认）、Media Session API = 开',
          '地址栏 AA →「请求桌面网站」做开 / 关两组对照', '改开关后关闭标签页并重新打开页面，flag 才生效']
      };
      copyText(JSON.stringify(d, null, 2));
      toast('已复制触控诊断 · 看 passiveWorks / rateWritable / presentationMode');
    }
  };
  Bus.register('touchV3Diag', () => TouchV3.diag());
  Bus.register('bgPip', () => {
    try { BgPlay.probe.pipBtnClicks++; } catch (_) {}
    const v = BgPlay.v || findVideo();
    if (v && BgPlay.isPip(v)) { BgPlay.exit('⧉ 按钮（已在小窗）'); toast('↩ 已退出小窗'); return; }
    BgPlay.enter('⧉ 手势内建窗').then(ok => {
      toast(ok ? '⧉ 小窗已建立 · 现在切网页 / 退出 Safari 都会继续' : '未能建立小窗 · 已复制后台诊断看原因');
      if (!ok) { try { copyText(JSON.stringify(BgPlay.diag(), null, 2)); } catch (_) {} }
    });
  });
  Bus.register('bgPipExit', () => { const ok = BgPlay.exit('手动命令'); toast(ok ? '↩ 已退出小窗' : '当前不在小窗'); });
  
  
  Bus.register('touchHudTest', () => {
    TouchV3.hud('🔔 HUD 测试', '看到这行字 = 提示层正常 · 1.6 秒后消失', 0.5, 'center');
    toast('🔔 已弹出 HUD 测试');
  });
  Bus.register('touchV3Unlock', () => { CFG.touchLockRate = 0; save(); TouchV3.writeRate(1); toast('已解除触控锁定 · 1×'); });
  

  const WebFull = {
    btn() { return biliFullscreenBtn(); },
    isOn() { return isBiliFullscreen(); },
    toggle(why) { const _wasOn = this.isOn();
      const b = this.btn();
      if (!b) {
        LOG('Full', '未找到 B 站「网页全屏」按钮 · ' + (why || '') +
          '（不降级系统全屏 / 不伪造全屏）');
        try { toast('未找到 B 站网页全屏按钮 · 请用播放器控制栏的网页全屏'); } catch (e) {}
        return false;
      }
      try { b.click(); } catch (e) {
        LOG('Full', '网页全屏按钮点击失败：' + e.message);
        try { toast('网页全屏按钮点击失败：' + e.message); } catch (_) {}
        return false;
      }
      LOG('Full', '已点 B 站「网页全屏」按钮（弹幕 / 控制栏 / 手势全保留）· ' + (why || ''));
/* 只重找一次按钮，绝不降级：Vue 重渲染前后按钮节点可能换过 */
      setTimeout(() => {
        try {
          if (!_wasOn && !this.isOn()) {
            const b2 = this.btn();
            if (b2 && b2 !== b) { b2.click(); LOG('Full', '网页全屏未生效 → 重渲染后的按钮再点一次'); }
          }
        } catch (e) {}
      }, 260);
      return true;
    },
/* 名字保留给工程自检 / 旧调用点，语义已改：只重找网页全屏按钮。
       绝不调 requestFullscreen、绝不改 DOM、绝不造伪全屏。 */
    fallback(why) {
      const b = this.btn();
      if (!b) {
        LOG('Full', '重找 B 站网页全屏按钮仍无结果 · ' + (why || '') +
          '（保持原样，不进系统全屏）');
        try { toast('未找到 B 站网页全屏按钮 · 已保持原样，不进系统全屏'); } catch (e) {}
        return false;
      }
      try { b.click(); } catch (e) { return false; }
      LOG('Full', '重找并点击 B 站「网页全屏」按钮 · ' + (why || ''));
      return true;
    },
    enterIfOff(why) { return this.isOn() ? true : this.toggle(why); }
  };
  (function blockSystemFullscreen() {
    const swallow = (name) => {
      const proto = (name === 'webkitEnterFullscreen') ? (window.HTMLVideoElement && HTMLVideoElement.prototype) : (window.Element && Element.prototype);
      if (!proto || !proto[name]) return;
      const orig = proto[name];
      try {
        Object.defineProperty(proto, name, {
          configurable: true, writable: true,
          value: function () {
            CORE.sysFullBlocked++;
            LOG('Full', '已拦截 ' + name + '（不用系统全屏）→ 改道 B 站网页全屏按钮');
/* 极端情况：网页全屏按钮内部若也调 Fullscreen API，会再进这里。
               用一个短标记挡住同步链上的二次改道，绝不连点 / 死循环。 */
            if (!CORE.fsApiRedirecting) {
              CORE.fsApiRedirecting = true;
              try {
                setTimeout(() => {
                  try { WebFull.toggle('系统全屏 API 改道 B 站网页全屏'); }
                  catch (e) { LOG('Full', '改道网页全屏异常：' + e.message); }
                  finally { CORE.fsApiRedirecting = false; }
                }, 0);
              } catch (e) { CORE.fsApiRedirecting = false; }
            }
            return typeof Promise !== 'undefined' ? Promise.resolve() : undefined;
          }
        });
      } catch (e) { LOG('Full', '拦截 ' + name + ' 失败：' + e.message); }
    };
    if (window.HTMLVideoElement) swallow('webkitEnterFullscreen');
    swallow('requestFullscreen');
    swallow('webkitRequestFullscreen');
    const exitNativePlayer = () => {
      try {
        const v = findVideo && findVideo();
        if (v && v.webkitPresentationMode === 'fullscreen') {
          if (v.webkitExitFullscreen) v.webkitExitFullscreen();
          LOG('Full', '已退出原生播放器全屏（网页收不到触摸的那一层）');
        }
      } catch (e) {}
    };
    document.addEventListener('fullscreenchange', () => {
      CORE.fsElementFull = !!(document.fullscreenElement || document.webkitFullscreenElement);
      LOG('Full', '元素全屏 = ' + CORE.fsElementFull + '（DOM 保留，触控继续可用）');
    }, true);
    setTimeout(exitNativePlayer, 600);
    document.addEventListener('click', e => {
      const t = e.target; if (!t || !t.closest) return;
      let webHit = false, sysHit = false;
      try {
        webHit = !!t.closest('.bpx-player-ctrl-web-fullscreen,[class*="web-fullscreen"],' +
          '[title*="网页全屏"],[aria-label*="网页全屏"]');
        if (!webHit) {
          const hit = t.closest('.bpx-player-ctrl-full,.bpx-player-ctrl-fullscreen,' +
            '[class*="ctrl-full"],[class*="btn-fullscreen"],[class*="fullscreen"],[class*="full-screen"],' +
            'button[title*="全屏"],[aria-label*="全屏"],[title*="Full Screen"],[aria-label*="Full Screen"],' +
            '[role="button"][title*="全屏"],[data-title*="全屏"]');
/* 只排除「明确写着退出」的那一颗，不靠 class 猜（B 站退出/进入常同一个 toggle） */
          let label = '';
          try { label = hit ? ((hit.getAttribute('title') || '') + ' ' +
            (hit.getAttribute('aria-label') || '') + ' ' + (hit.getAttribute('data-title') || '')) : ''; } catch (_) {}
          sysHit = !!hit && !/退出全屏|退出网页全屏|exit fullscreen|exit web/i.test(label);
        }
      } catch (_) {}
      if (webHit) { setTimeout(exitNativePlayer, 0); return; }   // B 站自切网页全屏，脚本不插手
      if (sysHit) {
        if (CORE.fsRedirecting) return;
        CORE.fsRedirecting = true;
        try { e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {}
        try { WebFull.toggle('系统全屏按钮改道 B 站网页全屏'); } finally {
          setTimeout(() => { CORE.fsRedirecting = false; }, 0);
        }
      }
    }, { capture: true, passive: false });
  })();

  function biliFullscreenBtn() {
    const webSels = [
      '.bpx-player-ctrl-web-fullscreen', '[class*="web-fullscreen"]',
      '[class*="web-full"]', '[class*="webfull"]', '[class*="web_full"]',
      '[title*="网页全屏"]', '[aria-label*="网页全屏"]', '[data-title*="网页全屏"]',
      '[title*="Web Fullscreen"]', '[aria-label*="Web Fullscreen"]'
    ];
    const isWeb = (e) => {
      let sig = '';
      try {
        sig = (typeof e.className === 'string' ? e.className : '') + ' ' +
          (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' +
          (e.getAttribute('data-title') || '') + ' ' + (e.getAttribute('data-tooltip') || '');
      } catch (_) { return false; }
/* 明确排除系统全屏 / 退出全屏 */
      if (/ctrl-full(?!-)|fullscreen(?!.*web)|系统全屏|exit-full|退出全屏/i.test(sig) &&
          !/web-full|webfull|web_full|网页全屏|web fullscreen/i.test(sig)) return false;
      return /web-full|webfull|web_full|网页全屏|web fullscreen/i.test(sig);
    };
    let el = firstMatch(webSels);
    if (el && isWeb(el)) return el;
    try {
      const web = [];
      collectRoots().forEach(r => {
        try {
          r.querySelectorAll('button,[role="button"],[class*="ctrl"],[class*="btn"],' +
            '[title],[aria-label],[data-title]').forEach(e => {
            if (!/exit|退出/i.test(String(e.getAttribute('title') || '') +
              String(e.getAttribute('aria-label') || '')) && isWeb(e)) web.push(e);
          });
        } catch (_) {}
      });
      if (web.length) return web[0];
    } catch (e) {}
    return null;
  }
  function currentMode() {
    const m = CFG.fillMode || 'auto';
    if (m !== 'auto') return m;
    const v = findVideo();
    const w = v && v.videoWidth, h = v && v.videoHeight;
    if (window.innerHeight > window.innerWidth * 1.05) return 'contain'; 
    return (w && h && h > w * 1.05) ? 'contain' : 'cover';
  }
  function biggestPlayerRect() {
    const v = findVideo(); if (!v) return null;
    let el = v, best = null;
    for (let i = 0; i < 6 && el && el.parentElement; i++) {
      el = el.parentElement;
// 普通观看页被误判成「已全屏」→ 铺满增强与整屏热区提前生效。
      if (el === document.body || el === document.documentElement) break;
      if (!el.getBoundingClientRect) continue;
      const r = el.getBoundingClientRect();
      if (!best || (r.width * r.height) > (best.width * best.height)) best = r;
      if (r.width >= window.innerWidth * 0.98 && r.height >= window.innerHeight * 0.96) return r;
    }
    return best;
  }
  function isBiliFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) return true;
    const r = biggestPlayerRect();
// 判断「播放器容器」是否铺满视口，而不是 video 本身（contain 时 video 必然小于视口）
    if (r && r.width >= window.innerWidth * 0.98 && r.height >= window.innerHeight * 0.96) return true;
    try {
      const h = document.documentElement, b = document.body;
      if ((h.getAttribute && h.getAttribute('data-screen')) ||
          h.classList.contains('player-fullscreen') || b.classList.contains('player-fullscreen') ||
          document.querySelector('.bpx-player-container[data-screen="web"], .bpx-player-container.is-fullscreen, #bilib-player.full-screen, [class*="player-full-win"], [class*="web-fullscreen"]')) return true;
    } catch (e) {}
    return false;
  }
  function updateVideoFill() {
    const v = Fill.video;
    if (!v || !v.isConnected) return;
