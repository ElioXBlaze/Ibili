# 三启动器与两源协作流程（2.0.0.0 / 4.4.0.0）

## 两条谱系
- **启动器谱系 2.0.0.0**：`main` 上两份脚本版启动器 + `extension` 上扩展版包。
  只在装配/降级/协商算法变化时升号，独立发 `launcher-v<L>`。
- **源谱系 4.4.0.0**：两源分支整体版本号。源更新只动源分支（清单、块、probe.base），
  **启动器字节不变**即可自适应换源。
- 兼容矩阵显式写在 `manifest.compatibility` 与 `probe.compatibility`；SemVer 不描述双谱系，不靠版本号猜兼容。

## 脚本版（安装器 + 启动器）
1. `@grant none` / page world 取回页面符号；`@updateURL` 指自身，`@version` 独立递增。
2. **异步阶段**做 CSP 能力探测；禁止求值则 DOM `aria-live` 可见提示 → 引导扩展版。
3. 单跳 `probe.json`（raw 主通道，ETag 304；jsDelivr 分支回退）→ 读 `base`（不可变 @commit 前缀）与兼容矩阵。
4. 三层门控：`probe.manifestSha256 == sha(清单文件字节)` → 每块 sha → 拼串 sha。
5. 差集拉取（IDB 内容寻址；短退避 jitter + 镜像回退），order 全序拼单串**一次 eval**；warm 也无条件装配。
6. 缓存完整性守卫负责逐出/部分态恢复；共享缓存 + BroadcastChannel/轮询把 10 tab 惊群压到 1 probe。
7. 失败释放租约、下次导航可重建，不锁死。

## 扩展版（寻常游戏启动器）
- 源整体下载进包，`js[]` 静态注入、本地根、0 仓库请求；不共用脚本版装配算法。
- `version=2.0.0.0`（启动器谱系），包内 `compatibility.source=4.4.0.0`；稳定源更新时重打包跟随。
- 由商店/浏览器 CRX 整包机制更新，页内 fetch 不能替换已安装扩展。

## 不可变 URL 生成契约（1.9 定案）
`probe.base` 的唯一生成落点是 `scripts/derive-base.py`：从源分支 HEAD 取 **40 位真实 commit SHA**，
生成 `https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@<sha>/`，写回两源 `probe.json` 的 `base` / `baseCommit` /
`baseScheme` / `baseStatus`，再以 `--verify` 真实 GET 回读（清单、首块、最大块、bundle、probe 逐字节 + `immutable` 头）。
发布顺序固定为 **推源 → 取 sha → 写 probe → 推 probe → 回读**；否则 probe 会指向尚未存在的对象。
伪标识（如 `@c0ffee…`）、分支名、版本别名都不是可解析的精确版本 URL，禁止作 base。
`--verify` 同时是错配负对照：把 base 指向旧 commit 而本地根是新源时，清单 / 块 / bundle 的逐字节判据精确失败。

## 发布边界
- `main` 只作门面：文档、证书、两份脚本版启动器；不放源。
- 发行 tag 打源分支 HEAD、0 附件、自动源码归档逐条 sha 回读。
- 评定轮（1.10）说可交付前，本地落实树不推远端、不发版。
