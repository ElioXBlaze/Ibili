# 源分支模块说明（埃利奥 · 重新模块化）

## 切分依据（不再按等长字节草率切）

`bundle.js` 是 4.4.0.0 的完整血肉（6642674 B，sha `e1cef1f457656c6a`）。本轮**重新切分**：
切点只取两类真实锚点 —— 功能注释标题、顶层 IIFE 闭合行；再按体积约束合并/拆分
（单段 ≤ 420 KB）。每段功能归属**不靠人工猜**：扫段内的强锚点（CSS 节点 id、
`__IB_*` 符号、专用短语），命中 ≥3 次才具名定域，并把命中的真实字符串与次数写进
清单 `evidence` / `evidenceHits`；不足 3 次的一律如实登记为 `bundle-chunk`，
`weakSignals` 只列出现过的词，**不硬定功能归属**。

产物是压缩混淆的打包层连续字节，无法从产物层恢复完整功能语义边界 —— 这一条
写在这里，不假装已经按功能域完全解耦。能做到的边界：切点落在功能锚点、
具名段有强证据、装配按 `order` 全序拼接且逐字节等价原 bundle（sha `e1cef1f457656c6a`）。

## 模块表（27 段）

| order | 文件 | 域 | 依据 | 字节 |
|---|---|---|---|---|
| 1 | `modules/i18n.a.js` | i18n | `__IB_I18N` ×21 | 122948 |
| 2 | `modules/observability.a.js` | observability | `__IB_ENGINEER__` ×5 | 291484 |
| 3 | `modules/bundle-chunk.a.js` | bundle-chunk | `__IB_ASSETS__` ×1 | 288149 |
| 4 | `modules/bundle-chunk.b.js` | bundle-chunk | — | 103617 |
| 5 | `modules/glass-scope.a.js` | glass-scope | `disable-frosted-glass` ×4 | 420000 |
| 6 | `modules/search.a.js` | search | `settings-search` ×36 | 394901 |
| 7 | `modules/glass-scope.b.js` | glass-scope | `disable-frosted-glass` ×6 | 362654 |
| 8 | `modules/bundle-chunk.c.js` | bundle-chunk | — | 416571 |
| 9 | `modules/i18n.b.js` | i18n | `__IB_I18N` ×3 | 322867 |
| 10 | `modules/bundle-chunk.d.js` | bundle-chunk | — | 264092 |
| 11 | `modules/bundle-chunk.e.js` | bundle-chunk | — | 188519 |
| 12 | `modules/bundle-chunk.f.js` | bundle-chunk | — | 506216 |
| 13 | `modules/search.b.js` | search | `settings-search` ×15 | 354428 |
| 14 | `modules/search.c.js` | search | `settings-search` ×5 | 237812 |
| 15 | `modules/bundle-chunk.g.js` | bundle-chunk | — | 383264 |
| 16 | `modules/governance.a.js` | governance | `专注模式占位` ×6 | 123775 |
| 17 | `modules/bundle-chunk.h.js` | bundle-chunk | `ib-vol-hud-css` ×2 | 120998 |
| 18 | `modules/bundle-chunk.i.js` | bundle-chunk | `浮层搜索` ×2 | 120257 |
| 19 | `modules/bundle-chunk.j.js` | bundle-chunk | `浮层搜索` ×2 | 127597 |
| 20 | `modules/i18n.c.js` | i18n | `IB_TEXT_MAIN` ×7 | 429569 |
| 21 | `modules/layout-css.a.js` | layout-css | `ib-viewport-css` ×5 | 120746 |
| 22 | `modules/i18n.d.js` | i18n | `__IB_I18N` ×19 | 122905 |
| 23 | `modules/i18n.e.js` | i18n | `IB_TEXT_SETTINGS` ×5 | 121949 |
| 24 | `modules/search.d.js` | search | `浮层搜索` ×29 | 121255 |
| 25 | `modules/search.e.js` | search | `settings-search` ×36 | 427034 |
| 26 | `modules/search.f.js` | search | `settings-search` ×15 | 120016 |
| 27 | `modules/dock.a.js` | dock | `Dock 栏 · 自动半隐` ×3 | 29051 |

域分布：bundle-chunk 10、dock 1、glass-scope 2、governance 1、i18n 5、layout-css 1、observability 1、search 6

## 命名

`域名.字母.js`。`paths` 是 order→路径的唯一真值；**启动器与 `validate-repo.py`
都不硬编码任何块名**，源侧改命名/重切分只要同步清单即可，启动器字节不用动 ——
即「源文件更新就源文件更新，启动器更新就启动器更新」。

## 装配与联动契约（源与启动器双方）

1. 启动器读 `probe.json`：`base`（jsdelivr@commit 不可变前缀）、`manifestSha256`、
   `cachePolicy`；再用 `api.github.com/branches/<源>` 读真实 HEAD，不一致就改用
   `@HEAD` 的 immutable probe（绕开 `@分支` 的 12h 共享缓存旧字节）。
2. 第一层门控 `sha(清单文件字节) == probe.manifestSha256`。
3. 逐块第二层门控 `sha(块字节) == 块.sha256`；命中 IDB/内存缓存则复用。
4. 按 `order` 全序 `texts.join('')`，第三层门控 `sha(拼串) == 清单.sha256`。
5. **一次 `(0,eval)(text)`** 装配；之后启动器跑 `linkage()`：
   按清单每个模块的 `provides` 探测 `window` 符号，逐段写入 `data-ib-boot` 的
   `R.modules`，缺失的具名 warn。这就是「启动器对模块的调用和配合」与
   「动态监测每一部分运行状态」，不是装完就黑盒。
6. `applyGlassScope()` 按清单 `linkage.glassTargets` 给顶栏 / Dock / 卡片 / 面板
   及所有 shadowRoot 补 `--ib-filter-glass-1` 变量化玻璃规则，跟随
   `__IB_SETTINGS__.enableFrostedGlass`，开则全域、关则移除；不改血肉字节、
   不动三层 sha。对应「开启毛玻璃只有设置菜单变成毛玻璃」的具名修复。

## 缓存策略

- 缓存键绑定 `manifestSha256`；源改任一字节 → 清单 sha 变 → warm 判据失效。
- IDB `ib-mod-v3/<通道>`，值带块 sha；**WebKit/Stay 下 IDB 1500ms 超时降级内存表**，
  不再静默挂死（iOS Safari「装了刷新没反应」的主要形态之一）。
- JSD probe 回退带分钟级 bust；`@commit` 前缀 1 年 immutable。

## 失败可见

document-start 即显示状态条（通道/协商中/取块中/已就绪）；任一门控或运行时失败
显示具体原因、可点击复制 `data-ib-boot` 同值诊断；成功后移除。

## 扩展版

扩展包把本源整体下载进同一文件夹，按清单 `order` 改名 `eXXX.js`，由
`manifest.json` 的 `js[]` 静态注入，资源全在本地、不走网络、不走 eval；
跟随稳定版更新并做本地适配。

逐块 sha、字节、证据见 `manifest.json`，启动器以该文件为唯一清单。
