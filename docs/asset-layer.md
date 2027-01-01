# Ibili 资源层（直连仓库 / 容器级缓存 / ETag 校验）

> 1.9 起脚本版改用 **运行时装配层（2.0.0.0）**；Q 形态（`@require` 整包）为历史记录，见本文末。两层缓存分工：**整包缓存层（Q 形态，历史）**（`@require` 引 `bundle.js`，由脚本管理器按文件缓存，退役 `ib.mod.v3.<SOURCE>.*` IndexedDB 层）见本文末「整包缓存层（Q 形态）」；血肉资源层（`ib.asset.v1.*`）见下文。
>
> **现行口径边界**：下文「每次启动静默校验一次 ETag」只描述**血肉资源层**（语包 / 壁纸 / 角色图）。启动器**协商层**现行是缓存优先装配 + 后台节流复核（`no-cache` 可 304 / `@commit` 前缀 `force-cache`），**不是** ETag 全量校验；协商层、缓存键与刷新开销分账见 [flow.md §3](flow.md)。

## 一句话
脚本里 **`cdn.jsdelivr.net` 0 处**。资源全部直连 GitHub 仓库**两条资源源分支**（`stable-version-source` / `pre-version-source`），拉一次缓存到
**页面 origin 容器**（localStorage + IndexedDB），之后每次启动静默校验一次 ETag。

## 为什么改（历史诊断）
改用直连前的四根全挂在第三方 CDN 上，实测：
- 不可变 tag 根 `v4.2.9.0-assets` 缓存 `immutable / 1 年` → 永远返回**旧语包**
  （`ja.json` 269,847 B / `aliasClear` 缺失），4.3.0.9 补的 91 条译文到不了用户
- `@main` 根 `s-maxage=43200` + 浏览器 7 天 → 发布后长期拿不到新内容
- `api.github.com/contents` 实测 **403 rate limit exceeded**
- 壁纸 URL 硬编码在 CSS / `IB_ASSET_ROOT` 常量里，manifest 管不到 → CDN 一慢就白屏

## 三个根
| 顺序 | 根 | 用途 |
|---|---|---|
| 主 | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/<SOURCE>/<path>` | 全部文本 + 图片，实测返回最新、`ACAO:*`、强 ETag |
| 备 | `https://github.com/ElioXBlaze/Ibili/raw/<SOURCE>/<path>` | 302 到 raw，同源同内容 |
| 末 | `https://api.github.com/repos/ElioXBlaze/Ibili/contents/<path>?ref=<SOURCE>` | **仅文本**末位兜底；限流 60/h/IP，绝不承载图片 |

`<SOURCE>` 由启动器 `SOURCE` 通道承重；`pathOf` 与预取正则覆盖 `(?:stable|pre)-version-source`。
`@connect` 删 `cdn.jsdelivr.net`、加 `github.com`（仍 12 条）。

## 缓存（按用户口径）
| 类型 | 介质 | 键 | 生命周期 |
|---|---|---|---|
| 语包 / manifest / version（文本） | **localStorage** | `ib.asset.v1.<path>` | 拉一次永不过期 |
| ETag | localStorage | `ib.asset.v1.etag.<path>` | 每次启动校验一次 |
| 壁纸 / 角色图（Blob，24 张 15.15 MB） | **IndexedDB** | `ib-assets-v1 / blobs`，键为仓库相对路径 | 同上 |

**容器级语义**：这三层是页面 origin 的网站数据，**卸载 userscript 不会清掉**。
要清得去 **Stay → 设置 → 网站数据 / 清除缓存**（用户点名要的），或者更方便：
- 控制台 `__IB_ASSETS__.purge()`
- 工程面板 `assetPurge` / `assetSync`（设置页「重新同步资源」）
- 控制台 `__IB_ASSETS__.snapshot()` 看驻留量与校验统计

残留量级：单语包 ~270 KB；图片若全预取最多 ~15 MB。

## 每次启动静默校验一次 ETag
实测 `raw.githubusercontent.com` 返回强 ETag（内容 hash），带 `If-None-Match` 正确回 **304 / 0 字节**，
ETag 不匹配回 200 + 全文。

- **文本**：`GET + If-None-Match` → 304 命中 / 200 直接用新全文更新缓存，并自动
  `__IB_I18N_RELOAD__(<lang>)` 重载界面 → **以后语包更新，老用户不用手动清缓存**
- **图片**：`HEAD + If-None-Match` → 304 命中 / 200 才后台重拉 Blob（0 字节校验，不拉 6.6MB）
- 后台并发 3、`CHECKED` 标志保证**每次启动只跑一次**、失败静默保留缓存、不阻塞首屏、不刷屏
- 缓存命中时 `GM_xmlhttpRequest` 立即异步回本地内容（**零网络延迟**），校验在后台并行跑

统计看 `__IB_ASSETS__.snapshot().stats`：`etagChecks / etag304 / etagUpdated / etagFailed /
textHit / blobHit / prefetched`。

## 图片策略
- 源码里 `IB_ASSET_ROOT` 改成直连根 → `IB_MEDIA` 20 张图**立刻全部可用**，不再有 CDN 白屏
- CSS 3 处写死背景改成 `var(--ib-asset-*, url(<直连>))`：资源层没跑也能显示；
  拉到 Blob 后把 CSS 变量换成 `blob:` URL，`IB_MEDIA` 同键也原地替换
- 启动后台并发 2 预取：thumbs / characters 优先，full 排后；**不阻塞首屏**
- ⚠️ **诚实边界**：`full/stars.jpg` 6.6 MB，实测 raw 单根 35s 超时。首次后台补缓存可能慢，
  期间 CSS fallback 直连 URL 仍能显示；拉到后即变本地。弱网可重试，或在工程面板点 `assetSync`

## 配置文件
`assets/manifest.json` 的四字段于 **M3 根统一** 改指两源：`assets_tag` / `assets_root` 用 `<SOURCE>`
占位（`stable-version-source` / `pre-version-source`），`channels.stable` / `channels.preview` 分别
映射到两源；两源公用同一套 106 条文件，门面只留两个指针文件（`docs/manifest.json`、`docs/version.json`）。
`locales_root` 仍为仓库相对路径；不再有不可变素材 tag。

## 升级兼容
- `validPack` 去掉 `assetsTag` strict 判废 → 旧缓存不被 tag 变更整体作废
- `readWrap` 优先读 localStorage，读不到仍回退旧 `GM_getValue` 缓存顶一次
- `cacheSet` 双写：localStorage（主）+ GM（兼容备份）
- manifest 仍读（`assets_tag` 字段仅作记录），不再触发 `__IB_SET_ASSETS_TAG__` 重拉
- 旧的不变素材 tag 保留作历史档案，**运行时不再引用**

## 验证口径
真跑把 `cdn.jsdelivr.net` 全部 `abort('failed')`，仍应满足：切语言拿到新语包、
91 条译文生效、壁纸能显示、ETag 校验 304 命中、reload 后缓存仍在容器、
二次读取零阻塞、`purge()` 一次删净、pageerror 0。

## 整包缓存层（Q 形态）

脚本版启动器以 `@require` 引对应源分支 `bundle.js`（19 块按 `order` 拼回，sha256 == 清单 `sha256` == `sourceSha256`），由脚本管理器按文件缓存、在 document-start 与启动器同一 realm 注入，**零字符串 eval、零 IDB 模块缓存、零 19 次模块拉取**；这在强制内容世界、扩展自身 CSP 禁 `(0,eval)` 的 iPad Safari 上是唯一可行形态。

门面指针为 `docs/version.json`（`docs/manifest.json` 记资源根），两源 `probe.json` 的 `manifestSha256` 是清单文件字节 sha256；源分支元数据或任何块字节变化都必须联动重算，否则比对层判空。


## 运行时装配层（2.0.0.0 起，脚本版唯一承重形态）

Q 形态的 `@require` 由管理器按 URL 缓存，源内容变而启动器不变时用户拿不到新内容。2.0.0.0 把协商层搬进启动器运行时：

| 层 | 介质 / 键 | 语义 |
|---|---|---|
| 协商 | `probe.json`（raw 主 / jsDelivr 分支回退，`no-cache`）+ `branches/<SRC>` HEAD 挑战 | 返回 `base`（`@<40 位 commit SHA>` 不可变前缀）与兼容矩阵；源更新只动源；冷路径才发，HEAD 挑战按 TTL 降频，可 304 复用 |
| 传输切片 | IndexedDB `ib-mod-v3/<通道>/chunks`，键 = `path`，值带 sha | 27 段内容寻址，按 `order` 全序拼单串**一次 eval**；命中不重拉，但每次启动仍做完整性校验与拼串 sha |
| 完整性 | `probe.manifestSha256` → 每块 sha → 拼串 sha | 三层各自不可替代；任一不符不执行 |
| 共享惊群 | `ib.probe.lease/<通道>` 12s±jitter + BroadcastChannel / 轮询 IDB | 同刻 10 tab：1 owner 发 probe、9 waiter 0 跳复用共享缓存 |
| 降级 | 异步阶段 CSP 能力探测 → `role=status` / `aria-live=polite` DOM 提示 | 禁止字符串求值时引导扩展版，不静默失败 |

不可变前缀形式固定为 `jsdelivr@<commit>`（40 位真实 commit SHA），不是分支名或版本别名。

**与血肉资源层的分工**：本层只管「功能代码产物的传输、校验、装配与重建」；语包 / 壁纸 / 角色图的 `ib.asset.v1.*` 与 `ib-assets-v1 / blobs` 仍是上文那套页面 origin 容器级缓存，二者不互相替代。可重建缓存默认 best-effort：逐出后由缓存完整性守卫触发重建，失败释放租约、下次导航可再试。

**发布顺序（不可变 URL 契约）**：先推源分支 → 用 `scripts/derive-base.py` 取该分支 HEAD 的 40 位真实 commit SHA 生成 `probe.base` → 写回 probe 并推送 → GET 回读 `@<sha>` 下的 probe / 清单 / 抽样块 / bundle 逐字节与本地一致且响应带 `immutable`。jsDelivr 官方语义：精确版本 URL 内容永久、purge 只清 CDN 缓存不改写永久对象；分支 URL 约 12h 窗口，别名最长 7d，**均不得作 base**。


---

## 现行装配形态注记（埃利奥 10.4）

上文「整包缓存层（Q 形态）」与「传输切片 / 19 块」是历史形态登记，保留作决策档案。
现行 `2.0.0.0` 启动器按清单 `paths` 逐块拉取 27 段可执行模块并拼串一次 `(0,eval)`，
缓存键绑 `manifestSha256`，门控为 probe→逐块 sha→拼串 sha 三层；
扩展版则按 `order` 改名 `eXXX.js` 走 MAIN world `js[]` 静态注入，资源全在本地。
毛玻璃作用域由清单 `linkage.glassTargets` 驱动，开则主 document 与各 shadowRoot
同步补片、关则 `purge()` 全清，逐态可查 `R.glass` / `window.__IB_GLASS__`。

## 现行刷新开销分账（阶段审查登记）

「刷新就重新拉取 / 拉取太费时间」拆成四层，避免把不同层的开销混为一谈：

| 层 | 每次刷新 | 是否重拉字节 |
|---|---|---|
| 启动器协商 | 冷路径 probe + 按 TTL 降频的 HEAD 挑战；TTL 内 0 阻塞请求，后台按 30min 窗口节流复核一次 | `no-cache` 可 304；`@commit` 前缀 `force-cache` 强缓存 |
| 缓存优先装配 | `ib.probe.ttl/<通道>` + 完整性守卫 + 拼串 SHA-256 + 一次 `(0,eval)` | 命中**不重拉、不发请求**，CPU 侧完整性校验仍在 |
| 血肉资源层 | 每个已缓存资源一次 ETag 条件请求，后台并发 3 | 304 命中不下行全文 |
| 单点租约 | 12s±jitter + BroadcastChannel | 只压同刻多 tab 惊群，对单 tab 刷新无效 |

现行优化已落地：`@commit` 不可变前缀走 `force-cache`、协商层 `no-cache` 可 304、HEAD 挑战按 TTL 降频、
后台按 REVAL 窗口节流复核。三层 sha 与契约门控**未省略**；再调整缓存参数属**启动器算法变更**，
按 [flow.md §7.4](flow.md) 两启动器同批改、升 L 谱系号、更新 `docs/contract.json` 的 `cache` 段并做负对照回放。
