// ==UserScript==
// @name         Ibili
// @name:zh-CN   Ibili
// @name:zh-TW   Ibili
// @name:en      Ibili
// @name:zh-HK   Ibili
// @name:ja       Ibili
// @name:ko       Ibili
// @name:es       Ibili
// @name:th       Ibili
// @name:vi       Ibili
// @name:id       Ibili
// @name:ru       Ibili
// @namespace    https://ibili.app/
// @author       Xi/ElioXBlaze
// @homepageURL  https://github.com/ElioXBlaze/Ibili
// @supportURL   https://github.com/ElioXBlaze/Ibili/issues
// @license      GPL-3.0-or-later
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIiB2aWV3Qm94PSIwIDAgODAwIDgwMCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJpYiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwIiB5MT0iMCIgeDI9IjgwMCIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwQUVFQyIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM3QjYxRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGQjcyOTkiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjgwMCIgZmlsbD0iI2ZmZiIvPjxwYXRoIGZpbGw9InVybCgjaWIpIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik02NDkgMzI2IDYzOSAzMjYgNjI5IDMzMCA2MjAgMzM5IDYxNyAzNDUgNjE1IDM1OSA2MTEgNTEwIDYxNyA1MjIgNjI0IDUyOCA2MzIgNTMxIDY0NSA1MzEgNjU1IDUyNiA2NjMgNTE3IDY2NiA1MTAgNjY3IDUwMiA2NzEgMzQ5IDY2NiAzMzcgNjU5IDMzMFogTTQ4MiAzMjUgNDcyIDMyNiA0NjIgMzMxIDQ1NCAzNDEgNDUxIDM1MCA0NDUgNTA4IDQ1MCA1MjAgNDU5IDUyOCA0NjcgNTMxIDQ4MSA1MzAgNDkxIDUyNCA0OTkgNTEyIDUwMSA1MDAgNTA2IDM1MCA1MDEgMzM3IDQ5MSAzMjhaIE00NzQgMjQwIDQ2MyAyNDUgNDUzIDI1NSA0NDggMjY1IDQ0NyAyODAgNDUxIDI5MiA0NTkgMzAyIDQ3MSAzMDggNDg1IDMwOSA0OTcgMzA0IDUwNyAyOTUgNTEzIDI4MSA1MTMgMjY3IDUwOSAyNTYgNTAwIDI0NiA0ODggMjQwWiBNNjQxIDIzOSA2MjggMjQ0IDYxNyAyNTUgNjEyIDI2NSA2MTEgMjgwIDYxNiAyOTQgNjIzIDMwMiA2MzQgMzA4IDY1MCAzMDkgNjYzIDMwMyA2NzIgMjk0IDY3NiAyODYgNjc4IDI3MiA2NzMgMjU2IDY2MyAyNDUgNjUzIDI0MFogTTU1OCAyMzEgNTQ5IDIzNSA1NDEgMjQzIDUzNiAyNTQgNTI3IDQ5NiA1MzIgNTEzIDU0MyA1MjUgNTU3IDUzMSA1NzAgNTMxIDU4NiA1MjQgNTkyIDUxOCA1OTYgNTA5IDU5NSA0OTYgNTg1IDQ4OSA1ODIgNDgyIDU5MSAyNTcgNTg5IDI0OSA1ODIgMjM4IDU3NSAyMzMgNTY5IDIzMVogTTE5MSAyMzEgMTgwIDIzMSAxNjcgMjM3IDE1OCAyNDcgMTU0IDI1OCAxNDIgNDg1IDE0MiA1MDggMTQ3IDUxOSAxNTQgNTI2IDE1OSA1MjkgMTcyIDUzMiAxNzkgNTMxIDE5MCA1MjYgMTk5IDUxNiAyMDMgNTAzIDIxMiAzMjEgMjEwIDMxNSAyMDEgMzAxIDIwMCAyODcgMjA3IDI3MyAyMTYgMjY2IDIxNiAyNTggMjE0IDI1MSAyMDggMjQxIDIwMSAyMzVaIE0yNjggMjMxIDI1OSAyMzUgMjUxIDI0MyAyNDYgMjU1IDIzNSA0NzQgMjM1IDUxMCAyMzggNTE3IDI0NiA1MjUgMjU1IDUyOSAyNzAgNTI4IDI3OCA1MjQgMjg1IDUxNiAyODcgNTE2IDI5NyA1MjMgMzEzIDUyOCAzMzUgNTI5IDM1NiA1MjUgMzc5IDUxNSAzOTAgNTA3IDQwNSA0OTIgNDE2IDQ3NiA0MjUgNDU2IDQzMCA0MzEgNDMwIDQxMSA0MjYgMzkwIDQxOSAzNzIgNDAzIDM0OSAzODYgMzM1IDM2OSAzMjcgMzQ0IDMyMiAzMzAgMzIzIDMxMiAzMjkgMzA0IDMzNiAzMDEgMzQxIDI5OCAzNDAgMzAwIDI4MSAzMDIgMjYyIDMwMSAyNTIgMjk1IDI0MCAyODggMjM0IDI3NiAyMzBaIE0yOTggMzU4IDMwMSAzNTkgMzA0IDM2OCAzMTMgMzc1IDMzOCAzNzQgMzU1IDM4MiAzNjUgMzkyIDM3MyA0MDkgMzc0IDQzMCAzNzEgNDQyIDM2NiA0NTIgMzUyIDQ2NyAzMzIgNDc2IDMxNyA0NzYgMzA0IDQ3MSAyOTcgNDY0IDI5MyA0NTYgMjkyIDQ0NloiLz48L3N2Zz4=
// @version      1.0.0.6
// @updateURL    https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
// @downloadURL    https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
// @require      https://raw.githubusercontent.com/ElioXBlaze/Ibili/stable-version-source/bundle.js
// @description  Ibili · 全设备 B 站增强：11 语界面、35 档倍速、手势、画中画、页内搜索、三连、屏蔽、截帧、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:en  Ibili · Bilibili enhancer: 11 langs, 35 speeds, gestures, PiP, capture, IP location. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-CN  Ibili · 全设备 B 站增强：11 语、35 档倍速、手势、画中画、页内搜索、三连、屏蔽、截帧、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-HK  Ibili · 全裝置 B 站增強：11 語、35 段倍速、手勢、子母畫面、搜尋、三連、封鎖、擷圖、IP 屬地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-TW  Ibili · 全裝置 B 站增強：11 語、35 段倍速、手勢、畫中畫、搜尋、三連、封鎖、截圖、IP 屬地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ja  Ibili · 全端末 B 站拡張：11 言語、35 段倍速、ジェスチャ、PiP、キャプチャ、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ko  Ibili · 전 기기 B站 향상: 11개 언어, 35단계 배속, 제스처, PiP, 캡처, IP 지역. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:es  Ibili · Mejora B站: 11 idiomas, 35 velocidades, PiP, captura, IP. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:th  Ibili · ชุดเสริม B站: 11 ภาษา 35 ความเร็ว PiP จับภาพ IP属地 direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:vi  Ibili · B站 mọi thiết bị: 11 ngôn ngữ, 35 tốc độ, PiP, chụp khung, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:id  Ibili · B站 semua perangkat: 11 bahasa, 35 kecepatan, PiP, capture, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ru  Ibili · B站 для всех: 11 языков, 35 скоростей, PiP, захват, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · all assets hosted on stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @match        *://www.bilibili.com/*
// @match        *://search.bilibili.com/*
// @match        *://m.bilibili.com/*
// @match        *://t.bilibili.com/*
// @match        *://space.bilibili.com/*
// @match        *://message.bilibili.com/*
// @match        *://member.bilibili.com/*
// @match        *://account.bilibili.com/*
// @match        *://passport.bilibili.com/*
// @match        *://music.bilibili.com/*
// @exclude      *://www.bilibili.com/match/game*
// @exclude      *://www.bilibili.com/toy*
// @exclude      *://message.bilibili.com/pages/nav/*
// @exclude      *://t.bilibili.com/pages/nav/*
// @connect      api.bilibili.com
// @connect      api.live.bilibili.com
// @connect      api.vc.bilibili.com
// @connect      app.bilibili.com
// @connect      passport.bilibili.com
// @connect      s.search.bilibili.com
// @connect      bilibili.com
// @connect      grpc.bilibili.com
// @connect      hdslb.com
// @connect      github.com
// @connect      api.github.com
// @connect      raw.githubusercontent.com
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM.registerMenuCommand
// @grant        GM_download
// @grant        GM_listValues
// @grant        GM_log
// @run-at       document-start
// ==/UserScript==


/* Ibili launcher · Q 形态 · 双谱系启动器 1.0.0.6 · @require 整包，无 eval / 无 IDB / 无模块拉取 */
(function () {
  'use strict';
  var SOURCE = 'stable-version-source';
  window.__IB_SOURCE__ = SOURCE;
  var R = { t0: performance.now(), launcher: '1.0.0.6', source: SOURCE,
            mode: 'require-bundle', req: 0, net: 0, err: null, phase: 'boot' };
  /* 诊断：@require 是否由管理器注入到同一 realm；失败给可见提示，不静默 */
  function mark() {
    var ok = typeof window.__IB_BRAND_URI__ === 'string' &&
             typeof window.__IB_REG__ === 'function';
    R.ui = { brand: typeof window.__IB_BRAND_URI__, reg: typeof window.__IB_REG__,
      assets: typeof window.__IB_ASSETS__, styles: document.querySelectorAll('style').length };
    R.phase = ok ? 'require:done' : 'require:missing';
    if (!ok) {
      try { console.warn('[Ibili] 启动器已运行，但整包未注入（脚本管理器未加载 @require 或 realm 不一致）。' +
        '请检查管理器是否支持远程 @require 并允许其注入当前世界。'); } catch (e) {}
    }
    R.totalMs = Math.round(performance.now() - R.t0);
    try {
      if (document.documentElement) document.documentElement.setAttribute('data-ib-boot', JSON.stringify(R));
      else document.addEventListener('readystatechange', mark, { once: true });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark, { once: true });
  else mark();
})();
