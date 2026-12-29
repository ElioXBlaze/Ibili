(function (W) {
  'use strict';
  var SRC = W.__IB_SOURCE__ || 'stable-version-source';
  var LR = W.__IB_LOCAL_ROOT__;
  var U = (LR || ('https://raw.githubusercontent.com/ElioXBlaze/Ibili/' + SRC + '/')) + 'assets/manifest.json',
      U2 = (LR || ('https://github.com/ElioXBlaze/Ibili/raw/' + SRC + '/')) + 'assets/manifest.json';
  function done(txt) {
    try {
      var m = JSON.parse(txt);
      if (!m || m.schema !== 1 || !m.assets_tag) return;
      W.__IB_MANIFEST__ = m;
      /*资源已不依赖 tag；manifest 仅作记录，不触发重拉 */
    } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.parse', e); }
  }
  function fail() { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.fetch'); }
  try {
    var g = W.__IB_RAW_GET__;
    /*@main 根失败 / 冻结时降级 raw 根，防 manifest 漂移 */
    if (typeof g === 'function') g(U, done, function () { g(U2, done, fail); });
    else fail();
  } catch (e) { if (globalThis.__IB_SW__) globalThis.__IB_SW__('manifest.boot', e); }
})(typeof window !== 'undefined' ? window : this);
/* ─────────────────────────────────────────────────────────────────────────
 * Ibili 4.3.1.0 · 代码导览
 *
 *  引导与资源 元数据、素材地址、菜单命令
 *  页面渲染           Vue3 应用：首页改版、Dock、动态、设置窗口
 *  配置中心           统一读写用户设置，向各功能模块提供取值与变更通知
 *  播放增强           探测 → 样式 → 命令总线 → 播放器 / 手势 / 搜索 / 屏蔽 / 截帧 / 直链
 *  设置界面           设置窗口、工程菜单、多语言与首次启动引导
 *  页面细节           卡片操作、懒加载同步、点击反馈、布局微调
 *
 *  设置窗口优先复用页面容器，缺席时自行创建。
 *  用户设置按命名空间分组存放。
 *  壁纸与角色图按相对路径索引，从项目素材目录加载。
 *  内嵌的第三方依赖各自随附许可声明，见文内对应头部；主许可为 GPL-3.0-or-later。
 * ───────────────────────────────────────────────────────────────────────── */
/* ── 静态素材 ──────────────────────────────────────────────────────────────
 * 壁纸与角色图共 20 张，按相对路径索引。
 * 配置中的旧素材路径按文件名解析。
 * ───────────────────────────────────────────────────────────────────────── */
/* 配置升级时保留旧字段原值。 */
