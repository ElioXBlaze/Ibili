# Ibili 发布与仓库规范（开发者总纲）

> **读者**：维护者、发布者、写发布脚本的 AI / 自动化。不是用户文档，不进 11 语 README。
> **地位**：本文件是**开发者侧唯一入口（总纲）**。各专项规则仍以各自的唯一权威文件为准，
> 见 [§1 单一真值源](#1-单一真值源与优先级)。本文件不复制权威规则正文，只给约束、模板与清单。
> **生效边界**：自生效后**新建的** Release / tag / 分支树 / 文档起执行；历史条目一律不追溯改写（§11）。

---

## 0 为什么有这份规范

生效前快照：当时共 68 条 Release（现为 70 条）。以下是**生效前**的风格统计，不是现行模板：

| 维度 | 实测形态 |
|---|---|
| tag 前缀 | `v` 18 / `preview-v` 46 / `edge-v` 1 / 其他 3（`ib-v*`、`v4.2.7.0-stable`、`4.0.7`） |
| 标题前缀 | `[先行版·正式]`、`[先行版]`、`[先行版·测试]`、`[扩展版]`、无前缀混用 |
| 版本标记 | `正式版`、`正式版（稳定通道）`、`正式版（先行通道）`、`beta（先行通道）`、`beta（补档）`、`（preview 通道）`、`（r2/r3/r4）` |
| 标题副文 | 有的含长变更摘要，有的只有版本号；分隔符 `·` / 空格 / 括号不统一 |
| 附件 | 早期 2 条为 0 附件，之后恒 1 个 `Ibili.user.js` |

根因是**每条规则散落在发布脚本、workflow 注释、README 和发布者当时的习惯里**，没有一份
开发者侧的统一契约。本文件把这些收成一套，并让校验器强制。

---

## 1 单一真值源与优先级

**任何规则只允许有一个权威落点。** 总纲只负责索引与补充约束，不制造第二份规则正文。

| 规则域 | 唯一权威 | 本总纲的角色 |
|---|---|---|
| 版本号格式 / 通道含义 | [docs/versioning.md](versioning.md) | 引用 + 落地检查项 |
| 文件 / 目录 / 语言代码命名 | [docs/naming.md](naming.md) | 引用 + 白名单补充 |
| 资源层 / 缓存 / ETag | [docs/asset-layer.md](asset-layer.md) | 引用 + 发布时资源清单约束 |
| 自述文件（11 语 README）写作与更新 | **本文件 §5.5** | 权威（语气 / 章节顺序 / 安装章分类与按钮 / 速览与主要功能 / 同步流程） |
| Releases、tag、标题、正文、描述、分支树、CI、凭据、分发产物通道 | **本文件**（含 §6.1–6.3） | 权威 |
| 版本真值（不是规则） | 脚本 `@version`、`docs/version.json`、git tag、Release `tag_name` | 不写进说明性文字（§5） |

**冲突裁决**：真值 > 专项权威文件 > 本总纲 > 脚本注释 > 历史习惯。
**改规则流程**：先改权威文件 → 同步 `scripts/validate-repo.py` / `scripts/publish.py` 护栏 →
**四分支同步本文件** → 重跑 §9 全部检查 → commit message 以 `release(policy):` 开头。
**写入边界（M1 定案）**：`main` 是门面与唯一权威写入点；`extension` / `dist` /
`stable-version-source` / `pre-version-source` 上的本文件都是镜像，其余分支自有文件与产物只读。
`preview` 分支已于 **M1 删除**，本文件由**四分支镜像**承重；旧址过渡登记见 §12.5。
任何"除某分支外全部只读"的旧说法一律作废。

---

## 2 版本号规则（权威：docs/versioning.md）

- 格式 `X.Y.Z.N`，四段十进制；第四位 `N` 是状态位，不是补丁号，**不是 semver**。
- `N = 0` → `X.Y.Z` 的**正式版**；`N > 0` → **下一个正式版** `X.Y.(Z+1).0` 的第 `N` 个**测试版**。
- 数字严格升序且与发布顺序一致；X / Y 位进位按 `docs/versioning.md` 递推。
- 历史三位写法 `X.Y.Z` 等价 `N=0`，**只读兼容，不再新发**。
- 规则切换发生在 `4.3.1.0` 之后；此前版本按当时规则解读，不追溯改写。

**发布者必须做的协调**（每次发版逐项对）：
1. `@version` 单处；脚本内运行时版本真值同步（当前 14 处，改版前先重新计数）。
2. `docs/version.json` 的 `versions.main` / `versions.preview` 双通道值。
3. 两个通道脚本各自 `@updateURL` / `@downloadURL` 指本分支 raw 地址。
4. 收敛正式版时，确认它正是前序 beta 声明的"下一个正式版"，不得跳号。
5. `latest` 只能由 `vX.Y.Z.0` 的正式 Release 以 `make_latest=true` 推进。

**双谱系（M0 定案，见 §12）**：发行版 `X.Y.Z.N`（当前目标 `4.4.0.0`）与启动器
`L` 谱系（`1.0.0.0` 起）**互不触发**。启动器 `@version` 是启动器唯一真值，`@updateURL`
指启动器自身；发行版真值由两源分支树、发行 tag、清单 `sourceVersion` 三者承重。
降号（`1.0.0.0 < 4.3.8.0`）不触发管理器自动更新，须一次性手动覆盖安装。

---

## 3 命名规则

### 3.1 文件与目录（权威：docs/naming.md）
路径即命名空间；小写 kebab-case；目录承担分类、文件名只留标识；三级封顶；
BCP47 语言代码与 N6 白名单 19 条是有意例外，不得"顺手统一"。
本总纲文件 `docs/release-spec.md` 本身符合 N1–N8，**不进 N6 白名单**。

### 3.2 分支
| 分支 | 定位 |
|---|---|
| `main` | **门面**：说明文档、证书、两个脚本版启动器（`Ibili.user.js` / `Ibili.preview.user.js`）、11 语 README、维护配套与两个指针文件 |
| ~~`preview`~~ | **M1 已删除**；旧址过渡登记见 §12.5，先行通道订阅地址为 `main/Ibili.preview.user.js` |
| `extension` | 扩展版启动器（打包时与文件一起在本地直接调用）与可维护源码，大部分删掉，只留与脚本版不同的东西 |
| `dist` | 打包好的成品 zip / crx（**暂不管**，只保留分支与镜像） |
| `stable-version-source` | 稳定版源文件：模块块、图片等全部资源、模块清单、本文件镜像 |
| `pre-version-source` | 先行版源文件：同上；**两源公用**，脚本版按需拉取、扩展版原封不动打包 |

三条发布分支（`main` / `extension` / `dist`）各有 tag 前缀，互不占用；
`stable-version-source` / `pre-version-source` 是长期**资源源分支**（§9.1 第一条已登记例外），不带 tag 前缀、不进订阅地址，发行版 tag 打在源分支 HEAD（§12）；除这两条外不得新建长期分支；临时分支不得出现在订阅地址或 tag 里。

### 3.3 分支树白名单（护栏强制）
| 分支 | 允许的路径 |
|---|---|
| `main` | **门面态 44 条**：11 语 README ×11、两个启动器、`docs/` 文档与证书、`scripts/` / workflows / LICENSE 等 9 个维护配套、6 徽章 SVG、**2 个指针文件**（`docs/version.json` 指针与 `assets/manifest.json` 指针）；**不含 39 条运行时资源** |
| ~~`preview`~~ | **M1 已删除**，不再计入树白名单校验；`--check-preview` 改判「分支必须不存在」 |
| `extension` | 瘦身后保留启动器装配契约（`manifest.json` 的 `js[]` 序列）与分支自有文件；扩展包由 main 门面一部分 + 扩展启动器 + 两源模块装配（§12） |
| `dist` | **暂不管**：仍 **恰好 7 条**，`Ibili-<V>-Extension-Store.zip`、`Ibili-<V>.crx` 等 |
| `stable-version-source` / `pre-version-source` | **恰好 64 条**：19 条重切模块块 + `bundle.js`（19 块按 order 拼回的整包，供启动器 `@require`）+ `modules/manifest.json` + `probe.json` + 39 条 `assets/` + 2 个 `assets/` 配置（`manifest.json` / `version.json`）+ `docs/release-spec.md` 镜像；两源公用同一套（逐字同套），允许后续轮次让先行源领先（§12） |

- **四分支镜像**：`docs/release-spec.md` 在 `main` / `dist` / 两条源分支**四条分支**上必须**逐字相同**（`extension` 只有 `Ibili.extension.zip`，无规范镜像）（sha256 相等），由 `scripts/validate-repo.py --check-branches` 的 recursive tree 比对强制；`--check-preview` 于 M1 改为「preview 分支必须不存在」的删除确认判据。
  五条分支的校验一律读 **recursive tree**（`?recursive=1`）并只筛 `type=blob`：非 recursive 时
  `docs/` 只显示为一条 `tree` 条目，会误判成"缺文件"或"多文件"。
- 门面 `main` 不放置 39 条运行时资源；所有图片、资源、模块一律归两条资源源分支，拉取与打包都从那里读（§12）。
  规范文件是**开发者文档**，不是运行时资源，`@connect` / 资源层不得引用它。
- `scripts/publish.py` 的 `push_preview_file()` 已随 M1 退役；旧址过渡窗口与迁移文案由 §12.5 登记，不靠重建分支实现。

### 3.4 git tag
| 用途 | 模板 | 示例形态 |
|---|---|---|
| 稳定通道正式版 | `vX.Y.Z.0` | `v4.3.3.0` |
| 先行通道正式版（稳定版同步） | `preview-vX.Y.Z.0` | `preview-v4.3.3.0` |
| 先行通道测试版 | `preview-vX.Y.Z.N`（N>0） | `preview-v4.3.2.2` |
| 扩展版源码 | `extension-vX.Y.Z.0` | `extension-v4.3.3.0` |
| 分发产物 | `dist-vX.Y.Z.0` | `dist-v4.3.3.0` |

**禁止**：`-stable` / `-release` / `-r2` / `-补档` / `ib-v` / 纯数字 / 无 `v` / 日期戳 /
任何非版本号后缀。修订一律靠**递增 `N` 或推进三段版本**，不得给同一 tag 加后缀。
历史 `edge-v4.1.7` 是生效前的不可变归档，只读兼容，不再新发；生效后扩展版一律用 `extension-v`。

**双谱系 tag（F1 定案）**：发行版 `vX.Y.Z.0` / `preview-vX.Y.Z.N` 打在**两源分支 HEAD**，其自动 Source code (zip/tar.gz)
即"源分支所有文件"；启动器大更新用独立 `launcher-v<L>` 前缀，两者互不触发。发行版
Release **0 附件**，回读记 `tag→commit ID` 并对归档提取逐条比对 `sha1("blob <len>\0"+content)`
（git blob sha 种类，外层 zip 字节不承诺稳定）；immutable release 发布后锁 tag 并出发布证明，
**发布前必须先复核 tag→commit ID 指向源分支 HEAD**（打错 commit 只能递增版本号，K94）。

### 3.5 Release 标题（`name`）
统一模板，**不含变更摘要副文**：

| 类型 | 模板 |
|---|---|
| 稳定通道正式版 | `Ibili <V> · 正式版` |
| 先行通道正式版 | `[先行版·正式] Ibili <V>` |
| 先行通道测试版 | `[先行版·测试] Ibili <V>（<下一位正式版> betaN）` |
| 扩展版源码 | `[扩展版] Ibili <V>` |
| 分发产物 | `[分发版] Ibili <V>` |

- `<V>` 恒为四段版本号；分隔符只用 ` · ` 与全角括号 `（…）`。
- 方括号前缀**共四种**：`[先行版·正式]` / `[先行版·测试]` / `[扩展版]` / `[分发版]`。
- 标题不写通道名散文（"（稳定通道）"/"（preview 通道）"）、不写"补档"、
  不写"本版重点"、不写日期、不写功能清单。功能一律进正文。

### 3.6 附件
- 正式发行版 Release：**0 个附件**，`tag_name` 打在源分支 HEAD，GitHub 自动源码归档即「源分支所有文件」；**测试版例外**：`preview-vX.Y.Z.N` 为保 11 语「先行版下载」按钮活链，可挂 **恰好 1 个** `Ibili.user.js`（内容 = `main` 上先行启动器字节，digest 与本地 sha256 一致），正文写明例外；
- 启动器 Release：**0 个附件**，`launcher-v<L>` 打在 `main` HEAD，两个启动器本体由 `@downloadURL` 分发。
- 扩展版源码 Release：**恰好 1 个** `.zip`，名为 `Ibili-<V>-Extension-Store.zip`。
- 分发产物 Release：**恰好 2 个**：`Ibili-<V>-Extension-Store.zip` 与 `Ibili-<V>.crx`；
  CRX 内嵌 zip 与商店 zip **逐字节一致**，`crx-info.json` 只留分支、不进附件。
- 附件不得含令牌、不得含第三方 CDN 地址、不得是可变指针文件。

### 3.7 术语表
| 统一用词 | 禁止的旧写法 |
|---|---|
| 正式版 | 发行版、稳定发布、正试版 |
| 稳定通道（main） | 稳定版通道、主分支通道 |
| 先行通道（preview） | 先行分支、preview 通道（散文里） |
| 测试版 / betaN | 预览版、先行版 beta、预发行版 |
| 收敛 | 转正、合版、发布成正式 |
| 补档（仅内部 commit 用语） | 写进标题的"补档" |

---


### 3.6.1 附件口径三并列（Elio r2.8 修准，适用域绑定）
(a) 默认 **N=0 正式发行版 ⇒ 0 附件**；(b) 仅显式标记为测试版且 **N>0** 时允许 1 个 `Ibili.user.js`；
(c) 历史「先行正式版 1 附件」（`preview-v4.3.8.0` / `preview-v4.3.9.1`）仅在指定历史版本与批准编号下作为例外登记，
不倒灌为通用规则。§5.5 按钮直链不得成为绕过本节的第二条资产入口；例外须映射到例外编号、ADR 与当时判定。
本节为**本地落实树修准稿**，远端规范镜像未写；交付留 2.10 评定轮。

## 4 Releases 规则

### 4.1 通道矩阵
| 动作 | main | preview | Release | tag |
|---|---|---|---|---|
| 测试版 `X.Y.Z.N`，N>0 | 不动 | 推脚本 + 规范镜像 | 1 条 | `preview-vX.Y.Z.N` |
| 正式版 `X.Y.Z.0` | 推主脚本 | 推同版本脚本（仅两条 URL 不同） | 2 条 | `vX.Y.Z.0` + `preview-vX.Y.Z.0` |
| 同步仓库文件（不发版） | 增量提交 | 不动 | 0 条 | 无 |
| 扩展版源码正式版 | 不动 | 不动 | 1 条 | `extension-v<V>` |
| 分发产物正式版 | 不动 | 不动 | 1 条 | `dist-v<V>` |

### 4.2 标志位矩阵（不可出错）
| Release | `draft` | `prerelease` | `make_latest` |
|---|---|---|---|
| `v<V>` | false | false | **true** |
| `preview-v<V>`（N=0） | false | false | false |
| `preview-v<V>`（N>0） | false | **true** | false |
| `extension-v<V>` | false | false | false |
| `dist-v<V>` | false | false | false |

### 4.3 不可变发布（M7 发布证明升级）
仓库开启 immutable releases，流程**固定为**（M7 升级为「发布证明 + 归档提取逐条 sha1」双证据，
证明登记见 `docs/m7_release_proof.json`；`tag_locked` 防止 tag 被打回主线 commit）：
`建 draft` → `上传全部附件` → `PATCH publish`；`tag_name` **永不复用**。
发布前 `scripts/publish.py` 的 `check_tag_free()` 同时查 Release 与 git ref；
失败则 `DELETE` 掉未发布的 draft 再退出，不留垃圾条目。
已发布的 Release **不改 tag、不换附件、不删**；需要修内容走 §10。

### 4.4 双通道同版本
正式版两条 Release 的正文**逐字相同**（同一份 body）：正文首行是
`# Ibili <V> · 正式版` 这一**共同标题**，通道差异只体现在 Release `name` 与 tag（§3.5 / §3.4），
不要求正文首行与各自 `name` 一致（§5.3 按本条解释）。
两个启动器同源：除 `var SOURCE`、`@updateURL` / `@downloadURL` 与本行注释外**逐字相同**（归一化后相等）。

### 4.6 Contributors 区块（GitHub 派生，不进发布契约）

Release 页的 `Contributors` 由 GitHub 依据提交作者与正文中的 `@` 提及自动派生，
发布器不设置、不上传、不校验；`author` 字段（发布者）、tag 与附件才是发布契约的一部分。
正文里任何 `@` 开头的用户脚本元数据名必须写成反引号 code span，
否则 GitHub 会把它解析成对同名 GitHub 账号的用户提及，生成与提交作者无关的 Contributors 条目。
禁令见 §5.1，模板见 §5.3，检查项见 §9.1，运行时护栏见 `scripts/publish.py` 的 `reject_bare_mentions()`。

### 4.5 历史风格不改写
生效前快照（当时 68 条）的 Release / tag **一律不改**：既有规则已声明"按当时规则解读、不追溯改写"，
且不可变发布下改 tag 不可能。统一标准只对**生效后第一条新 Release** 起强制。
历史条目的应有标题可在核验报告里做只读对照，不做远端修改。

---

## 5 描述规则（不与版本号挂钩）

**核心**：说明性文字不承载"当前是哪个版本"这一真值；真值只在 §1 的真值表里。

### 5.1 禁止
- 任何说明性文字里写"当前正式版 `<具体版本号>`"、"本版重点（`<具体版本号>`）"、
  "最近三次正式版"并列出版本号。
- 文档标题 / 文件名挂版本号（如 `说明-4.2.10.0.md`）、`@description` 写 beta 尾注或版本号。
- 简介写绝对日期、日期戳、"上线第 N 天"、发布时间（GitHub 自带）。
- 正文里写 CDN 地址、令牌、临时订阅地址、调试域名、AI / 工具名。
- 描述**已退役架构**的网络口径（旧资源根、旧版本检查方式、旧缓存语义）；
  说明性文档必须与 `docs/asset-layer.md` 当期口径一致。
- 营销词、emoji、主观评价、"最 / 第一 / 唯一"类表述。
- Release 正文与说明性文字出现裸 `@` 提及（如 `@updateURL` / `@downloadURL` 不加反引号）：
  一律写成 code span，防止 GitHub 派生错误的 Contributors 区块（§4.6）。

### 5.2 允许（边界，防止误伤）
- **Release `name` / `tag_name`** 必须含版本号：那是条目标识，不是说明性文字。
- **规则示例**（如 `docs/versioning.md` 的递推序列）可含版本号，属规则说明。
- **更新日志 / Changelog 正文**可引用历史 tag 与版本号，属记录，不是"当前状态"描述。
- Release 正文可写"本版内容"作为章节名，但章节里不写"当前版本是 X"。

### 5.3 Release 正文固定结构
```
# <项目名 + 版本号的共同标题（见 §4.4）>

<一句话定位：收敛关系 / 通道关系，不写"当前版本">

## 本版内容
- 条目化变更，说"改了什么、为什么"，不堆版本号、不堆营销词
- 承接前序 beta 的内容合并写，不逐条复述 beta 标题

## 验证
- 写明口径与数字（静态断言 / 真跑 / 回读各多少项，FAIL 多少）
- 口径不写清的计数等于没有；禁止只写"全部通过"

## 订阅
- 稳定版：<固定 main raw 地址>
- 先行版：<固定 main 上先行启动器 raw 地址>
- 两条地址各自声明 `@updateURL` / `@downloadURL`，订阅哪条只从哪条更新

## 已知待办（有则写）
- 明确"不影响本版哪部分体验"，不写空头承诺
```

模板与 `--notes` 传来的正文同样适用 §5.1 的裸 `@` 提及禁令；脚本元数据名一律带反引号。
`Contributors` 区块由 GitHub 派生，不写入正文、不写进检查清单（§4.6）。

### 5.4 文档简介
- 11 语 README：版本描述**只在全文最后一节**，内容指向 Releases / `docs/versioning.md`；
  顶部不写版本号，不写"本版重点"，不做"最近 N 次正式版"列表。
- `docs/` 下各文件标题中性化，不挂版本号；状态描述写"已生效 / 已落地"，不写"建议稿 · 待入库"。
- `assets/manifest.json` 的 `note`、`docs/version.json` 的 `note` 只写机制与规则指向。
- 12 语 `@description` 固定 1 条默认 + 11 语，只描述能力，不写版本号、不写 beta。
- **11 语 README 门面同构**：`<div align="center">` 块内固定八段——`# Ibili`、
  各语标语、11 项语言互链行、作者行 `**Xi/ElioXBlaze**　·　QQ **1134860332**`、
  各语版本信息行、一条统一的英文通道提示行（内容不挂钩版本号）、`</div>`；
  语言行不夹带作者或群号，作者行独立成段。末章统一为各语的「版本与更新记录」译名，
  **标题不含版本号**；历史版本要点只留在正文引用行与 Changelog 里。
  门面结构由 `scripts/validate-repo.py` 的 README 检查项强制。

### 5.5 自述文件（11 语 README）写作与更新规范

自述文件是**用户侧唯一门面**，11 语同构；本条是日后改 README 时必须遵循的写作契约。
规则只有一个落点（本文件），不在 README 里再写一份"怎么写 README"。

**语气（去 AI 感）**
- 陈述事实与动作，步骤用编号列表；一句话只说一件事。
- 不用营销词、夸张比喻、排比堆砌、拟人化旁白（"悄悄把声音还回来""最上头""顺手就领"）、
  绝对化表述、"最 / 第一 / 唯一"类评价、括号里塞解释性旁白、连续加粗强调。
- 不写"属预期""不谎报成功""如实告诉你"这类内部口吻或对话式安慰。
- **不确定就标明**：写"未确认 / 未逐项确认 / 已知原因包括"，不写"好像 / 似乎 / 大概率"，
  也不把推测包装成结论。真值 > 依据 > 推测，三者不能混写。

**章节顺序（11 语一致）**
```
门面（§5.4 八段）→ 功能概览（3×3 速览表 + 8 个 `###` 小节，同一章）→ 安装 → 键位速查 → 功能全量 → 它是怎么做出来的
→ 已知边界 / 常见问题 → 反馈 → 致谢 → 免责声明 → 许可与使用限制 → 版本与更新记录
```
末章统一为各语「版本与更新记录」译名，**标题不含版本号**；章节标题中性化，不用口语式钩子句。

**安装章固定结构**
```
## 安装
<!-- IB_INSTALL_CHOOSER -->
<开头导语：为何分脚本版与扩展版 + 两者区别 + 始终访问 www.bilibili.com>
<3 列对照表：格式 · 适用环境 · 看哪节教程（4 行纯文字，首列不带链接）>
### 脚本版（单 .user.js 文件）
#### 按钮与订阅地址
<开发者请选 PREVIEW 的提醒引用块>
<按钮区别说明：SOURCE / DOWNLOAD / 文本框 / 先行 vs 稳定>
<4 个按钮：2 行，先行 2 / 稳定 2>
<标签 + 1 个 fenced code block：稳定版订阅地址>
<标签 + 1 个 fenced code block：先行版订阅地址>
<按目标选：编号清单，逐条写"点哪个按钮、装什么版本">
#### iOS / iPadOS：Stay + Safari
#### Android：Edge + Stay / Via
#### 桌面浏览器
<以上 3 节各以一句"先按上面按目标选拿到地址/文件"开头，再接编号步骤>
### 扩展版（MV3 扩展包）
#### 按钮
<2 个按钮：crx 下载 / zip 下载>
<按钮说明与桌面安装手把手>
#### 桌面 Edge / Chrome：CRX
<!-- IB_CRX_INSTALL -->
<步骤 1..N>
#### 移动端 Edge / Chrome：不支持
> 移动端边界引用块
### 链接与订阅
<订阅口径说明（无链接、无代码块）>
<!-- IB_TEST_CHANNEL -->
```
- 三个 HTML 锚点 `<!-- IB_INSTALL_CHOOSER -->`、`<!-- IB_CRX_INSTALL -->`、
  `<!-- IB_TEST_CHANNEL -->` **不得删改**，护栏据此定位。
- 层级固定为 **3 个 `###` + 7 个 `####`**，11 语小节数量与顺序一致；
  各语用本语言自然译法，不要求逐句直译。
- **先分脚本版与扩展版，再往下分**：按钮、订阅地址、各端教程都必须落在自己那一类里；
  脚本版按钮与链接放一起，接脚本版各端教程；扩展版按钮放一起，接扩展版各端教程。
  链接与订阅小节只写口径，不再单独承载按钮或链接。
- **开头导语必须讲清为何分两条路线**：脚本版是单个 `.user.js` 文件、走用户脚本管理器
  （油猴脚本路径），手机 / 平板 / 桌面都能用；扩展版是 MV3 扩展包（`.crx` / `.zip`），
  按浏览器扩展方式在桌面 Edge / Chrome 加载；两者互不依赖、功能按平台能力裁剪。
- **按钮周围必须有提醒与说明**（防"点了不知道装了什么"）：
  - 一条引用块提醒**开发者 / 测试小伙伴选 PREVIEW**，并写明稳定版只收正式版、
    测试版只在 preview、两通道独立更新；
  - 一段按钮区别说明：`SOURCE` 打开脚本原文（部分浏览器扩展可从源码装脚本）、
    `DOWNLOAD` 下载 `.user.js` 走文件导入、文本框点右上角复制按钮粘到链接导入并由
    `@updateURL` 自动更新；写清每按钮行的先行 / 稳定语义；
  - 一段**按目标选**的编号清单，逐条写"点哪个按钮、装什么版本"（正式版 + 链接导入、
    正式版 + 文件导入、源码安装、尝鲜 / 测试、只读源码）；
  - 扩展版按钮说明要写清两个附件直链的分工、CRX 手把手路径与"zip 不用于手动安装"。
- **各端教程必须手把手**：3 个脚本版教程小节先点明用上面哪个按钮 / 文本框，再接编号步骤；
  步骤里不得写"下方地址"（订阅地址在上方按钮与订阅地址小节），要指向该小节。
- **格式选择按钮块**：固定 **6 个按钮**，脚本版 4（先行源码 / 先行下载 / 稳定源码 /
  稳定下载）按 2 行排列，扩展版 2（crx 下载 / zip 下载）1 行；顺序与清单不得增删，
  **不做「复制链接」按钮**。
- 按钮分工（**点击必须有实际结果**）：
  - 源码按钮 → §6.1 两条 raw 订阅地址，打开脚本原文；
  - 下载按钮 → **GitHub Release 附件直链**（`/releases/download/<tag>/<asset>` 或
    `/releases/latest/download/<asset>`），带 `Content-Disposition: attachment`，点了真下载；
    不再指向分支树页或 Releases 列表页；
  - 扩展两个下载按钮 → `dist-v<V>` 的 `Ibili-<V>.crx` 与
    `Ibili-<V>-Extension-Store.zip` 附件直链（§3.4 / §6.2）。
- **订阅地址文本框**：在脚本版「按钮与订阅地址」小节用**恰好 2 个 fenced code block**
  展示两条 §6.1 订阅地址，各带一行本地化标签（稳定版 / 先行版）。GitHub 自 2021 年 5 月起
  给所有 fenced code block 渲染**原生 Copy 按钮**（悬停出现在右上角，点一下复制整块内容），
  这是平台自带能力，不需要内联脚本、HTML 或扩展；README 里因此不能有 `onclick` /
  `javascript:` / `data-copy-url` 之类一键复制补丁。两个代码块内容必须逐字等于 §6.1 的
  `STABLE` / `PREVIEW`，由护栏校验。
- 按钮图片是本仓库 `docs/assets/badges/` 下的 6 个 SVG（`btn-preview-source.svg` /
  `btn-preview-download.svg` / `btn-stable-source.svg` / `btn-stable-download.svg` /
  `btn-crx-download.svg` / `btn-zip-download.svg`），**不引第三方徽章 / CDN 服务**；
  徽章文字是各语通用的技术串，本地化说明放按钮组说明、表格与正文，不为一个语种单独改徽章。
- **发版同步 `<V>`**：下载按钮链接里的 `preview-v<V>` / `dist-v<V>` / `Ibili-<V>.*`
  随各自通道版本推进；稳定版下载固定用 `/releases/latest/download/`，天然版本无关。
  脚本通道 `<V>` 取 `docs/version.json` 的 `versions.main`，分发产物通道 `<V>` 取
  `versions.dist`（两值可不同：CRX 重建受 §6.3 密钥约束、独立推进）；由护栏按这两个字段
  分别校验按钮 href，发版不改护栏。`versions` 是显式通道真值，不是版本号副本。
- 表格三列固定：**格式 · 适用环境 · 看哪节教程**，4 行首列是**纯文字格式名**（不带链接）；
  适用环境写清设备、浏览器、前置条件（脚本管理器 / 开发人员模式）与"是否用于手动安装"。
- **「链接与订阅」小节只写订阅口径与元数据**：订阅地址只在上文 2 个代码块里，
  不在代码块外写裸 URL、不在测试通道块里重复 `> \`https://...\`` 行；
  测试引导改为指向脚本版「按钮与订阅地址」的两个 PREVIEW 按钮或先行版订阅地址。
- 教程按环境细分：脚本版下 iOS / iPadOS、Android（Edge + Stay 与 Via 两方案）、桌面；
  扩展版下桌面 Edge / Chrome 与移动端不支持；不支持的环境也要有独立小节，不塞进引用块了事。
- 每条路线写全五项：**适用设备 / 前置条件 / 步骤 / 边界 / 更新方式**。
- 扩展版小节必须交代：附件名模板与 `dist` 分支 tag（§3.4 / §6.2，用 `<V>` 不写具体版本号）、
  开发者模式与 `edge://extensions` / `chrome://extensions`、新版浏览器对拖拽 `.crx` 的限制、
  解压加载的稳妥路径、自签名 CRX 不自动更新、Chrome 的"停用开发者模式扩展"提示、
  以及移动端 Edge 的边界（稳定版精选名单、Canary / Beta 隐藏开发者选项、"假安装"，并明确手机与平板改用脚本版）。
- **平台限制必须有可核对依据**；本包体积、移动端支持度等推测要显式标注"未逐项确认"。
  不写已退役架构的网络口径，不写"规划中 / 即将支持"这类未来承诺。

**功能概览（安装章之前）**
- 速览与主要功能合并为**同一章**：开头一段项目定位，接着 3×3 速览表，再接 8 个 `###` 小节；
  不再分设两章，避免同义重复与数字复述。
- 3×3 表格只写**用户能感知的功能与数字**；工程 / 内部指标（文件数、内嵌图数量、
  缓存架构、CDN 口径）不进速览，放到「功能全量」或「它是怎么做出来的」。
- 8 个 `###` 小节 11 语同构、编号 ①–⑧、顺序一致；⑧ 覆盖搜索浮层、
  响度 / 旋转 / 镜像 / 音画同步 / 环境光、评论与原版动态、收藏夹整理、IP 属地、
  兼容选项与设置备份，⑦ 覆盖大会员权益。不得出现某语种少一节的"不全"。
- 这一章同样遵守去 AI 感与"不确定就标明"规则，删掉文学化铺陈与同义重复句；
  载体、通道与隐私口径放在章首定位段与速览表，不在 8 节里再复述一遍。

**11 语同步流程**
1. 改一处结构或口径 → 11 语同步改，门面八段签名不变（§5.4）。
2. 附件名 / tag / 分支口径核对 §3.4 / §3.6 / §6.1–6.3；发版时同步 6 个按钮链接里的 `<V>`，
   稳定版下载固定 `/releases/latest/download/`，版本号只在 `name` / `tag_name` / 规则示例与按钮链接里出现。
3. commit message 以 `docs(readme):` 开头（若同时改了本规范，用 `release(policy):`）。
4. 跑 `scripts/validate-repo.py`（含门面、安装章、禁词、退役口径检查）与
   `--check-preview --check-branches`，记录 PASS / FAIL 口径。
5. 语气禁词与安装章锚点由 `scripts/validate-repo.py` 强制；新增禁词先改护栏再改 README。

---

## 6 通道、订阅与资源契约

- `@namespace` 恒 `https://ibili.app/`，**不得改**（改了丢用户 GM 存储）。
- `@name` 恒 `Ibili`（大写 I）；12 语 `@name:*` 同样不变。
- `@updateURL` / `@downloadURL` 各自指向本分支 raw 地址，双通道互不串版。
- `@connect` 只列运行时真会请求的域；新增资源根先加授权，删资源根同步删授权。
- 资源层：全部静态资源在 **main**，`assets/locales/` 11 语包、`assets/manifest.json`、
  `docs/version.json`、`assets/scenes/`、`assets/characters/`；零第三方 CDN。
- 语包 `dicts` 键集合、`schema`、`assetsTag` 守恒；每次发版前跑 i18n 键集 CI。
- 容器级缓存 + 每次启动静默 ETag 校验的语义见 `docs/asset-layer.md`，不得在 Release 正文里
  承诺"永久缓存不更新"。

### 6.1 四条通道与发布顺序
同一 `X.Y.Z.0` 的四条正式版条目按以下顺序发布，前一步成功才走下一步：
```
v<V>（latest） → preview-v<V> → extension-v<V> → dist-v<V>
```
创建 Release 时若 tag 已存在，GitHub 忽略 `target_commitish` 直接挂已有 tag，
故发布前必须预检 tag 名空闲；两条扩展相关 Release 同源同版本但 tag 名不同，互不占用。

### 6.2 分发产物（`dist`）
- `extension` 是可维护源码 + 拆分规则；`dist` 是从它产出的二进制成品，同源同版本、互不覆盖。
- `dist` 只收 `N=0` 正式版；测试版只走 `preview`，不产 CRX、不打 dist tag。
- 商店 zip 的 `manifest.json` 在压缩包根、无目录条目；CRX 内嵌 zip 与商店 zip 逐字节一致。
- `crx-info.json` 是核对记录（`crxId` / 公钥哈希 / 签名算法 / 各段 sha256），不进附件。
- 旧版本产物不保留：发新版时替换同名文件，历史成品由各自 Release 附件归档。

### 6.3 CRX 签名与密钥
- CRX3：`Cr24` + `version=3` + header 长度 + `CrxFileHeader` protobuf + zip 全文。
- 签名 `RSASSA-PKCS1-v1_5 + SHA256`；`crx_id = SHA256(SubjectPublicKeyInfo DER)[:16]`。
- 私钥只由维护者本地保管，不进任何分支、Release 附件、文档或产物；
  重建同 ID 的 CRX 必须复用同一把私钥，换钥等于换扩展身份。
- 自签名 CRX 的 ID 与商店分配 ID 不同，仅用于侧载 / 自托管；商店仍上传 zip。

---

## 7 构建与产物契约

- 主脚本是**产物，只读**：改动通过补丁脚本 + 锚点清单，sha256 指纹入档；
  逆变换必须能逐字还原成基线，证明未夹带私货。
- 发布前至少：`node --check` 双通道、静态断言、vm 真跑、i18n CI、
  `scripts/validate-repo.py --check-preview`、令牌残留扫描。
- 发布后回读：分支 blob 逐字比对、tag / Release 标志位矩阵、附件数量与大小、
  `latest` 指向、`version.json` 双通道值、订阅地址头信息。
- 数字口径必须写明统计范围（全文 / 某段 / 某类），禁止跨口径比较。
- 发布后对分支做的文档整理，不回溯修改已锁定的 zip / CRX 附件；
  由此产生的"分支与附件差异"须在核验报告登记，等下一个 `X.Y.Z.0` 一并对齐。

---

## 8 凭据与安全

- `GH_TOKEN` / `GITHUB_TOKEN` 只在 `Authorization` 头使用，不落任何文件 / 产物 / commit。
- 发布包、脚本、文档、附件统一扫描**令牌形态**（`ghp_` / `github_pat_` 开头的长串随机字符），
  必须为 0；规则文本里仅提到前缀名不算残留。
- 对话里明文出现过的令牌用完即撤销；CI 用 `secrets.RELEASE_TOKEN || github.token`。
- Release 正文、README、docs 不写内部调试端点、临时域名、测试用 URL。

---

## 9 检查清单

### 9.1 发布前（缺一不发）
- [ ] 版本号符合 `docs/versioning.md`，且未跳过 beta 声明的下一个正式版
- [ ] `@version` / 运行时真值 / `version.json` 双通道 / 两条订阅地址四项一致
- [ ] tag 模板符合 §3.4，且 `check_tag_free()` 通过
- [ ] 标题模板符合 §3.5，正文符合 §5.3，无版本号挂钩、无日期、无营销词
- [ ] 正文与 `--notes` 无裸 `@` 提及（校验器与发布器运行时护栏双重强制）
- [ ] 标志位矩阵符合 §4.2；正式版 `make_latest=true` 只给 `v<V>`
- [ ] 附件恰好 1 个且名 `Ibili.user.js`，与分支 blob 逐字一致
- [ ] `node --check` 双通道、静态断言、vm 真跑、i18n CI 全绿
- [ ] `scripts/validate-repo.py --check-preview` 与 `--check-branches` 通过（五分支规范逐字相同、五条树白名单、preview 分支不存在）
- [ ] 人工回执 decision record 按 §9.4 齐备，且绑定本次发布产物 digest；真机 / 外部 evidence 缺失按 §9.4 登记为 `not_evaluated`，不单独阻塞发布
- [ ] 令牌残留扫描 0

### 9.2 发布后
- [ ] 远端回读：分支 blob / tag→commit ID / Release / **0 附件 + 自动归档逐条 sha1** / `latest` / `version.json` / 发布证明
- [ ] 两通道脚本归一化逐字相同（仅差两条 URL）
- [ ] `dist` 恰好 7 条；`main` 门面 47 条、两源恰好 64 条；preview 分支不存在（§12.5 旧址过渡登记齐备）
- [ ] 订阅地址 HEAD 可达，`@version` 与预期一致
- [ ] 核验结果落档（PASS/FAIL 项数写清口径）

### 9.3 新增文件
- [ ] 符合 `docs/naming.md` N1–N8，未占 N6 白名单
- [ ] `scripts/validate-repo.py` 必需清单、`scripts/publish.py sync-main` 清单已同步
- [ ] 若是运行时资源：manifest / `@connect` / 11 语包 / 校验器 / 缓存层一并更新
- [ ] 若改了本规范：五分支同步、护栏同步、重跑 §9.1
- [ ] 11 语 README 门面同构、末章标题不含版本号、说明性文档无退役架构口径；
  按钮 href 与 `version.json` 同批、66 徽章不动、11 壁纸指源分支、CSP 条件句与迁移窗口双标记齐备
- [ ] **M7 完备回读**（`docs/m7_readback.json` 全项 ok，护栏 `check_m7_complete` 消费）：
  4 态装配字符数 + `js[]` 逐条差集 + 归档逐条 sha + 发布证明 + 更新链四态 + 10 origin 隔离 +
  租约 1/10 + 并发梯度 5 档 + 11 语 7/7 + GM 链 strict 负对照与注入时刻差 +
  跨块词法边 0 / 15 style 逐条差集 / 逆序负对照 / `const→var` 反向对照 / strict-lenient 双页
- [ ] 安装章符合 §5.5：三个锚点、层级 3×`###` + 7×`####`、开头导语讲清两条路线、
  **6 个按钮分脚本版 4 / 扩展版 2** 与 4 行纯文字表格、开发者选 PREVIEW 提醒、
  按钮区别说明与"按目标选"清单、4 条下载按钮为 Release 附件直链且各通道 `<V>` 与 `version.json` 对应字段一致、
  订阅地址文本框在脚本版按钮小节（恰好 2 个代码块且内容等于两条订阅地址）、
  无 `data-copy-url` 残留、代码块外无裸链接、各端教程不写"下方地址"、
  「链接与订阅」小节无链接、`docs/assets/badges/` 六张 SVG 存在且可解析、无 AI 腔禁词
- [ ] 「功能概览」单章含 3×3 速览表（只写用户功能）与 11 语同为 8 节的小节

### 9.4 真机 evidence 与发布决策承载面

- **机器可判定层与人工 / 外部层分开**：CI 能产出语法、静态断言、门禁三态与制品绑定；
  iPad Safari + Stay 在 bilibili 主站的渲染链冒烟属于人工 / 外部层，CI 不产出、也不得以自证
  evidence 顶替。evidence 由独立执行体产出，校验器只消费、不生成结论。
- **人工回执最小字段**：`decision_owner`、`outcome`（`release` / `hold`）、`approver`、
  `evidence_cutoff`、`approval_record_ref`；回执必须绑定本次正式版 main 产物的 sha256 前缀。
  缺任一字段、`outcome=hold`、或绑定的 digest 与发布产物不一致，决策不成立。
  **维护者在发布会话中的明确发布指令视为 decision record**：`decision_owner` 与 `approver` 同为维护者、
  `outcome=release`，`approval_record_ref` 取该会话，`evidence_cutoff` 取发布前快照时点；
  digest 绑定由核验报告与台账记录该次产物 sha256 前缀承重，不需另行提交表单。
- **真机 / 外部 evidence 的处置**：缺该层 evidence 时按三态 `not_evaluated` 在核验报告显式登记，
  不写成 PASS、不由机器自证顶替；`not_evaluated` 不构成发布阻塞，但不得静默省略该登记。
- **三态判据**：`local → informational`、`fork_pr → not_evaluated`、`ci → fail-closed`。
  `not_evaluated` 既不是 PASS 也不是 FAIL；静默放行与"永不失败"同形，禁止。
  机器判据是 signal，绿色结果不等于审批；无维护者授权不得放行。
- **同源约束**：同步产物的 `--out` 路径、evidence 生成器取 `@version` 与 sha256 的两个源、
  校验器读取被测产物的注入路径、以及 ③ 的 evidence JSON，必须指向同一次产物。
  注入路径本身不承载 digest，digest 绑定由制品字段承重；产物覆盖后 evidence 未重采即判 stale。
  若产物、evidence 与注入协同降级，机器自证无法自证自己被整体换锚，故最终锚是维护者授权回执绑定的 digest。
- **手写正式版正文**：正式版沿用 4.3.5.0 的「本版内容 / 删 / 改 / 增 / 目的 / 口径与边界 /
  验证 / 订阅 / 已知待办」体例，首行标题可挂版本号（§5.3 的不挂钩约束针对模板正文与说明性文字）；
  数字必须写明统计范围，两个比较基准分列、禁止互相顶替；未做的真跑不得写 PASS 项数。
- **真机项 T19（M1 登记）**：真 TM / VM 扩展链的首屏时刻与冷启 66 跳叠加口径，在 Chrome MV3 真链
  `boot.t0` 晚于 DCL 91 ms 之后仍未直证；按三态 `not_evaluated` 登记，不以 SW / scripting 模拟层等价结果顶替。
- **承载面变更**：改本条或 §9.1 须五分支同步、护栏同步、重跑 §9.1；只加 checkbox 行不产生门禁消费面，
  机器消费行与独立执行体是另一项动作，不得据"清单已写"宣称放行条件已具备。

---

### 9.5 模块化装配与静默比对检查项（M0 定案，M1 同步护栏）
1. **装配三契约**：按 `order` 全序拼单串 + **一次 eval**；跨块顶层词法边为 0；4 个关键 CSS 的 id/字符数回读齐全。
2. **禁止逐块 eval** 静态检查；`assemble(db)` 为每次页面启动的无条件动作，`warm-304` / `marker-only` / `manifest` 三分支都要装配。
3. probe 驱动：`ib.probe.v1` + `If-None-Match` 条件 GET；304 = **1 次 RTT + 0 下行 + 0 装配变更**，不得写零成本。
   **M6 消费面**：由 `docs/m6_realrun.json` 的 `warm-304` 态（跳数 / 下行 / 装配字符）与护栏 `check_m6_probe` 落判据；
   `probeLayer(db)` 只返回决策 `lease-skip / warm-304 / marker-only / manifest`，**绝不决定是否装配**。
   T11 精确表述：SW `fetch` 等价层 304 真机通过；真 TM `GM_xmlhttpRequest` 的 `revalidate`/`nocache` 组合下 304 是否透传到 `onload` 仍 `not_evaluated`（§9.4），M6 按此登记不放过。
4. 按 sha 差集只覆盖变化块；SRI/404 精确降级并保留旧缓存；GM 值租约式单点检查 24h±20% 抖动、10 tab 同刻仅 1 次 probe。
   **M6 消费面**：`applyDecision(db, d)` 按决策只拉变化块，装配由 `boot()` 无条件调用 `assemble(db)`；
   租约 `leaseMs()` = 24h×(0.8+0.4×rand)、写前重读保证 `probeCount` 单调不回退；
   `SRI不符` 精确拦（装配 0）、`404降级` 保留旧缓存（装配完整）、10 tab **1 CHECK / 9 SKIP** 真值均由 `docs/m6_realrun.json` 登记。
5. 更新链四态：降号 `NO_UPDATE` / 手动覆盖 / `UPDATE` 三步 / 幂等；真机 T17 两层拦截顺序（先 `connect-src` 网络出口、再 `unsafe-eval`）。
6. 11 语门面：66 处徽章相对路径不动、11 处壁纸改指源分支绝对 URL，真机 7/7 渲染；10 origin 的 IDB 隔离 10/10。
   **M4 消费面**：`docs/version.json` 的 `main` / `preview` 指针与 11 语按钮 `preview-v<V>` href 必须**同批前移**
   （第 3 轮「改一个值 +13 红」教训，落为 `chooser_links` + `V2 version_pointer_parity` 判据）；
   每语带 `IB_M4_CSP` 条件句（「站点策略变化时」，不写绝对支持/不支持）与 `IB_M4_MIGRATION`
   （启动器手动重装一次 / iOS 约 7 天可能重拉缓存）；由 `docs/m4_realrun.json` 逐语 7/7 渲染与 `check_m4_facade` 消费。
7. 同源多用：同一套源分支文件，脚本版拉取拼串、扩展版 `js[]` 序列静态装配；`D20` 49 小块合并**不采用**（守按需口径）。
8. 真机项 T8/T11/T12/T19 仍 `not_evaluated`，按 §9.4 如实登记，不以自证 evidence 顶替。
9. **P1 定案（v1–v4 十五轮深挖）**：切割面由 64 块 `rXXX` 整体重切为 **19 块 `cXXX`**（AST 语句边界优先 + ≤393,216 字符），重组逐字节相同、单跳上限 482,159 B；拼单串一次 eval 的装配三契约不变。清单须满足 `count=19` / `order` 全序 / `order_path_binding`（数组本身按 order 排列且路径与 order 绑定）/ `sourceSha256 == sha256 == 重组串 sha` / 19 块逐条 sha，`probe.manifestSha256` 恒等于**清单文件字节** sha。
   - **护栏两层**：静态判据抽为 `check_static_contracts()` **无条件执行**（直接读真实文件，不依赖门面登记 json）；真机结论层保留 `§9.4` informational。V14 四族动态化：切割面硬编码、`SOURCE_TREE` 63 项白名单、3 处旧路径模板、12 行版本号硬编码 → 以 `docs/version.json` 的 `V=versions.main` / `L=launcher` 推导交叉一致性判据。**正常发版只动两源分支 + tag/Release**，不再改 main 护栏。
   - **启动器韧性**：失败释放 GM 租约、单块降级、`partial` 不装配、`assemble` 完整性检查（缺块绝不 eval 半串）且 `incomplete` 时清 IDB probe 状态使下次导航必补齐；`ikeys(getAllKeys)` 一次性迁移清理 `CACHE+'modules/r'` 前缀孤儿键，旧 `ib.mod.v2.*` / `ib.asset.v1.*` 一条不动。
   - **同源多用**：两源 63 条同套字节（仅 `probe.json.source` 1 条差异），脚本版拉取拼串、扩展版 `js[]` 20 条静态装配；`D20` 小块合并仍不采用。

10. **Q 装配形态（诊断轮定案）**：脚本版启动器以 `@require` 引各自源分支的 `bundle.js`，由脚本管理器**按文件缓存并注入**，装配不再使用 `(0,eval)` / IndexedDB / 19 次模块拉取 / GM 租约；这在强制内容世界（扩展自身 CSP 禁字符串 eval）的 iPad Safari 上是唯一可行形态。两源 19 块与清单/门控/probe 逐字不动，`bundle.js` 是同一套字节的按序拼回（sha256 == 清单 `sha256` == `sourceSha256`）；扩展版仍用 `js[]` 静态装配，同源多用守恒。启动器谱系因代码体改动升 `1.0.0.6`，发行版真值不动。

## 10 失败、补档与回滚

- **draft 阶段失败**：删除 draft，修好后用**同一 tag** 重试（tag 尚未被发布占用）。
- **已发布后发现问题**：不可变发布不允许改 tag / 附件。
  - 内容小修 → 递增 `N` 发新测试版；正式版则推进到下一个 `X.Y.(Z+1).0`。
  - 需要回退用户 → 不得覆盖旧 tag；发布更高的正式版，并在正文写明回退内容。
- **补档**（历史上漏建 Release 的 tag）：用符合 §3.4 的**新 tag**，标题按 §3.5，
  正文注明"补档"仅在正文，不进标题；禁止给旧 tag 加 `-补档` 后缀。
- **preview 树被写脏**：用 `push_preview_file()` 重建白名单树（force 更新 ref 是既有设计），
  再跑 `--check-preview` 与 `--check-branches`。
- **tag ref 创建失败（名字保留 / 仓库级限制两分）**：`publish_stable` / `publish_preview` 先推分支文件
  再建 draft、发布；发布阶段 `pre_receive` 报 `Cannot create ref due to creations being restricted`
  （常伴 `tag_name was used by an immutable release` / `Published releases must have a valid tag`）时，
  会留下「分支脚本已推进、Release 与 tag 未发、`latest` 与 `version.json` 仍旧版」的半态。三条错误是
  同一根因的连锁消息，不逐条独立归因。处置顺序：
  1. 确认 draft 已由发布器清理、目标 tag 仍 404、分支 blob 与本地产物逐字一致；
  2. **探针判据**：用一个明显无关、不占未来版本号的探针名 `POST /git/refs` 创建 `refs/tags/<probe>`，
     成功后立刻 `DELETE` 清理，并查 `GET /repos/<owner>/<repo>/immutable-releases` 与 rulesets：
     - 探针 **201**、目标 tag **422** → **目标 tag 名被 immutable release 永久保留**（曾 published 后删除，
       已删条目不出现在 Release / tag 列表）；全权限 token 与 bypass 权限都不改变这一事实，属平台层名字保留；
       **关闭 `immutable-releases` 设置也不释放已保留的名字**——不可变性只对未来的版本生效，
       已发条目的 `immutable` 字段不回溯改写，`pre_receive` / `tag_name was used by an immutable release`
       仍原样返回；该动作不改变探针判据，名字保留分支只有 forward-fix；
     - 探针也 **422** → 仓库级 creations 限制，才考虑放开 tag 创建 / 给凭据 bypass，或先推送合规 tag
       后用 `--verify-tag` 形态补建同名 Release；
  3. **名字保留只有 forward-fix**：推进到下一个合法版本号，重算产物 digest 与人工回执绑定；
     在正文「口径与边界」写明跳号原因与平台证据，并对 §9.1 第一条「未跳过 beta 声明的下一个正式版」
     做例外登记。**不得**用近似 tag 名（补档后缀、去 `v` 前缀、补 `0` 等）绕开 §3.4，
     也不得只发先行版正式版凑数；
  4. 若属仓库级限制且已解锁，补建时只调 `release()` 发缺失的 Release，
     **不重跑整个 `publish_stable`**（分支已推，重复提交无益且半态扩大）；
  5. 若维护者选择不解锁 / 不 forward-fix，须显式把分支脚本回退到发布前基线以消除半态，并在核验报告登记；
  6. 不可变发布下已 published 的条目不可补 asset、不可改 tag；响应丢失先 GET 判存，只改 title / notes；
     已 published 且资产不全只能 forward-fix，按本条与"内容小修 → 新版本"推进。
- **半态登记**：任何"分支与 Release 不同步"的中间态都要写明当前分支 sha16、待发 tag、
  `latest` 指向与 `version.json` 三通道值，不冒称已发布。

---

## 11 生效与变更记录

- 本规范生效后，§3.4 / §3.5 / §3.6 / §4.2 / §5 / §6.1–6.3 由 `scripts/validate-repo.py`、`scripts/publish.py`
  与 `.github/workflows/release.yml` 的发布前置校验共同强制。
- 生效前快照（当时 68 条）的 Release 与全部历史 tag 保持原样，作为"当时规则"的档案。
- 原 `docs/release-naming-addendum.md`（分发产物通道补充篇）已并入本文件 §3.4 / §3.5 / §3.6 /
  §4.2 / §6.1–6.3 / §9，两分支副本删除；规则仍以本文件为唯一落点。
- 本文件在 **main / extension / dist / stable-version-source / pre-version-source 五分支各一份且逐字相同**；只改一份会被远端校验判 FAIL。
- **M3 根统一**：`modules/r002.js` 的 `pathOf`、预取正则与 `IB_MEDIA` 兜底判定一律覆盖
  `(?:stable|pre)-version-source`；`assets/manifest.json` 四字段与 `docs/asset-layer.md` 三根表用
  `<SOURCE>` 占位改指两源。两源公用同一套 106 条字节（`§12.1`），`R0/R1` 主根不分叉。
  `docs/privacy.md` 的旧口径同步归 M4 同批，避免与 11 语门面/CSP 边界拆成两次提交。
- 规范本身变更须在 commit message 标注 `release(policy):`，并在核验报告里记录前后 sha256。
- 补充 §4.6 Contributors 派生说明、§5.1 裸 `@` 提及禁令、§5.3 模板反引号、§9.1 检查项。
- 4.3.7.0 收口回合补 §9.1 承载面检查项、§9.4 真机 evidence 与发布决策承载面、
  §10 tag ref 创建失败的两分判据、探针步骤、forward-fix 与半态登记；四分支同步，commit message 用 `release(policy):`。
- 全权限 token 复核后精确化 §10：三条 422 属同一根因的连锁消息；探针 201 / 目标 422 判为
  「tag 名被 immutable release 永久保留」，全权限与 bypass 不改变该事实，名字保留只有 forward-fix 一条路。
- 维护者关闭 `immutable-releases` 后再试：设置返回 `enabled=false`、已发条目 `immutable` 仍为 true、
  探针 201 / 两个目标 tag 仍 422、`release()` 发布仍三条 422 → 补 §10「关设置不释放已保留名字」边界；
  不可变性只对未来生效，名字保留分支判据不变。
- 维护者授权简化发布决策承载面：§9.1 第 10 条与 §9.4 明确「维护者发布会话中的明确指令视为 decision record」，
  真机 / 外部 evidence 缺失按 `not_evaluated` 登记、不单独阻塞；四分支同步、护栏无新增消费面、重跑 §9.1，
  commit message 用 `release(policy):`。
- 模块化落实 L1：新增 `stable-version-source` / `pre-version-source` 两条模块源分支、§3.2/§3.3 六分支口径、
- **R 启动器正式版（2026-12-29）**：按 `docs/versioning.md`、`1.0.0.N` 测试版序列收敛到 **`1.0.1.0`** 正式版（不跳号）；两启动器 `@version` / 代码体 `launcher` 字段 / `docs/version.json` 同批，护栏 Q 契约 L 谱系动态化，发布器 launcher 通道补齐 `api` helper、`make_latest` 字符串口径、draft→publish 流程与正文裸 @ 强制；规范四分支镜像同步、`launcher-v1.0.1.0` 打 main HEAD、0 附件，commit message 用 `release(policy):`。§9.5 第 10 条与 §12.6 历史记录里的 `1.0.0.6` 按 §11 不追溯改写。
  §11 变更记录；规范 sha256 `2cfd22b4ed7feb61…` → `c277f8fdef994497…`（全 64 位见核验报告）；六分支同步、护栏 `--check-branches` 扩为六分支、重跑 §9.1，commit message 用 `release(policy):`。

---

- **P1 规范先行（2026-12-29）**：v1–v4 十五轮深挖结论落规范，§3.3 白名单 106→**63 条**、64 块→**19 块**，§3.3 镜像口径修准为实际四分支，§9.2 条目数同步，§9.5 追加第 9 条（静态门禁 / 四族动态化 / 韧性与孤儿迁移 / 同源多用），§12.6 追加 P0–P7 决策记录；`release(policy):` **先于**护栏 V14 与两源树同步。规范 sha256 `bbae7b68b1e42d2b…` → `新值见 `p0_p1_evidence.json``（四分支镜像同 sha）。

## 12 模块化门面、双谱系与同源多用（M0 定案）

> 本章自 `release(policy):` 提交生效；护栏、分支树、11 语 README 的同步按 M1–M7 顺序推进，
> 本章先行于它们，作为唯一权威落点。历史条目一律不追溯改写（§11）。

### 12.1 分支与产物（五分支）
| 分支 | 内容 | 消费方式 |
|---|---|---|
| `main` | 门面：文档、证书、两个脚本版启动器、11 语 README、维护配套、2 指针文件 | 单拎启动器即远程拉取入口 |
| `extension` | 扩展版启动器 + 与脚本版不同的自有文件 | 与 main 门面一部分、两源模块打包成扩展包，本地直接调用文件 |
| `dist` | 成品 zip / crx（暂不管） | 仅 Edge 扩展商店 |
| 两源 | 64 模块块 + 39 资源 + 清单 + probe + 规范镜像 | 脚本版**按需从仓库拉取各模块和图片**；扩展版原封不动打包 |

`preview` 分支**已于 M1 删除**；先行通道订阅地址为 `main/Ibili.preview.user.js`，旧址过渡窗口见 §12.5。
扩展版启动器之外的 MV3 网络出口与插件功能处置按维护者口径**扩展版先不管**（登记 K05/K60），`dist` 成品（zip/crx）**暂不管**，只保留分支、白名单与规范镜像。

### 12.2 双谱系与更新链
- 发行版真值按版本规则落在 `4.3.9.1`（**奔向 `4.3.9.1` 的 beta1**，F1 从本地目标态归位）：只发源分支所有文件（分支树即产物 + tag 标记 + Release 0 附件 + 自动源码归档）。
  发行真值由两源 `modules/manifest.json` 的 `sourceVersion` 与 `probe.json` 的 `release` 承重；
  升版**或任何块字节变化**都必须联动重算 `probe.manifestSha256`（清单文件字节 sha），
  并同步 `manifest.sha256` / `sourceSha256` / 该块 sha256 与发行 tag 归档逐条 sha1，否则静默比对层判空。
  `version.json` 门面指针与 11 语 `<V>` 按钮按 M4 同批前移，M5 阶段保持门面态，构成半态三分层的登记项。
- 启动器 `1.0.0.0` 起（**F1 升 `1.0.0.4`**）：`@version` 单处真值、`@updateURL` 指启动器自身、`@downloadURL` 指完整启动器；9 类改动必须升 `@version`，4 类绝不升（源分支模块/图片/清单、资源根字面、version.json、11 语文档）。
  M6 首次触发第 8 轮契约判定表「启动器代码体（装配算法 / 缓存键 / 并发数 / 降级策略）必须升」：
  probe 层与装配层解耦、GM 租约抖动与 `probeCount` 单调改动属代码体，故 L 谱系 `1.0.0.0 → 1.0.0.4`，两启动器与两 `.meta.js` 同批；
  发行版真值 `4.3.9.1` 与 `tag v4.3.9.1` 不动，两条谱系互不触发（第 16 轮 T-AG：`1.0.0.4` → `UPDATE` 已真机）。
  `probe.json` 的 `launcher` 标记位随 L 谱系同批写 `1.0.0.4`（S4：probe 视作清单的元数据）；标记位变化只改 1 个文件字节、**不触发三层门控 sha 联动**（`manifestSha256` 仍是清单文件字节 sha），但发行 tag 归档逐条 sha1 与 `tag→commit ID` 必须重算（M6 已重算 106/106）。这正是 marker-only 真值场景：1 跳 / 0 覆盖 / 装配无条件。
- 低占用比对：probe 门控 + GM 值租约 + ETag 304 + 按 sha 差集；稳态是 1 次 RTT/检查窗口，不是零成本；模块缓存键**带源前缀**（T2 切通道 0 抖动，放大代价如实登记）。
- 降号不自动更新，门面写明"需手动重装一次"，保留 `@namespace` 以保护本机设置。

### 12.3 装配与同源多用
- 脚本版：并发拉齐 → **order 全序**拼单串 → **一次 eval**；IDB 内容寻址缓存，warm 0 网但必须重新装配。
- 扩展版：`content_scripts.js[]` 按 `order` 列文件，零 eval / 零网络；`USER_SCRIPT` world 与真管理器注入模式按真机项如实登记。
- 同一套切割面两种消费；重出块 64 块为脚本版逐字节契约优化，不是扩展版能跑的前提。

### 12.4 证据边界
合成 strict CSP 与站点 Report-Only 实况分层；脚本版不写"绝对不支持某站点"，站点策略变化或 Chrome MV3 注入模式导致的能力边界以条件句表述。真机 T8（iOS Safari 7 天）、T11（真 GM_xhr `revalidate`）、T12（USER_SCRIPT world）、T19（真 TM/VM 首屏时刻）保持 `not_evaluated`。
- M0 模块化门面与双谱系定案：20 条裁决收敛、新增 §12、§3.2/§3.3 五分支与门面口径、§9.5 装配/比对检查项、§3.4 双谱系 tag 与 0 附件；规范 sha256 `8014100f15ee2202` → 见 `evidence_m0.json`；六分支镜像同步、护栏本轮不动（M1 同步），commit message 用 `release(policy):`。

- F1 逐步落实：启动器 L 谱系 `1.0.0.3 → 1.0.0.4`（@updateURL 指自身、删两 `.meta.js`）；发行真值 `4.4.0.0 → 4.3.9.1`（按 versioning 归位到奔向 4.4.0.0 的 beta1）；发布器 argparse 修复 + `launcher` 通道、workflow 通道对齐、四分支镜像判据、隐私/资源层/版本规则/索引/命名文档与实现对齐、11 语按钮 `<V>` 前移与 5 语迁移句补齐、两源 probe 去 `launcher` 标记位。commit message 用 `release(policy):`。

- F1 双谱系发版实证（2026-12-29）：`launcher-v1.0.0.4` 打 `main` HEAD、0 附件；`preview-v4.3.9.1` 打先行源 HEAD、prerelease、1 个启动器附件（11 语按钮活链）、`make_latest=false`，`latest` 仍 `v4.3.8.0`；远端从未发 `v4.4.0.0` tag / Release，撤回的是分支上的 4.4.0.0 真值态，不是已发布条目。修正上轮口径：远端 `dist` 是 `Ibili-4.3.4.0` 的 19MB 真实成品，本地副本为裁剪占位。

### 12.5 preview 旧址过渡登记（M1 定案）

- `preview` 分支实体删除后，`https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
  进入**迁移窗口**：L4 已把 11 语 README 与先行启动器改到 `main/Ibili.preview.user.js`，
  旧址不再由分支树提供内容；管理器更新检查带随机延迟且可能缓存旧元文件，
  存量用户的下一次检查落空不写「更新失败结论」，门面写明**需手动重装一次**新址启动器。
- 删分支 ≠ 删先行通道：`preview-vX.Y.Z.N` 仍是先行通道发行 tag 前缀（§3.4 / §12.2），
  与分支实体无关；11 语 `FACADE_NOTE` 的「双通道独立更新」语义不变。
  **M4 文案同批落地**：11 语 `IB_M4_MIGRATION` 写明「需手动重装一次」与「iOS 约 7 天可能重拉缓存」，
  `IB_M4_CSP` 只写站点策略变化时的条件句；`docs/privacy.md` 旧 CDN / 备用根 / main 托管口径同批改指两源。
- 回退路径为历史 Release 附件，不靠重建 preview 分支；`push_preview_file()` 已退役，
  `--check-preview` 改判「该分支 ref 必须 404」，并在本地读 `docs/preview-transition.md` 锚点。
- 四分支镜像同 sha 是删除后的唯一总纲一致性来源；任何「六分支」旧口径只在历史条目里出现。
- M1 五分支落地：删除 `preview` 分支、旧址过渡登记 §12.5、§9.4 补 T19、护栏 V5 判据同步；规范 sha256 `2a72a5afd7baefd9` → 见 `evidence_m1.json`；四分支镜像同步、差集增量 0，commit message 用 `release(policy):`。

- M2 落实：64 块重出块落地、双谱系启动器 `1.0.0.0`、扩展 `js[]` 契约、`__IB_ASSETS__` 的 R0/R1 变量拼接根漏网修准 2 处、§3.3 源树由研究期估计 110–116 条收准为**恰好 106 条**；规范 sha256 `bb20bbf0615d158c` → 见 `evidence_m2.json`；四分支镜像同步、护栏 V6 同步，commit message 用 `release(policy):`。

- M5 双谱系与发行版真值落地：发行真值 `4.3.8.0 → 4.3.9.1`、两源清单/probe 联动、启动器 `1.0.0.0` 与 `.meta.js` 零变化、发行 tag 打源分支 HEAD + 0 附件 + 自动归档逐条 sha1 + 发布证明登记、§3.4/§9.2/§12.2 同步；规范 sha256 `5ca4175922c27d2f` → 见 `evidence_m5.json`；四分支镜像同步、护栏 V7 同步，commit message 用 `release(policy):`。

- M3 根统一与真机复跑：`r002` 正则覆盖两源、门面四字段/三根表改指 `<SOURCE>`、因真实块字节变化触发三层门控与 `tag→commit ID` 归档全链重算（106/106 逐条 sha1）；T-V/T-W/T-W2/T-Y、T-Z1/T-Z2/T-Z3 与 cold/warm/marker/drift 四态真机复跑结果见 `m3_realrun.json`；规范 sha256 `b405112171a9f917` → 见 `evidence_m3.json`；四分支镜像同步、护栏 V8 同步，commit message 用 `release(policy):`。

- M6 probe 静默比对层与 GM 租约落地：`probeLayer`/`applyDecision` 解耦、装配无条件化、租约 24h±20% 抖动与 `probeCount` 单调不回退、SRI/404 精确降级、§9.5 第 3/4 条升级为可消费面、L 谱系升 `1.0.0.4`；真机登记 `docs/m6_realrun.json`；规范 sha256 `9972f3abfef0e6af` → 见 `evidence_m6.json`；四分支镜像同步、护栏 V9 同步，commit message 用 `release(policy):`。

- M4 11 语门面与隐私口径同批：`version.json` 门面指针 `4.3.8.0 → 4.3.9.1`、11 语按钮 href 同批、66 徽章不动 / 11 壁纸改源分支绝对 URL、CSP 条件句与迁移窗口双标记、`docs/privacy.md` 退役架构清零 + 当期资源层口径补齐、CI 补 `source` 通道与 V10 注释；真机登记 `docs/m4_realrun.json`（11 语逐语 7/7）；规范 sha256 `f9d3ab8409dc7287` → 见 `evidence_m4.json`；四分支镜像同步、护栏 V10 同步，commit message 用 `release(policy):`。

- M7 完备回读 + 发 preview：`docs/m7_readback.json` 汇总 18 组证据（覆盖 §9.2 的 15 类清单）（研究期真机证据登记 `docs/m7_research_evidence.json` + 本轮真机 `docs/m7_realrun.json`）、发布器新增 `preview-source` 通道、本地 mock 发 `preview-v4.4.0.1`（0 附件 / immutable / tag_locked / 发布证明 subject 106 条逐条 sha1）、归档逐条 sha1 106/106；规范 sha256 `706924f58c441eac` → 见 `evidence_m7.json`；四分支镜像同步、护栏 V11 同步，commit message 用 `release(policy):`。


### 12.6 P0–P7 落实定案（v1–v4 深挖收官）

**裁决**：十五轮深挖的 20 条裁决按推荐收敛——门面只留文档/证书/两启动器/维护配套；`preview` 分支已删；两源公用同套源；启动器 L 谱系 `1.0.0.5` 独立发 `launcher-v<L>`（0 附件），发行版 `4.3.9.2` 发 `preview-v4.3.9.2`（测试版 1 附件例外）；正式版 `v4.4.0.0` 位置继续空着，先测出完美正式版。

**落实顺序（拓扑合法序，前驱违例 0）**：
| 轮 | 内容 |
|---|---|
| P0 | 权威产物 `rebuild_v3`：19 块、`sourceSha256=sha256=5f38dbee2aef6407`、门控 `8395d94bdfd323f7`、`sourceVersion=release=4.3.9.2`；`deep_v2_full.js` 作 `--source-artifact` |
| P1 | `release(policy):` 规范先行，四分支镜像同 sha；不动护栏 / 两源树 / 启动器 / 发版 |
| P2 | 两源实施 v3 产物 + 2 个 assets 配置，删 64 旧块；门控 / 重组 / 归档 **63 条**全链重算，两源 `probe.json.source` 分别写 |
| P3 | 启动器 `1.0.0.5`（8 处：韧性 5 + `ikeys` 孤儿迁移 + 完整性检查 + incomplete 清 probe 状态）+ `launcher-v1.0.0.5` 独立 Release、0 附件 |
| P4 | 护栏 V14 四族动态化 + `check_static_contracts` 静态门禁 + CI 接三参数（先修 `r002.js` 硬编码）+ 全量负对照 |
| P5 | 扩展包重打包（`js[]` 20 条、真站域、本地根、WAR、版本常量同步），真站伪装复跑 |
| P6 | 发 `preview-v4.3.9.2` + 11 语按钮 11 处重指向；归档 63 条逐条 sha1 + 发布证明 subject 63 条 |
| P7 | 完备回读、T1–T19 登记更新、10 origin 孤儿残留 0、`latest` 守恒 |
| R | 启动器 L 谱系 `1.0.0.N` beta 序列收敛正式版 `1.0.1.0`；发布器 launcher 通道三处真修 + 四分支镜像 + `launcher-v1.0.1.0`（0 附件） |

**保守默认（未拍板项）**：血肉里 `IB_RUNTIME_ORIGIN` / CSS url 写死稳定源字面**不搭车改动**（守逐字节契约，登记为后续可选项）；扩展包保持**稳定源**口径。§13 的 64/106 为结构落实当时历史真值，自 P2 起由 19/63 取代，按 §11 不追溯改写。

**守恒面**：装配三契约、重组 sha、两源 105/106 同套 + 1 条 probe 差异、probe 三层门控 sha 联动、GM 租约 24h±20%、CONC=3、订阅地址与 11 语按钮结构、66 处徽章相对路径、extension 单包与 dist 7 条、旧缓存域。

## 13 仓库实体结构（结构落实定案）

### 13.1 分支分工（用户的最终口径）

| 分支 | 内容 | 作用 |
|---|---|---|
| `main` | 11 语自述、流程文档、LICENSE、俩脚本版启动器 + 两条 `.meta.js`、门面指针 | **纯门面，不放源、不起存储作用** |
| `stable-version-source` | 106 条完整源（64 块 + 清单 + probe + 39 素材） | 稳定版脚本启动器从仓库目录拉取 |
| `pre-version-source` | 106 条完整源（与上者同套字节） | 先行版脚本启动器从仓库目录拉取 |
| `extension` | **1 个** `Ibili.extension.zip` | 扩展版启动器 + 64 本地块 + 39 本地素材提前打包，`js[]` 静态装配、`chrome-extension://` 本地根，0 仓库拉取 |
| `dist` | 7 条固定分发清单 | 用户本轮未点名，保留 |

`preview` 分支实体已删。**各个版本只差启动器，共用的源都在两个源分支里**：两源 64 块同套字节，扩展包 64 本地块逐字取自该套。

### 13.2 三种协作（真机）

- 稳定版 `Ibili.user.js` → `SOURCE='stable-version-source'`，66 跳 / 6,377,398 B，0 串源；
- 先行版 `Ibili.preview.user.js` → `SOURCE='pre-version-source'`，66 跳 / 同下行，0 串源；
- 扩展版 `Ibili.extension.zip` → `js[]` 65 条（bootstrap + 64 块）、本地素材根，**0 仓库拉取**、15 style / 261,642 字符 / 4CSS 4/4 / 0 pageerror。

源根自适应：4 块（`r002`/`r006`/`r007`/`r043`）硬编码稳定源的素材根改为读 `window.__IB_SOURCE__`（脚本版由启动器设置）或 `window.__IB_LOCAL_ROOT__`（扩展版由 bootstrap 设为 `chrome.runtime.getURL` 本地根），修准先行版串源残留，仍保持两源同套字节。

### 13.3 升版与全链重算

启动器代码体新增 `__IB_SOURCE__` 发布 → 第 8 轮契约判定表首次真实触发 **`1.0.0.4 → 1.0.0.2`**；真实远端真机暴露网络偶发失败后再次触发 **`1.0.0.2 → 1.0.0.3`**（两启动器 + 两 meta + probe 标记位同批）。4 块字节变化触发清单 `sha256` / `sourceSha256` / `total` / 4 条模块 sha、`probe.manifestSha256`、`tag v4.3.9.1 → commit` 归档逐条 sha1 **106/106** 全链重算。

护栏改 **V12**：判据围绕五分支实体树、三协作真机与归档登记；V11 的门面登记判据随登记从 `main` 清出而归入落实沙盒，不再套在仓库门面上。

- 结构落实：`five_branch_trees.json`（五分支逐条 sha256）、`realrun.json`（三协作真机）、`archive_readback.json`（106/106）；规范 sha256 `e98f045245fdf3f0` → 见 `structure_report.json`；commit message 用 `release(policy):`。


### 13.4 网络韧性（真实远端真机驱动）

真实 `raw.githubusercontent.com` 端到端真机中，稳定版首轮 66 跳 / 6,377,398 B / 装配 6,361,434 / 4CSS 4/4 / 0 pageerror 全绿，但后续轮次出现 `GM_xhr` 偶发失败：原 `applyDecision` 一处 reject 即整批抛错、`boot()` 不再装配 → **装配 0、UI 全无**（用户所述「半天出不来 UI」的网络层翻版）。

定案（L 谱系 `1.0.0.3`，代码体改动按契约判定表升版）：

- `gm()` 拆 `gmOnce` + 最多 2 次短退避重试（120/240 ms），覆盖 `onerror` / `ontimeout` / 5xx；`R.req` 仍逐跳记录真实请求。
- 块拉取彻底失败且**有旧缓存** → `R.degraded` 登记并保留旧块，不毁 UI；cold 无缓存且彻底失败才诚实抛错。
- probe / 清单彻底失败 → 退化 `warm-304` 决策，仍走无条件装配。
- **SRI 不符仍精确拦**（装配 0），安全契约不放松；404 精确降级口径不变。
- 无条件装配契约（probe 层只决定拉什么）不变，`CONC=3` 与 24h±20% 租约不变。
- **埃利奥 1.9 落实（2026-12-29）**：三启动器升 `2.0.0.0`、两源目标 `4.4.0.0`；运行时装配由 `probe.json` 的 `base`（`jsdelivr@<40 位 commit SHA>`，由 `scripts/derive-base.py` 生成并 GET 回读）协商，源更新只动源；`docs/version.json` 双真值同批；11 语按钮 href 同批前移；`docs/asset-layer.md` 与 `docs/flow.md` 补运行时装配层与发布顺序；`docs/versioning.md` 补兼容矩阵。伪标识 `@c0ffee…` 经真站 GET 证伪，不作为可交付 URL。历史 beta 记录按 §11 不追溯改写；本条只作追加。


---

## 埃利奥现行口径登记（2027-01-01，10.4 落实）

> 本章是**现行口径**。上文 §9.5 第 9 条、§12.6 的 `**19 块 `cXXX`**` / `63 条` / `64 条`
> 是 2026-12-29 的 P1 定案快照，作为历史决策记录保留，**不作现行装配口径**。

- 源分支现行切分：**27 段具名可执行模块**，边界取 64 个逐段 `node --check` 通过的可独立注入
  单元，严格同域相邻合并；每段 `nodeCheck=true`，按 `order` 全序拼串逐字节等于 `bundle.js`
  （6,642,674 B / `e1cef1f4…`）。强锚点 ≥3 次才具名定域，其余如实登记 `bundle-chunk`。
- 清单现行版本 `ib.modules.elio.v4`：`paths` 是 order→路径唯一真值，
  `naming.scheme=domain.letter`；启动器与 `validate-repo.py` 不硬编码块名。
  `assembly.local` 明确扩展版 `js[]` 静态注入形态；`cachePolicy.key=manifestSha256`。
- 启动器现行 `2.0.0.0`：脚本版 probe→清单→逐块 sha→拼串一次 `(0,eval)`；
  Safari/Stay 隔离世界经 `unsafeWindow.eval` 落到 page world（`R.world` 可查）；
  `linkage()` 按 `provides` 逐段探测、`applyGlassScope()` 选择器由 `linkage.glassTargets` 驱动。
- 源树现行 **73 条**（41 `assets/` + 29 `modules/` + `bundle.js` + `docs/release-spec.md` + `probe.json`）；
  V14 判据排除 `actions/checkout` 带来的 `.git` 元数据，VCS 元数据不属源树。
- 扩展版现行包：27 段按 `order` 改名 `eXXX.js`，与 `bootstrap.js` / `local-root.js` /
  `glass-scope.js`（清单驱动玻璃补片）/ `assets/` 打进**同一个文件夹**，
  MAIN world `js[]` 共 29 条静态注入、0 仓库拉取、无 eval 装配；
  由 `scripts/build-extension.py` 清单驱动生成。
- `docs/elio-r10-1.md` ~ `docs/elio-r10-4.md` 为埃利奥回合动态登记，
  评级与监测频次随证据动态调整；最终交付以评定轮为准。
