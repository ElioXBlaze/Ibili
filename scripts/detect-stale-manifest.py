#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""10.7 抓漏可重复工具：清单 schema / 版本 / sha / 命名与真机 linkage 一致性检测。

背景：交叉态双盲中同一启动器相邻两次真机分别装配了 19 段 cXXX 旧清单与 27 段 v4 清单，
三层 sha 各自自洽（旧 probe 匹配旧清单），故门控诚实通过却装了旧版。
本工具不改进启动器（留 10.8 落实），只把这类"旧字节自洽通过"变成可检出、可留证。
用法: python3 scripts/detect-stale-manifest.py --manifest <src清单> --probe <probe.json>
        [--boot <data-ib-boot 导出 json>] [--out <报告>] [--ci]
"""
from __future__ import annotations
import argparse,hashlib,io,json,os,sys
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--manifest',required=True);ap.add_argument('--probe',required=True)
 ap.add_argument('--boot',default=None);ap.add_argument('--out',default=None)
 ap.add_argument('--contract',default=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'docs','contract.json'))
 ap.add_argument('--ci',action='store_true');a=ap.parse_args()
 # 规范码唯一落点：docs/contract.json；文件缺失时用现行字面量兜底，不静默放行。
 EXPECT_SCHEMA_FALLBACK='ib.modules.elio.v4'
 try:C=json.load(io.open(a.contract,encoding='utf8'))
 except Exception:C={'manifest':{'schema':EXPECT_SCHEMA_FALLBACK,'count':27},'lineages':{'launcher':'','source':''}}
 mb=io.open(a.manifest,'rb').read();m=json.loads(mb)
 p=json.load(io.open(a.probe,encoding='utf8'))
 paths=[m['paths'][str(i)] for i in range(1,m['count']+1)]
 r=[]
 def ck(n,c,d=''):r.append({'name':n,'pass':bool(c),'detail':str(d)})
 mf=C['manifest'];lin=C['lineages']
 ck('清单 schema 与契约真值一致',m.get('schema')==mf['schema'],m.get('schema'))
 ck('清单 launcherVersion 与契约真值一致',m.get('launcherVersion')==lin['launcher'],m.get('launcherVersion'))
 ck('清单 sourceVersion 与契约真值一致',m.get('sourceVersion')==lin['source'],m.get('sourceVersion'))
 ck('清单 count / paths 齐备',m.get('count')==mf['count'] and len(paths)==mf['count'],m.get('count'))
 ck('命名 scheme domain.letter',m.get('naming',{}).get('scheme')=='domain.letter')
 ck('probe.manifestSha256 == sha(清单字节)',p.get('manifestSha256')==sha(mb),sha(mb)[:20])
 ck('probe.baseCommit 与 base 内 commit 一致',
    bool(p.get('baseCommit')) and p['baseCommit'] in (p.get('base') or ''),p.get('baseCommit'))
 boot=None;stale=False;detail=''
 if a.boot and os.path.isfile(a.boot):
  boot=json.load(io.open(a.boot,encoding='utf8'))
  seg=(boot.get('linkage') or {}).get('segments') or []
  ck('真机 linkage 段数 == 清单 count',len(seg)==m.get('count'),'%d vs %s'%(len(seg),m.get('count')))
  ck('真机 linkage 首段 == 清单 paths[1]',bool(seg) and seg[0]==paths[0],
     '%s vs %s'%(seg[0] if seg else None,paths[0]))
  stale=bool(seg) and (len(seg)!=m.get('count') or seg[0]!=paths[0])
  detail='真机装配 %d 段（首段 %s）与现行 %d 段清单（首段 %s）不符'%(len(seg),seg[0] if seg else None,m.get('count'),paths[0])
 fails=[x for x in r if not x['pass']]
 rep={'tool':'elio.detect-stale-manifest.v1','manifest':a.manifest,'probe':a.probe,'boot':a.boot,
      'total':len(r),'pass':len(r)-len(fails),'fail':len(fails),'checks':r,
      'staleBoot':stale,'staleDetail':detail,
      'verdict':'STALE' if stale else ('FAIL' if fails else 'CURRENT')}
 if a.out:io.open(a.out,'w',encoding='utf8').write(json.dumps(rep,ensure_ascii=False,indent=2))
 for x in r:print(('[PASS] ' if x['pass'] else '[FAIL] ')+x['name']+(' · '+x['detail'] if x['detail'] else ''))
 print('检测结论：%s%s'%(rep['verdict'],' · '+detail if stale else ''))
 if a.ci:
  print('::notice::[STALECHECK] %s %d/%d'%(rep['verdict'],rep['pass'],rep['total']))
  for x in fails:print('::error::[STALECHECK] '+x['name']+' · '+x['detail'])
 return 1 if (stale or fails) else 0
if __name__=='__main__':sys.exit(main())
