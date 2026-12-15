# Ibili 扩展版 · 构建与加载说明

从单文件用户脚本拆出的 Chromium MV3 扩展框架：严格模块化、资源全本地化、计算分层。

## 模块化结构
```
src/00-gm-shim.js                 GM_* 适配 + 包内资源拦截（GM_xhr 三层链第一层）
src/01-config.js                  24 张图 data URI + --ib-asset-* CSS 变量
src/10-packs.js                   11 语包 / manifest / version 随包文本
src/20-foundation/10-assets.js    __IB_ASSETS__ 资源层（包内语义，无 ETag / 预取）
src/20-foundation/20-observability.js  运行时可观测基线
src/30-i18n/10-boot.js            __IB_REG__ 注册表 + i18n 引导器
src/30-i18n/20-manifest.js        资源清单读取
src/30-i18n/30-config.js          配置升级
src/30-i18n/40-rates.js           35 档倍速唯一权威源
src/30-i18n/50-media.js           IB_MEDIA 真值表 + 顶栏遮罩 + 旧名解析
src/40-core/ibili.core.js         主逻辑（4.3.4.0 L1269 起，逐字节等价）
src/bridge.js                     ISOLATED 消息桥 + Worker 启动
workers/i18n-worker.js            语包预解析与索引（计算线程）
assets/locales/*.json             11 语包原件（Worker 读取）
```
注入顺序由 `manifest.content_scripts[MAIN].js` 锁定，不可重排：
`shim(①) → 资源层包装(②) → core XHR_BRIDGE(③)`。包内资源在 ② 之前被 shim 命中，绝不穿到 fetch。
③ 的 `(0, eval)` 是 try/catch 内既存兼容分支，MV3 下抛错被吞掉，不影响 `Object.defineProperty` 那层。

## 本地化机制
- **语包**：`__IB_PACKS__` 内嵌 11 语 JSON 文本；引导层 `__IB_I18N_BOOT__` 经 GM_xhr → ② 资源层包装 → ① shim 包内分支命中，
  `applyPack` 原地 merge 进 `__IB_REG__` 注册的字典。zh-CN / en 常驻，其余 9 语按需。
- **图片**：`IB_MEDIA` 24 键全是随包 data URI；`--ib-asset-*` CSS 变量同步钉死，切断 core 样式里的远程 fallback。
- **Worker**：ISOLATED bridge 起 `workers/i18n-worker.js`，把 11 语包（约 3.6 MB）的 `JSON.parse` 与索引放到计算线程；
  失败静默降级，不影响主路径。
- 零仓库读取、零版本检查、零 ETag 校验、零外部 CDN 域名；业务请求只发往 B 站自有域。

## 加载
1. Edge 打开 `edge://extensions`，开启「开发人员模式」→「加载解压缩的扩展」→ 选含本文件的目录
2. 打开 B 站（www.bilibili.com），控制台跑 `__BP_UI_API__.deviceCheck()`
3. 检查 Dock / 语言切换 / 设置窗口 / 壁纸；工程面板可看 `assetStats` 与语包索引统计

## 验证口径（本包发布前实测）
- 15 个 JS 全部 `node --check` 通过
- 静态断言 101/101：manifest、10 match / 4 exclude、权限三件套、core 逐字节等价、24 图与 main/assets 一致、
  11 语 ≤132、无外部 CDN 域名、无 GitHub 域拉取调用点、zip 结构
- vm 注入顺序 43/43：按 `js[]` 实跑 10 个前置模块，验证 `__IB_REG__`、资源层九方法、
  三层 GM_xhr 链、语包命中与缓存、9 语切换 `applyPack`、CSS 变量、35 档倍速表、全程零 fetch

## 已知边界
- 真机 B 站点按与桌面触控 HUD / `100dvh` 壁纸贴底仍需实机回归；本包验证为 Chromium 等价模拟
- 旧版本存的 41 档倍速记忆值由 `__IB_RATE_BOUNDS__` 夹到 35 档表内，首次启动请确认不跳档
- `web_accessible_resources` 只为 Worker 开，用 `use_dynamic_url: true`；Worker 创建失败时主路径不受影响

## 规则文件
`docs/release-spec.md`（开发者总纲，四分支逐字相同）与 `docs/naming.md` / `versioning.md` /
`attribution.md` 均为镜像，与 `main` 对应文件逐字相同，随包留档仅供核对，不参与运行时逻辑。
发布 / 命名 / 版本号规则的权威落点分别是 `docs/release-spec.md` / `docs/naming.md` / `docs/versioning.md`。
