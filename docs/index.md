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

- `docs/elio-ab-evidence.md`：埃利奥 A/B 级取证路径登记（r2.8，本地落实树产物）。

- [`docs/elio-r10-1.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-1.md)：埃利奥 10.1 可执行边界重新模块化与 world 自适应。
- [`docs/elio-r10-2.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-2.md)：埃利奥 10.2 毛玻璃视觉双盲与 CI 红灯取证。
- [`docs/elio-r10-3.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-3.md)：埃利奥 10.3 扩展版玻璃补片、隔离世界桥双盲与 annotation 负对照。
- [`docs/elio-r10-4.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-4.md)：埃利奥 10.4 分场景玻璃覆盖、Stay 设备级分账与现行口径修正。
- [`docs/elio-r10-5.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-5.md)：埃利奥 10.5 对抗与沙盒测试（植入缺陷、三层门控反例、真假 FAIL 混杂）。
- [`docs/elio-r10-6.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-6.md)：埃利奥 10.6 真 CI 植入缺陷、扩展版完整性对抗与 linkage 相位双盲。
- [`docs/elio-r10-7.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-7.md)：埃利奥 10.7 动态跟随、发布前验包门禁与交叉态双盲。
- [`docs/elio-r10-8.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-8.md)：埃利奥 10.8 清单结构门控、生效态可观测与验包结论进交付清单。
- [`docs/elio-r10-9.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-9.md)：埃利奥 10.9 清单门控真 CI 化、评定材料能验分账与多时点跟随复验。
- [`docs/elio-r10-10.md`](https://github.com/ElioXBlaze/Ibili/blob/main/docs/elio-r10-10.md)：埃利奥 10.10 评定轮逐项核对、风险接受三要素与阻断结论（不代签放行）。
