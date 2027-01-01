# -*- coding: utf8 -*-
"""10.3 扩展版补玻璃真机双盲：persistent context 解包加载（非 add_init_script），真 B 站。"""
import json,time,io,shutil
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
EXT='/data/workspace/elio/r10_3/ext_final';UD='/tmp/ib_ext_profile_103';R='/data/workspace/elio/r10_3'
shutil.rmtree(UD,ignore_errors=True)
args=['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+EXT,'--load-extension='+EXT]
PROBE="""(()=>{var de=document.documentElement,cs=getComputedStyle(de);
 var g=window.__IB_GLASS__||null,st=window.__IB_SETTINGS__;
 var out={cls:de.className,var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  enable:st&&st.value?st.value.enableFrostedGlass:null,glass:g?JSON.parse(JSON.stringify(g)):null,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,elasticRoots:0,
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
  targets:{}};
 var T=['.bili-header__bar','.bili-video-card','.ib-settings-surface','.ib-stage'];
 try{document.querySelectorAll('*').forEach(function(el){if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))out.elasticRoots++})}catch(e){}
 T.forEach(function(s){try{var ns=document.querySelectorAll(s),e=ns[0],c=e?getComputedStyle(e):null;
  out.targets[s]={n:ns.length,bf:c?c.backdropFilter||c.webkitBackdropFilter:null,bg:c?c.backgroundColor:null}}catch(e){}});
 return out;})()"""
out={'t0':time.time(),'phases':[],'console':[]}
with sync_playwright() as p:
 c=p.chromium.launch_persistent_context(UD,executable_path='/usr/local/bin/chromium',headless=False,
   args=args,viewport={'width':1440,'height':900})
 pg=c.pages[0] if c.pages else c.new_page()
 pg.on('console',lambda m: out['console'].append(m.text[:160]) if 'Ibili' in m.text else None)
 r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
 out['http']=r.status if r else None
 for i in range(40):
  if pg.evaluate("()=>!!window.__IB_GLASS__ && Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length>90"):break
  time.sleep(1)
 try:pg.get_by_text('Skip',exact=True).click(timeout=8000)
 except Exception:pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""")
 time.sleep(8)
 def snap(tag,shot):
  v=pg.evaluate(PROBE);v['tag']=tag;v['t']=round(time.time()-out['t0'],1)
  pg.screenshot(path=R+'/'+shot);v['shot']=shot;out['phases'].append(v)
  print(tag,json.dumps({k:v[k] for k in ['t','cls','var1','enable','elastic','elasticRoots','syms','glass']},ensure_ascii=False))
  print('  targets',json.dumps(v['targets'],ensure_ascii=False))
  return v
 A=snap('A-扩展版基线','extg_A.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
  else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
  var de=document.documentElement;de.classList.remove('disable-frosted-glass');
  de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
 time.sleep(10);B=snap('B-扩展版开启','extg_B.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
  document.documentElement.classList.add('disable-frosted-glass');}""")
 time.sleep(10);C=snap('C-扩展版关闭','extg_C.png')
 c.close()
def diff(a,b):
 i1=Image.open(R+'/'+a).convert('RGB');i2=Image.open(R+'/'+b).convert('RGB')
 d=ImageChops.difference(i1,i2);return {'changedPixels':sum(1 for p in d.getdata() if sum(p)>24),'bbox':d.getbbox()}
out['diff']={'A_vs_B':diff('extg_A.png','extg_B.png'),'B_vs_C':diff('extg_B.png','extg_C.png')}
io.open(R+'/ext_glass_livetest.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('http',out['http'],'diff',json.dumps(out['diff']),'elapsed',round(time.time()-out['t0'],1))
