(function (G) {
  'use strict';
  var B = Object.freeze({
    addEventListener: 702, removeEventListener: 228, once: 48, signalOptions: 80,
    signalRegistrations: 62, abort: 50, vueTeardown: 77,
    setInterval: 32, clearInterval: 27, setTimeout: 421, clearTimeout: 305,
    mutationObserver: 66, disconnect: 109, windowDocListeners: 297
  });
  var live = { attachBound: 0, attachSkipped: 0 };
  G.__IB_RT_STATS__ = {
    baseline: B,
    live: live,
    bump: function (k) { try { live[k] = (live[k] || 0) + 1; } catch (e) { /* 诊断计数失败不影响业务 */ } },
    snapshot: function () {
      return {
        schema: 1, version: '4.3.8.0', baseline: B,
        live: { attachBound: live.attachBound, attachSkipped: live.attachSkipped },
        guardedPolls: 14, unguardedPolls: 0,
        hidden: (typeof document !== 'undefined' && !!document.hidden),
        env: (function () {
          try {
            var w = (typeof window !== 'undefined') ? window : G;
            return {
              carrier: (function () {
                try { if (typeof GM_info !== 'undefined' && GM_info && GM_info.scriptHandler) return 'userscript'; } catch (e) {}
                try { if (w.chrome && w.chrome.runtime && w.chrome.runtime.id) return 'extension'; } catch (e) {}
                return 'unknown';
              })(),
              top: (function () { try { return w.top === w; } catch (e) { return false; } })(),
              input: (function () {
                var t = 0, fine = false;
                try { t = (w.navigator && w.navigator.maxTouchPoints) || 0; } catch (e) {}
                try { fine = !!(w.matchMedia && w.matchMedia('(hover:hover) and (pointer:fine)').matches); } catch (e) {}
                return { maxTouchPoints: t, fine: fine, hybrid: t > 0 && fine };
              })(),
              viewport: (function () { try { return { w: w.innerWidth, h: w.innerHeight, dpr: w.devicePixelRatio || 1 }; } catch (e) { return null; } })(),
              reducedMotion: (function () { try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })(),
              visibility: (function () { try { return (w.document && w.document.visibilityState) || ''; } catch (e) { return ''; } })()
            };
          } catch (e) { return null; }
        })(),
        ts: Date.now()
      };
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
/* ── Ibili 11 语统一语言包（r4） ───────────────────────────────
   唯一真值源：assets/locales/<id>.json（11 个，与脚本同一 commit 成对发布）。
   脚本内只常驻 zh-CN / en；其余 9 语按当前界面语言按需拉取并缓存（仅 GM storage）。

   r4 修订（逐条回应评审）：
   ① 网络主通道改 GM_xmlhttpRequest —— @connect 对它生效、不受页面 CSP connect-src
      与跨域响应头约束；原生 fetch 只在 GM 不可用 / GM 请求失败时作次选。
      顺序：内存 → GM 缓存 → GM_xhr → fetch 降级。
   ② 不再单点硬编码 ROOT：主 tag 根 → @preview 分支根 → GitHub contents API 根，
      逐根故障转移；脚本升级但 tag 漏发时 @preview 仍能取到同 commit 的语言包。
      去掉 force-cache（改 no-store），失败 / 404 响应不写缓存，且校验 id+schema。
   ③ 缓存键只含 schema 版本 'ib.i18n.v1.'，不再带脚本版本号；失效靠包内 assetsTag
      与缓存 wrapper 的 tag 字段比对。只写 GM storage，不再双写 localStorage
      （大语种曾可能撞 5MB 配额）。另留一份 last-success 跨版本保留。
   ④ 全根失败时沿用 last-success 包并标记 stale，不直接闪回英文；
      暴露 W.__IB_I18N_RELOAD__(lang) 供设置页 / 控制台手动回源重试（跳过读缓存）。
      settings stay local 不变：只拉公开静态语言包，无任何用户数据上报。        */
