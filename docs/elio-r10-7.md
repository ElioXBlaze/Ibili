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

（以下结论待实验回读后补写，不预判结果。）
