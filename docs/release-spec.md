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
| 自述文件（11 语 README）写作与更新 | **本文件 §5.5** | 权威（语气 / 结构 / 安装章 / 6 按钮与订阅地址文本框 / 同步流程） |
| Releases、tag、标题、正文、描述、分支树、CI、凭据、分发产物通道 | **本文件**（含 §6.1–6.3） | 权威 |
| 版本真值（不是规则） | 脚本 `@version`、`assets/version.json`、git tag、Release `tag_name` | 不写进说明性文字（§5） |

**冲突裁决**：真值 > 专项权威文件 > 本总纲 > 脚本注释 > 历史习惯。
**改规则流程**：先改权威文件 → 同步 `scripts/validate-repo.py` / `scripts/publish.py` 护栏 →
**四分支同步本文件** → 重跑 §9 全部检查 → commit message 以 `release(policy):` 开头。
**写入边界**：`main` 是唯一权威写入点；`preview` / `extension` / `dist` 上的本文件都是镜像，
其余分支自有文件与产物只读。任何"除某分支外全部只读"的旧说法一律作废。

---

## 2 版本号规则（权威：docs/versioning.md）

- 格式 `X.Y.Z.N`，四段十进制；第四位 `N` 是状态位，不是补丁号，**不是 semver**。
- `N = 0` → `X.Y.Z` 的**正式版**；`N > 0` → **下一个正式版** `X.Y.(Z+1).0` 的第 `N` 个**测试版**。
- 数字严格升序且与发布顺序一致；X / Y 位进位按 `docs/versioning.md` 递推。
- 历史三位写法 `X.Y.Z` 等价 `N=0`，**只读兼容，不再新发**。
- 规则切换发生在 `4.3.1.0` 之后；此前版本按当时规则解读，不追溯改写。

**发布者必须做的协调**（每次发版逐项对）：
1. `@version` 单处；脚本内运行时版本真值同步（当前 14 处，改版前先重新计数）。
2. `assets/version.json` 的 `versions.main` / `versions.preview` 双通道值。
3. 两个通道脚本各自 `@updateURL` / `@downloadURL` 指本分支 raw 地址。
4. 收敛正式版时，确认它正是前序 beta 声明的"下一个正式版"，不得跳号。
5. `latest` 只能由 `vX.Y.Z.0` 的正式 Release 以 `make_latest=true` 推进。

---

## 3 命名规则

### 3.1 文件与目录（权威：docs/naming.md）
路径即命名空间；小写 kebab-case；目录承担分类、文件名只留标识；三级封顶；
BCP47 语言代码与 N6 白名单 19 条是有意例外，不得"顺手统一"。
本总纲文件 `docs/release-spec.md` 本身符合 N1–N8，**不进 N6 白名单**。

### 3.2 分支
| 分支 | 定位 |
|---|---|
| `main` | 稳定通道 + 全部仓库文件、资源、文档、CI，唯一权威写入点 |
| `preview` | 先行通道，白名单树 |
| `extension` | MV3 扩展版可维护源码 |
| `dist` | 已打包二进制成品（zip + CRX3） |

四条分支各有 tag 前缀，互不占用；不得新建长期发布分支；临时分支不得出现在订阅地址或 tag 里。

### 3.3 分支树白名单（护栏强制）
| 分支 | 允许的路径 |
|---|---|
| `main` | 全量仓库文件（`Ibili.user.js` + `assets/` + `docs/` + `scripts/` + README ×11 + 平台约定文件） |
| `preview` | **恰好 2 条**：`Ibili.user.js`、`docs/release-spec.md` |
| `extension` | MV3 源码树：`manifest.json`、`src/`、`assets/`、`_locales/`、`icons/`、`workers/`、`docs/` 镜像、分支自有文件（白名单见 `extension/README.md`） |
| `dist` | **恰好 7 条**：`Ibili-<V>-Extension-Store.zip`、`Ibili-<V>.crx`、`crx-info.json`、`README.md`、`publish.py`、`.gitignore`、`docs/release-spec.md` |

- 四分支的 `docs/release-spec.md` 必须**逐字相同**（sha256 相等）：
  `main` / `preview` 由 `scripts/validate-repo.py --check-preview` 强制，
  `extension` / `dist` 由同脚本 `--check-branches` 的 recursive tree 比对强制。
  四条分支的校验一律读 **recursive tree**（`?recursive=1`）并只筛 `type=blob`：非 recursive 时
  `docs/` 只显示为一条 `tree` 条目，会误判成"缺文件"或"多文件"。
- preview 不放置 `assets/`、`README`、脚本产物副本、任何运行时可拉取资源；
  规范文件是**开发者文档**，不是运行时资源，`@connect` / 资源层不得引用它。
- `scripts/publish.py` 的 `push_preview_file()` 每次重建 preview 树时**必须带上规范镜像**，
  不得再建单文件树。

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
- 主脚本 Release：**恰好 1 个**附件，文件名恒 `Ibili.user.js`，
  内容与该 Release 对应分支的 `Ibili.user.js` blob **逐字一致**。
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

### 4.3 不可变发布
仓库开启 immutable releases，流程**固定为**：
`建 draft` → `上传全部附件` → `PATCH publish`；`tag_name` **永不复用**。
发布前 `scripts/publish.py` 的 `check_tag_free()` 同时查 Release 与 git ref；
失败则 `DELETE` 掉未发布的 draft 再退出，不留垃圾条目。
已发布的 Release **不改 tag、不换附件、不删**；需要修内容走 §10。

### 4.4 双通道同版本
正式版两条 Release 的正文**逐字相同**（同一份 body）：正文首行是
`# Ibili <V> · 正式版` 这一**共同标题**，通道差异只体现在 Release `name` 与 tag（§3.5 / §3.4），
不要求正文首行与各自 `name` 一致（§5.3 按本条解释）。
两份脚本除 `@updateURL` / `@downloadURL` 两条地址外**逐字相同**（归一化后相等）。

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
- 先行版：<固定 preview raw 地址>
- 两条地址各自声明 @updateURL / @downloadURL，订阅哪条只从哪条更新

## 已知待办（有则写）
- 明确"不影响本版哪部分体验"，不写空头承诺
```

### 5.4 文档简介
- 11 语 README：版本描述**只在全文最后一节**，内容指向 Releases / `docs/versioning.md`；
  顶部不写版本号，不写"本版重点"，不做"最近 N 次正式版"列表。
- `docs/` 下各文件标题中性化，不挂版本号；状态描述写"已生效 / 已落地"，不写"建议稿 · 待入库"。
- `assets/manifest.json` 的 `note`、`assets/version.json` 的 `note` 只写机制与规则指向。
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
门面（§5.4 八段）→ 速览 → 主要功能 → 安装 → 键位速查 → 功能全量 → 它是怎么做出来的
→ 已知边界 / 常见问题 → 反馈 → 致谢 → 免责声明 → 许可与使用限制 → 版本与更新记录
```
末章统一为各语「版本与更新记录」译名，**标题不含版本号**；章节标题中性化，不用口语式钩子句。

**安装章固定结构**
```
## 安装
<!-- IB_INSTALL_CHOOSER -->
<一句话：按钮分工 + 订阅地址在下方文本框>
<6 个按钮：3 行仓库内 SVG 徽章（先行 2 / 稳定 2 / 扩展 2），每个 <a href> 都是直接链接>
<路线总览：脚本版 / 扩展版两条独立路线 + 始终访问 www.bilibili.com>
<3 列对照表：格式 · 适用环境 · 看哪节教程（4 行纯文字，首列不带链接）>
### 教程：脚本版（按环境）
#### iOS / iPadOS：Stay + Safari
#### Android：Edge + Stay / Via
#### 桌面浏览器
### 教程：扩展版（按环境）
#### 桌面 Edge / Chrome：CRX
<!-- IB_CRX_INSTALL -->
<步骤 1..N>
#### 移动端 Edge / Chrome：不支持
> 移动端边界引用块
### 链接与订阅
<说明：链接只在按钮与本小节文本框，别处不重复>
<标签 + 1 个 fenced code block：稳定版订阅地址>
<标签 + 1 个 fenced code block：先行版订阅地址>
<!-- IB_TEST_CHANNEL -->
```
- 三个 HTML 锚点 `<!-- IB_INSTALL_CHOOSER -->`、`<!-- IB_CRX_INSTALL -->`、
  `<!-- IB_TEST_CHANNEL -->` **不得删改**，护栏据此定位。
- 层级固定为 **3 个 `###` + 5 个 `####`**，11 语小节数量与顺序一致；
  各语用本语言自然译法，不要求逐句直译。
- **格式选择按钮块**（§5.5，防"只说脚本版/扩展版用户听不懂"、防"点了按钮不下载"）：
  固定 **6 个按钮**，按先行 2 / 稳定 2 / 扩展 2 分 3 行，顺序与清单不得增删：
  `先行版最新脚本源码`、`先行版最新脚本下载`、`稳定版最新脚本源码`、
  `稳定版最新脚本下载`、`扩展版 crx 下载`、`扩展版 zip 下载`。
  **不做「复制链接」按钮**；订阅地址改用下方文本框展示（见下条）。
- 按钮分工（**点击必须有实际结果**）：
  - 源码按钮 → §6.1 两条 raw 订阅地址，打开脚本原文；保留是因为部分浏览器扩展可从源码装脚本。
  - 下载按钮 → **GitHub Release 附件直链**（`/releases/download/<tag>/<asset>` 或
    `/releases/latest/download/<asset>`），带 `Content-Disposition: attachment`，点了真下载；
    不再指向分支树页或 Releases 列表页。
  - 扩展两个下载按钮 → `dist-v<V>` 的 `Ibili-<V>.crx` 与
    `Ibili-<V>-Extension-Store.zip` 附件直链（§3.4 / §6.2）。
- **订阅地址文本框**（替代"复制链接"按钮）：「链接与订阅」小节用**恰好 2 个 fenced
  code block** 展示两条 §6.1 订阅地址，各带一行本地化标签（稳定版 / 先行版）。
  GitHub 自 2021 年 5 月起给所有 fenced code block 渲染**原生 Copy 按钮**（悬停时出现在
  右上角，点一下复制整块内容），这是平台自带能力，不需要内联脚本、HTML 或扩展；
  README 里因此不能有 `onclick` / `javascript:` / `data-copy-url` 之类一键复制补丁。
  两个代码块内容必须逐字等于 §6.1 的 `STABLE` / `PREVIEW`，由护栏校验；
  按钮组说明里用各语写清"点文本框右上角复制按钮，粘到管理器的链接导入"。
- 按钮图片是本仓库 `assets/badges/` 下的 6 个 SVG（`btn-preview-source.svg` /
  `btn-preview-download.svg` / `btn-stable-source.svg` / `btn-stable-download.svg` /
  `btn-crx-download.svg` / `btn-zip-download.svg`），**不引第三方徽章 / CDN 服务**；
  徽章文字是各语通用的技术串，本地化说明放按钮组说明、表格与正文，不为一个语种单独改徽章。
- **发版同步 `<V>`**：下载按钮链接里的 `preview-v<V>` / `dist-v<V>` / `Ibili-<V>.*`
  随当期版本推进；稳定版下载固定用 `/releases/latest/download/`，天然版本无关。
  由护栏按 `assets/version.json` 的 `versions.main` 校验按钮 `<V>`，发版不改护栏。
- 表格三列固定：**格式 · 适用环境 · 看哪节教程**，4 行首列是**纯文字格式名**（不带链接）；
  适用环境写清设备、浏览器、前置条件（脚本管理器 / 开发人员模式）与"是否用于手动安装"。
- **「链接与订阅」小节只在这 2 个代码块里展示订阅地址**：不在代码块外写裸 URL、
  不在测试通道块里重复 `> \`https://...\`` 行；小节只写订阅口径与元数据说明，
  测试引导改为指向上方「先行版」2 个按钮或下方先行版文本框。
- 教程按环境细分：脚本版下 iOS / iPadOS、Android（Edge + Stay 与 Via 两方案）、桌面；
  扩展版下桌面 Edge / Chrome 与移动端不支持；不支持的环境也要有独立小节，不塞进引用块了事。
- 每条路线写全五项：**适用设备 / 前置条件 / 步骤 / 边界 / 更新方式**。
- 扩展版小节必须交代：附件名模板与 `dist` 分支 tag（§3.4 / §6.2，用 `<V>` 不写具体版本号）、
  开发者模式与 `edge://extensions` / `chrome://extensions`、新版浏览器对拖拽 `.crx` 的限制、
  解压加载的稳妥路径、自签名 CRX 不自动更新、Chrome 的"停用开发者模式扩展"提示、
  以及移动端 Edge 的边界（稳定版精选名单、Canary / Beta 隐藏开发者选项、"假安装"，并明确手机与平板改用脚本版）。
- **平台限制必须有可核对依据**；本包体积、移动端支持度等推测要显式标注"未逐项确认"。
  不写已退役架构的网络口径，不写"规划中 / 即将支持"这类未来承诺。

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
  `assets/version.json`、`assets/scenes/`、`assets/characters/`；零第三方 CDN。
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
- [ ] 标志位矩阵符合 §4.2；正式版 `make_latest=true` 只给 `v<V>`
- [ ] 附件恰好 1 个且名 `Ibili.user.js`，与分支 blob 逐字一致
- [ ] `node --check` 双通道、静态断言、vm 真跑、i18n CI 全绿
- [ ] `scripts/validate-repo.py --check-preview` 与 `--check-branches` 通过（四分支规范逐字相同、四条树白名单）
- [ ] 令牌残留扫描 0

### 9.2 发布后
- [ ] 远端回读：分支 blob / tag / Release / 附件 / `latest` / `version.json`
- [ ] 两通道脚本归一化逐字相同（仅差两条 URL）
- [ ] preview 树白名单恰好 2 条；`dist` 恰好 7 条；main / extension 文件总数符合预期
- [ ] 订阅地址 HEAD 可达，`@version` 与预期一致
- [ ] 核验结果落档（PASS/FAIL 项数写清口径）

### 9.3 新增文件
- [ ] 符合 `docs/naming.md` N1–N8，未占 N6 白名单
- [ ] `scripts/validate-repo.py` 必需清单、`scripts/publish.py sync-main` 清单已同步
- [ ] 若是运行时资源：manifest / `@connect` / 11 语包 / 校验器 / 缓存层一并更新
- [ ] 若改了本规范：四分支同步、护栏同步、重跑 §9.1
- [ ] 11 语 README 门面同构、末章标题不含版本号、说明性文档无退役架构口径
- [ ] 安装章符合 §5.5：三个锚点、层级与小节数、**6 个按钮**与 4 行纯文字表格、
  4 条下载按钮为 Release 附件直链且 `<V>` 与 `version.json` 一致、
  「链接与订阅」恰好 2 个代码块且内容等于两条订阅地址、无 `data-copy-url` 残留、
  代码块外无裸链接展示、`assets/badges/` 六张 SVG 存在且可解析、教程按环境细分、无 AI 腔禁词

---

## 10 失败、补档与回滚

- **draft 阶段失败**：删除 draft，修好后用**同一 tag** 重试（tag 尚未被发布占用）。
- **已发布后发现问题**：不可变发布不允许改 tag / 附件。
  - 内容小修 → 递增 `N` 发新测试版；正式版则推进到下一个 `X.Y.(Z+1).0`。
  - 需要回退用户 → 不得覆盖旧 tag；发布更高的正式版，并在正文写明回退内容。
- **补档**（历史上漏建 Release 的 tag）：用符合 §3.4 的**新 tag**，标题按 §3.5，
  正文注明"补档"仅在正文，不进标题；禁止给旧 tag 加 `-补档` 后缀。
- **preview 树被写脏**：用 `push_preview_file()` 重建白名单树（force 更新 ref 是既有设计），
  再跑 `--check-preview` 与 `--check-branches`。

---

## 11 生效与变更记录

- 本规范生效后，§3.4 / §3.5 / §3.6 / §4.2 / §5 / §6.1–6.3 由 `scripts/validate-repo.py`、`scripts/publish.py`
  与 `.github/workflows/release.yml` 的发布前置校验共同强制。
- 生效前快照（当时 68 条）的 Release 与全部历史 tag 保持原样，作为"当时规则"的档案。
- 原 `docs/release-naming-addendum.md`（分发产物通道补充篇）已并入本文件 §3.4 / §3.5 / §3.6 /
  §4.2 / §6.1–6.3 / §9，两分支副本删除；规则仍以本文件为唯一落点。
- 本文件在 **main / preview / extension / dist 四分支各一份且逐字相同**；只改一份会被远端校验判 FAIL。
- 规范本身变更须在 commit message 标注 `release(policy):`，并在核验报告里记录前后 sha256。
