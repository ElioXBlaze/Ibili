# 10.6 · 对抗与沙盒测试回合（第十轮第六场，协议 5–7）

## 开局查资料（解 10.5 挂账）

- **扩展版完整性边界**：Chrome 对**商店安装版**扩展做本地文件完整性哈希校验，改文件即"可能已损坏"并收回运行权限；**解包加载（Load unpacked）不走这一层**。[citation:21]
  CRX3 的格式是数字签名的 header + ZIP 本体，签名块绑定发布者身份与内容哈希；[citation:20]
  扩展 ID 由发布者公钥派生，是身份校验值而非磁盘文件哈希。[citation:13]
  MV3 `content_scripts` 的 `js[]` 只是按清单顺序静态注入的本地相对路径，
  清单本身**不声明、也不执行**任何子资源完整性（SRI）校验。[citation:11][citation:15]
  → 上一轮挂账"扩展版 `eXXX.js` 被篡改时有没有等价完整性校验"的答案是**形态级不对等**：
  脚本版有 probe→块→拼串三层 sha 门控，扩展版靠浏览器/商店侧的容器完整性，
  解包加载形态下本地文件被改不会被运行时拒绝。
- **真 CI 入口**：`workflow_dispatch` 的 `inputs` 与 `run-name`/注解上下文是官方支持的手工入口；[citation:22][citation:25]
  `actions/checkout` 的 `ref` + `path` 可以把多分支检出到子目录，正好复用现网
  `src/pre-version-source` 等三份 checkout。[citation:14]
- **相位敏感**：SPA 的 `complete` 只代表初始 HTML，核心 DOM 由 JS 异步渲染，
  `DOMContentLoaded` 在路由切换时不触发；`MutationObserver` 是通用解法，
  固定 `setTimeout` 延时"稳定性差、仅临时调试用"。[citation:18][citation:19][citation:16]
  → 10.5 观察到的 `linkage` 警告数波动，应当用**多时点采样 + 多次独立运行**分账，
  而不是拿单点值下结论。

## 现行真值（开局回读）

main `04c488b6` / pre `8fe3d296` / stable `f7564175` / extension `91e41660` / dist `76908d1a`；
CI 连续 success。扩展包候选 `ext_final` 的 MAIN world `js[]` 为 29 条
（`local-root.js` + `e001–e027.js` + `glass-scope.js`），`run_at=document_start`，
`bootstrap.js` 在 ISOLATED world 用 `chrome.runtime.getURL` 把本地根写进 DOM 属性。

## 实验一：planted-bug 矩阵接进真 CI

`validate.yml` 新增 `mutation_proof` 输入与 dispatch-only 步骤：用已有四分支 checkout
构造布局副本，跑 `scripts/adversarial-selftest.py --only …`，把摘要写成
`::notice::[MUTATION]`，任何 SURVIVED/LEAK/INVALID 变成 `::error::[MUTATION]` 并让该步失败。
工具新增 `M10`（删 `mutation_proof:` 定义行）与 `M11`（删验包逐段 sha 行）两条变异，
对应两条新增结构判据，落实 10.5 定下的"新增判据必须带一条植入缺陷证明"。
`ELIO_MUT_TMP` 让临时目录在 CI runner 上落到 `/tmp`。

## 实验二：扩展版本地文件篡改对抗（`scripts/ext-adversarial.py`）

真 Chromium persistent context 解包加载、真 B 站；E0 原样 / E1 `e001.js` 追加注释 /
E2 `glass-scope.js` 的 `TARGETS` 置空，只改一个本地文件。

## 实验三：linkage 相位双盲（`scripts/linkage-phase-blind.py`）

3 次独立运行 × `done` 后 0/1/2/4/8/16/32s 多时点，采样 `R.linkage`、
`R.modules` 逐段 ok/miss、`warn` 数、符号数与补片状态。

## 实验四：离线验包补偿（`scripts/verify-extension.py`）

与脚本版**同真值**的离线校验：js[] 顺序绑定清单 `order`、逐段 sha256 == `modules[].sha256`、
拼串 sha == 清单 `sha256`/`sourceSha256`、`glass-scope.js` 的 `TARGETS` 与
`linkage.glassTargets` 逐项一致。基线 7/7 PASS。
这是**交付/安装前**的补偿，不冒充运行时等价防护。

## 实验一结果：真 CI 入口首轮红、修后 9/9 全绿

首次 dispatch run `53101921168` 在 `Planted-bug guard proof` 步骤失败，annotation 没出
`[MUTATION]`。两处硬伤，都是"本地能跑 ≠ CI 能跑"的第三、第四种形态（10.2 是 `.git` 元数据多算、
10.4 是镜像漏推）：

1. `adversarial-selftest.py` 把管理员凭据硬编码成读 `/data/workspace/.gh_pat`，
   runner 上没这个文件 → 工具直接崩。改为 `GH_TOKEN` 环境变量优先、本地文件兜底。
2. `cp -a . /tmp/elio_layout/main` 把含三份子 checkout 的 `src/` 与 `.git` 一起带进 main 副本，
   污染门面白名单口径。改为复制后 `rm -rf main/src main/.git`。

顺手修掉一个**可观测性撒谎**形态：`Surface validator failures as annotations` 原本
`if: failure()` 无条件把 `/tmp/ib_validate.log` 整段发成 `::error::`，于是一次 dispatch-only
步骤失败会把"校验通过：版本规则…"这条正常日志标成 failure annotation。
现改为日志真的含 `[FAIL]` 才发，**不动任何判据**。

修复后第二次 dispatch run `53102215871` **success**，annotation 精确一条
`[MUTATION] total=9 pass=9 survived=0 leak=0 invalid=0`（M0/M1/M5/M6/M7/M8/M9/M10/M11），
失败 annotation 噪声 0。本地全矩阵 `adversarial_selftest_106.json` 则 **12/12 PASS /
0 SURVIVED / 0 INVALID**，含新增 M10、M11 两条植入缺陷证明。
至此"每条护栏都被证明"从本地一次性实验变成可重复的真 CI 入口，且仍只在 dispatch 路径、不污染 push/PR。

## 实验二结果：扩展版完整性不对等（本轮最硬的找漏）

真 Chromium 解包加载、真 B 站 HTTP 200，三形态的 `Boot Ibili v4.4.0.0 启动完成`
与 122 个 `__IB_*` 符号**完全一致**：

| 形态 | 只改一个本地文件 | 运行时结果 |
|---|---|---|
| E0 正对照 | 无 | 122 符号，`__IB_GLASS__.targets=12` |
| E1 | `e001.js` 追加注释 | **122 符号、无任何拒绝、装配照常**，与 E0 像素差 0 |
| E2 | `glass-scope.js` 的 `TARGETS=[]` | **122 符号、无任何拒绝**，仅 `__IB_GLASS__.targets=0` 静默降级 |

→ 与 10.5 证实的脚本版三层 sha 门控**形态级不对等**：MAIN world `js[]` 是浏览器按清单顺序
注入的本地文件，清单不声明也不执行 SRI；解包加载不走商店版的完整性哈希。[citation:11][citation:21]
**辩证看，这不是产品缺陷**：扩展包的威胁模型是"用户把整个文件夹下载到本地"，
本地文件被改意味着用户机器已被控制；商店安装版由 Chrome 侧完整性哈希与 CRX3 签名块承重。[citation:20][citation:13]
但按"源与启动器双方自适应"的目标，交付链上确实缺一道与脚本版同真值的校验，必须补。

**补偿已落库**：`scripts/verify-extension.py` 用与脚本版**同真值**的清单做离线验包
（js[] 顺序绑定 `order`、逐段 sha256 == `modules[].sha256`、拼串 sha == 清单 `sha256`、
`glass-scope.js` 的 `TARGETS` == `linkage.glassTargets`）。对两个篡改副本复跑：

| 包 | 验包结论 | 精确失败项 |
|---|---|---|
| E0 | PASS 7/7 | — |
| E1 | **FAIL 5/7** | `e001.js` 的 sha `5dfcf6e0… != 8361e507…`、拼串 sha `42dca00b…` |
| E2 | **FAIL 6/7** | `glass-scope.js 由清单 glassTargets 驱动` |

离线校验能精确检出两类篡改，**但不冒充运行时等价防护**：它是交付/安装前的一道门，
不是注入前的拦截。是否把验包接进发布门禁，留到 10.7/评定轮决策。

## 实验三结果：linkage 是冻结快照，"动态监测"这一条没做到

3 次独立运行 × `done` 后 0/1/2/4/8/16/32s 共 21 个采样点：

- `R.linkage` 三次运行**全部恒定** `total=27, ok=11, missing=2`，`warn=2` 恒定；
  `syms` 在 1s 内 112→116 后不再变。
- → 10.5 观察到的"P0 警告 13 段 / T1、P1 警告 2 段"**不是同一运行内随观测时间收敛**，
  而是**装配瞬间的页面相位差异**；`R.linkage` 在 `mark()` 时写进 `data-ib-boot` 一次，
  之后不再重算。敏感点在装配瞬间，不在 done 之后的采样延迟。
- 这收窄了 10.5 的挂账，同时**挑出一条真漏**：用户最初要的"动态监测每一部分运行状态"、
  "模块协作/启动器对模块的调用配合"，在 linkage 层只做到一次性探测，
  玻璃补片层才有低频跟随（`setInterval(once,8000)`）。不能把"27 段登记在册"写成"持续联动监测"。

**探针口径修正（不藏）**：相位脚本把 `R.modules` 当成含 `.ok` 的对象，
故 `modsOk=0 / modsMiss=27` 是无效辅助字段，不参与结论；补 `scripts/modules-structure.py`
读到真实结构为 `{provides, found, missing, cssIds, domain}`，27 段逐段在册。
主判据是 `R.linkage`、`warn`、`syms`。

## 评级与监测频次（动态，不上调闸门）

**A 维持（不上调）/ NO-GO 维持 / 高频次维持**：真 CI 植入缺陷入口与 12/12 变异全绿是证据增益，
但本轮同时确认两条不对等——**扩展版运行时无完整性校验**、**linkage 非持续监测**——
都是用户最初"模块协作不好 / 启动器对模块的调用和配合也不好"指向的层。
补偿工具到位不等于形态等价，评级与频次都不动。
监测继续按"能验层 / 不能验层"分账：真 CI 变异证明、离线验包、运行时反例属能验；
iOS Safari + Stay 设备级、12 目标全域可见、出口策略挡住时的页面视觉属不能验。

## 10.7 开局优先（协议 5–7 收官）

1. 给 `linkage()` 加低频跟随与 `R.linkageTicks`，把"一次性探测"补成真动态监测，
   并做植入缺陷证明（去掉跟随必须被新判据打红）。
2. `verify-extension.py` 接进发布前门禁 / 真 CI 步骤，让交付链上这道门可重复执行。
3. 交叉态：玻璃变量 `none` × 桥缺席 × 扩展包篡改，看 `R.glass`/`__IB_GLASS__` 是否误报。
4. 连续 CI 稳定性回读与负对照链路第三次独立触发。
三启动器两源最终交付、extension/dist/tag/Release 仍等评定轮。
