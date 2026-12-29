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
// @version      1.0.0.5
// @updateURL    https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
// @downloadURL    https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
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

/* Ibili skeleton launcher · ib.modules.v3 · 双谱系启动器 1.0.0.5 · P3 韧性与孤儿迁移 */
(function () {
  'use strict';
  window.__IB_SOURCE__ = null;
  var SOURCE = 'stable-version-source';
  var ROOT = 'https://raw.githubusercontent.com/ElioXBlaze/Ibili/' + SOURCE + '/';
  window.__IB_SOURCE__ = SOURCE;
  var CACHE = 'ib.mod.v3.' + SOURCE + '.';
  var DB_NAME = 'ib-mod-v3', STORE = 'chunks', CONC = 3;
  var CHECK_BASE = 24 * 3600 * 1000;
  function leaseMs() { return CHECK_BASE * (0.8 + 0.4 * Math.random()); }  /* GM 租约 24h±20% 抖动 */
  var R = { t0: performance.now(), req: [], net: 0, hit: 0, degraded: [], evalMs: 0,
            assembled: 0, err: null, phase: '', source: SOURCE, launcher: '1.0.0.5',
            lease: '', probeCount: 0, leaseTtlMs: 0, decision: '', partial: false, incomplete: false };
  window.__IB_BOOT__ = R;
  /* 网络韧性：onerror / timeout / 5xx 最多 2 次短退避重试；SRI 契约不放松 */
  var RETRY = 2;
  function gmOnce(u, etag) { return new Promise(function (res, rej) {
    try { GM_xmlhttpRequest({ method: 'GET', url: u,
      headers: etag ? { 'If-None-Match': etag } : {},
      onload: function (r) { R.req.push({ u: u.split('/').slice(-1)[0], s: r.status,
        n: (r.responseText || '').length });
        if (r.status === 200) R.net += (r.responseText || '').length;
        var m = /ETag:\s*(\S+)/i.exec(r.responseHeaders || '');
        res({ status: r.status, text: r.responseText || '', etag: m ? m[1] : null }); },
      onerror: function () { rej(new Error('GM_xhr ' + u)); },
      ontimeout: function () { rej(new Error('GM_xhr timeout ' + u)); } });
    } catch (e) { rej(e); } }); }
  async function gm(u, etag) {
    var last;
    for (var i = 0; i <= RETRY; i++) {
      try {
        var r = await gmOnce(u, etag);
        if (r.status >= 500) { last = new Error('HTTP ' + r.status + ' ' + u); }
        else return r;
      } catch (e) { last = e; }
      if (i < RETRY) await new Promise(function (s) { setTimeout(s, 120 * (i + 1)); });
    }
    throw last; }
  function idb() { return new Promise(function (res, rej) {
    var q = indexedDB.open(DB_NAME, 1);
    q.onupgradeneeded = function () { q.result.createObjectStore(STORE); };
    q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }
  function ikeys(db) { return new Promise(function (res, rej) {
    var q = db.transaction(STORE, 'readonly').objectStore(STORE).getAllKeys();
    q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); };
  }); }
  function iget(db, k) { return new Promise(function (res) {
    var r = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
    r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; }); }
  function iput(db, k, v) { return new Promise(function (res) {
    var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k);
    t.oncomplete = res; t.onerror = res; }); }
  function idel(db, k) { return new Promise(function (res) {
    var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k);
    t.oncomplete = res; t.onerror = res; }); }
  function sha(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); }
  function hex(b) { return Array.from(new Uint8Array(b)).map(function (x) {
    return ('0' + x.toString(16)).slice(-2); }).join(''); }
  async function mapLimit(a, n, f) { var out = new Array(a.length), i = 0;
    async function w() { while (i < a.length) { var j = i++; out[j] = await f(a[j]); } }
    var ts = []; for (var q = 0; q < Math.min(n, a.length); q++) ts.push(w());
    await Promise.all(ts); return out; }
  /* GM 值租约：脚本级全局、与页面 origin 无关；写前重读单调不回退 */
  /* GM 值租约：脚本级全局、与页面 origin 无关；写前重读、probeCount 单调不回退 */
  function dropLease() { try { GM_deleteValue('ib.probe.lease'); } catch (e) {} }
  function lease() { var now = Date.now();
    try { var l = GM_getValue('ib.probe.lease', null);
      if (l && l.deadline > now) { R.lease = 'SKIP'; R.probeCount = l.count || 0; return false; }
      var cur = GM_getValue('ib.probe.lease', null);   /* 写前重读：并发写抵消抖动 */
      var base = Math.max((l && l.count) || 0, (cur && cur.count) || 0);
      var ttl = leaseMs();
      GM_setValue('ib.probe.lease', { owner: Math.random().toString(36).slice(2),
        deadline: now + ttl, count: base + 1 });
      R.lease = 'CHECK'; R.probeCount = base + 1; R.leaseTtlMs = Math.round(ttl); return true;
    } catch (e) { R.lease = 'ERROR'; return true; } }
  async function assemble(db) {
    /* 无条件装配：warm-304 / marker-only / 租约未到期 三分支都要执行 */
    var cm = (await iget(db, CACHE + 'manifest')) || [];
    var mods = cm.slice().sort(function (a, b) { return a.order - b.order; });
    var texts = await Promise.all(mods.map(async function (m) {
      var c = await iget(db, CACHE + m.path); R.hit++; return c ? c.text : ''; }));
    R.assembled = texts.join('').length;
    if (R.partial || texts.some(function (s) { return !s.length; })) {
      R.incomplete = true; dropLease();
      await idel(db, CACHE + 'probe');  /* 下次导航必走 manifest 补齐，绝不 eval 半串 */
      return;
    }
    var e0 = performance.now(); (0, eval)(texts.join(''));
    R.evalMs = Math.round(performance.now() - e0);
  }
  /* M6 解耦：probe 层只决定「拉什么」，绝不决定是否装配 */
  async function probeLayer(db) {
    var st = (await iget(db, CACHE + 'probe')) || {};
    if (!lease()) return { kind: 'lease-skip', st: st };
    var p;
    try { p = await gm(ROOT + 'probe.json', st.etag || null); }
    catch (e) { R.degraded.push('probe'); dropLease(); return { kind: 'warm-304', st: st }; }  /* 网络失败保留旧缓存 */
    if (p.status === 304) return { kind: 'warm-304', st: st };
    if (p.status !== 200) throw new Error('probe ' + p.status);
    st.etag = p.etag;
    var pr = JSON.parse(p.text);
    if (pr.manifestSha256 === st.mSha) return { kind: 'marker-only', st: st };  /* 标记位变化不触发模块更新 */
    st.mSha = pr.manifestSha256;
    var mr;
    try { mr = await gm(ROOT + 'modules/manifest.json'); }
    catch (e) { R.degraded.push('manifest'); dropLease(); return { kind: 'warm-304', st: st }; }
    var man = JSON.parse(mr.text);
    return { kind: 'manifest', st: st,
      mods: man.modules.slice().sort(function (a, b) { return a.order - b.order; }) };
  }
  /* 按决策只覆盖变化块；SRI / 404 精确降级，保留旧缓存 */
  async function applyDecision(db, d) {
    if (d.kind !== 'manifest') return;
    await iput(db, CACHE + 'manifest', d.mods);
    /* 一次性迁移：清理旧切割面留下的 CACHE+'modules/r' 前缀孤儿键，旧域一条不动 */
    try { var ks = await ikeys(db);
      for (var q = 0; q < ks.length; q++) { if (String(ks[q]).indexOf(CACHE + 'modules/r') === 0)
        await idel(db, ks[q]); }
    } catch (e) {}
    await mapLimit(d.mods, CONC, async function (m) {
      var k = CACHE + m.path, c = await iget(db, k);
      if (c && c.sha === m.sha256) { R.hit++; return; }
      var r;
      try { r = await gm(ROOT + m.path); }
      catch (e) {
        if (c) { R.degraded.push(m.path); return; }  /* 网络失败：保留旧缓存，不毁 UI */
        R.partial = true; dropLease(); throw e;
      }
      if (r.status !== 200) {
        if (c) { R.degraded.push(m.path); return; }  /* 404 精确降级：保留旧缓存 */
        R.partial = true; dropLease(); throw new Error('module 404 ' + m.path);
      }
      var h = hex(await sha(r.text));
      if (h !== m.sha256) { R.partial = true; dropLease(); throw new Error('SRI ' + m.path); }
      await iput(db, k, { sha: m.sha256, text: r.text }); });
    if (!R.partial) await iput(db, CACHE + 'probe', d.st);  /* partial 不落 probe 状态 */
  }
  async function boot() {
    try {
      var db = await idb();
      R.phase = 'probe';
      var d = await probeLayer(db);
      R.decision = d.kind; R.phase = d.kind;
      await applyDecision(db, d);
      R.phase += ':assemble'; await assemble(db);   /* 无条件装配：所有 phase 分支共用 */
      R.phase += ':done';
      R.ui = { assets: typeof window.__IB_ASSETS__, reg: typeof window.__IB_REG__,
        brand: typeof window.__IB_BRAND_URI__, styles: document.querySelectorAll('style').length };
    } catch (e) { R.err = e.name + ':' + String(e.message).slice(0, 160); dropLease(); }
    R.totalMs = Math.round(performance.now() - R.t0);
    document.documentElement.setAttribute('data-ib-boot', JSON.stringify(R));
  }
  /* purge 出口：只清本源 v3 键，旧 ib.mod.v2.* / ib.asset.v1.* 一条不动 */
  window.__IB_MOD_PURGE__ = function () { return idb().then(async function (db) {
    var cm = (await iget(db, CACHE + 'manifest')) || [], n = 0;
    for (var i = 0; i < cm.length; i++) { await idel(db, CACHE + cm[i].path); n++; }
    await idel(db, CACHE + 'manifest'); await idel(db, CACHE + 'probe');
    try { GM_deleteValue('ib.probe.lease'); } catch (e) {}
    return n; }); };
  boot();
})();
