# -*- coding: utf8 -*-
"""10.2 第二轮视觉双盲：跳过首启语言引导，在真实首页测全域毛玻璃。"""
import json,time,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
L='/data/workspace/elio/r10_1/Ibili.preview.user.js';R='/data/workspace/elio/r10_2'
T=['.bili-header__bar','.bili-header__banner','.bili-header__channel','[class*="ib-dock"]',
 '[class*="dock-item"]','.ib-panel','.ib-card-actions','.bili-video-card','.bili-video-card__info',
 '.ib-settings-surface','.settings-primary-navigation__surface','.ib-stage']
PROBE="""(()=>{var de=document.documentElement,cs=getComputedStyle(de),st=window.__IB_SETTINGS__;
 var out={cls:de.className,var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  settings:!!st,enable:st&&st.value?st.value.enableFrostedGlass:null,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  elasticRoots:0,targets:{},cards:document.querySelectorAll('.bili-video-card').length};
 var T=%s;
 try{document.querySelectorAll('*').forEach(function(el){if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))out.elasticRoots++})}catch(e){}
 T.forEach(function(s){try{var ns=document.querySelectorAll(s),e=ns[0],c=e?getComputedStyle(e):null;
  var rc=e?e.getBoundingClientRect():null;
  out.targets[s]={n:ns.length,bf:c?c.backdropFilter||c.webkitBackdropFilter:null,bg:c?c.backgroundColor:null,
   visible:!!(rc&&rc.width>0&&rc.height>0&&rc.top<900&&rc.bottom>0)}}catch(e){out.targets[s]={err:String(e).slice(0,80)}}});
 return out;})()"""%json.dumps(T)
out={'t0':time.time(),'phases':[],'console':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900});pg=c.new_page();pg.add_init_script(path=L)
 pg.on('console',lambda m: out['console'].append(m.text[:160]) if 'Ibili' in m.text else None)
 r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000);out['http']=r.status if r else None
 for i in range(80):
  try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
  except Exception:j={}
  if j.get('phase')=='done':break
  time.sleep(1)
 out['boot']={k:j.get(k) for k in ['phase','req','world','modules','glassTargets','assembled','warn']}
 # 跳过首启语言引导（视觉实机：点 Skip）
 try:
  pg.get_by_text('Skip',exact=True).click(timeout=8000);out['skip']='clicked'
 except Exception as e:
  try:
   pg.evaluate("""()=>{var ns=document.querySelectorAll('button,*');for(var i=0;i<ns.length;i++){if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}}""")
   out['skip']='dom-click'
  except Exception as e2:out['skip']='FAIL '+str(e)[:80]
 time.sleep(8)
 def snap(tag,shot):
  v=pg.evaluate(PROBE);v['tag']=tag;v['t']=round(time.time()-out['t0'],1)
  pg.screenshot(path=R+'/'+shot,full_page=False);v['shot']=shot;out['phases'].append(v)
  glass=[t for t,x in v['targets'].items() if x.get('bf') and x['bf']!='none']
  vis=[t for t in glass if v['targets'][t].get('visible')]
  print(tag,json.dumps({k:v[k] for k in ['t','cls','var1','enable','elastic','elasticRoots','cards']},ensure_ascii=False))
  print('  玻璃命中',len(glass),glass,'其中可见',vis)
  return v
 A=snap('A-真实首页基线(关)','glass2_A.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
  else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
  document.documentElement.classList.remove('disable-frosted-glass');
  document.documentElement.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
 time.sleep(10)
 B=snap('B-真实首页开启','glass2_B.png')
 pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
  document.documentElement.classList.add('disable-frosted-glass');}""")
 time.sleep(10)
 C=snap('C-真实首页关闭','glass2_C.png')
 b.close()
def diff(a,bp,thr=24):
 i1=Image.open(R+'/'+a).convert('RGB');i2=Image.open(R+'/'+bp).convert('RGB')
 d=ImageChops.difference(i1,i2);px=sum(1 for p in d.getdata() if sum(p)>thr)
 return {'changedPixels':px,'ratio':round(px/(i1.width*i1.height),4),'bbox':d.getbbox()}
out['diff']={'A_vs_B':diff('glass2_A.png','glass2_B.png'),'B_vs_C':diff('glass2_B.png','glass2_C.png')}
io.open(R+'/glass_blind2.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('skip',out['skip'],'diff',json.dumps(out['diff'],ensure_ascii=False),'elapsed',round(time.time()-out['t0'],1))
