# -*- coding: utf8 -*-
"""10.3 交叉双盲：隔离世界桥形态 + 毛玻璃开/关，验 PW 真值与 purge 是否跨世界正确。"""
import json,time,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
L='/data/workspace/elio/r10_3/Ibili.preview.user.js';R='/data/workspace/elio/r10_3'
src=io.open(L,encoding='utf8').read()
wrap=("(function(){var fake={};try{var f=new Function('window','unsafeWindow','document',"
      +json.dumps(src)+" + '\\n;');f(fake,window,document);}"
      "catch(e){document.documentElement.setAttribute('data-ib-selftest',String(e));}})();")
PROBE="""(()=>{var de=document.documentElement,j={},cs=getComputedStyle(de);
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var e=document.querySelector('.bili-header__bar'),c=e?getComputedStyle(e):null;
 return {world:j.world,phase:j.phase,glass:j.glass,var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  bf:c?c.backdropFilter:null,bg:c?c.backgroundColor:null,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  roots:(function(){var k=0;try{document.querySelectorAll('*').forEach(function(el){
   if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))k++})}catch(e){}return k})()};})()"""
out={'t0':time.time(),'phases':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900});pg=c.new_page();pg.add_init_script(script=wrap)
 r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000);out['http']=r.status if r else None
 for i in range(100):
  try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
  except Exception:j={}
  if j.get('phase')=='done':break
  time.sleep(1)
 try:pg.get_by_text('Skip',exact=True).click(timeout=8000);out['skip']='clicked'
 except Exception:
  pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""");out['skip']='dom-click'
 time.sleep(8)
 def snap(tag,shot):
  v=pg.evaluate(PROBE);v['tag']=tag;v['t']=round(time.time()-out['t0'],1)
  pg.screenshot(path=R+'/'+shot);v['shot']=shot;out['phases'].append(v)
  print(tag,json.dumps(v,ensure_ascii=False));return v
 A=snap('A-桥形态基线','cross2_A.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
  else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
  var de=document.documentElement;de.classList.remove('disable-frosted-glass');
  de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
 time.sleep(10);B=snap('B-桥形态开启','cross2_B.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
  document.documentElement.classList.add('disable-frosted-glass');}""")
 time.sleep(10);C=snap('C-桥形态关闭','cross2_C.png')
 b.close()
def diff(a,b):
 i1=Image.open(R+'/'+a).convert('RGB');i2=Image.open(R+'/'+b).convert('RGB')
 d=ImageChops.difference(i1,i2);return sum(1 for p in d.getdata() if sum(p)>24)
out['diff']={'A_vs_B':diff('cross2_A.png','cross2_B.png'),'B_vs_C':diff('cross2_B.png','cross2_C.png')}
io.open(R+'/bridge_glass_cross2.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('diff',json.dumps(out['diff']))
