# preview 旧址过渡登记（M1）

> 依据 `docs/release-spec.md` §12.5。本文件是门面侧的迁移说明与护栏锚点载体，不进 11 语 README。

- 旧址：`https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
- M1 已删除 `preview` 分支实体；旧址进入迁移窗口，不再由分支树提供内容。
- 先行通道订阅新址：`https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.preview.user.js`
- 删分支 ≠ 删先行通道：`preview-vX.Y.Z.N` 仍是先行通道发行 tag 前缀；两通道独立更新语义不变。
- 存量用户下一次更新检查落空时，不写「更新失败结论」；**需手动重装一次**新址启动器，
  保留 `@namespace` 以保护本机设置。回退路径为历史 Release 附件，不重建分支。
- `push_preview_file()` 已退役；`--check-preview` 改判「该分支 ref 必须 404」。
