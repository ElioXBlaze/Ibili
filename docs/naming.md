# Ibili 命名规范

> 目标：全项目统一成一套命名逻辑。**路径即命名空间 —— 目录承担分类，文件名只承担标识。**
> 本文件已生效，新增文件必须遵守；历史文件按 `命名映射全表.json` 迁移。
> 版本号规则另见 [versioning.md](versioning.md)；发布 / 描述 / 分支树 / CI 规则见 [release-spec.md](release-spec.md)。

## N1 字符集
路径只允许 ASCII `[a-z0-9.-]` 与 `/`。中文文件名清零（历史 3 条见映射表）。

## N2 分词
一律 **kebab-case**（`-`）。禁止下划线 `_`、camelCase、PascalCase。
落地项：脚本校验器文件名改用连字符形式 `validate-repo.py`。

## N3 文件名
文件名 = `<标识>.<ext>`，**不重复目录已表达的类别**。
- 禁止项目名前缀 `ib-`（目录已表明归属）
- 禁止类别前缀 `scene-` / `iris-` / `figure-` / `lang-`（目录已表明类别）
- 正确：`assets/scenes/full/clouds.jpg`
- 错误（类别前缀冗余）：`assets/scenes/full/scene-clouds.jpg`

## N4 目录
结构 = `<域>/<类别>/<变体>`，**三级封顶**。
- 集合目录用复数：`assets/`、`scenes/`、`thumbs/`、`characters/`、`figures/`、`locales/`、`docs/`、`scripts/`、`workflows/`
- 缩写域改为全拼：`i18n` → `locales`
- 变体目录 `full/` 与 `thumbs/` 是固定分级词，不受复数规则约束
- **域不混放**：根 `assets/` 只放运行时资源（脚本按 `IB_MEDIA` 拉取：`locales/` / `manifest.json` / `version.json` / `scenes/` / `characters/`）；
  文档用的图片放 `docs/assets/badges/`，由 11 语 README 引用，不进资源层、不进 manifest
- 缩略图**不再用** `-thumbnail` 后缀：同名文件放 `thumbs/`，靠目录区分

## N5 语言代码
一律 BCP47：`zh-CN`、`zh-HK`、`zh-TW`、`en`、`ja`、`ko`、`es`、`th`、`vi`、`id`、`ru`。
**保持不变** —— 这是脚本 `LANGS`、11 语字典键、`README.<lang>.md`、校验器 `LANGUAGES` 的共同真值源。
大小写形态是 BCP47 规范，**不是**大小写违规，不得"顺手统一"成小写。

## N6 白名单（约定大于规范，不得改）
| 项 | 原因 |
|---|---|
| `Ibili.user.js` | 油猴双点约定；`@updateURL` / `@downloadURL`；发布器与校验器各硬编码 9 处 |
| `README.md` + `README.<lang>.md` ×10 | GitHub 惯例；校验器 `LANGUAGES`；110 处跨语互链 |
| `LICENSE` | GitHub 惯例；校验器 `REQUIRED_FILES` |
| `.gitignore` / `.gitattributes` / `.mailmap` | 平台固定名 |
| `.github/workflows/*.yml` | GitHub Actions 固定路径 |
| `scripts/publish.py` | workflow 命令行硬编码 |

白名单共 **19 条**，允许保留大写与多段点号。

## N7 版本与通道
版本号、beta 标记、tag 名、分支名**不进任何文件名与目录名**，只进 git tag 与脚本元数据；
规则见 [versioning.md](versioning.md)，说明性文字不写当前版本号。

## N8 后缀
单一职责：`.js` `.md` `.json` `.py` `.yml` `.png` `.jpg` `.svg` `.gif`。
- `.txt` 一律升级为 `.md`（权属声明应为可读文档）
- 一个文件名最多一个语义后缀；变体信息交给目录

## 有意例外（写清楚，防止后人误改）
1. N6 白名单 19 条（平台约定）
2. N5 的 3 个 `zh-*` 大小写（BCP47）
3. `full/` / `thumbs/` 两个非复数变体目录
4. `docs/archive/`：历史审计快照目录，固定分级词；其中文件不是现行规则，
   不得被发布/资源/隐私文档引用
4. `__IB_ASSETS__` 的 5 个内嵌键（`data:` 字面量，不是仓库路径，不参与本规范）
5. **MV3 平台约定例外**（仅 `extension` 分支 / 商店包内，不得回推到 main）：
   - `_locales/<locale>/messages.json`：`zh_CN` / `zh_HK` / `zh_TW` 下划线形态与 `messages.json` 固定名，由 Chromium 规定
   - `manifest.json` / `options.html` / `options.js` / `options.css` / `service-worker.js`：扩展平台固定名与多段点号
   - `版权声明.md` / `艾尔丽丝.md`：随包权属文件的既有中文名，与 main 的 `docs/copyright.md` / `docs/iris.md`
     **逐字相同、互为镜像**；属不同分支的必要双落点，不算冗余文档，不改名、不删除
   - `EXTENSION_SUBMISSION.md` / `README-EXTENSION.md` / `PRIVACY.md`：商店应答与包内说明的约定名

## 兼容策略
脚本已有 `ibAssetAlias()` / `ibResolveAsset()` 旧名解析层。**每次改名只做两件事**：
1. 更新 `IB_MEDIA` 的键；
2. 在 `ibAssetAlias()` 补「旧名 → 新名」映射。

用户设置里存的是解析后的完整资源 URL，读取时必须先过 `ibResolveAsset(cur)` 再与预设比对，
禁止直接 `p.value === cur` 字符串相等。历史旧 tag 是不可变快照，旧 URL 在 tag 生命周期内仍可用。

## 开发者总纲
`docs/release-spec.md` 是发布 / 描述 / 分支树 / CI / 凭据规则的权威总纲，
本文件 **main 为唯一权威、`extension` 为镜像**，两份逐字相同；`preview` / `dist` 因树白名单不放本文件。
开发者总纲 `docs/release-spec.md` 则在 **四分支逐字相同**（`--check-preview` 与 `--check-branches` 强制）。
本文件 N6 白名单 19 条不变；总纲文件本身符合 N1–N8，不属于白名单例外。

## 新增文件检查清单
- [ ] 全小写 kebab-case，无中文、无下划线、无驼峰
- [ ] 文件名未重复目录类别，未带 `ib-` 前缀
- [ ] 目录层级 ≤ 3，集合目录用复数
- [ ] 语言代码在 N5 列表内且形态一致
- [ ] 未占用 N6 白名单名
- [ ] `scripts/validate-repo.py` 与 `scripts/publish.py sync-main` 清单已同步
- [ ] 11 语 README 互链 / 图片路径 / 订阅地址已同步（文档图片只在 `docs/assets/badges/`）
- [ ] 若动了素材路径，`ibAssetAlias` 与设置页归一化已同步
