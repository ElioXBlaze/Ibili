# Ibili 发布与仓库规范 / Release & repository policy

> 本文件是仓库发布体系的唯一权威说明。简体中文 · [English](#english)
> 本版起：**发布规则、版本号、tag、发布器、CI、校验器、11 语 README 全部按新规则重写**；历史已发布条目只读保留（见第 6 节）。

## 1. 两种形态

| 形态 | 交付物 | 去向 |
|---|---|---|
| **脚本版** | 单个 `Ibili.user.js` | 用户脚本管理器导入，或两条订阅通道 |
| **扩展版** | 规范拆分打包的 `.zip` | Edge / Chrome 加载项商店，附件只挂 Release |

两者功能同源。脚本版由本仓库维护；扩展版拆分打包由独立流程完成后按本文规则发布。

## 2. 版本号规则（自定义四段，非 semver）

```
X.Y.Z.N
      └ N = 0 → 正式版；N > 0 → X.Y.Z 的第 N 个 beta（先行版）
```

- `4.1.8.1` = 4.1.8 的**第 1 个 beta**；`4.1.8.8` = 第 8 个 beta；`4.1.8.0` = 4.1.8 **正式版**。
- 历史三位写法 `X.Y.Z`（如 `4.1.7`）等价 `N=0` 的正式版，**只读兼容**，不再新发。
- 第四位是 beta 序号，不是补丁号；正式版的第四位永远是 `0`。
- `@namespace https://ibili.app/` 是脚本身份，任何版本都不改；改了会丢用户数据。

> 注意：少数脚本管理器把四段版本号按数字段比较，从 `4.1.8.8` 回到 `4.1.8.0` 可能被当成「回退」而不提示。正式版发布后，若你的管理器没自动更新，**手动重新导入一次**即可；订阅地址本身不变。

## 3. 两条订阅通道 · 分开自动更新

| 通道 | 分支 | 订阅地址 | 内容 | `@updateURL` / `@downloadURL` |
|---|---|---|---|---|
| **稳定版**（推荐） | `main` | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | **只放正式版**（N=0） | 指向 `main` |
| **先行版** | `preview` | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | **测试版（N>0）+ 正式版（N=0）** | 指向 `preview` |

- 两份脚本头部各自声明 `@updateURL` 与 `@downloadURL`，**管理器按各自订阅地址检查更新**：订阅 main 的人永远不会吃到 beta，订阅 preview 的人随 beta 推进，互不串版。
- 两条通道的脚本 `@name` / `@namespace` 相同，**不要同时安装两通道**（同身份会互相覆盖）；按需选一条订阅即可。
- `preview` 分支**只含一个 `Ibili.user.js`**；README、LICENSE、素材、商店文档、CI 都只在 `main`。
- 稳定版地址从未变过，已订阅用户不会被动升级到测试版。
- 当前：`main` 与 `preview` 均为 **4.1.8.0 正式版**（stable 同步，两条通道只差更新地址）。本次**发布正式版** `v4.1.8.0`。
- **4.1.8.2 先行版**：旧功能统一更名 **专注模式**（11 语界面、提示、注释、文档全部同步；内部配置键保留以兼容存档）；占位卡改为默认插画 + 中性提示词 + 原因小字，屏蔽后不再残留 × / ＋ 按钮；开启时未缓存分区先占位、接口回来再校正，不再等几秒才生效；Dock 栏新增同款皮肤的专注按钮，显隐与顺序可在设置里与其他按钮一起管理；提示词与占位图片均可在设置里自定义。
- **4.1.8.3 现场修复**：专注模式 CSS 此前只注入普通 shadow，漏掉首页卡片与原版 Dock 所在的 `#ib` shadowRoot，导致占位卡是裸 div、视频照常显示、Dock 按钮变成右侧白色胶囊。现改为经 `cardRoots()` 注入所有 root；占位卡与原生「不感兴趣」同款磨砂变量且 z-index 压过按钮；开启后 × / ＋ / ⋮ 由 CSS 一次静态退场，不再注入或重定位按钮（消除错位与闪烁）；Dock 按钮改为 `cloneNode(true)` 真实 `.dock-item`，插进 `.dock-content-inner` 与原生按钮同列同级，显隐与顺序仍可在设置里调。
- **4.1.8.4 先行版**：新增 `assets/elise/` 专门存放艾尔丽丝的两张透明 PNG（比叉 / 捧脸），素材 tag `v4.1.8.4-assets`，脚本全部从库里调用、不再内嵌；专注模式「自定义占位图片」改为与主题外观同款的缩略图预设网格，默认使用比叉图，自定义 URL / data URI 口子保留；视频卡片「旧版」布局的设置入口、四语翻译、`old` 渲染分支与老存档迁移全部删除，布局常量锁定 modern；搜索框聚焦角色预设把捧脸图放在**第一项并设为默认**，手写设置「素材」页补上同款网格入口，改动同时写入手写配置与原生设置；原生顶栏小电视与首页入口图标改由 document-start 静态样式 + MutationObserver 即时移除，刷新不再闪。
- **4.1.8.5 先行版**：专注模式按钮改为「多级容器兜底 + MutationObserver 持续守护 + 低频重试」，Vue 晚渲染或虚拟 DOM 摘除后自动重挂，真正常驻右侧 Dock；顶部栏「切换到 Bilibili 顶栏」按钮及其默认配置、三处渲染分支、layout-editor 快捷动作、设置隐藏标签与中英 tooltip 文案全部删除，早期 CSS 兜底隐藏漏网节点。设置页重新分三级：一级（左侧悬浮 dock）6 组、二级 30 项且**每项只挂一个功能块**，修正原树 `filter`/`media` 页卡片索引错位（占位插画被误标为屏蔽分区、屏蔽 UP 主从未出现、素材页误显示角色网格）；每一层都有新标题、描述与统一 stroke 线性 SVG 图标（新增 13 个语义 glyph）。设置内所有搜索框改为提交式：敲字不重绘，按 Enter 或右侧同源放大镜图标才检索。
- **4.1.8.6 先行版**：用户截图确认「关于与许可」整页是 BewlyBewly 残留（贡献者头像墙、小红书链接、复制环境信息、开源协议），从代码层面把三条渲染路径全部断开——原生 Vue 菜单数组里的 `component:e.About` 项、`IB_MENU_TREE` 的 `g_about`（`native:7`）、`IB_SETTINGS_TOPS` 的 about 一级、`ibSetAbout()` 与 `buildAbout()` 两个渲染函数、`__IB_DIAG_CATS__` 入口，以及 `currentNativePage()` 返回 `About` 的分支；再补 CSS 兜底 + MutationObserver 守护（隐藏任何带 About 标题的设置页节点、清除手写残留），并在 `ibSetGo` / `activateIA` 拦截指向 about 的跳转，旧存档、搜索结果、直接调用都不会复活该页。「新版本提醒」开关改用手写 host 开关（读写 `enableVersionReminder` 并即时刷新新版本说明入口），迁到「维护自检」二级，文案补齐 11 语。语言不再被 `ibSetContent` 追加到 general 下每一个二级页底部（原来点「会员权益」时语言就挤在会员设置里），改为独立二级「界面语言」(`g_lang`)，自带 11 语下拉与同源线性 globe 图标；导出/导入/重置/自检仍由维护自检页提供。本次仅发布先行版，main 稳定版未改动。
- **4.1.8.7 先行版**：上一轮把两套「关于」一起删了——用户要删的是原生 Vue About 组件 Jye（贡献者头像墙、小红书、复制环境信息、开源协议 = BewlyBewly 残留），而 `buildAbout()` / `ibSetAbout()` 是 **Ibili 自己的关于页**（品牌 logo、工程导入导出与自检菜单、微信/支付宝打赏收款码、项目主页、B 站空间、QQ 群号 1134860332）。本轮完整恢复这两个函数，并恢复 `IB_SETTINGS_TOPS` 的 about 一级（左侧一级菜单）与 `IB_MENU_TREE` general 下的 `g_about` 二级「关于 Ibili」；同时把上一轮一刀切的兜底收窄成只精确针对 `contrib.rocks` 贡献者墙 / `.link-card` / 第三方许可列表，不再按「关于」标题隐藏、不再删除 `[data-ib-about]` / `.ibs-about`。原生 Vue About 菜单项仍删除，残留页永不复现。「推荐过滤」页原是空壳：真正那组开关被错挂到「专注模式」页，`@filter` 只剩一个刷新按钮；本轮把 `buildCat('filter')` 拆成 5 张卡，五个二级各拿一张，页面不再显示「此分类暂无可显示的设置」。专注 Dock 按钮的根因是 `findDock()` 用「直接子元素里 class 含 dock-item」打分，但原生 `.dock-content-inner` 的直接子元素是 `span.b-tooltip-wrapper`（按钮是孙子）得 0 分，兜底把某个 tooltip wrapper 当成容器返回，按钮被塞进别人 wrapper 里，导致图标叠样式、hover 不弹文字、Dock 撑宽、编辑模式绿框错位。本轮重写 FocusDock：只认含 `.dock-item` 的 `.dock-content-inner`，clone 整个 `b-tooltip-wrapper`（保留原生 tooltip DOM 与 scoped 属性），换成同源线性对焦框 SVG，补 tooltip 文本与 `data-layout-edit-target="dock-focus"`，默认插到「深色模式之后、设置之前」，并加 CSS 强制单列不换行、hover/focus-within 向左显示文字。布局编辑模式新增桥接：原生所有 Dock/顶栏元素都带同一组 `menu=IbComponents / page=dock`，点谁都落同一页；现在按 `data-layout-edit-target` 的 key 用 bbox 反查真实目标元素，逐个映射到我们自己的 (top,l2)，面板打开后 `ibSetGo` 过去并滚回顶部。本次仅发布先行版，main 稳定版未改动。
- **4.1.8.8 先行版**：用户指出「加 IP 显示场景你也没加，图一二三」——4.1.8.1 起脚本里其实有个 `IB_IP_EXTRA_BEGIN` 半成品，只做了 `placeVideo` / `placeHover`，数据源只有 `window.__INITIAL_STATE__` 和几条 DOM 选择器，个人空间（图三）连 `placeSpace` 都没有；B 站 iPad 网页版不把属地渲染进那几个容器，于是三处全空。本轮整段重写为三场景模块：① 视频播放页（工具栏分享按钮之后、信息行）；② UP 主预览卡（hover 卡片徽章行之后）；③ 个人空间（关注数统计区之前）。数据源按「页面 state（`__INITIAL_STATE__` / `__NEXT_DATA__` / 内嵌 JSON script）→ 限定容器的 DOM 文本 → B 站官方只读接口」三级兜底：视频页 `x/web-interface/view?bvid=` 取 `pub_location`，用户预览卡与个人空间取 `x/web-interface/card?mid=`，再兜底 `x/space/acc/info?mid=`，用字段名递归提取 `ip_location` / `pub_location` / `location` 的短字符串并校验非 URL；只显示 B 站官方下发的省/国家字符串，**拿不到就静默跳过，绝不写「属地未知」或硬造城市**。结果按 bvid/mid 内存缓存，`@connect api.bilibili.com` 与 `GM_xmlhttpRequest` 均已在白名单内，零写操作。设置 › 页面 › IP 属地 新增「显示场景」标题与三行开关（视频播放页 / 用户预览卡 / 个人空间，默认全开），复用 `ibili.ipReveal.v1` 的 `scenes` 字段，不新增顶层配置键；关掉任一场景或总开关时 `prune()` 会把已插节点收回。11 语场景文案补齐并挂到已有 `__IB_IP__` API 的 `scenes()` / `setScenes()` / `sceneLabels()`。图四「个人主页三按钮还是错位挡文字，应该和日期平齐」：`applyBoxLayoutLayout` 的 space 分支原本把 `.ib-card-actions` 挂到**封面容器**右下角，所以压在封面/标题上；现改挂卡片根、绝对定位到卡片底部（`right:6px; bottom:2px`）与日期行平齐，横排并缩到 22px。图五「播放页右侧三按钮有点大了…在视频封面上下宽度内，移到左侧点，别挡视频封面」：side 分支原本是 28px 竖排、`left:2px` 压在封面左半边；现缩到 20px、间距 3px、`left:0`、垂直居中且 `max-height:100%`，并给封面容器让出 `margin-left:24px`，按钮列完全落在封面左侧、不遮挡封面。本次仅发布先行版，main 稳定版未改动。

## 4. Release 与 tag：两个分支分开发

GitHub 的 tag / Release 名字是**仓库全局唯一**的，所以两条通道使用不同前缀，互不抢名：

| 通道 | 版本类型 | `tag_name` | Release 标题 | prerelease | make_latest | 附件 |
|---|---|---|---|---|---|---|
| `main` 稳定版 | 仅 `X.Y.Z.0` | `vX.Y.Z.0` | `vX.Y.Z.0 · <摘要>` | false | **true** | `Ibili.user.js` |
| `preview` 先行版·测试 | `X.Y.Z.N`（N>0） | `preview-vX.Y.Z.N` | `[先行版] vX.Y.Z.N · <摘要>` | **true** | false | `Ibili.user.js` |
| `preview` 先行版·正式 | `X.Y.Z.0` | `preview-vX.Y.Z.0` | `[先行版·正式] vX.Y.Z.0 · <摘要>` | false | false | `Ibili.user.js` |
| 扩展版 | 同版本号 | `edge-vX.Y.Z.N` | `[扩展版] X.Y.Z.N · <摘要>` | 按 N | false | `.zip` |
| 素材资源 | — | `vX.Y.Z-assets` | — | — | — | — |

- 正式版发布时：`main` 与 `preview` **同步**两份脚本（仅更新地址不同），各发各的 Release / tag；`preview` 因此也「发正式版」。
- 测试版只动 `preview`，`main` 一个字节都不改。
- 素材 tag 含 `-assets`，不是版本号，不参与 latest 判定。
- 一律走 `scripts/publish.py`，不要手写 API；不要复用已用过的 `tag_name`。

## 5. 目录规范

```
main/
├── Ibili.user.js          稳定版唯一入口，禁止更名
├── README*.md             11 语，每份链向其余 10 份 + 测试人员引导
├── LICENSE / PRIVACY.md   （扩展版与 EDGE_SUBMISSION.md 在 edge 分支）
├── RELEASE_CHANNELS.md    本文件
├── assets/                素材源文件（运行时通过资源 tag 引用）
├── scripts/publish.py     发布器（preview / stable / sync-main / extension）
├── scripts/validate_repo.py  规范校验器
└── .github/workflows/     CI 护栏与发布入口
preview/
└── Ibili.user.js          单文件先行版（唯一内容）
```

- `main` 根目录不放任何 `.zip`；扩展产物只走 Release 附件。
- `PRIVACY.md` 必须留在根目录：商店审核材料引用其公开 URL。
- 扩展版源码、打包产物与商店提交应答 `EDGE_SUBMISSION.md` 都在 **`edge` 分支**；`main` 只保留商店隐私页 URL 指向的 `PRIVACY.md`。
- `assets/` 与 `vX.Y.Z-assets` 资源 tag 是运行时依赖，删除会导致壁纸 404。
- 所有 commit 的 author / committer 统一用 `326902192+ElioXBlaze@users.noreply.github.com`；`.mailmap` / `.gitattributes` 负责身份归一与语言统计，改动后 GitHub 侧栏数字不会立刻刷新。

## 6. 历史例外（只读，不重打）

仓库开启 GitHub **不可变发布**：已发布过的 `tag_name` 永久占用，删 Release 也不释放；同名 Git 引用无法重建。因此**历史条目一律不动**，新规则只约束之后的新版本：

| tag_name | 说明 |
|---|---|
| `4.0.7` | 早期发布，名字无 `v` 且已锁定 |
| `ib-v4.1.6` / `ib-v4.1.7` | 归档 tag；显示标题仍为 `v4.1.6 · …` / `v4.1.7 · …` |
| `v3.0.17` … `v4.1.5`、`v4.1.5-assets`、`v4.1.6-assets`、`edge-v4.1.7` | 旧命名，原样保留 |
| `v4.1.7` | 历史正式版（三位写法，等价 `4.1.7.0`），原样保留 |

「以前的也全改了」落在**规则与配置层**：版本号语义、tag 前缀、发布器、CI、校验器、脚本元数据、11 语 README 全部重写；历史 Release / tag 因平台限制保持只读。自 4.1.8 起不再产生例外。

## 7. 不可变发布的硬约束

1. **顺序**：建 `draft` → 上传**全部**附件 → 再改成 published。发布后附件永久锁定，补传必失败。
2. **名字**：已发布过的 `tag_name` 永远不能再用。发布器会同时预检 Release 与 Git ref。
3. **不可删改**：已发布 Release 的 tag 不能移动或删除；历史整理只改显示标题，不重排旧条目。

## 8. 发布 SOP

两条入口等价，都走 `scripts/publish.py`（`GH_TOKEN` 需 `contents: write`；CI 用 `RELEASE_TOKEN` 优先）。

```bash
# 1) 先行版测试版：只动 preview，发 preview Release + tag
python3 scripts/publish.py preview --version 4.1.8.8 \
  --file /path/to/Ibili-4.1.8.8.user.js --title "补上三处 IP 属地显示 / 个人空间三按钮与日期平齐 / 播放页右侧三按钮不挡封面"

# 2) 发布体系、README、CI 等改动同步到 main（不打 tag / 不发 Release）
python3 scripts/publish.py sync-main --root . \
  --message "release(policy): split channels, 4-segment versions, 11-lang test onboarding"

# 3) 验证通过后发正式版：main + preview 同步，两条 Release 各自打 tag
python3 scripts/publish.py stable --version 4.1.8.0 \
  --file Ibili.user.js --title "专注模式单向判定 / Dock 提示居中 / 全量多语言补齐"

# 4) 扩展版（zip 不落 main 根目录）
python3 scripts/publish.py extension --version 4.1.8.0 \
  --file /path/to/Ibili-4.1.8.0-Edge-Store.zip --title "Edge MV3 扩展版"
```

**CI**：Actions → `Publish` → 选 `channel`（preview / stable / sync-main / extension）并填 `version` / `asset` / `title` / `notes`；发布前先跑 `validate_repo.py`，不合规直接拦截。

本次执行：`stable 4.1.8.0`（main + preview 同步、两条 Release）+ `sync-main`；**不执行 `extension`**。`preview 4.1.8.8` 为上一轮 beta，已由正式版收敛。

## 9. 先行版 → 稳定版提升流程

1. beta 只推 `preview`，发 `preview-vX.Y.Z.N` Release，群内收集反馈。
2. 维护者确认「验好了，发」。
3. 把最终内容写成 `X.Y.Z.0` 的 main 版脚本，同步 11 语 README 版本行与更新要点。
4. 跑 `stable`：main 发 `vX.Y.Z.0`（latest），preview 同步发 `preview-vX.Y.Z.0`。
5. 扩展版按同一版本号另发 `edge-vX.Y.Z.0`。
6. 下一条 beta 继续从 `preview` 起，不动 `main`。

## 10. 自动化护栏

`.github/workflows/validate.yml` 在 push / PR / 手动触发时检查：

- 根目录无 `.zip`、必需文件齐全、11 语 README 都在
- `@name` / `@namespace`、12 条 `@description`、四段版本规则
- main 脚本 `@updateURL` / `@downloadURL` 指向 main、且第四位为 0
- preview 分支只含 `Ibili.user.js`、两条更新地址指向 preview、`@version` 合规
- 每份 README 含两条订阅地址、10 条语言互链、`IB_TEST_CHANNEL` 测试引导与反馈群号
- 脚本与 11 语 README 不含旧称（统一为「专注模式」/ Focus mode 等 11 语对应词）
- 占位卡默认插画内嵌、提示词中性，屏蔽态无操作按钮；Dock 专注按钮显隐 / 顺序可配
- 无明文令牌、无 QQ 跳转链接、无过期链接
- `node --check Ibili.user.js` 通过

任一失败即红，不允许带病发布。

## 11. 发布前检查清单

- [ ] `python3 scripts/validate_repo.py --check-preview` 通过
- [ ] 脚本 `@version` 与即将发布的版本号一致（含第四位）
- [ ] 两份脚本的 `@updateURL` / `@downloadURL` 各自指向正确分支
- [ ] 11 语 README 的版本行、测试引导、订阅地址已同步
- [ ] 扩展版内容按同一语义同步（若本次发扩展版）
- [ ] `tag_name` 未被使用过（不可变发布不收复用名）
- [ ] 附件在 draft 阶段上传完毕
- [ ] 若本次是测试版：确认 `main` 未被改动、未发正式版

---

## English

This document is the single source of truth for Ibili's release system. **Rules, versioning, tags, publisher, CI, validator, script metadata and all 11 READMEs are rewritten** from this revision; already-published historical items stay read-only (§6).

**Versioning (custom four-part, not semver).** `X.Y.Z.N`: `N = 0` is the stable release, `N > 0` is beta N of `X.Y.Z` (`4.1.8.1` = beta 1, `4.1.8.8` = beta 8, `4.1.8.0` = stable). Historic three-part `X.Y.Z` is read-only shorthand for `N=0`. `@namespace` never changes.

**Two channels, independent auto-updates.**

| Channel | Branch | URL | Contents |
|---|---|---|---|
| Stable (recommended) | `main` | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | stable only (`N=0`) |
| Preview | `preview` | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | betas (`N>0`) + stables (`N=0`) |

Each script declares its own `@updateURL` / `@downloadURL` pointing at its own branch, so managers check **only the subscribed URL** — stable subscribers never receive betas and preview subscribers follow betas. Both scripts share `@name` / `@namespace`, so install **one** channel only, not both. The `preview` branch holds only `Ibili.user.js`; docs and assets live on `main`. Currently `main` is `4.1.7` (historic stable) and `preview` is `4.1.8.8` (beta 8); **no stable release is published this time**.

**Separate releases and tags.** Tag names are repository-global, so each channel uses its own prefix:

| Channel | Tag | Title | prerelease | latest |
|---|---|---|---|---|
| main stable | `vX.Y.Z.0` | `vX.Y.Z.0 · …` | false | true |
| preview beta | `preview-vX.Y.Z.N` | `[先行版] vX.Y.Z.N · …` | true | false |
| preview stable | `preview-vX.Y.Z.0` | `[先行版·正式] vX.Y.Z.0 · …` | false | false |
| extension | `edge-vX.Y.Z.N` | `[扩展版] X.Y.Z.N · …` | by N | false |

When a stable build ships, both branches are updated (only the two update URLs differ) and each gets its own Release. Betas touch `preview` only.

**Immutable releases.** Always draft → upload every asset → publish. Published `tag_name` values are reserved forever; the publisher pre-checks both Releases and Git refs. Historic tags (`4.0.7`, `ib-v4.1.6`, `ib-v4.1.7`, `v3.0.17` … `v4.1.7`, asset tags) are left untouched; no exceptions are created from 4.1.8 onward.

**Publishing.** `scripts/publish.py` channels: `preview` (push preview + preview Release), `sync-main` (batch-commit policy/README/CI changes to main, no tag), `stable` (main + preview, two Releases), `extension` (zip asset). Run locally with `GH_TOKEN`, or via Actions → `Publish`. CI runs `validate_repo.py` first and refuses non-compliant publishes.

**Guardrail.** `validate.yml` checks layout, four-part versions, branch-specific update URLs, single-file preview branch, 11-language test onboarding + QQ feedback group, no plaintext tokens, and `node --check`.

**Note.** Some managers compare four-part versions numerically and may treat `4.1.8.8 → 4.1.8.0` as a downgrade; re-import manually once if no update prompt appears. The subscription URL itself never changes.
- **4.1.8.0 正式版**：由第 8 个 beta（4.1.8.8）收敛。① 用户反馈「开启专注模式先屏蔽了大部分视频，然后又闪回一部分，是屏蔽失效还是多屏蔽又回退」——查证为**多屏蔽又回退**：`evaluateCard` 的 `focusGraceUntil` 分支在开启 2.5s 内把所有分区未缓存的卡片先收进「正在整理」占位，等 `x/web-interface/view?bvid=` 回来再把保留分区 `unhide` 放行，于是出现批量闪回；本身不是屏蔽失效。专注模式的规则是「隐藏 `blockedTids` 黑名单分区（默认 15 个，含动画 / 游戏 / 娱乐等）+ 用户加入名单的 UP 主 / 视频」，保留知识 36 / 科技 188 / 资讯 202 / 纪录片 177 等，可在设置里改分区。本轮改为**单向判定**：分区未返回时保持原卡片可见，接口回来只对命中的增量收起；确定性命中（UP 名单 / 官方 tid）锁定 `data-ib-focus-decided`，绝不回退；关闭专注模式才清锁全部恢复。标签猜测命中不锁定，允许官方 tid 纠正。② Dock 专注按钮文字提示偏下：显示态写了 `transform:none`，把 `top:50% + translateY(-50%)` 的垂直居中覆盖掉；现显示态保留居中位移并补 `margin-top:0` / `line-height:1.25`。③ 全量多语言复查：11 语主字典（IB_TEXT_MAIN / TOAST / PREFIX / DANMAKU / EXTRA / SPM / MENU / SETTINGS 等）全部齐全；发现并补齐 8 个硬编码中文点（占位卡「UP 主 ·」「分区 ·」前缀、屏蔽按钮 title、屏蔽提示、后台画中画设置提示、专注规则说明等）为 11 语；旧字典 `IB_SITE_UI` / `IB_TOAST_PHRASES` / `IB_TEXT_NATIVE` / `IB_NATIVE_HTML` 只有 7 语、`IB_MENU_EXTRA_85` 只有 4 语，现运行时派生补齐 ko / th / vi / id 及另外 7 语（优先复用 11 语主字典译文，找不到用英文兜底，任何界面都不漏中文）；`NATIVE_X_TIPS` 补 4 语；补 2 条未覆盖 toast 前缀。④ 版本号改为 **4.1.8.0 正式版**，`@updateURL` / `@downloadURL` 指向 `main` 稳定通道；发布器同时把 preview 分支同步为正式版变体并分别发 `v4.1.8.0` / `preview-v4.1.8.0` 两个 Release。注意：四段版本号按数字比较时 `4.1.8.8 → 4.1.8.0` 可能被管理器当成回退，若没弹更新请手动重新导入一次。
