#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""10.6 · 扩展版本地包完整性离线验包（补齐与脚本版三层 sha 的不对等）。

MV3 `world: MAIN` 的 `js[]` 是浏览器按清单顺序静态注入的本地文件，
解包加载（Load unpacked）没有运行时哈希门控；商店安装版/CRX3 由 Chrome
侧完整性哈希与签名块承重。本工具在**交付/安装前**离线逐段校验：
  1) js[] 顺序 = local-root.js + e001..e027.js + glass-scope.js
  2) 每段 sha256 == 源清单 modules[order].sha256（与脚本版层 2 同真值）
  3) 拼串 sha256 == 清单 sha256 / sourceSha256（与脚本版层 3 同真值）
  4) glass-scope.js 的 TARGETS 与清单 linkage.glassTargets 逐项一致
  5) js[] 条数、扩展 manifest 的 version / world / run_at
不动扩展包一个字节，不改判据、不代签。
用法: python3 scripts/verify-extension.py --ext <解包目录> --manifest <源清单> [--out <报告>] [--ci]
"""
from __future__ import annotations
import argparse,hashlib,io,json,os,sys
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--ext',required=True);ap.add_argument('--manifest',required=True)
 ap.add_argument('--out',default=None);ap.add_argument('--ci',action='store_true')
 a=ap.parse_args()
 man=json.load(io.open(a.manifest,encoding='utf8'))
 mods=sorted(man['modules'],key=lambda x:x['order'])
 ext=json.load(io.open(os.path.join(a.ext,'manifest.json'),encoding='utf8'))
 cs=ext.get('content_scripts',[])
 grp=next((g for g in cs if g.get('world')=='MAIN'),None)
 js=grp['js'] if grp else []
 res=[]
 def ck(name,cond,detail=''):
  res.append({'name':name,'pass':bool(cond),'detail':str(detail)})
 exp=['local-root.js']+['e%03d.js'%x['order'] for x in mods]+['glass-scope.js']
 ck('js[] 顺序与清单 order 全序',js==exp,'%d 条 / 期望 %d 条'%(len(js),len(exp)))
 ck('扩展主世界声明',bool(grp) and grp.get('world')=='MAIN' and grp.get('run_at')=='document_start',
    (grp or {}).get('run_at'))
 ck('扩展版本 2.0.0.0',ext.get('version')=='2.0.0.0',ext.get('version'))
 joined=b''
 bad=[]
 for i,m in enumerate(mods,1):
  fn='e%03d.js'%m['order'];p=os.path.join(a.ext,fn)
  if not os.path.isfile(p):bad.append((fn,'缺失'));continue
  d=io.open(p,'rb').read();joined+=d;h=sha(d)
  if h != m['sha256']:bad.append((fn,h[:16]+' != '+m['sha256'][:16]))
 ck('逐段 sha256 与源清单一致（层 2 同真值）',not bad,'%d 段 / %d 不符'%(len(mods),len(bad)))
 if bad:res[-1]['detail']+=(' | '+json.dumps(bad[:4],ensure_ascii=False))
 ck('拼串 sha256 == 清单 sha256 / sourceSha256（层 3 同真值）',
    sha(joined)==man['sha256']==man['sourceSha256'],sha(joined)[:20])
 g=io.open(os.path.join(a.ext,'glass-scope.js'),encoding='utf8').read()
 tg=json.dumps(man['linkage']['glassTargets'],ensure_ascii=False)
 ck('glass-scope.js 由清单 glassTargets 驱动',
    ('var TARGETS = '+tg+';') in g,'%d 项目标'%len(man['linkage']['glassTargets']))
 ck('玻璃补片 purge 与状态监测承重',
    'function purge()' in g and '__IB_GLASS__' in g)
 fails=[x for x in res if not x['pass']]
 rep={'tool':'elio.verify-extension.v1','ext':a.ext,'manifest':a.manifest,
      'total':len(res),'pass':len(res)-len(fails),'fail':len(fails),'checks':res,
      'verdict':'PASS' if not fails else 'FAIL'}
 if a.out:io.open(a.out,'w',encoding='utf8').write(json.dumps(rep,ensure_ascii=False,indent=2))
 for x in res:print(('[PASS] ' if x['pass'] else '[FAIL] ')+x['name']+(' · '+x['detail'] if x['detail'] else ''))
 print('验包结论：%s（%d/%d）'%(rep['verdict'],rep['pass'],rep['total']))
 if a.ci:
  print('::notice::[EXTVERIFY] %s %d/%d'%(rep['verdict'],rep['pass'],rep['total']))
  for x in fails:print('::error::[EXTVERIFY] '+x['name']+' · '+x['detail'])
 return 1 if fails else 0
if __name__=='__main__':sys.exit(main())
