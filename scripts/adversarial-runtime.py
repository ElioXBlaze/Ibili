# -*- coding: utf8 -*-
"""10.5 协议 5–7：运行时对抗与沙盒双盲（精确 fulfill，不发二次真请求）。
真 Chromium + 真 B 站 + 现网 2.0.0.0 启动器；每个场景全新 context 清 IDB 缓存。
只改一个变量注入缺陷，验证三层门控 / headChallenge / 块 sha 是否真的拒绝或兜住。
P0、P1 无干预正对照；T* 为反例。不写仓库、不代签。"""
import json,time,io,hashlib
from playwright.sync_api import sync_playwright
L='/data/workspace/elio/r10_3/Ibili.preview.user.js';R='/data/workspace/elio/r10_5'
probe=io.open(R+'/truth_probe.json',encoding='utf8').read()
man=io.open(R+'/truth_manifest.json',encoding='utf8').read()
meta=json.load(io.open(R+'/truth_meta.json',encoding='utf8'))
HEAD=meta['head'];BASE=meta['base'];FIRST=meta['first']['path']
sha=lambda s:hashlib.sha256(s.encode('utf8')).hexdigest()
# 离线构造合谋篡改（probe 与 manifest 同时改，绕过第一层）
d4=json.loads(man);d4['modules'][0]['sha256']='0'*64
T4_MAN=json.dumps(d4,ensure_ascii=False,indent=2);T4_SHA=sha(T4_MAN)
d5=json.loads(man);d5['sha256']='f'*64
T5_MAN=json.dumps(d5,ensure_ascii=False,indent=2);T5_SHA=sha(T5_MAN)
def probe_edit(mode,which):
    d=json.loads(probe)
    if which=='raw' and mode=='T1_raw_probe_sha':d['manifestSha256']='0'*64
    if which=='head':
        if mode=='T2_head_probe_sha':d['manifestSha256']='0'*64
        elif mode=='T4_collude_block':d['manifestSha256']=T4_SHA
        elif mode=='T5_collude_assembly':d['manifestSha256']=T5_SHA
        elif mode=='T7_old_base':
            d['base']='https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@faf511790533/'
            d['baseCommit']=HEAD   # 关掉二次挑战，单独验旧清单门控
        elif mode=='T8_fake_baseCommit':d['baseCommit']='f'*40
    return json.dumps(d,ensure_ascii=False,indent=2)
PROBE_JS="""(()=>{var de=document.documentElement,j={};
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var cs=getComputedStyle(de);
 return {phase:j.phase,req:j.req,world:j.world,mode:j.mode,edgeBust:j.edgeBust,head:j.head,
  base:j.base,checks:j.checks,bad:j.bad,warn:j.warn,err:j.err,assembled:j.assembled,
  hit:j.hit,miss:j.miss,fallback:j.fallback,role:j.role,glass:j.glass,
  modules:j.modules?Object.keys(j.modules).length:0,
  var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  notice:(document.getElementById('ib-launcher-status')||{}).textContent||null,
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length};})()"""
def ful(route,text,ct):
    route.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':ct,
        'cache-control':'no-store','x-elio':'adversarial-10.5'},body=text)
def attach(pg,mode):
    def hraw(route):ful(route,probe_edit(mode,'raw'),'application/json; charset=utf-8')
    def hhead(route):ful(route,probe_edit(mode,'head'),'application/json; charset=utf-8')
    def hman(route):
        t=man
        if mode=='T3_manifest_only':t=man+'\n'
        elif mode=='T4_collude_block':t=T4_MAN
        elif mode=='T5_collude_assembly':t=T5_MAN
        ful(route,t,'application/json; charset=utf-8')
    def hblk(route):
        t=route.request.url
        # 块真值从本地 27 段取（与 @commit 清单同源同字节）
        p='/data/workspace/elio/r10_1/out/'+sorted(__import__('os').listdir('/data/workspace/elio/r10_1/out'))[0] if False else None
        ful(route,BLOCK+'\\n/*elio-10.5-tamper*/','application/javascript; charset=utf-8')
    pg.route('**/pre-version-source/probe.json*',hraw)
    pg.route('**/Ibili@'+HEAD+'/probe.json*',hhead)
    pg.route('**/modules/manifest.json*',hman)
    if mode=='T6_block_body':pg.route('**/'+FIRST.split('/')[-1]+'*',hblk)
MODES=['P0_clean','T1_raw_probe_sha','T2_head_probe_sha','T3_manifest_only',
       'T4_collude_block','T5_collude_assembly','T6_block_body','T7_old_base',
       'T8_fake_baseCommit','P1_clean']
# 第一个块的真实字节（本地 27 段中与清单 path 对应）
import zipfile,os
BLOCK=None
outseg='/data/workspace/elio/r10_1/out'
cand=[x for x in os.listdir(outseg) if x.endswith('.js')]
for x in cand:
    if x==FIRST.split('/')[-1]:BLOCK=io.open(outseg+'/'+x,encoding='utf8').read()
if BLOCK is None:
    print('WARN first block local file not found',FIRST,cand[:10]);BLOCK=''
out={'t0':time.time(),'modes':MODES,'truth':{'head':HEAD,'base':BASE,'first':FIRST,
    'probe_bytes':len(probe.encode()),'manifest_bytes':len(man.encode()),
    'manifest_sha':sha(man),'probe_manifest_sha':json.loads(probe)['manifestSha256'],
    'block_bytes':len(BLOCK.encode())},'cases':[],'errors':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,
   args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in MODES:
  c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page();pg.add_init_script(path=L)
  if mode not in ('P0_clean','P1_clean'):attach(pg,mode)
  ent={'mode':mode,'t0':time.time()}
  try:
   r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
   ent['http']=r.status if r else None
   for i in range(90):
    try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
    except Exception:j={}
    if j.get('phase') in ('done','integrity','error','unsupported','incompatible'):break
    time.sleep(1)
   ent.update(pg.evaluate(PROBE_JS));ent['elapsed']=round(time.time()-ent['t0'],1)
  except Exception as e:
   ent['err_run']=str(e)[:300];out['errors'].append(mode+': '+str(e)[:200])
  out['cases'].append(ent)
  io.open(R+'/adversarial_runtime.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  print(mode,json.dumps({k:ent.get(k) for k in
    ['http','elapsed','phase','edgeBust','req','assembled','modules','syms','elastic','warn','err','bad']},ensure_ascii=False),flush=True)
  print('   checks',json.dumps(ent.get('checks'),ensure_ascii=False)[:420],flush=True)
  c.close()
 b.close()
io.open(R+'/adversarial_runtime.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
