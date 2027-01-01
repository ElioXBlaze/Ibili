# 10.7 · 对抗与沙盒测试收官（第十轮第七场，协议 5–7）

## 开局查资料（解 10.6 挂账）

- **动态跟随的正确形态**：`setInterval` 轮询 DOM 会持续空转、浪费 CPU；
  `MutationObserver` 是事件驱动、批量投递，只在实际变化时回调，且要缩小观察范围、加节流。[citation:12][citation:23][citation:25]
  后台标签页定时器被浏览器节流（最小间隔被拉长），所以低频兜底不能当唯一机制。[citation:21]
  → 10.6 挑出的「linkage 是冻结快照」应改为**事件驱动 + 节流 + 长间隔兜底**，而非单纯加一个定时器。
- **发布前门禁**：离线验包/校验和作为交付链上的门禁是常见形态，产物与源码、
  清单、SHA256 逐项比对后才允许发行；[citation:11][citation:14][citation:18]
  但「仅添加工作流不会自动启用分支保护」，门禁入口与放行判定要分开登记。[citation:15]
- **交叉态实验**：Playwright 的独立 context 天然做测试隔离，参数化可把多变量组合成矩阵，[citation:20][citation:13]
  但分层组合优于无脑全笛卡尔积，[citation:19] 两侧回放要按机制选观察层。[citation:16]
  → 本回合用「3 桥态 × 2 玻璃态 + 2 扩展篡改态 × 玻璃开」分层矩阵，不做全积。

## 现行真值（开局回读）

main `ba09e9f8` / pre `8fe3d296` / stable `f7564175` / extension `91e41660` / dist `76908d1a`；
CI 连续 success。两个启动器 21647 / 21624 B，`linkage()` 只在装配瞬间写一次 `data-ib-boot`，
`applyGlassScope()` 才有 `[400,1600,4000]` + 8s 跟随 + 600s 停止。

## 落实一：linkage 由冻结快照升级为动态跟随（两个启动器同步）

- `linkage()` 增加 `R.linkageTicks` 与 `R.linkage.ticks`，逐次可查；`R.warn` 去重防重算刷屏；
  探测真值口径（逐段 `provides` / `PW` / `cssIds` / `domain`）一字不动。
- 新增 `followLinkage()`：**MutationObserver 只观察 `childList+subtree`** + 8s 节流 +
  60s 兜底 interval（600s 后停止）。`mark()` 只改属性、`linkage()` 不增节点，
  故不会自触发循环；两处装配调用点共享缓存快路径与正常路径都接上。
- 新增结构判据 `linkage 动态跟随可观测`（要求 `s.count("followLinkage();")==2` 等），
  并由 `M12`（删 ticks 累加）/`M13`（改跟随间隔）两条植入缺陷证明必须变红。

## 落实二：发布前验包门禁接进真 CI

`validate.yml` 新增 `ext_verify` 输入与 dispatch-only 步骤：用已有四分支 checkout 现场跑
`build-extension.py`（清单 + 27 段 + 历史资源 zip + 玻璃模板）重建候选包，
再用 `verify-extension.py --ci` 做同真值逐段校验，输出 `::notice::[EXTVERIFY]` /
`::error::[EXTVERIFY]`。本地全链试跑：27 段 / 41 资源 / 29 条 js / 12 玻璃目标，
验包 **PASS 7/7**。新增判据 `埃利奥 10.7 发布前验包门禁` 由 `M14` 植入缺陷证明。

## 实验三：分层交叉态双盲（`scripts/cross-matrix.py`）

变量：桥形态 A 直连 / B unsafeWindow 桥 / C 桥缺席 × 玻璃开 / `--ib-filter-glass-1:none`；
扩展形态 基线 / `glass-scope.js` 的 `TARGETS=[]` 篡改 × 玻璃开。
真 Chromium + 真 B 站，逐态读 `R.glass` / `__IB_GLASS__` / `R.linkageTicks` /
`R.linkage` / `warn` / computed `backdrop-filter` / 补片数，专找误报。

## 实验四：负对照链路第三次独立触发

`annotation_selftest` 再触发一次，回读 `[SELFTEST]` 计数与 push 路径对照。

## 落实一/二结果：动态跟随与发布前门禁都拿到真 CI 证明

- 本地完整契约 **0 FAIL**；`adversarial_selftest_107.json` **15/15 PASS / 0 SURVIVED / 0 INVALID**，
  含 `M12`（删 ticks 累加）、`M13`（改跟随间隔）、`M14`（删 `ext_verify:` 定义行）三条新植入缺陷；
  `M15`（改陈旧清单 schema 断言）单独复跑 `PASS(killed)`。
- 真 CI gate2 run `53103397311`（sha `581659ed97`）success：
  `[MUTATION] total=12 pass=12 survived=0`、`[EXTVERIFY] PASS 7/7`，
  `Repository layout` / `Planted-bug guard proof` / `Extension pre-release verify gate` 三步全 success。
  把 M15 接进 CI 清单后 gate3 run `53103690743`（sha `9dcc454d8`）success：
  `[MUTATION] total=13 pass=13 survived=0`、`[EXTVERIFY] PASS 7/7`。
- **一次真红灯如实登记**：首包 `0574f7ac` 把门禁判据写成
  `"verify-extension.py --ext" in wf and "[EXTVERIFY]" in wf`，而 workflow 里 `--ext` 跨行、
  `[EXTVERIFY]` 属工具脚本而非 workflow → push run `53103215474` 与 dispatch run `53103250993`
  在 step 11 红，且 dispatch-only 两步骤被跳过（失败后后续默认 step 不执行）。
  修准判据（`--ext` / `--ci` / `[EXTVERIFY]` 归位）后 `581659ed97` push success、gate2/gate3 success。
  这是 10.2 / 10.4 / 10.6 之后「本地与 CI 形态不等价」的又一种：**判据口径本身写错**。

## 实验三结果：8 场景分层交叉态双盲（`cross_matrix.json`）

真 Chromium + 真 B 站 HTTP 200 全部，逐态读 `R.glass` / `__IB_GLASS__` /
`R.linkageTicks` / `R.linkage` / computed `backdrop-filter` / 补片数。

| 场景 | 世界 | linkage 段/ok/miss | ticks | 玻璃 | computed bf |
|---|---|---|---|---|---|
| S_A_on | page-or-direct | **19**/0/0 | 2 | on, patched=1, roots=2 | blur(20px) saturate(1.8) |
| S_A_none | page-or-direct | 27/12/1 | 2 | off, purged=0, roots=0 | none |
| S_B_on | isolated-unsafeWindow-bridge | 27/12/1 | 2 | on, patched=1, roots=2 | blur(20px) saturate(1.8) |
| S_B_none | isolated-unsafeWindow-bridge | 27/12/1 | 2 | off, purged=0, roots=0 | none |
| S_C_on | page-or-direct | 27/**0/13** | 2 | on, patched=1, roots=2 | blur(20px) saturate(1.8) |
| S_C_none | page-or-direct | 27/**0/13** | 2 | off, purged=0, roots=0 | none |
| X_base | 扩展 MAIN | — | — | __IB_GLASS__ on, targets=12 | blur(20px) saturate(1.8) |
| X_glass_tamper | 扩展 MAIN | — | — | __IB_GLASS__ on, **targets=0** | **none** |

**三条正面结论**：
1. **动态跟随真机生效**：6 个脚本版场景 `R.linkageTicks` 全为 2（至少重算一次），
   `R.linkage.ticks` 同步；10.6 的"冻结快照"至此补成事件驱动监测。
   独立诊断两轮 `ticks=1` —— 跟随由 DOM 变化 + 8s 节流决定是否触发，
   **不承诺固定次数**，这正是事件驱动的正确形态，不是漏跑。
2. **玻璃态跨世界无错配**：A/B/C 三桥态下开态都是 `bf=blur(20px) saturate(1.8)`、
   补片 1 + shadowRoot 2；关态都是 `none` / 补片 0 / roots 0。
   桥缺席（C）时 `linkage ok=0, missing=13, warn=13`，但玻璃仍按源侧 CSS 真值生效——
   复核了 10.3「桥不只管装配，更管联动与粘性真值」。
3. **扩展版玻璃开态首次验到肉眼级 computed**：X_base 的 `__IB_GLASS__.targets=12`、
   `bf=blur(20px) saturate(1.8)`，与脚本版同量级。

**两条抓到的真漏（协议 5–7 收官的找漏成果）**：

- **旧清单自洽通过**：`S_A_on` 装配的是 **19 段 `c001–c019.js`**（10.0 时代旧切分），
  而相邻 `S_A_none` 是 27 段现行 v4。同一启动器、同一源、同次实验，
  `req` 23 vs 31。网络侧定点诊断（`stale_manifest_diag.json`）：RAW probe、
  `@HEAD/probe.json`、`@commit/modules/manifest.json` 全部是现行
  `ib.modules.elio.v4` / 27 段 / sha `d56510cb…`；诊断真机两轮也都是
  27 段、`edgeBust=true`、`head=8fe3d296`。→ **偶发回退形态**（RAW 失败时走
  `JSD+'?ib=<bucket>'` 分支 URL 的 12h 边缘缓存），不是稳定复现、更不是代码回归；
  但启动器只校验 `pj.compatibility.launcher`，**不校验清单 schema / launcherVersion / count**，
  于是旧 probe + 旧清单 + 旧块三层 sha 各自自洽，门控诚实通过却装了旧版。
  这正是用户最初「拉取下来本地运行不行 / 旧字节」的可复现形态之一。
  `scripts/detect-stale-manifest.py` 已落库：对现行清单 `CURRENT 7/7`，
  对 `S_A_on` 的真机 `linkage` 精确判 **`STALE 7/9`**（19 vs 27，首段
  `modules/c001.js` vs `modules/asset-layer.a.js`）。工具只检出、不冒充门控。
- **扩展版玻璃状态误报**：`X_glass_tamper`（`glass-scope.js` 的 `TARGETS=[]`）下
  `__IB_GLASS__` 仍报 `on=true, patched=1, roots=2`，但 `targets=0` 且 `bf=none`——
  状态对象没有"实际生效命中"字段，只看 `on/patched` 会误读为玻璃已生效。
  与 10.6「扩展版运行时无完整性校验」拼起来，是同一块不对等的两个侧面。

## 实验四结果：负对照链路第三次独立触发

`annotation_selftest` dispatch run `53103326828`（sha `581659ed97`）success，
annotation 精确读出 `[SELFTEST]` 假 FAIL；同 commit push run `53103305562` 与
修复前 push run `53103215474` 均为 0。三次独立触发（10.3 / 10.4 / 10.7）
全部成立，push / PR 路径不污染。

## 评级与监测频次（动态，不上调闸门）

**A 维持（不上调）/ NO-GO 维持 / 高频次维持**：动态跟随、发布前门禁、13 项真 CI 变异证明、
8 场景交叉双盲是厚证据，但**收官回合反而抓到两条新漏**（旧清单自洽通过、玻璃状态误报），
都在用户最初指向的"源与启动器自适应""模块协作与启动器调用配合"那一层。
按评级影响频次：继续高频，且监测把「门控通过」与「装配的是哪一版」分开记，
不把 sha 自洽当成版本正确。

协议 1–4 探索、5–7 对抗与沙盒至此收官。**10.8 起进入协议 8–9 逐步落实**：

1. 启动器补清单 `schema` / `launcherVersion` / `count` 真值门控，不符走 `incompatible`
   可见提示；配套植入缺陷证明 + 真机旧清单负对照（用 `detect-stale-manifest.py` 复验）。
2. `__IB_GLASS__` 与脚本版 `R.glass` 加 `effective/hits` 字段，让 `patched` 不再误导；
   扩展版玻璃补片模板同步。
3. 把 `verify-extension.py` 的门禁结论接进交付清单与评定材料，明确"安装前校验 ≠ 运行时防护"。
4. 三启动器两源最终交付、extension/dist/tag/Release 仍等评定轮说可以。
