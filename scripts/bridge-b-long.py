# -*- coding: utf8 -*-
import json,time,io
from playwright.sync_api import sync_playwright
L='/data/workspace/elio/r10_2/Ibili.preview.user.js';src=io.open(L,encoding='utf8').read()
wrap=("(function(){var fake={};try{var f=new Function('window','unsafeWindow','document',"
      +json.dumps(src)+" + '\\n;');f(fake,window,document);}"
      "catch(e){document.documentElement.setAttribute('data-ib-selftest',String(e));}})();")
out={'t0':time.time(),'samples':[],'errors':[],'console':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context();pg=c.new_page();pg.add_init_script(script=wrap)
 pg.on('pageerror',lambda e:out['errors'].append(str(e)[:300]))
 pg.on('console',lambda m:out['console'].append(m.text[:160]) if 'Ibili' in m.text else None)
 r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000);out['http']=r.status if r else None
 for i in range(20):
  v=pg.evaluate("""()=>{var j={};try{j=JSON.parse(document.documentElement.getAttribute('data-ib-boot')||'{}')}catch(e){}
   return {phase:j.phase,world:j.world,req:j.req,assembled:j.assembled,err:j.err,
    modules:j.modules?Object.keys(j.modules).length:0,glass:j.glass,
    notice:(document.getElementById('ib-launcher-status')||{}).textContent||null,
    syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
    selftest:document.documentElement.getAttribute('data-ib-selftest')}}""")
  v['t']=round(time.time()-out['t0'],1);out['samples'].append(v)
  print(v['t'],json.dumps({k:v[k] for k in ['phase','world','req','assembled','err','modules','syms','notice','selftest']},ensure_ascii=False))
  if v['phase']=='done':break
  time.sleep(10)
 b.close()
io.open('/data/workspace/elio/r10_3/bridge_b_long.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('errors',out['errors'][:6]);print('console',out['console'][:10])
