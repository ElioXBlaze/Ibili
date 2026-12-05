# Ibili · Edge / Chromium MV3 扩展版源码分支

这是**扩展版的可维护源码**，与另外两条分支并列、互不干扰：

| 分支 | 内容 | 发布 |
|---|---|---|
| `main` | 脚本版稳定版 + 11 语文档 + CI | `vX.Y.Z` |
| `preview` | 脚本版先行版（单个 `Ibili.user.js`） | 不打 Release |
| **`extension`** | **扩展版源码（本分支）** | **`edge-vX.Y.Z`** |

> 本分支原名 `edge`，已更名为 `extension`。tag 前缀 **`edge-v` 保持不变**：分支名与 tag 前缀不必一致，且 `RELEASE_CHANNELS.md` 与历史 tag 都用这个前缀。
>
> 权威规则见 `main` 分支的 [`RELEASE_CHANNELS.md`](https://github.com/ElioXBlaze/Ibili/blob/main/RELEASE_CHANNELS.md)。该文档第 3 节仍写着旧分支名 `edge`，因 `main` 为只读，未同步改名。

## 这里有什么

本分支是 4.1.7 发布态的逐字节基线：**28 个文件**与 [`edge-v4.1.7`](https://github.com/ElioXBlaze/Ibili/releases/tag/edge-v4.1.7) 的 Release 附件 `Ibili-4.1.7-Edge-Store.zip` 完全一致；另有分支自有文档，不进 zip：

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
PRIVACY.md                 商店提交用的隐私说明（4.1.7 快照）
README-EXTENSION.md        构建与加载说明
EDGE_SUBMISSION.md         商店「隐私」页逐项应答策略（由 main 迁入）

README.md                  本说明（分支自有，不进 zip）
publish.py                 本分支专用发布器（分支自有，不进 zip）
```

`src/core/ibili.core.js` **不要按顶层边界切片**：多个 content script 不共享 `const/let` 词法声明，曾导致 `IB_ASSETS is not defined`、设置界面初始化失败。

## 打包规则

- `manifest.json` 必须在 zip 根目录，不套外层文件夹
- zip 内不要目录条目，只放文件（Python `zipfile` 写入即可）
- **不要**把 `.zip` 放进 `main` 根目录；产物只挂 Release 附件
- 打包时只收 28 个发布态文件，`README.md` / `publish.py` 是分支文档，不进包
- 权限固定 `storage` / `downloads` / `contextMenus`，主机权限只 B 站三域
- 素材全部内嵌；包内不得出现 `eval`、`new Function`、远程 script、外部 CDN 域名

## 本分支如何「单独」发 Release、单独打 tag

### 先说 GitHub 的机制（这决定了「单独」是什么意思）

- **Release 是仓库级的**，没有「按分支分组」的 UI。所有 Release 都在同一个 `/releases` 列表里，能做的区分只有三件事：**tag 前缀**、**tag 指向哪个 commit**、**`make_latest`**。
- tag 也是**全局命名空间**，一个 tag 就是一个 git ref，不属于任何分支；所谓「属于 extension 分支」，只是指它**指向本分支历史里的某个 commit**。
- 因此「单独发」= `tag_name = edge-vX.Y.Z` + `target_commitish = extension 分支 HEAD` + `make_latest: false`（否则会抢走脚本版正式版的 `Latest` 徽章）。
- 创建 Release 时若 tag 不存在，GitHub 会按 `target_commitish` **自动建 tag**；若 tag 已存在，Release 直接挂到已有 tag 上，`target_commitish` 会被忽略 —— 这是最容易把 tag 挂错分支的地方。

### 为什么不用 main 的那份发布器

`main/scripts/publish.py` 的 `publish_release()` 里写死了：

```python
"target_commitish": sha_of("main")
```

所以走它的 `extension` 通道，tag 仍会落到 `main` 的提交上（历史 `edge-v4.1.7` 正是这么来的：指向 main 的 `4bcbb2ad`）。`main` 现在只读，不能改那个脚本，故本分支自带 `publish.py`，把 `target_commitish` 换成 `refs/heads/extension` 的 HEAD。

### 命令

`GH_TOKEN` / `GITHUB_TOKEN` 需 `contents: write`：

```bash
# 1) 只打 tag，不发 Release（tag 指向 extension 分支 HEAD）
python3 publish.py --version 4.1.8 --tag-only

# 2) 发扩展版 Release（自动建 tag 指向本分支 HEAD，上传 zip，make_latest=false）
python3 publish.py --version 4.1.8 \
  --file /path/to/Ibili-4.1.8-Edge-Store.zip \
  --title "Edge MV3 扩展版" --notes "……"

# 3) 已用 --tag-only 打过 tag，再补发 Release
python3 publish.py --version 4.1.8 \
  --file /path/to/Ibili-4.1.8-Edge-Store.zip --use-existing-tag
```

脚本内置护栏：版本号必须 `X.Y.Z`；附件名 `Ibili-<版本>-Edge-Store.zip` 必须与 `--version` 一致；预检 `tag_name` 是否已被 immutable release 占用；若 tag 已存在但不指向本分支 HEAD，直接拒绝；失败自动清理未发布的 draft。

### 不可变发布的硬约束

仓库设置 `immutable-releases: enabled`：

1. **顺序**：建 `draft` → 上传**全部**附件 → 再 publish。发布后附件永久锁定，补传必失败（踩过一次）。
2. **名字**：已发布过的 `tag_name` 永远不能再用，删 Release 也不释放；只能递增版本号。
3. **不可删改**：已发布 Release 的 tag 不能移动或删除。

### 标题与版本号

- `manifest.json` 的 `version` = `X.Y.Z`
- tag / Release `tag_name` = `edge-vX.Y.Z`
- 标题 = `[扩展版] X.Y.Z · <摘要>`
- 脚本版正式版用 `vX.Y.Z` 并设 `make_latest: true`；扩展版一律 `false`

### CI 路线为什么没用

`.github/workflows/*.yml` 只在默认分支 `main` 上生效，Actions 的 `workflow_dispatch` 入口也在那边；要让扩展版走 CI，得改 `main` 的 workflow（只读，不改）。因此扩展版发布走**本地脚本 / 维护者直跑**，不走 Actions。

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
6. 提交到本分支 → 打包 → 用本分支 `publish.py` 发 `edge-vX.Y.Z`

## 当前状态

- 分支已由 `edge` 更名为 **`extension`**，HEAD `9753529`，30→31 个文件（新增 `publish.py`）
- 本分支为 **4.1.7 基线**，尚未创建自己的 tag
- `EDGE_SUBMISSION.md` 已从 `main` 迁入（逐字节不变）；`main` 只保留 `PRIVACY.md`
- 历史上的 `edge-v4.1.7` 指向 `main` 的 `4bcbb2ad`，是 immutable release 的既成事实，**不能移动或删除**；见 `RELEASE_CHANNELS.md` 第 5 节
- **自 4.1.8 起**，`edge-vX.Y.Z` 才干净地指向本分支的发布提交
