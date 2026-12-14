# 发布命名规则补充 · 分发产物通道

> **地位**：`docs/release-spec.md`（开发者总纲）的**补充篇**，只新增「分发产物通道」一套条目，
> 不改写总纲正文、不追溯改写任何历史 Release / tag。
> **生效边界**：自生效后新建的 Release / tag / 分支树起执行；历史条目按总纲 §4.5、§11 保持原样。
> **冲突裁决**：真值 > 专项权威文件（`docs/versioning.md` / `docs/naming.md`）> 总纲 > 本补充篇 > 脚本注释 > 历史习惯。
> **一致性**：本文件是规则文件，在 `extension` 与 `dist` 两分支各一份且**逐字相同**（sha256 相等）；
> `main` / `preview` 为只读边界，不写入，待权威总纲更新时并入。

---

## 1 为什么需要补充

生效前的总纲只覆盖三条通道：稳定通道 `v<V>`、先行通道 `preview-v<V>`、扩展版 `edge-v<V>`。
扩展版**源码**与扩展版**打包产物**实际是两种交付物：源码要可维护、要 diff 历史；产物要能一键上传商店 / 侧载。
把两者塞进同一条 Release，附件会被 immutable 锁死，源码整理后产物无法同步。故新增独立的分发产物通道。

## 2 分支

| 项 | 值 |
|---|---|
| 分支名 | **`dist`** |
| 语义 | distribution 的通用缩写；小写单词，与 `main` / `preview` / `extension` 的命名习惯一致 |
| 定位 | 只放**已打包完成**的发布产物，不放大体积源码、不放构建脚本、不放未签名中间物 |
| 与 `extension` 的关系 | `extension` 是可维护源码 + 拆分规则；`dist` 是从它产出的二进制成品。同源同版本，互不覆盖 |

### 2.1 分支树白名单

`dist` 只允许以下路径（护栏强制，recursive tree 只筛 `type=blob`）：

| 类别 | 路径 |
|---|---|
| 产物（进 Release 附件） | `Ibili-<V>-Extension-Store.zip`、`Ibili-<V>.crx` |
| 产物核对记录 | `crx-info.json` |
| 规则镜像 | `docs/release-spec.md`、`docs/release-naming-addendum.md` |
| 分支自有 | `README.md`、`publish.py`、`.gitignore` |

`<V>` 恒为四段版本号 `X.Y.Z.0`。旧版本产物**不保留**：新版本发布时替换同名文件，历史成品由各自 Release 附件归档。

## 3 版本号

沿用 `docs/versioning.md`：格式 `X.Y.Z.N`，第四位 `N` 是状态位，`N=0` 为 `X.Y.Z` 的正式版，`N>0` 为下一个正式版的第 `N` 个测试版。

**`dist` 只收 `N=0` 正式版**。理由与 `extension` 相同：产物要提交商店、有审核、更新周期慢；测试版 `X.Y.Z.N (N≥1)` 只走 `preview`，不产 crx、不打 dist tag。

`publish.py` 拒绝末位非 `0` 的版本号。

## 4 tag 模板（总纲 §3.4 的补充行）

| 用途 | 模板 | 示例 |
|---|---|---|
| 稳定通道正式版 | `vX.Y.Z.0` | `v4.3.3.0` |
| 先行通道正式版 | `preview-vX.Y.Z.0` | `preview-v4.3.3.0` |
| 先行通道测试版 | `preview-vX.Y.Z.N`（N>0） | `preview-v4.3.2.2` |
| 扩展版源码 | `extension-vX.Y.Z.0` | `extension-v4.3.3.0` |
| **分发产物（新增）** | **`dist-vX.Y.Z.0`** | **`dist-v4.3.3.0`** |

总纲 §3.4 表里 `edge-vX.Y.Z.N` 一行是生效前历史风格的统计（见 §0），按 §4.5 不改；
生效后扩展版源码一律 `extension-vX.Y.Z.0`，分发产物一律 `dist-vX.Y.Z.0`。
§3.4 的「禁止」清单（`-stable` / `-r2` / `ib-v` / 纯数字 / 无 `v` / 日期戳 / 任何非版本号后缀）对本行**同样适用**。

## 5 Release 标题（总纲 §3.5 的补充行）

| 类型 | 模板 |
|---|---|
| 稳定通道正式版 | `Ibili <V> · 正式版` |
| 先行通道正式版 | `[先行版·正式] Ibili <V>` |
| 先行通道测试版 | `[先行版·测试] Ibili <V>（<下一位正式版> betaN）` |
| 扩展版源码 | `[扩展版] Ibili <V>` |
| **分发产物（新增）** | **`[分发版] Ibili <V>`** |

总纲 §3.5 说「方括号前缀只有三种」，本补充篇新增**第四种 `[分发版]`**，仅用于 `dist` 通道，不用于其他通道。
分隔符仍只用 ` · ` 与全角括号 `（…）`；标题不含变更摘要副文、日期、功能清单；功能一律进正文。

## 6 附件（总纲 §3.6 的补充行）

`dist` Release **恰好 2 个附件**，不多不少：

| 附件 | 命名 | 说明 |
|---|---|---|
| 商店包 | `Ibili-<V>-Extension-Store.zip` | 与 `extension` 分支打包规则产出的 zip **逐字节一致**；`manifest.json` 在 zip 根，无目录条目 |
| 侧载包 | `Ibili-<V>.crx` | CRX3 自签名封装，内嵌 zip 与上面那个 zip 逐字节一致 |

总纲 §3.6 的「扩展版 Release：1 个 `.zip`」继续适用于 `extension-v<V>`；
本行是对**新通道**的补充，不是对旧行的改写。附件不得含令牌、第三方 CDN 地址、可变指针文件、私钥。

`crx-info.json` 是核对记录（`crxId` / 公钥 sha256 / 签名算法 / 各段字节数 / sha256 / 密钥策略），
**不进 Release 附件**，由分支与发布后回读核对。

## 7 标志位矩阵（总纲 §4.2 的补充行）

| Release | `draft` | `prerelease` | `make_latest` |
|---|---|---|---|
| `v<V>` | false | false | **true** |
| `preview-v<V>`（N=0） | false | false | false |
| `preview-v<V>`（N>0） | false | **true** | false |
| `extension-v<V>` | false | false | false |
| **`dist-v<V>`（新增）** | **false** | **false** | **false** |

`latest` 仍只能由 `vX.Y.Z.0` 推进；`dist` 不抢徽章。

## 8 通道顺序与成对关系

同一 `X.Y.Z.0` 的四条正式版条目按以下顺序发布，前一步成功才走下一步：

```
vX.Y.Z.0（latest） → preview-vX.Y.Z.0 → extension-vX.Y.Z.0 → dist-vX.Y.Z.0
```

- `extension-v<V>` 的 `target_commitish` 指向 `extension` 分支 HEAD；`dist-v<V>` 指向 `dist` 分支 HEAD。
  创建 Release 时若 tag 已存在，GitHub 忽略 `target_commitish` 直接挂已有 tag —— 发布前必须预检 tag 名空闲。
- 两条扩展相关 Release 用**同一版本号**，但 tag 名不同，互不占用。
- `dist` 的产物必须来自与 `extension-v<V>` 同一份源码基线；源码若在发布后整理，按 §10 处理。

## 9 CRX 签名与密钥策略

- 格式 **CRX3**：`Cr24` + `uint32 version=3` + `uint32 header_size` + `CrxFileHeader` protobuf + zip 全文。
- 签名 `RSASSA-PKCS1-v1_5 + SHA256`，覆盖 `b"CRX3 Signed Data\x00\x00\x00\x00" + SignedData 字节 + zip 全文`。
- `crx_id = SHA256(SubjectPublicKeyInfo DER)[:16]`。
- **私钥只由维护者本地保管**，不进任何分支、Release 附件、文档或产物；`crx-info.json` 只记公钥哈希与 `crxId`。
- 重建同 ID 的 CRX 必须复用同一把私钥；换钥会导致 `crx_id` 变化（相当于换了一个扩展身份），属预期但需在正文写明。
- 自签名 CRX 的 ID 与商店分配 ID 不同，仅用于侧载 / 自托管分发；商店仍以上传 zip 为准。

## 10 不可变发布与失败处理

沿用总纲 §4.3、§10：

- 固定流程 `建 draft → 上传全部 2 个附件 → PATCH publish`；**发布后附件永久锁定**，补传必失败。
- `tag_name` 永不复用；删 Release 也不释放。
- draft 阶段失败：删 draft，用同一 tag 重试。
- 已发布后发现问题：不改 tag、不换附件。产物修正只能**递增版本号**发新的 `dist-v<V>`，并在正文写明修正内容。
- `extension` 分支在 `extension-v<V>` 发布后若做了文档整理，分支与已锁定的 `dist` 附件出现差异时，
  不回溯修改，等下一个 `X.Y.Z.0` 用新 tag 一并对齐（与总纲 §11「历史条目不追溯改写」一致）。

## 11 发布前 / 后检查清单（补充总纲 §9）

发布前：
- [ ] 版本号 `X.Y.Z.0`，未跳过 beta 声明的下一个正式版
- [ ] `dist-v<V>` tag 名空闲（Release 与 git ref 双查），且 `target_commitish` 为本分支 HEAD
- [ ] 标题 `[分发版] Ibili <V>`，正文按总纲 §5.3 固定结构
- [ ] 恰好 2 个附件；zip 内 `manifest.version`、crx 内嵌 zip 的 `manifest.version`、`<V>` 三者一致
- [ ] crx 自签可验、`crxId` 与 `crx-info.json` 一致；zip 与 crx 内嵌 zip 逐字节一致
- [ ] `docs/release-spec.md` 与 main / preview / extension 逐字相同；补充篇两分支逐字相同
- [ ] 令牌 / 私钥残留扫描 0

发布后：
- [ ] 回读 tag 指向、Release 标志位、附件数量与大小、digest、`/releases/latest` 未被抢占
- [ ] 附件回读与本地产物逐字节一致（或 digest 一致）
- [ ] 核验结果落档，写明 PASS/FAIL 项数与统计口径

## 12 生效与变更记录

- 本补充篇生效后，§4 / §5 / §6 / §7 由各分支 `publish.py` 与发布前置校验共同强制。
- 历史全部 Release / tag 保持原样，不作追溯改写。
- 本文件在 `extension` 与 `dist` 两分支逐字相同；只改一份会被远端比对判 FAIL。
- 规范本身变更须在 commit message 标注 `release(policy):`，并记录前后 sha256。
