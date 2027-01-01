# 10.8 · 逐步落实开场（第十轮第八场，协议 8–9）

## 开局查资料（解 10.7 挂账）

- **清单兼容门控**：SemVer 的主版本号变化代表不兼容 API 修改，[citation:11]
  配置加载器对 schema 用「主版本不一致即 incompatible、次版本较新仅告警」的规则；[citation:19]
  兼容矩阵应区分 `compatible` / `incompatible` / `unknown`，且声明区间与自检必须自洽。[citation:18]
  → 10.7 抓到的「旧 probe+旧清单+旧块三层 sha 各自自洽」该补的正是**结构真值门控**，
  不符时走可见 `incompatible`、带封闭原因码，而不是静默装配。
- **生效态可观测**：状态应区分 Desired / Observed / Effective，对外只暴露 Effective；[citation:12][citation:14]
  「已应用 applied」与「已核实 verified」必须分开，合规口径只吃 verified；[citation:20]
  诊断要区分磁盘 configured 与运行 effective，不把未打开的状态伪报为可用。[citation:21]
  命中率口径也要求「条件成立并实际执行」才算命中，分母为零记不适用。[citation:23]
  → `__IB_GLASS__` / `R.glass` 的 `on` / `patched` 只是声明与动作，必须补
  `hits`（实际目标命中数）与 `effective`（真正生效态）。
- **交付清单 / 评定材料**：`$GITHUB_STEP_SUMMARY` 是 Actions 官方的 Markdown 面板入口，
  适合聚合报告与测试结果，[citation:24][citation:13] 且写 Summary 只是文件追加、不影响步骤退出码；
  门禁类 Action 常把结构化报告写入 Summary。[citation:15]
  但 CI 证据 ≠ 质量结论，评定还要聚合手工验收、真机与缺证据项。[citation:16]
  → 验包结论进 Job Summary 作为交付清单入口，并显式写清「安装前校验 ≠ 运行时防护」。

## 现行真值（开局回读）

main `374a8263` / pre `8fe3d296` / stable `f7564175` / extension `91e41660` / dist `76908d1a`；
CI 连续 success。两个启动器 22508 / 22485 B，`pj.compatibility.launcher` 只做正则匹配，
清单解析后直接 `JSON.parse(mraw).modules` 取块；`__IB_GLASS__` 的 `S` 无命中字段。

## 落实一：清单结构真值门控（两个启动器同步）

新增 `contractCheck(m)`：校验 `schema=ib.modules.elio.v4` / `launcherVersion=2.0.0.0` /
`sourceVersion=4.4.0.0` / `count=27` / `paths[1]=modules/asset-layer.a.js` /
`modules.length=27`，返回封闭原因码数组；`R.contract` 记入诊断。
`refuseContract(why)` 统一 `R.phase='incompatible'` + `warn` 可见提示 + `dropLease()` + `mark()`，
不抛异常、不静默。`listShapeCheck(list)` 让**共享缓存快路径**与 **warm 路径**（两者都不读清单字节）
吃同一形态门控，三条装配路径全覆盖。判据 `清单结构门控与生效态可观测` 由 M16 / M17 证明。

## 落实二：生效态可观测（脚本版 + 扩展模板同步）

新增 `glassHits(ts)`（主文档 + shadowRoot 内目标选择器命中数）；
`R.glass` 增 `hits` 与 `effective=!!(hits>0&&patched>0)`；
`scripts/glass-scope.template.js` 的 `S` 同步增 `hits` / `effective`，
`!on` 分支显式归零。判据 `埃利奥 10.8 玻璃模板生效态` 由 M18 证明。
不改血肉字节、不动三层 sha；扩展包由 `build-extension.py` 现场重建时自动带上。

## 落实三：验包结论进交付清单与评定材料

`validate.yml` 新增 dispatch-only 步骤，把 `/tmp/elio_ext_verify.json` 与构建日志写进
`$GITHUB_STEP_SUMMARY` 的 Markdown 表（验包结论、段数、拼串字节、资源数、js[] 条数、玻璃目标、zip 字节），
并写明口径边界。判据 `埃利奥 10.8 验包结论进交付清单` 由 M19 证明。

## 实验一：真机旧清单负对照（`scripts/contract-negative.py`）

Playwright 拦截 probe / 清单，喂 10.7 的 19 段 `c001–c019.js` 旧切分（probe 的
`manifestSha256` 与注入清单字节自洽），看新版启动器是否停装并给可见提示；
正对照走现网现行清单，看 `R.contract.ok=true` 且正常 `done`。

## 实验二：生效态真机复验（`scripts/effective-blind.py`）

脚本版玻璃开 / 关 + 扩展版基线 / `TARGETS=[]` 篡改，读 `R.glass` 与
`__IB_GLASS__` 的 `hits` / `effective`，专验 10.7 的误报是否消失。

## 实验三：真 CI 全链复跑

`mutation_proof + ext_verify` dispatch，回读 `[MUTATION]` / `[EXTVERIFY]` 与 Job Summary。

## 实验一结果：真机旧清单负对照（`contract_negative.json`）

用 Playwright 拦截 probe / 清单，喂 10.7 抓到的 19 段 `c001–c019.js` 旧切分，
且 **`probe.manifestSha256` 与注入清单字节自洽**（原三层 sha 会诚实通过），
`compatibility.launcher` 也保持 `>=2.0.0.0 <3.0.0.0` 不变，专门排除兼容矩阵拦下的可能。

| 场景 | phase | req | contract | 可见提示 | syms / assembled |
|---|---|---|---|---|---|
| N0 现行清单 | `done` | 31 | `ok=true, why=[]` | 无 | 115 / 6361434 |
| N1 旧 19 段 | **`incompatible`** | **3** | `ok=false`，6 条封闭原因码 | `ib-launcher-status` 明确"源清单与启动器不兼容…已停止装配" | **0 / null** |
| N2 只改 schema | **`incompatible`** | **3** | `why=['schema=ib.modules.elio.v3']` | 同款可见提示 | 0 / null |

N1 的 6 条原因码：`schema=ib.modules.elio.v1` / `launcherVersion=1.0.0.0` /
`sourceVersion=3.0.0.0` / `count=19` / `paths[1]=modules/c001.js` / `modules=19`。
**只发 3 个请求就停装**（probe + branches + 清单），一个模块块都没取，符号数 0；
N2 证明原因码是逐项精确归因、不是一刀切。至此 10.7 的「旧清单三层 sha 自洽通过」
从"能检出"升级为"启动器主动停装且用户可见"，三条装配路径都有形态门控。

## 实验二结果：生效态真机复验（`effective_blind.json`）

| 场景 | on / patched | hits | **effective** | computed bf |
|---|---|---|---|---|
| S_glass_on（脚本版） | true / 1 | 47 | **true** | blur(20px) saturate(1.8) |
| S_glass_none | false / — | 0 | false | none |
| X_base（扩展版） | true / 1 | 47 | **true** | blur(20px) saturate(1.8) |
| X_glass_tamper（`TARGETS=[]`） | **true / 1** | **0** | **false** | **none** |

最后一行正是 10.7 的误报：状态对象仍报 `on=true, patched=1, roots=2`，
但 `hits=0 / effective=false` 明确告诉观测者"没生效"，与 `bf=none` 一致。
脚本版与扩展版同口径（各 47 命中），`R.glass` 与 `__IB_GLASS__` 不再打架。
新模板现场重建的候选包（27 段 / 41 资源 / 29 条 js / 12 目标 / 18312628 B zip）
验包仍 **PASS 7/7** —— 生效态字段没有破坏 10.6 的离线验包门禁。

## 实验三结果：真 CI 全链 + 一次虚绿被抓 + 一次偶发红灯

- **首包 `0862e040` 的 dispatch `53104534030` 红在 `Planted-bug guard proof`：
  `[MUTATION] M16_contract_drop_schema SURVIVED`**。这是 10.5 定的
  "每条新判据必须带一条植入缺陷证明"规则再次生效——我们新写的
  `清单结构门控与生效态可观测` 只检查了常量与函数名，没检查**具体检查行**，
  把 M16 放过去了。修法：判据补
  `"if(m.schema!==EXPECT_SCHEMA)r.push('schema='+m.schema);"` 等结构断言；
  修复后 M16~M19 四条单独复跑全部 `PASS(killed)`。
- 首包 push `53104385853` 红在 step 9 `Derive immutable CDN base`（偶发外部依赖/出口策略），
  同 sha 的 dispatch 走到了 step 14 说明 step 9 本身能通过；修复 commit 后
  push `53104840222` 与 dispatch `53104850003` 均 success，如实登记为**偶发、非本轮改动回归**。
- 修复后真 CI `53104850003`（sha `0e72dd73`）：`[MUTATION] total=17 pass=17 survived=0`、
  `[EXTVERIFY] PASS 7/7`，四关键步骤全 success（含新增
  `Extension delivery manifest (evaluate material, dispatch only)`）。
  本地契约 0 FAIL；完整矩阵 `adversarial_selftest_108_final.json`
  **20/20 PASS / 0 SURVIVED / 0 INVALID**。
- **交付清单边界（不夸大）**：Job Summary 由 runner 原生渲染，本回合只登记该步骤 success
  与写入脚本内容；面板正文不通过 API 回读（端点不开放），不冒充已复核评定材料。
  写入内容显式标明「安装/交付前的离线同真值校验 ≠ 运行时完整性防护」。

## 评级与监测频次（动态，不上调闸门）

**A 维持（不上调）/ NO-GO 维持 / 高频次维持**：协议 8–9 是逐步落实开场，
本轮把 10.7 两条挂账都从"检出"推进到"主动停装 / 状态不再误导"，
且 M16 虚绿被自身规则抓住、修后 20/20 全绿。但三启动器两源最终交付、
extension/dist/tag/Release 仍等评定轮，闸门不动。

## 10.9 开局（协议 8–9 继续）

1. 清单结构门控的**真 CI 化**：把旧清单负对照做成 dispatch-only 步骤（不改判据），
   让"停装且可见"在 CI 环境可重复复现。
2. 交付清单接评定材料：把门禁结论与"能验层 / 不能验层"分账写进评定条目。
3. `effective/hits` 在桥形态与玻璃关闭路径的多时点跟随复验，防低频跟随误报。
4. 三启动器两源最终交付、extension/dist/tag/Release 仍等评定轮说可以。
