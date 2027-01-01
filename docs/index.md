# Ibili 文档 / Ibili docs

Ibili 给 `www.bilibili.com` 主站补齐播放、外观、搜索与内容治理。脚本版是 `main` 门面上的两个轻量启动器（稳定 / 先行），按需从两条源分支拉取同源模块；扩展版是桌面 MV3 扩展包；手机、平板、桌面浏览器可用。设置并入站点原生设置窗口，只存本机、不收集数据。两条通道各自更新。

Ibili adds playback, appearance, search and feed-control options to `www.bilibili.com`.
It ships as two lightweight launchers on the `main` facade (fetching shared modules from two source branches) or as a desktop MV3 extension. Settings live inside
the site's own settings window, stay on the device, and no data is collected.

先读 [方案选型](https://github.com/ElioXBlaze/Ibili/blob/main/docs/selection.md) 判断要哪类方案；安装与两条订阅通道见[中文自述文件](https://github.com/ElioXBlaze/Ibili#安装)，功能与边界见[功能概览](https://github.com/ElioXBlaze/Ibili#功能概览)。

## 现行规则与发布

- [发布与仓库规范（开发者总纲，四分支镜像）](https://github.com/ElioXBlaze/Ibili/blob/main/docs/release-spec.md)
- [三启动器与两源协作流程（2.0.0.0 / 4.4.0.0）](https://github.com/ElioXBlaze/Ibili/blob/main/docs/flow.md)
- [版本规则](https://github.com/ElioXBlaze/Ibili/blob/main/docs/versioning.md)
- [preview 旧址过渡登记](https://github.com/ElioXBlaze/Ibili/blob/main/docs/preview-transition.md)
- [命名规范](https://github.com/ElioXBlaze/Ibili/blob/main/docs/naming.md)
- [辅助扩展接入标准（按钮 / 开关 / 滑块 / 文本）](https://github.com/ElioXBlaze/Ibili/blob/main/docs/addon-standard.md)
- [可加载示例插件](https://github.com/ElioXBlaze/Ibili/blob/main/docs/examples/hello-addon.js)

## 资源、数据与隐私

- [隐私说明](https://github.com/ElioXBlaze/Ibili/blob/main/docs/privacy.md)
- [资源层与缓存](https://github.com/ElioXBlaze/Ibili/blob/main/docs/asset-layer.md)
- [UI 原生对齐契约与缓存](https://github.com/ElioXBlaze/Ibili/blob/main/docs/ui-parity.md)

## 角色与权属

- [角色设定](https://github.com/ElioXBlaze/Ibili/blob/main/docs/iris.md)
- [版权与授权](https://github.com/ElioXBlaze/Ibili/blob/main/docs/copyright.md)
- [角色素材归属声明](https://github.com/ElioXBlaze/Ibili/blob/main/docs/attribution.md)

## 开发者入口

- [方案选型：美化、全能化与多设备场景](https://github.com/ElioXBlaze/Ibili/blob/main/docs/selection.md)
- [已知边界](https://github.com/ElioXBlaze/Ibili#已知边界)
- [校验器](https://github.com/ElioXBlaze/Ibili/blob/main/scripts/validate-repo.py) 与 [发布器](https://github.com/ElioXBlaze/Ibili/blob/main/scripts/publish.py)

## 历史档案（不是现行规则）

- [审计口径基线（奥密克戎计划快照）](https://github.com/ElioXBlaze/Ibili/blob/main/docs/archive/omicron-baseline.md)

## 目录分工

运行时资源（11 语包、`manifest.json`、27 段具名可执行模块、壁纸与角色图）全部放在 `stable-version-source` / `pre-version-source` 两条源分支，由 2.0.0.0 启动器按清单 `paths` 拉取拼串、扩展版按 `order` 改名后本地静态注入；现行口径见 `docs/release-spec.md` 埃利奥现行口径登记；`main` 门面只放文档、证书与两个启动器，门面指针在 `docs/`。文档用的按钮徽章在 `docs/assets/badges/`。文档站首页为 Pages 的 `docs/index.md`。

11 语自述文件、脚本与各分支产物在同一仓库内。与哔哩哔哩官方无关；代码按 GPL-3.0。

## 公开信息分级（阶段审查修订）

- **PUBLIC**：产品功能、架构与技术设计、正式源码、必要契约与测试方法、用户 / 技术文档、Release Notes、版本与兼容口径、已知限制、许可证与正式署名 —— 可列入上方目录。
- **INTERNAL（默认不公开、不列入公开文档站目录）**：内部协作过程与工作流程、任务分工与沟通、专用验收日志与实验 / 调试记录、内部工具细节、本地路径与环境信息、阶段评审的过程性材料。
- 阶段过程档案与内部取证登记**已从公开仓库清除**；历史真机登记若留存，一律视为历史留痕而非现行规则，不作为流程依据。现行流程真值源为 [flow.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/flow.md)，公开分级与文档贴合规则见其 §6。

## 现行规则速查

- 通道绑定、隔离契约、运行时协作、模块规范与更新 SOP：[flow.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/flow.md)
- 版本：[versioning.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/versioning.md) · 命名：[naming.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/naming.md)
- 发布总纲：[release-spec.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/release-spec.md) · 资源层：[asset-layer.md](https://github.com/ElioXBlaze/Ibili/blob/main/docs/asset-layer.md)
- 规范码真值：[contract.json](https://github.com/ElioXBlaze/Ibili/blob/main/docs/contract.json)（谱系、清单契约、通道绑定、缓存参数由 `CONTRACT *` 判据逐项回读）。
- 护栏判据与流程贴合性由 `scripts/validate-repo.py` 与 Repo contract CI 承重；流程文档随实现同批更新。
