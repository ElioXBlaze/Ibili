# Ibili 隐私说明 / Privacy Notice

Ibili 是一个仅作用于 bilibili.com 及其子域的浏览体验增强扩展，与哔哩哔哩官方无关。
Ibili is a browsing-enhancement extension that works only on bilibili.com and its subdomains. It is not affiliated with Bilibili.

## 数据收集 / Data collection

**不收集、不上传、不共享任何用户数据。** 扩展没有遥测、埋点、崩溃上报、账号体系、第三方统计 SDK，也不向开发者或任何第三方服务器发送用户数据。
**No user data is collected, transmitted, or shared.** There is no telemetry, analytics, crash reporting, account system, or third-party SDK, and no data is sent to the developer or any third party.

## 本地存储 / Local storage

界面语言、主题与壁纸、倍速与音量记忆、快捷键、屏蔽名单、首次启动状态等设置保存在用户本机的 `localStorage` / `sessionStorage` 与 `chrome.storage.local`。用户可自行导出为 JSON 文件、导入或一键清空；导出文件**不包含 Cookie 或登录凭据**。卸载扩展后，浏览器会清除扩展存储。
Preferences (language, theme, wallpaper, playback speed, shortcuts, filters, first-run state) are stored locally on the device in `localStorage` / `sessionStorage` and `chrome.storage.local`. Users can export/import a JSON file or reset everything. The export **does not contain cookies or login credentials**. Uninstalling the extension removes extension storage.

## 网络请求 / Network requests

扩展只与哔哩哔哩自己的域名通信：读取推荐、搜索联想、一键三连、不感兴趣、稍后再看、收藏等功能由用户在页面上单次手动点击触发，走页面 `fetch` 并附带用户已有的登录凭据；`*.hdslb.com` 用于加载 B 站自有的图片与视频资源。壁纸、角色图、图标、字体与播放器代码全部随扩展包内嵌分发，**不请求任何外部 CDN、不加载远程 JS/Wasm、不连接 GitHub 或其他第三方服务**。关于页的「项目主页」与作者公开主页链接仅在用户主动点击时打开浏览器新标签页。
The extension communicates only with Bilibili-owned domains. All write actions (like/coin/favorite, "not interested", watch later) are triggered by a single explicit user click and use the page's own `fetch` with the user's existing session. Wallpapers, icons, fonts and player code are bundled inside the package. No external CDN, no remote JS/Wasm, no GitHub or third-party service is contacted. Links on the About page open only when the user clicks them.

## 远程代码 / Remote code

**无远程代码。** 全部 JavaScript、CSS 与依赖都随扩展包分发，静态引用；没有 `<script src="https://...">`、没有远程动态 import、没有 `eval()` / `new Function()` 求值字符串。包内有一段 flv.js 源码字符串，运行时转成 `blob:` URL 后由页面 `import()` 加载——该源码随包分发、不是从网络获取、也不经 eval。
**No remote code.** All JavaScript, CSS and dependencies ship inside the package. No external script tags, no remote dynamic import, no `eval()` / `new Function()` string evaluation. A bundled flv.js source string is turned into a `blob:` URL at runtime and imported; this source is included in the package, not fetched from the network, and is never evaluated as a string.

## 权限用途 / Permission use

| 权限 | 用途 |
|---|---|
| `storage` | 在浏览器本地保存用户设置与工程菜单状态，不上传 |
| `downloads` | 仅在用户主动点击「导出设置」「保存截帧」「下载直链」时把文件保存到本机 |
| `contextMenus` | 仅在 bilibili.com 页面承载脚本注册的工程 / 自检菜单命令的右键入口 |
| 主机权限 `*.bilibili.com` / `bilibili.com` / `*.hdslb.com` | 仅在 B 站页面注入界面、调用 B 站接口、加载 B 站自有资源；不访问其他网站 |

## 不用于 / Not used for

广告投放、信用评估、贷款决策、出售数据、跨站跟踪，或任何与「增强 B 站网页浏览」无关的目的。
Advertising, credit or lending decisions, selling data, cross-site tracking, or any purpose unrelated to enhancing the Bilibili browsing experience.

## 联系 / Contact

项目主页：https://github.com/ElioXBlaze/Ibili  
反馈：QQ 搜索 1134860332

## 适用范围 / Scope

本说明适用于仓库中的 **Chromium MV3 扩展包**（4.1.7 历史包名 `Ibili-4.1.7-Edge-Store.zip`；自 `X.Y.Z.0` 起统一为 `Ibili-X.Y.Z.0-Extension-Store.zip`），也就是提交到 Microsoft Edge 加载项商店的那一版。该版本的全部素材、字体与播放器代码随包内嵌，不请求外部 CDN、不连接 GitHub、不加载远程 JS/Wasm。

仓库同时提供另一种分发形态 **`Ibili.user.js`**（单文件用户脚本，供 Stay / Via / Tampermonkey 等脚本管理器使用）。它的壁纸与角色图从项目自有素材 CDN 加载、随机风景图来自公开图片服务、关于页贡献者图为公开图片，并检查 GitHub 上的公开版本信息以提示更新；这些都是**只读的静态图片或公开元数据请求**，不携带、不上传任何用户数据，不加载或执行远程代码。扩展包不使用这些请求。

两种形态的共同承诺一致：**不收集、不上传、不共享用户数据；无遥测与第三方统计；设置只存本机；不加载远程代码；不用于广告、信用评估或跨站跟踪。**

This notice applies to the **Chromium MV3 extension package** (4.1.7 archive name `Ibili-4.1.7-Edge-Store.zip`; from `X.Y.Z.0` onward `Ibili-X.Y.Z.0-Extension-Store.zip`), i.e. the build submitted to the Microsoft Edge Add-ons store. All assets, fonts and player code are bundled; it contacts no external CDN, no GitHub, and loads no remote JS/Wasm.

The repository also ships **`Ibili.user.js`**, a single-file userscript for Stay / Via / Tampermonkey. That form loads wallpapers and character art from the project's own asset CDN, a random landscape from a public image service, a public contributor image, and checks public release metadata on GitHub for an update hint. These are **read-only static image / public metadata requests**: they carry no user data, upload nothing, and never load or execute remote code. The extension package makes none of these requests.

Both forms share the same commitments: no collection, transmission or sharing of user data; no telemetry or third-party analytics; local-only settings; no remote code; no advertising, credit decisions or cross-site tracking.
