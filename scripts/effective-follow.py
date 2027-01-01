# -*- coding: utf8 -*-
"""10.9 落地三：effective/hits 在桥形态与玻璃关闭路径的多时点跟随复验。
完全离线 fixture（造 12 个玻璃目标节点 + 27 块本地字节），按 6 个时点采样；
每时点连读两次做二次一致性校验，排除防抖窗口内的半更新状态误报。
不冒充真 B 站渲染验收。"""
import json,time,io,os,argparse,sys,hashlib
from playwright.sync_api import sync_playwright
HEAD='8fe3d296aca0248ed38533a2b9682ba66cb0b2c3'
TARGETS=['.bili-header__bar','.bili-header__banner','.bili-header__channel',
 '[class*="ib-dock"]','[class*="dock-item"]','.ib-panel','.ib-card-actions',
 '.bili-video-card','.bili-video-card__info','.ib-settings-surface',
 '.settings-primary-navigation__surface','.ib-stage']
FIX='<!doctype html><html><head><meta charset="utf-8"></head><body>'+''.join(
 '<div class="%s">t</div>'%t.replace('[class*="','').replace('"]','').lstrip('.') for t in TARGETS)+'</body></html>'
PROBE="""(()=>{var de=document.documentElement,j={},cs=getComputedStyle(de);
 try{j=JSON.parse(de.getAttribute('data-ib-boot')||'{}')}catch(e){}
 var e=document.querySelector('.bili-header__bar'),c=e?getComputedStyle(e):null;
 var g=window.__IB_GLASS__?JSON.parse(JSON.stringify(window.__IB_GLASS__)):null;
 return {phase:j.phase,linkageTicks:j.linkageTicks,glass:j.glass,extGlass:g,
  contract:j.contract,bf:c?c.backdropFilter:null,
  var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length};})()"""
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--launcher',required=True);ap.add_argument('--manifest',required=True)
 ap.add_argument('--probe',required=True);ap.add_argument('--segments',required=True)
 ap.add_argument('--out',required=True);ap.add_argument('--ci',action='store_true');a=ap.parse_args()
 L=io.open(a.launcher,'rb').read().decode('utf8')
 MB=io.open(a.manifest,'rb').read();P=io.open(a.probe,'rb').read()
 SEG=a.segments
 # 桥形态 B：unsafeWindow 桥（DOM 共享、JS 世界分离）
 wrap=("(function(){var fake={};try{var f=new Function('window','unsafeWindow','document',"
      +json.dumps(L)+" + '\\n;');f(fake,window,document);}"
      "catch(e){document.documentElement.setAttribute('data-ib-selftest',String(e));}})();")
 out={'t0':time.time(),'tool':'elio.effective-follow.v1','world':'isolated-unsafeWindow-bridge',
      'points':[0,1,2,4,8,12],'samples':[]}
 with sync_playwright() as p:
  kw={}
  if os.environ.get('CHROME_PATH'):kw['executable_path']=os.environ['CHROME_PATH']
  b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],**kw)
  for onoff in ['on','none']:
   c=b.new_context(viewport={'width':1280,'height':800});pg=c.new_page()
   pg.add_init_script(script=wrap)
   def route(rt):
    u=rt.request.url
    if u.endswith('/probe.json'):rt.fulfill(status=200,content_type='application/json',body=P);return
    if u.endswith('/modules/manifest.json'):rt.fulfill(status=200,content_type='text/plain',body=MB);return
    if 'api.github.com/repos/' in u and '/branches/' in u:
     rt.fulfill(status=200,content_type='application/json',body=json.dumps({'commit':{'sha':HEAD}}).encode());return
    if '/modules/' in u and u.endswith('.js'):
     f=os.path.join(SEG,u.rsplit('/modules/',1)[1])
     rt.fulfill(status=200,content_type='text/plain',body=io.open(f,'rb').read() if os.path.isfile(f) else b'');return
    if u.startswith('https://www.bilibili.com'):rt.fulfill(status=200,content_type='text/html',body=FIX.encode());return
    rt.fulfill(status=200,content_type='text/plain',body=b'')
   pg.route('**/*',route)
   try:
    pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=30000)
    for i in range(60):
     try:j=json.loads(pg.evaluate("document.documentElement.getAttribute('data-ib-boot')||'{}'"))
     except Exception:j={}
     if j.get('phase') in ('done','incompatible','integrity'):break
     time.sleep(.25)
    if onoff=='on':
     pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=true;
      else window.__IB_SETTINGS__={value:{enableFrostedGlass:true}};
      var de=document.documentElement;de.classList.remove('disable-frosted-glass');
      de.style.setProperty('--ib-filter-glass-1','blur(20px) saturate(180%)');}""")
    else:
     pg.evaluate("""()=>{var st=window.__IB_SETTINGS__;if(st&&st.value)st.value.enableFrostedGlass=false;
      var de=document.documentElement;de.classList.add('disable-frosted-glass');
      de.style.setProperty('--ib-filter-glass-1','none');}""")
    t0=time.time();last=-1;okmono=True
    for pt in out['points']:
     while time.time()-t0<pt:time.sleep(.05)
     # 二次一致性校验：连读两次，不一致则记为半更新态、不进 stable 判定
     x=pg.evaluate(PROBE);y=pg.evaluate(PROBE)
     stable=(json.dumps(x,sort_keys=True,ensure_ascii=False)==json.dumps(y,sort_keys=True,ensure_ascii=False))
     g=x.get('glass') or {};eg=x.get('extGlass') or {}
     eff=g.get('effective');bf=x.get('bf') or 'none'
     agree=bool((eff is True and bf not in ('none','')) or (eff is False and bf in ('none','')))
     tk=x.get('linkageTicks') or 0
     if tk<last:okmono=False
     last=tk
     s={'state':onoff,'t':pt,'stable':stable,'agree':agree,
        'phase':x.get('phase'),'linkageTicks':tk,'effective':eff,'hits':g.get('hits'),
        'patched':g.get('patched'),'bf':bf,'var1':x.get('var1'),'elastic':x.get('elastic'),
        'extGlass':eg}
     out['samples'].append(s)
     print(onoff,'t=%-2s'%pt,'stable',stable,'agree',agree,'eff',eff,'hits',g.get('hits'),'bf',bf,'ticks',tk,flush=True)
    out.setdefault('checks',{})['monotonic_'+onoff]=okmono
   except Exception as e:out.setdefault('errors',[]).append(str(e)[:250])
   c.close()
  b.close()
 stable=[x for x in out['samples'] if x['stable']]
 agree=[x for x in stable if x['agree']]
 out['summary']={'samples':len(out['samples']),'stable':len(stable),'agree':len(agree),
   'ticksMonotonic':all(v for k,v in (out.get('checks') or {}).items()),
   'elapsed':round(time.time()-out['t0'],1)}
 out['verdict']='PASS' if stable and len(agree)==len(stable) and out['summary']['ticksMonotonic'] else 'FAIL'
 io.open(a.out,'w',encoding='utf8').write(json.dumps(out,ensure_ascii=False,indent=2))
 print('VERDICT',out['verdict'],json.dumps(out['summary'],ensure_ascii=False))
 if a.ci:print('::notice::[EFFFOLLOW] %s stable=%d agree=%d'%(out['verdict'],len(stable),len(agree)))
 return 0 if out['verdict']=='PASS' else 1
if __name__=='__main__':sys.exit(main())
