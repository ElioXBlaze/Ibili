/* Ibili 4.3.4.0 · 素材真值表、顶栏遮罩与旧名解析（4.3.4.0 L1136-1267，包内补丁） */
var IB_ASSET_ROOT = '', IB_MEDIA = {};
  /* 4.3.1.0 · 显式挂到脚本所在 window：资源层 IIFE 与此处同一作用域，
     拉到 Blob 后可原地替换 IB_MEDIA 的值，用户换壁纸即命中本地缓存。 */
  try { window.IB_MEDIA = IB_MEDIA; window.IB_ASSET_ROOT = IB_ASSET_ROOT; } catch (e) {}
  window.__IB_BRAND_URI__ = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iMzA0IiB2aWV3Qm94PSIwIDAgNTEyIDMwNCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJpYiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIHgxPSIwIiB5MT0iMCIgeDI9IjUxMiIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwQUVFQyIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM3QjYxRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGQjcyOTkiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cGF0aCBmaWxsPSJ1cmwoI2liKSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNNDcwIDEwMCA0NjMgMTAwIDQ1MyAxMDQgNDQ1IDExMiA0NDEgMTIzIDQzNyAyNjcgNDQzIDI3OCA0NDggMjgyIDQ1OSAyODYgNDcxIDI4NCA0ODEgMjc3IDQ4NiAyNjkgNDg4IDI1MCA0OTEgMTIwIDQ4NyAxMTEgNDgwIDEwNFogTTMyMyAxMDAgMzEzIDEwMCAzMDUgMTAzIDI5NyAxMTEgMjkzIDEyMSAyOTEgMTkyIDI4OCAyMzcgMjg4IDI2NyAyOTEgMjc0IDI5OCAyODEgMzA3IDI4NSAzMTcgMjg1IDMyOSAyNzkgMzM2IDI2OSAzMzggMjU5IDM0MiAxMjAgMzM4IDExMCAzMzIgMTA0WiBNNDY0IDIyIDQ1MCAyOCA0NDEgMzggNDM3IDQ5IDQzNyA2MCA0NDAgNjkgNDQ0IDc1IDQ1MSA4MSA0NjEgODUgNDcyIDg1IDQ4MiA4MSA0OTAgNzQgNDk2IDYzIDQ5NyA0OSA0OTQgMzkgNDg1IDI4IDQ3MiAyMlogTTMyMSAyMiAzMTMgMjMgMzA0IDI3IDI5NSAzNiAyOTAgNDcgMjkwIDYyIDI5NCA3MiAzMDQgODEgMzE0IDg1IDMyNyA4NCAzMzggNzggMzQ1IDcwIDM0OSA2MCAzNDkgNDggMzQzIDM0IDMzNCAyNlogTTM5MyAxNCAzODMgMTcgMzc0IDI1IDM3MCAzMyAzNjkgMzkgMzYyIDI1OSAzNjYgMjY5IDM3NSAyNzkgMzg4IDI4NSA0MDEgMjg1IDQxMyAyODAgNDIwIDI3MyA0MjQgMjY0IDQyMyAyNTQgNDEzIDI0NiA0MTEgMjQxIDQxOSAzOCA0MTcgMzAgNDEwIDIwIDQwMSAxNVogTTEyNiAxNSAxMTQgMjQgMTEwIDMxIDEwOCA0MCA5OCAyNjQgMTAxIDI3MiAxMDYgMjc4IDExMyAyODIgMTIxIDI4NCAxMzUgMjgwIDE0NCAyNzEgMTU3IDI3OSAxNzMgMjgzIDE5MSAyODMgMjEwIDI3OSAyMjYgMjcyIDI0MSAyNjEgMjU0IDI0NyAyNjMgMjMzIDI3MSAyMTMgMjc0IDE5OCAyNzQgMTc2IDI3MSAxNTkgMjY4IDE1MCAyNTUgMTI3IDI0MiAxMTQgMjMyIDEwNyAyMTkgMTAxIDIwMCA5NyAxODIgOTggMTY2IDEwNCAxNjAgMTEwIDE1NyAxMTggMTU3IDEzMCAxNjAgMTM3IDE2NCAxNDIgMTcwIDE0NSAxODggMTQzIDE5NiAxNDUgMjA3IDE1MSAyMTUgMTU5IDIyMiAxNzIgMjI0IDE5MSAyMjIgMjAyIDIxNCAyMTcgMTk4IDIzMSAxODEgMjM2IDE3NCAyMzYgMTYyIDIzMiAxNTQgMjI0IDE1MCAyMTUgMTU1IDEzNCAxNTQgMTMwIDE1OCA2MSAxNTggMzMgMTU1IDI2IDE0NiAxNyAxMzggMTRaIE01NSAxNCA0NyAxNSAzNSAyMiAyOCAzMSAyNSA0NCAxNCAyNjEgMTkgMjc0IDI1IDI4MCAzNSAyODUgNDggMjg1IDYwIDI3OSA2NCAyNzUgNjkgMjY1IDcwIDIzNyA3MiAyMTkgNzEgMjE1IDczIDE5OSA3MyAxNzggNzggOTYgNzYgOTAgNjggNzggNjcgNjUgNjkgNTkgNzQgNTIgODEgNDcgODEgMzcgNzggMjkgNjkgMTlaIi8+PC9zdmc+'; /* 静态素材根地址 */
IB_MEDIA["/characters/iris/cross.png"] = __IB_LOCAL_ASSETS__["/characters/iris/cross.png"] || "";
IB_MEDIA["/characters/iris/surprise.png"] = __IB_LOCAL_ASSETS__["/characters/iris/surprise.png"] || "";
IB_MEDIA["/scenes/thumbs/moonlight.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/moonlight.jpg"] || ""; IB_MEDIA["/scenes/full/moonlight.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/moonlight.jpg"] || ""; 
IB_MEDIA["/scenes/thumbs/gala.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/gala.jpg"] || "";
IB_MEDIA["/scenes/full/gala.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/gala.jpg"] || "";
IB_MEDIA["/scenes/thumbs/spring.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/spring.jpg"] || "";
IB_MEDIA["/scenes/full/spring.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/spring.jpg"] || "";
IB_MEDIA["/characters/figures/a.png"] = __IB_LOCAL_ASSETS__["/characters/figures/a.png"] || "";
IB_MEDIA["/characters/figures/b.png"] = __IB_LOCAL_ASSETS__["/characters/figures/b.png"] || "";
IB_MEDIA["/characters/figures/c.png"] = __IB_LOCAL_ASSETS__["/characters/figures/c.png"] || "";
IB_MEDIA["/characters/figures/d.png"] = __IB_LOCAL_ASSETS__["/characters/figures/d.png"] || "";
IB_MEDIA["/scenes/thumbs/stage.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/stage.jpg"] || "";
IB_MEDIA["/scenes/full/stage.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/stage.jpg"] || "";
IB_MEDIA["/scenes/thumbs/ridge.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/ridge.jpg"] || "";
IB_MEDIA["/scenes/full/ridge.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/ridge.jpg"] || "";
IB_MEDIA["/scenes/thumbs/stars.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/stars.jpg"] || "";
IB_MEDIA["/scenes/full/stars.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/stars.jpg"] || "";
IB_MEDIA["/scenes/thumbs/orbit.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/orbit.jpg"] || "";
IB_MEDIA["/scenes/full/orbit.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/orbit.jpg"] || "";
IB_MEDIA["/scenes/thumbs/clouds.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/clouds.jpg"] || "";
IB_MEDIA["/scenes/full/clouds.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/clouds.jpg"] || "";
IB_MEDIA["/scenes/thumbs/harbor.jpg"] = __IB_LOCAL_ASSETS__["/scenes/thumbs/harbor.jpg"] || "";
IB_MEDIA["/scenes/full/harbor.jpg"] = __IB_LOCAL_ASSETS__["/scenes/full/harbor.jpg"] || "";

/* 原生顶栏小电视与首页入口图标：document-start 即刻遮住，避免刷新瞬间闪现。
   主文档 CSS 不进入 #ib 的 shadowRoot，因此不会误伤脚本自己的字标。 */
(function () {
  var SEL = '.top-bar-mode-switch, [component-key="topBarSwitcher"], ' +
    '[data-component-key="topBarSwitcher"], [class*="top-bar-mode-switch"], ' +
    '.bili-logo, .bili-header__logo, .mini-header__logo, ' +
    '[class*="bili-logo"], [class*="header-logo"], [class*="logo-icon"], ' +
    '.left-entry .bili-logo, .left-entry__home, [class*="home-entry"], ' +
    '.top-bar-logo, [class*="top-bar-logo"], .ib-bili-logo-entry';
  var CSS = SEL + '{display:none!important;visibility:hidden!important;' +
    'opacity:0!important;pointer-events:none!important}';
  function inject(doc) {
    try {
      if (!doc || doc.getElementById('ib-early-logo-css')) return;
      var st = doc.createElement('style');
      st.id = 'ib-early-logo-css'; st.textContent = CSS;
      (doc.head || doc.documentElement).appendChild(st);
    } catch (e) {}
  }
  try { inject(document); } catch (e) {}
  try {
    if (typeof MutationObserver === 'function') {
      var mo = new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var add = recs[i].addedNodes;
          for (var j = 0; j < add.length; j++) {
            var n = add[j];
            if (!n || n.nodeType !== 1) continue;
            try {
              inject(n.ownerDocument || document);
              if (n.matches && n.matches(SEL)) { try { n.remove(); } catch (e) {} }
              if (n.querySelectorAll) {
                var kids = n.querySelectorAll(SEL);
                for (var k = 0; k < kids.length; k++) { try { kids[k].remove(); } catch (e) {} }
              }
            } catch (e) {}
          }
        }
      });
      mo.observe(document.documentElement || document, { childList: true, subtree: true });
      
    }
  } catch (e) {}
})();

/* 配置中的旧素材路径按文件名解析。 */
/* 早期存档里的素材名按当前目录重新定位，避免外链失效。 */
/* 4.3.1.0 · 旧素材名解析：把历史存档里的文件名映射到当前 IB_MEDIA 键。
   旧体系：ib-scene-* / ib-figure-* / iris-* / 第一代描述性长名
   新体系：scenes/{full,thumbs}/<id> · characters/{iris,figures}/<id>
   -thumbnail 由旧文件名后缀改为 thumbs/ 目录，避免 full/ 与 thumbs/ 同名歧义。 */
function ibAssetAlias(file) {
  var ext = (/\.(?:jpg|jpeg|png|webp)$/i.exec(file) || [''])[0];
  if (!ext) return '';
  var stem = file.slice(0, -ext.length);
  var thumb = /-thumbnail$/i.test(stem);
  if (thumb) stem = stem.slice(0, -10);
  var name = '', group = '';
  var scenes = { 'green-white-mountains': 'ridge', 'night-sky-stars': 'stars',
    'outer-space-photo': 'orbit', 'rocky-mountain-cloudscape': 'clouds',
    'sailboats-moored-at-the-exumas': 'harbor' };
  if (Object.prototype.hasOwnProperty.call(scenes, stem)) { group = 'scene'; name = scenes[stem]; }
  else if (/^\d{4}-[a-z]{2,5}$/i.test(stem)) { group = 'scene'; name = 'gala'; }
  else if (/^\d{4}-[\u4e00-\u9fa5]+$/.test(stem)) { group = 'scene'; name = 'spring'; }
  else if (/^[a-z]{2,4}\d{4}(?:-[a-z]{2,4})?$/i.test(stem)) { group = 'scene'; name = 'stage'; }
  var sc = /^ib-scene-(.+)$/i.exec(stem);
  if (sc) { group = 'scene'; name = sc[1] === 'iris-moonlight' ? 'moonlight' : sc[1]; }
  var fg = /^ib-figure-([a-z])$/i.exec(stem);
  if (fg) { group = 'figure'; name = fg[1].toLowerCase(); }
  else {
    var g2 = /^(\d{2})[a-z]{4}-(\d)$/i.exec(stem);
    if (g2) { group = 'figure'; name = 'abcd'.charAt((Number(g2[1]) < 30 ? 0 : 2) + Number(g2[2]) - 1); }
  }
  var ir = /^iris-(.+)$/i.exec(stem);
  if (ir) { group = 'iris'; name = ir[1]; }
  if (!name) return '';
  if (group === 'scene') return '/scenes/' + (thumb ? 'thumbs/' : 'full/') + name + ext;
  if (group === 'figure') return '/characters/figures/' + name + ext;
  if (group === 'iris') return '/characters/iris/' + name + ext;
  return '';
}
function ibResolveAsset(v) {
  if (typeof v !== 'string' || v.indexOf('data:image/') === 0) return v;
  var m = /([^/?#]+\.(?:jpg|jpeg|png|webp))(?:[?#].*)?$/i.exec(v);
  if (!m) return v;
  var key = ibAssetAlias(m[1]);
  if (key && IB_MEDIA[key]) return IB_MEDIA[key];
  /* 新体系自身已带变体目录：按目录精确匹配，避免 full/thumbs 同名被 full 优先吃掉 */
  var dir = /\/scenes\/(full|thumbs)\//.exec(v);
  if (dir) {
    var want = '/scenes/' + dir[1] + '/' + m[1];
    if (IB_MEDIA[want]) return IB_MEDIA[want];
  }
  /* 未知来源：按文件名查，full/ 优先（full 与 thumbs 同名） */
  var file = m[1], keys = Object.keys(IB_MEDIA), i;
  for (i = 0; i < keys.length; i++) {
    if (keys[i].indexOf('/full/') >= 0 && keys[i].slice(keys[i].lastIndexOf('/') + 1) === file) return IB_MEDIA[keys[i]];
  }
  for (i = 0; i < keys.length; i++) {
    if (keys[i].slice(keys[i].lastIndexOf('/') + 1) === file) return IB_MEDIA[keys[i]];
  }
  return v;
}
