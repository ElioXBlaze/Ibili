# Ibili 审计口径基线（奥密克戎计划）

本文件是某次审计的口径基线快照，供后续核验复用，**不是现行发布规则**（规则见 `docs/release-spec.md`）。
**计数不写口径等于没有**；文中版本号与提交号均为该次快照的取值，不代表当前状态。

## 1. 文件与三段偏移
基线：线上 preview `4.3.0.8` / `565f8b1a3db2` / sha256 `54577b8e53f52734…` / 6,725,333 B。
脚本是单文件 `.user.js`，CSS 以两个 JS 字符串常量内嵌：

| 段 | 起点 | 长度 | 内容 |
|---|---|---|---|
| bundled 打包层 | `__IB_BUNDLED_STYLE_TEXT__` 赋值处 | 814,881 字符 | 159 个 Vue SFC 的 scoped CSS + UnoCSS |
| host 覆盖层 | `__IB_HOST_STYLE_TEXT__` 赋值处 | 187,291 字符 | Vue-Toastification 残留 + B 站官方类名覆盖 + `.b-tooltip` SFC |
| 自研注入层 | 其余全部 | 其余 | 49 处 `createElement('style')` 的 CSS + 逻辑 |

`!important` 全文 **3164** 次：bundled 276 / host 285 / 自研 **2603**。
「276 vs 3164」的差是口径差，不是数据差；主战场在自研层。

## 2. 四套样式语言
| 语言 | 规模 |
|---|---|
| Vue scoped `[data-v-]` | 2768 |
| UnoCSS attributify `--un-*` | 2711 |
| `--ib-` 自定义属性 | 8277 |
| 内联样式写入（`.style.*` / `setProperty` / `cssText`） | 501 |

`!important` 3164。同一元素可能被四层覆盖，别拿单条规则推断结果。

## 3. 运行时核验口径
真跑脚本需要 GM_* / `chrome.runtime` 最小 shim + Playwright `addInitScript`
（shim 在前、脚本在后，main world 真 `document-start`）。
CDP `addScriptToEvaluateOnNewDocument({runImmediately:true})` 会在 `about:blank`
的 opaque origin 跑一次并丢 realm，**不可用**。

真跑基准（www.bilibili.com 200、未登录）：19 个 `<style>` / 271,657 字符、
2 个 shadowRoot（`ib-root` 62 / `ib` 427）、DOM 667 → 1288、`__IB_PAGE_MODULE_READY__=true`。

⚠️ **CSS Coverage / 合成 DOM 不能产出可删比例**。合成 DOM 未设 `data-v-*`
会让所有 scoped 规则必然不命中（v1 91.1% → 补属性后 v2 89.6%）。
`按 } 切块` 会把 @keyframes 帧 / @media 外壳切碎，需先剔除碎片（473 块）。
CDP `CSS.stopRuleUsageTracking` 事后 start 会把已注册规则全标 used，**不可作证据**。
硬判定用「真 DOM（含 shadowRoot）逐个 `querySelector`」：4.3.0.9 基线
6,328 条中命中 366、未命中 5,101、无效 861（`:host`/伪元素/`:has` 测不了）。

## 4. 注入点口径
49 处 `createElement('style')`。**有 `.id=` 赋值 28 / 无 21**（须匹配变量型赋值
如 `st.id=CSS_ID`，只数引号字符串会误得 20/29）。
时序：26 首屏同步（顺序由源码 offset 定）、17 事件触发、6 路由/卡片扫描触发；
真不确定的是 23 处，不是 49 处。
21 个无 id 点分布在 Vue SFC / Lit web component / 自研三类异构产物，
清单见 `注入点_21无id_清单.json`。

## 5. i18n 口径
11 语包是**嵌套 bundle**：顶层 `id/schema/source/dicts/tables/small/assetsTag`
（zh-HK/TW 另有 `bundle.*` 8122 + `pager` 31）。必须递归展平再比对。
`t('about_author')` 与 `dicts.IB_TEXT_MAIN.about_author` 是两套命名空间，**不能直接比缺率**。
可比的是「各语 `dicts` 短 key 差异」：zh-CN 基线 3415 个；
ja/ko/es/th/vi/id/ru **7 语**各缺 13 个（`IB_TEXT_SHORTCUT`），4.3.0.9 补 91 条。
`__IB_I18N_READY__=false` 是 `LOCAL={'zh-CN':1,en:1}` 内置设计，不是故障。

## 6. 降级与叫停
- 39 个「定义未消费」变量**不删**：可能被用户自定义 CSS / 动态 var 名引用
- `--ib-error-60` **不改**：UnoCSS `[text~="$ib-error-60"]` 属性选择器契约
- 21 个无 id 注入点**不改脚本**：跨三类异构产物，风险收益比不划算
- 语包只改 `@main`：**tag 根优先 + CDN 1 年 immutable**，本批译文在下一个资源 tag 前不对线上生效
- **叫停**：按任何命中率批量删 CSS；把 `__IB_REMOUNT__` 累积外推成用户切页累积；
  `@noframes` / 全局 `@layer` / 49 处全量收敛
