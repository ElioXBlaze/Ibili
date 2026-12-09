'use strict';
const $ = id => document.getElementById(id);
function call(op, args) {
  return new Promise((resolve, reject) => chrome.runtime.sendMessage({ __ib: 'ext', op, args: args || {} }, r => {
    const e = chrome.runtime.lastError;
    if (e) return reject(new Error(e.message));
    if (!r || !r.ok) return reject(new Error(r && r.value ? String(r.value) : 'no response'));
    resolve(r.value);
  }));
}
function log(s) { $('status').textContent = typeof s === 'string' ? s : JSON.stringify(s, null, 2); }
async function refresh() {
  $('ver').textContent = chrome.runtime.getManifest().version;
  try {
    const list = await call('menus.list');
    $('menus').innerHTML = list.length ? '' : '<p class="hint">暂无注册命令，先打开一个 B 站页面。</p>';
    list.forEach(m => {
      const b = document.createElement('span'); b.className = 'mitem'; b.textContent = m.title;
      b.onclick = async () => { try { await call('menu.trigger', { id: m.id }); log('已触发：' + m.title); } catch (e) { log(String(e)); } };
      $('menus').appendChild(b);
    });
    log('扩展已就绪 · 基址 ' + chrome.runtime.getURL('') + '\n已注册菜单 ' + list.length + ' 项');
  } catch (e) { log(String(e)); }
}
$('btn-export').onclick = async () => { try { log('导出中…'); await call('export'); log('已生成下载：ibili-settings-4.2.2.0.json'); } catch (e) { log(String(e)); } };
$('btn-import').onclick = () => $('file').click();
$('file').onchange = async ev => {
  const f = ev.target.files && ev.target.files[0]; if (!f) return;
  try { const data = JSON.parse(await f.text()); await call('import', { data }); log('导入完成，建议点「重载所有 B 站标签页」'); }
  catch (e) { log('导入失败：' + String(e)); }
};
$('btn-reset').onclick = async () => { if (!confirm('清空扩展与页面本地设置？建议先导出一份。')) return;
  try { await call('reset'); log('已恢复出厂，请重载页面'); } catch (e) { log(String(e)); } };
$('btn-reload').onclick = async () => { try { await call('reloadAll'); log('已下发重载'); } catch (e) { log(String(e)); } };
$('btn-open').onclick = () => chrome.tabs.create({ url: 'https://www.bilibili.com/' });
refresh();
