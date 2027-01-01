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

（以下结论待实验回读后补写，不预判结果。）
