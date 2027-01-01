# -*- coding: utf8 -*-
"""10.6：linkage 相位敏感双盲。真 Chromium + 真 B 站 + 现网启动器，
3 次独立运行 × done 后 0/1/2/4/8/16/32s 多时点采样，分清探测太早 vs 真缺失。"""
import json,time,io
from playwright.sync_api import sync_playwright
L='/data/workspace/elio/r10_3/Ibili.preview.user.js';R='/data/workspace/elio/r10_6'
PROBE="""(()=>{var de=document.documentElement,j={};
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var mods=j.modules||{},names=Object.keys(mods),ok=0,miss=0;
 names.forEach(function(k){var v=mods[k];if(v&&v.ok)ok++;else if(v)miss++});
 var lk=j.linkage||null;
 return {phase:j.phase,world:j.world,req:j.req,assembled:j.assembled,
  linkage:lk,mods:names.length,modsOk:ok,modsMiss:miss,
  warn:(j.warn||[]).length,warnSample:(j.warn||[]).slice(0,3),
  glass:j.glass,syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  settings:!!window.__IB_SETTINGS__,
  notice:(document.getElementById('ib-launcher-status')||{}).textContent||null};})()"""
out={'t0':time.time(),'points':[0,1,2,4,8,16,32],'runs':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,
   args=['--no-sandbox','--disable-dev-shm-usage'])
 for run in range(3):
  c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page();pg.add_init_script(path=L)
  t0=time.time();r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
  for i in range(100):
   try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
   except Exception:j={}
   if j.get('phase')=='done':break
   time.sleep(1)
  ent={'run':run,'http':r.status if r else None,'doneAt':round(time.time()-t0,1),'samples':[]}
  base=time.time();prev=0
  for pt in out['points']:
   if pt>prev:time.sleep(pt-prev)
   prev=pt
   v=pg.evaluate(PROBE);v['pt']=pt;v['t']=round(time.time()-t0,1);ent['samples'].append(v)
   print('R%d@%ds'%(run,pt),'linkage',json.dumps(v['linkage'],ensure_ascii=False),
     'modsOk',v['modsOk'],'modsMiss',v['modsMiss'],'warn',v['warn'],'syms',v['syms'],flush=True)
  out['runs'].append(ent)
  io.open(R+'/linkage_phase_blind.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  c.close()
 b.close()
io.open(R+'/linkage_phase_blind.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
