# Ibili 隐私说明 / Privacy Notice

Ibili 是一个仅作用于 bilibili.com 及其子域的浏览体验增强用户脚本，与哔哩哔哩官方无关。
Ibili is a browsing-enhancement userscript that works only on bilibili.com and its subdomains. It is not affiliated with Bilibili.

## 数据收集 / Data collection

**不收集、不上传、不共享任何用户数据。**

> 唯一例外：启用「AI 评论过滤」时，页面上的评论文本会提交给 B 站自有端点 `index-translate.bilibili.com` 做推理；该功能可随时关闭，关闭后不产生任何文本提交。 用户脚本没有遥测、埋点、崩溃上报、账号体系、第三方统计 SDK，也不向开发者或任何第三方服务器发送用户数据。
**No user data is collected, transmitted, or shared.**

> Sole exception: when the AI comment filter is enabled, comment text from the page is sent to Bilibili's own `index-translate.bilibili.com` endpoint for inference. The feature can be disabled at any time; no text is submitted when it is off. There is no telemetry, analytics, crash reporting, account system, or third-party SDK, and no data is sent to the developer or any third party.

## 本地存储 / Local storage

界面语言、主题与壁纸、倍速与音量记忆、快捷键、屏蔽名单、首次启动状态等设置保存在用户本机的 `localStorage` / `sessionStorage` 与 `chrome.storage.local`。用户可自行导出为 JSON 文件、导入或一键清空；导出文件**不包含 Cookie 或登录凭据**。卸载用户脚本不会清除页面 origin 容器内的网站数据（须在站点数据/缓存设置或工程面板清理）。
Preferences (language, theme, wallpaper, playback speed, shortcuts, filters, first-run state) are stored locally on the device in `localStorage` / `sessionStorage` and `chrome.storage.local`. Users can export/import a JSON file or reset everything. The export **does not contain cookies or login credentials**. Uninstalling the userscript removes userscript storage.

## 网络请求 / Network requests

用户脚本的业务请求只发往哔哩哔哩自有域名：读取推荐、搜索联想、一键三连、不感兴趣、稍后再看、收藏等由用户在页面上单次手动点击触发，走页面 `fetch` 并附带用户已有的登录凭据；`*.hdslb.com` 用于加载 B 站自有的图片与视频资源。

界面语言包、壁纸与角色图等**静态素材**从本项目 GitHub 仓库读取（`https://raw.githubusercontent.com/ElioXBlaze/Ibili/<SOURCE>/...` 直连两条资源源分支，`<SOURCE>` 为 `stable-version-source` / `pre-version-source`），版本规则与当期版本以 `docs/versioning.md` 与公开 Release 元数据为准。这些都是**只读的公开静态文件请求，不携带 Cookie、登录凭据或任何用户数据**；简中 / 英两种语言常驻脚本内，其余 9 语按需拉取并缓存在本机。模块文本同样只来自本项目两条源分支，按清单 sha256 校验后在本地装配；不加载第三方 JS / Wasm、不连接第三方服务、无遥测与统计。关于页的「项目主页」与作者公开主页链接仅在用户主动点击时打开浏览器新标签页。
Business requests go only to Bilibili-owned domains; all write actions are triggered by a single explicit user click and use the page's own `fetch` with the user's existing session. Static assets (language packs, wallpapers, character art) are read from this project's own GitHub repository via `https://raw.githubusercontent.com/ElioXBlaze/Ibili/<SOURCE>/...` (two source branches), and the version rule and current version follow `docs/versioning.md` and public release metadata. These are read-only requests for public static files, carrying no cookies, credentials or user data. zh-CN and English ship inside the script; the other 9 languages are fetched on demand and cached locally. Module text also comes only from this project's two source branches, verified against the manifest sha256 and assembled locally; no third-party JS/Wasm, no third-party service, no telemetry. Links on the About page open only when the user clicks them.

## 远程代码 / Remote code

**无第三方远程代码。** 脚本版启动器只保留装配骨架与可见诊断；功能代码由启动器运行时从本项目 `stable-version-source` / `pre-version-source` 两条源分支（经 `jsdelivr@<commit>` 不可变前缀）拉取 19 个传输切片，按 `probe.manifestSha256`、每块 sha256、拼串 sha256 三层校验后，**一次 `(0,eval)`** 装配出与完整主脚本逐字节相同的本地产物。缓存是本机的 IndexedDB 内容寻址（`ib-mod-v3/<通道>/chunks`），可随时清除重建。没有 `<script src="https://...">`、没有第三方动态 import；一次字符串求值执行的是**本项目源、已校验的本地拼串**，不是第三方远程代码。包内 flv.js 源码字符串随源分支模块分发，运行时转 `blob:` URL 由页面 `import()` 加载。
**No third-party remote code.** The userscript launcher keeps only the assembly skeleton and visible diagnostics; at runtime it fetches 19 transport slices from this project's two source branches via an immutable `jsdelivr@<commit>` prefix, verifies three layers of sha256, then assembles the byte-identical local bundle with **one `(0,eval)`** call. Caching is local IndexedDB content-addressing only.

## 权限用途 / Permission use

| 权限 | 用途 |
|---|---|
| `GM_getValue` / `GM_setValue` | 在浏览器本地保存用户设置与语言包缓存，不上传 |
| `fetch` + `@connect` | 仅用于从本项目两条源分支读取 probe / 清单 / 传输切片与公开静态语言包，以及访问 B 站业务接口 |
| `GM_download` | 仅在用户主动点击「导出设置」「保存截帧」「下载直链」时把文件保存到本机 |
| `GM_registerMenuCommand` | 在脚本管理器菜单中注册工程 / 自检命令入口 |
| `@match *.bilibili.com` | 仅在 B 站页面注入界面，不作用于其他站点 |

## 不用于 / Not used for

广告投放、信用评估、贷款决策、出售数据、跨站跟踪，或任何与「增强 B 站网页浏览」无关的目的。
Advertising, credit or lending decisions, selling data, cross-site tracking, or any purpose unrelated to enhancing the Bilibili browsing experience.

## 联系 / Contact

项目主页：https://github.com/ElioXBlaze/Ibili  
反馈：QQ 搜索 1134860332

## 适用范围 / Scope

本说明适用于仓库的 **`Ibili.user.js`** / **`Ibili.preview.user.js`**（两个轻量启动器，供 Stay / Via / Tampermonkey 等脚本管理器使用），二者都位于 `main` 门面分支；发行 / 测试版本由两条源分支的清单与 tag 承重。桌面扩展版（MV3 包）与脚本版为两条独立安装路线，历史扩展附件仅作存档，其说明以该版本随包文档为准。

本版本的静态素材（壁纸、角色图、11 语界面语言包）全部托管在**本项目两条资源源分支**，经 `raw.githubusercontent.com` 只读直连，`api.github.com/contents` 仅作文本末位兜底；语包 / manifest 走 localStorage、壁纸 / 角色图走 IndexedDB，每次启动静默校验 ETag（详见 `docs/asset-layer.md`）。这些请求不携带 Cookie、登录凭据或任何用户数据；模块文本经 sha256 校验后仅在本机装配，不加载第三方远程代码。

共同承诺：**不收集、不上传、不共享用户数据；无遥测与第三方统计；设置只存本机；不加载第三方远程代码；不用于广告、信用评估或跨站跟踪。**

This notice applies to the two lightweight launchers **`Ibili.user.js`** and **`Ibili.preview.user.js`** on the `main` facade branch for Stay / Via / Tampermonkey; release / test versions are carried by the two source branches. The desktop extension (MV3 package) and the userscript are two independent install routes; the historical `edge-v4.1.7` asset is kept only as an archive.

Static assets (wallpapers, character art, 11-language packs) are hosted on this project's two source branches and read through `raw.githubusercontent.com`, with `api.github.com/contents` as a text-only last resort; locale packs / manifest use localStorage, images use IndexedDB, and ETag is checked once per launch (see `docs/asset-layer.md`). These requests carry no cookies, credentials or user data; module text is sha256-verified and assembled locally only, with no third-party remote code.

Commitments: no collection, transmission or sharing of user data; no telemetry or third-party analytics; local-only settings; no third-party remote code; no advertising, credit decisions or cross-site tracking.

## 站点策略变化时的边界

若目标站点的 CSP 策略在未来收紧到不允许字符串执行，脚本版的装配可能无法完成；出现这种情况时可改用扩展版的静态文件形态。本说明不宣称对任何站点绝对支持或绝对不支持。


## 脚本版启动器的远程装配（2.0.0.0 起）

脚本版采用「启动器 + 仓库源」协作：启动器本身不携带功能代码，运行时从本仓库源分支
（`stable-version-source` / `pre-version-source`，经 jsDelivr 不可变版本 URL 与 raw 主通道）
拉取清单与传输切片，用**一次字符串求值**装配出与 4.3.8.0 时期完整主脚本逐字节相同的产物，
并按清单 sha 做三层完整性校验后执行。所有拉取只读取代码与静态素材，不上传任何用户数据；
缓存只存本机 IndexedDB，可随时清除后重建。

若页面策略禁止字符串求值，启动器不会静默失败：它在页面显示可见提示并引导改用
**扩展版**（功能资源全部随包在本地，无远程代码拉取、无字符串求值）。
扩展版由浏览器/商店按整包机制更新，不走网页侧网络拉取。
