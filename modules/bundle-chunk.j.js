


/*全局皮肤/布局残留清理。历史版本用 force() / forceCss() 把
   定位、尺寸、毛玻璃底、边框、z-index 以 !important 写进 inline；升级后
   逻辑已撤，但 inline 不会自己消失。这里按 __ibCss 记录 + 明确属性白名单
   一次性擦干净，让 B 站原生样式与 --ib-* 设计变量完全接管。 */
(function () {
  var VIDEO_KEYS = ['width', 'height', 'object-fit', 'display', 'margin',
                    'background', 'position', 'transform', 'max-width', 'max-height'];
  var BOX_KEYS = ['position', 'left', 'top', 'right', 'bottom', 'transform',
                  'display', 'flex-direction', 'flex-wrap', 'align-items',
                  'justify-content', 'gap', 'margin', 'padding', 'float',
                  'white-space', 'max-height', 'z-index', 'pointer-events',
                  'isolation', 'background', 'border', 'box-shadow',
                  'backdrop-filter', '-webkit-backdrop-filter', 'visibility', 'opacity'];
  var BTN_KEYS = ['position', 'top', 'right', 'bottom', 'left', 'display',
                  'align-items', 'justify-content', 'width', 'height',
                  'min-width', 'min-height', 'max-width', 'max-height',
                  'padding', 'margin', 'border', 'border-color',
                  'border-radius', 'box-sizing', 'background',
                  'background-color', 'color', 'font-size', 'line-height',
                  'text-align', 'pointer-events', 'z-index', 'flex', 'float',
                  'transform', 'box-shadow', 'opacity', 'visibility',
                  'backdrop-filter', '-webkit-backdrop-filter',
                  '-webkit-tap-highlight-color', 'cursor'];
  function strip(el, keys) {
    if (!el || !el.style) return;
    for (var i = 0; i < keys.length; i++) {
      try { el.style.removeProperty(keys[i]); } catch (e) {}
    }
  }
  function clean() {
    try {
      /* ① 不做全文档 __ibCss 撤销：设置界面的 shiftContent / hideHeaderSearch
         也依赖 force() 写 inline，全清会破坏设置页布局。卡片相关残留由下面
         ②~⑤ 的属性白名单精确处理。 */
      /* ② 所有 <video> 及其父级 */
      document.querySelectorAll('video').forEach(function (v) {
        strip(v, VIDEO_KEYS);
        if (v.parentElement) strip(v.parentElement, VIDEO_KEYS);
      });
      /* ③ 卡片封面：旧版 side 模式写过 margin-left:24px，把预览推出容器 */
      document.querySelectorAll('.bili-video-card__image, .video-page-card__cover, ' +
        '[class*="card-cover"], [class*="cover-wrap"], img[class*="cover"], .pic')
        .forEach(function (c) { strip(c, ['margin-left', 'margin', 'transform', 'width', 'height']); });
      /* ④ 按钮盒 */
      document.querySelectorAll('.ib-card-actions').forEach(function (b) { strip(b, BOX_KEYS); });
      /* ⑤ 按钮本体：只清皮肤属性，保留去重用的 display:none */
      document.querySelectorAll('[data-ib-btn], .ib-blk, .ib-plus, .ib-native-x, ' +
        '.ib-more-generated, .video-card__more-btn, [data-layout-edit-target="video-card-more"]')
        .forEach(function (b) {
          /* 去重副本的 display:none 必须保留，否则假按钮又冒出来 */
          if (b.getAttribute('data-ib-dup') === '1') return;
          strip(b, BTN_KEYS);
        });
      /* ⑥ 让旧 CSS 节点重新注入（内容已在 4.2.3.5 改过） */
      ['ib-gesture-hud-css', 'ib-layout-glass-css', 'ib-layout-glass-shadow'].forEach(function (id) {
        try { var n = document.getElementById(id); if (n) n.remove(); } catch (e) {}
      });
    } catch (e) {}
  }
  try { [600, 1600, 3200, 6000, 12000].forEach(function (ms) { setTimeout(clean, ms); }); } catch (e) {}
  ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange', 'resize', 'orientationchange']
    .forEach(function (t) {
      try { document.addEventListener(t, function () { setTimeout(clean, 260); }); } catch (e) {}
    });
  try {
    
      /* 兼容旧调用点 */
  } catch (e) {}
})();