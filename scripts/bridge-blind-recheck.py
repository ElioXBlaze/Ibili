# -*- coding: utf8 -*-
"""10.3 隔离世界桥逻辑级双盲：真 Chromium + 真 B 站 + 脚本版启动器。
A 直连 page world；B 模拟 Stay 形态（DOM 共享、JS 世界分离、unsafeWindow 指向 page realm）；
C 桥缺失负对照。只做逻辑级，不冒充 iOS Safari + Stay 真机。"""
import json,time,io
from playwright.sync_api import sync_playwright
L='/data/workspace/elio/r10_3/Ibili.preview.user.js';R='/data/workspace/elio/r10_3'
src=io.open(L,encoding='utf8').read()
PROBE="""(()=>{var de=document.documentElement,j={};
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var cs=getComputedStyle(de);
 return {phase:j.phase,req:j.req,world:j.world,modules:j.modules?Object.keys(j.modules).length:0,
  linkage:j.linkage,glass:j.glass,warn:j.warn,glassTargets:j.glassTargets,assembled:j.assembled,
  var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
  settings:!!window.__IB_SETTINGS__,
  headerBf:(function(){var e=document.querySelector('.bili-header__bar');return e?getComputedStyle(e).backdropFilter:null})(),
  checks:j.checks,err:j.err,notice:j.notice,stringifyErr:j.stringifyErr,selftest:de.getAttribute('data-ib-selftest')};})()"""
def wrapper(bridge):
 b=bridge if bridge else 'undefined'
 return ("(function(){var fake={};try{var f=new Function('window','unsafeWindow','document',"
   +json.dumps(src)+" + '\\n;');f(fake,"+b+",document);}"
   "catch(e){document.documentElement.setAttribute('data-ib-selftest',String(e));}})();")
out={'t0':time.time(),'cases':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,
   args=['--no-sandbox','--disable-dev-shm-usage'])
 for tag,bridge in [('A-page-or-direct',None),('B-isolated-unsafeWindow-bridge','window'),('C-bridge-missing','')]:
  c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page()
  if tag.startswith('A'):pg.add_init_script(path=L)
  else:pg.add_init_script(script=wrapper(bridge))
  t0=time.time();r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
  for i in range(100):
   try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
   except Exception:j={}
   if j.get('phase')=='done':break
   time.sleep(1)
  v=pg.evaluate(PROBE);v['tag']=tag;v['http']=r.status if r else None
  v['elapsed']=round(time.time()-t0,1);out['cases'].append(v)
  print(tag,json.dumps({k:v[k] for k in ['http','elapsed','phase','world','req','modules','syms','settings','elastic','headerBf','assembled','selftest']},ensure_ascii=False))
  print('   glass',json.dumps(v['glass'],ensure_ascii=False),'linkage',json.dumps({k:v['linkage'][k] for k in ['total','ok','missing']} if v['linkage'] else None),'warn',(v['warn'] or [])[:3])
  c.close()
 b.close()
io.open(R+'/bridge_blind.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('elapsed',round(time.time()-out['t0'],1))
