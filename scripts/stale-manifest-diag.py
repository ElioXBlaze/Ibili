# -*- coding: utf8 -*-
"""10.7 找漏诊断：交叉态首场景出现 19 块 cXXX 旧清单，查 probe/base/head/缓存真值。"""
import json,time,io,urllib.request
from playwright.sync_api import sync_playwright
R='/data/workspace/elio/r10_7';L=R+'/Ibili.preview.user.js'
PROBE="""(()=>{var j={};try{j=JSON.parse(document.documentElement.getAttribute('data-ib-boot')||'{}')}catch(e){}
 return {phase:j.phase,req:j.req,base:j.base,mode:j.mode,head:j.head,edgeBust:j.edgeBust,
  cachePolicy:j.cachePolicy,checks:j.checks,linkage:j.linkage,linkageTicks:j.linkageTicks,
  hit:j.hit,miss:j.miss,fallback:j.fallback,role:j.role,assembled:j.assembled,err:j.err,warn:j.warn};})()"""
out={'t0':time.time(),'net':{},'cases':[]}
# 网络侧真值：RAW probe / @HEAD probe / base 清单
H={'User-Agent':'elio'}
def get(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60) as r:return r.status,r.read()
 except Exception as e:return 'ERR',str(e).encode()
import io as _io
PAT=_io.open('/data/workspace/.gh_pat').read().strip()
s,b=get('https://raw.githubusercontent.com/ElioXBlaze/Ibili/pre-version-source/probe.json')
try:
 p=json.loads(b);out['net']['raw_probe']={'status':s,'base':p.get('base'),'baseCommit':p.get('baseCommit'),'manifestSha256':p.get('manifestSha256')}
except Exception as e:
 out['net']['raw_probe']={'status':s,'err':str(e)[:100],'body':b[:120].decode('utf8','replace')}
 p=json.loads(io.open('/data/workspace/elio/r10_5/truth_probe.json',encoding='utf8').read())
PAT_H={'Authorization':'Bearer '+PAT,'Accept':'application/vnd.github+json','User-Agent':'elio'}
try:
 d=json.load(urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/ElioXBlaze/Ibili/branches/pre-version-source',headers=PAT_H),timeout=60))
 head=d['commit']['sha'];out['net']['head']=head
 s,b=get('https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+head+'/probe.json')
 if s==200:
  p2=json.loads(b);out['net']['head_probe']={'base':p2.get('base'),'baseCommit':p2.get('baseCommit'),'manifestSha256':p2.get('manifestSha256')}
except Exception as e:out['net']['head_err']=str(e)[:150]
for label,base in [('raw_base',p.get('base')),('head_base',out['net'].get('head_probe',{}).get('base'))]:
 if not base:continue
 s,b=get(base+'modules/manifest.json')
 try:
  m=json.loads(b);out['net'][label+'_manifest']={'status':s,'bytes':len(b),'schema':m.get('schema'),'count':m.get('count'),
   'first':m['modules'][0]['path'] if m.get('modules') else None,'sha256':str(m.get('sha256'))[:16]}
 except Exception as e:out['net'][label+'_manifest']={'status':s,'err':str(e)[:120]}
print(json.dumps(out['net'],ensure_ascii=False,indent=2),flush=True)
# 真机两次独立运行
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for run in range(2):
  c=b.new_context();pg=c.new_page();pg.add_init_script(path=L)
  t0=time.time();r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
  for i in range(100):
   try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
   except Exception:j={}
   if j.get('phase') in ('done','integrity','error'):break
   time.sleep(1)
  v=pg.evaluate(PROBE);v['run']=run;v['http']=r.status if r else None;v['elapsed']=round(time.time()-t0,1)
  out['cases'].append(v)
  print('RUN',run,json.dumps({k:v.get(k) for k in ['http','elapsed','phase','req','base','mode','head','edgeBust','hit','miss','fallback','assembled','err']},ensure_ascii=False),flush=True)
  print('  linkage',json.dumps({k:v['linkage'].get(k) for k in ['total','ok','missing','ticks']} if v.get('linkage') else None),'first',(v.get('linkage') or {}).get('segments',[None])[0],flush=True)
  io.open(R+'/stale_manifest_diag.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  c.close()
 b.close()
io.open(R+'/stale_manifest_diag.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
