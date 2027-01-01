# 现行协作与更新流程 / Current collaboration & update flow

> **本文件是运行时协作、通道隔离与更新流程的唯一现行真值源。** 版本号见 [versioning.md](versioning.md)，命名见 [naming.md](naming.md)，发布总纲见 [release-spec.md](release-spec.md)，资源层见 [asset-layer.md](asset-layer.md)。其他文件只引用本节，不再各写一遍流程。
>
> 变更纪律：**改实现必须同批改本文件**；实现与本文件冲突时，以仓库字节为事实，并在同一批次把文档改回贴合，不允许"先改代码、文档以后补"。文档与实现的贴合性由 [validate-repo.py](../scripts/validate-repo.py) 的静态判据与 Repo contract CI 共同承重。

## 0 真值源优先级

| 层 | 文件 | 承重 |
|---|---|---|
| 版本规则 | `docs/versioning.md` | 四段版本号、L/V 双谱系、兼容矩阵不靠版本号猜 |
| 命名规则 | `docs/naming.md` | kebab-case、白名单、语言代码、目录三级封顶 |
| 发布总纲 | `docs/release-spec.md` | 分支/tag/Release/附件/检查清单，四分支逐字镜像 |
| 资源层 | `docs/asset-layer.md` | 血肉资源层缓存、ETag 校验、运行时装配层分工 |
| **本文件** | `docs/flow.md` | 通道绑定、隔离契约、运行时协作、模块规范、更新 SOP |
| **规范码真值** | **`docs/contract.json`** | L/V 谱系、清单契约、通道绑定、缓存参数、公开分级；判据 `CONTRACT *` 逐项回读 |
| 运行时真值 | 两源 `modules/manifest.json` + 两源 `probe.json` | 27 段 paths / sha / 派生字段 / 兼容矩阵 |

说明性文字不写死当前版本号；当前真值以两源清单、`docs/version.json` 与 Releases 为准。

## 1 两条谱系与通道绑定（启动器 ↔ 源）

- **L 谱系（启动器）**：装配/降级/协商算法变化时升号；三启动器（两份脚本版 + 扩展版包）同谱系。
- **V 谱系（源）**：两源分支整体版本号，由清单 `sourceVersion` 与 `probe.release` 承重。
- 两谱系互不触发：源更新不等于启动器更新，启动器更新不等于源更新。

| 通道 | 启动器 / 产物 | `CH` / `SRC` | `@updateURL` | 源分支 |
|---|---|---|---|---|
| 稳定版 | `main/Ibili.user.js` | 稳定版 / `stable-version-source` | 指自身 | `stable-version-source` |
| 先行版 | `main/Ibili.preview.user.js` | 先行版 / `pre-version-source` | 指自身 | `pre-version-source` |
| 扩展版 | `extension` 分支包 → `dist` 产物 | 包内资源根见 §7.6 | 不走用户脚本更新 | 见 §7.6 |

**硬规则**
1. 稳定版启动器**只**协商 `stable-version-source`；先行版启动器**只**协商 `pre-version-source`。`RAW` / jsDelivr 回退 / 模块回退 URL 全部由 `SRC` 拼接，禁止跨通道硬编码。
2. `@updateURL` / `@downloadURL` 各指 `main` 上**自身**文件；订阅哪条只从哪条更新，互不串版。
3. `probe.json` 的 `source` 与 `base` / `baseCommit` 是各源自己的值；`base` 只能是 `jsdelivr@<40 位真实 commit SHA>`，由 `scripts/derive-base.py` 从**该源分支 HEAD** 生成并 `--verify` 回读。伪标识、分支名、版本别名禁止作 base。
4. `docs/manifest.json` 的 `channels.stable` / `channels.preview` 分别映射两源；`docs/version.json` 的 `compatibility` 显式写 L/V 兼容边。

## 2 隔离契约（如何不互相污染）

**缓存键按通道隔离**（禁止去掉 `<通道>` 后缀）：
- IndexedDB `ib-mod-v3/<通道>/chunks`
- localStorage `ib.msha/<通道>` · `ib.base/<通道>` · `ib.probe.lease/<通道>`
- BroadcastChannel `ib.elio.<通道>`

**兼容与结构门控**：
- `probe.compatibility.launcher` 与 `manifest.compatibility` 显式校验，SemVer 不描述双谱系。
- 启动器内 `EXPECT_SCHEMA` / `EXPECT_LAUNCHER` / `EXPECT_SOURCE` / `EXPECT_COUNT` / `EXPECT_FIRST` 是**契约常量**；`contractCheck()` 返回封闭原因码，不符即 `refuseContract()` → 可见 `incompatible` 提示 → 释放租约 → **不装配**。`listShapeCheck()` 同时守住共享缓存快路径。
- 三层 sha：`probe.manifestSha256 == sha(清单文件字节)` → 每块 `sha256` → 拼串 `sha256`；任一不符停装。缓存键绑 `probe.manifestSha256`。

**已知错配与回退边界（登记，不粉饰）**
- 回退 URL 用 `@<SRC>` **分支名**（12h 共享缓存可能陈旧），主用 `R.base` 才是 `@commit` 不可变；`api.github.com/branches/<SRC>` 的 HEAD 挑战在 HEAD ≠ `probe.baseCommit` 时会换用 `@<head>/probe.json`。`probe.baseStatus` 为 `candidate`，**换入的 HEAD 字节不视为已验收发布态**。
- `derive-base.py --branch` 必须与目标源一致；传错即把 A 源 commit 写进 B 源 probe，属跨通道污染，发布前用 `--verify` 逐字节回读拦下。
- **扩展版**：`scripts/build-extension.py` 的 BOOTSTRAP / LOCALROOT 把包内资源根写死 `stable-version-source`，而发布前验包门禁（`inputs.ext_verify`）用 `pre-version-source` 的清单与 27 段现场重建候选包并逐段校验。两者口径不一致已登记为待决项；在结论产出前，**验包结论只覆盖"同真值逐段校验"，不代表扩展包运行时根已与候选源对齐**。


**同页隔离边界**：同一页面同时注入两个启动器不受支持（共享 `window.__IB_*` 桥与 `data-ib-boot` 后写覆盖）；在同源同页下，唯一把两条通道分开的是 `CH` 字符串。

## 3 运行时协作链与缓存口径（回答"刷新就拉取"）

启动器在 `document-start` 每次导航执行，四层分账：

| 层 | 介质 / 键 | 每次刷新发生什么 |
|---|---|---|
| 协商 | `probe.json`（raw 主 / jsDelivr 分支回退）+ `branches/<SRC>` HEAD 挑战 | 仅**冷路径 / TTL 过期 / 后台复核窗口到点**才发；`cache:'no-cache'` 可 304，HEAD 挑战按 TTL 降频 |
| 缓存优先装配 | `ib.probe.ttl/<通道>` + `ib.msha/<通道>` + `ib.base/<通道>` | TTL（6h）内且完整性自洽 → **0 网络请求**直接装配；后台按 REVAL（30min）窗口节流复核一次，不阻塞首屏 |
| 传输切片 | IDB `ib-mod-v3/<通道>/chunks`，键 = `path`，值带 sha | 命中且 sha 一致**不重拉**；仍做 27 次 IDB 读、拼串 SHA-256、一次 `(0,eval)`；冷启动/漂移才拉 27 段共 6.6 MB，且 `@commit` 不可变前缀用 `force-cache` 强缓存 |
| 血肉资源 | `ib.asset.v1.*`（localStorage）+ `ib-assets-v1/blobs`（IndexedDB） | 每个已缓存资源**静默校验一次 ETag**（文本 GET / 图片 HEAD，304 命中、200 才更新），后台并发 3 |
| 惊群 | `ib.probe.lease/<通道>` 12s±jitter + BroadcastChannel / 轮询 IDB | 只压同刻多 tab：1 owner 发 probe、其余 0 跳复用共享缓存；**对单 tab 刷新无效** |

**口径边界**
- 现行是**缓存优先装配 + 后台节流协商**：协商层 `no-cache`（可 304）、不可变前缀 `force-cache`、TTL 内 0 阻塞请求；后台 `revalidate()` 只在 REVAL 窗口到点跑一次，发现 `manifestSha256` 变化即 `dropLease()` 清 TTL，下次导航走冷路径换源。ETag 304 的血肉资源层与历史 Q 形态见 `asset-layer.md`。
- `R.mode` 取值：`cached`（TTL 快路径，0 请求）/ `shared`（同刻多 tab 复用）/ `warm`（协商命中但清单摘要未变）/ `cold-or-drift`；**所有模式都无条件装配**（probe 门控 ≠ 装配跳过），且三层 sha 与 `contractCheck()` 一道不省。
- 三层门控与拼串 SHA-256 **不因缓存优化而省略**；`warm`/`cached` 快路径仍做完整性守卫。缓存参数由 `docs/contract.json` 的 `cache` 段承重，变更按 §7.4 走。

**协作性质（不夸大）**
- 粘性 = 契约常量 + 三层 sha + 缓存键绑清单摘要 + 兼容矩阵；弹性 = 双根回退 / 短退避 jitter / HEAD 挑战自适应换 base / CSP 可见降级 / IDB 超时降级内存表 / 失败释放租约不锁死；装配后联动 = `linkage()` 按 `provides` 逐段探测（`R.modules` 可查）、`followLinkage()` 动态跟随、玻璃补片按清单 `linkage.glassTargets` 跟随开关且 `hits/effective` 区分声明与生效（不改血肉字节、不动三层 sha）。
- 自适应**仅限**能力探测、入口漂移纠偏、开关跟随与桥形态；无依赖图、无模块级版本、无契约测试、无按需加载，**不宣称智能编排或完美协作**。

## 4 模块划分与命名（现行形态与硬约束）

- 清单 `ib.modules.elio.v4`：`count=27`，`total=6642674` B，`naming.scheme=domain.letter`，`assembly.join=texts.join('')`、`eval=(0,eval)(text)`、`order` 全序。
- 切分依据：64 个 `node --check` 通过的**可独立注入单元**为原子，严格同域相邻合并，强锚点 ≥3 才具名定域；`domains` 10 类，其中 `bundle-chunk` 是**未识别残块域（11 段）**，非功能域；单段体积不均（最大 4.48 MB，末段 1 B），部分段 `strength=weak`、`provides` 为空。
- **诚实结论**：现行是"按可执行单元边界 + 字节等价拼串"的**传输切片**，不是按功能/分类的功能模块体系；`domain.letter` 是域 + 字母序号，`bundle-chunk.*` 无功能语义。其可验证优点是每段独立可执行、逐段 sha、拼串逐字节等价 bundle、`path` 由清单 `paths` 驱动（启动器不硬编码块名）。
- **硬约束**：新增/改动段必须保持 `order` 全序、`paths` 与 `modules[].path` 一一对应、每块 `sha256` 与拼串 `sha256` 自洽、段名符合 `domain.letter`、不引入跨段词法依赖；不得在启动器或契约脚本里硬编码任何块名。
- **重切为功能语义模块属架构变更**：会同时改 `paths` / `count` / 每块 sha / 拼串 sha / `probe.manifestSha256` / 五个契约常量 / 四分支规范镜像 / 静态判据，**必须单独立项并走 §7.3**，不得夹带在普通源更新里。
- **立项状态**：模块语义化重切**已立项**，阶段 P0（27 段 / 64 单元只读画像）完成，P1~P3 只产出影子清单与回放，**P4 才动源字节**；立项书与画像为内部交付物，不进公开仓库。

## 5 规范码与派生字段重算

| 规范码 | 唯一落点（`docs/contract.json` 字段） | 派生/消费者 |
|---|---|---|
| `ib.modules.elio.v4` | 两源清单 `schema` | 启动器 `EXPECT_SCHEMA`、判据 `v4_*` |
| `ib.probe.v2` | 两源 `probe.json` `schema` | 启动器协商层 |
| L 谱系 / V 谱系 | `docs/version.json`、`@version`、清单 `launcherVersion` / `sourceVersion`、`probe.release` | `versioning.md`、发布器、判据 |
| `count` / `paths` / `sha256` / `sourceSha256` / `total` | 两源清单 | `EXPECT_COUNT` / `EXPECT_FIRST`、27 段校验、bundle 逐字节 |
| `manifestSha256` | 两源 `probe.json` | = sha(**该源清单文件字节**)；缓存键、三层门控第一层 |
| `linkage.glassTargets`（12） | 两源清单 | 玻璃补片、`R.glass` / `__IB_GLASS__` |
| `domains` / `naming` / `assembly` / `cachePolicy` | 两源清单 | 命名/装配/缓存策略判据 |

**重算规则**：清单或任何块字节变化 → 重算该源 `sha256` / `sourceSha256` / 每块 `sha256` / `total` → 重算该源 `probe.manifestSha256` → 用 `derive-base.py` 取该源新 HEAD 重写 `base` / `baseCommit` → 发布前 `--verify` 逐字节回读。**改 `contract.json` 即改规范码**：先改唯一落点，再同步两启动器契约常量、两源清单 `launcherVersion`、`docs/version.json`、`docs/versioning.md` 与判据由 `CONTRACT *` 逐项兜底；禁止各写一份新值。

## 6 公开信息分级与文档贴合

- **PUBLIC（可进公开仓库）**：产品功能、架构与技术设计、正式源码、必要契约与测试方法、用户/技术文档、Release Notes、版本与兼容口径、已知限制、许可证与正式署名。
- **INTERNAL（默认不进公开仓库 / 不列入公开文档站目录）**：内部协作过程与工作流程、任务分工与沟通、专用验收日志与实验/调试记录、内部工具细节、本地路径与环境信息、未公开链接与通信记录、阶段评审的过程性材料。
- `docs/index.md` 只列 PUBLIC 文档与现行规则；阶段过程档案不列入公开目录。历史登记若保留文件，须显式标注"历史档案，不是现行规则"，且不得把内部过程写成现行流程。
- 流程文档贴合性复核：每次更新后核对 `flow.md` 的协商层/缓存键/通道绑定/`count` 与**启动器字节**、清单、probe 是否一致；发现漂移按同批修文档处理。
- **CDN 冷同步边界**：新推的源 commit 在 jsDelivr 边缘同步前，紧随其后的 `derive-base.py --verify` 可能短暂回读失败（已实测一次 push 红灯，重试即绿）。这是边缘同步延迟，不是真值错配；处理方式为等待/重试后重新回读，不得据此改 `probe.base` 或绕过 `--verify`。

## 7 更新 SOP（以后遇到更新怎么办）

先判定变更类型，**一次只走一条**，禁止夹带：

### 7.1 源字节更新（只改功能代码产物，不触碰契约字段）
1. 只动**目标源分支**（`pre-version-source` 或 `stable-version-source`）的 27 段字节；**不动**另一源、两启动器、`@updateURL`、`main` 门面、规范镜像。
2. 按 §5 重算该源清单与 probe 的派生字段；发布顺序固定 **推源 → 取该源 HEAD 的 40 位 sha → 写 probe → 推 probe → GET 回读**。
3. 跑 Repo contract（含 `mutation_proof` / `contract_ci` / `ext_verify` 按需），确认三层门控与 `[CONTRACTCI]` / `[EXTVERIFY]` 无回归。
4. 版本号按 `versioning.md`；L 谱系号**不动**。

### 7.2 清单契约字段变更（schema / launcherVersion / sourceVersion / count / paths[1]）
- 属**契约变更**：两源清单 + 两源 probe 派生字段 + **两启动器五个 `EXPECT_*` 常量同批改**，并按 `versioning.md` 升 L 谱系号、发 `launcher-v<L>`；否则启动器 `incompatible` 停装。禁止只改一侧。

### 7.3 模块重切（架构变更）
- 单独立项 → 新清单/`paths`/契约常量/判据/四分支镜像同批 → 全链回归 + 真机验收 → 再谈推广。不走 7.1 的轻量路径。

### 7.4 启动器算法/降级优化（含缓存策略调整）
1. 只动 `main` 上**两个启动器同批**（`CH/SRC` 绑定与缓存键不得改），按 `versioning.md` 升 L 谱系号并改 `docs/version.json` / `contract.json` 的谱系字段。
2. **升号必须升 `@version`**：用户脚本管理器比对 `@updateURL` 元文件的 `@version` 才触发下载，不升号优化到不了用户。升号属 7.2 契约字段变更，两源清单 `launcherVersion` 与两源 `probe` 派生字段同批重算（推源 → 取 HEAD → 写 probe → 推 probe）。
3. **不动** `dist` / `extension` 产物与发行版 V 谱系；`launcher-v<L>` tag / 0 附件 Release 在评定放行后补发，未放行前只登记不创建。
4. 缓存策略调整（`get()` 逐请求缓存、TTL / REVAL、后台复核）须写明安全权衡并做**同 context 连续导航的负对照回放**：冷路径完整装配、TTL 内 0 阻塞请求、租约失效回退冷路径；三层 sha 与契约门控不得省略。
5. 同批更新 `contract.json` 的 `cache` 段、`flow.md` §3 与 `asset-layer.md` 的协商层口径。

### 7.5 先行 → 稳定推广（实机测试通过后）
1. 前置：先行源（`pre-version-source`）的 27 段 + 清单 + probe 已在真机/回放验证；结论留档且不代签。
2. **只动 `stable-version-source`**：把候选批次的 27 段与清单作为**原子批次**写入稳定源；清单的 `source` 与 `modules[].source` 改为 `stable-version-source`（不改则清单字节 sha 不对应稳定源）。
3. 按 §5 重算**稳定源自己的** `sha256` / 每块 sha / `total` / **`probe.manifestSha256`**；用 `derive-base.py --branch stable-version-source` 取稳定源新 HEAD 重写 `base` / `baseCommit` / `baseScheme` / `baseStatus`，再 `--verify` 回读；`probe.release` 与清单 `sourceVersion` 按 `versioning.md` 同步。
4. **绝不动**：`pre-version-source` 任何文件、两个启动器、`@updateURL` / `@downloadURL`、`docs/manifest.json` 的通道映射、`docs/version.json` 的兼容边（除非 L/V 谱系真的升号）、`main` 门面规范镜像之外的判据。
5. 因两源清单 `sha256` 当前相同，推广后要**显式确认两源 `probe.manifestSha256` 各自对应自己的清单字节**，防止"同批字节 + 写错 probe"造成静默串源。
6. 推广后跑 Repo contract 全链与真机回放；`[ASSESSREVIEW]` 结论按当期评定轮口径重新核对，不自动视为放行。

### 7.6 扩展包与 dist
- 现场重建候选包用 `scripts/build-extension.py`（`--manifest` / `--segments` 指定源）+ `scripts/verify-extension.py --ci` 同真值逐段校验；`inputs.ext_verify` 门禁只出结论、不推仓库、不代签。
- **过往倾向研判**：`docs/flow.md` 旧版「扩展版（寻常游戏启动器）」写"稳定源更新时重打包跟随"，`docs/release-spec.md` §12 把扩展版定义为源整体下载进包，`dist` 分支历来挂稳定发行版产物 —— 故 `BOOTSTRAP` / `LOCALROOT` 写死 `stable-version-source` 是**符合历史设计**的：扩展版跟稳定源，先源只用于脚本版先行通道与候选态校验。验包门禁用 `pre-version-source` 重建是发布前门禁引入的候选校验口径，不是包内根错配；两者不一致已登记为"验包口径说明"，不擅自改 `BOOTSTRAP` / `LOCALROOT`。
- **扩展版冻结**：脚本版做到可交付前，不动 `extension` / `dist` / 扩展包 tag / Release / `build-extension.py`；`dist` 陈旧产物与两条 `4.3.4.0` 成品维持现状。MV3 解包加载无 SRI，商店安装版由浏览器侧完整性哈希与 CRX3 签名承重，本仓库不验签。
- 解除冻结的前置：脚本版阻断级缺口（真机渲染与人工验收、三启动器两源最终交付）闭环并重新评定通过。

## 8 门禁、评定与放行

- Repo contract 的静态判据、植入缺陷证明、离线契约回放、多时点跟随、发布前验包、评定分账与逐项核对结论，都是**证据**，不是放行签署。
- 评定结论 `阻断（不放行）` 时：不上调评级、不缩短监测频次、不动 `extension` / `dist` / tag / Release、不代签。风险接受须带理由 / 责任主体 / 复查时点，缺一记为缺口未闭环；例外不得由提交方自行决定、不得事后补签。
- 补齐阻断缺口或按例外通道批准后**重新评定**，再谈交付。

## 9 流程文档维护

- 任何实现变更若影响 §1~§7 的任一口径，**同批更新 `flow.md` 与相应权威文档**，并把差异写进当期变更记录；不允许流程文档停留在历史轮次口径。
- `release-spec.md` 是四分支逐字镜像，改它必须四分支同批；`docs/index.md` 的"四分支镜像口径"与"27 段具名可执行模块"是护栏锚点，不得误改。
- 每次阶段复核回读：启动器 `CH/SRC` 与 `EXPECT_*`、`docs/contract.json`、两源 `probe.json`、清单 `paths`/`count`/`sha256`、`docs/manifest.json` 通道映射、`docs/version.json` 兼容边、CI 步骤清单；任一处与本文件不一致即为文档漂移，按 §0 修。
- **公开仓库清理**：11 份阶段过程档案（含 `elio-ab-evidence.md`）与 15 个含本地绝对路径的一次性实验脚本 / 编译缓存已从公开仓库删除；`docs/elio-gate-matrix.json`、`docs/archive/omicron-baseline.md` 等被判据消费的契约文件保留。目录判据已反转为"内部过程档案不得列入公开目录"，M27 植入缺陷证明。
- **变更登记（缓存协商优化 / 规范码收敛）**：L 谱系 `2.0.0.0 → 2.0.1.0`；两启动器同批改为缓存优先装配 + 后台节流复核 + `@commit` 强缓存；两源清单 `launcherVersion` 与 probe 摘要/前缀重算；`docs/contract.json` 新增为规范码唯一落点并加 `CONTRACT *` 判据与 M28 植入缺陷；阶段过程档案从公开目录清除（见 §6）。`launcher-v2.0.1.0` tag 待放行后补发。
- **变更登记（R12 567 收官 / 89 落实）**：新增 `check_m29_channel_guard`结构判据（两启动器 `CH`/`SRC` 配对与互异）与 `adversarial-selftest.py` 的 `M29_channel_ch_drift`植入缺陷；行为证据为 12.5 E1 / 12.7 E1 真机实验，判据仅作防复发补充，不当行为验收。`CH/SRC` 绑定与缓存键本身未改、L 谱系号未升、两源清单与 probe 未动；沿用 §9 M28 先例同批登记，`launcher-v2.0.1.0` tag 仍待放行后补发。
