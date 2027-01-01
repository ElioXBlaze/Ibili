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

（以下结论待实验回读后补写，不预判结果。）
