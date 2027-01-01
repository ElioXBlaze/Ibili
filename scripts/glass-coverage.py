# -*- coding: utf8 -*-
"""10.4 分场景玻璃覆盖：真 Chromium + 真 B 站 + 脚本版启动器，12 清单目标逐场景探测。
睁眼看：每场景 A 基线 / B 开启 / C 关闭，computed + 截图 + 像素差；动态监测 R.glass/R.modules。"""
import json,time,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
L='/data/workspace/elio/r10_3/Ibili.preview.user.js';R='/data/workspace/elio/r10_4'
MAN='/data/workspace/elio/r10_1/stable-version-source.manifest.json'
T=json.load(io.open(MAN,encoding='utf8'))['linkage']['glassTargets']
SCENES=[('首页','https://www.bilibili.com/'),
        ('动态页','https://t.bilibili.com/'),
        ('播放页','https://www.bilibili.com/video/BV1GJ411x7h7/'),
        ('搜索页','https://search.bilibili.com/all?keyword=Ibili'),
        ('空间页','https://space.bilibili.com/2')]
PROBE="""(()=>{var de=document.documentElement,j={},cs=getComputedStyle(de);
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var T=%s;
 var out={cls:de.className,var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  world:j.world,phase:j.phase,req:j.req,glass:j.glass,
  modules:j.modules?Object.keys(j.modules).length:0,
  linkage:j.linkage?{total:j.linkage.total,ok:j.linkage.ok,missing:j.linkage.missing}:null,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  elasticRoots:0,targets:{},shadowHits:{}};
 try{document.querySelectorAll('*').forEach(function(el){if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))out.elasticRoots++})}catch(e){}
 T.forEach(function(s){
  try{var ns=document.querySelectorAll(s),e=ns[0],c=e?getComputedStyle(e):null,rc=e?e.getBoundingClientRect():null;
   out.targets[s]={n:ns.length,bf:c?c.backdropFilter||c.webkitBackdropFilter:null,bg:c?c.backgroundColor:null,
    vis:!!(rc&&rc.width>0&&rc.height>0&&rc.top<900&&rc.bottom>0)}}catch(e){out.targets[s]={err:String(e).slice(0,70)}}});
 T.forEach(function(s){var k=0,bf=null;
  try{document.querySelectorAll('*').forEach(function(el){if(!el.shadowRoot)return;
   var ns=el.shadowRoot.querySelectorAll(s);if(ns.length){k+=ns.length;
    if(!bf){var c=getComputedStyle(ns[0]);bf=c.backdropFilter||c.webkitBackdropFilter}}})}catch(e){}
  if(k)out.shadowHits[s]={n:k,bf:bf}});
 return out;})()"""%json.dumps(T,ensure_ascii=False)
out={'t0':time.time(),'targets':T,'scenes':[],'console':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/local/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1440,'height':900});pg=c.new_page();pg.add_init_script(path=L)
 pg.on('console',lambda m: out['console'].append(m.text[:140]) if 'Ibili' in m.text else None)
 for name,url in SCENES:
  ent={'name':name,'url':url,'phases':[]};t0=time.time()
  try:
   r=pg.goto(url,wait_until='domcontentloaded',timeout=90000);ent['http']=r.status if r else None
  except Exception as e:ent['http']='ERR '+str(e)[:100];out['scenes'].append(ent);continue
  for i in range(100):
   try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
   except Exception:j={}
   if j.get('phase')=='done':break
   time.sleep(1)
  try:pg.get_by_text('Skip',exact=True).click(timeout=5000);ent['skip']='clicked'
  except Exception:
   try:pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""");ent['skip']='dom-click'
   except Exception:ent['skip']='none'
  time.sleep(4)
  def snap(tag,shot):
   v=pg.evaluate(PROBE);v['tag']=tag;v['t']=round(time.time()-out['t0'],1)
   pg.screenshot(path=R+'/'+shot);v['shot']=shot;ent['phases'].append(v)
   hits=[t for t,x in v['targets'].items() if (x.get('bf') or 'none')!='none' and x.get('n')]
   vis=[t for t in hits if v['targets'][t].get('vis')]
   print(name,tag,'http',ent['http'],'world',v['world'],'phase',v['phase'],'glass',json.dumps(v['glass'],ensure_ascii=False),
    'hits',len(hits),hits,'vis',vis,'shadow',json.dumps(v['shadowHits'],ensure_ascii=False)[:200],flush=True)
   return v
  slug=SCENES[[x[0] for x in SCENES].index(name)][0]
  A=snap('A-基线','cov_%s_A.png'%abs(hash(name))%10000 if False else 'cov_%d_A.png'%len(out['scenes']))
  pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
   else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
   var de=document.documentElement;de.classList.remove('disable-frosted-glass');
   de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
  time.sleep(9)
  B=snap('B-开启','cov_%d_B.png'%len(out['scenes']))
  pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
   document.documentElement.classList.add('disable-frosted-glass');}""")
  time.sleep(9)
  C=snap('C-关闭','cov_%d_C.png'%len(out['scenes']))
  def diff(a,bp):
   i1=Image.open(R+'/'+a).convert('RGB');i2=Image.open(R+'/'+bp).convert('RGB')
   d=ImageChops.difference(i1,i2);return sum(1 for p in d.getdata() if sum(p)>24)
  ent['diff']={'A_vs_B':diff(A['shot'],B['shot']),'B_vs_C':diff(B['shot'],C['shot'])}
  ent['elapsed']=round(time.time()-t0,1);out['scenes'].append(ent)
  io.open(R+'/glass_coverage.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  print(name,'diff',json.dumps(ent['diff']),'elapsed',ent['elapsed'],flush=True)
 b.close()
io.open(R+'/glass_coverage.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE elapsed',round(time.time()-out['t0'],1),flush=True)
