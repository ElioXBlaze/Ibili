# Ibili 辅助扩展接入标准（Ibili Addon Standard）

**standard: 1（修订 r3）** · 面向第三方用户脚本与浏览器扩展的**声明式接入契约**。
本文是唯一权威落点；项目版本规则见 `docs/versioning.md`，发布与描述规则见 `docs/release-spec.md`，命名白名单见 `docs/naming.md`，资源与缓存口径见 `docs/asset-layer.md` / `docs/privacy.md`。

> 设计取向：像使用公版接口一样接入。凡能沿用互联网公认标准的，不自造协议；凡宿主已预写好的控件，第三方不重复实现 UI。

---

## 0 公版标准拼装表

| 维度 | 采用 | 依据 |
|---|---|---|
| 清单 | 声明式 JSON manifest（必填键 + 版本 + 权限/贡献点思路） | WebExtensions `manifest.json`（`manifest_version`/`name`/`version` 为唯一必填）、VS Code `contributes` |
| 控件 | 声明式 schema，宿主渲染 | JSON Schema 的类型/约束关键字；`x-ui` widget 契约；声明式设置 schema 的通行做法 |
| 通信 | `CustomEvent` + `window.postMessage`（跨隔离世界桥） | DOM 标准、MDN `Window.postMessage`、Chrome 内容脚本与网页通信约定 |
| 隔离 | `data-*` 命名空间、宿主容器内渲染、CSS 作用域 | Web Components / Shadow DOM 的封装思想、`!important` 最佳实践 |
| 版本 | **SemVer 2.0.0**（仅用于插件自身版本） | semver.org；与项目自定义 `X.Y.Z.N` 版本规则**互不混用** |
| 文件 | `FileReader.readAsText` + `accept=".js"` + 受控执行 | File API / MDN |
| 命令 | 菜单项 id / 名称 / 回调 的对照模型 | `GM_registerMenuCommand` / `GM_unregisterMenuCommand` |
| 生命周期 | 卸载时 LIFO 清理栈、自动撤销注入样式 | 插件系统通用 cleanup protocol |
| 关键词 | MUST / MUST NOT / SHOULD / MAY | RFC 2119（与 SemVer 规范同款） |

---

## 1 适用范围与不适用范围

- **适用**：想让自身功能出现在 Ibili 设置里的用户脚本、浏览器扩展内容脚本、用户从本机选择的 `.js` 文件。
- **不适用**：需要独立窗口/标签页、后台常驻服务、跨设备同步、访问 Ibili 内部私有变量、修改 Ibili 自身设置的插件。
- 本标准是**接入契约**，不是沙箱安全边界。宿主只做形态校验与命名空间隔离，不做权限沙箱；加载本机 `.js` 文件等同于运行该文件的代码，用户须自行确认来源。

## 2 术语与命名空间

| 项 | 值 |
|---|---|
| 标准版本 | `standard: 1`（整数，非 SemVer；不兼容变更时 +1） |
| 事件前缀 | `ib:addon:` |
| DOM 属性前缀 | `data-ib-addon-` |
| 宿主容器标记 | `data-ib-addon-host="1"` |
| CSS 样式表 id | `ib-addon-css-<safeId>` |
| 全局入口（同 world） | `window.IBILI_ADDONS` |
| 文件执行入口 | `new Function('Ibili', code)`，注入 `Ibili` 上下文对象 |

**id 规则**：`^[a-z0-9][a-z0-9._-]{2,63}$`，推荐反域名（如 `com.example.darkcard`）；MUST 全局唯一，MUST NOT 使用 `ib` / `ibili` / `__loader__` 开头或保留字。二级菜单节点 id 为 `addon_` + id 中的非 `[a-z0-9_-]` 替换为 `_`。

## 3 Manifest（声明式清单）

一个普通 JSON 对象；宿主只读取以下字段，未知字段 MUST 被忽略（向前兼容）。

| 字段 | 必填 | 类型 | 约束 |
|---|---|---|---|
| `standard` | ✔ | integer | MUST 为 `1`；其它值拒绝注册 |
| `id` | ✔ | string | 见 §2 id 规则 |
| `name` | ✔ | string | 1–40 字符；作为二级菜单名称 |
| `version` | ✔ | string | MUST 符合 SemVer 2.0.0 `X.Y.Z`，MUST NOT 补零 |
| `controls` | ✔ | array | 1–32 项，见 §4 |
| `description` | ✖ | string | ≤160 字符，显示在二级菜单卡片 |
| `author` | ✖ | string | ≤60 字符 |
| `homepage` | ✖ | string | 须为 `https:` URL |
| `i18n` | ✖ | object | `{ "zh-CN": {...}, "en": {...} }`，键为 11 语 locale；值可覆盖 `name` / `description` 与控件 `label` / `text` / `placeholder`，宿主按当前语言取，缺失回落原值 |

**校验失败**：宿主 MUST 拒绝注册、不创建菜单、派发 `ib:addon:error`（detail 含 `id` / `reason`），且不得抛异常影响页面。

## 4 控件 schema（宿主预写，第三方只声明）

`controls[]` 每项公共字段：`type`（必填）、`key`（除 `label` 外必填，`^[a-zA-Z0-9_-]{1,40}$`，同一插件内唯一）、`label`、`description`。
宿主用与自身设置页同一套组件样式（`.ib-panel-card` / `.ib-panel-row` / `.ib-panel-input` / `.ib-panel-btn`）渲染；**第三方 MUST NOT 手写设置界面 HTML/CSS**。

| `type` | 值类型 | 专属字段 | 交互 → 事件 |
|---|---|---|---|
| `button` | — | `label`（按钮文字） | 点击 → `ib:addon:action` |
| `switch` | boolean | `default` (boolean) | 切换 → `ib:addon:change`（`value` 为 boolean） |
| `slider` | number | `min`,`max`,`step`,`default` (number) | `input` 只更新数字回显；`change` 才派发 → `ib:addon:change` |
| `text` | string | `placeholder`,`default` (string),`maxlength` | 回车或失焦提交 → `ib:addon:change` |
| `label` | — | `text` | 只读说明文本，无事件 |

约束与降级：
- `slider` MUST 有 `min < max` 且 `step > 0`；`default` 钳制到 `[min,max]` 且按 `step` 对齐。
- 未知 `type` MUST 被**忽略该项**并记入 `ib:addon:error`，不得使整个 manifest 失效（降级而非失败）。
- 所有文本按纯文本渲染（`textContent`），MUST NOT 解析为 HTML。
- 控件初始值来自 `default`；宿主在会话内保存值（不跨刷新持久化，除非插件自行持久化）。

## 5 事件契约

### 5.1 通道分工（避免重复投递）

| 方向 | 同 world（用户脚本 / 本机 `.js`） | 隔离世界（扩展内容脚本） |
|---|---|---|
| 插件 → 宿主 | `window.dispatchEvent(new CustomEvent('ib:addon:register',{detail: manifest}))` | `window.postMessage({__ibAddon:1, type:'ib:addon:register', manifest}, location.origin)` |
| 宿主 → 插件 | 监听 `ib:addon:*` CustomEvent | 监听 `window` 的 `message`，取 `event.data.__ibAddon===1` |

**插件 MUST 二选一监听，不得同时监听 CustomEvent 与 postMessage 的同类事件**（否则同一事件收两次）。宿主对跨世界消息做 `event.source===window`、`event.origin===location.origin`、`__ibAddon===1` 三重校验后，转成同 world 的 CustomEvent；校验不通过直接丢弃。

### 5.2 事件表

| 事件 | 方向 | `detail` |
|---|---|---|
| `ib:addon:register` | 插件→宿主 | manifest 本身 |
| `ib:addon:unregister` | 插件→宿主 | `{ id }` |
| `ib:addon:ready` | 宿主→插件 | `{ standard:1, id }` |
| `ib:addon:change` | 宿主→插件 | `{ standard:1, id, key, value, type }` |
| `ib:addon:action` | 宿主→插件 | `{ standard:1, id, key }` |
| `ib:addon:set` | 双向 | `{ standard:1, id, key, value, type }`，允许宿主或第三方代写控件值 |
| `ib:addon:unload` | 宿主→插件 | `{ standard:1, id, reason }` |
| `ib:addon:error` | 宿主→插件 | `{ standard:1, id?, reason }` |

所有 `detail` MUST 为可结构化克隆的纯数据（postMessage 走结构化克隆）；MUST NOT 传函数、DOM 节点、Promise。

## 6 生命周期与清理

1. 注册 → 校验 → 在「辅助功能」一级菜单下创建**一个**二级菜单（名称 = `name`，内容区由宿主按 `controls` 渲染）。
2. 注册成功派发 `ib:addon:ready`；同 id 重复注册视作**更新**（先注销旧的再注册新的）。
3. 控件交互派发 `ib:addon:change` / `action`；插件据此执行自身逻辑。
4. 注销/卸载/重载：宿主按 LIFO 执行插件注册的清理回调、移除 `ib-addon-css-<id>` 样式、移除二级菜单，最后派发 `ib:addon:unload`。
5. 插件 SHOULD 用 `Ibili.on('ib:addon:unload', fn)` 或 `Ibili.cleanup(fn)` 撤销定时器、监听器与自建 DOM；不撤销的常驻副作用不在宿主保证范围内。

## 7 共存契约（解决「一开我们的脚本，别的 UI 就不显示」）

已知成因与对应约束：

| 现象机理 | 约束 |
|---|---|
| 设置页原生 8 个菜单项被宿主加 `ib-tree-native-hidden` 整体隐藏 | 第三方 UI MUST NOT 挂进原生菜单 `<li>`；一律由宿主渲染进 `data-ib-addon-host` 容器 |
| 宿主设置页用 `.ib-host` 容器并会清理多余 `.ib-host` | 第三方 MUST NOT 自建 `.ib-host`、MUST NOT 挂到 `#ib-root` / `.settings-content > main` |
| 宿主全局 i18n 遍历主文档与 shadow DOM 四层 | 遍历的 `skip` 选择器已含 `.ib-host`，插件容器位于宿主面板内、天然排除；`data-ib-addon-host` 标记供诊断与后续排除使用；插件文本自行本地化 |
| 宿主样式含大量 `!important` 与 `:root` 变量 | 第三方 CSS 选择器 MUST 以 `[data-ib-addon-<safeId>]` 或宿主给定作用域开头；MUST NOT 用裸全局类、`:root`、`*`、`html`、`body` 选择器；MUST NOT 用 `!important` 覆盖宿主 |
| 宿主键盘守卫会吞自身快捷键表内的按键 | 第三方 MUST NOT 在 `window` 捕获阶段 `stopImmediatePropagation` / `stopPropagation`；快捷键自行避开宿主键位表 |
| 多个脚本抢同一 DOM 根 / z-index | DOM 属性一律 `data-ib-addon-` 前缀；宿主为插件容器分配固定层叠段位，插件不设 `z-index > 100` |
| Vue 重建 DOM 时移除未知节点 | 接入口只走事件 + manifest，不依赖任何宿主内部变量或 DOM 结构 |

宿主侧对应保证：插件容器位于宿主自己的设置面板内，随宿主生命周期重绘；宿主重建菜单时不动 `data-ib-addon-host` 容器的内容以外节点；隐藏原生菜单项时跳过带 `data-ib-addon-` 的节点。

## 8 本机文件加载规范

- 入口：设置 →「辅助功能」→「加载选项」的文件选择器，`accept=".js,text/javascript"`。
- 宿主 MUST 校验扩展名、MIME（`text/javascript` / `application/javascript` / 空）、大小上限 **512 KiB**；超限/类型不符拒绝并给出可读提示。
- 读取用 `FileReader.readAsText`；执行用 `new Function('Ibili', '"use strict";' + code)(Ibili)`，只注入 §9 的上下文对象，**不注入** `GM_*`、`unsafeWindow`、宿主内部变量。
- 载入即注册：文件代码 SHOULD 在顶层调用一次 `Ibili.register(manifest)`；注册成功即在「辅助功能」下新建一个二级菜单。
- 文件只在本机读取、只在本会话生效；宿主 MUST NOT 上传、持久化或联网获取该代码。刷新页面后须重新选择文件。
- 一个文件一个 id；重复选择同 id 文件按 §6「更新」处理。

## 9 `Ibili` 上下文对象（宿主提供的唯一 API）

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
| `ui.injectStyle(id, css)` | 注入带作用域校验的 `<style>`；卸载时自动移除 |
| `ui.toast(text)` | 宿主统一提示（不承诺跨版本稳定） |
| `cleanup(fn)` | 注册 LIFO 清理回调 |

`Object.freeze` 后注入；插件 MUST NOT 尝试改写 `Ibili` 或 `window.IBILI_ADDONS`。

## 10 最小接入示例

**A. 同 world（用户脚本 / 本机 `.js`，一行接入）**

```js
Ibili.register({
  standard: 1,
  id: 'com.example.hello',
  name: '示例辅助',
  version: '1.0.0',
  description: '演示五种预写控件',
  controls: [
    { type:'label',  key:'hint', text:'以下是宿主渲染的控件' },
    { type:'switch', key:'enabled', label:'启用', default:true },
    { type:'slider', key:'opacity', label:'透明度', min:0, max:100, step:5, default:80 },
    { type:'text',   key:'prefix', label:'前缀', placeholder:'可留空' },
    { type:'button', key:'run', label:'立即执行' }
  ]
});
Ibili.on('ib:addon:change', e => { if (e.detail.id==='com.example.hello') console.log(e.detail.key, e.detail.value); });
Ibili.on('ib:addon:action', e => { if (e.detail.key==='run') console.log('clicked'); });
```

完整可加载文件见 `docs/examples/hello-addon.js`。

**B. 隔离世界（扩展内容脚本，用 postMessage 桥）**

```js
window.postMessage({ __ibAddon:1, type:'ib:addon:register', manifest:{
  standard:1, id:'com.example.ext', name:'扩展示例', version:'1.0.0',
  controls:[{ type:'switch', key:'on', label:'开关', default:false }]
}}, location.origin);
window.addEventListener('message', e => {
  if (e.source !== window || e.origin !== location.origin) return;
  const d = e.data; if (!d || d.__ibAddon !== 1 || d.type !== 'ib:addon:change') return;
  if (d.detail.id === 'com.example.ext') console.log(d.detail.value);
});
```

**C. 从文件载入**：把 A 的内容存为 `hello.js`，在「加载选项」选择它；宿主会自动建「示例辅助」二级菜单并渲染控件。

## 11 按钮 / 开关 / 滑块 / 文本如何生成（宿主责任）

1. 宿主读 `controls[]`，按 `type` 分派到预写渲染器；每项生成一行 `.ib-panel-row`（`label` 控件生成一段 `.ib-tip`）。
2. 值存于会话内 `Map<id, {key:value}>`，初值取 `default` 并做钳制。
3. 交互只派发 §5.2 标准事件，不调用插件内部函数（事件解耦，跨 world 可用）。
4. 菜单重绘/语言切换时按同一 manifest 重渲染，值不丢（会话内）。
5. 插件注销时移除其二级菜单、控件与注入样式。

## 12 安全、隐私与性能边界

- 不收集、不上传、不持久化插件代码与控件值；设置只存本机的总口径见 `docs/privacy.md`。
- 插件代码运行权限等同页面脚本；用户 MUST 自行确认文件来源。宿主只做**形态**与**命名空间**校验，不做行为沙箱。
- 控件渲染复用宿主组件与样式，无新增全局量、常驻轮询、观察者或网络请求；`slider` 的 `input` 只更新本地回显、`change` 才发事件，避免高频投递。
- 宿主 MUST 对注册/控件数量设上限（32 控件 / 512 KiB / 单插件 1 个二级菜单），防止异常 manifest 拖慢设置页。
- 若宿主不支持某 `standard` 版本，MUST 静默忽略并派发 `ib:addon:error`，不得破坏页面。

## 13 兼容与演进

- `standard` 为主版本；不兼容变更 +1，宿主可同时支持多档。插件 `version` 用 SemVer，与宿主版本规则互不引用。
- 宿主新增控件类型属向下兼容；插件遇到未知字段/类型按 §3/§4 忽略降级。
- 本标准的修订走 `release(policy):` 提交，并在 `docs/release-spec.md` 的单一真值源约束下管理；四分支规范镜像只有 `release-spec.md`，本文是 main 的开发者文档，不进 preview 白名单。
- 修改本文件 MUST 同步 `docs/index.md` 入口、护栏必需清单与示例文件。

## 14 验收清单

**插件侧**：`standard/id/name/version/controls` 齐；id 合规且唯一；控件 key 唯一；`version` 是 SemVer；未手写设置 UI；未用裸全局 CSS / `!important`；只监听一个通道；卸载有清理。

**宿主侧（护栏）**：`docs/addon-standard.md` 与示例存在；`window.IBILI_ADDONS` / `ib:addon:` 事件族 / 5 种控件渲染器 / 「辅助功能」一级菜单 / 「加载选项」文件选择器在产物中可检出；注册后二级菜单数与 `IB_NAV_L2S` 派生一致；不新增全局量以外的机制、不新增观察者/常驻定时器；业务 pageerror 0。

## 15 已知边界（如实）

- 非行为沙箱：本机 `.js` 拥有页面脚本权限；隔离世界桥只做来源/标记校验，不做加密 nonce。
- 控件值不跨刷新持久化；插件需自行持久化时须走自身存储，且遵守 `docs/privacy.md`。
- 插件 `i18n` 只覆盖名称/说明/标签，不覆盖宿主控件内部固定文案。
- 设置页未打开时注册仍生效（菜单在下次打开时渲染），但不保证即时 UI 反馈。
- 首版不提供插件间互相调用、插件排序、权限申请与异步 `register` 返回值之外的握手。

---

## 15 预置图标语义表（standard: 1 · r2）

图标由项目**预先生成并入库**，线性 SVG（`stroke="currentColor"`、24×24），与设置菜单图标同源风格。
宿主把同一组路径内嵌为 `IB_ADDON_ICONS`；`window.IBILI_ADDONS.icons` 可枚举全部键，
`window.IBILI_ADDONS.icon(name)` 返回内联 SVG。**MUST NOT** 由插件自绘 UI 或引用第三方图标库 / CDN。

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

`assets/manifest.json` 的 `icons` 是这批图标的清单真值；新增图标 MUST 同步该清单、
`extension/assets/resources.json` 镜像、本表与护栏 `check_addon_icons()`。

### 15.1 来源由脚本声明（本地 / 仓库）
- `icon` 字段一律填上表的**语义键**，不填路径、不填 URL、不填 data URI。
- `iconSrc` 可选：`"local"`（默认，宿主内嵌路径生成内联 SVG，零网络、零延迟）或
  `"repo"`（宿主按 `https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/assets/icons/<key>.svg`
  拉取，做形态校验后内联，走页面 origin 缓存）。**是本地的还是从仓库拉取，由脚本调用时声明，宿主负责生成**。
- `repo` 仅接受 `<svg` 开头、无 `<script` / `on*=` / 外部 URL 的文本；失败静默回退 `local`。
- `Ibili.ui.icon(name)` 返回内联 SVG 字符串；`Ibili.ui.icon(name, 'repo')` 返回 `Promise<string>`，
  调用方 SHOULD `await`。`Ibili.ui.iconEl(name, src)` 返回宿主创建的 `<span data-ib-addon-icon>`。

## 16 三层调用链（内置脚本 → 主脚本 → 宿主渲染）

```
插件脚本（本机 .js / 内置脚本）
   └─ 只调用 Ibili 上下文（主脚本提供、冻结）
        └─ 主脚本再调用宿主渲染层：设置面板控件 / 图标 / Dock 按钮
```

- 第一层：脚本通过 `new Function('Ibili', code)` 受控执行，只拿到冻结的 `Ibili`。
- 第二层：`Ibili.register(manifest)`、`Ibili.ui.*`、`Ibili.dockButton(...)`、`Ibili.emit(...)`
  是主脚本暴露的**唯一调用面**；脚本不碰 `document` 结构、不碰宿主内部变量。
- 第三层：宿主按 manifest 生成 UI，控件与 `data-ib-addon-*` 命名空间、`.ib-panel-*` / `.ib-mini` 样式
  都由宿主给，**新生成的和原生的一样**。
- 控件（`button` / `switch` / `slider` / `text` / `label`）、二级菜单、图标、Dock 按钮全部**声明式**：
  脚本只写数据，宿主只画 UI。

## 17 Dock 栏贡献点

`manifest.dock` 是数组，每项：

| 键 | 必填 | 说明 |
|---|---|---|
| `id` / `key` | 是 | 点击时 `ib:addon:action` 的 `key`，同插件内唯一 |
| `label` | 是 | 按钮文案 |
| `icon` | 否 | §15 语义键，默认 `puzzle` |
| `iconSrc` | 否 | `local` / `repo`，见 §15.1 |

- 注册时宿主自动按 `dock` 生成 `.ib-mini` 按钮追加到 `.ib-dock`（没有 Dock 容器时安静跳过，
  不新造容器）；按钮带 `data-ib-addon-dock="1"` 与 `data-ib-addon-id`，避开原生项隐藏规则。
- 点击只派发 `ib:addon:action`（带 `source:'dock'`），**不调用插件内部函数**；插件用 `Ibili.on` 订阅。
- `Ibili.ui.dockButton(spec)` 可在运行期追加同类按钮；两者都进 `Ibili.cleanup` 的 LIFO 栈，
  注销时自动移除，不残留节点。
- 也可走事件 / postMessage：`ib:addon:action` 与 `ib:addon:ready` 带 `source:'dock'` 供诊断。

## 18 扩展功能菜单契约（r3 · 真源修正）

**设置面板由宿主 `ibSetRender` 自绘**（`window.__IB_SETTINGS_INTERNAL__` 恒为真，
`renderUnifiedIA` / `findMenuList` 那条克隆原生 `ul` 的链已不参与真机渲染）。
因此入口必须挂在这条真源链上，r2 把契约写在 `IB_MENU_TREE` 一级、`ibAddonEnsureTop` 兜底
是**错的**，真机上不会显示。现行链路：

```
IB_SETTINGS_TOPS（一级岛固定顺序，含 ext）
  → ibSetL2 / ibSetFindL2 取 IB_MENU_TREE 的 ext.l2
  → ibSetContent 按 node.blocks 调 cardsOf('@addon:<id>', 0)
  → extraCards → ibAddonCard（宿主生成卡片与 5 种控件）
  → ibSetConvertCard 搬进 .ibs-row（移动真实节点，事件监听保留）
```

- 一级 `id:'ext'`，中文「扩展功能」（`IB_TEXT_SETTINGS.ibSet_ext`），图标 `IB_SETTINGS_SVG.ext`；
  「关于信息」仍最底。**第一个**二级恒为 `id:'a_load'`「添加脚本」。
- `ibAddonRegister` / `ibAddonUnregister` 之后由 `ibAddonRefreshMenu()` 调
  `ibSetRender(w, true)` 即时刷新一级岛、二级与内容，插件二级菜单当次生效，不需重开设置。
- 控件值走**宿主配置存储**：键 `ibx.addon.<safeId>.<key>`，注册时 `getVal` 恢复、
  变更时 `setVal` 落盘；注销只清运行时态、保留偏好值，下次载入同一脚本按原生设置习惯恢复。
  变更同时派发 `ib:addon:change` / `set`，插件订阅即生效。
- 面板行由 `ibSetConvertCard` 转成 `.ibs-row` / `.ibs-ctl`，与原生设置项同一套样式与交互；
  插件只声明 manifest，不自己 `appendChild` 到设置窗口或 Dock。
- **禁止**在页面层再造浮层 / Dock 按钮当作「安装脚本入口」；入口只在设置里。

## 19 验收清单（r2 增补）

- [ ] `assets/icons/` 18 张 SVG 可解析，与 `assets/manifest.json` 的 `icons` 清单一致
- [ ] `window.IBILI_ADDONS.icons` 枚举与清单一致，`icon()` 返回内联 SVG
- [ ] `iconSrc:'repo'` 走仓库路径、失败回退 `local`，不引第三方域
- [ ] `manifest.dock` 与 `Ibili.ui.dockButton` 生成 `.ib-mini` 且带 `data-ib-addon-dock`
- [ ] 注销后 Dock 按钮、二级菜单、内联样式全部移除（LIFO）
- [ ] 「扩展功能」一级下第一个二级是「添加脚本」，载入 `.js` 后新增二级菜单

## 20 r3 验收清单（增补）

- [ ] `IB_SETTINGS_TOPS` 含 `ext`，`IB_SETTINGS_SVG.ext` 与 `IB_TEXT_SETTINGS.ibSet_ext` 存在
- [ ] 设置面板一级岛出现「扩展功能」、点击后二级第一项是「添加脚本」
- [ ] `ibSetContent` 把 `@addon:__loader__` 卡片转成 `.ibs-row`，文件选择器可点、可选 `.js`
- [ ] 载入脚本后 `ibAddonRefreshMenu` 触发 `ibSetRender(w,true)`，新二级当次出现
- [ ] 控件值落 `ibx.addon.*`、跨刷新恢复、变更派发事件；注销不误删偏好值
- [ ] 产物不含 `ibAddonEntryPanel` / `ibAddonEnsureEntry`（页面层浮层入口已撤）
