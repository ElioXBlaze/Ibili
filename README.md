# Ibili · 分发产物分支（`dist`）

只放**已打包完成**的发布产物，不放大体积源码、不放构建脚本、不放未签名中间物。

| 分支 | 内容 | tag / Release |
|---|---|---|
| `main` | 脚本版稳定通道 | `vX.Y.Z.0`（latest） |
| `preview` | 脚本版先行通道 | `preview-vX.Y.Z.N` |
| `extension` | 扩展版可维护源码 | `extension-vX.Y.Z.0` |
| **`dist`** | **打包好的 zip + crx** | **`dist-vX.Y.Z.0`** |

> 分发产物通道的命名规则已并入 `docs/release-spec.md` §3.4 / §3.5 / §3.6 / §6.1–6.3，
> 原补充篇 `docs/release-naming-addendum.md` 已删除，不再有第二份规则文件。
> 总纲 `docs/release-spec.md` 在 main / preview / extension / dist **四分支逐字相同**。
> **`main` 是唯一权威写入点**；`dist` 为成品分支，只读。

## 1. 这里有什么

```
Ibili-<V>-Extension-Store.zip    商店上传包（manifest.json 在 zip 根，57 文件）
Ibili-<V>.crx                    CRX3 自签名侧载包，内嵌 zip 与上者逐字节一致
crx-info.json                    产物核对记录（crxId / 公钥哈希 / 签名算法 / sha256）
README.md                        本说明
publish.py                       dist 专用发布器（2 附件）
docs/release-spec.md             开发者总纲镜像
.gitignore
```

**进 Release 附件的恰好 2 个**：zip 与 crx。`crx-info.json` 与 `docs/`、分支自有文件不进附件。
旧版本产物不保留：新版本发布时替换同名文件，历史成品由各自 Release 附件归档。

## 2. 版本号与命名

`X.Y.Z.N`，第四位 `N=0` 正式版、`N>0` 测试版。**`dist` 只收 `X.Y.Z.0`**；
测试版留在 `preview`，不产 crx、不打 dist tag。

| 位置 | 值 |
|---|---|
| tag / Release `tag_name` | `dist-vX.Y.Z.0` |
| Release 标题 | `[分发版] Ibili X.Y.Z.0` |
| 附件 | `Ibili-X.Y.Z.0-Extension-Store.zip` + `Ibili-X.Y.Z.0.crx` |
| 标志位 | `draft=false` / `prerelease=false` / `make_latest=false` |
| `target_commitish` | `dist` 分支 HEAD |

同一 `X.Y.Z.0` 的四条正式版条目按顺序发布：
`v<V>` → `preview-v<V>` → `extension-v<V>` → `dist-v<V>`。前一步成功才走下一步，两条扩展相关 Release 同源同版本但 tag 名不同，互不占用。

## 3. CRX 与密钥

- CRX3：`Cr24` + `version=3` + header 长度 + `CrxFileHeader` protobuf + zip 全文。
- 签名 `RSASSA-PKCS1-v1_5 + SHA256`，覆盖 `CRX3 Signed Data` 前缀 + `SignedData` + zip 全文；
  `crx_id = SHA256(SubjectPublicKeyInfo DER)[:16]`。
- **私钥只由维护者本地保管**，不进任何分支、Release 附件、文档或产物。本分支只记公钥哈希与 `crxId`。
- 重建同 ID 的 CRX 必须复用同一把私钥；换钥等于换扩展身份。
- 自签名 CRX 的 ID 与商店分配 ID 不同，仅用于侧载 / 自托管；商店仍上传 zip。

## 4. 发布 SOP

`GH_TOKEN` / `GITHUB_TOKEN` 需 `contents: write`，附件文件放在本分支目录：

```bash
python3 publish.py --version X.Y.Z.0 --tag-only
python3 publish.py --version X.Y.Z.0 --notes "……"
python3 publish.py --version X.Y.Z.0 --use-existing-tag
```

护栏：只接受 `X.Y.Z.0`；预检 tag 名未被 immutable release 占用；tag 已存在但不指向本分支 HEAD 直接拒绝；
校验两个附件名、`zip` 内 `manifest.version`、CRX 内嵌 zip 与 zip 附件逐字节一致、`crx-info.json` 的 sha256；
严格 `draft → 传全部 2 个附件 → publish`；失败清理 draft。

**不可变发布**：发布后附件永久锁定；`tag_name` 永不复用；产物修正只能递增版本号发新的 `dist-v<V>`。
`extension` 分支在发布后做文档整理时，不回溯修改已锁定的附件，等下一个 `X.Y.Z.0` 一并对齐。

CI 路线不用：workflows 只在默认分支 `main` 生效，产物发布走本地脚本 / 维护者直跑。

## 5. 规则文件一致性（硬约束）

- `docs/release-spec.md` 与 main / preview / extension 逐字相同（sha256 相等），本分支那份是镜像，不得单独编辑。
- 补充篇已并入总纲并从 `extension` / `dist` 两分支删除；规则只有一个落点。
- 改规则流程：先在 main 改权威版 → 同步护栏 → 四分支镜像 → 重跑检查 → commit message 以 `release(policy):` 开头。

## 6. 当前状态

- 分支 `dist`；已发布 `dist-v4.3.4.0`（指向本分支 HEAD，`make_latest: false`）
- 产物来自 `extension` 分支 4.3.4.0 扩展包（脚本源 v4.3.3.0）；与 `extension-v4.3.4.0` 同源
- 商店 zip 57 文件、CRX3 自签名；`crx-info.json` 记录 `crxId` 与各段 sha256
- 本分支 7 个文件（2 成品 + `crx-info.json` + `README.md` + `publish.py` + `.gitignore` + 总纲镜像）
- `main` / `preview` / 既有 Release 与 tag 一律只读

## 事故重建说明
`dist-v4.3.3.0` / `extension-v4.3.3.0` 因包内双 `manifest.json` 被商店验证拒绝，原 Release 与 tag 已删除；
同名 tag 被 immutable release 永久占用，按规则递增版本号至 **4.3.4.0** 重建，功能代码与脚本源 v4.3.3.0 未变。
