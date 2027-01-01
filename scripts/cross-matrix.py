# -*- coding: utf8 -*-
"""10.7 协议 5–7 收官：分层交叉态双盲（不做全笛卡尔积）。
变量：桥形态 A直连/B桥/C桥缺席 × 玻璃 开/none；扩展形态 基线/玻璃补片篡改 × 玻璃开。
真 Chromium + 真 B 站，看 R.glass / __IB_GLASS__ / R.linkageTicks 是否误报。"""
import json,time,io,shutil,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
R='/data/workspace/elio/r10_7'
L=R+'/Ibili.preview.user.js'
EXT='/data/workspace/elio/r10_3/ext_final'
src=io.open(L,encoding='utf8').read()
def wrapper(bridge):
 b=bridge if bridge else 'undefined'
 return ("(function(){var fake={};try{var f=new Function('window','unsafeWindow','document',"
   +json.dumps(src)+" + '\\n;');f(fake,"+b+",document);}"
   "catch(e){document.documentElement.setAttribute('data-ib-selftest',String(e));}})();")
PROBE="""(()=>{var de=document.documentElement,j={},cs=getComputedStyle(de);
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var e=document.querySelector('.bili-header__bar'),c=e?getComputedStyle(e):null;
 var g=window.__IB_GLASS__?JSON.parse(JSON.stringify(window.__IB_GLASS__)):null;
 return {phase:j.phase,world:j.world,req:j.req,assembled:j.assembled,
  linkageTicks:j.linkageTicks,linkage:j.linkage,following:j.linkageFollowing,
  glass:j.glass,extGlass:g,warn:(j.warn||[]).length,
  var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),cls:de.className,
  bf:c?c.backdropFilter:null,elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  roots:(function(){var k=0;try{document.querySelectorAll('*').forEach(function(el){
   if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))k++})}catch(e){}return k})(),
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
  settings:!!window.__IB_SETTINGS__,selftest:de.getAttribute('data-ib-selftest')};})()"""
out={'t0':time.time(),'cases':[]}
def save(ent):
 out['cases'].append(ent)
 io.open(R+'/cross_matrix.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
 print(ent['tag'],json.dumps({k:ent.get(k) for k in
  ['http','elapsed','phase','world','req','assembled','linkageTicks','linkage','following',
   'glass','extGlass','warn','var1','bf','elastic','roots','syms','selftest']},ensure_ascii=False)[:900],flush=True)
# ---------- 脚本版：3 桥态 × 2 玻璃态 ----------
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,
   args=['--no-sandbox','--disable-dev-shm-usage'])
 for btag,bridge in [('A',None),('B','window'),('C','')]:
  for gtag in ['on','none']:
   tag='S_%s_%s'%(btag,gtag);ent={'tag':tag,'form':'script','bridge':btag,'glass':gtag,'t0':time.time()}
   c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page()
   if btag=='A':pg.add_init_script(path=L)
   else:pg.add_init_script(script=wrapper(bridge))
   try:
    r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
    ent['http']=r.status if r else None
    for i in range(100):
     try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
     except Exception:j={}
     if j.get('phase') in ('done','integrity','error','unsupported'):break
     time.sleep(1)
    try:pg.get_by_text('Skip',exact=True).click(timeout=6000);ent['skip']='clicked'
    except Exception:
     pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""");ent['skip']='dom'
    if gtag=='on':
     pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
      else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
      var de=document.documentElement;de.classList.remove('disable-frosted-glass');
      de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
    else:
     pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
      var de=document.documentElement;de.classList.add('disable-frosted-glass');
      de.style.setProperty('--ib-filter-glass-1','none');}""")
    time.sleep(11)
    ent.update(pg.evaluate(PROBE));ent['elapsed']=round(time.time()-ent['t0'],1)
   except Exception as e:ent['err']=str(e)[:250];ent['elapsed']=round(time.time()-ent['t0'],1)
   save(ent);c.close()
 b.close()
# ---------- 扩展版：2 篡改态 × 玻璃开 ----------
def clone(s,d):
 os.makedirs(d,exist_ok=True)
 for e in os.scandir(s):
  t=os.path.join(d,e.name)
  if e.is_dir(follow_symlinks=False):clone(e.path,t)
  elif e.is_file(follow_symlinks=False):shutil.copyfile(e.path,t)
for tag,tamper in [('X_base',False),('X_glass_tamper',True)]:
 ent={'tag':tag,'form':'extension','glass':'on','tamper':tamper,'t0':time.time()}
 ext=R+'/ext_'+tag;ud='/tmp/ib_ext_107_'+tag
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
   r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
   ent['http']=r.status if r else None
   for i in range(50):
    if pg.evaluate("()=>Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length>90"):break
    time.sleep(1)
   try:pg.get_by_text('Skip',exact=True).click(timeout=6000)
   except Exception:pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""")
   pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
    else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
    var de=document.documentElement;de.classList.remove('disable-frosted-glass');
    de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
   time.sleep(11)
   ent.update(pg.evaluate(PROBE));ent['elapsed']=round(time.time()-ent['t0'],1)
  except Exception as e:ent['err']=str(e)[:250];ent['elapsed']=round(time.time()-ent['t0'],1)
  c.close()
 save(ent)
io.open(R+'/cross_matrix.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),flush=True)
