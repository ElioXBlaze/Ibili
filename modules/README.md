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

## 现行口径（先行版）

本节只描述先行版当前实物的技术口径；稳定版以 `stable-version-source` 自身文件为准，两条通道互不以对方为参照。

### 字节与三层量纲

同一个装配串有三个不同的数，混用会得到错误结论：

| 量纲 | 值 | 用途 |
|---|---|---|
| UTF-8 字节 | 6,642,674 | 清单 `total`、`sha256`、网络传输 |
| UTF-16 code units | 6,361,434 | 运行态 `R.assembled`（JS `text.length`） |
| Unicode code points | 6,361,344 | 逐字符计数 |

差值由 90 个非 BMP 字符解释。另有两个不同用途的摘要：清单 `sha256` 是**拼串**摘要，`probe.manifestSha256` 是**清单文件字节**摘要，二者不相等属正常。

### 装配顺序

27 段按 `order` 全序拼接后做一次 `(0,eval)`；扩展版按同一顺序把各段静态注入 MAIN world 的 `js[]`。段间引用关系带环，一次 eval 的全局作用域使后向引用合法，因此**顺序不可改动**：改动会让拼串 sha 不符，三层门控直接拒绝。清单里的 `feature` / `dependsOn`（影子清单草稿）只是联动说明元数据，**不参与调度、不作为无环验收判据、不写回现行清单**。

`vue-runtime.a.js` 4,481,258 B 是单个可执行单元（Vue3 运行时 IIFE），按现行边界不可再拆；末段 `bundle-chunk.k.js` 1 B 为装配收尾占位。

### 命名与词表

`域名.字母.js` 是工程层命名（层 A，10 域，覆盖 27 段）。README 里按功能分组的 12 个分类是另一直交的说明层（层 B），当前为 `provisional`，**不作为现行清单真值、不冻结**；层 A 与层 B 不互相比较。功能归属以段首注释标题与段内锚点为准，未识别的段如实登记 `bundle-chunk`，不强行归类。

### 缓存分层

| 层 | 行为 |
|---|---|
| 装配快路径 | TTL 有效期内且完整性自洽 → 刷新零阻塞请求直接装配 |
| 后台协商 | 每 30 分钟静默复核；摘要变化则释放租约，下次导航换源 |
| 不可变前缀 | `jsdelivr@<commit>` 强缓存；分支回退可走 304 |
| 内容寻址块缓存 | IDB `ib-mod-v3/<通道>/chunks`，命中不重拉 |

**TTL 是保鲜窗口，不是「是否发 probe」的开关**：TTL 过期走共享缓存优先装配，不进入冷协商。清单 `cache.keys` 记的是 10 个**核心键模板**；运行态另有 recovery 族、`themeOverride` 等派生键，属状态偏好层，分开监测即可。缓存键全部带 `<通道>`，先行版与稳定版在 IDB / localStorage / BroadcastChannel 上互不串。三层 sha（probe 摘要、逐块 sha、拼串 sha）与清单结构门控一项都不省。

### 符号边界

`__IB_LOCAL_ROOT__` / `__IB_SOURCE__` 由扩展包 `local-root.js` 注入；`__IB_P2A__` / `__IB_INDEX_RUNNING__` 在本仓库全部交付物内只有引用、无赋值，属外部注入点，不在此处假定宿主。启动器自身不定义任何 `__IB_*` 符号。

## 开发者实机自查（先行版）

装 `main/Ibili.preview.user.js` 后访问 `www.bilibili.com`（保持请求桌面网站），刷新即可核对：

1. **状态条**：document-start 即出现，显示当前阶段；成功后移除。失败会显示原因，点击可复制诊断文本。
2. **中段可见**：`stage()` 每次推进都会写 `data-ib-boot`，所以协商源、取模块等中间阶段可直接读到，不必等 `done`。
3. **只读取值**：Safari 可用书签或小书签读 `document.documentElement.getAttribute('data-ib-boot')`；有控制台的环境直接读该属性即可。关注 `phase` / `mode` / `req` / `assembled` / `checks` / `err` / `warn` / `bad` / `contract`，以及 `R.world`、`R.modules`、`R.glass`（`hits` / `effective`）。

分账读法：

- `data-ib-boot` 为 `null` → 脚本未执行（开关、域名、导入地址或注入时机）
- `phase=integrity` / `incompatible` → 门控拒绝，`err` / `warn` / `bad` / `contract` 给出具体原因码
- `phase=error` → 静默失败分支，看 `warn` 与资源请求状态
- `phase=done` 但符号为 0 → 装配产物未落进页面

**截图与诊断字段不能互推**：同一 `phase=done` 态在不同运行里可以是空态重排骨架，也可以是首启引导或不同语言的问候；反过来看，`phase=boot` 与 `phase=done` 的两张截图也可能几乎相同。所以请以 `data-ib-boot` 原始字段为准，截图只作现象旁证；单张截图不构成真机渲染验收，开发者反馈请同时附诊断文本与截图。
- `mode=cached` / `req=0` → 命中快路径，属预期，不是「没拉取」的故障

**文件导入 / 粘贴全文安装的那份没有安装来源**：从 Release 附件或 DOWNLOAD 按钮拿到文件后走「文件导入」，管理器不会为它登记订阅地址，后续不会自动检查更新，升级须手动重装一次；要自动更新请改用「链接导入」订阅地址。

**同页只保留一个启动器**：稳定版与先行版二选一，不要在同一页面上同时启用。两条通道的 `CH` 字符串是唯一分隔物（localStorage 键、BroadcastChannel 频道名与缓存键都由它拼出），同页双注入会共享桥符号，页面顶部可能出现 `Ibili · …：error / TypeError: bridge.setRole is not a function` 提示条，两通道的缓存键也会合并或串味，缓存快路径归属丢失。这是双注入的形态干扰，不是脚本缺陷，也不构成真机渲染验收结论；自查前请先在脚本管理器里停用另一条通道再刷新取证，反馈仍以 `data-ib-boot` 原始诊断为准。

反馈请附：所用通道、`@version`、浏览器与脚本管理器、上述原始诊断文本、以及问题出现时的截图。`assembled` 请用 UTF-16 code units 口径比对，别拿字节数当它。

