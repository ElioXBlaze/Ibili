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

（以下结论待实验回读后补写，不预判结果。）
