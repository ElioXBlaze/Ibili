# 10.4 · 探索回合（第十轮第四场，协议 1–4 收官）

## 开局查资料（解 10.3 挂账）

- Stay 官方 API 明确列 `unsafeWindow`、`@grant`、`@run-at`、`@noframes`；
  `WKUserScript(source:injectionTime:forMainFrameOnly:in: WKContentWorld)` 决定脚本世界 ，
  Apple 官方口径是注入脚本与网页脚本在独立世界运行 。**资料层方向成立，不等于设备层已验**。
- `workflow_dispatch` 的 `inputs` 最多 10 个、`inputs` 上下文保留布尔值；
  每次触发生成独立 run，`workflow_dispatch` / `repository_dispatch` 始终会创建 run ，
  所以"第二次独立触发"可以用 run ID + head_sha 精确分账，不靠时间戳猜。
- 播放页/动态页的 `backdrop-filter` 社区样式表明这些场景确有一批可模糊容器
  （`.bilibili-player-video-control-wrap`、`.bili-dyn-list-tabs` 等），但那是第三方口径，
  与本清单 12 目标不是同一套真值，只作场景线索，不拿来凑命中数。

## 真 iOS Safari + Stay 设备级可行性分账（明确能验到哪层）

| 层 | 状态 | 依据 |
|---|---|---|
| 资料层 | **已验** | Stay 官方 API 列 `unsafeWindow`；WebKit `WKContentWorld` 决定世界；Apple 注入脚本独立世界口径 |
| 逻辑级模拟 | **已验（10.3）** | 真 Chromium 里 `new Function` 构造 DOM 共享 / JS 世界分离 / `unsafeWindow`→page realm 的桥形态；三形态双盲 + 交叉双盲通过 |
| 设备级真机 | **not_evaluated** | 本环境无 iOS 设备、Safari、Stay App；按 §9.4 如实登记，不冒充结论 |

设备级自查清单（交付给用户时可复核，不是本回合结论）：Stay 启用并允许 `www.bilibili.com`
→ 导入稳定/先行订阅地址 → Safari「请求桌面网站」→ 刷新后看 document-start 状态条；
桥形态成立时 `data-ib-boot` 的 `R.world=isolated-unsafeWindow-bridge`、
`R.modules` 27 段、`R.glass` 逐态可查；装配失败时状态条显示原因且可复制诊断。
**不把逻辑级模拟写成真机通过**，这是本轮一直守的线。

## 12 个玻璃目标分场景覆盖（真 Chromium + 真 B 站 + 脚本版启动器）

清单 `linkage.glassTargets` 12 项：顶栏三件套、`[class*="ib-dock"]` / `[class*="dock-item"]`、
`.ib-panel` / `.ib-card-actions`、`.bili-video-card` / `.bili-video-card__info`、
`.ib-settings-surface` / `.settings-primary-navigation__surface` / `.ib-stage`。
`scripts/glass-coverage.py` 逐场景跑 A 基线 / B 开启 / C 关闭，主 document 与 shadowRoot
两层分别探测，`R.glass` / `R.modules` / `R.linkage` 动态监测，截图做像素差。

| 场景 | HTTP | 主 document 玻璃命中 | shadowRoot 玻璃命中 | A→B / B→C 像素差 |
|---|---|---|---|---|
| 首页 | 200 | 4（顶栏×3 + `.bili-video-card`） | `[class*="dock-item"]` **31 个** `blur(20px) saturate(1.8)` | 3080 / 2923 |
| 动态页 | 403 | 0 | `.ib-stage` 1 个存在但 `none` | 3137 / 3137 |
| 播放页 | 412 | 0 | `.ib-stage` 1 个存在但 `none` | **0 / 0** |
| 搜索页 | 403 | 0 | `.ib-stage` 1 个存在但 `none` | 3032 / 3032 |
| 空间页 | 403 | 0 | `.ib-stage` 1 个存在但 `none` | 27172 / 27172 |

**五场景全部**：`phase=done` / `world=page-or-direct` / `R.modules` 27 段 / `linkage` 逐段；
`R.glass` A `on=false` → B `on=true, patched=1, roots=2` → C `on=false, purged=3, roots=0`。
即启动器、源、补片、联动在**每个场景都装配成功**，差异只在页面侧。

### 把"4 命中"做成真值表（不凑绿灯）

- 12 目标里 **5 项玻璃真实生效**：主 document 4 项 + shadowRoot 内 `[class*="dock-item"]`
  （31 个实例，开态 `blur(20px) saturate(1.8)`、关态 `none`）——后者是 10.2/10.3 挂账
  「shadowRoot 内部逐项未验」的正面收口。
- **1 项容器存在但无玻璃**：`.ib-stage` 在 shadowRoot 里 1 个，各场景 `bf=none`。
- **6 项未触及**：`[class*="ib-dock"]`、`.ib-panel`、`.ib-card-actions`、
  `.bili-video-card__info`、`.ib-settings-surface`、`.settings-primary-navigation__surface`。
  其中设置类目标需要打开站点原生设置窗口才可能出现，本回合未做该交互，如实登记。

### 睁眼看图的两条反面证据

- 首页 B 态截图：Ibili 自定义首页壳 + 右侧 Dock 完整，但正文是
  `Request failed. Please refresh and try again later`（B 站接口被出口策略挡），
  主 document 4 项命中里 `vis=[]`——**computed 命中 ≠ 肉眼可见**，卡片数据没回来时
  玻璃主要落在顶栏与 Dock。
- 空间页 B 态截图：403 `policy_default_denied` 的 JSON 错误页上叠着 Ibili 顶栏/Dock，
  27172 像素差来自错误文本与覆盖层，不是"空间页正常玻璃"；播放页 412 时 B/C 像素差 0，
  页面无内容可模糊。**非首页 4 场景的视觉结论一律不作数**，只认装配与联动状态。
  这与 10.2 首启引导遮罩、10.3 未点 Skip 的教训同源：视觉实验必须先确认页面真的有内容。

## annotation 负对照第二次独立触发（防单次巧合）

| run | event | head_sha | conclusion | `[SELFTEST]` |
|---|---|---|---|---|
| 53086695838 | dispatch | 404dbdf7 | success | 1 |
| 53097675018 | dispatch | e1c3bc58 | success | 1 |
| 53086682720 | push | 404dbdf7 | success | 0 |
| 53087349040 | push | e1c3bc58 | success | 0 |

两次不同 commit 的 dispatch 都精确读到假 FAIL，同 commit 的 push 都为 0，
且全部 success。取证链路可复现、不污染门禁；10.2 的"具体 FAIL 未取得"至此有两条独立证据。

## 现行口径修正（落实，历史档案不动）

- `docs/index.md`：目录分工的「19 传输切片块」改为「27 段具名可执行模块」，
  并写明 2.0.0.0 启动器清单驱动拉取、扩展版按 `order` 本地静态注入。
- `docs/release-spec.md`：追加**埃利奥现行口径登记**章，明确 27 段 / `ib.modules.elio.v4` /
  `2.0.0.0` / 73 条源树 / 扩展版 29 条 `js[]` 是现行口径；上文 §9.5 第 9 条、
  §12.6 的 `19 块 cXXX` / `63 条` / `64 条` 是 2026-12-29 决策快照，保留不删、不作现行装配口径。
- `docs/asset-layer.md`：追加现行装配形态注记，Q 形态 / 19 块历史登记不动。
- `scripts/validate-repo.py`：新增两项静态判据（规范含现行口径登记、index 防旧口径倒退），
  **不改任何历史判据、不放宽门禁**。
- 10.2 的教训复用：新增 `docs/elio-r10-4.md` 已同步登记进 `docs/index.md`，避免再次触发
  `docs/index.md 未登记 …`。

## 撞到并修掉的一次真实镜像红灯（annotation 通道立功）

`37f639e2` 只改了 `main` 的 `docs/release-spec.md`，CI step 11 立刻红，
annotation 通道给出精确 2 项 FAIL：`V14 源规范镜像逐字`、
`四分支 docs/release-spec.md 必须逐字相同`（blob sha 显示 main 与其余三支不同）。
根因不是判据太严，而是**规范是四分支镜像承重文件**：改它必须同批推
`dist` / `pre-version-source` / `stable-version-source` 三支（用 `release(policy):` 前缀），
本地布局快照的源镜像也要同步。同批提交后本地契约 0 FAIL。
这是 10.2「本地布局与 CI 形态不等价」的**第二种形态**：那次是 `.git` 元数据多算，
这次是镜像文件漏推。annotation 负对照通道在真红灯上再验一次，不是只对假 FAIL 有效。

## 评级与监测频次（动态，不上调闸门）

**A 维持 / NO-GO 维持 / 频次高维持，但监测分层**：分场景覆盖把"4 命中"细化为
5 项生效 / 1 项容器 / 6 项未触及，并把 4 个 403/412 场景从"视觉结论"降级为
"只认装配与联动状态"；证据更精确，但全域覆盖、真 Stay 设备级、最终交付仍欠着，
闸门与频次都不动。后续监测按**能验层**（装配、联动、补片状态、computed）与
**不能验层**（出口策略挡住时的页面视觉）分开记，避免把 403 当产品失败、钻牛角尖。

探索回合 1–4 收官。下一场 **10.5 进入协议 5–7 对抗与沙盒测试**：
把本轮所有"已验"结论拿去做反例攻击（清单篡改、块 sha 失配、桥缺席、玻璃变量 `none`、
checkout `.git` 复现、annotation 假 FAIL 与真 FAIL 混杂），用沙盒态双盲找漏，
而不是继续堆正向证据。三启动器两源最终交付、extension/dist/tag/Release 仍等评定轮。
