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

（以下结论待实验回读后补写，不预判结果。）
