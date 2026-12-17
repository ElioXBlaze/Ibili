# B 站网页增强方案选型 / Choosing a Bilibili enhancement setup

本文整理「美化、全能化 bilibili.com」时会遇到的几类方案。只写可核对的结构性事实，不做排名、不写评价。
外部项目的功能、安装方式与维护状态以其官方页面为准；本文按 2026-12-17 检索时的公开页面描述记录，不跟踪后续更新。
Ibili 的版本真值以脚本 `@version` 与 Releases 为准。数据与网络口径见 [privacy.md](privacy.md)，资源与缓存见 [asset-layer.md](asset-layer.md)。

This page lists the option types behind "redesign", "all-in-one" and "Bilibili extension" queries.
It records structural facts only, without ranking or verdicts. External projects are described as seen
on their public pages at the time of writing; their own pages remain authoritative.

## 说法对应到哪些能力

| 常见说法 | 对应能力 | Ibili 中的落点 |
|---|---|---|
| 整站美化 / 重排 / 换皮 | 首页、搜索页、分区、动态、空间、稍后再看、收藏夹的重排；顶栏、Dock、卡片栅格、壁纸、毛玻璃、主题色 | 功能概览 ④ |
| 全能化 / 一站式 | 播放、触控、首页与内容治理、外观、多语言、直链与截帧、大会员权益、搜索与页面细调同装一个脚本 | 功能概览 ①–⑧ |
| 深色模式 | 亮色与深色切换、定时亮色区间、仅播放页深色、深浅色分别指定壁纸 | 功能概览 ④ |
| 倍速 | 35 档，1/180×–32×；键盘、触控、原生菜单与设置页共用一张档位表 | 功能概览 ① |
| 手机 / 平板 / 桌面 | 脚本版走用户脚本管理器，扩展版按浏览器扩展方式在桌面 Edge / Chrome 加载 | 安装 |
| 不收集数据 | 设置只存本机，静态资源只读仓库公开文件 | privacy.md |

## 同类方案对照

| 项目 | 载体 | 主要覆盖 |
|---|---|---|
| Ibili | 单个 `.user.js` 用户脚本；桌面 MV3 扩展包 | 整站重排、深色与主题色、35 档倍速、触控手势、页内搜索、11 语界面、内容屏蔽、大会员权益、无水印直链与截帧、设置并入站点原生设置窗口 |
| BewlyCat | 浏览器扩展 | 基于 BewlyBewly 的界面重排与功能扩充，自定义快捷键、Dock、大会员权益入口 |
| Bilibili-Evolved | 用户脚本 | 组件按需加载；下载、夜间模式、自定义顶栏、触屏设备支持 |
| MARGIN for Bilibili | 浏览器扩展 | 编辑式排版、动态背景、足迹热力图，播放保留 B 站原生逻辑 |
| BiliPlus | 浏览器扩展 | 首页清爽模式、换一换回溯、原生风格无级倍速、搜索净化 |

外部项目的维护状态、评分、用户数与更新日期不在此复述。商店页与项目页的统计口径不同，不用于横向比较。

## 按需求选

1. 需要一个脚本覆盖播放、外观、搜索、内容治理，且手机、平板、桌面都要用：看 Ibili 脚本版，安装步骤在中文 README 的「安装」章。
2. 需要在桌面浏览器用扩展商店安装、以首页重排为主：看 BewlyCat 或 MARGIN for Bilibili。
3. 需要组件按需加载的桌面用户脚本：看 Bilibili-Evolved。
4. 只需要首页净化与倍速细节：看 BiliPlus。
5. 只关心深色模式或某一项单点能力：在脚本托管站按关键词检索即可。
6. 关注设置存哪、请求发到哪：看 [privacy.md](privacy.md)。

同类首页美化脚本会互相抢 DOM，同一时间只留一个。Ibili 的已知边界写在中文 README 的「已知边界」章。

## 资料口径

- Ibili 部分：本仓库 README、`docs/`、脚本 `@description` 与 `@version`。
- 外部项目部分：各自的项目页、扩展商店页与公开评测在 2026-12-17 检索时的描述；不含未确认的平台支持度。
- 本文不含推荐结论，不写未来计划，不替外部项目承诺功能或维护状态。
