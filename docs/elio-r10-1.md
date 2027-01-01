# 10.1 · 探索回合（第十轮第一场，协议 1–4）

## 开局查资料（解上一轮挂账）

- Apple 官方：Safari 注入脚本与网页脚本在**独立世界**运行，网站无法调用扩展函数；WebKit `WKUserScript` 默认 `WKContentWorld.page`，也可指定内容世界。[citation:12][citation:21]
- 用户脚本世界口径：Safari/Stay 下 `@grant none` **不等于 page world**；Stay 官方 API 明确支持 `unsafeWindow` 桥。[citation:16][citation:23]
- MV3：`content_scripts` 的 `world: MAIN` + `run_at: document_start` 在页面脚本前注入，`js[]` 按数组顺序执行。[citation:11][citation:15]
- jsDelivr：分支端点 `s-maxage=43200`（12h），tag/commit 永久 immutable；官方 `purge.jsdelivr.net` 免费接口可消分支陈旧。[citation:13][citation:17]

## 撞出的根因（比原计划重要）

上一版按功能注释/体积边界切的 27 段**不是完整 JS 单元**：脚本版一次 eval 拼串能跑，
扩展版把各段当独立 `js[]` 静态注入时全部语法错 —— 这就是「拉取下来本地运行不行」
「各个模块之间协作不好」的实物形态。真 Chromium persistent context 加载解包扩展的
同形态对照：旧边界 `syms=2 / ib-* CSS=0`；换可执行边界后 `syms=117 / style=17 / ib-* CSS=12`、
`IB_ASSET_ROOT=chrome-extension://…/assets`、console 打出 `Boot Ibili v4.4.0.0 启动完成`。

## 落库（真实仓库）

- 两源：64 个逐段 `node --check` 通过的可独立注入单元为原子，严格同域相邻合并成 **27 段**，
  每段再过 `node --check`；按 order 全序拼串仍逐字节等于 bundle（6,642,674 B / `e1cef1f4…`）。
  强锚点 ≥3 才具名定域，其余 11 段如实标 `bundle-chunk`；`vue-runtime.a.js` 单段 4,481,258 B
  是完整 Vue3 IIFE，按可执行边界无法再拆，如实登记。
- 清单升 `ib.modules.elio.v4`：`executable` / `nodeCheck` / `unitCount` / `units`，
  `assembly.local` 写明扩展版 `js[]` 静态注入；`modules/README.md` 重写为可执行边界口径。
- `main`：启动器 world 自适应（隔离世界经 `unsafeWindow.eval` 落到 page world，
  `linkage()` 与 `applyGlassScope()` 同改读 PW）；新增 `scripts/build-extension.py`
  （清单驱动把同一批模块按 order 改名 `eXXX.js` 与启动器/资源打进同一文件夹）、
  `scripts/purge-jsdelivr.py`、`validate-repo.py` 新增可执行单元/world 自适应/工具链判据。

## 验证

- 完整契约（管理员 token + `--check-branches` + 三参数）0 FAIL；两启动器 `node --check` 通过。
- 扩展版真机：真 Chromium persistent context `--load-extension` 解包加载（**非** `add_init_script`），
  真实 `www.bilibili.com` HTTP 200，5.5s 装配完成，资源根全本地。
- 双盲/负对照：同扩展骨架、同 assets、同 Chromium、同页面，仅边界性质不同；
  旧边界失败态与新边界成功态逐项分账。
- 脚本版真机（world 自适应启动器，真实 B 站首页、无应答替换）：2.3s 状态条 →
  27.7s `phase=done` / `req=31` / 27 块门控全 True / `assembled=6,361,434` /
  28 个新 commit 请求 / `syms=109` / `R.modules` 27 段 / `glassTargets=12` /
  `world=page-or-direct`；状态条完成后移除。

## 两条反面证据（不凑绿灯）

- `purge-jsdelivr.py` 实测 `purge.jsdelivr.net` 返回 **403 `policy_default_denied`**
  （与 9.8 Azure blob / 9.9 data.jsdelivr.com 同出口策略形态）→ 工具已落库但**本环境不可达**，
  不写「已生效」；启动器侧 `api.github.com` HEAD 新鲜度挑战仍是主路径。
- 首版启动器把 `R.world=` 写在 `var R` 之前，真机自查复现了**零执行、零请求、零 UI**
  的「啥也没有」形态（240s 无任何状态）；修准赋值次序后复跑成功。这一条与本轮
  Safari/Stay 世界结论同源：初始化次序也是静默失败的一类根因。

## 评级与频次（辩证，不上调）

**A− 维持 / NO-GO 维持 / 监测频次高维持**：拿到扩展版本地打包实机直证，但
iOS Safari + Stay 真机、`unsafeWindow` 桥在真 Stay 下的行为、毛玻璃开启后的可见效果、
三启动器两源最终交付均未完成；CI step 11 历史红灯形态仍在，job logs 出口 403 未取得 `[FAIL]` 行。
