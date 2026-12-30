# Elio r2.8 · A/B 级取证路径（登记，不解除缺口）

```json
{
 "A_level": {
  "basis": "真管理器安装侧回读",
  "can_resolve": true,
  "min_fields": [
   "GM_info.scriptHandler",
   "GM_info.version",
   "GM_info.scriptWillUpdate",
   "GM_info.script.updateURL",
   "GM_info.script.downloadURL"
  ],
  "command_shape": "date -u && uname -a；管理器版本页截图；目标页控制台 JSON.stringify 五字段；curl -sS -D- <URL>"
 },
 "B_level": {
  "basis": "云真机 BrowserStack/Sauce Labs",
  "can_resolve": false,
  "role": "只缩小范围",
  "artifacts": [
   "真机会话 ID",
   "系统版本",
   "UI 层级",
   "截图/视频"
  ]
 },
 "C_level": "本地 Chromium 模拟管理器 → 不能解除",
 "D_level": "静态/语义状态机 → 不能解除",
 "store_states": [
  "PENDING_REVIEW",
  "STAGED",
  "PUBLISHED",
  "PUBLISHED_TO_TESTERS",
  "REJECTED",
  "CANCELLED"
 ],
 "ua_trap": "iPhone UA 只证明请求头，不证明 WKContentWorld / 按站授权 / 扩展启用态",
 "note": "2.8–2.9 轮内可执行取证步骤登记；不冒充 A 级直证"
}
```

本地落实树产物；远端零写，交付留 2.10 评定轮。
