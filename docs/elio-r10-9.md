# 10.9 · 协议 8–9 继续（第十轮第九场）

## 开局查资料（解 10.8 挂账）

- **CI 跑浏览器负对照**：CI 里 Playwright 只需 `install --with-deps chromium`，
  `workers=1` 优先稳定与可再现；[citation:12][citation:11]
  失败现场要 `if: ${{ !cancelled() }}` 上传，但**安装失败不能记成业务断言失败**，
  且只给 `contents: read`；[citation:13][citation:19]
  → 10.9 的负对照应做成**零外网依赖的 dispatch-only 步骤**：主文档、probe、
  branches、清单、27 块全由本地 checkout 经 `page.route` 注入，不碰真 B 站与出口策略。
- **评定材料分账**：门禁证据核验清单要求每条写「通过条件（指标+阈值+比较方式）、实测值、
  判定结果」，判定只取 通过 / 不通过 / 证据缺失 三选一，**证据缺失不视为通过**；[citation:15][citation:23]
  证据要与门禁条件逐条对应、可被未参与人员独立复核，测试报告本身不等于门禁证据；[citation:17][citation:14]
  → 10.8 的 Job Summary 只是"可读入口"，10.9 要把它接成**能验层 / 不能验层分账的评定条目**，
  并写明不代签放行。
- **多时点跟随复验**：防抖是"等停了再做"、节流是"按固定节奏"；[citation:16]
  MutationObserver 回调是微任务、批量投递，[citation:21]
  尾部防抖需配**自我变化过滤**破反馈循环；[citation:22]
  防抖窗口可能卡到半更新状态，应加**二次一致性校验**排除误判。[citation:18]
  → `effective/hits` 在桥形态与关闭路径按多时点采样，同一时点连读两次一致才认稳定态。

## 现行真值（开局回读）

main `0b3ddb5c` / pre `8fe3d296` / stable `f7564175` / extension `91e41660` / dist `76908d1a`；
CI 连续 success。两个启动器 25176 / 25153 B，`R.contract` 与 `effective/hits` 已落地；
workflow 已有 `ext_verify` 门禁与 10.8 的 Job Summary 交付清单步骤。

## 落实一：清单结构门控真 CI 化（`scripts/contract-ci-gate.py`）

新增 `contract_ci` 输入与三个 dispatch-only 步骤：装 Chromium、契约门控 CI 回放、
生效态跟随回放。回放脚本与 10.8 真机负对照**同真值**（三场景 N0 现行 / N1 旧 19 段 /
N2 只改 schema，`probe.manifestSha256` 与注入清单字节自洽），但**完全离线**：
主文档是小 fixture，`branches` API 返回固定 HEAD，27 块从 checkout 的源分支逐字节喂入。
CI 断言逐态检查 phase / contract.ok / why 封闭原因码 / 可见提示 / 无装配 / syms。
判据 `埃利奥 10.9 清单门控真 CI 化` 由 M20 / M21 两条植入缺陷证明。

## 落实二：评定材料能验分账（`scripts/assess-evidence.py`）

新增 `Extension assessment ledger` 步骤，读验包 JSON、构建日志、契约 CI JSON、
多时点 JSON，输出**能验层 4 条 + 不能验层 5 条**的分账表并写进 Job Summary。
能验层每条含 `gate / criteria（指标+阈值+比较方式）/ measured / verdict / evidence`，
verdict 三选一；不能验层显式列缺口并全部记 `证据缺失`。
分账结论只给 `可评定` / `待补证据`，**不代签放行**。
判据 `埃利奥 10.9 评定材料能验分账` 由 M22（把证据缺失改成通过）证明。

## 落实三：生效态多时点跟随复验（`scripts/effective-follow.py`）

桥形态（unsafeWindow 桥）下玻璃开 / 关两条路径，时点 `[0,1,2,4,8,12]` 秒采样，
每时点连读两次做二次一致性校验，读 `R.glass` 的 `hits/effective`、
`R.linkageTicks` 与 computed `backdrop-filter`；验 `effective` 与实际 bf 一致、
ticks 单调不减。fixture 造 12 个玻璃目标节点，不冒充真 B 站渲染验收。
判据 `埃利奥 10.9 多时点跟随复验` 由 M23 证明。

## 实验一：CI 离线负对照本地先跑

`contract-ci-gate.py` 本地以 `CHROME_PATH` 形态先跑一遍，验证"CI 形态与本地形态等价"。

## 实验二：多时点跟随本地复跑

`effective-follow.py` 本地跑，看开态 `effective` 与 bf 是否始终一致、关闭路径不误报。

## 实验三：真 CI 全链 dispatch

`mutation_proof + ext_verify + contract_ci` 一次触发，回读 `[MUTATION]` /
`[EXTVERIFY]` / `[CONTRACTCI]` / `[EFFFOLLOW]` / `[ASSESS]` 与各步骤结论。

## 实验一结果：CI 离线负对照本地等价（`contract_ci_local.json`）

以 `CHROME_PATH` 形态本地先跑，**3/3 PASS / 15 秒 / 全程零外网**：

| 场景 | phase | req | contract | 可见提示 | assembled / syms |
|---|---|---|---|---|---|
| N0 现行 | `done` | 30 | `ok=true, why=[]` | 无 | 6361434 / 112 |
| N1 旧 19 段 | `incompatible` | **3** | 6 条封闭原因码 | 「不兼容…已停止装配」 | null / 0 |
| N2 只改 schema | `incompatible` | **3** | `['schema=ib.modules.elio.v3']` | 同款 | null / 0 |

与 10.8 真机负对照同真值（旧清单 sha 自洽、兼容矩阵不变），但主文档 / probe /
branches / 清单 / 27 块全由本地 checkout 注入，所以**不碰真 B 站与出口策略**，
这就是"CI 环境可重复复现"的形态。

## 实验二结果：多时点跟随复验（`effective_follow.json`）

桥形态（unsafeWindow 桥）× 玻璃开 / 关 × 时点 `[0,1,2,4,8,12]` 秒，共 12 采样，
每时点连读两次做二次一致性校验：

- **开态 6 时点全稳定**：`effective=true, hits=47`，computed
  `bf=blur(20px) saturate(1.8)`，`linkageTicks` 1→2（12s 时动态跟随真触发）。
- **关态**：`effective=false, hits=0, bf=none` 全程正确；**t=1 出现一次
  `stable=False` 半更新态**，被二次一致性校验挡在稳定态之外，不计入判定 ——
  正是资料里"防抖窗口卡到半更新状态"的真实抓到，不是误报。
- **11/11 稳定样本 `effective` 与 bf 一致**，ticks 单调不减，`VERDICT PASS`。
  fixture 造 12 个玻璃目标节点，不冒充真 B 站渲染验收。

## 实验三结果：真 CI 全链与两次红灯

修复后 dispatch `53106546717`（sha `7e4b0103`）**JOB success / FAILSTEPS 空**，
9 个关键步骤全 success：

```
[MUTATION] total=21 pass=21 survived=0 leak=0 invalid=0
[EXTVERIFY] PASS 7/7
[CONTRACTCI] PASS 3/3
[EFFFOLLOW] PASS stable=12 agree=12
[ASSESS] 可评定 能验层=4/4 证据缺失=0 不能验层=5
```

CI 的 `[EFFFOLLOW] stable=12` 与本地 `stable=11/12` 略异：CI runner 的 Chromium
时序下没出现半更新态。**两种形态都 PASS**，如实登记差异，不强行对齐。
本地契约 0 FAIL；完整矩阵 `adversarial_selftest_109_final.json`
**24/24 PASS / 0 SURVIVED / 0 INVALID**，M20~M23 四条新植入缺陷全被杀。

**红灯一（真虚绿，已修）**：首包 `5d3a04e7` dispatch `53105935921`
报 `[MUTATION] M19_summary_drop_delivery SURVIVED`。根因是 10.8 判据只写
`"GITHUB_STEP_SUMMARY" in wf`，而本轮新增的 `--summary "$GITHUB_STEP_SUMMARY"`
让锚点被**新步骤稀释**，M19 改掉 10.8 的那行后判据仍成立。
修法：写准到 `'>> "$GITHUB_STEP_SUMMARY"' in wf`；M19 单独复跑 `PASS(killed)`。
这是 10.5 定的"每条新判据必须带植入缺陷证明"规则第三次抓到虚绿（10.8 M16、10.9 M19）。

**红灯二（偶发外部依赖）**：`7e4b0103` 首次 dispatch `53106286964` 红在
step 9 `Derive immutable CDN base`，后续步骤被跳过；同 sha 重跑 `53106546717`
step 9 success 且全链绿。与 10.8 首包同类，如实登记为**偶发、非本轮改动回归**。

**本地口径修正（非 CI 红灯）**：`assess-evidence.py` 初版按全部采样数算
`agree/总采样`，会把 11/12（含半更新态）误判成"不通过"；改为按**二次一致性
校验后的稳定样本**计数（11/11），与实验二口径一致后才落库。
本地分账 ``可评定 能验层=4/4``、缺构建日志时 ``待补证据 3/4``（证据缺失不视为通过），
两种形态都留证。

**边界不夸大**：Job Summary 正文不通过 API 回读，只登记步骤结论与写入脚本内容；
CI 的 `[CONTRACTCI]` / `[EFFFOLLOW]` / `[ASSESS]` 只取 runner 原生 annotation，
未额外归档浏览器产物。`[ASSESS] 可评定` 是**证据分账结论，不是放行签署**，
脚本显式 `signoff='不代签放行'`。

## 评级与监测频次（动态，不上调闸门）

**A 维持（不上调）/ NO-GO 维持 / 高频次维持**：协议 8–9 继续推进 —— 10.8 的
"真机负对照"升格为**零外网依赖的真 CI 可重复门禁**，10.8 的"交付清单入口"
升格为**能验/不能验分账的评定条目**，生效态在桥形态与关闭路径多时点复验通过。
但评定轮尚未到来，闸门与频次不动。

## 10.10 评定轮

1. 按本轮 `[ASSESS]` 分账逐项核对能验层 4 条与不能验层 5 条，
   把"证据缺失"项补齐或明确风险接受记录，再谈放行。
2. 三启动器两源最终交付、extension / dist / tag / Release 仍等评定轮说可以。
3. 不在评定轮之前上调评级、不缩短监测频次、不代签。
