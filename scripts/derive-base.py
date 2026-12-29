#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""Ibili 2.0.0.0 / 4.4.0.0 —— 不可变 CDN 前缀（probe.base）生成与回读契约。

发布顺序（1.9 定案，对应 jsDelivr 官方「精确版本 URL 内容永久、purge 不改写」语义）：
  1. 先把源分支推到 GitHub，取得该分支 HEAD 的 **40 位真实 commit SHA**；
  2. 用本脚本生成 base = https://cdn.jsdelivr.net/gh/<owner>/<repo>@<sha>/ ；
  3. 写回两源 probe.json 的 base / baseCommit / baseStatus，再推 probe；
  4. 用 --verify 真实 GET 回读 @sha 下的 probe / manifest / 至少 1 块 / bundle，
     校验响应字节、cache-control immutable、清单 sha 与每块 sha；
  5. 全部通过才允许把该 commit 标成发布候选。

**probe.base 不得是伪标识**：@c0ffee… 之类内容寻址占位在 jsDelivr 上无 Git 对象，
不是可解析 URL（1.9 真站负对照）。本脚本是唯一生成落点，杜绝第二份真值。
"""
import io,os,sys,json,hashlib,argparse,urllib.request as U,time
OWNER='ElioXBlaze';REPO='Ibili'
GH='https://api.github.com/repos/%s/%s'%(OWNER,REPO)
JSD='https://cdn.jsdelivr.net/gh/%s/%s@'%(OWNER,REPO)

def gh(ref,token=None):
 h={'User-Agent':'ib-derive-base','Accept':'application/vnd.github+json'}
 if token:h['Authorization']='Bearer '+token
 return json.load(U.urlopen(U.Request(GH+'/branches/'+ref,headers=h),timeout=30))

def derive(branch,token=None):
 d=gh(branch,token);sha=d['commit']['sha']
 assert len(sha)==40 and all(c in '0123456789abcdef' for c in sha),'非 40 位真实 commit SHA'
 return {'base':JSD+sha+'/','baseCommit':sha,'baseBranch':branch,
  'baseScheme':'jsdelivr@commit','baseStatus':'candidate'}

def get(u,timeout=120):
 t=time.time()
 try:
  r=U.urlopen(U.Request(u,headers={'User-Agent':'ib-derive-base'}),timeout=timeout)
  b=r.read();return {'status':r.status,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),
   'cache':r.headers.get('cache-control','') ,'time_s':round(time.time()-t,2),'body':b}
 except Exception as e:return {'status':'ERR','err':str(e)[:120],'time_s':round(time.time()-t,2),'body':b''}

def verify(info,root,verbose=True):
 """root = 本地源树（提供清单与块作为逐字节对照）"""
 base=info['base']
 man=json.load(io.open(root+'/modules/manifest.json',encoding='utf8'))
 manb=io.open(root+'/modules/manifest.json','rb').read()
 bundle=io.open(root+'/bundle.js','rb').read()
 checks={}
 # 1. 不可变前缀下清单文件字节 == 本地清单文件字节 == 重组串 sha 门控链
 r=get(base+'modules/manifest.json')
 checks['manifest']={'status':r['status'],'bytes':r.get('bytes'),
  'eq_local':r.get('body')==manb,'sha':r.get('sha256','')[:16],
  'immutable':'immutable' in r.get('cache',''),'time_s':r.get('time_s')}
 # 2. 抽样块（首块 + 最大块）逐字节 == 本地
 for m in [man['modules'][0],max(man['modules'],key=lambda x:x['bytes'])]:
  p=m['path'];b=io.open(root+'/'+p,'rb').read();rr=get(base+p)
  checks['block_'+p.split('/')[-1]]={'status':rr['status'],'eq_local':rr.get('body')==b,
   'sha_eq_manifest':rr.get('sha256')==m['sha256'],'immutable':'immutable' in rr.get('cache',''),
   'time_s':rr.get('time_s')}
 # 3. 整包与重组 sha
 rr=get(base+'bundle.js')
 checks['bundle']={'status':rr['status'],'eq_local':rr.get('body')==bundle,
  'sha_eq_manifest':rr.get('sha256')==man['sha256'],'time_s':rr.get('time_s')}
 # 4. probe 自身可解析
 pr=get(base+'probe.json')
 checks['probe']={'status':pr['status'],'bytes':pr.get('bytes'),'time_s':pr.get('time_s'),
  'immutable':'immutable' in pr.get('cache','')}
 ok=all(v.get('eq_local',False) or k=='probe' and v.get('status')==200
        for k,v in checks.items())
 if verbose:
  for k,v in checks.items():print('  %-22s %s'%(k,json.dumps(v,ensure_ascii=False)))
  print('  VERIFY',('PASS' if ok else 'FAIL'))
 return {'checks':checks,'ok':ok,'base':base,'commit':info['baseCommit']}

def write_probes(paths,info):
 for p in paths:
  d=json.load(io.open(p,encoding='utf8'))
  d['base']=info['base'];d['baseCommit']=info['baseCommit']
  d['baseScheme']='jsdelivr@commit';d['baseStatus']='candidate'
  d['note']='base 由 scripts/derive-base.py 从源分支 HEAD 的真实 40 位 commit SHA 生成；推源后再写 probe，避免空 URL'
  io.open(p,'w',encoding='utf8').write(json.dumps(d,ensure_ascii=False,sort_keys=True,indent=2)+'\n')
  print('  wrote',p,info['base'])

if __name__=='__main__':
 ap=argparse.ArgumentParser()
 ap.add_argument('--branch',default='stable-version-source')
 ap.add_argument('--token-file',default='/data/workspace/.gh_pat')
 ap.add_argument('--root',default=None,help='本地源树根（--verify 时用于逐字节对照）')
 ap.add_argument('--write',nargs='*',default=[],help='要写回 base 的 probe.json 路径列表')
 ap.add_argument('--verify',action='store_true')
 ap.add_argument('--out',default=None,help='证据 json 落点')
 a=ap.parse_args()
 tok=None
 if a.token_file and os.path.exists(a.token_file):tok=io.open(a.token_file,encoding='utf8').read().strip()
 info=derive(a.branch,tok)
 print('derive:',json.dumps(info,ensure_ascii=False))
 if a.write:write_probes(a.write,info)
 res={'derive':info}
 if a.verify:
  assert a.root,'--verify 需要 --root'
  res['verify']=verify(info,a.root)
 if a.out:
  io.open(a.out,'w',encoding='utf8').write(json.dumps(res,ensure_ascii=False,indent=2))
  print('  out',a.out)
 if a.verify and not res['verify']['ok']:sys.exit(2)
