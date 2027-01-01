# -*- coding: utf8 -*-
"""10.6 协议 5–7：扩展版本地文件篡改对抗（真 Chromium 解包加载 + 真 B 站）。
E0 正对照 / E1 篡改 e001.js 追加注释 / E2 篡改 glass-scope.js 目标置空。
只改一个本地文件，验 MAIN world js[] 静态注入是否有等价完整性拒绝。"""
import json,time,io,shutil,os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
SRC='/data/workspace/elio/r10_3/ext_final';R='/data/workspace/elio/r10_6'
def clone(src,dst):
    # 沙盒禁止 copystat/chmod：只复制字节，不复制元数据
    os.makedirs(dst,exist_ok=True)
    for e in os.scandir(src):
        d=os.path.join(dst,e.name)
        if e.is_dir(follow_symlinks=False):clone(e.path,d)
        elif e.is_file(follow_symlinks=False):shutil.copyfile(e.path,d)
E={'E0_clean':None,'E1_block_tamper':('e001.js',"append","\n/*elio-10.6-tamper*/\n"),
   'E2_glass_tamper':('glass-scope.js',"replace",None)}
PROBE="""(()=>{var de=document.documentElement,g=window.__IB_GLASS__?JSON.parse(JSON.stringify(window.__IB_GLASS__)):null;
 var cs=getComputedStyle(de),e=document.querySelector('.bili-header__bar'),c=e?getComputedStyle(e):null;
 return {url:location.href,cls:de.className,var1:cs.getPropertyValue('--ib-filter-glass-1').trim(),
  syms:Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length,
  settings:!!window.__IB_SETTINGS__,glass:g,bf:c?c.backdropFilter:null,bg:c?c.backgroundColor:null,
  elastic:document.querySelectorAll('#ib-elastic-glass-css').length,
  elasticRoots:(function(){var k=0;try{document.querySelectorAll('*').forEach(function(el){
   if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))k++})}catch(e){}return k})(),
  dock:document.querySelectorAll('[class*="dock-item"]').length,
  notice:!!document.getElementById('ib-launcher-status')};})()"""
out={'t0':time.time(),'cases':[],'console':[]}
for tag,cfg in E.items():
 ext=R+'/ext_'+tag;ud='/tmp/ib_ext_106_'+tag
 shutil.rmtree(ext,ignore_errors=True);clone(SRC,ext)
 shutil.rmtree(ud,ignore_errors=True)
 if cfg:
  fn,act,val=cfg;p=ext+'/'+fn;s=io.open(p,encoding='utf8').read()
  if act=='append':io.open(p,'w',encoding='utf8').write(s+val)
  else:
   a='var TARGETS = [".bili-header__bar", ".bili-header__banner", ".bili-header__channel", "[class*=\\"ib-dock\\"]", "[class*=\\"dock-item\\"]", ".ib-panel", ".ib-card-actions", ".bili-video-card", ".bili-video-card__info", ".ib-settings-surface", ".settings-primary-navigation__surface", ".ib-stage"];'
   assert a in s,tag
   io.open(p,'w',encoding='utf8').write(s.replace(a,'var TARGETS = [];'))
 ent={'tag':tag,'t0':time.time(),'console':[]}
 with sync_playwright() as p:
  c=p.chromium.launch_persistent_context(ud,executable_path='/usr/local/bin/chromium',headless=False,
    args=['--no-sandbox','--disable-dev-shm-usage','--disable-extensions-except='+ext,'--load-extension='+ext],
    viewport={'width':1440,'height':900})
  pg=c.pages[0] if c.pages else c.new_page()
  pg.on('console',lambda m: ent['console'].append(m.text[:160]) if 'Ibili' in m.text else None)
  r=pg.goto('https://www.bilibili.com/',wait_until='domcontentloaded',timeout=90000)
  ent['http']=r.status if r else None
  for i in range(50):
   if pg.evaluate("()=>Object.getOwnPropertyNames(window).filter(x=>x.indexOf('__IB_')===0).length>90"):break
   time.sleep(1)
  try:pg.get_by_text('Skip',exact=True).click(timeout=6000)
  except Exception:
   pg.evaluate("""()=>{var ns=document.querySelectorAll('*');for(var i=0;i<ns.length;i++)if(ns[i].textContent.trim()==='Skip'){ns[i].click();return}}""")
  time.sleep(8)
  v=pg.evaluate(PROBE);pg.screenshot(path=R+'/extadv_'+tag+'.png');v['shot']='extadv_'+tag+'.png'
  v['elapsed']=round(time.time()-ent['t0'],1);ent.update(v)
  out['cases'].append(ent)
  io.open(R+'/ext_adversarial.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
  print(tag,json.dumps({k:ent.get(k) for k in ['http','elapsed','syms','settings','glass','bf','elastic','elasticRoots','dock','notice','var1']},ensure_ascii=False),flush=True)
  print('  console',ent['console'][:6],flush=True)
  c.close()
# 像素差
def diff(a,b):
 i1=Image.open(R+'/'+a).convert('RGB');i2=Image.open(R+'/'+b).convert('RGB')
 d=ImageChops.difference(i1,i2);return sum(1 for p in d.getdata() if sum(p)>24)
out['diff']={'E0_vs_E1':diff('extadv_E0_clean.png','extadv_E1_block_tamper.png'),
             'E0_vs_E2':diff('extadv_E0_clean.png','extadv_E2_glass_tamper.png')}
io.open(R+'/ext_adversarial.json','w').write(json.dumps(out,ensure_ascii=False,indent=2))
print('DONE',round(time.time()-out['t0'],1),'diff',json.dumps(out['diff']),flush=True)
