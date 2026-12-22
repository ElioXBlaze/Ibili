# Ibili 资源层（直连仓库 / 容器级缓存 / ETag 校验）

> 本文件是**资源层当期口径**（`docs/release-spec.md` §1 指定的唯一权威）。
> 发布 / tag / 标题 / 描述 / 分支树规则以 [release-spec.md](release-spec.md) 为准。

## 一句话
脚本里 **`cdn.jsdelivr.net` 0 处**。资源全部直连 GitHub 仓库 `main` 分支，拉一次缓存到
**页面 origin 容器**（localStorage + IndexedDB），之后按 24h 节流静默校验一次 ETag（清单驱动）。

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
| 主 | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/<path>` | 全部文本 + 图片，实测返回最新、`ACAO:*`、强 ETag |
| 备 | `https://github.com/ElioXBlaze/Ibili/raw/main/<path>` | 302 到 raw，同源同内容 |
| 末 | `https://api.github.com/repos/ElioXBlaze/Ibili/contents/<path>?ref=main` | **仅文本**末位兜底；限流 60/h/IP，绝不承载图片 |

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

## 缓存策略调优（4.3.5.2）

用户口径：「不会频繁扫描占用性能，也不会一更新或者卸载重装就得重新缓存，更不要动不动就没了」。

| 项 | 做法 |
|---|---|
| 扫描 | `ASSET_LIST` 固定清单驱动，不再启动时扫 localStorage 全表逐键发请求；语包等清单外已缓存文本并入同一批 |
| 频率 | `ib.asset.v1.checkedAt` 记上次成功校验时间，24h 内跳过；失败不记时间（下次继续试）；后台并发 3 |
| 生命周期 | 键 `ib.asset.v1.*` / `ib-assets-v1` **不带脚本版本号**：更新 / 卸载重装都不重拉 |
| 不误删 | `clearCache()` 与 `syncAll()` 默认跳过容器级资源缓存；只有显式 `purge()` / `syncAll(true)` 才清 |
| 缺失补拉 | `ensureAssets()` 并发 2 后台补，未命中缓存时用仓库直连 URL 兜底（首屏不空白），拉到后 `IB_ASSETS_UPDATED` 事件把 `img[data-ib-asset-path]` 换成本地 blob |

`__IB_ASSETS__.snapshot()` 增 `assetList` / `checkedAt` 真值；出口增 `assetSrc` /
`ensureAsset` / `ensureAssets` / `bindAssetImgs` / `list`。

**外置口径**：品牌字标 `assets/brand.svg`、徽标 `assets/big-vip.svg`、两张收款码
`assets/donate/*.jpg` 一律从仓库拉取并缓存；**按钮与菜单图标仍内嵌**（用户点名例外）。
IB_MEDIA 的 20 张插画 / 壁纸本来就是仓库直连，由 `prefetchMedia()` 持久化缓存。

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
`assets/manifest.json` 的 `assets_tag` 保留为 `main`（与脚本 `ASSETS_TAG` 对齐，仅作兼容键）；
`assets_root` 指向仓库直连根，不再有不可变素材 tag。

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
