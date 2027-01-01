# 10.2 · 探索回合（第十轮第二场，协议 1–4）

## 开局查资料（解 10.1 挂账）

- **CI 日志取证**：GitHub 官方日志下载端点是 302→临时地址（1 分钟有效）；细粒度 token 需
  `Actions: read` 且显式授权仓库，权限问题常被藏成 404。[citation:11][citation:13][citation:22]
  实测本环境 403 的 body：`results-receiver.actions.githubusercontent.com` 与
  `productionresultssa2.blob.core.windows.net` 上 `policy_default_denied` / `No policy rule matched`
  —— 是**出口策略**，不是 token 权限；管理员 PAT 一样过不去。artifact 下载端点同样 403，
  但 artifact 大小回读成功（466 B），反证 step 11 输出极短。
- **Stay / WebKit**：Stay 官方 API 明确列 `unsafeWindow`；`WKContentWorld.world(name:)` 可建自定义
  隔离世界，`WKUserScript(..., in: WKContentWorld)` 决定脚本世界，`.page` 是页面世界。[citation:12][citation:15][citation:19]
  10.1 的 `unsafeWindow.eval` 桥方向成立，但真 Stay 行为仍未实测，不冒充结论。
- **毛玻璃物理**：`backdrop-filter` 不支持 `blur(var(--x))` 这种变量插值（静默失效）；
  父级 backdrop root（opacity / filter / transform / clip-path）会让玻璃"装了但看不出来"；
  把整条 filter list 放进变量 `var(--ib-filter-glass-1)` 合法，血肉正是这么写的。[citation:17][citation:24][citation:26]
- **jsDelivr purge 403** 与日志/artifact 403 同属出口策略形态；403 排查先做单变量对照，
  不把"页面 403"直接归因为权限。[citation:18]

## 视觉实机：为什么"只有设置菜单变成毛玻璃"

真 Chromium 真 `www.bilibili.com` + 脚本版启动器，三态双盲 + 截图肉眼看：

| 态 | `--ib-filter-glass-1` | 设置 ref | 启动器补片 | 顶栏/卡片 computed |
|---|---|---|---|---|
| A 首启引导页 | `none` | false | 无 | 0 命中 |
| B 首启引导页·开 | `blur(20px) saturate(180%)` | true | 1 主 + 2 shadowRoot | 4 项非 none，但 B/C 截图差 37px |
| A' 跳过引导·真实首页 | `none` | false | 无 | 0 命中，12 张卡片全扁平 |
| B' 真实首页·开 | 同上 | true | 1 主 + 2 shadowRoot | 顶栏 + 12 卡片 `blur(20px) saturate(1.8)` |
| C' 真实首页·关 | `none` | false | 修前残留 2 shadowRoot | 顶栏/卡片回 `none` |

**睁眼抓到的两个真问题**：
1. 首启语言选择引导页是白底遮罩，直接在引导页测玻璃会得出"玻璃完全无效"的假结论
   （B/C 差 37 像素）；必须点 Skip 进真实首页才测得到东西。
2. 关闭路径只清主 document 的 `#ib-elastic-glass-css`，**2 个 shadowRoot 里的补片残留**，
   关了还在 —— 正是"联动不行"的一种实物形态。

## 本回合落库（真实仓库）

- 启动器玻璃补片改**源侧真值自适应**：以 `:root.disable-frosted-glass` 与
  `--ib-filter-glass-1`（`f==='none'` 判空）为主、设置 ref 为粘性辅证；
  关闭路径 `purge()` 同时清主 document 与全部 shadowRoot；
  `R.glass` 逐态写入 `data-ib-boot`（on/varOn/rootOff/refOn/purged/roots），动态监测可复查。
- CI `validate.yml`：step 11 `set -o pipefail | tee /tmp/ib_validate.log`；
  失败时把 `[FAIL]` 行用 runner 原生 `::error::` 翻成 check-run annotation，
  **判据与门禁一字未动**，只加可观测性；`validate-repo.py` 新增玻璃补片/world 桥静态判据。
- 双盲实验脚本与结果、截图、日志随本回合证据归档。

## 修复后双盲复核（真机，非沙盒）

A `glass.on=false / elastic 0` → B `on=true / patched 1 / roots 2`，
顶栏与 12 张卡片 computed `backdrop-filter: blur(20px) saturate(1.8)`、
`background: rgba(255,255,255,.68)` → C `on=false / purged 3 / roots 0`，
computed 全回 `none`，B→C 像素差从修前的 37 升到 2923（关闭真的有视觉回退）。
`phase=done / req=31 / world=page-or-direct` 全程稳定。

## 不冒充的部分（辩证）

- 12 个清单目标里只有顶栏三件套与 `.bili-video-card` 在真实首页命中 computed 玻璃；
  `.ib-panel` / `.ib-stage` / `.ib-settings-surface` 等 0 命中；2 个 shadowRoot 补片已注入但
  内部元素玻璃效果未逐项验到（探针只覆盖 5 个选择器）。**全域玻璃尚未完全达成**，如实登记。
- `unsafeWindow` 桥仍是资料层结论 + 逻辑判据，真 iOS Safari + Stay 未跑。
- CI step 11 仍 failure；annotation 取证已落库待下一轮回读，不能提前写"已定位红灯判据"。
- 扩展版不含启动器补片（静态 js[] 注入形态），扩展版毛玻璃如何升级仍未落实。
- 三启动器两源最终交付、tag / Release 未动，等评定轮。

## 评级与监测（动态但不虚高）

**A− 维持 / NO-GO 维持 / 高频次维持**：毛玻璃"开则全域、关则干净"拿到真机前后对照，
CI 取证通道换了可走的路；但全域覆盖不全、Stay 真机、扩展版升级、CI 红灯判据都还欠着，
不上调评级；下回合优先回读 annotation 拿具体 `[FAIL]` 行。
