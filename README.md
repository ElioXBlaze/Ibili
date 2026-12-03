# Ibili · Edge / Chromium MV3 扩展版源码分支

这是**扩展版的可维护源码**，与另外两条分支并列、互不干扰：

| 分支 | 内容 | 发布 |
|---|---|---|
| `main` | 脚本版稳定版 + 11 语文档 + CI | `vX.Y.Z` |
| `preview` | 脚本版先行版（单个 `Ibili.user.js`） | 不打 Release |
| **`edge`** | **扩展版源码（本分支）** | **`edge-vX.Y.Z`** |

权威规则见 `main` 分支的 [`RELEASE_CHANNELS.md`](https://github.com/ElioXBlaze/Ibili/blob/main/RELEASE_CHANNELS.md)。

## 这里有什么

本分支是 4.1.7 发布态的逐字节基线：**28 个文件**与 [`edge-v4.1.7`](https://github.com/ElioXBlaze/Ibili/releases/tag/edge-v4.1.7) 的 Release 附件 `Ibili-4.1.7-Edge-Store.zip` 完全一致；另有两份仓库自有文档（本 `README.md` 与 `EDGE_SUBMISSION.md`）。

```
manifest.json              MV3 清单，version 4.1.7，name/description 走 __MSG_*
src/00-gm-shim.js          MAIN world 的 GM_* / unsafeWindow 适配
src/01-config.js           20 张素材内嵌 data URI（18 MB）
src/02-prelude.js          启动迁移
src/core/ibili.core.js     主逻辑，必须保持单文件
src/bridge.js              ISOLATED world 消息桥
service-worker.js          菜单 / 下载 / 导出导入
options.html · js · css    工程与数据入口
icons/16|32|48|128.png
_locales/<11 语>/messages.json
build-info.json            拆分与改动记录
PRIVACY.md                 商店提交用的隐私说明
README-EXTENSION.md        构建与加载说明
EDGE_SUBMISSION.md         商店「隐私」页逐项应答策略（由 main 迁入）
```

`src/core/ibili.core.js` **不要按顶层边界切片**：多个 content script 不共享 `const/let` 词法声明，曾导致 `IB_ASSETS is not defined`、设置界面初始化失败。

## 打包规则

- `manifest.json` 必须在 zip 根目录，不套外层文件夹
- zip 内不要目录条目，只放文件（Python `zipfile` 写入即可）
- **不要**把 `.zip` 放进 `main` 根目录；产物只挂 Release 附件
- 权限固定 `storage` / `downloads` / `contextMenus`，主机权限只 B 站三域
- 素材全部内嵌；包内不得出现 `eval`、`new Function`、远程 script、外部 CDN 域名

## 发布规则

版本号与 tag：

- `manifest.json` 的 `version` = `X.Y.Z`
- tag / Release `tag_name` = `edge-vX.Y.Z`
- 标题 = `[扩展版] X.Y.Z · <摘要>`，`make_latest: false`

仓库开启了 immutable releases，顺序必须是 **建 draft → 上传全部附件 → 再 publish**。发布后附件永久锁定，补传必失败；已发布过的 `tag_name` 永远不能复用。走 `main` 分支的：

```bash
python3 scripts/publish.py extension \
  --version X.Y.Z --file /path/to/pack.zip --title "Edge MV3 扩展版"
```

## 两份 PRIVACY.md 的关系

- `main` 根目录的 `PRIVACY.md` 是**权威版**：商店提交填的是它的公开 URL，永久留在 main。
- 本分支的 `PRIVACY.md` 是 4.1.7 发布态快照，与已发布 zip 内的副本逐字节一致；4.1.8 起打包前先从 main 同步，再随包分发。
- `EDGE_SUBMISSION.md` 内部引用的是 `blob/main/PRIVACY.md`，不受本次迁移影响。

## 与脚本版同步时

1. core 换为同一版本脚本的第 279 行起内容，保持单文件
2. 重放发布态补丁：`picsum.photos` → 随包随机场景图、`api.github.com` 版本检查停用、`contrib.rocks` → 包内 `contributors.svg`
3. 全包版本号同步（含 `sig` 缓存键、`diag.rev`、`out.build`），`vX.Y.Z-assets` 素材 tag 不要改
4. 11 语 `_locales/*/messages.json` 的短描述与脚本版 `@description` 逐字一致
5. `manifest.version` 必须递增（已上传过的版本号不可复用）

## 当前状态

- 本分支为 **4.1.7 基线**，尚未创建自己的 tag
- `EDGE_SUBMISSION.md` 已于仓库整理时从 `main` 迁入（内容逐字节不变）；`main` 只保留 `PRIVACY.md`
- 历史上的 `edge-v4.1.7` 指向 `main` 的一个文档提交，是 immutable release 的既成事实，**不能移动或删除**；见 `RELEASE_CHANNELS.md` 第 5 节
- 自 **4.1.8** 起，`edge-vX.Y.Z` 应指向本分支的发布提交
