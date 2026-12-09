# Ibili 4.2.2.0 · Chromium MV3 扩展壳

这是从正式 4.2.2.0 单文件用户脚本（8.86 MB / 26,619 行 / 59 个顶层 IIFE）拆出来的**可加载扩展框架**。
主脚本本体没有被重写，只做了 3 处必要手术，其余按原顺序切片。

## 目录

```
manifest.json                 MV3 清单；11 个 @match / 4 个 @exclude / 11 个 @connect 已搬运
src/00-gm-shim.js             MAIN world：GM_* + unsafeWindow + __IB_GET_EXT_URL__
src/01-config.js              素材与版本配置（原 220-276 行，assetRoot 改为可注入）
src/02-prelude.js             启动迁移与字段兼容（原 72-219 行）
src/core/ibili.core.js        主体，单文件（与油猴版执行顺序完全等价）
src/01-config.js              24 张壁纸/角色图内嵌 data URI + 素材别名解析
src/bridge.js                 ISOLATED world：postMessage <-> chrome.* 唯一转发点
service-worker.js             菜单 / 下载 / 跨站兜底 / 导出导入 / 恢复出厂
options.html · options.js · options.css   工程菜单与数据入口
icons/16|32|48|128.png        从 @icon base64 解出
（24 张原始素材与下载校验记录为开发留档，已内嵌进 `src/01-config.js`，不随商店包分发）
_locales/<11 语>/messages.json   manifest 的 __MSG_ 文案（与脚本版 @description 逐字一致）
build-info.json                切分与改动记录
PRIVACY.md                     提交商店用的隐私说明
```

## 加载步骤

1. Edge 打开 `edge://extensions`，开启「开发人员模式」。
2. 点「加载解压缩的扩展」，选**本目录**（不是 zip）。
3. 打开 `https://www.bilibili.com/`，确认语言选择 / Dock / 设置窗口出现。
4. 控制台跑 `__BP_UI_API__.deviceCheck()`、`__BP_I18N_AUDIT__()`；工程菜单在扩展选项页与页面右键菜单里。
5. 交付商店时，把本目录内容打成 zip，**manifest.json 必须在 zip 根目录**（不要套外层文件夹）。

## 三处手术（其余零改动）

| 位置 | 原 | 现 | 原因 |
|---|---|---|---|
| webpack runtime ×2 | `new Function("return this")()` | `(function(){return globalThis})()` | MV3 默认 CSP 无 `unsafe-eval` |
| `Fme()` | `import(qr.runtime.getURL(e))` | **保持原样** | 脚本自带 `installIbBridge` 把该路径映射到内嵌 `__IB_FLV_SOURCE__` 的 Blob URL，真实 flv.js 已内嵌 |
| 素材根 | 硬编码 CDN | 24 张图内嵌为 `data:image/*;base64` | 零远程、零 CSP 风险、零注入时序竞态 |
| manifest 文案 | 硬编码 name / description | `__MSG_extensionName__` / `__MSG_extensionDescription__` + `default_locale: zh_CN` + 11 份 `_locales/` | Partner Center 从包里读出 11 种商店语言 |
| 随机风景 | `picsum.photos` | 从随包 9 张场景图随机取一张 | 保持「每次随机」语义 |
| 贡献者图 | `contrib.rocks` | 内嵌 `contributors.svg` | 零远程 |

`installIbBridge(globalThis, __IB_ASSETS__, __IB_FLV_SOURCE__)` 会在 document-start 设置
`globalThis.chrome / browser`（`runtime.id = ibili@runtime`、`getURL = assetUrl`），
脚本自带 10 个 UI 资源同样是内嵌 data URI。因此扩展壳**不需要** `web_accessible_resources`，
页面也不会加载 `chrome-extension://` 资源。

`eval(` 与 `createElement('script')` 原本就没有，无需处理。

## 为什么只切成 5 片

词法扫描显示主体只有 **34 个顶层换行**，其中 0.12→5.53 MB 是**一个不可分割的 webpack IIFE**，
在顶层语句边界之外再切就会破坏语法。所以 5 片（5.69 / 0.59 / 1.35 / 0.48 / 0.65 MB）是
「保持执行顺序与单文件完全等价」的物理上限。所有切片均通过 `node --check`。

## 已知限制（必须真机验证）

- **桌面行为**：原脚本为 iPad Safari 写，`webkit` 前缀 1035 处、`visualViewport` / `100dvh` 壁纸贴底、
  长按触控 HUD、140px 拖角安全区都需要桌面回归；README 原文也写「桌面浏览器未验证」。
- **动态 import**：由脚本自带 Blob URL 机制处理（真实 flv.js 已内嵌），不走 `chrome-extension://`，
  已在 Chromium 实测 `browser.runtime.getURL('runtime/flvPlayer.js')` 返回 `blob:` 且可 import。
- **GM_xmlhttpRequest**：页面 `fetch` 优先（保 B 站登录 Cookie），CORS 失败才转 Service Worker；
  SW 的跨站请求**不带 B 站登录态**，这正是原 README 记过的坑，未谎称解决。
- **远程素材**：已全部本地化。`manifest.host_permissions` 只剩 B 站相关域名；
  `cdn.jsdelivr.net`、`picsum.photos`、`contrib.rocks` 三条外链已从代码中移除。
- **GM 存储**：同步 API 只能落到 `localStorage` 的 `ib:gm:` 命名空间；导出/导入会连同页面 `ib:*` 键一起收。
- **包体积**：24 张原图共约 12 MB，base64 后 `src/01-config.js` 约 18 MB，zip 约 9 MB（高度可压缩）。
- **许可证**：主脚本头为 `GPL-3.0-or-later`，与商店提交材料保持一致。

## 商店提交要点

- Edge 自 2022-07 起不接受新 MV2 扩展，本包为 MV3。
- `world: "MAIN"` 需要 Chromium 111+，已写 `minimum_chrome_version`。
- Privacy 页：单一用途、逐条权限理由、远程代码答「否」（JS 全部随包）、数据使用、隐私政策 URL。
- 认证说明写清「一键三连 / 不感兴趣」是用户单次手动点击触发，无循环自动化、不伪造互动、不绕过付费。

## 商店提交前修正（与仓库 PRIVACY.md 对齐）

- 删除对 `api.github.com` 的版本检查请求（manifest 未声明该主机权限，运行时必失败）；
- 删除 Blob 创建失败时回退到远程 `flvPlayer.js` 的分支，确保「无远程代码」声明成立；
- QQ 群跳转链接改为纯群号 `1134860332`，22 条多语文案同步；
- 导出的配置不再包含 Cookie / 登录凭据；
- `PRIVACY.md` 与 manifest 权限清单对齐（移除未声明的 `scripting`）；
- `options.html` 中「素材走 CDN」的旧文案更正为「素材随包内嵌」。

逐项应答见本分支 `EXTENSION_SUBMISSION.md`。


## 4.2.2.0 相对 4.1.7 扩展包的变化

- **24 张素材随包内嵌**：取自 `v4.2.2.0-assets` 的 `assets/`，24 张与 4.1.7 包逐字节一致，新增 2 张 Iris 角色图 + 2 张月夜场景图（含缩略图）。
- 新增 `IB_IRIS_NAMES` 11 语命名表与 45 行 `document-start` 顶栏遮罩 IIFE。
- 重放 2 行发布态补丁：`picsum` → `__IB_RANDOM_SCENE__`、GitHub 版本检查停用；`contrib.rocks` → 包内 getURL。
- 随包附 4 份权利文本（LICENSE / 版权声明.md / 艾尔丽丝.md / assets-iris-版权.txt）。

- core 换为正式 4.2.2.0 主脚本（L332 起），跨 4.1.8.0 / 4.1.9.0 / 4.1.10.0 / 4.2.0.0 / 4.2.1.0 全量带入，单文件保持执行等价。
- 版本号全包升至 4.2.2.0（manifest 必须递增）；`sig` 布局缓存键同步升级，旧缓存自然失效一次。
- 11 语 `_locales/*/messages.json` 改为扩展版口径短描述（素材随包内嵌、设置只存本机），逐语 ≤132。
- 重放 2 行发布态补丁：`picsum.photos` → 随包随机场景图、`api.github.com` 版本检查停用、`contrib.rocks` → 包内 `contributors.svg`。
- 权限、主机权限、matches/excludes、图标、24 张内嵌素材、隐私口径均未变化。
