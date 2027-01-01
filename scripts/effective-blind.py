# -*- coding: utf8 -*-
"""10.8 生效态真机复验：脚本版玻璃开/关 + 扩展版基线/TARGETS=[] 篡改，
读 R.glass 与 __IB_GLASS__ 的 hits / effective，专验 10.7 的误报是否消失。"""
import json,time,io,shutil,os
from playwright.sync_api import sync_playwright
R='/data/workspace/elio/r10_8';L=R+'/Ibili.preview.user.js';EXT=R+'/ext_108_build'
PROBE="""(()=>{var de=document.documentElement,j={},cs=getComputedStyle(de);
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var e=document.querySelector('.bili-header__bar'),c=e?getComputedStyle(e):null;
 var g=window.__IB_GLASS__?JSON.parse(JSON.stringify(window.__IB_GLASS__)):null;
 return {phase:j.phase,req:j.req,contract:j.contract,glass:j.glass,extGlass:g,
  var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  bf:c?c.backdropFilter:null,elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length};})()"""
out={'t0':time.time(),'cases':[]}
def save(e):
 out['cases'].append(e);io.open(R+'/effective_blind.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
 print(e['tag'],json.dumps({k:e.get(k) for k in ['http','elapsed','phase','contract','glass','extGlass','var1','bf','elastic','syms']},ensure_ascii=False)[:900],flush=True)
def clone(s,d):
 os.makedirs(d,exist_ok=True)
 for x in os.scandir(s):
  t=os.path.join(d,x.name)
  if x.is_dir(follow_symlinks=False):clone(x.path,t)
  elif x.is_file(follow_symlinks=False):shutil.copyfile(x.path,t)
# 脚本版
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for tag,on in [('S_glass_on',True),('S_glass_none',False)]:
  e={'tag':tag,'form':'script','t0':time.time()}
  c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page();pg.add_init_script(path=L)
  try:
   r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000);e['http']=r.status if r else None
   for i in range(100):
    try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
    except Exception:j={}
    if j.get('phase') in ('done','incompatible','integrity','error'):break
    time.sleep(1)
   try:pg.get_by_text('Skip',exact=True).click(timeout=6000)
   except Exception:pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""")
   if on:
    pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
     else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
     var de=document.documentElement;de.classList.remove('disable-frosted-glass');
     de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
   else:
    pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
     var de=document.documentElement;de.classList.add('disable-frosted-glass');
     de.style.setProperty('--ib-filter-glass-1','none');}""")
   time.sleep(11);e.update(pg.evaluate(PROBE))
  except Exception as ex:e['err']=str(ex)[:250]
  e['elapsed']=round(time.time()-e['t0'],1);save(e);c.close()
 b.close()
# 扩展版
for tag,tamper in [('X_base',False),('X_glass_tamper',True)]:
 e={'tag':tag,'form':'extension','tamper':tamper,'t0':time.time()}
 ext=R+'/ext_'+tag;ud='/tmp/ib_eff_108_'+tag
 shutil.rmtree(ext,ignore_errors=True);clone(EXT,ext)
 if tamper:
  p=ext+'/glass-scope.js';s=io.open(p,encoding='utf8').read()
  a='var TARGETS = [".bili-header__bar", ".bili-header__banner", ".bili-header__channel", "[class*=\\"ib-dock\\"]", "[class*=\\"dock-item\\"]", ".ib-panel", ".ib-card-actions", ".bili-video-card", ".bili-video-card__info", ".ib-settings-surface", ".settings-primary-navigation__surface", ".ib-stage"];'
  assert a in s;io.open(p,'w',encoding='utf8').write(s.replace(a,'var TARGETS = [];'))
 shutil.rmtree(ud,ignore_errors=True)
 with sync_playwright() as p:
  c=p.chromium.launch_persistent_context(ud,executable_path='/usr/local/bin/chromium',headless=False,
    args=['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+ext,'--load-extension='+ext],
    viewport={'width':1280,'height':800})
  pg=c.pages[0] if c.pages else c.new_page()
  try:
   r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000);e['http']=r.status if r else None
   for i in range(50):
    if pg.evaluate("()=>Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length>90"):break
    time.sleep(1)
   try:pg.get_by_text('Skip',exact=True).click(timeout=6000)
   except Exception:pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""")
   pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
    else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
    var de=document.documentElement;de.classList.remove('disable-frosted-glass');
    de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
   time.sleep(11);e.update(pg.evaluate(PROBE))
  except Exception as ex:e['err']=str(ex)[:250]
  c.close()
 e['elapsed']=round(time.time()-e['t0'],1);save(e)
io.open(R+'/effective_blind.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
