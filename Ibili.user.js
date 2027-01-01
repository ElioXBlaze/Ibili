// ==UserScript==
// @name         Ibili
// @name:zh-CN   Ibili
// @name:zh-TW   Ibili
// @name:en      Ibili
// @name:zh-HK   Ibili
// @name:ja       Ibili
// @name:ko       Ibili
// @name:es       Ibili
// @name:th       Ibili
// @name:vi       Ibili
// @name:id       Ibili
// @name:ru       Ibili
// @namespace    https://ibili.app/
// @author       Xi/ElioXBlaze
// @homepageURL  https://github.com/ElioXBlaze/Ibili
// @supportURL   https://github.com/ElioXBlaze/Ibili/issues
// @license      GPL-3.0-or-later
// @version      2.0.1.0
// @updateURL    https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
// @downloadURL  https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
// @description  Ibili · 全设备 B 站增强：11 语界面、35 档倍速、手势、画中画、页内搜索、三连、屏蔽、截帧、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:en  Ibili · Bilibili enhancer: 11 langs, 35 speeds, gestures, PiP, capture, IP location. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-CN  Ibili · 全设备 B 站增强：11 语、35 档倍速、手势、画中画、页内搜索、三连、屏蔽、截帧、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-HK  Ibili · 全裝置 B 站增強：11 語、35 段倍速、手勢、子母畫面、搜尋、三連、封鎖、擷圖、IP 屬地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:zh-TW  Ibili · 全裝置 B 站增強：11 語、35 段倍速、手勢、畫中畫、搜尋、三連、封鎖、截圖、IP 屬地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ja  Ibili · 全端末 B 站拡張：11 言語、35 段倍速、ジェスチャ、PiP、キャプチャ、IP 属地。direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ko  Ibili · 전 기기 B站 향상: 11개 언어, 35단계 배속, 제스처, PiP, 캡처, IP 지역. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:es  Ibili · Mejora B站: 11 idiomas, 35 velocidades, PiP, captura, IP. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:th  Ibili · ชุดเสริม B站: 11 ภาษา 35 ความเร็ว PiP จับภาพ IP属地 direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:vi  Ibili · B站 mọi thiết bị: 11 ngôn ngữ, 35 tốc độ, PiP, chụp khung, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:id  Ibili · B站 semua perangkat: 11 bahasa, 35 kecepatan, PiP, capture, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @description:ru  Ibili · B站 для всех: 11 языков, 35 скоростей, PiP, захват, IP属地. direct-repo assets / zero CDN / persistent local cache / startup ETag check · runtime assemble via jsdelivr@commit from stable-version-source · 11 langs (zh-CN/en resident, 9 on demand) · settings stay local
// @match        *://www.bilibili.com/*
// @match        *://search.bilibili.com/*
// @match        *://m.bilibili.com/*
// @match        *://t.bilibili.com/*
// @match        *://space.bilibili.com/*
// @match        *://message.bilibili.com/*
// @match        *://member.bilibili.com/*
// @match        *://account.bilibili.com/*
// @match        *://passport.bilibili.com/*
// @match        *://music.bilibili.com/*
// @exclude      *://www.bilibili.com/match/game*
// @exclude      *://www.bilibili.com/toy*
// @exclude      *://message.bilibili.com/pages/nav/*
// @exclude      *://t.bilibili.com/pages/nav/*
// @grant        none
// @inject-into  page
// @connect      raw.githubusercontent.com
// @connect      cdn.jsdelivr.net
// @connect      api.github.com
// @run-at       document-start
// ==/UserScript==
/* Ibili launcher 2.0.1.0 — 埃利奥计划落实形态
   page world（@grant none 拿回页面符号）、运行时装配、三层 sha、异步 CSP 探测 + DOM 可见降级、
   probe 协商不可变前缀、短退避 jitter + 镜像回退、共享缓存单点惊群、缓存完整性守卫、失败不锁死。
   源更新只动源；启动器只在装配/降级算法变化时升号。 */
(async function(){
 var CH='稳定版',SRC='stable-version-source';
 // 埃利奥 10.1：Safari/Stay 的注入脚本运行在独立内容世界（Apple 官方口径），
 // @grant none 在该族不等于 page world；Stay 官方 API 支持 unsafeWindow 桥。
 // 装配/联动/玻璃一律落在 PW（page world），DOM 仍共享。
 var PW=null;
 try{if(typeof unsafeWindow!=='undefined'&&unsafeWindow)PW=unsafeWindow}catch(e){}
 if(!PW||PW===window)PW=window;
 var SOURCE = SRC;
 var RAW='https://raw.githubusercontent.com/ElioXBlaze/Ibili/'+SRC+'/probe.json';
 var JSD='https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/probe.json';
 var R={t0:performance.now(),phase:'boot',req:0,hit:0,miss:0,bytes:0,err:null,cap:'deferred',
  warn:[],checks:{},mode:null,base:null,role:null,event:null,leaseDrop:0,fallback:0,channel:CH};
 R.world=(PW===window)?'page-or-direct':'isolated-unsafeWindow-bridge';
 // 埃利奥 10.3：全量 stringify 失败时降级写最小诊断，保证桥形态前段也能监测（失败可见）
 function mark(){try{if(document.documentElement){
   var s;try{s=JSON.stringify(R)}catch(se){s=JSON.stringify({
     t0:R.t0,phase:R.phase,req:R.req,err:R.err,channel:R.channel,world:R.world,
     base:R.base,mode:R.mode,hit:R.hit,miss:R.miss,bytes:R.bytes,
     warn:R.warn?R.warn.length:0,notice:'safe-fallback',stringifyErr:String(se)})}
   document.documentElement.setAttribute('data-ib-boot',s);
  }else document.addEventListener('readystatechange',mark,{once:true})}catch(e){}}
 function warn(m){R.warn.push(m);try{console.warn('[Ibili] '+m)}catch(e){};notice(m)}
 function notice(m){try{
   var d=document.getElementById('ib-launcher-status');
   if(!d){d=document.createElement('div');d.id='ib-launcher-status';
    d.setAttribute('data-ib-notice','1');
    d.setAttribute('role','status');d.setAttribute('aria-live','polite');
    d.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483647;'+
     'background:#20263a;color:#fff;padding:14px 20px;border-radius:12px;font:14px/1.6 sans-serif;'+
     'box-shadow:0 8px 30px #0008;max-width:80vw;text-align:center;cursor:pointer';
    d.title='点一下复制诊断信息';
    d.addEventListener('click',function(){try{
      var t=JSON.stringify(R);
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t);
      d.textContent='已复制诊断（data-ib-boot 同值）';
     }catch(e){}});
    var mount=function(){(document.body||document.documentElement).appendChild(d)};
    if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});}
   d.textContent=m;
  }catch(e){}}
 function hideNotice(){try{var ns=document.querySelectorAll('[data-ib-notice]');
   for(var i=0;i<ns.length;i++){if(ns[i].parentNode)ns[i].parentNode.removeChild(ns[i])}}catch(e){}}
 function stage(s){R.stage=s;notice('Ibili · '+CH+'：'+s)}

 // 埃利奥 10.8：清单结构真值门控 —— 旧 probe + 旧清单 + 旧块三层 sha 各自自洽，
 // 也必须因 schema / launcherVersion / count / paths 与启动器不匹配而停装（可见 incompatible）。
 var EXPECT_SCHEMA='ib.modules.elio.v4',EXPECT_LAUNCHER='2.0.1.0',
     EXPECT_SOURCE='4.4.0.0',EXPECT_COUNT=27,EXPECT_FIRST='modules/asset-layer.a.js';
 function contractCheck(m){
  var r=[];
  if(!m)return ['missing'];
  if(m.schema!==EXPECT_SCHEMA)r.push('schema='+m.schema);
  if(m.launcherVersion!==EXPECT_LAUNCHER)r.push('launcherVersion='+m.launcherVersion);
  if(m.sourceVersion!==EXPECT_SOURCE)r.push('sourceVersion='+m.sourceVersion);
  if(m.count!==EXPECT_COUNT)r.push('count='+m.count);
  if(!m.paths||m.paths['1']!==EXPECT_FIRST)r.push('paths[1]='+(m.paths&&m.paths['1']));
  if(!Array.isArray(m.modules)||m.modules.length!==EXPECT_COUNT)
   r.push('modules='+(m.modules&&m.modules.length));
  return r;
 }
 function listShapeCheck(list){
  return Array.isArray(list)&&list.length===EXPECT_COUNT&&list[0]&&list[0].path===EXPECT_FIRST;
 }
 function refuseContract(why){
  R.phase='incompatible';R.contract={ok:false,why:why};
  warn('Ibili · '+CH+'：源清单与启动器不兼容（'+why.join(',')+'），已停止装配，请更新启动器或等待源侧收敛');
  dropLease();R.totalMs=Math.round(performance.now()-R.t0);mark();
 }
 // 埃利奥 10.8：玻璃状态区分「声明 on / 打了补片」与「实际有目标命中」。
 // 依据：三态 Desired / Observed / Effective 分层，effective 才是对外可见的生效态。
 function glassHits(ts){
  var n=0,sel=ts.length?ts.join(','):'';
  try{if(sel)n=document.querySelectorAll(sel).length}catch(e){}
  try{document.querySelectorAll('*').forEach(function(el){
   if(el.shadowRoot&&el.shadowRoot.querySelectorAll&&sel)
    try{n+=el.shadowRoot.querySelectorAll(sel).length}catch(e2){}})}catch(e){}
  return n;
 }
 // 埃利奥：启动器对模块的调用与配合 —— 装配后逐段探测清单声明的 provides
 // 埃利奥 10.7：linkage 由"装配瞬间一次性快照"升级为动态跟随。
 // R.linkageTicks / R.linkage.ticks 逐次可查，warn 去重防重算刷屏。
 function linkage(){try{
   R.linkageTicks=(R.linkageTicks||0)+1;
   R.modules={};R.linkage={total:0,ok:0,missing:0,segments:[],ticks:R.linkageTicks};
   var ms=(list||[]).slice();
   ms.forEach(function(m){if(!m||!m.path)return;
    var pv=m.provides||[],got=[],miss=[];
    pv.forEach(function(k){try{if(PW[k]!==undefined)got.push(k);else miss.push(k)}catch(e){miss.push(k)}});
    R.modules[m.path]={provides:pv.length,found:got.length,missing:miss,cssIds:m.cssIds||[],domain:m.domain||null};
    R.linkage.total++;R.linkage.segments.push(m.path);
    if(pv.length&&!miss.length)R.linkage.ok++;
    if(miss.length){R.linkage.missing++;
     var wm='模块 '+m.path+' 未提供：'+miss.slice(0,4).join(',');
     if(R.warn.indexOf(wm)<0){R.warn.push(wm);try{console.warn('[Ibili] '+wm)}catch(e2){}}}
   });
   if(R.glassTargets&&R.glassTargets.length)R.linkage.glassTargets=R.glassTargets.length;
  }catch(e){R.linkageErr=String(e)}}
 // DOM 事件驱动 + 8s 节流 + 60s 兜底；只观察节点增减，mark() 改属性、linkage() 不增节点，故不自触发循环。
 function followLinkage(){try{
   if(R.linkageFollowing)return;R.linkageFollowing=true;
   var last=Date.now(),WINDOW=8000;
   function tick(){var n=Date.now();if(n-last<WINDOW)return;last=n;linkage();mark()}
   try{var mo=new MutationObserver(tick);
    mo.observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
   var iv=setInterval(tick,60000);setTimeout(function(){clearInterval(iv)},600000);
  }catch(e){}}
 // 埃利奥：全域毛玻璃作用域补片（启动器与模块的装配后联动；不改血肉字节、不动三层 sha）
 function applyGlassScope(){function once(){try{
   var st=PW.__IB_SETTINGS__&&PW.__IB_SETTINGS__.value;
   var cs=getComputedStyle(document.documentElement);
   var f=cs.getPropertyValue('--ib-filter-glass-1').trim();
   var varOn=!!f&&f!=='none';
   var rootOff=document.documentElement.classList.contains('disable-frosted-glass');
   var refOn=!!(st&&(typeof st.enableFrostedGlass==='boolean'?st.enableFrostedGlass:!st.disableFrostedGlass));
   // 源侧真值（:root.disable-frosted-glass + --ib-filter-glass-1）为主，设置 ref 为粘性辅证
   var on=(varOn||refOn)&&!rootOff&&f!=='none';
   function purge(){var n=0;
    try{document.querySelectorAll('#ib-elastic-glass-css').forEach(function(x){if(x.parentNode){x.parentNode.removeChild(x);n++}})}catch(e){}
    try{document.querySelectorAll('*').forEach(function(el){
     if(!el.shadowRoot||!el.shadowRoot.getElementById)return;
     var x=el.shadowRoot.getElementById('ib-elastic-glass-css');
     if(x&&x.parentNode){x.parentNode.removeChild(x);n++}})}catch(e){}
    return n;}
   if(!on){R.glass={on:false,varOn:varOn,rootOff:rootOff,refOn:refOn,
    purged:purge(),roots:0,hits:0,effective:false};mark();return;}
   f=f||'blur(18px)';
   var bg=cs.getPropertyValue('--ib-content').trim()||'rgba(28,30,38,.52)';
   var ts=R.glassTargets||['.bili-header__bar','.bili-header__banner',
    '[class*="ib-dock"]','.ib-panel','.ib-card-actions','.bili-video-card',
    '.ib-settings-surface','.settings-primary-navigation__surface','.ib-stage'];
   var css=[
    ':where('+ts.join(',')+'){',
    '  background:'+bg+'!important;',
    '  -webkit-backdrop-filter:'+f+'!important;backdrop-filter:'+f+'!important;',
    ' }',
    ':root.disable-frosted-glass .ib-elastic-glass{display:none!important}'
   ].join('\n');
   function put(r){try{if(!r.getElementById||r.getElementById('ib-elastic-glass-css'))return;
    var n=document.createElement('style');n.id='ib-elastic-glass-css';n.className='ib-elastic-glass';
    n.textContent=css;(r.head||r.documentElement||r).appendChild(n)}catch(e){}}
   put(document);
   try{document.querySelectorAll('*').forEach(function(el){
    if(el.shadowRoot)put(el.shadowRoot)})}catch(e){}
   put(document);
   try{document.querySelectorAll('*').forEach(function(el){
    if(el.shadowRoot)put(el.shadowRoot)})}catch(e){}
   var _patched=document.querySelectorAll('#ib-elastic-glass-css').length;
   var _hits=glassHits(ts);
   R.glass={on:true,varOn:varOn,rootOff:rootOff,refOn:refOn,patched:_patched,
    hits:_hits,effective:!!(_hits>0&&_patched>0),
    roots:(function(){var k=0;try{document.querySelectorAll('*').forEach(function(el){
     if(el.shadowRoot&&el.shadowRoot.getElementById&&el.shadowRoot.getElementById('ib-elastic-glass-css'))k++})}catch(e){}return k})()};
   mark();  }catch(e){}}
  // 装配瞬间设置对象可能尚未就绪；补齐延迟与低频跟随（用户之后开启毛玻璃也生效）
  [400,1600,4000].forEach(function(ms){setTimeout(once,ms)});
  var iv=setInterval(once,8000);setTimeout(function(){clearInterval(iv)},600000);
  once();}
 function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
 // 缓存优先装配后的后台节流协商：按 REVAL 窗口静默复核一次，只更新租约/标记漂移，
 // 绝不阻塞首屏、绝不替换已装配的字节。发现清单摘要变化即释放租约，下次导航走冷路径。
 async function revalidate(){try{
   var pj=await (await get(RAW)).json();
   var hd=await (await get('https://api.github.com/repos/ElioXBlaze/Ibili/branches/'+SRC)).json();
   var head=hd&&hd.commit&&hd.commit.sha;
   if(head&&head!==pj.baseCommit)
    pj=await (await get('https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+head+'/probe.json')).json();
   if(pj&&pj.manifestSha256){
    localStorage.setItem('ib.probe.ttl/'+CH,String(Date.now()));
    if(pj.manifestSha256!==localStorage.getItem('ib.msha/'+CH)){
     dropLease();warn('源已更新，下次导航换源');}
   }
  }catch(e){R.revalErr=String(e)}}
 async function sha(s){var d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
 async function get(u,cache){R.req++;
  for(var a=0;a<2;a++){
   try{var r=await fetch(u,{cache:cache||'no-cache'});
    if(r.status===429||r.status===502||r.status===503){R.fallback++;await sleep(40+Math.random()*70);continue}
    if(!r.ok)throw new Error('HTTP '+r.status);return r;
   }catch(e){R.fallback++;if(a===1)throw e;await sleep(40+Math.random()*70)}
  }throw new Error('RETRY_EXHAUSTED '+u)}
 // 埃利奥：WebKit/Stay 下 IndexedDB 可能永不回调；超时降级到内存表，装配链不再静默挂死
 var MEM={};
 function idb(){return new Promise(function(res){var fin=false,q;
  function done(v){if(fin)return;fin=true;clearTimeout(tm);res(v)}
  var tm=setTimeout(function(){done(null)},1500);
  try{q=indexedDB.open('ib-mod-v3/'+CH,1);
   q.onupgradeneeded=function(){try{q.result.createObjectStore('chunks')}catch(e){}};
   q.onsuccess=function(){done(q.result)};q.onerror=function(){done(null)};
   q.onblocked=function(){done(null)}}catch(e){done(null)}})}
 function iget(db,k){if(!db)return Promise.resolve(MEM[k]||null);
  return new Promise(function(res){try{
   var t=db.transaction('chunks','readonly').objectStore('chunks').get(k);
   t.onsuccess=function(){res(t.result)};t.onerror=function(){res(MEM[k]||null)}}catch(e){res(MEM[k]||null)}})}
 function iput(db,k,v){if(!db){MEM[k]=v;return Promise.resolve()}
  return new Promise(function(res){try{var t=db.transaction('chunks','readwrite');
   t.objectStore('chunks').put(v,k);t.oncomplete=function(){res()};t.onerror=function(){res()}}catch(e){res()}})}
 function dropLease(){R.leaseDrop++;try{localStorage.removeItem('ib.probe.lease/'+CH);localStorage.removeItem('ib.msha/'+CH);localStorage.removeItem('ib.probe.ttl/'+CH)}catch(e){}}
 // 缓存完整性守卫（逐出/部分态恢复承重面）
 async function complete(db,list,as){if(!list||!as)return false;
  for(var i=0;i<list.length;i++){var v=await iget(db,list[i].path);if(!v||v.sha!==list[i].sha256)return false}
  return true}
 try{
  stage('正在准备…');
  // ① 异步阶段 CSP 能力探测：异步锚点不依赖网络（strict 页 connect-src 会拦第一跳）
  await new Promise(function(r){setTimeout(r,0)});
  try{(0,eval)('void 0');R.cap='eval-ok'}catch(e){R.cap='eval-blocked'}
  if(R.cap!=='eval-ok'){R.phase='unsupported';
   var msg='Ibili 脚本版：当前页面禁止字符串求值，请改用扩展版（资源全在本地）';
   warn(msg);notice(msg);R.totalMs=Math.round(performance.now()-R.t0);mark();return;}
  // ② 单点租约 + 共享缓存就绪：**前移到 probe 之前**，短窗口（约 12s）只压同刻惊群；窗口外首 tab 必发 probe 协商
  var db=await idb(),list=await iget(db,'list'),as=await iget(db,'assemblySha');
  var ok=await complete(db,list,as),old=localStorage.getItem('ib.msha/'+CH);
  var cachedBase=localStorage.getItem('ib.base/'+CH);
  var now=Date.now(),d=+localStorage.getItem('ib.probe.lease/'+CH)||0;
  var TTL=21600000,REVAL=1800000;
  var ttlT=+localStorage.getItem('ib.probe.ttl/'+CH)||0;
  var ttlHit=ok&&listShapeCheck(list)&&old&&cachedBase&&(now-ttlT)<TTL;
  if(now<d||ttlHit){
   R.role=ttlHit?'cached':'waiter';
   var ch=null;
   if(!ttlHit){try{ch=new BroadcastChannel('ib.elio.'+CH)}catch(e){}
   await new Promise(function(res){var t0=performance.now(),done=false;
    function stop(v){if(done)return;done=true;R.event=v;res()}
    if(ch)ch.onmessage=function(e){if(e.data&&e.data.t==='ready')stop(e.data)};
    var iv=setInterval(async function(){var l=await iget(db,'list'),a=await iget(db,'assemblySha');
     if(await complete(db,l,a)){stop({t:'cache'});clearInterval(iv)}
     else if(performance.now()-t0>3000){clearInterval(iv);stop(null)}},180);
   });
   list=await iget(db,'list');as=await iget(db,'assemblySha');ok=await complete(db,list,as);}
   if(ok&&(ttlHit||R.event)){
    // 共享缓存快路径同样吃清单形态门控（缓存里的 19 段旧 list 不许装配）
    if(!listShapeCheck(list)){refuseContract(['cacheList='+(list&&list.length)]);return}
    // 共享缓存快路径：0 网络跳，仍做拼串 sha 第三层门控后无条件装配
    var buf=[];
    for(var q=0;q<list.length;q++){var cv=await iget(db,list[q].path);if(!cv){ok=false;break}
     R.hit++;buf.push(cv.text)}
    if(ok){var btxt=buf.join('');R.assembled=btxt.length;R.checks.assembly=(await sha(btxt))===as;
     if(R.checks.assembly){R.phase='done';R.mode=ttlHit?'cached':'shared';if(PW!==window){PW.eval(btxt)}else{(0,eval)(btxt)}hideNotice();linkage();followLinkage();applyGlassScope();
      if(ttlHit&&now-ttlT>REVAL)revalidate();
      R.totalMs=Math.round(performance.now()-R.t0);mark();return}
     R.phase='integrity';warn('拼串摘要不符');dropLease();R.totalMs=Math.round(performance.now()-R.t0);mark();return}
   }
  }else{localStorage.setItem('ib.probe.lease/'+CH,String(now+12000*(.8+Math.random()*.4)));R.role='owner'}
  stage('正在向仓库协商源…');
  // ③ probe 协商（只有 owner 与超时回退者走到这里）
  var p0=null;
  try{p0=await get(RAW)}catch(e){p0=null;R.fallback++}
  var pj;
  try{pj=await p0.json()}catch(e){pj=await (await get(JSD+'?ib='+Math.floor(Date.now()/60000))).json();R.fallback++}
  R.base=pj.base||('https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/');
  // 埃利奥：分支 URL 有 12h 共享缓存，可能返回改造前的旧 probe。
  // 用 GitHub API 读源分支真实 HEAD，不一致就改用 @HEAD 的 immutable probe（源与启动器自适应）。
  var headT=+localStorage.getItem('ib.head/'+CH)||0;
  if(now-headT>TTL)try{
   var hd=await (await get('https://api.github.com/repos/ElioXBlaze/Ibili/branches/'+SRC)).json();
   localStorage.setItem('ib.head/'+CH,String(now));
   var head=hd&&hd.commit&&hd.commit.sha;
   if(head&&head!==pj.baseCommit){
    var p2=await (await get('https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+head+'/probe.json')).json();
    if(p2&&p2.base){R.edgeBust=true;R.head=head;pj=p2;R.base=p2.base}
   }
  }catch(e){}
  // 兼容矩阵显式校验（SemVer 不描述双谱系）
  if(pj.compatibility&&pj.compatibility.launcher&&!/2\.0\.0\.0/.test(pj.compatibility.launcher)){
   R.phase='incompatible';warn('兼容矩阵不符 '+pj.compatibility.launcher);dropLease();
   R.totalMs=Math.round(performance.now()-R.t0);mark();return;}
  R.cachePolicy=pj.cachePolicy||{'key':'manifestSha256','edgeBust':'bucket'};
  R.mode=(ok&&old===pj.manifestSha256&&cachedBase===pj.base)?'warm':'cold-or-drift';
  var mraw=null;
  if(R.mode!=='warm'){
   // ③ 三层门控之一：probe.manifestSha256 == sha(清单文件字节)
   mraw=await (await get(R.base+'modules/manifest.json')).text();
  try{var _m=JSON.parse(mraw);R.glassTargets=(_m.linkage&&_m.linkage.glassTargets)||null}catch(e){}
   R.checks.manifest=(await sha(mraw))===pj.manifestSha256;
   if(!R.checks.manifest){R.phase='integrity';warn('清单摘要门控不符');dropLease();
    R.totalMs=Math.round(performance.now()-R.t0);mark();return}
   var _cm=null;try{_cm=JSON.parse(mraw)}catch(e){}
   var _bad=contractCheck(_cm);
   R.contract={ok:_bad.length===0,schema:_cm&&_cm.schema,
    launcherVersion:_cm&&_cm.launcherVersion,count:_cm&&_cm.count,why:_bad};
   if(_bad.length){refuseContract(_bad);return}
   list=_cm.modules.slice().sort(function(a,b){return a.order-b.order});
  }
  // warm（不读清单字节）也走同一形态门控，由缓存 list 承重
  if(!listShapeCheck(list)){refuseContract(['cachedList='+(list&&list.length)]);return}
  stage('正在取模块（'+list.length+' 块）…');
  var texts=[],bad=[];
  for(var i=0;i<list.length;i++){
   var m=list[i],v=await iget(db,m.path),t;
   if(v&&v.sha===m.sha256){R.hit++;t=v.text}
   else{
    var urls=[R.base+m.path,'https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/'+m.path];
    t=null;
    for(var k=0;k<urls.length&&!t;k++){
     try{t=await (await get(urls[k],k===0?'force-cache':'no-cache')).text();if(k>0)R.fallback++}catch(e){t=null}
    }
    if(t===null){bad.push(m.path);continue}
    R.miss++;R.bytes+=t.length;
    // ④ 三层门控之二：每块 sha
    if((await sha(t))!==m.sha256){bad.push(m.path);R.checks['block_'+m.path]=false;continue}
    R.checks['block_'+m.path]=true;await iput(db,m.path,{sha:m.sha256,text:t});
   }
   texts.push(t);
  }
  R.checks.blocks=(bad.length===0);R.bad=bad;
  if(R.checks.blocks&&texts.length===list.length){
   var text=texts.join('');R.assembled=text.length;
   // ⑤ 三层门控之三：拼串 sha
   R.checks.assembly=(await sha(text))===(mraw?JSON.parse(mraw).sha256:as);
   if(!R.checks.assembly){R.phase='integrity';warn('拼串摘要不符');dropLease();
    R.totalMs=Math.round(performance.now()-R.t0);mark();return}
   if(R.mode!=='warm'){await iput(db,'list',list);await iput(db,'assemblySha',JSON.parse(mraw).sha256);
    localStorage.setItem('ib.msha/'+CH,pj.manifestSha256);localStorage.setItem('ib.base/'+CH,pj.base)}
   // ⑥ warm 也无条件装配（probe 门控 ≠ 装配跳过）
   localStorage.setItem('ib.probe.ttl/'+CH,String(Date.now()));
   if(PW!==window){PW.eval(text)}else{(0,eval)(text)}R.phase='done';stage('已就绪');hideNotice();linkage();followLinkage();applyGlassScope();
   if(R.role==='owner'){try{var c=new BroadcastChannel('ib.elio.'+CH);c.postMessage({t:'ready'})}catch(e){}}
  }else{R.phase='integrity';warn('缺块/摘要不符 '+bad.join(','));dropLease()}
 }catch(e){R.err=String(e);R.phase='error';warn('运行时失败：'+String(e));dropLease()}
 R.totalMs=Math.round(performance.now()-R.t0);mark();
 if(R.phase!=='done')notice('Ibili · '+CH+'：'+(R.phase||'未就绪')+'（点此复制诊断）'+(R.err?' / '+R.err:''));})();