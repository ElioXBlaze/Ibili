# 10.5 · 对抗与沙盒测试回合（第十轮第五场，协议 5–7）

## 开局查资料（确定打法）

- **植入缺陷证明护栏**：ADR 0012 的 "every guard is proven with a planted bug" ——
  每个护栏用一次精确源码改动种一个 bug，要求对应测试**必须变红**；变异列表是数据、
  每个替换必须恰好匹配一次，重构不能悄悄跳过证明。[citation:16]
  变异测试（Stryker/Flawd 等）给的是覆盖率分数，本回合要的是**具名护栏的拒绝证明**，
  不引入自动变异工具的数百个 mutant。[citation:11][citation:20][citation:22]
- **应答体篡改**：Playwright `route.fetch` + `route.fulfill({response, json/body})` 可保留真响应
  头、只改一个字段做可重复的反例；纯 stub 适合测错误态，改一个变量用 patch 式更贴真值。[citation:13][citation:17]
- **门控语义**：SRI 的核心就是"哈希不一致就拒绝执行"，是 CDN 被篡改/投毒的防线；
  但 SRI 只保护外链资源、不保护站内文件、也不挡动态注入资源。[citation:12][citation:18][citation:15]
  缓存投毒的关键是"不进 cache key 的输入影响响应内容"，对应本项目的
  12h 分支共享缓存与 immutable @HEAD 挑战。[citation:14]
- 落到本回合就是两件事：**静态护栏做 planted-bug 变异矩阵**，
  **运行时用篡改应答体做三层门控反例双盲**，专找"绿灯其实没守住"的漏。

## 现行真值（开局回读）

- probe `pre-version-source` 1234 B；`base = jsdelivr@eaf3b830f453777c1c2df025d22f828c26f1b20d/`；
  `manifestSha256 = d56510cb2978…`；`baseCommit = eaf3b830…`。
- 清单 `modules/manifest.json` 25288 B，逐字节 sha `d56510cb…` 与 probe 精确相等（层 1 自洽）。
- 源分支真实 HEAD `8fe3d296…`（10.4 镜像提交），**与 `baseCommit` 不同** →
  `headChallenge` 在正常运行时必然触发，用 `jsdelivr@HEAD/probe.json` 覆盖 pj。
  这是本回合对抗设计的关键前提：只改 RAW probe 会被 immutable 挑战覆盖，
  真正攻击面在 `@HEAD/probe.json` 与清单/块两端。

## 实验一：护栏植入缺陷矩阵（`scripts/adversarial-selftest.py`）

每个变异在本地布局副本上精确匹配一次、只改一个变量，跑完整 `validate-repo.py --check-branches`，
要求指定判据变红；`M0` 全绿基线、`M9` 注入 `.git` 元数据噪声要求**仍全绿**
（证明 10.2 的排除逻辑不是误打误撞）。结果见 `adversarial_selftest.json`。

## 实验二：运行时三层门控反例（`scripts/adversarial-runtime.py`）

真 Chromium + 真 B 站 + 现网 `2.0.0.0` 启动器；每场景全新 context 清 IDB 缓存，
用 `route.fulfill` 精确改一个应答体字段（CORS 头照真值给），正对照 `P0`/`P1` 完全无干预。
结果见 `adversarial_runtime.json`。

## 实验三：真假 FAIL 混杂分账（真 CI）

`workflow_dispatch` 增加 `annotation_mix` 输入，dispatch-only 步骤同时产出
`[SELFTEST]` 与 `[MIXTAG]` 两条独立标记，验证 annotations 逐条可读、不混并不吞掉；
push / PR 路径完全不进这一步。

## 实验一结果：抓到 3 条"虚绿"判据（本回合最大收获）

10 项变异首轮：**6 PASS / 3 SURVIVED / 1 INVALID**（M0 是工具自身基线缺陷，已修）。
`M1` index 旧口径、`M2` 规范现行登记、`M3` mark 安全降级、`M4` 玻璃补片清理、
`M8` 源树删一块，都被对应判据精确杀掉；`M9` 注入 `.git` 元数据噪声仍全绿，
证明 10.2 的排除逻辑不是误打误撞。**但 M5 / M6 / M7 存活了**：

| 变异 | 植入缺陷 | 原判据为何没红 |
|---|---|---|
| M5 | `build-extension.py` 的 `js[]` 去掉 `glass-scope.js` | 只查 `"'glass-scope.js'" in be`；注释/生成语句里还有这个字符串 |
| M6 | workflow 的 `annotation_selftest` input 改名 | 只查 `"annotation_selftest" in wf`；`inputs.annotation_selftest` 条件里还留着 |
| M7 | 模板 `var TARGETS = __GLASS_TARGETS__;` 改成 `[]` | 只查 `"__GLASS_TARGETS__" in tpl`；注释里还写着占位符 |

**三条 10.3/10.4 新增判据是"字符串存在性"而非"结构/行为"断言**——
植入真实功能缺陷后契约仍 0 FAIL，正是"绿灯其实没守住"的漏。
修法：模板要求精确行 `var TARGETS = __GLASS_TARGETS__;`；
打包脚本要求正则 `js\s*=.*\+\s*\['glass-scope\.js'\]` 且 `'glassTargets':len(gt)`；
workflow 要求 `(?m)^\s+annotation_selftest:\s*$` 定义行 + `inputs.annotation_selftest` 条件行；
`annotation_mix` 与对抗工具判据同步升级为结构断言。

修复后复验 `M0/M5/M6/M7/M9` 五项：**PASS(clean) 2 / PASS(killed) 3 / SURVIVED 0**，
本地完整契约仍 0 FAIL。判据变严没有放宽任何门禁，也没动血肉字节与三层 sha。

## 实验二结果：10 场景运行时反例双盲

| 场景（只改一个变量） | 结果 | 三层门控 / 护栏 |
|---|---|---|
| P0 无干预 | `done` / 27 模块 / 112 符号 | 正对照 |
| T1 改 **RAW probe** 的 manifestSha256 | **`done`**（edgeBust=true） | headChallenge 用 immutable `@HEAD/probe.json` 覆盖 pj，分支 12h 陈旧/RAW 投毒被兜住 |
| T2 改 **@HEAD probe** 的 manifestSha256 | `integrity`「清单摘要门控不符」 | 层 1 `checks.manifest=false` |
| T3 manifest 文本加一个换行 | `integrity` 同上 | 层 1 |
| T4 **合谋**：同步 probe sha + 改首块 sha | `integrity`「缺块/摘要不符」 | 层 1 通过、`block_asset-layer=false`、bad 非空 → 层 2 兜住 |
| T5 **合谋**：同步 probe sha + 改顶层拼串 sha | `integrity`「拼串摘要不符」 | 层 1/2 全绿、`checks.assembly=false` → 层 3 兜住 |
| T6 首块应答体追加注释 | `integrity`「缺块/摘要不符」 | 层 2 |
| T7 @HEAD probe 的 base 指向 P1 前 commit | **`done`**，req **58** | 预期误判：旧 base 取不到新模块 → 逐块回退 `jsdelivr@pre-version-source/<path>`（+27 跳），三层 sha 全通过才装配 |
| T8 @HEAD probe 的 baseCommit 改假 | `done`（edgeBust=true） | 挑战再次取同一 immutable URL，幂等 |
| P1 无干预 | `done` / 27 模块 / 113 符号 | 正对照闭合 |

**T7 不是漏洞，是"源与启动器自适应"的实证**：当年"装了启动器仍可能下不了模块"的担心，
被双通道逐块回退 + 三层 sha 化解；旧 base 不拒绝装配，是因为**字节真值没变**，
不是门控失守。T1 同理：RAW probe 被篡改不拒绝，是 immutable 挑战把它覆盖了，
真正攻击面在 `@HEAD/probe.json` 这一端。两条都要按"护栏生效"记，不按"漏"记。

**反面证据不藏**：P0 的 `linkage` 警告有 13 段"未提供"，T1/P1 只有 2 段，
同 commit 同清单、结果随运行相位波动 → `R.modules` 的 provides 探测**相位敏感**，
一次缺失不能当"模块联动坏"，这正是用户最初提的"各模块之间协作不好"的可监测形态，
登记为 10.6 收窄点。另 P0 `edgeBust=null`（branches API 失败被 catch 吞掉）、
P1 `edgeBust=true`，说明 headChallenge 是**尽力而为**，不承诺每次触发。

## 实验三结果：真假 FAIL 混杂分账（真 CI）

dispatch run `53099193999` success，annotations 精确读出两条：
`[MIXTAG]` 与 `[SELFTEST]` 各 1、`[FAIL]` 0；
同 commit push run `53099114725` 与历史真红灯 run `53097912215` 的两标记均 0。
**植入假 FAIL 与真实 `V14 …` 红灯可按前缀逐条分账**，通道不混并不吞掉，
且不进 push / PR 路径。

## 评级与监测频次（动态，不上调闸门）

**A 维持（不上调）/ NO-GO 维持 / 高频次维持**：三层门控、immutable 挑战、双通道回退、
四分支镜像与 annotation 通道都拿到反例级证明，但本回合同时**发现 3 条虚绿判据**，
证据增益被"此前绿灯有虚"抵消；评级不动、监测频次不降。
后续监测把"判据存在"与"判据能拒绝"分开记，新增判据必须带一条植入缺陷证明。

## 10.6 开局优先（协议 5–7 继续）

1. 把 planted-bug 矩阵接进 `workflow_dispatch` 的真 CI 步骤（带 annotation 结论），
   让"每条护栏都被证明"成为可重复入口，而不是本地一次性实验。
2. `linkage` 相位敏感做双盲：固定装配完成后多个时间点采样，分清"未提供"是真缺失还是探测太早。
3. **扩展版对抗**：本地 `eXXX.js` 被篡改时，MAIN world `js[]` 静态注入有没有等价的
   完整性校验？这是与脚本版三层 sha 不对等的一块，优先找漏。
4. 玻璃变量 `none` / 桥缺席 / `.git` 噪声负对照的交叉态。
三启动器两源最终交付、extension/dist/tag/Release 仍等评定轮。
