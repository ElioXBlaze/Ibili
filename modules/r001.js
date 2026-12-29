

/*资源层：彻底去 CDN、直连仓库、容器级缓存、启动静默 ETag 校验。
   用户口径：「拉取一次之后就缓存到本地，即使卸载脚本也会留到 stay 这种容器里，得在 stay 的设置里删」。
   · 文本（语包 / manifest / version）→ localStorage  ib.asset.v1.<path>
   · 图片（壁纸 / 角色图 24 张 15MB）→ IndexedDB    ib-assets-v1 / blobs
   · 每次启动对【每个已缓存资源】静默校验一次 ETag：
       文本 GET + If-None-Match → 304 命中 / 200 带全文直接更新并重载 i18n
       图片 HEAD + If-None-Match → 304 命中 / 200 才后台重拉 Blob
     校验全程后台、并发 3、失败静默保留缓存，绝不阻塞首屏、绝不刷屏。
   · 缓存命中时 GM_xhr 立即异步回缓存（零网络延迟）；校验只跑一次（CHECKED 标志）。
   · 彻底无第三方 CDN：脚本内 0 处，@connect 里也删了。
 */
