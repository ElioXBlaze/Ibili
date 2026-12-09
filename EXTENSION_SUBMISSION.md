# Ibili · 扩展商店「隐私」页最终应答策略

> 依据 4.1.7 历史归档 Release [`edge-v4.1.7`](https://github.com/ElioXBlaze/Ibili/releases/tag/edge-v4.1.7) 的附件 `Ibili-4.1.7-Edge-Store.zip`（历史包名）中的 `manifest.json`（MV3，version 4.1.7）逐项核对。自 `X.Y.Z.0` 起扩展版统一使用 `extension-v` 前缀与 `Ibili-X.Y.Z.0-Extension-Store.zip` 包名。
> 权限清单：`storage` / `downloads` / `contextMenus`；主机权限 `*://*.bilibili.com/*`、`*://bilibili.com/*`、`*://*.hdslb.com/*`。
> 表单只会出现 manifest 里声明的权限，下面四项与实际完全一致。

---

## ① 单一用途描述

**选：直接填入以下文字（没有选项）**

> 为 bilibili.com 网页版提供统一的界面与播放体验增强：重排首页与设置界面、扩展播放倍速、触控手势、后台画中画、页内搜索、内容屏蔽与视频截帧下载。仅在该站及其子域生效，设置只存本机，不收集、不上传、不共享任何用户数据，不加载或执行远程代码。

English（商店列表 / 认证备注复用）：

> Ibili enhances the interface and playback experience of the bilibili.com desktop website: homepage and settings redesign, extended playback speed, touch gestures, background picture-in-picture, in-page search, content filtering and frame capture. It runs only on bilibili.com and its subdomains. All preferences are stored locally; no user data is collected, transmitted or shared, and no remote code is loaded or executed.

---

## ② 权限理由（逐框粘贴）

**storage 理由**

> 仅在浏览器本地保存用户自己的偏好：界面语言、主题与壁纸、倍速与音量记忆、快捷键改键、屏蔽名单、首次启动状态，以及用户主动导出的配置。这些数据只用于恢复本机设置，不上传服务器、不同步到云端、不与第三方共享，也不用于分析或广告。没有该权限，用户每次打开页面都会丢失全部设置。

**downloads 理由**

> 仅在用户主动点击「导出全局设定」「保存截帧」或「下载无水印直链」时，把 JSON 配置、当前视频画面或用户已有权播放的媒体文件保存到本机下载目录。下载由用户显式触发，扩展不会自动、批量或后台下载任何内容，也不读取、修改或上报用户的下载记录。

**contextMenus 理由**

> 仅在 bilibili.com 及其子域的页面上，把脚本在页面内注册的自检 / 工程菜单命令呈现在浏览器右键菜单中，让用户不打开设置面板即可调用诊断、导出、重载等功能。菜单项通过 `documentUrlPatterns` 限定在 B 站域名下出现，点击后只作用于当前 B 站标签页，不读取其他标签页内容、不记录用户操作。

**主机权限理由**

> 扩展只在 manifest 声明的 bilibili.com 子域（www / search / m / t / space / message / member / account / passport / music.bilibili.com）注入内容脚本并重排页面；对 api.bilibili.com、api.live.bilibili.com、api.vc.bilibili.com、app.bilibili.com、s.search.bilibili.com、passport.bilibili.com 的请求仅用于调用 B 站自己的接口，实现收藏、稍后再看、一键三连、搜索联想与视频直链读取，且只在用户触发对应功能时发起；`*.hdslb.com` 是 B 站自有 CDN，用于加载页面图片与视频资源。扩展不读取浏览历史、不访问其他网站、不向任何第三方服务发送数据。全部壁纸、角色图、图标与播放器代码随包内嵌，不请求外部 CDN。

---

## ③ 你在使用远程代码吗？

**选：否，我没有使用远程代码**（截图里已默认选中，保持）

「理由」框填：

> 扩展的全部 JavaScript、CSS 与依赖都随 zip 包提交并通过包内文件静态引用。没有 `<script src="https://…">`、没有从 CDN 动态 import 模块、没有 fetch 远程 JS/Wasm 后执行、没有 eval / new Function 求值字符串。包内含一段 flv.js 源码字符串，运行时转成 `blob:` URL 后由页面 import 加载；该源码随包分发、不是从网络获取、不经 eval。运行时只与 B 站自身域名交换数据，接口返回的是数据，不会作为代码执行。

**已为本项清掉的三个隐患**（修正后的 zip 里已完成）：
- 删掉对 `https://api.github.com/.../releases/latest` 的版本检查请求（原 manifest 未声明该主机权限，运行时必失败）；
- 删掉 Blob 创建失败时回退到 `https://ibili.app/runtime/flvPlayer.js` 的远程 .js 分支；
- 全包扫描：`eval` 0、`new Function` 0、外部 JS/Wasm URL 0、`cdn.jsdelivr.net` / `picsum.photos` / `contrib.rocks` 0。

---

## ④ 数据使用量

**九个复选框全部不勾**：个人身份信息、健康信息、财务和付款信息、身份验证信息、个人通信、位置、Web 历史记录、用户活动、网站内容。

依据：表单披露的是「从用户处收集并传输或存储到服务端」的数据。扩展在本机读取并修改 B 站当前页面的 DOM 属于功能本身，不上传、不留存、不共享；B 站接口调用是用户主动触发的功能请求，接收方是 bilibili.com 本身；IP 属地显示的是 B 站接口返回值，没有调用定位 API。导出配置已不再包含 Cookie / 登录凭据。全包无遥测、埋点、崩溃上报与第三方统计 SDK。

---

## ⑤ 隐私策略 URL

**填：**

```
https://github.com/ElioXBlaze/Ibili/blob/main/PRIVACY.md
```

该文件已随本次提交放在仓库根目录，未登录 GitHub 即可公开打开，内容与本策略一致（中英双语）。不填本地路径、localhost 或需登录的页面。

---

## ⑥ 我证明以下披露内容属实

**三项全部勾选**：

- 除已批准的用例外，我不会将用户数据出售或传输给第三方 ✅
- 我不会出于与我的商品的单一用途无关的目的使用或传输用户数据 ✅
- 我不会使用或传输用户数据来确定信用度或用于贷款目的 ✅

---

## ⑦ 认证测试说明（下一步页面）

> 安装后打开 https://www.bilibili.com/ ，首次运行会弹出语言选择；在站点设置窗口可切换主题、调整倍速、使用页内搜索。播放页的「截帧」「无水印直链下载」需用户主动点击。收藏、稍后再看、一键三连需登录 B 站账号后才会向 B 站接口发起请求；未登录状态下其余功能可正常测试，无需提供测试账号。扩展不加载远程代码，全部逻辑与素材随包分发，源码与构建说明见 https://github.com/ElioXBlaze/Ibili 。桌面键鼠环境下触控手势不会触发，属预期行为。

---

## 提交前必查（重要）

1. **用修正后的 zip 重新上传 Partner Center 包**。本轮修了 6 处：删 GitHub 版本检查请求、删远程 flv.js 回退、QQ 群跳转改纯群号（含 22 条多语文案）、导出配置不再含 Cookie、options.html 的「素材走 CDN」旧文案、包内 PRIVACY.md 与 manifest 对齐。
2. **若 Partner Center 已上传过 4.2.2.0 包**：后续再改内容时，需把 `manifest.json` 的 `version` 继续递增（如 4.1.8.0）再重新打包上传，否则版本号冲突。本包 4.2.2.0 相对已发布的 4.1.6 已完成递增。
3. manifest 里**没有** `scripting` 权限（包内旧 PRIVACY.md 曾误写，已删）；表单也不会出现这一项。
4. 主机权限已收窄到 B 站域，**没有** `<all_urls>`，不要额外加权限。
5. 包内 `src/core/ibili.core.js` 与 `src/01-config.js` 为压缩/内嵌大文件，微软政策禁止不可审阅的混淆代码；如审核要求，提供本仓库源码与 `README-EXTENSION.md` 的构建说明。
6. 关于页有作者公开主页链接（B 站空间 / 项目主页 / 小红书），仅在用户主动点击时打开，不是自动请求，无需在数据使用里申报。

> **适用范围提醒**：`PRIVACY.md` 放在仓库根目录，公开可读。仓库里同时挂着单文件用户脚本 `Ibili.user.js`，两种分发形态的网络行为不同，PRIVACY 里的「适用范围」一节已分别说明。审核员看到的是**扩展包**那一版口径，不会与用户脚本混淆。

---

## ⑥ 11 语商店清单（本轮新增）

扩展包已改为 `manifest.json` 使用 `__MSG_extensionName__` / `__MSG_extensionDescription__`，配 `default_locale: zh_CN` 和 11 份 `_locales/<locale>/messages.json`，文案与脚本版头部 11 语 `@description` **逐字一致**。Partner Center 的 Store listings 语言列表是从包的 `_locales/` 目录读出来的，上传新包后会列出 11 条，每条都要单独填详细描述 / 徽标 / 截图。

- 11 个目录：`zh_CN` / `zh_TW` / `zh_HK` / `en` / `ja` / `ko` / `es` / `th` / `vi` / `id` / `ru`
- 扩展名 11 语统一为 `Ibili`；短描述已随包提供，商店里那条「描述」是详细描述，仍需逐语填写
- 逐字段规格、中英详细描述、搜索词、提交顺序见仓库外的商店清单填写文案；仓库内 11 语 README 也可作为各语详细描述素材
- `zh_HK` 不是 Chromium 标准 locale：若商店只列出 10 条，用「Add/remove languages → Manage additional languages」手动补一条 `Chinese (Traditional, Hong Kong)` 清单即可凑齐 11 条，包内 `zh_HK/messages.json` 保留不影响加载
- 隐私页所有选项与理由**不变**：远程代码「否」、数据使用九项全不勾、三项声明全勾、隐私策略 URL 指向仓库 `PRIVACY.md`

