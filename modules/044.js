try {

(function () {
  'use strict';

/* ── 单实例守卫 ── */
  const NS = '__IB_SUITE__';
  if (window[NS] && window[NS].booted) {
    console.warn('[Ibili] 检测到重复实例，本次注入已跳过，避免倍速/快捷键/样式被二次覆盖。');
    return;
  }
  window.__BPE_EARLY__ = { registered: true, at: Date.now(), events: 0, beforeBoot: 0 };
  (function installEarlyBridge() {
    const E = window.__BPE_EARLY__;
    const TOUCH = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel',
      'touchstart', 'touchmove', 'touchend', 'touchcancel'];
    const GESTURE = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'];
    const forward = (t, e, kind) => {
      E.events++;
      const h = window.__BPE_H__;
      if (!h) { E.beforeBoot++; return; }
      try { if (kind === 'gesture') h.gesture(e, 'early'); else h.touch(t, e); }
      catch (err) { /* 此处不抛错，避免影响页面。 */ }
    };
// 不 preventDefault / 不 stopPropagation，不会碰 B 站任何原生交互。
    if (false) TOUCH.forEach(t => window.addEventListener(t, e => forward(t, e, 'touch'),
      { capture: true, passive: t !== 'touchmove' }));
    GESTURE.forEach(t => window.addEventListener(t, e => forward(t, e, 'gesture'),
      { capture: true, passive: true }));
  })();
  const CORE = window[NS] = {
    booted: false, version: '4.3.8.0', started: Date.now(), loginDiag: null,
    modules: new Map(), logs: [], hiddenCount: 0,
// officialHold=B 站官方「长按右方向键 3×」生效期间（脚本此间绝不写 playbackRate）。
    rateHold: null, rightHold: null, officialHold: null, rateDiag: null,
// prevFocus / prevValue=按下前的焦点与输入内容，关闭时用于「复原」。
    nativeSearch: { open: false, input: null, prevFocus: null, prevValue: '',
      forced: [], revealed: false, revealAttempts: 0 },
    nativeSearchDiag: null,
    dockOpen: false, dockToggledAt: 0,
  consolePos: null, consoleDir: 'up', consoleDragAt: 0,
    searchOrigin: null,
    floatSearch: { open: false, kw: '', tab: 'all', counts: null, results: [],
      suggest: [], sugIndex: -1, sugSeq: 0, sugChannel: '', history: [], hot: [], sort: 'default',
      busy: false, lastError: '' },
    floatDiag: null,
    media: [], mediaMeta: null, previewBlob: null, userMuted: false,
    lastInputFocusAt: 0, lastRealTap: 0, searchLock: false, barPos: null,
    wbiKeys: null, wbiAt: 0,
    apStart: {}, apTries: 0, apDiag: null, gestureSeen: false,
    apPlayed: {}, apPaused: {},
// volDiag=音量诊断；volSaveTimer=拖动音量条时的写入防抖。
    volSettable: null, applyingVolume: false, lastGestureAt: 0, lastMuted: null,
    volDiag: null, volSaveTimer: null,
   touchVolGuardActive: false,
     touchVolOwned: false,
    results: [], switchDiag: null, refreshDiag: null, refreshLock: false,
// active=倍速手势进行中；touchDiag=最近一次结算；touchLock.rate=0 表示未锁定。
    touchRate: { active: false, session: 'idle', rate: 1 }, touchDiag: null,
    touchLock: { rate: 0 }, bright: { value: 1 }, touchZoneEl: null,
    sysFullBlocked: 0, fsRedirecting: false, apUnmuteProbing: null,
    touchProbe: { window: 0, document: 0, element: 0, pointerdown: 0, touchstart: 0,
      startAccepted: 0, lastReject: null, lastLayer: null },
    unmuteProbe: { events: 0, attempts: 0, lastReason: null, lastLayer: null, stillMuted: null },
    earlyRegistered: false, bootReadyState: null,
    dmClip: { enabled: true, area: 0.25, source: '默认 1/4 屏', applied: 0,
      masks: [], lastAt: null, clipped: 0,
      layerMounted: false, layerRect: null, tiles: 0, controls: [],
      state: 'inline', touchSeen: 0, blockedBySite: 0, rateWritable: null,
      rateTestedAt: null, hudAvoid: null,
      tapForwarded: 0, dblForwarded: 0, tapSwallowed: 0,
      lastTapTarget: null, lastTapReason: null, lastTapAt: 0 },
    earlyUnmute: { tried: 0, ok: 0, reverted: 0, lastReason: null, keys: {} },
    biliAutoMuteUntil: 0, userMutedExplicit: false,
    unmuteHoldUntil: 0, unmuteHoldHits: 0,
  };
  const LOG = (tag, msg) => {
    const line = '[' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '] ' + tag + ' · ' + msg;
    CORE.logs.push(line);
    if (CORE.logs.length > 80) CORE.logs.shift();
    try { console.debug('%c[Ibili]', 'color:#fb7299', tag, msg); } catch (_) {}
  };

  const CAP = {
    store: typeof GM_getValue === 'function' && typeof GM_setValue === 'function',
    style: typeof GM_addStyle === 'function',
    menu: typeof GM_registerMenuCommand === 'function',
    download: typeof GM_download === 'function',
    xhr: typeof GM_xmlhttpRequest === 'function',
    share: typeof navigator.share === 'function',
    clipboard: !!(navigator.clipboard && navigator.clipboard.writeText),
    fullscreen: !!(document.documentElement && (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)),
    nativeVideoFullscreen: typeof document.createElement('video').webkitEnterFullscreen === 'function'
  };
  function pageWindow() {
    try { return (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window; } catch (e) { return window; }
  }

  const PREFIX = 'ibx.';;(function(){try{var O='ib.',N='ibx.',L=window.localStorage;if(L)for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(O)===0){var n=N+k.slice(O.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k))}}if(typeof GM_listValues==='function'&&typeof GM_getValue==='function'&&typeof GM_setValue==='function'){var a=GM_listValues();if(Array.isArray(a))a.forEach(function(k){if(String(k).indexOf(O)===0){var n=N+String(k).slice(O.length);if(GM_getValue(n,undefined)===undefined)GM_setValue(n,GM_getValue(k,undefined))}})}}catch(e){}})();
  const Store = {
    get(k, d) {
      try {
        const raw = CAP.store ? GM_getValue(PREFIX + k, null) : localStorage.getItem(PREFIX + k);
        if (raw === null || raw === undefined || raw === '') return d;
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      } catch (e) { return d; }
    },
    set(k, v) {
      try {
        const raw = JSON.stringify(v);
        if (CAP.store) GM_setValue(PREFIX + k, raw);
        else localStorage.setItem(PREFIX + k, raw);
      } catch (e) { LOG('Store', '写入失败：' + e.message); }
    },
    del(k) {
      try { if (CAP.store && typeof GM_deleteValue === 'function') GM_deleteValue(PREFIX + k); else localStorage.removeItem(PREFIX + k); } catch (e) {}
    }
  };

/* ── 配置 ── */
  const ZONES = [
    { tid: 1, name: '动画' }, { tid: 3, name: '音乐' }, { tid: 4, name: '游戏' },
    { tid: 5, name: '娱乐' }, { tid: 11, name: '电视剧' }, { tid: 23, name: '电影' },
    { tid: 36, name: '知识' }, { tid: 119, name: '鬼畜' }, { tid: 129, name: '舞蹈' },
    { tid: 155, name: '时尚' }, { tid: 160, name: '生活' }, { tid: 177, name: '纪录片' },
    { tid: 181, name: '影视' }, { tid: 188, name: '科技' }, { tid: 202, name: '资讯' },
    { tid: 211, name: '美食' }, { tid: 217, name: '动物圈' }, { tid: 223, name: '汽车' },
    { tid: 234, name: '运动' }
  ];
// 子分区 tid → 一级分区 tid（分区映射表）
  const TID_PARENT = (function () {
    const m = {};
    const put = (p, cs) => { m[p] = p; cs.forEach(c => { m[c] = p; }); };
    put(1, [24, 25, 47, 210, 86, 253]);
    put(3, [28, 31, 30, 194, 59, 193, 29]);
    put(4, [17, 171, 172, 65, 173, 121, 136, 19, 240]);
    put(5, [71, 241, 137]);
    put(36, [201, 124, 228, 207, 208, 209, 229, 122, 230, 231, 232]);
    put(188, [95, 189, 96, 97, 176]);
    put(234, [235, 249, 250, 251, 252]);
    put(160, [138, 239, 161, 162, 21]);
    put(211, [76, 212, 213]);
    put(217, [218, 219, 220, 221, 222]);
    put(119, [22, 26, 126, 127]);
    put(155, [157, 158, 159]);
    put(129, [20, 154, 156, 257, 258]);
    put(181, [182, 183, 184, 85]);
    [11, 23, 177, 202].forEach(t => { m[t] = t; });
    return m;
  })();

const TOUCH_OFF = true;   


/* 专注模式占位卡默认插画：原创 Q 版双子风、双臂比叉，内嵌零请求；设置可换。 */
var IB_FOCUS_DEFAULT_IMG = IB_MEDIA["/characters/iris/cross.png"]; /* 艾尔丽丝 · 比叉，随包分发于项目素材目录 */

const DEFAULTS = {
    schema: 14, enabled: true,
    /*Dock 右半截自动隐藏：全局常隐 / 智能不遮挡。 */
    dockHalfHideGlobal: false, dockHalfHideSmart: true,
    nativeSearchToggle: true,
// floatSearch 是「无论何时都画浮层」的独立快捷键。
    nativeFallbackFloat: true, floatSuggest: true, floatHot: true, floatHistory: true,
    rateEnabled: true, rememberRate: true, rate: 1,
    rateList: (window.__IB_RATE_TABLE__||[]).slice(),
    touchRateCap: 6, touchV3Rates: (window.__IB_RATE_TABLE__||[]).filter(function(r){return r>=1&&r<=6}),

// 专注模式隐藏时保留容器并显示占位卡。holdThresholdMs 为长按判定阈值。
    longPressCancelRate: true, officialHoldToNormal: true,
  rateCoalesce: true, rateCoalesceMs: 160, rateNoPitch: false, rateMuteSwap: false,
    hidePlaceholder: true, holdThresholdMs: 340,
    touchRate: true, touchHoldMs: 280, touchLockSec: 10,
    touchSlidePx: 44, touchSlideLocks: true,
    touchBrightVolume: true, touchLockRate: 0,
    fillEnabled: true, fillMode: 'auto',
    autoPlay: true, autoUnmute: true, rememberVolume: true, preferredVolume: 0.8,
  dmClipEnabled: true, dmArea: 0.25,
  gestureLayer: true,
  tapPassthrough: true,
  touchV3: true, touchV3HoldMs: 280, touchV3LockSec: 10, touchV3SlidePx: 44,
  touchAxisPx: 28, touchAxisRatio: 1.35, touchSlideScale: 420,
  touchHudSec: 3, touchSeekPass: true,
  touchNeutralizeNativeEnd: false,
  touchVolumeHold: true, touchVolumeHoldMs: 900, touchVolumePin: false,
  touchKillVolHud: true, touchOwnVolume: true,
  bgPlay: true, bgAutoPip: false, bgExitOnReturn: false,
  bgMediaSession: true, bgMetadata: true, bgPrewarm: true,
  bgPipButton: true, bgNativePlayer: false,
  touchBlockNative: true, touchVolume: 0.8,
  touchReleaseEnd: true,
    learnMode: false, barMinimized: false, barAvoidSearch: true,
    focusText: "", focusImage: "", dockFocusShow: true, dockFocusOrder: -1,
// 专注模式默认屏蔽"非专注"分区，保留 知识36 / 科技188 / 资讯202 / 纪录片177
    blockedTids: [1, 3, 4, 5, 11, 23, 119, 129, 155, 160, 181, 211, 217, 223, 234],
    blockedUps: [], zoneLookup: true, showBlockButtons: true,
/* 图标反色（自动按背景 HSB.B 取补 100−B 判定） */
    
    shortcuts: {
        refresh: ',', danmu: 'd', dmInput: 'i', searchZoom: 's', floatSearch: 'Shift+S', triple: 'b', capture: 'c', playPause: 'Space',
        fullscreen: 'f', fillToggle: 'Shift+F', fillReset: 'Shift+R', mute: 'm', rateDown: '[', rateUp: ']', learn: ';', bgPip: 'p', seekBack: 'ArrowLeft', seekFwd: 'ArrowRight',
        volUp: 'ArrowUp', volDn: 'ArrowDown', prevPart: '-', nextPart: '=', rateSet1: 'Shift+!', rateSet2: 'Shift+@', like: 'q', coin: 'w',
        fav: 'e', follow: 'g', tripleHold: 'r', wideMode: 't'
    },
    confirmTriple: false,
// 搜索：永远零导航，页内渲染结果；官方提交一律拦截
    searchMode: 'panel', searchNewTab: false, searchFallbackTab: false,
    captureMaxWidth: 1920, downloadEnabled: true,
    uiConsole: true, uiToast: true, uiTouchHud: true, uiNoSelect: true, searchGuard: true,
    floatFocusBlur: false,
    keyExclusive: true, dmPresets: true, dmPauseOnInput: true, dmPresetList: null, dmActive: 0, tripleTapFs: true, keyVolHudHide: true, brightSmooth: true, officialRemap: true, officialTakeOver: false, officialKeys: {}, keyTakeAll: true, legacyRemap: false, volStep: 10, seekStep: 5
  };  Object.assign(DEFAULTS, window.__IB_DEFAULT_CFG__);

  const H = (k, v) => (window.__IB_HUD__ ? window.__IB_HUD__(k, v) : k);
  const ERGO = {
      holdThresholdMs: 340, rateCoalesceMs: 160,
      touchV3HoldMs: 280, touchV3LockSec: 10, touchV3SlidePx: 44,
      touchVolumeHoldMs: 900, touchAxisPx: 28, touchAxisRatio: 1.35,
      touchSlideScale: 420, touchHudSec: 3
    }

  const CORNER_SAFE = 140;

  const savedCfg = Store.get('cfg', null);
  let CFG = Object.assign({}, DEFAULTS, savedCfg || {});
  CFG.shortcuts = Object.assign({}, DEFAULTS.shortcuts, (savedCfg && savedCfg.shortcuts) || {});
  const upgrading = savedCfg && (!savedCfg.schema || savedCfg.schema < 2);
  if (upgrading) {
    CFG.fillMode = 'cover';
    CFG.searchMode = 'mobile';   
    CFG.searchFallbackTab = false;
    CFG.schema = 2;
    CFG.shortcuts.fillToggle = CFG.shortcuts.fillToggle || 'Shift+F';
    LOG('Migrate', 'v1.0 → v1.1：裁切铺满 / 移动版搜索已启用（弹幕键位随后由 v1.3 统一）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 3)) {
    CFG.fillMode = 'auto';            // 智能：横屏裁切 / 竖屏完整
    CFG.shortcuts = Object.assign({}, DEFAULTS.shortcuts, CFG.shortcuts);
    LOG('Migrate', 'v1.1 → v1.2：全屏改为「转发 B 站按钮 + video inline 样式」，已启用智能填充');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 4)) {
    CFG.searchMode = 'panel';        // 废弃 mobile / desktop / inpage 三种会跳转的落地方式
    CFG.searchFallbackTab = false;
    CFG.searchNewTab = false;
    CFG.autoPlay = true;
    LOG('Migrate', 'v1.2 → v1.3：零导航页内搜索 / 官方接口三连 / 自动播放');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 6)) {
    CFG.autoPlay = true;
    CORE.apStart = {}; CORE.apTries = 0;
    CORE.apPlayed = {}; CORE.apPaused = {};
    LOG('Migrate', 'v1.5 → v1.6：删除整套快捷发弹幕（交还官方）/ 自动起播改为静音起播 + 手势恢复音量');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 7)) {
    CORE.refreshDiag = null;
    LOG('Migrate', 'v1.6 → v1.6.1：R 刷新推荐限定首页 / 找真实 button.roll-btn / 验证卡片变化');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 8)) {
    CORE.apPlayed = {}; CORE.apPaused = {};
    LOG('Migrate', 'v1.6.1 → v1.6.2：起播成功后永久收手 / 用户暂停绝不抢播');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 9)) {
    CFG.rememberVolume = true;
    CORE.apPlayed = {}; CORE.apPaused = {};
    delete CFG.volumeTouched;
    LOG('Migrate', 'v1.6.2 → v1.6.3：音量记忆（用户调整即记 / 特性探测 / 防自反馈）+ 解除静音移出手势回调');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 10)) {
    CFG.hidePlaceholder = true;
    CFG.longPressCancelRate = true;
    CFG.officialHoldToNormal = true;
    CFG.holdThresholdMs = 340;
    LOG('Migrate', 'v1.6.3 → v1.7：空白容器填「占位提示」/ 长按相反档键回原速 / 官方长按 3× 松开回 1×');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 11)) {
    CFG.nativeSearchToggle = true;
    LOG('Migrate', 'v1.7 → v1.8：S 键改为唤出 B 站原生搜索下拉，再按一次关闭复原');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 12)) {
    CFG.nativeFallbackFloat = true;
    CFG.floatSuggest = true; CFG.floatHot = true; CFG.floatHistory = true;
    LOG('Migrate', 'v1.8.1 → v1.9：Shift+S 浮层搜索 / S 无原生框自动降级 / 联想词 + 分类结果');
  }
  delete CORE.autoPlayDone;
  delete CFG.volumeTouched;
  CFG.schema = 40;
// 无论旧配置存过什么，这版一律清干净，确保 A / Shift+Enter 不被任何残留键位占用
  ['dmQuick', 'dmQuickAlt', 'dmQuick2', 'danmuFocus', 'danmuQuick', 'danmuSend'].forEach(k => delete CFG.shortcuts[k]);
  CFG.shortcuts.floatSearch = CFG.shortcuts.floatSearch || 'Shift+S';
  ['dmColor', 'dmMode', 'dmFontsize', 'dmRemember', 'dmColorful', 'dmHex', 'dmAutoDowngrade'].forEach(k => delete CFG[k]);
  delete CFG.nativeFirst;
  CFG.rateList = (Array.isArray(CFG.rateList) && CFG.rateList.length) ? CFG.rateList : DEFAULTS.rateList.slice();
  /*档位表换代：只重置「从未自定义过」的旧默认 41 档表，自定义表原样保留。 */
  if (Array.isArray(CFG.rateList) && CFG.rateList.length === 41 &&
      Math.abs(Number(CFG.rateList[0]) - 0.0312) < 1e-9) {
    CFG.rateList = (window.__IB_RATE_TABLE__ || DEFAULTS.rateList).slice();
  }
  /* 运行时唯一镜像：桥 / 播放器 / 设置页都从这里读，杜绝「这头换挡那头没动」。 */
  try { window.__IB_RATE_SET_LIST__(CFG.rateList); } catch (e) {}
  try { window.__IB_RATE_LIST__ = CFG.rateList.slice(); } catch (e) {}
  /* 单一档位表：触控倍速档位由唯一档位表派生，不再维护第二套字面表。 */
  CFG.touchV3Rates = CFG.rateList.filter(function (r) { return r >= 1 && r <= (Number(CFG.touchRateCap) || 6); });
  CFG.blockedTids = Array.isArray(CFG.blockedTids) ? CFG.blockedTids : DEFAULTS.blockedTids.slice();
  CFG.blockedUps = Array.isArray(CFG.blockedUps) ? CFG.blockedUps : [];
  if (savedCfg && (savedCfg.blockAppBanner !== undefined || savedCfg.blockAppJump !== undefined)) {
    delete CFG.blockAppBanner;
    delete CFG.blockAppJump;
    LOG('Migrate', 'v2.0.5：已彻底移除防跳转 / 去 App 横幅全部功能、命令与配置键');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 16)) {
    ['touchRate', 'touchHoldMs', 'touchLockSec', 'touchSlidePx', 'touchSlideLocks'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    LOG('Migrate', 'v2.0.5 → v2.1.0：新增触控倍速（长按 2× / 锁定 / 滑动调档）与倍速写入仲裁');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 17)) {
    ['touchBrightVolume'].forEach(k => { if (CFG[k] === undefined) CFG[k] = DEFAULTS[k]; });
    LOG('Migrate', 'v2.1.1 → v2.1.2：移动端手势（左亮度 / 右音量 / 下滑解锁）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 18)) {
    delete CFG.webFullscreenFirst;
    LOG('Migrate', 'v2.1.2 → v2.1.3：弃用系统全屏 / 原生视频全屏');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 39)) {
    try {
      const cp = Store.get('consolePos', null);
      if (cp && cp.side === 'right') {
        const vh = window.innerHeight || 1024;
        const maxY = vh - 56 - CORNER_SAFE;
        if (!isFinite(cp.y) || cp.y > maxY) {
          cp.y = Math.round((vh - 56) / 2);
          Store.set('consolePos', cp);
          LOG('Migrate', '控制台位置：右下角禁区 → 右侧中部');
        }
      }
    } catch (_) {}
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 38)) {
    CFG.rateList = DEFAULTS.rateList.slice();
    CFG.touchRateCap = 6;
    CFG.touchV3Rates = DEFAULTS.rateList.filter(function (r) { return r >= 1 && r <= (Number(CFG.touchRateCap) || 6); });
    Object.keys(ERGO).forEach(k => { CFG[k] = ERGO[k]; });
    if (CFG.shortcuts && !CFG.shortcuts.bgPip) CFG.shortcuts.bgPip = 'p';
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.4.1 → v2.5.0：41 档倍速 / 触控上限 6× / 10 项微调固定 / 小窗快捷键 P');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 37)) {
    CFG.bgAutoPip = false;                 // 纠错写回，不是缺省补值
    ['bgPipButton', 'bgNativePlayer'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.4.0 → v2.4.1：停用假自动 PiP / 新增手势内建窗与原生播放器开关');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 36)) {
    ['bgPlay', 'bgAutoPip', 'bgExitOnReturn', 'bgMediaSession', 'bgMetadata', 'bgPrewarm'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.10 → v2.4.0：新增后台小窗 / Media Session 控制中心');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 35)) {
    ['touchKillVolHud', 'touchOwnVolume'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.9 → v2.3.10：新增白胶囊屏蔽 / 实例层音量接管');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 34)) {
    CFG.touchNeutralizeNativeEnd = false;      // 不是「缺省补值」，是纠错写回
    ['touchVolumeHold', 'touchVolumeHoldMs', 'touchVolumePin'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.8 → v2.3.9：净化 end 强制关 / 启用音量巩固守卫');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 33)) {
    if (CFG.touchNeutralizeNativeEnd === undefined) CFG.touchNeutralizeNativeEnd = DEFAULTS.touchNeutralizeNativeEnd;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.7 → v2.3.8：松手净化原生 HUD / 竖条去过渡');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 32)) {
    ['touchAxisPx', 'touchAxisRatio', 'touchSlideScale', 'touchHudSec', 'touchSeekPass'].forEach(k => {
      if (CFG[k] === undefined) CFG[k] = DEFAULTS[k];
    });
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.6 → v2.3.7：轴向锁定 / 长按提示 3s / 水平让行 B 站 seek');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 29)) {
    CFG.touchReleaseEnd = true;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.3 → v2.3.4：松手事件完整放行给 B 站，防止手势状态机卡死');
  }
// 改为手势激活后独占事件（capture + stopImmediatePropagation），并补新音量档位。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 27)) {
    CFG.touchBlockNative = true;
    if (typeof CFG.touchVolume !== 'number' || !isFinite(CFG.touchVolume)) CFG.touchVolume = 0.8;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.1 → v2.3.2：独占原生音量手势 / 下滑锁定语义 / 亮度与音量百分比 HUD');
  }
// 定位到旧 inControl() 的 [class*=] 宽通配沿祖先链误杀全部 touchstart。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 26)) {
    CFG.touchBrightVolume = true;
    CFG.touchV3 = true;
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.3.0 → v2.3.1：控件判定改几何 / 亮度手势恢复 / 诊断记录 rejectTarget');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 25)) {
    CFG.touchBrightVolume = true; CFG.touchSlideLocks = true; CFG.touchRate = true;
    CFG.touchV3 = true; CFG.touchLockRate = 0;
    CFG.gestureLayer = false; CFG.tapPassthrough = false;   
    try { Store.set('cfg', CFG); } catch (e) {}
    LOG('Migrate', 'v2.2.0 → v2.3.0：按调研重装移动端触控（绑元素 / passive:false / 放行元素全屏）');
  }
// 触控键默认关闭，并清理残留状态。
// 相关容器在启动时清除。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 24)) {
    ['gestureLayer', 'tapPassthrough', 'touchRate', 'touchBrightVolume',
     'touchSlideLocks', 'dmClipEnabled'].forEach(k => { CFG[k] = false; });
    CFG.touchLockRate = 0;
    delete CFG.dmArea;
    try { Store.set('cfg', CFG); } catch (e) {}   
    LOG('Migrate', 'v2.1.8 → v2.2.0：触控层整套停用 / B 站原生交互完整恢复');
    try {
      document.querySelectorAll('.ib-touchzone,.ib-dm-pass,.ib-dm-clip,.ib-gl-host')
        .forEach(el => el.classList.remove('ib-touchzone', 'ib-dm-pass', 'ib-dm-clip', 'ib-gl-host'));
    } catch (e) {}
  }
// 无法暂停。补「短按透传」：未成手势的短按合成 click / dblclick 到下层 B 站元素。
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 23)) {
    if (CFG.tapPassthrough === undefined) CFG.tapPassthrough = true;
    LOG('Migrate', 'v2.1.7 → v2.1.8：短按透传（单击显隐工具栏 / 双击暂停交还 B 站）');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 22)) {
    if (CFG.gestureLayer === undefined) CFG.gestureLayer = (savedCfg.dmClipEnabled !== false);
    delete CFG.dmArea;                  
    LOG('Migrate', 'v2.1.6 → v2.1.7：独占顶层手势区 / 屏占比联动 B 站设置 / 倍速可写性诊断');
    try {
      document.querySelectorAll('.ib-dm-pass,.ib-dm-clip').forEach(el =>
        el.classList.remove('ib-dm-pass', 'ib-dm-clip'));
    } catch (e) {}
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 21)) {
    if (CFG.dmClipEnabled === undefined) CFG.dmClipEnabled = true;
    if (!CFG.dmArea) CFG.dmArea = 0.25;
    LOG('Migrate', 'v2.1.5 → v2.1.6：document-start 前置注册 / 弹幕遮罩裁剪 / 零点击解除静音');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 20)) {
    LOG('Migrate', 'v2.1.4 → v2.1.5：触控监听提升 window 层 / 修 shadow DOM 误杀 / unmute 手势层');
  }
  if (savedCfg && (!savedCfg.schema || savedCfg.schema < 19)) {
    try {
      document.querySelectorAll('.ib-webfull,.ib-webfull-on').forEach(el => {
        el.classList.remove('ib-webfull');
      });
      document.documentElement.classList.remove('ib-webfull-on');
    } catch (e) {}
    LOG('Migrate', 'v2.1.3 → v2.1.4：撤回播放器容器布局强改，清理残留 class');
  }
  CORE.barPos = Store.get('barPos', null);
  if (CORE.barPos && typeof CORE.barPos.y === 'number' && CORE.barPos.y < 160) {
    CORE.barPos = null; Store.del('barPos');
    LOG('Migrate', '已复位会遮挡搜索框的专注条位置');
  }
  let zoneCache = Store.get('zoneCache', {}) || {};
  const save = () => Store.set('cfg', CFG);

/* ── 通用工具 ── */
  const $ = (s, r) => {
    const el = (r || document).querySelector(s);
    if (el) return el;
/* 对已不存在的节点返回脱离文档的占位元素，让属性赋值 / 事件绑定静默失效。 */
    if (!$.__ghost) $.__ghost = document.createElement('div');
    return $.__ghost;
  };
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  let rootsCache = null, rootsAt = 0;
  function collectRoots() {
    const now = Date.now();
    if (rootsCache && now - rootsAt < 900) return rootsCache;
    const roots = [document];
    try { document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); }); } catch (e) {}
    rootsCache = roots; rootsAt = now;
    return roots;
  }
  function deepFind(sel) {
    const out = [];
    collectRoots().forEach(r => { try { out.push.apply(out, r.querySelectorAll(sel)); } catch (e) {} });
    return out;
  }
  function cardRoots() {
    const out = collectRoots().slice();
    try {
      const bw = document.getElementById('ib');
      const sr = bw && bw.shadowRoot;
      if (sr) {
        if (out.indexOf(sr) < 0) out.push(sr);
        try {
          sr.querySelectorAll('*').forEach(function (el) {
            if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
          });
        } catch (e) {}
      }
    } catch (e) {}
    return out;
  }
  function cardFind(sel) {
    const out = [];
    cardRoots().forEach(function (r) {
      try { out.push.apply(out, r.querySelectorAll(sel)); } catch (e) {}
    });
    return out;
  }
  function firstMatch(sels) {
    for (const s of sels) { try { const el = $(s) || deepFind(s)[0]; if (el) return el; } catch (e) {} }
    return null;
  }
  function addStyle(css, id) {
    if (document.getElementById(id)) return document.getElementById(id);
    if (CAP.style) {
      try { const el = GM_addStyle(css); if (el) { el.id = id; return el; } } catch (e) {}
    }
    const s = document.createElement('style');
    s.id = id; s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
    return s;
  }
  const SHADOW_STYLE_ID = 'ib-page-css-sh';
  const SHADOW_BOUND = (typeof WeakSet === 'function') ? new WeakSet() : null;
  let shadowCssAt = 0;
  const IB_CARD_SHADOW_CSS = `
    /* 卡片操作按钮横排等距。 */
    /*三键都是卡片直接子元素，卡片必须自己是包含块。 */
    .ib-card--feed { --ib-i: 10px; --ib-s: 30px; position:relative!important; }
    .ib-card--feed > .ib-blk,
    .ib-card--feed > .ib-native-x,
    .ib-card--feed > .ib-more-proxy {
      position:absolute!important;
      top:var(--ib-btn-top,auto)!important; left:auto!important; bottom:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important;
      width:26px!important; height:26px!important; z-index:41!important;
    }
    /*从右往左：× / ＋ / ⋮，三档共用 bottom，与 UP 名同一行。 */
    .ib-card--feed > .ib-native-x  { right:var(--ib-i, 10px)!important; }
    .ib-card--feed > .ib-blk       { right:calc(var(--ib-i, 10px) + 36px)!important; }
    .ib-card--feed > .ib-more-proxy{ right:calc(var(--ib-i, 10px) + 72px)!important; }
    /* 打包层 Vue ⋮ 保留 DOM（click 转发要用、布局盒不塌），只隐身不移除，
       避免破坏 vnode；opacity 而非 display:none 才能让菜单定位不飞到左上角。 */
    .ib-card--feed .video-card__more-btn,
    .ib-card--feed [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important;
    }
    .ib-more-proxy { border:0; padding:0; margin:0; cursor:pointer;
      background:transparent; color:var(--ib-text-1, inherit);
      border-radius:var(--ib-radius-full, 9999px); box-sizing:border-box; }
    .ib-more-proxy > svg { width:15px!important; height:15px!important; display:block!important;
      pointer-events:none!important; }
    .ib-more-proxy:hover, .ib-more-proxy:active { background:var(--ib-fill-2, transparent); }
    /*播放页右侧视频栏：× / ＋ / ⋮ 三个按钮竖排在视频容器左侧。
       用卡片 padding-left + box-sizing:border-box 让内容区自己收缩 24px，
       总宽不变 → 不会像 4.2.3.5 之前给封面写 margin-left:24px 那样把画面
       撑出卡片、盖住标题。按钮皮肤仍走 --ib-* 变量，随毛玻璃 / 透明度 /
       模糊强度 / 主题色一起变化（4.2.3.5 的 UI 统一化不被破坏）。 */
    .ib-card--side { --ib-i: 6px; --ib-s: 30px;
      position:relative!important; padding-left:24px!important; box-sizing:border-box!important; }
    .ib-card--side :is(video, img) { max-width:100%!important; box-sizing:border-box!important; }
    .ib-card--side > .ib-blk[class],
    .ib-card--side > .ib-native-x[class],
    .ib-card--side > .ib-more-proxy[class] {
      position:absolute!important; left:1px!important; right:auto!important;
      bottom:auto!important; margin:0!important;
      width:20px!important; height:20px!important;
      min-width:20px!important; min-height:20px!important;
      z-index:41!important; pointer-events:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important; }
    .ib-card--side > .ib-native-x[class] { top:8px!important; }
    .ib-card--side > .ib-blk[class] { top:32px!important; }
    .ib-card--side > .ib-more-proxy[class] { top:56px!important; }
    .ib-card--side .video-card__more-btn,
    .ib-card--side [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important; }
    .ib-card--side > .ib-more-proxy[class] > svg { width:12px!important; height:12px!important; }
    .ib-card--side > .ib-blk[class] > svg,
    .ib-card--side > .ib-native-x[class] > svg { width:13px!important; height:13px!important; }
    .ib-blk, .ib-native-x { display:flex!important; align-items:center!important; justify-content:center!important;
      box-sizing:border-box!important; border-radius:50%!important; width:26px!important; height:26px!important;
      line-height:1!important; font-size:19px!important; padding:0!important; }
    .ib-blk svg, .ib-native-x svg { width:15px!important; height:15px!important; display:block!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2.2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important; pointer-events:none!important; }
    .ib-removed { position:relative!important; }
    .ib-removed-ph { position:absolute!important; inset:0!important; z-index:2!important;
      display:flex!important; flex-direction:column!important; align-items:center!important;
      justify-content:center!important; gap:8px!important; box-sizing:border-box!important;
      padding:12px!important; text-align:center!important; cursor:default!important;
      border-radius:var(--ib-media-radius, var(--ib-radius, 12px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1, #18191c)!important;
      backdrop-filter:blur(20px)!important; -webkit-backdrop-filter:blur(20px)!important;
      font-size:13px!important; font-weight:600!important; }
    .ib-removed-ph .ib-removed-title { opacity:.92; letter-spacing:.5px; }
    /*× 的占位卡与专注模式占位卡视觉上分开 */
    .ib-dislike-ph .ib-removed-title { color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-dislike-ph { border-color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-removed-undo { display:inline-flex!important; align-items:center!important; gap:5px!important;
      padding:4px 12px!important; border:0!important; border-radius:999px!important;
      background:var(--ib-fill-2, rgba(128,128,128,.18))!important;
      color:var(--ib-text-1, #18191c)!important; font-size:12.5px!important;
      font-weight:600!important; cursor:pointer!important; pointer-events:auto!important; }
    .ib-removed-undo svg { width:13px!important; height:13px!important; fill:none!important;
      stroke:currentColor!important; stroke-width:2!important; stroke-linecap:round!important; }
    /*跟随主题变量，不写死白色文字 */
    .ib-removed-undo:hover { background:var(--ib-theme-color, #00a1d6)!important; color:var(--ib-bg, #fff)!important; }
    /* 顶部搜索栏注入到独立 shadow，外部样式不生效。 */
    [data-top-bar-search], [data-top-bar-search-content] {
      opacity:0!important; transition:none!important; will-change:transform,opacity;
    }
  `;

  /* ──专注模式专用样式 ────────────────────────────────────────
     必须注入 cardRoots()（含 #ib 的 shadowRoot）：首页视频卡片与原生 Dock
     都住在那里，PAGE_CSS 因历史原因被排除，写在里面等于没写。 */
  const IB_FOCUS_CSS = `
    .ib-float-hide:not(.ib-ph) { display:none!important; }
    .ib-float-hide.ib-ph { position:relative!important; overflow:hidden!important; }
    .ib-float-hide.ib-ph > *:not(.ib-hide-ph) {
      visibility:hidden!important; opacity:0!important; pointer-events:none!important; }
    .ib-hide-ph { display:none!important; }
    .ib-float-hide.ib-ph > .ib-hide-ph,
    .ib-removed > .ib-removed-ph.ib-hide-ph {
      display:flex!important; position:absolute!important; inset:0!important;
      z-index:2147483001!important; flex-direction:column!important;
      align-items:center!important; justify-content:center!important; gap:4px!important;
      padding:10px 12px!important; box-sizing:border-box!important; text-align:center!important;
      pointer-events:none!important; overflow:hidden!important;
      border:1px solid var(--ib-border-color, rgba(127,130,145,.22))!important;
      border-radius:var(--ib-media-radius, var(--ib-radius, 14px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1, #18191c)!important;
      backdrop-filter:blur(24px) saturate(.8)!important;
      -webkit-backdrop-filter:blur(24px) saturate(.8)!important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.10)!important; }
    .ib-hide-ph .ib-ph-art { width:min(46%, 108px)!important; height:auto!important;
      max-height:48%!important; object-fit:contain!important; opacity:.94!important;
      margin-bottom:4px!important; border-radius:12px!important; }
    .ib-removed-ph.ib-hide-ph::before { content:''!important;
      width:96px!important; height:96px!important; max-height:46%!important;
      background:var(--ib-focus-img) center/contain no-repeat!important;
      opacity:.94!important; margin-bottom:4px!important; }
    .ib-hide-ph .ib-ph-txt, .ib-removed-ph .ib-removed-title {
      font-size:13px!important; font-weight:700!important; letter-spacing:.04em!important;
      line-height:1.45!important; opacity:.94!important; }
    .ib-hide-ph .ib-ph-why { font-size:10.5px!important; line-height:1.35!important;
      opacity:.62!important; max-width:92%!important; overflow:hidden!important;
      text-overflow:ellipsis!important; white-space:nowrap!important; margin-top:2px!important; }
    .ib-hide-ph .ib-ph-undo, .ib-removed-undo { pointer-events:auto!important;
      margin-top:5px!important; padding:2px 10px!important; font-size:10.5px!important;
      line-height:1.5!important; color:inherit!important; opacity:.55!important;
      background:transparent!important; border:0!important; border-radius:999px!important;
      cursor:pointer!important; }
    .ib-hide-ph .ib-ph-undo:hover { opacity:.9!important; text-decoration:underline!important; }
    /* 开启专注模式：× / ＋ / ⋮ 三个按钮一次性静态退场，不再反复改 inline style */
    .ib-focus-card :is(.ib-blk, .ib-native-x, .ib-native-x--injected, [data-ib-blk],
      .video-card__more-btn, [data-layout-edit-target="video-card-more"]),
    .ib-float-hide.ib-ph :is(.ib-blk, .ib-native-x, [data-ib-blk],
      .video-card__more-btn, [data-layout-edit-target="video-card-more"]) {
      display:none!important; }
    /* Dock 专注按钮：皮肤完全来自原生 .dock-item，这里只约束内部图标与状态点 */
    [data-ib-focus-dock] .dock-item-icon-wrap { display:flex!important;
      align-items:center!important; justify-content:center!important; }
    [data-ib-focus-dock] svg { width:22px!important; height:22px!important;
      display:block!important; pointer-events:none!important; }
    [data-ib-focus-dock] .ib-focus-dock-txt { display:none!important; }
    [data-ib-focus-dock]::after { content:''!important; position:absolute!important;
      right:5px!important; top:5px!important; width:6px!important; height:6px!important;
      border-radius:50%!important; background:var(--ib-theme-color, #22c55e)!important;
      opacity:0!important; transition:opacity .2s ease!important; }
    [data-ib-focus-dock].active::after { opacity:1!important; background:#fff!important; }
    .ib-tree-desc { display:block!important; font-size:10px!important; line-height:1.25!important;
      font-weight:400!important; opacity:.56!important; margin-top:1px!important;
      overflow:hidden!important; text-overflow:ellipsis!important; white-space:nowrap!important; }
    .ib-tree-l1-ico, .ib-tree-l2-ico { display:flex!important; align-items:center!important;
      justify-content:center!important; flex:0 0 20px!important; width:20px!important;
      height:20px!important; margin-right:8px!important; color:inherit!important; }
    .ib-tree-l1-ico svg, .ib-tree-l2-ico svg { width:20px!important; height:20px!important;
      display:block!important; pointer-events:none!important; }
    .ib-sec-title { display:flex!important; align-items:center!important; gap:8px!important;
      flex-wrap:wrap!important; }
    .ib-sec-name { font-weight:600!important; }
    .ib-sec-ico { display:inline-flex!important; flex:0 0 18px!important;
      color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-sec-ico svg { width:18px!important; height:18px!important; display:block!important;
      pointer-events:none!important; }
    .ib-sec-desc { font-size:11px!important; font-weight:400!important; opacity:.56!important; }
    .ib-search-go { position:absolute!important; right:8px!important; top:50%!important;
      transform:translateY(-50%)!important; display:flex!important; align-items:center!important;
      justify-content:center!important; width:30px!important; height:30px!important;
      padding:0!important; border:0!important; border-radius:50%!important;
      background:transparent!important; color:var(--ib-text-3, #9499a0)!important;
      cursor:pointer!important; pointer-events:auto!important; z-index:3!important; }
    .ib-search-go:hover { color:var(--ib-theme-color, #00a1d6)!important;
      background:var(--ib-fill-2, rgba(127,130,145,.16))!important; }
    .settings-search, .ib-settings-finder-box, .ib-panel-search-wrap { position:relative!important; }
    .ib-settings-finder-input { padding-right:44px!important; box-sizing:border-box!important; }
    /* 只封 BewlyBewly 原生 About 残留内容，不碰 Ibili 自有关于页。 */
    img[src*="contributors"], .link-card,
    .third-party-license-list, .third-party-license-item,
    [class*="contributors"], .version-reminder-trigger { display:none!important; }
    /* Dock 与原生同构：单列不换行，注入按钮不撑宽 */
    .dock-content-inner { display:flex!important; flex-direction:column!important;
      flex-wrap:nowrap!important; align-items:center!important; }
    .ib-focus-dock-host { flex:none!important; width:auto!important; }
    .ib-focus-dock-host .dock-item-icon-wrap,
    [data-ib-focus-dock] .dock-item-icon-wrap { display:grid!important;
      place-items:center!important; }
    [data-ib-focus-dock] svg { width:1.2em!important; height:1.2em!important;
      font-size:calc(var(--ib-base-font-size, 16px) * 1.25)!important; }
    /* 向左显示文字：hover 与点击后聚焦都生效（iPad 无 hover） */
    .ib-focus-dock-host:hover > .b-tooltip,
    .ib-focus-dock-host:focus-within > .b-tooltip,
    .ib-focus-dock-host .dock-item:focus-visible ~ .b-tooltip { opacity:1!important;
      visibility:visible!important; }
    /*显示态必须保留垂直居中位移。上一版在这里写 transform:none，
       把下面 top:50% + translateY(-50%) 覆盖掉了，文字整体偏下。 */
    .ib-focus-dock-host:hover > .b-tooltip,
    .ib-focus-dock-host:focus-within > .b-tooltip,
    .ib-focus-dock-host .dock-item:focus-visible ~ .b-tooltip {
      transform:translateY(-50%)!important; margin-top:0!important; }
    .ib-focus-dock-host > .b-tooltip { right:calc(100% + .5em)!important;
      left:auto!important; top:50%!important; bottom:auto!important;
      transform:translateY(-50%)!important; margin-top:0!important;
      line-height:1.25!important; white-space:nowrap!important; }

    .ib-media-wrap { display:flex!important; flex-direction:column!important; gap:8px!important; }
    .ib-media-grid { display:grid!important; grid-template-columns:repeat(auto-fill,minmax(84px,1fr))!important;
      gap:8px!important; width:100%!important; }
    .ib-media-tile { display:flex!important; flex-direction:column!important; align-items:center!important;
      gap:5px!important; padding:6px 4px 7px!important; box-sizing:border-box!important;
      border:2px solid transparent!important; border-radius:12px!important; cursor:pointer!important;
      background:var(--ib-fill-1, rgba(127,130,145,.08))!important; color:inherit!important;
      font:inherit!important; transition:border-color .18s ease,transform .18s ease!important; }
    .ib-media-tile:hover { transform:translateY(-2px)!important; }
    .ib-media-tile.ib-on { border-color:var(--ib-theme-color, #22c55e)!important;
      background:var(--ib-fill-2, rgba(127,130,145,.16))!important; }
    .ib-media-pic { display:flex!important; align-items:center!important; justify-content:center!important;
      width:100%!important; aspect-ratio:1/1!important; overflow:hidden!important;
      border-radius:8px!important; background:var(--ib-fill-2, rgba(127,130,145,.12))!important; }
    .ib-media-pic img { width:100%!important; height:100%!important; object-fit:contain!important; display:block!important; }
    .ib-media-none { display:flex!important; align-items:center!important; justify-content:center!important;
      width:100%!important; aspect-ratio:1/1!important; border-radius:8px!important;
      background:var(--ib-fill-2, rgba(127,130,145,.12))!important; color:var(--ib-text-3,#9499a0)!important;
      font-size:18px!important; }
    .ib-media-name { font-size:10.5px!important; line-height:1.25!important; opacity:.78!important;
      max-width:100%!important; overflow:hidden!important; text-overflow:ellipsis!important;
      white-space:nowrap!important; text-align:center!important; }
    .ib-media-custom { font-size:11px!important; opacity:.66!important; margin-top:3px!important; }
    .ib-txt { width:100%; box-sizing:border-box; padding:7px 10px; border-radius:10px;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.22));
      background:var(--ib-fill-1, rgba(127,130,145,.08)); color:inherit; font-size:12px; }
  `;
  /*兜底守护收窄。原生 Vue 菜单项已删除；万一旧存档让 Vue 又渲染出
     BewlyBewly 残留的 About 组件，只精确隐藏它特有的贡献者墙 / 链接卡 / 第三方
     许可列表。绝不再按「关于」标题一刀切隐藏，也绝不再删除 [data-ib-about]、
     .ibs-about —— 那两个是 Ibili 自有关于页。 */
  function ibBanAboutNodes() {
    var SEL = 'img[src*="contributors"], .link-card,' +
      '.third-party-license-list, .third-party-license-item,' +
      '[class*="contributors"], .version-reminder-trigger';
    try {
      cardRoots().forEach(function (r) {
        if (!r.querySelectorAll) return;
        try {
          Array.prototype.forEach.call(r.querySelectorAll(SEL), function (n) {
            n.style.setProperty('display', 'none', 'important');
          });
        } catch (e) {}
      });
    } catch (e) {}
  }
  function injectFocusCss() {
    try { ibBanAboutNodes(); } catch (e) {}
    let n = 0;
    try {
      cardRoots().forEach(function (r) {
        try {
          const head = (r === document) ? (document.head || document.documentElement) : r;
          let st = r.getElementById ? r.getElementById('ib-focus-css') :
            (r.querySelector ? r.querySelector('#ib-focus-css') : null);
          if (!st || !st.isConnected) {
            st = document.createElement('style');
            st.id = 'ib-focus-css';
            st.setAttribute('data-ib-focus', '1');
            st.textContent = IB_FOCUS_CSS;
            head.appendChild(st); n++;
          }
        } catch (e) {}
      });
    } catch (e) {}
    try {
      if (typeof MutationObserver === 'function' && !window.__ibAboutBanMo) {
        window.__ibAboutBanMo = new MutationObserver(function () {
          try { ibBanAboutNodes(); } catch (e) {}
        });
        var tg = [document.documentElement];
        try {
          cardRoots().forEach(function (r) { if (r !== document && r.documentElement) tg.push(r.documentElement); });
        } catch (e) {}
        tg.forEach(function (t) {
          try { window.__ibAboutBanMo.observe(t, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-settings-title'] }); } catch (e) {}
        });
      }
    } catch (e) {}
    return n;
  }

  function injectP1xCssToAllRoots() {
    let n = 0;
    cardRoots().forEach(function (r) {
      try {
        const head = (r === document) ? (document.head || document.documentElement) : r;
        const get = r.getElementById ? r.getElementById.bind(r) : null;
        let st = get ? get('ib-p1x-css') : (r.querySelector ? r.querySelector('#ib-p1x-css') : null);
        if (!st || !st.isConnected) {
          st = document.createElement('style'); st.id = 'ib-p1x-css';
          st.setAttribute('data-ib-p1x', '1'); st.textContent = IB_CARD_SHADOW_CSS;
          head.appendChild(st); n++;
        }
      } catch (e) {}
    });
    return n;
  }
  function injectPageCssToShadows(force) {
    const now = Date.now();
    if (!force && now - shadowCssAt < 900) return 0;
    shadowCssAt = now;
    try { injectP1xCssToAllRoots(); } catch (e) {}
    let n = 0;
    try {
      const roots = [];
      document.querySelectorAll('*').forEach(el => { if (!el.shadowRoot) return; if (el.id === 'ib' || el.hasAttribute('data-ib-bundled-styles')) return; roots.push(el.shadowRoot); });
      roots.forEach(r => {
        try {
          let st = r.getElementById ? r.getElementById(SHADOW_STYLE_ID) : r.querySelector('#' + SHADOW_STYLE_ID);
          if (!st || !st.isConnected) {
            st = document.createElement('style');
            st.id = SHADOW_STYLE_ID;
            st.setAttribute('data-ib-page-css', '1');
            st.textContent = PAGE_CSS;
            r.appendChild(st);
            n++;
            try { rootsCache = null; } catch (e) {}
          }
          if (SHADOW_BOUND && !SHADOW_BOUND.has(r)) {
            SHADOW_BOUND.add(r);
            r.addEventListener('click', onBlockClickCapture, true);
            try { r.addEventListener('click', onNativeXClickCapture, true); } catch (e) {}
          }
        } catch (e) {}
      });
    } catch (e) {}
    return n;
  }
  try { window.__IB_INJECT_PAGE_CSS__ = injectPageCssToShadows; } catch (e) {}
  function fire(el, type) {
    try {
      const E = (typeof PointerEvent === 'function') ? PointerEvent : MouseEvent;
      el.dispatchEvent(new E(type, { bubbles: true, cancelable: true, view: window, pointerType: 'touch' }));
    } catch (e) {
      try { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window })); } catch (_) {}
    }
  }
  async function copyText(text) {
    if (!text) return toast('没有可复制的内容');
    try {
      if (CAP.clipboard) await navigator.clipboard.writeText(text);
      else throw new Error('no clipboard api');
      toast('已复制到剪贴板');
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
        toast('已复制到剪贴板');
      } catch (_) { toast('复制失败，请长按链接手动复制'); }
    }
  }
  function biliFetch(url) {
    return new Promise((resolve, reject) => {
      fetch(url, { credentials: 'include' })
        .then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
        .then(resolve)
        .catch(err => {
          if (CAP.xhr) {
            try {
              GM_xmlhttpRequest({
                method: 'GET', url: url,
                onload: r => { try { resolve(JSON.parse(r.responseText)); } catch (e) { reject(e); } },
                onerror: () => reject(err)
              });
              return;
            } catch (e) {}
          }
          reject(err);
        });
    });
  }
  function currentBvid() {
    const m = (location.pathname + location.search).match(/BV[0-9A-Za-z]{10}/);
    if (m) return m[0];
    try { return pageWindow().__INITIAL_STATE__?.bvid || ''; } catch (e) { return ''; }
  }

  function getCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }
  function md5(str) {
    const b = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) b.push(c);
      else if (c < 0x800) b.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        b.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else b.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    const bitLen = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    for (let i = 0; i < 8; i++) b.push(Math.floor(bitLen / Math.pow(256, i)) & 255);
    const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
      4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    const K = [];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    const W = new Array(16);
    for (let off = 0; off < b.length; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = (b[off+i*4] | (b[off+i*4+1] << 8) | (b[off+i*4+2] << 16) | (b[off+i*4+3] << 24)) >>> 0;
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        let F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5*i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3*i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7*i) % 16; }
        const sum = (A + F + K[i] + W[g]) >>> 0;
        const rot = ((sum << S[i]) | (sum >>> (32 - S[i]))) >>> 0;
        const t = D; D = C; C = B; B = (B + rot) >>> 0; A = t;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const hex = n => { let s = ''; for (let i = 0; i < 4; i++) s += ((n >>> (i*8)) & 255).toString(16).padStart(2, '0'); return s; };
    return hex(a0) + hex(b0) + hex(c0) + hex(d0);
  }
  const MIXIN_KEY_ENC_TAB = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,
    12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52];
  async function getWbiKey() {
    if (CORE.wbiKeys && Date.now() - CORE.wbiAt < 3600000) return CORE.wbiKeys;
    const r = await biliFetch('https://api.bilibili.com/x/web-interface/nav');
    const img = (r && r.data && r.data.wbi_img && (r.data.wbi_img.img_url || r.data.wbi_img.imgUrl)) || '';
    const sub = (r && r.data && r.data.wbi_img && (r.data.wbi_img.sub_url || r.data.wbi_img.subUrl)) || '';
    const ik = img.split('/').pop().split('.')[0], sk = sub.split('/').pop().split('.')[0];
    if (!ik || !sk) throw new Error('无法取得 WBI 密钥（可能未登录或网络受限）');
    const raw = ik + sk;
    CORE.wbiKeys = MIXIN_KEY_ENC_TAB.map(i => raw[i]).join('').slice(0, 32);
    CORE.wbiAt = Date.now();
    return CORE.wbiKeys;
  }
  function signWbi(params, mixin) {
    const p = Object.assign({}, params, { wts: Math.round(Date.now() / 1000) });
    const q = Object.keys(p).sort().map(k =>
      encodeURIComponent(k) + '=' + encodeURIComponent(String(p[k]).replace(/[!'()*]/g, ''))
    ).join('&');
    return q + '&w_rid=' + md5(q + mixin);
  }
  const POST_BASES = ['https://www.bilibili.com', 'https://api.bilibili.com'];
  const postBody = obj => Object.keys(obj).map(k =>
    encodeURIComponent(k) + '=' + encodeURIComponent(obj[k])).join('&');
  function biliPostOnce(url, obj) {
    return fetch(url, { method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: postBody(obj) })
      .then(r => r.text())
      .then(txt => {
        try { return JSON.parse(txt); }
        catch (e) { return { code: -999, message: '响应不是 JSON（可能被风控拦截或返回 HTML）' }; }
      });
  }
  async function biliPostSmart(path, obj) {
    /* 收敛：拿到业务响应即结束；仅传输层失败（抛错 / 非 JSON）才换通道 */
    async function once(url) {
      try { return await biliPostOnce(url, obj); }
      catch (e) { return { code: -998, message: e.message }; }
    }
    let r = await once(POST_BASES[0] + path);
    if (r && r.code !== -998 && r.code !== -999) return Object.assign({}, r, { __via: 'www.bilibili.com' });
    let last = r;
    r = await once(POST_BASES[1] + path);
    if (r && r.code !== -998 && r.code !== -999) return Object.assign({}, r, { __via: 'api.bilibili.com' });
    last = r || last;
    if (CAP.xhr && typeof GM_xmlhttpRequest === 'function') {
      try {
        const g = await new Promise(resolve => {
          GM_xmlhttpRequest({
            method: 'POST', url: 'https://api.bilibili.com' + path, data: postBody(obj),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded',
              'Cookie': document.cookie, 'Referer': 'https://www.bilibili.com/' },
            onload: x => { try { resolve(JSON.parse(x.responseText)); } catch (e) { resolve({ code: -999, message: '扩展通道响应异常' }); } },
            onerror: () => resolve({ code: -998, message: '扩展通道网络失败' })
          });
        });
        if (g && g.code === 0) { LOG('Post', '成功通道 GM_xhr'); return Object.assign({}, g, { __via: 'GM_xhr' }); }
        last = g || last;
      } catch (e) { LOG('Post', 'GM_xhr 兜底异常：' + e.message); }
    }
    return last || { code: -998, message: '所有请求通道均失败' };
  }
// 支持完整 URL 调用。
  function biliPost(url, obj) {
    try { const u = new URL(url, location.href); return biliPostSmart(u.pathname + u.search, obj); }
    catch (e) { return biliPostSmart(url, obj); }
  }

  const PAGE_CSS = `
    /* 浮层打开时保持容器可见，确保快捷键可输入。 */
    html.ib-float-open #ib-root { visibility: visible !important; }
    /* 聚焦模式：浮层外模糊并禁交互，浮层自身不参与滤镜。 */
    html.ib-fs-focus-blur body > *:not(#ib-root) {
      filter: blur(9px) saturate(.86) brightness(.94) !important;
      -webkit-filter: blur(9px) saturate(.86) brightness(.94) !important;
      pointer-events: none !important;
      transition: filter .18s ease, -webkit-filter .18s ease !important;
    }
    /* 顶部搜索栏初始 0，由 --ib-search-p / inline 进度驱动渐入，
       搜索页模式范围在屏内时绝不同时出现两个搜索框。 */
    [data-top-bar-search], [data-top-bar-search-content] {
      opacity:0!important; transition:none!important;
      will-change:transform,opacity;
    }
    html.ib-noselect body, html.ib-noselect body *:not(input):not(textarea):not(select):not([contenteditable]) {
      -webkit-user-select:none!important; user-select:none!important; }
    html body input, html body textarea, html body select,
    html body [contenteditable]:not([contenteditable="false"]) {
      -webkit-user-select:text!important; user-select:text!important; }
    img, svg, canvas, video, audio, picture, iframe, button, [role="button"],
    [data-ib-noselect], [class*="icon"], [class*="bpx-player-ctrl-btn"] {
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-touch-callout:none!important; }
    img, svg, a { -webkit-user-drag:none!important; }
    @supports selector(:has(*)) {
      html body :is(p,span,div,h1,h2,h3,h4,h5,h6,li,dd,dt,blockquote,figcaption,td,th,label,code,pre,time,small,em,strong,b,i,a):not(:has(*)):not(:empty):not(button):not([role="button"]):not([data-ib-noselect]):not([class*="icon"]):not([class*="btn"]):not([class*="ctrl"]) {
        -webkit-user-select:text!important; user-select:text!important; }
    }
    @supports not (selector(:has(*))) {
      html body :is(p,h1,h2,h3,h4,h5,h6,li,dd,dt,blockquote,figcaption,td,th,label,code,pre,time,small,em,strong,b,i):not(:empty):not(button):not([data-ib-noselect]):not([class*="icon"]):not([class*="btn"]):not([class*="ctrl"]) {
        -webkit-user-select:text!important; user-select:text!important; }
    }
    /* 专注模式样式统一由 IB_FOCUS_CSS 注入（含 #ib shadow root） */
    .ib-float-card { position:relative; }
    .ib-blk { position:absolute; z-index:30; width:24px; height:24px; padding:0;
      border:none; border-radius:50%; background:transparent;
      color:var(--ib-text-3, #9499a0); font-size:19px; line-height:24px; text-align:center;
      cursor:pointer; opacity:.9; -webkit-tap-highlight-color:transparent;
      transition:opacity .15s ease, color .15s ease, background .15s ease; }
    .ib-blk:hover, .ib-blk:active { opacity:1; color:var(--ib-theme-color); background:var(--ib-theme-color-10); }
    .ib-blk--feed, .ib-blk--side { left:6px; bottom:5px; right:auto; top:auto; }
    .ib-native-x {
      position:absolute!important; right:8px; bottom:5px; left:auto!important; top:auto!important;
      z-index:40!important; width:24px!important; height:24px!important; padding:0!important;
      border:none!important; background:transparent!important;
      color:var(--ib-text-3, #9499a0)!important; font-size:19px!important;
      line-height:24px!important; text-align:center!important;
      opacity:.9!important; cursor:pointer!important; pointer-events:auto!important;
    }
    .ib-native-x:hover, .ib-native-x:active { opacity:1!important; color:var(--ib-theme-color)!important; }
    html.ib-fill::before { display:none!important; }
    /* 视觉亮度用样式表 !important + CSS 变量，不会被 Fill 重写 inline style 冲掉 */
    html.ib-bright video {
      filter:brightness(var(--ib-bright,1))!important;
      -webkit-filter:brightness(var(--ib-bright,1))!important; }
    .ib-touchzone { -webkit-touch-callout:none!important; -webkit-user-select:none!important;
      user-select:none!important; -webkit-tap-highlight-color:transparent!important; }
    .ib-touchzone video { touch-action:none!important; }
    .ib-dm-pass { pointer-events:none!important; }
    .ib-dm-clip {
      clip-path: inset(0 0 calc(100% - var(--ib-dm-keep, 25%)) 0)!important;
      -webkit-clip-path: inset(0 0 calc(100% - var(--ib-dm-keep, 25%)) 0)!important;
      pointer-events:none!important; }
    .ib-gl-host { position:fixed; pointer-events:none; z-index:2147483640;
      background:transparent; border:0; margin:0; padding:0; }
    .ib-gl-tile { position:absolute; pointer-events:auto; background:transparent;
      touch-action:none!important; -webkit-touch-callout:none!important;
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-tap-highlight-color:transparent!important; }
    .ib-tv3 { touch-action:none!important; overscroll-behavior:contain!important;
      overflow-anchor:none!important; -webkit-touch-callout:none!important;
      -webkit-user-select:none!important; user-select:none!important;
      -webkit-tap-highlight-color:transparent!important; }
  
    /* 卡片操作按钮横排等距。 */
    /*三键都是卡片直接子元素，卡片必须自己是包含块。 */
    .ib-card--feed { --ib-i: 10px; --ib-s: 30px; position:relative!important; }
    .ib-card--feed > .ib-blk,
    .ib-card--feed > .ib-native-x,
    .ib-card--feed > .ib-more-proxy {
      position:absolute!important;
      top:var(--ib-btn-top,auto)!important; left:auto!important; bottom:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important;
      width:26px!important; height:26px!important; z-index:41!important;
    }
    /*从右往左：× / ＋ / ⋮，三档共用 bottom，与 UP 名同一行。 */
    .ib-card--feed > .ib-native-x  { right:var(--ib-i, 10px)!important; }
    .ib-card--feed > .ib-blk       { right:calc(var(--ib-i, 10px) + 36px)!important; }
    .ib-card--feed > .ib-more-proxy{ right:calc(var(--ib-i, 10px) + 72px)!important; }
    /* 打包层 Vue ⋮ 保留 DOM（click 转发要用、布局盒不塌），只隐身不移除，
       避免破坏 vnode；opacity 而非 display:none 才能让菜单定位不飞到左上角。 */
    .ib-card--feed .video-card__more-btn,
    .ib-card--feed [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important;
    }
    .ib-more-proxy { border:0; padding:0; margin:0; cursor:pointer;
      background:transparent; color:var(--ib-text-1, inherit);
      border-radius:var(--ib-radius-full, 9999px); box-sizing:border-box; }
    .ib-more-proxy > svg { width:15px!important; height:15px!important; display:block!important;
      pointer-events:none!important; }
    .ib-more-proxy:hover, .ib-more-proxy:active { background:var(--ib-fill-2, transparent); }
    /*播放页右侧视频栏：× / ＋ / ⋮ 三个按钮竖排在视频容器左侧。
       用卡片 padding-left + box-sizing:border-box 让内容区自己收缩 24px，
       总宽不变 → 不会像 4.2.3.5 之前给封面写 margin-left:24px 那样把画面
       撑出卡片、盖住标题。按钮皮肤仍走 --ib-* 变量，随毛玻璃 / 透明度 /
       模糊强度 / 主题色一起变化（4.2.3.5 的 UI 统一化不被破坏）。 */
    .ib-card--side { --ib-i: 6px; --ib-s: 30px;
      position:relative!important; padding-left:24px!important; box-sizing:border-box!important; }
    .ib-card--side :is(video, img) { max-width:100%!important; box-sizing:border-box!important; }
    .ib-card--side > .ib-blk[class],
    .ib-card--side > .ib-native-x[class],
    .ib-card--side > .ib-more-proxy[class] {
      position:absolute!important; left:1px!important; right:auto!important;
      bottom:auto!important; margin:0!important;
      width:20px!important; height:20px!important;
      min-width:20px!important; min-height:20px!important;
      z-index:41!important; pointer-events:auto!important;
      display:flex!important; align-items:center!important; justify-content:center!important;
      visibility:visible!important; opacity:1!important; }
    .ib-card--side > .ib-native-x[class] { top:8px!important; }
    .ib-card--side > .ib-blk[class] { top:32px!important; }
    .ib-card--side > .ib-more-proxy[class] { top:56px!important; }
    .ib-card--side .video-card__more-btn,
    .ib-card--side [data-layout-edit-target="video-card-more"] {
      opacity:0!important; pointer-events:none!important; }
    .ib-card--side > .ib-more-proxy[class] > svg { width:12px!important; height:12px!important; }
    .ib-card--side > .ib-blk[class] > svg,
    .ib-card--side > .ib-native-x[class] > svg { width:13px!important; height:13px!important; }
    /* 圆形按钮视觉统一，两枚都是 26px 圆底描边，图标居中不残缺 */
    .ib-blk, .ib-native-x {
      display:flex!important; align-items:center!important; justify-content:center!important;
      box-sizing:border-box!important; border-radius:50%!important;
      width:26px!important; height:26px!important; line-height:1!important;
      font-size:19px!important; padding:0!important;
    }
    .ib-blk svg, .ib-native-x svg {
      width:15px!important; height:15px!important; display:block!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2.2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important;
      pointer-events:none!important;
    }
    /* 反色 CSS 已删除：三键图标统一用 --ib-text-1 自适应深浅色，
       圆底 + 加粗描边保证明显，不再依赖 filter:invert。 */
    .ib-removed { position:relative!important; }
    .ib-removed-ph {
      position:absolute!important; inset:0!important; z-index:2!important;
      display:flex!important; flex-direction:column!important;
      align-items:center!important; justify-content:center!important; gap:8px!important;
      box-sizing:border-box!important; padding:12px!important; text-align:center!important;
      cursor:default!important;
      /* 与站点卡片共用同一套变量。 */
      border-radius:var(--ib-media-radius, var(--ib-radius, 12px))!important;
      background:var(--ib-fill-4, rgba(128,128,128,.22))!important;
      color:var(--ib-text-1,#18191c)!important;
      backdrop-filter:blur(20px)!important;
      -webkit-backdrop-filter:blur(20px)!important;
      font-size:13px!important; font-weight:600!important;
    }
    .ib-removed-ph .ib-removed-title { opacity:.92; letter-spacing:.5px; }
    /*× 的占位卡与专注模式占位卡视觉上分开 */
    .ib-dislike-ph .ib-removed-title { color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-dislike-ph { border-color:var(--ib-theme-color, #00a1d6)!important; }
    .ib-removed-undo {
      display:inline-flex!important; align-items:center!important; gap:5px!important;
      padding:4px 12px!important; border:0!important; border-radius:999px!important;
      background:var(--ib-fill-2,rgba(128,128,128,.18))!important;
      color:var(--ib-text-1,#18191c)!important; font-size:12.5px!important;
      font-weight:600!important; cursor:pointer!important; pointer-events:auto!important;
    }
    .ib-removed-undo svg { width:13px!important; height:13px!important;
      fill:none!important; stroke:currentColor!important; stroke-width:2!important;
      stroke-linecap:round!important; stroke-linejoin:round!important; }
    .ib-removed-undo:hover { background:var(--ib-theme-color,#00a1d6)!important; color:#fff!important; }
`;

  const UI_CSS = `
    /* 第二套 token 已消灭：8 个自造变量全部别名到打包层实时 --ib-* token。
       深色由 :root.dark / :host(.dark) 改 --ib-* 驱动，主题色由 themeColor watch 驱动，
       阴影由 disable-shadow 驱动，毛玻璃由 --ib-content-opacity 驱动 —— 不再有独立深色判断。 */
    :host { --pink:var(--ib-theme-color); --pink2:var(--ib-theme-color-60);
      --bg:var(--ib-elevated-alt); --fg:var(--ib-text-1); --sub:var(--ib-text-2);
      --line:var(--ib-border-color); --card:var(--ib-fill-alt); --soft:var(--ib-fill-1);
      --shadow:var(--ib-shadow-4);
      font-family:var(--ib-fonts, -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",sans-serif); }
    * { box-sizing:border-box; -webkit-tap-highlight-color:transparent;
      -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
    .ib-stage input, .ib-stage textarea, .ib-stage select, .ib-code {
      -webkit-user-select:text; user-select:text; }
    @supports selector(:has(*)) {
      .ib-stage :not(:has(*)):not(:empty):not(button):not(input):not(textarea):not(select):not([class*="icon"]):not([class*="btn"]) {
        -webkit-user-select:text; user-select:text; }
    }
    .ib-stage { position:fixed; inset:0; z-index:2147483600; pointer-events:none; color:var(--fg); font-size:14px; }
    .ib-stage button, .ib-stage input, .ib-stage select { font-family:inherit; }
    .ib-stage button { cursor:pointer; }
    .ib-mask { position:fixed; inset:0; z-index:2147483605;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-1, blur(20px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-1, blur(20px) saturate(180%)); pointer-events:auto; }
    .ib-fab { position:fixed; right:18px; bottom:calc(18px + env(safe-area-inset-bottom)); width:56px; height:56px;
      border-radius:20px; border:1px solid var(--ib-border-color); pointer-events:auto; touch-action:none;
      background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; font-size:23px;
      box-shadow:0 12px 34px var(--ib-theme-color-60);
      transition:left .26s cubic-bezier(.2,.9,.3,1.1), top .26s cubic-bezier(.2,.9,.3,1.1), transform .22s cubic-bezier(.2,.9,.3,1.3); }
    .ib-fab.dragging { transition:none; }
    .ib-fab:active { transform:scale(.9) rotate(-12deg); }
    .ib-dock { position:fixed; right:20px; bottom:calc(84px + env(safe-area-inset-bottom)); pointer-events:auto;
      display:flex; flex-direction:column; gap:10px; align-items:flex-end;
      transition:top .26s cubic-bezier(.2,.9,.3,1.1), bottom .26s cubic-bezier(.2,.9,.3,1.1); }
    .ib-dock.at-left { align-items:flex-start; }
    .ib-dock.expand-down { flex-direction:column; }
    .ib-dock .ib-mini { min-width:44px; height:44px; padding:0 10px 0 12px; border-radius:14px; border:1px solid var(--line);
      display:inline-flex; align-items:center; gap:9px; justify-content:space-between;
      background:var(--bg); color:var(--fg); font-size:13px; font-weight:600; backdrop-filter:blur(18px);
      -webkit-backdrop-filter:blur(18px); box-shadow:var(--ib-shadow-2); }
    .ib-dock .ib-mini.on { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; border-color:transparent; }
    .ib-mini-key { font-style:normal; font-size:10.5px; font-weight:700; line-height:1;
      min-width:19px; padding:3px 6px; border-radius:6px; background:var(--soft);
      color:var(--sub); border:1px solid var(--line); text-align:center; white-space:nowrap; }
    .ib-mini-key:empty { display:none; }
    .ib-dock .ib-mini.on .ib-mini-key { background:var(--ib-fill-2); color:#fff; border-color:transparent; }
    .ib-panel { position:fixed; left:50%; top:50%; right:auto; bottom:auto;
      transform:translate(-50%,-50%); z-index:2147483610;
      width:min(760px,calc(100vw - 28px)); height:min(620px,calc(100dvh - 120px)); pointer-events:auto;
      display:flex; flex-direction:column; border-radius:24px; overflow:hidden;
      background:var(--bg); backdrop-filter:blur(28px); -webkit-backdrop-filter:blur(28px);
      border:1px solid var(--line); box-shadow:var(--shadow); }
    .ib-head { display:flex; align-items:center; gap:12px; padding:16px 18px; border-bottom:1px solid var(--line); }
    .ib-logo { width:38px; height:38px; border-radius:13px; flex:0 0 38px; color:#fff; font-weight:800; font-size:20px;
      display:grid; place-items:center; background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); box-shadow:0 6px 18px var(--ib-theme-color-40); }
    .ib-title { font-size:16px; font-weight:750; letter-spacing:.2px; }
    .ib-sub { font-size:11px; color:var(--sub); margin-top:2px; }
    .ib-x { margin-left:auto; width:34px; height:34px; border-radius:11px; border:none; background:var(--soft); color:var(--fg); font-size:15px; }
    .ib-float-body { display:flex; flex:1; min-height:0; }
    .ib-nav { width:132px; flex:0 0 132px; padding:12px 8px; border-right:1px solid var(--line); overflow:auto; }
    .ib-nav button { width:100%; display:flex; align-items:center; gap:8px; padding:10px 10px; margin-bottom:4px;
      border:none; border-radius:12px; background:transparent; color:var(--sub); font-size:12.5px; text-align:left; font-weight:600; }
    .ib-nav button.active { background:linear-gradient(100deg,var(--ib-theme-color-20),var(--ib-theme-color-10)); color:var(--pink); }
    .ib-content { flex:1; padding:18px 20px 26px; overflow:auto; -webkit-overflow-scrolling:touch; }
    .ib-foot { padding:9px 18px; border-top:1px solid var(--line); font-size:10.5px; color:var(--sub); text-align:center; }
    .ib-tabchips { display:flex; flex-wrap:wrap; gap:6px; margin:0 0 14px; }
    .ib-tabchips button { border:1px solid var(--line); border-radius:999px; padding:6px 11px; font-size:11px;
      font-weight:600; background:var(--card); color:var(--sub); cursor:pointer; font-family:inherit; }
    .ib-tabchips button.on { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); color:#fff; border-color:transparent; }
    .ib-grouptitle { margin:18px 2px 8px; font-size:11px; font-weight:800; letter-spacing:.6px; color:var(--pink);
      text-transform:uppercase; display:flex; align-items:center; gap:8px; }
    .ib-grouptitle::after { content:''; flex:1; height:1px; background:var(--line); }
    .ib-details { margin-bottom:10px; border:1px solid var(--line); border-radius:14px; background:var(--card); overflow:hidden; }
    .ib-details > summary { padding:12px 14px; font-size:12.5px; font-weight:700; cursor:pointer;
      list-style:none; display:flex; align-items:center; gap:8px; }
    .ib-details > summary::-webkit-details-marker { display:none; }
    .ib-details > summary::before { content:'▸'; color:var(--pink); transition:transform .2s; }
    .ib-details[open] > summary::before { transform:rotate(90deg); }
    .ib-details > .ib-float-card { margin:0; border:0; border-top:1px solid var(--line); border-radius:0; background:transparent; }
    .ib-log .ib-float-card > p { font-size:11px; }
    .ib-log .ib-float-card > h3 { font-size:12.5px; }
    .ib-nav .sep { height:1px; background:var(--line); margin:8px 6px; }
    .ib-hint { margin:9px 2px 0; font-size:10.8px; line-height:1.6; color:var(--sub); }
    .ib-hint b { color:var(--fg); font-weight:650; }
    .ib-hint code { font-family:ui-monospace,Menlo,monospace; font-size:10px; padding:1px 4px;
      border-radius:5px; background:var(--soft); color:var(--fg); }
    /* 打赏二维码样式已删除：IB_ASSETS 无 qr 键，全脚本无渲染点（死代码）。 */
    .ib-h1 { font-size:19px; font-weight:780; margin:0 0 4px; }
    .ib-lead { color:var(--sub); font-size:12.5px; line-height:1.65; margin:0 0 16px; }
    .ib-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); gap:10px; margin-bottom:16px; }
    .ib-tile { padding:13px; border-radius:16px; border:1px solid var(--line); background:var(--card); }
    .ib-tile b { display:block; font-size:12.5px; margin-bottom:5px; }
    .ib-tile small { color:var(--sub); font-size:11px; line-height:1.5; display:block; }
    .ib-tile .dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--ib-success-color); margin-right:6px; }
    .ib-tile .dot.off { background:var(--ib-warning-color); }
    .ib-float-card { padding:14px 16px; border-radius:17px; border:1px solid var(--line); background:var(--card); margin-bottom:12px; }
    .ib-float-card > h3 { margin:0 0 4px; font-size:13.5px; font-weight:720; }
    .ib-float-card > p { margin:0 0 12px; font-size:11.5px; color:var(--sub); line-height:1.6; }
    .ib-float-row { display:flex; align-items:center; gap:12px; padding:9px 0; border-top:1px solid var(--line); }
    .ib-float-row:first-of-type { border-top:none; }
    .ib-row-t { flex:1; min-width:0; }
    .ib-row-t b { display:block; font-size:12.5px; font-weight:640; }
    .ib-row-t small { display:block; color:var(--sub); font-size:10.8px; line-height:1.5; margin-top:2px; }
    .ib-switch { position:relative; width:44px; height:26px; flex:0 0 44px; }
    .ib-switch input { opacity:0; width:100%; height:100%; margin:0; position:absolute; z-index:2; }
    .ib-switch span { position:absolute; inset:0; border-radius:20px; background:var(--soft); border:1px solid var(--line); transition:.2s; }
    .ib-switch span::after { content:''; position:absolute; left:3px; top:3px; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:var(--ib-shadow-2); transition:.2s; }
    .ib-switch input:checked + span { background:linear-gradient(145deg,var(--pink),var(--ib-theme-color-80)); border-color:transparent; }
    .ib-switch input:checked + span::after { transform:translateX(18px); }
    .ib-float-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:9px 14px; min-height:36px;
      border-radius:var(--ib-radius-half, 8px);
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:12px; font-weight:650; }
    .ib-float-btn.primary { background:var(--ib-theme-color, #00a1d6); color:var(--ib-text-auto, #fff);
      border-color:transparent; box-shadow:var(--ib-shadow-2, 0 6px 18px rgba(0,0,0,.18)); }
    .ib-float-btn.ghost { background:transparent; border-color:var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-float-btn.sm { padding:6px 10px; min-height:30px; font-size:11px; border-radius:10px; }
    .ib-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; }
    .ib-float-input, .ib-select { padding:8px 11px; border-radius:var(--ib-radius-half, 8px);
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:12px; outline:none; min-height:36px; }
    .ib-float-input:focus { border-color:var(--ib-theme-color, #00a1d6); }
    .ib-chips { display:flex; flex-wrap:wrap; gap:7px; margin-top:8px; }
    .ib-chip { padding:6px 11px; border-radius:999px;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-2, #71757f); font-size:11.5px; font-weight:600; }
    .ib-chip.on { background:var(--ib-theme-color, #00a1d6); color:var(--ib-text-auto, #fff); border-color:transparent; }
    .ib-chip.cur { outline:2px solid var(--ib-theme-color, #00a1d6); outline-offset:2px;
      color:var(--ib-theme-color, #00a1d6); }
    .ib-float-kbd { display:inline-block; min-width:24px; padding:3px 7px; border-radius:7px;
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      color:var(--ib-text-1, #1b1c20);
      font-size:11px; font-weight:700; text-align:center; font-family:ui-monospace,Menlo,monospace; }
    .ib-kt { width:100%; border-collapse:collapse; font-size:12px; }
    .ib-kt td { padding:8px 4px; border-bottom:1px solid var(--line); }
    .ib-kt td:last-child { text-align:right; }
    .ib-note { padding:11px 13px; border-radius:13px; background:var(--ib-warning-color-20); border:1px solid var(--ib-warning-color-30);
      color:var(--fg); font-size:11.5px; line-height:1.65; margin:10px 0; }
    .ib-note.pink { background:var(--ib-theme-color-10); border-color:var(--ib-theme-color-30); }
    .ib-float-toast { position:fixed; left:50%; bottom:calc(96px + env(safe-area-inset-bottom)); z-index:2147483620;
      transform:translateX(-50%) translateY(10px);
      max-width:min(460px,86vw); padding:11px 17px; border-radius:14px; pointer-events:none; opacity:0;
      background:var(--ib-elevated); color:var(--ib-text-1);
       backdrop-filter:var(--ib-filter-glass-1); -webkit-backdrop-filter:var(--ib-filter-glass-1); font-size:12.5px; line-height:1.5; text-align:center;
      box-shadow:var(--ib-shadow-4); transition:.24s; }
    .ib-float-toast.show { opacity:1; transform:translateX(-50%) translateY(0); }
    .ib-touch-hud { position:fixed; top:max(11%, min(calc(var(--ib-dm-keep, 25%) + 12px), 78%));
      z-index:2147483622; min-width:172px; max-width:250px;
      padding:9px 13px 10px; border-radius:13px; pointer-events:none;
      opacity:0; color:#fff; background:var(--ib-fill-alt);
      border:1px solid var(--ib-border-color); box-shadow:var(--ib-shadow-4);
      transition:opacity .16s, transform .16s; }
    .ib-touch-hud.left { left:14px; transform:translateY(-8px); }
    .ib-touch-hud.right { right:14px; transform:translateY(-8px); }
    .ib-touch-hud.center { left:50%; margin-left:-96px; transform:translateY(-8px); }
    .ib-touch-hud.on { opacity:1; transform:translateY(0); }
    .ib-touch-hud.center.on { transform:translateY(0); }
    .ib-th-main { font-size:14px; font-weight:800; letter-spacing:.3px; line-height:1.3; }
    .ib-th-sub { font-size:10px; opacity:.80; margin-top:3px; line-height:1.45; }
    .ib-th-bar { height:4px; margin-top:8px; border-radius:99px;
      background:var(--ib-fill-2); overflow:hidden; }
    .ib-th-bar > i { display:block; height:100%; width:0%; border-radius:99px;
      background:linear-gradient(90deg,var(--ib-theme-color),var(--ib-theme-color-60)); transition:width .12s linear; }
  .ib-tv-level { position:fixed; z-index:2147483622; pointer-events:none;
      display:none; flex-direction:column; align-items:center; gap:9px;
      width:56px; padding:14px 10px 12px; opacity:1; transition:opacity .18s;
      color:var(--ib-text-1,#fff);
      background:var(--ib-fill-alt,rgba(28,30,40,.72));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16));
      border-radius:calc(var(--ib-radius,12px) + 8px);
      -webkit-backdrop-filter:var(--ib-filter-glass-2,blur(30px) saturate(180%));
      backdrop-filter:var(--ib-filter-glass-2,blur(30px) saturate(180%));
      box-shadow:var(--ib-shadow-4), var(--ib-shadow-edge-glow-1); }
    .ib-tv-level.on { display:flex; }
    .ib-tv-emo { width:18px; height:18px; display:block; font-size:0;
      background-color:var(--ib-text-1,#fff);
      -webkit-mask-repeat:no-repeat; mask-repeat:no-repeat;
      -webkit-mask-position:center; mask-position:center;
      -webkit-mask-size:contain; mask-size:contain; }
    .ib-tv-ico-bright { -webkit-mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIvPjxwYXRoIGQ9Ik0xMiAydjJNMTIgMjB2Mk00LjkgNC45bDEuNCAxLjRNMTcuNyAxNy43bDEuNCAxLjRNMiAxMmgyTTIwIDEyaDJNNC45IDE5LjFsMS40LTEuNE0xNy43IDYuM2wxLjQtMS40Ii8+PC9zdmc+'); mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNCIvPjxwYXRoIGQ9Ik0xMiAydjJNMTIgMjB2Mk00LjkgNC45bDEuNCAxLjRNMTcuNyAxNy43bDEuNCAxLjRNMiAxMmgyTTIwIDEyaDJNNC45IDE5LjFsMS40LTEuNE0xNy43IDYuM2wxLjQtMS40Ii8+PC9zdmc+'); }
    .ib-tv-ico-vol { -webkit-mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTExIDVMNiA5SDN2NmgzbDUgNHoiLz48cGF0aCBkPSJNMTUuNSA4LjVhNSA1IDAgMCAxIDAgN00xOC41IDUuNWE5IDkgMCAwIDEgMCAxMyIvPjwvc3ZnPg=='); mask-image:url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTExIDVMNiA5SDN2NmgzbDUgNHoiLz48cGF0aCBkPSJNMTUuNSA4LjVhNSA1IDAgMCAxIDAgN00xOC41IDUuNWE5IDkgMCAwIDEgMCAxMyIvPjwvc3ZnPg=='); }
    .ib-tv-track { width:10px; height:156px; border-radius:999px;
      background:var(--ib-fill,rgba(255,255,255,.14)); overflow:hidden;
      display:flex; align-items:flex-end;
      box-shadow:var(--ib-shadow-1);
      border:1px solid var(--ib-border-color,rgba(255,255,255,.10)); }
    .ib-tv-track > i { display:block; width:100%; height:0%; border-radius:999px;
      background:var(--ib-theme-color,#00a1d6);
      background:linear-gradient(180deg, var(--ib-theme-color,#00a1d6), color-mix(in srgb, var(--ib-theme-color,#00a1d6) 62%, #fff));
      box-shadow:0 0 12px color-mix(in srgb, var(--ib-theme-color,#00a1d6) 55%, transparent);
      transition:none; }
    .ib-tv-pct { font-size:11px; font-weight:700; letter-spacing:.2px;
      font-variant-numeric:tabular-nums; color:var(--ib-text-1,#fff);
      padding:3px 7px; border-radius:999px; min-width:38px; text-align:center;
      background:var(--ib-fill,rgba(255,255,255,.12));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.10)); }
    .ib-tv-rate { position:fixed; z-index:2147483622; pointer-events:none;
      display:none; color:var(--ib-text-1,#fff); font-size:15px; font-weight:700;
      letter-spacing:.4px; padding:7px 14px; white-space:nowrap;
      border-radius:999px; background:var(--ib-fill-alt,rgba(28,30,40,.72));
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16));
      -webkit-backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%));
      backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%));
      box-shadow:var(--ib-shadow-4); }
    .ib-tv-rate.on { display:block; }
    /* 倍速/亮度/音量提示胶囊同步换肤 */
    .ib-touch-hud { padding:10px 14px !important; border-radius:calc(var(--ib-radius,12px) + 4px) !important;
      color:var(--ib-text-1,#fff) !important;
      background:var(--ib-fill-alt,rgba(28,30,40,.72)) !important;
      border:1px solid var(--ib-border-color,rgba(255,255,255,.16)) !important;
      -webkit-backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%)) !important;
      backdrop-filter:var(--ib-filter-glass-1,blur(20px) saturate(180%)) !important;
      box-shadow:var(--ib-shadow-4) !important; }
    .ib-th-bar { border-radius:999px !important; overflow:hidden;
      background:var(--ib-fill,rgba(255,255,255,.14)) !important; }
    .ib-th-bar > i { border-radius:999px !important;
      background:linear-gradient(90deg,var(--ib-theme-color,#00a1d6),color-mix(in srgb,var(--ib-theme-color,#00a1d6) 60%,#fff)) !important; }
    /* 锁定徽标：右侧偏下，避开搜索框与专注条；可点按解除 */
    .ib-rate-lock { position:fixed; right:14px; top:38%; z-index:2147483623;
      pointer-events:auto; padding:8px 13px; border-radius:999px; cursor:pointer;
      font-size:12px; font-weight:700; color:#fff; border:1px solid var(--ib-border-color);
      background:linear-gradient(135deg,var(--ib-theme-color),var(--ib-theme-color-60)); box-shadow:var(--ib-shadow-3); }
    .ib-rate-lock:active { transform:scale(.96); }
    /* 默认左下角，彻底避开顶部 B 站搜索框；可拖动，位置持久化 */
    .ib-filterbar { position:fixed; left:14px; bottom:calc(14px + env(safe-area-inset-bottom));
      pointer-events:auto; display:flex; align-items:center; gap:8px; padding:7px 9px 7px 7px; border-radius:14px;
      background:var(--bg); border:1px solid var(--line); backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
      box-shadow:var(--ib-shadow-3); font-size:11.5px; z-index:4; white-space:nowrap; touch-action:none;
      max-width:calc(100vw - 28px); transition:box-shadow .18s; }
    .ib-filterbar.dragging { box-shadow:var(--ib-shadow-4); cursor:grabbing; opacity:.94; }
    .ib-bar-handle { width:20px; height:28px; flex:0 0 20px; border-radius:8px; cursor:grab;
      background:repeating-linear-gradient(90deg,var(--sub) 0 2px,transparent 2px 5px); opacity:.45; }
    .ib-filterbar.dragging .ib-bar-handle { opacity:.8; }
    .ib-filterbar button { border:none; background:var(--soft); color:var(--fg); border-radius:9px; padding:5px 9px; font-size:11px; font-weight:650; }
    .ib-filterbar button.hi { background:var(--pink); color:#fff; }
    .ib-filterbar.min { width:44px; height:44px; padding:0; border-radius:14px; justify-content:center; }
    .ib-filterbar.min > *:not(.ib-bar-restore) { display:none; }
    .ib-bar-restore { width:100%; height:100%; border:none; background:transparent; color:var(--pink); font-size:20px; }
    /* 焦点在输入框时的提示，解释「为什么按键变成打字」 */
    .ib-kbdstate { position:fixed; left:50%; bottom:calc(96px + env(safe-area-inset-bottom)); transform:translateX(-50%);
      pointer-events:none; padding:7px 13px; border-radius:999px; font-size:11px; font-weight:650; z-index:2147483620;
      background:var(--ib-elevated); color:var(--ib-text-1); box-shadow:var(--ib-shadow-3); }
    .ib-overlay { position:fixed; inset:0;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      pointer-events:auto; display:grid; place-items:center; z-index:6; padding:20px; }
    .ib-searchbox { width:min(620px,100%); padding:22px;
      border-radius:var(--ib-radius, 12px);
      background:var(--ib-elevated, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      box-shadow:var(--ib-shadow-4, 0 22px 60px rgba(0,0,0,.28)), var(--ib-shadow-edge-glow-2, none);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      color:var(--ib-text-1, #1b1c20); }
    .ib-searchbox h3 { margin:0 0 4px; font-size:16px; color:var(--ib-text-1, #1b1c20);
      display:flex; align-items:center; gap:8px; }
    .ib-searchbox h3 svg { width:18px; height:18px; flex:0 0 18px;
      color:var(--ib-theme-color, #00a1d6); }
    .ib-searchbox p { margin:0 0 16px; font-size:11.5px; color:var(--ib-text-3, #71757f); }
    .ib-search-input { width:100%; padding:15px 17px; font-size:19px; border-radius:15px; border:2px solid var(--line);
      background:var(--card); color:var(--fg); outline:none; }
    .ib-search-input:focus { border-color:var(--pink); box-shadow:0 0 0 4px var(--ib-theme-color-20); }
    .ib-float-search.ib-overlay { align-items:flex-start; padding:clamp(56px,9dvh,110px) 16px 20px;
      background:color-mix(in srgb, var(--ib-bg, #fff) 52%, transparent);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%)); }
    .ib-fs { width:min(780px,100%); max-height:min(76dvh,760px); display:flex; flex-direction:column;
      border-radius:var(--ib-radius, 12px); overflow:hidden; pointer-events:auto;
      color:var(--ib-text-1, #e3e5e7);
      background:var(--ib-elevated, rgba(128,128,128,.12));
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      box-shadow:var(--ib-shadow-4, 0 22px 60px rgba(0,0,0,.28)), var(--ib-shadow-edge-glow-2, none);
      backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      -webkit-backdrop-filter:var(--ib-filter-glass-2, blur(30px) saturate(180%));
      font-size:var(--ib-base-font-size, 14.8px); }
    .ib-fs-top { display:flex; gap:10px; padding:16px 16px 12px; align-items:center; flex:0 0 auto; }
    .ib-fs-inwrap { flex:1; min-width:0; display:flex; align-items:center; gap:9px; height:44px;
      padding:0 14px; border-radius:var(--ib-radius-half, 8px); background:var(--ib-fill-1, rgba(128,128,128,.12)); border:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-inwrap:focus-within { border-color:var(--ib-theme-color, #00aeec); background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    /* 放大镜用纯 CSS 画，不再用 emoji */
    .ib-fs-ic { color:var(--ib-text-3, #9aa0aa); flex:0 0 auto;
      width:15px; height:15px; margin-right:8px; position:relative; display:inline-block; }
    .ib-fs-ic::before { content:''; position:absolute; left:1px; top:1px;
      width:10px; height:10px; border:1.8px solid currentColor; border-radius:50%; }
    .ib-fs-ic::after { content:''; position:absolute; left:11px; top:11px;
      width:5px; height:1.8px; background:currentColor; transform:rotate(45deg); }
    .ib-fs-input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:var(--ib-text-1, #e3e5e7);
      font-size:16px; font-family:inherit; -webkit-appearance:none; }
    .ib-fs-input::placeholder { color:var(--ib-text-3, #8b8f98); }
    .ib-fs-clear { border:0; background:transparent; color:var(--ib-text-3, #9aa0aa); font-size:17px; cursor:pointer;
      padding:2px 4px; display:none; }
    .ib-fs-clear.show { display:block; }
    .ib-fs-go { height:44px; min-width:76px; padding:0 20px; border:0; border-radius:var(--ib-radius-half, 8px); cursor:pointer;
      background:var(--ib-theme-color, #00aeec); color:var(--ib-text-auto, #fff); font-size:15px; font-weight:600; font-family:inherit; flex:0 0 auto; }
    .ib-fs-go:active { background:var(--ib-theme-color-80, #009dd4); }
    .ib-fs-sub { padding:0 16px 10px; font-size:11.5px; color:var(--ib-text-3, #8b8f98); flex:0 0 auto; }
    .ib-fs-sub b { color:var(--ib-theme-color, #00aeec); font-weight:600; }
    .ib-fs-body { flex:1; min-height:0; overflow:auto; -webkit-overflow-scrolling:touch; padding:0 12px 14px; }
    .ib-fs-tabs { display:flex; gap:2px; overflow-x:auto; border-bottom:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      margin:0 -12px 10px; padding:0 12px; flex:0 0 auto; scrollbar-width:none; }
    .ib-fs-tabs::-webkit-scrollbar { display:none; }
    .ib-fs-tab { position:relative; white-space:nowrap; border:0; background:transparent; color:var(--ib-text-2, #a2a6ae);
      font-size:14px; font-family:inherit; padding:11px 13px 12px; cursor:pointer; }
    .ib-fs-tab:hover { color:var(--ib-text-1, #e3e5e7); }
    .ib-fs-tab.on { color:var(--ib-theme-color, #00aeec); font-weight:650; }
    .ib-fs-tab.on::after { content:''; position:absolute; left:13px; right:13px; bottom:0; height:3px;
      border-radius:3px 3px 0 0; background:var(--ib-theme-color, #00aeec); }
    .ib-fs-tab i { font-style:normal; font-size:10.5px; margin-left:4px; color:var(--ib-text-4, #7c818b); }
    .ib-fs-sec { margin:6px 4px 9px; font-size:12px; color:var(--ib-text-2, #a2a6ae); display:flex; justify-content:space-between; align-items:center; }
    .ib-fs-sec button { border:0; background:transparent; color:var(--ib-text-3, #8b8f98); font-size:11px; cursor:pointer; font-family:inherit; }
    .ib-fs-chips { display:flex; flex-wrap:wrap; gap:8px; margin:0 4px 14px; }
    .ib-fs-chip { border:0; border-radius:6px; background:var(--ib-fill-1, rgba(128,128,128,.12)); color:var(--ib-text-1, #c9ccd2); padding:7px 12px;
      font-size:13px; cursor:pointer; font-family:inherit; max-width:100%; overflow:hidden;
      text-overflow:ellipsis; white-space:nowrap; }
    .ib-fs-chip:active { background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-chip.hot b { color:var(--ib-error-color); font-weight:700; margin-right:6px; font-size:11px; }
    /* 实时联想词条：紧贴输入框下方，和原生下拉同一观感 */
    .ib-fs-sort { display:flex; align-items:center; gap:6px; padding:2px 4px 12px; flex-wrap:wrap; }
    .ib-fs-sort button { border:0; background:var(--ib-fill-1, rgba(128,128,128,.12)); color:var(--ib-text-2, #a9abb6); font-size:12px; padding:6px 12px;
      border-radius:6px; cursor:pointer; font-family:inherit; }
    .ib-fs-sort button.on { background:color-mix(in srgb, var(--ib-theme-color, #00aeec) 16%, transparent); color:var(--ib-theme-color, #00aeec); font-weight:700; }
    .ib-fs-more { margin-left:auto; color:var(--ib-text-3, #8b8d98); font-size:12px; }
    .ib-fs-head { display:flex; align-items:baseline; gap:10px; margin:8px 4px 10px; }
    .ib-fs-head b { font-size:14px; color:var(--ib-text-1, #e3e5e7); }
    .ib-fs-head span { font-size:11.5px; color:var(--ib-text-3, #8b8d98); }
    .ib-fs-pgrid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:0 4px 8px; }
    .ib-fs-pcard { display:flex; gap:10px; background:var(--ib-fill-1, rgba(128,128,128,.12)); border-radius:10px; padding:8px; cursor:pointer; min-width:0; }
    .ib-fs-pcard > img, .ib-fs-pcard > .ph { width:86px; height:116px; object-fit:cover; border-radius:7px; flex:0 0 86px; background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-pcard .tx { display:flex; flex-direction:column; gap:4px; min-width:0; flex:1; }
    .ib-fs-pcard .tx b { font-size:13px; line-height:1.35; color:var(--ib-text-1, #e3e5e7); display:-webkit-box; -webkit-line-clamp:2;
      -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-pcard .tx small { font-size:11px; color:var(--ib-text-3, #9496a0); line-height:1.4; display:-webkit-box; -webkit-line-clamp:3;
      -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-pcard .tag { background:var(--ib-theme-color-20); color:var(--ib-theme-color); border-radius:4px; padding:1px 5px; font-size:10.5px; margin-right:4px; }
    .ib-fs-score { color:var(--ib-warning-color); font-size:12px; font-weight:700; }
    .ib-fs-watch { align-self:flex-start; background:var(--ib-theme-color, #00aeec); color:var(--ib-text-auto, #fff); font-size:11px; padding:4px 10px; border-radius:5px; }
    .ib-fs-seeall { text-align:center; color:var(--ib-theme-color, #00aeec); font-size:12px; padding:9px; margin:0 4px 14px;
      background:var(--ib-fill-1, rgba(128,128,128,.12)); border-radius:8px; cursor:pointer; }
    .ib-fs-vgrid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin:0 4px 14px; }
    .ib-fs-vcard { cursor:pointer; min-width:0; }
    .ib-fs-vthumb { position:relative; width:100%; aspect-ratio:16/10; border-radius:7px; overflow:hidden; background:var(--ib-fill-2, rgba(128,128,128,.18)); }
    .ib-fs-vthumb img { width:100%; height:100%; object-fit:cover; }
    .ib-fs-dur { position:absolute; right:5px; bottom:5px; background:var(--ib-fill-1); color:#fff;
      font-size:10px; padding:1px 5px; border-radius:3px; }
    .ib-fs-vcard b { display:block; font-size:12px; line-height:1.35; color:var(--ib-text-1, #e3e5e7); margin-top:6px;
      display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
    .ib-fs-vcard small { display:block; font-size:10.5px; color:var(--ib-text-3, #9496a0); margin-top:3px;
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ib-fs-sug { margin:0 4px 12px; border-radius:10px; background:var(--ib-fill-1, rgba(128,128,128,.12)); overflow:hidden;
      border:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-sugrow { display:flex; align-items:center; gap:10px; padding:10px 13px; cursor:pointer;
      font-size:14px; color:var(--ib-text-1, #d6d8dd); border-bottom:1px solid var(--ib-border-color, rgba(128,128,128,.18)); }
    .ib-fs-sugrow:last-child { border-bottom:0; }
    .ib-fs-sugrow:hover, .ib-fs-sugrow.on { background:var(--ib-fill-2, rgba(128,128,128,.18)); color:var(--ib-text-1, #fff); }
    .ib-fs-sugrow em { color:var(--ib-theme-color, #00aeec); font-style:normal; }
    .ib-fs-sugrow span { margin-left:auto; color:var(--ib-text-4, #7c818b); font-size:11px; }
    .ib-fs-hint { padding:10px 13px; font-size:11px; color:var(--ib-text-3, #8b8f98); }
    .ib-fs-res { display:flex; gap:11px; align-items:flex-start; padding:9px 7px; border-radius:10px; cursor:pointer; }
    .ib-fs-res:hover { background:var(--ib-fill-1, rgba(128,128,128,.12)); }
    .ib-fs-res img { width:120px; height:70px; object-fit:cover; border-radius:7px; background:var(--ib-fill-2);
      flex:0 0 120px; }
    .ib-fs-res .ph { width:120px; height:70px; border-radius:7px; background:var(--ib-fill-2); flex:0 0 120px; }
    .ib-fs-res .tx { min-width:0; flex:1; padding-top:2px; }
    .ib-fs-res b { display:block; font-size:14px; line-height:1.45; margin-bottom:6px; color:var(--ib-text-1, #e3e5e7);
      font-weight:600; overflow:hidden; text-overflow:ellipsis; display:-webkit-box;
      -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .ib-fs-res small { font-size:11.5px; color:var(--ib-text-3, #9297a0); display:block; line-height:1.6; }
    .ib-fs-res .tag { display:inline-block; font-size:10px; color:var(--ib-theme-color, #00aeec); border:1px solid color-mix(in srgb, var(--ib-theme-color, #00aeec) 50%, transparent);
      border-radius:4px; padding:0 5px; margin-right:6px; vertical-align:1px; }
    .ib-fs-busy, .ib-fs-empty { padding:22px 8px; text-align:center; font-size:12.5px; color:var(--ib-text-3, #9297a0); line-height:1.8; }
    .ib-fs-foot { flex:0 0 auto; padding:9px 16px; border-top:1px solid var(--ib-border-color, rgba(128,128,128,.18));
      font-size:11px; color:var(--ib-text-4, #7c818b); display:flex; justify-content:space-between; gap:10px; }
    .ib-fs-foot b { color:var(--ib-text-2, #a2a6ae); font-weight:600; }
    .ib-preview img { max-width:100%; max-height:64dvh; border-radius:var(--ib-radius, 12px);
      display:block; margin:0 auto 14px; background:var(--ib-fill-2, #000); }
    .ib-code { display:block; padding:10px 12px; border-radius:var(--ib-radius-half, 8px);
      background:var(--ib-fill-1, rgba(128,128,128,.12));
      color:var(--ib-text-1, #1b1c20); font-size:10.8px;
      font-family:ui-monospace,Menlo,monospace; word-break:break-all; line-height:1.6; margin:8px 0; }
    .ib-hero { padding:18px; border-radius:var(--ib-radius, 12px); margin-bottom:16px;
      color:var(--ib-text-auto, #fff);
      background:linear-gradient(125deg, var(--ib-theme-color, #00a1d6) 0%,
        color-mix(in srgb, var(--ib-theme-color, #00a1d6) 55%, var(--ib-theme-color-30)) 100%);
      box-shadow:var(--ib-shadow-3, 0 14px 38px rgba(0,0,0,.2)); }
    .ib-hero h2 { margin:0 0 6px; font-size:20px; font-weight:800; letter-spacing:.3px; }
    .ib-hero p { margin:0; font-size:12px; line-height:1.6; opacity:.94; }
    .ib-tags { display:flex; gap:6px; flex-wrap:wrap; margin-top:12px; }
    .ib-tags span { padding:4px 9px; border-radius:999px;
      background:var(--ib-fill-2, rgba(255,255,255,.22)); font-size:10.5px; font-weight:650; }
    [hidden] { display:none!important; }
    @media (max-width:560px) { .ib-nav { width:56px; flex-basis:56px; } .ib-nav button { justify-content:center; font-size:0; }
      .ib-nav button::first-letter { font-size:16px; } .ib-content { padding:14px; } }
  `;

  const Bus = {
    handlers: new Map(),
    register(id, fn) { this.handlers.set(id, fn); CORE.modules.set(id, true); },
    exec(id, payload) {
      LOG('Cmd', id + (payload !== undefined ? ' ' + payload : ''));
      const h = this.handlers.get(id);
      if (!h) { toast('未注册命令：' + id); return; }
      try { return h(payload); }
      catch (e) { LOG('Error', id + ' → ' + e.message); toast('执行失败：' + e.message); }
    }
  };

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

} catch (e) {
  try { console.error("[Ibili] Ibili 初始化失败", e); } catch (_) {}
}
