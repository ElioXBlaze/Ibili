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

## annotation 取证链路负对照（真 CI）

`validate.yml` 的 `workflow_dispatch` 增加布尔输入 `annotation_selftest`，仅手动触发路径
跑一步 `echo "::error::[SELFTEST] ..."` 故意造假 FAIL；push / PR 路径完全不进这一步。

- REST `.../actions/workflows/validate.yml/dispatches` 带 `annotation_selftest=true` → run
  `53086695838` **success**，check-run annotations 里精确出现 `[SELFTEST] annotation 取证链路负对照`；
- 同 commit 的 push run `53086682720` **success** 且 `[SELFTEST]` 计数 0；
- 连续 push run `53085747902` / `53085833230` 同样 0。

结论：annotation 通道确实能把 runner stdout 翻成可读的失败明细，且**负对照不污染正常门禁**。
10.2 那句"job logs 出口 403、具体 FAIL 未取得"至此有了独立取证路径，不依赖下载端点。

## 隔离世界桥逻辑级双盲（真 Chromium + 真 B 站，不冒充 Stay 真机）

用 `new Function('window','unsafeWindow','document', 启动器源码)` 在 page world 里构造
**DOM 共享、JS 世界分离、unsafeWindow 指向 page realm** 的 Stay 形态模拟（`window` 参数为
隔离代理 `{}`，`document` 为真 DOM）。启动器对 `window` 只有 5 处引用，全是 PW 判定，
所以代理不会污染装配逻辑。

| 形态 | world | phase/req | 27 模块 | page 符号 | linkage | R.glass |
|---|---|---|---|---|---|---|
| A 直连 | page-or-direct | done/31 | 27 | 112 | ok=11 miss=2 | on=false |
| B 桥 | isolated-unsafeWindow-bridge | done/31 | 27 | 112 | ok=11 miss=2 | on=false |
| C 桥缺失 | page-or-direct | done/30 | 27 | 112 | **ok=0 miss=13** | on=false |

**B 与 A 逐项等价**：`PW.eval(text)` 把 6,361,434 B 拼串落到 page world，`linkage()` 读 PW 的
`provides` 全部对上，`applyGlassScope()` 读 `PW.__IB_SETTINGS__`。
**C 是关键反面证据**：没有 unsafeWindow 时装配靠间接 eval 侥幸落 page world、看起来"成功"，
但联动探测读错世界（13 段全 miss），设置真值也读不到 —— 说明桥不只是为了装配，
更是为了**模块联动与粘性自适应**。`Stay` 官方 API 列有 `unsafeWindow`，方向成立，
但本次是逻辑级模拟，真 iOS Safari + Stay 仍未跑。

### 交叉双盲：桥形态 × 毛玻璃开/关

| 态 | R.glass | computed 顶栏 | 主/shadow 补片 |
|---|---|---|---|
| A 基线 | on=false | `none` | 0 / 0 |
| B 开启 | on=true, patched=1, roots=2 | `blur(20px) saturate(1.8)` | 1 / 2 |
| C 关闭 | on=false, purged=3, roots=0 | 回 `none` | 0 / 0 |

点 Skip 进真实首页后 A→B / B→C 各 **2923 像素差**，与脚本版 10.2 的 2925、
扩展版本回合的 2925 同量级 —— 三种形态同一口径闭环。

### 两条观察误差（不钻牛角尖，也不藏）

1. 首轮三形态里 B 一度显示"零执行、零请求、零 UI"；长跑采样发现它 41.6s 正常
   `done / world=isolated-unsafeWindow-bridge / 115 符号`，只是网络拉取慢 + 前段
   `data-ib-boot` 不可见造成的观察误差。为此给启动器 `mark()` 加了**安全降级序列化**
   （全量 `JSON.stringify(R)` 失败时写最小诊断 `safe-fallback + stringifyErr`），
   契约新增静态判据；复验时未触发降级，属防御性改进，不冒充"定位了根因"。
2. 交叉双盲未点 Skip 的一轮 `B_vs_C=0`，与 computed 已回退到 `none` 矛盾；点 Skip 后
   复跑得到 2923/2923。再次印证：**视觉实验必须先跳过首启语言引导**，否则白底遮罩
   与时间漂移会造出假结论。

## 评级与监测频次（动态，不上调闸门）

**A 维持 / NO-GO 维持 / 高频次维持**：扩展版玻璃补片、annotation 负对照、桥形态三态
与交叉双盲都拿到真机/真 CI 证据，证据面继续变厚；但真 Stay 真机、12 目标只 4 命中、
`docs/index.md` 旧口径漂移、三启动器两源最终交付仍欠着，闸门不动、频次不降。

## 10.4 开局优先

1. 真 iOS Safari + Stay 形态的资料级/设备级可行性分账（本环境无设备，明确能验到哪层）。
2. 12 个玻璃目标在真实首页/设置页/播放页的分场景覆盖登记，把"4 命中"做成场景表。
3. `docs/index.md`「19 传输切片块」与 `release-spec.md` 旧口径的落实回合修正。
4. 连续 CI 稳定性回读与负对照链路的第二次独立触发（防单次巧合）。
