/* Ibili Addon Standard · 示例（可直接在「辅助功能 → 加载选项」选择本文件）
   standard: 1 · 只声明、不自绘 UI；控件由宿主按标准渲染。
   文档：docs/addon-standard.md */
(function () {
  'use strict';
  var ID = 'com.example.hello';
  if (typeof Ibili === 'undefined' || !Ibili || Ibili.standard !== 1) return;

  var res = Ibili.register({
    standard: 1,
    id: ID,
    name: '示例辅助',
    version: '1.0.0',
    description: '演示宿主预写的按钮、开关、滑块、文本与说明文本',
    controls: [
      { type: 'label',  key: 'hint',    text: '以下控件由 Ibili 渲染，本文件不创建任何设置界面' },
      { type: 'switch', key: 'enabled', label: '启用',   description: '关闭后本示例不再响应动作', default: true },
      { type: 'slider', key: 'opacity', label: '透明度', description: '0–100，步进 5', min: 0, max: 100, step: 5, default: 80 },
      { type: 'text',   key: 'prefix',  label: '前缀',   placeholder: '回车或失焦提交', maxlength: 40 },
      { type: 'button', key: 'run',     label: '立即执行' }
    ]
  });
  if (!res || !res.ok) return;

  var state = { enabled: true, prefix: '', opacity: 80 };
  var offChange = Ibili.on('ib:addon:change', function (e) {
    var d = e.detail;
    if (d.id !== ID) return;
    state[d.key] = d.value;
    console.log('[Ibili addon] change', d.key, d.value);
  });
  var offAction = Ibili.on('ib:addon:action', function (e) {
    var d = e.detail;
    if (d.id !== ID || d.key !== 'run' || !state.enabled) return;
    console.log('[Ibili addon] run', state);
    Ibili.ui.toast('示例辅助已执行');
  });
  Ibili.on('ib:addon:unload', function (e) {
    if (e.detail.id !== ID) return;
    offChange(); offAction();
  });
})();
