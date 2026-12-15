# Ibili 扩展版 · 隐私说明

> 本文件是**扩展版随包说明**。单文件用户脚本版的权威说明见 `main` 分支 `docs/privacy.md`；
> 商店隐私政策 URL 指向后者，本文件描述扩展包自身行为。

## 数据收集
不收集、不上传、不共享任何用户数据；无遥测、埋点、崩溃上报、账号体系与第三方统计 SDK。
唯一例外：启用「AI 评论过滤」时，评论文本会提交给 B 站自有端点 `index-translate.bilibili.com` 做推理，该功能可随时关闭。

## 本地存储
界面语言、主题与壁纸、倍速与音量记忆、快捷键、屏蔽名单、首次启动状态等设置保存在本机的
`localStorage` / `sessionStorage` 与 `chrome.storage.local`。可导出为 JSON、导入或一键清空；导出文件不包含 Cookie 或登录凭据。

## 静态资源与网络
**11 语界面包、24 张壁纸与角色图、`assets/resources.json`、`assets/version.json` 全部随扩展包内嵌。**
运行时不请求 GitHub 或任何第三方 CDN；不读取仓库、不做版本检查、不发送 ETag 校验请求。
业务请求只发往 B 站自有域名，写操作均由用户单次显式点击触发，并使用页面自身的会话。
包内 `workers/i18n-worker.js` 是随包分发的计算线程，只做语包解析与索引，不发起网络请求。

## 远程代码
**无远程代码。** 全部 JavaScript、CSS 与依赖随包分发；没有 `<script src="https://...">`、没有远程动态 import、
没有 `new Function()` 求值字符串。包内 flv.js 源码字符串在运行时转成 `blob:` URL 由页面 `import()` 加载，
来源仍是包内代码。`(0, eval)` 仅存在于 XHR 桥的 try/catch 兼容分支，用于给已由 `Object.defineProperty`
设置的同名函数赋值，不执行任何远程或外部字符串，MV3 下抛错会被吞掉。

## 权限用途
| 权限 | 用途 |
|---|---|
| `storage` | 本机保存设置，不上传 |
| `downloads` | 用户主动触发的截帧 / 无水印直链 / 设置导出 |
| `contextMenus` | 工程自检与右键菜单入口 |
| `host_permissions` | 仅 B 站三域，用于页面注入与业务接口 |
| `web_accessible_resources` | 仅 `workers/i18n-worker.js`，供扩展自己的计算线程加载 |

## 共同承诺
不收集、不上传、不共享用户数据；无遥测与第三方统计；设置只存本机；不加载远程代码；不用于广告、信用评估或跨站跟踪。

项目主页：https://github.com/ElioXBlaze/Ibili
