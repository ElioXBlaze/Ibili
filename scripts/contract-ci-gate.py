#!/usr/bin/env python3
# -*- coding: utf8 -*-
"""10.9 落地一：清单结构门控的真 CI 化（dispatch-only、完全离线、可重复复现）。
与 10.8 的 contract-negative.py 同真值，但主文档 / probe / branches / 清单 / 27 块
全部由 page.route 从本地 checkout 注入，不访问真 B 站、不依赖出口策略。
三场景：现行清单正对照、旧 19 段 sha 自洽负对照、只改 schema 负对照。"""
from __future__ import annotations
import argparse,hashlib,io,json,os,time,sys
from playwright.sync_api import sync_playwright
def sha(b):return hashlib.sha256(b).hexdigest()
HEAD='8fe3d296aca0248ed38533a2b9682ba66cb0b2c3'
FIXTURE="""<!doctype html><html><head><meta charset="utf-8"><title>elio contract fixture</title></head>
<body><div class="bili-header__bar">header</div><div class="ib-panel">panel</div></body></html>"""
def make_old(m0,schema,launcher,source,count,first,segments):
 m=json.loads(json.dumps(m0,ensure_ascii=False))
 m['schema']=schema;m['launcherVersion']=launcher;m['sourceVersion']=source;m['count']=count
 m['paths']={'1':first}
 m['modules']=[{'order':i+1,'path':'modules/c%03d.js'%(i+1),
                'sha256':m0['modules'][i]['sha256'],'provides':[],'cssIds':[],
                'executable':True} for i in range(segments)]
 return json.dumps(m,ensure_ascii=False,separators=(',',':')).encode()
def probe_for(p0,mb,base):
 p=json.loads(json.dumps(p0,ensure_ascii=False))
 p['base']=base;p['baseCommit']=HEAD;p['manifestSha256']=sha(mb)
 return json.dumps(p,ensure_ascii=False).encode()
PROBE_JS="""(()=>{var de=document.documentElement,j={};
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var st=document.getElementById('ib-launcher-status');
 return {phase:j.phase,req:j.req,contract:j.contract,checks:j.checks,
  warn:j.warn,notice:st?st.textContent:null,base:j.base,head:j.head,
  edgeBust:j.edgeBust,mode:j.mode,assembled:j.assembled,linkageTicks:j.linkageTicks,
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length};})()"""
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--launcher',required=True);ap.add_argument('--manifest',required=True)
 ap.add_argument('--probe',required=True);ap.add_argument('--segments',required=True)
 ap.add_argument('--out',required=True);ap.add_argument('--ci',action='store_true')
 a=ap.parse_args()
 L=io.open(a.launcher,'rb').read().decode('utf8')
 m0=json.load(io.open(a.manifest,encoding='utf8'));mb0=io.open(a.manifest,'rb').read()
 p0=json.load(io.open(a.probe,encoding='utf8'))
 segdir=a.segments
 old19=make_old(m0,'ib.modules.elio.v1','1.0.0.0','3.0.0.0',19,'modules/c001.js',19)
 schem=make_old(m0,'ib.modules.elio.v3',m0['launcherVersion'],m0['sourceVersion'],m0['count'],m0['paths']['1'],m0['count'])
 BASE='https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+HEAD+'/'
 CASES=[('N0_current',mb0,probe_for(p0,mb0,BASE),'done'),
        ('N1_old19',old19,probe_for(p0,old19,BASE),'incompatible'),
        ('N2_schema_only',schem,probe_for(p0,schem,BASE),'incompatible')]
 out={'t0':time.time(),'tool':'elio.contract-ci-gate.v1','cases':[]}
 with sync_playwright() as p:
  kw={}
  if os.environ.get('CHROME_PATH'):kw['executable_path']=os.environ['CHROME_PATH']
  b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],**kw)
  for tag,mb,pb,expect in CASES:
   e={'tag':tag,'expect':expect,'t0':time.time()}
   c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page()
   pg.add_init_script(script=L)
   def route(rt):
    u=rt.request.url
    if u.endswith('/probe.json'):
     rt.fulfill(status=200,content_type='application/json',body=pb);return
    if u.endswith('/modules/manifest.json'):
     rt.fulfill(status=200,content_type='text/plain',body=mb);return
    if 'api.github.com/repos/' in u and '/branches/' in u:
     rt.fulfill(status=200,content_type='application/json',
                body=json.dumps({'commit':{'sha':HEAD}}).encode());return
    if '/modules/' in u and u.endswith('.js'):
     name=u.rsplit('/modules/',1)[1]
     f=os.path.join(segdir,name)
     if os.path.isfile(f):
      rt.fulfill(status=200,content_type='text/plain',body=io.open(f,'rb').read());return
     rt.fulfill(status=200,content_type='text/plain',body=b'');return
    if u.startswith('https://www.bilibili.com'):
     rt.fulfill(status=200,content_type='text/html',body=FIXTURE.encode());return
    rt.fulfill(status=200,content_type='text/plain',body=b'')
   pg.route('**/*',route)
   try:
    r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=30000)
    e['http']=r.status if r else None
    for i in range(40):
     try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
     except Exception:j={}
     if j.get('phase') in ('done','incompatible','integrity','unsupported','error'):break
     time.sleep(.25)
    e.update(pg.evaluate(PROBE_JS))
   except Exception as ex:e['err']=str(ex)[:250]
   e['elapsed']=round(time.time()-e['t0'],1)
   # 结构断言（CI 可重复复现的核心，不放宽）
   ck=[]
   ck.append(('phase',e.get('phase')==expect,str(e.get('phase'))))
   if tag=='N0_current':
    ck.append(('contract.ok',bool((e.get('contract') or {}).get('ok')),str(e.get('contract'))))
    ck.append(('assembled',(e.get('assembled') or 0)>0,str(e.get('assembled'))))
    ck.append(('syms',(e.get('syms') or 0)>0,str(e.get('syms'))))
   else:
    co=e.get('contract') or {}
    ck.append(('contract.ok=false',co.get('ok') is False,str(co)))
    ck.append(('why',bool(co.get('why')),str(co.get('why'))))
    ck.append(('visible',bool(e.get('notice')) and '不兼容' in (e.get('notice') or ''),str(e.get('notice'))[:90]))
    ck.append(('no-assembly',e.get('assembled') is None and (e.get('syms') or 0)==0,
               'assembled=%s syms=%s'%(e.get('assembled'),e.get('syms'))))
    if tag=='N1_old19':ck.append(('why-6',len(co.get('why') or [])==6,str(co.get('why'))))
    if tag=='N2_schema_only':ck.append(('why-schema-only',(co.get('why') or [])==['schema=ib.modules.elio.v3'],str(co.get('why'))))
   e['checks']=[{'name':n,'ok':bool(o),'detail':d} for n,o,d in ck]
   e['verdict']='PASS' if all(x['ok'] for x in e['checks']) else 'FAIL'
   out['cases'].append(e)
   print(tag,e['verdict'],json.dumps({k:e.get(k) for k in ['phase','req','contract','notice','assembled','syms','elapsed']},ensure_ascii=False)[:520],flush=True)
   c.close()
  b.close()
 bad=[x for x in out['cases'] if x['verdict']!='PASS']
 out['summary']={'total':len(out['cases']),'pass':len(out['cases'])-len(bad),'fail':len(bad),
                 'elapsed':round(time.time()-out['t0'],1)}
 io.open(a.out,'w',encoding='utf8').write(json.dumps(out,ensure_ascii=False,indent=2))
 if a.ci:
  for x in bad:print('::error::[CONTRACTCI] %s %s'%(x['tag'],json.dumps(x['checks'],ensure_ascii=False)))
  print('::notice::[CONTRACTCI] %s %d/%d'%('PASS' if not bad else 'FAIL',out['summary']['pass'],out['summary']['total']))
 return 1 if bad else 0
if __name__=='__main__':sys.exit(main())
