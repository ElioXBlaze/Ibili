# Ibili · 浏览器扩展版源码分支（MV3）

这是**扩展版的可维护源码**，与另外两条分支并列、互不干扰：

| 分支 | 内容 | 发布 |
|---|---|---|
| `main` | 脚本版稳定版 + 11 语文档 + CI | 脚本版正式版 |
| `preview` | 脚本版先行版（单个 `Ibili.user.js`） | 不打 Release |
| **`extension`** | **扩展版源码（本分支）** | **`extension-vX.Y.Z.0`** |

> 本分支原名 `edge`，已更名为 `extension`。**自本轮起，本分支产生的一切命名一律用 `extension`，不再使用 `edge` 前缀。**
>
> 权威的仓库级规则见 `main` 分支的 [`RELEASE_CHANNELS.md`](https://github.com/ElioXBlaze/Ibili/blob/main/RELEASE_CHANNELS.md)；`main` 为只读，其文档目前仍写着旧分支名与旧版本号格式，本文件以维护者最新口径为准。

## 1. 版本号规则（本分支只收正式版）

```
X . Y . Z . N
          └─ 第 4 位：0 = 正式版；1, 2, 3 … = 前三位版本的第 N 个测试版
```

- `X.Y.Z` 是功能版本；第 4 位只标记「这是这个版本的第几个测试版」。
- 测试版 `X.Y.Z.1`、`X.Y.Z.2` … 只走 `main` / `preview`，**不会发到本分支**。
- 扩展版要提交插件商店、有审核、更新周期慢，所以**维护者只会发 `X.Y.Z.0`（正式版）的主脚本过来**。
- 因此本分支所有产物统一用 **`X.Y.Z.0`**：

| 位置 | 值 |
|---|---|
| `manifest.json` 的 `version` | `X.Y.Z.0`（Chromium MV3 允许 1–4 段整数，合法） |
| tag / Release `tag_name` | `extension-vX.Y.Z.0` |
| Release 标题 | `[扩展版] X.Y.Z.0 · <摘要>` |
| 附件 zip | `Ibili-X.Y.Z.0-Extension-Store.zip` |
| `make_latest` | `false`（不抢脚本版正式版的 Latest 徽章） |

`publish.py` 会**拒绝**任何末位非 `0` 的版本号，并校验附件名里的版本、以及 zip 内 `manifest.json` 的 `version` 三者一致。

## 2. 命名对照

| | 历史（4.1.7 及以前） | 本分支今后 |
|---|---|---|
| 分支 | `edge` | **`extension`** |
| tag 前缀 | `edge-v` | **`extension-v`** |
| zip 名 | `Ibili-4.1.7-Edge-Store.zip` | **`Ibili-X.Y.Z.0-Extension-Store.zip`** |
| 提交应答文档 | `EDGE_SUBMISSION.md` | **`EXTENSION_SUBMISSION.md`** |
| 运行时显示名 | `Ibili Edge Extension` | **`Ibili Extension`** |

**保留的两类 `edge` 字样，不是命名，改了反而出错：**

1. **客观平台名与地址**：`Microsoft Edge 加载项商店`、`edge://extensions`、以及源码里的 `edgeOffset` 等变量名 —— 前者是微软官方名称/真实 URL，后者是代码标识符，都不属于「命名体系」。
2. **历史归档引用**：已发布的 [`edge-v4.1.7`](https://github.com/ElioXBlaze/Ibili/releases/tag/edge-v4.1.7) Release 与它的附件名。该 Release 开启了 immutable，**不能改名、不能删除、不能移 tag**，且它指向 `main` 的 `4bcbb2ad`，本就不是本分支的产物。文档里只作历史说明，不再用它给任何新东西起名。

## 3. 这里有什么

初始源码基线来自 4.1.7 发布包；本轮按正式版 4.2.2.0 主脚本（`main` / `v4.2.2.0`，sha `fd012961…`）重建 core，并从 `v4.2.2.0-assets` 取 24 张素材逐字节内嵌。命名仍用 `extension` 口径；**已发布的 4.1.7 包不受影响**。

33 个**进包**的文件：

```
manifest.json              MV3 清单，version 4.2.2.0（四位版本号 X.Y.Z.0）
src/00-gm-shim.js          MAIN world 的 GM_* / unsafeWindow 适配
src/01-config.js           24 张素材内嵌 data URI（21 MB）
src/02-prelude.js          启动迁移
src/core/ibili.core.js     主逻辑，必须保持单文件
src/bridge.js              ISOLATED world 消息桥
service-worker.js          菜单 / 下载 / 导出导入
options.html · js · css    工程与数据入口
icons/16|32|48|128.png
_locales/<11 语>/messages.json
LICENSE · 版权声明.md       许可与权利声明（随包）
艾尔丽丝.md · assets-iris-版权.txt   角色设定与 Iris 素材授权条款（随包）
build-info.json            拆分与改动记录
PRIVACY.md                 商店提交用的隐私说明（打包模板）
README-EXTENSION.md        构建与加载说明
EXTENSION_SUBMISSION.md    商店「隐私」页逐项应答策略（由 main 迁入）
```

3 个**分支自有、不进包**的文件：

```
README.md        本说明
publish.py       本分支专用发布器
.gitignore
```

> `src/core/ibili.core.js` **不要按顶层边界切片**：多个 content script 不共享 `const/let` 词法声明，曾导致 `IB_ASSETS is not defined`、设置界面初始化失败。

## 4. 打包规则

- `manifest.json` 必须在 zip 根目录，不套外层文件夹
- zip 内不要目录条目，只放文件（Python `zipfile` 写入即可）
- 打包时只收 33 个进包文件，`README.md` / `publish.py` / `.gitignore` 不进包
- **不要**把 `.zip` 放进 `main` 根目录；产物只挂 Release 附件
- 权限固定 `storage` / `downloads` / `contextMenus`，主机权限只 B 站三域
- 素材全部内嵌；包内不得出现 `eval`、`new Function`、远程 script、外部 CDN 域名

## 5. 本分支如何「单独」发 Release、单独打 tag

### 机制（决定「单独」是什么意思）

- **Release 是仓库级**的，没有「按分支分组」的 UI。能做的区分只有三件事：**tag 前缀**、**tag 指向哪个 commit**、**`make_latest`**。
- tag 是全局 git ref，不属于任何分支；所谓「属于 extension 分支」，只是指它指向本分支历史里的某个 commit。
- 因此「单独发」= `extension-vX.Y.Z.0` + `target_commitish = extension 分支 HEAD` + `make_latest: false`。
- 创建 Release 时若 tag 不存在，GitHub 按 `target_commitish` 自动建 tag；若 tag 已存在，Release 直接挂到已有 tag 上、`target_commitish` 被忽略 —— 这是最容易把 tag 挂错分支的地方。

### 为什么不用 main 那份发布器

`main/scripts/publish.py` 写死了 `"target_commitish": sha_of("main")`，走它的 extension 通道 tag 仍会落到 main（历史 `edge-v4.1.7` 正是这么来的）。`main` 只读不能改，故本分支自带 `publish.py`，取 `refs/heads/extension` 的 HEAD。

### 命令

`GH_TOKEN` / `GITHUB_TOKEN` 需 `contents: write`：

```bash
# 只打 tag，不发 Release（tag 指向 extension 分支 HEAD）
python3 publish.py --version 4.1.8.0 --tag-only

# 发扩展版 Release（自动建 tag、上传 zip、make_latest=false）
python3 publish.py --version 4.1.8.0 \
  --file /path/to/Ibili-4.1.8.0-Extension-Store.zip \
  --title "MV3 扩展版" --notes "……"

# 已用 --tag-only 打过 tag，再补发 Release
python3 publish.py --version 4.1.8.0 \
  --file /path/to/Ibili-4.1.8.0-Extension-Store.zip --use-existing-tag
```

内置护栏：只接受 `X.Y.Z.0`；附件名与版本号一致；**读取 zip 根 `manifest.json` 校验 `version` 一致**；预检 `tag_name` 是否被 immutable release 占用；tag 已存在但不指向本分支 HEAD 直接拒绝；严格 `draft → 传 zip → publish`；失败自动清理 draft。

### 不可变发布的硬约束

1. **顺序**：建 `draft` → 上传**全部**附件 → 再 publish。发布后附件永久锁定，补传必失败。
2. **名字**：已发布过的 `tag_name` 永远不能再用，删 Release 也不释放；只能递增版本。
3. **不可删改**：已发布 Release 的 tag 不能移动或删除。

### CI 路线为什么没用

`.github/workflows/*.yml` 只在默认分支 `main` 生效，要启用得改 `main`（只读）。扩展版发布走**本地脚本 / 维护者直跑**。

## 6. 两份 PRIVACY.md 的关系

- `main` 根目录的 `PRIVACY.md` 是**权威版**：商店提交填的是它的公开 URL，永久留在 main。
- 本分支的 `PRIVACY.md` 是**打包模板**：已按 `extension` 命名口径更新，`X.Y.Z.0` 起打包前先从 main 同步内容、再套本分支的包名口径。
- `EXTENSION_SUBMISSION.md` 内部引用的是 `blob/main/PRIVACY.md`，不受影响。

## 7. 与脚本版同步时

1. 维护者发来 **`X.Y.Z.0` 正式版主脚本**（测试版 `X.Y.Z.N, N≥1` 不会发给本分支）
2. core 换为该脚本第 279 行起内容，保持单文件
3. 重放发布态补丁：`picsum.photos` → 随包随机场景图、`api.github.com` 版本检查停用、`contrib.rocks` → 包内 `contributors.svg`
4. 全包版本号同步到 `X.Y.Z.0`（含 `sig` 缓存键、`diag.rev`、`out.build`），`vX.Y.Z-assets` 素材 tag 不要改
5. 11 语 `_locales/*/messages.json` 的短描述与脚本版 `@description` 逐字一致
6. `manifest.version` 必须递增（已上传过的版本号不可复用）
7. 提交到本分支 → 打包成 `Ibili-X.Y.Z.0-Extension-Store.zip` → 维护者说「发」后，用本分支 `publish.py` 发 `extension-vX.Y.Z.0`

## 8. 当前状态

- 分支 `extension`，HEAD 见 git log；**本分支从未创建过任何 tag 或 Release**
- 已升级到 **4.2.2.0**，`manifest.version` 为四位版本号 `4.2.2.0`；24 张素材随包内嵌，4 份权利文本随包附
- 仓库里唯一的 `edge-v4.1.7` Release 指向 `main` 的 `4bcbb2ad`，是 immutable 历史归档，不能移动或删除
- `main` / `preview` / 所有既有 Release 与 tag 一律只读，本分支的改动不触碰它们
- 发布器已做只读演练（读 HEAD、查 tag 名占用），**本轮没有创建任何 Release 或 tag**
