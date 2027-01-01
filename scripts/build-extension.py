#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""埃利奥 10.1：扩展版启动器 + 源整体下载进同一文件夹 = 完美扩展包（清单驱动）。
源侧重新切分成 27 段后，本脚本按清单 order 改名 eXXX.js，MAIN world 静态注入、
ISOLATED bootstrap 交本地根、assets 全随包；不走网络、不走 eval 装配。"""
import io,os,json,zipfile,hashlib,argparse,shutil,sys
MATCHES=['https://www.bilibili.com/*','https://m.bilibili.com/*','https://t.bilibili.com/*',
 'https://space.bilibili.com/*','https://search.bilibili.com/*','https://live.bilibili.com/*',
 'https://www.bilibili.com/video/*','https://api.bilibili.com/*','https://www.hdslb.com/*',
 'https://www.bilibili.com/read/*']
BOOTSTRAP="""/* P5 扩展启动器（ISOLATED world）：唯一有权调 chrome.runtime.getURL 的一侧。
   通过 DOM 属性把本地根交给 MAIN world，DOM 跨 world 共享（document_start 已实证 documentElement 存在）。*/
(function () {
  try {
    document.documentElement.setAttribute('data-ib-local-root',
      chrome.runtime.getURL('stable-version-source/'));
  } catch (e) {}
})();
"""
LOCALROOT="""/* P5 扩展启动器（MAIN world，js[] 第一条）：读本地根 + 吞掉血肉写死的 IB_ASSET_ROOT。
   不改源块一个字节：顶层 var IB_ASSET_ROOT 等价于 window 赋值，走这里预置的 setter。*/
(function (W) {
  'use strict';
  try {
    var root = document.documentElement.getAttribute('data-ib-local-root') || '';
    if (!root) return;
    W.__IB_SOURCE__ = 'stable-version-source';
    W.__IB_LOCAL_ROOT__ = root;
    var localAssets = root + 'assets';
    Object.defineProperty(W, 'IB_ASSET_ROOT', {
      configurable: true,
      get: function () { return localAssets; },
      set: function (v) { /* 血肉写死的远端根在此吞掉，不回流页面 */ }
    });
  } catch (e) {}
})(window);
"""
LAUNCHER_TXT="""扩展版启动器（本地形态）

资源全在本地：bootstrap.js（ISOLATED）→ data-ib-local-root →
local-root.js（MAIN）→ 按清单 order 静态注入 eXXX.js，无网络拉取、无 eval 装配。
跟随稳定版源一起更新并做本地适配；源改切分只需重跑 build-extension.py。
"""
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--manifest',required=True)
 ap.add_argument('--segments',required=True,help='含各模块文件的目录（按清单 path 取）')
 ap.add_argument('--assets-zip',required=True,help='历史扩展包，提供 stable-version-source/assets/* 逐字节资源')
 ap.add_argument('--glass-template',default='scripts/glass-scope.template.js',
                     help='玻璃补片模板，__GLASS_TARGETS__ 由清单 linkage.glassTargets 注入')
 ap.add_argument('--out',required=True)
 a=ap.parse_args()
 m=json.load(io.open(a.manifest,encoding='utf8'))
 mods=sorted(m['modules'],key=lambda x:x['order'])
 n=len(mods)
 out=a.out;shutil.rmtree(out,ignore_errors=True);os.makedirs(out)
 total=b''
 for x in mods:
  b=io.open(os.path.join(a.segments,x['path'].split('/')[-1]),'rb').read()
  assert hashlib.sha256(b).hexdigest()==x['sha256'],'块 sha 不符 '+x['path']
  name='e%03d.js'%x['order']
  io.open(os.path.join(out,name),'wb').write(b);total+=b
 assert hashlib.sha256(total).hexdigest()==m['sha256'],'拼串 sha 与清单不符'
 io.open(os.path.join(out,'bootstrap.js'),'w',encoding='utf8').write(BOOTSTRAP)
 io.open(os.path.join(out,'local-root.js'),'w',encoding='utf8').write(LOCALROOT)
 io.open(os.path.join(out,'launcher.txt'),'w',encoding='utf8').write(LAUNCHER_TXT)
 z=zipfile.ZipFile(a.assets_zip);assets=0
 for e in z.namelist():
  if e.startswith('stable-version-source/assets/') and not e.endswith('/'):
   p=os.path.join(out,e);os.makedirs(os.path.dirname(p),exist_ok=True)
   io.open(p,'wb').write(z.read(e));assets+=1
 # 埃利奥 10.3：清单驱动的玻璃补片，MAIN world js[] 末条静态注入（在血肉之后）
 gt=m.get('linkage',{}).get('glassTargets',[])
 tpl=io.open(a.glass_template,encoding='utf8').read()
 glass_js=tpl.replace('__GLASS_TARGETS__',json.dumps(gt,ensure_ascii=False))
 io.open(os.path.join(out,'glass-scope.js'),'w',encoding='utf8').write(glass_js)
 js=['local-root.js']+['e%03d.js'%i for i in range(1,n+1)]+['glass-scope.js']
 man={'manifest_version':3,'name':'Ibili 扩展版','version':'2.0.0.0',
  'description':'Ibili 扩展版 2.0.0.0：源 4.4.0.0 按可执行边界重切 %d 段整体本地打包，MAIN world js[] 静态注入（含清单驱动玻璃补片）、0 仓库拉取、无 eval 装配'%n,
  'content_scripts':[
   {'matches':MATCHES,'js':['bootstrap.js'],'run_at':'document_start'},
   {'matches':MATCHES,'world':'MAIN','js':js,'run_at':'document_start'}],
  'web_accessible_resources':[{'resources':['stable-version-source/assets/*'],'matches':['<all_urls>']}],
  'compatibility':{'launcher':'2.0.0.0','source':'4.4.0.0','localRoot':'stable-version-source/',
                   'modules':n,'scheme':m['naming']['scheme'],
                   'glassScope':'glass-scope.js（清单 linkage.glassTargets 驱动）','glassTargets':len(gt)}}
 io.open(os.path.join(out,'manifest.json'),'w',encoding='utf8').write(json.dumps(man,ensure_ascii=False,indent=2)+'\n')
 zp=out.rstrip('/')+'.zip'
 with zipfile.ZipFile(zp,'w',zipfile.ZIP_DEFLATED) as zz:
  for dp,_,fs in os.walk(out):
   for f in sorted(fs):
    p=os.path.join(dp,f);zz.write(p,os.path.relpath(p,out))
 print(json.dumps({'segments':n,'joinedBytes':len(total),'joinedSha':m['sha256'][:16],
  'assets':assets,'jsCount':len(js),'glassTargets':len(gt),'glassLast':js[-1],
  'zip':zp,'zipBytes':os.path.getsize(zp)},ensure_ascii=False))
if __name__=='__main__':main()
