# Ibili 发布通道 / Release channels

本仓库把**脚本版**（单 `.js` 文件）与**扩展版**（Edge / Chrome 商店，拆分打包）分开归档；脚本版再分**稳定版**与**先行版**两条订阅通道。两者内容同源，仅发布节奏不同。

> 简体中文 · [English](#english)

## 两条订阅通道

| 通道 | 订阅地址 | 里面是什么 | 何时更新 |
|---|---|---|---|
| **稳定版**（推荐） | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | **只放正式版** | 先行版验完、维护者通知后提升 |
| **先行版** | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | 正式版 **+ 测试版** | 有测试版随时推 |

- 稳定版地址**从未变过**，已订阅的用户无需改链接、不会自动吃到测试版。
- `preview` 分支只放一个 `Ibili.user.js`；README、LICENSE、素材、商店文档都只在 `main`，避免两头同步。
- **当前状态**：两条通道都是 `4.1.7` 正式版（尚无测试版）。出现第一个测试版时，只有 `preview` 会变化。
- 脚本**没有声明** `@updateURL` / `@downloadURL`；升级靠重新导入或覆盖粘贴，配置与语言选择不会清。若你填的是别的自主更新地址，请以本页两个 URL 为准。

## 版本与 tag 规则（自 4.1.8 起）

| 类型 | `@version` | Git tag / Release `tag_name` |
|---|---|---|
| 正式（脚本版） | `4.1.8` | `v4.1.8` |
| 测试（先行版） | `4.1.8-beta.1`、`4.1.8-rc.1` | 通常只推 `preview` 分支，不打 Release |
| 扩展版 | `4.1.8` | `edge/v4.1.8` |

- **一律带 `v`**；测试版按 semver 排在正式版之前，先行版升正式版路径正确。
- 扩展版 Release 标题统一以 `[扩展版]` 开头，附件只挂 `.zip`；脚本版 Release 附件只挂 `Ibili.user.js`。
- **main 根目录不再放任何 `.zip`**，扩展产物只走 Release 附件。
- `v4.1.6-assets` / `v4.1.5-assets` 是**素材资源 tag**（20 张壁纸与角色图，脚本运行时按文件名引用），**不是版本**，请勿删除。
- `@namespace https://ibili.app/` 是脚本身份，任何版本都不改；改了会丢用户数据。

## 历史标签例外（只读说明）

早期几个 Release 的 `tag_name` 没有 `v`（`4.0.7` / `4.1.6` / `4.1.7`）。GitHub 不可变发布让已发布 Release 的 tag 不能删、tag_name 不能改；**`v4.0.7` 这个名字本身也被永久占用** —— 实测临时关闭不可变发布后，用 API、git push、annotated tag、发布 Release 四条路径都建不出 `v4.0.7`，而同期其它 tag 名均可正常创建。

- 三个无 `v` tag 是已发布 Release 的锚点，**原样保留**；`v4.1.7` / `v4.1.6` 是当时一并建立的规范 tag，与无 `v` 的同名引用指向同一提交。
- `4.0.7` 没有对应的规范 tag，以显示标题 **`v4.0.7 · …`** 为准。
- 处理方式：**Release 显示标题统一成 `v…`**，视觉上不再有「一会儿有 v 一会儿没 v」。这些都不影响订阅地址（订阅走分支 raw，与 tag 无关）。

> 不可变发布可以临时关闭再开启，但**被占用的 tag 名字不会因此释放**；这也是全权限令牌也无法补建 `v4.0.7` 的原因。

## 发布流程（避免再次锁死附件）

不可变发布下**必须先传附件再发布**，否则附件会被永久锁在外面：

1. 建 `draft` Release（tag 用 `vX.Y.Z` 或 `edge/vX.Y.Z`）
2. 上传附件到 draft
3. 再把 `draft` 改成 `false`

## 提升流程（先行版 → 稳定版）

1. 测试版只推 `preview` 分支
2. 维护者确认「验好了，发」
3. 把该内容合到 `main` 根 `Ibili.user.js`，打 `vX.Y.Z` tag，按上面三步发正式版 Release
4. `preview` 继续保留，等下一个测试版

---

## English

This repository archives the **userscript** (single `.js`) and the **extension** (Edge / Chrome store, split & packaged) separately. The userscript has two independent subscription channels.

| Channel | URL | Contents | Cadence |
|---|---|---|---|
| **Stable** (recommended) | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js` | Released builds only | Promoted after preview is verified and the maintainer says "ship" |
| **Preview** | `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js` | Released **+ test** builds | Pushed whenever a test build exists |

The stable URL never changes, so existing subscribers will not silently receive test builds. The `preview` branch holds **only** `Ibili.user.js`; docs, license and assets stay on `main`. Both channels currently serve `4.1.7`.

From 4.1.8: tags always carry `v` (`v4.1.8`), test versions use `4.1.8-beta.1` (semver-ordered below the release), extension tags use `edge/vX.Y.Z`. Tags ending in `-assets` are static image resources, not versions. `@namespace` is never changed.

A few early releases have no `v` in their `tag_name` (`4.0.7`, `4.1.6`, `4.1.7`). Immutable releases forbid deleting the published tags or renaming them, and the name **`v4.0.7` itself is permanently reserved**: with immutable releases temporarily disabled, all four paths (REST ref creation, `git push`, annotated tag object, publishing a Release) were rejected for that exact name, while other tag names were created normally in the same window.

- The three no-`v` tags are anchors of published releases and stay as-is; `v4.1.7` / `v4.1.6` were created alongside them and point to the same commits.
- `4.0.7` has no canonical tag; its display title **`v4.0.7 · …`** is the reference.
- Display titles were normalized to `v…` so the list no longer mixes prefixed and bare names. None of this affects either subscription URL (both resolve to branch raw files, not tags).

> Immutable releases can be toggled off and back on, but a **reserved tag name is not freed** — which is why even a full-permission token cannot add `v4.0.7`.

Always create a **draft**, upload assets, then publish — otherwise attachments are locked out.
