# UI 原生对齐契约（图二真源 / 图三禁用）

> 用户口径：图二（原生设置页）才是真 UI，图三是拙劣模仿、像盗版像缝合；
> 设置的一二级菜单颜色和原生菜单不一样，原生的是右侧 dock 栏那样的。
> **本文件是唯一权威**：以后任何自绘面板不得再另画一套。

## 一、真源在哪（图二背后的源码）

基线脚本内打包的站点设置组件（`__IB_BUNDLED_STYLE_TEXT__`）：

| 真源 | 规则 | 用途 |
|---|---|---|
| `.settings-category-button.active` | `background: var(--ib-theme-color-auto)` + `var(--ib-text-auto)` | 原生一级菜单 |
| `.b-settings-item` | `padding: var(--ib-space-3) 0`；组间 `calc(var(--ib-base-font-size) * 1.5)` | 原生设置行 |
| `.settings-item-title` / `.settings-item-desc` | `--ib-font-size-control` / `--ib-line-height-control` | 标题与说明 |
| `.dock-item.active` | `background-color: var(--ib-theme-color)!important` + `color: white` + `--shadow-active` | 右侧 dock 激活态 |
| Radio.vue / Select.vue / Button.vue | `.ib-sw` 50×25 / `.ib-sel` / `.ib-panel-btn` | 宿主已对齐的控件 |

颜色口径：**`--ib-theme-color` 是唯一主题色**（用户自定义成绿色时全局跟绿），
`--ib-theme-color-auto` 在亮色下是 `var(--ib-text-1)`（深色），只适合原生深色态菜单，
**不得再拿来当 ibs 自绘菜单的选中底色**。

## 二、推广机制

1. `mirrorIbsStyles()` 在设置面板 CSS 注入后、每次内容渲染后量取上述真源的计算样式，
   写入 `--ibs-active-bg` / `--ibs-active-color` / `--ibs-active-shadow` / `--ibs-card-bg` /
   `--ibs-font` / `--ibs-size` / `--ibs-lh` / `--ibs-btn-bg` / `--ibs-btn-color`。
   诊断出口 `window.__IB_UI_PARITY__`、`window.__IB_UI_PARITY_MIRROR__`。
2. `.ibs-l1.ibs-on` / `.ibs-l2b.ibs-on` 消费 `--ibs-active-bg`，
   回退 `var(--ib-theme-color, #00a1d6)` —— 与 `.dock-item.active` 同款。
3. `.ibs-card` / `.ibs-l2` / `.ibs-row` 消费 `--ibs-card-bg`（回退 `--ib-fill-alt`）、
   `--ib-radius` / `--ib-border-color` / `--ib-shadow-1`；字号行距走 `--ib-font-size-*`。
4. `IB_SETTINGS_CSS_4301` 只给一级岛保留毛玻璃，卡片与二级菜单不硬刷半透明灰。

## 三、间距硬规则（按钮与文字重叠）

`.ibs-btns` gap `var(--ib-space-3,12px)`；`.ibs-btn` `padding:10px 16px` / `min-height:38px` /
`line-height:1.45` / `white-space:nowrap` / `box-sizing:border-box`；
`.ibs-row` gap 12px / min-height 48px / padding 12px 16px；`.ibs-ctl` flex-wrap + gap 12px；
`.ibs-card p` 用原生 control 行高并留 `--ib-space-2` 下边距。

## 四、防回退

`scripts/validate-repo.py::check_ui_parity` 检查本文件与脚本内
`--ibs-active-bg` / `mirrorIbsStyles` / `ASSET_LIST` 锚点；
`docs/index.md` 登记本文件。**新写界面必须复用 `--ibs-*` 与 `--ib-*` 变量，禁止自造色值与尺寸。**
