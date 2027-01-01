# 源分支模块说明（埃利奥计划 · 具名化与协作契约）

## 这是什么

`bundle.js` 是 4.4.0.0 的完整血肉：一个压缩混淆后的单 IIFE。它是 4.3.8.0 完整主脚本
经版本真值与资源根改写后的产物，**产物层已无法恢复功能语义边界**。因此本目录的
19 个文件是**按字节顺序的传输切片**，不是 19 个功能模块；这一点如实写清，不假装按功能切分。

## 命名（不再是 cXXX 数字命名）

| 文件名 | order | 域标注 | 字节 |
|---|---|---|---|
| `modules/boot.a.js` | 1 | boot | 176263 |
| `modules/assets.a.js` | 2 | assets | 393683 |
| `modules/ui.a.js` | 3 | ui | 395128 |
| `modules/media.a.js` | 4 | media | 393216 |
| `modules/settings.a.js` | 5 | settings | 393218 |
| `modules/network.a.js` | 6 | network | 400099 |
| `modules/player.a.js` | 7 | player | 430428 |
| `modules/governance.a.js` | 8 | governance | 394167 |
| `modules/misc.a.js` | 9 | misc | 398229 |
| `modules/boot.b.js` | 10 | boot | 396219 |
| `modules/assets.b.js` | 11 | assets | 393329 |
| `modules/ui.b.js` | 12 | ui | 394754 |
| `modules/media.b.js` | 13 | media | 117387 |
| `modules/settings.b.js` | 14 | settings | 421439 |
| `modules/network.b.js` | 15 | network | 482159 |
| `modules/player.b.js` | 16 | player | 79695 |
| `modules/governance.b.js` | 17 | governance | 411146 |
| `modules/misc.b.js` | 18 | misc | 395768 |
| `modules/boot.c.js` | 19 | boot | 176347 |

命名规则 `域名.字母.js`：域名取自清单 `domain` 标注，字母是该域内第几片（a/b/c）。
`order` 仍是唯一装配全序；**启动器不硬编码任何文件名，只读清单 `path`**，
所以源侧改命名只要同步清单即可，启动器字节不用动 —— 这就是「源更新只动源」。

## 装配契约（源与启动器双方）

1. 启动器读 `probe.json` → `base`（jsdelivr@commit 不可变前缀）与 `manifestSha256`。
2. 取 `base + 'modules/' + 清单路径`，第一层门控 `sha(清单文件字节) == probe.manifestSha256`。
3. 逐块第二层门控 `sha(块字节) == 块.sha256`；命中 IDB/内存缓存则用缓存。
4. 按 `order` 全序 `texts.join('')` 拼单串，第三层门控 `sha(拼串) == 清单.sha256`。
5. 一次 `(0,eval)(text)` 装配；装配后启动器执行 `applyGlassScope()` 与模块联动。

## 缓存策略（与源自适应）

- 缓存键绑定 `probe.manifestSha256`：源侧改任一字节 → 清单 sha 变 → warm 判据失效，
  不会拿旧块拼新清单。
- IDB 库 `ib-mod-v3/<通道>`，值带块 sha；**WebKit/Stay 下 IDB 超时 1500ms 降级到内存表**，
  装配链不再静默挂死（这是 iOS Safari「装了刷新没反应」的主要形态之一）。
- probe 的 JSD 回退带分钟级 bust，避开 `@分支` 的 12h 共享缓存返回旧 probe。
- `@commit` 前缀 1 年 immutable，源更新后由 `derive-base.py` 生成新的 40 位 commit 前缀。

## 失败可见

装配中、协商中、取块中都有 `data-ib-notice` 状态条；任一门控或运行时失败都会把
原因显示成浮条并写 `console.warn`，点浮条可复制 `data-ib-boot` 同值诊断。
成功装配后状态条自动移除。

## 毛玻璃作用域（启动器对模块的配合）

历史形态里 `installGlassCss()` 只给设置导航选择器加变量化玻璃，用户开启毛玻璃后
「只有设置菜单生效、其它还是扁平」。启动器装配后追加 `ib-elastic-glass-css`：
读 `__IB_SETTINGS__.enableFrostedGlass` 与 `--ib-filter-glass-1`/`--ib-content`，
对顶栏、Dock、卡片、面板及所有 shadowRoot 补同一套变量规则，关闭开关时不注入。
**不改血肉字节、不改三层 sha**，属于启动器与模块的装配后联动。

## 扩展版

扩展包把本源整体下载为本地 `eXXX.js`，由 `manifest.json` 的 `js[]` 静态注入，
资源全在本地、不走网络、不走 eval；跟随稳定版一起更新并做本地适配。

逐块 sha 与字节数见 `manifest.json`，启动器以该文件为唯一清单。
