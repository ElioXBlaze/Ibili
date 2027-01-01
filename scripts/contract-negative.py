# -*- coding: utf8 -*-
"""10.8 真机旧清单负对照：拦截 probe / 清单，喂 10.7 的 19 段 cXXX 旧切分，
probe.manifestSha256 与注入清单字节自洽（三层 sha 会诚实通过），
验新版启动器的结构真值门控是否停装并给可见 incompatible 提示。"""
import json,time,io,hashlib
from playwright.sync_api import sync_playwright
R='/data/workspace/elio/r10_8';L=R+'/Ibili.preview.user.js'
M=json.load(io.open('/data/workspace/elio/r10_5/truth_manifest.json',encoding='utf8'))
P=json.load(io.open('/data/workspace/elio/r10_5/truth_probe.json',encoding='utf8'))
HEAD='8fe3d296aca0248ed38533a2b9682ba66cb0b2c3'
BASE='https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+HEAD+'/'
def sha(b):return hashlib.sha256(b).encode() if isinstance(b,bytes) else hashlib.sha256(b.encode()).hexdigest()
def make_old(schema,launcher,source,count,first,segments):
 m=json.loads(json.dumps(M,ensure_ascii=False))
 m['schema']=schema;m['launcherVersion']=launcher;m['sourceVersion']=source;m['count']=count
 m['paths']={'1':first}
 m['modules']=[{'order':i+1,'path':'modules/c%03d.js'%(i+1),'sha256':M['modules'][i]['sha256'],
                'provides':[],'cssIds':[],'executable':True} for i in range(segments)]
 return json.dumps(m,ensure_ascii=False,separators=(',',':')).encode()
CASES=[
 ('N0_current',None),
 ('N1_old19',make_old('ib.modules.elio.v1','1.0.0.0','3.0.0.0',19,'modules/c001.js',19)),
 ('N2_schema_only',make_old('ib.modules.elio.v3','2.0.0.0','4.4.0.0',27,'modules/asset-layer.a.js',27)),
]
def probe_for(manifest_bytes):
 p=json.loads(json.dumps(P,ensure_ascii=False))
 p['base']=BASE;p['baseCommit']=HEAD
 p['manifestSha256']=hashlib.sha256(manifest_bytes).hexdigest()
 return json.dumps(p,ensure_ascii=False).encode()
PROBE_JS="""(()=>{var de=document.documentElement,j={};
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var st=document.getElementById('ib-launcher-status');
 return {phase:j.phase,req:j.req,contract:j.contract,checks:j.checks,
  warn:j.warn,notice:st?st.textContent:null,noticeAttr:st?st.getAttribute('data-ib-notice'):null,
  base:j.base,head:j.head,edgeBust:j.edgeBust,mode:j.mode,assembled:j.assembled,
  linkageTicks:j.linkageTicks,syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length};})()"""
out={'t0':time.time(),'cases':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,
   args=['--no-sandbox','--disable-dev-shm-usage'])
 for tag,mb in CASES:
  ent={'tag':tag,'t0':time.time()}
  c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page();pg.add_init_script(path=L)
  if mb is not None:
   pb=probe_for(mb)
   def route(rt):
    u=rt.request.url
    if u.endswith('/probe.json'):rt.fulfill(status=200,content_type='application/json',body=pb);return
    if u.endswith('/modules/manifest.json'):rt.fulfill(status=200,content_type='text/plain',body=mb);return
    rt.continue_()
   pg.route('**/*',route)
   ent['probe_manifestSha']=json.loads(pb)['manifestSha256'][:20]
   ent['injected_bytes']=len(mb)
  try:
   r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
   ent['http']=r.status if r else None
   for i in range(80):
    try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
    except Exception:j={}
    if j.get('phase') in ('done','incompatible','integrity','unsupported','error'):break
    time.sleep(1)
   ent.update(pg.evaluate(PROBE_JS))
  except Exception as e:ent['err']=str(e)[:250]
  ent['elapsed']=round(time.time()-ent['t0'],1)
  out['cases'].append(ent)
  io.open(R+'/contract_negative.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  print(tag,json.dumps({k:ent.get(k) for k in ['http','elapsed','phase','req','contract','warn','notice','base','head','edgeBust','assembled','syms','probe_manifestSha']},ensure_ascii=False)[:1000],flush=True)
  c.close()
 b.close()
io.open(R+'/contract_negative.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
