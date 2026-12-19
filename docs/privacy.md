# Ibili 隐私说明 / Privacy Notice

Ibili 仅作用于 bilibili.com 及其子域，与哔哩哔哩官方无关。
Ibili works only on bilibili.com and its subdomains. It is not affiliated with Bilibili.

本文件描述**单文件用户脚本**（`Ibili.user.js`，`main` 稳定通道与 `preview` 先行通道）的行为。
浏览器扩展版另见 `extension` 分支的 `PRIVACY.md`，两者口径不同：扩展版资源随包内嵌、运行时不读仓库。
This notice covers the single-file userscript. The MV3 extension build has its own `PRIVACY.md`
on the `extension` branch: its assets ship inside the package and it never reads the repository at runtime.

## 数据收集 / Data collection

**不收集、不上传、不共享任何用户数据。**
唯一例外：启用「AI 评论过滤」时，页面上的评论文本会提交给 B 站自有端点 `index-translate.bilibili.com` 做推理；该功能可随时关闭，关闭后不产生任何文本提交。用户脚本没有遥测、埋点、崩溃上报、账号体系、第三方统计 SDK，也不向开发者或任何第三方服务器发送用户数据。
**No user data is collected, transmitted, or shared.**
Sole exception: when the AI comment filter is enabled, comment text from the page is sent to Bilibili's own `index-translate.bilibili.com` endpoint for inference. The feature can be disabled at any time. There is no telemetry, analytics, crash reporting, account system, or third-party SDK, and no data is sent to the developer or any third party.

## 本地存储 / Local storage

界面语言、主题与壁纸、倍速与音量记忆、快捷键、屏蔽名单、首次启动状态等设置保存在用户本机的 `localStorage` / `sessionStorage` 与 GM 存储。用户可自行导出为 JSON 文件、导入或一键清空；导出文件**不包含 Cookie 或登录凭据**。
静态资源另有一层**页面 origin 容器级缓存**：语包 / 清单存 `localStorage`，壁纸与角色图 Blob 存 `IndexedDB`。**卸载用户脚本不会清掉这层网站数据**，需在 Stay → 设置 → 网站数据 / 清除缓存中删除，或用控制台 `__IB_ASSETS__.purge()`、工程面板「重新同步资源」清理。
Preferences and static-asset caches are stored locally on the device in `localStorage`, `sessionStorage`, GM storage and `IndexedDB`. Users can export/import a JSON file or reset everything; the export **does not contain cookies or login credentials**. The asset cache is website data of the page origin: **uninstalling the userscript does not remove it**. Clear it via Stay → Settings → Website data, `__IB_ASSETS__.purge()` or the "resync assets" entry in the engineer panel.

## 网络请求 / Network requests

业务请求只发往哔哩哔哩自有域名：读取推荐、搜索联想、一键三连、不感兴趣、稍后再看、收藏等由用户在页面上单次手动点击触发，走页面 `fetch` 并附带用户已有的登录凭据；`*.hdslb.com` 用于加载 B 站自有的图片与视频资源。
静态资源（11 语界面包、扩展接入预置图标、壁纸与角色图、`assets/manifest.json`、`assets/version.json`）**直连本项目 GitHub 仓库 `main` 分支**读取，主根为 `raw.githubusercontent.com`，备根为 `github.com/.../raw/main`，`api.github.com/contents` 仅在前两根全失败时作文本末位兜底。版本检查读取仓库内的 `assets/version.json`（必要时用 raw 应急根纠正 CDN 缓存滞后），不再请求 GitHub Release 元数据接口。简中 / 英两种语言常驻脚本内，其余 9 语按需拉取并缓存在本机；**每次启动静默校验一次 ETag**，发现内容更新自动替换缓存。这些都是只读的公开静态文件请求，**不携带 Cookie、登录凭据或任何用户数据**；不加载远程 JS / Wasm、不连接第三方 CDN、无遥测与统计。关于页的「项目主页」与作者公开主页链接仅在用户主动点击时打开新标签页。机制详见 `docs/asset-layer.md`。
Business requests go only to Bilibili-owned domains; all write actions are triggered by a single explicit user click and use the page's own `fetch` with the user's existing session. Static assets are read **directly from this project's `main` branch** via `raw.githubusercontent.com`, with `github.com/.../raw/main` as backup and `api.github.com/contents` as a text-only last resort; the version pointer is the in-repo `assets/version.json`. zh-CN and English ship inside the script; the other 9 languages are fetched on demand and cached locally. **One silent ETag check runs at each startup** and refreshes the cache when content changes. These are read-only requests for public static files, carrying no cookies, credentials or user data. No remote JS/Wasm, no third-party CDN, no telemetry. See `docs/asset-layer.md`.

## 远程代码 / Remote code

**无远程代码。** 全部 JavaScript、CSS 与依赖都随用户脚本包分发，静态引用；没有 `<script src="https://...">`、没有远程动态 import、没有 `eval()` / `new Function()` 求值字符串。包内有一段 flv.js 源码字符串，运行时转成 `blob:` URL 后由页面 `import()` 加载——该源码随包分发、不是从网络获取、也不经 eval。
**No remote code.** All JavaScript, CSS and dependencies ship inside the package. No external script tags, no remote dynamic import, no `eval()` / `new Function()` string evaluation. A bundled flv.js source string is turned into a `blob:` URL at runtime and imported; this source is included in the package, not fetched from the network.

## 权限用途 / Permission use

| 权限 | 用途 |
|---|---|
| `GM_getValue` / `GM_setValue` | 在浏览器本地保存用户设置与资源缓存标记，不上传 |
| `GM_xmlhttpRequest` + `@connect` | 读取本项目仓库的公开静态资源、版本指针，以及访问 B 站业务接口 |
| `GM_download` | 仅在用户主动点击「导出设置」「保存截帧」「下载直链」时把文件保存到本机 |
| `GM_registerMenuCommand` | 在脚本管理器菜单中注册工程 / 自检命令入口 |
| `@match *.bilibili.com` | 仅在 B 站页面注入界面，不作用于其他站点 |

新增资源根时才加 `@connect` 授权；删除资源根时同步删授权。当前授权域以脚本头为准。
`@connect` entries are added only for domains actually requested; see the script header for the current list.

## 不用于 / Not used for

广告投放、信用评估、贷款决策、出售数据、跨站跟踪，或任何与「增强 B 站网页浏览」无关的目的。
Advertising, credit or lending decisions, selling data, cross-site tracking, or any purpose unrelated to enhancing the Bilibili browsing experience.

## 联系 / Contact

项目主页：https://github.com/ElioXBlaze/Ibili
反馈：QQ 搜索 1134860332

## 适用范围 / Scope

本说明适用于仓库的 **`Ibili.user.js`**（单文件用户脚本，供 Stay / Via / Tampermonkey 等脚本管理器使用），即 `main` 稳定通道与 `preview` 先行通道发布的正式 / 测试版本。浏览器扩展版由 `extension` 分支维护、经 `dist` 分支分发成品，其隐私口径以随包的 `PRIVACY.md` 为准；商店应答策略见 `EXTENSION_SUBMISSION.md`。现行资源、通道与发布规则见 `docs/asset-layer.md` 与 `docs/release-spec.md`。
This notice applies to **`Ibili.user.js`**, shipped on both `main` (stable) and `preview` (early) channels. The MV3 extension build is maintained on `extension` and distributed as packaged artifacts on `dist`; its own `PRIVACY.md` is authoritative for that build.

共同承诺：**不收集、不上传、不共享用户数据；无遥测与第三方统计；设置只存本机；不加载远程代码；不用于广告、信用评估或跨站跟踪。**
Commitments: no collection, transmission or sharing of user data; no telemetry or third-party analytics; local-only settings; no remote code; no advertising, credit decisions or cross-site tracking.
