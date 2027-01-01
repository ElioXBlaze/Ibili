# -*- coding: utf8 -*-
import json,time,io
from playwright.sync_api import sync_playwright
L='/data/workspace/elio/r10_3/Ibili.preview.user.js'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context();pg=c.new_page();pg.add_init_script(path=L)
 pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
 for i in range(100):
  try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
  except Exception:j={}
  if j.get('phase')=='done':break
  time.sleep(1)
 v=pg.evaluate("""()=>{var j={};try{j=JSON.parse(document.documentElement.getAttribute('data-ib-boot')||'{}')}catch(e){}
  var m=j.modules||{},k=Object.keys(m);
  return {keys:k.length,samples:k.slice(0,3).map(function(x){return {k:x,type:typeof m[x],val:m[x]}}),
   linkage:j.linkage,warn:(j.warn||[]).length};}""")
 io.open('/data/workspace/elio/r10_6/modules_structure.json','w').write(json.dumps(v,ensure_ascii=False,indent=2))
 print(json.dumps(v,ensure_ascii=False,indent=2)[:1600])
 b.close()
