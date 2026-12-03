# Ibili 发布与仓库规范 / Release & repository policy

> 本文件是仓库发布体系的唯一权威说明。简体中文 · [English](#english)

## 1. 两种形态

| 形态 | 交付物 | 去向 |
|---|---|---|
| **脚本版** | 单个 `Ibili.user.js` | 用户脚本管理器导入，或两条订阅通道 |
| **扩展版** | 规范拆分打包的 `.zip` | Edge / Chrome 加载项商店，附件只挂 Release |

两者**功能同源**：任何一边改动，另一边按同一语义同步。脚本版由本仓库维护，扩展版的拆分打包由独立流程完成后，按本文规则发布。

## 2. 两条订阅通道

| 通道 | 订阅地址 | 内容 | 更新时机 |
|---|---|---|---|
| **稳定版**（推荐） | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | **只放正式版** | 先行版验证通过、维护者确认后提升 |
| **先行版** | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | 正式版 **+ 测试版** | 有测试版即推 |

- 稳定版地址**从未变过**，已订阅用户不会自动吃到测试版。
- `preview` 分支**只含一个 `Ibili.user.js`**；README、LICENSE、素材、商店文档都只在 `main`。
- 脚本**不声明** `@updateURL` / `@downloadURL`；升级靠重新导入或覆盖粘贴，配置与语言选择不会清。
- 当前两条通道都是 `4.1.7` 正式版；出现第一个测试版时，只有 `preview` 变化。

## 3. 目录规范

```
main/
├── Ibili.user.js          稳定版唯一入口，禁止更名
├── README*.md             11 语，每份链向其余 10 份
├── LICENSE / PRIVACY.md     PRIVACY 是 main 唯一保留的扩展相关文档
├── RELEASE_CHANNELS.md    本文件
├── assets/                素材源文件（运行时通过资源 tag 引用）
├── scripts/               发布器与规范校验器
└── .github/workflows/     CI 护栏与发布入口
```

- **main 根目录不放任何 `.zip`**；扩展产物只走 Release 附件。
- 扩展版源码、打包产物与商店提交应答 `EDGE_SUBMISSION.md` 都在 **`edge` 分支**；`main` 只保留商店隐私页 URL 指向的 `PRIVACY.md`。
- `PRIVACY.md` 必须留在根目录：商店提交填的是它的公开 URL，移动会打断审核材料。
- `@namespace https://ibili.app/` 是脚本身份，任何版本都不改；改了会丢用户数据。
- `assets/` 与 `vX.Y.Z-assets` 资源 tag 是运行时依赖，删除会导致壁纸 404。

## 4. 版本号与 tag 规则（自 4.1.8 起）

| 类型 | `@version` | tag / Release `tag_name` | 标题 |
|---|---|---|---|
| 脚本版正式 | `4.1.8` | `v4.1.8` | `v4.1.8 · <摘要>` |
| 脚本版测试 | `4.1.8-beta.1` / `-rc.1` | 不打 Release，只推 `preview` | — |
| 扩展版 | `4.1.8` | `edge-v4.1.8` | `[扩展版] 4.1.8 · <摘要>` |
| 素材资源 | — | `v4.1.8-assets` | — |

- **一律带 `v`**；测试版按 semver 排在正式版之前，升级路径正确。
- `make_latest` 只有脚本版正式版设 `true`，扩展版一律 `false`。
- 脚本版 Release 附件只挂 `Ibili.user.js`；扩展版只挂 `.zip`。
- 资产 tag 名（含 `-assets`）不是版本号，不参与 latest 判定。

## 5. 历史例外（只读）

仓库开启了 GitHub 不可变发布，**已发布过的 `tag_name` 永久占用，删掉 Release 也不能复用**；同名 Git 引用同样无法重建。因此早期条目保留如下：

| tag_name | 说明 |
|---|---|
| `4.0.7` | 早期发布，名字无 `v` 且已锁定；显示标题统一为 `v4.0.7 · …` |
| `ib-v4.1.6` / `ib-v4.1.7` | 归档 tag。`v4.1.6` / `v4.1.7` 与无 `v` 形式都已被永久占用，但 Release 仍需承载附件与 latest 指向，故采用项目前缀的归档名；显示标题仍为 `v4.1.6 · …` / `v4.1.7 · …` |
| `v3.0.17` … `v4.1.5`、`v4.1.5-assets`、`v4.1.6-assets`、`edge-v4.1.7` | 规范命名，原样保留 |

视觉上所有 Release 标题已统一（`v…` 或 `[扩展版]`）；上表只是 tag_name 层面的历史事实，不影响任何订阅地址。**自 4.1.8 起不再产生例外。**

## 6. 不可变发布的硬约束

仓库设置 `immutable-releases: enabled`。这带来三条必须遵守的规则：

1. **顺序**：建 `draft` → 上传**全部**附件 → 再改成 published。发布后附件被永久锁定，补传必失败。
2. **名字**：已发布过的 `tag_name` 永远不能再用。发布前脚本会预检；若返回 `tag_name was used by an immutable release`，只能递增版本，不能复用。
3. **不可删改**：已发布 Release 的 tag 不能移动或删除，删除 Release 也不会释放名字。历史整理只能改显示标题，不要试图重排旧条目。

## 7. 发布 SOP

两条入口等价，都走同一套 `scripts/publish.py`，不要手写 API。

**本地**（`GH_TOKEN` 需 `contents: write`）

```bash
# 1) 测试版：只推 preview，不打 Release
python3 scripts/publish.py preview \
  --version 4.1.8-beta.1 --file /path/to/Ibili.user.js

# 2) 验证通过后，先把新版覆盖到 main 根 Ibili.user.js，再发正式版
python3 scripts/publish.py stable \
  --version 4.1.8 --file Ibili.user.js --title "性能优化与多环境兼容"

# 3) 扩展版（zip 不落 main，可用本地路径或 http(s) 地址）
python3 scripts/publish.py extension \
  --version 4.1.8 --file /path/to/Ibili-4.1.8-Edge-Store.zip --title "Edge MV3 扩展版"
```

**CI**：Actions → `Publish` → 填 `channel` / `version` / `asset` / `title` / `notes`。默认用 `GITHUB_TOKEN`；若仓库配置了 `RELEASE_TOKEN` 则优先使用。

发布前 CI 会先跑 `scripts/validate_repo.py`，不合规直接拦截。

## 8. 先行版 → 稳定版提升流程

1. 测试版只推 `preview`，版本号用 `-beta.N` / `-rc.N`。
2. 维护者确认「验好了，发」。
3. 把该内容覆盖到 `main` 根 `Ibili.user.js`，同步 11 语 README 版本行与更新要点。
4. 跑 `stable` 通道，生成 `vX.Y.Z` Release + 附件，latest 自动指向它。
5. `preview` 保持不变，等下一个测试版。
6. 扩展版按同一版本号另发 `edge-vX.Y.Z`，标题带 `[扩展版]`。

## 9. 自动化护栏

`.github/workflows/validate.yml` 在每次 push / PR / 手动触发时检查：

- 根目录无 `.zip`、必需文件齐全、11 语 README 都在
- 主脚本 `@name` / `@namespace` / 12 条 `@description` / semver `@version`，无 `@updateURL`、无 QQ 跳转、无明文令牌
- 每份 README 都含稳定版与先行版地址、10 条语言互链、无过期链接
- `preview` 分支只含 `Ibili.user.js`
- `node --check Ibili.user.js` 通过

任一失败即红，不允许带病发布。

## 10. 提交身份与仓库统计

- 所有 commit 的 **author 与 committer** 统一使用账号隐私邮箱 `326902192+ElioXBlaze@users.noreply.github.com`。裸 `noreply@github.com` 会被 GitHub 关联到 `web-flow` 机器人账号，侧栏会多出一个贡献者；网页端「Add files via upload」/ 在线编辑也会把 committer 写成 `GitHub <noreply@github.com>`。本地提交用规范身份，CI 通过 `GH_TOKEN` 走 API 建 commit，不走网页编辑器。
- `.mailmap` 把历史里的个人邮箱与旧隐私邮箱统一映射到上述身份。
- `.gitattributes` 显式声明主交付脚本的语言并取消生成 / 第三方判定；文档与素材按 Linguist 规则标为 documentation，不计入代码语言统计。主脚本约 8.8 MB、含压缩行，不声明会被统计器跳过，语言条只剩发布脚本的 Python。
- 提交身份或统计规则改动后，GitHub 后台需要重新计算贡献者与语言统计，侧栏数字不会立刻刷新。

## 11. 发布前检查清单

- [ ] `python3 scripts/validate_repo.py --check-preview` 通过
- [ ] 脚本版 `@version` 与即将发布的版本号一致
- [ ] 11 语 README 的版本行、更新要点、订阅地址已同步
- [ ] 扩展版内容已按同一语义同步
- [ ] 版本号**未被使用过**（不可变发布不收复用名）
- [ ] 附件在 draft 阶段上传完毕

---

## English

This document is the single source of truth for Ibili's release system.

**Two forms.** The **userscript** is one `Ibili.user.js`; the **extension** is a split, packaged `.zip` for the Edge / Chrome stores. Both ship the same features — a change on one side is mirrored on the other. Extension packages are attached to Releases only; the `main` root never holds a `.zip`.

**Two subscription channels.**

| Channel | URL | Contents |
|---|---|---|
| **Stable** (recommended) | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | Released builds only |
| **Preview** | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | Released + test builds |

The stable URL has never changed, so existing subscribers never receive test builds silently. The `preview` branch holds only `Ibili.user.js`; docs and assets live on `main`. Neither script declares `@updateURL` / `@downloadURL`. Both channels currently serve `4.1.7`.

**Naming from 4.1.8.** Script releases use `vX.Y.Z` with title `vX.Y.Z · …`; test builds use `X.Y.Z-beta.N` and go to `preview` only; extension releases use `edge-vX.Y.Z` with title `[扩展版] X.Y.Z · …`. Tags ending in `-assets` are static image resources, not versions. `@namespace` is never changed.

**Historical exceptions.** GitHub immutable releases reserve published `tag_name` values forever — deleting a Release does not free the name, and the matching Git ref cannot be recreated either. `4.0.7` has no `v` and is locked; `ib-v4.1.6` / `ib-v4.1.7` are archive tags because both the `v` and bare forms of 4.1.6 / 4.1.7 are already reserved, yet those versions still need assets and a `latest` target. Display titles are normalized to `v4.1.6 · …` / `v4.1.7 · …`. No exceptions are created from 4.1.8 onward.

**Immutable-release rules.** Always create a **draft**, upload **every** asset, then publish. Assets are locked afterwards. A previously published `tag_name` can never be reused — increment the version instead. Published tags cannot be moved or deleted, so reorganizing history is limited to display titles.

**Publishing.** Use `scripts/publish.py` (locally with `GH_TOKEN`, or Actions → `Publish`). Channels: `preview` (single-file branch push), `stable` (`vX.Y.Z` + `Ibili.user.js`), `extension` (`edge-vX.Y.Z` + `.zip`, `make_latest: false`). Both local paths and `http(s)` asset URLs are accepted, so test builds and extension packages never need to land in the `main` root.

**Guardrail.** `.github/workflows/validate.yml` runs on every push / PR / manual trigger: repository layout, userscript metadata, 11-language README cross-links and subscription URLs, single-file `preview` branch, and `node --check`. CI refuses to publish when any check fails.

**Promotion.** Test build → `preview` only → maintainer approval → overwrite `main/Ibili.user.js` + sync 11 READMEs → `stable` release → `preview` waits for the next test build → extension release under the same version.
