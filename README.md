# Ibili · 浏览器扩展版源码分支（MV3）

这是**扩展版的可维护源码**，与另外三条分支并列、互不干扰：

| 分支 | 内容 | 发布 |
|---|---|---|
| `main` | 脚本版稳定版 + 11 语文档 + CI | 脚本版正式版 |
| `preview` | 脚本版先行通道（白名单树） | 正式版与测试版 Release |
| **`extension`** | **扩展版源码（本分支）** | **`extension-vX.Y.Z.0`** |
| `dist` | 已打包成品（zip + CRX3） | `dist-vX.Y.Z.0` |

> 本分支原名 `edge`，已更名 `extension`。**本分支产生的一切命名一律用 `extension`。**
> 开发者总纲 `docs/release-spec.md` 在 **四分支各一份且逐字相同**（见 §2.1），
> 扩展版与分发产物条目已并入总纲 §3.4 / §3.5 / §3.6 / §6.1–6.3。
> **`main` 是唯一权威写入点**；本分支与其他分支为镜像 / 产物，只读。

## 1. 版本号规则（本分支只收正式版）

版本号格式与通道含义的**唯一权威是 `docs/versioning.md`**；发布 / tag / 标题 / 描述 / 分支树
规则见 `docs/release-spec.md`。本分支只补一条约束：扩展版要提交插件商店、有审核、更新周期慢，
维护者**只会发 `X.Y.Z.0` 正式版**主脚本过来；测试版只走 `preview`。

| 位置 | 值 |
|---|---|
| `manifest.json` 的 `version` | `X.Y.Z.0`（Chromium MV3 允许 1–4 段整数） |
| tag / Release `tag_name` | `extension-vX.Y.Z.0` |
| Release 标题 | `[扩展版] Ibili <V>`（总纲 §3.5，无摘要副文） |
| 附件 zip | `Ibili-X.Y.Z.0-Extension-Store.zip` |
| `make_latest` | `false`（不抢脚本版正式版的 Latest 徽章） |

`publish.py` 拒绝末位非 0 的版本号，并校验附件名、zip 根 `manifest.json` 的 version 三者一致。

## 2. 命名对照

| | 历史（4.1.7 及以前） | 本分支今后 |
|---|---|---|
| 分支 | `edge` | **`extension`** |
| tag 前缀 | `edge-v` | **`extension-v`** |
| zip 名 | `Ibili-4.1.7-Edge-Store.zip` | **`Ibili-X.Y.Z.0-Extension-Store.zip`** |
| 提交应答文档 | `EDGE_SUBMISSION.md` | **`EXTENSION_SUBMISSION.md`** |

保留的两类 `edge` 字样不是命名：`Microsoft Edge 加载项商店` / `edge://extensions` 是平台名与真实地址，
`edgeOffset` 等是代码标识符；已发布的 `edge-v4.1.7` 是 immutable 历史归档，指向 main，不能改名删除。

### 2.1 规则文件一致性（硬约束）

`docs/release-spec.md` 是开发者侧唯一入口（总纲），在 **main / preview / extension / dist 四分支逐字相同**（sha256 相等）。
本分支这份是镜像，不得单独编辑；要改规则先在 main 改权威版、预览分支同步、再镜像到本分支。
其余规范镜像 `docs/naming.md` / `docs/versioning.md` / `docs/attribution.md`、
`assets/version.json` 与 `LICENSE` 同样与 main 逐字节一致，随包留档。
总纲 §3.4 / §3.6 已列入 `extension-vX.Y.Z.0` 与 `dist-vX.Y.Z.0` 的现行模板；
历史 `edge-v4.1.7` 按 §4.5 只读兼容。原「分发产物通道命名补充篇」已并入总纲并删除，
不再有第二份规则文件。

## 3. 这里有什么（57 个进包文件）

```
manifest.json                       MV3 清单，version X.Y.Z.0
src/00-gm-shim.js                   MAIN world 的 GM_* 适配 + 包内资源拦截
src/01-config.js                    24 张图 data URI + --ib-asset-* CSS 变量
src/10-packs.js                     11 语包 / manifest / version 随包文本
src/20-foundation/10-assets.js      __IB_ASSETS__ 资源层（包内语义）
src/20-foundation/20-observability.js   运行时可观测基线
src/30-i18n/10-boot.js              __IB_REG__ 注册表 + i18n 引导器
src/30-i18n/20-manifest.js          资源清单读取
src/30-i18n/30-config.js            配置升级
src/30-i18n/40-rates.js             35 档倍速唯一权威源
src/30-i18n/50-media.js             IB_MEDIA 真值表 + 顶栏遮罩 + 旧名解析
src/40-core/ibili.core.js           主逻辑（与权威脚本逐字节等价，单文件不切片）
src/bridge.js                       ISOLATED 消息桥 + Worker 启动
workers/i18n-worker.js              语包预解析与索引（计算线程）
assets/locales/*.json               11 语包原件（Worker 读取）
assets/resources.json · version.json 资源清单
service-worker.js                   菜单 / 下载 / 导出导入
options.html · js · css             工程与数据入口
icons/16|32|48|128.png
_locales/<11 语>/messages.json      扩展版口径短描述（逐语 ≤132）
LICENSE · 版权声明.md · 艾尔丽丝.md
docs/release-spec.md · naming.md · versioning.md · attribution.md（规范镜像）
build-info.json · PRIVACY.md · README-EXTENSION.md · EXTENSION_SUBMISSION.md
```

> **打包护栏**：包内只能有一个名为 `manifest.json` 的文件且必须在根目录（商店验证器按文件名扫描，
> 出现第二个会判 `More than one manifest.json file is present in the package`）。脚本版资源层清单入包
> 改名为 `assets/resources.json` 留档，运行时清单仍由 `src/10-packs.js` 的 `__IB_PACKS__` 以虚拟路径
> `assets/manifest.json` 提供，磁盘副本不参与运行。同步新版本时不得改回原名。

**3 个分支自有、不进包**：`README.md`、`publish.py`、`.gitignore`。

> `src/40-core/ibili.core.js` 保持单文件：顶层 `const/let` 不跨 content script 共享。
> 其余前置层按 IIFE 边界严格模块化，由 `manifest.content_scripts[MAIN].js` 锁定注入顺序。

## 4. 打包规则

- `manifest.json` 必须在 zip 根目录，不套外层文件夹；zip 内不写目录条目
- 打包只收 57 个进包文件，排除 3 个分支自有文件；产物只挂 Release 附件，不进分支根目录
- 权限固定 `storage` / `downloads` / `contextMenus`，主机权限只 B 站三域
- `web_accessible_resources` 仅 `workers/i18n-worker.js`（`use_dynamic_url: true`）
- 素材、11 语包、清单全部随包内嵌；运行时零仓库读取、零外部 CDN 域名、零 ETag 校验
- 包内不得出现 `eval` / `new Function` / 远程 script；`(0, eval)` 仅 XHR 桥 try/catch 内既存兼容分支
- 无 `fetch` / `GM_xmlhttpRequest` / `XMLHttpRequest` 直接指向 GitHub 域的调用点

## 5. 本分支如何「单独」发 Release、单独打 tag

**Release 是仓库级**，没有按分支分组的 UI。能做的区分只有三件事：**tag 前缀**、**tag 指向哪个 commit**、**`make_latest`**。
tag 是全局 git ref；「属于 extension 分支」只是指它指向本分支历史里的 commit。

`main/scripts/publish.py` 写死 `target_commitish = sha_of("main")`，走它的 extension 通道 tag 会落到 main。
故本分支自带 `publish.py`，取 `refs/heads/extension` 的 HEAD。`GH_TOKEN` / `GITHUB_TOKEN` 需 `contents: write`：

```bash
python3 publish.py --version X.Y.Z.0 --tag-only
python3 publish.py --version X.Y.Z.0 --file /path/to/Ibili-X.Y.Z.0-Extension-Store.zip --notes "……"
python3 publish.py --version X.Y.Z.0 --file <zip> --use-existing-tag
```

护栏：只接受 `X.Y.Z.0`；附件名 / zip 内 manifest.version / `--version` 三者一致；预检 tag_name 是否被 immutable release 占用；
tag 已存在但不指向本分支 HEAD 直接拒绝；严格 `draft → 传 zip → publish`；失败清理 draft。

**不可变发布硬约束**：建 draft → 上传全部附件 → 再 publish；已发布过的 `tag_name` 永不复用；已发布 Release 的 tag 不能移动或删除。

CI 路线不用：workflows 只在默认分支 `main` 生效，扩展版发布走本地脚本 / 维护者直跑。

## 6. 两份隐私说明的关系

- 脚本版权威说明是 `main` 分支的 **`docs/privacy.md`**（商店隐私政策 URL 填它的公开地址）。
- 本分支的 `PRIVACY.md` 是**扩展版包内说明**：按随包内嵌、零仓库读取、无 ETag 的真实行为书写，进商店包。
- `EXTENSION_SUBMISSION.md` 的「隐私政策 URL」指向 `blob/main/docs/privacy.md`；
  两份说明口径不同，互不覆盖，不得把脚本版的网络描述套到扩展版上。

## 7. 与脚本版同步时

1. 维护者发来 **`X.Y.Z.0` 正式版主脚本**（`N≥1` 测试版不进本分支）
2. core 换为该脚本锚点 `/* 菜单命令在 document-start 注册，随后派发。 */` 起内容，保持单文件
3. 前置层按 IIFE 边界拆模块；移植 `__IB_REG__` 引导层，禁用 fetch 回源
4. 资源层 `__IB_ASSETS__` 九个方法保留为包内语义，无 ETag / 预取 / 网络
5. 语包取 `main/assets/locales/*.json`，同步进 `src/10-packs.js` 与 `assets/locales/`
6. 24 张图取 `main/assets`，键按 `docs/naming.md` 新体系，内嵌 data URI 并钉死 `--ib-asset-*` 变量
7. 11 语 `_locales` 改扩展版短描述（≤132，不含脚本版外链 / ETag 口径）
8. 全包版本号白名单替换；`manifest.version` 必须递增（已上传过的版本号不可复用）
9. 跑 `node --check`、静态断言、vm 注入顺序、11 语切换实测，再打包
10. 提交到本分支 → 交付 `Ibili-X.Y.Z.0-Extension-Store.zip` → 维护者说「发」后用 `publish.py` 发 `extension-vX.Y.Z.0`

## 8. 当前状态

- 分支 `extension`；已发布 [`extension-v4.3.4.0`](https://github.com/ElioXBlaze/Ibili/releases/tag/extension-v4.3.4.0)（指向 `d44a5e2`，`make_latest: false`）
- 已同步到 **4.3.4.0** 正式版；60 个分支文件 / 57 个进包文件，24 张素材 + 11 语包全随包内嵌
- 模块化 11 个 MAIN 模块 + ISOLATED bridge + Worker 计算线程；core 与权威脚本逐字节等价
- 已清理旧口径权利文本 `assets-iris-版权.txt`，权利条款统一由 `版权声明.md` / `docs/attribution.md` / `艾尔丽丝.md` 承担
- `edge-v4.1.7` 是 main 上 immutable 历史归档，不能移动或删除
- 产物分发独立走 `dist` 分支（`dist-vX.Y.Z.0`，附件 zip + crx）
- `main` / `preview` / 所有既有 Release 与 tag 一律只读
