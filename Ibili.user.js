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
// @version      4.3.8.0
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
/* Ibili skeleton launcher · ib.modules.v2 · stable-version-source */
(function () {
  'use strict';
  var SOURCE = 'stable-version-source';
  var ROOT = 'https://raw.githubusercontent.com/ElioXBlaze/Ibili/' + SOURCE + '/';
  var CACHE = 'ib.mod.v2.';
  var DB_NAME = 'ib-modules-v2', STORE = 'chunks', CONC = 3;
  var dbp = null;
  function openDB() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      try {
        var r = indexedDB.open(DB_NAME, 1);
        r.onupgradeneeded = function () {
          var d = r.result;
          if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
        };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error || new Error('idb open')); };
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  function tx(mode, fn) {
    return openDB().then(function (d) {
      return new Promise(function (res, rej) {
        try {
          var t = d.transaction(STORE, mode), s = t.objectStore(STORE), q = fn(s);
          if (q) { q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }
          else { t.oncomplete = function () { res(); }; }
        } catch (e) { rej(e); }
      });
    });
  }
  function get(k) { return tx('readonly', function (s) { return s.get(k); }).catch(function () { return null; }); }
  function set(k, v) { return tx('readwrite', function (s) { return s.put(v, k); }).catch(function () {}); }
  function keys() { return tx('readonly', function (s) { return s.getAllKeys(); }).catch(function () { return []; }); }
  function del(k) { return tx('readwrite', function (s) { return s.delete(k); }).catch(function () {}); }
  function sha(t) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (h) {
      var a = new Uint8Array(h), s = '';
      for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(16)).slice(-2);
      return s;
    });
  }
  function xhr(p, cb) {
    try {
      GM_xmlhttpRequest({ method: 'GET', url: ROOT + p, timeout: 20000,
        onload: function (r) { cb(r); },
        onerror: function () { cb({ status: 0, responseText: '' }); },
        ontimeout: function () { cb({ status: 0, responseText: '' }); } });
    } catch (e) { cb({ status: 0, responseText: '' }); }
  }
  function exec(t) { try { (0, eval)(t); return true; } catch (e) { return false; } }
  function one(m) {
    var key = CACHE + m.path;
    return get(key).then(function (local) {
      if (local && local.sha === m.sha256 && exec(local.text)) return 'hit';
      return new Promise(function (res) { xhr(m.path, res); }).then(function (r) {
        if (!r || r.status !== 200) return local && exec(local.text) ? 'fallback' : 'miss';
        return sha(r.responseText).then(function (h) {
          if (h !== m.sha256) return local && exec(local.text) ? 'sri-fallback' : 'sri-reject';
          if (!exec(r.responseText)) return 'execFail';
          return set(key, { sha: m.sha256, text: r.responseText }).then(function () { return 'net'; });
        });
      });
    });
  }
  function boot() {
    return new Promise(function (res) { xhr('modules/manifest.json', res); }).then(function (r) {
      if (!r || r.status !== 200) return;
      var man = JSON.parse(r.responseText),
          order = man.modules.slice().sort(function (a, b) {
            return (a.priority < 0 ? 0 : 1) - (b.priority < 0 ? 0 : 1) || a.order - b.order;
          }),
          stats = new Array(order.length), idx = 0, left = order.length;
      return new Promise(function (done) {
        function worker() {
          if (idx >= order.length) return;
          var i = idx++;
          one(order[i]).then(function (s) {
            stats[i] = s;
            if (typeof globalThis.__IB_CHUNK_DONE__ === 'function') { try { globalThis.__IB_CHUNK_DONE__(i, s); } catch (e) {} }
            if (--left === 0) {
              if (typeof globalThis.__IB_MOD_DONE__ === 'function') { try { globalThis.__IB_MOD_DONE__(stats); } catch (e) {} }
              done();
            } else worker();
          });
        }
        for (var w = 0; w < CONC; w++) worker();
      });
    });
  }
  globalThis.__IB_MOD_PURGE__ = function () {
    return keys().then(function (ks) {
      var mine = ks.filter(function (k) { return k.indexOf(CACHE) === 0; });
      return Promise.all(mine.map(del)).then(function () { return mine.length; });
    });
  };
  globalThis.__IB_MOD_SNAPSHOT__ = function () {
    return keys().then(function (ks) {
      return { prefix: CACHE, keys: ks.filter(function (k) { return k.indexOf(CACHE) === 0; }).length, source: SOURCE };
    });
  };
  boot();
})();
