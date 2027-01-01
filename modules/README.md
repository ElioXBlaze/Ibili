# 源分支模块说明（埃利奥 10.1 · 可执行边界重新模块化）

## 这轮修掉了什么

上一版按功能注释/体积边界切 27 段，**每段不是完整 JS 单元**：脚本版一次 eval 拼串没问题，
但扩展版把各段当独立 `js[]` 静态注入时全部语法错 —— 这正是「拉取下来本地运行不行」
「各个模块之间协作不好」的实物根因。本轮把边界换成 **64 个逐段 `node --check` 通过、
可独立注入的执行单元**（历史扩展包已验证，拼串与本 bundle 逐字节相同），
严格同域相邻合并成 **27 个具名模块**，每段由整数个完整单元组成。

| 性质 | 值 |
|---|---|
| bundle | 6642674 B / sha `e1cef1f457656c6a` |
| 原子执行单元 | 64（全部 node --check 通过） |
| 具名模块 | 27（全部 node --check 通过） |
| 拼串 | 按 order 全序逐字节等价 bundle |
| 独立注入 | 支持（扩展版 MAIN world js[] 静态注入，不走 eval） |

功能归属不靠猜：段内强锚点（CSS 节点 id、`__IB_*`、专用短语）命中 ≥3 次才具名定域，
真实命中串与次数写进清单 `evidence`/`evidenceHits`；不足 3 次如实登记 `bundle-chunk`（11 段）。
产物是压缩混淆打包层，`vue-runtime.a.js` 单段 4,481,258 B 是一个完整 Vue3 运行时 IIFE，
按可执行边界无法再拆而不破坏独立注入 —— 如实登记，不假装切细。

## 模块表（27 段）

| order | 文件 | 域 | 单元数 | 依据 | 字节 |
|---|---|---|---|---|---|
| 1 | `modules/asset-layer.a.js` | asset-layer | 1 | `资源层：彻底去 CDN` ×7 | 15427 |
| 2 | `modules/observability.a.js` | observability | 1 | `__IB_ENGINEER__` ×3 | 3502 |
| 3 | `modules/bundle-chunk.a.js` | bundle-chunk | 2 | `__IB_SW_LOG__` ×3 | 3937 |
| 4 | `modules/i18n.a.js` | i18n | 1 | `__IB_I18N` ×19 | 14221 |
| 5 | `modules/bundle-chunk.b.js` | bundle-chunk | 2 | — | 8805 |
| 6 | `modules/iris-brand.a.js` | iris-brand | 1 | `艾尔丽丝` ×4 | 336 |
| 7 | `modules/playback-rate.a.js` | playback-rate | 1 | `倍速档位唯一权威源` ×4 | 4288 |
| 8 | `modules/bundle-chunk.c.js` | bundle-chunk | 30 | — | 9742 |
| 9 | `modules/observability.b.js` | observability | 1 | `__IB_ENGINEER__` ×5 | 115958 |
| 10 | `modules/bundle-chunk.d.js` | bundle-chunk | 1 | `页面渲染（Vue3）` ×1 | 47 |
| 11 | `modules/vue-runtime.a.js` | vue-runtime | 1 | `__IB_FLV_SOURCE__` ×2 | 4481258 |
| 12 | `modules/i18n.b.js` | i18n | 1 | `__IB_I18N` ×4 | 18598 |
| 13 | `modules/governance.a.js` | governance | 1 | `专注模式占位` ×8 | 474120 |
| 14 | `modules/bundle-chunk.e.js` | bundle-chunk | 1 | `IB_TEXT_MAIN` ×2 | 26970 |
| 15 | `modules/iris-brand.b.js` | iris-brand | 1 | `艾尔丽丝` ×3 | 11739 |
| 16 | `modules/bundle-chunk.f.js` | bundle-chunk | 1 | `IB_TEXT_MAIN` ×1 | 8573 |
| 17 | `modules/search.a.js` | search | 1 | `浮层搜索` ×3 | 12795 |
| 18 | `modules/bundle-chunk.g.js` | bundle-chunk | 6 | `IB_TEXT_MAIN` ×3 | 369401 |
| 19 | `modules/bundle-chunk.h.js` | bundle-chunk | 1 | — | 60742 |
| 20 | `modules/search.b.js` | search | 1 | `浮层搜索` ×3 | 12601 |
| 21 | `modules/bundle-chunk.i.js` | bundle-chunk | 2 | `浮层搜索` ×1 | 6352 |
| 22 | `modules/search.c.js` | search | 1 | `浮层搜索` ×70 | 932144 |
| 23 | `modules/search.d.js` | search | 1 | `settings-search` ×14 | 32381 |
| 24 | `modules/observability.c.js` | observability | 1 | `__IB_ENGINEER__` ×3 | 3064 |
| 25 | `modules/bundle-chunk.j.js` | bundle-chunk | 1 | `ib-layout-glass-css` ×2 | 4052 |
| 26 | `modules/dock.a.js` | dock | 1 | `Dock 栏 · 自动半隐` ×3 | 11620 |
| 27 | `modules/bundle-chunk.k.js` | bundle-chunk | 1 | — | 1 |

域分布：asset-layer 1、bundle-chunk 11、dock 1、governance 1、i18n 2、iris-brand 2、observability 3、playback-rate 1、search 4、vue-runtime 1

## 命名与双形态装配

`域名.字母.js`；`paths` 是 order→路径唯一真值，启动器与 `validate-repo.py` 不硬编码块名。
- **脚本版**：probe → 清单 → 逐块 sha → 按 order 拼串 → 一次 `(0,eval)`（Safari/Stay 隔离世界经
  `unsafeWindow.eval` 落到 page world）。
- **扩展版**：`scripts/build-extension.py` 把同一批模块按 order 改名 `eXXX.js`，同
  `local-root.js` / `bootstrap.js` / `assets/` 打进**同一个文件夹**，
  `manifest.json` 的 MAIN world `js[]` 按序静态注入，资源全本地、不走网络、不走 eval 装配。

这就是「扩展版启动器 + 源下载到本地打包进同一文件夹 = 完美扩展包」，
也保证「源更新只动源、启动器更新只动启动器」。

## 联动与缓存

装配后启动器跑 `linkage()`，按每段 `provides` 在 page world 逐段探测并写 `R.modules`；
`applyGlassScope()` 选择器由清单 `linkage.glassTargets`（12 项）驱动，跟随毛玻璃开关。
缓存键绑 `manifestSha256`；JSD probe 分钟级 bust；`api.github.com` HEAD 新鲜度挑战；
源更新后 `scripts/purge-jsdelivr.py` 主动消 12h 分支陈旧；WebKit/Stay 下 IDB 1500ms 降级内存表。

## 失败可见

document-start 即显示状态条；门控或运行时失败显示原因、可点击复制 `data-ib-boot` 诊断；成功后移除。
