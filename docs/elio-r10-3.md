# 10.3 · 探索回合（第十轮第三场，协议 1–4）

## 开局查资料（解 10.2 挂账）

- Chrome 官方：隔离世界与页面**共享 DOM 但不共享 JS 对象**；DOM 元素标准属性跨世界共享，
  动态 expando / 事件属性按世界分域存储，页面与内容脚本互不可见；跨世界通信必须走共享 DOM
  或 `window.postMessage`。[citation:12][citation:19]
- MV3 `content_scripts` 的 `js[]` **按数组顺序执行**，`css` 先于 `js`；`run_at` 决定注入时机，
  `world: MAIN` 直接进页面 JS 世界且不受页面 CSP 对内联脚本的限制。[citation:20][citation:21][citation:18]
- `workflow_dispatch` 可带 `inputs`，REST `.../actions/workflows/<file>/dispatches` 用同名输入触发；
  runner 工作流命令 `::error::` 由 stdout 生成 check-run annotation。[citation:14][citation:16][citation:13]
- 因此 10.2 遗留的三件事可以分别落地：annotation 链路做**负对照**、扩展版把玻璃补片
  作为 `js[]` 末条静态注入、隔离世界桥做**逻辑级双盲**（不冒充 iOS Safari + Stay 真机）。

## CI 转绿连续稳定性

10.2 收口后连续两 run `53085747902` / `53085833230` 均 success；此前 6 个 run 连续 failure
（历史红灯形态）。本回合新增提交后继续按同一口径回读，不把两次转绿写成"永远绿"。

## 扩展版补玻璃形态（源与启动器双方配合）

- 新增 `scripts/glass-scope.template.js`：**与脚本版启动器同一套口径**的 MAIN world 补片，
  源侧真值（`:root.disable-frosted-glass` + `--ib-filter-glass-1`）为主、设置 ref 为粘性辅证，
  `purge()` 连 shadowRoot 一起清，状态写 `window.__IB_GLASS__` 逐态可查。
- `scripts/build-extension.py` 用清单 `linkage.glassTargets` 注入 `__GLASS_TARGETS__` 生成
  `glass-scope.js`，放进**同一个文件夹**并作为 MAIN world `js[]` 末条（在 27 段血肉之后）；
  源侧改目标只动清单，不硬编码块名、不改血肉字节、不动三层 sha。
- 契约脚本新增三项静态判据：模板自洽、打包清单驱动、annotation 负对照入口。

### 真机（真 Chromium persistent context 解包加载，非 add_init_script）

| 态 | `__IB_GLASS__` | computed 顶栏/12 卡片 | shadowRoot 补片 |
|---|---|---|---|
| A 基线 | on=false, ticks=6 | `none` | 0 |
| B 开启 | on=true, patched=1, roots=2 | `blur(20px) saturate(1.8)` | 2 |
| C 关闭 | on=false, purged=3, roots=0 | 回 `none` | 0 |

真实 `www.bilibili.com` HTTP 200，122 个 `__IB_*` 符号；A→B、B→C 各 2925 像素差，
**扩展版"开则玻璃、关则干净"与脚本版同口径闭环**，且全程资源在本地、0 仓库拉取、无 eval 装配。

## 仍欠（辩证，不凑绿灯）

- 扩展版真机只验到顶栏三件套与 `.bili-video-card`；12 个清单目标里 `.ib-settings-surface` /
  `.ib-stage` 等在真实首页 0 命中，shadowRoot 内部元素逐项效果未验。
- 玻璃补片由工具生成后打进候选包；`extension` / `dist` 分支与 Release 未动，最终交付等评定轮。
- `docs/index.md` 仍有「19 传输切片块」旧口径漂移（现行 27 段），登记为落实回合挂账。
