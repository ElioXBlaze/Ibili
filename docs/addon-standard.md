# Ibili 辅助扩展接入标准（Ibili Addon Standard）

**standard: 1（修订 r9）** · 面向第三方用户脚本与浏览器扩展的**声明式接入契约**。
本文是唯一权威落点。设计取向：像使用公版接口一样接入（WebExtensions 声明式清单、JSON Schema 约束、CustomEvent / postMessage、File API、SemVer、RFC 2119），不自造协议、不引运行时框架。

**一条核心规则**：插件只写 manifest 数据 + 订阅事件；设置菜单、按钮、开关、滑块、文本、图标、Dock 按钮、值存储**全部由宿主生成**。插件 MUST NOT 自己画设置界面。

> 版本规则见 `docs/versioning.md`，发布规则见 `docs/release-spec.md`，命名见 `docs/naming.md`，资源与隐私见 `docs/asset-layer.md` / `docs/privacy.md`。

---

## 1 AI 改造协议（把这份文档和插件一起丢给 AI 用）

### 1.1 用法

把**原插件源码**和**本文档**一起粘贴给任意 AI，再附上下面这段提示词；AI 应直接产出一个可加载的 `.js` 文件，不需要再问问题。

```
请把我提供的插件源码，按随附的《Ibili 辅助扩展接入标准》改造成适配版。
硬性要求：
1. 只输出一个完整 .js 文件，UTF-8，不超过 4 MB，顶层可直接执行，无外部依赖、无 CDN。
2. 按标准 §13 的模板组织代码：先 Ibili.register(manifest)，再订阅事件，最后 Ibili.cleanup。
3. 原插件里所有"设置项 / 开关 / 按钮 / 参数"改成 manifest.controls 声明，
   不手写任何设置界面 HTML/CSS，不 appendChild 到设置窗口或 Dock。
4. 按 §13.2 能力映射表逐项替换原本的 GM_* 与自建 DOM 逻辑。
5. 输出后按 §14 的唯一验收清单自检，并在文件头注释里列出：原能力 → 标准能力的映射。
```

### 1.2 输入 / 输出契约

| 项 | 规定 |
|---|---|
| 输入 | 任意功能的油猴脚本 / 浏览器扩展内容脚本 / 单文件 JS 工具 |
| 输出 | **1 个** `*.js` 文件，UTF-8，≤ **4 MB**（4,194,304 字节） |
| 执行方式 | 用户从设置 →「扩展功能」→「添加脚本」选择该文件；宿主以 `new Function('Ibili', '"use strict";\n' + code)` 执行 |
| 可得对象 | 只有注入的冻结 `Ibili` 上下文（§10）；**没有** `GM_*`、`unsafeWindow`、宿主内部变量 |
| 依赖 | MUST NOT 引用外部脚本、图标库、CDN、`import` / `require` / 动态 `fetch` 代码 |
| 复用 | 同一文件重复载入按同 id「更新」处理（§11） |

### 1.3 六步改造流程（AI 按序执行）

1. **提炼功能**：读原插件，列出「用户能调的参数 / 能点的动作 / 需要显示的信息」。
2. **选控件**：按 §6 把每个参数映射成 `button` / `switch` / `slider` / `text` / `label` 之一；动作→`button`，布尔→`switch`，数值→`slider`，字符串→`text`，说明→`label`。
3. **写 manifest**：按 §5 填 `standard/id/name/version/controls`，按 §7 选图标、按 §8 决定是否加 `dock`。
4. **搬逻辑**：把原执行逻辑放进 §9 事件的订阅回调里（`change` 对应值变化、`action` 对应点击），按 §13.2 替换 `GM_*`。
5. **补清理**：定时器、监听器、自建节点全部注册进 `Ibili.cleanup`（§11）。
6. **自检**：按 §14 逐条过一遍；有任一「插件侧」不满足就改到满足再输出。

### 1.4 判定树（拿不准时看这里）

| 拿不准的情况 | 结论 |
|---|---|
| 想加个设置开关 | `controls` 加 `switch`，别建 DOM |
| 想加个「立即执行」 | `controls` 加 `button`，订阅 `ib:addon:action` |
| 想存用户偏好 | 什么都不用做，宿主按 `ibx.addon.*` 自动存（§11） |
| 想显示一段说明 | `controls` 加 `label` |
| 想要图标 | 从 §7 的 18 个语义键里选；MUST NOT 自绘或引外链 |
| 想在页面右下角加按钮 | `manifest.dock`（§8），别自己 append |
| 想改 Ibili 自己的设置 / 读内部变量 | 不支持，停止改造（§2 不适用范围） |
| 代码大于 4 MB | 拆成多个 id 或多个文件，不要绕过限制 |

---

## 2 权威、关键词与不适用范围

**关键词**（RFC 2119）：`MUST` / `MUST NOT` 强制；`SHOULD` 推荐；`MAY` 可选。表里「必填 ✔」等价于 MUST。

**公版标准拼装表**（沿用公认标准，不自造）：

| 维度 | 采用 | 依据 |
|---|---|---|
| 清单 | 声明式 JSON manifest（必填键 + 版本 + 贡献点） | WebExtensions `manifest.json`、VS Code `contributes` |
| 控件 | 声明式 schema，宿主渲染 | JSON Schema 类型/约束关键字、`x-ui` widget 契约 |
| 通信 | `CustomEvent` + `window.postMessage`（跨隔离世界桥） | DOM 标准、MDN、Chrome 内容脚本与网页通信约定 |
| 隔离 | `data-*` 命名空间、宿主容器内渲染、CSS 作用域 | Web Components / Shadow DOM 封装思想 |
| 版本 | **SemVer 2.0.0**（仅插件自身 `version`） | semver.org；与项目 `X.Y.Z.N` 版本规则互不混用 |
| 文件 | `FileReader.readAsText` + `accept=".js"` + 受控执行 | File API / MDN |
| 命令 | 菜单项 id / 名称 / 回调 对照模型 | `GM_registerMenuCommand` |
| 生命周期 | LIFO 清理栈、自动撤销注入样式 | 插件系统通用 cleanup protocol |
| 关键词 | MUST / MUST NOT / SHOULD / MAY | RFC 2119 |

**适用**：想让自身功能出现在 Ibili 设置里的用户脚本、扩展内容脚本、本机 `.js` 文件。
**不适用**：独立窗口 / 标签页、后台常驻服务、跨设备同步、访问 Ibili 内部私有变量、修改 Ibili 自身设置、插件间互相调用、插件排序、权限申请、异步握手。
**本标准是接入契约，不是行为沙箱**：宿主只做形态校验与命名空间隔离；加载本机 `.js` 等同于运行该文件代码，用户须自行确认来源。

---

## 3 命名空间与硬常量

| 项 | 值 |
|---|---|
| 标准版本 | `standard: 1`（整数，非 SemVer；不兼容变更 +1） |
| 事件前缀 | `ib:addon:` |
| DOM 属性前缀 | `data-ib-addon-` |
| 宿主容器标记 | `data-ib-addon-host="1"` |
| CSS 样式表 id | `ib-addon-css-<safeId>` |
| 全局入口（同 world） | `window.IBILI_ADDONS` |
| 文件执行入口 | `new Function('Ibili', code)` |
| 设置一级 | `id:'ext'`「扩展功能」（`IB_SETTINGS_TOPS`，见 §4） |
| 第一个二级 | `id:'a_load'`「添加脚本」 |
| 二级节点 id | `addon_` + safeId |
| 配置键 | `ibx.addon.<safeId>.<key>`（§11） |

**id 规则**：`^[a-z0-9][a-z0-9._-]{2,63}$`，推荐反域名（如 `com.example.darkcard`）；MUST 全局唯一，MUST NOT 以 `ib` / `ibili` / `__loader__` 开头或占用保留字。
**safeId**：id 中非 `[a-z0-9_-]` 的字符替换为 `_`。

**硬常量（单一真值，勿在插件里另写一份）**：

| 常量 | 值 |
|---|---|
| 文件大小上限 | **4 MB** = `4 * 1024 * 1024` = 4,194,304 字节 |
| 跨页保留上界 | 最多 **8 个**、代码合计 **8 MB**（只存本机，不上传；见 §12.6） |
| Dock 上界 | 单插件 **4 个**贡献点（见 §8） |
| 插件缓存上界 | 单插件 **64 键** / 合计 **256 KiB** / 单值 **64 KiB**（见 §12.7） |
| 文件扩展名 | `.js`（不区分大小写）；`accept=".js,text/javascript"` |
| 文件 MIME | **只作提示，不作验证**；空 / `application/octet-stream` / `text/x-javascript` / `application/x-javascript` 等一律按 `.js` 兼容放行（见 §12.5） |
| `controls` 数量 | 1–32 项 |
| 单插件二级菜单 | 恰好 1 个 |
| `standard` | 必须为 `1` |
| `name` / `description` / `author` | ≤40 / ≤160 / ≤60 字符 |
| `key` | `^[a-zA-Z0-9_-]{1,40}$`，同插件内唯一（`label` 可省） |
| `i18n` 语言 | 11 语 locale：`zh-CN` `zh-HK` `zh-TW` `en` `ja` `ko` `es` `th` `vi` `id` `ru` |

---

## 4 接入链路（两句话定位，别再找错链）

**三层调用链**（谁调谁）：

```
插件脚本（本机 .js / 内置脚本）
  → 只调用冻结的 Ibili 上下文（主脚本提供的唯一调用面）
  → 主脚本再调用宿主渲染层：设置面板控件 / 图标 / Dock 按钮
```

脚本只写数据，宿主只画 UI。控件、二级菜单、图标、Dock 按钮全部声明式，使用 `data-ib-addon-*` 命名空间与 `.ib-panel-*` / `.ib-mini` 样式，**新生成的和原生的一样**。

**设置面板真源链**（`__IB_SETTINGS_INTERNAL__` 恒为真，`renderUnifiedIA` / `findMenuList` 那条克隆原生 `ul` 的链不参与真机渲染；`ibAddonEnsureTop` 仅作兼容兜底）：

```
IB_SETTINGS_TOPS（一级岛固定顺序，含 ext）
  → ibSetL2 / ibSetFindL2 取 IB_MENU_TREE 的 ext.l2
  → ibSetContent 按 node.blocks 调 cardsOf('@addon:<id>', 0)
  → extraCards → ibAddonCard（宿主生成卡片与 5 种控件）
  → ibSetConvertCard 搬进 .ibs-row（移动真实节点，事件监听保留）
```

**扩展功能菜单契约**：一级 `id:'ext'`，中文「扩展功能」（`IB_TEXT_SETTINGS.ibSet_ext`）、图标 `IB_SETTINGS_SVG.ext`，「关于信息」仍最底；第一个二级恒为「添加脚本」。`ibAddonRegister` / `ibAddonUnregister` 后由 `ibAddonRefreshMenu()` 调 `ibSetRender(w, true)` 当次刷新，新二级立即出现，不用重开设置。**禁止**在页面层再造浮层 / Dock 按钮当作安装入口；入口只在设置里。

---

## 5 Manifest 完整 schema

一个普通 JSON 对象；宿主只读取下表字段，**未知字段 MUST 被忽略**（向前兼容）。

| 字段 | 必填 | 类型 | 约束 |
|---|---|---|---|
| `standard` | ✔ | integer | MUST 为 `1` |
| `id` | ✔ | string | §3 id 规则 |
| `name` | ✔ | string | 1–40 字符；即二级菜单名称 |
| `version` | ✔ | string | MUST 符合 SemVer 2.0.0 `X.Y.Z`，MUST NOT 补零 |
| `controls` | ✔ | array | 1–32 项，见 §6 |
| `description` | ✖ | string | ≤160 字符，显示在二级菜单卡片 |
| `author` | ✖ | string | ≤60 字符 |
| `homepage` | ✖ | string | 须为 `https:` URL |
| `icon` | ✖ | string | §7 语义键，默认 `puzzle` |
| `iconSrc` | ✖ | string | `local`（默认）/ `repo`，见 §7.1 |
| `i18n` | ✖ | object | `{ "zh-CN": {...}, "en": {...} }`，键为 11 语 locale；值可覆盖 `name` / `description` 与控件 `label` / `text` / `placeholder`，宿主按当前语言取，缺失回落原值 |
| `dock` | ✖ | array | §8 贡献点数组，≤4 项 |
| `presets` | ✖ | array | 预设控件名数组，≤6 项，见 §12.7 |
| `keywords` | ✖ | array | 设置搜索别名，≤8 条、每条 ≤24 字，见 §12.7 |

**校验失败行为**：宿主 MUST 拒绝注册、不创建菜单、派发 `ib:addon:error`（detail 含 `id` / `reason`），且不得抛异常影响页面。

| `reason` | 触发 |
|---|---|
| `standard` | 非对象 / `standard !== 1` |
| `id` | id 缺失或不符合 §3 规则 |
| `name` / `version` / `controls` | 必填缺失、越界、SemVer 不合规 |
| `unknown-control:<type>` | 控件类型未知（忽略该项，不使整个 manifest 失效） |
| `render` | 单个控件渲染异常（跳过该控件） |
| `style-scope` | `ui.injectStyle` 的 CSS 越过作用域 |
| `id-reserved` | id 命中保留前缀（`ib` / `ibili` / `__loader__`） |
| `control` / `key` / `key-dup` / `slider` | 控件项非对象 / key 不合规 / 同插件 key 重复 / slider 区间不合规 |
| `presets` / `keywords` / `dock` / `iconSrc` | 可选字段形态或上界不合规 |
| `dock-limit` | 单插件 Dock 贡献点超过 4 个 |
| `store-count` / `store-value` / `store-quota` | 插件缓存键数 / 单值 / 总量越界（由 `Ibili.store.set` 返回，**不派发事件**） |
| `restore` | 跨页重放时单个插件执行失败 |
| `exec` / `load` | 文件执行 / 读取失败 |

---

## 6 控件 schema（宿主预写，第三方只声明）

`controls[]` 每项公共字段：`type`（必填）、`key`（除 `label` 外必填，§3 规则，同插件内唯一）、`label`、`description`。
宿主用与自身设置页同一套组件（`.ib-panel-card` / `.ib-panel-row` / `.ib-panel-input` / `.ib-panel-btn`）渲染，再由 `ibSetConvertCard` 转成 `.ibs-row` / `.ibs-ctl`，与原生设置项同构。**第三方 MUST NOT 手写设置界面 HTML/CSS。**

| `type` | 值类型 | 专属字段 | 交互 → 事件 |
|---|---|---|---|
| `button` | — | `label`（按钮文字）、可选 `icon` / `iconSrc`（§7 语义键，宿主渲染内联图标） | 点击 → `ib:addon:action` |
| `switch` | boolean | `default` (boolean) | 切换 → `ib:addon:change`（`value` 为 boolean） |
| `slider` | number | `min`, `max`, `step`, `default` (number) | `input` 只更新数字回显；`change` 才派发 → `ib:addon:change` |
| `text` | string | `placeholder`, `default` (string), `maxlength` | 回车或失焦提交 → `ib:addon:change` |
| `label` | — | `text` | 只读说明文本，无事件 |

约束与降级（逐条硬规则）：

1. `slider` MUST 有 `min < max` 且 `step > 0`；`default` 钳制到 `[min,max]` 且按 `step` 对齐。
2. 未知 `type` MUST 被**忽略该项**并记入 `ib:addon:error`（`unknown-control:<type>`），不得使整个 manifest 失效（降级而非失败）。
3. 所有文本按纯文本渲染（`textContent`），MUST NOT 解析为 HTML。
4. 初值来自 `default`；之后由宿主按 §11 持久化，插件不自行存控件值。
5. i18n 键固定为 `label:<key>` / `description:<key>` / `placeholder:<key>` / `text:<key>`；`label` 控件可带可选 `key` 作 i18n 标识，缺省时用 `text:<label 文本>`。
6. 宿主读 `controls[]` 按 `type` 分派预写渲染器；每项生成一行 `.ib-panel-row`（`label` 生成一段 `.ib-tip`）；交互只派发 §9 标准事件，**不调用插件内部函数**；菜单重绘 / 语言切换按同一 manifest 重渲染，值不丢。

---

## 7 预置图标语义表

图标由项目**预先生成并入库**，线性 SVG（`stroke="currentColor"`、24×24），与设置菜单图标同源风格。宿主把同一组路径内嵌为 `IB_ADDON_ICONS`；`window.IBILI_ADDONS.icons` 可枚举全部键，`window.IBILI_ADDONS.icon(name)` 返回内联 SVG。**MUST NOT** 由插件自绘 UI 或引用第三方图标库 / CDN。

| 键 | 表示什么 | 仓库文件 |
|---|---|---|
| `add` | 添加 / 新建脚本 | `assets/icons/add.svg` |
| `script` | 脚本 / .js 文件 | `assets/icons/script.svg` |
| `button` | 按钮控件 | `assets/icons/button.svg` |
| `switch` | 开关控件 | `assets/icons/switch.svg` |
| `slider` | 滑块控件 | `assets/icons/slider.svg` |
| `text` | 文本输入控件 | `assets/icons/text.svg` |
| `label` | 说明文字 / 标签 | `assets/icons/label.svg` |
| `dock` | 停靠栏新按钮贡献点 | `assets/icons/dock.svg` |
| `puzzle` | 扩展 / 插件总入口 | `assets/icons/puzzle.svg` |
| `wrench` | 设置 / 维护 | `assets/icons/wrench.svg` |
| `play` | 执行 / 播放 | `assets/icons/play.svg` |
| `search` | 搜索 | `assets/icons/search.svg` |
| `star` | 收藏 / 常用 | `assets/icons/star.svg` |
| `shield` | 安全 / 权限边界 | `assets/icons/shield.svg` |
| `image` | 图片 / 素材 | `assets/icons/image.svg` |
| `link` | 链接 / 仓库来源 | `assets/icons/link.svg` |
| `refresh` | 刷新 / 重载 | `assets/icons/refresh.svg` |
| `trash` | 卸载 / 删除 | `assets/icons/trash.svg` |

`assets/manifest.json` 的 `icons` 是清单真值；新增图标 MUST 同步该清单、`extension/assets/resources.json` 镜像、本表与护栏 `check_addon_icons()`。

### 7.1 来源由脚本声明（本地 / 仓库）

- `icon` 字段一律填上表**语义键**，不填路径、URL、data URI。
- `iconSrc: "local"`（默认）：宿主内嵌路径生成内联 SVG，零网络、零延迟。
- `iconSrc: "repo"`：宿主按 `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/assets/icons/<key>.svg` 拉取，形态校验（`<svg` 开头、无 `<script` / `on*=` / 外部 URL）后内联，走页面 origin 缓存；失败静默回退 `local`。
- `Ibili.ui.icon(name)` 同步返回 SVG 字符串；`Ibili.ui.icon(name, 'repo')` 返回 `Promise<string>`，调用方 SHOULD `await`；`Ibili.ui.iconEl(name, src)` 返回宿主创建的 `<span data-ib-addon-icon>`。
- 未知键回退 `puzzle`。
- `iconSrc:"repo"` 的结果由宿主**缓存**（内存 + 本机文本键 `ib.addon.iconcache.<key>`，≤4096 B 且形态复验），命中零网络；缓存失败不影响 `local` 回退。
- `Ibili.ui.asset(name)` / `Ibili.ui.icons` 只读：按语义键或 `assets/icons/<key>.svg|png|jpg` 白名单返回**仓库内资源 URL 字符串**，不暴露任意 URL、不发起请求；未知键回退 `puzzle`。
- `Ibili.ui.iconEl(name, src)` 返回宿主创建的 `<span data-ib-addon-icon>`；`button` / Dock 的 `icon` 由宿主放在原生组件内，插件 MUST NOT 自己插图标节点。

---

## 8 Dock 栏贡献点

`manifest.dock` 是数组，每项：

| 键 | 必填 | 说明 |
|---|---|---|
| `key`（或 `id`） | ✔ | 点击时 `ib:addon:action` 的 `key`，同插件内唯一 |
| `label` | ✔ | 按钮文案 |
| `icon` | ✖ | §7 语义键，默认 `puzzle` |
| `iconSrc` | ✖ | `local` / `repo`，见 §7.1 |

- 注册时宿主按 `dock` 生成 `.ib-mini` 按钮追加到 `.ib-dock`（没有 Dock 容器时安静跳过，不新造容器）；按钮带 `data-ib-addon-dock="1"` 与 `data-ib-addon-id`，避开原生项隐藏规则。
- 点击只派发 `ib:addon:action`（带 `source:'dock'`），**不调用插件内部函数**；插件用 `Ibili.on` 订阅。
- `Ibili.ui.dockButton(spec)` 可在运行期追加同类按钮；两者都进 LIFO 清理栈，注销时自动移除，不残留节点。
- 隔离世界可走事件 / postMessage；`ib:addon:action` 与 `ib:addon:ready` 带 `source:'dock'` 供诊断。

**编辑模式（r8）**：生成的按钮 MUST 与原生 Dock 按钮同构且**参与原生布局编辑模式**，不另造编辑器：

| 项 | 契约 |
|---|---|
| 原生形态 | `.ib-mini` + `.ib-mini-label` + 可选 `.ib-mini-key`（`keyHint`）+ `role="button"` / `tabindex` / `title` / `aria-label`；图标由 §7 宿主生成 |
| 编辑器识别 | 宿主打 `data-layout-edit-target="dock-addon-<safeId>-<key>"` 与 `data-layout-settings-menu="IbAddons"` / `-page="dock"` / `-title-key`；原生 `.layout-edit-helper` 因此生成 proxy / 绿框 |
| 点击跳转 | 编辑模式点 proxy 由 `ibEditResolve` 的 `dock-addon-` 分支映射到 **「扩展功能 › 该插件二级」**；`Ibili.settings.go()` 可主动跳同一处 |
| 编辑态稳定 | 跨页重放的一次性补挂在**编辑态期间跳过**（`.layout-edit-helper` / `.layout-edit-target-proxy` 存在即视为编辑态），不反复搬节点、不破坏绿框 bbox；退出编辑态后下一次自然导航生效 |
| 顺序与隐藏 | `spec.order`（0–999）/ `spec.hidden`；宿主持久化到 `ib.addon.dock.<safeId>.<key>` = `{hidden, order}`，`Ibili.ui.dockConfig(key)` 读、`dockConfig(key, patch)` 写；`hidden` 不挂按钮，order 只排插件按钮之间 |
| 查重 | 按 `data-ib-addon-id` + `data-ib-addon-key` 双属性查重，多按钮插件不会互相吞掉；单插件上限 4，超出派发 `dock-limit` 而不静默 |
| 标签 | `label` 走 `i18n` 的 `dock:<key>` 键，缺失回落原值 |
| **写入即时同步（r9）** | `ui.dockConfig(key, patch)` 写完持久配置后 MUST **即时**挂/摘对应 `.ib-mini`：`hidden:true` 摘除并回退 `dockCount`，`hidden:false` 从已注册 manifest（或运行期 `dockButton` 登记的 spec）复用 `ibAddonDockAdd` 挂回；幂等，重复写不双挂、不触发 `dock-limit`。写入先**回读确证**（`sset` 会吞配额异常），确证失败不同步并返回 `{}`。同步只由插件主动写配置触发；编辑态稳定与 §12.6 一次性补挂保持原语义 |

---

## 9 事件契约

### 9.1 通道分工（避免重复投递）

| 方向 | 同 world（用户脚本 / 本机 `.js`） | 隔离世界（扩展内容脚本） |
|---|---|---|
| 插件 → 宿主 | `window.dispatchEvent(new CustomEvent('ib:addon:register',{detail: manifest}))` | `window.postMessage({__ibAddon:1, type:'ib:addon:register', manifest}, location.origin)` |
| 宿主 → 插件 | 监听 `ib:addon:*` CustomEvent（或 `Ibili.on`） | 监听 `window` 的 `message`，取 `event.data.__ibAddon===1` |

**插件 MUST 二选一监听，不得同时监听 CustomEvent 与 postMessage 的同类事件**（否则同一事件收两次）。宿主对跨世界消息做 `event.source===window`、`event.origin===location.origin`、`__ibAddon===1` 三重校验后转成同 world CustomEvent；校验不通过直接丢弃。

### 9.2 事件表

| 事件 | 方向 | `detail` |
|---|---|---|
| `ib:addon:register` | 插件→宿主 | manifest 本身 |
| `ib:addon:unregister` | 插件→宿主 | `{ id }` |
| `ib:addon:ready` | 宿主→插件 | `{ standard:1, id }`（Dock 贡献点可带 `key`, `source:'dock'`） |
| `ib:addon:change` | 宿主→插件 | `{ standard:1, id, key, value, type }` |
| `ib:addon:action` | 宿主→插件 | `{ standard:1, id, key }`（Dock 可带 `source:'dock'`） |
| `ib:addon:set` | 双向 | `{ standard:1, id, key, value, type }`，允许宿主或第三方代写控件值 |
| `ib:addon:unload` | 宿主→插件 | `{ standard:1, id, reason }` |
| `ib:addon:error` | 宿主→插件 | `{ standard:1, id?, reason }` |

所有 `detail` MUST 为可结构化克隆的纯数据；MUST NOT 传函数、DOM 节点、Promise。

---

## 10 `Ibili` 上下文对象（宿主提供的唯一 API）

`Object.freeze` 后注入；插件 MUST NOT 改写 `Ibili` 或 `window.IBILI_ADDONS`。

| 成员 | 说明 |
|---|---|
| `standard` | `1` |
| `version` | 宿主脚本版本（只读字符串，不承诺格式） |
| `register(manifest)` | 声明式注册，返回 `{ok, id}` 或 `{ok:false, error}` |
| `unregister(id)` | 注销并清理 |
| `list()` | 已注册 id 数组（只读） |
| `on(type, fn)` | 监听 `ib:addon:*` CustomEvent，返回取消函数 |
| `emit(type, detail)` | 派发标准事件（仅 `ib:addon:` 前缀） |
| `set(id, key, value)` | 代写控件值并派发 `ib:addon:set` |
| `cleanup(fn)` | 注册 LIFO 清理回调 |
| `ui.injectStyle(id, css)` | 注入带作用域校验的 `<style>`；卸载时自动移除 |
| `ui.toast(text)` | 宿主统一提示（不承诺跨版本稳定） |
| `ui.icon(name)` / `ui.icon(name,'repo')` | 内联 SVG 字符串 / `Promise<string>` |
| `ui.iconEl(name, src)` | 宿主创建的 `<span data-ib-addon-icon>` |
| `store` | 冻结对象：`get(key, fallback)` / `set(key, value, ttlMs?)` / `remove(key)` / `keys()` / `clear()`；见 §12.7 |
| `util` | 冻结纯函数组：`debounce` / `throttle` / `clamp` / `escape` / `lang()` / `t(key, fallback)`（读当前 manifest 的 i18n）；宿主不自动调度 |
| `settings.open()` / `settings.go(top, l2)` | 转发宿主设置面板打开 / 跳到指定二级（默认本插件二级） |
| `diag()` | 只读快照：`standard` / `version` / `list` / `keep` / `index` / `icons` / `dockMax` / `storeMax` / `storeBytes` / `layoutEditing` |
| `ui.asset(name)` / `ui.icons` | 白名单仓库资源 URL / 18 个语义键数组 |
| `ui.dockConfig(key, patch?)` | 读 / 写 §8 的 `{hidden, order}`；带 `patch` 时**写入即时同步 Dock 节点**（r9，见 §8 / §12.7），读路径不变 |
| `ui.dockButton(spec)` | 运行期追加 §8 的 Dock 按钮 |

同 world 的全局入口 `window.IBILI_ADDONS`（冻结）：`standard` / `register` / `unregister` / `list` / `emit` / `set` / `icons`（18 键数组）/ `icon(name)` / `asset(name)` / `diag()`。

---

## 11 生命周期、值持久化与清理

顺序固定：

1. 注册 → 校验 → 在「扩展功能」下创建**一个**二级菜单（名称 = `name`，内容由宿主按 `controls` 渲染）。
2. 注册成功派发 `ib:addon:ready`；同 id 重复注册视作**更新**（先注销旧的再注册新的）。
3. **控件值持久化**：键 `ibx.addon.<safeId>.<key>`，注册时 `getVal` 恢复、变更时 `setVal` 落盘；注销只清运行时态、**保留偏好值**，下次载入同一脚本按原生设置习惯恢复。变更同时派发 `ib:addon:change` / `set`，插件订阅即生效。插件 MUST NOT 另建一套控件值存储。
4. 控件交互派发 `ib:addon:change` / `action`；插件据此执行自身逻辑。插件自己的缓存 / 临时数据一律走 `Ibili.store`（§12.7），不得自造 `GM_*` / `localStorage` 键。
5. 注销 / 卸载 / 重载：宿主按 **LIFO** 执行 `Ibili.cleanup` 回调、移除 `ib-addon-css-<safeId>` 样式、移除二级菜单与 Dock 按钮，最后派发 `ib:addon:unload`。
6. 插件 SHOULD 用 `Ibili.on('ib:addon:unload', fn)` 或 `Ibili.cleanup(fn)` 撤销定时器、监听器与自建 DOM；不撤销的常驻副作用不在宿主保证范围内。

---

## 12 共存契约、安全边界与已知边界

### 12.1 共存契约（解决「一开我们的脚本，别的 UI 就不显示」）

| 现象机理 | 硬约束 |
|---|---|
| 设置页原生 8 个菜单项被宿主加 `ib-tree-native-hidden` 整体隐藏 | 第三方 UI MUST NOT 挂进原生菜单 `<li>`；一律由宿主渲染进 `data-ib-addon-host` 容器 |
| 宿主设置页用 `.ib-host` 并清理多余 `.ib-host` | 第三方 MUST NOT 自建 `.ib-host`、MUST NOT 挂到 `#ib-root` / `.settings-content > main` |
| 宿主全局 i18n 遍历主文档与 shadow DOM 四层 | 遍历 `skip` 已含 `.ib-host`，插件容器位于宿主面板内天然排除；`data-ib-addon-host` 标记供诊断；插件文本自行本地化（`i18n`） |
| 宿主样式含大量 `!important` 与 `:root` 变量 | 第三方 CSS 选择器 MUST 以 `[data-ib-addon-<safeId>]` 或宿主给定作用域开头；MUST NOT 用裸全局类、`:root`、`*`、`html`、`body` 选择器；MUST NOT 用 `!important` 覆盖宿主 |
| 宿主键盘守卫会吞自身快捷键表内的按键 | 第三方 MUST NOT 在 `window` 捕获阶段 `stopImmediatePropagation` / `stopPropagation`；快捷键自行避开宿主键位表 |
| 多个脚本抢同一 DOM 根 / z-index | DOM 属性一律 `data-ib-addon-` 前缀；宿主分配层叠段位，插件不设 `z-index > 100` |
| Vue 重建 DOM 时移除未知节点 | 接入口只走事件 + manifest，不依赖任何宿主内部变量或 DOM 结构 |

宿主侧保证：插件容器位于宿主自己的设置面板内，随宿主生命周期重绘；重建菜单时不动 `data-ib-addon-host` 容器内容以外节点；隐藏原生菜单项时跳过带 `data-ib-addon-` 的节点；`ibSetConvertCard` 移动真实节点，事件监听完整保留。

### 12.2 本机文件加载 / 安全 / 隐私 / 性能

- 入口：设置 →「扩展功能」→「添加脚本」的文件选择器。
- 宿主 MUST 校验**扩展名**与 **4 MB** 上限；MIME 只作诊断提示（§12.5），仅当系统给出的类型明显是图片 / 音视频 / 字体 / 压缩包 / 文档 / HTML 时才快速拒绝并带出具体值。超限 / 明显非文本拒绝并给出可读提示。读取用 `FileReader.readAsText`，执行用 `new Function('Ibili', '"use strict";' + code)(Ibili)`，只注入 §10 上下文。
- 文件只在本机读取、只在本会话生效；宿主 MUST NOT 上传、持久化或联网获取该代码。刷新页面后须重新选择文件；**偏好值本身跨刷新保留**（§11）。
- 一个文件一个 id；重复选择同 id 按「更新」处理。载入即注册：文件代码 SHOULD 在顶层调用一次 `Ibili.register(manifest)`。
- 不收集、不上传、不持久化插件代码；设置只存本机的总口径见 `docs/privacy.md`。插件自身若沿用原业务网络请求，MUST NOT 借宿主名义上传插件代码或用户数据。
- 控件渲染复用宿主组件，无新增全局量、常驻轮询、观察者；`slider` 的 `input` 只更新回显、`change` 才发事件。宿主 MUST 对注册 / 控件 / 文件设上限（32 控件 / **4 MB** / 单插件 1 个二级菜单）。
- 若宿主不支持某 `standard` 版本，MUST 静默忽略并派发 `ib:addon:error`，不得破坏页面。


### 12.4 宿主交互反馈契约（r5 · 「选了没反应」的修正）

宿主 MUST 在以下每一步给出**用户可见**的反馈，不得静默完成：

| 步骤 | 宿主 MUST | 用户看到 |
|---|---|---|
| 选中本机 `.js` | 先进入**待确认态**，不执行代码 | 「确认载入」条：文件名、大小、风险说明、「确定载入」/「取消」两个按钮 |
| 点「取消」 | 丢弃待确认文件、清空状态，**不执行任何代码** | 「已取消载入，未执行任何代码」提示 |
| 点「确定载入」 | 才读文件并受控执行 | 「已载入 <文件名> · 已生成二级菜单」提示 |
| 校验 / 执行失败 | 不吞错误 | 「仅支持 .js 文件」/「文件超过 4 MB」/「文件类型不符：具体 MIME（仅接受 .js 文本文件）」/「执行失败，文件未生效」；MIME 兼容放行时在状态与确认条写出系统给的类型（§12.5） |
| 跨页保留开关 | 确认条 MUST 提供「跨页面保留（推荐）」开关，默认开；关 = 仅本次会话，状态/toast 写出「仅本次会话」/「已跨页保留」/具体失败原因 |
| 换页 / 刷新 | 宿主在 `DOMContentLoaded` 后一次性重放已保留插件、失败隔离并写出「已恢复 N 个扩展（本机）」/「恢复失败：…」；卸载后不再恢复 |
| 注册成功 | 若设置面板正停在「扩展功能」，**主动跳转**到新插件二级（`ibSetGo('ext', nId)`） | 立刻看到宿主生成的控件，不必自己去找 |
| 卸载 | 跳回「添加脚本」，LIFO 清理 Dock 按钮 / 二级菜单 / 样式 | 不会停在已删除的页面上 |

- 反馈条 MUST 用 `data-ib-addon-toast` 挂在 `#ib-settings-root` 内，显示**传入的文本**；
  `Ibili.ui.toast(text)` MUST NOT 被替换成固定「已保存」文案。
- 面板内状态行、已载入列表、确认条 MUST 用 `.ib-panel-row` 渲染：`ibSetConvertCard` 只搬
  `.ib-panel-row` 与首个 `.ib-tip`，纯 `.ib-tip` 状态行会被丢弃、用户看不见。
- Dock 贡献点 MUST 优先在 `ibRoot()`（`#ib` 的 shadowRoot）里找 `.ib-dock` / `[data-ib-dock]`，
  再回退主文档；宿主自己的 Dock 就在 shadowRoot 内，只查 `document` 会让 `manifest.dock` 全部静默失效。
- 插件侧无需为上述反馈写任何代码；这些是宿主责任。

### 12.5 MIME 只作提示（r6 · iPadOS「文件类型不符」的修正）

`Blob.type` 是浏览器按扩展名**假设**的字符串：浏览器不读字节流、不常见扩展名返回空字符串、客户端配置（注册表 / UTI）会给出意外值，MDN 明确「开发者不应该仅依赖此属性作为验证方案」。移动端 Safari 与桌面 Chrome 的取值口径也不一致。iPadOS 从「文件」App 选择 `.js`，系统常给 `application/octet-stream`、空串或 `text/x-javascript`。

宿主 MUST 按以下三类处理，且 `ibAddonAsk` 与 `ibAddonLoadFile` MUST 共用**同一个判定函数**（不得双轨）：

| 类别 | 处理 |
|---|---|
| 空 / `text/javascript` / `application/javascript` / `text/plain` / `application/octet-stream` / `text/x-javascript` / `application/x-javascript` 及其它未列入下一行的类型 | **放行**进入待确认态；状态与确认条写出「系统类型：xxx（已按 .js 兼容放行）」 |
| `image/*` / `video/*` / `audio/*` / `font/*` / `application/pdf` / `application/zip` / `application/x-*` 压缩包 / `application/vnd.*` / `application/ms*` / `text/html` / `text/css` / `text/csv` | 快速拒绝，提示必须带具体值：「文件类型不符：xxx（仅接受 .js 文本文件）」 |
| 后缀不是 `.js` | 「仅支持 .js 文件」（先于 MIME 判定） |

- 真判据是 **`.js` 后缀 + `FileReader.readAsText` + `new Function` 语法校验**：非文本文件内容会在执行阶段失败并提示「执行失败，文件未生效」，不靠 MIME 猜。
- `accept` 只影响文件选择器显示，**MUST NOT** 当作验证或限制依据；为兼容 iPadOS，`.js` 必须写在首位。
- 插件侧无需为 MIME 写任何代码；这是宿主责任。

### 12.6 跨页保留与重放契约（r7 · 「换个页面就没了」的修正）

`ibAddons` 是内存 Map，`File` 对象与执行上下文都不跨文档导航；`@run-at document-start` 每次注入都重新执行宿主。旧版只把控件偏好 `ibx.addon.*` 落盘、没把**代码文本**落盘，所以换页后 `list()` 为空、二级只剩「添加脚本」。

宿主 MUST 按以下处理，插件侧**无需写任何代码**：

| 项 | 契约 |
|---|---|
| 存储 | 代码文本只存**本机**：优先 `GM_setValue`（按脚本隔离、跨刷新与浏览器会话持久），无 GM 时退 `localStorage`；**不上传**、不进 `ibx.cfg` 单文件、不写 CDN |
| 键 | 代码 `ib.addon.code.<safeId>`，清单 `ib.addon.index`（数组），保留开关 `ib.addon.keep`（默认 `true`） |
| 上界 | 最多 8 个、代码合计 8 MB；超限明确拒绝「保留数量已满 / 保留容量已满，请先卸载」，不静默丢弃 |
| 写入确证 | `sset` 会吞 `QuotaExceededError`，写入后 **MUST 回读**；不一致则删除并提示「本机存储不足，仅本次有效」，不假装记住 |
| 重放 | `DOMContentLoaded` 后**一次性重放**（错峰约 1200ms）读清单逐个 `new Function('Ibili', …)(Ibili)`；**一次性、无常驻轮询 / 观察者**；期间抑制重复菜单刷新与主动跳转，末尾统一刷新一次 |
| 失败隔离 | 单个插件无代码 / 未注册 / 执行失败只记该 id，派发 `ib:addon:error`（`reason:'restore'`），其余照常；状态行写出「恢复失败：…」 |
| Dock | 宿主 Dock 可能晚于重放挂载：重放后约 1600ms **一次性补挂** `manifest.dock`，按 `data-ib-addon-id` 查重；仍无容器则如实登记，不造常驻重试 |
| 卸载 | 删除代码键与清单项，**保留** `ibx.addon.*` 偏好（下次载入按原生设置恢复）；卸载后换页/刷新不再自动执行 |
| 关闭保留 | 开关关 = 仅本次会话（旧行为）；状态与 toast 必须写出，不静默 |

真判据仍是 `.js` 后缀 + `readAsText` + `new Function`；持久化只改变**何时再次执行**，不改变接入契约。GM 存储跨 origin 由用户脚本容器按脚本隔离提供；`localStorage` 每源 5 MiB，大代码不应依赖它。

### 12.7 预设与开发者便利层（r8 · 「能预设好就预设好」）

目标：第三方只声明，宿主把重复样板全部预写好；**不新增全局量形态、观察者、常驻定时器、配置键族**。

| 能力 | 开发者写法 | 宿主行为 |
|---|---|---|
| 预设控件 | `presets: ["enabled","confirm","interval","debug","openSettings"]`（≤6 项） | 展开成标准 §6 控件拼在 `controls` 前，key 去重，总数仍 ≤32；可用名只有这 5 个，其它忽略 |
| 搜索别名 | `keywords: ["动态清理","批量取关"]`（≤8 条 / ≤24 字） | 作为 `IB_MENU_TREE` 节点的 `alias` 进入 `iaBuildSearchIndex`，与插件名 / 描述 / 控件行一起可被设置搜索命中，命中跳「扩展功能 › 该插件二级」 |
| 行索引失效 | 无需写 | `iaBuildRowIndex` 的缓存签名含 `IBILI_ADDONS.list()`；注册 / 注销 / 跨页重放后自动重建，不会「刚载入搜不到 / 卸载后还命中」 |
| 缓存 / TTL | `Ibili.store.set(k, v, ttlMs)` / `get(k, fallback)` | 键 `ib.addon.data.<safeId>.<key>`；GM 优先、无 GM 退 localStorage；纯 JSON 值；TTL 过期自动删；上界 64 键 / 256 KiB / 单值 64 KiB；写入后回读确证，越界返回 `store-*` 字符串不抛异常 |
| 图标缓存 | `iconSrc:'repo'` | §7 的内存 + 本机文本缓存，零网络命中，形态复验后回退 local |
| 资源白名单 | `Ibili.ui.asset(key)` | 只读 URL 字符串，无请求、无任意 URL |
| 纯函数 | `Ibili.util.debounce/throttle/clamp/escape/lang/t` | 返回的函数由插件自己调用与清理，宿主不调度；`t` 读当前 manifest 的 i18n 并回落 |
| 设置跳转 | `Ibili.settings.open()` / `go()` | 转发宿主真源 `ibSetGo` / `__IB_OPEN_SETTINGS__`，不复制一份导航逻辑 |
| **Dock 页面条件（r9）** | `Ibili.ui.dockConfig('key', {hidden: want})` 幂等无条件写 | 宿主写完**即时挂/摘** `.ib-mini`，插件据此表达「只在某个页面出现 Dock 按钮」；无需插件自己查 DOM、无需轮询 / 观察者；dockCount 可回退，反复切换不触发 dock-limit；运行期 `ui.dockButton` 追加的按钮同样闭环 |
| 自检 | `Ibili.diag()` / `IBILI_ADDONS.diag()` | 只读快照，AI 改造后可据此验收 |

**时序边界（r9）**：`dockConfig` 的即时同步是**插件主动写配置**的同步路径；§12.6 的 1600ms 一次性补挂仍只服务「跨页重放时宿主 Dock 晚于重放挂载」，两者都幂等、不会双挂。若写入时 Dock 容器尚未挂载，`ibAddonDockAdd` 安静返回 `false`，由插件的一次性补写或下一次自然导航接上，宿主不造常驻重试。编辑态期间宿主自动补挂仍跳过；插件主动写配置不视为「宿主搬节点」。

**设置搜索契约**：插件 `name` / `description`（含 i18n 当前语）、`keywords` 别名、每个控件的 `label` / `description` 行文本都 MUST 可搜索；宿主 MUST 在插件集合变化后让行索引缓存失效。搜索是提交式（Enter / 放大镜），命中后不抢焦点到别处。

### 12.3 已知边界（如实）

- 非行为沙箱：本机 `.js` 拥有页面脚本权限；隔离世界桥只做来源 / 标记校验，不做加密 nonce。
- 插件 `i18n` 只覆盖名称 / 说明 / 标签，不覆盖宿主控件内部固定文案；「扩展功能」一级文案只入中英字典，其余 9 语回退英文。
- 设置页未打开时注册仍生效（菜单在下次打开时渲染）；本版 `ibSetRender(w,true)` 即时刷新已覆盖常见情形。
- 插件二级菜单与控件运行时态只在本次会话有效，脚本需重新载入；偏好值跨刷新保留。
- `iconSrc:'repo'` 需一次仓库请求（走页面 origin 缓存），不规范 SVG 静默回退 `local`。
- 不提供插件间互相调用、插件排序、权限申请、异步握手。

---

## 13 改造模板与能力映射（AI 直接复制）

### 13.1 唯一标准模板（同 world / 本机 `.js`）

```js
/* 适配版：<原插件名> → Ibili Addon · standard: 1
 * 原能力 → 标准能力：见文件头映射说明（§14 自检用）
 */
(function () {
  'use strict';

  var ID = 'com.example.myaddon';          // 改成反域名唯一 id

  Ibili.register({
    standard: 1,
    id: ID,
    name: '我的插件',                       // 二级菜单名称
    version: '1.0.0',                      // SemVer 2.0.0
    description: '一句话说明',
    icon: 'puzzle',                        // §7 语义键
    controls: [
      { type: 'label',  key: 'hint',  text: '以下是宿主生成的控件' },
      { type: 'switch', key: 'enabled', label: '启用', default: true },
      { type: 'slider', key: 'opacity', label: '透明度',
        min: 0, max: 100, step: 5, default: 80 },
      { type: 'text',   key: 'prefix', label: '前缀', placeholder: '可留空' },
      { type: 'button', key: 'run',   label: '立即执行', icon: 'play' }
    ]
    // dock: [{ key: 'quick', label: '快捷', icon: 'play', iconSrc: 'local' }]  // 可选，§8
  });

  // 值变化：宿主已自动持久化到 ibx.addon.<safeId>.<key>，这里只执行业务
  Ibili.on('ib:addon:change', function (e) {
    var d = e.detail; if (!d || d.id !== ID) return;
    if (d.key === 'enabled')  { /* 布尔 d.value */ }
    if (d.key === 'opacity')  { /* 数字 d.value */ }
    if (d.key === 'prefix')   { /* 字符串 d.value */ }
  });

  // 按钮点击（含 Dock 按钮，带 source:'dock'）
  Ibili.on('ib:addon:action', function (e) {
    var d = e.detail; if (!d || d.id !== ID) return;
    if (d.key === 'run') { /* 原插件主逻辑搬到这里 */ }
  });

  // 可选：作用域受限的样式；卸载自动移除
  // Ibili.ui.injectStyle(ID, '[data-ib-addon-myaddon] .x { color: red }');

  // LIFO 清理：定时器、监听器、自建节点
  var timer = setInterval(function () { /* ... */ }, 1000);
  Ibili.cleanup(function () { clearInterval(timer); });
})();
```

**隔离世界（扩展内容脚本）**改用 postMessage 桥，其余 manifest 完全一致：

```js
window.postMessage({ __ibAddon:1, type:'ib:addon:register', manifest:{
  standard:1, id:'com.example.ext', name:'扩展示例', version:'1.0.0',
  controls:[{ type:'switch', key:'on', label:'开关', default:false }]
}}, location.origin);
window.addEventListener('message', function (e) {
  if (e.source !== window || e.origin !== location.origin) return;
  var d = e.data; if (!d || d.__ibAddon !== 1 || d.type !== 'ib:addon:change') return;
  if (d.detail.id === 'com.example.ext') { /* d.detail.value */ }
});
```

完整可加载示例：`docs/examples/hello-addon.js`。

### 13.2 能力映射表（原插件 → 适配版）

| 原插件写法 | MUST 改成 | 说明 |
|---|---|---|
| `GM_registerMenuCommand` | `controls` 的 `button` + `Ibili.on('ib:addon:action')` | 菜单由宿主生成 |
| 自建设置面板 / `<input>` / `<div>` | `controls` 声明（§6） | MUST NOT 手写设置 UI |
| `GM_getValue` / `GM_setValue` 存偏好 | 删掉，控件值自动走 `ibx.addon.*`（§11） | 只保留业务侧读取事件 `detail.value` |
| `GM_addStyle` | `Ibili.ui.injectStyle`（选择器须带 `data-ib-addon-` 作用域） | 越过作用域会被拒 |
| `GM_notification` / 自建 toast | `Ibili.ui.toast(text)` | 宿主统一提示 |
| 自建 Dock / 悬浮按钮 | `manifest.dock` 或 `Ibili.ui.dockButton`（§8） | 别自己 append |
| `setInterval` / `addEventListener` / 自建节点 | 注册进 `Ibili.cleanup(fn)` | 卸载 LIFO 撤销 |
| `GM_xmlhttpRequest` / `fetch` 业务请求 | 沿用原逻辑，但只放事件回调里；不上传代码与用户数据 | 遵守 `docs/privacy.md` |
| `unsafeWindow` / 宿主内部变量 | 删除，停止改造 | 不在适用范围内（§2） |
| 外部图标库 / CDN / `import` | §7 语义键 | 单文件、零外部依赖 |

---

## 14 唯一验收清单与演进同步面

**插件侧（AI 输出前自检，逐条 MUST）**

- [ ] `standard` / `id` / `name` / `version` / `controls` 齐；id 合规唯一；`version` 是 SemVer 2.0.0
- [ ] 控件 `key` 唯一；`slider` 有 `min<max` 且 `step>0`；只用 §6 五种 `type`
- [ ] 未手写设置界面 HTML/CSS，未 `appendChild` 到设置窗口或 Dock
- [ ] 未用裸全局 CSS / `!important` / `:root` / `*` / `html` / `body` 选择器
- [ ] 只监听一个通道（CustomEvent 或 postMessage），未双监听
- [ ] 定时器 / 监听器 / 自建节点都有 `Ibili.cleanup`
- [ ] 单文件 ≤ **4 MB**、无外部依赖、无 CDN、无 `GM_*` / `unsafeWindow`
- [ ] 文件头注释列出「原能力 → 标准能力」映射
- [ ] 图标用 §7 语义键；`dock` 若存在符合 §8

**宿主侧（护栏 `scripts/validate-repo.py`）**

- [ ] 待确认态与「确定载入」/「取消」存在；取消不执行代码；失败有可读提示
- [ ] `Ibili.ui.toast` 显示传入文本（`ibAddonToast`）；注册成功主动跳到新二级；卸载跳回 `a_load`
- [ ] Dock 贡献点优先在 shadowRoot 内查找 `.ib-dock`，`manifest.dock` 能生成 `.ib-mini`
- [ ] 状态行 / 已载入列表用 `.ib-panel-row`，不被 `ibSetConvertCard` 丢弃

- [ ] `docs/addon-standard.md` 与示例存在；`window.IBILI_ADDONS` / `ib:addon:` 事件族 / 5 种控件渲染器 / 「扩展功能」一级 / 「添加脚本」文件选择器在产物中可检出
- [ ] `IB_SETTINGS_TOPS` 含 `ext`，`IB_SETTINGS_SVG.ext` 与 `IB_TEXT_SETTINGS.ibSet_ext` 存在
- [ ] `ibSetContent` 把 `@addon:__loader__` 卡片转成 `.ibs-row`，文件选择器可点、可选 `.js`
- [ ] 载入脚本后 `ibAddonRefreshMenu` 触发 `ibSetRender(w,true)`，新二级当次出现；`ibSetConvertCard` 保留事件监听
- [ ] 控件值落 `ibx.addon.*`、跨刷新恢复、变更派发事件；注销不误删偏好值
- [ ] `assets/icons/` 18 张 SVG 可解析，与 `assets/manifest.json` 的 `icons` 清单一致；`IBILI_ADDONS.icons` 枚举一致，`icon()` 返回内联 SVG
- [ ] `iconSrc:'repo'` 走仓库路径、失败回退 `local`，不引第三方域
- [ ] `manifest.dock` 与 `Ibili.ui.dockButton` 生成 `.ib-mini` 且带 `data-ib-addon-dock`；注销后 Dock 按钮 / 二级菜单 / 内联样式按 LIFO 全移除
- [ ] 产物不含 `ibAddonEntryPanel` / `ibAddonEnsureEntry`（页面层浮层入口已撤）
- [ ] `ibAddonAsk` 与 `ibAddonLoadFile` 共用同一 MIME 判定；`application/octet-stream`、空串、`text/x-javascript` 等按 `.js` 放行；明显非文本拒绝且带出具体值
- [ ] `presets` / `keywords` / `dock` / `iconSrc` 形态与上界；`reason` 表与 `ibAddonValidate` 逐项对齐
- [ ] Dock 按钮带 `data-layout-edit-target` 与 `data-ib-addon-key`；`ibEditResolve` 的 `dock-addon-` 分支；编辑态补挂跳过；上限 4 派发 `dock-limit`
- [ ] `ib.addon.data.*` 三档上界 + TTL + 回读确证；`ib.addon.iconcache.*` 命中零网络；`ui.asset` 白名单
- [ ] 行索引缓存签名含 `IBILI_ADDONS.list()`；`keywords` 进 `alias`；插件名 / 描述 / 控件行可搜
- [ ] `ui.dockConfig(key, patch)` 写入后即时挂/摘 `.ib-mini`；写入回读确证；幂等；`dockCount` 可回退，反复 5 次不触发 `dock-limit`；运行期 `dockButton` 的 spec 可闭环；`cleanup` 按 id+key 查不累积失效闭包
- [ ] `Ibili.store` / `util` / `settings` / `diag` / `ui.icons` / `ui.dockConfig` 冻结且不新增全局量形态
- [ ] `ib.addon.code.*` / `ib.addon.index` / `ib.addon.keep` 三键；写入后回读确证；上界 8 个 / 8 MB
- [ ] 重放在 `DOMContentLoaded` 后一次性完成；失败隔离；`reason:'restore'`；卸载删代码、保留偏好
- [ ] 文件上限 `4 * 1024 * 1024` 且提示文案为 **4 MB**；不新增全局量以外的机制、不新增观察者 / 常驻定时器；业务 pageerror 0

**演进与同步面**

- `standard` 为主版本；不兼容变更 +1，宿主可同时支持多档。插件 `version` 用 SemVer，与宿主 `X.Y.Z.N` 互不引用。宿主新增控件类型属向下兼容；插件遇到未知字段 / 类型按 §5 / §6 忽略降级。
- 本标准的修订走 `release(policy):` 提交；四分支规范镜像只有 `release-spec.md`，本文是 main 的开发者文档，不进 preview 白名单。
- 修改本文件 MUST 同步：`docs/index.md` 入口、`docs/examples/hello-addon.js`、护栏必需清单、`assets/manifest.json` 的 `icons` 清单与 `extension/assets/resources.json` 镜像（仅当图标集变化时）、以及主脚本内 `IB_ADDON_FILE_MAX` 与提示文案（仅当上限变化时）。
