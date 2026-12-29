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
// @version      2.0.0.0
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
// @run-at       document-start
// ==/UserScript==
/* Ibili launcher 2.0.0.0 — 埃利奥计划落实形态
   page world（@grant none 拿回页面符号）、运行时装配、三层 sha、异步 CSP 探测 + DOM 可见降级、
   probe 协商不可变前缀、短退避 jitter + 镜像回退、共享缓存单点惊群、缓存完整性守卫、失败不锁死。
   源更新只动源；启动器只在装配/降级算法变化时升号。 */
(async function(){
 var CH='稳定版',SRC='stable-version-source';
 var SOURCE = SRC;
 var RAW='https://raw.githubusercontent.com/ElioXBlaze/Ibili/'+SRC+'/probe.json';
 var JSD='https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/probe.json';
 var R={t0:performance.now(),phase:'boot',req:0,hit:0,miss:0,bytes:0,err:null,cap:'deferred',
  warn:[],checks:{},mode:null,base:null,role:null,event:null,leaseDrop:0,fallback:0,channel:CH};
 function mark(){try{if(document.documentElement)document.documentElement.setAttribute('data-ib-boot',JSON.stringify(R));
  else document.addEventListener('readystatechange',mark,{once:true})}catch(e){}}
 function warn(m){R.warn.push(m);try{console.warn('[Ibili] '+m)}catch(e){}}
 function notice(m){try{
   var d=document.createElement('div');d.setAttribute('data-ib-notice','1');
   d.setAttribute('role','status');d.setAttribute('aria-live','polite');
   d.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483647;'+
    'background:#20263a;color:#fff;padding:14px 20px;border-radius:12px;font:14px/1.6 sans-serif;'+
    'box-shadow:0 8px 30px #0008;max-width:80vw;text-align:center';
   d.textContent=m;
   var mount=function(){(document.body||document.documentElement).appendChild(d)};
   if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
  }catch(e){}}
 function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
 async function sha(s){var d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')}
 async function get(u){R.req++;
  for(var a=0;a<2;a++){
   try{var r=await fetch(u,{cache:'no-store'});
    if(r.status===429||r.status===502||r.status===503){R.fallback++;await sleep(40+Math.random()*70);continue}
    if(!r.ok)throw new Error('HTTP '+r.status);return r;
   }catch(e){R.fallback++;if(a===1)throw e;await sleep(40+Math.random()*70)}
  }throw new Error('RETRY_EXHAUSTED '+u)}
 function idb(){return new Promise(function(res,rej){var q=indexedDB.open('ib-mod-v3/'+CH,1);
  q.onupgradeneeded=function(){q.result.createObjectStore('chunks')};q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})}
 function iget(db,k){return new Promise(function(res,rej){var t=db.transaction('chunks','readonly').objectStore('chunks').get(k);t.onsuccess=function(){res(t.result)};t.onerror=function(){rej(t.error)}})}
 function iput(db,k,v){return new Promise(function(res,rej){var t=db.transaction('chunks','readwrite');t.objectStore('chunks').put(v,k);t.oncomplete=function(){res()};t.onerror=function(){rej(t.error)}})}
 function dropLease(){R.leaseDrop++;try{localStorage.removeItem('ib.probe.lease/'+CH);localStorage.removeItem('ib.msha/'+CH)}catch(e){}}
 // 缓存完整性守卫（逐出/部分态恢复承重面）
 async function complete(db,list,as){if(!list||!as)return false;
  for(var i=0;i<list.length;i++){var v=await iget(db,list[i].path);if(!v||v.sha!==list[i].sha256)return false}
  return true}
 try{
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
  if(now<d){
   R.role='waiter';
   var ch=null;try{ch=new BroadcastChannel('ib.elio.'+CH)}catch(e){}
   await new Promise(function(res){var t0=performance.now(),done=false;
    function stop(v){if(done)return;done=true;R.event=v;res()}
    if(ch)ch.onmessage=function(e){if(e.data&&e.data.t==='ready')stop(e.data)};
    var iv=setInterval(async function(){var l=await iget(db,'list'),a=await iget(db,'assemblySha');
     if(await complete(db,l,a)){stop({t:'cache'});clearInterval(iv)}
     else if(performance.now()-t0>3000){clearInterval(iv);stop(null)}},180);
   });
   list=await iget(db,'list');as=await iget(db,'assemblySha');ok=await complete(db,list,as);
   if(ok&&R.event){
    // 共享缓存快路径：0 网络跳，仍做拼串 sha 第三层门控后无条件装配
    var buf=[];
    for(var q=0;q<list.length;q++){var cv=await iget(db,list[q].path);if(!cv){ok=false;break}
     R.hit++;buf.push(cv.text)}
    if(ok){var btxt=buf.join('');R.assembled=btxt.length;R.checks.assembly=(await sha(btxt))===as;
     if(R.checks.assembly){R.phase='done';R.mode='shared';(0,eval)(btxt);
      R.totalMs=Math.round(performance.now()-R.t0);mark();return}
     R.phase='integrity';warn('拼串摘要不符');dropLease();R.totalMs=Math.round(performance.now()-R.t0);mark();return}
   }
  }else{localStorage.setItem('ib.probe.lease/'+CH,String(now+12000*(.8+Math.random()*.4)));R.role='owner'}
  // ③ probe 协商（只有 owner 与超时回退者走到这里）
  var p0=null;
  try{p0=await get(RAW)}catch(e){p0=null;R.fallback++}
  var pj;
  try{pj=await p0.json()}catch(e){pj=await (await get(JSD)).json();R.fallback++}
  R.base=pj.base||('https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/');
  // 兼容矩阵显式校验（SemVer 不描述双谱系）
  if(pj.compatibility&&pj.compatibility.launcher&&!/2\.0\.0\.0/.test(pj.compatibility.launcher)){
   R.phase='incompatible';warn('兼容矩阵不符 '+pj.compatibility.launcher);dropLease();
   R.totalMs=Math.round(performance.now()-R.t0);mark();return;}
  R.mode=(ok&&old===pj.manifestSha256&&cachedBase===pj.base)?'warm':'cold-or-drift';
  var mraw=null;
  if(R.mode!=='warm'){
   // ③ 三层门控之一：probe.manifestSha256 == sha(清单文件字节)
   mraw=await (await get(R.base+'modules/manifest.json')).text();
   R.checks.manifest=(await sha(mraw))===pj.manifestSha256;
   if(!R.checks.manifest){R.phase='integrity';warn('清单摘要门控不符');dropLease();
    R.totalMs=Math.round(performance.now()-R.t0);mark();return}
   list=JSON.parse(mraw).modules.slice().sort(function(a,b){return a.order-b.order});
  }
  var texts=[],bad=[];
  for(var i=0;i<list.length;i++){
   var m=list[i],v=await iget(db,m.path),t;
   if(v&&v.sha===m.sha256){R.hit++;t=v.text}
   else{
    var urls=[R.base+m.path,'https://cdn.jsdelivr.net/gh/ElioXBlaze/Ibili@'+SRC+'/'+m.path];
    t=null;
    for(var k=0;k<urls.length&&!t;k++){
     try{t=await (await get(urls[k])).text();if(k>0)R.fallback++}catch(e){t=null}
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
   (0,eval)(text);R.phase='done';
   if(R.role==='owner'){try{var c=new BroadcastChannel('ib.elio.'+CH);c.postMessage({t:'ready'})}catch(e){}}
  }else{R.phase='integrity';warn('缺块/摘要不符 '+bad.join(','));dropLease()}
 }catch(e){R.err=String(e);R.phase='error';warn('运行时失败：'+String(e));dropLease()}
 R.totalMs=Math.round(performance.now()-R.t0);mark();})();