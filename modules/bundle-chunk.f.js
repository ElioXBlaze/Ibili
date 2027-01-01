/*屏幕正中那个「倍速 1.5」黑底提示就是本函数造的（BewlyBewly 残留
   player_state.speed HUD）。它借用 B 站 .bpx-player-state-wrap 容器居中显示，
   与本脚本 .ib-float-toast 的「倍速 1.25×」并存 → 两套提示。这里按「倍速类词
   + 数字」精准拦截，只掐倍速 HUD，无字幕/音量/截图提示不受影响。 */
  if(window.__IB_NO_LEGACY_RATE_HUD__&&typeof e==="string"&&
     /(?:倍速|速度|播放速度|再生速度|Speed|Playback speed|배속|ความเร็ว|Tốc độ|Velocidad|Kecepatan|Скорость)\s*[\d.]/.test(e)){
    try{if(window.__IB_RATE_AUDIT__)window.__IB_RATE_AUDIT__.blockedHud++;}catch(_){}
    return;
  }
  Mc||(Mc=document.createElement("div"),Mc.setAttribute("data-ib-legacy-hud","1"),Mc.style.cssText="display: none; position: absolute; z-index: 99; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 8px 12px; background-color: rgba(8, 8, 8, 0.75); color: white; font-size: 22px; border-radius: 4px;");const t=document.querySelector(An.state);t&&(t.parentElement!==Mc.parentElement&&t.parentElement.appendChild(Mc),Mc.textContent=e,Mc.style.display="block",setTimeout(()=>{Mc.style.display="none"},1e3))}function Ob(){qA(),KA()}function Gm(e,t,i){if(i?.aborted)return;let o;const n=()=>clearTimeout(o);o=setTimeout(()=>{i?.removeEventListener("abort",n),i?.aborted||e()},t),i?.addEventListener("abort",n,{once:!0})}function Wre(e){new Kd(20,500,()=>{if(e&&!e.shouldApply())return!0;if(document.querySelector("[data-screen='web']"))return e?.onApplied(),Gm(Ob,1e3,e?.signal),!0;const t=RA();return t&&(e?.onApplied(),Gm(Ob,1e3,e?.signal)),t},{signal:e?.signal,onFinished:e?.onSettled}).start()}function $A(){if(/#reply\d+/i.test(location.hash))return!0;const e=new URLSearchParams(location.search);return e.has("comment_root_id")||e.has("comment_secondary_id")}function zv(e=1e3,t){if(!p.value.videoPlayerScroll||$A())return;const i=()=>{if($A())return;const o=document.querySelector(An.player);if(!o)return;if(p.value.videoPlayerScrollMode==="playerCenter"){const a=o.getBoundingClientRect();window.scrollBy({top:a.top+a.height/2-window.innerHeight/2,behavior:"smooth"});return}const n=document.querySelector(".bpx-player-sending-bar");if(n){const a=n.getBoundingClientRect(),r=window.innerHeight-a.bottom;r<0&&window.scrollBy({top:-r,behavior:"smooth"})}else o.scrollIntoView({block:"center",behavior:"smooth"})};e>0?Gm(i,e,t):i()}function qre(e){new Kd(20,500,()=>{if(e&&!e.shouldApply())return!0;if(document.querySelector("[data-screen='wide']"))return e?.onApplied(),zv(1e3,e?.signal),Gm(Ob,1e3,e?.signal),!0;const t=MA();return t&&(e?.onApplied(),zv(1e3,e?.signal),Gm(Ob,1e3,e?.signal)),t},{signal:e?.signal,onFinished:e?.onSettled}).start()}function MA(){const e=document.querySelector(An.widescreen);return e?(e.click(),!0):!1}function RA(){const e=document.querySelector(An.pagefullscreen);return e?(e.click(),!0):!1}function jre(e){return e&&!e.shouldApply()?(e.onSettled?.(),!1):(zv(1e3,e?.signal),Gm(Ob,2e3,e?.signal),e?.onApplied(),e?.onSettled?.(),!0)}function Kre(){const e=p.value.defaultDanmakuState;if(!e||e==="system")return;const i=e==="remember"?p.value.lastDanmakuState:e==="on";new Kd(20,500,()=>{const o=document.querySelector(An.danmuBtn);if(!o)return!1;if(Ure(o),o.checked===i)return!0;const n=o.closest("label")||(o.parentElement instanceof HTMLElement?o.parentElement:null);return n?n.click():o.click(),o.checked!==i&&(o.checked=i,o.dispatchEvent(new Event("change",{bubbles:!0}))),o.checked===i}).start()}function Gre(){const e=p.value.defaultCaptionState;if(!e||e==="system")return;const i=e==="remember"?p.value.lastCaptionState:e==="on";new Kd(20,500,()=>{const o=document.querySelector(".bpx-player-ctrl-subtitle-close-switch"),n=document.querySelector(".bpx-player-ctrl-subtitle-language-item");return o&&n?(zre(o,n),!o.classList.contains("bpx-state-active")===i||(i?n.click():o.click()),!0):!1}).start()}function Yre(e){p.value.lastDanmakuState=e}function E4(e){p.value.lastCaptionState=e}function Zre(){return document.querySelector(".video-pod__item, .video-pod__list .simple-base-item, .multi-page__item, .page-item")?!0:!!document.querySelector(".video-sections-content-list, .base-video-sections-v1, .video-sections-v1, .video-sections")?.querySelector('a[href*="/video/"]')}function Xre(){return document.querySelector(An.autoPlaySwitchOn)!==null}function Qre(){return document.querySelector(".bpx-player-ctrl-setting-loop input[type=checkbox]")?.checked===!0}function Jre(){return document.querySelector('.bpx-player-ctrl-setting-handoff input[type=radio][value="0"]')?.checked===!0}async function ese(){if(Qre()||Xre()||Jre())return!0;const{isRandomPlayActive:e}=await Promise.resolve().then(()=>qbe);return e()}var Ym=(e=>(e.MULTIPART="multipart",e.COLLECTION="collection",e.RECOMMEND="recommend",e.WATCH_LATER="watchLater",e.PLAYLIST="playlist",e))(Ym||{});const IA=".video-pod__list.section .video-pod__item .multi-p .active";function Gd(){if(C4())return"watchLater";const e=cd();if(e.startsWith("/list/")||e==="/medialist/play"||e.startsWith("/medialist/play/"))return"playlist";const t=k4();return t?t.pageCount>1?"multipart":t.inSeason?"collection":"recommend":document.querySelector([".multi-page .cur-list li",".multi-page-v1 .cur-list li",".multi-page .multi-page__item",".multi-page .page-item",".video-pod__list.multip .video-pod__item",".video-pod .view-mode",".multi-page .view-mode",".multi-page-v1 .view-mode",IA].join(", "))?"multipart":Zre()?"collection":"recommend"}function BA(){const e=k4();return e?e.inSeason&&e.pageCount>1:!!document.querySelector(IA)}function tse(){const e=k4();if(e)return Fre()>=e.pageCount;const t=document.querySelector(".video-pod__list.section .video-pod__item .page-item.active"),i=t?.parentElement?.querySelectorAll(":scope > .page-item");return!!t&&!!i&&t===i[i.length-1]}function Hv(e=Gd()){return e!=="multipart"||!BA()?e:tse()?"collection":"multipart"}function OA(e=Gd()){return e==="multipart"&&BA()?"collection":e}function ise(){if(C4())return"watchLater";if(cd().startsWith("/bangumi/play/"))return"bangumi";switch(Gd()){case"multipart":return"multipart";case"collection":return"collection";case"playlist":return"playlist";default:return null}}function DA(e){return e==="inherit"||e==="default"||e==="webFullscreen"||e==="widescreen"||e==="ibWidescreen"}function FA(){if(!p.value.enableVideoPlayerModeOverrides)return null;const e=p.value.videoPlayerModeOverrides?.momentsDialog;return DA(e)&&e!=="inherit"?e:null}function ose(){if(y4())return"ibWidescreen";if(!p.value.enableVideoPlayerModeOverrides)return p.value.defaultVideoPlayerMode;if(window.name===Dw){const i=FA();if(i)return i}const e=ise();if(!e)return p.value.defaultVideoPlayerMode;const t=p.value.videoPlayerModeOverrides?.[e];return!DA(t)||t==="inherit"?p.value.defaultVideoPlayerMode:t}function T4(){const e=[{container:".auto-play",switchOn:".switch-btn.on",switchOff:".switch-btn:not(.on)"},{container:".continuous-btn",switchOn:".switch-btn.on",switchOff:".switch-btn:not(.on)"}];for(const t of e){let i=document;const o=document.querySelector(t.container);if(!o)continue;i=o;const n=i.querySelector(t.switchOn),a=i.querySelector(t.switchOff);if(n)return{button:n,isOn:!0};if(a)return{button:a,isOn:!1}}return null}function Bc(e){new Kd(30,500,()=>{const t=document.querySelector(".bpx-player-ctrl-setting-loop input[type=checkbox]");return t?(t.checked!==e&&(t.checked=e,t.dispatchEvent(new Event("change",{bubbles:!0}))),t.checked===e):!1}).start()}let A4=!1,L4=!1;function nse(){document.addEventListener("click",e=>{if(L4)return;e.target.closest(".auto-play .switch-btn, .continuous-btn .switch-btn")&&(A4=!0)},!0)}function ase(){A4=!1}function Rl(e){new Kd(30,500,()=>{const t=T4();if(!t)return!1;const{button:i,isOn:o}=t;if(o!==e){L4=!0;try{i.click()}finally{setTimeout(()=>{L4=!1},0)}return T4()?.isOn===e}return!0}).start()}function Zm(e){e&&Bc(!1),new Kd(30,500,()=>{const t=e?"0":"2",i=document.querySelector(`.bpx-player-ctrl-setting-handoff input[type=radio][value="${t}"]`);return i?(i.checked||(i.click(),i.checked||(Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"checked")?.set?.call(i,!0),i.dispatchEvent(new Event("input",{bubbles:!0})),i.dispatchEvent(new Event("change",{bubbles:!0})))),i.checked):!1}).start()}function rse(e=Gd()){return e!=="recommend"}function $4(e){return e==="multipart"||e==="collection"||e==="watchLater"||e==="playlist"}let Db=null,VA=!1;function sse(e){VA=e}function lse(e){if(Db?.videoType===e)return;const t=document.querySelector(".bpx-player-ctrl-setting-loop input[type=checkbox]"),i=document.querySelector('.bpx-player-ctrl-setting-handoff input[type=radio][value="0"]');Db={videoType:e,autoPlay:T4()?.isOn??null,loop:t?.checked??null,playlistHandoff:i?.checked??null}}function cse(){const e=Db;Db=null,e&&(e.loop!==null&&Bc(e.loop),$4(e.videoType)&&e.playlistHandoff!==null&&Zm(e.playlistHandoff),e.autoPlay!==null&&Rl(e.autoPlay))}function M4(e=Gd()){switch(e){case"multipart":return p.value.autoPlayMultipart;case"collection":return p.value.autoPlayCollection;case"recommend":return p.value.autoPlayRecommend;case"watchLater":return p.value.autoPlayWatchLater;case"playlist":return p.value.autoPlayPlaylist;default:return"default"}}function dse(e){if(p.value.useBilibiliDefaultAutoPlay)return!0;const t=M4(e);return t==="autoPlay"||t==="autoPlayWithRecommend"||t==="default"}function NA(){const e=Gd(),t=Hv(e);return t!==OA(e)?!1:dse(t)}function Fb(){const e=document.querySelector(An.player);return e instanceof HTMLElement&&(e.classList.contains("bpx-state-ad")||e.getAttribute("data-ad")==="true")?!0:!!document.querySelector([".bpx-player-ads",".bilib-player-ads",".bpx-player-ad-wrap",".bpx-player-adwrap",".bpx-player-pic-ad",".bpx-player-ads-wrap",".bpx-player-ads-skip",".bpx-player-btn-skip"].join(","))}const use=[".bpx-player-ending-wrap",".bilib-player-ending-panel"].join(",");function UA(){return Array.from(document.querySelectorAll(use)).some(e=>{if(e.classList.contains("bpx-state-hidden")||!e.getClientRects().length)return!1;const t=getComputedStyle(e);return t.display!=="none"&&t.visibility!=="hidden"&&t.visibility!=="collapse"})}function Wv(){return Fb()?!1:UA()?!0:!!zi()?.ended}function zA(e=Hv()){lse(e),Bc(!1),$4(e)&&Zm(!1),Rl(!1)}function HA(){const e=Hv();if(VA&&NA()){zA(e);return}if(p.value.useBilibiliDefaultAutoPlay){cse();return}const t=M4(e);if(Db=null,!A4){if($4(e)){switch(t){case"autoPlay":Zm(!0);break;case"autoPlayWithRecommend":Zm(!0),Rl(!0);break;case"pauseAtEnd":Zm(!1),Rl(!1);break;case"loop":Zm(!1),Rl(!1),(e==="multipart"||e==="collection")&&Bc(!0);break}return}switch(t){case"autoPlay":Bc(!1),Rl(!0);break;case"autoPlayWithRecommend":Bc(!1),Rl(!0);break;case"pauseAtEnd":Bc(!1),Rl(!1);break;case"loop":Bc(!0),Rl(!1);break}}}function mse(e){if(e){const o=e.querySelector(An.playBtn);if(o){o.click();return}}const t=document.querySelector(An.player);if(t){const o=t.querySelector(An.playBtn);if(o){o.click();return}}const i=zi();i&&(i.paused?i.play():i.pause())}function Xm(e,t){const i=zi();!i||i.readyState===0||!Number.isFinite(i.duration)||t<1&&!i.paused||(e?i.currentTime=Math.min(i.currentTime+t,i.duration-1):i.duration===i.currentTime?pse():i.currentTime=Math.max(i.currentTime-t,0))}function pse(e){const t=document.querySelector(An.videoArea);t&&t.click();const i={bubbles:!0,cancelable:!0,key:"ArrowLeft",code:"ArrowLeft",keyCode:37},o=new KeyboardEvent("keydown",i),n=new KeyboardEvent("keyup",i);document.body.dispatchEvent(o),document.body.dispatchEvent(n)}async function fse(){const e=zi();e&&document.pictureInPictureEnabled&&!e.disablePictureInPicture&&e.readyState!==0&&(document.fullscreenElement&&await document.exitFullscreen(),document.pictureInPictureElement?document.exitPictureInPicture():e.requestPictureInPicture())}function bse(){const e=document.querySelector(".bpx-player-ctrl-setting-lightoff input[type=checkbox], .bilib-player-video-btn-setting-right-others-content-lightoff input[type=checkbox], .squirtle-lightoff");if(e){e.click();return}const t=document.querySelector(".bilib-player-video-btn-setting");t&&(t.addEventListener("mouseover",()=>{setTimeout(()=>{t.dispatchEvent(new MouseEvent("mouseout")),setTimeout(()=>{const i=document.querySelector(".bpx-player-ctrl-setting-lightoff input[type=checkbox], .bilib-player-video-btn-setting-right-others-content-lightoff input[type=checkbox], .squirtle-lightoff");i&&i.click()},100)},150)},{once:!0}),t.dispatchEvent(new MouseEvent("mouseover")))}function gse(){const e=document.querySelector(".bpx-player-ctrl-subtitle-close-switch"),t=document.querySelector(".bpx-player-ctrl-subtitle-language-item");if(e&&t){const n=e.classList.contains("bpx-state-active");n?t.click():e.click(),p.value.defaultCaptionState==="remember"&&E4(n);return}let i=document.querySelector(".bilib-player-iconfont-subtitle");if(i){if(i.nextElementSibling)i.click();else{const n=i.parentElement;n&&(n.addEventListener("mouseover",()=>{setTimeout(()=>{n.dispatchEvent(new MouseEvent("mouseout")),setTimeout(()=>i.click(),500)},150)},{once:!0}),n.dispatchEvent(new MouseEvent("mouseover")))}return}if(i=document.querySelector(".bpx-player-ctrl-subtitle span"),i){i.click();return}const o=document.querySelector(".squirtle-subtitle-wrap");if(o&&o.firstElementChild){o.firstElementChild.click();return}Ic(jd("player_state.no_captions"))}function R4(e,t=zi()){
/*旧实现同时写 playbackRate / savedPlaybackRate / defaultPlaybackRate
   并污染 __IB_RATE_SYNC__，与 Rate.apply 互拉。现在只 clamp 后转发给单一真值源。
   调用方：WA / hse / 残留设置页 uve() 的 applyPlaybackRate 消息。 */
  if(!Number.isFinite(e))return!1;
  const i=FS(e);
  try{if(window.__IB_RATE_SET__){window.__IB_RATE_SET__(i);return!0;}}catch(_){}
  try{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(0);}catch(_){}
  return!0;
}function WA(e){
/*残留快捷键升/降档：只转发，不再自己写 DOM、不再弹居中 HUD。 */
  try{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(e?1:-1);}catch(_){}
}function hse(){
/*残留 resetPlaybackRate：只转发。 */
  try{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(0);}catch(_){}
}function qA(){$b!==void 0&&window.clearTimeout($b),$b=void 0,Lb=0,jA()}function jA(){
/*残留记忆轮询停用。倍速记忆由 Ibili 的 CFG.rate / Rate.remember
   单独负责，不再有第二处每秒写回 <video>。 */Lb=0;return;
}function KA(){Rb!==void 0&&window.clearTimeout(Rb),Rb=void 0,Mb=0,GA()}function GA(){
/*残留 ratechange / loadedmetadata 记忆监听整体停用：
   它们会把 savedPlaybackRate 与 defaultPlaybackRate 写回 <video>，是第二套真值。 */
  Mb=0;return;
}function vse(){const e=zi();e&&(e.currentTime=0,e.paused&&e.play())}function I4(e){const t=zi();if(!t)return;let i=t.style.width;i===""&&(i="100%"),e>0?t.style.width=i==="50%"?"75%":"100%":e<0?t.style.width=i==="100%"?"75%":"50%":t.style.width="100%",t.style.margin="auto"}function _se(){try{window.__IB_DM_STATUS__&&window.__IB_DM_STATUS__()}catch(e){}}function yse(){$r||($r=document.createElement("div"),$r.style.cssText="display: none; position: absolute; z-index: 99; top: 0px; left: 50%; transform: translateX(-50%); padding: 4px 8px; background-color: rgba(8, 8, 8, 0.75); color: white; font-size: 22px;");const e=document.querySelector(An.state),t=document.querySelector(An.title),i=document.querySelector(An.subtitle);e&&t&&t.textContent?(e.parentElement!==$r.parentElement&&(e.parentElement.appendChild($r),$r.style.display="none"),$r.style.display==="none"?(i&&i.getAttribute("title")?$r.textContent=`${t.textContent} - ${i.getAttribute("title")}`:$r.textContent=t.textContent,$r.style.display="block"):$r.style.display="none"):$r.style.display="none"}function wse(){ss||(ss=document.createElement("div"),ss.style.cssText="display: none; position: absolute; z-index: 99; bottom: 55px; right: 20px; padding: 4px 8px; background-color: rgba(8, 8, 8, 0.75); color: white; font-size: 16px; border-radius: 4px;"),ss.style.display==="none"?YA(!0):(ss.style.display="none",Bb&&(clearTimeout(Bb),Bb=null))}function YA(e=!1){const t=zi(),i=document.querySelector(An.state);if(i&&t&&t.readyState!==0&&Number.isFinite(t.duration)){const o=Math.round(t.currentTime),n=Math.round(t.duration),a=n-o,r=`${x4(o)} / ${x4(n)} [-${x4(a)}]`;e&&(ss.style.display="block"),i.parentElement!==ss.parentElement&&i.parentElement.appendChild(ss),ss.textContent=r,Bb=window.setTimeout(YA,1e3)}else Bb=null,ss&&(ss.style.display="none")}function kse(){ls||(ls=document.createElement("div"),ls.style.cssText="display: none; position: absolute; z-index: 99; top: 10px; right: 20px; padding: 4px 8px; background-color: rgba(8, 8, 8, 0.75); color: white; font-size: 16px; border-radius: 4px;"),ls.style.display==="none"?ZA(!0):(ls.style.display="none",Rc&&(clearInterval(Rc),Rc=null))}function ZA(e=!1){const t=document.querySelector(An.state);if(t){const i=new Date,o=i.getHours().toString().padStart(2,"0"),n=i.getMinutes().toString().padStart(2,"0"),a=i.getSeconds().toString().padStart(2,"0"),r=`${o}:${n}:${a}`;e&&(ls.style.display="block"),t.parentElement!==ls.parentElement&&t.parentElement.appendChild(ls),ls.textContent=r,Rc||(Rc=window.setInterval(ZA,1e3))}else Rc&&(clearInterval(Rc),Rc=null),ls&&(ls.style.display="none")}function Sse(){zv(3e3)}function Pse(){const e=zi();return e?Math.round(e.volume*100):0}function Cse(e,t=!1){const i=zi();if(!i)return!1;const o=Math.max(0,Math.min(100,e));return i.volume=o/100,o>0&&i.muted&&(i.muted=!1),t&&Ic(jd("player_state.volume",{volume:o})),!0}function XA(e){const i=Pse()+e;return Cse(i,!0)}function xse(){try{if(document.querySelector(".bpx-player-interaction-question"))return!0;const t=window.location.href;return!!(t.includes("?")&&(t.includes("edge_id=")||t.includes("graph_version="))||document.querySelector('.bpx-player-ctrl-btn[aria-label*="互动"]'))}catch(e){return console.error("检查互动视频时出错:",e),!1}}function Ese(){if(p.value.useBilibiliDefaultAutoPlay)return;const e=Hv();if(e!=="multipart"&&e!=="collection"||M4(e)==="autoPlayWithRecommend")return;const i=document.querySelector(".bpx-player-ending-related-item-title");if(!i||!i.textContent)return;const o=i.textContent.trim(),n=document.querySelectorAll(".video-page-card-small .title");if(n.length===0)return;let a=!1;for(const r of Array.from(n)){const l=r.textContent?.trim();if(l&&l===o){a=!0;break}}if(a){const r=document.querySelector(".bpx-player-ending-related-item-cancel");r&&r.click()}}function Tse(){Ib!==void 0&&window.clearTimeout(Ib),Ib=void 0,Uv=0,QA()}function QA(){const e=zi();if(!e){if(Uv>=S4)return;Uv++,Ib=window.setTimeout(()=>{Ib=void 0,QA()},1e3);return}Uv=0,!e.hasAttribute("ib-auto-exit-listener")&&(e.setAttribute("ib-auto-exit-listener","true"),e.addEventListener("ended",async()=>{if(!xse()&&(setTimeout(()=>{Ese()},1500),p.value.autoExitFullscreenOnEnd)){if(await ese())return;(document.fullscreenElement||document.webkitFullscreenElement)&&(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen&&document.webkitExitFullscreen());const t=document.querySelector(An.pagefullscreen);t&&t.classList.contains("bpx-state-entered")&&t.click()}}))}function In(e,t={}){return String(ko.global.t(e,t))}const pe="ib-widescreen-root",qv=".ib-widescreen-danmaku-dock .bpx-player-sending-bar",bn=`#${pe}:is([data-player-revision="1"], [data-player-revision="2"]) ${qv}`,Ase=`#${pe}[data-player-revision="2"] ${qv}`,gi="html.animePlaybackAndMoviePage",Qm="ib-widescreen-loading",Yd="ib-widescreen-switch-hint",B4="ib-widescreen-user-exit",JA="ib-widescreen-applied",_a="ib-widescreen-active",O4="ib-widescreen-empty",Il="ib-widescreen-episode-section",Lse='.video-pod__item, .multi-page__item, .page-item, .list-item, .episode-item, .section-item, .collect-item, [class*="PlayerEpisodePanel_episodeRow"], [class*="EpisodeVirtualList_numberItem"], [class*="EpisodeVirtualList_listItem"]',Vb='[class*="PaginatedEpList_root"]',eL=`${Vb}, [class*="SectionPanel_panel"]`,$se='[class*="SectionSkeleton_panel"], [aria-label="选集加载中"]',Mse='[class*="SectionPanel_panel"], [class*="SectionHeader_header"], [class*="EpisodeVirtualList_scroll"], [class*="PlayerEpisodePanel_episodeRow"]',tL="data-ib-react-bridge",jv=360,iL=460,oL=96,Rse=320,Ise=800,Bse=480,Kv=16,nL=240,D4=180,aL=6e3,Ose=15e3,Dse=200,Fse=50,Vse=3e3,Nse=800,Use=1e3,zse="#comment-module, #comment-body, #commentapp",Hse=".reply-time, .sub-reply-time, .reply-time-location",Wse=".reply-item, .sub-reply-item, bili-comment-renderer",rL="bili-comments, bili-comment-box, bili-comment-renderer, .reply-list, .comment-list, .reply-box, .comment-header",F4=".bpx-player-ctrl-full, .bilib-player-video-btn-fullscreen, .squirtle-video-fullscreen",sL=[".bpx-player-ctrl-wide",".bilib-player-video-btn-widescreen",".squirtle-video-widescreen",".bpx-player-ctrl-web",".bilib-player-video-web-fullscreen",".squirtle-video-pagefullscreen",F4].join(", ");let Ut=null,Zd=null,Gv=null,Yv,Nb,V4,N4,Jm,Ub=!1,Xd=null,U4=null,Qd,Jd,Zv,ep,zb,z4=0,tp=!1,Xv="right",Oc,Hb,lL=!1;const Po={player:["#bilib-player-wrap","#playerWrap","#bilib-player","#bilibiliPlayer",".bpx-player-container",".player-wrap"],title:[".video-title","h1.video-title",".video-info-title h1",".bpx-player-top-title",'[class*="mediainfo_mediaTitle"]',"#viewbox_report .title","h1[title]"],info:['[class*="mediainfo_mediaInfoWrap"]',".video-info-detail-list",".video-info-detail-content"],upPanel:[".up-panel-container",".up-info-container",".up-info",".upinfo"],toolbar:["#arc_toolbar_report",".video-toolbar-container",".toolbar"],description:["#v_desc",".video-desc-container"],tags:[".video-tag-container","#v_tag"],danmakuInput:[".bpx-player-sending-bar",".bilib-player-video-sendbar",".bilib-player-video-inputbar",'[class*="NanoPlayer_nonoPlayerSendingBar"]'],danmakuFocusable:[".danmaku-wrap .bui-collapse-header",".danmaku-box .bui-collapse-header",".danmaku-wrap .bpx-player-dm-setting-left",".danmaku-box .bpx-player-dm-setting-left"],comment:["#comment-module","#comment-body","#commentapp",".commentapp",".comment-container",".bili-comment-container",".bb-comment"],danmaku:["#danmukuBox",'[class*="DanmukuBox_wrap"]',".danmaku-box",".danmaku-wrap",".bpx-player-dm-wrap"],playlist:[".action-list-container",'[class*="eplist_ep_list_wrapper"]',"#eplist_module",'[class*="numberList_wrapper"]','[class*="imageList_wrap"]','[class*="PaginatedEpList_root"]',".video-pod",".video-pod__body",".multi-page",".multi-page-v1",".base-video-sections-v1",".video-sections-v1",".video-sections-content-list",'[class*="PlayerEpisodePanel_panel"]'],playlistControls:[".auto-play",".continuous-btn"],recommend:['[class*="recommend_wrap"]',".recommend-list-v1",".recommend-list",".rec-list",".next-play"]};function Wb(){return document.documentElement.classList.contains("animePlaybackAndMoviePage")||/\/bangumi\/play\//.test(location.pathname)}function H4(e,t){return!t&&e.includes("[class*=")}function Mr(e,t=document){const i=Wb();for(const o of e){if(H4(o,i))continue;const n=t.querySelector(o);if(n)return n}return null}function W4(e){return e.length===0?null:e.length===1?e[0]:e.find(t=>t.offsetParent!==null)??e[0]}function Bl(e){const t=Wb();for(const i of e){if(H4(i,t))continue;const o=Array.from(document.querySelectorAll(i)).filter(a=>!a.closest(`#${pe}`)&&a.parentNode),n=W4(o);if(n)return n}return null}function cL(e){return!e.matches(eL)&&!e.querySelector(eL)?!1:!!e.querySelector($se)&&!e.querySelector(Mse)}function dL(e){return e.closest(Vb)}function qse(e){return e.matches('[class*="SectionPanel_panel"]')&&!dL(e)}function jse(e){const t=dL(e);return t&&!t.closest(`#${pe}`)?t:e}function q4(e){e.setAttribute(tL,"true")}function uL(e){e.removeAttribute(tL)}function Kse(){const e=Wb();for(const t of Po.playlist){if(H4(t,e))continue;const i=Array.from(document.querySelectorAll(t)).filter(n=>!n.closest(`#${pe}`)&&n.parentNode&&!cL(n)),o=W4(i);if(o)return jse(o)}return null}function Gse(e){return e.closest(Wse)||e.parentElement?.closest(Po.comment.join(","))?!1:e.matches(`${zse}, .commentapp`)?!0:!!e.querySelector(rL)}function Qv(e=document,t=!1){const i=[];for(const o of Po.comment)for(const n of Array.from(e.querySelectorAll(o)))t&&n.closest(`#${pe}`)||Gse(n)&&i.push(n);return W4(i)}function cs(e,t,i,o=!1){if(!e||!o&&e.closest(`#${pe}`)||t.contains(e))return!1;const n=e.parentNode;if(!n)return!1;const a=document.createComment("ib-widescreen-placeholder");return n.insertBefore(a,e),t.appendChild(e),i.push({node:e,placeholder:a}),!0}function Yse(e,t,i,o=8){let n=0;for(const a of e){const r=Array.from(document.querySelectorAll(a));for(const l of r){if(n>=o)return n;if(!(l.closest(`#${pe}`)||!l.parentNode||t.contains(l))&&cs(l,t,i)){n++;continue}}}return n}function Zse(e,t){const i=t.findIndex(a=>a.node===e);if(i<0)return!1;const[o]=t.splice(i,1);uL(o.node);const n=o.placeholder.parentNode;return n&&n.insertBefore(o.node,o.placeholder),o.placeholder.remove(),!0}function Xse(e){for(const{node:t,placeholder:i}of[...e].reverse()){uL(t);const o=i.parentNode;o&&(o.insertBefore(t,i),i.remove())}e.length=0}function qb(e,t){const i=t.findIndex(o=>o.node===e);if(i>=0){const[o]=t.splice(i,1);o.placeholder.remove()}e.remove()}function ip(e,t,i,o=!1){const n=Mr(e,t),a=o&&Mr(e,t)||Bl(e);if(n&&a&&n!==a){qb(n,i);const l=cs(a,t,i,o);return{found:l,changed:l}}if(n)return{found:!0,changed:!1};const r=cs(a,t,i,o);return{found:r,changed:r}}function Qse(e){return Array.from(e.querySelectorAll("*")).some(t=>!!t.shadowRoot)}function Jse(e){return e.isConnected?e.querySelector(rL)?!0:Qse(e):!1}function ele(e,t){if(Qv(e))return{found:!0,changed:!1};const o=Qv(document,!0);if(!o||!Jse(o))return{found:!1,changed:!1};const n=cs(o,e,t);return{found:n,changed:n}}function tle(e,t){if(Mr(Po.playlistControls,e))return!0;if(!Mr(Po.playlist,e)&&!Bl(Po.playlist))return!1;const i=Bl(Po.playlistControls),o=Po.playlist.join(",");let n=i?.closest(o);for(;n?.parentElement;){const r=n.parentElement.closest(o);if(!r||r===n)break;n=r}const a=n??i?.parentElement;return!a||a===document.body?!1:cs(a,e,t)}let Jv=null;function ile(e){Jv=e,Ut&&(i_(Ut),e&&j4("playlist"))}function ole(e,t,i){i.element.parentElement!==e&&e.appendChild(i.element),o_(e),t.textContent!==i.label&&(t.textContent=i.label)}function nle(e){const t=document.createElement("div");return t.className=O4,t.textContent=e,t}function j4(e){if(Ut){Ut.activeTab=e,Ut.root.dataset.activeTab=e;for(const[t,i]of Object.entries(Ut.tabButtons)){const o=t===e;i.classList.toggle("is-active",o),i.setAttribute("aria-selected",String(o)),Ut.panels[t].hidden=!o}e==="danmaku"&&Ale(Ut),X4(Ut)}}function K4(e,t=!1){if(!Ut)return;p.value.enableIbWidescreenSidebarResize&&(e="narrow"),delete Ut.root.dataset.sidebarExpanded,Ut.sidebarMode=e,Ut.root.dataset.sidebarMode=e;const i=e==="fit",o=Ut.sidebarPosition==="right";Ut.sidebarToggleButton.textContent=o?i?"‹":"›":i?"›":"‹",Ut.sidebarToggleButton.title=In(i?o?"widescreen.show_narrow_right":"widescreen.show_narrow_left":o?"widescreen.collapse_right":"widescreen.collapse_left"),Ut.sidebarToggleButton.setAttribute("aria-label",Ut.sidebarToggleButton.title),t||(Dl(),Us(Ut))}function mL(){const e=Mr(Po.title),t=e?.getAttribute("title")||e?.textContent?.trim();return t||document.querySelector('meta[itemprop="name"], meta[property="og:title"]')?.content?.replace(/_哔哩哔哩_bilibili$/,"")||document.title.replace(/_哔哩哔哩_bilibili$/,"")}function ale(){const e=document.createElement("div");return e.className="ib-widescreen-title",e.textContent=mL(),e}function rle(){const e=document.createElement("div");e.className="ib-widescreen-toolbar";const t=document.createElement("button");return t.type="button",t.className="ib-widescreen-close",t.textContent=In("widescreen.exit"),t.title=In("widescreen.exit_title"),t.setAttribute("aria-label",t.title),t.addEventListener("click",()=>yn({userInitiated:!0})),e.append(ale(),t),e}function G4(e,t){const i=document.createElement("button");i.type="button",i.className="ib-widescreen-tab",i.textContent=t,i.setAttribute("role","tab");let o=!1;return i.addEventListener("click",n=>{n.detail<2&&(o=Ut?.activeTab===e),Ut?.activeTab!==e&&j4(e)}),i.addEventListener("dblclick",()=>{!Ut||Ut.activeTab!==e||!o||pL(Ut.sidebarEl)}),i}function pL(e){e.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}function sle(e){const t=document.createElement("div");t.className="ib-widescreen-sidebar-actions";const i=document.createElement("button");i.type="button",i.className="ib-widescreen-back-to-top",i.title=In("layout_editor.back_to_top"),i.setAttribute("aria-label",i.title),i.hidden=!0;const o=document.createElement("span");return o.className="ib-widescreen-back-to-top-icon i-line-md:arrow-small-up",o.setAttribute("aria-hidden","true"),i.appendChild(o),i.addEventListener("click",()=>pL(e)),e.addEventListener("scroll",()=>{const n=e.scrollTop<=1;i.hidden!==n&&(i.hidden=n),Ut?.sidebarEl===e&&X4(Ut)},{passive:!0}),t.appendChild(i),t}function lle(){const e=document.createElement("button");return e.type="button",e.className="ib-widescreen-sidebar-toggle",e.addEventListener("click",()=>{yL(),K4(Ut?.sidebarMode==="fit"?"narrow":"fit")}),e}function cle(){const e=document.createElement("div");return e.className="ib-widescreen-sidebar-resize-handle",e.tabIndex=0,e.setAttribute("role","separator"),e.setAttribute("aria-orientation","vertical"),e.setAttribute("aria-label",In("widescreen.resize_sidebar")),e.title=In("widescreen.resize_sidebar_title"),e}function fL(){return""}function jb(e=!1){Qd&&(clearTimeout(Qd),Qd=void 0);const t=Xd,i=U4;if(Xd=null,U4=null,!t&&!i)return;const o=()=>{t?.remove(),i?.remove()};if(e||!t){o();return}t.classList.add("is-leaving"),setTimeout(o,D4)}function dle(e){if(op(!0),Xd?.isConnected){const a=Xd.querySelector(".ib-widescreen-switch-hint-label");a&&(a.textContent=e),Xd.classList.remove("is-leaving"),Xd.classList.add("is-visible"),Qd&&clearTimeout(Qd),Qd=setTimeout(()=>jb(),aL);return}jb(!0),document.querySelectorAll(`#${Yd}`).forEach(a=>a.remove()),U4=ir(`
    #${Yd} {
      position: fixed;
      left: 50%;
      top: 50%;
      z-index: 2147482999;
      display: flex;
      max-width: calc(100vw - 24px);
      align-items: center;
      gap: var(--ib-space-2, 8px);
      padding: var(--ib-space-2, 8px);
      color: #fff;
      background: transparent;
      border: 0;
      font-family: var(--ib-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      opacity: 0;
      pointer-events: none;
      transform: translate(-50%, calc(-50% + 4px));
      transition: opacity ${D4}ms ease, transform ${D4}ms ease;
    }

    #${Yd}.is-visible {
      opacity: 1;
      transform: translate(-50%, -50%);
    }

    #${Yd}.is-leaving {
      opacity: 0;
      transform: translate(-50%, calc(-50% - 4px));
    }

    #${Yd} .ib-widescreen-switch-hint-icon {
      width: 36px;
      height: 36px;
      flex: 0 0 auto;
      object-fit: contain;
    }

    #${Yd} .ib-widescreen-switch-hint-label {
      min-width: 0;
      font-size: var(--ib-font-size-control, 13px);
      font-weight: var(--ib-font-weight-medium, 500);
      line-height: var(--ib-line-height-control, 18px);
      overflow-wrap: anywhere;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9), 0 0 8px rgba(0, 0, 0, 0.72);
    }
  `);const t=document.createElement("div");t.id=Yd,t.setAttribute("role","status"),t.setAttribute("aria-live","polite");const i=fL();if(i){const a=document.createElement("img");a.className="ib-widescreen-switch-hint-icon",a.src=i,a.alt="",a.setAttribute("aria-hidden","true"),t.appendChild(a)}const o=document.createElement("span");o.className="ib-widescreen-switch-hint-label",o.textContent=e,t.appendChild(o),(document.body??document.documentElement).appendChild(t),Xd=t,requestAnimationFrame(()=>t.classList.add("is-visible")),Qd=setTimeout(()=>jb(),aL)}function bL(){if(Zd)return;Gv=ir(`
    #${Qm} {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--ib-space-2, 8px);
      overflow: hidden;
      color: #18191c;
      background: #fff;
      font-family: var(--ib-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      opacity: 1;
      transition: opacity ${nL}ms ease;
    }

    #${Qm}.is-leaving {
      opacity: 0;
      pointer-events: none;
    }

    html.dark #${Qm} {
      color: #f1f2f3;
      background: #17181a;
    }

    #${Qm} .ib-widescreen-loading-icon {
      width: 36px;
      height: 36px;
      flex: 0 0 auto;
      object-fit: contain;
    }

    #${Qm} .ib-widescreen-loading-label {
      min-width: 0;
      font-size: var(--ib-font-size-control, 13px);
      font-weight: var(--ib-font-weight-medium, 500);
      line-height: var(--ib-line-height-control, 18px);
      overflow-wrap: anywhere;
    }
  `);const e=fL();if(!e)return;const t=document.createElement("div");t.id=Qm,t.setAttribute("role","status"),t.setAttribute("aria-live","polite");const i=document.createElement("img");i.className="ib-widescreen-loading-icon",i.src=e,i.alt="",i.setAttribute("aria-hidden","true");const o=document.createElement("span");o.className="ib-widescreen-loading-label";const n=()=>{o.textContent=In("widescreen.loading")};n(),Yv?.(),Yv=Ee(ko.global.locale,n),t.append(i,o),(document.body??document.documentElement).appendChild(t),Zd=t;const r=c=>{const d=c.target;d instanceof HTMLVideoElement&&d===zi()&&ule()};document.addEventListener("playing",r,!0),V4=()=>{document.removeEventListener("playing",r,!0),V4=void 0};const l=c=>{c.key==="Escape"&&(v4()||(c.preventDefault(),c.stopPropagation(),yn({userInitiated:!0})))};document.addEventListener("keydown",l,!0),N4=()=>{document.removeEventListener("keydown",l,!0),N4=void 0}}function ule(){Ub=!0,op()}function op(e=!1){V4?.(),N4?.(),Yv?.(),Yv=void 0,Jm&&(clearTimeout(Jm),Jm=void 0),Nb&&(clearTimeout(Nb),Nb=void 0);const t=Zd,i=Gv;if(!t&&!i)return;const o=()=>{t?.remove(),i?.remove(),Zd===t&&(Zd=null),Gv===i&&(Gv=null),Nb=void 0};if(e||!t){o();return}requestAnimationFrame(()=>t.classList.add("is-leaving")),Nb=setTimeout(o,nL)}function e_(){return!!Ut||tp||!!Jd||!!Zd}function gL(e){const t=typeof e.composedPath=="function"?e.composedPath():[];for(const i of t)if(i instanceof HTMLElement&&i.matches(sL))return i;return e.target instanceof Element?e.target.closest(sL):null}function hL(e){return e.classList.contains("bpx-state-entered")||!!e.closest('[data-screen="web"], [data-screen="wide"]')||!!document.fullscreenElement||!!document.webkitFullscreenElement}function mle(e){if(!e_()||e instanceof MouseEvent&&e.button!==0)return;const t=gL(e);if(!t)return;const i=hL(t),o=t.matches(F4);yn({userInitiated:!0}),!(i||o)&&setTimeout(()=>{!t.isConnected||hL(t)||t.click()},0)}function ple(e){if(!e.isTrusted)return!1;const t=gL(e);return!!t&&!t.matches(F4)}function Y4(){lL||(lL=!0,document.addEventListener("click",mle,!0))}let vL=!1;function fle(){vL||(vL=!0,Ee(()=>p.value.ibWidescreenCenterVerticalVideo,()=>{Ut&&(Dl(),Us(Ut))}),Ee(()=>[p.value.ibWidescreenSidebarPriority,p.value.enableIbWidescreenSidebarResize],([e,t])=>{Ut&&(Ut.root.dataset.sidebarResizable=String(t),K4(e==="sidebar"?"narrow":"fit"),eu(t?Qi.value.ibWidescreenSidebarWidth:0))}))}function ble(){if(Y4(),Ut||Ub)return;const e=zi();if(e&&!e.paused&&!e.ended){Ub=!0,op(!0);return}bL(),Zd&&(Jm||(Jm=setTimeout(()=>{Jm=void 0,Ub=!0,op()},Ose)))}function gle(e="right"){const t=document.createElement("div");t.id=pe,t.dataset.sidebarPosition=e;const i=document.createElement("div");i.className="ib-widescreen-stage";const o=document.createElement("main");o.className="ib-widescreen-player-slot";const n=document.createElement("div");n.className="ib-widescreen-player-frame";const a=document.createElement("div");a.className="ib-widescreen-danmaku-dock";const r=lle();o.append(n,a,r);const l=document.createElement("aside");l.className="ib-widescreen-sidebar";const c=cle(),d=document.createElement("div");d.className="ib-widescreen-sidebar-top";const u=document.createElement("div");u.className="ib-widescreen-sidebar-details";const m=document.createElement("div");m.className="ib-widescreen-info-slot";const f=document.createElement("div");f.className="ib-widescreen-up-slot";const b=document.createElement("div");b.className="ib-widescreen-action-slot";const w=document.createElement("div");w.className="ib-widescreen-description-slot";const k=document.createElement("div");k.className="ib-widescreen-tags-slot",d.append(rle(),m,f,b),u.append(w,k);const x=document.createElement("div");x.className="ib-widescreen-tabs",x.setAttribute("role","tablist");const _={comment:G4("comment",In("widescreen.comments")),danmaku:G4("danmaku",In("widescreen.danmaku")),playlist:G4("playlist",In("widescreen.episodes"))};x.append(_.comment,_.danmaku,_.playlist);const y=document.createElement("div");y.className="ib-widescreen-panels";const v={comment:document.createElement("section"),danmaku:document.createElement("section"),playlist:document.createElement("section")};for(const[S,C]of Object.entries(v))C.className=`ib-widescreen-panel ib-widescreen-panel-${S}`,C.setAttribute("role","tabpanel"),y.appendChild(C);return l.append(d,u,x,y,sle(l)),e==="left"?i.append(l,o):i.append(o,l),i.appendChild(c),t.appendChild(i),document.body.appendChild(t),{root:t,playerSlot:o,playerFrame:n,danmakuDock:a,sidebarEl:l,sidebarResizeHandle:c,sidebarTop:d,sidebarDetails:u,infoSlot:m,upSlot:f,toolbarSlot:b,descriptionSlot:w,tagsSlot:k,panels:v,tabButtons:_,sidebarToggleButton:r}}function hle(){return ir(`
    body.${_a} {
      overflow: hidden !important;
      background: #0f1115 !important;
    }

    body.${_a} .bili-header,
    body.${_a} .fixed-sidenav-storage,
    body.${_a} .mini-player-window {
      display: none !important;
    }

    /* 点赞/三连动效的 SVGA 容器会被组件搬到 body 下，脱离 #ROOT_ID，
       这里用同一个主题滤镜兜底，保证宽屏模式下进度环与三连烟花也跟随主题色 */
    body.${_a} canvas.ring-progress,
    body.${_a} .svga-container.svga-fireworks,
    body.${_a} .svga-container.svga-center {
      filter: var(--ib-action-animation-filter, none) !important;
    }

    #${pe} {
      position: fixed;
      inset: 0;
      z-index: 1000;
      color: #f4f6fb;
      background: #0f1115;
      font-family: var(--ib-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      --ib-widescreen-sidebar-bg: #f7f8fa;
      --ib-widescreen-surface-bg: #fff;
      --ib-widescreen-text-primary: #18191c;
      --ib-widescreen-text-secondary: #61666d;
      --ib-widescreen-text-muted: #9499a0;
      --ib-widescreen-sidebar-border: rgba(255, 255, 255, 0.08);
      --ib-widescreen-divider: rgba(0, 0, 0, 0.08);
      --ib-widescreen-control-bg: #f1f2f3;
      --ib-widescreen-control-hover-bg: #e3e5e7;
      --ib-widescreen-sidebar-narrow-width: clamp(
        ${jv}px,
        26vw,
        ${iL}px
      );
      --ib-widescreen-sidebar-expanded-width: min(100vw, clamp(480px, 32vw, 600px));
      --ib-widescreen-sidebar-collapsed-width: ${oL}px;
      --ib-widescreen-sidebar-max: 40vw;
      --ib-widescreen-layout-aspect: 1.7777778;
      --ib-widescreen-player-available-height: calc(100dvh - var(--ib-widescreen-danmaku-height, 0px));
      --ib-widescreen-player-target-width: calc(var(--ib-widescreen-player-available-height) * var(--ib-widescreen-layout-aspect));
      --ib-widescreen-sidebar-fit-width: clamp(
        0px,
        calc(100vw - var(--ib-widescreen-player-target-width)),
        min(var(--ib-widescreen-sidebar-narrow-width), var(--ib-widescreen-sidebar-max))
      );
      /* 侧栏的可用空间等于窗口宽度减去全高视频所需的宽度。 */
      --ib-widescreen-sidebar-available-width: max(
        0px,
        calc(100vw - var(--ib-widescreen-player-target-width))
      );
      --ib-widescreen-sidebar-full-width: min(
        var(--ib-widescreen-sidebar-expanded-width),
        var(--ib-widescreen-sidebar-available-width),
        var(--ib-widescreen-sidebar-max)
      );
      --ib-widescreen-sidebar-column-width: min(var(--ib-widescreen-sidebar-narrow-width), var(--ib-widescreen-sidebar-max));
      --ib-widescreen-sidebar-panel-width: var(--ib-widescreen-sidebar-column-width);
      --ib-widescreen-sidebar-offset: 0px;
    }

    html.dark #${pe} {
      --ib-widescreen-sidebar-bg: var(--ib-content-alt-solid, #2f3238);
      --ib-widescreen-surface-bg: var(--ib-content-solid, #2b2e33);
      --ib-widescreen-text-primary: var(--ib-text-1, #f1f2f3);
      --ib-widescreen-text-secondary: var(--ib-text-2, #c9ccd0);
      --ib-widescreen-text-muted: var(--ib-text-3, #9499a0);
      --ib-widescreen-sidebar-border: var(--ib-border-color, rgba(255, 255, 255, 0.08));
      --ib-widescreen-divider: var(--ib-border-color, rgba(255, 255, 255, 0.08));
      --ib-widescreen-control-bg: var(--ib-fill-1, rgba(255, 255, 255, 0.08));
      --ib-widescreen-control-hover-bg: var(--ib-fill-2, rgba(255, 255, 255, 0.16));
    }

    #${pe}[data-sidebar-mode="narrow"] {
      --ib-widescreen-player-target-width: calc(100vw - var(--ib-widescreen-sidebar-column-width));
    }

    #${pe}[data-sidebar-mode="fit"] {
      --ib-widescreen-sidebar-column-width: var(--ib-widescreen-sidebar-fit-width);
      --ib-widescreen-sidebar-panel-width: max(
        var(--ib-widescreen-sidebar-fit-width),
        var(--ib-widescreen-sidebar-expanded-width)
      );
      --ib-widescreen-sidebar-offset: calc(
        var(--ib-widescreen-sidebar-panel-width) - var(--ib-widescreen-sidebar-column-width)
      );
    }

    #${pe}[data-sidebar-custom-width="true"] {
      --ib-widescreen-sidebar-column-width: var(--ib-widescreen-sidebar-custom-width);
      --ib-widescreen-sidebar-panel-width: var(--ib-widescreen-sidebar-custom-width);
      --ib-widescreen-sidebar-offset: 0px;
    }

    /* 超宽窗口且剩余空间不足以完整显示侧栏时，最多保留 96px 侧栏入口，
       但不能挤占全高视频所需的宽度。视频占满窗口时入口收至零宽，通过窗口
       边缘触发展开。 */
    #${pe}[data-wide-video-priority="true"] {
      --ib-widescreen-sidebar-column-width: min(var(--ib-widescreen-sidebar-collapsed-width), var(--ib-widescreen-sidebar-fit-width));
      --ib-widescreen-sidebar-panel-width: min(
        var(--ib-widescreen-sidebar-expanded-width),
        var(--ib-widescreen-sidebar-max)
      );
      --ib-widescreen-sidebar-offset: calc(
        var(--ib-widescreen-sidebar-panel-width) - var(--ib-widescreen-sidebar-column-width)
      );
    }

    #${pe}[data-wide-video-priority="true"][data-sidebar-expanded="true"] {
      --ib-widescreen-sidebar-column-width: var(--ib-widescreen-sidebar-panel-width);
      --ib-widescreen-sidebar-offset: 0px;
    }

    /* 空间足够时，侧栏在可用宽度内完整显示。 */
    #${pe}[data-sidebar-full="true"] {
      --ib-widescreen-sidebar-column-width: var(--ib-widescreen-sidebar-full-width);
      --ib-widescreen-sidebar-panel-width: var(--ib-widescreen-sidebar-full-width);
      --ib-widescreen-sidebar-offset: 0px;
    }

    /* 视频内引导与播放结束面板依赖原站 content-box 尺寸，否则图标、边框和推荐列表被压缩。 */
    #${pe} :where(*:not(.bili-danmaku-x-guide *, .bpx-player-ending-panel *)) {
      box-sizing: border-box;
    }

    #${pe} .ib-widescreen-stage {
      position: relative;
      display: grid;
      grid-template-columns:
        minmax(0, calc(100vw - var(--ib-widescreen-sidebar-column-width)))
        minmax(0, var(--ib-widescreen-sidebar-column-width));
      /* 小窗口也保持左右布局，空间不足时由侧栏收起或调宽逻辑处理。 */
      grid-template-rows: minmax(0, 1fr);
      width: 100%;
      height: 100dvh;
      overflow: hidden;
    }

    #${pe} .ib-widescreen-player-slot {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      min-width: 0;
      min-height: 0;
      padding: 0;
      background: #050609;
      overflow: hidden;
      gap: 0;
    }

    #${pe} .ib-widescreen-player-frame {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-width: 0;
      min-height: 0;
      height: var(--ib-widescreen-player-available-height);
      flex: 0 1 var(--ib-widescreen-player-available-height);
      overflow: hidden;
    }

    #${pe} .ib-widescreen-player-frame > * {
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      max-height: 100% !important;
      aspect-ratio: auto !important;
      margin: 0 !important;
      flex: 0 1 auto;
    }

    #${pe} .ib-widescreen-danmaku-dock {
      width: 100% !important;
      max-width: 100%;
      min-height: 0;
      flex: 0 0 auto;
      background: var(--ib-widescreen-surface-bg);
    }

    /* 收起侧栏后播放器列会宽于全高视频。仅限制播放器本体的宽度，由现有
       flex 居中规则将其放在侧栏外区域正中；发送栏始终铺满当前播放器列。 */
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > *,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > #bilib-player-wrap,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > #playerWrap,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > #bilib-player,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > #bilibiliPlayer,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > .bpx-player-container,
    #${pe}[data-wide-video-priority="true"] .ib-widescreen-player-frame > .player-wrap {
      width: min(var(--ib-widescreen-player-target-width), 100%) !important;
    }

    #${pe} .ib-widescreen-danmaku-dock:empty {
      display: none;
    }

    #${pe} .ib-widescreen-idle-progress {
      position: absolute;
      left: 0;
      right: 0;
      bottom: var(--ib-widescreen-danmaku-height, 0px);
      height: var(--ib-space-0-5, 2px);
      z-index: 1;
      pointer-events: none;
      background: var(--ib-fill-2, rgba(255, 255, 255, 0.16));
    }

    #${pe} .ib-widescreen-idle-progress-value {
      width: 100%;
      height: 100%;
      background: var(--ib-theme-color, #00aeec);
      transform: scaleX(0);
      transform-origin: left;
    }

    #${pe} .ib-widescreen-danmaku-dock .bpx-player-sending-bar,
    #${pe} .ib-widescreen-danmaku-dock .bilib-player-video-sendbar,
    #${pe} .ib-widescreen-danmaku-dock .bilib-player-video-inputbar {
      position: relative !important;
      left: auto !important;
      right: auto !important;
      top: auto !important;
      bottom: auto !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      transform: none !important;
      box-shadow: none !important;
      z-index: auto !important;
    }

    /* 发送栏移出 .bpx-player-container 后，原站按 [data-revision] 限定的新版发送栏样式失效：
       设置按钮撑满发送栏，弹层底边贴住输入框。以下按原站数值补回，播放器版本由 :has 读取。 */
    ${bn} {
      font-size: 13px;
      padding-left: 12px;
    }

    ${bn} .bpx-player-video-info {
      width: auto;
      margin-right: 24px;
      line-height: 18px;
    }

    ${bn} .bpx-player-video-info-online {
      margin-right: 0;
    }

    ${bn} .bpx-player-video-info-online b {
      font-weight: 400;
      margin-right: 3px;
    }

    ${bn} .bpx-player-dm-root .bpx-player-dm-setting,
    ${bn} .bpx-player-dm-root .bpx-player-dm-switch {
      width: 24px;
      height: 24px;
      margin-right: 12px;
    }

    ${bn} .bpx-player-dm-root .bpx-player-dm-setting {
      padding: 0;
    }

    ${bn} .bpx-player-video-inputbar {
      width: calc(100% - 72px);
      min-width: 300px;
      height: 32px;
      border-radius: 8px;
    }

    ${bn} .bpx-player-video-inputbar-wrap {
      height: 100%;
      border: none;
      border-radius: 8px 0 0 8px;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-wrap {
      padding: 0 0 0 6px;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-input {
      font-size: inherit;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-hint {
      width: auto;
      margin-right: 5px;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send {
      width: 62px;
      min-width: 62px;
      height: 100%;
      border-radius: 0 8px 8px 0;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send.bui-button .bui-area {
      font-size: 13px;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send.bui-disabled {
      filter: none;
    }

    ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send.bui-disabled .bui-button-blue {
      color: var(--bpx-dmsend-disable-button-text, #999);
      background-color: var(--bpx-dmsend-disable-button-bg, #e7e7e7);
    }

    @media screen and (min-width: 1681px) {
      ${bn} {
        height: 56px;
        font-size: 14px;
      }

      ${bn} .bpx-player-video-info {
        margin-right: 36px;
        line-height: 20px;
      }

      ${bn} .bpx-player-dm-root .bpx-player-dm-setting,
      ${bn} .bpx-player-dm-root .bpx-player-dm-switch {
        margin-right: 18px;
      }

      ${bn} .bpx-player-video-inputbar {
        width: calc(100% - 84px);
        height: 40px;
      }

      ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send {
        width: 64px;
      }

      ${bn} .bpx-player-video-inputbar .bpx-player-dm-btn-send.bui-button .bui-area {
        font-size: 14px;
      }
    }

    ${Ase} .bpx-player-video-info {
      display: none;
    }

    /* 发送栏贴着播放器列左缘，站点向左展开 147px 的弹幕设置弹层会在人数文本较短时越界被裁切。
       统一采用站点播放器向右展开的位置，并把弹层与按钮间的悬停桥移回 24px 按钮中心。 */
    #${pe} ${qv} .bpx-player-dm-setting-wrap {
      right: -256px !important;
    }

    #${pe} ${qv} .bpx-player-dm-setting-expand-interaction-area::before {
      left: calc(100% - 256px - 12px);
    }

    #${pe} #bilib-player-wrap,
    #${pe} #playerWrap,
    #${pe} #bilib-player,
    #${pe} #bilibiliPlayer,
    #${pe} .bpx-player-container,
    #${pe} .player-wrap {
      position: relative !important;
      left: auto !important;
      top: auto !important;
      transform: none !important;
      box-shadow: none !important;
      filter: none !important;
      border: 0 !important;
      border-radius: 0 !important;
      outline: 0 !important;
      background: #000 !important;
      padding: 0 !important;
      overflow: hidden !important;
    }

    #${pe} #playerWrap::before,
    #${pe} #playerWrap::after,
    #${pe} .bpx-player-container::before,
    #${pe} .bpx-player-container::after,
    #${pe} .player-wrap::before,
    #${pe} .player-wrap::after {
      box-shadow: none !important;
      filter: none !important;
    }

    /* 仅处理播放器外框；不要对播放器内部元素通配，否则开关、下拉框和 border 三角会缺失上下边框。 */
    #${pe} #bilib-player-placeholder,
    #${pe} .bpx-player-primary-area,
    #${pe} .bpx-player-video-area,
    #${pe} .bpx-player-video-wrap,
    #${pe} .bilib-player-video-wrap,
    #${pe} .bilib-player-video-area {
      border-top-color: transparent !important;
      border-bottom-color: transparent !important;
      box-shadow: none !important;
      filter: none !important;
      outline: 0 !important;
    }

    #${pe} .player-wrap {
      clip-path: inset(1px 0 1px 0);
    }

    #${pe} .player-wrap .bpx-player-shadow-progress-area,
    #${pe} .player-wrap .bpx-player-video-area::before,
    #${pe} .player-wrap .bpx-player-video-area::after,
    #${pe} .player-wrap .bpx-player-primary-area::before,
    #${pe} .player-wrap .bpx-player-primary-area::after {
      content: none !important;
      display: none !important;
      box-shadow: none !important;
      filter: none !important;
      border: 0 !important;
    }

    /* 宽屏不依赖 ib-design，也会在番剧/课程页启用，三连引导的主题色在这里单独兜底 */
    body.${_a} .bili-danmaku-x-guide:not(.bili-danmaku-x-guide-followed) .bili-danmaku-x-guide-follow,
    body.${_a} .bili-danmaku-x-guide-electric {
      background: var(--ib-theme-color, #00aeec) !important;
    }

    body.${_a} .bili-danmaku-x-guide:not(.bili-danmaku-x-guide-followed) .bili-danmaku-x-guide-follow:hover,
    body.${_a} .bili-danmaku-x-guide-electric:hover {
      background: color-mix(in srgb, var(--ib-theme-color, #00aeec) 82%, white) !important;
    }

    body.${_a} .bili-danmaku-x-guide-three > span.bili-danmaku-x-active svg {
      fill: var(--ib-theme-color, #00aeec) !important;
    }

    body.${_a} .bili-danmaku-x-guide-cyc > span,
    body.${_a} .bili-danmaku-x-guide-animate > span {
      filter: var(--ib-action-animation-filter, none) !important;
    }

    #${pe} #bilib-player-wrap > *,
    #${pe} .player-wrap > *,
    #${pe} .bpx-player-container > * {
      border-radius: 0 !important;
    }

    #${pe} #bilib-player-wrap,
    #${pe} #bilib-player,
    #${pe} #bilibiliPlayer,
    #${pe} .bpx-player-container {
      width: 100% !important;
      height: 100% !important;
    }

    ${gi} #${pe} #bilib-player-wrap .video_playerInner,
    ${gi} #${pe} #bilib-player-wrap [class*="video_playerInner"] {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      padding: 0 !important;
      margin: 0 !important;
    }

    ${gi} #${pe} #bilib-player-wrap [class*="NanoPlayer_nonoPlayerContainer"],
    ${gi} #${pe} #bilib-player-wrap [class*="NanoPlayer_nonoPlayerPrimaryArea"],
    ${gi} #${pe} #bilib-player-wrap [class*="NanoPlayer_nanoDocker"] {
      width: 100% !important;
      height: 100% !important;
      min-width: 0 !important;
      min-height: 0 !important;
    }

    #${pe} .bpx-player-primary-area,
    #${pe} .bpx-player-video-area,
    #${pe} .bpx-player-video-wrap,
    #${pe} .bilib-player-video-area,
    #${pe} .bilib-player-video-wrap {
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      max-height: 100% !important;
    }

    #${pe} .ib-widescreen-sidebar {
      display: flex;
      flex-direction: column;
      position: relative;
      justify-self: end;
      width: var(--ib-widescreen-sidebar-panel-width);
      min-width: 0;
      min-height: 0;
      background: var(--ib-widescreen-sidebar-bg);
      color: var(--ib-widescreen-text-primary);
      border-left: 1px solid var(--ib-widescreen-sidebar-border);
      box-shadow: -12px 0 28px rgba(0, 0, 0, 0.28);
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: auto;
      scrollbar-width: none;
      --ib-widescreen-back-to-top-inset: max(
        var(--ib-space-4, 16px),
        env(safe-area-inset-bottom),
        var(--ib-widescreen-sidebar-right-inset, 0px)
      );
      scroll-padding-top: var(--ib-widescreen-sticky-height, 0px);
      /* 未滚动时 Tab 以下的可视高度，扣除面板上下内边距；弹幕与选集列表按此
         高度填满，只在原站列表内部滚动。简介与标签虽可滚出视野，仍按其占位
         计算，避免列表底部超出视口、需先滚动外层才能看全。 */
      --ib-widescreen-panel-fill-height: max(
        240px,
        calc(
          100dvh
          - var(--ib-widescreen-sticky-height, 0px)
          - var(--ib-widescreen-details-height, 0px)
          - 24px
        )
      );
      transform: translateX(var(--ib-widescreen-sidebar-offset));
      transition: transform 180ms ease;
      will-change: transform;
      z-index: 2002;
      container: ib-widescreen-sidebar / inline-size;
    }

    #${pe} .ib-widescreen-sidebar::-webkit-scrollbar {
      display: none;
      width: 0;
      height: 0;
    }

    #${pe} .ib-widescreen-sidebar-resize-handle {
      position: absolute;
      top: 0;
      bottom: 0;
      left: calc(100% - var(--ib-widescreen-sidebar-column-width));
      z-index: 2004;
      width: var(--ib-space-6, 24px);
      transform: translateX(-50%);
      cursor: col-resize;
      touch-action: none;
      user-select: none;
    }

    /* 零高度的吸底操作层跟随侧栏平移和调宽，不占用正文布局空间。 */
    #${pe} .ib-widescreen-sidebar-actions {
      position: sticky;
      bottom: var(--ib-widescreen-back-to-top-inset);
      z-index: 4;
      display: flex;
      justify-content: flex-end;
      align-items: flex-end;
      flex: 0 0 0;
      height: 0;
      padding-left: var(--ib-widescreen-back-to-top-inset);
      /* 扣除右侧滚动条和边框占位，让按钮到侧栏右边界、底边界等距。 */
      padding-right: calc(
        var(--ib-widescreen-back-to-top-inset)
        - var(--ib-widescreen-sidebar-right-inset, 0px)
      );
      pointer-events: none;
    }

    #${pe} .ib-widescreen-back-to-top {
      display: grid;
      place-items: center;
      flex: 0 0 auto;
      width: var(--ib-space-10, 40px);
      height: var(--ib-space-10, 40px);
      padding: 0;
      border: 1px solid var(--ib-widescreen-divider);
      border-radius: 50%;
      background: var(--ib-widescreen-surface-bg);
      color: var(--ib-widescreen-text-primary);
      cursor: pointer;
      pointer-events: auto;
    }

    #${pe} .ib-widescreen-back-to-top-icon {
      width: var(--ib-icon-size-lg, 24px);
      height: var(--ib-icon-size-lg, 24px);
    }

    #${pe} .ib-widescreen-back-to-top:hover {
      background: var(--ib-widescreen-control-hover-bg);
    }

    #${pe} .ib-widescreen-back-to-top:focus-visible {
      outline: 2px solid var(--ib-theme-color, #00aeec);
      outline-offset: 2px;
    }

    #${pe} .ib-widescreen-back-to-top:active {
      background: var(--ib-widescreen-control-bg);
      color: var(--ib-theme-color, #00aeec);
    }

    #${pe} .ib-widescreen-back-to-top:disabled {
      opacity: 0.5;
      cursor: default;
      pointer-events: none;
    }

    #${pe} .ib-widescreen-back-to-top[hidden] {
      display: none;
    }

    /* 弹幕与选集列表已填满剩余高度并自行滚动，只有评论需要外层回到顶部。 */
    #${pe}[data-active-tab]:not([data-active-tab="comment"]) .ib-widescreen-back-to-top {
      display: none;
    }

    #${pe}:not([data-sidebar-resizable="true"]) .ib-widescreen-sidebar-resize-handle {
      display: none;
    }

    #${pe} .ib-widescreen-sidebar-resize-handle::after {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: var(--ib-space-0-5, 2px);
      transform: translateX(-50%);
      background: var(--ib-theme-color, #00aeec);
      content: "";
      opacity: 0;
      transition: opacity 150ms ease;
    }

    #${pe} .ib-widescreen-sidebar-resize-handle:hover::after,
    #${pe} .ib-widescreen-sidebar-resize-handle:focus-visible::after,
    #${pe}[data-sidebar-resizing="true"] .ib-widescreen-sidebar-resize-handle::after {
      opacity: 1;
    }

    #${pe} .ib-widescreen-sidebar-resize-handle:focus-visible {
      outline: 2px solid var(--ib-theme-color-40, rgba(0, 174, 236, 0.4));
      outline-offset: -4px;
    }

    #${pe}[data-sidebar-mode="narrow"] .ib-widescreen-sidebar {
      box-shadow: none;
    }

    #${pe}[data-sidebar-mode="fit"][data-sidebar-expanded="true"] .ib-widescreen-sidebar {
      transform: translateX(0);
    }

    #${pe}[data-sidebar-position="left"] .ib-widescreen-stage {
      grid-template-columns:
        minmax(0, var(--ib-widescreen-sidebar-column-width))
        minmax(0, calc(100vw - var(--ib-widescreen-sidebar-column-width)));
    }

    #${pe}[data-sidebar-position="left"] .ib-widescreen-sidebar {
      justify-self: start;
      border-left: none;
      border-right: 1px solid var(--ib-widescreen-sidebar-border);
      box-shadow: 12px 0 28px rgba(0, 0, 0, 0.28);
    }

    #${pe}[data-sidebar-position="left"] .ib-widescreen-sidebar-resize-handle {
      left: var(--ib-widescreen-sidebar-column-width);
    }

    #${pe}[data-sidebar-position="left"][data-sidebar-mode="narrow"] .ib-widescreen-sidebar {
      box-shadow: none;
    }

    #${pe}[data-sidebar-position="left"][data-sidebar-mode="fit"] {
      --ib-widescreen-sidebar-offset: calc(
        var(--ib-widescreen-sidebar-column-width) - var(--ib-widescreen-sidebar-panel-width)
      );
    }

    #${pe}[data-sidebar-position="left"][data-sidebar-custom-width="true"] {
      --ib-widescreen-sidebar-offset: 0px;
    }

    /* 选择「整个浏览器窗口」且当前可见侧栏能放入单侧空白时，播放器列占满
       整行并将视频平移到视口中心。这里不改变侧栏宽度或展开状态。 */
    #${pe}[data-center-layout="true"] .ib-widescreen-stage {
      grid-template-columns: minmax(0, 100vw) 0px;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .ib-widescreen-stage {
      grid-template-columns: 0px minmax(0, 100vw);
    }

    /* 播放器容器延伸到侧栏边缘：控件贴齐侧栏不被遮挡，同时保住整块区域给
       进度条、点击暂停与「竖屏放大」的方形画面使用。子代 id 选择器用于压过
       下方「width: 100%」的双 id 特异性规则（移动根节点可能没有 #playerWrap）。 */
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame {
      justify-content: flex-start;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .ib-widescreen-player-frame {
      justify-content: flex-end;
    }

    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > *,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > #bilib-player-wrap,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > #playerWrap,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > #bilib-player,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > #bilibiliPlayer,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > .bpx-player-container,
    #${pe}[data-center-layout="true"] .ib-widescreen-player-frame > .player-wrap {
      width: min(calc(100vw - var(--ib-widescreen-sidebar-column-width)), 100%) !important;
    }

    /* 未放大时把视频层与弹幕层平移半个侧栏宽，使画面在视口居中；
       「竖屏放大」的方形裁切激活时改为受限位移——在不越出播放器容器
       （不被侧栏遮挡、不额外裁切）的前提下尽量靠拢视口中心。 */
    #${pe}[data-center-layout="true"] .bpx-player-video-wrap,
    #${pe}[data-center-layout="true"] .bilib-player-video-wrap,
    #${pe}[data-center-layout="true"] .bpx-player-dm-wrap {
      transform: translateX(calc(var(--ib-widescreen-sidebar-column-width) / 2)) !important;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .bpx-player-video-wrap,
    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .bilib-player-video-wrap,
    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .bpx-player-dm-wrap {
      transform: translateX(calc(-1 * var(--ib-widescreen-sidebar-column-width) / 2)) !important;
    }

    #${pe}[data-center-layout="true"] .is-ib-vertical-video-zoomed .bpx-player-video-wrap,
    #${pe}[data-center-layout="true"] .is-ib-vertical-video-zoomed .bilib-player-video-wrap,
    #${pe}[data-center-layout="true"] .is-ib-vertical-video-zoomed .bpx-player-dm-wrap {
      transform: translateX(max(0px, min(
        calc(var(--ib-widescreen-sidebar-column-width) / 2),
        calc((100vw - var(--ib-widescreen-sidebar-column-width) - var(--ib-widescreen-player-available-height)) / 2)
      ))) !important;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .is-ib-vertical-video-zoomed .bpx-player-video-wrap,
    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .is-ib-vertical-video-zoomed .bilib-player-video-wrap,
    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .is-ib-vertical-video-zoomed .bpx-player-dm-wrap {
      transform: translateX(calc(-1 * max(0px, min(
        calc(var(--ib-widescreen-sidebar-column-width) / 2),
        calc((100vw - var(--ib-widescreen-sidebar-column-width) - var(--ib-widescreen-player-available-height)) / 2)
      )))) !important;
    }

    /* 竖屏放大后画面可能贴近侧栏，将按钮与预览图放在另一侧的黑边。 */
    #${pe}[data-center-layout="true"] .ib-vertical-video-zoom-host > .ib-vertical-video-zoom-button,
    #${pe}[data-center-layout="true"] .ib-vertical-video-zoom-host > .ib-vertical-video-zoom-control {
      --ib-vertical-video-controls-side: left;
      left: var(--ib-space-3, 12px) !important;
      right: auto !important;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .ib-vertical-video-zoom-host > .ib-vertical-video-zoom-button,
    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .ib-vertical-video-zoom-host > .ib-vertical-video-zoom-control {
      --ib-vertical-video-controls-side: right;
      left: auto !important;
      right: var(--ib-space-3, 12px) !important;
    }

    /* 居中布局的播放器列横跨视口，因此发送栏需显式扣除当前可见侧栏列。
       使用 column-width 而非完整面板宽度，使收起、展开和手动宽度保持同步。 */
    #${pe}[data-center-layout="true"] .ib-widescreen-danmaku-dock {
      width: min(calc(100vw - var(--ib-widescreen-sidebar-column-width)), 100%) !important;
      align-self: flex-start;
    }

    #${pe}[data-center-layout="true"][data-sidebar-position="left"] .ib-widescreen-danmaku-dock {
      margin-left: auto;
    }

    #${pe} .ib-widescreen-sidebar-toggle {
      position: absolute;
      right: 0;
      top: 50%;
      z-index: 2003;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 42px;
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 8px 0 0 8px;
      color: #fff;
      background: rgba(24, 25, 28, 0.72);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28);
      backdrop-filter: blur(10px);
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      line-height: 1;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-50%);
      transition: opacity 160ms ease, background-color 160ms ease, border-color 160ms ease;
    }

    #${pe}[data-sidebar-position="left"] .ib-widescreen-sidebar-toggle {
      right: auto;
      left: 0;
      border-radius: 0 8px 8px 0;
    }

    #${pe}[data-sidebar-toggle-visible="true"][data-pointer-active="true"] .ib-widescreen-player-slot:hover .ib-widescreen-sidebar-toggle,
    #${pe}[data-sidebar-toggle-visible="true"] .ib-widescreen-sidebar-toggle:hover,
    #${pe}[data-sidebar-toggle-visible="true"] .ib-widescreen-sidebar-toggle:focus-visible {
      opacity: 1;
      pointer-events: auto;
    }

    #${pe} .ib-widescreen-sidebar-toggle:hover {
      background: var(--ib-theme-color, #00aeec);
      border-color: var(--ib-theme-color, #00aeec);
    }

    #${pe} .ib-widescreen-sidebar-top,
    #${pe} .ib-widescreen-sidebar-details {
      position: relative;
      z-index: 0;
      flex: 0 0 auto;
      padding: var(--ib-space-2, 8px) var(--ib-space-3, 12px);
      border-bottom: 1px solid var(--ib-widescreen-divider);
      background: var(--ib-widescreen-surface-bg);
      overflow: visible;
    }

    #${pe} .ib-widescreen-sidebar-top {
      position: sticky;
      top: 0;
      z-index: 3;
    }

    #${pe} .ib-widescreen-sidebar-details {
      display: flex;
      flex-direction: column;
      gap: var(--ib-space-2, 8px);
    }

    #${pe} .ib-widescreen-sidebar-details:not(:has(
      .ib-widescreen-info-slot:not(:empty),
      .ib-widescreen-description-slot:not(:empty):not(.is-empty),
      .ib-widescreen-tags-slot:not(:empty)
    )) {
      display: none;
    }

    #${pe} .ib-widescreen-toolbar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 4px;
    }

    #${pe} .ib-widescreen-close {
      position: relative;
      display: inline-flex;
      width: 28px;
      height: 28px;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      padding: 0;
      color: var(--ib-widescreen-text-secondary);
      background: var(--ib-widescreen-control-bg);
      border: 0;
      border-radius: 50%;
      cursor: pointer;
      font-size: 0;
      line-height: 1;
      transition: color 150ms ease, background-color 150ms ease;
    }

    #${pe} .ib-widescreen-close::before,
    #${pe} .ib-widescreen-close::after {
      position: absolute;
      width: 13px;
      height: 2px;
      border-radius: 2px;
      background: currentColor;
      content: "";
      transform: rotate(45deg);
    }

    #${pe} .ib-widescreen-close::after {
      transform: rotate(-45deg);
    }

    #${pe} .ib-widescreen-close:hover {
      color: var(--ib-widescreen-text-primary);
      background: var(--ib-widescreen-control-hover-bg);
    }

    #${pe} .ib-widescreen-close:focus-visible {
      outline: 2px solid var(--ib-theme-color-40, rgba(0, 174, 236, 0.4));
      outline-offset: 2px;
    }

    #${pe} .ib-widescreen-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      flex: 1 1 auto;
      overflow: hidden;
      margin: 0;
      color: var(--ib-widescreen-text-primary);
      font-size: 18px;
      font-weight: 600;
      line-height: 24px;
    }

    #${pe} .ib-widescreen-info-slot {
      width: 100%;
      min-width: 0;
      min-height: 0;
      margin-bottom: 8px;
      overflow: hidden;
    }

    #${pe} .ib-widescreen-info-slot:empty {
      display: none;
    }

    /* 避免在 :has() 内使用 [class*="..."]，防止浏览器把全页 class 变更纳入文档级 :has() 失效集。 */
    html.animePlaybackAndMoviePage #${pe} .ib-widescreen-info-slot {
      overflow: visible;
    }

    #${pe} .ib-widescreen-info-slot .video-info-meta,
    #${pe} .ib-widescreen-info-slot .video-info-detail-list {
      width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
      margin: 0 !important;
    }

    #${pe} .ib-widescreen-info-slot .video-info-detail-list {
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 4px 12px !important;
      color: var(--ib-widescreen-text-muted) !important;
      font-size: var(--ib-font-size-caption, 12px) !important;
      line-height: var(--ib-line-height-caption, 16px) !important;
    }

    #${pe} .ib-widescreen-info-slot .video-info-detail-list > .item {
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
      min-width: 0 !important;
      margin: 0 !important;
      white-space: nowrap !important;
    }

    #${pe} .ib-widescreen-info-slot .video-info-detail-list > .item svg {
      width: var(--ib-icon-size-sm, 16px) !important;
      height: var(--ib-icon-size-sm, 16px) !important;
      flex: 0 0 auto !important;
    }

    /* PGC 播放页的 mediaInfo 原本按整栏宽度排版，搬入窄侧栏后收紧封面和
       标题间距，保留评分、简介与「追番」入口的可见性。限定番剧页避免普通视频页遍历 [class*="..."]。 */
    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaInfoWrap"] {
      display: flex !important;
      width: 100% !important;
      min-width: 0 !important;
      padding: 8px 0 !important;
      border-top: 0 !important;
      overflow: visible !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaCover"] {
      width: 72px !important;
      height: 96px !important;
      flex: 0 0 72px !important;
      margin-right: 8px !important;
      border-radius: var(--ib-radius-md, 8px) !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaRight"] {
      min-width: 0 !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaTitle"] {
      height: auto !important;
      max-height: 40px !important;
      padding-right: 0 !important;
      margin-bottom: 4px !important;
      color: var(--ib-widescreen-text-primary) !important;
      font-size: var(--ib-font-size-title, 15px) !important;
      line-height: var(--ib-line-height-title, 22px) !important;
      -webkit-line-clamp: 2 !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaDesc"] {
      height: auto !important;
      max-height: 32px !important;
      margin-bottom: 4px !important;
      color: var(--ib-widescreen-text-secondary) !important;
      font-size: var(--ib-font-size-caption, 12px) !important;
      line-height: var(--ib-line-height-caption, 16px) !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_media_desc_section"] {
      height: 36px !important;
      margin-bottom: 4px !important;
      color: var(--ib-widescreen-text-secondary) !important;
      font-size: var(--ib-font-size-caption, 12px) !important;
      line-height: var(--ib-line-height-caption, 18px) !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_bottomBar"],
    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaToolbar"] {
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      min-width: 0 !important;
      margin-top: 4px !important;
    }

    /* 原站把追番工具栏绝对定位在标题右侧；窄侧栏改为独立一行。 */
    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaToolbar"] {
      position: static !important;
      inset: auto !important;
      width: 100% !important;
    }

    /* 订阅状态菜单展开时越过下方选集/评论面板，关闭后恢复原层级（由 JS 同步，避免 :has([class*="..."])）。 */
    #${pe} .ib-widescreen-sidebar-details[data-follow-menu-open="true"] {
      z-index: 4;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="mediainfo_mediaToolbar"] > * {
      min-width: 0 !important;
    }

    ${gi} #${pe} .ib-widescreen-info-slot [class*="follow_btnFollow"] {
      padding: 4px 12px !important;
      font-size: var(--ib-font-size-caption, 12px) !important;
      line-height: var(--ib-line-height-caption, 16px) !important;
    }

    #${pe} .ib-widescreen-action-slot {
      min-height: 0;
      margin-top: 4px;
      container-type: inline-size;
      overflow: visible;
    }

    #${pe} .ib-widescreen-up-slot:empty {
      display: none;
    }

    #${pe} .ib-widescreen-action-slot:empty {
      display: none;
    }

    #${pe} .ib-widescreen-description-slot {
      color: var(--ib-widescreen-text-primary);
    }

    #${pe} .ib-widescreen-description-slot:empty {
      display: none;
    }

    #${pe} .ib-widescreen-sidebar-details > .ib-widescreen-info-slot {
      margin-bottom: 0;
    }

    #${pe} .ib-widescreen-tags-slot:empty {
      display: none;
    }

    #${pe} .ib-widescreen-tags-slot .video-tag-container {
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    /* 原生 .tag 靠 float + overflow hidden 换行，窄侧栏改用 flex 换行，避免高度塌陷 */
    #${pe} .ib-widescreen-tags-slot .tag-panel {
      display: flex !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }

    #${pe} .ib-widescreen-tags-slot .tag-panel .tag {
      float: none !important;
      margin: 0 !important;
    }

    #${pe} .ib-widescreen-description-slot.is-empty {
      display: none;
    }

    #${pe} .ib-widescreen-description-slot .video-desc-container {
      width: 100% !important;
      margin: 0 !important;
    }

    #${pe} .ib-widescreen-description-slot .basic-desc-info {
      height: auto !important;
      color: var(--ib-widescreen-text-secondary) !important;
      font-size: 13px !important;
      line-height: 20px !important;
      overflow: hidden !important;
      overflow-wrap: anywhere;
      word-break: break-word !important;
    }

    #${pe} .ib-widescreen-description-slot.is-collapsed .basic-desc-info {
      display: -webkit-box !important;
      height: 40px !important;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }

    #${pe} .ib-widescreen-description-slot.is-expanded .video-desc-container,
    #${pe} .ib-widescreen-description-slot.is-expanded #v_desc {
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }

    #${pe} .ib-widescreen-description-slot.is-expanded .basic-desc-info {
      display: block !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      -webkit-line-clamp: unset !important;
      -webkit-box-orient: initial !important;
    }

    #${pe} .ib-widescreen-description-slot .video-desc-container > .toggle-btn {
      display: none !important;
    }

    #${pe} .ib-widescreen-description-slot.is-collapsed .subtitle-maker-list {
      display: none !important;
    }

    #${pe} .ib-widescreen-description-slot.is-expanded .subtitle-maker-list {
      display: block !important;
    }

    #${pe} .ib-widescreen-description-slot .subtitle-maker-list {
      padding-top: 6px !important;
      color: var(--ib-widescreen-text-secondary) !important;
      font-size: 13px !important;
      line-height: 20px !important;
    }

    #${pe} .ib-widescreen-description-slot a {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-description-toggle {
      display: block;
      margin-top: 4px;
      padding: 0;
      border: 0;
      color: var(--ib-widescreen-text-secondary);
      background: transparent;
      cursor: pointer;
      font: inherit;
      font-size: 13px;
      line-height: 20px;
    }

    #${pe} .ib-widescreen-description-toggle:hover {
      color: var(--ib-theme-color, #00aeec);
    }

    #${pe} .ib-widescreen-description-toggle[hidden] {
      display: none !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-container,
    #${pe} .ib-widescreen-action-slot #arc_toolbar_report,
    #${pe} .ib-widescreen-action-slot .toolbar {
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      width: 100% !important;
      min-width: 0 !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      overflow: visible !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left {
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 8px !important;
      min-width: 0 !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left > * {
      display: inline-flex !important;
      align-items: center !important;
      min-width: 24px !important;
      min-height: 28px !important;
      color: var(--ib-widescreen-text-secondary) !important;
      font-size: var(--ib-font-size-caption, 12px) !important;
      line-height: var(--ib-line-height-caption, 16px) !important;
      white-space: nowrap !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left > *:hover {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-right {
      display: none !important;
    }

    /* 顶端对齐：UP 主看自己稿件时 .video-toolbar-left 内多出一行管理按钮，
       居中会让稍后再看按钮落在两行之间。
       播放列表 / 稍后再看页的容器是 #playlistToolbar，变量需一并定义 */
    #${pe} .ib-widescreen-action-slot #arc_toolbar_report,
    #${pe} .ib-widescreen-action-slot #playlistToolbar {
      --ib-widescreen-watch-later-size: 32px;
      --ib-widescreen-toolbar-lead-gap: 8px;
      align-items: flex-start !important;
      flex-wrap: nowrap;
      gap: 0;
    }

    /* 稍后再看按钮与点赞的间距对齐 B 站原生 .toolbar-left-item-wrap 组间距（≥1681px 时 18px） */
    @media (min-width: 1681px) {
      #${pe} .ib-widescreen-action-slot #arc_toolbar_report,
      #${pe} .ib-widescreen-action-slot #playlistToolbar {
        --ib-widescreen-toolbar-lead-gap: 18px;
      }
    }

    /* 稍后再看按钮 + 右间距，供 UP 主管理行向左回退到行首 */
    #${pe} .ib-widescreen-action-slot #arc_toolbar_report:has(> .video-toolbar-right .ib-watch-later-btn),
    #${pe} .ib-widescreen-action-slot #playlistToolbar:has(> .video-toolbar-right .ib-watch-later-btn) {
      --ib-widescreen-toolbar-lead: calc(var(--ib-widescreen-watch-later-size) + var(--ib-widescreen-toolbar-lead-gap));
    }

    /* UP 主视角的编辑稿件 / 数据等入口单独成行，从操作栏行首开始 */
    #${pe} .ib-widescreen-action-slot .video-owner-state {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: flex-start !important;
      gap: var(--ib-space-2, 8px) !important;
      width: auto !important;
      margin: var(--ib-space-2, 8px) 0 0 calc(-1 * var(--ib-widescreen-toolbar-lead, 0px)) !important;
    }

    #${pe} .ib-widescreen-action-slot .video-owner-state-item {
      margin: 0 !important;
    }

    /* 左侧四组内容自适应宽度，不再撑满整行，让稍后再看按钮得以紧随分享之后 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-left {
      display: block !important;
      width: auto !important;
      max-width: none !important;
      min-width: 0 !important;
      flex: 0 1 auto !important;
      overflow: visible !important;
    }

    /* 四组操作按 B 站原生排布在左侧聚拢（不再用等分 grid 拉开），项宽内容自适应、
       图标缩至 22px（对中补偿见下方图标块注释）。B 站三连动画锚定在 wrap 左上角、
       依赖「图标位于 wrap 左缘 + 已知图标尺寸」，不要改回等分居中 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-main {
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      width: 100% !important;
      min-width: 0 !important;
      overflow: visible !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap {
      display: flex !important;
      position: relative !important;
      min-width: 0 !important;
      overflow: visible !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item,
    #${pe} .ib-widescreen-action-slot .video-toolbar-right-item,
    #${pe} .ib-widescreen-action-slot .ib-watch-later-btn {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      position: relative !important;
      flex: 0 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      color: var(--ib-widescreen-text-secondary) !important;
      background: transparent !important;
      font-size: 13px !important;
      line-height: 20px !important;
      min-height: 28px !important;
      white-space: nowrap !important;
      text-align: center !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-main > .video-custom-interactive-layer-entry {
      flex: 0 0 auto !important;
      inset: auto !important;
      margin-left: var(--ib-space-2) !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > .video-toolbar-left-item {
      flex: 0 1 auto !important;
    }

    /* 排除图标本身：长按三连时 B 站给点赞图标加 shake-anime，若被当作特效层绝对定位，
       按钮会塌缩导致指针移出、触发 mouseleave 取消三连 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="anim"]:not(.video-toolbar-item-icon),
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="Anim"]:not(.video-toolbar-item-icon),
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item > canvas,
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="anim"],
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="Anim"] {
      position: absolute !important;
      inset: auto !important;
      left: 50% !important;
      top: 50% !important;
      width: 34px !important;
      height: 34px !important;
      min-width: 34px !important;
      min-height: 34px !important;
      margin: 0 !important;
      translate: -50% -50% !important;
      color: var(--ib-theme-color, #00aeec) !important;
      pointer-events: none !important;
      z-index: 2 !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item > canvas {
      filter: var(--ib-action-animation-filter, none) !important;
      opacity: 0.96 !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="anim"]:not(.video-toolbar-item-icon) svg,
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="Anim"]:not(.video-toolbar-item-icon) svg,
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="anim"] svg,
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="Anim"] svg {
      width: 100% !important;
      height: 100% !important;
      color: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="anim"]:not(.video-toolbar-item-icon) [stroke],
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="Anim"]:not(.video-toolbar-item-icon) [stroke],
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="anim"] [stroke],
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="Anim"] [stroke] {
      stroke: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="anim"]:not(.video-toolbar-item-icon) [fill]:not([fill="none"]),
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item [class*="Anim"]:not(.video-toolbar-item-icon) [fill]:not([fill="none"]),
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="anim"] [fill]:not([fill="none"]),
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > [class*="Anim"] [fill]:not([fill="none"]) {
      fill: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-action-slot .video-share,
    #${pe} .ib-widescreen-action-slot .video-share-wrap,
    #${pe} .ib-widescreen-action-slot .video-share-wrap > span,
    #${pe} .ib-widescreen-action-slot #share-btn-outer {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 4px !important;
      min-width: 0 !important;
    }

    #${pe} .ib-widescreen-action-slot .video-share-wrap {
      flex: 0 1 auto !important;
    }

    #${pe} .ib-widescreen-action-slot .video-share-info {
      display: inline-flex !important;
      align-items: center !important;
      margin-left: 0 !important;
    }

    #${pe} .ib-widescreen-action-slot .video-share-info-text {
      display: inline !important;
      margin-left: 0 !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item:hover,
    #${pe} .ib-widescreen-action-slot .video-toolbar-right-item:hover {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    /* 稍后再看按钮 hover 用中性色加深，避免与「已添加」的主题色语义混淆；
       已添加状态下 hover 保持主题色 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-right-item.ib-watch-later-btn:hover {
      color: var(--ib-widescreen-text-primary) !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-right-item.ib-watch-later-btn.is-active:hover {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-action-slot .on,
    #${pe} .ib-widescreen-action-slot .active,
    #${pe} .ib-widescreen-action-slot .liked,
    #${pe} .ib-widescreen-action-slot .collected,
    #${pe} .ib-widescreen-action-slot .is-active,
    #${pe} .ib-widescreen-action-slot .video-like.on,
    #${pe} .ib-widescreen-action-slot .video-like.on *,
    #${pe} .ib-widescreen-action-slot .video-like.liked,
    #${pe} .ib-widescreen-action-slot .video-like.liked *,
    #${pe} .ib-widescreen-action-slot .video-coin.on,
    #${pe} .ib-widescreen-action-slot .video-coin.on *,
    #${pe} .ib-widescreen-action-slot .video-fav.on,
    #${pe} .ib-widescreen-action-slot .video-fav.on *,
    #${pe} .ib-widescreen-action-slot .video-fav.collected,
    #${pe} .ib-widescreen-action-slot .video-fav.collected * {
      color: var(--ib-theme-color, #00aeec) !important;
      fill: var(--ib-theme-color, #00aeec) !important;
    }

    /* 图标整体缩至 22px（原生 28px），组间距沿用 B 站原生 wrap margin。
       B 站三连动画的固定负偏移按 28px 图标设计，缩小后以图标中心重新对中：
       项内容自适应宽高，图标中心恒为 (11px, 14px)（28px 行高内垂直居中），
       进度环 34/42px、连击特效 92px 等尺寸差异由 translate 抵消 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-item-icon {
      width: 22px !important;
      height: 22px !important;
    }

    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > canvas,
    #${pe} .ib-widescreen-action-slot .toolbar-left-item-wrap > .svga-center {
      position: absolute !important;
      left: 11px !important;
      top: 14px !important;
      translate: -50% -50% !important;
      pointer-events: none !important;
    }

    /* 仅水平对中：UP 三连立绘与点赞特效的垂直偏移沿用 B 站自身取值 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-left-item .svga-top,
    #${pe} .ib-widescreen-action-slot .video-toolbar-left > .selfdef-triple-anime {
      position: absolute !important;
      left: 11px !important;
      translate: -50% 0 !important;
      pointer-events: none !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-item-text,
    #${pe} .ib-widescreen-action-slot .video-like-info,
    #${pe} .ib-widescreen-action-slot .video-coin-info,
    #${pe} .ib-widescreen-action-slot .video-fav-info,
    #${pe} .ib-widescreen-action-slot .video-share-info {
      display: inline-flex !important;
      align-items: center !important;
      margin-left: 0 !important;
    }

    /* 宽屏下右侧只保留插件的稍后再看按钮（随 .video-toolbar-right 一起被搬入 slot），
       用 order 置于四组操作之前（行首），与点赞之间沿用 B 站原生组间距；
       原生「更多」等其余入口维持隐藏 */
    #${pe} .ib-widescreen-action-slot .video-toolbar-right {
      display: flex !important;
      align-items: center !important;
      flex: 0 0 auto !important;
      order: -1 !important;
      margin: 0 var(--ib-widescreen-toolbar-lead-gap) 0 0 !important;
      padding: 0 !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    #${pe} .ib-widescreen-action-slot .video-toolbar-right > :not(.ib-watch-later-btn) {
      display: none !important;
    }

    /* 稍后再看按钮与视频页一致：32px 圆角方块，已添加时铺主题色淡底；
       图标沿用四组操作项的 22px。上下负外边距让方块在 28px 行高内居中，
       不撑高操作栏；颜色 / hover 复用上方共享项规则 */
    #${pe} .ib-widescreen-action-slot .ib-watch-later-btn {
      justify-content: center !important;
      width: var(--ib-widescreen-watch-later-size) !important;
      min-width: var(--ib-widescreen-watch-later-size) !important;
      height: var(--ib-widescreen-watch-later-size) !important;
      min-height: var(--ib-widescreen-watch-later-size) !important;
      margin: calc((28px - var(--ib-widescreen-watch-later-size)) / 2) 0 !important;
      border-radius: var(--ib-radius-half, 6px) !important;
    }

    #${pe} .ib-widescreen-action-slot .ib-watch-later-btn.is-active {
      background: color-mix(in srgb, var(--ib-theme-color, #00aeec) 12%, transparent) !important;
    }

    #${pe} .ib-widescreen-action-slot .ib-watch-later-btn .ib-watch-later-btn__icon {
      width: 22px !important;
      height: 22px !important;
      font-size: 22px !important;
    }

    #${pe} .ib-widescreen-sidebar-top .up-panel-container,
    #${pe} .ib-widescreen-sidebar-top .up-info-container,
    #${pe} .ib-widescreen-sidebar-top .up-info,
    #${pe} .ib-widescreen-sidebar-top .upinfo {
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }

    #${pe} .ib-widescreen-up-slot .up-panel-container,
    #${pe} .ib-widescreen-up-slot .up-info-container,
    #${pe} .ib-widescreen-up-slot .up-info,
    #${pe} .ib-widescreen-up-slot .upinfo {
      padding-top: 0 !important;
      padding-bottom: 0 !important;
    }

    /* 原站 UP 主详情与关注操作有独立宽度，随侧栏可用空间一起伸缩。 */
    #${pe} .ib-widescreen-up-slot .up-detail {
      flex: 1 1 0% !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: none !important;
    }

    #${pe} .ib-widescreen-up-slot .upinfo-btn-panel {
      display: flex !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: none !important;
      box-sizing: border-box !important;
    }

    /* 关注按钮保持原站常规宽度，仅在侧栏不足时收缩，不随展开宽度拉伸。 */
    #${pe} .ib-widescreen-up-slot .upinfo-btn-panel .follow-btn {
      flex: 0 1 200px !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: 200px !important;
    }

    #${pe} .ib-widescreen-tabs {
      position: sticky;
      top: var(--ib-widescreen-header-height, 0px);
      z-index: 2;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      flex: 0 0 auto;
      height: 42px;
      background: var(--ib-widescreen-surface-bg);
      border-bottom: 1px solid var(--ib-widescreen-divider);
    }

    #${pe} .ib-widescreen-tab {
      position: relative;
      min-width: 0;
      border: 0;
      color: var(--ib-widescreen-text-secondary);
      background: transparent;
      cursor: pointer;
      font-size: 14px;
      line-height: 42px;
    }

    #${pe} .ib-widescreen-tab.is-active {
      color: var(--ib-theme-color, #00aeec);
      font-weight: 600;
    }

    #${pe} .ib-widescreen-tab.is-active::after {
      content: "";
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 24px;
      height: 3px;
      border-radius: 3px 3px 0 0;
      background: var(--ib-theme-color, #00aeec);
      transform: translateX(-50%);
    }

    #${pe} .ib-widescreen-panels {
      position: relative;
      z-index: 1;
      width: 100%;
      flex: 0 0 auto;
      min-height: auto;
      overflow: visible;
      background: var(--ib-widescreen-sidebar-bg);
      /* 三个 Tab 共用按钮高度、底部偏移和安全间距，末条内容可滚到按钮上方。 */
      padding-bottom: calc(
        var(--ib-space-10, 40px)
        + var(--ib-widescreen-back-to-top-inset)
        + var(--ib-space-2, 8px)
      );
    }

    /* 非评论 Tab 不显示回到顶部，也无需为它预留底部空间。 */
    #${pe}[data-active-tab]:not([data-active-tab="comment"]) .ib-widescreen-panels {
      padding-bottom: 0;
    }

    #${pe} .ib-widescreen-panel {
      width: 100%;
      height: auto;
      overflow: visible;
      padding: 8px 8px 16px;
    }

    #${pe} .ib-widescreen-panel-comment {
      /* 评论移入侧栏后，加载遮罩需跟随侧栏背景。 */
      --ib-comment-replies-mask-bg: color-mix(in oklab, var(--ib-widescreen-sidebar-bg), transparent 15%);
    }

    #${pe} .ib-widescreen-panel-comment :is(
      bili-comments,
      bili-comment-box,
      bili-comment-renderer,
      .reply-list,
      .comment-list,
      .reply-box,
      .comment-header
    ) {
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
    }

    #${pe} .ib-widescreen-panel:not([hidden]) {
      height: auto;
      overflow: visible;
    }

    /* B 站的表情面板会在视口底部空间不足时向上展开。打开期间允许它
       越过评论面板顶边覆盖简介，关闭后恢复由侧栏外层负责滚动。 */
    #${pe} .ib-widescreen-panels[data-ib-comment-emoji-open],
    #${pe} .ib-widescreen-panel[data-ib-comment-emoji-open] {
      overflow: visible;
    }

    #${pe} .ib-widescreen-panel[hidden] {
      display: none !important;
    }

    #${pe} .ib-widescreen-panel > * {
      width: 100% !important;
      max-width: 100% !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    /* Keep the playlist panel in the sidebar's outer scroll flow. */
    #${pe} .ib-widescreen-panel-playlist {
      overflow: visible;
    }

    #${pe} .ib-widescreen-panel-playlist .video-pod,
    #${pe} .ib-widescreen-panel-playlist .video-pod__body,
    #${pe} .ib-widescreen-panel-playlist .video-pod__list,
    #${pe} .ib-widescreen-panel-playlist .multi-page,
    #${pe} .ib-widescreen-panel-playlist .multi-page-v1,
    #${pe} .ib-widescreen-panel-playlist .cur-list,
    #${pe} .ib-widescreen-panel-playlist .list-box,
    #${pe} .ib-widescreen-panel-playlist .base-video-sections-v1,
    #${pe} .ib-widescreen-panel-playlist .video-sections-v1,
    #${pe} .ib-widescreen-panel-playlist .video-sections-content-list,
    #${pe} .ib-widescreen-panel-playlist #eplist_module,
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="eplist_ep_list_wrapper"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="numberList_wrapper"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="imageList_wrap"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PaginatedEpList_root"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionPanel_panel"] {
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
      overflow: visible !important;
    }

    ${gi} #${pe} .ib-widescreen-panel [class*="eplist_ep_list_wrapper"],
    ${gi} #${pe} .ib-widescreen-panel [class*="PaginatedEpList_root"],
    ${gi} #${pe} .ib-widescreen-panel [class*="SectionPanel_panel"],
    ${gi} #${pe} .ib-widescreen-panel [class*="recommend_wrap"],
    #${pe} .ib-widescreen-panel #danmukuBox,
    ${gi} #${pe} .ib-widescreen-panel [class*="DanmukuBox_wrap"],
    #${pe} .ib-widescreen-panel #comment-module,
    #${pe} .ib-widescreen-panel #comment-body {
      position: relative !important;
      left: auto !important;
      right: auto !important;
      top: auto !important;
      bottom: auto !important;
      transform: none !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 0 12px !important;
      z-index: auto !important;
    }

    ${gi} #${pe} .ib-widescreen-panel [class*="numberList_wrapper"],
    ${gi} #${pe} .ib-widescreen-panel [class*="imageList_wrap"] {
      width: 100% !important;
      max-width: 100% !important;
    }

    /* 弹幕列表展开时与侧栏剩余可视高度一致，避免外层再滚动。原站展开后
       由内联高度定死 .bpx-player-wraplist 与 .bpx-player-dm-wrap，这里只改写
       这两层：前者扣除 44px 折叠标题栏，后者再扣除原站列头、底部按钮与
       间距共 71px；收起时（-folded）保持原站高度与动画。 */
    #${pe} .ib-widescreen-panel-danmaku > :is(#danmukuBox, .danmaku-box, .danmaku-wrap),
    ${gi} #${pe} .ib-widescreen-panel-danmaku > [class*="DanmukuBox_wrap"] {
      margin-bottom: 0 !important;
    }

    #${pe} .ib-widescreen-panel-danmaku .bui-collapse-wrap:not(.bui-collapse-wrap-folded) .bpx-player-wraplist {
      height: calc(var(--ib-widescreen-panel-fill-height) - 44px) !important;
    }

    #${pe} .ib-widescreen-panel-danmaku .bui-collapse-wrap:not(.bui-collapse-wrap-folded) .bpx-player-dm-wrap {
      height: calc(var(--ib-widescreen-panel-fill-height) - 44px - 71px) !important;
    }

    /* Keep only the marked episode section internally scrollable. The panel
       itself remains the outer scroll fallback for recommendations and other
       sidebar content; nested playlist containers stay overflow-visible. */
    #${pe} .ib-widescreen-panel-playlist.${Il},
    #${pe} .ib-widescreen-panel-playlist .${Il} {
      height: auto !important;
      max-height: min(52dvh, 560px) !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      scrollbar-gutter: stable;
    }

    /* 选集列表滚到边界后需把滚轮交给侧栏，继续滚到推荐列表；
       B 站自带的 contain 也会截住滚轮，这里统一放开。 */
    #${pe} .ib-widescreen-panel-playlist,
    #${pe} .ib-widescreen-panel-playlist * {
      overscroll-behavior: auto !important;
    }

    /* New bangumi lists already scroll inside EpisodeVirtualList. Keep the
       outer module in the panel flow so header/tabs stay visible. */
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PaginatedEpList_root"].${Il},
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionPanel_panel"].${Il} {
      max-height: none !important;
      overflow: visible !important;
    }

    /* Watch Later / Favorites lists already scroll inside
       #playlist-video-action-list, which also drives lazy loading. Cap the
       outer container and let only that inner list take the remaining height.
       Tab 吸顶后整个原站列表完整可见，只在内部滚动。 */
    #${pe} .ib-widescreen-panel-playlist .action-list-container.${Il} {
      height: var(--ib-widescreen-panel-fill-height) !important;
      max-height: var(--ib-widescreen-panel-fill-height) !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
      scrollbar-gutter: auto;
    }

    #${pe} .ib-widescreen-panel-playlist .action-list-container > .action-list-header,
    #${pe} .ib-widescreen-panel-playlist .action-list-body-top,
    #${pe} .ib-widescreen-panel-playlist .action-list-body > .split-line {
      flex: none !important;
    }

    #${pe} .ib-widescreen-panel-playlist .action-list-body,
    #${pe} .ib-widescreen-panel-playlist .action-list-body-bottom {
      display: flex !important;
      flex: 1 1 auto !important;
      flex-direction: column !important;
      min-height: 0 !important;
      max-height: none !important;
    }

    #${pe} .ib-widescreen-panel-playlist #playlist-video-action-list {
      flex: 1 1 auto !important;
      height: auto !important;
      min-height: 0 !important;
      max-height: none !important;
    }

    /* New bangumi pages keep the episode list in a hidden player popover.
       Once moved into the sidebar, give the original virtualized list a
       stable flex height and let its own scroll container remain in charge. */
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_panel"] {
      display: flex !important;
      flex-direction: column !important;
      position: relative !important;
      width: 100% !important;
      height: min(52dvh, 560px) !important;
      min-height: 0 !important;
      max-height: min(52dvh, 560px) !important;
      margin: 0 0 var(--ib-space-3, 12px) !important;
      overflow: hidden !important;
      color: var(--ib-widescreen-text-primary) !important;
      background: transparent !important;
      visibility: visible !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_episodeScrollFrame"] {
      flex: 1 1 auto !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class^="PlayerEpisodePanel_episodeScroll__"] {
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_header"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_pageTab"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_episodeRow"] {
      color: var(--ib-widescreen-text-primary) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_pageTabActive"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_episodeRowActive"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_rowPlaying"] {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PlayerEpisodePanel_episodeRow"]:hover {
      background: var(--ib-widescreen-control-bg) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PaginatedEpList_root"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionPanel_panel"] {
      display: flex !important;
      flex-direction: column !important;
      position: relative !important;
      width: 100% !important;
      margin: 0 0 var(--ib-space-3, 12px) !important;
      color: var(--ib-widescreen-text-primary) !important;
      background: transparent !important;
      visibility: visible !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_scroll"] {
      width: 100% !important;
      max-height: min(40dvh, 420px) !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionHeader_header"] h3,
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionHeader_titleWrap"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PageTabs_tab"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionTabs_tab"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_numberItem"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_listItem"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_copy"] {
      color: var(--ib-widescreen-text-primary) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_numberItem"] {
      background: var(--ib-widescreen-control-bg) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="PageTabs_active"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="SectionTabs_active"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_activeNumber"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_activeItem"] {
      color: var(--ib-theme-color, #00aeec) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_numberItem"]:hover:not([class*="EpisodeVirtualList_activeNumber"]) {
      background: var(--ib-widescreen-control-hover-bg) !important;
    }

    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_activeNumber"],
    ${gi} #${pe} .ib-widescreen-panel-playlist [class*="EpisodeVirtualList_activeNumber"]:hover {
      color: #fff !important;
      background: var(--ib-theme-color, #00aeec) !important;
      border-color: var(--ib-theme-color, #00aeec) !important;
    }

    #${pe} .ib-widescreen-panel .video-page-card-small {
      width: 100% !important;
    }

    #${pe} .ib-widescreen-panel-comment .reply-item,
    #${pe} .ib-widescreen-panel-comment .sub-reply-item,
    #${pe} .ib-widescreen-panel-comment .root-reply-container,
    #${pe} .ib-widescreen-panel-comment .sub-reply-container {
      padding-left: 0 !important;
      padding-right: 0 !important;
    }

    #${pe} .ib-widescreen-panel-comment .content-warp,
    #${pe} .ib-widescreen-panel-comment .reply-content-container,
    #${pe} .ib-widescreen-panel-comment .sub-reply-content {
      min-width: 0 !important;
      margin-left: 8px !important;
    }

    #${pe} .ib-widescreen-panel-comment :is(
      .reply-content,
      .reply-content-container,
      .sub-reply-content,
      .text,
      .message
    ) {
      max-width: 100% !important;
      overflow-wrap: anywhere !important;
      word-break: break-word !important;
      white-space: normal !important;
    }

    #${pe} .ib-widescreen-panel-comment img {
      max-width: 100% !important;
      height: auto !important;
    }

    #${pe} .ib-widescreen-panel-comment .user-info,
    #${pe} .ib-widescreen-panel-comment .sub-user-info {
      min-width: 0 !important;
      max-width: 100% !important;
      flex-wrap: wrap !important;
      gap: 4px 6px !important;
    }

    /* 窄侧栏允许评论元信息按完整项目换行，但 IP、回复等短标签自身不拆字。 */
    #${pe} .ib-widescreen-panel-comment .reply-info,
    #${pe} .ib-widescreen-panel-comment .sub-reply-info {
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      min-width: 0 !important;
      max-width: 100% !important;
      column-gap: var(--ib-space-3, 12px) !important;
      row-gap: var(--ib-space-1, 4px) !important;
    }

    #${pe} .ib-widescreen-panel-comment :is(
      .reply-info,
      .sub-reply-info
    ) > *,
    #${pe} .ib-widescreen-panel-comment :is(
      .reply-time,
      .sub-reply-time,
      .reply-time-location,
      .reply-like,
      .sub-reply-like,
      .reply-dislike,
      .sub-reply-dislike,
      .reply-btn,
      .sub-reply-btn,
      .reply-operation
    ) {
      flex: 0 0 auto !important;
      width: max-content !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      word-break: keep-all !important;
    }

    #${pe} .ib-widescreen-panel-comment .reply-time,
    #${pe} .ib-widescreen-panel-comment .sub-reply-time,
    #${pe} .ib-widescreen-panel-comment .reply-time-location {
      white-space: nowrap !important;
      font-size: 12px !important;
    }

    #${pe} .ib-widescreen-empty {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 160px;
      color: var(--ib-widescreen-text-muted);
      font-size: 14px;
    }

    @container ib-widescreen-sidebar (max-width: 400px) {
      #${pe} .ib-widescreen-title {
        font-size: var(--ib-font-size-title, 15px);
        line-height: var(--ib-line-height-title, 22px);
      }

      #${pe} .ib-widescreen-sidebar-top,
      #${pe} .ib-widescreen-sidebar-details {
        padding-inline: var(--ib-space-2, 8px);
      }

      #${pe} .ib-widescreen-panel {
        padding-inline: var(--ib-space-1, 4px);
      }

      #${pe} .ib-widescreen-action-slot .video-toolbar-left-main,
      #${pe} .ib-widescreen-action-slot .toolbar-left {
        flex-wrap: wrap !important;
        row-gap: var(--ib-space-1, 4px) !important;
      }
    }
  `)}function Ol(e,t,i){e.style.getPropertyValue(t)!==i&&e.style.setProperty(t,i)}function Dc(e,t,i){e.dataset[t]!==i&&(e.dataset[t]=i)}function t_(e,t,i){e.getAttribute(t)!==i&&e.setAttribute(t,i)}function _L(e){const t=zi(),i=t?.videoWidth&&t.videoHeight?t.videoWidth/t.videoHeight:16/9,o=String(i);return Ol(e.root,"--ib-widescreen-aspect",o),Ol(e.root,"--ib-widescreen-layout-aspect",o),i}function Z4(){Ut&&(_L(Ut),Dl(),Us(Ut))}function Kb(){const e=Math.min(Rse,Math.floor(window.innerWidth*.4)),t=Math.max(e,Math.min(Ise,window.innerWidth*.6,window.innerWidth-Bse));return{minWidth:e,maxWidth:t}}function eu(e,t=!1,i=!1){if(!Ut)return;const{minWidth:o,maxWidth:n}=Kb(),a=p.value.enableIbWidescreenSidebarResize&&Number.isFinite(e)&&e>0?Math.round(e):0,r=t&&a?Math.round(Math.min(Math.max(a,o),n)):a;Ut.customSidebarWidth=r,r?i&&wL(Ut):(delete Ut.root.dataset.sidebarCustomWidth,Ut.root.style.removeProperty("--ib-widescreen-sidebar-custom-width"),Ut.sidebarResizeHandle.removeAttribute("aria-valuenow")),t&&(Qi.value.ibWidescreenSidebarWidth=r),i||(Dl(),Us(Ut))}function yL(){eu(0,!0)}function Dl(e){if(!Ut)return;const t=e??Ut.playerFrame.getBoundingClientRect().height,i=Number.parseFloat(Ut.root.style.getPropertyValue("--ib-widescreen-layout-aspect"))||16/9;Ut.customSidebarWidth>0&&wL(Ut);const o=t*i,n=Math.max(window.innerWidth-o,0),a=Math.min(Math.max(jv,window.innerWidth*.26),iL,window.innerWidth*.4),r=Math.min(Math.max(480,window.innerWidth*.32),600,window.innerWidth*.4),l=Math.min(n,a),c=n/2,d=Ut.customSidebarWidth>0,u=!d&&Ut.sidebarMode==="fit",m=n>=jv-.5,f=u&&m,b=Math.max(window.innerWidth-t*(16/9),0),w=!m&&b>=jv,k=u&&w;Dc(Ut.root,"wideVideoPriority",String(k)),Dc(Ut.root,"sidebarFull",String(f)),f&&"sidebarExpanded"in Ut.root.dataset&&delete Ut.root.dataset.sidebarExpanded,Dc(Ut.root,"sidebarEdgeReveal",String(!p.value.enableIbWidescreenSidebarResize&&u&&l<=1));const{minWidth:x,maxWidth:_}=Kb(),y=Math.min(Math.max(Ut.customSidebarWidth,x),_);let v=l;d?v=y:Ut.sidebarMode==="narrow"?v=a:f?v=Math.min(n,r):k&&(v=Ut.root.dataset.sidebarExpanded==="true"?r:Math.min(oL,l));const S=!!p.value.ibWidescreenCenterVerticalVideo&&v>1&&c>=v;Dc(Ut.root,"centerLayout",String(S));const C=!p.value.enableIbWidescreenSidebarResize&&!d&&!m&&(w||a-l>1);Dc(Ut.root,"sidebarToggleVisible",String(C)),t_(Ut.sidebarResizeHandle,"aria-valuemin",String(Math.round(x))),t_(Ut.sidebarResizeHandle,"aria-valuemax",String(Math.round(_))),t_(Ut.sidebarResizeHandle,"aria-valuenow",String(Math.round(v)))}function wL(e){const{minWidth:t,maxWidth:i}=Kb(),o=Math.round(Math.min(Math.max(e.customSidebarWidth,t),i));Dc(e.root,"sidebarCustomWidth","true"),Ol(e.root,"--ib-widescreen-sidebar-custom-width",`${o}px`)}function vle(e=!1){if(!Ut)return;const t=Ut.danmakuDock.childElementCount>0?Ut.danmakuDock.getBoundingClientRect().height:0;Ol(Ut.root,"--ib-widescreen-danmaku-height",`${t}px`),e||(Dl(),Us(Ut))}function _le(e){e.layoutSyncFrame!==void 0&&(cancelAnimationFrame(e.layoutSyncFrame),e.layoutSyncFrame=void 0),e.pendingDescriptionSync=!1}function yle(e){e.resizeSyncFrame!==void 0&&cancelAnimationFrame(e.resizeSyncFrame),e.resizeSyncFrame=void 0}function Us(e){Ut!==e||e.resizeSyncFrame!==void 0||(e.resizeSyncFrame=requestAnimationFrame(()=>{if(e.resizeSyncFrame=void 0,Ut!==e||Wv())return;const{width:t,height:i}=e.playerSlot.getBoundingClientRect();t===e.lastPlayerWidth&&i===e.lastPlayerHeight||(e.lastPlayerWidth=t,e.lastPlayerHeight=i,window.dispatchEvent(new Event("resize")))}))}function X4(e){const t=e.sidebarEl.scrollTop,i=t>1,o=i&&t>=e.detailsHeight-.5;i?e.root.dataset.sidebarScrolled!=="true"&&(e.root.dataset.sidebarScrolled="true"):"sidebarScrolled"in e.root.dataset&&delete e.root.dataset.sidebarScrolled,o?e.root.dataset.tabsStuck!=="true"&&(e.root.dataset.tabsStuck="true"):"tabsStuck"in e.root.dataset&&delete e.root.dataset.tabsStuck}function kL(e,t=!1){if(Ut!==e)return;t&&Q4(e);const{sidebarEl:i,sidebarTop:o,sidebarDetails:n,tabButtons:a,danmakuDock:r,playerFrame:l}=e,c=r.childElementCount>0?r.getBoundingClientRect().height:0,d=l.getBoundingClientRect().height,u=o.getBoundingClientRect().height,m=n.getBoundingClientRect().height,f=a.comment.parentElement?.getBoundingClientRect().height??0,b=i.offsetWidth-i.clientWidth-i.clientLeft,w=i.scrollTop;e.detailsHeight=m,_L(e),Ol(e.root,"--ib-widescreen-danmaku-height",`${c}px`);const k=d>0?d:Math.max(0,window.innerHeight-c);Dl(k),Ol(i,"--ib-widescreen-header-height",`${u}px`),Ol(i,"--ib-widescreen-sticky-height",`${u+f}px`),Ol(i,"--ib-widescreen-details-height",`${m}px`),Ol(i,"--ib-widescreen-sidebar-right-inset",`${b}px`);const x=w>1,_=x&&w>=m-.5;x?Dc(e.root,"sidebarScrolled","true"):"sidebarScrolled"in e.root.dataset&&delete e.root.dataset.sidebarScrolled,_?Dc(e.root,"tabsStuck","true"):"tabsStuck"in e.root.dataset&&delete e.root.dataset.tabsStuck,Us(e)}function wle(e,t=!1){Ut===e&&(t&&(e.pendingDescriptionSync=!0),e.layoutSyncFrame===void 0&&(e.layoutSyncFrame=requestAnimationFrame(()=>{e.layoutSyncFrame=void 0;const i=!!e.pendingDescriptionSync;e.pendingDescriptionSync=!1,kL(e,i)})))}function kle(e){const t=o=>{o.target===zi()&&(Z4(),IL())};document.addEventListener("loadedmetadata",t,!0),e.metadataListener=()=>document.removeEventListener("loadedmetadata",t,!0),e.resizeObserver=new ResizeObserver(o=>{const n=o.some(a=>a.target===e.descriptionSlot||a.target===e.sidebarEl);wle(e,n)}),e.resizeObserver.observe(e.root),e.resizeObserver.observe(e.playerSlot),e.resizeObserver.observe(e.danmakuDock),e.resizeObserver.observe(e.descriptionSlot),e.resizeObserver.observe(e.sidebarEl),e.resizeObserver.observe(e.sidebarTop,{box:"border-box"}),e.resizeObserver.observe(e.sidebarDetails,{box:"border-box"});const i=e.tabButtons.comment.parentElement;i&&e.resizeObserver.observe(i,{box:"border-box"}),kL(e,!0)}function Sle(e){return e instanceof HTMLElement?e.isContentEditable||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement?!0:e instanceof HTMLInputElement&&!["button","checkbox","radio","range","submit","reset","image","file","color"].includes(e.type):!1}function Ple(e){const t=e.sidebarEl,i=e.root,o=e.tabButtons.comment.parentElement;let n=!1,a,r=null;function l(){r=null}function c({clientX:P,clientY:T},F){return P>=F.left&&P<=F.right&&T>=F.top&&T<=F.bottom}function d(P){return P.target instanceof Node&&t.contains(P.target)?!0:(r??=t.getBoundingClientRect(),c(P,r))}function u(){let P=document.activeElement;if(!P||!t.contains(P))return!1;for(;P;){if(Sle(P))return!0;P=P.shadowRoot?.activeElement??null}return!1}function m(P){if(P.relatedTarget||P.pointerType!=="mouse")return!1;const T=8;return P.clientX<=T||P.clientY<=T||P.clientX>=window.innerWidth-T||P.clientY>=window.innerHeight-T}function f(){return!p.value.enableIbWidescreenSidebarResize&&e.sidebarMode==="fit"&&i.dataset.sidebarExpanded==="true"}function b(P){if(e.root.dataset.sidebarEdgeReveal!=="true")return!1;const T=window.innerWidth,F=window.innerHeight;return P.clientX<0||P.clientX>T||P.clientY<0||P.clientY>F?!1:e.sidebarPosition==="left"?P.clientX<=2:P.clientX>=T-2}function w(P){p.value.enableIbWidescreenSidebarResize||e.sidebarMode!=="fit"||e.root.dataset.sidebarFull!=="true"&&e.root.dataset.sidebarExpanded!=="true"&&(P&&o&&P.target instanceof Node&&o.contains(P.target)||(n=!1,l(),e.root.dataset.sidebarExpanded="true",Dl(),Us(e)))}function k(){n=!1,l(),i.dataset.sidebarExpanded="false",Dl(),Us(e)}function x(P){if(!f()){n=!1;return}if(P.buttons!==0||u()){n=!0;return}k()}function _(){if(n){if(!f()){n=!1;return}u()||k()}}function y(P){if(b(P)){w();return}if(i.dataset.sidebarExpanded==="true"){if(d(P)){n=!1;return}x(P)}}function v(P){m(P)&&x(P)}function S(){window.clearTimeout(a),a=window.setTimeout(()=>{document.hasFocus()&&_()})}const C=()=>w();t.addEventListener("pointerenter",w),t.addEventListener("pointermove",w),t.addEventListener("focusout",S),t.addEventListener("transitionend",l),o?.addEventListener("click",C),i.addEventListener("pointerover",y),i.addEventListener("pointermove",y),document.addEventListener("pointerout",v),document.addEventListener("pointerup",_,!0),window.addEventListener("resize",l,{passive:!0}),e.sidebarInteractionCleanup=()=>{t.removeEventListener("pointerenter",w),t.removeEventListener("pointermove",w),t.removeEventListener("focusout",S),t.removeEventListener("transitionend",l),o?.removeEventListener("click",C),i.removeEventListener("pointerover",y),i.removeEventListener("pointermove",y),document.removeEventListener("pointerout",v),document.removeEventListener("pointerup",_,!0),window.removeEventListener("resize",l),window.clearTimeout(a),r=null,delete i.dataset.sidebarExpanded}}function Cle(e){const{root:t,sidebarEl:i,sidebarResizeHandle:o}=e;let n,a=!1;function r(b){const w=n,k=b-w.clientX,x=w.width+(e.sidebarPosition==="left"?k:-k),{minWidth:_,maxWidth:y}=Kb();return Math.min(Math.max(x,_),y)}function l(b){!n||!o.hasPointerCapture(b.pointerId)||!a&&b.clientX===n.clientX||(b.preventDefault(),a=!0,eu(r(b.clientX)))}function c(b){!n||!o.hasPointerCapture(b.pointerId)||(o.releasePointerCapture(b.pointerId),delete t.dataset.sidebarResizing,a&&(delete t.dataset.sidebarExpanded,eu(r(b.clientX),!0)),n=void 0)}function d(b){o.hasPointerCapture(b.pointerId)&&o.releasePointerCapture(b.pointerId),delete t.dataset.sidebarResizing,a&&(delete t.dataset.sidebarExpanded,eu(e.customSidebarWidth,!0)),n=void 0}function u(b){!p.value.enableIbWidescreenSidebarResize||b.button!==0||!b.isPrimary||(b.preventDefault(),n={clientX:b.clientX,width:i.getBoundingClientRect().width},a=!1,t.dataset.sidebarResizing="true",o.setPointerCapture(b.pointerId),Dl(),Us(e))}function m(b){if(!p.value.enableIbWidescreenSidebarResize)return;const w=i.getBoundingClientRect().width,{minWidth:k,maxWidth:x}=Kb();let _;b.key==="Home"?_=k:b.key==="End"?_=x:b.key==="ArrowLeft"?_=w+(e.sidebarPosition==="right"?Kv:-Kv):b.key==="ArrowRight"&&(_=w+(e.sidebarPosition==="left"?Kv:-Kv)),_!==void 0&&(b.preventDefault(),b.stopPropagation(),eu(_,!0))}function f(b){b.preventDefault(),yL()}o.addEventListener("pointerdown",u),o.addEventListener("pointermove",l),o.addEventListener("pointerup",c),o.addEventListener("pointercancel",d),o.addEventListener("keydown",m),o.addEventListener("dblclick",f),e.sidebarResizeCleanup=()=>{o.removeEventListener("pointerdown",u),o.removeEventListener("pointermove",l),o.removeEventListener("pointerup",c),o.removeEventListener("pointercancel",d),o.removeEventListener("keydown",m),o.removeEventListener("dblclick",f)}}function xle(e){const{playerSlot:t,sidebarToggleButton:i,root:o}=e;let n,a=!1;function r(){n&&(clearTimeout(n),n=void 0)}function l(){o.dataset.pointerActive="false"}function c(){o.dataset.pointerActive="true",r(),a||(n=setTimeout(l,Use))}function d(){r(),l()}function u(){a=!0,o.dataset.pointerActive="true",r()}function m(){a=!1,c()}t.addEventListener("pointermove",c),t.addEventListener("pointerleave",d),i.addEventListener("pointerenter",u),i.addEventListener("pointerleave",m),e.sidebarToggleAutoHideCleanup=()=>{r(),t.removeEventListener("pointermove",c),t.removeEventListener("pointerleave",d),i.removeEventListener("pointerenter",u),i.removeEventListener("pointerleave",m),delete o.dataset.pointerActive}}function Ele(e){const{playerFrame:t,playerSlot:i}=e,o=".bpx-player-control-bottom, .bilib-player-video-control, .squirtle-controller",n=document.createElement("div");n.className="ib-widescreen-idle-progress",n.setAttribute("aria-hidden","true"),n.hidden=!0;const a=document.createElement("div");a.className="ib-widescreen-idle-progress-value",n.append(a),i.append(n);let r=null,l=null,c=null,d=!1,u=!0,m=-1,f,b=!1;function w(){if(r&&r.isConnected&&t.contains(r))return r;const L=zi();return r=L&&t.contains(L)?L:null,r}function k(){return l&&l.isConnected&&t.contains(l)||(l=t.querySelector(o)),l}function x(L){L!==u&&(u=L,n.hidden=L)}function _(L){const q=Math.min(1,Math.max(0,L.currentTime/L.duration));Math.abs(q-m)<5e-4||(m=q,a.style.transform=`scaleX(${q})`)}const y=new MutationObserver(()=>{C(),window.clearTimeout(f),f=window.setTimeout(S,350)});function v(L){if(!(L===c&&L?.isConnected)&&(y.disconnect(),c=L,!!L))for(let q=L;q&&q!==t;q=q.parentElement)y.observe(q,{attributes:!0,attributeFilter:["class","style"]})}function S(){b=!1;const L=w(),q=k();if(v(q),!L||L.paused||L.ended||!Number.isFinite(L.duration)||L.duration<=0||!q){d=!1,x(!0);return}let K=!1;for(let M=q;M&&M!==t;M=M.parentElement){const $=getComputedStyle(M);if($.display==="none"||$.visibility==="hidden"||Number($.opacity)===0){K=!0;break}}if(!K){const M=q.getBoundingClientRect(),$=t.getBoundingClientRect();K=M.width===0||M.height===0||M.top>=$.bottom||M.bottom<=$.top}d=K,x(!K),K&&_(L)}function C(){b||(b=!0,queueMicrotask(S))}function P(){if(!d)return;const L=w();if(!L||L.paused||L.ended||!Number.isFinite(L.duration)||L.duration<=0){d=!1,x(!0);return}_(L)}const T=window.setInterval(P,250),F=window.setInterval(()=>{const L=w();L&&!L.paused&&!L.ended&&S()},1e3),B=["seeking","play","pause","ended","emptied","durationchange"];B.forEach(L=>t.addEventListener(L,S,!0)),t.addEventListener("timeupdate",P,!0),i.addEventListener("pointerenter",C),i.addEventListener("pointerleave",C),t.addEventListener("transitionend",C,!0),S(),e.idleProgressCleanup=()=>{window.clearInterval(T),window.clearInterval(F),window.clearTimeout(f),y.disconnect(),B.forEach(L=>t.removeEventListener(L,S,!0)),t.removeEventListener("timeupdate",P,!0),i.removeEventListener("pointerenter",C),i.removeEventListener("pointerleave",C),t.removeEventListener("transitionend",C,!0),n.remove()}}function Tle(e){let t=!1;if(e.mutationObserver=new MutationObserver(i=>{!Ut||Ut!==e||(i.some(o=>e.toolbarSlot.contains(o.target))&&xL(e),!i.every(o=>e.root.contains(o.target))&&(t||(t=!0,queueMicrotask(()=>{t=!1,Ut===e&&PL(e)})),IL()))}),e.mutationObserver.observe(document.body,{childList:!0,subtree:!0}),Wb()){const i=()=>{!!e.infoSlot.querySelector('[class*="follow_followOptions"][class*="follow_shown"]')?e.sidebarDetails.dataset.followMenuOpen="true":delete e.sidebarDetails.dataset.followMenuOpen};i(),e.followMenuObserver=new MutationObserver(i),e.followMenuObserver.observe(e.infoSlot,{attributes:!0,attributeFilter:["class"],childList:!0,subtree:!0})}}function SL(e,t=!1){if(e.danmakuDock.querySelector(Po.danmakuInput.join(",")))return!0;const i=Mr(Po.danmakuInput,e.playerSlot)||Bl(Po.danmakuInput),o=cs(i,e.danmakuDock,e.movedNodes,!!i?.closest(`#${pe}`));return t||vle(),o}function Ale(e){const t=Mr(Po.danmakuFocusable,e.panels.danmaku);t&&(t.matches(".bui-collapse-header")&&!t.closest(".bui-collapse-wrap-folded")||(e.sidebarEl.scrollTo({top:0,behavior:"smooth"}),setTimeout(()=>{t.click(),t.focus?.({preventScroll:!0})},120)))}function Q4(e,t=!1){const{descriptionSlot:i}=e,o=Mr(Po.description,i);if(!o){e.lastDescriptionLayoutKey=void 0,i.classList.add("is-empty"),i.querySelector(".ib-widescreen-description-toggle")?.setAttribute("hidden","");return}const n=o.querySelector(".basic-desc-info")||o;let a=i.querySelector(".ib-widescreen-description-toggle");if(!a){a=document.createElement("button"),a.type="button",a.className="ib-widescreen-description-toggle";const k=()=>{e.descriptionExpanded=!e.descriptionExpanded,Q4(e,!0)};a.addEventListener("click",k),i.appendChild(a),e.descriptionCleanup=()=>{a?.removeEventListener("click",k),a?.remove(),i.classList.remove("is-collapsed","is-expanded","is-empty"),e.lastDescriptionLayoutKey=void 0}}const r=o.querySelector(".subtitle-maker-list"),l=n.textContent?.replace(/\s+/g," ").trim()||"",c=!!l&&!/^[-–—]+$/.test(l)&&l!=="暂无简介",d=!!r?.childElementCount,u=c||d,m=Math.round(i.clientWidth),f=`${l.length}:${d?1:0}:${e.descriptionExpanded?1:0}:${m}`;if(!t&&e.lastDescriptionLayoutKey===f)return;e.lastDescriptionLayoutKey=f;let b=!1;if(u)if(d)b=!0;else{i.classList.remove("is-collapsed","is-expanded");const k=Number.parseFloat(getComputedStyle(n).lineHeight)||20;b=n.scrollHeight>k*2+1}(!u||!b)&&(e.descriptionExpanded=!1),i.classList.toggle("is-empty",!u),a.hidden=!u||!b;const w=e.descriptionExpanded?In("widescreen.collapse"):In("widescreen.expand_more");a.textContent!==w&&(a.textContent=w),t_(a,"aria-expanded",String(b&&e.descriptionExpanded)),i.classList.toggle("is-collapsed",b&&!e.descriptionExpanded),i.classList.toggle("is-expanded",b&&e.descriptionExpanded)}function PL(e){const t=e.sidebarTop.querySelector(".ib-widescreen-title"),i=mL();t&&i&&t.textContent!==i&&(t.textContent=i)}function J4(e,t,i){const o=t.join(",");return i.find(({node:n})=>n.parentElement!==e?!1:n.matches(o)||!!n.querySelector(o))?.node??null}function Lle(e,t){const i=J4(e,Po.playlist,t),o=J4(e,Po.recommend,t);!i||!o||i===o||i.parentElement===e&&o.parentElement===e&&i.after(o)}function $le(e,t){const i=J4(e,Po.playlist,t);return i?[i,...Array.from(i.querySelectorAll(Po.playlist.join(",")))].filter(a=>a.querySelector(Lse)).at(-1)??i:null}function CL(e,t){for(const{node:i}of t)i.classList.remove(Il);e.querySelectorAll(`.${Il}`).forEach(i=>{i.classList.remove(Il)})}function Mle(e,t){CL(e,t);const i=$le(e,t);i&&i.classList.add(Il)}function xL(e){const{toolbarSlot:t,movedNodes:i}=e,o=t.querySelector(".video-custom-interactive-layer-entry"),n=t.querySelector(".video-toolbar-left-main"),a=n?.querySelector(".video-share, .video-share-wrap, #share-btn-outer");if(!o||!n||!a)return;let r=a;for(;r.parentElement&&r.parentElement!==n;)r=r.parentElement;r.nextElementSibling!==o&&(i.some(l=>l.node===o)||cs(o,n,i,!0),r.after(o))}function EL(e){return!!e.querySelector("video, bwp-video")}function TL(e){const i=e.playerFrame.querySelector(".bpx-player-container")?.getAttribute("data-revision");i?e.root.dataset.playerRevision=i:delete e.root.dataset.playerRevision}function Rle(e){const t=Mr(Po.player,e.playerFrame);if(t&&EL(t)){TL(e);return}const i=Bl(Po.player);if(!(!i||!EL(i))&&(t&&qb(t,e.movedNodes),cs(i,e.playerFrame,e.movedNodes))){const o=Mr(Po.danmakuInput,e.danmakuDock);o&&qb(o,e.movedNodes),SL(e),TL(e),Z4()}}function i_(e,t=!1){const i=Wb();Rle(e),PL(e),ip(Po.info,e.infoSlot,e.movedNodes);const o=i?e.infoSlot.querySelector('[class*="mediainfo_mediaInfoWrap"]'):null,n=o?e.sidebarDetails:e.sidebarTop;e.infoSlot.parentElement!==n&&n.insertBefore(e.infoSlot,o?e.descriptionSlot:e.upSlot),o&&q4(o),ip(Po.toolbar,e.toolbarSlot,e.movedNodes),xL(e);const a=e.toolbarSlot.querySelector(".toolbar");a&&q4(a),ip(Po.upPanel,e.upSlot,e.movedNodes);const r=ip(Po.description,e.descriptionSlot,e.movedNodes);if(r.changed&&(e.descriptionExpanded=!1,e.lastDescriptionLayoutKey=void 0),t||Q4(e,r.changed),ip(Po.tags,e.tagsSlot,e.movedNodes),SL(e,t),ele(e.panels.comment,e.movedNodes).found?(o_(e.panels.comment),Ile(e.panels.comment)):ek(e.panels.comment,In("widescreen.comments_loading")),ip(Po.danmaku,e.panels.danmaku,e.movedNodes).found?o_(e.panels.danmaku):ek(e.panels.danmaku,In("widescreen.danmaku_loading")),Jv){ole(e.panels.playlist,e.tabButtons.playlist,Jv);return}tle(e.panels.playlist,e.movedNodes),i&&Yse(['[class*="eplist_ep_list_wrapper"]'],e.panels.playlist,e.movedNodes);let d=Mr(Po.playlist,e.panels.playlist)??(i?e.panels.playlist.querySelector(Vb):null)??(i?e.panels.playlist.querySelector('[class*="SectionPanel_panel"]'):null);const u=Mr(Po.recommend,e.panels.playlist);i&&d&&qse(d)&&(Zse(d,e.movedNodes),d=e.panels.playlist.querySelector(Vb));const m=i&&!!d&&cL(d),f=d&&!m?null:Kse();m&&d&&f&&f!==d&&qb(d,e.movedNodes);const b=d&&!m||cs(f,e.panels.playlist,e.movedNodes);b&&(!d||m)&&Us(e);const w=i?e.panels.playlist.querySelector(Vb):null;w&&q4(w);const k=u?null:Bl(Po.recommend),x=u||cs(k,e.panels.playlist,e.movedNodes);Lle(e.panels.playlist,e.movedNodes),Mle(e.panels.playlist,e.movedNodes);const _=!!(b||d&&!m),y=!!(u||x),v=In(_?"widescreen.episodes":"widescreen.recommendations");e.tabButtons.playlist.textContent!==v&&(e.tabButtons.playlist.textContent=v),!_&&!y?ek(e.panels.playlist,In("widescreen.list_loading")):o_(e.panels.playlist)}function o_(e){e.querySelectorAll(`.${O4}`).forEach(t=>t.remove())}function ek(e,t){e.querySelector(`.${O4}`)||e.appendChild(nle(t))}function Ile(e){for(const t of Array.from(e.querySelectorAll(Hse))){const i=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);for(;i.nextNode();){const o=i.currentNode;if(!(o instanceof Text))continue;const n=o.nodeValue;!n||!/\d{4}-\d{2}-\d{2}/.test(n)||(o.nodeValue=n.replace(/\b\d{4}-(\d{2})-(\d{2})\b/g,"$1-$2"))}}}function Ble(e){e.escapeKeyCleanup?.(),e.sidebarInteractionCleanup?.(),e.sidebarToggleAutoHideCleanup?.(),e.idleProgressCleanup?.(),e.sidebarResizeCleanup?.(),e.metadataListener?.(),e.resizeObserver?.disconnect(),e.mutationObserver?.disconnect(),e.followMenuObserver?.disconnect(),e.descriptionCleanup?.(),_le(e),yle(e),ML();const t=Qv(e.panels.comment),i=Qv(document,!0);t&&i&&qb(t,e.movedNodes),CL(e.panels.playlist,e.movedNodes),Xse(e.movedNodes),e.root.remove(),e.styleEl.remove(),document.body.classList.remove(_a),setTimeout(()=>window.dispatchEvent(new Event("resize")),0)}function tk(){const e=Bl(Po.player);if(!e)return!1;const t=zi();if(t instanceof HTMLVideoElement)return t.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&t.videoWidth>0&&t.videoHeight>0;const i=e.querySelector("bwp-video");return!!i&&((i.readyState??0)>=HTMLMediaElement.HAVE_CURRENT_DATA||!!i.currentSrc)}function AL(e="right"){const t=Bl(Po.player);if(!t)return!1;const{root:i,playerSlot:o,playerFrame:n,danmakuDock:a,sidebarEl:r,sidebarResizeHandle:l,sidebarTop:c,sidebarDetails:d,infoSlot:u,upSlot:m,toolbarSlot:f,descriptionSlot:b,tagsSlot:w,panels:k,tabButtons:x,sidebarToggleButton:_}=gle(e),y=hle(),v=[],S={root:i,playerSlot:o,playerFrame:n,danmakuDock:a,sidebarEl:r,sidebarResizeHandle:l,sidebarTop:c,sidebarDetails:d,infoSlot:u,upSlot:m,toolbarSlot:f,descriptionSlot:b,tagsSlot:w,panels:k,tabButtons:x,sidebarToggleButton:_,movedNodes:v,styleEl:y,activeTab:"comment",sidebarMode:"fit",sidebarPosition:e,customSidebarWidth:0,detailsHeight:0,descriptionExpanded:!1};Ut=S,document.body.classList.add(_a),i.dataset.sidebarResizable=String(p.value.enableIbWidescreenSidebarResize);const C=T=>{T.key==="Escape"&&(v4()||(T.preventDefault(),T.stopPropagation(),yn({userInitiated:!0})))};document.addEventListener("keydown",C,!0),S.escapeKeyCleanup=()=>document.removeEventListener("keydown",C,!0),eu(p.value.enableIbWidescreenSidebarResize?Qi.value.ibWidescreenSidebarWidth:0,!1,!0),K4(p.value.ibWidescreenSidebarPriority==="sidebar"?"narrow":"fit",!0),cs(t,n,v),i_(S,!0),j4(Jv?"playlist":"comment"),kle(S),Tle(S),Ple(S),Cle(S),xle(S),Ele(S),jb(),op();const P=Oc;return Oc=void 0,Hb?.(),Hb=void 0,P?.onApplied(),P?.onSettled?.(),window.dispatchEvent(new Event(JA)),!0}function LL(){Jd&&(clearTimeout(Jd),Jd=void 0)}function ik(){Zv&&(clearTimeout(Zv),Zv=void 0)}function $L(){zb&&(window.removeEventListener("load",zb),zb=void 0)}function ML(){ep&&(clearTimeout(ep),ep=void 0)}function RL(e=Dse){LL(),Jd=setTimeout(()=>{Jd=void 0,!Ut&&ok()&&(tk()&&AL(Xv)||(z4++,z4<=Fse?RL():yn()))},e)}function ok(){return!Oc||!Oc.signal?.aborted&&Oc.shouldApply()?!0:(yn(),!1)}function nk(e="right"){Ut||ok()&&(tp=!1,$L(),ik(),z4=0,Xv=e,!(tk()&&AL(e))&&RL())}function IL(){!Ut||ep||(ep=setTimeout(()=>{ep=void 0,Ut&&i_(Ut)},Nse))}function ak(e="right",t=!0,i){if(Y4(),fle(),!(Ut||tp||Jd)&&(Oc=i,!!ok())){if(i?.signal){const o=i.signal,n=()=>yn();o.addEventListener("abort",n,{once:!0}),Hb=()=>o.removeEventListener("abort",n)}if(Xv=e,t){const o=zi();(!o||o.paused||o.ended)&&bL()}if(document.readyState==="complete"||tk()){nk(e);return}tp=!0,zb=()=>nk(e),window.addEventListener("load",zb,{once:!0}),ik(),Zv=setTimeout(()=>{tp&&nk(Xv)},Vse)}}function Ole(){if(!Ut)return!1;const e=Ut;return ML(),e.descriptionExpanded=!1,i_(e),Z4(),X4(e),!0}function yn(e={}){LL(),ik(),$L(),Ub=!1,jb(!0),op(!0),tp=!1,Hb?.(),Hb=void 0;const t=Oc;if(Oc=void 0,t?.onSettled?.(),e.userInitiated&&window.dispatchEvent(new Event(B4)),!Ut)return;const i=Ut;Ut=null,Ble(i)}function gn(){return!!Ut}function Dle(e){return{all:e=e||new Map,on:function(t,i){var o=e.get(t);o?o.push(i):e.set(t,[i])},off:function(t,i){var o=e.get(t);o&&(i?o.splice(o.indexOf(i)>>>0,1):e.set(t,[]))},emit:function(t,i){var o=e.get(t);o&&o.slice().map(function(n){n(i)}),(o=e.get("*"))&&o.slice().map(function(n){n(t,i)})}}}const na=Dle();function rk(e){return p.value.topBarComponentsConfig?.find(t=>t.key===e)}function rn(e){return rk(e)?.visible??!0}function sk(e){return rk(e)?.badgeType||"number"}function lk(e){const t=sk(e);return rn(e)&&t!=="none"}function ck(e){const t=sk(e);return rn(e)&&t==="number"}function dk(e){const t=sk(e);return rn(e)&&t==="dot"}const Fle={class:"notifications-drawer__title"},Vle={flex:"~ items-center gap-2"},Nle={key:0,"pointer-events-auto":"",bg:"$ib-theme-color",text:"white sm","px-3":"","py-2":"",rounded:"$ib-interactive-radius",flex:"~ items-center gap-2"},Ule={key:0,"ml-1":"","px-2":"","py-0.5":"",rounded:"$ib-radius-sm","text-xs":"",bg:"$ib-fill-2",text:"$ib-text-2"},zle={key:0,"ml-1":"","px-2":"","py-0.5":"",rounded:"$ib-radius-sm","text-xs":"",bg:"red-700",text:"white"},Hle={key:0,class:"notifications-drawer__loading-layer",pos:"absolute top-0 right-0","z-20":"","w-full":"","h-full":"",bg:"$ib-bg"},Wle=["src"],qle=st(qe({__name:"NotificationsDrawer",props:{url:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,{mainAppRef:n,activeDrawer:a,setActiveDrawer:r}=Mi(),{isDark:l}=Wa(),c=O(!1),d=O(null),u=O(null),m=O(i.url||"https://message.bilibili.com/"),f=O(!1),b=O(!1),w=O(!1),k=O(null),x=O(null),_=O(!1),y=O(!1),v=O(null),S=O(null),C=O(null),P=O(!1);let T=[];function F(){T.forEach(clearTimeout),T=[]}const B=H(()=>f.value?m.value:void 0);function L(){x.value&&(clearTimeout(x.value),x.value=null)}function q(){!f.value||!b.value||(L(),x.value=setTimeout(()=>{f.value&&b.value&&(w.value=!0),x.value=null},l.value?360:120))}function K(){if(d.value?.contentWindow)try{d.value.contentWindow.postMessage({type:Tl,isDark:l.value,darkModeBaseColor:p.value.darkModeBaseColor},"*")}catch(We){console.warn("Failed to send dark mode change message to iframe:",We)}}function M(){const We=d.value?.getAttribute("src");!f.value||!We||We==="about:blank"||(b.value=!0,F(),K(),T=[120,320].map(Qe=>setTimeout(K,Qe)),q())}function $(We){const Qe=d.value;if(!c.value||!Qe?.contentWindow||We.source!==Qe.contentWindow)return;const re=Qe.getAttribute("src");if(!(!re||re==="about:blank")){try{if(We.origin!==new URL(re,window.location.href).origin)return}catch{return}We.data?.type!=="IB_DRAWER_CLOSE_REQUEST"||We.data?.source!=="iframe"||W()}}Ee(()=>l.value,()=>{K()}),Ee(()=>p.value.darkModeBaseColor,()=>{K()});function G(){c.value=!0,b.value=!1,w.value=!1,L(),r(fa.NotificationsDrawer),_.value||(vE(),_.value=!0),m.value!==i.url&&(m.value=i.url),C.value&&clearTimeout(C.value),C.value=setTimeout(()=>{C.value=null,f.value=!0,Pt(()=>{u.value?.focus()})},350)}function N(){k.value&&clearTimeout(k.value),we(),y.value=!1,P.value=!1,_.value&&(ab(),_.value=!1),c.value=!1,f.value=!1,b.value=!1,w.value=!1,r(fa.None),k.value=setTimeout(()=>{o("close")},300)}function W(){if(p.value.closeDrawerWithoutPressingEscAgain||y.value){N();return}y.value=!0,v.value&&clearTimeout(v.value),v.value=setTimeout(()=>{y.value=!1},1300)}async function V(){m.value="about:blank",d.value&&(d.value.src="about:blank"),await Pt(),d.value?.contentWindow?.close(),d.value?.parentNode?.removeChild(d.value),await Pt(),d.value=null}function z(){if(d.value){try{window.open(d.value.contentWindow?.location.href.replace(/\/$/,""),"_blank")}catch{window.open("https://message.bilibili.com/","_blank")}N()}}function Z(We){if(We.key!=="Escape"&&We.code!=="Escape"||We.repeat||We.isComposing||a.value!==fa.NotificationsDrawer)return;const Qe=!!(document.fullscreenElement||document.webkitFullscreenElement);window.setTimeout(()=>{Qe||We.defaultPrevented||We.cancelBubble||a.value!==fa.NotificationsDrawer||W()},0)}function ae(){P.value=!0,S.value&&clearTimeout(S.value),S.value=setTimeout(()=>{P.value=!1,S.value=null},3e3)}function de(We){c.value&&d.value&&We.target===d.value&&ae()}function ie(We){c.value&&d.value?.contains(We.target)&&ae()}function ee(We){if(!c.value||!u.value||!d.value)return;const Qe=u.value.contains(We.target),re=d.value.contains(We.target);Qe&&!re&&(We.preventDefault(),P.value=!1,Pt(()=>u.value?.focus()))}let Y=!1,X=!1;function te(){Y||(Y=!0,window.addEventListener("keydown",Z,!0),window.addEventListener("message",$),document.addEventListener("focusin",de,!0),document.addEventListener("click",ie,!0),document.addEventListener("mousedown",ee,!0))}function be(){Y&&(Y=!1,window.removeEventListener("keydown",Z,!0),window.removeEventListener("message",$),document.removeEventListener("focusin",de,!0),document.removeEventListener("click",ie,!0),document.removeEventListener("mousedown",ee,!0))}function we(){F(),L(),C.value&&(clearTimeout(C.value),C.value=null),S.value&&(clearTimeout(S.value),S.value=null),v.value&&(clearTimeout(v.value),v.value=null)}Ht(()=>{X=!0,te(),G()}),Yr(()=>{X||(X=!0,te(),G())}),ri(()=>{X=!1,be(),we(),k.value&&(clearTimeout(k.value),k.value=null),_.value&&(ab(),_.value=!1),V()}),Zr(()=>{X=!1,be(),we(),_.value&&(ab(),_.value=!1)});function Ae(We){We?.preventDefault(),P.value=!1,Pt(()=>u.value?.focus())}return(We,Qe)=>{const re=Et("Button"),J=Et("Loading");return g(),ue(Jn,{to:s(n)},[h("div",{style:dt({pointerEvents:s(c)?"auto":"none"}),pos:"fixed top-0 left-0","of-hidden":"","w-full":"","h-full":"","z-999999":""},[A(Jt,{name:"fade"},{default:I(()=>[s(c)?(g(),E("div",{key:0,pos:"absolute bottom-0 left-0","w-full":"","h-full":"",bg:"black opacity-60",onClick:N,onMousedown:Ae},null,32)):D("",!0)]),_:1}),A(Jt,{name:"drawer"},{default:I(()=>[oi(h("div",{ref_key:"drawerRef",ref:u,tabindex:"0",pos:"absolute top-0 right-0","of-hidden":"",bg:"$ib-bg",w:"xl:70vw lg:80vw md:100vw 100vw","max-w-1400px":"","h-full":"","outline-none":"",onKeydown:Z,onMousedown:ht(Ae,["self"])},[h("div",{pos:"fixed top-0 right-0","z-10":"",flex:"~ items-center justify-between gap-2","w-inherit":"","max-w-inherit":"",h:"$ib-top-bar-height","m-auto":"","px-4":"","pointer-events-none":"",bg:"$ib-bg",onMousedown:Ae},[h("h3",Fle,R(We.$t("topbar.notifications")),1),h("div",Vle,[A(Jt,{name:"fade"},{default:I(()=>[s(P)&&s(p).showDrawerEscHint?(g(),E("div",Nle,[Qe[0]||(Qe[0]=h("i",{"i-mingcute:information-line":""},null,-1)),h("span",null,R(We.$t("iframe_drawer.esc_hint","点击抽屉外部区域，然后按 ESC 关闭")),1)])):D("",!0)]),_:1}),A(re,{style:{"--b-button-color":"var(--ib-elevated-solid)","--b-button-color-hover":"var(--ib-elevated-solid-hover)"},"pointer-events-auto":"",shadow:"!$ib-shadow-1",onClick:z},{left:I(()=>[...Qe[1]||(Qe[1]=[h("i",{"i-mingcute:external-link-line":""},null,-1)])]),default:I(()=>[He(" "+R(We.$t("iframe_drawer.open_in_new_tab")),1)]),_:1}),s(y)?(g(),ue(re,{key:1,type:"error",shadow:"!$ib-shadow-1",onClick:N},{left:I(()=>[...Qe[3]||(Qe[3]=[h("i",{"i-mingcute:close-line":""},null,-1)])]),default:I(()=>[He(" "+R(We.$t("iframe_drawer.press_esc_again_to_close"))+" ",1),s(p).showDrawerEscHint?(g(),E("kbd",zle,"Esc")):D("",!0)]),_:1})):(g(),ue(re,{key:0,style:{"--b-button-color":"var(--ib-elevated-solid)","--b-button-color-hover":"var(--ib-elevated-solid-hover)"},"pointer-events-auto":"",shadow:"!$ib-shadow-1",onClick:N},{left:I(()=>[...Qe[2]||(Qe[2]=[h("i",{"i-mingcute:close-line":""},null,-1)])]),default:I(()=>[He(" "+R(We.$t("iframe_drawer.close"))+" ",1),s(p).showDrawerEscHint?(g(),E("kbd",Ule,"Esc")):D("",!0)]),_:1}))])],32),A(Jt,{name:"fade"},{default:I(()=>[s(f)&&!s(w)?(g(),E("div",Hle,[A(J)])):D("",!0)]),_:1}),oi(h("iframe",{ref_key:"iframeRef",ref:d,src:s(B),frameborder:"0","pointer-events-auto":"",pos:"relative right-0",sandbox:"allow-same-origin allow-scripts allow-popups allow-forms","w-inherit":"","max-w-inherit":"",style:dt({height:"calc(100%)",opacity:s(w)?1:0,visibility:s(w)?"visible":"hidden",pointerEvents:s(w)?"auto":"none",transition:"opacity var(--ib-duration-normal, 200ms) var(--ib-ease-standard, ease)",backgroundColor:"var(--ib-bg)"}),onLoad:M},null,44,Wle),[[Ui,s(f)]])],544),[[Ui,s(c)]])]),_:1})],4)],8,["to"])}}}),[["__scopeId","data-v-7a8210ea"]]);function BL(e,t){const i=O(),o=O({});Ee(()=>e.value,d=>{if(t.notrigger&&d)try{i.value=fn(e)}catch(u){console.warn("Failed to unref element in transformer:",u)}});function n(){if(!i.value&&!fn(e))return;let d="0px",u="0px";if(typeof t.x=="number"?d=`${t.x}px`:d=t.x,typeof t.y=="number"?u=`${t.y}px`:u=t.y,i.value&&t.centerTarget){const m=fn(i.value),f=fn(e);if(!(m instanceof HTMLElement)||!f)return;const b=m.offsetWidth,w=m.offsetHeight,k=f.getBoundingClientRect();if(t.centerTarget.x){const x=k.left+k.width/2,_=x-b/2,y=x+b/2,v=window.innerWidth,S=16;let C=0;y>v-S?C=-(y-(v-S)):_<S&&(C=S-_),C!==0?d=`calc(${t.x} - ${b/2}px + ${C}px)`:d=`calc(${t.x} - ${b/2}px)`}t.centerTarget.y&&(u=`calc(${t.y} - ${w/2}px)`)}o.value={transform:"none !important",top:u,left:d}}function a(d){const u=(d||"").split(";").map(m=>{const[f,b]=m.split(":").map(w=>w.trim());return!f||!b?{}:{[f]:b}}).reduce((m,f)=>({...m,...f}),{});for(const[m,f]of Object.entries(o.value))f!==void 0&&(u[m]=String(f));return Object.keys(u).map(m=>`${m}:${u[m]}`).join(";")}function r(){try{const d=fn(i);if(!(d instanceof HTMLElement)||d.getClientRects().length===0)return;n(),d.setAttribute("style",a(d.getAttribute("style")))}catch(d){console.warn("Failed to apply transformer position:",d)}}const l=dx(i);$j(l,()=>{r()},{flush:"post"});const c=i;return c.applyPosition=r,c}const OL={channels:Rt.Home,moments:Rt.Moments,favorites:Rt.Favorites,history:Rt.History,watchLater:Rt.WatchLater};function jle(e,t){return e in t}function DL(e){return`https://www.bilibili.com/?page=${e}`}function Gb(){const e=Mo(),{closeAllPopups:t}=e,i={},o=ci({}),n=O(null),a=new WeakSet,{activatedPage:r,reachTop:l}=Mi(),{isDark:c}=Wa(),d=O(window.location.href);function u(){d.value=window.location.href}di(window,"pushstate",u),di(window,"popstate",u);const m=H(()=>pT.test(d.value)||hQ.test(d.value)),f=H(()=>p.value?ki()&&p.value.useOriginalBilibiliHomepage||fT.test(location.href)&&!vQ.test(location.href)||wQ.test(location.href)||bT.test(location.href):!1),b=H(()=>{if(!p.value||!ki()||!r?.value)return!1;const L=sK(p.value,c.value),q=Vx(p.value,c.value);return r.value===Rt.Search?p.value.individuallySetSearchPageWallpaper?!!q:!!L:r.value===Rt.SearchResults?!!L:L?!0:p.value.useSearchPageModeOnHomePage&&p.value.individuallySetSearchPageWallpaper&&!!q}),w=H(()=>{const L=p.value?.topBarStyle;return!!L&&q1.includes(L)}),k=H(()=>!p.value||!w.value?!1:p.value.topBarStyle==="expTransparent"?!0:p.value.topBarStyle==="expFrostedGlass"||m.value?!1:f.value),x=H(()=>!!p.value&&w.value&&p.value.topBarStyle==="expDefault"&&b.value),_=H(()=>{const L=p.value?.topBarStyle;return L==="transparent"?!0:L==="frostedGlass"?!1:L==="default"?!m.value&&(f.value||b.value):k.value||x.value&&c.value}),y=H(()=>{if(ki()){if(p.value.useOriginalBilibiliHomepage||!r?.value)return!0;if(r.value===Rt.Search||r.value===Rt.SearchResults&&!eb()||p.value.useSearchPageModeOnHomePage&&r.value===Rt.Home&&l?.value)return!1}return!0});function v(L){const q=Xw({enterDelay:320,leaveDelay:520,beforeEnter:()=>t(L),enter:()=>{e.popupVisible[L]=!0},leave:()=>{e.popupVisible[L]=!1}});return i[L]=q,q}function S(L,q){const K=i[L];if(!K)return;const M=BL(K,{x:"0px",y:"50px",centerTarget:{x:!0}});return q?(o[L]=q,Ee([q,()=>e.popupVisible[L]],([$,G])=>{!G||!$||(M.value=$,M.applyPosition())},{immediate:!0,flush:"post"}),q):(o[L]=M,M)}function C(L){const q=DL(L),K=p.value.topBarLinkOpenMode;if(K==="background"){Jr(q);return}if(K==="newTab"||K==="currentTabIfNotHomepage"&&ki()||K==="currentTabIfHomepage"&&!hc()){window.open(q,"_blank");return}if(ki()){r.value=L;return}location.href=q}function P(L,q){if(p.value.touchScreenOptimization||!p.value.openTopBarItemsInIb||p.value.useOriginalBilibiliHomepage)return q;const K=OL[L];return K?DL(K):q}function T(L,q){if(a.has(L)||!jle(q,e.popupVisible))return;if(p.value.touchScreenOptimization){a.add(L),L.preventDefault(),L.stopPropagation(),t(q),e.popupVisible[q]=!e.popupVisible[q],n.value=q;return}if(!p.value.openTopBarItemsInIb||p.value.useOriginalBilibiliHomepage||L.ctrlKey||L.metaKey||L.altKey||L.shiftKey)return;const K=OL[q];K&&(a.add(L),L.preventDefault(),L.stopPropagation(),i[q]?.reset?.(),t(),C(K))}function F(L){p.value.touchScreenOptimization&&(L.button!==0||L.ctrlKey||L.metaKey||L.altKey||L.shiftKey||T(L,"channels"))}function B(L){p.value.openNotificationsPageAsDrawer&&(e.drawerVisible.notifications=!0,e.notificationsDrawerUrl=L.url)}return{currentClickedTopBarItem:n,setupTopBarItemHoverEvent:v,setupTopBarItemTransformer:S,handleClickTopBarItem:T,handleClickTopBarLogo:F,handleNotificationsItemClick:B,getTopBarItemHref:P,forceWhiteIcon:_,hasPageBackdrop:k,showSearchBar:y}}const Kle=["data-layout-edit-target","data-layout-settings-title-key"],dr=st(qe({__name:"TopBarItemEditor",props:{componentKey:{},title:{},settingsTargetTitleKey:{}},setup(e){const t=e,{isLayoutEditing:i}=rr(),o={logo:"settings.top_bar_logo_style",search:"settings.show_hot_search_in_top_bar",switcher:"settings.show_ib_or_bili_page_switcher",pinnedChannels:"settings.topbar_pinned_channels_title",moments:"topbar.moments",favorites:"topbar.favorites",history:"topbar.history",watchLater:"topbar.watch_later",creatorCenter:"topbar.creative_center",upload:"topbar.upload",notifications:"topbar.notifications",avatar:"settings.topbar_user_menu",topBarSwitcher:"topbar.top_bar_switcher"},n=H(()=>t.settingsTargetTitleKey??o[t.componentKey]),a=H(()=>`topbar-${t.componentKey}`);return(r,l)=>(g(),E("div",{class:_e(["top-bar-item-editor",{"top-bar-item-editor--editing":s(i)}]),"data-layout-edit-target":a.value,"data-layout-settings-menu":"IbComponents","data-layout-settings-page":"topbar","data-layout-settings-title-key":n.value},[hi(r.$slots,"default",{},void 0,!0)],10,Kle))}}),[["__scopeId","data-v-aa14bb00"]]),FL=ib("settings",()=>{function e(i){return p.value.dockItemsConfig.find(o=>o.page===i)}function t(i){return p.value.dockItemsConfig.find(o=>o.page===i)?.useOriginalBiliPage||!1}return{getDockItemConfigByPage:e,getDockItemIsUseOriginalBiliPage:t}}),Gle=["data-active","aria-pressed","title","onClick"],Yle={class:"ib-bili-switcher-button__full"},Zle={class:"ib-bili-switcher-button__short"},Xle=st(qe({__name:"IbOrBiliPageSwitcher",props:{forceWhiteIcon:{type:Boolean}},setup(e){const t=e,{activatedPage:i}=Mi(),{isLayoutEditing:o}=rr(),{getDockItemByPage:n}=Mm(),{getDockItemConfigByPage:a}=FL(),r=eE(window.location.href);function l(k){try{return new URL(k).searchParams.get("keyword")?.trim()||""}catch{return""}}const c=H(()=>ki()&&i.value===Rt.SearchResults),d=Ku([{name:"Ibili",shortName:"Ibili",useOriginalBiliPage:!1},{name:"BiliBili",shortName:"Bili",useOriginalBiliPage:!0}]),u=H(()=>p.value.useOriginalBilibiliHomepage||eo()?!1:ki()?p.value.showIbOrBiliPageSwitcher&&!!n(c.value?Rt.Search:i.value):p.value.showIbOrBiliPageSwitcherOnMorePages&&r!==void 0),m=H(()=>u.value),f=H(()=>r!==void 0&&!ki()?!0:a(i.value)?.useOriginalBiliPage??!1),b=O(null);Ee(m,k=>{k&&b.value?.updateIndicator(!0)});function w(k){if(o.value||k===f.value)return;const x=r??(c.value?Rt.Search:i.value);let _=p.value.dockItemsConfig.find(v=>v.page===x);if(!_){const v=n(x);v&&(_={page:x,visible:!0,openInNewTab:!1,useOriginalBiliPage:v.useOriginalBiliPage},p.value.dockItemsConfig.push(_))}if(_&&(_.useOriginalBiliPage=k),k&&c.value){window.location.assign(Ux(l(window.location.href)));return}if(r!==void 0&&!ki()){window.location.assign(`https://www.bilibili.com/?page=${r}`);return}const y=document.getElementById("ib")?.shadowRoot?.querySelector('iframe[src*="bilibili.com"]');y&&y.contentWindow&&(k?y.contentWindow.postMessage(bx,"*"):y.contentWindow.postMessage(fx,"*"),y.contentWindow.postMessage({type:z0,useOriginalBilibiliTopBar:p.value.useOriginalBilibiliTopBar,enableTopBar:p.value.enableTopBar,enableTopBarModule:p.value.enableTopBarModule},"*"))}return(k,x)=>(g(),ue(dr,{"component-key":"switcher",title:k.$t("settings.show_ib_or_bili_page_switcher")},{default:I(()=>[s(m)?(g(),E("div",{key:0,class:_e(["top-bar-switcher-editor-anchor",{"top-bar-switcher-editor-anchor--editing":s(o)}]),"data-top-bar-editor-anchor":""},[h("div",{class:_e(["ib-bili-switcher ib-segment-control ib-segment-control--surface",{"ib-bili-switcher--white":t.forceWhiteIcon,"ib-segment-control--solid":!s(p).enableFrostedGlass,"ib-segment-control--static":!s(p).enableLiquidSegmentIndicator}]),role:"group","aria-label":"Homepage mode"},[s(p).enableLiquidSegmentIndicator?(g(),ue(Vs,{key:0,ref_key:"liquidIndicatorRef",ref:b,"active-key":s(f),white:t.forceWhiteIcon&&s(p).enableFrostedGlass},null,8,["active-key","white"])):D("",!0),(g(!0),E(ye,null,Ze(s(d),_=>(g(),E("button",{key:_.name,class:_e(["ib-bili-switcher-button ib-segment-control__item",{active:_.useOriginalBiliPage===s(f)}]),"data-segment-item":"","data-active":_.useOriginalBiliPage===s(f)?"true":void 0,"aria-pressed":_.useOriginalBiliPage===s(f),title:_.name,onClick:y=>w(_.useOriginalBiliPage)},[h("span",Yle,R(_.name),1),h("span",Zle,R(_.shortName),1)],10,Gle))),128))],2)],2)):D("",!0)]),_:1},8,["title"]))}}),[["__scopeId","data-v-aedb5979"]]),VL=[{key:"anime",nameKey:"topbar.logo_dropdown.anime",icon:"#channel-anime",href:"https://www.bilibili.com/anime"},{key:"movies",nameKey:"topbar.logo_dropdown.movies",icon:"#channel-movie",href:"https://www.bilibili.com/movie"},{key:"chinese_anime",nameKey:"topbar.logo_dropdown.chinese_anime",icon:"#channel-guochuang",href:"https://www.bilibili.com/guochuang"},{key:"tv_shows",nameKey:"topbar.logo_dropdown.tv_shows",icon:"#channel-teleplay",href:"https://www.bilibili.com/tv"},{key:"variety_shows",nameKey:"topbar.logo_dropdown.variety_shows",icon:"#channel-zongyi",href:"https://www.bilibili.com/variety"},{key:"documentary_films",nameKey:"topbar.logo_dropdown.documentary_films",icon:"#channel-documentary",href:"https://www.bilibili.com/documentary"},{key:"animations",nameKey:"topbar.logo_dropdown.animations",icon:"#channel-douga",href:"https://www.bilibili.com/c/douga"},{key:"gaming",nameKey:"topbar.logo_dropdown.gaming",icon:"#channel-game",href:"https://www.bilibili.com/c/game"},{key:"kichiku",nameKey:"topbar.logo_dropdown.kichiku",icon:"#channel-kichiku",href:"https://www.bilibili.com/c/kichiku"},{key:"music",nameKey:"topbar.logo_dropdown.music",icon:"#channel-music",href:"https://www.bilibili.com/c/music"},{key:"dance",nameKey:"topbar.logo_dropdown.dance",icon:"#channel-dance",href:"https://www.bilibili.com/c/dance"},{key:"cinephile",nameKey:"topbar.logo_dropdown.cinephile",icon:"#channel-cinephile",href:"https://www.bilibili.com/c/cinephile"},{key:"showbiz",nameKey:"topbar.logo_dropdown.showbiz",icon:"#channel-ent",href:"https://www.bilibili.com/c/ent"},{key:"knowledge",nameKey:"topbar.logo_dropdown.knowledge",icon:"#channel-knowledge",href:"https://www.bilibili.com/c/knowledge"},{key:"technology",nameKey:"topbar.logo_dropdown.technology",icon:"#channel-tech",href:"https://www.bilibili.com/c/tech"},{key:"news",nameKey:"topbar.logo_dropdown.news",icon:"#channel-information",href:"https://www.bilibili.com/c/information"},{key:"foods",nameKey:"topbar.logo_dropdown.foods",icon:"#channel-food",href:"https://www.bilibili.com/c/food"},{key:"shortplay",nameKey:"topbar.logo_dropdown.shortplay",icon:"#channel-shortplay",href:"https://www.bilibili.com/c/shortplay"},{key:"cars",nameKey:"topbar.logo_dropdown.cars",icon:"#channel-car",href:"https://www.bilibili.com/c/car"},{key:"fashion",nameKey:"topbar.logo_dropdown.fashion",icon:"#channel-fashion",href:"https://www.bilibili.com/c/fashion"},{key:"sports",nameKey:"topbar.logo_dropdown.sports",icon:"#channel-sports",href:"https://www.bilibili.com/c/sports"},{key:"animals",nameKey:"topbar.logo_dropdown.animals",icon:"#channel-animal",href:"https://www.bilibili.com/c/animal"},{key:"vlog",nameKey:"topbar.logo_dropdown.vlog",icon:"#channel-vlog",href:"https://www.bilibili.com/c/vlog"},{key:"painting",nameKey:"topbar.logo_dropdown.painting",icon:"#channel-painting",href:"https://www.bilibili.com/c/painting"},{key:"ai",nameKey:"topbar.logo_dropdown.ai",icon:"#channel-ai",href:"https://www.bilibili.com/c/ai"},{key:"home",nameKey:"topbar.logo_dropdown.home",icon:"#channel-home",href:"https://www.bilibili.com/c/home"},{key:"outdoors",nameKey:"topbar.logo_dropdown.outdoors",icon:"#channel-outdoors",href:"https://www.bilibili.com/c/outdoors"},{key:"gym",nameKey:"topbar.logo_dropdown.gym",icon:"#channel-gym",href:"https://www.bilibili.com/c/gym"},{key:"handmake",nameKey:"topbar.logo_dropdown.handmake",icon:"#channel-handmake",href:"https://www.bilibili.com/c/handmake"},{key:"travel",nameKey:"topbar.logo_dropdown.travel",icon:"#channel-travel",href:"https://www.bilibili.com/c/travel"},{key:"rural",nameKey:"topbar.logo_dropdown.rural",icon:"#channel-rural",href:"https://www.bilibili.com/c/rural"},{key:"parenting",nameKey:"topbar.logo_dropdown.parenting",icon:"#channel-parenting",href:"https://www.bilibili.com/c/parenting"},{key:"health",nameKey:"topbar.logo_dropdown.health",icon:"#channel-health",href:"https://www.bilibili.com/c/health"},{key:"emotion",nameKey:"topbar.logo_dropdown.emotion",icon:"#channel-emotion",href:"https://www.bilibili.com/c/emotion"},{key:"life_joy",nameKey:"topbar.logo_dropdown.life_joy",icon:"#channel-life-joy",href:"https://www.bilibili.com/c/life_joy"},{key:"life_experience",nameKey:"topbar.logo_dropdown.life_experience",icon:"#channel-life-experience",href:"https://www.bilibili.com/c/life_experience"},{key:"charitable_events",nameKey:"topbar.logo_dropdown.charitable_events",icon:"#channel-love",href:"https://love.bilibili.com"}],NL=[{key:"articles",nameKey:"topbar.logo_dropdown.articles",icon:"#channel-read",href:"https://www.bilibili.com/read/home"},{key:"live",nameKey:"topbar.logo_dropdown.live",icon:"#channel-live",href:"https://live.bilibili.com"},{key:"activities",nameKey:"topbar.logo_dropdown.activities",icon:"#channel-activity",href:"https://www.bilibili.com/blackboard/activity-list.html"},{key:"paid_courses",nameKey:"topbar.logo_dropdown.paid_courses",icon:"#channel-zhishi",href:"https://www.bilibili.com/cheese"},{key:"community",nameKey:"topbar.logo_dropdown.community",icon:"#channel-blackroom",href:"https://www.bilibili.com/blackboard/activity-5zJxM3spoS.html"},{key:"music_plus",nameKey:"topbar.logo_dropdown.music_plus",icon:"#channel-musicplus",href:"https://music.bilibili.com/pc/music-center"},{key:"game_center",nameKey:"topbar.logo_dropdown.game_center",icon:"i-mingcute:game-2-fill",href:"https://game.bilibili.com/platform",color:"#69B1DD"},{key:"comic_con_and_goods",nameKey:"topbar.logo_dropdown.comic_con_and_goods",icon:"i-mingcute:store-fill",href:"https://show.bilibili.com/platform/home.html",color:"#E4C081"},{key:"manga",nameKey:"topbar.logo_dropdown.manga",icon:"i-mingcute:cat-fill",href:"https://manga.bilibili.com",color:"#FFC1CC"},{key:"game_competitions",nameKey:"topbar.logo_dropdown.game_competitions",icon:"i-mingcute:sword-fill",href:"https://www.bilibili.com/match/home",color:"#C8D3DF"}],Yb=[...VL,...NL],Qle={"mt-2":"",h:"fit","max-h":"[calc(100vh-120px)]",w:"fit","of-y-auto":"","of-x-hidden":"",shadow:"$ib-shadow-3",bg:"$ib-elevated-alt",border:"1 $ib-popover-border-color",class:"channels-pop ib-popover","data-key":"channels"},Jle={class:"ib-popover-inset",flex:"~ gap-1","w-inherit":""},ece={"aria-hidden":"true",class:"svg-icon"},tce=["xlink:href"],ice={class:"link-list"},oce={key:0,class:"icon"},nce={"aria-hidden":"true"},ace=["xlink:href"],rce={key:1,class:"icon"},sce=st(qe({__name:"ChannelsPop",setup(e){const{t}=At(),i=H(()=>VL.map(n=>({...n,name:t(n.nameKey)}))),o=H(()=>NL.map(n=>({...n,name:t(n.nameKey)})));return(n,a)=>{const r=Et("ALink");return g(),E("div",Qle,[h("div",Jle,[(g(),E(ye,null,Ze([0,10,20,30],l=>h("ul",{key:l,class:"link-list"},[(g(!0),E(ye,null,Ze(s(i).slice(l,l+10),c=>(g(),E("li",{key:c.name,class:"link-item"},[A(r,{href:c.href,type:"topBar"},{default:I(()=>[(g(),E("svg",ece,[h("use",{"xlink:href":c.icon},null,8,tce)])),h("span",null,R(c.name),1)]),_:2},1032,["href"])]))),128))])),64)),h("ul",ice,[(g(!0),E(ye,null,Ze(s(o).slice(0,10),l=>(g(),E("li",{key:l.name,class:"link-item group"},[A(r,{href:l.href,type:"topBar"},{default:I(()=>[l.icon.startsWith("#")?(g(),E("div",oce,[(g(),E("svg",nce,[h("use",{"xlink:href":l.icon},null,8,ace)]))])):(g(),E("div",rce,[h("i",{class:_e(l.icon),style:dt({color:l.color})},null,6)])),h("span",null,R(l.name),1)]),_:2},1032,["href"])]))),128))])])])}}}),[["__scopeId","data-v-f731cfe9"]]),lce=new Set(Yb.map(e=>e.key)),zs=H(()=>[...new Set(p.value.topBarPinnedChannels??[])].filter(e=>lce.has(e))),Fc=qi(null);function cce(e,t,i,o,n,a){let r=t.reduce((l,c)=>l+c,0);for(let l=t.length;l>0;l--){const c=t.length-l,d=l+(c>0?1:0);if(n+r+(c>0?i[c]:0)+Math.max(0,d-1)*o+(l>a?4:0)<=e)return l;r-=t[l-1]}return 0}function dce(e,t,i,o,n={}){const a=O({visibility:"hidden"});let r=0,l=!1,c=0,d=!1;function u(){if(d||!i.value||r)return;const m=c;r=requestAnimationFrame(async()=>{if(r=0,!i.value||!e.value||!t.value)return;const f=document.documentElement.clientWidth,b=Math.max(0,f-16),w=e.value.getBoundingClientRect(),k=n.trigger?.value?.getBoundingClientRect()??w,x=Math.max(0,window.innerHeight-k.bottom-16),_=n.width==="content"?{width:"max-content",minWidth:`${Math.min(n.minWidth??160,b)}px`,maxWidth:`${Math.min(n.maxWidth??240,b)}px`}:{width:`${Math.min(320,b)}px`},y={..._,maxHeight:`${x}px`};if(Object.entries(y).some(([T,F])=>a.value[T]!==F)&&(a.value={...a.value,...y},await Pt()),d||m!==c||!i.value||!t.value)return;const v=t.value.getBoundingClientRect().width,S=n.align==="end"?k.right-v:k.left,C=Math.max(8,Math.min(S,f-v-8)),P={..._,left:`${C-w.left}px`,top:`${k.bottom-w.top+8}px`,maxHeight:`${x}px`};(Object.keys(a.value).length!==Object.keys(P).length||Object.entries(P).some(([T,F])=>a.value[T]!==F))&&(a.value=P),l&&(l=!1,await Pt(),!d&&m===c&&i.value&&t.value?.querySelector("input, a[href], button:not(:disabled)")?.focus({preventScroll:!0}))})}return Ee(i,async m=>{if(c++,cancelAnimationFrame(r),r=0,l=m,!m){a.value={visibility:"hidden"};return}await Pt(),u()}),V0(e,()=>o(!1)),di(window,"resize",u),di(window,"scroll",m=>{!i.value||m.composedPath().includes(t.value)||u()},{capture:!0,passive:!0}),Yn(e,u),Yn(t,u),n.trigger&&Yn(n.trigger,u),di(e,"focusout",m=>{m.relatedTarget instanceof Node&&!e.value?.contains(m.relatedTarget)&&o(!1)}),di(e,"keydown",m=>{m.key==="Escape"&&i.value&&(m.preventDefault(),m.stopPropagation(),o(!0))},{capture:!0}),ri(()=>{d=!0,c++,cancelAnimationFrame(r)}),{panelStyle:a,position:u}}const uce={class:"channel-icon","aria-hidden":"true"},mce={key:0},pce=["xlink:href"],a_=st(qe({__name:"ChannelIcon",props:{icon:{},color:{}},setup(e){return(t,i)=>(g(),E("span",uce,[t.icon.startsWith("#")?(g(),E("svg",mce,[h("use",{"xlink:href":t.icon},null,8,pce)])):(g(),E("i",{key:1,class:_e(t.icon),style:dt({color:t.color})},null,6))]))}}),[["__scopeId","data-v-2d551061"]]),fce=["aria-label","aria-expanded","title"],bce={key:0,"i-mingcute:pin-line":"","aria-hidden":"true"},gce=["aria-label"],hce={"data-measure-collapsed":"",class:"ib-segment-control__item"},vce=st(qe({__name:"TopBarPinnedChannels",props:{forceWhiteIcon:{type:Boolean}},setup(e){const{t,locale:i}=At(),{openSettings:o}=Mi(),{isLayoutEditing:n}=rr(),a=Mo(),r=O(null),l=O(null),c=O(null),d=O(null),u=new Map(Yb.map(W=>[W.key,W])),m=O(0),f=O(!1),b=H(()=>r.value?.closest(".top-bar-header")??null),w=H(()=>b.value?.querySelector("[data-top-bar-fixed]")??null),k=H(()=>b.value?.querySelector(".right-side")??null),x=H(()=>b.value?.querySelector(".top-bar-header__search")??null);function _(){if(!b.value||!w.value||!k.value)return 0;const W=getComputedStyle(b.value),V=b.value.clientWidth-Number.parseFloat(W.paddingLeft)-Number.parseFloat(W.paddingRight),z=Number.parseFloat(W.columnGap)||0,Z=Number.parseFloat(getComputedStyle(w.value.parentElement).columnGap)||0,ae=x.value?.querySelector(".search-bar")?Number.parseFloat(W.getPropertyValue("--ib-top-bar-pinned-search-reserve"))||320:0;return Math.max(0,V-w.value.getBoundingClientRect().width-k.value.getBoundingClientRect().width-z*2-Z-ae)}const y=H({get:()=>a.popupVisible.pinnedChannels,set:W=>a.popupVisible.pinnedChannels=W}),v=H(()=>zs.value.map(W=>u.get(W))),S=H(()=>v.value.slice(0,m.value)),C=H(()=>v.value.slice(m.value)),P=H(()=>n.value||rn("pinnedChannels")&&v.value.length>0);function T(W=!1){y.value&&(y.value=!1,W&&c.value?.focus())}const{panelStyle:F,position:B}=dce(r,l,y,T,{width:"content",minWidth:160,maxWidth:240,align:"end",trigger:c});function L(){n.value||(y.value?T(!0):(a.closeAllPopups(),y.value=!0))}function q(){T(),o({menu:"IbComponents",secondaryPage:"topbar",targetTitleKey:"settings.topbar_pinned_channels_title"})}let K=0,M=!1,$;function G(){$=void 0,N()}function N(){M||K||(K=requestAnimationFrame(()=>{K=0;const W=d.value;if(!W||!P.value){Fc.value=null;return}if(!$){const Ae=getComputedStyle(W),We=Number.parseFloat(Ae.paddingLeft)+Number.parseFloat(Ae.paddingRight)+Number.parseFloat(Ae.borderLeftWidth)+Number.parseFloat(Ae.borderRightWidth),Qe=Array.from(W.querySelectorAll("[data-measure-item]"),ce=>ce.getBoundingClientRect().width),re=[0,...Array.from(W.querySelectorAll("[data-measure-more]"),ce=>ce.getBoundingClientRect().width)],J=Number.parseFloat(Ae.columnGap)||0,se=We+(W.querySelector("[data-measure-collapsed]")?.getBoundingClientRect().width??0),ge=Qe.length?We+Qe.reduce((ce,U)=>ce+U,0)+(Qe.length-1)*J:Number.parseFloat(Ae.getPropertyValue("--ib-control-height"))||34;$={itemWidths:Qe,moreWidths:re,gap:J,inset:We,collapsedWidth:se,naturalWidth:ge}}const{itemWidths:V,moreWidths:z,gap:Z,inset:ae,collapsedWidth:de,naturalWidth:ie}=$,ee=ie<=de?v.value.length:m.value,Y=_(),X=cce(Y,V,z,Z,ae,ee);f.value=X===0&&Y<de;const te=r.value?.getRootNode(),be=te?.activeElement?.getAttribute("data-channel-key");m.value=X;const we={visibleKeys:zs.value.slice(0,X),overflowKeys:zs.value.slice(X),collapsed:X===0};if(JSON.stringify(we)!==JSON.stringify(Fc.value)&&(Fc.value=we),be&&!zs.value.slice(0,X).includes(be)&&Pt(()=>c.value?.focus()),!C.value.length){const Ae=te?.activeElement??null,We=!!Ae&&(l.value?.contains(Ae)||Ae===c.value);T(),We&&Pt(()=>r.value?.querySelector("[data-channel-key]")?.focus())}B()}))}return Ee([()=>v.value.length,i,P],async()=>{$=void 0,await Pt(),N()},{immediate:!0}),Ee(v,N),Yn(H(()=>[b.value,w.value,k.value,x.value]),N),Cm(x,W=>{W.some(z=>[...Array.from(z.addedNodes),...Array.from(z.removedNodes)].some(Z=>Z instanceof Element&&(Z.matches(".search-bar")||Z.querySelector(".search-bar"))))&&N()},{childList:!0,subtree:!0}),Ee([P,n],()=>T()),Yn(d,G),Ht(()=>{document.fonts.ready.then(G),document.fonts.addEventListener("loadingdone",G)}),ri(()=>{M=!0,document.fonts.removeEventListener("loadingdone",G),cancelAnimationFrame(K),a.popupVisible.pinnedChannels=!1,Fc.value=null}),(W,V)=>(g(),ue(dr,{"component-key":"pinnedChannels",title:s(t)("settings.topbar_pinned_channels_title")},{default:I(()=>[P.value?(g(),E("div",{key:0,ref_key:"anchor",ref:r,class:"pinned-channels-anchor","data-top-bar-editor-anchor":"","data-top-bar-panel-anchor":""},[h("div",{class:_e(["pinned-channels ib-segment-control ib-segment-control--surface",{"white-theme":W.forceWhiteIcon&&s(p).enableFrostedGlass,"ib-segment-control--solid":!s(p).enableFrostedGlass,"pinned-channels--collapsed":v.value.length>0&&!S.value.length&&!f.value}])},[(g(!0),E(ye,null,Ze(S.value,z=>(g(),ue(or,{key:z.key,href:z.href,type:"topBar",class:"pinned-channels__item ib-segment-control__item ib-segment-control__item--icon",title:s(t)(z.nameKey),"aria-label":s(t)(z.nameKey),"data-channel-key":z.key,"custom-click-event":s(n),"custom-click-event-includes-modifiers":s(n),onAuxclick:V[0]||(V[0]=Z=>s(n)&&Z.preventDefault())},{default:I(()=>[A(a_,{icon:z.icon,color:W.forceWhiteIcon?void 0:z.color},null,8,["icon","color"])]),_:2},1032,["href","title","aria-label","data-channel-key","custom-click-event","custom-click-event-includes-modifiers"]))),128)),C.value.length||!v.value.length?(g(),E("button",{key:0,ref_key:"trigger",ref:c,type:"button",class:_e(["ib-segment-control__item",{"ib-segment-control__item--icon":f.value||!v.value.length}]),"aria-label":s(t)("settings.pinned_manager.open",{count:C.value.length}),"aria-expanded":y.value,"aria-controls":"pinned-channels-panel",title:s(t)("settings.topbar_pinned_channels_title"),onClick:L},[f.value||!v.value.length?(g(),E("i",bce)):(g(),E(ye,{key:1},[He(R(S.value.length?`+${C.value.length}`:s(t)("settings.pinned_manager.channels")),1)],64))],10,fce)):D("",!0)],2),y.value?(g(),E("div",{key:0,id:"pinned-channels-panel",ref_key:"panel",ref:l,class:"pinned-panel ib-popover ib-popover-surface",style:dt(s(F)),"aria-label":s(t)("settings.topbar_pinned_channels_title")},[(g(!0),E(ye,null,Ze(C.value,z=>(g(),ue(or,{key:z.key,href:z.href,type:"topBar",class:"pinned-panel__row"},{default:I(()=>[A(a_,{icon:z.icon,color:z.color},null,8,["icon","color"]),He(R(s(t)(z.nameKey)),1)]),_:2},1032,["href"]))),128)),h("button",{type:"button",class:"pinned-panel__row pinned-panel__manage",onClick:q},R(s(t)("settings.pinned_manager.manage")),1)],12,gce)):D("",!0),h("div",{ref_key:"measurement",ref:d,class:"pinned-measure ib-segment-control","aria-hidden":"true",inert:""},[(g(!0),E(ye,null,Ze(v.value,z=>(g(),E("span",{key:z.key,"data-measure-item":"",class:"ib-segment-control__item ib-segment-control__item--icon"}))),128)),h("span",hce,R(s(t)("settings.pinned_manager.channels")),1),(g(!0),E(ye,null,Ze(v.value.length,z=>(g(),E("span",{key:`more-${z}`,"data-measure-more":"",class:"ib-segment-control__item"},"+"+R(z),1))),128))],512)],512)):D("",!0)]),_:1},8,["title"]))}}),[["__scopeId","data-v-826e1ae3"]]),_ce={flex:"inline items-center gap-2",pos:"relative","z-1":"",class:"top-bar-logo"},yce={class:"top-bar-logo__fixed","data-top-bar-fixed":""},wce={flex:"~ items-center gap-2 shrink-0","z-1":""},kce=st(qe({__name:"TopBarLogo",props:{forceWhiteIcon:{type:Boolean}},setup(e){const{handleClickTopBarLogo:t,setupTopBarItemHoverEvent:i}=Gb(),{isLayoutEditing:o}=rr(),n=Mo(),{popupVisible:a}=Fs(n),r=O(null),l=i("channels");function c(u){if(o.value){u.preventDefault(),u.stopPropagation(),n.closeAllPopups();return}t(u)}function d(u){if(o.value){u.preventDefault(),u.stopPropagation(),n.closeAllPopups();return}n.closeAllPopups()}return Ee(o,u=>{u&&n.closeAllPopups()}),(u,m)=>(g(),E("div",_ce,[h("div",yce,[h("div",wce,[h("div",{ref_key:"channels",ref:l,relative:"","w-fit":"","data-top-bar-editor-anchor":""},[A(dr,{"component-key":"logo",title:u.$t("settings.top_bar_logo_style")},{default:I(()=>[h("a",{ref_key:"logo",ref:r,href:"//www.bilibili.com",target:"_top",class:_e(["group logo",{activated:s(a).channels,"logo--brand":s(p).topBarLogoStyle==="brand","logo--white":u.forceWhiteIcon}]),"aria-label":"Bilibili",grid:"~ place-items-center","duration-300":"",onClick:c},[D("",!0),(g(),E("svg",{t:"1720198072316",class:"icon",viewBox:"0 0 1024 1024",version:"1.1",xmlns:"http://www.w3.org/2000/svg","p-id":"1477",width:"36",height:"36",style:dt({fill:u.forceWhiteIcon?"white":"var(--ib-theme-color)",filter:u.forceWhiteIcon?"drop-shadow(0 0 4px rgba(0, 0, 0, 0.6))":"drop-shadow(0 0 4px var(--ib-theme-color-60))"}),"group-hover:fill":"!white","group-hover:filter":"!none","duration-300":"","mt--1px":""},[...m[0]||(m[0]=[h("path",{d:"M450.803484 456.506027l-120.670435 23.103715 10.333298 45.288107 119.454151-23.102578-9.117014-45.289244z m65.04448 120.060586c-29.483236 63.220622-55.926329 15.502222-55.926328 15.502223l-19.754098 12.768142s38.90176 53.192249 75.986489 12.764729c43.770311 40.42752 77.203911-13.068516 77.203911-13.068516l-17.934791-11.55072c0.001138-0.304924-31.305956 44.983182-59.575183-16.415858z m59.57632-74.773617L695.182222 524.895573l10.029511-45.288106-120.364373-23.103716-9.423076 45.289245z m237.784178-88.926436c-1.905778-84.362809-75.487004-100.540871-75.487004-100.540871s-57.408853-0.316302-131.944676-0.95232l54.237867-52.332089s8.562916-10.784996-6.026809-22.834062c-14.592-12.051342-15.543182-6.660551-20.615396-3.487289-4.441884 3.169849-69.462471 66.920676-80.878933 78.340551-29.494613 0-60.2624-0.319716-90.075591-0.319716h10.466418s-77.705671-76.754489-82.781298-80.241777c-5.075627-3.488427-5.709369-8.56064-20.616533 3.487289-14.589724 12.05248-6.026809 22.8352-6.026809 22.8352l55.504213 53.919288c-60.261262 0-112.280462 0.319716-136.383147 1.268623-78.025387 22.521173-71.99744 100.859449-71.99744 100.859449s0.950044 168.100978 0 253.103217c8.562916 85.00224 73.899804 98.636231 73.899805 98.636231s26.007324 0.63488 45.357511 0.63488c1.900089 5.391929 3.486151 32.034133 33.302756 32.034134 29.495751 0 33.30048-32.034133 33.30048-32.034134s217.263218-0.950044 235.340231-0.950044c0.953458 9.196658 5.394204 33.619058 35.207395 33.303893 29.494613-0.636018 31.714418-35.20512 31.714418-35.20512s10.151253-0.95232 40.280747 0c70.413653-13.005938 74.534684-95.468658 74.534684-95.468657s-1.265209-169.689316-0.312889-254.056676zM752.628622 681.8304c0 13.319964-10.467556 24.102684-23.471218 24.102684H300.980907c-13.003662 0-23.47008-10.78272-23.47008-24.102684V397.961671c0-13.32224 10.467556-24.106098 23.47008-24.106098h428.176497c13.003662 0 23.471218 10.783858 23.471218 24.106098v283.868729z","p-id":"1478"},null,-1)])],4))],2),A(Jt,{name:"slide-in"},{default:I(()=>[!s(o)&&s(a).channels?(g(),ue(sce,{key:0,class:"ib-popover",pos:"!absolute !left-0 !top-50px",transform:"!translate-x-0",z:"!999"})):D("",!0)]),_:1})]),_:1},8,["title"])],512),s(p).touchScreenOptimization&&s(p).showHomeButtonInTouchMode?(g(),E("a",{key:0,href:"//www.bilibili.com",target:"_top",class:"group home-button",grid:"~ place-items-center","duration-300":"",bg:"hover:$ib-theme-color","shrink-0":"",onClick:d},[h("div",{class:"i-mingcute:home-3-fill home-icon",w:"24px",h:"24px",style:dt({color:u.forceWhiteIcon?"white":"var(--ib-theme-color)",filter:u.forceWhiteIcon?"drop-shadow(0 0 4px rgba(0, 0, 0, 0.6))":"drop-shadow(0 0 4px var(--ib-theme-color-60))"})},null,4)])):D("",!0)]),A(Xle,{"force-white-icon":u.forceWhiteIcon,"z-1":""},null,8,["force-white-icon"])]),A(vce,{"force-white-icon":u.forceWhiteIcon},null,8,["force-white-icon"])]))}}),[["__scopeId","data-v-f0a25660"]]),Sce={class:"open-tabs-dialog"},Pce={class:"open-tabs-dialog__message"},Cce={key:0,class:"open-tabs-dialog__status"},xce=["aria-label","aria-valuemax","aria-valuenow","aria-busy"],Ece={role:"status","aria-live":"polite"},Tce={key:0},Ace={key:1,class:"open-tabs-dialog__error",role:"alert"},Lce={class:"open-tabs-dialog__actions"},$ce=st(qe({__name:"AddOpenTabsDialog",emits:["close"],setup(e,{emit:t}){const i=t,o=Mo(),{isAddingOpenTabsToWatchLater:n,openTabsWatchLaterProgress:a,openTabsWatchLaterError:r}=Fs(o),l=O(),c=O(n.value),d=H(()=>a.value?.total??0),u=H(()=>{const b=a.value;return b?b.added+b.skipped+b.failed:0}),m=H(()=>d.value>0?Math.min(100,u.value/d.value*100):0);function f(){if(!n.value){if(c.value){l.value?.close();return}c.value=!0,o.addOpenTabVideosToWatchLater()}}return(b,w)=>(g(),ue(Ma,{ref_key:"dialogRef",ref:l,title:b.$t("watch_later.add_open_tabs"),width:"440px","max-width":"calc(100vw - var(--ib-space-4))","append-to-ib-body":"",loading:s(n),"show-loading-overlay":!1,"show-footer":!1,"close-on-confirm":!1,onConfirm:f,onClose:w[2]||(w[2]=k=>i("close"))},{default:I(()=>[h("div",Sce,[h("p",Pce,R(b.$t("watch_later.add_open_tabs_confirm")),1),s(c)?(g(),E("div",Cce,[h("div",{class:"open-tabs-dialog__track",role:"progressbar","aria-label":b.$t("watch_later.add_open_tabs"),"aria-valuemin":0,"aria-valuemax":Math.max(1,s(d)),"aria-valuenow":s(d)>0?s(u):void 0,"aria-busy":s(n)},[A(wb,{percentage:s(m),height:"100%",class:"open-tabs-dialog__fill"},null,8,["percentage"])],8,xce),h("p",Ece,[s(n)&&s(d)===0?(g(),E(ye,{key:0},[He(R(b.$t("watch_later.reading_open_tabs")),1)],64)):s(d)>0?(g(),E(ye,{key:1},[He(R(b.$t("watch_later.add_open_tabs_progress",{completed:s(u),total:s(d)})),1)],64)):s(r)?D("",!0):(g(),E(ye,{key:2},[He(R(b.$t("watch_later.no_open_video_tabs")),1)],64))]),s(a)&&s(d)>0?(g(),E("p",Tce,R(b.$t("watch_later.add_open_tabs_result",{added:s(a).added,skipped:s(a).skipped,failed:s(a).failed})),1)):D("",!0),s(r)||s(a)?.message?(g(),E("p",Ace,R(s(r)||s(a)?.message),1)):D("",!0)])):D("",!0),h("div",Lce,[s(c)?(g(),ue(so,{key:1,type:"primary",disabled:s(n),onClick:w[1]||(w[1]=k=>s(l)?.close())},{default:I(()=>[He(R(b.$t(s(n)?"watch_later.adding_open_tabs":"common.operation.close")),1)]),_:1},8,["disabled"])):(g(),E(ye,{key:0},[A(so,{type:"tertiary",onClick:w[0]||(w[0]=k=>s(l)?.close())},{default:I(()=>[He(R(b.$t("common.operation.cancel")),1)]),_:1}),A(so,{type:"primary",onClick:f},{default:I(()=>[He(R(b.$t("watch_later.confirm_add_open_tabs")),1)]),_:1})],64))])])]),_:1},8,["title","loading"]))}}),[["__scopeId","data-v-fd406a7e"]]);function r_(e,t,i={}){const{bottomThreshold:o=300,topThreshold:n=100,throttleDelay:a=150}=i,r=O(!1),l=O(!1),c=O(!0),d=O(0);let u=!1,m=0,f=null;function b(){const _=e.value;if(!_)return null;const y=_.scrollTop,v=_.scrollHeight,S=_.clientHeight;return{scrollTop:y,scrollHeight:v,clientHeight:S,percentage:y/(v-S)*100}}function w(){const _=b();if(!_)return;const{scrollTop:y,scrollHeight:v,clientHeight:S,percentage:C}=_;d.value=C,c.value=y<=n,l.value=v-y-S<=o,t.onScroll?.(_),l.value&&t.onReachBottom&&t.onReachBottom(),c.value&&t.onReachTop&&t.onReachTop()}function k(){const _=Date.now();_-m<a||(m=_,r.value=!0,f&&clearTimeout(f),u||(requestAnimationFrame(()=>{w(),u=!1}),u=!0),f=setTimeout(()=>{r.value=!1,w()},150))}Ht(()=>{const _=e.value;_&&(_.addEventListener("scroll",k,{passive:!0}),w())}),ri(()=>{const _=e.value;_&&_.removeEventListener("scroll",k),f&&clearTimeout(f)});function x(){w()}return{isScrolling:r,isAtBottom:l,isAtTop:c,scrollPercentage:d,checkScroll:x}}const Mce=["items"],Rce={class:"ib-top-bar-media-frame"},Ice=["src","alt","bg"],Bce=["title"],Oce={key:0,text:"$ib-text-2",m:"t-2",flex:"~ items-center min-w-0"},s_=qe({__name:"PopMediaCard",props:{title:{},cover:{},alt:{default:""},authorName:{},authorHref:{},narrow:{type:Boolean,default:!1},stretch:{type:Boolean,default:!1},contain:{type:Boolean,default:!1},coverClass:{},copyClass:{},titleClass:{}},setup(e){return(t,i)=>{const o=Et("ALink");return g(),E("section",{flex:"~ gap-4",items:t.stretch?"stretch":"start"},[h("div",{class:_e(["ib-top-bar-media-column",[t.coverClass,{"ib-top-bar-media-column--narrow":t.narrow}]]),bg:"$ib-skeleton",pos:"relative",of:"hidden"},[hi(t.$slots,"coverTopLeft"),hi(t.$slots,"coverTopRight"),h("div",Rce,[h("img",{"w-full":"","h-full":"",src:t.cover,alt:t.alt||t.title,"object-cover":"",bg:t.contain?"contain":void 0,loading:"lazy",decoding:"async"},null,8,Ice),hi(t.$slots,"coverOverlay")]),hi(t.$slots,"coverBelow")],2),h("div",{class:_e(["ib-top-bar-media-copy",t.copyClass])},[h("h3",{title:t.title,class:_e(["ib-top-bar-media-title",t.titleClass])},R(t.title),11,Bce),hi(t.$slots,"byline",{},()=>[t.authorName?(g(),E("div",Oce,[A(o,{href:t.authorHref,type:"topBar","stop-propagation":!0,class:"ib-top-bar-media-author"},{default:I(()=>[He(R(t.authorName),1)]),_:1},8,["href"]),hi(t.$slots,"bylineExtra")])):D("",!0)]),hi(t.$slots,"meta")],2)],8,Mce)}}}),Dce={h:"[calc(100vh-100px)]","max-h-500px":"",overflow:"hidden",bg:"$ib-elevated",w:"450px",pos:"relative",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"favorites-pop ib-popover",flex:"~ col"},Fce={flex:"~","items-center":"","justify-between":"",p:"x-6 y-5",w:"full"},Vce={flex:"~ gap-4"},Nce={text:"sm"},Uce={text:"sm"},zce={flex:"~","flex-1":"","min-h-0":""},Hce={w:"140px","h-full":"",overflow:"y-auto",flex:"shrink-0",p:"2"},Wce={grid:"~ cols-1"},qce=["onClick"],jce=["data-category-id","title"],Kce=["aria-busy"],Gce={pos:"absolute bottom-0 right-0",bg:"black opacity-60",m:"1",p:"x-2 y-1",text:"white xs","rounded-full":""},Yce={key:2,role:"status",flex:"~ col items-center gap-2",p:"y-4"},Zce=st(qe({__name:"FavoritesPop",setup(e,{expose:t}){const i=ci([]),o=ci([]),n=O(0),a=O(),r=O(0),l=O(),c=O(),d=O(!1),u=H(()=>d.value||l.value!==n.value),m=O(!1),f=O(!1),b=O(),w=Mo(),{favoriteStateVersion:k}=Fs(w),x=new Map,_=ci({});let y=0,v=0,S;const C=H(()=>`//space.bilibili.com/${Ci()}/favlist?fid=${n.value}&ftype=create`),P=H(()=>zo(`https://www.bilibili.com/list/ml${n.value}`));Ee(n,(V,z)=>{V!==z&&(b.value&&vm(b.value),r.value=0,f.value=!1,V&&M(!0,!0))}),Ee(k,()=>{q()}),Ht(()=>{S=new ResizeObserver(V=>{for(const z of V){const Z=z.target,ae=Number(Z.dataset.categoryId);T(ae,Z)}}),x.forEach(V=>S?.observe(V)),L()}),ri(()=>S?.disconnect());function T(V,z){const Z=z.querySelector(".favorite-category-label__text");if(!Z)return;const ae=Math.ceil(Z.scrollWidth-z.clientWidth);if(ae<=1){delete _[V];return}const de=Math.min(12,Math.max(4,ae/24+3));_[V]={"--favorite-category-marquee-distance":`-${ae}px`,"--favorite-category-marquee-duration":`${de}s`}}function F(V,z){const Z=x.get(z);if(Z&&Z!==V&&S?.unobserve(Z),!(V instanceof HTMLElement)){x.delete(z),delete _[z];return}x.set(z,V),S?.observe(V)}function B(){m.value||c.value||u.value||f.value||o.length===0||n.value&&M()}r_(b,{onReachBottom:B},{bottomThreshold:400,throttleDelay:100});async function L(){await q()}async function q(){const V=++y;if(await K(V),V!==y)return;const z=i.find(Z=>Z.id===n.value)||i[0];if(!z){n.value=0,a.value=void 0,o.length=0,l.value=void 0,c.value=void 0,r.value=0,v++,m.value=!1,d.value=!1;return}n.value===z.id?(a.value=z.title,$()):N(z)}async function K(V){await it.favorite.getFavoriteCategories({up_mid:Ci()}).then(z=>{V!==void 0&&V!==y||z.code===0&&(i.length=0,i.push(...z.data.list))})}async function M(V=!1,z=!1){if(!n.value||m.value&&!V||!z&&l.value!==n.value)return;const Z=++v,ae=n.value,de=z?1:r.value+1;m.value=!0,d.value=z,c.value=void 0;try{const ie=await it.favorite.getFavoriteResources({media_id:ae,pn:de,keyword:""});if(Z!==v||ae!==n.value)return;const{code:ee,data:Y}=ie;if(ee!==0)throw new Error(`加载收藏夹失败（code: ${ee}）`);Y&&"has_more"in Y&&!Y.has_more?f.value=!0:f.value=!1;const X=Y&&"medias"in Y&&Array.isArray(Y.medias)?Y.medias.filter(te=>te!=null):[];z?(o.splice(0,o.length,...X),l.value=ae):X.length>0&&o.push(...X),r.value=de,X.length===0&&(f.value=!0)}catch(ie){if(Z!==v||ae!==n.value)return;c.value=de,l.value!==ae&&(o.length=0,l.value=void 0),console.error("Failed to load favorite resources:",ie)}finally{Z===v&&(m.value=!1,d.value=!1)}}function $(){M(!0,!0)}function G(){M(!1,c.value===1)}function N(V){n.value=V.id,a.value=V.title}function W(V){return V.link.includes("bilibili://music")}return t({refreshFavoriteData:q,refreshFavoriteResources:$}),(V,z)=>{const Z=Et("ALink"),ae=Et("Button");return g(),E("div",Dce,[h("header",Fce,[h("h3",{cursor:"pointer","font-600":"",onClick:z[0]||(z[0]=de=>s(vm)(s(b)))},R(s(a)),1),h("div",Vce,[A(Z,{href:s(P),type:"topBar",class:"ib-top-bar-pop-action",flex:"~",items:"center"},{default:I(()=>[h("span",Nce,R(V.$t("common.play_all")),1)]),_:1},8,["href"]),A(Z,{href:s(C),type:"topBar",class:"ib-top-bar-pop-action",flex:"~",items:"center"},{default:I(()=>[h("span",Uce,R(V.$t("common.view_all")),1)]),_:1},8,["href"])])]),h("main",zce,[h("aside",Hce,[h("ul",Wce,[(g(!0),E(ye,null,Ze(s(i),de=>(g(),E("li",{key:de.id,class:_e(s(n)===de.id?"activated-category":""),p:"y-2 x-4",m:"b-1 last:b-0",rounded:"$ib-menu-item-radius",cursor:"pointer","hover:bg":"$ib-fill-2",transition:"background-color duration-200, color duration-200, opacity duration-200",onClick:ie=>N(de)},[h("span",{ref_for:!0,ref:ie=>F(ie,de.id),class:"favorite-category-label","data-category-id":de.id,title:de.title},[h("span",{class:_e(["favorite-category-label__text",{"is-marquee":s(n)===de.id&&!!s(_)[de.id]}]),style:dt(s(_)[de.id])},R(de.title),7)],8,jce)],10,qce))),128))])]),h("div",{ref_key:"favoriteVideosWrap",ref:b,"aria-busy":s(m),flex:"~ col gap-2 1",overflow:"y-auto",p:"r-3",pos:"relative","h-full":""},[s(m)&&(s(o).length===0||s(d))?(g(),ue(Ns,{key:0,pos:"absolute top-0 left-0",bg:s(o).length===0?"$ib-content":void 0,z:"1",w:"full",h:"full",flex:"~",items:"center",rounded:"$ib-panel-radius"},null,8,["bg"])):D("",!0),!s(m)&&!s(c)&&s(o).length===0?(g(),ue(ha,{key:1,w:"full",h:"full"})):D("",!0),A(bc,{name:"list",tag:"div",flex:"~ col gap-2",inert:s(u)||void 0,"aria-hidden":s(l)!==s(n)||void 0,class:_e({"favorites-resources-replacing":s(d)})},{default:I(()=>[(g(!0),E(ye,null,Ze(s(o),de=>(g(),ue(Z,{key:de.id,href:W(de)?`https://www.bilibili.com/audio/au${de.id}`:s(zo)(`//www.bilibili.com/video/${de.bvid}`),type:"topBar",block:"","hover:bg":"$ib-fill-2",m:"last:b-4",p:"2",class:"group ib-content-card",transition:"colors","duration-200":""},{default:I(()=>[A(s_,{title:de.title,cover:`${s(Mn)(de.cover)}@256w_144h_1c`,"author-name":de.upper.name,"author-href":`https://space.bilibili.com/${de.upper.mid}`,narrow:"","cover-class":"ib-cover-action-host"},{coverTopRight:I(()=>[A(jm,{target:de.type===2?{aid:de.id,bvid:de.bvid}:void 0,size:"sm","tooltip-placement":"left"},null,8,["target"])]),coverOverlay:I(()=>[h("div",Gce,R(s(oa)(de.duration)),1)]),_:2},1032,["title","cover","author-name","author-href"])]),_:2},1032,["href"]))),128))]),_:1},8,["inert","aria-hidden","class"]),!s(m)&&s(c)?(g(),E("div",Yce,[h("span",null,R(V.$t("common.load_failed")),1),A(ae,{type:"secondary",size:"small",onClick:G},{default:I(()=>[He(R(V.$t("common.operation.refresh")),1)]),_:1})])):D("",!0),A(Jt,{name:"fade"},{default:I(()=>[s(m)&&s(o).length!==0&&!s(d)?(g(),ue(Ns,{key:0,m:"b-4"})):D("",!0)]),_:1})],8,Kce)])])}}}),[["__scopeId","data-v-ab7331d4"]]);var Zo=(e=>(e.ARCHIVE="archive",e.PGC="pgc",e.LIVE="live",e.ARTICLE="article",e.ARTICLE_LIST="article-list",e))(Zo||{});function l_(e){const{history:t}=e;if(t.business===Zo.ARCHIVE){const i=zo(`https://www.bilibili.com/video/${t.bvid}`);return Number.isInteger(t.page)&&t.page>0?`${i}?p=${t.page}`:i}return e.uri?e.uri:t.business===Zo.LIVE?`https://live.bilibili.com/${t.oid}`:t.business===Zo.ARTICLE||t.business===Zo.ARTICLE_LIST?`https://www.bilibili.com/read/cv${t.cid===0?t.oid:t.cid}`:""}const Xce=["aria-label"],Qce=["aria-label"],c_=st(qe({__name:"PopCoverIconButton",props:{ariaLabel:{},tooltip:{},tooltipPlacement:{default:"top"},hoverColor:{default:"theme"}},emits:["click"],setup(e){return(t,i)=>{const o=Et("Tooltip");return t.tooltip?(g(),ue(o,{key:0,content:t.tooltip,placement:t.tooltipPlacement,floating:""},{default:I(()=>[h("button",{type:"button",class:_e(["pop-cover-icon-btn",`pop-cover-icon-btn--${t.hoverColor}`]),"w-24px":"","h-24px":"",bg:"black opacity-60",grid:"~ place-items-center",text:"white xs",border:"rounded-full","aria-label":t.ariaLabel,onClick:i[0]||(i[0]=ht(n=>t.$emit("click"),["stop","prevent"]))},[hi(t.$slots,"default",{},void 0,!0)],10,Xce)]),_:3},8,["content","placement"])):(g(),E("button",{key:1,type:"button",class:_e(["pop-cover-icon-btn",`pop-cover-icon-btn--${t.hoverColor}`]),"w-24px":"","h-24px":"",bg:"black opacity-60",grid:"~ place-items-center",text:"white xs",border:"rounded-full","aria-label":t.ariaLabel,onClick:i[1]||(i[1]=ht(n=>t.$emit("click"),["stop","prevent"]))},[hi(t.$slots,"default",{},void 0,!0)],10,Qce))}}}),[["__scopeId","data-v-8f8d798a"]]),Jce={h:"[calc(100vh-100px)]","max-h-500px":"","important-overflow-y-overlay":"",bg:"$ib-elevated",w:"380px",pos:"relative",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"history-pop ib-popover","data-key":"history",flex:"~ col"},ede={flex:"~ items-center justify-between",p:"x-6 y-5",pos:"sticky top-0 left-0",w:"full",z:"2"},tde={flex:"~"},ide=["onClick"],ode={text:"sm"},nde={class:"group-hover:opacity-100 opacity-0",pos:"absolute top-0 right-0 z-1",m:"1","duration-300":""},ade={key:0,pos:"absolute bottom-0 right-0",bg:"black opacity-60",m:"1",p:"x-2 y-1",text:"white xs",border:"rounded-full"},rde={key:1,pos:"absolute top-0 left-0",bg:"$ib-theme-color",text:"xs white",p:"x-2 y-1",m:"1","rounded-full":"",font:"semibold"},sde={key:2,pos:"absolute top-0 left-0",bg:"black opacity-60",text:"xs white",p:"x-2 y-1",m:"1",rounded:"full"},lde={key:0,text:"$ib-theme-color",flex:"","items-center":"","gap-1":"",m:"l-2"},cde={class:"ib-top-bar-media-meta",text:"$ib-text-2"},dde={key:3,flex:"~ items-center justify-center gap-2",m:"b-4",text:"$ib-text-2 sm"},ude=st(qe({__name:"HistoryPop",setup(e,{expose:t}){const{t:i}=At(),o=ci([]),n=H(()=>[{id:0,name:i("topbar.moments_dropdown.tabs.videos"),isSelected:!0},{id:1,name:i("topbar.moments_dropdown.tabs.live"),isSelected:!1},{id:2,name:i("topbar.moments_dropdown.tabs.articles"),isSelected:!1}]),a=O(0),r=O(!1),l=O(!1),c=O(!1),d=O(1),u=O();Ee(a,(y,v)=>{y!==v&&(o.length=0,u.value&&vm(u.value),y===0?w(Zo.ARCHIVE):y===1?(d.value=1,w(Zo.LIVE)):y===2&&w(Zo.ARTICLE))},{immediate:!0});function m(){if(r.value||l.value||o.length===0)return;const y=o[o.length-1]?.view_at;y&&(a.value===0?w(Zo.ARCHIVE,y):a.value===1?w(Zo.LIVE,y):a.value===2&&w(Zo.ARTICLE,y))}function f(){l.value=!1;const y=o[o.length-1]?.view_at??0;a.value===0?w(Zo.ARCHIVE,y):a.value===1?w(Zo.LIVE,y):a.value===2&&w(Zo.ARTICLE,y)}r_(u,{onReachBottom:m},{bottomThreshold:400,throttleDelay:100});function b(y){r.value||(l.value=!1,a.value=y,n.value.forEach(v=>{v.isSelected=v.id===y}))}async function w(y,v=0){if(!r.value&&!l.value){r.value=!0,c.value=!1;try{const S=await it.history.getHistoryList({type:y,view_at:v});if(S.code===0){if(!S.data?.list||S.data.list.length===0){l.value=!0;return}Array.isArray(S.data.list)&&S.data.list.length>0&&o.push(...S.data.list)}else console.error("Failed to load history list:",S),c.value=!0,l.value=!1}catch(S){console.error("Failed to load history list:",S),c.value=!0,l.value=!1}finally{r.value=!1}}}function k(y){return a.value===2?`${Array.isArray(y.covers)?y.covers[0]:""}@320w_180h_1c`:`${Mn(y.cover)}@320w_180h_1c`}function x(y,v){it.history.deleteHistoryItem({kid:`${v.history.business}_${v.history.oid}`,csrf:xi()}).then(S=>{S.code===0&&o.splice(y,1)})}function _(){o.length=0,l.value=!1,u.value&&vm(u.value),a.value===0?w(Zo.ARCHIVE):a.value===1?(d.value=1,w(Zo.LIVE)):a.value===2&&w(Zo.ARTICLE)}return t({initData:_}),(y,v)=>{const S=Et("ALink"),C=Et("Button");return g(),E("div",Jce,[h("header",ede,[h("div",tde,[(g(!0),E(ye,null,Ze(s(n),P=>(g(),E("div",{key:P.id,m:"r-4",transition:"background-color duration-200, color duration-200, opacity duration-200",class:_e(["tab",P.isSelected?"tab-selected":""]),cursor:"pointer",onClick:T=>b(P.id)},R(P.name),11,ide))),128))]),A(S,{href:"https://www.bilibili.com/history",type:"topBar",class:"ib-top-bar-pop-action",flex:"~ items-center"},{default:I(()=>[h("span",ode,R(y.$t("common.view_all")),1)]),_:1})]),h("main",{ref_key:"historysWrap",ref:u,"overflow-y-auto":"",flex:"~ col gap-2",p:"x-3","flex-1":"","min-h-0":"",pos:"relative"},[s(r)&&s(o).length===0?(g(),ue(Ns,{key:0,h:"full",flex:"~ items-center"})):D("",!0),!s(r)&&!s(c)&&s(o).length===0?(g(),ue(ha,{key:1,pos:"absolute top-0 left-0",z:"0",w:"full",h:"full",flex:"~ items-center"})):D("",!0),!s(r)&&s(c)&&s(o).length===0?(g(),ue(ha,{key:2,description:y.$t("common.load_failed"),pos:"absolute top-0 left-0",z:"0",w:"full",h:"full",flex:"~ col items-center justify-center"},{default:I(()=>[A(C,{type:"secondary",size:"small",onClick:f},{default:I(()=>[He(R(y.$t("common.operation.refresh")),1)]),_:1})]),_:1},8,["description"])):D("",!0),A(bc,{name:"removable-list",tag:"div",class:"removable-list-group",flex:"~ col gap-2"},{default:I(()=>[(g(!0),E(ye,null,Ze(s(o),(P,T)=>(g(),ue(S,{key:P.kid,href:s(l_)(P),type:"topBar",block:"",class:"group ib-content-card",m:"last:b-4",p:"2","hover:bg":"$ib-fill-2","duration-300":""},{default:I(()=>[A(s_,{title:P.title,cover:k(P),contain:s(a)===2,"author-name":P.author_name,"author-href":`https://space.bilibili.com/${P.author_mid}`},Sr({coverTopRight:I(()=>[h("div",nde,[A(c_,{"hover-color":"error","aria-label":y.$t("common.operation.delete"),onClick:F=>x(T,P)},{default:I(()=>[...v[0]||(v[0]=[h("i",{"i-mingcute:close-line":""},null,-1)])]),_:2},1032,["aria-label","onClick"])])]),coverOverlay:I(()=>[s(a)===0?(g(),E("div",ade,R(`${P.progress===-1?s(oa)(P.duration):s(oa)(P.progress)} /
                ${s(oa)(P.duration)}`),1)):s(a)===1&&P.live_status===1?(g(),E("div",rde,[...v[1]||(v[1]=[He(" LIVE ",-1),h("i",{"i-svg-spinners:pulse-3":"","align-middle":"","mt--0.2em":""},null,-1)])])):s(a)===1?(g(),E("div",sde," OFFLINE ")):D("",!0)]),bylineExtra:I(()=>[P.live_status===1?(g(),E("span",lde,[...v[2]||(v[2]=[He(" LIVE ",-1),h("i",{"i-svg-spinners:pulse-3":"","align-middle":"","mt--0.2em":""},null,-1)])])):D("",!0)]),meta:I(()=>[h("p",cde,R(s(F0)(P.view_at*1e3,"YYYY-MM-DD HH:mm:ss").value),1)]),_:2},[s(a)===0?{name:"coverBelow",fn:I(()=>[A(wb,{percentage:P.progress/P.duration*100},null,8,["percentage"])]),key:"0"}:void 0]),1032,["title","cover","contain","author-name","author-href"])]),_:2},1032,["href"]))),128))]),_:1}),!s(r)&&s(c)&&s(o).length>0?(g(),E("div",dde,[h("span",null,R(y.$t("common.load_failed")),1),A(C,{type:"tertiary",size:"small",onClick:f},{default:I(()=>[He(R(y.$t("common.operation.refresh")),1)]),_:1})])):D("",!0),A(Jt,{name:"fade"},{default:I(()=>[s(r)&&s(o).length!==0?(g(),ue(Ns,{key:0,m:"b-4"})):D("",!0)]),_:1})],512)])}}}),[["__scopeId","data-v-f640efff"]]),mde={h:"[calc(100vh-100px)]","max-h-500px":"","important-overflow-y-overlay":"",bg:"$ib-elevated",w:"380px",pos:"relative",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"moments-pop ib-popover","data-key":"moments",flex:"~ col"},pde={flex:"~ items-center justify-between",p:"x-6 y-5",pos:"sticky top-0 left-0",w:"full",z:"2"},fde={flex:"~"},bde=["onClick"],gde={flex:"~ items-center gap-3"},hde={text:"sm"},vde={text:"sm"},_de={key:0,class:"moments-pop__last-seen"},yde={key:0,rounded:"full",w:"8px",h:"8px",m:"-2",bg:"$ib-theme-color",pos:"absolute -top-12px -left-12px",style:{"box-shadow":"0 0 4px var(--ib-theme-color)"}},wde={class:"moments-pop__byline",flex:"~ items-center gap-1","min-w-0":""},kde=["src"],Sde={class:"ib-top-bar-media-author--compact moments-pop__author","min-w-0":"","flex-1":""},Pde={key:0,text:"$ib-text-2"},Cde={class:"ib-top-bar-media-meta","shrink-0":"","whitespace-nowrap":""},xde={key:0,text:"$ib-text-2"},Ede={key:1,text:"$ib-theme-color",font:"semibold",flex:"~ items-center"},Tde=8,Ade=st(qe({__name:"MomentsPop",setup(e,{expose:t}){const i=Mo(),{t:o}=At(),n=H(()=>[{type:"video",name:p.value.filterArticlesInMoments?o("topbar.moments_dropdown.tabs.videos"):o("topbar.moments_dropdown.tabs.all")},{type:"live",name:o("topbar.moments_dropdown.tabs.live")}]),a=O(n.value[0]),r=O();Ee(()=>a.value.type,(x,_)=>{x!==_&&(r.value&&vm(r.value),u())});function l(){i.isLoadingMoments||i.moments.length===0||b()}function c(){i.isLoadingMoments||i.moments.length===0||w()}r_(r,{onReachBottom:l,onReachTop:c},{bottomThreshold:400,topThreshold:200,throttleDelay:100});function d(x){i.isLoadingMoments||x.type===a.value.type||(a.value=x)}async function u(){Ud(),await f(x=>i.initMomentsData(x))}async function m(){i.isLoadingMoments||await f(x=>i.jumpToLastSeenMoment(x))}async function f(x){r.value&&(r.value.scrollTop=0);const _=a.value.type;await x(_),_===a.value.type&&i.hasNewerMoments&&await w()}function b(){i.getMomentsData(a.value.type)}async function w(){const x=r.value;if(!x||!i.hasNewerMoments||i.isLoadingNewerMoments)return;const _=a.value.type,y=x.scrollHeight;await i.getNewerTopBarMoments(_),_===a.value.type&&(await Pt(),x.scrollTop+=x.scrollHeight-y)}function k(x){return x.itemType===Tde}return t({initData:u}),(x,_)=>{const y=Et("ALink");return g(),E("div",mde,[h("header",pde,[h("div",fde,[(g(!0),E(ye,null,Ze(s(n),v=>(g(),E("div",{key:v.type,m:"r-4",transition:"background-color duration-200, color duration-200, opacity duration-200",class:_e(["tab",v.type===s(a).type?"tab-selected":""]),cursor:"pointer",onClick:S=>d(v)},R(v.name),11,bde))),128))]),h("div",gde,[s(a).type==="video"&&s(i).canJumpToLastSeenMoment?(g(),E("button",{key:0,type:"button",class:"ib-top-bar-pop-action",flex:"~ items-center gap-1",onClick:m},[_[0]||(_[0]=h("span",{"i-tabler-arrow-down":""},null,-1)),h("span",hde,R(x.$t("topbar.moments_dropdown.jump_to_last_seen")),1)])):D("",!0),A(y,{href:"https://t.bilibili.com/",type:"topBar",class:"ib-top-bar-pop-action",flex:"~ items-center"},{default:I(()=>[h("span",vde,R(x.$t("common.view_all")),1)]),_:1})])]),h("main",{ref_key:"momentsWrap",ref:r,class:"moments-pop__list","overflow-x-hidden":"","overflow-y-auto":"",p:"x-3",flex:"~ col gap-2","flex-1":"","min-h-0":""},[s(i).isLoadingMoments&&s(i).moments.length===0?(g(),ue(Ns,{key:0,h:"full",flex:"~",items:"center"})):!s(i).isLoadingMoments&&s(i).moments.length===0?(g(),ue(ha,{key:1,pos:"absolute top-0 left-0",z:"0",w:"full",h:"full",flex:"~ items-center"})):D("",!0),A(bc,{name:"list","move-class":"moments-pop__item-no-move"},{default:I(()=>[(g(!0),E(ye,null,Ze(s(i).moments,(v,S)=>(g(),E(ye,{key:v.id_str},[s(a).type==="video"&&s(i).isLastSeenMoment(S)?(g(),E("div",_de,R(x.$t("topbar.moments_dropdown.last_seen")),1)):D("",!0),A(y,{href:v.link,type:"topBar",block:"",class:"group ib-content-card",m:"last:b-4",p:"2","hover:bg":"$ib-fill-2","duration-300":"",pos:"relative"},{default:I(()=>[s(i).isNewMoment(S)&&s(a).type==="video"?(g(),E("div",yde)):D("",!0),A(s_,{title:v.title,cover:`${v.cover}@240w_135h_1c`,stretch:"",narrow:"","cover-class":"ib-cover-action-host","copy-class":"moments-pop__copy","title-class":"moments-pop__title"},{byline:I(()=>[h("div",wde,[A(y,{href:v.authorJumpUrl,type:"topBar","stop-propagation":!0,rounded:"1/2",w:"24px",h:"24px",bg:"$ib-skeleton",flex:"~ items-center justify-center","shrink-0":""},{default:I(()=>[h("img",{src:`${v.authorFace}@48w_48h_1c`,rounded:"1/2",w:"20px",h:"20px"},null,8,kde)]),_:2},1032,["href"]),h("div",Sde,[v.isCollaborative&&v.authors?(g(!0),E(ye,{key:0},Ze(v.authors,(C,P)=>(g(),E(ye,{key:C.jump_url},[A(y,{href:C.jump_url,type:"topBar","stop-propagation":!0,class:"ib-top-bar-media-author"},{default:I(()=>[He(R(C.name),1)]),_:2},1032,["href"]),Number(P)<v.authors.length-1?(g(),E("span",Pde,"/")):D("",!0)],64))),128)):(g(),ue(y,{key:1,href:v.authorJumpUrl,type:"topBar","stop-propagation":!0,class:"ib-top-bar-media-author"},{default:I(()=>[He(R(v.author),1)]),_:2},1032,["href"]))]),h("div",Cde,[s(a).type!=="live"?(g(),E("span",xde,R(v.pubTime),1)):(g(),E("span",Ede,[_[1]||(_[1]=h("span",{"i-fluent:live-24-filled":"",m:"r-1"},null,-1)),He(" "+R(x.$t("topbar.moments_dropdown.live_status")),1)]))])])]),coverTopRight:I(()=>[A(jm,{target:k(v)?{aid:v.rid}:void 0,size:"sm","tooltip-placement":"left"},null,8,["target"])]),_:2},1032,["title","cover"])]),_:2},1032,["href"])],64))),128))]),_:1}),A(Jt,{name:"fade"},{default:I(()=>[s(i).isLoadingMoments&&s(i).moments.length!==0?(g(),ue(Ns,{key:0,m:"b-4"})):D("",!0)]),_:1})],512)])}}}),[["__scopeId","data-v-2d73c30f"]]),Lde={"max-h-264px":"","important-overflow-y-auto":"",w:"180px",bg:"$ib-elevated",flex:"~ col",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"more-pop ib-popover ib-popover-inset","data-key":"more"},$de={class:"flex-1"},Mde=qe({__name:"MorePop",emits:["ibPageClick"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=H(()=>[{name:o("topbar.notifications"),url:"//message.bilibili.com",icon:"i-mingcute:notification-line"},{name:o("topbar.moments"),url:"//t.bilibili.com/",icon:"i-tabler:windmill",ibKey:"moments"},{name:o("topbar.favorites"),url:`//space.bilibili.com/${Ci()??""}/favlist`,icon:"i-mingcute:star-line",ibKey:"favorites"},{name:o("topbar.history"),url:"//www.bilibili.com/history",icon:"i-mingcute:time-line",ibKey:"history"},{name:o("topbar.watch_later"),url:"//www.bilibili.com/watchlater/#/list",icon:"i-mingcute:carplay-line",ibKey:"watchLater"},{name:o("topbar.creative_center"),url:"//member.bilibili.com/platform/home",icon:"i-mingcute:bulb-line"}]);return(a,r)=>{const l=Et("ALink");return g(),E("div",Lde,[(g(!0),E(ye,null,Ze(s(n),c=>(g(),ue(l,{key:c.name,href:c.url,type:"topBar","custom-click-event":!!c.ibKey&&!s(p).touchScreenOptimization&&s(p).openTopBarItemsInIb&&!s(p).useOriginalBilibiliHomepage,pos:"relative",p:"x-5 y-2","hover:bg":"$ib-fill-2",rounded:"$ib-menu-item-radius",transition:"colors",duration:"200",m:"b-1 last:b-0",flex:"~ items-center gap-3",onClick:d=>c.ibKey&&i("ibPageClick",d,c.ibKey)},{default:I(()=>[h("i",{class:_e(c.icon)},null,2),h("span",$de,R(c.name),1)]),_:2},1032,["href","custom-click-event","onClick"]))),128))])}}}),Rde={bg:"$ib-elevated",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",flex:"~ col",class:"notifications-pop ib-popover ib-popover-inset","data-key":"notifications"},Ide={flex:"~ items-center gap-2"},Bde={flex:"1 shrink-0","text-nowrap":""},Ode={key:0,class:"notification-badge",bg:"$ib-theme-color",rounded:"$ib-badge-radius",text:"white xs leading-none center",grid:"~ place-items-center","px-1":"",h:"16px"},Dde=st(qe({__name:"NotificationsPop",props:{unReadMessage:{},unReadDm:{}},emits:["itemClick"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=H(()=>kT(i.unReadMessage,i.unReadDm)),r=H(()=>[{name:n("topbar.noti_dropdown.replys"),url:"https://message.bilibili.com/#/reply",unreadCount:a.value.reply,icon:"i-solar:reply-2-bold-duotone"},{name:n("topbar.noti_dropdown.mentions"),url:"https://message.bilibili.com/#/at",unreadCount:a.value.at,icon:"i-solar:mention-circle-bold-duotone"},{name:n("topbar.noti_dropdown.likes"),url:"https://message.bilibili.com/#/love",unreadCount:a.value.like,icon:"i-solar:like-bold-duotone"},{name:n("topbar.noti_dropdown.messages"),url:"https://message.bilibili.com/#/system",unreadCount:a.value.sys_msg,icon:"i-solar:chat-line-bold-duotone"},{name:n("topbar.noti_dropdown.chats"),url:"https://message.bilibili.com/#/whisper",unreadCount:a.value.follow_unread+a.value.unfollow_unread,icon:"i-solar:chat-round-bold-duotone"}]);function l(c,d){o("itemClick",d)}return(c,d)=>{const u=Et("ALink");return g(),E("div",Rde,[(g(!0),E(ye,null,Ze(s(r),m=>(g(),ue(u,{key:m.name,href:m.url,type:"topBar",pos:"relative",flex:"~ items-center justify-between",p:"l-5 r-8 y-2","hover:bg":"$ib-fill-2",rounded:"$ib-menu-item-radius",transition:"colors",duration:"200",m:"b-1 last:b-0","custom-click-event":s(p).openNotificationsPageAsDrawer,onClick:f=>l(f,m)},{default:I(()=>[h("div",Ide,[h("i",{class:_e(m.icon),text:"$ib-text-2"},null,2),h("span",Bde,R(m.name),1)]),A(Jt,{name:"notification-badge"},{default:I(()=>[m.unreadCount>0?(g(),E("div",Ode,R(m.unreadCount>99?"99+":m.unreadCount),1)):D("",!0)]),_:2},1024)]),_:2},1032,["href","custom-click-event","onClick"]))),128))])}}}),[["__scopeId","data-v-0298429b"]]),Fde={bg:"$ib-elevated","min-w":"120px",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",flex:"~ col",class:"upload-pop ib-popover ib-popover-inset","data-key":"upload"},Vde=["href"],Nde={"text-nowrap":""},Ude={__name:"UploadPop",setup(e){const{t}=At(),i=H(()=>[{name:t("topbar.upload_dropdown.article"),url:"https://member.bilibili.com/platform/upload/text/apply",icon:"i-solar:document-add-bold-duotone"},{name:t("topbar.upload_dropdown.music"),url:"https://member.bilibili.com/platform/upload/audio/frame",icon:"i-solar:music-notes-bold-duotone"},{name:t("topbar.upload_dropdown.sticker"),url:"https://member.bilibili.com/platform/upload/sticker",icon:"i-solar:sticker-smile-square-bold-duotone"},{name:t("topbar.upload_dropdown.video"),url:"https://member.bilibili.com/platform/upload/video/frame",icon:"i-solar:video-frame-bold-duotone"},{name:t("topbar.upload_dropdown.manager"),url:"https://member.bilibili.com/platform/upload-manager/article",icon:"i-solar:video-library-bold-duotone"}]);return(o,n)=>(g(),E("div",Fde,[(g(!0),E(ye,null,Ze(s(i),a=>(g(),E("a",{key:a.url,class:"upload-item",href:a.url,target:"_blank",flex:"~ items-center gap-3",p:"l-5 r-8 y-2","hover:bg":"$ib-fill-2",rounded:"$ib-menu-item-radius",transition:"colors",duration:"200",m:"b-1 last:b-0"},[h("i",{class:_e(a.icon),text:"$ib-text-2"},null,2),h("div",Nde,R(a.name),1)],8,Vde))),128))]))}},Zb=`
<svg class="icon lv0" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M146.285714 170.349714h1609.142857V877.714286H146.285714z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1763.766857 73.142857c24.868571 0 44.544 18.285714 43.593143 49.444572v747.52a48.859429 48.859429 0 0 1-49.737143 49.298285H122.88a48.859429 48.859429 0 0 1-49.737143-49.371428V208.969143c0-24.649143 18.651429-49.371429 49.737143-49.371429H1148.342857v-37.010285c0-24.722286 18.651429-49.444571 49.737143-49.444572h565.613714zM265.801143 264.630857h-49.737143c-18.578286 0-37.302857 18.578286-37.302857 37.010286v488.082286c0 18.578286 18.724571 37.010286 37.302857 37.010285h298.422857c18.651429 0 37.302857-18.432 37.302857-37.010285v-49.371429c0-18.651429-18.651429-37.156571-37.302857-37.156571h-211.382857v-401.554286c0-18.432-18.651429-37.010286-37.302857-37.010286z m447.634286 0h-49.737143c-18.651429 0-37.302857 18.578286-37.302857 37.010286v302.811428c-0.365714 12.653714 0 30.427429 6.217142 36.937143l174.08 172.982857c6.875429 6.875429 19.529143 9.947429 29.403429 11.264l10.020571 0.950858h8.045715l10.020571-0.950858c9.874286-1.316571 22.601143-4.388571 29.476572-11.264l174.08-172.982857c6.144-6.070857 18.578286-18.432 18.578285-30.866285V307.931429c0-18.505143-18.651429-37.083429-37.302857-37.083429h-49.590857c-18.724571 0-37.376 18.578286-37.376 37.083429V585.874286l-105.691429 104.96-105.618285-104.96V301.641143c0-18.432-18.651429-37.010286-37.302857-37.010286zM1658.148571 178.102857h-354.304a49.005714 49.005714 0 0 0-49.737142 49.444572v543.670857c0 24.649143 18.651429 49.371429 49.737142 49.371428h354.304c24.868571 0 49.737143-18.505143 49.737143-49.371428V227.474286a48.932571 48.932571 0 0 0-49.737143-49.444572zM1552.457143 295.497143c16.603429 0 33.206857 14.628571 36.717714 30.866286l0.658286 6.144v333.677714c0 16.457143-14.774857 32.914286-31.158857 36.352l-6.217143 0.658286h-142.921143c-16.603429 0-33.133714-14.628571-36.571429-30.866286l-0.731428-6.144V332.580571c0-16.457143 14.701714-32.914286 31.085714-36.352l6.217143-0.658285h142.921143z"
          fill="#C0C0C0"></path>
</svg>
`,uk=`
<svg class="icon lv1" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M146.285714 169.984h1609.142857v707.364571H146.285714z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1779.565714 73.142857c24.795429 0 49.590857 24.722286 43.446857 49.444572v747.446857a48.859429 48.859429 0 0 1-49.664 49.371428H144.603429a48.786286 48.786286 0 0 1-49.517715-49.371428V209.042286c0-24.722286 18.505143-49.444571 49.517715-49.444572h1021.805714v-37.010285c0-24.722286 18.651429-49.444571 49.590857-49.444572h563.638857z m-272.530285 117.467429h-123.830858c-18.505143 0-37.083429 18.505143-37.083428 37.010285v49.444572c0 18.505143 18.578286 37.083429 37.083428 37.083428h37.229715v389.12h-49.590857c-18.651429 0-37.156571 18.505143-37.156572 37.083429v49.371429c0 18.578286 18.505143 37.083429 37.156572 37.083428h223.378285c18.578286 0 38.326857-18.505143 38.326857-37.083428v-49.152c0-18.578286-19.748571-37.522286-38.326857-37.522286h-49.956571v-475.428572c0-18.505143-18.651429-37.010286-37.229714-37.010285zM732.964571 264.630857h-49.517714c-18.578286 0-37.156571 18.578286-37.156571 37.083429v308.443428c0.146286 12.214857 0.950857 27.940571 6.217143 31.305143l173.348571 172.909714c12.434286 12.434286 43.446857 12.434286 43.446857 12.434286h1.024c5.632-0.219429 31.305143-1.462857 42.276572-12.434286l173.421714-172.909714c1.389714-1.462857 3.072-2.852571 4.900571-4.388571 6.217143-5.339429 13.604571-11.702857 13.604572-20.260572V307.858286c0-18.505143-18.505143-37.010286-37.083429-37.010286h-49.517714c-18.651429 0-37.302857 18.505143-37.302857 37.010286v277.942857L875.52 690.907429 770.194286 585.874286V301.714286c0-18.505143-18.505143-37.083429-37.156572-37.083429z m-445.878857 0h-49.590857c-18.505143 0-37.083429 18.578286-37.083428 37.083429v488.009143c0 18.505143 18.578286 37.010286 37.083428 37.010285h297.325714c18.505143 0 37.156571-18.505143 37.156572-37.010285v-49.444572c0-18.578286-18.578286-37.083429-37.156572-37.083428H324.242286v-401.554286c0-18.432-18.578286-37.010286-37.156572-37.010286z"
          fill="#C0C0C0"></path>
</svg>
`,mk=`
<svg class="icon lv2" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M146.285714 171.739429h1609.142857v707.364571H146.285714z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1779.565714 73.142857c24.795429 0 49.590857 24.722286 43.446857 49.444572v747.52a48.786286 48.786286 0 0 1-49.590857 49.298285H144.603429a48.713143 48.713143 0 0 1-49.590858-49.371428V208.969143c0-24.649143 18.578286-49.371429 49.590858-49.371429h1021.805714v-37.010285c0-24.722286 18.578286-49.444571 49.517714-49.444572h563.565714zM733.037714 264.630857h-49.590857c-18.578286 0-37.156571 18.578286-37.156571 37.010286v302.811428c0 13.897143 0 33.060571 6.217143 36.937143l173.348571 172.982857c12.434286 12.434286 43.373714 12.434286 43.373714 12.434286s31.012571 0 43.373715-12.434286l185.782857-172.982857c6.217143-6.070857 6.217143-18.432 6.217143-30.866285V307.931429c0-18.505143-18.578286-37.083429-37.156572-37.083429h-49.517714c-18.651429 0-37.156571 18.578286-37.156572 37.083429V585.874286l-105.325714 104.96-105.325714-104.96V301.641143c0-18.432-18.505143-37.010286-37.083429-37.010286z m-445.952 0h-49.517714c-18.578286 0-37.156571 18.578286-37.156571 37.010286v488.082286c0 18.578286 18.578286 37.010286 37.156571 37.010285h297.252571c18.578286 0 37.156571-18.432 37.156572-37.010285v-49.371429c0-18.651429-18.578286-37.156571-37.156572-37.156571H324.242286v-401.554286c0-18.432-18.578286-37.010286-37.156572-37.010286z m1399.661715-92.672h-384c-18.578286 0-37.083429 18.505143-37.083429 37.010286v49.444571c0 18.505143 18.505143 37.083429 37.083429 37.083429h297.252571v142.043428h-297.252571c-18.578286 0-37.083429 18.505143-37.083429 37.083429v315.099429c0 18.505143 18.505143 37.010286 37.083429 37.010285h384c18.578286 0 37.156571-18.505143 37.156571-37.010285v-49.444572c0-18.578286-18.578286-37.156571-37.156571-37.156571h-297.179429V561.152h297.179429c18.578286 0 37.156571-18.578286 37.156571-37.083429V208.969143c0-18.505143-18.578286-37.010286-37.156571-37.010286z"
          fill="#8BD29B"></path>
</svg>
`,pk=`
<svg class="icon lv3" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M146.285714 174.811429h1609.142857v707.364571H146.285714z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1757.622857 73.142857c24.795429 0 49.517714 24.722286 43.373714 49.444572v747.446857a48.859429 48.859429 0 0 1-49.590857 49.371428H122.660571A48.786286 48.786286 0 0 1 73.142857 870.034286V209.042286c0-24.722286 18.578286-49.444571 49.517714-49.444572h1021.805715v-37.010285c0-24.722286 18.651429-49.444571 49.590857-49.444572h563.565714zM710.948571 264.630857h-49.517714c-18.578286 0-37.156571 18.578286-37.156571 37.083429v302.665143c0 13.165714 0 32.987429 6.217143 37.083428l173.348571 172.909714c11.044571 10.971429 36.717714 12.214857 42.349714 12.434286h1.024s31.012571 0 43.373715-12.434286l185.782857-172.909714c6.217143-6.217143 6.217143-18.505143 6.217143-30.866286V307.858286c0-18.505143-18.578286-37.010286-37.156572-37.010286h-49.517714c-18.651429 0-37.229714 18.505143-37.229714 37.010286v277.942857l-105.325715 105.033143L748.251429 585.874286V301.714286c0-18.505143-18.651429-37.083429-37.156572-37.083429z m-445.878857 0h-49.590857c-18.578286 0-37.156571 18.578286-37.156571 37.083429v488.009143c0 18.505143 18.578286 37.010286 37.156571 37.010285h297.325714c18.578286 0 37.156571-18.505143 37.156572-37.010285v-49.444572c0-18.578286-18.578286-37.083429-37.156572-37.083428h-210.651428v-401.554286c0-18.432-18.505143-37.010286-37.083429-37.010286zM1664.731429 171.958857h-384c-18.578286 0-37.083429 18.505143-37.083429 37.010286v49.444571c0 18.505143 18.505143 37.083429 37.083429 37.083429h297.252571v142.043428h-297.252571c-18.578286 0-37.083429 18.505143-37.083429 37.083429v49.444571c0 18.505143 18.505143 37.010286 37.083429 37.010286h297.252571v142.116572h-297.252571c-18.578286 0-37.083429 18.432-37.083429 37.010285v49.444572c0 18.505143 18.505143 37.083429 37.083429 37.083428h384c18.578286 0 37.156571-18.578286 37.156571-37.083428V208.969143c0-18.505143-18.578286-37.010286-37.156571-37.010286z"
          fill="#7BCDEF"></path>
</svg>
`,fk=`
<svg class="icon lv4" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M154.916571 159.890286h1609.142858v707.364571h-1609.142858z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1757.622857 73.142857c24.795429 0 49.517714 24.722286 43.373714 49.444572v747.446857a48.859429 48.859429 0 0 1-49.590857 49.371428H122.660571A48.786286 48.786286 0 0 1 73.142857 870.034286V209.042286c0-24.722286 18.578286-49.444571 49.517714-49.444572h1021.805715v-37.010285c0-24.722286 18.651429-49.444571 49.590857-49.444572h563.565714zM710.948571 264.630857h-49.517714c-18.578286 0-37.156571 18.578286-37.156571 37.083429v309.248c0.146286 13.238857 0.877714 26.770286 6.217143 30.500571l173.348571 172.909714c12.434286 12.434286 43.373714 12.434286 43.373714 12.434286h1.097143c5.558857-0.219429 31.232-1.462857 42.276572-12.434286l185.782857-172.909714c6.217143-6.217143 6.217143-18.505143 6.217143-30.866286V307.858286c0-18.505143-18.578286-37.010286-37.156572-37.010286h-49.517714c-18.651429 0-37.229714 18.505143-37.229714 37.010286v277.942857l-105.325715 105.033143L748.251429 585.874286V301.714286c0-18.505143-18.651429-37.083429-37.156572-37.083429z m-445.878857 0h-49.590857c-18.578286 0-37.156571 18.578286-37.156571 37.083429v488.009143c0 18.505143 18.578286 37.010286 37.156571 37.010285h297.325714c18.578286 0 37.156571-18.505143 37.156572-37.010285v-49.444572c0-18.578286-18.578286-37.083429-37.156572-37.083428h-210.651428v-401.554286c0-18.432-18.505143-37.010286-37.083429-37.010286z m1065.179429-92.672h-49.517714c-18.578286 0-37.083429 18.505143-37.083429 37.010286v315.026286c0 18.578286 18.505143 37.083429 37.083429 37.083428h297.252571v228.571429c0 18.505143 18.578286 37.083429 37.229714 37.083428h49.517715c18.578286 0 37.156571-18.578286 37.156571-37.083428V208.969143c0-18.505143-18.578286-37.010286-37.156571-37.010286h-49.517715c-18.651429 0-37.229714 18.505143-37.229714 37.010286v228.571428h-210.505143V208.969143c0-18.505143-18.651429-37.010286-37.229714-37.010286z"
          fill="#FEBB8B"></path>
</svg>
`,bk=`
<svg class="icon lv5" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M154.916571 169.691429h1609.142858v707.364571h-1609.142858z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1779.565714 73.142857c24.795429 0 49.590857 24.722286 43.446857 49.444572v747.446857a48.859429 48.859429 0 0 1-49.590857 49.371428H144.603429a48.786286 48.786286 0 0 1-49.590858-49.371428V209.042286c0-24.722286 18.578286-49.444571 49.590858-49.444572h1021.805714v-37.010285c0-24.722286 18.578286-49.444571 49.517714-49.444572h563.565714zM733.037714 264.630857h-49.590857c-18.578286 0-37.156571 18.578286-37.156571 37.083429v302.665143c0 12.507429 0 31.232 6.217143 37.083428l173.348571 172.909714c11.044571 10.971429 36.790857 12.214857 42.349714 12.434286h1.024s31.012571 0 43.373715-12.434286l185.782857-172.909714c6.217143-6.217143 6.217143-18.505143 6.217143-30.866286V307.858286c0-18.505143-18.578286-37.010286-37.156572-37.010286h-49.517714c-18.651429 0-37.156571 18.505143-37.156572 37.010286v277.942857l-105.325714 105.033143-105.325714-104.96V301.714286c0-18.505143-18.505143-37.083429-37.083429-37.083429z m-445.952 0h-49.517714c-18.578286 0-37.156571 18.578286-37.156571 37.083429v488.009143c0 18.505143 18.578286 37.010286 37.156571 37.010285h297.252571c18.578286 0 37.156571-18.505143 37.156572-37.010285v-49.444572c0-18.578286-18.578286-37.083429-37.156572-37.083428H324.242286v-401.554286c0-18.432-18.578286-37.010286-37.156572-37.010286z m1399.661715-92.672h-384c-18.578286 0-37.083429 18.505143-37.083429 37.010286v315.026286c0 18.578286 18.505143 37.083429 37.083429 37.083428h297.252571v142.116572h-297.252571c-18.578286 0-37.083429 18.432-37.083429 37.010285v49.444572c0 18.505143 18.505143 37.083429 37.083429 37.083428h384c18.578286 0 37.156571-18.578286 37.156571-37.083428V474.624c0-18.505143-18.578286-37.083429-37.156571-37.083429h-297.179429V301.641143h297.179429c18.578286 0 37.156571-18.505143 37.156571-37.083429v-55.588571c0-18.505143-18.578286-37.010286-37.156571-37.010286z"
          fill="#EE672A"></path>
</svg>
`,gk=`
<svg class="icon lv6" viewBox="0 0 1901 1024" width="200" height="200">
    <path d="M154.916571 184.758857h1609.142858v707.364572h-1609.142858z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M1779.565714 93.037714c22.674286 0 45.421714 20.772571 44.324572 43.300572l-0.877715 6.144v747.446857c0 22.454857-15.36 44.909714-41.472 48.859428l-8.118857 0.585143H144.603429a48.859429 48.859429 0 0 1-49.005715-41.325714l-0.585143-8.118857V228.937143c0-22.454857 15.36-44.909714 41.398858-48.786286l8.192-0.585143h1021.805714v-37.083428c0-22.454857 15.36-44.909714 41.398857-48.786286l8.118857-0.658286h563.565714z m-92.891428 105.033143h-383.926857c-16.457143 0-32.914286 14.628571-36.425143 30.939429l-0.658286 6.144v574.464c0 16.457143 14.628571 32.914286 30.939429 36.425143l6.144 0.658285h384c16.530286 0 32.987429-14.628571 36.498285-30.939428l0.658286-6.144V494.592c0-16.530286-14.628571-32.914286-31.012571-36.425143l-6.144-0.658286h-297.179429V321.609143h297.179429c16.530286 0 32.987429-14.628571 36.498285-30.939429l0.658286-6.144v-49.371428c0-18.578286-18.578286-37.083429-37.156571-37.083429zM733.110857 284.598857h-49.590857c-18.578286 0-37.156571 18.505143-37.156571 37.010286v302.738286c0 16.749714 0 31.817143 6.217142 37.010285l173.348572 172.909715c7.899429 7.899429 23.259429 10.752 33.426286 11.849142l9.947428 0.585143 8.557714-0.438857c10.093714-0.950857 26.550857-3.657143 34.816-11.995428l185.782858-172.909715c4.973714-4.900571 5.997714-13.824 6.144-23.478857V327.68c0-18.505143-18.505143-37.010286-37.083429-37.010286h-49.517714c-18.651429 0-37.156571 18.505143-37.156572 37.083429v277.942857l-105.325714 104.96-105.325714-104.96V321.609143c0-18.505143-18.505143-37.010286-37.083429-37.010286z m-445.952 0h-49.517714c-16.530286 0-33.060571 14.628571-36.571429 30.866286l-0.585143 6.144v488.009143c0 16.530286 14.628571 32.914286 30.939429 36.425143l6.217143 0.658285h297.252571c16.530286 0 32.987429-14.628571 36.498286-30.939428l0.658286-6.144v-49.371429c0-16.603429-14.628571-32.987429-31.012572-36.425143l-6.144-0.658285H324.242286v-401.554286c0-18.505143-18.578286-37.010286-37.156572-37.010286z m1312.914286 296.448v142.116572h-210.505143V581.046857h210.505143z"
          fill="#FF0000"></path>
</svg>
`,UL=`
<svg class="icon lv6d" viewBox="0 0 2633 1024" width="200" height="200">
    <path d="M169.545143 163.181714h2248.923428v707.364572H169.545143z" fill="#FFFFFF"></path>
    <path class="level-bg"
          d="M2510.994286 73.142857c22.747429 0 45.494857 20.772571 44.397714 43.300572l-0.950857 6.144v747.446857c0 22.381714-15.36 44.909714-41.472 48.786285l-8.118857 0.585143H144.676571a48.859429 48.859429 0 0 1-49.005714-41.252571l-0.512-8.118857V209.042286c0-22.454857 15.36-44.982857 41.398857-48.859429l8.118857-0.585143h1021.805715v-37.010285c0-22.454857 15.36-44.982857 41.472-48.859429l8.045714-0.585143h1295.067429zM2170.88 174.518857l-272.310857 370.614857a27.867429 27.867429 0 0 0 22.528 44.397715h176.713143l-30.427429 210.944c-4.169143 28.745143 32.914286 43.958857 50.176 20.48l272.237714-370.541715a27.940571 27.940571 0 0 0-22.528-44.470857h-176.713142l30.427428-210.870857c4.169143-28.818286-32.914286-43.958857-50.102857-20.553143z m-484.059429 3.584h-384c-18.505143 0-37.010286 18.578286-37.010285 37.083429v574.464c0 18.578286 18.505143 37.083429 37.083428 37.083428h384c18.505143 0 37.083429-18.505143 37.083429-37.083428V474.624c0-18.505143-18.578286-37.010286-37.156572-37.010286h-297.179428V301.714286h297.179428c18.578286 0 37.156571-18.578286 37.156572-37.083429v-49.444571c0-18.505143-18.578286-37.083429-37.156572-37.083429zM733.037714 264.630857h-49.517714c-18.578286 0-37.156571 18.505143-37.156571 37.083429v302.665143c0 16.822857 0 31.817143 6.217142 37.083428l173.348572 172.909714c12.434286 12.361143 43.373714 12.361143 43.373714 12.361143s30.939429 0 43.373714-12.361143l185.782858-172.909714c6.144-6.217143 6.144-18.578286 6.144-30.866286V307.858286c0-18.505143-18.578286-37.010286-37.156572-37.010286h-49.444571c-18.651429 0-37.229714 18.505143-37.229715 37.010286V585.874286l-105.325714 104.96L770.194286 585.874286V301.714286c0-18.578286-18.578286-37.083429-37.156572-37.083429z m-445.878857 0h-49.590857c-16.530286 0-32.987429 14.628571-36.498286 30.939429l-0.658285 6.144v488.009143c0 16.457143 14.628571 32.914286 31.012571 36.352l6.144 0.658285h297.252571c16.530286 0 33.060571-14.628571 36.571429-30.866285l0.585143-6.144v-49.444572c0-16.530286-14.628571-32.914286-30.939429-36.425143l-6.217143-0.658285H324.315429V301.714286c0-18.578286-18.578286-37.083429-37.156572-37.083429z m1312.914286 296.521143v142.043429h-210.505143V561.152h210.432z"
          fill="#FF0000"></path>
</svg>
`,zde={style:{"overflow-y":"auto"},"w-300px":"","max-h":"[calc(100vh-120px)]","min-h-0":"","z--1":"",bg:"$ib-elevated",border:"1 $ib-popover-border-color",shadow:"$ib-shadow-3",class:"userPanel-pop ib-popover ib-popover-inset","data-key":"userPanel"},Hde={text:"xl","font-medium":"",flex:"~ items-center gap-2","pt-4":"","pl-4":""},Wde={key:1},qde={text:"xs $ib-text-2",m:"t-3",flex:"~ gap-1"},jde={flex:"~ items-center justify-center gap-2","w-full":""},Kde=["innerHTML"],Gde={relative:"",w:"full",h:"2px",bg:"$ib-fill-3"},Yde=["innerHTML"],Zde={"w-full":"",text:"xs $ib-text-3"},Xde=["innerHTML"],Qde={flex:"~ col 1",text:"xs $ib-text-3"},Jde={key:0},eue={key:1},tue={grid:"~ cols-3 gap-2","px-4":"","pt-1":"","mt-1":"","border-t":"1 $ib-border-color"},iue={class:"num"},oue={class:"num"},nue={class:"num"},aue={flex:"~ col gap-1"},rue={key:0,class:"unread-dot",pos:"absolute top-1 right-1"},sue={flex:"~ items-center gap-3"},lue={flex:"~ col gap-1"},cue={key:0,class:"unread-dot",pos:"absolute top-1 right-1",style:{"z-index":"999 !important"}},due={flex:"~ items-center gap-3"},uue=st(qe({__name:"UserPanelPop",props:{userInfo:{}},setup(e){const t=e,{t:i}=At(),o=Mo(),{hasBCoinToReceive:n}=Fs(o),a=H(()=>t.userInfo.mid||Ci()),r=H(()=>[{name:i("topbar.user_dropdown.uploads_manager"),url:"https://member.bilibili.com/platform/upload-manager/article",icon:"i-solar:video-library-bold-duotone"},{name:i("topbar.user_dropdown.account_settings"),url:"https://account.bilibili.com/account/home",icon:"i-solar:user-circle-bold-duotone"},{name:i("topbar.user_dropdown.bilibili_premium"),url:"https://account.bilibili.com/big",icon:"i-solar:accessibility-bold-duotone"},{name:i("topbar.user_dropdown.bilibili_premium_rewards"),url:"https://account.bilibili.com/account/big/myPackage",icon:"i-solar:accessibility-bold-duotone",code:"vip_rewards"},{name:i("topbar.user_dropdown.b_coins_wallet"),url:"https://pay.bilibili.com/",icon:"i-solar:wallet-money-bold-duotone"},{name:i("topbar.user_dropdown.orders"),url:"https://show.bilibili.com/orderlist",icon:"i-solar:clipboard-list-bold-duotone"},{name:i("topbar.user_dropdown.workshop"),url:"https://gf.bilibili.com?msource=main_station",icon:"i-solar:garage-bold-duotone"},{name:i("topbar.user_dropdown.my_stream_info"),url:"https://link.bilibili.com/p/center/index",icon:"i-solar:videocamera-record-bold-duotone"},{name:i("topbar.user_dropdown.my_courses"),url:"https://www.bilibili.com/cheese/mine/list",icon:"i-solar:notebook-bookmark-bold-duotone"}]),l=H(()=>(t.userInfo.level_info?.current_level??0)>=6),c=H(()=>l.value&&p.value.showTopBarUserPanelLv6LastLoginLocation);function d(y,v){const S=typeof y=="number"?y:Number(y);return Number.isFinite(S)?S:v}const u=H(()=>{const{next_exp:y=0,current_exp:v=0}=t.userInfo.level_info??{},S=d(y,0);return Math.max(S-v,0)}),m=H(()=>{if(l.value)return"100%";const{next_exp:y=1,current_exp:v=0}=t.userInfo.level_info??{},S=d(y,0);return S<=0?"100%":`${Math.min(Math.max(v/S*100,0),100).toFixed(2)}%`}),f=ci({}),b=ci({});Ht(()=>{it.user.getUserStat().then(y=>{y.code===0&&Object.assign(f,y.data)}),c.value&&it.user.getLoginLog().then(y=>{y.code===0&&y.data?.list?.length>0&&Object.assign(b,y.data.list[0])})});async function w(){ix(),o.isLogin=!1,o.cleanup(),it.auth.logout({biliCSRF:xi()}).then(()=>{location.reload()})}const k=[Zb,uk,mk,pk,fk,bk,gk,UL];function x(y,v=!1){return y===6&&v?UL:k[y]||""}function _(){p.value.topBarLinkOpenMode==="newTab"?window.open(`https://space.bilibili.com/${a.value}`,"_blank"):p.value.topBarLinkOpenMode==="currentTabIfNotHomepage"?ki()?window.open(`https://space.bilibili.com/${a.value}`,"_blank"):window.open(`https://space.bilibili.com/${a.value}`,"_self"):p.value.topBarLinkOpenMode==="currentTabIfHomepage"?window.open(`https://space.bilibili.com/${a.value}`,hc()?"_self":"_blank"):window.open(`https://space.bilibili.com/${a.value}`,"_self")}return(y,v)=>{const S=Et("Button"),C=Et("ALink");return g(),E("div",zde,[h("div",Hde,[s(p).touchScreenOptimization?(g(),ue(S,{key:0,type:"secondary",strong:"",onClick:_},{default:I(()=>[He(R(y.userInfo.uname?y.userInfo.uname:"-"),1)]),_:1})):(g(),E("span",Wde,R(y.userInfo.uname?y.userInfo.uname:"-"),1))]),h("div",qde,[A(C,{class:"group",href:"https://account.bilibili.com/account/coin",type:"topBar",p:"x-4 y-1",rounded:"$ib-menu-item-radius","duration-200":"","hover:bg":"$ib-fill-1"},{default:I(()=>[He(R(y.$t("topbar.user_dropdown.money")+(y.userInfo.money??"-")),1)]),_:1}),A(C,{class:"group",href:"https://pay.bilibili.com/pay-v2-web/bcoin_index",type:"topBar",p:"x-4 y-1",rounded:"$ib-menu-item-radius","duration-200":"","hover:bg":"$ib-fill-1"},{default:I(()=>[He(R(y.$t("topbar.user_dropdown.b_coins")+(y.userInfo.wallet?.bcoin_balance??"-")),1)]),_:1})]),s(c)?(g(),ue(C,{key:1,href:"//account.bilibili.com/account/record?type=exp",type:"topBar","duration-200":"",flex:"~ items-center gap-2",class:"lv6-entry lv6-entry--card ib-content-card"},{default:I(()=>[h("div",{style:dt({width:y.userInfo.is_senior_member?"36px":"28px"}),class:"level","h-20px":"",innerHTML:s(Wd).sanitize(x(y.userInfo.level_info?.current_level??6,y.userInfo.is_senior_member))},null,12,Xde),h("div",Qde,[s(b).time_at?(g(),E("div",Jde,R(y.$t("topbar.user_dropdown.last_login_time"))+": "+R(s(b).time_at),1)):D("",!0),s(b).geo?(g(),E("div",eue,R(y.$t("topbar.user_dropdown.last_login_location"))+": "+R(s(b).geo),1)):D("",!0)])]),_:1})):(g(),ue(C,{key:0,href:"//account.bilibili.com/account/record?type=exp",type:"topBar",class:"ib-content-card",block:"","w-full":"","p-2":"","duration-200":"","hover:bg":"$ib-fill-1",flex:"~ col justify-center items-start"},{default:I(()=>[h("div",jde,[h("div",{flex:"~ items-center",class:_e(["level",{"level--senior":s(l)&&y.userInfo.is_senior_member}]),innerHTML:s(Wd).sanitize(x(y.userInfo.level_info?.current_level??0,y.userInfo.is_senior_member))},null,10,Kde),h("div",Gde,[h("div",{pos:"absolute top-0 left-0",h:"2px",rounded:"$ib-radius-full",bg:"$ib-warning-color",style:dt({width:s(m)})},null,4)]),s(l)?D("",!0):(g(),E("div",{key:0,class:"level level-next",flex:"~ items-center",innerHTML:s(Wd).sanitize(x((y.userInfo.level_info?.current_level??0)+1))},null,8,Yde))]),h("div",Zde,[s(l)?(g(),E(ye,{key:0},[He(R(y.$t("topbar.user_dropdown.exp_desc_max",{current_exp:y.userInfo.level_info?.current_exp??0})),1)],64)):(g(),E(ye,{key:1},[He(R(y.$t("topbar.user_dropdown.exp_desc",{current_exp:y.userInfo.level_info?.current_exp,level:(y.userInfo.level_info?.current_level??0)+1,need_exp:s(u)})),1)],64))])]),_:1})),h("div",tue,[A(C,{class:"channel-info-item",href:`https://space.bilibili.com/${s(a)}/fans/follow`,title:`${s(f).following}`,type:"topBar"},{default:I(()=>[h("div",iue,R(s(f).following?s(ia)(s(f).following):"0"),1),h("div",null,R(y.$t("topbar.user_dropdown.following")),1)]),_:1},8,["href","title"]),A(C,{class:"channel-info-item",href:`https://space.bilibili.com/${s(a)}/fans/fans`,title:`${s(f).follower}`,type:"topBar"},{default:I(()=>[h("div",oue,R(s(f).follower?s(ia)(s(f).follower):"0"),1),h("div",null,R(y.$t("topbar.user_dropdown.followers")),1)]),_:1},8,["href","title"]),A(C,{class:"channel-info-item",href:`https://space.bilibili.com/${s(a)}/dynamic`,title:`${s(f).dynamic_count}`,type:"topBar"},{default:I(()=>[h("div",nue,R(s(f).dynamic_count?s(ia)(s(f).dynamic_count):"0"),1),h("div",null,R(y.$t("topbar.user_dropdown.posts")),1)]),_:1},8,["href","title"])]),v[4]||(v[4]=h("div",{"border-t":"1 $ib-border-color","my-2":""},null,-1)),h("div",aue,[(g(!0),E(ye,null,Ze(s(r).filter((P,T)=>T<=1),P=>(g(),ue(C,{key:P.url,href:P.url,type:"topBar",p:"x-4 y-2",flex:"~ items-center justify-between",rounded:"$ib-menu-item-radius","duration-300":"","hover:bg":"$ib-fill-1",relative:""},{default:I(()=>[s(n)&&P?.code==="vip_rewards"&&s(p).showBCoinReceiveReminder?(g(),E("div",rue)):D("",!0),h("div",sue,[h("div",{class:_e(P.icon),text:"$ib-text-2"},null,2),He(" "+R(P.name),1)]),v[1]||(v[1]=h("div",{"i-mingcute:arrow-right-line":""},null,-1))]),_:2},1032,["href"]))),128))]),v[5]||(v[5]=h("div",{"border-t":"1 $ib-border-color","my-2":""},null,-1)),h("div",lue,[(g(!0),E(ye,null,Ze(s(r).filter((P,T)=>T>1),P=>(g(),ue(C,{key:P.url,href:P.url,type:"topBar",p:"x-4 y-2",flex:"~ items-center justify-between",rounded:"$ib-menu-item-radius","duration-300":"","hover:bg":"$ib-fill-1",relative:""},{default:I(()=>[s(n)&&P?.code==="vip_rewards"?(g(),E("div",cue)):D("",!0),h("div",due,[h("div",{class:_e(P.icon),text:"$ib-text-2"},null,2),He(" "+R(P.name),1)]),v[2]||(v[2]=h("div",{"i-mingcute:arrow-right-line":""},null,-1))]),_:2},1032,["href"]))),128)),h("div",{text:"$ib-error-color",p:"x-4 y-2",flex:"~ items-center",rounded:"$ib-menu-item-radius","duration-300":"","cursor-pointer":"","hover:bg":"$ib-fill-1",onClick:v[0]||(v[0]=P=>w())},[v[3]||(v[3]=h("div",{"i-solar:logout-2-bold-duotone":"",text:"$ib-error-60","mr-3":""},null,-1)),He(" "+R(y.$t("topbar.user_dropdown.log_out")),1)])])])}}}),[["__scopeId","data-v-73224800"]]),mue={class:"watch-later-removed-text"},hk=st(qe({__name:"WatchLaterRemovedMask",props:{message:{},pending:{type:Boolean}},emits:["undo","dismiss"],setup(e,{emit:t}){const i=t;return(o,n)=>{const a=Et("Button");return g(),E("div",{class:"watch-later-removed-mask",onClick:n[2]||(n[2]=ht(()=>{},["prevent","stop"]))},[o.pending?D("",!0):(g(),ue(y3,{key:0,label:o.$t("common.dismiss"),onDismiss:n[0]||(n[0]=r=>i("dismiss"))},null,8,["label"])),h("p",mue,R(o.message),1),A(a,{color:"rgba(255,255,255,.35)","text-color":"white",size:"small",disabled:o.pending,onClick:n[1]||(n[1]=ht(r=>i("undo"),["prevent","stop"]))},{left:I(()=>[...n[3]||(n[3]=[h("div",{"i-mingcute-back-line":""},null,-1)])]),default:I(()=>[He(" "+R(o.$t("common.undo")),1)]),_:1},8,["disabled"])])}}}),[["__scopeId","data-v-ec1469b5"]]),pue=Object.freeze(Object.defineProperty({__proto__:null,default:hk},Symbol.toStringTag,{value:"Module"}));function np(e){const{owner:t,bangumi:i}=e;return{name:t.name||i?.season?.title||e.title,authorFace:t.face||i?.cover||e.pic,mid:t.mid||void 0,authorUrl:t.mid?void 0:e.redirect_url||(i?.ep_id?`https://www.bilibili.com/bangumi/play/ep${i.ep_id}`:"")||(i?.season?.season_id?`https://www.bilibili.com/bangumi/play/ss${i.season.season_id}`:"")||e.uri||`https://www.bilibili.com/video/${e.bvid||`av${e.aid}`}/`}}const fue={h:"[calc(100vh-100px)]","max-h-500px":"","important-overflow-y-overlay":"",bg:"$ib-elevated",w:"380px",pos:"relative",of:"hidden",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"watchLater-pop ib-popover","data-key":"watchLater",flex:"~ col"},bue={flex:"~ items-center justify-between gap-3 wrap",p:"x-6 y-5",pos:"sticky top-0 left-0",w:"full",z:"2","shrink-0":""},gue={flex:"~"},hue={flex:"~ items-center gap-4 wrap"},vue=["disabled","aria-busy","title"],_ue={class:"group-hover:opacity-100 opacity-0",pos:"absolute top-0 left-0 z-1",flex:"~ gap-1 items-center",m:"1","duration-300":""},yue={class:"group-hover:opacity-100 opacity-0",pos:"absolute top-0 right-0 z-1",m:"1","duration-300":""},wue={pos:"absolute bottom-0 right-0",bg:"black opacity-60",m:"1",p:"x-2 y-1",text:"white xs",border:"rounded-full","pointer-events-none":""},kue={key:2,text:"$ib-text-3 xs center",p:"y-4"},zL=400,Sue=st(qe({__name:"WatchLaterPop",emits:["addOpenTabs"],setup(e,{emit:t}){const i=t,o=Mo(),{watchLaterList:n,isLoadingWatchLater:a,watchLaterCount:r,isAddingOpenTabsToWatchLater:l}=Fs(o),c=H(()=>"https://www.bilibili.com/watchlater/list"),d=H(()=>zo("https://www.bilibili.com/list/watchlater")),u=O(),m=ci(new Map),f=H(()=>{const B=[...n.value],L=[...m.values()].sort((q,K)=>q.index-K.index);for(const q of L)B.some(K=>K.aid===q.item.aid)||B.splice(Math.min(q.index,B.length),0,q.item);return B}),b=H(()=>n.value.length<r.value);function w(){a.value||!b.value||o.loadMoreWatchLaterList()}function k(){const B=u.value;B&&B.scrollHeight-B.scrollTop-B.clientHeight<=zL&&w()}r_(u,{onReachBottom:w},{bottomThreshold:zL,throttleDelay:100}),Ht(async()=>{await o.syncWatchLaterState(!0)});function x(B){return zo(`https://www.bilibili.com/video/${B}/`)}function _(B){return zo(`https://www.bilibili.com/list/watchlater?bvid=${B}`)}function y(B){if(p.value.topBarLinkOpenMode==="background"){Jr(B);return}if(p.value.topBarLinkOpenMode==="currentTabIfNotHomepage"){eo()||ki()?window.open(B,"_blank"):window.open(B,"_top");return}if(p.value.topBarLinkOpenMode==="newTab"||p.value.topBarLinkOpenMode==="currentTabIfHomepage"&&!hc()){window.open(B,"_blank");return}window.open(B,"_top")}async function v(B,L){if(m.has(B.aid))return;m.set(B.aid,{item:B,index:L,status:"removing"});const q=m.get(B.aid);if(!q)return;const K=await o.deleteWatchLaterItem(L,B.aid);m.get(B.aid)===q&&(K?q.status="removed":m.delete(B.aid))}async function S(B){const L=m.get(B);if(!L||L.status!=="removed")return;L.status="restoring";const q=new Set(n.value.map(G=>G.aid)),K=f.value.findIndex(G=>G.aid===B),M=f.value.slice(0,Math.max(0,K)).filter(G=>q.has(G.aid)).length,$=await o.restoreWatchLaterItem(L.item,M);m.get(B)===L&&($?m.delete(B):L.status="removed")}function C(B){m.get(B)?.status==="removed"&&(m.delete(B),Pt(k))}function P(B){const L=B.progress===-1?B.duration:B.progress;return`${oa(L)} / ${oa(B.duration)}`}function T(B){if(!B.duration)return 0;const L=B.progress/B.duration*100;return Number.isFinite(L)?Math.min(100,Math.max(0,L)):0}async function F(B,L,q){y(x(q)),await o.deleteWatchLaterItem(B,L)&&(await Pt(),k())}return(B,L)=>{const q=Et("ALink");return g(),E("div",fue,[h("header",bue,[h("div",gue,[h("div",null,R(B.$t("topbar.watch_later")),1)]),h("div",hue,[h("button",{type:"button",class:"watch-later-header-action ib-top-bar-pop-action",disabled:s(l),"aria-busy":s(l),title:B.$t("watch_later.add_open_tabs_hint"),onClick:L[0]||(L[0]=ht(K=>i("addOpenTabs"),["stop"]))},R(B.$t(s(l)?"watch_later.adding_open_tabs":"watch_later.add_open_tabs")),9,vue),A(q,{href:s(d),type:"topBar",class:"watch-later-header-action ib-top-bar-pop-action"},{default:I(()=>[He(R(B.$t("common.play_all")),1)]),_:1},8,["href"]),A(q,{href:s(c),type:"topBar",class:"watch-later-header-action ib-top-bar-pop-action"},{default:I(()=>[He(R(B.$t("common.view_all")),1)]),_:1},8,["href"])])]),h("main",{ref_key:"scrollContainer",ref:u,"overflow-y-auto":"",flex:"~ col gap-2",p:"x-3","flex-1":"","min-h-0":"","overscroll-contain":""},[s(a)&&s(n).length===0?(g(),ue(Ns,{key:0,h:"full",flex:"~ items-center"})):D("",!0),!s(a)&&s(f).length===0?(g(),ue(ha,{key:1,w:"full","flex-1":"",flex:"~ items-center"})):D("",!0),A(bc,{name:"removable-list",tag:"div",class:"removable-list-group",flex:"~ col gap-2"},{default:I(()=>[(g(!0),E(ye,null,Ze(s(f),(K,M)=>(g(),E("div",{key:K.aid,class:"ib-content-card",pos:"relative",m:"last:b-4"},[A(q,{href:_(K.bvid),disabled:s(m).has(K.aid),inert:s(m).has(K.aid)||void 0,class:"group ib-content-card",type:"topBar",block:"",p:"2","hover:bg":"$ib-fill-2","duration-300":""},{default:I(()=>[A(s_,{title:K.title,cover:`${s(Mn)(K.pic)}@320w_180h_1c`,"author-name":s(np)(K).name,"author-href":s(Sc)(s(np)(K))},{coverTopLeft:I(()=>[h("div",_ue,[A(c_,{tooltip:B.$t("watch_later.open_video_page"),"aria-label":B.$t("watch_later.open_video_page"),onClick:$=>y(x(K.bvid))},{default:I(()=>[...L[1]||(L[1]=[h("i",{"i-tabler:external-link":"","aria-hidden":"true"},null,-1)])]),_:2},1032,["tooltip","aria-label","onClick"]),A(c_,{tooltip:B.$t("watch_later.play_video"),"aria-label":B.$t("watch_later.play_video"),onClick:$=>F(M,K.aid,K.bvid)},{default:I(()=>[...L[2]||(L[2]=[h("i",{"i-tabler:player-play":"","aria-hidden":"true"},null,-1)])]),_:2},1032,["tooltip","aria-label","onClick"])])]),coverTopRight:I(()=>[h("div",yue,[A(c_,{"hover-color":"error",tooltip:B.$t("watch_later.remove_from_watch_later"),"aria-label":B.$t("watch_later.remove_from_watch_later"),onClick:$=>v(K,M)},{default:I(()=>[...L[3]||(L[3]=[h("i",{"i-mingcute:close-line":"","aria-hidden":"true"},null,-1)])]),_:2},1032,["tooltip","aria-label","onClick"])])]),coverOverlay:I(()=>[h("div",wue,R(P(K)),1)]),coverBelow:I(()=>[A(wb,{percentage:T(K)},null,8,["percentage"])]),_:2},1032,["title","cover","author-name","author-href"])]),_:2},1032,["href","disabled","inert"]),s(m).has(K.aid)?(g(),ue(hk,{key:0,message:B.$t("watch_later.removed"),pending:s(m).get(K.aid)?.status!=="removed",onUndo:$=>S(K.aid),onDismiss:$=>C(K.aid)},null,8,["message","pending","onUndo","onDismiss"])):D("",!0)]))),128))]),_:1}),A(Jt,{name:"fade"},{default:I(()=>[s(a)&&s(n).length!==0?(g(),ue(Ns,{key:0,m:"b-4"})):D("",!0)]),_:1}),!s(a)&&!s(b)&&s(f).length>0?(g(),E("div",kue,R(B.$t("common.no_more_content")),1)):D("",!0)],512)])}}}),[["__scopeId","data-v-7d170112"]]),Pue={class:"top-bar-mode-switcher top-bar-mode-switcher--native"},Cue=["aria-label"],xue={key:1,class:"top-bar-mode-switcher"},Eue=["aria-label"],Tue=2e3,Aue=400,vk=st(qe({__name:"TopBarModeSwitcher",props:{forceWhiteIcon:{type:Boolean,default:!1},native:{type:Boolean,default:!1}},setup(e){const t=e,{t:i}=At(),{isLayoutEditing:o}=rr(),n=qi(null),a=H(()=>n.value?.closest(".bili-header__bar")??null),r=H(()=>t.native?document.body:null),{right:l}=Iw(a,{windowScroll:!1}),{width:c}=mx({includeScrollbar:!1});let d=null,u=0,m=!1,f=!1,b;const w=H(()=>p.value.useOriginalBilibiliTopBar?i("topbar.switch_to_ib_top_bar"):i("topbar.switch_to_bilibili_top_bar"));function k(){if(!t.native){clearTimeout(b),b=void 0,d=null,u=0,m=!1,f=!1,n.value=null;return}if(n.value?.isConnected)return;n.value=null;const _=document.querySelector(".bili-header .bili-header__bar .right-entry, .bili-header__bar .right-entry");if(_!==d&&(m&&(f=!0),_&&(m=!0),d=_,u=Date.now()),clearTimeout(b),b=void 0,!_)return;if(!po()){n.value=_;return}const y=f?Aue:Tue,v=Date.now()-u;if(v<y){b=window.setTimeout(k,y-v);return}n.value=_}function x(){o.value||(p.value.useOriginalBilibiliTopBar=!p.value.useOriginalBilibiliTopBar)}return Ee(()=>t.native,k,{immediate:!0}),gl(_=>{const y=a.value;if(!y)return;const v="--ib-native-top-bar-overflow",S=y.style.getPropertyValue(v);y.style.setProperty(v,`${Math.max(0,l.value-c.value)}px`),_(()=>{S?y.style.setProperty(v,S):y.style.removeProperty(v)})}),ri(()=>clearTimeout(b)),Cm(r,k,{childList:!0,subtree:!0}),(_,y)=>t.native&&s(a)?(g(),ue(Jn,{key:0,to:s(a)},[h("div",Pue,[A(ns,{content:s(w),placement:"bottom-right"},{default:I(()=>[h("button",{type:"button",class:"top-bar-mode-switcher__button","aria-label":s(w),onClick:ht(x,["stop"])},[...y[0]||(y[0]=[h("span",{class:"i-mingcute:refresh-2-line","aria-hidden":"true"},null,-1)])],8,Cue)]),_:1},8,["content"])])],8,["to"])):t.native?D("",!0):(g(),E("div",xue,[A(dr,{"component-key":"topBarSwitcher"},{default:I(()=>[A(ns,{content:s(w),placement:"bottom-right"},{default:I(()=>[h("button",{type:"button",class:_e(["top-bar-mode-switcher__button",{"top-bar-mode-switcher__button--white":t.forceWhiteIcon}]),"aria-label":s(w),onClick:x},[...y[1]||(y[1]=[h("span",{class:"i-mingcute:refresh-2-line","aria-hidden":"true"},null,-1)])],10,Eue)]),_:1},8,["content"])]),_:1})]))}}),[["__scopeId","data-v-231a9fc8"]]),Lue={class:"right-side",flex:"inline xl:1 justify-end items-center"},$ue={class:"others",flex:"~ items-center gap-1","px-1":"",text:"$ib-text-1",style:{height:"var(--ib-control-height)"}},Mue={key:0,class:"right-side-item","important-w-auto":""},Rue={key:0,class:"unread-num-dot"},Iue={key:1,class:"unread-dot"},Bue={key:0,class:"unread-num-dot"},Oue={key:1,class:"unread-dot"},Due=["title"],Fue=["title"],Vue={key:0,class:"unread-num-dot"},Nue={key:1,class:"unread-dot"},Uue={key:1,class:"avatar-editing-placeholder","aria-hidden":"true"},zue=st(qe({__name:"TopBarRight",emits:["notificationsClick"],setup(e,{emit:t}){const i=t,o=Mo(),n=O(!1);function a(){n.value=!0,o.closeAllPopups()}const{isLogin:r,userInfo:l,unReadMessage:c,unReadDm:d,newMomentsCount:u,watchLaterCount:m,drawerVisible:f,popupVisible:b,unReadMessageCount:w,hasBCoinToReceive:k}=Fs(o),{syncMomentsState:x,syncSharedData:_,syncUnreadMessageState:y}=o;function v(){y().catch(ge=>{console.error("同步未读消息共享状态失败:",ge)})}const S=O(null),C=O(null),{handleClickTopBarItem:P,setupTopBarItemHoverEvent:T,setupTopBarItemTransformer:F,getTopBarItemHref:B,forceWhiteIcon:L}=Gb(),{isLayoutEditing:q}=rr(),K=H(()=>l.value.mid||Ci()),M=[{key:"moments",supportsBadge:!0},{key:"favorites",supportsBadge:!1},{key:"history",supportsBadge:!1},{key:"watchLater",supportsBadge:!0},{key:"creatorCenter",supportsBadge:!1},{key:"upload",supportsBadge:!1},{key:"notifications",supportsBadge:!0},{key:"pinnedChannels",supportsBadge:!1},{key:"avatar",supportsBadge:!1},{key:"topBarSwitcher",supportsBadge:!1}];function $(){const ge=p.value.topBarComponentsConfig;if(!Array.isArray(ge)){p.value.topBarComponentsConfig=M.map(U=>({key:U.key,visible:!0,badgeType:U.supportsBadge?"number":"none"}));return}const ce=M.filter(U=>!ge.some(oe=>oe.key===U.key)).map(U=>({key:U.key,visible:!0,badgeType:U.supportsBadge?"number":"none"}));ce.length&&(p.value.topBarComponentsConfig=[...ge,...ce])}Ee(()=>p.value.topBarComponentsConfig?.map(ge=>ge.key).join("|"),$,{immediate:!0});const G=T("moments"),N=T("favorites"),W=T("history"),V=T("watchLater"),z=T("upload"),Z=T("notifications"),ae=T("more"),de=T("userPanel");function ie(ge,ce){if(q.value){ge.preventDefault(),ge.stopPropagation();return}P(ge,ce)}function ee(ge){if(q.value){ge.preventDefault(),ge.stopPropagation();return}f.value&&(f.value.notifications=!0)}Ee(q,ge=>{ge&&o.closeAllPopups()}),Ee(b,()=>{q.value&&o.closeAllPopups()},{deep:!0});const Y=O(),X=O(),te=O(),be=O(),we=O(),Ae=O(),We=O(),Qe=O();F("userPanel",Y),F("notifications",X),F("moments",te),F("favorites",be),F("history",we),F("watchLater",Ae),F("upload",We),F("more",Qe),Ee(()=>b.value?.notifications??!1,(ge,ce)=>{ge===void 0||ce===void 0||ce!==void 0&&gT.test(location.href)||ge!==ce&&v()},{immediate:!0}),Ee(()=>f.value?.notifications??!1,(ge,ce)=>{ge!==ce&&v()});const re=Wj();Ee(()=>re.value,(ge,ce)=>{if(r.value){if(!ge){gT.test(location.href)&&!eo()&&v();return}_().catch(U=>{console.error("同步顶栏共享状态失败:",U)}),Pt(()=>{be.value?.refreshFavoriteData?.()})}}),Ee(()=>b.value?.moments??!1,async(ge,ce)=>{ge===void 0||ce===void 0||ge!==ce&&r.value&&(ge?Pt(()=>{te.value&&te.value.initData?.()}):await x())});function J(ge){i("notificationsClick",ge)}const se=H(()=>{if(q.value)return!0;const ge=rn("moments")||rn("favorites")||rn("history")||rn("watchLater")||rn("creatorCenter"),ce=rn("upload")||rn("notifications");return ge&&ce});return(ge,ce)=>(g(),E("div",Lue,[h("div",$ue,[s(r)?D("",!0):(g(),E("div",Mue,[h("a",{href:"https://passport.bilibili.com/login",class:"login",onClick:ce[0]||(ce[0]=U=>ie(U,"login"))},[ce[19]||(ce[19]=h("div",{"i-solar:user-circle-bold-duotone":"",class:"text-xl mr-2"},null,-1)),He(R(ge.$t("topbar.sign_in")),1)])])),s(r)||s(q)?(g(),E(ye,{key:1},[h("div",{class:_e(["hidden lg:flex",{"top-bar-editing-group":s(q)}]),"gap-1":""},[s(q)||s(rn)("moments")?(g(),E("div",{key:0,ref_key:"moments",ref:G,class:_e(["right-side-item",{active:s(b)?.moments}]),onClick:ce[2]||(ce[2]=U=>ie(U,"moments"))},[A(dr,{"component-key":"moments",title:ge.$t("topbar.moments")},{default:I(()=>[s(u)>0&&s(lk)("moments")?(g(),E(ye,{key:0},[s(ck)("moments")?(g(),E("div",Rue,R(s(u)>99?"99+":s(u)),1)):s(dk)("moments")?(g(),E("div",Iue)):D("",!0)],64)):D("",!0),A(or,{class:_e({"white-icon":s(L)}),href:s(B)("moments","https://t.bilibili.com"),title:ge.$t("topbar.moments"),type:"topBar","custom-click-event":s(q)||!s(p).touchScreenOptimization&&s(p).openTopBarItemsInIb&&!s(p).useOriginalBilibiliHomepage,onClick:ce[1]||(ce[1]=U=>ie(U,"moments"))},{default:I(()=>[...ce[20]||(ce[20]=[h("div",{"i-tabler:windmill":""},null,-1)])]),_:1},8,["class","href","title","custom-click-event"]),A(Jt,{name:"slide-in"},{default:I(()=>[s(q)?D("",!0):oi((g(),ue(Ade,{key:0,ref_key:"momentsPopRef",ref:te,class:"ib-popover",onClick:ht(()=>{},["stop"])},null,512)),[[Ui,s(b)?.moments]])]),_:1})]),_:1},8,["title"])],2)):D("",!0),s(q)||s(rn)("favorites")?(g(),E("div",{key:1,ref_key:"favorites",ref:N,class:_e(["right-side-item",{active:s(b)?.favorites}]),onClick:ce[4]||(ce[4]=U=>ie(U,"favorites"))},[A(dr,{"component-key":"favorites",title:ge.$t("topbar.favorites")},{default:I(()=>[A(or,{class:_e({"white-icon":s(L)}),href:s(B)("favorites",`https://space.bilibili.com/${s(K)}/favlist`),title:ge.$t("topbar.favorites"),type:"topBar","custom-click-event":s(q)||!s(p).touchScreenOptimization&&s(p).openTopBarItemsInIb&&!s(p).useOriginalBilibiliHomepage,onClick:ce[3]||(ce[3]=U=>ie(U,"favorites"))},{default:I(()=>[...ce[21]||(ce[21]=[h("div",{"i-mingcute:star-line":""},null,-1)])]),_:1},8,["class","href","title","custom-click-event"]),A(Jt,{name:"slide-in"},{default:I(()=>[(g(),ue(Vh,null,[!s(q)&&s(b)?.favorites?(g(),ue(Zce,{key:0,ref_key:"favoritesPopRef",ref:be,class:"ib-popover",onClick:ht(()=>{},["stop"])},null,512)):D("",!0)],1024))]),_:1})]),_:1},8,["title"])],2)):D("",!0),s(q)||s(rn)("history")?(g(),E("div",{key:2,ref_key:"history",ref:W,class:_e(["right-side-item",{active:s(b)?.history}]),onClick:ce[6]||(ce[6]=U=>ie(U,"history"))},[A(dr,{"component-key":"history",title:ge.$t("topbar.history")},{default:I(()=>[A(or,{class:_e({"white-icon":s(L)}),href:s(B)("history","https://www.bilibili.com/history"),title:ge.$t("topbar.history"),type:"topBar","custom-click-event":s(q)||!s(p).touchScreenOptimization&&s(p).openTopBarItemsInIb&&!s(p).useOriginalBilibiliHomepage,onClick:ce[5]||(ce[5]=U=>ie(U,"history"))},{default:I(()=>[...ce[22]||(ce[22]=[h("div",{"i-mingcute:time-line":""},null,-1)])]),_:1},8,["class","href","title","custom-click-event"]),A(Jt,{name:"slide-in"},{default:I(()=>[!s(q)&&s(b)?.history?(g(),ue(ude,{key:0,ref_key:"historyPopRef",ref:we,class:"ib-popover",onClick:ht(()=>{},["stop"])},null,512)):D("",!0)]),_:1})]),_:1},8,["title"])],2)):D("",!0),s(q)||s(rn)("watchLater")?(g(),E("div",{key:3,ref_key:"watchLater",ref:V,class:_e(["right-side-item",{active:s(b)?.watchLater}]),onClick:ce[8]||(ce[8]=U=>ie(U,"watchLater"))},[A(dr,{"component-key":"watchLater",title:ge.$t("topbar.watch_later")},{default:I(()=>[s(m)>0&&s(lk)("watchLater")?(g(),E(ye,{key:0},[s(ck)("watchLater")?(g(),E("div",Bue,R(s(m)>99?"99+":s(m)),1)):s(dk)("watchLater")?(g(),E("div",Oue)):D("",!0)],64)):D("",!0),A(or,{class:_e({"white-icon":s(L)}),href:s(B)("watchLater","https://www.bilibili.com/watchlater/list"),title:ge.$t("topbar.watch_later"),type:"topBar","custom-click-event":s(q)||!s(p).touchScreenOptimization&&s(p).openTopBarItemsInIb&&!s(p).useOriginalBilibiliHomepage,onClick:ce[7]||(ce[7]=U=>ie(U,"watchLater"))},{default:I(()=>[...ce[23]||(ce[23]=[h("div",{"i-mingcute:carplay-line":""},null,-1)])]),_:1},8,["class","href","title","custom-click-event"]),A(Jt,{name:"slide-in"},{default:I(()=>[!s(q)&&s(b)?.watchLater?(g(),ue(Sue,{key:0,ref_key:"watchLaterPopRef",ref:Ae,class:"ib-popover",onAddOpenTabs:a,onClick:ht(()=>{},["stop"])},null,512)):D("",!0)]),_:1})]),_:1},8,["title"])],2)):D("",!0),s(q)||s(rn)("creatorCenter")?(g(),E("div",{key:4,class:"right-side-item",onClick:ce[10]||(ce[10]=U=>ie(U,"creatorCenter"))},[A(dr,{"component-key":"creatorCenter",title:ge.$t("topbar.creative_center")},{default:I(()=>[h("a",{class:_e({"white-icon":s(L)}),href:"https://member.bilibili.com/platform/home",target:"_blank",title:ge.$t("topbar.creative_center"),onClick:ce[9]||(ce[9]=U=>ie(U,"creatorCenter"))},[...ce[24]||(ce[24]=[h("div",{"i-mingcute:bulb-line":""},null,-1)])],10,Due)]),_:1},8,["title"])])):D("",!0)],2),h("div",{ref_key:"more",ref:ae,class:_e(["right-side-item lg:!hidden flex",{active:s(b)?.more}]),"data-layout-edit-target":"topbar-more","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"topbar","data-layout-settings-title-key":"settings.topbar_actions",onClick:ce[12]||(ce[12]=U=>s(P)(U,"more"))},[h("a",{class:_e({"white-icon":s(L)}),title:"More"},[...ce[25]||(ce[25]=[h("div",{"i-mingcute:menu-line":""},null,-1)])],2),A(Jt,{name:"slide-in"},{default:I(()=>[oi(A(Mde,{ref_key:"morePopRef",ref:Qe,class:"ib-popover",onClick:ht(()=>{},["stop"]),onIbPageClick:ce[11]||(ce[11]=(U,oe)=>s(P)(U,oe))},null,512),[[Ui,s(b)?.more]])]),_:1})],2),h("div",{class:_e(["hidden lg:flex",{"top-bar-editing-group":s(q)}]),"gap-1":"","items-center":""},[s(se)?(g(),E("div",{key:0,class:_e({"white-icon":s(L)}),"w-2px":"","h-16px":"",bg:"$ib-border-color","mx-1":"",rounded:"$ib-radius-sm"},null,2)):D("",!0),s(q)||s(rn)("upload")?(g(),E("div",{key:1,ref_key:"upload",ref:z,class:_e(["right-side-item",{active:s(b)?.upload}]),onClick:ce[14]||(ce[14]=U=>ie(U,"upload"))},[A(dr,{"component-key":"upload",title:ge.$t("topbar.upload")},{default:I(()=>[h("a",{class:_e(["upload",{"white-icon":s(L)}]),href:"https://member.bilibili.com/platform/upload/video/frame",target:"_blank",title:ge.$t("topbar.upload"),onClick:ce[13]||(ce[13]=U=>ie(U,"upload"))},[...ce[26]||(ce[26]=[h("div",{"i-mingcute:upload-line":"","flex-shrink-0":""},null,-1)])],10,Fue),A(Jt,{name:"slide-in"},{default:I(()=>[!s(q)&&s(b)?.upload?(g(),ue(Ude,{key:0,ref_key:"uploadPopRef",ref:We,class:"ib-popover",onClick:ht(()=>{},["stop"])},null,512)):D("",!0)]),_:1})]),_:1},8,["title"])],2)):D("",!0),s(q)||s(rn)("notifications")?(g(),E("div",{key:2,ref_key:"notifications",ref:Z,class:_e(["right-side-item",{active:s(b)?.notifications}]),onClick:ce[15]||(ce[15]=U=>ie(U,"notifications"))},[A(dr,{"component-key":"notifications",title:ge.$t("topbar.notifications")},{default:I(()=>[s(w)>0&&s(lk)("notifications")?(g(),E(ye,{key:0},[s(ck)("notifications")?(g(),E("div",Vue,R(s(w)>99?"99+":s(w)),1)):s(dk)("notifications")?(g(),E("div",Nue)):D("",!0)],64)):D("",!0),A(or,{href:s(p).openNotificationsPageAsDrawer?void 0:"https://message.bilibili.com",class:_e({"white-icon":s(L)}),title:ge.$t("topbar.notifications"),type:"topBar","custom-click-event":s(q)||s(p).openNotificationsPageAsDrawer,onClick:ee},{default:I(()=>[...ce[27]||(ce[27]=[h("div",{"i-tabler:bell":""},null,-1)])]),_:1},8,["href","class","title","custom-click-event"]),A(Jt,{name:"slide-in"},{default:I(()=>[!s(q)&&s(b)?.notifications?(g(),ue(Dde,{key:0,ref_key:"notificationsPopRef",ref:X,class:"ib-popover","un-read-message":s(c),"un-read-dm":s(d),onClick:ht(()=>{},["stop"]),onItemClick:J},null,8,["un-read-message","un-read-dm"])):D("",!0)]),_:1})]),_:1},8,["title"])],2)):D("",!0)],2)],64)):D("",!0),s(q)||s(r)&&s(rn)("avatar")?(g(),E("div",{key:2,ref_key:"avatar",ref:de,class:_e([{hover:s(b)?.userPanel},"avatar right-side-item"]),onClick:ce[17]||(ce[17]=U=>ie(U,"userPanel"))},[A(dr,{"component-key":"avatar",title:ge.$t("settings.topbar_user_menu")},{default:I(()=>[s(r)?(g(),E(ye,{key:0},[s(k)&&s(p).showBCoinReceiveReminder?(g(),E("div",{key:0,class:_e(["unread-dot avatar-dot",{hover:s(b)?.userPanel}])},null,2)):D("",!0),A(or,{ref_key:"avatarImg",ref:S,href:`https://space.bilibili.com/${s(K)}`,type:"topBar","custom-click-event":s(q),class:_e(["avatar-img",{hover:s(b)?.userPanel}]),style:dt({backgroundImage:`url(${s(l).face?s(Mn)(s(l).face):""})`}),onClick:ce[16]||(ce[16]=U=>ie(U,"userPanel"))},null,8,["href","custom-click-event","class","style"]),h("div",{ref_key:"avatarShadow",ref:C,class:_e(["avatar-shadow",{hover:s(b)?.userPanel}]),style:dt({backgroundImage:`url(${s(l).face?s(Mn)(s(l).face):""})`})},null,6),s(l).vip?.status===1?(g(),E("svg",{key:1,class:_e(["vip-img",{hover:s(b)?.userPanel}]),style:dt({opacity:s(b)?.userPanel?1:0,background:`url(${s(ro).runtime.getURL("/assets/big-vip.svg")}) center / contain no-repeat`}),w:"28%",h:"28%","z-1":"",pos:"absolute bottom-16px right-12px","duration-300":""},null,6)):D("",!0),A(Jt,{name:"slide-in"},{default:I(()=>[!s(q)&&s(b)?.userPanel?(g(),ue(uue,{key:0,ref_key:"avatarPopRef",ref:Y,"user-info":s(l),"after:h":"!0",class:"ib-popover",pos:"!left-auto !right-0",transform:"!translate-x-0",onClick:ht(()=>{},["stop"])},null,8,["user-info"])):D("",!0)]),_:1})],64)):(g(),E("div",Uue,[...ce[28]||(ce[28]=[h("div",{"i-mingcute:user-3-line":""},null,-1)])]))]),_:1},8,["title"])],2)):D("",!0),s(q)||!1?(g(),ue(vk,{key:3,"force-white-icon":s(L)},null,8,["force-white-icon"])):D("",!0)]),s(n)?(g(),ue($ce,{key:0,onClose:ce[18]||(ce[18]=U=>n.value=!1)})):D("",!0)]))}}),[["__scopeId","data-v-bda8229c"]]),Hue={flex:"inline 1 md:justify-center items-center",w:"full","data-top-bar-search":""},Wue=st(qe({__name:"TopBarSearch",props:{forceVisible:{type:Boolean,default:!1},editMode:{type:Boolean,default:!1}},setup(e){const t=e,{showSearchBar:i,forceWhiteIcon:o}=Gb(),n=Mo(),{searchKeyword:a}=Fs(n),r=H(()=>o.value&&p.value.enableFrostedGlass),l=H(()=>r.value?"white":"var(--ib-text-1)"),c=H(()=>r.value?"color-mix(in oklab, white, transparent 45%)":"var(--ib-text-3)"),d=H(()=>({"--b-search-bar-max-width":"100%","--b-search-bar-height":"var(--ib-top-bar-primary-control-height, 46px)","--b-search-bar-normal-color":p.value.enableFrostedGlass?"color-mix(in oklab, var(--ib-elevated-solid), transparent 60%)":"var(--ib-elevated)","--b-search-bar-hover-color":"var(--ib-elevated)","--b-search-bar-focus-color":"var(--ib-elevated)","--b-search-bar-normal-icon-color":l.value,"--b-search-bar-normal-text-color":l.value,"--b-search-bar-hover-text-color":"var(--ib-text-1)","--b-search-bar-focus-text-color":"var(--ib-text-1)","--b-search-bar-normal-placeholder-color":c.value,"--b-search-bar-hover-placeholder-color":"var(--ib-text-3)","--b-search-bar-focus-placeholder-color":"var(--ib-text-3)"})),u=H(()=>"navigate");function m(f){t.editMode||(a.value=f)}return(f,b)=>{const w=Et("SearchBar");return g(),E("div",Hue,[A(Jt,{name:"slide-out"},{default:I(()=>[s(i)||t.forceVisible?(g(),ue(w,{key:0,modelValue:s(a),"onUpdate:modelValue":b[0]||(b[0]=k=>si(a)?a.value=k:null),class:"search-bar",style:dt(d.value),"show-hot-search":s(p).showHotSearchInTopBar,"search-behavior":t.editMode?"stay":u.value,"top-bar-mode":!0,onSearch:m},null,8,["modelValue","style","show-hot-search","search-behavior"])):D("",!0)]),_:1})])}}}),[["__scopeId","data-v-934ed762"]]),que={class:"top-bar-header__search-content","data-top-bar-search-content":""},jue={key:0,class:"top-bar-header__search-control"},HL=16,Kue=.1,Gue=.2,Yue=.24,Zue=120,Xue=st(qe({__name:"TopBarHeader",props:{reachTop:{type:Boolean},isDark:{type:Boolean}},setup(e){const t=e,{forceWhiteIcon:i,hasPageBackdrop:o,handleNotificationsItemClick:n}=Gb(),{isLayoutEditing:a}=rr(),{activatedPage:r,scrollTop:l}=Mi(),c=Zf("(max-width: 767px)"),d=H(()=>!a.value||r.value!==Rt.Search);function u(we){return Array.from({length:HL},(Ae,We)=>{const Qe=We/(HL-1),re=(1+Math.cos(Math.PI*Qe))/2;return[+(Qe*100).toFixed(1),we*re]})}function m(we,Ae){return`linear-gradient(to bottom, ${u(Ae).map(([Qe,re])=>`${we(+re.toFixed(2))} ${Qe}%`).join(", ")})`}function f(we){return`linear-gradient(to bottom, rgb(0 0 0 / 100%) 0%, ${u(100).map(([Ae,We])=>{const Qe=+(Ae/100).toFixed(4);return`rgb(0 0 0 / ${+We.toFixed(2)}%) calc(var(${we}) + ${Qe} * (100% - var(${we})))`}).join(", ")})`}const b=f("--overlay-mask-plateau-frosted"),w=f("--overlay-mask-plateau-scrolled");function k(we){const Ae=Math.min(1,Math.max(0,we));return Ae*Ae*(3-2*Ae)}const x=H(()=>k(l.value/Zue)),_=H(()=>p.value.topBarStyle==="transparent"||p.value.topBarStyle==="expTransparent"),y=H(()=>o.value?m(we=>`rgb(0 0 0 / ${we}%)`,60):m(we=>`color-mix(in oklab, var(--ib-bg), transparent ${+(100-we).toFixed(2)}%)`,80)),v=H(()=>i.value||t.isDark);function S(we){return v.value?`rgb(0 0 0 / ${we})`:`rgb(255 255 255 / ${we})`}const C=H(()=>S(Kue)),P=H(()=>({backgroundColor:C.value,backdropFilter:"var(--ib-filter-glass-1)",WebkitBackdropFilter:"var(--ib-filter-glass-1)",maskImage:b,WebkitMaskImage:b})),T=H(()=>({background:y.value,opacity:.8+.2*x.value,height:p.value.enableFrostedGlass?"var(--ib-top-bar-height)":"calc(var(--ib-top-bar-height) + var(--ib-space-4))"})),F=H(()=>({opacity:(p.value.enableFrostedGlass?Gue:Yue)*x.value,maskImage:w,WebkitMaskImage:w})),B=H(()=>!q1.includes(p.value.topBarStyle)),L=H(()=>({background:`linear-gradient(to bottom, ${i.value?"rgb(0 0 0 / 60%), rgb(0 0 0 / 40%) calc(var(--ib-top-bar-height) / 2)":"color-mix(in oklab, var(--ib-bg), transparent 20%), color-mix(in oklab, var(--ib-bg), transparent 40%) calc(var(--ib-top-bar-height) / 2)"}, transparent)`,opacity:.8+.2*x.value,height:"var(--ib-top-bar-height)"})),q=H(()=>`blur(${Math.min(Df,Math.max(Of,p.value.frostedGlassBlurIntensity))}px)`),K=H(()=>({...p.value.enableFrostedGlass?{backdropFilter:q.value}:{},backgroundColor:"transparent",opacity:p.value.enableFrostedGlass&&!_.value?x.value:0})),M=H(()=>!B.value&&p.value.enableFrostedGlass?"var(--ib-theme-color-20)":"var(--ib-theme-color-10)"),$=O(null),G=O(null),N=O(null),W=O(null),V=O(0),z=O(0),Z=O(0),ae=O(0),de=O(!1);let ie=null,ee=null;function Y(){ie&&ie.disconnect(),ie=new ResizeObserver(we=>{for(const Ae of we){const We=Ae.contentRect.width;Ae.target===$.value?V.value=We:Ae.target===G.value?z.value=We:Ae.target===N.value?(Z.value=We,be()):Ae.target===W.value&&(ae.value=We)}}),$.value&&ie.observe($.value),G.value&&ie.observe(G.value),N.value&&ie.observe(N.value)}Ee(W,(we,Ae)=>{ie&&(Ae&&ie.unobserve(Ae),we&&ie.observe(we))}),ri(()=>{ie?.disconnect(),ie=null,ee!==null&&cancelAnimationFrame(ee)}),Cm(N,()=>{be()},{childList:!0,subtree:!0}),Ht(()=>{V.value=$.value?.offsetWidth??0,z.value=G.value?.offsetWidth??0,Z.value=N.value?.offsetWidth??0,be(),Y(),ee=requestAnimationFrame(()=>{ee=requestAnimationFrame(()=>{de.value=!0,ee=null})})});const X=H(()=>!Z.value||!ae.value?0:Math.max(0,(Z.value-ae.value)/2)),te=H(()=>{if(c.value)return 0;const we=(z.value-V.value)/2,Ae=X.value;return Ae?Math.min(Math.max(we,-Ae),Ae):0});function be(){const we=N.value?.querySelector("[data-top-bar-search-content]");W.value=we??null,ae.value=we?.offsetWidth??0}return(we,Ae)=>(g(),E("main",{class:_e(["top-bar-header",{"top-bar-header--editing":s(a)}]),"max-w":"$ib-page-max-width",grid:"~ cols-[auto_1fr_auto] items-center gap-4",p:"x-12","m-auto":"",h:"$ib-top-bar-height"},[B.value?(g(),E(ye,{key:0},[h("div",{class:_e(["top-bar-header__legacy-mask",{"top-bar-header__legacy-mask--glass":s(p).enableFrostedGlass}]),style:dt(K.value)},null,6),h("div",{class:"top-bar-header__fog",style:dt(L.value)},null,4)],64)):(g(),E(ye,{key:1},[s(p).enableFrostedGlass?(g(),E("div",{key:0,class:"top-bar-header__glass-overlay",style:dt(P.value)},null,4)):D("",!0),h("div",{class:"top-bar-header__fog",style:dt(T.value)},null,4)],64)),we.isDark?(g(),E("div",{key:2,class:"top-bar-header__scrolled-shade",style:dt(F.value)},null,4)):D("",!0),A(Jt,{name:"fade"},{default:I(()=>[s(p).showTopBarThemeColorGradient&&we.reachTop&&we.isDark?(g(),E("div",{key:0,pos:"absolute top-0 left-0","w-full":"",h:"$ib-top-bar-height","pointer-events-none":"",style:dt({background:`linear-gradient(to bottom, ${M.value}, transparent)`})},null,4)):D("",!0)]),_:1}),h("div",{ref_key:"leftSection",ref:$,class:"top-bar-header__side top-bar-header__side--left"},[A(kce,{"force-white-icon":s(i)},null,8,["force-white-icon"])],512),h("div",{ref_key:"searchSection",ref:N,class:_e(["top-bar-header__search",{"top-bar-header__search--transition-enabled":de.value}]),style:dt({transform:`translateX(${te.value}px)`})},[h("div",que,[d.value?(g(),E("div",jue,[A(dr,{"component-key":"search",title:we.$t("settings.show_hot_search_in_top_bar")},{default:I(()=>[A(Wue,{"force-visible":s(a)&&s(r)!==s(Rt).Search,"edit-mode":s(a)},null,8,["force-visible","edit-mode"])]),_:1},8,["title"])])):D("",!0)])],6),h("div",{ref_key:"rightSection",ref:G,class:"top-bar-header__side top-bar-header__side--right"},[A(zue,{onNotificationsClick:s(n)},null,8,["onNotificationsClick"])],512)],2))}}),[["__scopeId","data-v-004f3aeb"]]),Que={class:"top-bar-container"},WL=".nav-bar.space-navbar",Jue=120,qL="ib-original-video-top-bar-controlled",jL="ib-original-video-top-bar-hidden",KL=20,GL=20,eme=15e3,tme=Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"TopBar",setup(e,{expose:t}){const{activatedPage:i,reachTop:o}=Mi(),n=Mo(),{forceWhiteIcon:a}=Gb(),r=[".fixed-author-header",".fixed-top-header"],l=r.join(","),{isDark:c}=Wa(),{isLayoutEditing:d}=rr(),u=O(!1),m=O(!0),f=O(!1),b=O(!1),w=O(null),k=O(null),x=O(!0),_=O(!0);Ee(w,Q=>{Q||(x.value=!0)}),Ee(k,Q=>{Q||(_.value=!0)});const y=O(window.location.href);function v(){y.value!==window.location.href&&(y.value=window.location.href,be(),Se())}let S=null,C=null,P=!1,T=!1;function F(){S&&(clearTimeout(S),S=null)}function B(){C&&(clearTimeout(C),C=null)}function L(){P||T||(P=!0,queueMicrotask(()=>{P=!1,v()}))}const q=H(()=>Object.values(n.popupVisible).some(Q=>Q));function K(){return document.documentElement.classList.contains(Rd)}function M(){const Q=!b.value&&m.value&&(!f.value||q.value);u.value=!Q,n.setTopBarVisible(Q),$(Q),na.emit(qj,Q)}function $(Q){const ve=!K()&&po()&&Fd(p.value.enableTopBarModule,p.value.enableTopBar,p.value.useOriginalBilibiliTopBar)&&p.value.videoPageTopBarConfig!==Jo.ShowOnMouse;document.documentElement.classList.toggle(qL,ve),document.documentElement.classList.toggle(jL,ve&&!Q)}const G=H(()=>(y.value,p.value.useOriginalBilibiliTopBar?!1:(po()&&!K()?p.value.videoPageTopBarConfig:p.value.otherPageTopBarConfig)===Jo.ShowOnMouse)),N=H(()=>(y.value,ki()&&!p.value.useOriginalBilibiliHomepage&&i.value===Rt.Home&&p.value.fixedHomeTabsOnHomePage));function W(){if(!b.value&&G.value){if(B(),!x.value||q.value){F(),Y(!0);return}if(!_.value){!u.value||!N.value?(F(),Y(!0)):S||(S=window.setTimeout(()=>{S=null,!b.value&&G.value&&!_.value&&Y(!0)},Jue));return}F(),u.value||(C=window.setTimeout(()=>{C=null,!q.value&&x.value&&_.value&&Y(!1)},500))}}Ee([x,_,N],W),Ee(q,()=>{W(),M()}),Ee(f,()=>{M()}),Ee([()=>p.value.enableTopBar,()=>p.value.useOriginalBilibiliTopBar,()=>p.value.videoPageTopBarConfig,()=>p.value.otherPageTopBarConfig],()=>be());const V=O(0),z=O(0),Z=O(0);let ae=null,de=null;function ie(Q){!Number.isFinite(Q)||Q===0||(V.value=Math.max(0,V.value+Q),z.value=Math.max(0,z.value+Q),Z.value=Math.max(0,Z.value+Q))}function ee(Q){if(typeof Q=="number")V.value=Q;else if(!ki()||p.value.useOriginalBilibiliHomepage)V.value=document.documentElement.scrollTop;else{console.warn("[TopBar Performance] Missing scrollTop parameter from OVERLAY_SCROLL_BAR_SCROLL event");return}Td()&&me();const ve=V.value-z.value,Oe=()=>{z.value=V.value};if(po()){const xe=p.value.videoPageTopBarConfig;if(xe===Jo.AlwaysShow){Oe();return}if(xe===Jo.AlwaysHide){Oe();return}if(xe===Jo.ShowOnMouse){Oe();return}xe===Jo.ShowOnScroll&&(V.value===0?X(!0,ve):!u.value&&ve<0||u.value&&ve>0?Z.value=V.value:!u.value&&ve>0&&V.value-Z.value>KL?X(!1,ve):u.value&&ve<0&&Z.value-V.value>GL&&X(!0,ve)),Oe()}else{if(G.value){Oe();return}if(V.value===0){X(!0,ve),Oe();return}(Td()||p.value.otherPageTopBarConfig===Jo.ShowOnScroll)&&(!u.value&&ve<0||u.value&&ve>0?Z.value=V.value:!u.value&&ve>0&&V.value-Z.value>KL?X(!1,ve):u.value&&ve<0&&Z.value-V.value>GL&&X(!0,ve)),Oe()}}function Y(Q){m.value=Q,M()}function X(Q,ve){Z.value=V.value,Y(Q),te(!u.value,ve)}function te(Q,ve){na.emit(jj,{visible:Q,scrollTop:V.value,scrollDelta:ve})}function be(){if(K()){M(),we();return}F(),B(),Y(!G.value&&!(po()&&p.value.videoPageTopBarConfig===Jo.AlwaysHide)),we(),z.value=V.value,Z.value=V.value,!(po()&&p.value.videoPageTopBarConfig!==Jo.ShowOnScroll)&&(ki()&&!p.value.useOriginalBilibiliHomepage?(ae=Q=>{ee(Q)},de=ie,na.on(El,ae),na.on(Bw,de)):window.addEventListener("scroll",ee))}function we(){window.removeEventListener("scroll",ee),ae&&(na.off(El,ae),ae=null),de&&(na.off(Bw,de),de=null)}function Ae(Q){const ve=window.getComputedStyle(Q);return ve.display!=="none"&&ve.visibility!=="hidden"&&Number.parseFloat(ve.opacity)!==0&&Q.offsetWidth>0&&Q.offsetHeight>0}function We(){if(!Td())return!1;const Q=document.querySelector(WL);if(!Q||!Ae(Q)||window.getComputedStyle(Q).position!=="sticky")return!1;const Oe=Q.getBoundingClientRect();return Oe.top<=1&&Oe.bottom>0}function Qe(){b.value=gn();const Q=!Td()&&r.some(ve=>{const Oe=document.querySelector(ve);return Oe?Ae(Oe):!1});f.value=Q||We(),M()}function re(){const Q=gn();b.value!==Q&&(b.value=Q,M())}let J,se,ge,ce=!1,U,oe=0;function le(){return Td()||location.hostname==="t.bilibili.com"&&/^\/\d+/.test(location.pathname)||location.hostname==="www.bilibili.com"&&(/^\/read\/cv\d+/.test(location.pathname)||/^\/opus\/\d+/.test(location.pathname))}function fe(){return Td()?"#app":location.hostname==="t.bilibili.com"||location.pathname.startsWith("/opus/")?"#opus-detail-app, #app":"#app, #App, .article-container, .page-content"}function De(){const Q=fe();return document.querySelector(ke())?.closest(Q)??document.querySelector(Q)}function ke(){return Td()?WL:l}function me(){ge!==void 0||T||(ge=requestAnimationFrame(()=>{ge=void 0,Qe()}))}function Le(Q){return Q instanceof Element&&(Q.matches(ke())||!!Q.querySelector(ke()))}function $e(){ce||T||(ce=!0,queueMicrotask(()=>{ce=!1,T||Se()}))}function Be(){U&&(clearTimeout(U),U=void 0),oe=0}function Ne(){U||T||(oe||(oe=Date.now()+eme),!(Date.now()>=oe)&&(U=setTimeout(()=>{if(U=void 0,!le()){Be();return}document.querySelector(ke())?Se():Ne()},500)))}function Se(){if(T)return;if(J?.disconnect(),J=void 0,!le()){Be(),f.value=!1,b.value=gn(),M();return}const Q=De();if(J=new MutationObserver(Oe=>{const xe=Oe.some(et=>et.type==="attributes");(!Q?.isConnected||Oe.some(et=>et.type==="childList"&&(Array.from(et.addedNodes).some(Le)||Array.from(et.removedNodes).some(Le)))||xe)&&($e(),me())}),!Q){J.observe(document.body,{childList:!0});return}const ve=Array.from(document.querySelectorAll(ke()));if(!ve.length)J.observe(Q,{childList:!0,subtree:!0}),Ne();else{Be();for(const Oe of ve){let xe=Oe;for(;xe&&(J.observe(xe,{childList:!0,attributes:!0,attributeFilter:["class","style"]}),xe!==Q);)xe=xe.parentElement}}Q.parentElement&&J.observe(Q.parentElement,{childList:!0}),me()}function he(Q){!p.value.touchScreenOptimization||!q.value||Q.composedPath().some(Oe=>Oe instanceof Element&&Oe.matches(".logo, .right-side-item, .home-button, .ib-popover, [data-top-bar-panel-anchor]"))||n.closeAllPopups()}Ht(()=>{Pt(()=>{T||(be(),Se(),se=new MutationObserver(re),se.observe(document.body,{attributes:!0,attributeFilter:["class"]}),window.addEventListener("pushstate",L),window.addEventListener("replacestate",L),window.addEventListener("popstate",L),window.addEventListener("hashchange",L),window.addEventListener("pageshow",L),L(),document.addEventListener("click",he),document.addEventListener("visibilitychange",Ce))})});function Ce(){document.hidden||(L(),me())}return vn(()=>{T=!0,F(),B(),J?.disconnect(),se?.disconnect(),Be(),ge!==void 0&&(cancelAnimationFrame(ge),ge=void 0),we(),n.closeAllPopups(),n.drawerVisible.notifications=!1,document.removeEventListener("click",he),document.removeEventListener("visibilitychange",Ce),window.removeEventListener("pushstate",L),window.removeEventListener("replacestate",L),window.removeEventListener("popstate",L),window.removeEventListener("hashchange",L),window.removeEventListener("pageshow",L),document.documentElement.classList.remove(qL,jL)}),ga("/",Q=>{const ve=Q.target;if(ve&&(["INPUT","TEXTAREA"].includes(ve.tagName)||ve.isContentEditable))return;const Oe=Eb(document);Oe&&(["INPUT","TEXTAREA"].includes(Oe.tagName)||Oe.isContentEditable)||(Q.preventDefault(),F(),B(),Y(!0))}),ga("Escape",Q=>{q.value&&(Q.preventDefault(),n.closeAllPopups())}),t({toggleTopBarVisible:Y,handleScroll:ee}),(Q,ve)=>(g(),E("div",Que,[!b.value&&G.value&&!s(d)?(g(),E("div",{key:0,ref_key:"topAreaTarget",ref:k,class:_e(["top-area-listener",{"top-area-listener--compact":N.value}]),onPointerenter:ve[0]||(ve[0]=Oe=>_.value=!1),onPointerleave:ve[1]||(ve[1]=Oe=>_.value=!0)},null,34)):D("",!0),A(Jt,{name:"top-bar"},{default:I(()=>[s(n).showTopBar||s(d)?(g(),E("header",{key:0,ref_key:"headerTarget",ref:w,class:_e(["top-bar",{hide:u.value&&!s(d),"force-white-icon":s(a)}]),"data-layout-edit-target":"topbar-component","data-layout-edit-direct":"","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"topbar","data-layout-settings-title-key":"settings.topbar_visibility",onPointerenter:ve[3]||(ve[3]=Oe=>x.value=!1),onPointerleave:ve[4]||(ve[4]=Oe=>x.value=!0)},[!s(d)||!s(p).useOriginalBilibiliTopBar?(g(),ue(Xue,{key:0,"force-white-icon":s(a),"reach-top":s(o),"is-dark":s(c)},null,8,["force-white-icon","reach-top","is-dark"])):D("",!0),s(p).openNotificationsPageAsDrawer?(g(),ue(Vh,{key:1},[s(n).drawerVisible.notifications?(g(),ue(qle,{key:0,url:s(n).notificationsDrawerUrl,onClose:ve[2]||(ve[2]=Oe=>s(n).drawerVisible.notifications=!1)},null,8,["url"])):D("",!0)],1024)):D("",!0)],34)):D("",!0)]),_:1}),s(Fd)(s(p).enableTopBarModule,s(p).enableTopBar,s(p).useOriginalBilibiliTopBar)&&!1?(g(),ue(vk,{key:1,native:""})):D("",!0)]))}}),[["__scopeId","data-v-186523c5"]])},Symbol.toStringTag,{value:"Module"})),ime={key:0,class:"live-badge"},d_=st(qe({__name:"UserAvatarLink",props:{mid:{},name:{},liveStatus:{},roomid:{}},setup(e){const t=e,{t:i}=At(),o=H(()=>t.liveStatus===1&&t.roomid&&t.roomid>0?`https://live.bilibili.com/${t.roomid}`:`https://space.bilibili.com/${t.mid}`);return(n,a)=>(g(),ue(or,{href:o.value,title:n.liveStatus===1?`${n.name} · ${s(i)("user_card.live_now")}`:n.name,type:"videoCard","stop-propagation":"",class:_e(["user-avatar-link",{"is-live":n.liveStatus===1}])},{default:I(()=>[hi(n.$slots,"default",{},void 0,!0),n.liveStatus===1?(g(),E("span",ime,R(s(i)("user_card.live_now")),1)):D("",!0)]),_:3},8,["href","title","class"]))}}),[["__scopeId","data-v-bc6cd610"]]),ome=Object.freeze(Object.defineProperty({__proto__:null,default:d_},Symbol.toStringTag,{value:"Module"})),nme={key:0,class:"user-card cursor-pointer compact",relative:"",flex:"","align-items-center":"","gap-3":"","p-3":"",bg:"$ib-elevated",rounded:"$ib-radius",cursor:"pointer"},ame={relative:"",flex:"","items-center":"","gap-5":"","w-full":"","pointer-events-none":""},rme=["src","alt"],sme={key:0,class:"bili-avatar-icon bili-avatar-right-icon bili-avatar-icon-business bili-avatar-size-86"},lme={key:1,class:"bili-avatar-icon bili-avatar-right-icon bili-avatar-icon-personal bili-avatar-size-86"},cme={flex:"~ col gap-2","flex-1":"","min-w-0":""},dme={flex:"","items-center":"","gap-2":""},ume={class:"username",text:"base $ib-text-1","font-medium":"",truncate:""},mme=["innerHTML"],pme={key:1,class:"gender-icon gender-male"},fme={key:2,class:"gender-icon gender-female"},bme={class:"sign-compact-single",text:"sm $ib-text-2",truncate:""},gme={key:0,flex:"","items-center":"","gap-3":"",text:"xs $ib-text-3"},hme={key:0,flex:"","items-center":"","gap-1":""},vme={key:1,flex:"","items-center":"","gap-1":""},_me={key:1,flex:"","items-center":""},yme=["disabled"],wme=["src","alt"],kme={class:"user-info","flex-1":"","min-w-0":""},Sme={flex:"","items-center":"","gap-2":"","mb-1":""},Pme={class:"username",text:"base $ib-text-1","font-medium":"",truncate:""},Cme={key:0,class:"verify-badge",flex:"","items-center":"","gap-1":"",text:"xs $ib-theme-color",bg:"$ib-theme-color-20","px-2":"","py-0.5":"","rounded-full":""},xme={key:0,class:"sign",text:"sm $ib-text-2","line-clamp-1":""},Eme={class:"stats",flex:"","items-center":"","gap-3":"",text:"xs $ib-text-3","mt-1":""},Tme={key:0},Ame={key:1},Lme={key:1,class:"sample-list"},$me=["href"],Mme={class:"sample-cover"},Rme=["src","alt"],Ime={key:1,class:"sample-duration"},Bme={key:2,class:"sample-play"},Ome=["title"],_k=st(qe({__name:"UserCard",props:{mid:{},name:{},face:{},sign:{},fans:{},videos:{},level:{},gender:{},isVerified:{type:Boolean},verifyInfo:{},horizontal:{type:Boolean,default:!1},samples:{default:()=>[]},isFollowed:{default:0},showFollowButton:{type:Boolean,default:!0},compact:{type:Boolean,default:!1},liveStatus:{},roomid:{}},emits:["followStateChanged"],setup(e,{emit:t}){const i=e,o=t,{locale:n,t:a}=At(),r=Lc();Km(()=>[i.mid]);const l=H(()=>(i.samples||[]).slice(0,7)),c=O(i.isFollowed===1),d=H(()=>r.getFollowing(i.mid)??c.value),u=O(!1);Ee(()=>i.isFollowed,_=>{c.value=_===1});const m=H(()=>u.value?"...":d.value?a("user_card.followed"):`+ ${a("user_card.follow")}`),f=[Zb,uk,mk,pk,fk,bk,gk];function b(_){return f[_]||Zb}function w(_){return new Intl.NumberFormat(n.value,{maximumFractionDigits:1,notation:(_||0)>=1e4?"compact":"standard"}).format(_||0)}function k(){window.open(`https://space.bilibili.com/${i.mid}`,"_blank")}async function x(_){if(_.stopPropagation(),u.value)return;const y=!d.value,v=r.accountMid;try{u.value=!0;const S=xi(),C=y?1:2,P=await it.user.relationModify({fid:String(i.mid),act:C,re_src:11,csrf:S});if(P.code===0){if(!r.setFollowing(i.mid,y,v))return;c.value=y,o("followStateChanged",i.mid,y)}else console.error("关注操作失败:",P.message)}catch(S){console.error("关注操作出错:",S)}finally{u.value=!1}}return(_,y)=>_.compact?(g(),E("div",nme,[A(or,{href:`https://space.bilibili.com/${_.mid}`,title:_.name,"aria-label":_.name,type:"videoCard",absolute:"","inset-0":""},null,8,["href","title","aria-label"]),h("div",ame,[A(d_,{mid:_.mid,name:_.name,"live-status":_.liveStatus,roomid:_.roomid,class:"avatar-wrapper-compact"},{default:I(()=>[h("img",{src:_.face,alt:_.name,class:"avatar","w-24":"","h-24":"","rounded-full":"","object-cover":""},null,8,rme),_.isVerified&&_.verifyInfo&&_.verifyInfo.includes("官方")?(g(),E("span",sme)):_.isVerified&&_.verifyInfo?(g(),E("span",lme)):D("",!0)]),_:1},8,["mid","name","live-status","roomid"]),h("div",cme,[h("div",dme,[h("div",ume,R(_.name),1),_.level!==void 0?(g(),E("div",{key:0,class:"user-level-icon",innerHTML:s(Wd).sanitize(b(_.level))},null,8,mme)):D("",!0),_.gender===1?(g(),E("div",pme,[...y[2]||(y[2]=[h("div",{"i-tabler:gender-male":""},null,-1)])])):_.gender===2?(g(),E("div",fme,[...y[3]||(y[3]=[h("div",{"i-tabler:gender-female":""},null,-1)])])):D("",!0)]),h("div",bme,R(_.sign||s(a)("user_card.empty_bio")),1),_.fans||_.videos?(g(),E("div",gme,[_.videos?(g(),E("div",hme,[y[4]||(y[4]=h("div",{"i-tabler:video":"","w-3.5":"","h-3.5":""},null,-1)),h("span",null,R(s(a)("user_card.submissions",{count:w(_.videos)})),1)])):D("",!0),_.fans?(g(),E("div",vme,[y[5]||(y[5]=h("div",{"i-tabler:users":"","w-3.5":"","h-3.5":""},null,-1)),h("span",null,R(s(a)("user_card.followers",{count:w(_.fans)})),1)])):D("",!0)])):D("",!0),_.showFollowButton?(g(),E("div",_me,[h("button",{class:_e(["follow-button-compact",{followed:d.value}]),"pointer-events-auto":"",disabled:u.value,onClick:x},R(m.value),11,yme)])):D("",!0)])])])):(g(),E("div",{key:1,class:_e(["user-card cursor-pointer",{horizontal:_.horizontal}]),relative:"",flex:"","align-items-center":"","gap-3":"","p-3":"",bg:"$ib-elevated hover:$ib-elevated-hover",rounded:"$ib-radius",cursor:"pointer",onClick:y[1]||(y[1]=v=>k())},[A(d_,{mid:_.mid,name:_.name,"live-status":_.liveStatus,roomid:_.roomid,class:"avatar-wrapper"},{default:I(()=>[h("img",{src:_.face,alt:_.name,class:_e(["avatar",_.horizontal?"w-12 h-12":"w-16 h-16"]),"rounded-full":"","object-cover":""},null,10,wme)]),_:1},8,["mid","name","live-status","roomid"]),h("div",kme,[h("div",Sme,[h("div",Pme,R(_.name),1),_.isVerified&&_.verifyInfo?(g(),E("div",Cme,[y[6]||(y[6]=h("div",{"i-tabler:rosette-discount-check":""},null,-1)),h("span",null,R(_.verifyInfo),1)])):D("",!0)]),_.sign?(g(),E("div",xme,R(_.sign),1)):D("",!0),h("div",Eme,[_.fans!==void 0?(g(),E("span",Tme,R(s(a)("user_card.followers",{count:w(_.fans)})),1)):D("",!0),_.videos!==void 0?(g(),E("span",Ame,R(s(a)("user_card.submissions",{count:w(_.videos)})),1)):D("",!0)]),l.value.length?(g(),E("div",Lme,[(g(!0),E(ye,null,Ze(l.value,v=>(g(),E("a",{key:v.id,class:"sample-card",href:v.url,target:"_blank",rel:"noopener",onClick:y[0]||(y[0]=ht(()=>{},["stop"]))},[h("div",Mme,[v.cover?(g(),E("img",{key:0,src:v.cover,alt:v.title},null,8,Rme)):D("",!0),v.duration?(g(),E("div",Ime,R(v.duration),1)):D("",!0),v.play!==void 0?(g(),E("div",Bme,[y[7]||(y[7]=h("div",{"i-tabler:player-play":""},null,-1)),h("span",null,R(w(v.play)),1)])):D("",!0)]),h("div",{class:"sample-title",title:v.title},R(v.title),9,Ome)],8,$me))),128))])):D("",!0)])],2))}}),[["__scopeId","data-v-ef98490f"]]),Dme=Object.freeze(Object.defineProperty({__proto__:null,default:_k},Symbol.toStringTag,{value:"Module"})),yk=new Map;function Fme(e){let t=yk.get(e);return t||(t=import(qr.runtime.getURL(e)).catch(i=>{throw yk.delete(e),i}),yk.set(e,t)),t}async function YL(){return(await Fme("runtime/flvPlayer.js")).flvjs}const Vme=["data-layout-edit-target","data-layout-settings-menu","data-layout-settings-page","data-layout-settings-title-key"],Nme={key:0,"w-full":"","h-full":"",bg:"$ib-skeleton",rounded:"$ib-media-radius",style:{"aspect-ratio":"16 / 9"}},Ume={"mb-2":"","color-white":"","text-lg":""},zme={key:1,flex:"~ gap-2 items-center"},Hme=["controls"],Wme={key:0,class:"video-card-preview__scrub-progress","aria-hidden":"true"},qme={key:0,pos:"absolute top-0 left-0","w-full":"","h-full":"",flex:"~ items-center justify-center",bg:"black/50","pointer-events-none":""},jme={key:0,bg:"$ib-theme-color","text-center":"","lh-0":"","h-30px":"","w-30px":"","text-white":"",rounded:"1/2",shadow:"$ib-shadow-1",border:"1 $ib-theme-color",grid:"~ place-content-center",class:"video-card-rank-badge",text:"xl"},Kme={key:1,bg:"$ib-elevated-solid","text-center":"","lh-30px":"","h-30px":"","w-30px":"",rounded:"1/2",shadow:"$ib-shadow-1",border:"1 $ib-border-color"},Gme=["transform"],Yme=["transform"],Zme={class:"video-card-cover-stats__items"},Xme={key:0,class:"video-card-cover-stats__item cover-stat-view"},Qme={class:"video-card-cover-stats__value"},Jme={key:1,class:"video-card-cover-stats__item cover-stat-danmaku"},epe={class:"video-card-cover-stats__value"},tpe={key:2,class:"video-card-cover-stats__item cover-stat-like"},ipe={class:"video-card-cover-stats__value"},ope={key:0,class:"video-card-cover-stats__item video-card-cover-stats__item--duration"},npe={class:"video-card-cover-stats__value"},ape={key:4,class:"video-card-playback-progress","aria-hidden":"true"},rpe=st(qe({__name:"VideoCardCover",props:$n({skeleton:{type:Boolean},video:{},layout:{},horizontal:{type:Boolean},removed:{type:Boolean},removedMessage:{},removedPending:{type:Boolean},removedConfirming:{type:Boolean},removedDismissable:{type:Boolean},isHover:{type:Boolean},shouldHideOverlayElements:{type:Boolean},previewVideoUrl:{},showWatcherLater:{type:Boolean},coverTopLeftAlwaysVisible:{type:Boolean},coverTopRightAlwaysVisible:{type:Boolean},coverImageUrl:{},coverStatValues:{},coverStatsVisibility:{},hasCoverStats:{type:Boolean},shouldHideCoverStats:{type:Boolean},showLocalWatchProgress:{type:Boolean}},{previewTime:{default:null},previewTimeModifiers:{}}),emits:$n(["undo","confirmRemoved","cancelRemoved","dismissRemoved","imageLoaded","previewFullscreenChange"],["update:previewTime"]),setup(e,{emit:t}){const i=e,o=t,n=H(()=>W3(i.video)),a=H(()=>{const Y=i.video;if(!Y)return;if(Y.playbackProgress!==void 0)return Y.playbackProgress;if(!i.showLocalWatchProgress)return;const X=QE({aid:Y.aid??Y.id,bvid:Y.bvid});return X?.status==="watched"?X.percentage:void 0}),r=O(null),l=Kn(e,"previewTime"),c=H(()=>[i.video?.bvid,i.video?.aid,i.video?.cid,i.video?.epid].join(":"));let d="",u=!1;const m=O(!0),f=O(!1),b=O(!1),w=O(!1),k=O(!1),x=H(()=>p.value.enableVideoCtrlBarOnVideoCard&&!i.video?.roomid),_=H(()=>p.value.enableVideoPreviewSwipeSeek&&!i.video?.roomid);let y=null,v=0,S=null;function C(){x.value&&(k.value=!0)}function P(){!x.value||!i.previewVideoUrl||!i.isHover&&!w.value||C()}const{isScrubbing:T,scrubProgress:F,resetPreviewScrub:B,disposeSwipeSeek:L,handlePreviewPointerDown:q,handlePreviewPointerMove:K,finishPreviewScrub:M,handlePreviewClick:$,handlePreviewDragStart:G}=KT(r,_,x,P),N=H(()=>({...x.value?{pointerenter:P}:{},...x.value||_.value?{pointermove:K}:{},..._.value?{pointerdown:q,pointerup:M,pointercancel:Y=>M(Y,!0),click:$,dragstart:G}:{}}));function W(Y){u=!1,Y.pause(),Y.srcObject=null,Y.removeAttribute("src"),Y.load()}function V(Y=r.value){!u||i.video?.roomid||d!==c.value||!Y||Number.isFinite(Y.currentTime)&&(l.value=Y.ended?0:Y.currentTime)}function z(Y=r.value){V(Y),de(),B(),k.value=!1,Y&&W(Y)}function Z(){const Y=document;return Y.fullscreenElement??Y.webkitFullscreenElement??null}function ae(){const Y=!!(r.value&&Z()===r.value);if(w.value!==Y){if(w.value=Y,o("previewFullscreenChange",Y),Y){k.value=!0;return}if(r.value){if(!i.isHover||!i.previewVideoUrl){z(r.value);return}C()}}}function de(){v++,S?.abort(),S=null,y&&(y.pause(),y.unload(),y.detachMediaElement(),y.destroy(),y=null),b.value=!1}async function ie(Y,X){if(Y.includes(".flv")){const te=++v;try{const be=await YL();if(te!==v||!X.isConnected)return;be.isSupported()&&(de(),W(X),b.value=!0,y=be.createPlayer({type:"flv",url:Y,isLive:!0},{enableWorker:!1,enableStashBuffer:!1,stashInitialSize:128,lazyLoad:!1,lazyLoadMaxDuration:1,seekType:"range"}),y.attachMediaElement(X),y.load(),y.on(be.Events.LOADING_COMPLETE,()=>{b.value=!1}),y.on(be.Events.ERROR,(we,Ae)=>{console.error("FLV Player error:",we,Ae),b.value=!1,de()}),S=new AbortController,X.addEventListener("loadeddata",()=>{b.value=!1,X.play().catch(()=>{})},{once:!0,signal:S.signal}),X.addEventListener("canplay",()=>{b.value&&(b.value=!1)},{once:!0,signal:S.signal}))}catch(be){console.error("Failed to load flv.js:",be),b.value=!1}}else{V(X);const te=l.value;de(),W(X),d=c.value,S=new AbortController,X.addEventListener("loadedmetadata",()=>{te&&Number.isFinite(X.duration)&&te<X.duration&&(X.currentTime=te),u=!0},{once:!0,signal:S.signal}),C(),X.src=Y,X.load(),X.play().catch(()=>{})}}Ee([()=>i.previewVideoUrl,()=>i.isHover,r,m],([Y,X,te,be],[,,we])=>{if(we&&we!==te&&z(we),!be){z(te);return}if(te){if(!X||!Y){if(w.value)return;z(te);return}ie(Y,te)}}),Ee([x,()=>i.previewVideoUrl,()=>i.isHover],([Y,X,te])=>{if(w.value){Y&&X&&(k.value=!0);return}if(!Y||!X||!te){k.value=!1;return}C()},{immediate:!0}),Ee(r,(Y,X,te)=>{Y&&(document.addEventListener("fullscreenchange",ae),document.addEventListener("webkitfullscreenchange",ae),te(()=>{document.removeEventListener("fullscreenchange",ae),document.removeEventListener("webkitfullscreenchange",ae),w.value&&ae()}))},{immediate:!0});function ee(){m.value=!1,z(),L(),w.value&&(w.value=!1,o("previewFullscreenChange",!1))}return Yr(()=>{m.value=!0}),Zr(ee),ri(ee),(Y,X)=>(g(),E("div",{class:"group/cover ib-cover-action-host","data-layout-edit-target":Y.skeleton?void 0:"video-card-cover","data-layout-settings-menu":Y.skeleton?void 0:"IbComponents","data-layout-settings-page":Y.skeleton?void 0:"video-card","data-layout-settings-title-key":Y.skeleton?void 0:"settings.enable_video_preview","shrink-0":"",relative:"",bg:"$ib-skeleton",rounded:"$ib-media-radius","overflow-hidden":"","cursor-pointer":"","group-hover:z-2":"",style:{"aspect-ratio":"16 / 9",contain:"layout style","will-change":"auto"},onMouseenter:X[11]||(X[11]=te=>f.value=!0),onMouseleave:X[12]||(X[12]=te=>f.value=!1)},[Y.skeleton?(g(),E("div",Nme)):(g(),E(ye,{key:1},[A(AE,{src:Y.coverImageUrl,loading:"lazy","retain-screens":3,"show-skeleton":!0,onLoaded:X[0]||(X[0]=te=>o("imageLoaded"))},null,8,["src"]),Y.removed?(g(),E("div",{key:0,pos:"absolute top-0 left-0","w-full":"","h-fit":"","aspect-video":"",flex:"~ col gap-2 items-center justify-center",bg:"$ib-fill-4","backdrop-blur-20px":"","mix-blend-luminosity":"",rounded:"$ib-media-radius","z-2":"","cursor-default":"",onClick:X[5]||(X[5]=ht(()=>{},["prevent","stop"]))},[Y.removedDismissable?(g(),ue(y3,{key:0,label:Y.$t("common.dismiss"),onDismiss:X[1]||(X[1]=te=>o("dismissRemoved"))},null,8,["label"])):D("",!0),h("p",Ume,R(Y.removedMessage||Y.$t("video_card.video_removed")),1),Y.removedConfirming?(g(),E("div",zme,[A(so,{color:"rgba(255,255,255,.35)","text-color":"white",size:"small",disabled:Y.removedPending,onClick:X[2]||(X[2]=ht(te=>o("confirmRemoved"),["prevent","stop"]))},{left:I(()=>[...X[13]||(X[13]=[h("div",{"i-mingcute-check-line":"","text-lg":""},null,-1)])]),default:I(()=>[He(" "+R(Y.$t("common.operation.confirm")),1)]),_:1},8,["disabled"]),A(so,{color:"rgba(255,255,255,.35)","text-color":"white",size:"small",disabled:Y.removedPending,onClick:X[3]||(X[3]=ht(te=>o("cancelRemoved"),["prevent","stop"]))},{left:I(()=>[...X[14]||(X[14]=[h("div",{"i-mingcute-close-line":"","text-lg":""},null,-1)])]),default:I(()=>[He(" "+R(Y.$t("common.operation.cancel")),1)]),_:1},8,["disabled"])])):(g(),ue(so,{key:2,color:"rgba(255,255,255,.35)","text-color":"white",size:"small",disabled:Y.removedPending,onClick:X[4]||(X[4]=ht(te=>o("undo"),["prevent","stop"]))},{left:I(()=>[...X[15]||(X[15]=[h("div",{"i-mingcute-back-line":"","text-lg":""},null,-1)])]),default:I(()=>[He(" "+R(Y.$t("common.undo")),1)]),_:1},8,["disabled"]))])):D("",!0),!Y.removed&&s(p).enableVideoPreview?(g(),ue(Jt,{key:1,name:"fade"},{default:I(()=>[s(m)&&Y.previewVideoUrl&&(Y.isHover||s(w))?(g(),E("div",ua({key:0,class:["video-card-preview",{"video-card-preview--scrubbable":s(_)}],pos:"absolute top-0 left-0","w-full":"","aspect-video":"",rounded:"$ib-media-radius","bg-black":""},im(s(N),!0)),[h("video",{ref_key:"videoRef",ref:r,autoplay:"",muted:"",draggable:!1,controls:s(k),"w-full":"","h-full":"",onTimeupdate:X[6]||(X[6]=te=>V()),onPause:X[7]||(X[7]=te=>V()),onEnded:X[8]||(X[8]=te=>V())},null,40,Hme),s(T)&&!s(x)?(g(),E("div",Wme,[h("div",{class:"video-card-preview__scrub-progress-value",style:dt({transform:`scaleX(${s(F)/100})`})},null,4)])):D("",!0),A(Jt,{name:"fade"},{default:I(()=>[s(b)?(g(),E("div",qme,[...X[16]||(X[16]=[h("div",{class:"loading-spinner"},null,-1)])])):D("",!0)]),_:1})],16)):D("",!0)]),_:1})):D("",!0),Y.video?.rank?(g(),E("div",{key:2,class:_e(["video-card-overlay-transition",!0?"group-hover:opacity-0":{"opacity-0":Y.shouldHideOverlayElements}]),pos:"absolute top-0","p-2":""},[Number(Y.video?.rank)<=3?(g(),E("div",jme,R(Y.video?.rank),1)):(g(),E("div",Kme,R(Y.video?.rank),1))],2)):D("",!0),!Y.removed&&Y.video?(g(),E(ye,{key:3},[!1&&s(p).showVideoCardDuration&&(Y.video?.duration||Y.video?.durationStr)?(g(),E("div",{key:0,class:_e(["video-card-overlay-transition video-card-live-badge",{"opacity-0":Y.shouldHideOverlayElements}]),pos:"absolute bottom-0 right-0",z:"2",p:"x-2 y-1",m:"1",rounded:"$ib-radius",text:"!white xs",bg:"black opacity-60"},R(Y.video?.duration?s(oa)(Y.video?.duration??0):Y.video?.durationStr),3)):D("",!0),h("div",{class:_e(["video-card-overlay-transform-transition",Y.coverTopLeftAlwaysVisible?"opacity-100":"opacity-0 group-hover/cover:opacity-100"]),transform:Y.coverTopLeftAlwaysVisible?"scale-100":"scale-70 group-hover/cover:scale-100",pos:"absolute top-0 left-0","z-2":"",onClick:X[9]||(X[9]=ht(()=>{},["stop"]))},[hi(Y.$slots,"coverTopLeft",{},void 0,!0)],10,Gme),h("div",{class:_e(["video-card-overlay-transform-transition",Y.coverTopRightAlwaysVisible?"opacity-100":"opacity-0 group-hover/cover:opacity-100"]),transform:Y.coverTopRightAlwaysVisible?"scale-100":"scale-70 group-hover/cover:scale-100",pos:"absolute top-0 right-0","z-2":"",onClick:X[10]||(X[10]=ht(()=>{},["stop"]))},[hi(Y.$slots,"coverTopRight",{},void 0,!0)],10,Yme),Y.video?.liveStatus===1?(g(),E("div",{key:1,class:_e(["video-card-overlay-transition",!0?"group-hover:opacity-0":{"opacity-0":Y.shouldHideOverlayElements}]),pos:"absolute left-0 top-0",bg:"$ib-theme-color",text:"xs white",p:"x-2 y-1","m-1":"","inline-block":"",rounded:"$ib-radius"},[...X[17]||(X[17]=[He(" LIVE ",-1),h("i",{"i-svg-spinners:pulse-3":"","align-middle":"","mt--0.2em":""},null,-1)])],2)):D("",!0),Object.keys(Y.video?.badge??{}).length>0?(g(),E("div",{key:2,class:_e(["video-card-overlay-transition",!0?"group-hover:opacity-0":{"opacity-0":Y.shouldHideOverlayElements}]),style:dt({backgroundColor:Y.video?.badge?.bgColor,color:Y.video?.badge?.color}),pos:"absolute right-0 top-0",bg:"$ib-theme-color",text:"xs white",p:"x-2 y-1","m-1":"","inline-block":"",rounded:"$ib-radius"},R(Y.video?.badge?.text),7)):D("",!0),A(jm,{target:Y.showWatcherLater?s(n):void 0},null,8,["target"]),!0&&Y.hasCoverStats?(g(),E("div",{key:3,class:_e(["video-card-cover-stats video-card-stats",{"video-card-cover-stats--hidden":Y.shouldHideCoverStats}])},[h("div",Zme,[Y.coverStatsVisibility?.view?(g(),E("span",Xme,[A(bo,{icon:"mingcute:play-circle-line",class:"video-card-cover-stats__icon","aria-hidden":"true"}),h("span",Qme,R(Y.coverStatValues?.view),1)])):D("",!0),Y.coverStatsVisibility?.danmaku?(g(),E("span",Jme,[A(bo,{icon:"mingcute:danmaku-line",class:"video-card-cover-stats__icon","aria-hidden":"true"}),h("span",epe,R(Y.coverStatValues?.danmaku),1)])):D("",!0),Y.coverStatsVisibility?.like?(g(),E("span",tpe,[A(bo,{icon:"mingcute:thumb-up-2-line",class:"video-card-cover-stats__icon","aria-hidden":"true"}),h("span",ipe,R(Y.coverStatValues?.like),1)])):D("",!0)]),Y.coverStatsVisibility?.duration?(g(),E("span",ope,[h("span",npe,R(Y.coverStatValues?.duration),1)])):D("",!0)],2)):D("",!0),s(a)!==void 0?(g(),E("div",ape,[A(wb,{percentage:s(a),height:"var(--ib-space-0-5)"},null,8,["percentage"])])):D("",!0)],64)):D("",!0)],64))],40,Vme))}}),[["__scopeId","data-v-3b52e6d5"]]),Xb=new WeakMap,u_=new Set;let Qb,m_;function wk(e,t=!1){if(u_.add(e),m_===void 0){if(t){Qb!==void 0&&cancelAnimationFrame(Qb),Qb=void 0,m_=setTimeout(ZL,0);return}Qb??=requestAnimationFrame(()=>{Qb=void 0,m_??=setTimeout(ZL,0)})}}function spe(e){const t=Array.from(e.children),i=getComputedStyle(e),o=e.clientWidth-Number.parseFloat(i.paddingLeft)-Number.parseFloat(i.paddingRight),n=Number.parseFloat(i.columnGap)||0,a=t.map(r=>{const l=getComputedStyle(r),c=l.boxSizing==="border-box"?0:Number.parseFloat(l.paddingLeft)+Number.parseFloat(l.paddingRight)+Number.parseFloat(l.borderLeftWidth)+Number.parseFloat(l.borderRightWidth);return{element:r,priority:Number(r.dataset.metaPriority??4),width:Number.parseFloat(l.width)+c+Number.parseFloat(l.marginLeft)+Number.parseFloat(l.marginRight)}});return{children:t,candidates:a,availableWidth:o,gap:n}}function lpe({children:e,candidates:t,availableWidth:i,gap:o}){const n=[...t],a=()=>n.reduce((l,c)=>l+c.width,0)+o*Math.max(n.length-1,0);for(;a()>i;){const l=n.filter(m=>m.priority!==0);if(l.length===0)break;const c=l.filter(m=>m.priority>=2),u=(c.length>0?c:l).reduce((m,f)=>f.width>m.width?f:m);n.splice(n.indexOf(u),1)}const r=new Set(n.map(l=>l.element));return e.filter(l=>!r.has(l))}function ZL(){m_=void 0;const e=[...u_].filter(i=>i.isConnected&&Xb.has(i));if(u_.clear(),!e.length)return;for(const i of e)for(const o of Array.from(i.children))o.style.removeProperty("display");const t=e.map(i=>lpe(spe(i)));for(const i of t)for(const o of i)o.style.display="none"}function XL(e,t){const i=new Set(Array.from(e.children));for(const o of t.children)i.has(o)||t.observer.unobserve(o);for(const o of i)t.children.has(o)||t.observer.observe(o);t.children=i}const p_={mounted(e){const t={observer:new ResizeObserver(()=>wk(e,!0)),children:new Set};Xb.set(e,t),t.observer.observe(e),XL(e,t),wk(e)},updated(e){const t=Xb.get(e);t&&XL(e,t),wk(e)},unmounted(e){Xb.get(e)?.observer.disconnect(),Xb.delete(e),u_.delete(e)}},cpe=["data-layout-edit-target","data-layout-settings-menu","data-layout-settings-page","data-layout-settings-title-key"],dpe={key:0,m:"r-4",w:"34px",h:"34px",rounded:"1/2",bg:"$ib-skeleton","shrink-0":""},upe={flex:"~ gap-1 justify-between items-start",w:"full"},mpe={key:0,"shrink-0":"","w-8":"","h-8":"",rounded:"1/2",bg:"$ib-skeleton"},ppe={key:0,class:"video-card-meta video-card-meta--compact",flex:"~ gap-2 items-center",w:"full"},fpe={key:1,class:"video-card-meta",flex:"~ gap-2 items-center",w:"full"},bpe={key:0,w:"34px",h:"34px",rounded:"1/2",bg:"$ib-skeleton","shrink-0":""},gpe={key:1,flex:"~ col gap-1",w:"[calc(100%-50px)]"},hpe={key:0,w:"34px",h:"34px",rounded:"1/2",bg:"$ib-skeleton","shrink-0":"","m-r-2":""},vpe={key:1,w:"100px",bg:"$ib-skeleton",rounded:"$ib-radius-sm",style:{height:"1em"}},_pe={key:1,flex:"~ items-center gap-1"},ype={flex:"~ gap-1 justify-between items-start",w:"full",pos:"relative"},wpe=["title"],kpe=["href"],Spe=["aria-label"],Ppe={key:0,class:"video-card-meta__chip","data-meta-priority":"0",bg:"$ib-fill-1",p:"x-2","lh-6":"",rounded:"$ib-radius",text:"$ib-text-3"},Cpe={key:1,text:"$ib-text-2",grid:"~ place-items-center"},xpe={key:0,"i-mingcute:cellphone-2-line":""},Epe={key:1,"i-mingcute:movie-line":""},Tpe={key:0,class:"video-card-meta__chip","data-meta-priority":"0",bg:"$ib-fill-1",p:"x-2","lh-6":"",rounded:"$ib-radius",text:"$ib-text-3"},Ape={key:1,text:"$ib-text-2",grid:"~ place-items-center"},Lpe={key:0,"i-mingcute:cellphone-2-line":""},$pe={key:1,"i-mingcute:movie-line":""},Mpe={key:0,"data-meta-priority":"0",bg:"$ib-fill-1",p:"x-2",rounded:"$ib-radius",text:"$ib-text-3","lh-6":"","mr-1":""},Rpe={key:1,text:"$ib-text-2",grid:"~ place-items-center"},Ipe={key:0,"i-mingcute:cellphone-2-line":""},Bpe={key:1,"i-mingcute:movie-line":""},Ope={key:1,flex:"~ items-center gap-1 wrap"},Dpe={key:0},Fpe={key:0,class:"video-card-stat-separator","text-xs":"","mx-1":""},Vpe={key:0,"data-meta-priority":"0",bg:"$ib-fill-1",p:"x-2",rounded:"$ib-radius",text:"$ib-text-3","lh-6":"","mr-1":""},Npe={key:1,text:"$ib-text-2",grid:"~ place-items-center"},Upe={key:0,"i-mingcute:cellphone-2-line":""},zpe={key:1,"i-mingcute:movie-line":""},Hpe=4,Wpe=2,qpe=st(qe({__name:"VideoCardInfo",props:{skeleton:{type:Boolean},video:{},layout:{},horizontal:{type:Boolean},videoUrl:{},moreBtn:{type:Boolean},showVideoOptions:{type:Boolean},titleFontSizeClass:{},titleStyle:{},authorFontSizeClass:{},metaFontSizeClass:{},pluginComputedTags:{},hideAuthor:{type:Boolean},hideWatchedBadge:{type:Boolean},compactMeta:{type:Boolean}},emits:["moreBtnClick"],setup(e,{expose:t,emit:i}){const o=e,n=i,a=O(null);t({moreBtnRef:a});const r=H(()=>{const l=o.video,c=p.value,d=l?.tag,u=d?Array.isArray(d)?d.filter(Boolean):[d]:[],f=[...c.showVideoCardCategory&&l?.category?[{priority:1,searchable:!0,text:l.category}]:[],...c.showVideoCardVideoTag?[...u.map(L=>({priority:2,searchable:!1,text:L})),...(l?.searchableTags??[]).filter(Boolean).map(L=>({priority:2,searchable:!0,text:L}))]:[]].slice(0,Hpe),b=Math.max(0,Wpe-f.length),w=c.showVideoCardRecommendTag&&b>0?o.pluginComputedTags.slice(0,b):[],k=!o.hideAuthor&&c.showVideoCardAuthorAvatar,x=!o.hideAuthor&&c.showVideoCardAuthorName,_=k&&fK(l?.author),y=x&&!!l?.author,v=c.showVideoCardPublishTime&&(!!l?.publishedTimestamp||!!l?.capsuleText),S=l?.type==="vertical"||l?.type==="bangumi",C=c.showVideoCardViewCount&&(!!l?.view||!!l?.viewStr),P=c.showVideoCardDanmakuCount&&(!!l?.danmaku||!!l?.danmakuStr),T=c.showVideoCardCategory||c.showVideoCardVideoTag||c.showVideoCardRecommendTag||c.showVideoCardPublishTime||!!l?.type,F=c.showVideoCardViewCount||c.showVideoCardDanmakuCount,B=f.length>0||w.length>0||v||S;return{authorAvatarEnabled:k,authorNameEnabled:x,hasLegacyStats:C||P,hasVisibleMeta:B,isCompactMeta:o.layout==="modern"&&!!o.compactMeta&&y,isModernLayout:o.layout==="modern",metaPlaceholderEnabled:T,showAuthorAvatar:_,showAuthorName:y,showLegacyDanmakuCount:P,showLegacyViewCount:C,showPublishTime:v,showVideoType:S,showWatchedBadge:!o.hideWatchedBadge&&c.showVideoWatchedBadge&&!l?.roomid,statsPlaceholderEnabled:F,visiblePluginComputedTags:w,visibleVideoTags:f}});return(l,c)=>(g(),E("div",{class:"video-card-info","data-layout-edit-target":l.skeleton?void 0:"video-card-info","data-layout-settings-menu":l.skeleton?void 0:"IbComponents","data-layout-settings-page":l.skeleton?void 0:"video-card","data-layout-settings-title-key":l.skeleton?void 0:"settings.group_video_card_content",style:dt({width:l.horizontal?"100%":"unset",marginTop:l.horizontal?"0":r.value.isModernLayout?"0.5rem":"1rem"}),flex:"~"},[l.skeleton?(g(),E(ye,{key:0},[!1&&!l.horizontal&&r.value.authorAvatarEnabled?(g(),E("div",dpe)):D("",!0),h("div",{class:_e(["group/desc",r.value.isModernLayout?"gap-2":""]),flex:"~ col",w:"full","min-w-0":"",align:"items-start"},[h("div",upe,[h("div",{class:_e(["keep-two-lines",[r.value.isModernLayout&&l.moreBtn?"w-[calc(100%-40px)]":"w-full",r.value.isModernLayout?"video-card-title":"",l.titleFontSizeClass]]),style:dt(l.titleStyle),text:"overflow-ellipsis $ib-text-1"},[...c[1]||(c[1]=[h("div",{"w-full":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm",style:{height:"1em","margin-bottom":"calc((var(--ib-title-line-height, 1.35) - 1) * 0.5em)"}},null,-1),h("div",{w:"3/4",bg:"$ib-skeleton",rounded:"$ib-radius-sm",style:{height:"1em"}},null,-1)])],6),r.value.isModernLayout&&l.moreBtn?(g(),E("div",mpe)):D("",!0)]),l.layout==="modern"&&l.compactMeta&&r.value.authorNameEnabled?(g(),E("div",ppe,[r.value.authorNameEnabled?(g(),E("div",{key:0,w:"30%",bg:"$ib-skeleton",rounded:"$ib-radius-sm",class:_e(l.authorFontSizeClass),style:{height:"1em"}},null,2)):D("",!0),r.value.metaPlaceholderEnabled?(g(),E("div",{key:1,w:"30%",bg:"$ib-skeleton",rounded:"$ib-radius-sm",class:_e(l.metaFontSizeClass),style:{height:"calc(1em + 0.24em)"}},null,2)):D("",!0)])):l.layout==="modern"&&(r.value.authorAvatarEnabled||r.value.authorNameEnabled)?(g(),E("div",fpe,[r.value.authorAvatarEnabled?(g(),E("div",bpe)):D("",!0),r.value.authorNameEnabled||r.value.metaPlaceholderEnabled?(g(),E("div",gpe,[r.value.authorNameEnabled?(g(),E("div",{key:0,w:"60%",bg:"$ib-skeleton",rounded:"$ib-radius-sm",class:_e(l.authorFontSizeClass),style:{height:"1em"}},null,2)):D("",!0),r.value.metaPlaceholderEnabled?(g(),E("div",{key:1,w:"80%",bg:"$ib-skeleton",rounded:"$ib-radius-sm",class:_e(l.metaFontSizeClass),style:{height:"calc(1em + 0.24em)"}},null,2)):D("",!0)])):D("",!0)])):D("",!0),l.layout==="modern"&&!r.value.authorAvatarEnabled&&!r.value.authorNameEnabled&&r.value.metaPlaceholderEnabled?(g(),E("div",{key:2,class:_e(["video-card-meta-row",l.metaFontSizeClass]),flex:"~ items-center gap-2"},[...c[2]||(c[2]=[h("div",{w:"60px",bg:"$ib-skeleton",rounded:"$ib-radius",style:{height:"calc(1em + 0.24em)"}},null,-1)])],2)):!1?(g(),E(ye,{key:3},[l.hideAuthor&&r.value.metaPlaceholderEnabled?(g(),E("div",{key:0,"mt-2":"",flex:"~ gap-1",class:_e(l.metaFontSizeClass)},[...c[3]||(c[3]=[h("div",{bg:"$ib-skeleton",rounded:"$ib-radius","lh-6":"",p:"x-2",w:"60px",style:{height:"calc(1em + 0.24em)"}},null,-1)])],2)):l.hideAuthor?D("",!0):(g(),E(ye,{key:1},[r.value.authorNameEnabled||l.horizontal&&r.value.authorAvatarEnabled?(g(),E("div",{key:0,text:"$ib-text-2","w-fit":"",m:"t-2",flex:"~ items-center",class:_e(l.authorFontSizeClass)},[l.horizontal&&r.value.authorAvatarEnabled?(g(),E("div",hpe)):D("",!0),r.value.authorNameEnabled?(g(),E("div",vpe)):D("",!0)],2)):D("",!0),r.value.statsPlaceholderEnabled?(g(),E("div",_pe,[h("div",{class:_e(l.metaFontSizeClass),text:"$ib-text-2"},[...c[4]||(c[4]=[h("div",{w:"150px",bg:"$ib-skeleton",rounded:"$ib-radius-sm",style:{height:"1em",display:"inline-block"}},null,-1)])],2)])):D("",!0),r.value.metaPlaceholderEnabled?(g(),E("div",{key:2,"mt-2":"",flex:"~ gap-1",class:_e(l.metaFontSizeClass)},[...c[5]||(c[5]=[h("div",{bg:"$ib-skeleton",rounded:"$ib-radius","lh-6":"",p:"x-2",w:"60px",style:{height:"calc(1em + 0.24em)"}},null,-1)])],2)):D("",!0)],64))],64)):D("",!0)],2)],64)):l.video?(g(),E(ye,{key:1},[!1&&!l.horizontal&&r.value.showAuthorAvatar&&l.video.author?(g(),ue(G0,{key:0,author:l.video.author,"is-live":l.video.liveStatus===1},null,8,["author","is-live"])):D("",!0),h("div",{class:_e(["group/desc",r.value.isModernLayout?"gap-2":""]),flex:"~ col",w:"full","min-w-0":"",align:"items-start"},[h("div",ype,[h("h3",{class:_e([l.video.liveStatus===1?"keep-one-line":"keep-two-lines",r.value.isModernLayout?"video-card-title":"",l.titleFontSizeClass]),text:"overflow-ellipsis $ib-text-1",style:dt(l.titleStyle),cursor:"pointer",title:l.video.title},[h("a",{href:l.videoUrl,target:"_blank"},[r.value.showWatchedBadge?(g(),ue(yv,{key:0,aid:l.video.aid??l.video.id,bvid:l.video.bvid},null,8,["aid","bvid"])):D("",!0),He(" "+R(l.video.title),1)],8,kpe)],14,wpe),l.moreBtn?(g(),E("button",{key:0,ref_key:"moreBtnRef",ref:a,type:"button","aria-label":l.$t("video_card.operation.more_options"),class:_e(["video-card__more-btn",[{"more-active":l.showVideoOptions},r.value.isModernLayout?"overflow-hidden rounded-full":""]]),"data-layout-edit-target":"video-card-more","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"video-card","data-layout-settings-title-key":"settings.group_video_card_context_menu",bg:"hover:$ib-fill-2 active:$ib-fill-3","shrink-0":"","w-32px":"","h-32px":"",m:"t--3px",grid:"","place-items-center":"","cursor-pointer":"",rounded:"50%","border-none":"",onClick:c[0]||(c[0]=ht(d=>n("moreBtnClick",d),["stop","prevent"]))},[...c[6]||(c[6]=[h("div",{"i-mingcute:more-2-line":"",text:"lg"},null,-1)])],10,Spe)):D("",!0)]),l.layout==="modern"&&!r.value.showAuthorAvatar&&!r.value.showAuthorName&&r.value.hasVisibleMeta?oi((g(),E("div",{key:0,class:_e(["video-card-meta-row",l.metaFontSizeClass]),flex:"~ items-center gap-2 wrap"},[r.value.showPublishTime?(g(),E("span",Ppe,R(l.video.publishedTimestamp?s(Bd)(l.video.publishedTimestamp*1e3):l.video.capsuleText?.trim()),1)):D("",!0),(g(!0),E(ye,null,Ze(r.value.visibleVideoTags,d=>(g(),ue(jn(d.searchable?"a":"span"),{key:`video-${d.searchable}-${d.text}`,class:_e(["video-card-meta__chip",{"video-card-tag--searchable":d.searchable}]),"data-meta-priority":d.priority,"un-text":"$ib-theme-color",p:"x-2","lh-6":"",rounded:"$ib-radius",bg:"$ib-theme-color-20",title:d.text,href:d.searchable?s(K0)(d.text):void 0,target:d.searchable?"_blank":void 0,onClick:u=>d.searchable?u.stopPropagation():void 0},{default:I(()=>[He(R(d.text),1)]),_:2},1032,["data-meta-priority","class","title","href","target","onClick"]))),128)),(g(!0),E(ye,null,Ze(r.value.visiblePluginComputedTags,d=>(g(),E("span",{key:`plugin-${d}`,"data-meta-priority":"3",class:"video-card-meta__chip",text:"$ib-theme-color",p:"x-2","lh-6":"",rounded:"$ib-radius",bg:"$ib-theme-color-20"},R(d),1))),128)),r.value.showVideoType?(g(),E("span",Cpe,[l.video.type==="vertical"?(g(),E("div",xpe)):l.video.type==="bangumi"?(g(),E("div",Epe)):D("",!0)])):D("",!0)],2)),[[s(p_)]]):D("",!0),l.layout==="modern"&&(r.value.showAuthorAvatar||r.value.showAuthorName)?(g(),E("div",{key:1,class:_e(["video-card-meta",{"video-card-meta--compact":r.value.isCompactMeta}]),flex:"~ gap-2 items-center",w:"full"},[r.value.showAuthorAvatar&&l.video.author?(g(),ue(G0,{key:0,author:l.video.author,"is-live":l.video.liveStatus===1,compact:""},null,8,["author","is-live"])):D("",!0),r.value.showAuthorName||r.value.hasVisibleMeta?(g(),E("div",{key:1,class:_e(r.value.isCompactMeta?"flex items-center gap-2":"flex flex-col gap-1"),w:"full","min-w-0":""},[r.value.showAuthorName?(g(),E("div",{key:0,class:_e(["video-card-meta__author",l.authorFontSizeClass]),"min-w-0":"",flex:"~ items-center gap-2",text:"$ib-text-2"},[A(Kw,{author:l.video.author},null,8,["author"])],2)):D("",!0),r.value.hasVisibleMeta?oi((g(),E("div",{key:1,class:_e(["video-card-meta-row",l.metaFontSizeClass]),flex:"~ items-center gap-2 wrap"},[r.value.showPublishTime?(g(),E("span",Tpe,R(l.video.publishedTimestamp?s(Bd)(l.video.publishedTimestamp*1e3):l.video.capsuleText?.trim()),1)):D("",!0),(g(!0),E(ye,null,Ze(r.value.visibleVideoTags,d=>(g(),ue(jn(d.searchable?"a":"span"),{key:`video-${d.searchable}-${d.text}`,class:_e(["video-card-meta__chip",{"video-card-tag--searchable":d.searchable}]),"data-meta-priority":d.priority,"un-text":"$ib-theme-color",p:"x-2","lh-6":"",rounded:"$ib-radius",bg:"$ib-theme-color-20",title:d.text,href:d.searchable?s(K0)(d.text):void 0,target:d.searchable?"_blank":void 0,onClick:u=>d.searchable?u.stopPropagation():void 0},{default:I(()=>[He(R(d.text),1)]),_:2},1032,["data-meta-priority","class","title","href","target","onClick"]))),128)),(g(!0),E(ye,null,Ze(r.value.visiblePluginComputedTags,d=>(g(),E("span",{key:`plugin-${d}`,"data-meta-priority":"3",class:"video-card-meta__chip",text:"$ib-theme-color",p:"x-2","lh-6":"",rounded:"$ib-radius",bg:"$ib-theme-color-20"},R(d),1))),128)),r.value.showVideoType?(g(),E("span",Ape,[l.video.type==="vertical"?(g(),E("div",Lpe)):l.video.type==="bangumi"?(g(),E("div",$pe)):D("",!0)])):D("",!0)],2)),[[s(p_)]]):D("",!0)],2)):D("",!0)],2)):!1?(g(),E(ye,{key:2},[l.hideAuthor&&r.value.hasVisibleMeta?oi((g(),E("div",{key:0,class:_e(["video-card-meta-row",l.metaFontSizeClass]),"mt-2":"",flex:"~ gap-1 wrap"},[(g(!0),E(ye,null,Ze(r.value.visibleVideoTags,d=>(g(),ue(jn(d.searchable?"a":"span"),{key:`legacy-video-${d.searchable}-${d.text}`,class:_e(["video-card-meta__chip",{"video-card-tag--searchable":d.searchable}]),"data-meta-priority":d.priority,"un-text":"$ib-theme-color","lh-6":"",p:"x-2",rounded:"$ib-radius",bg:"$ib-theme-color-20",title:d.text,href:d.searchable?s(K0)(d.text):void 0,target:d.searchable?"_blank":void 0,onClick:u=>d.searchable?u.stopPropagation():void 0},{default:I(()=>[He(R(d.text),1)]),_:2},1032,["data-meta-priority","class","title","href","target","onClick"]))),128)),(g(!0),E(ye,null,Ze(r.value.visiblePluginComputedTags,d=>(g(),E("span",{key:`plugin-${d}`,"data-meta-priority":"3",class:"video-card-meta__chip",text:"$ib-theme-color","lh-6":"",p:"x-2",rounded:"$ib-radius",bg:"$ib-theme-color-20"},R(d),1))),128)),r.value.showPublishTime?(g(),E("span",Mpe,R(l.video.publishedTimestamp?s(Bd)(l.video.publishedTimestamp*1e3):l.video.capsuleText?.trim()),1)):D("",!0),r.value.showVideoType?(g(),E("span",Rpe,[l.video.type==="vertical"?(g(),E("div",Ipe)):l.video.type==="bangumi"?(g(),E("div",Bpe)):D("",!0)])):D("",!0)],2)),[[s(p_)]]):(g(),E(ye,{key:1},[r.value.showAuthorName||l.horizontal&&r.value.showAuthorAvatar?(g(),E("div",{key:0,text:"$ib-text-2","w-fit":"","min-w-0":"","max-w-full":"",m:"t-2",flex:"~ items-center",class:_e(l.authorFontSizeClass)},[h("span",{style:dt({marginBottom:l.horizontal?"0.5rem":"0"}),flex:"inline items-center","min-w-0":"","max-w-full":""},[l.horizontal&&r.value.showAuthorAvatar&&l.video.author?(g(),ue(G0,{key:0,author:l.video.author,"is-live":l.video.liveStatus===1},null,8,["author","is-live"])):D("",!0),r.value.showAuthorName?(g(),ue(Kw,{key:1,author:l.video.author},null,8,["author"])):D("",!0)],4)],2)):D("",!0),r.value.hasLegacyStats?(g(),E("div",Ope,[h("div",{text:"$ib-text-2",rounded:"$ib-radius","inline-block":"",class:_e(l.metaFontSizeClass)},[r.value.showLegacyViewCount?(g(),E("span",Dpe,R(l.video.view?l.$t("common.view",{count:s(ia)(l.video.view)},l.video.view):`${s(ia)(l.video.viewStr||"0")}${l.$t("common.viewWithoutNum")}`),1)):D("",!0),r.value.showLegacyDanmakuCount?(g(),E(ye,{key:1},[r.value.showLegacyViewCount?(g(),E("span",Fpe,"•")):D("",!0),h("span",null,R(l.video.danmaku?l.$t("common.danmaku",{count:s(ia)(l.video.danmaku)},l.video.danmaku):`${s(ia)(l.video.danmakuStr||"0")}${l.$t("common.danmakuWithoutNum")}`),1)],64)):D("",!0),c[7]||(c[7]=h("br",null,null,-1))],2)])):D("",!0),r.value.hasVisibleMeta?oi((g(),E("div",{key:2,class:_e(["video-card-meta-row",l.metaFontSizeClass]),"mt-2":"",flex:"~ gap-1 wrap"},[(g(!0),E(ye,null,Ze(r.value.visibleVideoTags,d=>(g(),ue(jn(d.searchable?"a":"span"),{key:`legacy-video-${d.searchable}-${d.text}`,class:_e(["video-card-meta__chip",{"video-card-tag--searchable":d.searchable}]),"data-meta-priority":d.priority,"un-text":"$ib-theme-color","lh-6":"",p:"x-2",rounded:"$ib-radius",bg:"$ib-theme-color-20",title:d.text,href:d.searchable?s(K0)(d.text):void 0,target:d.searchable?"_blank":void 0,onClick:u=>d.searchable?u.stopPropagation():void 0},{default:I(()=>[He(R(d.text),1)]),_:2},1032,["data-meta-priority","class","title","href","target","onClick"]))),128)),(g(!0),E(ye,null,Ze(r.value.visiblePluginComputedTags,d=>(g(),E("span",{key:`plugin-${d}`,"data-meta-priority":"3",class:"video-card-meta__chip",text:"$ib-theme-color","lh-6":"",p:"x-2",rounded:"$ib-radius",bg:"$ib-theme-color-20"},R(d),1))),128)),r.value.showPublishTime?(g(),E("span",Vpe,R(l.video.publishedTimestamp?s(Bd)(l.video.publishedTimestamp*1e3):l.video.capsuleText?.trim()),1)):D("",!0),r.value.showVideoType?(g(),E("span",Npe,[l.video.type==="vertical"?(g(),E("div",Upe)):l.video.type==="bangumi"?(g(),E("div",zpe)):D("",!0)])):D("",!0)],2)),[[s(p_)]]):D("",!0)],64))],64)):D("",!0)],2)],64)):D("",!0)],12,cpe))}}),[["__scopeId","data-v-308da06c"]]);function QL(){return{removed:!1,videoCurrentTime:null}}const jpe=3,tu=new Map;function Kpe(e,t){tu.delete(e),tu.set(e,t)}function Gpe(){for(;tu.size>jpe;){const t=Array.from(tu.entries()).find(([,n])=>!n.active)??tu.entries().next().value;if(!t)return;const[i,o]=t;tu.delete(i),o.release()}}function Ype(e,t,i){Kpe(e,{release:t,active:i}),Gpe()}function JL(e){tu.delete(e)}function Zpe(e,t){const i=$o(),{openIframeDrawer:o,openVideoDialog:n}=Mi(),a=Mo(),r=H(()=>ji(e)),l=nn("moments-selected-uploader",O(null)),c=O(!1),d=O({}),u=t??ci(QL()),m=ff(u,"removed"),f=O(null),b=O(null),w=ff(u,"videoCurrentTime"),k=O(!1),x=O(!1),_=O(null),y=O(null),v=O(""),S=O(null),C=O(!1),P=O(!0),T=Symbol("video-preview-cache");function F(){v.value=""}function B(){JL(T),F(),_.value&&(clearTimeout(_.value),_.value=null),y.value&&(clearTimeout(y.value),y.value=null),k.value=!1,x.value=!1}Zr(()=>{P.value=!1,B()}),Yr(()=>{P.value=!0}),qn(()=>{C.value=!0,B()});const L=H(()=>{if(m.value||!r.value.video)return;let de="";if(r.value.video.url||r.value.video.bvid||r.value.video.aid)de=bK(r.value.video,p.value.resumeFromVideoPreview?w.value:null);else if(r.value.video.epid)de=`https://www.bilibili.com/bangumi/play/ep${r.value.video.epid}/`;else if(r.value.video.roomid)de=`https://live.bilibili.com/${r.value.video.roomid}/`;else return"";try{const ie=new URL(de);return ie.pathname.endsWith("/")||(ie.pathname+="/"),zo(ie.toString())}catch{return de}}),q=H(()=>{if(!r.value.video)return{view:void 0,danmaku:void 0,like:void 0};const{view:de,viewStr:ie,danmaku:ee,danmakuStr:Y,like:X,likeStr:te}=r.value.video;return{view:ar(de??ie),danmaku:ar(ee??Y),like:ar(X??te)}}),K=H(()=>r.value.showPreview&&p.value.enableVideoPreview&&k.value&&v.value&&a.isLogin);function M(de){return de?.author?(Array.isArray(de.author)?de.author:[de.author]).map(ee=>ee.mid).filter(ee=>typeof ee=="number"):[]}const $=H(()=>{const de=r.value.video;return[de?.bvid,de?.aid,de?.cid,de?.roomid,de?.epid].join(":")});Ee([k,$],async([de,ie],[,ee],Y)=>{let X=!1;Y(()=>{X=!0});const te=()=>X||C.value||!P.value||!k.value;if(ie!==ee&&(F(),w.value=null),!(!r.value.video||!de)&&!te()){if(l.value!==null&&r.value.video.sourceUploaderMid!==l.value){const be=M(r.value.video);if(be.length===0||!be.includes(l.value))return}if(r.value.showPreview&&p.value.enableVideoPreview&&!v.value){if(!a.isLogin)return;if(r.value.video.roomid)try{const be=await it.live.getLivePlayUrl({cid:r.value.video.roomid,platform:"web",qn:80});if(te())return;be.code===0&&be.data.durl&&be.data.durl.length>0&&(v.value=be.data.durl[0].url)}catch{}else if(r.value.video.aid||r.value.video.bvid){let be=r.value.video.cid;if(!be)try{const we=await it.video.getVideoInfo({bvid:r.value.video.bvid});if(te())return;we.code===0&&(be=we.data.cid)}catch{}if(te())return;try{const we=await it.video.getVideoPreview({bvid:r.value.video.bvid,cid:be});if(te())return;we.code===0&&we.data.durl&&we.data.durl.length>0&&(v.value=we.data.durl[0].url)}catch{}}}}}),Ee([v,k],([de,ie])=>{if(!de){JL(T);return}Ype(T,F,ie)},{immediate:!0}),Ee([()=>r.value.showPreview,()=>p.value.enableVideoPreview],([de,ie])=>{de&&ie||(v.value="",k.value=!1)});function G(de){if(y.value&&(clearTimeout(y.value),y.value=null),_.value&&clearTimeout(_.value),_.value=null,de?.buttons)return;const ee=r.value.showPreview&&p.value.enableVideoPreview?p.value.hoverVideoCardDelayed?1200:500:1e3;_.value=window.setTimeout(()=>{_.value=null,k.value=!0},ee)}function N(){_.value&&(clearTimeout(_.value),_.value=null),y.value&&clearTimeout(y.value),y.value=window.setTimeout(()=>{y.value=null,!x.value&&(k.value=!1)},100)}function W(de){if(x.value=de,de){y.value&&(clearTimeout(y.value),y.value=null),k.value=!0;return}S.value?.matches(":hover")||(k.value=!1)}function V(de){p.value.videoCardLinkOpenMode==="background"&&L.value&&!de.ctrlKey&&!de.metaKey&&(de.preventDefault(),Jr(L.value)),p.value.videoCardLinkOpenMode==="drawer"&&L.value&&!de.ctrlKey&&!de.metaKey&&(de.preventDefault(),o(L.value)),p.value.videoCardLinkOpenMode==="dialog"&&L.value&&!de.ctrlKey&&!de.metaKey&&(de.preventDefault(),n(L.value))}function z(){if(!f.value)return;const de=f.value.getBoundingClientRect(),ie=q3(de,window.innerWidth,window.innerHeight);c.value=!1,d.value={position:"fixed",top:ie.top,bottom:ie.bottom,left:`${ie.left}px`,width:`${ie.width}px`,maxHeight:`${ie.maxHeight}px`},c.value=!0}async function Z(){const de=r.value.video;if(r.value.type==="appRcmd"&&de){if(!await Aw())return;km("feedDislikeCancel",{access_key:an.value.accessToken,goto:de.goto,id:de.param||de.id,build:1,mobi_app:"android"}).then(ie=>{ie.code===0?m.value=!1:i.error(ie.message)})}else m.value=!1}function ae(){m.value=!0}return{showVideoOptions:c,videoOptionsFloatingStyles:d,removed:m,moreBtnRef:f,contextMenuRef:b,videoCurrentTime:w,isHover:k,isPreviewFullscreen:x,previewVideoUrl:v,cardRootRef:S,videoUrl:L,videoStatNumbers:q,shouldHideOverlayElements:K,handleMouseEnter:G,handelMouseLeave:N,handlePreviewFullscreenChange:W,handleClick:V,handleMoreBtnClick:z,handleUndo:Z,handleRemoved:ae,removeHttpFromUrl:Mn,calcCurrentTime:oa,numFormatter:ia}}const Xpe=["data-layout-edit-target","data-layout-settings-menu","data-layout-settings-page","data-layout-settings-title-key"],Qpe={class:"video-card group",w:"full",rounded:"$ib-card-radius"},Jpe={key:1,class:"horizontal-card-info","aria-hidden":"true"},e$=st(qe({__name:"VideoCard",props:{skeleton:{type:Boolean},video:{},type:{default:"common"},showWatcherLater:{type:Boolean,default:!0},horizontal:{type:Boolean},showPreview:{type:Boolean},moreBtn:{type:Boolean,default:!0},hideAuthor:{type:Boolean},hideWatchedBadge:{type:Boolean},disableContentVisibility:{type:Boolean,default:!1},isFollowingPage:{type:Boolean},customClickHandler:{},primaryClickObserver:{},coverTopLeftAlwaysVisible:{type:Boolean},coverTopRightAlwaysVisible:{type:Boolean},persistentState:{},removedState:{}},setup(e,{expose:t}){const i=e,o=H(()=>"modern"),n=H(()=>i.moreBtn&&p.value.showVideoCardMoreButton&&ZS(p.value.videoCardContextMenuConfig));Km(()=>{const ie=Array.isArray(i.video?.author)?i.video.author[0]:i.video?.author;return n.value&&ie?.mid?[ie.mid]:[]});const a=Zpe(i,i.persistentState);t({canRecycle:H(()=>!a.showVideoOptions.value&&!a.isPreviewFullscreen.value&&!a.isHover.value)});const{mainAppRef:r}=Mi(),l=H(()=>a.removed.value||!!i.removedState);function c(){i.removedState?i.removedState.onUndo?.():a.handleUndo()}const{titleFontSizeClass:d,titleStyle:u,authorFontSizeClass:m,metaFontSizeClass:f}=zx(),b=/(播放量?|观看|弹幕|点赞|views?|likes?|danmakus?|comments?|回复|人气|转发|分享|[次条人])/gi,w=/[•·]/g;function k(ie,ee){return typeof ie=="number"?ia(ie).trim():ee?ee.replace(b,"").replace(w,"").replace(/\s+/g," ").trim()||ee.trim():""}const x=H(()=>{if(!i.video||o.value==="old")return{view:"",danmaku:"",like:"",duration:""};const ie=a.videoStatNumbers.value;return{view:k(ie.view,i.video.viewStr),danmaku:k(ie.danmaku,i.video.danmakuStr),like:k(ie.like,i.video.likeStr),duration:i.video.duration?oa(i.video.duration):i.video.durationStr??""}}),_=H(()=>{const{view:ie,danmaku:ee,like:Y,duration:X}=x.value;return i.hideAuthor?{view:p.value.showVideoCardViewCount&&!!ie,danmaku:!1,like:!1,duration:p.value.showVideoCardDuration&&!!X}:{view:p.value.showVideoCardViewCount&&!!ie,danmaku:p.value.showVideoCardDanmakuCount&&!!ee,like:p.value.showVideoCardLikeCount&&!!Y,duration:p.value.showVideoCardDuration&&!!X}}),y=H(()=>{if(o.value==="old")return!1;const ie=_.value,ee=x.value;return ie.view&&ee.view||ie.danmaku&&ee.danmaku||ie.like&&ee.like||ie.duration&&ee.duration}),v=H(()=>i.showPreview&&p.value.enableVideoPreview&&a.isHover.value&&a.previewVideoUrl.value&&a.shouldHideOverlayElements.value),S=H(()=>!!(i.showPreview&&p.value.enableVideoPreview)),C=H(()=>S.value&&p.value.enableVideoPreviewSwipeSeek),P=H(()=>S.value&&p.value.onlyCoverVideoPreview);function T(ie){if(l.value){ie.preventDefault();return}i.video&&_v(i.video);try{i.primaryClickObserver?.(ie)}catch(ee){console.error("Video card click observer failed:",ee)}}function F(ie){if(l.value)return;(i.customClickHandler||a.handleClick)(ie)}function B(ie){l.value||a.handleMouseEnter(ie)}const L=H(()=>({activate:T,click:F,...P.value?{}:{mouseenter:B,mouseleave:a.handelMouseLeave}})),q=H(()=>P.value?{mouseenter:B,mouseleave:a.handelMouseLeave}:{}),K=H(()=>{const ie=i.video;if(!ie)return[];const{tag:ee}=ie,Y=ee?Array.isArray(ee)?ee.filter(Boolean):[ee]:[];return[ie.category,...Y,...ie.searchableTags??[]].filter(Boolean)}),M=[{view:1e6,ratio:.01},{view:2e5,ratio:.025},{view:1e5,ratio:.04},{view:1e4,ratio:.05}],$=[{view:1e6,ratio:.001},{view:2e5,ratio:.0025},{view:1e5,ratio:.004},{view:0,ratio:.005}],G=H(()=>{if(!i.video)return[];if(!p.value.showVideoCardRecommendTag)return[];const ie=[],ee=a.videoStatNumbers.value,Y=ee.view??0;if(Y<=0)return ie;if(Y>=1e4){const be=(ee.like??0)/Y,we=M.find(re=>Y>=re.view);we&&be>=we.ratio&&ie.push("高赞");const We=(ee.danmaku??0)/Y,Qe=$.find(re=>Y>=re.view);Qe&&We>Qe.ratio&&ie.push("高互动")}const X=i.video?N(i.video):void 0;return X&&ie.push(X),Y>=1e6&&(K.value.some(be=>/播放|观看|views?|play/i.test(be))||ie.push("百万播放")),ie.slice(0,2)});function N(ie){const ee=W(ie);if(ee){if(ee>=2400)return"超长视频";if(ee>=1200)return"长视频"}}function W(ie){const{duration:ee}=ie;return typeof ee=="number"&&ee>0?ee:V(ie.durationStr)}function V(ie){if(!ie)return;const ee=ie.split(":").map(X=>Number(X));if(ee.some(X=>Number.isNaN(X)))return;let Y=0;for(const X of ee)Y=Y*60+X;return Y}const z=H(()=>i.video?`${a.removeHttpFromUrl(i.video.cover)}@672w_378h_1c_!web-home-common-cover`:""),Z=O(),ae=H(()=>i.skeleton),de=H(()=>i.skeleton);return gl(()=>{Z.value?.moreBtnRef&&(a.moreBtnRef.value=Z.value.moreBtnRef)}),Aa("getVideoType",()=>i.type),(ie,ee)=>(g(),E("div",{ref:Y=>s(a).cardRootRef.value=Y,class:_e(["video-card-container",[o.value!=="old"?"mb-3":"mb-4",{"video-card-container--skeleton":ie.skeleton,"video-card-container--interactive":!ie.skeleton&&!l.value,"video-card-container--layout-stable":ie.disableContentVisibility}]]),"data-layout-edit-target":ie.skeleton?void 0:"video-card","data-layout-settings-menu":ie.skeleton?void 0:"IbComponents","data-layout-settings-page":ie.skeleton?void 0:"video-card","data-layout-settings-title-key":ie.skeleton?void 0:"settings.group_video_card_display",rounded:"$ib-card-radius",style:dt(ie.disableContentVisibility?{contentVisibility:"visible",containIntrinsicSize:"none"}:void 0)},[h("div",Qpe,[(g(),ue(jn(ae.value?"div":"ALink"),ua({style:{display:ie.horizontal?"flex":"block",gap:ie.horizontal?"1.5rem":"0"}},ae.value?{}:{href:s(a).videoUrl.value,type:"videoCard",disabled:l.value,customClickEvent:!!i.customClickHandler||s(p).videoCardLinkOpenMode==="drawer"||s(p).videoCardLinkOpenMode==="dialog"||s(p).videoCardLinkOpenMode==="background",customClickEventIncludesModifiers:!!i.customClickHandler,disableDragging:C.value},im(ae.value?{}:L.value)),{default:I(()=>[h("div",ua({class:ie.horizontal?"horizontal-card-cover":"vertical-card-cover",relative:""},im(ae.value?{}:q.value,!0)),[A(rpe,{"preview-time":s(a).videoCurrentTime.value,"onUpdate:previewTime":ee[0]||(ee[0]=Y=>s(a).videoCurrentTime.value=Y),skeleton:ae.value,video:i.video,layout:o.value,horizontal:ie.horizontal,removed:l.value,"removed-message":i.removedState?.message,"removed-pending":i.removedState?.pending,"removed-confirming":i.removedState?.confirming,"removed-dismissable":!!i.removedState?.onDismiss,"is-hover":s(a).isHover.value,"should-hide-overlay-elements":!!s(a).shouldHideOverlayElements.value,"preview-video-url":s(a).previewVideoUrl.value||"","show-watcher-later":ie.showWatcherLater,"cover-top-left-always-visible":ie.coverTopLeftAlwaysVisible,"cover-top-right-always-visible":ie.coverTopRightAlwaysVisible,"cover-image-url":z.value,"cover-stat-values":x.value,"cover-stats-visibility":_.value,"has-cover-stats":!!y.value,"should-hide-cover-stats":!!v.value,"show-local-watch-progress":!ie.hideWatchedBadge&&s(p).showVideoWatchedBadge&&!i.video?.roomid,onUndo:c,onConfirmRemoved:ee[1]||(ee[1]=Y=>i.removedState?.onConfirm?.()),onCancelRemoved:ee[2]||(ee[2]=Y=>i.removedState?.onCancel?.()),onDismissRemoved:ee[3]||(ee[3]=Y=>i.removedState?.onDismiss?.()),onPreviewFullscreenChange:s(a).handlePreviewFullscreenChange},{coverTopLeft:I(()=>[hi(ie.$slots,"coverTopLeft",{},void 0,!0)]),coverTopRight:I(()=>[hi(ie.$slots,"coverTopRight",{},void 0,!0)]),_:3},8,["preview-time","skeleton","video","layout","horizontal","removed","removed-message","removed-pending","removed-confirming","removed-dismissable","is-hover","should-hide-overlay-elements","preview-video-url","show-watcher-later","cover-top-left-always-visible","cover-top-right-always-visible","cover-image-url","cover-stat-values","cover-stats-visibility","has-cover-stats","should-hide-cover-stats","show-local-watch-progress","onPreviewFullscreenChange"])],16),l.value?ie.horizontal?(g(),E("div",Jpe)):D("",!0):(g(),ue(qpe,{key:0,ref_key:"infoComponentRef",ref:Z,class:_e({"horizontal-card-info":ie.horizontal}),skeleton:de.value,video:i.video,layout:o.value,horizontal:ie.horizontal||!1,"video-url":s(a).videoUrl.value,"more-btn":n.value,"show-video-options":s(a).showVideoOptions.value,"title-font-size-class":s(d),"title-style":s(u),"author-font-size-class":s(m),"meta-font-size-class":s(f),"plugin-computed-tags":G.value,"hide-author":ie.hideAuthor,"hide-watched-badge":ie.hideWatchedBadge,"compact-meta":i.type==="appRcmd"&&s(p).appRecommendationColumn==="double",onMoreBtnClick:s(a).handleMoreBtnClick},null,8,["class","skeleton","video","layout","horizontal","video-url","more-btn","show-video-options","title-font-size-class","title-style","author-font-size-class","meta-font-size-class","plugin-computed-tags","hide-author","hide-watched-badge","compact-meta","onMoreBtnClick"]))]),_:3},16,["style"]))]),s(a).showVideoOptions.value&&i.video&&n.value?(g(),ue(Jn,{key:0,to:s(r)},[A(t4,{video:{...i.video,url:s(a).videoUrl.value},"context-menu-styles":s(a).videoOptionsFloatingStyles.value,"is-following-page":i.isFollowingPage,"trigger-element":s(a).moreBtnRef.value,onClose:ee[4]||(ee[4]=Y=>s(a).showVideoOptions.value=!1),onRemoved:s(a).handleRemoved},null,8,["video","context-menu-styles","is-following-page","trigger-element","onRemoved"])],8,["to"])):D("",!0)],14,Xpe))}}),[["__scopeId","data-v-86aa3360"]]),efe=Object.freeze(Object.defineProperty({__proto__:null,default:e$},Symbol.toStringTag,{value:"Module"})),tfe={key:0,"mb-3":"","pointer-events-none":"","select-none":"",style:{"aspect-ratio":"11 / 10"}},ife={flex:"~ col gap-2","mt-2":""},ofe={key:0,flex:"~ gap-2 items-center",w:"full","mt-1":""},nfe={key:1,flex:"~ gap-6","mb-3":"","pointer-events-none":"","select-none":"",style:{contain:"layout","min-height":"180px"}},afe={"w-full":"","mt-0":"",flex:"~ col gap-2"},rfe={key:0,flex:"~ gap-2 items-center",w:"full","mt-2":""},sfe={key:2,"mb-4":"","pointer-events-none":"","select-none":"",style:{"aspect-ratio":"10 / 11"}},lfe={key:3,flex:"~ gap-6","mb-4":"","pointer-events-none":"","select-none":"",style:{contain:"layout","min-height":"180px"}},cfe=Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"VideoCardSkeleton",props:{horizontal:{type:Boolean},hasTag:{type:Boolean}},setup(e){return(t,i)=>!t.horizontal?(g(),E("div",tfe,[i[2]||(i[2]=h("div",{"aspect-video":"",bg:"$ib-skeleton",rounded:"$ib-radius",style:{"aspect-ratio":"16 / 9"}},null,-1)),h("div",ife,[i[1]||(i[1]=h("div",{flex:"~ gap-1 justify-between items-start",w:"full"},[h("div",{flex:"~ col gap-2",w:"[calc(100%-40px)]"},[h("div",{"w-full":"","h-5":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"}),h("div",{w:"3/4","h-5":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"})]),h("div",{"shrink-0":"","w-8":"","h-8":"",rounded:"1/2",bg:"$ib-skeleton"})],-1)),!0?(g(),E("div",ofe,[...i[0]||(i[0]=[h("div",{w:"34px",h:"34px",rounded:"1/2",bg:"$ib-skeleton","shrink-0":""},null,-1),h("div",{flex:"~ col gap-1",w:"[calc(100%-50px)]"},[h("div",{w:"60%","h-3":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"}),h("div",{w:"80%","h-3":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"})],-1)])])):D("",!0)])])):t.horizontal?(g(),E("div",nfe,[h("div",{class:_e(t.horizontal?"horizontal-card-cover":"vertical-card-cover"),"shrink-0":"","aspect-video":"","h-fit":"",bg:"$ib-skeleton",rounded:"$ib-radius",style:{"aspect-ratio":"16 / 9"}},null,2),h("div",afe,[i[4]||(i[4]=h("div",{flex:"~ gap-1 justify-between items-start",w:"full"},[h("div",{"w-full":"","h-5":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"}),h("div",{"shrink-0":"","w-8":"","h-8":"",rounded:"1/2",bg:"$ib-skeleton"})],-1)),!0?(g(),E("div",rfe,[...i[3]||(i[3]=[h("div",{w:"30px",h:"30px",rounded:"1/2",bg:"$ib-skeleton","shrink-0":""},null,-1),h("div",{flex:"~ col gap-1",w:"[calc(100%-46px)]"},[h("div",{w:"60%","h-3":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"}),h("div",{w:"80%","h-3":"",bg:"$ib-skeleton",rounded:"$ib-radius-sm"})],-1)])])):D("",!0)])])):D("",!0)}}),[["__scopeId","data-v-3849c33c"]])},Symbol.toStringTag,{value:"Module"})),t$=qi(null);function dfe(){return t$}function iu(e){t$.value=e}function ufe(e,t,i){return{component:pf(QC),props:{message:e,actionLabel:t},listeners:{details:()=>iu(i)}}}class i${constructor(){this.tree=new Float64Array(1),this.heights=[]}reset(t){this.heights=t,this.tree=new Float64Array(t.length+1);for(let i=1;i<this.tree.length;i++){this.tree[i]+=t[i-1];const o=i+(i&-i);o<this.tree.length&&(this.tree[o]+=this.tree[i])}}set(t,i){const o=this.heights[t];if(o===void 0||Math.abs(o-i)<.5)return!1;this.heights[t]=i;for(let n=t+1;n<this.tree.length;n+=n&-n)this.tree[n]+=i-o;return!0}offset(t){let i=0;for(let o=Math.min(t,this.heights.length);o>0;o-=o&-o)i+=this.tree[o];return i}rowAt(t){let i=0,o=0,n=1;for(;n*2<=this.heights.length;)n*=2;for(;n>0;n=Math.floor(n/2)){const a=i+n;a<this.tree.length&&o+this.tree[a]<=t&&(i=a,o+=this.tree[a])}return Math.min(i,Math.max(0,this.heights.length-1))}}const f_={before:3,after:4},o$={before:1,after:3},n$={before:2,after:4};function mfe(e,t){for(let i=0;i<Math.max(e.length,t.length);i++){const o=e[i],n=t[i];if(!o||!n)return(o??n).start;if(o.start!==n.start||o.height!==n.height)return Math.min(o.start,n.start);if(o.end!==n.end)return Math.min(o.end,n.end)}}function pfe(e){const t=qi([]),i=qi({start:0,end:0}),o=new Map(e.snapshot?.measurements),n=new Map,a=new WeakMap,r=new Map,l=new i$,c=new Set;let d=0,u=e.columns.value,m=!1,f=!!e.snapshot,b=0,w,k,x,_,y,v=!1,S,C=0,P,T,F,B;function L(J=0,se=0){(i.value.start!==J||i.value.end!==se)&&(i.value={start:J,end:se})}function q(){const J=e.root.value;return{top:J&&J!==document.scrollingElement?J.getBoundingClientRect().top+J.clientTop:0,height:Math.max(1,J?.clientHeight||window.innerHeight)}}function K(){const{top:J,height:se}=q();let ge;for(const[ce,U]of n){if(!U.isConnected)continue;const oe=U.getBoundingClientRect(),le=oe.top-J,fe=!ge||le<ge.offset||Math.abs(le-ge.offset)<.5&&(r.get(ce)??1/0)<(r.get(ge.key)??1/0);oe.bottom>J&&oe.top<J+se&&fe&&(ge={key:ce,offset:oe.top-J})}return ge}function M(J){const se=e.root.value,ge=J&&n.get(J.key);if(se&&!K1(se)&&J&&ge?.isConnected){const ce=ge.getBoundingClientRect().top-q().top-J.offset;Math.abs(ce)>1&&(se.scrollTop+=ce)}}function $(){const J=e.container.value;if(!J)return;const{top:se,height:ge}=q();return{offset:se-J.getBoundingClientRect().top,height:ge}}function G(J,se=$()){return!se||J<=l.rowAt(Math.max(0,se.offset+se.height))}function N(){if(!m||f||v)return;const J=e.root.value;if(J&&K1(J))return;let se=J===P?.root&&J?.scrollTop===P?.scrollTop?P?.anchor:K();const ge=e.container.value;if(!se&&ge){const oe=q().top-ge.getBoundingClientRect().top;if(oe>=0&&oe<l.offset(d)){const le=l.rowAt(oe),fe=e.keys.value[le*e.columns.value];fe!==void 0&&(se={key:fe,offset:l.offset(le)-oe})}}if(!J||!se)return;const ce=J.scrollTop,U=b;v=!0,S=se,C=ce,Pt(async()=>{await Pt(),v=!1,S=void 0;const oe=Math.min(ce,Math.max(0,J.scrollHeight-J.clientHeight));U!==b||Math.abs(J.scrollTop-oe)>1||(M(se),Z())})}function W(){const J=e.keys.value.length,se=e.columns.value,ge=e.gap.value,{top:ce,height:U}=q(),oe=e.container.value,le=oe?.getBoundingClientRect(),fe=e.snapshot?.anchor&&r.get(e.snapshot.anchor.key),De=S&&r.get(S.key),ke=De!==void 0&&e.root.value?.scrollTop===C?l.offset(Math.floor(De/se))-S.offset:f||!oe?l.offset(Math.floor((fe??0)/se)):ce-le.top,me=l.rowAt(Math.max(0,ke-U*f_.before)),Le=Math.min(d,l.rowAt(ke+U*f_.after)+1);m&&!f&&document.visibilityState==="visible"&&oe?.isConnected&&le&&le.width>0&&le.height>0&&J>0&&ke+U*f_.after>0&&ke-U*f_.before<l.offset(d)?L(me*se,Math.min(J,Le*se)):L();const $e=e.enabled.value?l.rowAt(Math.max(0,ke-U*o$.before)):0,Be=e.enabled.value?Math.min(d,l.rowAt(ke+U*o$.after)+1):d,Ne=new Set;for(let ve=$e;ve<Be;ve++)Ne.add(ve);let Se=!1;for(const[ve,Oe]of n){const xe=r.get(ve);if(xe===void 0)continue;const je=Math.floor(xe/se);if(Ne.has(je))continue;const et=l.offset(je+1)>ke-U*n$.before&&l.offset(je)<ke+U*n$.after,ot=Oe.getRootNode().activeElement,rt=!e.canRelease(ve)||!!ot&&Oe.contains(ot);(et||rt)&&Ne.add(je),Se||=rt}clearTimeout(k),k=m&&Se?setTimeout(Z,2e3):void 0;const he=[];let Ce=0;for(const ve of[...Ne].sort((Oe,xe)=>Oe-xe)){ve>Ce&&he.push({start:Ce*se,end:Math.min(J,ve*se),height:Math.max(0,l.offset(ve)-l.offset(Ce)-ge)});const Oe=he[he.length-1];Oe&&Oe.height===void 0&&Oe.end===ve*se?Oe.end=Math.min(J,(ve+1)*se):he.push({start:ve*se,end:Math.min(J,(ve+1)*se)}),Ce=ve+1}Ce<d&&he.push({start:Ce*se,end:J,height:Math.max(0,l.offset(d)-l.offset(Ce)-ge)});const Q=mfe(t.value,he);if(Q!==void 0){const ve={offset:ke,height:U},Oe=l.rowAt(Math.max(0,ke+U));G(Math.floor(Q/se),ve)&&ee(t.value,he,se,Oe)&&N(),t.value=he,m&&!x&&Pt(X)}V()}function V(){T!==void 0||F!==void 0||(T=requestAnimationFrame(()=>{T=void 0,F=setTimeout(()=>{F=void 0;const J=e.root.value;m&&!v&&J&&(P={root:J,scrollTop:J.scrollTop,anchor:K()})},0)}))}function z(){T!==void 0&&cancelAnimationFrame(T),clearTimeout(F),T=F=void 0}function Z(){!m||f||w!==void 0||(w=requestAnimationFrame(()=>{w=void 0,W()}))}function ae(J){const se=o.get(J);return se?.layout===e.layout.value?Math.max(1,se.height+e.estimatedHeight.value-se.estimatedHeight):e.estimatedHeight.value}function de(J){const se=o.get(J);return se?.layout===e.layout.value&&se.estimatedHeight===e.estimatedHeight.value}function ie(J,se,ge){const ce=new Set;for(const U of J){if(U.height!==void 0||U.end<=U.start)continue;const oe=Math.min(ge,Math.floor((U.end-1)/se));for(let le=Math.floor(U.start/se);le<=oe;le++)ce.add(le)}return ce}function ee(J,se,ge,ce){const U=ie(J,ge,ce),oe=ie(se,ge,ce);for(let fe=0;fe<=ce;fe++)if(U.has(fe)!==oe.has(fe)&&c.has(fe))return!0;const le=new Map(J.filter(fe=>fe.height!==void 0).map(fe=>[`${fe.start}:${fe.end}`,fe.height]));return se.some(fe=>{const De=`${fe.start}:${fe.end}`;return fe.height!==void 0&&Math.floor(fe.start/ge)<=ce&&le.has(De)&&le.get(De)!==fe.height})}function Y(){const J=e.keys.value,se=e.columns.value,ge={keys:J,columns:se,gap:e.gap.value,estimatedHeight:e.estimatedHeight.value,layout:e.layout.value,enabled:e.enabled.value};let ce=0;const U=B;if(U&&U.columns===ge.columns&&U.gap===ge.gap&&U.estimatedHeight===ge.estimatedHeight&&U.layout===ge.layout&&U.enabled===ge.enabled){let le=0;for(;le<U.keys.length&&le<J.length&&U.keys[le]===J[le];)le++;ce=le===U.keys.length&&le===J.length?1/0:Math.floor(le/se)}B=ge,G(ce)&&N(),u=se,r.clear(),d=Math.ceil(J.length/se);const oe=Array.from({length:d},()=>0);c.clear(),J.forEach((le,fe)=>{r.set(le,fe);const De=Math.floor(fe/se);oe[De]=Math.max(oe[De],ae(le)),de(le)||c.add(De)});for(const le of o.keys())r.has(le)||o.delete(le);l.reset(oe.map(le=>le+e.gap.value)),W()}function X(){if(!m||u!==e.columns.value)return;const J=new Map,se=[];for(const[oe,le]of n){const fe=r.get(oe);if(fe===void 0||!le.isConnected)continue;const De=le.getBoundingClientRect().height;if(De<=0)continue;se.push([oe,De]);const ke=Math.floor(fe/e.columns.value);J.set(ke,Math.max(J.get(ke)??0,De))}let ge=1/0;for(const[oe,le]of J)Math.abs(l.offset(oe+1)-l.offset(oe)-(le+e.gap.value))>=.5&&(ge=Math.min(ge,oe));G(ge)&&N();for(const[oe,le]of se)o.set(oe,{height:le,layout:e.layout.value,estimatedHeight:e.estimatedHeight.value});const ce=e.keys.value;for(const oe of J.keys()){const le=Math.min(ce.length,(oe+1)*e.columns.value);let fe=!0;for(let De=oe*e.columns.value;De<le&&fe;De++)fe=de(ce[De]);fe&&c.delete(oe)}let U=!1;for(const[oe,le]of J)U=l.set(oe,le+e.gap.value)||U;U&&W()}function te(J,se){const ge=n.get(J);ge!==se&&(ge&&(x?.unobserve(ge),n.delete(J)),se instanceof HTMLElement&&(n.set(J,se),a.set(se,J),x?.observe(se)))}function be(){return X(),{measurements:[...o],renderedKeys:[...n.keys()],anchor:K()}}function we(){b++,L(),w!==void 0&&cancelAnimationFrame(w),w=void 0,clearTimeout(k),k=void 0,z(),x?.disconnect(),_?.disconnect(),x=_=void 0,y?.removeEventListener("scroll",Z),window.removeEventListener("resize",Z),document.removeEventListener("visibilitychange",Ae),y=void 0}function Ae(){document.visibilityState!=="visible"?L():Z()}function We(){if(we(),!m)return;const J=e.root.value;y=!J||J===document.scrollingElement?window:J,y.addEventListener("scroll",Z,{passive:!0}),window.addEventListener("resize",Z,{passive:!0}),document.addEventListener("visibilitychange",Ae),typeof ResizeObserver<"u"&&(x=new ResizeObserver(se=>{se.some(ge=>a.has(ge.target))&&X()}),n.forEach(se=>x?.observe(se)),_=new ResizeObserver(Z),_.observe(J||document.documentElement),e.container.value&&_.observe(e.container.value)),Z()}function Qe(){m||(m=!0,We(),Pt(()=>{m&&(e.restoreScroll?.(),f&&(M(e.snapshot?.anchor),e.afterAnchorRestore?.()),f=!1,X(),W())}))}function re(){m=!1,we()}return Ee([e.keys,e.columns,e.gap,e.estimatedHeight,e.layout,e.enabled],Y,{immediate:!0}),Ee([e.root,e.container],We,{flush:"post"}),Ht(Qe),Yr(Qe),Zr(re),ri(()=>{re(),n.clear(),o.clear()}),{ranges:t,loadingRange:i,setElement:te,captureSnapshot:be}}function ffe(e){const t=H(()=>({"--grid-cols-base":p.value.gridColumns.base,"--grid-cols-sm":p.value.gridColumns.sm,"--grid-cols-md":p.value.gridColumns.md,"--grid-cols-lg":p.value.gridColumns.lg,"--grid-cols-xl":p.value.gridColumns.xl,"--grid-cols-xxl":p.value.gridColumns.xxl}));return{gridClass:H(()=>{const o=e();return o==="adaptive"?["grid-adaptive"]:o==="twoColumns"?p.value.autoSwitchListLayout?["grid-two-columns","grid-list-auto-switch"]:["grid-two-columns"]:["grid-one-column"]}),gridCssVars:t}}function kk(e,t=new WeakMap){if(e===null||typeof e!="object")return e;const i=Wi(e);if(t.has(i))return t.get(i);const o=Array.isArray(i)?Array.from({length:i.length}):{};t.set(i,o);for(const n of Object.keys(i)){const a=kk(i[n],t);n==="__proto__"?Object.defineProperty(o,n,{value:a,writable:!0,enumerable:!0,configurable:!0}):o[n]=a}return o}function bfe(){const e=new Map;let t=0;return{get generation(){return t},take(i){const o=e.get(i);return e.delete(i),o},save(i,o,n){n===t&&e.set(i,kk(o))},clear(){t++,e.clear()}}}const a$=Symbol("home-tab-data-cache");function gfe(e,t,i,o){const n=bfe();return Aa(a$,{cache:n,activeKey:e,restoreScroll:t,keepContentInView:i,preserveScrollPosition:o}),n}const r$=Symbol("home-tab-state");function Fl(e={}){const t=e.retainedFields&&new Set(e.retainedFields),i=nn(a$,void 0),o=i?.preserveScrollPosition()??!1,n=i?.activeKey()??"",a=i?.cache.generation??0;let r=i?.cache.take(n);const l=new Map;let c=!1;function d(k,x){return t&&!t.has(k)?x:r&&Object.hasOwn(r,k)?r[k]:x}function u(k,x){const _=d(k,x);return r&&delete r[k],_}function m(k,x){return t&&!t.has(k)?()=>{}:(l.set(k,x),()=>{if(c||l.get(k)!==x)return;const _=kk(x());l.set(k,()=>_)})}function f(){return!i||i.activeKey()===n&&i.cache.generation===a}function b(){return!c&&f()}const w={enabled:!!i,preserveScrollOnEntry:o,restored:!!r,read:d,take:u,capture:m,isCurrent:b,isActiveTab:f,ref(k,x){const _=O(u(k,x));return m(k,()=>_.value),_},reactive(k,x){const _=ci(u(k,x));return m(k,()=>_),_},restoreScroll(){b()&&i?.restoreScroll()},keepContentInView(){b()&&!o&&i?.keepContentInView()}};return Aa(r$,w),ri(()=>{c=!0,i&&i.cache.generation===a&&i.cache.save(n,Object.fromEntries([...l].map(([k,x])=>[k,x()])),a),l.clear(),r=void 0}),w}function hfe(){return nn(r$,void 0)}const vfe={class:"video-card-grid-root"},_fe={class:"grid-state-actions"},yfe=["data-index","aria-hidden"],wfe={class:"grid-state-actions"},kfe=2,s$=3,ya=st(qe({__name:"VideoCardGrid",props:{items:{},stateKey:{},gridLayout:{},loading:{type:Boolean,default:!1},noMoreContent:{type:Boolean,default:!1},showNoMoreContent:{type:Boolean,default:!0},needToLoginFirst:{type:Boolean,default:!1},videoType:{},showPreview:{type:Boolean,default:!1},showWatchLater:{type:Boolean,default:!0},moreBtn:{type:Boolean,default:!0},hideAuthor:{type:Boolean},hideWatchedBadge:{type:Boolean},disableContentVisibility:{type:Boolean,default:!1},transformItem:{},cardClickHandler:{},cardClickObserver:{},getRemovedState:{},cardExposureHandler:{},coverTopLeftAlwaysVisible:{type:Boolean},getItemKey:{},isSkeletonItem:{type:Function,default:void 0},initialSkeletonCount:{default:30},emptyDescription:{},requestFailedDescription:{},loginButtonText:{},refreshButtonText:{},enableRowPadding:{type:Boolean,default:!1},showLoadingMoreSkeleton:{type:Boolean,default:!0},loadingMoreSkeletonCount:{default:10},showLoadMoreIndicator:{type:Boolean,default:!1},loadMoreIndicatorHeight:{default:"110px"},isFollowingPage:{type:Boolean},requestFailed:{type:Boolean,default:!1},errorReportSource:{}},emits:["loadMore","refresh","login"],setup(e,{emit:t}){const i=e,o=t,n=O(null),a=O(null),r=O(!1),l=O(!1),c=O(0),d=nn("IB_APP",void 0),u=Lc(),m=hfe(),f=`grid:${i.stateKey||"default"}`,b=m?.take(f,void 0),w=b?.window&&m?.preserveScrollOnEntry?{...b.window,anchor:void 0}:b?.window;let k;ri(()=>k?.());const{gridClass:x,gridCssVars:_}=ffe(()=>i.gridLayout),y=H(()=>rt(i.initialSkeletonCount,30)),v=O(0),S=O(0),C=O(0),P=H(()=>i.needToLoginFirst||!i.loading?!1:i.items.length===0);function T(Ue){return{_isSkeleton:!0,_skeletonId:`skeleton-${Ue}`}}const F=H(()=>P.value?Array.from({length:y.value},(Ue,wt)=>T(wt)):[]),B=H(()=>i.showLoadingMoreSkeleton&&i.loading&&i.items.length>0&&!i.needToLoginFirst),L=H(()=>{if(!B.value)return[];const Ue=rt(i.loadingMoreSkeletonCount,10),wt=Be(),kt=(i.items.length+Ue)%wt,ei=Ue+(kt===0?0:wt-kt),Gt=i.items.length;return Array.from({length:ei},(Ni,Gi)=>T(Gt+Gi))}),q=H(()=>P.value?F.value:B.value?[...i.items,...L.value]:i.items),K=H(()=>{const Ue=new Map;return q.value.map((wt,kt)=>{const ei=Oi(wt,kt),Gt=Ue.get(ei)??0;return Ue.set(ei,Gt+1),Gt?`${ei}#dup${Gt}`:ei})});function M(){return typeof document>"u"||document.visibilityState==="visible"}function $(){return!M()||C.value>=s$||v.value>=kfe?!1:!i.loading&&!i.noMoreContent&&!i.needToLoginFirst&&i.items.length>0}const G=O(!1);let N=null;function W(){if(!d?.isHomeTabSwitching.value&&$()){if(G.value)return;G.value=!0,o("loadMore"),N!==null&&window.clearTimeout(N),N=window.setTimeout(()=>{i.loading||(G.value=!1),N=null},1500)}}const V=typeof window<"u"&&"IntersectionObserver"in window,z=typeof navigator<"u"&&/\bFirefox\//.test(navigator.userAgent);let Z=null,ae=null,de=!1,ie=null,ee=!1;const Y=new Map,X=new WeakMap,te=new WeakMap,be=new Set(b?.exposedKeys),we=new Map,Ae=new Map(b?.cardStates.map(([Ue,wt])=>[Ue,ci(wt)])),We=new Map;function Qe(){Z&&(Z.disconnect(),Z=null),r.value=!1}function re(){ae?.disconnect(),ae=null}function J(){re(),!(!V||!de||!i.cardExposureHandler)&&(ae=new IntersectionObserver(Ue=>{!de||!M()||Ue.forEach(wt=>{if(!wt.isIntersecting)return;const kt=wt.target,ei=X.get(kt),Gt=te.get(kt);ei===void 0||Gt===void 0||be.has(Gt)||(be.add(Gt),ae?.unobserve(kt),i.cardExposureHandler?.(ei))})},{root:Wt(),threshold:0}),Y.forEach((Ue,wt)=>{be.has(wt)||ae?.observe(Ue)}))}function se(Ue,wt,kt){kt?we.set(Ue,kt):we.delete(Ue);const ei=i.cardExposureHandler?kt instanceof Element?kt:kt?.$el:void 0,Gt=ei instanceof HTMLElement?ei:void 0,Ni=Y.get(Ue);if(Gt&&Ni===Gt){X.set(Gt,wt);return}Ni&&(ae?.unobserve(Ni),Y.delete(Ue)),Gt&&(Y.set(Ue,Gt),X.set(Gt,wt),te.set(Gt,Ue),be.has(Ue)||ae?.observe(Gt))}function ge(){if(!V||!de)return;Qe();const Ue=a.value;if(!Ue)return;const wt=Wt(),kt=Ft(wt);Z=new IntersectionObserver(ei=>{if(!de||!M())return;const Gt=ei[0];Gt&&(r.value=Gt.isIntersecting,Gt.isIntersecting||(l.value=!1),Gt.isIntersecting&&fe())},{root:wt,rootMargin:`0px 0px ${kt}px 0px`,threshold:0}),Z.observe(Ue)}let ce=null;const U=new Set;function oe(Ue){const wt={};wt.frame=requestAnimationFrame(()=>{wt.frame=void 0,wt.timer=window.setTimeout(()=>{U.delete(wt),de&&Ue()},0)}),U.add(wt)}function le(){for(const Ue of U)Ue.frame!==void 0&&cancelAnimationFrame(Ue.frame),Ue.timer!==void 0&&window.clearTimeout(Ue.timer);U.clear()}function fe(){if(!(!de||!M())){if(i.loading){r.value&&(l.value=!0);return}if($()&&!(!i.showLoadingMoreSkeleton&&!ze())){if(V&&r.value){W();return}ce===null&&(ce=requestAnimationFrame(()=>{ce=null,!(!de||!M())&&yt()&&W()}))}}}const De=O0(fe,100);function ke(){De()}function me(){const Ue=n.value?.clientWidth;Ue&&Math.abs(Ue-c.value)>.5&&(c.value=Ue),De()}function Le(){ee||(ee=!0,p.value.useOriginalBilibiliHomepage?window.addEventListener("scroll",ke,{passive:!0}):na.on(El,ke),window.addEventListener("resize",me,{passive:!0}))}function $e(){ee&&(ee=!1,na.off(El,ke),window.removeEventListener("scroll",ke),window.removeEventListener("resize",me))}function Be(){const Ue=n.value?.clientWidth||(typeof window<"u"?window.innerWidth:0);return Tt(i.gridLayout,Ue)}function Ne(){const Ue=Be(),wt=i.items.length%Ue;return wt===0?0:Ue-wt}Ee(()=>i.loading,(Ue,wt)=>{if(Ue&&r.value&&i.items.length>0&&(l.value=!0),Ue||(G.value=!1,N!==null&&(window.clearTimeout(N),N=null),i.requestFailed&&(C.value++,C.value>=s$&&console.warn(`[VideoCardGrid] 连续请求失败 ${C.value} 次，停止加载`)),S.value>0&&i.items.length===S.value&&v.value++),wt&&!Ue){const kt=l.value;l.value=!1,oe(()=>{if(Je()&&(i.showLoadingMoreSkeleton||ze())){W();return}if(kt&&i.showLoadingMoreSkeleton&&yt()){fe();return}if(kt){const ei=Ne();if(ei===0||ei>2)return}fe()})}}),Ee(()=>i.items.length,(Ue,wt)=>{if(Ue===0&&wt>0){v.value=0,C.value=0,S.value=0,l.value=!1,be.clear();return}Ue>S.value&&(v.value=0,C.value=0),S.value=Ue,G.value=!1,!(i.loading||l.value)&&oe(fe)}),Ee(()=>i.noMoreContent,(Ue,wt)=>{wt&&!Ue&&(v.value=0,C.value=0)}),Ee(a,()=>{ge()}),Ee(()=>d?.isHomeTabSwitching.value,Ue=>{!Ue&&de&&Pt(()=>{fe()})});function Se(){de||(de=!0,ie=null,Le(),$i(),document.addEventListener("visibilitychange",ft),Pt(()=>{de&&(ge(),J(),fe())}))}function he(){de&&(de=!1,document.removeEventListener("visibilitychange",ft),$e(),Qe(),re(),Bt(),le(),ce!==null&&(cancelAnimationFrame(ce),ce=null))}Ht(()=>{Se()}),Yr(Se),Zr(he),vn(()=>{he(),N!==null&&(window.clearTimeout(N),N=null),ce!==null&&(cancelAnimationFrame(ce),ce=null),Bt(),Y.clear(),be.clear(),we.clear(),Ae.clear(),We.clear(),St()});const Ce=H(()=>i.gridLayout!=="adaptive"),Q=H(()=>{if(i.gridLayout!=="twoColumns"||!p.value.autoSwitchListLayout)return!1;const Ue=c.value||n.value?.clientWidth||0;return Ue?R1(i.gridLayout,Ue,!0,p.value.autoSwitchListLayoutBreakpoint)===1:!1}),ve=H(()=>{const Ue=i.gridLayout==="oneColumn"||Q.value,wt=Ue?wi.videoCardCoverRatioOneColumn:wi.videoCardCoverRatioTwoColumns,kt=Ue?p.value.videoCardCoverRatioOneColumn:p.value.videoCardCoverRatioTwoColumns;return W1(kt,wt)}),Oe=H(()=>({..._.value,"--video-card-cover-flex":ve.value,"--video-card-info-flex":100-ve.value})),xe=H(()=>[...x.value,...Q.value?["grid-list-auto-switch-single"]:[]]),je=H(()=>!i.loading&&(i.noMoreContent||i.requestFailed)&&i.items.length===0&&!i.needToLoginFirst),et=H(()=>i.showNoMoreContent&&(i.noMoreContent||i.requestFailed&&!i.loading)&&i.items.length>0&&!i.needToLoginFirst),ot=H(()=>i.requestFailed&&!!i.errorReportSource&&B0(i.errorReportSource?.queries));function rt(Ue,wt){const kt=Number(Ue);return!Number.isFinite(kt)||kt<=0?wt:Math.max(1,Math.round(kt))}function Tt(Ue,wt){return Ue==="adaptive"?$U(wt,p.value.gridColumns):R1(Ue,wt,p.value.autoSwitchListLayout,p.value.autoSwitchListLayoutBreakpoint)}function Wt(){if(p.value.useOriginalBilibiliHomepage)return document.scrollingElement;const Ue=n.value;if(!Ue)return null;if(ie?.isConnected&&ie.contains(Ue))return ie;const wt=d?.scrollViewportRef.value;let kt=Ue.parentElement;for(;kt;){if(kt===wt||/auto|scroll|overlay/.test(window.getComputedStyle(kt).overflowY))return ie=kt,kt;kt=kt.parentElement}return ie=null,null}function Ft(Ue=Wt()){return Math.max(1,Ue?.clientHeight||(typeof window<"u"?window.innerHeight:0))}function Si(Ue){return Ue.scrollHeight-Ue.clientHeight-Ue.scrollTop}function Hi(Ue){return!!Ue&&Ue.clientHeight>0&&Ue.scrollHeight>0}function ze(){const Ue=Wt();return Hi(Ue)?Ue.scrollHeight>Ue.clientHeight+1:!1}function yt(){const Ue=Wt();return Hi(Ue)?Si(Ue)<=Ft(Ue):!1}function Je(){const Ue=Wt();return Hi(Ue)?Si(Ue)<=2:!1}function ft(){if(!M()){r.value=!1,l.value=!1;return}de&&Pt(()=>{!de||!M()||(ge(),fe())})}let nt=null;function Bt(){nt?.disconnect(),nt=null}function $i(){if(Bt(),!de)return;const Ue=n.value;Ue&&(c.value=Math.max(1,Ue.clientWidth||window.innerWidth),!(typeof ResizeObserver>"u")&&(nt=new ResizeObserver(wt=>{const kt=wt[0]?.contentRect.width;!kt||Math.abs(kt-c.value)<=.5||(c.value=kt)}),nt.observe(Ue)))}Ee(n,()=>{$i()});function fi(Ue){return Ue?i.videoType==="rcmd"||i.videoType==="appRcmd"?i.videoType:jw(Ue)?"bangumi":i.videoType||"common":i.videoType||"common"}function ui(Ue,wt){const kt=K.value[wt]??Oi(Ue,wt),ei=i.videoType||"common";if(Ue?._isSkeleton)return{key:kt,index:wt,item:Ue,skeleton:!0,type:ei,video:void 0};if(i.isSkeletonItem)try{if(i.isSkeletonItem(Ue))return{key:kt,index:wt,item:Ue,skeleton:!0,type:ei,video:void 0}}catch{}const Gt=zt(Ue,kt),Ni=!Gt||Gt.id==null&&!Gt.bvid,Gi=Ni?ei:fi(Gt);return{key:kt,index:wt,item:Ue,skeleton:Ni,type:Gi,video:Gt}}const Ri=H(()=>(n.value,d?.scrollViewportRef.value,Wt())),Xe=H(()=>!!m?.enabled||i.items.length>80),ut=H(()=>Tt(i.gridLayout,c.value||1200)),xt=H(()=>Ce.value?16:20),Mt=H(()=>{const Ue=c.value||1200,wt=ut.value,kt=Math.max(1,(Ue-(wt-1)*xt.value)/wt),ei=Ce.value?Math.max(1,kt-24)*ve.value/100*9/16:kt*9/16;return Ce.value?Math.max(ei,130)+16:ei+110}),Vt=H(()=>[i.gridLayout,p.value.videoCardLayout,p.value.videoCardTitleFontSize,p.value.videoCardAuthorFontSize,p.value.videoCardMetaFontSize,p.value.showVideoCardAuthorAvatar,p.value.showVideoCardAuthorName,p.value.showVideoCardCategory,p.value.showVideoCardVideoTag,p.value.showVideoCardRecommendTag,p.value.showVideoCardPublishTime,p.value.showVideoCardViewCount,p.value.showVideoCardDanmakuCount,i.hideAuthor].join(":")),Qt=pfe({root:Ri,container:n,keys:K,columns:ut,gap:xt,enabled:Xe,estimatedHeight:Mt,layout:Vt,canRelease:Ue=>we.get(Ue)?.canRecycle!==!1,snapshot:w,restoreScroll:m?.restoreScroll,afterAnchorRestore:m?.keepContentInView});k=m?.capture(f,()=>({window:Qt.captureSnapshot(),cardStates:[...Ae],exposedKeys:[...be]}));const Te=H(()=>{const Ue=[];for(const wt of Qt.ranges.value){if(wt.height!==void 0){Ue.push({key:`spacer:${wt.start}`,height:wt.height});continue}for(let kt=wt.start;kt<wt.end;kt++){const ei=ui(q.value[kt],kt);Ue.push({key:`card:${typeof ei.key}:${ei.key}`,card:ei})}}return Ue});function Ge(Ue){let wt=Ae.get(Ue);return wt||(wt=ci(QL()),Ae.set(Ue,wt)),wt}function _t(Ue,wt){let kt=We.get(Ue);if(!kt){const ei={item:wt};ei.ref=Gt=>se(Ue,ei.item,Gt),ei.click=Gt=>i.cardClickHandler?.(ei.item,Gt),ei.observe=Gt=>i.cardClickObserver?.(ei.item,Gt),kt=ei,We.set(Ue,kt)}return kt.item=wt,kt}function Ct(Ue){const wt=_t(Ue.key,Ue.item);return{ref:wt.ref,"data-index":Ue.index,skeleton:Ue.skeleton,type:Ue.type,video:Ue.video,persistentState:Ge(Ue.key),removedState:Ue.skeleton?void 0:i.getRemovedState?.(Ue.item),showPreview:i.showPreview,showWatcherLater:i.showWatchLater,horizontal:Ce.value,moreBtn:i.moreBtn,hideAuthor:i.hideAuthor,hideWatchedBadge:i.hideWatchedBadge,disableContentVisibility:i.disableContentVisibility||Xe.value,isFollowingPage:i.isFollowingPage,customClickHandler:i.cardClickHandler?wt.click:void 0,primaryClickObserver:i.cardClickObserver?wt.observe:void 0,coverTopLeftAlwaysVisible:i.coverTopLeftAlwaysVisible}}const tt=F6(),Me=()=>Object.keys(tt).length>0;Ee(K,Ue=>{const wt=new Set(Ue);for(const kt of Ae.keys())wt.has(kt)||Ae.delete(kt);for(const kt of We.keys())wt.has(kt)||We.delete(kt);for(const kt of be)wt.has(kt)||be.delete(kt)},{immediate:!0});let mt=new Map;function St(){mt=new Map}Ee(()=>i.transformItem,()=>{St()}),Ee(()=>Te.value.flatMap(Ue=>Ue.card?[Ue.card.key]:[]),Ue=>{const wt=new Set(Ue);for(const kt of mt.keys())wt.has(kt)||mt.delete(kt)},{flush:"post"});function zt(Ue,wt){if(Ue&&!Ue?._isSkeleton)try{const kt=mt.get(wt);if(kt&&kt.item===Ue)return kt.video;const ei=i.transformItem(Ue);return mt.set(wt,{item:Ue,video:ei}),ei}catch{return}}const Xt=H(()=>{const Ue=u.accountMid;if(!Ue||!i.moreBtn||!p.value.showVideoCardMoreButton||i.isFollowingPage||d?.isHomeTabSwitching.value||m&&!m.isCurrent())return[];if(!["followUser","blockUser"].some(Ni=>p.value.videoCardContextMenuConfig.find(Gi=>Gi.key===Ni)?.visible??!0))return[];const kt=new Set,{start:ei,end:Gt}=Qt.loadingRange.value;for(let Ni=ei;Ni<Gt;Ni++){const Gi=ui(q.value[Ni],Ni);if(Gi.skeleton||Gi.type==="bangumi"||Gi.video&&jw(Gi.video))continue;const un=Array.isArray(Gi.video?.author)?Gi.video.author[0]:Gi.video?.author,Ko=un?.mid;typeof Ko!="number"||!Number.isSafeInteger(Ko)||Ko<=0||Ko===Ue||typeof un?.followed=="boolean"||kt.add(Ko)}return[...kt]});Km(Xt,Xt);function Pi(){o("login")}function Vi(){o("refresh")}function Oi(Ue,wt){if(Ue?._skeletonId)return Ue._skeletonId;if(!Ue)return`empty-${wt}`;try{return i.getItemKey(Ue,wt)}catch{return`error-${wt}`}}return(Ue,wt)=>{const kt=Et("Button"),ei=Et("Empty"),Gt=Et("VideoCard");return g(),E("div",vfe,[Ue.needToLoginFirst?(g(),ue(ei,{key:0,"mt-6":"",description:Ue.$t("common.please_log_in_first")},{default:I(()=>[A(kt,{type:"primary",onClick:Pi},{default:I(()=>[He(R(Ue.loginButtonText||Ue.$t("common.login")),1)]),_:1})]),_:1},8,["description"])):s(je)?(g(),ue(ei,{key:1,"mt-6":"",description:Ue.emptyDescription||(Ue.requestFailed?Ue.requestFailedDescription||Ue.$t(s(ot)?"common.api_error.host_permission_denied":"common.api_error.request_failed"):Ue.$t("common.no_more_content"))},{default:I(()=>[h("div",_fe,[A(kt,{type:"primary",onClick:Vi},{default:I(()=>[He(R(Ue.refreshButtonText||Ue.$t("common.operation.refresh")),1)]),_:1}),Ue.requestFailed&&Ue.errorReportSource?(g(),ue(kt,{key:0,type:"secondary",onClick:wt[0]||(wt[0]=Ni=>s(iu)(Ue.errorReportSource))},{default:I(()=>[He(R(Ue.$t("common.api_error.details")),1)]),_:1})):D("",!0)])]),_:1},8,["description"])):(g(),E("div",{key:2,ref_key:"gridContainerRef",ref:n,class:_e(["video-card-grid-container",[s(xe),{"is-firefox":s(z)}]]),m:"b-0 t-0",relative:"","w-full":"",style:dt(s(Oe))},[(g(!0),E(ye,null,Ze(s(Te),Ni=>(g(),E("div",{key:Ni.key,ref_for:!0,ref:Gi=>Ni.card&&s(Qt).setElement(Ni.card.key,Gi),class:_e(Ni.card?"video-card-slot":"video-card-spacer"),"data-index":Ni.card?.index,style:dt(Ni.card?void 0:{height:`${Ni.height}px`}),"aria-hidden":Ni.card?void 0:!0},[Ni.card&&!Me()?(g(),ue(Gt,ua({key:0,ref_for:!0},Ct(Ni.card)),null,16)):Ni.card?(g(),ue(Gt,ua({key:1,ref_for:!0},Ct(Ni.card)),Sr({_:2},[Ze(Ue.$slots,(Gi,un)=>({name:un,fn:I(()=>[hi(Ue.$slots,un,{item:Ni.card.item},void 0,!0)])}))]),1040)):D("",!0)],14,yfe))),128)),h("div",{ref_key:"loadMoreSentinelRef",ref:a,class:"load-more-sentinel","aria-hidden":"true"},null,512)],6)),Ue.showLoadMoreIndicator?(g(),ue(qd,{key:3,class:"load-more-loading",show:Ue.loading,"keep-space":!0,"min-height":Ue.loadMoreIndicatorHeight},null,8,["show","min-height"])):D("",!0),s(et)?(g(),ue(ei,{key:4,class:"pb-4",description:Ue.requestFailed?Ue.requestFailedDescription||Ue.$t(s(ot)?"common.api_error.host_permission_denied":"common.api_error.request_failed"):Ue.$t("common.no_more_content")},{default:I(()=>[h("div",wfe,[A(kt,{type:"primary",onClick:Vi},{default:I(()=>[He(R(Ue.refreshButtonText||Ue.$t("common.operation.refresh")),1)]),_:1}),Ue.requestFailed&&Ue.errorReportSource?(g(),ue(kt,{key:0,type:"secondary",onClick:wt[1]||(wt[1]=Ni=>s(iu)(Ue.errorReportSource))},{default:I(()=>[He(R(Ue.$t("common.api_error.details")),1)]),_:1})):D("",!0)])]),_:1},8,["description"])):D("",!0)])}}}),[["__scopeId","data-v-ea367578"]]),Sfe=Object.freeze(Object.defineProperty({__proto__:null,default:ya},Symbol.toStringTag,{value:"Module"})),b_=860,Pfe=.92,g_=64,l$=`calc(100vw - ${g_}px)`,Jb=`min(calc(100dvh - ${g_}px), max(280px, min(88dvh, 49.5vw)))`,eg=`min(92vw, calc(${Pfe*100}dvh * 16 / 9), ${l$})`;function Cfe(e){if(window.innerWidth<=b_)return!1;try{const{protocol:t,hostname:i,pathname:o}=new URL(e,location.href);return/^https?:$/.test(t)&&(i==="www.bilibili.com"||i==="bilibili.com")&&/^\/(?:video|bangumi\/play|cheese\/play|list|festival)\//.test(ef(o))}catch{return!1}}const Sk=".bpx-player-ctrl-web, .bilib-player-video-web-fullscreen, .squirtle-video-pagefullscreen",c$=".bpx-player-ctrl-full, .bilib-player-video-btn-fullscreen, .squirtle-video-fullscreen";function d$(e){return e.fullscreenElement||e.webkitFullscreenElement||null}function u$(e){return!!e?.classList.contains("bpx-state-entered")}function m$(e){if(d$(document)===e)return!0;try{const t=e.contentDocument;return t?d$(t)||t.querySelector('[data-screen="web"], [data-screen="full"]')?!0:u$(t.querySelector(Sk))||u$(t.querySelector(c$)):!1}catch{return null}}function p$(e,t){let i=!1,o=!1,n=null;const a=new WeakSet,r=()=>{i||t()},l=new MutationObserver(r),c=u=>{!u||a.has(u)||(a.add(u),l.observe(u,{attributes:!0,attributeFilter:["class","data-screen"]}))},d=()=>{if(i)return!0;try{const u=e.contentWindow,m=e.contentDocument;return!u||!m?!1:(o||(u.addEventListener("fullscreenchange",r),m.addEventListener("fullscreenchange",r),u.addEventListener("webkitfullscreenchange",r),o=!0),c(m.querySelector(Sk)),c(m.querySelector(c$)),c(m.querySelector(".bpx-player-container, #bilib-player, .bilib-player, [data-screen]")),r(),!!(m.querySelector(Sk)||m.querySelector(".bpx-player-container, #bilib-player, .bilib-player")))}catch{return!0}};if(document.addEventListener("fullscreenchange",r),document.addEventListener("webkitfullscreenchange",r),!d()){let u=0;n=setInterval(()=>{u++,(d()||u>=40)&&n&&(clearInterval(n),n=null)},250)}return()=>{i=!0,n&&(clearInterval(n),n=null),l.disconnect(),document.removeEventListener("fullscreenchange",r),document.removeEventListener("webkitfullscreenchange",r);try{const u=e.contentWindow,m=e.contentDocument;u?.removeEventListener("fullscreenchange",r),m?.removeEventListener("fullscreenchange",r),u?.removeEventListener("webkitfullscreenchange",r)}catch{}}}function f$(e){try{const t=e.contentWindow?.document;if(!t)return;t.documentElement.classList.add("remove-top-bar-without-placeholder"),t.documentElement.style.setProperty("overflow-x","hidden","important"),t.documentElement.style.setProperty("overflow-y","auto","important"),t.documentElement.style.setProperty("overscroll-behavior","contain","important"),t.body&&(t.body.style.setProperty("overflow-x","hidden","important"),t.body.style.setProperty("overflow-y","auto","important"),t.body.style.setProperty("height","auto","important"))}catch{}}function b$(e){try{e.contentWindow?.postMessage({type:"IB_OPUS_DISPOSE"},"*")}catch{}try{const i=e.contentWindow?.document;if(i){i.querySelectorAll("video, audio").forEach(o=>{const n=o;try{n.pause(),n.srcObject=null,n.removeAttribute("src"),n.querySelectorAll("source").forEach(a=>{a.removeAttribute("src"),a.removeAttribute("srcset")}),n.load()}catch{}});try{i.open(),i.write("<!doctype html><title></title>"),i.close()}catch{}}}catch{}try{e.src="about:blank"}catch{}try{e.removeAttribute("src")}catch{}}const xfe={class:"video-dialog-actions__bar"},Efe=["href","aria-hidden","tabindex"],Tfe=["aria-label"],Afe={class:"video-dialog-frame__loading","aria-hidden":"true"},Lfe=["src"],$fe=["name","src","title"],g$=Object.assign({"./ALink.vue":yz,"./ApiErrorDetailsDialog.vue":Gq,"./ApiErrorToastContent.vue":Zq,"./AppAuthorizationDialog.vue":bj,"./AppBackground.vue":dK,"./ArticleCard/ArticleCard.vue":RK,"./BangumiCard/BangumiCard.vue":ZK,"./BangumiCard/BangumiCardSkeleton.vue":IK,"./BangumiEpisodeList/BangumiEpisodeList.vue":tG,"./Button.vue":iG,"./CodeEditor.vue":oG,"./ConfirmDialogOverlay.vue":bG,"./ContextMenu.vue":vG,"./Dialog.vue":TG,"./Dock/Dock.vue":DY,"./Empty.vue":UY,"./FirefoxScrollbar.vue":HY,"./HeaderFilterPopover.vue":XY,"./HorizontalScrollView.vue":JY,"./Icon.vue":AG,"./IframeDrawer.vue":sZ,"./IframePage.vue":wZ,"./Input.vue":CZ,"./LazyPicture.vue":KZ,"./LiquidSegmentIndicator.vue":ZZ,"./List/List.vue":XZ,"./List/ListItem.vue":tX,"./Loading.vue":nX,"./Logo.vue":rX,"./MaskDismissButton.vue":lX,"./MediaEpisodeSelect/MediaEpisodeSelect.vue":bX,"./MomentCard/MomentAdditionalCard.vue":TX,"./MomentCard/MomentAuthorHeader.vue":NX,"./MomentCard/MomentCard.vue":Tne,"./MomentCard/MomentCardFooter.vue":gJ,"./MomentCard/MomentCommentComposer.vue":JJ,"./MomentCard/MomentCommentTree.vue":uee,"./MomentCard/MomentComments.vue":Ate,"./MomentCard/MomentContextMenu.vue":wie,"./MomentCard/MomentDescription.vue":Lie,"./MomentCard/MomentForwardCard.vue":Qie,"./MomentCard/MomentForwardVideo.vue":Soe,"./MomentCard/MomentHotComment.vue":Aoe,"./MomentCard/MomentImageGallery.vue":Die,"./MomentCard/MomentImageGrid.vue":Uie,"./MomentCard/MomentImageSet.vue":Hie,"./MomentCard/MomentLotteryDialog.vue":Lne,"./MomentCard/MomentMediaCover.vue":zoe,"./MomentCard/MomentReportDialog.vue":_ie,"./MomentCard/MomentRepost.vue":Xoe,"./MomentCard/MomentRichEditor.vue":VJ,"./MomentCard/MomentRichText.vue":xie,"./MomentCard/MomentVideoCard.vue":goe,"./MomentCard/MomentVideoPreview.vue":toe,"./MomentCard/MomentVote.vue":hne,"./MovieCard/MovieCard.vue":Une,"./Picture.vue":qne,"./PipWindow.vue":Yne,"./PlayerLoudnessControl.vue":Aae,"./Progress.vue":Lae,"./Radio.vue":aG,"./SearchBar/SearchBar.vue":_re,"./Select.vue":xre,"./SideBar/SideBar.vue":Are,"./Slider.vue":Rre,"./SmoothLoading.vue":Ore,"./Tooltip.vue":GG,"./TopBar/TopBar.vue":tme,"./UserCard/UserAvatarLink.vue":ome,"./UserCard/UserCard.vue":Dme,"./VideoCard/VideoCard.vue":efe,"./VideoCard/VideoCardSkeleton.vue":cfe,"./VideoCardGrid.vue":Sfe,"./VideoDialog.vue":Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"VideoDialog",props:{url:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a="",r=O(null),l=O(!1),c=O(!1),d=O(i.url);let u=null,m=null,f=!1;function b(){m&&(clearTimeout(m),m=null)}function w(P=3){b(),Pt(()=>{requestAnimationFrame(()=>{const T=r.value;if(!(!T||f)){T.focus({preventScroll:!0});try{T.contentWindow?.focus()}catch{}P>0&&(m=setTimeout(()=>{w(P-1)},120))}})})}function k(){const P=r.value;if(!P){c.value=!1;return}const T=m$(P);T!==null&&(c.value=T)}function x(){let P=i.url;try{const T=r.value?.contentWindow?.location.href;T&&/^https?:\/\//.test(T)&&(P=T)}catch{}return d.value=P,P}function _(P){const T=P.target;!T||T!==r.value||f||(x(),f$(T),w(),u?.(),u=p$(T,k),l.value=!0)}function y(){b(),u?.(),u=null,c.value=!1;const P=r.value;P&&(r.value=null,b$(P))}function v(){f||(f=!0,y(),o("close"))}function S(){const P=x();P&&(window.open(P,"_blank","noopener,noreferrer"),v())}function C(P){if(!r.value||P.source!==r.value.contentWindow)return;const T=P.data&&typeof P.data=="object"?P.data.type:P.data;if(T===Xf){c.value=!0;return}if(T===U0){k();return}T==="IB_DRAWER_CLOSE_REQUEST"&&v()}return di(window,"message",C),ri(()=>{f=!0,y()}),(P,T)=>(g(),ue(Ma,{"append-to-ib-body":"","content-flush":"","transition-name":"moments-dialog","show-header":!1,"show-border":!1,"show-footer":!1,"frosted-glass":!1,"close-on-confirm":!1,title:s(n)("video_dialog.title"),width:s(eg),height:s(Jb),"content-height":s(Jb),"content-max-height":s(Jb),onClose:v},{"floating-actions":I(()=>[h("div",{class:"video-dialog-actions",style:dt({width:s(eg),height:s(Jb)})},[h("div",xfe,[h("a",{class:_e(["video-dialog-actions__open",{"is-hidden":s(c)}]),href:s(d),"aria-hidden":s(c)?"true":void 0,tabindex:s(c)?-1:0,target:"_blank",rel:"noopener noreferrer",onPointerdown:x,onFocus:x,onContextmenu:x,onClick:ht(S,["prevent","stop"])},[He(R(s(n)("video_dialog.open_in_new_tab"))+" ",1),T[0]||(T[0]=h("span",{"i-tabler-external-link":""},null,-1))],42,Efe),h("button",{type:"button",class:"video-dialog-actions__close","aria-label":s(n)("video_dialog.close"),onClick:v},[...T[1]||(T[1]=[h("span",{"i-tabler-x":""},null,-1)])],8,Tfe)])],4)]),default:I(()=>[h("div",{class:_e(["video-dialog-frame",{"is-loading":!s(l)}])},[h("div",Afe,[He(" "+R(s(n)("video_dialog.loading")),1)]),h("iframe",{ref_key:"iframeRef",ref:r,class:"video-dialog-frame__iframe",name:s(Dw),src:P.url,title:s(n)("video_dialog.title"),referrerpolicy:"no-referrer-when-downgrade",allow:"fullscreen; autoplay; clipboard-write",scrolling:"yes",onLoad:_},null,40,$fe)],2)]),_:1},8,["title","width","height","content-height","content-max-height"]))}}),[["__scopeId","data-v-fb6653d7"]])},Symbol.toStringTag,{value:"Module"})),"./VideoWatchedTag.vue":GX,"./WatchLaterCoverButton.vue":jQ,"./WatchLaterRemovedMask.vue":pue}),Mfe={install:e=>{for(const t in g$){const i=t.split("/"),o=i[i.length-1].replace(".vue","").replace(".ts","");e.component(o,g$[t].default)}}},Rfe=LG();async function Ife(e){e.config.globalProperties.$app={context:""},e.provide("app",e.config.globalProperties.$app),e.use(ko),e.use(fq,{transition:{enter:"ib-toast-enter-active",leave:"ib-toast-leave-active",move:"ib-toast-move"},containerClassName:"ib-toast-container",toastClassName:["ib-toast","ib-popover-surface"],bodyClassName:"ib-toast__body",closeButtonClassName:"ib-toast__close",maxToasts:4,newestOnTop:!0,position:jf.TOP_RIGHT,timeout:4e3,hideProgressBar:!1,closeOnClick:!1,showCloseButtonOnHover:!1,toastDefaults:{[ta.SUCCESS]:{timeout:3e3},[ta.INFO]:{timeout:4e3},[ta.WARNING]:{timeout:5e3},[ta.ERROR]:{timeout:6500}}}),e.use(Rfe)}const Bfe=`/* Copy from @unocss/reset/tailwind.css */

/*
1. Prevent padding and border from affecting element width. (https://github.com/mozdevs/cssremedy/issues/4)
2. Allow adding a border to an element by just adding a border-width. (https://github.com/tailwindcss/tailwindcss/pull/116)
2. [UnoCSS]: allow to override the default border color with css var \`--un-default-border-color\`
*/

*,
::before,
::after {
  box-sizing: border-box; /* 1 */
  border-width: 0; /* 2 */
  border-style: solid; /* 2 */
  border-color: var(--un-default-border-color, #e5e7eb); /* 2 */
}

::before,
::after {
  --un-content: "";
}

/*
1. Use a consistent sensible line-height in all browsers.
2. Prevent adjustments of font size after orientation changes in iOS.
3. Use a more readable tab size.
4. Use the user's configured \`sans\` font-family by default.
5. Use the user's configured \`sans\` font-feature-settings by default.
6. Use the user's configured \`sans\` font-variation-settings by default.
7. Disable tap highlights on iOS.
*/

html,
:host {
  line-height: 1.5; /* 1 */
  -webkit-text-size-adjust: 100%; /* 2 */
  -moz-tab-size: 4; /* 3 */
  tab-size: 4; /* 3 */
  font-feature-settings: normal; /* 5 */
  font-variation-settings: normal; /* 6 */
  -webkit-tap-highlight-color: transparent; /* 7 */
}

html {
  font-family:
    ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"; /* 4 */
}

/* Preserve the page font stack across the Shadow DOM boundary. */
:host {
  font-family: inherit; /* 4 */
}

/*
1. Remove the margin in all browsers.
2. Inherit line-height from \`html\` so users can set them as a class directly on the \`html\` element.
*/

body {
  margin: 0; /* 1 */
  line-height: inherit; /* 2 */
}

/*
1. Add the correct height in Firefox.
2. Correct the inheritance of border color in Firefox. (https://bugzilla.mozilla.org/show_bug.cgi?id=190655)
3. Ensure horizontal rules are visible by default.
*/

hr {
  height: 0; /* 1 */
  color: inherit; /* 2 */
  border-top-width: 1px; /* 3 */
}

/*
Add the correct text decoration in Chrome, Edge, and Safari.
*/

abbr:where([title]) {
  text-decoration: underline dotted;
}

/*
Remove the default font size and weight for headings.
*/

h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}

/*
Reset links to optimize for opt-in styling instead of opt-out.
*/

a {
  color: inherit;
  text-decoration: inherit;
}

/*
Add the correct font weight in Edge and Safari.
*/

b,
strong {
  font-weight: bolder;
}

/*
1. Use the user's configured \`mono\` font-family by default.
2. Use the user's configured \`mono\` font-feature-settings by default.
3. Use the user's configured \`mono\` font-variation-settings by default.
4. Correct the odd \`em\` font sizing in all browsers.
*/

code,
kbd,
samp,
pre {
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; /* 1 */
  font-feature-settings: normal; /* 2 */
  font-variation-settings: normal; /* 3 */
  font-size: 1em; /* 4 */
}

/*
Add the correct font size in all browsers.
*/

small {
  font-size: 80%;
}

/*
Prevent \`sub\` and \`sup\` elements from affecting the line height in all browsers.
*/

sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

sub {
  bottom: -0.25em;
}

sup {
  top: -0.5em;
}

/*
1. Remove text indentation from table contents in Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=999088, https://bugs.webkit.org/show_bug.cgi?id=201297)
2. Correct table border color inheritance in all Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=935729, https://bugs.webkit.org/show_bug.cgi?id=195016)
3. Remove gaps between table borders by default.
*/

table {
  text-indent: 0; /* 1 */
  border-color: inherit; /* 2 */
  border-collapse: collapse; /* 3 */
}

/*
1. Change the font styles in all browsers.
2. Remove the margin in Firefox and Safari.
3. Remove default padding in all browsers.
*/

button,
input,
optgroup,
select,
textarea {
  font-family: inherit; /* 1 */
  font-feature-settings: inherit; /* 1 */
  font-variation-settings: inherit; /* 1 */
  font-size: 100%; /* 1 */
  font-weight: inherit; /* 1 */
  line-height: inherit; /* 1 */
  color: inherit; /* 1 */
  margin: 0; /* 2 */
  padding: 0; /* 3 */
}

/*
Remove the inheritance of text transform in Edge and Firefox.
*/

button,
select {
  text-transform: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Remove default button styles.
*/

button,
[type="button"],
[type="reset"],
[type="submit"] {
  -webkit-appearance: button; /* 1 */
  background-color: transparent; /* 2 */
  background-image: none; /* 2 */
}

/*
Use the modern Firefox focus style for all focusable elements.
*/

:-moz-focusring {
  outline: auto;
}

/*
Remove the additional \`:invalid\` styles in Firefox. (https://github.com/mozilla/gecko-dev/blob/2f9eacd9d3d995c937b4251a5557d95d494c9be1/layout/style/res/forms.css#L728-L737)
*/

:-moz-ui-invalid {
  box-shadow: none;
}

/*
Add the correct vertical alignment in Chrome and Firefox.
*/

progress {
  vertical-align: baseline;
}

/*
Correct the cursor style of increment and decrement buttons in Safari.
*/

::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}

/*
1. Correct the odd appearance in Chrome and Safari.
2. Correct the outline style in Safari.
*/

[type="search"] {
  -webkit-appearance: textfield; /* 1 */
  outline-offset: -2px; /* 2 */
}

/*
Remove the inner padding in Chrome and Safari on macOS.
*/

::-webkit-search-decoration {
  -webkit-appearance: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Change font properties to \`inherit\` in Safari.
*/

::-webkit-file-upload-button {
  -webkit-appearance: button; /* 1 */
  font: inherit; /* 2 */
}

/*
Add the correct display in Chrome and Safari.
*/

summary {
  display: list-item;
}

/*
Removes the default spacing for appropriate elements.
*/

blockquote,
dl,
dd,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
figure,
p,
pre {
  margin: 0;
}

fieldset {
  margin: 0;
  padding: 0;
}

legend {
  padding: 0;
}

ol,
ul,
menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

dialog {
  padding: 0;
}

/*
Prevent resizing textareas horizontally by default.
*/

textarea {
  resize: vertical;
}

/*
1. Reset the default placeholder opacity in Firefox. (https://github.com/tailwindlabs/tailwindcss/issues/3300)
2. Set the default placeholder color to the user's configured gray 400 color.
*/

input::placeholder,
textarea::placeholder {
  opacity: 1; /* 1 */
  color: #9ca3af; /* 2 */
}

/*
Set the default cursor for buttons.
*/

button,
[role="button"] {
  cursor: pointer;
}

/*
Make sure disabled buttons don't get the pointer cursor.
*/

:disabled {
  cursor: default;
}

/*
1. Make replaced elements \`display: block\` by default. (https://github.com/mozdevs/cssremedy/issues/14)
2. Add \`vertical-align: middle\` to align replaced elements more sensibly by default. (https://github.com/jensimmons/cssremedy/issues/14#issuecomment-634934210)
   This can trigger a poorly considered lint error in some tools but is included by design.
*/

img,
svg,
video,
canvas,
audio,
iframe,
embed,
object {
  display: block; /* 1 */
  vertical-align: middle; /* 2 */
}

/*
Constrain images and videos to the parent width and preserve their intrinsic aspect ratio. (https://github.com/mozdevs/cssremedy/issues/14)
*/

img,
video {
  max-width: 100%;
  height: auto;
}

/*
Make elements with the HTML hidden attribute stay hidden by default.
*/

[hidden] {
  display: none;
}
`;function Ofe(e){try{return new URL(e).hostname==="www.bilibili.com"}catch{return!1}}function Dfe(){try{["__INITIAL_STATE__","__playinfo__"].forEach(t=>{if(window[t])try{window[t]=null}catch{}})}catch(e){console.warn("[Ibili] Failed to cleanup global objects:",e)}}function Ffe(){try{Dfe()}catch(e){console.error("[Ibili] Error during script cleanup:",e)}}let h_=null;function Vfe(e){const t=document.createElement("button");return t.className="ib-clear-selection-btn btn",t.textContent=String(ko.global.t("favorite_dialog.clear_selected")),t.addEventListener("click",i=>{i.preventDefault(),i.stopPropagation(),Nfe(e)}),t}function Nfe(e){e.querySelectorAll('.group-list ul li input[type="checkbox"]:checked').forEach(i=>{i.click()})}const h$="ibFavMarked",v$="ibFullGuardBound",_$="ib-full-disabled";function Ufe(e){return e.classList.contains("disable")}function y$(e){e.querySelectorAll(".group-list li label").forEach(t=>{if(t.dataset[h$])return;const i=t.querySelector('input[type="checkbox"]');i&&(!i.checked&&Ufe(t)&&t.classList.add(_$),t.dataset[h$]="1")})}function zfe(e,t){if(!e.classList.contains(_$))return!1;const i=e.querySelector('input[type="checkbox"]');return!!i&&(t===i?i.checked:!i.checked)}function Hfe(e){document.querySelectorAll(".bili-msg").forEach(n=>n.remove());const t=document.createElement("div");t.className="bili-msg error",t.textContent=String(ko.global.t("favorite_dialog.folder_full")),document.body.appendChild(t);const i=e.getBoundingClientRect(),o=(document.scrollingElement||document.documentElement).scrollTop;t.style.left=`${i.left+i.width/2-t.offsetWidth/2}px`,t.style.top=`${i.top+o-(t.offsetHeight+10)}px`,t.classList.add("show"),window.setTimeout(()=>t.remove(),2e3)}function Wfe(e){const t=e;t.dataset[v$]||(t.dataset[v$]="1",t.addEventListener("click",i=>{const o=i.target;if(!(o instanceof Element))return;const n=o.closest(".group-list li label");!n||!zfe(n,o)||(i.preventDefault(),i.stopPropagation(),Hfe(n))},!0))}function qfe(e){p.value.enlargeFavoriteDialog?e.classList.add("ib-enlarged-favorite-dialog"):e.classList.remove("ib-enlarged-favorite-dialog")}function jfe(e){if(e.querySelector(".ib-clear-selection-btn"))return;const t=e.querySelector(".bottom");if(!t)return;const i=Vfe(e),o=t.querySelector(".btn");o?t.insertBefore(i,o):t.prepend(i)}function Pk(e){qfe(e),jfe(e),y$(e),Wfe(e)}function Kfe(){h_&&h_.disconnect();const e=".bpx-player-container, .bilib-player",t=new Set;let i=!1;const o=()=>{i=!1;for(const r of t)r.isConnected&&y$(r);t.clear()},n=r=>{t.add(r),!i&&(i=!0,queueMicrotask(o))};h_=new MutationObserver(r=>{for(const l of r)if(l.addedNodes.length!==0&&!(l.target instanceof Element&&l.target.closest(e)))for(let c=0;c<l.addedNodes.length;c++){const d=l.addedNodes[c];if(!(d instanceof HTMLElement))continue;if(d.classList.contains("collection-m-exp")){setTimeout(()=>{Pk(d)},100);continue}const u=d.closest(".collection-m-exp");if(u){n(u);continue}if(d.childElementCount>0){const m=d.querySelector(".collection-m-exp");m&&setTimeout(()=>{Pk(m)},100)}}}),h_.observe(document.body,{childList:!0,subtree:!0});const a=document.querySelector(".collection-m-exp");a&&Pk(a)}const w$="ib-selection-fallback",k$="ib-highlight-inheritance-probe",S$="rgb(1, 2, 3)";let v_;function P$(){if(v_!==void 0)return v_;const e=document.documentElement,t=document.createElement("style");t.textContent=`.${k$}::selection{background-color:${S$}}`;const i=document.createElement("div");i.className=k$,i.style.cssText="position:absolute;width:0;height:0;overflow:hidden;";const o=document.createElement("span");return i.append(o),e.append(t,i),v_=getComputedStyle(o,"::selection").backgroundColor===S$,t.remove(),i.remove(),v_}const Gfe=400;function Yfe(){if(window.self===window.top)return;let e=-1,t=0,i;function o(){i!==void 0&&(clearTimeout(i),i=void 0)}function n(c){o(),c!==e&&(e=c,window.parent.postMessage({type:hx,width:c},"*"))}function a(){return Math.max(0,window.innerWidth-document.documentElement.clientWidth)}function r(){t=0;const c=a();if(e===-1&&c===0){if(document.readyState!=="complete")return;i===void 0&&(i=setTimeout(()=>{i=void 0,n(a())},Gfe));return}n(c)}function l(){t||(t=requestAnimationFrame(r))}new ResizeObserver(l).observe(document.documentElement),window.addEventListener("resize",l,{passive:!0}),document.readyState!=="complete"&&window.addEventListener("load",l,{once:!0}),l()}let __;(function(){typeof requestIdleCallback!="function"||typeof cancelIdleCallback!="function"?__=e=>{let t=!1;return setTimeout(()=>{if(t)return;const i=Date.now()+15;e(Object.freeze({didTimeout:!0,timeRemaining(){return Math.max(0,i-Date.now())}}))}),{dispose(){t||(t=!0)}}}:__=(e,t)=>{const i=requestIdleCallback(e,typeof t=="number"?{timeout:t}:void 0);let o=!1;return{dispose(){o||(o=!0,cancelIdleCallback(i))}}}})();const ap=40,Zfe=100,C$=20,Xfe=15;function Qfe(e,t,i,o){if(o===11)return`https://www.bilibili.com/medialist/play/ml${e}`;const n=t?.match(/^bilibili:\/\/video\/(\d+)(\?.*)?$/);return zo(n?`https://www.bilibili.com/video/av${n[1]}${n[2]||""}`:i?`https://www.bilibili.com/video/${i}/`:`https://www.bilibili.com/list/season/${e}`)}function x$(e){return zo(`https://www.bilibili.com/video/${e}/`)}function E$(e){const t=e.pageSize??ap,i=typeof e.mediaCount=="number"&&e.mediaCount>=0?e.mediaCount:void 0,o=e.pageMedias;if(o.length===0)return{medias:e.previousMedias,hasMore:!1};if(typeof e.hasMore=="boolean")return{medias:e.pn===1?[...o]:[...e.previousMedias,...o],hasMore:e.hasMore};if(i!==void 0&&o.length>=i)return{medias:o.slice(0,i),hasMore:!1};if(e.pn===1&&o.length>t)return{medias:o,hasMore:!1};const n=e.pn===1?[...o]:[...e.previousMedias,...o];return i!==void 0&&n.length>=i?{medias:n.slice(0,i),hasMore:!1}:{medias:n,hasMore:o.length>=t}}async function T$(e,t,i=ap,o){try{if(o===11){const l=await it.favorite.getFavoriteResources({media_id:e,pn:t,ps:Math.min(i,20)});return l.code!==0||!l.data?{ok:!1,pageMedias:[]}:{ok:!0,pageMedias:(l.data.medias||[]).filter(c=>c!=null).map(c=>({...c,bvid:c.bvid||c.bv_id,enable_vt:0,vt_display:"",is_self_view:!1})),mediaCount:l.data.info?.media_count,cover:l.data.info?.cover,hasMore:l.data.has_more}}const n=await it.favorite.getFavoriteSeasonResources({season_id:e,pn:t,ps:i});if(n.code!==0||!n.data)return{ok:!1,pageMedias:[]};const a=Array.isArray(n.data.medias)?n.data.medias.filter(l=>l!=null):[],r=typeof n.data.info?.media_count=="number"&&n.data.info.media_count>=0?n.data.info.media_count:void 0;return{ok:!0,pageMedias:a,mediaCount:r,cover:n.data.info?.cover}}catch{return{ok:!1,pageMedias:[]}}}async function Jfe(e,t){let i=[],o=1;for(;o<=Zfe;){const n=await T$(e,o,ap,t);if(!n.ok)return{medias:i,complete:!1};const a=E$({pn:o,pageMedias:n.pageMedias,mediaCount:n.mediaCount,hasMore:n.hasMore,previousMedias:i});if(i=a.medias,!a.hasMore)return{medias:i,complete:!0};o+=1}return{medias:i,complete:!1}}function ebe(e,t){const i=new Map(e.filter(n=>typeof n.bvid=="string"&&n.bvid.length>0).map(n=>[n.bvid,n])),o=new Map(e.map(n=>[n.id,n]));for(const n of t){if(n.history?.business&&n.history.business!==Zo.ARCHIVE)continue;const a=n.history?.bvid?i.get(n.history.bvid):void 0;if(a)return a;const r=n.history?.oid;if(typeof r=="number"&&o.has(r))return o.get(r)}}async function tbe(e){if(e.length===0)return;let t=0;for(let i=0;i<Xfe;i++){let o;try{o=await it.history.getHistoryList({type:"archive",view_at:t,ps:C$})}catch{return}if(o.code!==0||!o.data)return;const n=Array.isArray(o.data.list)?o.data.list:[];if(n.length===0)return;const a=ebe(e,n);if(a)return a;if(t=n[n.length-1]?.view_at??0,!t||n.length<C$)return}}async function ibe(e,t,i){return t?.complete&&t.medias.length>0?{medias:t.medias,complete:!0}:t&&typeof t.expectedCount=="number"&&t.expectedCount>0&&t.medias.length>=t.expectedCount?{medias:t.medias.slice(0,t.expectedCount),complete:!0}:Jfe(e,i)}async function A$(e){const{seasonId:t,type:i,link:o,bvid:n,mode:a="beginning",preloaded:r}=e,l=Qfe(t,o,n,i);if(a==="beginning")return{url:l,usedFallback:!1,reason:"beginning"};const{medias:c,complete:d}=await ibe(t,r,i);if(!d)return{url:l,usedFallback:!0,reason:"incomplete"};if(c.length===0)return{url:l,usedFallback:!0,reason:"empty"};if(a==="latest"){const m=c.at(-1);return m?.bvid?{url:x$(m.bvid),usedFallback:!1,reason:"resolved"}:{url:l,usedFallback:!0,reason:"missing-bvid"}}const u=await tbe(c);return u?.bvid?{url:x$(u.bvid),usedFallback:!1,reason:"resolved"}:{url:l,usedFallback:!0,reason:"no-history"}}const obe=/播放全部/;let L$=!1,Ck=!1;function nbe(e=location.href){try{const t=new URL(e);return!/^space\.bilibili\.com$/i.test(t.hostname)||!/\/favlist\/?$/i.test(t.pathname)&&!/\/favlist/i.test(t.pathname)?!1:t.searchParams.get("ftype")==="collect"}catch{return!1}}function $$(e=location.href){try{const t=new URL(e).searchParams.get("fid");if(!t)return null;const i=Number(t);return Number.isFinite(i)&&i>0?i:null}catch{return null}}function abe(e){if(e.closest(".favlist-info-detail__actions .playall-btn, button.playall-btn")||e.closest(".favInfo-box .collection-details .collection-btn"))return!0;if(!e.closest(".favlist-info-detail__actions, .favlist-info-detail, .favInfo-box .collection-details"))return!1;const i=e.closest('a,button,[role="button"],.collection-btn,.playall-btn,.action-btn');return i instanceof HTMLElement?obe.test(i.textContent||""):!1}function rbe(e){const t=e.closest("a[href]");if(t instanceof HTMLAnchorElement){const o=M$(t.href);if(o.bvid||o.link)return o}const i=document.querySelector(['#page-fav .fav-main a[href*="/video/"]','.favlist-main a[href*="/video/"]','.favlist-content a[href*="/video/"]','.favInfo-box ~ * a[href*="/video/"]','#page-fav a[href*="/video/"]','a[href*="/video/BV"]'].join(", "));return i?M$(i.href):{}}function M$(e){try{const t=new URL(e,location.origin),i=t.pathname.match(/\/video\/(BV[a-z0-9]+)/i);if(i)return{bvid:i[1]};const o=t.pathname.match(/\/video\/av(\d+)/i);if(o)return{link:`bilibili://video/${o[1]}`}}catch{}return{}}async function sbe(e){if(!nbe())return;const t=e.target;if(!(t instanceof Element)||!abe(t)||(e.preventDefault(),e.stopImmediatePropagation(),e.stopPropagation(),Ck))return;const i=$$();if(i){Ck=!0;try{const o=rbe(t),n=await A$({seasonId:i,link:o.link,bvid:o.bvid,mode:p.value.collectedSeasonPlayAllMode});if($$()!==i)return;pa(n.url)}finally{Ck=!1}}}function lbe(){L$||(L$=!0,document.addEventListener("click",sbe,!0))}function cbe(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function dbe(e){return e==="lineCollapseMain"||e==="lineKeepMain"||e==="indentOnly"}function ube(e){return e==="loadMore"||e==="pagination"}function mbe(e){return typeof e=="number"&&Number.isFinite(e)}function R$(e){if(!cbe(e)||typeof e.adjustCommentImageHeight!="boolean"||typeof e.cleanShareLinkIncludeTitle!="boolean"||typeof e.cleanShareLinkRemoveTrackingParams!="boolean"||!ube(e.commentReplyPaginationMode)||!mbe(e.commentReplyTreeContainerHeight)||!dbe(e.commentReplyTreeMode)||typeof e.depersonalizeSearchResults!="boolean"||typeof e.enableCleanShareLink!="boolean"||typeof e.enableCommentReplyTreeContainer!="boolean"||typeof e.enableCommentReplyTreeDisplay!="boolean"||typeof e.language!="string"||typeof e.preventMobileRedirect!="boolean"||typeof e.showCommentHostTag!="boolean"||typeof e.showIPLocation!="boolean"||typeof e.showSex!="boolean")return null;const t=e.enableCommentEnhancements!==!1,i=e.enablePlayerEnhancements!==!1;return{localLoudnessEnabled:i&&e.localLoudnessEnabled===!0,localLoudnessTarget:typeof e.localLoudnessTarget=="number"&&Number.isFinite(e.localLoudnessTarget)?Math.max(-24,Math.min(-14,e.localLoudnessTarget)):-18,localLoudnessStrength:typeof e.localLoudnessStrength=="number"&&Number.isFinite(e.localLoudnessStrength)?Math.max(40,Math.min(100,e.localLoudnessStrength)):75,audioDelayEnabled:i&&(e.audioDelayEnabled===!0||e.playerAudioDelayEnabled===!0),observeTripleRequests:e.observeTripleRequests===!0||e.favoriteOrganizerSyncAfterTriple===!0&&Array.isArray(e.favoriteOrganizerFolders)&&e.favoriteOrganizerFolders.length>0,adjustCommentImageHeight:t&&e.adjustCommentImageHeight,cleanShareLinkIncludeTitle:e.cleanShareLinkIncludeTitle,cleanShareLinkRemoveTrackingParams:e.cleanShareLinkRemoveTrackingParams,commentAiFilterAutoScan:e.commentAiFilterAutoScan!==!1,commentAiFilterBatchSize:A1(e.commentAiFilterBatchSize),commentAiFilterDisplayMode:DS(e.commentAiFilterDisplayMode),commentAiFilterIncludeReplies:e.commentAiFilterIncludeReplies!==!1,commentReplyPaginationMode:e.commentReplyPaginationMode,commentReplyTreeContainerHeight:e.commentReplyTreeContainerHeight,commentReplyTreeMode:e.commentReplyTreeMode,depersonalizeSearchResults:e.depersonalizeSearchResults,enableCleanShareLink:e.enableCleanShareLink,enableCommentAiFilter:t&&e.enableCommentAiFilter===!0,enableCommentReplyTreeContainer:t&&e.enableCommentReplyTreeContainer,enableCommentReplyTreeDisplay:t&&e.enableCommentReplyTreeDisplay,language:e.language,preventMobileRedirect:e.preventMobileRedirect,showCommentHostTag:t&&e.showCommentHostTag,showIPLocation:t&&e.showIPLocation,showSex:t&&e.showSex,skipConciseDanmaku:i&&e.skipConciseDanmaku!==!1}}const I$="ib:page-boot";function pbe(e){const t={preventMobileRedirect:e.preventMobileRedirect,skipConciseDanmaku:e.skipConciseDanmaku};try{const i=JSON.stringify(t);localStorage.getItem(I$)!==i&&localStorage.setItem(I$,i)}catch{}}const ou=8,fbe=4,bbe=300,gbe=100,hbe=220,vbe="2100",_be=`
.ib-native-select-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ib-space-1, 4px);
  box-sizing: border-box;
  min-width: var(--ib-space-6, 24px);
  min-height: var(--ib-space-6, 24px);
  padding: 0 var(--ib-space-1, 4px);
  border: 0;
  border-radius: var(--ib-radius-sm, 4px);
  background: transparent;
  color: var(--ib-text-2, var(--text2, #61666d));
  font: inherit;
  line-height: inherit;
  cursor: pointer;
  vertical-align: baseline;
  transition:
    color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
    background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
    box-shadow var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
}

.ib-native-select-trigger:is(:hover, :active):not(:disabled),
.ib-native-select-trigger[aria-expanded="true"]:not(:disabled) {
  color: var(--ib-theme-color, #00aeec);
  background: var(--ib-fill-1, var(--graph_bg_thin, #f1f2f3));
}

.ib-native-select-trigger:focus-visible {
  outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
  outline-offset: var(--ib-space-0-5, 2px);
}

.ib-native-select-trigger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ib-native-select-trigger__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ib-native-select-trigger__arrow {
  flex: none;
  width: 12px;
  height: 12px;
  opacity: 0.78;
  transition: transform var(--ib-duration-normal, 200ms) var(--ib-ease-standard, ease);
}

.ib-native-select-trigger[aria-expanded="true"] .ib-native-select-trigger__arrow {
  transform: rotate(180deg);
}

.ib-native-select-menu {
  position: fixed;
  box-sizing: border-box;
  margin: 0;
  padding: var(--ib-popover-padding, 8px);
  display: flex;
  flex-direction: column;
  gap: var(--ib-space-1, 4px);
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  color: var(--ib-text-1, var(--text1, #18191c));
  background: var(--ib-elevated, var(--bg1_float, rgba(255, 255, 255, 0.92)));
  border: 1px solid var(--ib-popover-border-color, var(--line_regular, rgba(148, 153, 160, 0.25)));
  border-radius: var(--ib-popover-surface-radius, 12px);
  box-shadow: var(--ib-shadow-2, 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.08));
  -webkit-backdrop-filter: var(--ib-pop-glass, var(--ib-filter-glass-1, blur(20px) saturate(180%)));
  backdrop-filter: var(--ib-pop-glass, var(--ib-filter-glass-1, blur(20px) saturate(180%)));
  transform-origin: top left;
  opacity: 0;
  scale: 0.9;
  --ib-pop-glass: blur(0px) saturate(100%);
  transition:
    opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
    scale var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
    backdrop-filter var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
}

.ib-native-select-menu[data-open-up="true"] {
  transform-origin: bottom left;
}

.ib-native-select-menu.is-open {
  opacity: 1;
  scale: 1;
  --ib-pop-glass: var(--ib-filter-glass-1, blur(20px) saturate(180%));
}

.ib-native-select-menu::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.ib-native-select-menu::-webkit-scrollbar-track {
  background: transparent;
}

.ib-native-select-menu::-webkit-scrollbar-thumb {
  background-color: rgba(120, 120, 140, 0.44);
  border-radius: var(--ib-radius-full, 9999px);
}

.ib-native-select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ib-space-2, 8px);
  width: 100%;
  min-height: 30px;
  box-sizing: border-box;
  padding: var(--ib-space-1, 4px) var(--ib-space-2, 8px);
  border: 0;
  border-radius: var(--ib-interactive-radius, 8px);
  background: transparent;
  color: inherit;
  font-family: inherit;
  font-size: var(--ib-font-size-control, 13px);
  font-weight: var(--ib-font-weight-regular, 400);
  line-height: var(--ib-line-height-control, 18px);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
    color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
}

.ib-native-select-option:hover:not(:disabled),
.ib-native-select-option:focus-visible:not(:disabled) {
  outline: none;
  background: var(--ib-fill-2, rgba(131, 131, 145, 0.24));
}

.ib-native-select-option[aria-selected="true"] {
  color: var(--ib-theme-color, #00aeec);
  background: var(--ib-theme-color-10, rgba(0, 174, 236, 0.12));
  font-weight: var(--ib-font-weight-medium, 500);
}

.ib-native-select-option[aria-selected="true"]:hover:not(:disabled),
.ib-native-select-option[aria-selected="true"]:focus-visible:not(:disabled) {
  background: var(--ib-theme-color-20, rgba(0, 174, 236, 0.2));
}

.ib-native-select-option:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ib-native-select-option__check {
  flex: none;
  width: 14px;
  height: 14px;
  opacity: 0;
}

.ib-native-select-option[aria-selected="true"] .ib-native-select-option__check {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .ib-native-select-trigger,
  .ib-native-select-trigger__arrow,
  .ib-native-select-menu,
  .ib-native-select-option {
    transition: none;
  }
}
`,B$="http://www.w3.org/2000/svg",ybe=`ib-native-select-menu-${Math.random().toString(36).slice(2,8)}`;let wbe=0,rp=null;const O$="ib-native-select-dropdown-style";function kbe(){if(rp?.isConnected)return;const e=document.getElementById(O$);if(e instanceof HTMLStyleElement){rp=e;return}rp=document.createElement("style"),rp.id=O$,rp.textContent=_be,(document.head||document.documentElement).appendChild(rp)}function D$(e,t){const i=document.createElementNS(B$,"svg");i.setAttribute("viewBox","0 0 16 16"),i.setAttribute("fill","none"),i.setAttribute("aria-hidden","true"),i.setAttribute("class",t);const o=document.createElementNS(B$,"path");return o.setAttribute("d",e),o.setAttribute("stroke","currentColor"),o.setAttribute("stroke-width","1.6"),o.setAttribute("stroke-linecap","round"),o.setAttribute("stroke-linejoin","round"),i.appendChild(o),i}function Sbe(){const e=document.documentElement;return e.classList.contains("dark")||e.classList.contains("bili_dark")}function Pbe(){const e=document.documentElement;return e.classList.contains("bili_dark")&&!e.classList.contains("dark")}function Cbe(e,t){const i=getComputedStyle(e),o=getComputedStyle(document.documentElement),n=r=>i.getPropertyValue(r).trim()||o.getPropertyValue(r).trim(),a=r=>{const l=i.getPropertyValue(r).trim(),c=o.getPropertyValue(r).trim();return t?l&&l!==c?l:"":l||c};return{elevated:a("--ib-elevated"),text1:a("--ib-text-1"),borderColor:a("--ib-popover-border-color"),fill2:a("--ib-fill-2"),themeColor:n("--ib-theme-color"),themeColor10:n("--ib-theme-color-10"),themeColor20:n("--ib-theme-color-20")}}function xbe(e,t){const i=Sbe(),o=Cbe(t,Pbe()),n=i?{elevated:"rgba(42, 45, 50, 0.92)",text1:"#f1f2f3",borderColor:"rgba(255, 255, 255, 0.14)",fill2:"rgba(131, 131, 145, 0.24)",themeColor:"#00aeec",themeColor10:"rgba(0, 174, 236, 0.14)",themeColor20:"rgba(0, 174, 236, 0.24)"}:{elevated:"rgba(255, 255, 255, 0.92)",text1:"#18191c",borderColor:"rgba(148, 153, 160, 0.28)",fill2:"rgba(131, 131, 145, 0.16)",themeColor:"#00aeec",themeColor10:"rgba(0, 174, 236, 0.12)",themeColor20:"rgba(0, 174, 236, 0.2)"},a={"--ib-elevated":o.elevated||n.elevated,"--ib-text-1":o.text1||n.text1,"--ib-popover-border-color":o.borderColor||n.borderColor,"--ib-fill-2":o.fill2||n.fill2,"--ib-theme-color":o.themeColor||n.themeColor,"--ib-theme-color-10":o.themeColor10||n.themeColor10,"--ib-theme-color-20":o.themeColor20||n.themeColor20};for(const[r,l]of Object.entries(a))e.style.setProperty(r,l)}function Ebe(e={}){kbe();const t=e.gap??fbe,i=e.maxHeight??bbe,o=e.minMenuWidth??gbe,n=`${ybe}-${++wbe}`,a=document.createElement("button");a.type="button",e.triggerId&&(a.id=e.triggerId),a.className=e.triggerClassName?`ib-native-select-trigger ${e.triggerClassName}`:"ib-native-select-trigger",a.setAttribute("aria-haspopup","listbox"),a.setAttribute("aria-expanded","false"),a.setAttribute("aria-controls",n);const r=document.createElement("span");r.className="ib-native-select-trigger__label";const l=D$("M4 6l4 4 4-4","ib-native-select-trigger__arrow");a.append(r,l);const c=document.createElement("div");c.id=n,c.className=e.menuClassName?`ib-native-select-menu ${e.menuClassName}`:"ib-native-select-menu",c.setAttribute("role","listbox"),c.style.zIndex=e.zIndex??vbe;let d=[],u=[],m="",f=!1,b,w,k,x,_,y="";function v(){let te="";u.forEach((be,we)=>{const Ae=d[we];if(!Ae)return;const We=Ae.value===m;be.setAttribute("aria-selected",We?"true":"false"),We&&(te=Ae.label)}),!te&&d.length>0&&(te=d.find(we=>!we.hidden)?.label??""),r.textContent!==te&&(r.textContent=te)}function S(){return e.mountTarget?e.mountTarget:document.body||document.documentElement}function C(){const te=[];return d.forEach((be,we)=>{!be.hidden&&!be.disabled&&te.push(we)}),te}function P(te){const be=u[te];be&&(be.focus({preventScroll:!0}),be.scrollIntoView({block:"nearest"}))}function T(){if(c.isConnected){const te=c.scrollHeight;te>0&&(_=te)}return _??i}function F(te,be){let we=document.elementFromPoint(te,be);const Ae=new Set;for(;we?.shadowRoot&&!Ae.has(we);){Ae.add(we);const We=we.shadowRoot.elementFromPoint(te,be);if(!We||We===we)break;we=We}return we}function B(te,be,we){const Ae=te.left+te.width/2,We=te.top+te.height/2;if(Ae<0||Ae>be||We<0||We>we)return!0;const Qe=F(Ae,We);return Qe?!a.contains(Qe)&&!c.contains(Qe):!1}function L(te=!1,be){if(!a.isConnected)return;const we=be??a.getBoundingClientRect(),Ae=document.documentElement.clientWidth||window.innerWidth,We=document.documentElement.clientHeight||window.innerHeight,Qe=[Math.round(we.left),Math.round(we.top),Math.round(we.bottom),Math.round(we.width),Math.round(we.height),Ae,We,_??0].join(",");if(!te&&Qe===y)return;if(!te&&B(we,Ae,We)){$();return}y=Qe;const re=We-we.bottom-t-ou,J=we.top-t-ou,se=Math.min(i,_??i),ge=re<se&&J>re,ce=Math.max(0,Math.min(i,ge?J:re));c.dataset.openUp=ge?"true":"false";const U=`${ce}px`;c.style.maxHeight!==U&&(c.style.maxHeight=U);const oe=Math.max(c.offsetWidth,Math.ceil(we.width),o),le=`${Math.max(Math.ceil(we.width),o)}px`;c.style.minWidth!==le&&(c.style.minWidth=le);const fe=Math.max(ou,Ae-oe-ou),ke=`${Math.max(ou,Math.min(we.left,fe))}px`;if(c.style.left!==ke&&(c.style.left=ke),ge){const me=`${Math.max(ou,We-we.top+t)}px`;c.style.top&&(c.style.top=""),c.style.bottom!==me&&(c.style.bottom=me)}else{const me=`${Math.max(ou,we.bottom+t)}px`;c.style.bottom&&(c.style.bottom=""),c.style.top!==me&&(c.style.top=me)}}function q(){w?.abort(),w=void 0,M()}function K(){M();const te=()=>{if(!f)return;if(!a.isConnected){$();return}const be=a.getBoundingClientRect(),we=document.documentElement.clientWidth||window.innerWidth,Ae=document.documentElement.clientHeight||window.innerHeight;if(be.width===0&&be.height===0||be.bottom<0||be.top>Ae||be.right<0||be.left>we){$();return}L(!1,be),f&&(x=requestAnimationFrame(te))};x=requestAnimationFrame(te)}function M(){x!==void 0&&(cancelAnimationFrame(x),x=void 0)}function $(te={}){if(!f)return;f=!1,a.setAttribute("aria-expanded","false"),q(),c.classList.remove("is-open"),window.clearTimeout(b);const be=()=>{!f&&c.isConnected&&c.remove()},we=Ae=>{Ae.target===c&&be()};c.addEventListener("transitionend",we,{once:!0}),b=window.setTimeout(be,hbe),te.restoreFocus&&a.isConnected&&a.focus({preventScroll:!0})}function G(){q();const te=new AbortController;w=te;const{signal:be}=te;window.addEventListener("pointerdown",we=>{const Ae=we.composedPath();Ae.includes(a)||Ae.includes(c)||$()},{capture:!0,signal:be}),window.addEventListener("keydown",we=>{we.key==="Escape"&&(we.preventDefault(),we.stopPropagation(),$({restoreFocus:!0}))},{capture:!0,signal:be}),K()}function N(){if(f||a.disabled)return;window.clearTimeout(b),f=!0,a.setAttribute("aria-expanded","true"),xbe(c,a);const te=S();c.parentElement!==te&&c.parentNode!==te&&te.appendChild(c),c.classList.remove("is-open"),y="",T(),L(!0),c.offsetWidth,c.classList.add("is-open"),G();const be=d.findIndex(Ae=>Ae.value===m&&!Ae.hidden&&!Ae.disabled),we=be>=0?be:C()[0]??-1;we>=0&&requestAnimationFrame(()=>{f&&P(we)})}function W(te){const be=m;m=te,v(),$({restoreFocus:!0}),te!==be&&e.onChange?.(te)}function V(te,be,we){we.preventDefault(),we.stopPropagation(),be||W(te.value)}function z(te){te.preventDefault(),te.stopPropagation(),f?$():N()}function Z(te){te.stopPropagation()}function ae(){k?.abort(),k=void 0}function de(){ae();const te=new AbortController;k=te;const{signal:be}=te;window.addEventListener("keyup",we=>{we.key!==" "&&we.code!=="Space"||(we.preventDefault(),we.stopPropagation(),ae())},{capture:!0,signal:be}),window.addEventListener("blur",ae,{signal:be})}function ie(te){if(!a.disabled){if(te.key==="ArrowDown"||te.key==="ArrowUp"){te.preventDefault(),te.stopPropagation(),N();return}if(te.key===" "){te.preventDefault(),te.stopPropagation(),de(),f?$():N();return}te.key==="Enter"&&te.stopPropagation()}}function ee(te){te.stopPropagation()}function Y(te){te.stopPropagation()}function X(te){const be=C();if(be.length===0)return;const we=c.getRootNode().activeElement,Ae=we instanceof HTMLButtonElement?u.indexOf(we):-1,We=be.indexOf(Ae);switch(te.key){case"ArrowDown":{te.preventDefault(),te.stopPropagation();const Qe=We>=0?(We+1)%be.length:0;P(be[Qe]);break}case"ArrowUp":{te.preventDefault(),te.stopPropagation();const Qe=We>=0?(We-1+be.length)%be.length:be.length-1;P(be[Qe]);break}case"Home":{te.preventDefault(),te.stopPropagation(),P(be[0]);break}case"End":{te.preventDefault(),te.stopPropagation(),P(be[be.length-1]);break}case"Tab":{$();break}case" ":case"Enter":{te.preventDefault(),te.stopPropagation(),te.key===" "&&de(),We>=0&&u[be[We]]?.click();break}}}return a.addEventListener("click",z),a.addEventListener("pointerdown",Z),a.addEventListener("keydown",ie),c.addEventListener("click",ee),c.addEventListener("pointerdown",Y),c.addEventListener("keydown",X),{trigger:a,menu:c,getValue:()=>m,setValue:te=>{m=te,v()},setOptions:te=>{d=te.map(we=>({...we}));const be=document.createDocumentFragment();u=d.map(we=>{const Ae=document.createElement("button");Ae.type="button",Ae.className="ib-native-select-option",Ae.setAttribute("role","option"),Ae.dataset.value=we.value,Ae.disabled=!!we.disabled,Ae.hidden=!!we.hidden;const We=document.createElement("span");We.textContent=we.label;const Qe=D$("M3.5 8.5l3 3 6-6.5","ib-native-select-option__check");return Ae.append(We,Qe),Ae.addEventListener("click",re=>{V(we,!!we.disabled,re)}),be.appendChild(Ae),Ae}),c.replaceChildren(be),v(),f?(_=void 0,T(),y="",L(!0)):_=void 0},setDisabled:te=>{a.disabled=te,te&&f&&$()},setAriaLabel:te=>{a.title=te,a.setAttribute("aria-label",te),c.setAttribute("aria-label",te)},close:$,destroy:()=>{window.clearTimeout(b),ae(),q(),a.removeEventListener("click",z),a.removeEventListener("pointerdown",Z),a.removeEventListener("keydown",ie),c.removeEventListener("click",ee),c.removeEventListener("pointerdown",Y),c.removeEventListener("keydown",X),M(),c.remove()}}}let ds=!1,nu=!1,au=null;const Rr=new Set;let y_=null,w_=null,k_=null,Hs=null,tg=null,sp=0,Vc=!1,lp=[],us=null,ig=null,og=null,cp=null,dp=null,Nc=null,up=null,mp=null,Vl=null,S_="";const F$="ib-custom-play-state";let ng=null;const P_=new Map,xk=new Map,Ek=new Set,Tbe=100,Tk=[".video-pod",".video-pod__list",".multi-page",".video-sections-content-list",".base-video-sections-v1",".video-sections-v1",".video-sections"].join(", ");function V$(e){const t=Array.from(document.querySelectorAll(Tk)).flatMap(i=>Array.from(i.querySelectorAll(e)));return t.length>0?Array.from(new Set(t)):Array.from(document.querySelectorAll(e))}function ur(e){const t=p.value.language||ko.global.locale.value;return String(ko.global.t(e,{},{locale:t}))}function Ak(){return us??C_()??"sequential"}function Abe(){if(!p.value.enableCustomPlayOrderOverrides)return null;let e=null;switch(OA()){case Ym.MULTIPART:e="multipart";break;case Ym.COLLECTION:e="collection";break;case Ym.WATCH_LATER:e="watchLater";break;case Ym.PLAYLIST:e="playlist";break}if(!e)return null;const t=p.value.customPlayOrderOverrides[e];return t==="sequential"||t==="reverse"||t==="random"?t:null}function Lbe(){if(!rse())return null;const e=p.value.defaultCustomPlayOrder;return e==="sequential"||e==="reverse"||e==="random"?e:null}function C_(){return p.value.enableRandomPlay?Abe()??Lbe():null}function Lk(){return ds&&NA()}function $be(e,t,i){return t.target!==e||zi()!==e?!1:UA()?!0:Fb()||Date.now()-i.durationChangedAt<4e3||!i.hasPlayedContent?!1:e.ended||t.type==="ended"}function N$(){Hs&&y_&&Hs.removeEventListener("ended",y_,!0),Hs&&w_&&Hs.removeEventListener("durationchange",w_),Hs&&k_&&Hs.removeEventListener("timeupdate",k_),y_=null,w_=null,k_=null,Hs?.removeAttribute("data-ib-random-play-listener"),Hs=null}function $k(){return ur("settings.random_play")}function x_(){const e=V$(".video-pod__item, .multi-page__item, .page-item").filter(n=>!n.parentElement?.closest(".video-pod__item"));if(e.length>0)return e;const t=V$(".simple-base-item");if(t.length>0)return t;const o=Array.from(document.querySelectorAll(Tk)).flatMap(n=>Array.from(n.querySelectorAll(".list-item, .episode-item, .section-item, .collect-item"))).filter(n=>n.querySelector('a[href*="/video/"]')!==null);return o.length>0?o:[]}const Mk=['[class*="recommend_wrap"]',".recommend-list-v1",".recommend-list",".rec-list",".next-play"].join(", ");function E_(){if(Gd()===Ym.RECOMMEND)return null;const e=x_();if(e.length===0)return null;const t=Array.from(document.querySelectorAll(".auto-play, .continuous-btn")).filter(n=>!n.closest(Mk)),i=t.find(n=>{const a=n.closest(Tk);return!!a&&e.some(r=>a.contains(r))});return i?.parentElement?i.parentElement:Array.from(document.querySelectorAll(".video-pod > .video-pod__header")).find(n=>!n.closest(Mk)&&e.some(a=>n.parentElement?.contains(a)))??t[0]?.parentElement??null}function U$(e){return e?.replace(/\s+/g," ").trim()??""}function z$(e){return e.matches("a[href]")?e:e.querySelector("a[href]")}function Mbe(e,t){const i=[e.dataset.bvid,e.dataset.aid,e.dataset.cid,e.dataset.key,e.dataset.index].find(Boolean);if(i)return`data:${i}`;const o=z$(e);if(o?.href)try{const a=new URL(o.href,location.href),r=a.searchParams.get("p");return`url:${a.pathname}${r?`?p=${r}`:""}`}catch{return`url:${o.getAttribute("href")}`}return`text:${U$(e.getAttribute("title")??e.getAttribute("aria-label")??e.querySelector("[title], .title, .title-txt, .name, .video-name")?.textContent??e.textContent)||t}`}function Rbe(e,t){const i=e.querySelector(".title, .title-txt, .name, .video-name, .video-pod__item-text, .page-part");return U$(e.getAttribute("aria-label")??e.getAttribute("title")??i?.getAttribute("title")??i?.textContent??e.textContent)||`${t+1}`}function ag(e=x_()){const t=new Map;return e.map((i,o)=>{const n=Mbe(i,o),a=t.get(n)??0;return t.set(n,a+1),{element:i,key:`${n}#${a}`,title:Rbe(i,o)}})}function Rk(){const e=ag();return e.length<=1?null:e.map(t=>t.key).sort().join("|")}function Ibe(){const e=Rk();if(!e)return null;try{const t=sessionStorage.getItem(F$);if(!t)return null;const i=JSON.parse(t);return i.contextKey!==e||typeof i.enabled!="boolean"||i.order!=="sequential"&&i.order!=="reverse"&&i.order!=="random"?null:i}catch{return null}}function H$(){const e=Rk();if(e){ng=e;try{sessionStorage.setItem(F$,JSON.stringify({contextKey:e,enabled:ds,order:Ak()}))}catch{}}}function Bbe(){const e=Ibe();return e?(us=e.order,ds=e.enabled,ng=e.contextKey,Vc=!0,!0):!1}function W$(e){if(lp.length===0)return e;const t=new Map(lp.map((i,o)=>[i,o]));return[...e].sort((i,o)=>{const n=t.get(i.key),a=t.get(o.key);return n===void 0&&a===void 0?0:n===void 0?1:a===void 0?-1:n-a})}function Ik(){return W$(ag())}function q$(e){const t=[".video-pod__item.active",".simple-base-item.active",".multip-list-item-active",".page-item.active",".list-item.active",".episode-item.active",".section-item.active",".collect-item.active",'[aria-current="true"]','[aria-selected="true"]','[data-active="true"]'].join(", "),i=e.findIndex(l=>l.classList.contains("active")||l.classList.contains("current")||l.classList.contains("on")||l.classList.contains("multip-list-item-active")||l.matches(t)||l.querySelector(t)!==null);if(i>=0)return i;const o=new URL(location.href),n=cd(o.href).replace(/\/$/,""),a=o.searchParams.get("p")??"1",r=e.findIndex(l=>{const c=z$(l);if(!c?.href)return!1;try{const d=new URL(c.href,location.href);return cd(d.href).replace(/\/$/,"")===n&&(d.searchParams.get("p")??"1")===a}catch{return!1}});return r>=0?r:0}function j$(e,t){if(e.length<=1)return t;const i=ag(e).map(r=>r.key),o=i[t];o&&Rr.add(o),Rr.size>=e.length&&(Rr.clear(),o&&Rr.add(o));const n=e.map((r,l)=>l).filter(r=>!Rr.has(i[r]));if(n.length===0){const r=e.map((c,d)=>d).filter(c=>c!==t);return r.length===0?t:r[Math.floor(Math.random()*r.length)]}return n[Math.floor(Math.random()*n.length)]}function K$(e,t,i){return e.length<=1?t:i==="sequential"?(t+1)%e.length:i==="reverse"?(t-1+e.length)%e.length:j$(e,t)}function G$(e,t){if(t<0||t>=e.length)return;const i=e[t],o=ag(e)[t]?.key;let n=null;const a=i.matches("a[href]")?i:i.querySelector("a[href]"),r=i.querySelector(".multi-p .page-item");if(a&&a.href)n=a;else if(r)n=r;else{const c=i.querySelector(".simple-base-item");if(c)n=c;else{const d=i.querySelector(".base-item, .item, .video-item");d?n=d:n=i}}if(!n)return;(()=>{try{if(o&&Rr.add(o),n instanceof HTMLAnchorElement&&n.href){n.click();return}n.click()}catch(c){console.error("[Ibili Random Play] Click failed:",c)}})()}function Obe(){const e="http://www.w3.org/2000/svg",t=document.createElementNS(e,"svg");t.setAttribute("viewBox","0 0 24 24"),t.setAttribute("width","16"),t.setAttribute("height","16"),t.setAttribute("aria-hidden","true");const i=document.createElementNS(e,"path");return i.setAttribute("fill","currentColor"),i.setAttribute("d","M4 16.5V20h3.5L17.8 9.7l-3.5-3.5L4 16.5Zm16.7-9.6a1 1 0 0 0 0-1.4l-2.2-2.2a1 1 0 0 0-1.4 0l-1.7 1.7 3.5 3.5 1.8-1.6Z"),t.appendChild(i),t}function Dbe(){up?.isConnected||(up=document.createElement("style"),up.textContent=`
    .ib-random-play-order-parent {
      display: flex !important;
      flex-direction: column !important;
    }
    .ib-random-play-editing-item {
      position: relative !important;
      cursor: grab !important;
      user-select: none !important;
      outline: 1px dashed var(--ib-theme-color, #00aeec) !important;
      outline-offset: -1px !important;
    }
    .ib-random-play-editing-item:active {
      cursor: grabbing !important;
    }
    .ib-random-play-dragging-item {
      opacity: 0.45 !important;
    }
    .random-play-edit-btn.is-editing {
      color: #fff !important;
      background: var(--ib-theme-color, #00aeec) !important;
    }
  `,document.head.appendChild(up))}function Fbe(){mp?.isConnected||(mp=document.createElement("style"),mp.textContent=`
    .ib-native-select-trigger.random-play-order-select {
      width: auto;
      min-width: 0;
      flex-shrink: 0;
      height: 26px;
      min-height: 26px;
      padding: 0 var(--ib-space-2, 8px);
      color: var(--text2, #61666d);
      background: var(--bg2, #f6f7f8);
      border: 1px solid var(--line_regular, #e3e5e7);
      border-radius: var(--ib-radius-half, 6px);
      font: inherit;
    }
    .ib-native-select-trigger.random-play-order-select:is(:hover, :active, [aria-expanded="true"]):not(:disabled) {
      color: var(--ib-theme-color, #00aeec);
      background: var(--ib-fill-1, var(--bg2, #f6f7f8));
      border-color: var(--ib-theme-color-40, var(--line_regular, #e3e5e7));
    }
  `,document.head.appendChild(mp))}function Y$(){return[{label:ur("settings.random_play_order_sequential"),value:"sequential"},{label:ur("settings.random_play_order_reverse"),value:"reverse"},{label:ur("settings.random_play_order_random"),value:"random"}]}function Bk(){if(lp.length===0)return;const e=W$(ag()),t=new Set(e.map(i=>i.element.parentElement).filter(i=>!!i));for(const i of t){const o=getComputedStyle(i).display;o!=="flex"&&o!=="inline-flex"&&o!=="grid"&&o!=="inline-grid"&&(i.classList.add("ib-random-play-order-parent"),Ek.add(i))}e.forEach((i,o)=>{P_.has(i.element)||P_.set(i.element,{value:i.element.style.getPropertyValue("order"),priority:i.element.style.getPropertyPriority("order")}),i.element.style.setProperty("order",String(o),"important")})}function Vbe(){for(const[e,t]of P_)t.value?e.style.setProperty("order",t.value,t.priority):e.style.removeProperty("order");P_.clear();for(const e of Ek)e.classList.remove("ib-random-play-order-parent");Ek.clear()}function Z$(e){Nc&&(Nc.classList.toggle("is-editing",e),Nc.title=ur(e?"settings.random_play_finish_editing":"settings.random_play_edit_playlist"),Nc.setAttribute("aria-label",Nc.title),Nc.setAttribute("aria-pressed",String(e)))}function rg(){ig?.abort(),ig=null;for(const[e,t]of xk)e.draggable=t,e.classList.remove("ib-random-play-editing-item","ib-random-play-dragging-item");xk.clear(),Z$(!1)}function Nbe(e,t,i){const o=Ik().map(l=>l.key),n=o.indexOf(e),a=o.indexOf(t);if(n<0||a<0||n===a)return;o.splice(n,1);const r=o.indexOf(t);o.splice(r+(i?1:0),0,e),lp=o,Rr.clear(),Bk()}function Ube(e){rg();const t=Ik();if(t.length<=1){e.title=ur("settings.random_play_edit_playlist_empty");return}Dbe(),Nc=e,ig=new AbortController;const{signal:i}=ig;let o="",n=null;Bk();for(const a of t){const{element:r,key:l}=a;xk.set(r,r.draggable),r.draggable=!0,r.classList.add("ib-random-play-editing-item"),r.addEventListener("dragstart",c=>{o=l,n=r.parentElement,r.classList.add("ib-random-play-dragging-item"),c.dataTransfer?.setData("text/plain",l),c.dataTransfer&&(c.dataTransfer.effectAllowed="move")},{signal:i}),r.addEventListener("dragover",c=>{if(!o||o===l||r.parentElement!==n)return;c.preventDefault();const d=r.getBoundingClientRect(),u=c.clientY>d.top+d.height/2;Nbe(o,l,u)},{signal:i}),r.addEventListener("drop",c=>c.preventDefault(),{signal:i}),r.addEventListener("dragend",()=>{o="",n=null,r.classList.remove("ib-random-play-dragging-item")},{signal:i}),r.addEventListener("click",c=>{c.preventDefault(),c.stopImmediatePropagation()},{capture:!0,signal:i})}document.addEventListener("keydown",a=>{a.key==="Escape"&&(a.preventDefault(),a.stopPropagation(),rg())},{signal:i}),Z$(!0)}function zbe(e){ig?rg():Ube(e)}function Ok(){const e=E_();if(!e)return null;const t=document.querySelector(".random-play");if(t)if(t.closest(Mk))t.remove();else return X$(t,e),t;const i=document.createElement("div");i.className="random-play",i.style.cssText=`
    margin-left: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
  `;const o=document.createElement("div");o.className="random-play-btn",o.style.cssText=`
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: var(--text3, #9499a0);
    user-select: none;
  `,Fbe(),Vl?.destroy(),us??=C_()??"sequential";const n=Ebe({triggerClassName:"random-play-order-select",gap:4,minMenuWidth:112,onChange:m=>{us=m,Rr.clear(),ms(!0),Vc=!0,H$(),ru()}});Vl=n;const a=Y$();S_=a.map(m=>`${m.value}:${m.label}`).join("|"),n.setOptions(a),n.setValue(us),n.setAriaLabel($k());const r=n.trigger,l=document.createElement("button");l.type="button",l.className="switch-btn",l.setAttribute("role","switch"),l.style.cssText=`
    position: relative;
    flex: none;
    width: 30px;
    height: 20px;
    padding: 0;
    background: var(--ib-switch-bg);
    border: 0;
    border-radius: 10px;
    transition: background-color 0.3s;
    cursor: pointer;
  `;const c=document.createElement("div");c.className="switch-block",c.style.cssText=`
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    background: white;
    border-radius: 50%;
    transition: transform 0.3s;
  `,l.appendChild(c),o.appendChild(r),o.appendChild(l),i.appendChild(o);const d=document.createElement("button");d.type="button",d.className="random-play-edit-btn",d.title=ur("settings.random_play_edit_playlist"),d.setAttribute("aria-label",ur("settings.random_play_edit_playlist")),d.style.cssText=`
    width: 26px;
    height: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    padding: 0;
    cursor: pointer;
    color: var(--text3, #9499a0);
    background: transparent;
    border: 0;
    border-radius: 6px;
  `,d.appendChild(Obe()),i.appendChild(d);function u(m){l.setAttribute("aria-checked",String(m)),l.title=ur(m?"settings.random_play_enabled":"settings.random_play_disabled"),m?(l.style.backgroundColor="var(--ib-theme-color)",c.style.transform="translateX(10px)"):(l.style.backgroundColor="var(--ib-switch-bg)",c.style.transform="translateX(0)")}return l.addEventListener("click",()=>{const m=!ds;ms(m),u(m),Vc=!0,H$()}),d.addEventListener("click",()=>zbe(d)),u(ds),X$(i,e),i}function X$(e,t){const i=t.matches(".video-pod__header");e.style.justifyContent=i?"flex-end":"",e.style.marginLeft=i?"0":"var(--ib-space-3, 12px)",e.style.marginTop="0",e.parentElement!==t&&t.appendChild(e)}function Q$(){const e=()=>{if(!Lk())return;const t=zi();if(!t){setTimeout(e,1e3);return}N$(),Hs=t,t.setAttribute("data-ib-random-play-listener","true");let i=!1;const o=!Fb()&&(t.currentTime>=2||t.duration>0&&t.duration<=3&&t.currentTime>0);let n=o?0:Date.now(),a=o;const r=()=>{n=Date.now(),a=!1},l=()=>{(t.currentTime>=2||t.duration>0&&t.duration<=3&&t.currentTime>0)&&(a=!0)},c=d=>{if(i||!Lk()||!$be(t,d,{durationChangedAt:n,hasPlayedContent:a}))return;d.stopImmediatePropagation(),i=!0;const u=Ik().map(w=>w.element);if(u.length<=1){i=!1;return}const m=q$(u),f=Ak(),b=K$(u,m,f);b!==m&&G$(u,b),setTimeout(()=>{i=!1},1500)};t.addEventListener("ended",c,!0),t.addEventListener("durationchange",r),t.addEventListener("timeupdate",l),y_=c,w_=r,k_=l};e(),tg?.disconnect(),tg=new MutationObserver(()=>{if(Hs?.isConnected)return;const t=zi();t&&!t.hasAttribute("data-ib-random-play-listener")&&e()}),tg.observe(document.body??document.documentElement,{childList:!0,subtree:!0})}function J$(){N$(),tg?.disconnect(),tg=null,Rr.clear()}function ms(e){ds=e;const t=Lk();sse(t),t?(zA(),Q$()):(J$(),HA())}function Hbe(e){return Bbe()?!0:Vc?!ng||!e?!0:ng===e:!1}function T_(){if(mr()){if(!p.value.enableRandomPlay){ms(!1),ru();return}if(Hbe(Rk())||(Vc=!1),Vc){ms(ds),ru();return}A_()}}function Wbe(){return ds}function A_(){if(!mr())return;if(Vc=!1,!p.value.enableRandomPlay){us="sequential",ms(!1),ru();return}const e=C_();if(e)if(us=e,e==="random")if(p.value.randomPlayMode==="auto"){const t=Number(p.value.minVideosForRandom)||1;ms(x_().length>=t)}else ms(!1);else ms(!1);else us="sequential",ms(!1);ru()}function eM(){nM(),oM(),rg(),nu=!1,sp++,Rr.clear()}function tM(){og?.disconnect(),og=null,nM(),oM(),rg(),sp++,ms(!1),nu=!1,Vc=!1,Rr.clear(),lp=[],us=null,ng=null,Vbe(),Nc=null,up?.remove(),up=null,Vl?.destroy(),Vl=null,S_="",mp?.remove(),mp=null,document.querySelector(".random-play")?.remove()}function iM(){Rr.clear(),us=C_()??"sequential",Vl?.setValue(us)}function ru(){const e=document.querySelector(".random-play-btn .switch-btn"),t=document.querySelector(".random-play-btn .switch-block");if(Vl){const o=Y$(),n=o.map(a=>`${a.value}:${a.label}`).join("|");n!==S_&&(S_=n,Vl.setOptions(o)),Vl.setValue(Ak()),Vl.setAriaLabel($k())}const i=document.querySelector(".random-play-edit-btn");if(i){const o=ur("settings.random_play_edit_playlist");i.title=o,i.setAttribute("aria-label",o)}e&&t&&(e.setAttribute("aria-checked",String(ds)),e.setAttribute("title",ur(ds?"settings.random_play_enabled":"settings.random_play_disabled")),ds?(e.style.backgroundColor="var(--ib-theme-color)",t.style.transform="translateX(10px)"):(e.style.backgroundColor="var(--ib-switch-bg)",t.style.transform="translateX(0)"))}function Dk(){if(!mr()||!p.value.enableRandomPlay||nu||au!==null)return;const e=sp;let t=0;const i=()=>{if(au=null,e!==sp||nu||!mr()||!p.value.enableRandomPlay)return;E_()?p.value.enableRandomPlay&&(Ok(),T_(),nu=!0):++t<Tbe&&(au=setTimeout(i,100))};au=setTimeout(i,500)}function oM(){au!==null&&(clearTimeout(au),au=null)}function nM(){cp!==null&&(clearTimeout(cp),cp=null),dp!==null&&(clearTimeout(dp),dp=null)}function aM(){og||(og=new MutationObserver(e=>{!mr()||!p.value.enableRandomPlay||e.every(t=>t.target instanceof Element&&t.target.closest(".bpx-player-container, .bilib-player"))||cp===null&&(cp=setTimeout(()=>{if(cp=null,!mr()||!p.value.enableRandomPlay)return;if(lp.length>0&&Bk(),!nu){E_()&&Dk();return}const t=document.querySelector(".random-play-btn"),i=E_(),o=document.querySelector(".random-play"),n=!!o&&o.parentElement!==i;if((!t||n)&&i&&dp===null){const a=sp;dp=setTimeout(()=>{dp=null,!(a!==sp||!nu||!mr()||!p.value.enableRandomPlay)&&(Ok(),T_())},500)}},300))}),og.observe(document.body??document.documentElement,{childList:!0,subtree:!0}))}function rM(){mr()&&Dk(),aM()}function mr(){return/https?:\/\/(?:www\.)?bilibili\.com\/(?:video|list)\/.*/.test(er(window.location.href))}const qbe=Object.freeze(Object.defineProperty({__proto__:null,applyPreservedOrDefaultCustomPlay:T_,applyRandomPlayActivationSettings:A_,createRandomPlayUI:Ok,destroyRandomPlay:tM,disableRandomPlay:J$,enableRandomPlay:Q$,getCurrentEpisodeIndex:q$,getNextEpisodeIndex:K$,getRandomNextEpisode:j$,getRandomPlayText:$k,getVideoEpisodes:x_,initRandomPlay:rM,initRandomPlayOnVideoPage:Dk,isCustomPlayPage:mr,isRandomPlayActive:Wbe,jumpToEpisode:G$,observeRandomPlayPageChanges:aM,resetRandomPlayInitialization:eM,setRandomPlayEnabled:ms,syncRandomPlayOrder:iM,syncRandomPlayUI:ru},Symbol.toStringTag,{value:"Module"}));let Fk=!1;function Vk(e){return String(ko.global.t(e,p.value.language))}function jbe(e){const t=".bpx-player-container, #bilib-player, #bilibiliPlayer, .bilib-player",i=e?.closest(t)??document.querySelector(t),o=Array.from((i||document).querySelectorAll("video")).filter(n=>n.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&n.videoWidth>0&&n.videoHeight>0);return o.find(n=>!n.paused&&!n.ended)||o.find(n=>n.getClientRects().length>0)||o[0]||null}function Kbe(){const e=document.querySelector("h1.video-title, .video-title, #player-title, .season-info .title"),t=e?.getAttribute("title")||e?.textContent||document.querySelector('meta[itemprop="name"], meta[property="og:title"]')?.content||document.title;return Array.from(t,o=>o.charCodeAt(0)<32?"_":o).join("").replace(/_哔哩哔哩_bilibili$/,"").replace(/[<>:"/\\|?*]/g,"_").replace(/\s+/g," ").replace(/[.\s]+$/g,"").slice(0,120)||"bilib-video"}function Gbe(e){const t=Number.isFinite(e)?Math.max(0,Math.floor(e*1e3)):0,i=t%1e3,o=Math.floor(t/1e3),n=o%60,a=Math.floor(o/60),r=a%60;return[Math.floor(a/60),r,n].map(c=>String(c).padStart(2,"0")).join("-").concat(`-${String(i).padStart(3,"0")}`)}function Ybe(e){return new Promise((t,i)=>{e.toBlob(o=>{o?t(o):i(new Error("Canvas conversion returned an empty image"))},"image/png")})}async function Nk(e){if(Fk)return;const t=jbe(e);if(!t){Ic(Vk("player_screenshot.video_unavailable"));return}Fk=!0,e&&(e.setAttribute("aria-busy","true"),e.style.opacity="0.5");try{const i=t.currentTime,o=document.createElement("canvas");o.width=t.videoWidth,o.height=t.videoHeight;const n=o.getContext("2d");if(!n)throw new Error("Canvas 2D context is unavailable");n.drawImage(t,0,0,o.width,o.height);const a=await Ybe(o),r=URL.createObjectURL(a),l=document.createElement("a");l.href=r,l.download=`${Kbe()}_${Gbe(i)}.png`,l.style.display="none",document.body.appendChild(l),l.click(),l.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3),Ic(Vk("player_screenshot.saved"))}catch(i){console.error("[Ibili] 视频帧截图失败",i),Ic(Vk("player_screenshot.failed"))}finally{Fk=!1,e&&(e.removeAttribute("aria-busy"),e.style.removeProperty("opacity"))}}const sg={};function Xo(e,t){try{return!e||typeof t!="function"?!1:(sg[e]=t,!0)}catch{return!1}}function Zbe(e){return lE(e,p.value.shortcuts)}let lg=null,Uk=0;function sM(e=!1){const t=Date.now();if(!e&&t-Uk<100)return;Uk=t;const i=new Map;for(const o of Object.keys(p.value.shortcuts||{})){const n=Zbe(o);if(!n?.enabled||!n.key)continue;const a=ob(String(n.key)).toLowerCase();a&&!i.has(a)&&i.set(a,o)}lg=i}const Xbe=new Set(["increaseVideoSize","decreaseVideoSize","resetVideoSize"]);function Qbe(){return!!(document.fullscreenElement||document.webkitFullscreenElement)}function Jbe(){return!!document.querySelector(".bpx-player-ctrl-web, .bilib-player-video-web-fullscreen")?.classList.contains("bpx-state-entered")}function lM(){return Qbe()||Jbe()}function ege(e){if(!lg)return null;for(const t of rE(e)){const i=lg.get(t.toLowerCase());if(!(!i||!sg[i])&&!(i==="videoScreenshot"&&(e.isComposing||!(wl()||po())))&&!(Xbe.has(i)&&!lM()))return i}return null}function tge(e){if(document.getElementById("ib")?.classList.contains("settings-open"))return!0;const t=e.composedPath()[0]??e.target;return t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||t instanceof HTMLSelectElement||t?.isContentEditable||e.target?.tagName==="BILI-COMMENTS"?!0:!!t?.closest?.(".ib-widescreen-sidebar-resize-handle, .ib-native-select-trigger, .ib-native-select-menu")}const L_=new Set;function zk(e){e.preventDefault(),e.stopImmediatePropagation()}function ige(e){if(e.code&&L_.delete(e.code),p.value.keyboard===!1||!p.value.enablePlayerEnhancements||tge(e))return;sM();const t=ege(e);if(t){zk(e),e.code&&L_.add(e.code);try{const i=document.querySelector(".bpx-player")||document.querySelector(".bilib-player");sg[t](e,i||void 0)}catch{}}}function oge(e){e.code&&L_.has(e.code)&&zk(e)}function nge(e){e.code&&L_.delete(e.code)&&zk(e)}let cM=!1;function dM(){cM||(cM=!0,window.addEventListener("keydown",ige,!0),window.addEventListener("keypress",oge,!0),window.addEventListener("keyup",nge,!0),Ee(()=>p.value.shortcuts,()=>{Uk=0,lg=null},{deep:!0}))}function Hk(){if(dM(),Object.keys(sg).forEach(e=>{delete sg[e]}),p.value.keyboard===!1||!p.value.enablePlayerEnhancements){lg=null;return}age(),sM(!0)}function age(){Xo("danmuStatus",()=>{_se()}),Xo("webFullscreen",()=>{gn()&&yn({userInitiated:!0}),RA()}),Xo("widescreen",()=>{gn()&&yn({userInitiated:!0}),MA()}),Xo("ibWidescreen",e=>{if(!e.repeat){if(e_()){yn({userInitiated:!0});return}!po()||lM()||ak(p.value.ibWidescreenSidebarPosition||"right")}}),Xo("shortStepBackward",()=>{Xm(!1,5)}),Xo("longStepBackward",()=>{Xm(!1,30)}),Xo("shortStepForward",()=>{Xm(!0,5)}),Xo("longStepForward",()=>{Xm(!0,30)}),Xo("playPause",(e,t)=>{mse(t)}),Xo("pip",()=>{fse()}),Xo("turnOffLight",()=>{bse()}),Xo("caption",()=>{gse()}),Xo("videoScreenshot",e=>{e.repeat||Nk()}),Xo("increasePlaybackRate",()=>{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(1)}),Xo("decreasePlaybackRate",()=>{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(-1)}),Xo("resetPlaybackRate",()=>{window.__IB_RATE_CMD__&&window.__IB_RATE_CMD__(0)}),Xo("previousFrame",()=>{Xm(!1,.042)}),Xo("nextFrame",()=>{Xm(!0,.042)}),Xo("replay",()=>{vse()}),Xo("increaseVideoSize",()=>{I4(1)}),Xo("decreaseVideoSize",()=>{I4(-1)}),Xo("resetVideoSize",()=>{I4(0)}),Xo("videoTitle",()=>{yse()}),Xo("videoTime",()=>{wse()}),Xo("clockTime",()=>{kse()}),Xo("toggleFollow",()=>{rge()})}function rge(){try{const e=document.querySelector(".upinfo-btn-panel .follow-btn, .up-info .follow-btn, .video-info-detail .follow-btn, button.follow-btn");if(!e)return;const t=e.classList.contains("not-follow"),i=o=>{o.click();const n=new MouseEvent("mousedown",{bubbles:!0,cancelable:!0,view:window}),a=new MouseEvent("mouseup",{bubbles:!0,cancelable:!0,view:window}),r=new MouseEvent("click",{bubbles:!0,cancelable:!0,view:window});o.dispatchEvent(n),o.dispatchEvent(a),o.dispatchEvent(r)};if(t){const o=e.querySelector(".follow-btn-inner");i(o||e)}else{const o=e.querySelector(".follow-btn-inner");i(o||e),setTimeout(()=>{try{const a=Array.from(document.querySelectorAll('.follow_dropdown li, .van-popover li, .van-followed li, [class*="follow"] li')).find(r=>r.textContent?.includes("取消关注")||r.textContent?.includes("取消關注")||r.textContent?.toLowerCase().includes("unfollow"));a&&i(a)}catch(n){console.error("[Ibili] Error clicking unfollow:",n)}},150)}}catch(e){console.error("[Ibili] Error toggling follow:",e)}}function Wk(e){return String(ko.global.t(e))}const uM=["#playerWrap","#bilib-player","#bilibiliPlayer",".player-wrap",".bpx-player-container"].join(","),aa="ib-vertical-video-zoom-host",Nl="is-ib-vertical-video",Da="is-ib-vertical-video-zoomed",Uc="is-ib-vertical-video-adjusting",su="is-ib-vertical-video-controls-active",Ul="ib-vertical-video-zoom-button",cg="ib-vertical-video-zoom-control",qk="ib-vertical-video-zoom-map",mM="ib-vertical-video-zoom-canvas",jk="ib-vertical-video-zoom-viewport",pM=40,Kk=50,dg=160,sge=3e4,lge=2500;let fM=null,ja=null,Ws=null,wn=null,ps=null,zl=null,Ao=null,Gk=null,ug=null,lu=null,qs=null,cu=null,Hl=null,$_=0,zc=Kk,M_=0;function cge(){fM?.isConnected||(fM=ir(`
    .${aa} {
      position: relative !important;
      --ib-vertical-video-controls-top: max(var(--ib-space-12, 48px), calc(var(--ib-vertical-video-toolbar-bottom, 0px) + var(--ib-space-3, 12px)));
    }

    .${Ul} {
      position: absolute !important;
      top: var(--ib-vertical-video-controls-top) !important;
      left: auto !important;
      right: var(--ib-space-3, 12px) !important;
      z-index: 100 !important;
      display: none;
      align-items: center !important;
      justify-content: center !important;
      height: 32px !important;
      min-width: 58px !important;
      padding: 0 14px !important;
      border: 0 !important;
      border-radius: 999px !important;
      color: #fff !important;
      background: rgb(0 0 0 / 48%) !important;
      backdrop-filter: blur(8px) !important;
      box-shadow: 0 6px 18px rgb(0 0 0 / 22%) !important;
      filter: none !important;
      outline: 0 !important;
      font-size: 13px !important;
      line-height: 32px !important;
      cursor: pointer !important;
      user-select: none !important;
    }

    .${aa}.${Nl}.${su} > .${Ul},
    .${aa}.${Nl}.${Uc} > .${Ul} {
      display: inline-flex;
    }

    .${cg} {
      position: absolute !important;
      top: calc(var(--ib-vertical-video-controls-top) + 32px + var(--ib-space-6, 24px)) !important;
      right: var(--ib-space-3, 12px) !important;
      z-index: 100 !important;
      display: none;
      align-items: center !important;
      justify-content: center !important;
      width: var(--ib-vertical-video-map-width, 72px) !important;
      height: ${dg}px !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 4px !important;
      background: transparent !important;
      backdrop-filter: none !important;
      box-shadow: 0 6px 18px rgb(0 0 0 / 22%) !important;
      filter: none !important;
    }

    .${aa}.${Nl}.${Da}.${su} > .${cg},
    .${aa}.${Nl}.${Da}.${Uc} > .${cg} {
      display: inline-flex;
    }

    .${qk} {
      position: relative !important;
      width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 4px !important;
      background: rgb(0 0 0 / 54%) !important;
      box-shadow: 0 0 0 1px rgb(0 0 0 / 34%) !important;
      cursor: pointer !important;
      overflow: hidden !important;
      touch-action: none !important;
    }

    .${qk}:focus {
      outline: none !important;
    }

    .${mM} {
      position: absolute !important;
      inset: 0 !important;
      z-index: 0 !important;
      width: 100% !important;
      height: 100% !important;
      display: block !important;
      object-fit: contain !important;
      background: #000 !important;
      pointer-events: none !important;
    }

    .${jk} {
      position: absolute !important;
      z-index: 2 !important;
      left: 0 !important;
      top: var(--ib-vertical-video-zoom-window-top, 49px) !important;
      width: 100% !important;
      height: var(--ib-vertical-video-zoom-window-height, 50px) !important;
      border: 0 !important;
      border-radius: 0 !important;
      /* Ibili widescreen resets descendant borders and shadows; background layers keep all four edges visible. */
      background:
        linear-gradient(var(--ib-theme-color, #00aeec), var(--ib-theme-color, #00aeec)) top / 100% 2px no-repeat,
        linear-gradient(var(--ib-theme-color, #00aeec), var(--ib-theme-color, #00aeec)) right / 2px 100% no-repeat,
        linear-gradient(var(--ib-theme-color, #00aeec), var(--ib-theme-color, #00aeec)) bottom / 100% 2px no-repeat,
        linear-gradient(var(--ib-theme-color, #00aeec), var(--ib-theme-color, #00aeec)) left / 2px 100% no-repeat !important;
      box-shadow: none !important;
      box-sizing: border-box !important;
      pointer-events: none !important;
    }

    #ib-widescreen-root .${aa} > .${Ul} {
      border: 0 !important;
      border-radius: 999px !important;
      box-shadow: 0 6px 18px rgb(0 0 0 / 22%) !important;
      filter: none !important;
    }

    .${Ul}::before,
    .${Ul}::after {
      display: none !important;
      content: none !important;
    }

    #ib-widescreen-root .${aa} > .${cg} {
      border: 0 !important;
      border-radius: 4px !important;
      box-shadow: 0 6px 18px rgb(0 0 0 / 22%) !important;
      filter: none !important;
    }

    #ib-widescreen-root .${aa} .${jk} {
      border: 0 !important;
      border-radius: 0 !important;
      filter: none !important;
    }

    .${Ul}:hover,
    #ib-widescreen-root .${Ul}:hover {
      background: var(--ib-theme-color, #00aeec) !important;
      color: #fff !important;
    }

    .${aa}.${Da} .bpx-player-primary-area,
    .${aa}.${Da} .bpx-player-video-area,
    .${aa}.${Da} .bpx-player-video-wrap,
    .${aa}.${Da} .bilib-player-video-area,
    .${aa}.${Da} .bilib-player-video-wrap {
      width: 100% !important;
      height: 100% !important;
      max-width: 100% !important;
      max-height: 100% !important;
      overflow: hidden !important;
    }

    .${aa}.${Da} video {
      position: absolute !important;
      left: 50% !important;
      top: 0 !important;
      width: auto !important;
      height: 100% !important;
      aspect-ratio: 1 / 1 !important;
      max-width: none !important;
      max-height: none !important;
      object-fit: cover !important;
      object-position: center var(--ib-vertical-video-zoom-y, 50%) !important;
      transform: translateX(-50%) !important;
    }
  `))}function dge(){return zi()?.closest(uM)||document.querySelector(uM)}function Yk(e){e.classList.add(su),cu&&clearTimeout(cu),cu=setTimeout(()=>{cu=null,e.classList.contains(Uc)||e.classList.remove(su)},lge)}function bM(e){cu&&(clearTimeout(cu),cu=null),e.classList.contains(Uc)||e.classList.remove(su)}function uge(e){Hl?.();let t=null;const i=()=>{t===null&&(t=requestAnimationFrame(()=>{t=null;const l=ja?.parentElement===e&&getComputedStyle(ja).getPropertyValue("--ib-vertical-video-controls-side").trim()==="left"?".bpx-player-top-left, .bpx-player-top-left > *":".bpx-player-top-issue",c=Array.from(e.querySelectorAll(l)).map(w=>w.getBoundingClientRect()).filter(w=>w.width>0&&w.height>0);if(!c.length)return;const d=e.getBoundingClientRect(),u=e.offsetHeight?d.height/e.offsetHeight:1;if(!u)return;const m=Math.max(...c.map(w=>w.bottom)),f=Math.max(0,(m-d.top)/u-e.clientTop),b=`${Math.ceil(f)}px`;e.style.getPropertyValue("--ib-vertical-video-toolbar-bottom")!==b&&e.style.setProperty("--ib-vertical-video-toolbar-bottom",b)}))},o=new ResizeObserver(i);o.observe(e),window.addEventListener("resize",i),document.addEventListener("fullscreenchange",i),i();const n=()=>{Yk(e),i()},a=()=>bM(e);e.addEventListener("pointerenter",n),e.addEventListener("pointermove",n),e.addEventListener("pointerdown",n),e.addEventListener("pointerleave",a),Hl=()=>{o.disconnect(),window.removeEventListener("resize",i),document.removeEventListener("fullscreenchange",i),t!==null&&cancelAnimationFrame(t),e.style.removeProperty("--ib-vertical-video-toolbar-bottom"),e.removeEventListener("pointerenter",n),e.removeEventListener("pointermove",n),e.removeEventListener("pointerdown",n),e.removeEventListener("pointerleave",a),bM(e)},e.matches(":hover")&&Yk(e)}function Zk(){!ja||!Ao||(ja.textContent=Ao.classList.contains(Da)?Wk("vertical_video.zoom_out"):Wk("vertical_video.zoom_in"))}function gM(){return!!(Ao?.classList.contains(Nl)&&Ao.classList.contains(Da))}function mg(){if(Ao&&(Ao.style.setProperty("--ib-vertical-video-zoom-y",`${zc}%`),wn&&zl&&Ao.classList.contains(Da))){vM();const e=wn.clientHeight||dg,t=zl.offsetHeight||Qk(),i=Math.max(0,(e-t)*(zc/100));wn.style.setProperty("--ib-vertical-video-zoom-window-top",`${i}px`),wn.setAttribute("aria-valuenow",String(Math.round(zc)))}}function Xk(){zc=Kk,mg()}function mge(e){ja||(ja=document.createElement("button"),ja.type="button",ja.className=Ul,ja.addEventListener("click",()=>{if(!Ao?.classList.contains(Nl))return;Ao.classList.toggle(Da)?(R_(0,!0),mg()):Xk(),Zk(),ja?.blur()})),ja.parentElement!==e&&e.appendChild(ja)}function pge(e){Ws||(Ws=document.createElement("div"),Ws.className=cg,wn=document.createElement("div"),wn.className=qk,wn.tabIndex=0,wn.setAttribute("role","slider"),wn.setAttribute("aria-label",Wk("vertical_video.adjust_area")),wn.setAttribute("aria-valuemin","0"),wn.setAttribute("aria-valuemax","100"),ps=document.createElement("canvas"),ps.className=mM,zl=document.createElement("div"),zl.className=jk,wn.appendChild(ps),wn.appendChild(zl),wn.addEventListener("pointerdown",t=>{t.preventDefault(),wn?.setPointerCapture(t.pointerId),Ao?.classList.add(Uc),hM(t);const i=n=>hM(n),o=()=>{Ao?.classList.remove(Uc),Ao&&Yk(Ao),window.removeEventListener("pointermove",i),window.removeEventListener("pointerup",o)};window.addEventListener("pointermove",i),window.addEventListener("pointerup",o,{once:!0})}),wn.addEventListener("keydown",t=>{t.key!=="ArrowUp"&&t.key!=="ArrowDown"||(t.preventDefault(),zc=Math.max(0,Math.min(100,zc+(t.key==="ArrowDown"?4:-4))),mg())}),Ws.appendChild(wn)),Ws.parentElement!==e&&e.appendChild(Ws),R_(0,!0),mg()}function hM(e){if(!wn||!zl)return;const t=wn.getBoundingClientRect(),i=zl.offsetHeight||Qk(),o=Math.max(1,t.height-i),n=(e.clientY-t.top-i/2)/o;zc=Math.max(0,Math.min(100,n*100)),mg()}function Qk(){if(!Ao)return 50;const e=zi(),t=e?.videoWidth&&e.videoHeight?e.videoWidth/e.videoHeight:9/16,i=Math.max(.1,Math.min(1,t));return Math.max(24,Math.min(dg,Math.round(dg*i)))}function vM(){if(!Ao||!wn||!Ws||!zl)return;const e=zi(),t=e?.videoWidth&&e.videoHeight?e.videoWidth/e.videoHeight:9/16,i=Math.max(48,Math.min(96,Math.round(dg*t))),o=Qk();Ws.style.setProperty("--ib-vertical-video-map-width",`${i}px`),wn.style.setProperty("--ib-vertical-video-zoom-window-height",`${o}px`)}function fge(){if(!gM())return;const e=zi();if(!ps||!e?.videoWidth||!e.videoHeight||!bge(e))return;vM();const t=ps.getBoundingClientRect(),i=Math.max(1,Math.min(2,window.devicePixelRatio||1)),o=Math.max(1,Math.round(t.width*i)),n=Math.max(1,Math.round(t.height*i));ps.width!==o&&(ps.width=o),ps.height!==n&&(ps.height=n);const a=ps.getContext("2d");if(!a)return;const r=Math.min(o/e.videoWidth,n/e.videoHeight),l=e.videoWidth*r,c=e.videoHeight*r,d=(o-l)/2,u=(n-c)/2;try{const m=document.createElement("canvas");m.width=o,m.height=n;const f=m.getContext("2d",{alpha:!1});if(!f||(f.fillStyle="#000",f.fillRect(0,0,o,n),f.drawImage(e,d,u,l,c),gge(f,o,n)))return;a.clearRect(0,0,o,n),a.drawImage(m,0,0),M_=Date.now()}catch{}}function bge(e){return!(e.readyState<HTMLMediaElement.HAVE_CURRENT_DATA)}function gge(e,t,i){const o=Math.max(1,Math.min(18,t,i)),n=Math.max(0,Math.floor((t-o)/2)),a=Math.max(0,Math.floor((i-o)/2));try{const r=e.getImageData(n,a,o,o).data;let l=0;for(let c=0;c<r.length;c+=4)r[c]+r[c+1]+r[c+2]>30&&l++;return l/(r.length/4)<.02}catch{return!1}}function R_(e=80,t=!1){gM()&&(!t&&Date.now()-M_<sge||(qs&&clearTimeout(qs),qs=setTimeout(()=>{qs=null,fge()},e)))}function _M(){if(!Ao)return;const e=zi(),t=!!(e?.videoWidth&&e.videoHeight&&e.videoWidth<e.videoHeight);if(Ao.classList.toggle(Nl,t),!t){qs&&(clearTimeout(qs),qs=null),Hl?.(),Hl=null,Ao.classList.remove(Da),Xk(),Zk();return}Hl||uge(Ao),mge(Ao),pge(Ao),Zk()}function hge(e){if(Gk===e||(ug?.(),Gk=e,ug=null,M_=0,Xk(),!e))return;const t=()=>_M(),i=()=>R_(),o=()=>R_(0,!0);e.addEventListener("loadedmetadata",t),e.addEventListener("loadeddata",o),e.addEventListener("canplay",o),e.addEventListener("playing",o),e.addEventListener("seeked",o),e.addEventListener("timeupdate",i),ug=()=>{e.removeEventListener("loadedmetadata",t),e.removeEventListener("loadeddata",o),e.removeEventListener("canplay",o),e.removeEventListener("playing",o),e.removeEventListener("seeked",o),e.removeEventListener("timeupdate",i)}}function Jk(e=300){lu&&clearTimeout(lu),lu=setTimeout(()=>{lu=null,vge()},e)}function vge(){const e=dge(),t=zi();if(!e||!t){$_++<pM&&Jk();return}Ao&&Ao!==e&&(Ao.classList.remove(aa,Nl,Da,Uc,su),Ao.style.removeProperty("--ib-vertical-video-zoom-y"));const i=Ao!==e;Ao=e,Ao.classList.add(aa),i&&(Hl?.(),Hl=null),hge(t),_M(),(!t.videoWidth||!t.videoHeight)&&$_++<pM&&Jk()}function yM(){cge(),$_=0,Jk(0)}function I_(){lu&&(clearTimeout(lu),lu=null),qs&&(clearTimeout(qs),qs=null),Hl?.(),Hl=null,ug?.(),ug=null,Gk=null,ja?.remove(),ja=null,Ws?.remove(),Ws=null,Ao?.classList.remove(aa,Nl,Da,Uc,su),Ao?.style.removeProperty("--ib-vertical-video-zoom-y"),Ao=null,zc=Kk,M_=0,wn=null,ps=null,zl=null,$_=0}function _ge(e=location.href){return/https?:\/\/(?:www\.)?bilibili\.com\/festival\/.*/.test(e)}function pg(e=location.href){return p.value.videoPageGlassStyle&&WU(e)}function wM(e=location.href){return p.value.videoPageDarkMode&&wl(e)||pg(e)}function B_(e=document,t=location.href){const i=_ge(t),o=p.value.adaptToOtherPageStyles?!i:wM(t),n=!p.value.adaptToOtherPageStyles&&wM(t),a=pg(t),r=a&&p.value.videoPageGlassStyleOverlay,l=e.documentElement;return l.classList.toggle("ib-design",o),l.classList.toggle("ib-video-dark-only",n),l.classList.toggle("ib-video-glass",a),l.classList.toggle("ib-video-glass-overlay",r),l.classList.toggle("rounded-video-player",p.value.roundedVideoPlayer&&!i),o}const yge="data-ib-viewport",wge="width=device-width, initial-scale=1";function kge(e){const t=e.split(",").map(i=>i.trim()).filter(Boolean).filter(i=>!/^(?:width|initial-scale)\s*=/i.test(i));return[wge,...t].join(", ")}function Sge(e){let t=e.head.querySelector('meta[name="viewport"]');return t||(t=e.createElement("meta"),t.name="viewport",e.head.appendChild(t)),t.content=kge(t.content),t.setAttribute(yge,""),t}const Pge=1.7,Cge=.001,kM=.002,pp=.001;function Lo(e,t,i){return Math.min(i,Math.max(t,e))}function SM(e){const t=Lo(e,0,1);return t*t*(3-2*t)}class xge{constructor(t){this.sourcePixel=new Uint8ClampedArray(0),this.fixedCount=0,this.initialized=!1,this.solutionReady=!1,this.width=t.width,this.height=t.height,this.innerLeft=t.innerLeft,this.innerTop=t.innerTop,this.innerRight=t.innerRight,this.innerBottom=t.innerBottom,this.cellWidth=t.cellWidth,this.cellHeight=t.cellHeight;const i=this.width*this.height;this.fixed=new Uint8Array(i),this.state=new Float32Array(i*4),this.display=new Float32Array(i*4),this.imageData=new ImageData(this.width,this.height),this.output=this.imageData.data;for(let o=0;o<this.height;o++){const n=o+.5;for(let a=0;a<this.width;a++){const r=a+.5;r>=this.innerLeft&&r<this.innerRight&&n>=this.innerTop&&n<this.innerBottom&&(this.fixed[o*this.width+a]=1,this.fixedCount++)}}}get hasFixedPixels(){return this.fixedCount>0}get hasSolution(){return this.solutionReady}reset(t){this.sourcePixel=t;for(let i=0;i<this.height;i++)for(let o=0;o<this.width;o++){const n=i*this.width+o;if(this.fixed[n]){this.copyFixedPixel(n,t);continue}const a=o+.5,r=i+.5,l=this.nearestEdge(a,r),c=this.fadeAlpha(a,r,l.distance),d=n*4;this.state[d]=l.color[0]*c,this.state[d+1]=l.color[1]*c,this.state[d+2]=l.color[2]*c,this.state[d+3]=c}this.display.set(this.state),this.initialized=!0,this.solutionReady=!1}render(t,i,o,n,a,r){if(t.length<this.width*this.height*4)throw new Error("Invalid diffusion source data");this.sourcePixel=t,this.initialized?this.updateFixedPixels(t):this.reset(t),this.solve(i,a),this.applyEdgeFeather(r),this.clampField();const l=n||!this.solutionReady?1:Lo(o,0,1);if(l>=1)this.display.set(this.state);else for(let c=0;c<this.display.length;c++)this.display[c]+=(this.state[c]-this.display[c])*l;return this.writeOutput(),this.solutionReady=!0,this.imageData}sample(t,i){const o=Lo(t*this.width-.5,0,this.width-1),n=Lo(i*this.height-.5,0,this.height-1),a=Math.floor(o),r=Math.floor(n),l=Math.min(this.width-1,a+1),c=Math.min(this.height-1,r+1),d=o-a,u=n-r;let m=0,f=0;const b=(w,k,x)=>{const _=(k*this.width+w)*4;m+=x*(.2126*this.display[_]+.7152*this.display[_+1]+.0722*this.display[_+2]),f+=x*this.display[_+3]};return b(a,r,(1-d)*(1-u)),b(l,r,d*(1-u)),b(a,c,(1-d)*u),b(l,c,d*u),{luma:f>kM?Lo(m/f,0,1):0,alpha:Lo(f,0,1)}}updateFixedPixels(t){for(let i=0;i<this.height;i++)for(let o=0;o<this.width;o++){const n=i*this.width+o;this.fixed[n]&&this.copyFixedPixel(n,t)}}copyFixedPixel(t,i){const o=t*4;this.state[o]=i[o]/255,this.state[o+1]=i[o+1]/255,this.state[o+2]=i[o+2]/255,this.state[o+3]=1}solve(t,i){const o=1/(this.cellWidth*this.cellWidth),n=1/(this.cellHeight*this.cellHeight),a=t>0?1/(t*t):0,r=2*o+2*n+a,l=this.width*4,c=Math.max(1,Math.min(64,Math.round(i)));for(let d=0;d<c;d++){let u=0;for(let m=0;m<2;m++)for(let f=0;f<this.height;f++)for(let b=f+m&1;b<this.width;b+=2){const w=f*this.width+b;if(this.fixed[w])continue;const k=w*4;for(let x=0;x<4;x++){const _=b>0?this.state[k-4+x]:0,y=b<this.width-1?this.state[k+4+x]:0,v=f>0?this.state[k-l+x]:0,S=f<this.height-1?this.state[k+l+x]:0,C=((_+y)*o+(v+S)*n)/r,P=this.state[k+x],T=P+Pge*(C-P);this.state[k+x]=T;const F=Math.abs(T-P);F>u&&(u=F)}}if(u<Cge)break}}nearestEdge(t,i){const o=Lo(t,this.innerLeft,this.innerRight-pp),n=Lo(i,this.innerTop,this.innerBottom-pp);return{color:this.sampleSource(o,n),distance:Math.hypot(t-o,i-n)}}fadeAlpha(t,i,o){const n=Math.min(Math.max(0,t-.5),Math.max(0,this.width-t-.5),Math.max(0,i-.5),Math.max(0,this.height-i-.5));if(n<=0||o<=0)return o<=0?1:0;const a=o/(o+n);return 1-SM(a)}sampleSource(t,i){const o=Lo(this.innerLeft,0,this.width),n=Lo(this.innerRight,o+pp,this.width),a=Lo(this.innerTop,0,this.height),r=Lo(this.innerBottom,a+pp,this.height),l=Lo(t,o,n-pp),c=Lo(i,a,r-pp),d=Lo(Math.ceil(o-.5),0,this.width-1),u=Lo(Math.ceil(n-.5)-1,d,this.width-1),m=Lo(Math.ceil(a-.5),0,this.height-1),f=Lo(Math.ceil(r-.5)-1,m,this.height-1),b=Lo(l-.5,0,this.width-1),w=Lo(c-.5,0,this.height-1),k=Lo(Math.floor(b),d,u),x=Lo(Math.floor(w),m,f),_=Math.min(u,k+1),y=Math.min(f,x+1),v=Lo(b-k,0,1),S=Lo(w-x,0,1),C=(T,F,B)=>this.sourcePixel[(F*this.width+T)*4+B],P=[0,0,0];for(let T=0;T<3;T++){const F=C(k,x,T)*(1-v)+C(_,x,T)*v,B=C(k,y,T)*(1-v)+C(_,y,T)*v;P[T]=(F*(1-S)+B*S)/255}return P}applyEdgeFeather(t){const i=Math.max(0,Math.min(4,t));if(!(i<=0))for(let o=0;o<this.height;o++)for(let n=0;n<this.width;n++){const a=Math.min(n,this.width-1-n,o,this.height-1-o),r=SM(Math.min(1,a/i));if(r>=1)continue;const l=(o*this.width+n)*4;this.state[l]*=r,this.state[l+1]*=r,this.state[l+2]*=r,this.state[l+3]*=r}}clampField(){for(let t=0;t<this.width*this.height;t++){const i=t*4,o=Lo(this.state[i+3],0,1);this.state[i+3]=o,this.state[i]=Lo(this.state[i],0,o),this.state[i+1]=Lo(this.state[i+1],0,o),this.state[i+2]=Lo(this.state[i+2],0,o)}}writeOutput(){for(let t=0;t<this.width*this.height;t++){const i=t*4,o=this.display[i+3],n=o>kM?1/o:0;this.output[i]=Math.round(Lo(this.display[i]*n,0,1)*255),this.output[i+1]=Math.round(Lo(this.display[i+1]*n,0,1)*255),this.output[i+2]=Math.round(Lo(this.display[i+2]*n,0,1)*255),this.output[i+3]=Math.round(o*255)}}}function Ege(e,t,i,o="contain"){if(!t||!i||o==="fill"||o==="cover")return{...e};const n=Math.min(e.width/t,e.height/i),a=t*n,r=i*n;return{left:e.left+(e.width-a)/2,top:e.top+(e.height-r)/2,width:a,height:r}}function Tge(e,t,i,o,n="normal"){const a=n!=="normal",r=o>0?a?Math.max(100,o*1.4):o:0,l=a?Math.max(240,(t.width-e.width)/2+130):100,c=a?Math.max(180,Math.min(300,t.height*.23)):100,d=r>0?Math.ceil(r*3)+2:0,u=Math.min(i/100,1),m=Math.max(0,Math.min(1,(i-100)/300)),f=Math.max(l,(t.width-e.width)/2+d),b=Math.max(c,(t.height-e.height)/2+d),w=l*u+(f-l)*m,k=c*u+(b-c)*m;return{left:e.left-w,top:e.top-k,width:e.width+2*w,height:e.height+2*k,marginX:w,marginY:k,blur:r}}function PM(e){const t=Math.sign(e),i=Math.abs(e),o=1/(1+.3275911*i),n=1-((((1.061405429*o-1.453152027)*o+1.421413741)*o-.284496736)*o+.254829592)*o*Math.exp(-i*i);return t*n}function CM(e,t,i,o){const n=o*Math.SQRT2;return .5*(PM((i-e)/n)-PM((t-e)/n))}function Age(e,t){return t===0?1:1-Math.exp(-Math.max(0,e)/(20+t*4.2))}const fg=256,xM=144,EM={"ultra-low":{width:80,height:45},low:{width:112,height:63},medium:{width:160,height:90},high:{width:224,height:126},"ultra-high":{width:320,height:180}},TM=24,Lge=400,$ge=32,AM=4,Wl=16,Hc=9,Mge=500;class Rge{constructor(t,i=null){this.video=null,this.hostElem=null,this.canvas=null,this.ctx=null,this.rafId=null,this.layoutRafId=null,this.lastDrawTime=0,this.layoutDirty=!0,this.isHidden=!1,this.isSleeping=!1,this.hasPainted=!1,this.mode="normal",this.needsForceDraw=!1,this.backdropCtx=null,this.backdropLuma=new Float32Array(Wl*Hc),this.layout=null,this.scrollRafId=null,this.hostDocumentLeft=0,this.hostDocumentTop=0,this.hostSized=!1,this.hostResizeTimer=null,this.isViewportLocked=!1,this.videoResizeObserver=null,this.lastBackdropSampleTime=0,this.backdropSampleTimer=null,this.backdropAlpha=new Float32Array(Wl*Hc),this.diffusionField=null,this.diffusionLayout=null,this.diffusionKey="",this.diffusionFallback=!1,this.diffusionNeedsReset=!0,this.diffusionIterations=0,this.sourceCanvas=null,this.sourceCtx=null,this.videoObjectFit="contain",this.onVideoPlay=()=>{this.isAllowed()&&this.startLoop()},this.onVideoPlaying=()=>{this.isAllowed()&&this.startLoop()},this.onVideoLoadedData=()=>{this.diffusionNeedsReset=!0,this.invalidate(!0)},this.onVideoPause=()=>{this.stopLoop(),this.isAllowed()&&!this.layoutDirty&&this.drawSingleFrame(!0)},this.onVideoEnded=()=>{this.stopLoop(),this.isAllowed()&&!this.layoutDirty&&this.drawSingleFrame(!0)},this.onVideoSeeked=()=>{this.diffusionNeedsReset=!0,this.invalidate(!0)},this.onVideoTimeUpdate=()=>{this.isAllowed()&&this.video&&!this.video.paused&&this.rafId===null&&this.startLoop()},this.onVideoMetadataOrResize=()=>{this.diffusionNeedsReset=!0,this.invalidate(!0)},this.options={...t},this.diffusionIterations=this.getConfiguredIterations(),this.backdropProbe=i}isAllowed(){return!this.isHidden&&!this.isSleeping&&this.options.enabled&&!!this.video?.isConnected&&!!this.hostElem}invalidate(t=!1){this.layoutDirty=!0,t&&(this.needsForceDraw=!0),this.layoutRafId===null&&(this.layoutRafId=requestAnimationFrame(()=>{this.layoutRafId=null,this.updateLayout(),this.isAllowed()&&(this.needsForceDraw||!this.hasPainted?this.drawSingleFrame(!0):this.video?.paused&&this.sampleBackdrop(performance.now(),!1),this.video&&!this.video.paused&&this.startLoop()),this.needsForceDraw=!1}))}handleScroll(){!this.video||!this.canvas||!this.hostElem||this.isHidden||this.scrollRafId===null&&(this.scrollRafId=requestAnimationFrame(()=>{if(this.scrollRafId=null,!this.video||!this.canvas||!this.hostElem||this.isHidden)return;if(this.layoutDirty){this.invalidate();return}const t=this.video.getBoundingClientRect();if(!this.isVideoVisible(t)){this.setSleeping(!0);return}if(this.isSleeping){this.setSleeping(!1);return}if(!this.layout){this.invalidate();return}const i=this.isVideoViewportAnchored(),o=i!==this.isViewportLocked;o&&this.setViewportLocked(i),this.syncCanvasPosition(t,o),this.video.paused?this.sampleBackdrop(performance.now(),!1):this.rafId===null&&this.startLoop()}))}cancelScrollRefresh(){this.scrollRafId!==null&&(cancelAnimationFrame(this.scrollRafId),this.scrollRafId=null)}cancelHostResize(){this.hostResizeTimer!==null&&(clearTimeout(this.hostResizeTimer),this.hostResizeTimer=null)}scheduleHostResizeToDocument(){this.cancelHostResize(),this.hostResizeTimer=setTimeout(()=>{this.hostResizeTimer=null,!this.isViewportLocked&&this.hostElem&&this.video&&!this.isHidden&&!this.isSleeping&&(this.resizeHostToDocument(),this.applyCanvasPosition(this.video.getBoundingClientRect(),!0))},250)}setSleeping(t){this.isSleeping!==t&&(this.isSleeping=t,this.hostElem&&(t?(this.hostElem.classList.add("is-sleeping"),this.cancelScrollRefresh(),this.stopLoop()):(this.hostElem.classList.remove("is-sleeping"),this.invalidate(!0))))}updateOptions(t){const i=this.options.diffusion,o=this.options.diffusionIterations;this.options={...this.options,...t},i!==this.options.diffusion?(this.diffusionFallback=!1,this.diffusionIterations=this.getConfiguredIterations(),this.resetDiffusionField()):o!==this.options.diffusionIterations&&(this.diffusionIterations=this.getConfiguredIterations()),(t.strength!==void 0||t.saturation!==void 0)&&this.applyCanvasStyles(this.usesDiffusion()?0:this.layout?.visualBlur||this.options.blur),this.invalidate(!0)}bindVideo(t){this.video!==t&&(this.unbindVideo(),this.video=t,this.hasPainted=!1,this.layoutDirty=!0,this.diffusionFallback=!1,this.diffusionIterations=this.getConfiguredIterations(),this.resetDiffusionField(),this.ensureDom(),this.bindVideoEvents(),this.invalidate(!0))}unbindVideo(){this.unbindVideoEvents(),this.stopLoop(),this.cancelBackdropSample(),this.cancelScrollRefresh(),this.cancelHostResize(),this.layoutRafId!==null&&(cancelAnimationFrame(this.layoutRafId),this.layoutRafId=null),this.video=null,this.hasPainted=!1,this.layout=null,this.hostDocumentLeft=0,this.hostDocumentTop=0,this.hostSized=!1,this.setViewportLocked(!1),this.layoutDirty=!0,this.resetDiffusionField()}setDisplayMode(t){if(this.mode=t,!!this.hostElem){if(t==="mini"){this.setSleeping(!0);return}this.setSleeping(!1),this.invalidate()}}setHidden(t){this.isHidden=t,t?(this.stopLoop(),this.setSleeping(!0)):(this.setSleeping(!1),this.invalidate(!0))}destroy(){this.unbindVideo(),this.stopLoop(),this.cancelScrollRefresh(),this.cancelHostResize(),this.layoutRafId!==null&&(cancelAnimationFrame(this.layoutRafId),this.layoutRafId=null),this.hostElem&&(this.hostElem.remove(),this.hostElem=null),this.isViewportLocked=!1,this.canvas=null,this.ctx=null,this.backdropCtx=null,this.backdropProbe=null,this.sourceCanvas=null,this.sourceCtx=null,this.resetDiffusionField(),this.hasPainted=!1,this.layoutDirty=!0}ensureDom(){if(this.hostElem&&this.canvas)return;const t=document.createElement("div");t.className="ib-ambilight-host is-pending",t.setAttribute("aria-hidden","true"),t.style.cssText="position:absolute;left:0;top:0;width:100%;height:0;pointer-events:none!important;z-index:-1;overflow:hidden;contain:layout style;";const i=document.createElement("canvas");i.width=fg,i.height=xM,i.style.cssText="position:absolute;left:0;top:0;pointer-events:none;",t.appendChild(i),document.body.insertBefore(t,document.body.firstChild),this.hostElem=t,this.canvas=i,this.ctx=i.getContext("2d",{alpha:!0}),this.applyCanvasStyles()}applyCanvasStyles(t){if(!this.canvas)return;const{blur:i,saturation:o,strength:n}=this.options,a=t??i,r=this.usesDiffusion()?"":`blur(${Math.max(10,a)}px) `;this.canvas.style.filter=`${r}saturate(${o}%) brightness(${Math.max(1,n/100)})`,this.canvas.style.opacity=`${Math.min(1,Math.max(0,n/100))}`}bindVideoEvents(){this.video&&(this.video.addEventListener("play",this.onVideoPlay),this.video.addEventListener("playing",this.onVideoPlaying),this.video.addEventListener("loadeddata",this.onVideoLoadedData),this.video.addEventListener("pause",this.onVideoPause),this.video.addEventListener("ended",this.onVideoEnded),this.video.addEventListener("seeked",this.onVideoSeeked),this.video.addEventListener("timeupdate",this.onVideoTimeUpdate),this.video.addEventListener("loadedmetadata",this.onVideoMetadataOrResize),this.video.addEventListener("resize",this.onVideoMetadataOrResize),typeof ResizeObserver<"u"&&(this.videoResizeObserver?.disconnect(),this.videoResizeObserver=new ResizeObserver(([t])=>{if(!this.layout||!t)return;const{width:i,height:o}=t.contentRect;(Math.abs(i-this.layout.videoRectWidth)>=.5||Math.abs(o-this.layout.videoRectHeight)>=.5)&&this.invalidate()}),this.videoResizeObserver.observe(this.video)))}unbindVideoEvents(){this.videoResizeObserver?.disconnect(),this.videoResizeObserver=null,this.video&&(this.video.removeEventListener("play",this.onVideoPlay),this.video.removeEventListener("playing",this.onVideoPlaying),this.video.removeEventListener("loadeddata",this.onVideoLoadedData),this.video.removeEventListener("pause",this.onVideoPause),this.video.removeEventListener("ended",this.onVideoEnded),this.video.removeEventListener("seeked",this.onVideoSeeked),this.video.removeEventListener("timeupdate",this.onVideoTimeUpdate),this.video.removeEventListener("loadedmetadata",this.onVideoMetadataOrResize),this.video.removeEventListener("resize",this.onVideoMetadataOrResize))}isVideoVisible(t){return t.width>=160&&t.height>=90&&t.bottom>-50&&t.top<window.innerHeight+50&&t.right>-50&&t.left<window.innerWidth+50}updateLayout(){if(this.layoutDirty=!1,!this.video||!this.canvas||!this.hostElem||this.isHidden)return;if(this.mode==="mini"||this.video.closest('.bpx-player-container[data-screen="mini"]')){this.setSleeping(!0);return}const t=this.video.getBoundingClientRect();if(!this.isVideoVisible(t)){this.setSleeping(!0);return}const i=window.getComputedStyle(this.video);this.videoObjectFit=i.objectFit;const o=Ege({left:t.left,top:t.top,width:t.width,height:t.height},this.video.videoWidth,this.video.videoHeight,i.objectFit);this.hostElem.style.clipPath&&(this.hostElem.style.clipPath="");const n=this.isViewportLocked,a=this.isVideoViewportAnchored();this.setViewportLocked(a);const r=n!==this.isViewportLocked,l=this.usesDiffusion()?0:this.options.blur,c=this.getEffectiveSpread(),d=Tge(o,{width:window.innerWidth,height:window.innerHeight},c,l,this.mode),u=this.usesDiffusion()?0:d.blur,m=[Math.round(t.width*10),Math.round(t.height*10),this.video.videoWidth,this.video.videoHeight,i.objectFit,this.mode,this.options.diffusion,this.options.diffusionQuality,c,l,window.innerWidth,window.innerHeight,this.usesDiffusion()?1:0].join(":");if(this.layout?.signature===m){!this.isViewportLocked&&!r&&!this.hostSized&&this.resizeHostToDocument(),this.applyCanvasPosition(t,!0),this.setSleeping(!1);return}!this.isViewportLocked&&!r&&(this.hostSized?this.scheduleHostResizeToDocument():this.resizeHostToDocument());const f=o.left+window.scrollX,b=o.top+window.scrollY;this.layout={signature:m,contentWidth:o.width,contentHeight:o.height,contentOffsetX:o.left-t.left,contentOffsetY:o.top-t.top,marginX:d.marginX,marginY:d.marginY,glowWidth:d.width,glowHeight:d.height,visualBlur:u,videoRectWidth:t.width,videoRectHeight:t.height,videoWidth:this.video.videoWidth,videoHeight:this.video.videoHeight,documentContentLeft:f,documentContentTop:b,viewportContentLeft:o.left,viewportContentTop:o.top},this.canvas.style.width=`${d.width}px`,this.canvas.style.height=`${d.height}px`,this.applyCanvasStyles(u),this.updateDiffusionLayout(),this.applyCanvasPosition(t,!0),this.needsForceDraw=!0,this.setSleeping(!1)}resizeHostToDocument(){const t=this.hostElem;if(!t)return;t.style.height="0px";const i=Math.max(document.documentElement.scrollHeight,window.innerHeight),o=t.getBoundingClientRect();this.hostDocumentLeft=o.left+window.scrollX,this.hostDocumentTop=o.top+window.scrollY,t.style.width="100%",t.style.height=`${i}px`,this.hostSized=!0}isVideoViewportAnchored(){let t=this.video;for(;t&&t!==document.body&&t!==document.documentElement;){const i=window.getComputedStyle(t);if(i.position==="fixed")return!0;if(i.position==="sticky"){const o=t.getBoundingClientRect(),n=Number.parseFloat(i.top);if(Number.isFinite(n)&&window.scrollY>0&&Math.abs(o.top-n)<=1.5)return!0;const a=Number.parseFloat(i.bottom);if(Number.isFinite(a)&&Math.abs(window.innerHeight-o.bottom-a)<=1.5)return!0}t=t.parentElement}return!1}setViewportLocked(t){const i=this.hostElem;!i||this.isViewportLocked===t||(this.isViewportLocked=t,i.classList.toggle("is-viewport-locked",t),t?(this.cancelHostResize(),i.style.position="fixed",i.style.width="100%",i.style.height="100%",this.hostSized=!1):(this.cancelHostResize(),i.style.position="absolute",this.resizeHostToDocument()))}applyCanvasPosition(t,i){const o=this.layout,n=this.canvas;if(!o||!n)return;const a=t.left+o.contentOffsetX,r=t.top+o.contentOffsetY,l=a+window.scrollX,c=r+window.scrollY;if(this.isViewportLocked){if(!i&&Math.abs(o.viewportContentLeft-a)<.5&&Math.abs(o.viewportContentTop-r)<.5)return;n.style.left=`${a-o.marginX}px`,n.style.top=`${r-o.marginY}px`,o.viewportContentLeft=a,o.viewportContentTop=r,o.documentContentLeft=l,o.documentContentTop=c;return}if(!i&&Math.abs(o.documentContentLeft-l)<.5&&Math.abs(o.documentContentTop-c)<.5)return;const d=l-o.marginX-this.hostDocumentLeft,u=c-o.marginY-this.hostDocumentTop;n.style.left=`${d}px`,n.style.top=`${u}px`,o.documentContentLeft=l,o.documentContentTop=c,o.viewportContentLeft=a,o.viewportContentTop=r}syncCanvasPosition(t,i=!1){this.applyCanvasPosition(t,i)}drawSingleFrame(t=!1,i){if(!this.video||!this.ctx||this.video.readyState<2||!this.video.videoWidth)return;const o=i??performance.now(),n=this.lastDrawTime?Math.min(500,o-this.lastDrawTime):1e3,a=!this.hasPainted,r=a||t?1:Age(n,this.options.smoothing);if(this.usesDiffusion())try{this.drawDiffusionFrame(t,r,a)&&(this.hasPainted=!0,this.hostElem?.classList.remove("is-pending"),this.lastDrawTime=o,this.sampleBackdrop(o,a));return}catch{this.enableDiffusionFallback()}try{const l=this.video.videoWidth||16,c=this.video.videoHeight||9,d=Math.max(32,Math.min(256,Math.round(fg*c/l)));let u=t;(!this.canvas||this.canvas.width!==fg)&&this.canvas&&(this.canvas.width=fg,this.canvas.height=xM,this.hasPainted=!1,u=!0),this.canvas&&this.canvas.height!==d&&(this.canvas.height=d,this.hasPainted=!1,u=!0),this.hasPainted||(u=!0),this.ctx.globalAlpha=u?1:r,this.ctx.drawImage(this.video,0,0,fg,d),this.hasPainted=!0,this.hostElem?.classList.remove("is-pending"),this.lastDrawTime=o,this.sampleBackdrop(o,a)}catch{}}usesDiffusion(){return this.options.diffusion!=="gaussian"&&!this.diffusionFallback}getEffectiveSpread(){return this.usesDiffusion()?Lge:this.options.spread}getConfiguredIterations(){return Math.max(4,Math.min(32,Math.round(this.options.diffusionIterations)))}resetDiffusionField(){this.diffusionField=null,this.diffusionLayout=null,this.diffusionKey="",this.diffusionNeedsReset=!0}enableDiffusionFallback(){this.diffusionFallback=!0,this.resetDiffusionField(),this.applyCanvasStyles(this.options.blur),this.invalidate(!0)}updateDiffusionLayout(){if(!this.usesDiffusion()||!this.layout){this.diffusionLayout=null;return}const t=this.createDiffusionLayout(this.layout);this.diffusionLayout=t,t&&t.key!==this.diffusionKey&&(this.needsForceDraw=!0)}createDiffusionLayout(t){const i=t.glowWidth,o=t.glowHeight;if(i<=0||o<=0||t.contentWidth<=0||t.contentHeight<=0)return null;const n=EM[this.options.diffusionQuality]??EM.medium,a=Math.min(n.width/i,n.height/o),r=Math.max(TM,Math.min(n.width,Math.round(i*a))),l=Math.max(TM,Math.min(n.height,Math.round(o*a))),c=_=>Math.max(0,Math.min(r,_)),d=_=>Math.max(0,Math.min(l,_)),u=c(t.marginX/i*r),m=d(t.marginY/o*l),f=c((t.marginX+t.contentWidth)/i*r),b=d((t.marginY+t.contentHeight)/o*l);if(f-u<2||b-m<2)return null;const w=i/r,k=o/l;return{key:`${r}x${l}:${Math.round(u*16)}:${Math.round(m*16)}:${Math.round(f*16)}:${Math.round(b*16)}:${Math.round(w*10)}:${Math.round(k*10)}`,geometry:{width:r,height:l,innerLeft:u,innerTop:m,innerRight:f,innerBottom:b,cellWidth:w,cellHeight:k}}}getDiffusionDecayLength(t){const i=Math.max(0,Math.min(100,this.options.diffusionDecay));if(i<=0)return 0;const o=t.innerLeft*t.cellWidth,n=t.innerTop*t.cellHeight,a=(t.width-t.innerRight)*t.cellWidth,r=(t.height-t.innerBottom)*t.cellHeight,l=Math.max(1,Math.min(o,n,a,r)),c=Math.min(t.cellWidth,t.cellHeight)*4,d=Math.max(12,c,l*.5),u=i/100;return d/(.25+.75*u)}prepareDiffusionSource(t){const i=this.video;if(!i||!i.videoWidth||!i.videoHeight)return null;const o=t.innerRight-t.innerLeft,n=t.innerBottom-t.innerTop;if(o<=0||n<=0)return null;this.sourceCanvas||(this.sourceCanvas=document.createElement("canvas"),this.sourceCtx=this.sourceCanvas.getContext("2d",{alpha:!1,willReadFrequently:!0}));const a=this.sourceCanvas;a.width!==t.width&&(a.width=t.width),a.height!==t.height&&(a.height=t.height);const r=this.sourceCtx;if(!r)return null;r.fillStyle="#000",r.fillRect(0,0,t.width,t.height);let l=0,c=0,d=i.videoWidth,u=i.videoHeight;if(this.videoObjectFit==="cover"){const m=Math.max(o/i.videoWidth,n/i.videoHeight),f=o/m,b=n/m;l=(i.videoWidth-f)/2,c=(i.videoHeight-b)/2,d=f,u=b}return r.imageSmoothingEnabled=!0,r.imageSmoothingQuality="low",r.drawImage(i,l,c,d,u,t.innerLeft,t.innerTop,o,n),r.getImageData(0,0,t.width,t.height)}drawDiffusionFrame(t,i,o=!1){const n=this.diffusionLayout,a=this.canvas,r=this.ctx,l=this.options.diffusion;if(!n||!a||!r||l==="gaussian")return!1;const c=this.prepareDiffusionSource(n.geometry);if(!c)return!1;let d=this.diffusionField;if(!d||this.diffusionKey!==n.key){if(d=new xge(n.geometry),!d.hasFixedPixels)return!1;this.diffusionField=d,this.diffusionKey=n.key,this.diffusionNeedsReset=!0}this.diffusionNeedsReset&&(d.reset(c.data),this.diffusionNeedsReset=!1);const u=this.getConfiguredIterations(),m=o?Math.max($ge,u):this.diffusionIterations,f=performance.now(),b=d.render(c.data,this.getDiffusionDecayLength(n.geometry),i,t,m,this.options.diffusionFeather),w=performance.now()-f;return w>8&&this.diffusionIterations>AM?this.diffusionIterations=Math.max(AM,this.diffusionIterations-2):w<4&&this.diffusionIterations<u&&this.diffusionIterations++,a.width!==d.width&&(a.width=d.width),a.height!==d.height&&(a.height=d.height),r.putImageData(b,0,0),!0}cancelBackdropSample(){this.backdropSampleTimer&&(clearTimeout(this.backdropSampleTimer),this.backdropSampleTimer=null)}sampleBackdrop(t,i){if(!this.backdropProbe||!this.canvas||!this.layout||!this.hasPainted||!this.isAllowed()||this.mode==="mini")return;const o=Mge-(t-this.lastBackdropSampleTime);if(!i&&o>0){this.backdropSampleTimer??=setTimeout(()=>{this.backdropSampleTimer=null,this.sampleBackdrop(performance.now(),!1)},o);return}this.cancelBackdropSample(),this.lastBackdropSampleTime=t;const n=this.canvas.getBoundingClientRect();if(n.width<=0||n.height<=0)return;const a=this.backdropProbe.getAnchors();let r;if(this.usesDiffusion()){const l=this.diffusionField;if(!l?.hasSolution)return;r=this.sampleDiffusionBackdrop(l,n,a)}else r=this.sampleGaussianBackdrop(n,a);r?.length&&this.backdropProbe.onSample(r)}getStrengthFactors(){const{strength:t}=this.options;return{brightness:Math.max(1,t/100),opacity:Math.min(1,Math.max(0,t/100))}}sampleDiffusionBackdrop(t,i,o){const{brightness:n,opacity:a}=this.getStrengthFactors();return o.map(({region:r,x:l,y:c})=>{const d=(l-i.left)/i.width,u=(c-i.top)/i.height;if(d<0||d>1||u<0||u>1)return{region:r,glow:0,alpha:0};const{luma:m,alpha:f}=t.sample(d,u);return{region:r,glow:Math.min(1,n*m),alpha:a*f}})}sampleGaussianBackdrop(t,i){if(!this.canvas||!this.layout)return null;if(!this.backdropCtx){const c=document.createElement("canvas");if(c.width=Wl,c.height=Hc,this.backdropCtx=c.getContext("2d",{alpha:!0,willReadFrequently:!0}),!this.backdropCtx)return null}this.backdropCtx.clearRect(0,0,Wl,Hc),this.backdropCtx.drawImage(this.canvas,0,0,Wl,Hc);const{data:o}=this.backdropCtx.getImageData(0,0,Wl,Hc),{brightness:n,opacity:a}=this.getStrengthFactors();for(let c=0;c<this.backdropLuma.length;c++){const d=c*4,u=o[d+3]/255;this.backdropAlpha[c]=u,this.backdropLuma[c]=u>0?Math.min(1,n*(.2126*o[d]+.7152*o[d+1]+.0722*o[d+2])/255):0}const r={left:t.left,top:t.top,width:t.width,height:t.height,blur:this.layout.visualBlur||this.options.blur},l=[];for(const{region:c,x:d,y:u}of i){const m=r.blur>0?CM(d,r.left,r.left+r.width,r.blur)*CM(u,r.top,r.top+r.height,r.blur):d>=r.left&&d<=r.left+r.width&&u>=r.top&&u<=r.top+r.height?1:0,f=Math.round(Math.min(1,Math.max(0,(d-r.left)/r.width))*(Wl-1)),b=Math.round(Math.min(1,Math.max(0,(u-r.top)/r.height))*(Hc-1));let w=0,k=0,x=0;for(let y=-1;y<=1;y++)for(let v=-1;v<=1;v++){const S=f+v,C=b+y;if(S<0||C<0||S>=Wl||C>=Hc)continue;const P=C*Wl+S,T=this.backdropAlpha[P];k+=T,w+=this.backdropLuma[P]*T,x++}const _=x>0?k/x:0;l.push({region:c,glow:k>0?w/k:0,alpha:a*m*_})}return l}startLoop(){if(this.rafId!==null)return;const t=i=>{if(this.rafId=null,!this.isAllowed()||!this.video||this.video.paused||(this.layoutDirty&&this.updateLayout(),!this.isAllowed()||!this.video||this.video.paused||this.layoutDirty))return;const o=this.needsForceDraw||!this.hasPainted,n=1e3/Math.max(8,this.options.fps);(o||i-this.lastDrawTime>=n)&&(this.drawSingleFrame(o,i),this.lastDrawTime=i,this.needsForceDraw=!1),this.rafId=requestAnimationFrame(t)};this.rafId=requestAnimationFrame(t)}stopLoop(){this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null)}}const Ige={light:[17.6,6,3.6,2],dark:[13.9,9,5.3,2.8]},Bge=[7,7,5.5,4],Oge=[1,.92,.85,.78],Dge=2,LM={light:.95,dark:.135};function Fge(e){return e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055}function Vge(e){const t=/^oklab\(([\d.]+)/.exec(e);if(t)return Fge(Number(t[1])**3);const i=/^(?:rgba?\(|color\(srgb )([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(e);if(!i||i[4]==="0")return null;const o=e.startsWith("color(")?1:255,[n,a,r]=i.slice(1,4).map(Number);return(.2126*n+.7152*a+.0722*r)/o}function Nge(e){return e<=.04045?e/12.92:((e+.055)/1.055)**2.4}function $M(e,t,i){const o=i[t],n=e.map(({glow:c,alpha:d})=>Nge(d*c+(1-d)*o)),a=n.reduce((c,d)=>c+d,0)/n.length,r=t==="light"?Math.min(...n):Math.max(...n),l=c=>Math.round(Math.min(1,Math.max(0,c))*100)/100;return{typical:l((a+r)/2),worst:l(r)}}function Uge(e,t){return e==="light"?(t+.05)/.05:1.05/(t+.05)}function zge(e){const t=e<=.0031308?e*12.92:1.055*e**.4166666666666667-.055;return Math.round(Math.min(1,Math.max(0,t))*255)}function Hge(e){const t=zge(Math.min(1,Math.max(0,e)));return`rgb(${t} ${t} ${t})`}function MM(e,t){return Ige[e].map((i,o)=>{const n=o<Dge?t.typical:t.worst,a=Math.min(Math.max(i,Bge[o]),Uge(e,n)*Oge[o]),r=e==="light"?(n+.05)/a-.05:a*(n+.05)-.05;return Hge(r)})}let RM=!1,en=null,du=null,bg=null,O_=[],gg=null,uu=null,ql=null,jl=null;const Wge=350;let hg=null,vg=null;function e5(){return document.documentElement.classList.contains("animePlaybackAndMoviePage")||/\/bangumi\/play\//.test(location.pathname)}function qge(e,t){const i=Math.max(e.top,0),o=Math.min(e.bottom,window.innerHeight);if(o<=i)return[];if(!t||t.right<=e.left||t.left>=e.right||t.bottom<=i||t.top>=o)return[[i,o]];const n=[];return t.top>i&&n.push([i,t.top]),t.bottom<o&&n.push([t.bottom,o]),n}const _g=[{name:"top",selector:".video-info-container, #viewbox_report",points:e=>[.25,.75].flatMap(t=>[[e.left+e.width*t,e.top+e.height*.35],[e.left+e.width*t,e.bottom-14]])},{name:"side",selector:".right-container, .playlist-container--right",bangumiSelector:".plp-r",points:(e,t)=>qge(e,t).flatMap(([i,o])=>{const n=Math.min(60,(o-i)/4),a=i+n,r=o-n,l=r-a<1?[a]:[a,(a+r)/2,r];return[e.left+24,e.left+e.width*.5].flatMap(c=>l.map(d=>[c,d]))})},{name:"bottom",selector:".bpx-player-sending-area, .bilib-player-video-sendbar, #arc_toolbar_report, .video-toolbar-container, #playlistToolbar",bangumiSelector:'.bpx-player-sending-area, [class*="NanoPlayer_nonoPlayerSendingBar"], .bilib-player-video-sendbar, .plp-l .toolbar, [class*="toolbar_toolbar"], .main-container .tool-bar',points:e=>[.15,.5,.85].map(t=>[e.left+e.width*t,e.top+e.height/2])}];function jge(e,t,i){return e!==null&&t>e.left&&t<e.right&&i>e.top&&i<e.bottom}let fp=new Map,D_=0,t5=!1;const i5=.06,F_=5e3,Kge=.03,Gge=60,Yge=3e3,Zge=".video-pod__list, .video-sections-content-list, .cur-list .list-box";function Xge(e){for(const t of e){const i=t.querySelector(Zge);if(i&&(i.childElementCount>=Gge||i.scrollHeight>=Yge))return!0}return!1}function Qge(e){if(!(e-D_>=F_||fp.size!==_g.length||_g.some(n=>{const a=fp.get(n.name);return!a||a.length===0||a.some(r=>!r.isConnected)})))return;D_=e;const i=e5(),o=new Map;for(const n of _g){const a=i&&n.bangumiSelector?n.bangumiSelector:n.selector;o.set(n.name,Array.from(document.querySelectorAll(a)))}fp=o,t5=Xge(o.get("side")??[])}function Jge(){const e=[],t=du?.getBoundingClientRect()??null;Qge(performance.now());for(const i of _g){const o=fp.get(i.name)??[];for(const n of o){const a=n.getBoundingClientRect();if(!(!a.width||!a.height))for(const[r,l]of i.points(a,t))r>=0&&l>=0&&r<=window.innerWidth&&l<=window.innerHeight&&!jge(t,r,l)&&e.push({region:i.name,x:r,y:l})}}return e}let V_={...LM},o5=0,yg=null;function n5(){return document.documentElement.classList.contains("dark")||document.documentElement.classList.contains("bili_dark")?"dark":"light"}let Wc=null,IM=0,qc=null;const a5=new Map,N_=new Map,U_=new Map,z_=new Set;function BM(e,t){t.forEach((i,o)=>e.style.setProperty(`--ib-ambilight-text-${o+1}`,i))}function OM(e){for(let t=1;t<=4;t++)e.style.removeProperty(`--ib-ambilight-text-${t}`)}function ehe(e,t,i){if(Wc?.tone===e&&Math.abs(t.typical-Wc.backdrop.typical)<i5&&Math.abs(t.worst-Wc.backdrop.worst)<i5)return;const o=F_-(performance.now()-IM);if(!i&&o>0){qc??=setTimeout(()=>{qc=null,r5()},o);return}qc&&(clearTimeout(qc),qc=null),Wc={tone:e,backdrop:t},IM=performance.now();const n=document.documentElement;BM(n,MM(e,t)),n.setAttribute("data-ib-ambilight-ink","")}function the(e,t,i,o){const n=performance.now();for(const a of _g){const r=fp.get(a.name)??[];if(r.length===0)continue;const l=t.filter(y=>y.region===a.name),c=l.length?$M(l,e,V_):i,d=N_.get(a.name),u=a.name==="side"&&t5,m=u?i5:Kge,f=u?F_:0,b=U_.get(a.name)??0,w=d?.tone===e&&Math.abs(c.typical-d.backdrop.typical)<m&&Math.abs(c.worst-d.backdrop.worst)<m,k=!o&&f>0&&d?.tone===e&&n-b<f;let x=a5.get(a.name),_=!1;if(!x||o||!w&&!k){const y=MM(e,c);_=!x||y.some((v,S)=>v!==x[S]),_?(x=y,a5.set(a.name,x),N_.set(a.name,{tone:e,backdrop:c}),U_.set(a.name,n)):(!d||d.tone!==e)&&(N_.set(a.name,{tone:e,backdrop:c}),U_.set(a.name,n))}if(x)for(const y of r)!_&&z_.has(y)||(BM(y,x),z_.add(y))}}function r5(e=!1){if(!yg)return;const t=n5(),i=$M(yg,t,V_);ehe(t,i,e),Wc&&the(t,yg,i,e)}function ihe(){qc&&(clearTimeout(qc),qc=null);const e=document.documentElement;e.removeAttribute("data-ib-ambilight-ink"),OM(e);for(const t of z_)OM(t);z_.clear(),a5.clear(),N_.clear(),U_.clear(),fp=new Map,D_=0,t5=!1,Wc=null,yg=null}function DM(){o5=performance.now();const e=Vge(getComputedStyle(document.body).backgroundColor);e!==null&&(V_[n5()]=e)}function ohe(e){yg=e,performance.now()-o5>=F_&&DM(),r5()}function nhe(){!Wc||Wc.tone===n5()||(DM(),r5(!0))}function ahe(){V_={...LM},o5=0,ihe()}function rhe(){return wl()||po()}function s5(){return p.value.ambilightEnabled&&rhe()&&!document.documentElement.classList.contains(Rd)}function she(){const e=zi();return e&&e.isConnected?e:null}let bp=null;function FM(){return document.querySelector(".bpx-player-container")||document.getElementById("playerWrap")||document.getElementById("bilib-player-wrap")}function lhe(){const e=new Set,t=FM();if(t&&e.add(t),e5()){const i=document.querySelector(".home-container");i&&e.add(i);const n=document.getElementById("bilib-player-wrap")?.querySelector('[class*="video_playerInner"]');n&&e.add(n)}return Array.from(e)}function H_(){if(document.fullscreenElement||document.webkitFullscreenElement||document.documentElement.classList.contains("fullscreen-fix")||gn())return null;const e=e5();if(e&&(document.getElementById("player_module")?.classList.contains("player-fullscreen-fix")||document.getElementById("bilib-player-wrap")?.querySelector('[class*="video_playerFullScreen"]')))return null;const t=FM();if(t){const i=t.getAttribute("data-screen");if(i==="full"||i==="web"||t.classList.contains("web-fullscreen")||t.classList.contains("fullscreen"))return null;if(i==="mini")return"mini";if(i==="wide")return"theater"}return e&&document.querySelector(".home-container.wide")?"theater":"normal"}function VM(){return{enabled:p.value.ambilightEnabled,strength:p.value.ambilightStrength,spread:p.value.ambilightSpread,smoothing:p.value.ambilightSmoothing,blur:p.value.ambilightBlur,saturation:p.value.ambilightSaturation,fps:p.value.ambilightFps,diffusion:p.value.ambilightDiffusion,diffusionQuality:p.value.ambilightDiffusionQuality,diffusionDecay:p.value.ambilightDiffusionDecay,diffusionIterations:p.value.ambilightDiffusionIterations,diffusionFeather:p.value.ambilightDiffusionFeather}}function che(){if(!en)return;const e=H_();if(!e){mu();return}bp=e,en.setDisplayMode(e),en.invalidate()}function W_(){ql!==null&&(clearTimeout(ql),ql=null),jl!==null&&(cancelAnimationFrame(jl),jl=null)}function l5(){if(!s5()){W_(),en&&mu();return}const e=H_();if(!e){if(jl!==null&&(cancelAnimationFrame(jl),jl=null),en){if(gn()){mu();return}en.setSleeping(!0),ql===null&&(ql=setTimeout(()=>{ql=null,(!s5()||!H_())&&mu()},Wge))}return}if(ql!==null&&(clearTimeout(ql),ql=null,en)){bp=e,en.setDisplayMode(e),en.invalidate();return}if(!en){jl===null&&(jl=requestAnimationFrame(()=>{jl=null,c5()}));return}e!==bp&&(bp=e,en.setDisplayMode(e),en.invalidate())}function dhe(){const e=lhe();if(e.length&&!(e.length===O_.length&&e.every((t,i)=>t===O_[i]))){bg?.disconnect(),O_=e,bg=new MutationObserver(l5);for(const t of e)bg.observe(t,{attributes:!0,attributeFilter:["data-screen","class"]})}}function NM(){bg?.disconnect(),bg=null,O_=[]}function UM(){uu&&clearTimeout(uu),uu=setTimeout(()=>{uu=null,c5()},250)}function uhe(){if(hg)return;hg=new AbortController;const{signal:e}=hg;for(const i of["pushstate","replacestate","popstate","hashchange"])window.addEventListener(i,UM,{signal:e});const t=i=>{i.type==="play"&&en&&du&&du.isConnected&&i.target===du||UM()};for(const i of["loadedmetadata","play"])document.addEventListener(i,t,{capture:!0,signal:e});document.addEventListener("fullscreenchange",l5,{signal:e}),gg=new MutationObserver(()=>{l5(),nhe()}),gg.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),document.body&&gg.observe(document.body,{attributes:!0,attributeFilter:["class"]})}function mhe(){W_(),hg?.abort(),hg=null,gg?.disconnect(),gg=null,NM(),uu&&(clearTimeout(uu),uu=null)}function phe(){if(vg)return;vg=new AbortController;const{signal:e}=vg;document.addEventListener("visibilitychange",()=>{en?.setHidden(document.hidden)},{signal:e}),window.addEventListener("resize",che,{passive:!0,signal:e}),window.addEventListener("scroll",()=>en?.handleScroll(),{passive:!0,signal:e})}function mu(){W_(),vg?.abort(),vg=null,en&&(en.destroy(),en=null,du=null),bp=null,document.documentElement.removeAttribute("data-ib-ambilight"),ahe()}function c5(){if(W_(),!s5()){NM(),mu();return}D_=0,dhe();const e=H_();if(!e){mu();return}const t=she();if(!t){document.documentElement.removeAttribute("data-ib-ambilight");return}document.documentElement.setAttribute("data-ib-ambilight",""),en?en.updateOptions(VM()):(en=new Rge(VM(),{getAnchors:Jge,onSample:ohe}),phe(),document.hidden&&en.setHidden(!0)),du!==t&&(du=t,en.bindVideo(t)),bp=e,en.setDisplayMode(e),en.invalidate(!0)}function fhe(){RM||(RM=!0,Un.then(()=>{Ee(()=>p.value.ambilightEnabled,e=>{e?uhe():(mhe(),mu())},{immediate:!0}),Ee(()=>[p.value.ambilightEnabled,p.value.ambilightStrength,p.value.ambilightSpread,p.value.ambilightSmoothing,p.value.ambilightBlur,p.value.ambilightSaturation,p.value.ambilightFps,p.value.ambilightDiffusion,p.value.ambilightDiffusionQuality,p.value.ambilightDiffusionDecay,p.value.ambilightDiffusionIterations,p.value.ambilightDiffusionFeather],()=>{p.value.ambilightEnabled&&c5()},{immediate:!0})}))}const bhe=[".ib-widescreen-control",".ib-video-screenshot-control",".ib-local-loudness-control"],zM="ib-player-control-collapsed",HM=".bpx-player-control-bottom-right",WM=1,ghe=250;let q_=null,j_=null,d5=null,pu=null;function hhe(e){const t=getComputedStyle(e);return e.getBoundingClientRect().right-Number.parseFloat(t.paddingRight)-Number.parseFloat(t.borderRightWidth)}function vhe(e){return bhe.map(t=>e.querySelector(t)).filter(t=>!!t)}function u5(){j_?.disconnect(),j_=null,q_=null,pu!==null&&(clearTimeout(pu),pu=null)}function _he(){d5=null;const e=q_,t=e?.querySelector(`:scope > ${HM}`);if(!e?.isConnected||!t){u5();return}const i=vhe(t);if(!i.length){u5();return}if(!e.clientWidth)return;const o=hhe(e),n=t.style.flexShrink;t.style.flexShrink="0";try{for(const a of i)a.classList.remove(zM);if(t.getBoundingClientRect().right<=o+WM)return;for(let a=i.length-1;a>=0;a--)if(i[a].classList.add(zM),t.getBoundingClientRect().right<=o+WM)return}finally{t.style.flexShrink=n}}function qM(){d5===null&&(d5=requestAnimationFrame(_he))}function yhe(){pu!==null&&clearTimeout(pu),pu=setTimeout(()=>{pu=null,qM()},ghe)}function whe(e){if(q_===e&&j_)return;u5(),q_=e;const t=new ResizeObserver(yhe);j_=t,t.observe(e),Array.from(e.children).forEach(i=>t.observe(i))}function wg(e){const t=e.closest(HM)?.parentElement;t&&(whe(t),qM())}const jM=".bpx-player-control-bottom-right",khe="#bilib-player-wrap, #playerWrap, #bilib-player, #bilibiliPlayer, .bpx-player-container, .bilib-player",She=".bpx-player-ctrl-web, .bilib-player-video-web-fullscreen",m5="ib-widescreen-control",KM="ib-player-tooltip",GM=15e3,Phe=500,Che=3e4;let xhe=0;function Ehe(){const e=`ib-widescreen-icon-mask-${++xhe}`;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" style="width: 100%; height: 100%;">
  <mask id="${e}" maskUnits="userSpaceOnUse" x="0" y="0" width="88" height="88">
    <rect x="8" y="16" width="72" height="56" rx="8" fill="#fff"/>
    <rect class="ib-widescreen-icon-sidebar" x="56" y="24" width="16" height="40" rx="2" fill="#000"/>
    <path class="ib-widescreen-icon-head-left" d="M16 44l10-10v20Z" fill="#000"/>
    <rect class="ib-widescreen-icon-shaft" x="24" y="41" width="18" height="6" fill="#000"/>
    <path class="ib-widescreen-icon-head-right" d="M50 44l-10-10v20Z" fill="#000"/>
  </mask>
  <rect x="8" y="16" width="72" height="56" rx="8" fill="#fff" mask="url(#${e})"/>
</svg>`}let Ir=null,p5=null,f5=null,gp=null,b5=null,hp=null,kg=0,K_=null,G_=!1,js=!1,YM=!1;function ZM(e){return String(ko.global.t(e,p.value.language))}function XM(e=gn()){return ZM(e?"settings.video_player_mode.exit_ib_widescreen":"settings.video_player_mode.ib_widescreen")}function The(){return document.querySelector(jM)}function QM(e){return e?.closest("#bilib-player-wrap, #playerWrap, #bilib-player, #bilibiliPlayer")??e?.closest(".bpx-player-container, .bilib-player")??document.querySelector(khe)}function Ahe(){return!!(document.fullscreenElement||document.webkitFullscreenElement)}function Lhe(){return Array.from(document.querySelectorAll(She)).some(e=>e.classList.contains("bpx-state-entered"))}function $he(){return Ahe()||Lhe()}function Sg(){return p.value.showIbWidescreenButton&&po()}function fu(e=Ir){if(!e)return;const t=gn(),i=XM(t);if(e.getAttribute("aria-label")===i&&e.getAttribute("aria-busy")===String(js)&&e.classList.contains("bpx-state-entered")===t)return;e.setAttribute("aria-label",i);const o=e.querySelector(`.${KM}`);o&&(o.textContent=i),e.setAttribute("aria-disabled",String(js)),e.setAttribute("aria-busy",String(js)),e.setAttribute("tabindex",js?"-1":"0"),e.classList.toggle("is-disabled",js),e.classList.toggle("bpx-state-entered",t)}function JM(){K_&&(clearTimeout(K_),K_=null)}function Y_(){JM(),js=!1,fu()}function Mhe(){const e=XM(),t=document.createElement("div");t.className=`bpx-player-ctrl-btn ${m5}`,t.setAttribute("role","button"),t.setAttribute("aria-label",e),t.setAttribute("tabindex","0");const i=document.createElement("span");i.className=KM,i.setAttribute("role","tooltip"),i.textContent=e;const o=document.createElement("div");o.className="bpx-player-ctrl-btn-icon ib-widescreen-icon";const n=document.createElement("span");return n.className="bpx-common-svg-icon",n.innerHTML=Ehe(),o.appendChild(n),t.append(o,i),t.addEventListener("mousedown",a=>{a.preventDefault()}),t.addEventListener("click",a=>{a.preventDefault(),eR(t)}),t.addEventListener("keydown",a=>{a.key!=="Enter"&&a.key!==" "||(a.preventDefault(),a.stopPropagation(),!a.repeat&&eR(t))}),t}async function eR(e){if(!(js||!Sg())){if(gn()){yn({userInitiated:!0}),fu(e);return}if(!$he()){js=!0,fu(e),dle(ZM("settings.video_player_mode.switching_to_ib_widescreen")),JM(),K_=setTimeout(()=>{gn()||Y_()},Che);try{ak(p.value.ibWidescreenSidebarPosition||"right",!1)}catch(t){console.error("[Ibili] 切换宽屏失败",t),Y_()}}}}function Pg(){hp&&(clearTimeout(hp),hp=null),kg=0}function g5(){gp?.disconnect(),gp=null,p5=null,f5=null}function Rhe(){Ir?.remove(),Ir=null,document.querySelectorAll(`.${m5}`).forEach(e=>e.remove())}function h5(e=!0){Pg(),g5(),G_=!1,e&&Rhe(),js&&Y_()}function v5(){G_||(G_=!0,queueMicrotask(()=>{G_=!1,Ihe()}))}function Cg(){Pg(),kg=Date.now()+GM,v5()}function tR(){hp||!Sg()||(kg||(kg=Date.now()+GM),!(Date.now()>=kg)&&(hp=setTimeout(()=>{hp=null,v5()},Phe)))}function iR(e,t){if(p5===e&&f5===t&&gp)return;g5(),p5=e,f5=t;const i=()=>{if(!Sg()){h5();return}if(!e.isConnected){g5(),Cg();return}Ir?.isConnected||Cg()};gp=new MutationObserver(i);let o=t;for(;o&&(gp.observe(o,{childList:!0}),o!==e);)o=o.parentElement;const n=e.parentElement;n&&n!==o&&gp.observe(n,{childList:!0})}function Ihe(){if(!Sg()){h5();return}if(Ir?.isConnected){fu();const r=Ir.closest(jM),l=QM(r);r&&iR(l??r.parentElement??r,r),Pg();return}Ir=null;const e=The(),t=QM(e);if(!e){tR();return}iR(t??e.parentElement??e,e);const i=e.querySelector(`.${m5}`);if(i){Ir=i,fu(),wg(i),Pg();return}const o=e.querySelector(".bpx-player-ctrl-wide"),n=e.querySelector(".bpx-player-ctrl-volume"),a=o??n;if(!a?.querySelector(".bpx-player-ctrl-btn-icon")){tR();return}Ir=Mhe(),a.insertAdjacentElement("afterend",Ir),fu(),wg(Ir),Pg()}function Bhe(){b5||!document.body||(b5=new MutationObserver(()=>{js&&(gn()||!e_())&&Y_(),Ir?fu():Sg()&&v5()}),b5.observe(document.body,{attributes:!0,attributeFilter:["class"],childList:!0}))}function Ohe(){if(YM)return;YM=!0,Y4(),Bhe(),Ee([()=>p.value.showIbWidescreenButton,()=>p.value.language],([t])=>{t?Cg():h5()},{immediate:!0});const e=()=>Cg();window.addEventListener("pushstate",e),window.addEventListener("replacestate",e),window.addEventListener("popstate",e),window.addEventListener("hashchange",e),window.addEventListener("pageshow",e),document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&p.value.showIbWidescreenButton&&Cg()})}let oR=!1;function Dhe(){oR||(oR=!0,Ee(_b,()=>{J3()}),window.addEventListener("message",e=>{if(e.source!==window||!e.data||typeof e.data!="object"||Array.isArray(e.data))return;const{type:t}=e.data;if(t===vU){J3();return}if(t!==gU)return;const i=e.data,o=typeof i.requestId=="string"?i.requestId:"";if(!o)return;const n=c=>{try{window.postMessage({type:hU,requestId:o,...c},window.location.origin)}catch{}};if(!p.value.enableCommentEnhancements||!p.value.enableCommentAiFilter){n({ok:!0,results:[]});return}const a=Array.isArray(i.comments)?i.comments:[],r=[];for(const c of a){if(!c||typeof c!="object")continue;const d=c;typeof d.id!="string"||!d.id.trim()||typeof d.text!="string"||r.push({id:d.id.trim(),author:typeof d.author=="string"?d.author:void 0,text:d.text,isReply:d.isReply===!0,likeCount:typeof d.likeCount=="number"?d.likeCount:void 0,hasPictures:d.hasPictures===!0})}const l=typeof i.context?.title=="string"?i.context.title:document.title;e4(r,{context:{title:l,source:"native"},bypassCache:i.bypassCache===!0,onChunkResult:c=>{n({partial:!0,ok:!0,results:c})}}).then(c=>{n({partial:!1,ok:c.ok,results:c.results,error:c.error})}).catch(c=>{n({partial:!1,ok:!1,results:[],error:c instanceof Error?c.message:String(c)})})}))}const vp=[{tid:1,name:"动画",children:[{tid:24,name:"MAD·AMV"},{tid:25,name:"MMD·3D"},{tid:47,name:"同人·手书"},{tid:257,name:"配音"},{tid:210,name:"手办·模玩"},{tid:86,name:"特摄"},{tid:253,name:"动漫杂谈"},{tid:27,name:"综合"}]},{tid:13,name:"番剧",children:[{tid:51,name:"资讯"},{tid:152,name:"官方延伸"},{tid:32,name:"完结动画"},{tid:33,name:"连载动画"}]},{tid:167,name:"国创",children:[{tid:153,name:"国产动画"},{tid:168,name:"国产原创相关"},{tid:169,name:"布袋戏"},{tid:170,name:"资讯"},{tid:195,name:"动态漫·广播剧"}]},{tid:3,name:"音乐",children:[{tid:28,name:"原创音乐"},{tid:29,name:"音乐现场"},{tid:31,name:"翻唱"},{tid:59,name:"演奏"},{tid:243,name:"乐评盘点"},{tid:30,name:"VOCALOID·UTAU"},{tid:193,name:"MV"},{tid:266,name:"音乐粉丝饭拍"},{tid:265,name:"AI音乐"},{tid:267,name:"电台"},{tid:244,name:"音乐教学"},{tid:130,name:"音乐综合"}]},{tid:129,name:"舞蹈",children:[{tid:20,name:"宅舞"},{tid:198,name:"街舞"},{tid:199,name:"明星舞蹈"},{tid:200,name:"国风舞蹈"},{tid:255,name:"颜值·网红舞"},{tid:154,name:"舞蹈综合"},{tid:156,name:"舞蹈教程"}]},{tid:4,name:"游戏",children:[{tid:17,name:"单机游戏"},{tid:171,name:"电子竞技"},{tid:172,name:"手机游戏"},{tid:65,name:"网络游戏"},{tid:173,name:"桌游棋牌"},{tid:121,name:"GMV"},{tid:136,name:"音游"},{tid:19,name:"Mugen"}]},{tid:36,name:"知识",children:[{tid:201,name:"科学科普"},{tid:124,name:"社科·法律·心理"},{tid:228,name:"人文历史"},{tid:207,name:"财经商业"},{tid:208,name:"校园学习"},{tid:209,name:"职业职场"},{tid:229,name:"设计·创意"},{tid:122,name:"野生技术协会"}]},{tid:188,name:"科技",children:[{tid:95,name:"数码"},{tid:230,name:"软件应用"},{tid:231,name:"计算机技术"},{tid:232,name:"科工机械"},{tid:233,name:"极客DIY"}]},{tid:234,name:"运动",children:[{tid:235,name:"篮球"},{tid:249,name:"足球"},{tid:164,name:"健身"},{tid:236,name:"竞技体育"},{tid:237,name:"运动文化"},{tid:238,name:"运动综合"}]},{tid:223,name:"汽车",children:[{tid:258,name:"汽车知识科普"},{tid:227,name:"购车攻略"},{tid:247,name:"新能源车"},{tid:245,name:"赛车"},{tid:246,name:"改装玩车"},{tid:240,name:"摩托车"},{tid:248,name:"房车"},{tid:176,name:"汽车生活"}]},{tid:160,name:"生活",children:[{tid:138,name:"搞笑"},{tid:254,name:"亲子"},{tid:250,name:"出行"},{tid:251,name:"三农"},{tid:239,name:"家居房产"},{tid:161,name:"手工"},{tid:162,name:"绘画"},{tid:21,name:"日常"}]},{tid:211,name:"美食",children:[{tid:76,name:"美食制作"},{tid:212,name:"美食侦探"},{tid:213,name:"美食测评"},{tid:214,name:"田园美食"},{tid:215,name:"美食记录"}]},{tid:217,name:"动物圈",children:[{tid:218,name:"喵星人"},{tid:219,name:"汪星人"},{tid:222,name:"小宠异宠"},{tid:221,name:"野生动物"},{tid:220,name:"动物二创"},{tid:75,name:"动物综合"}]},{tid:119,name:"鬼畜",children:[{tid:22,name:"鬼畜调教"},{tid:26,name:"音MAD"},{tid:126,name:"人力VOCALOID"},{tid:216,name:"鬼畜剧场"},{tid:127,name:"教程演示"}]},{tid:155,name:"时尚",children:[{tid:157,name:"美妆护肤"},{tid:252,name:"仿妆cos"},{tid:158,name:"穿搭"},{tid:159,name:"时尚潮流"}]},{tid:202,name:"资讯",children:[{tid:203,name:"热点"},{tid:204,name:"环球"},{tid:205,name:"社会"},{tid:206,name:"综合"}]},{tid:5,name:"娱乐",children:[{tid:241,name:"娱乐杂谈"},{tid:262,name:"CP安利"},{tid:263,name:"颜值安利"},{tid:242,name:"娱乐粉丝创作"},{tid:264,name:"娱乐资讯"},{tid:137,name:"明星综合"},{tid:71,name:"综艺"}]},{tid:181,name:"影视",children:[{tid:182,name:"影视杂谈"},{tid:183,name:"影视剪辑"},{tid:260,name:"影视整活"},{tid:259,name:"AI影像"},{tid:184,name:"预告·资讯"},{tid:85,name:"小剧场"},{tid:256,name:"短片"},{tid:261,name:"影视综合"}]},{tid:177,name:"纪录片",children:[{tid:37,name:"人文·历史"},{tid:178,name:"科学·探索·自然"},{tid:179,name:"军事"},{tid:180,name:"社会·美食·旅行"}]},{tid:23,name:"电影",children:[{tid:147,name:"华语电影"},{tid:145,name:"欧美电影"},{tid:146,name:"日本电影"},{tid:83,name:"其他国家"}]},{tid:11,name:"电视剧",children:[{tid:185,name:"国产剧"},{tid:187,name:"海外剧"}]}],Fhe=new Map(vp.flatMap(e=>[[e.tid,e.name],...e.children.map(t=>[t.tid,t.name])]));function Vhe(e){return e?Fhe.get(e):void 0}class Kl extends Error{constructor(t,i){super(i||t),this.reason=t,this.name="FavoriteOrganizerError"}}const Z_=2,nR=50,aR=300,Nhe=600,rR=new Map(vp.flatMap(e=>e.children.map(t=>[t.tid,e.tid])));function sR(e){for(const t of vp){if(t.tid===e)return t.name;const i=t.children.find(o=>o.tid===e);if(i)return`${t.name} · ${i.name}`}return String(e)}function _5(e){return(e.attr>>1&1)===0}function bu(e){return e.ups.length>0||e.zones.length>0||e.titleKeywords.length>0}function Uhe(e,t){if(!bu(e)||e.ups.length&&!e.ups.some(i=>i.mid===t.mid)||e.zones.length&&!e.zones.some(i=>i===t.tid||i===rR.get(t.tid)))return!1;if(e.titleKeywords.length){const i=t.title.toLowerCase();if(!e.titleKeywords.some(o=>i.includes(o.toLowerCase())))return!1}return!0}function y5(e,t){if(!bu(e)||!bu(t))return!1;if(e.ups.length){const i=new Set(e.ups.map(o=>o.mid));if(!t.ups.length||t.ups.some(o=>!i.has(o.mid)))return!1}if(e.zones.length&&(!t.zones.length||t.zones.some(i=>!e.zones.some(o=>o===i||o===rR.get(i)))))return!1;if(e.titleKeywords.length){const i=e.titleKeywords.map(o=>o.toLowerCase());if(!t.titleKeywords.length||t.titleKeywords.some(o=>!i.some(n=>o.toLowerCase().includes(n))))return!1}return!0}function lR(e,t){return e.rules.some(i=>Uhe(i,t))}function cR(){return p.value.favoriteOrganizerFolders.filter(e=>e.rules.some(bu))}function dR(e,t){return new Promise((i,o)=>{if(t?.aborted){o(t.reason);return}const n=setTimeout(()=>{t?.removeEventListener("abort",a),i()},e);function a(){clearTimeout(n),o(t.reason)}t?.addEventListener("abort",a,{once:!0})})}function uR(){const e=Ci(),t=xi();if(!e||!t)throw new Kl("not_logged_in");return{accountId:e,csrf:t}}function X_(e){if(Ci()!==e)throw new Kl("account_changed")}function _p(e){if(e?.code!==0)throw new Kl("request_failed",e?.message||String(e?.code??""))}async function w5(e,t){const i=await it.favorite.getFavoriteCategories({up_mid:e,...t?{type:Z_,rid:t}:{}});return _p(i),i.data?.list??[]}async function zhe(e){const{accountId:t,csrf:i}=uR(),o=cR();if(!o.length)return[];const n=await it.video.getVideoInfo({aid:e.aid?String(e.aid):void 0,bvid:e.aid?void 0:e.bvid});_p(n);const a={aid:Number(n.data.aid),mid:String(n.data.owner?.mid??""),tid:Number(n.data.tid),title:g2(n.data)??""};if(!Number.isSafeInteger(a.aid)||a.aid<=0)throw new Kl("request_failed");const r=new Set(o.filter(u=>lR(u,a)).map(u=>u.mediaId));if(!r.size)return[];X_(t);const c=(await w5(t,a.aid)).filter(u=>r.has(u.id)&&u.fav_state!==1&&!_5(u));if(!c.length)return[];X_(t);const d=await it.favorite.updateVideoFavorites({rid:a.aid,add_media_ids:c.map(u=>u.id).join(","),del_media_ids:"",csrf:i});return _p(d),c.map(u=>u.title)}async function Hhe(e,t,i){const o=[],n=new Set;let a="";for(let r=0;r<Nhe;r++){i?.throwIfAborted();const l=await it.favorite.getFavoriteMediaList({biz_id:e,oid:a},{signal:i});_p(l);const c=l.data?.media_list??[];let d="";for(const u of c){d=String(u?.id??"");const m=Number(u?.id);u?.type!==Z_||!Number.isSafeInteger(m)||n.has(m)||(n.add(m),o.push({aid:m,mid:String(u.upper?.mid??""),tid:Number(u.tid)||0,title:String(g2(u)??"")}))}if(t(o.length),!l.data?.has_more||!d||d===a)break;a=d,await dR(aR,i)}return o}async function Whe(e,t){const i=await it.favorite.getFavoriteResourceIds({media_id:e},{signal:t});_p(i);const o=i.data??[];return new Set(o.filter(n=>n.type===Z_).map(n=>Number(n.id)))}async function qhe(e,t){const{accountId:i,csrf:o}=uR(),n=cR();if(!n.length)throw new Kl("no_rules");const a=await w5(i),r=a.find(_5);if(!r)throw new Kl("no_default_folder");const l=new Map(a.map(f=>[f.id,f])),c=n.filter(f=>f.mediaId!==r.id&&l.has(f.mediaId));if(!c.length)throw new Kl("no_rules");const d={phase:"scan",scanned:0,copied:0};e({...d});const u=await Hhe(r.id,f=>{d.scanned=f,e({...d})},t);d.phase="copy",e({...d});const m=[];for(const f of c){const b=l.get(f.mediaId)?.title||f.title,w=u.filter(x=>lR(f,x)),k={mediaId:f.mediaId,title:b,matched:w.length,copied:0};if(m.push(k),!!w.length)try{t?.throwIfAborted(),X_(i);const x=await Whe(f.mediaId,t),_=w.filter(y=>!x.has(y.aid));for(let y=0;y<_.length;y+=nR){await dR(aR,t),X_(i);const v=_.slice(y,y+nR),S=await it.favorite.copyFavoriteResources({resources:v.map(C=>`${C.aid}:${Z_}`).join(","),src_media_id:r.id,tar_media_id:f.mediaId,mid:i,csrf:o});_p(S),k.copied+=v.length,d.copied+=v.length,e({...d})}}catch(x){if(t?.aborted||x instanceof Kl&&x.reason==="account_changed")throw x;k.error=x instanceof Error?x.message:String(x)}}return{scanned:u.length,folders:m}}const k5="ib-watch-later-btn",mR="i-mingcute:carplay-line",jhe=15e3,Khe=6e4;let Q_,J_,S5,pR=!1,P5;function gu(e=location.href){const t=e.match(/\/video\/(BV[a-zA-Z0-9]+)/);if(t)return{bvid:t[1]};const i=e.match(/\/video\/av(\d+)/i);if(i)return{aid:Number.parseInt(i[1])};try{const o=new URL(e).searchParams,n=o.get("bvid");if(n)return{bvid:n};const a=o.get("avid")||o.get("aid");if(a)return{aid:Number.parseInt(a)}}catch{}return{}}function yp({bvid:e,aid:t}){return e||(t?`av${t}`:"")}function fR(e){return String(ko.global.t(e,p.value.language))}function bR(e,t){const i=e.querySelector(".ib-watch-later-btn__icon"),o=fR("common.add_to_watch_later"),n=t?fR("common.remove_from_watch_later"):o;e.classList.toggle("is-active",t),e.dataset.inWatchLater=String(t),e.setAttribute("aria-pressed",String(t)),e.setAttribute("aria-label",n),e.title=n,e.style.color=t?"var(--ib-theme-color, var(--brand_blue, #00aeec))":"var(--text2, #61666d)",t?(e.style.backgroundColor="rgba(0, 174, 236, 0.12)",e.style.setProperty("background-color","color-mix(in srgb, var(--ib-theme-color, #00aeec) 12%, transparent)")):e.style.backgroundColor="transparent",i&&(i.className=`${mR} ib-watch-later-btn__icon`)}function ey(e,t){e.disabled=t,e.setAttribute("aria-busy",String(t)),e.style.cursor=t?"wait":"pointer",e.style.opacity=t?"0.65":"1"}function Ghe(e){e.style.transform="scale(1.05)",window.setTimeout(()=>{e.isConnected&&(e.style.transform="scale(1)")},150)}function Yhe(){return document.visibilityState==="visible"?Promise.resolve():new Promise(e=>{const t=()=>{document.visibilityState==="visible"&&(document.removeEventListener("visibilitychange",t),e())};document.addEventListener("visibilitychange",t)})}async function Zhe(e){try{await Yhe(),e.isConnected&&await Ud({maxAge:Khe})}finally{e.isConnected&&ey(e,!1)}}function ty(){P5?.(),P5=void 0}function Xhe({button:e,ids:t}){ty();const i=o=>{if(!e.isConnected){ty();return}bR(e,!!o)};P5=Ee(()=>Sv(t),i),i(Sv(t))}async function gR(e,t){ey(e,!0);try{await ET(t,{silent:!0})&&e.isConnected&&Ghe(e)}finally{e.isConnected&&ey(e,!1)}}function Qhe(e){e0e();const t=document.createElement("button");return t.type="button",t.className=`video-toolbar-right-item ${k5}`,t.dataset.videoKey=yp(e),t.style.cssText=`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 32px;
    min-width: 32px;
    height: 32px;
    margin: 0 4px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    font: inherit;
    transition: color 0.2s ease, background-color 0.2s ease, transform 0.15s ease, opacity 0.2s ease;
  `,t.innerHTML=`
    <i class="${mR} ib-watch-later-btn__icon" style="
      flex: none;
      color: inherit;
      font-size: 18px;
      line-height: 1;
    "></i>
  `,bR(t,!1),ey(t,!0),t}function hR(e){const t=document.querySelector(".video-tool-more");if(!t?.parentNode)return;const i=Qhe(e),o={button:i,ids:e,ready:Promise.resolve()};return i.addEventListener("click",()=>{Jhe(o)}),t.parentNode.insertBefore(i,t),o.ready=Zhe(i),Xhe(o),o}async function Jhe(e){const t=gu(),i=yp(t);if(i){if(i!==yp(e.ids)){e.button.remove();const o=hR(t);if(!o||(await o.ready,!o.button.isConnected||yp(gu())!==i))return;await gR(o.button,o.ids);return}await e.ready,!(!e.button.isConnected||yp(gu())!==i)&&await gR(e.button,t)}}function e0e(){if(pR)return;pR=!0;const e=document.createElement("style");e.dataset.ibWatchLaterHover="",e.textContent=`
    .ib-watch-later-btn:hover {
      color: var(--text1, #18191c) !important;
    }

    .ib-watch-later-btn.is-active:hover {
      color: var(--ib-theme-color, var(--brand_blue, #00aeec)) !important;
    }
  `,document.head.appendChild(e)}function C5(){const e=gu(),t=yp(e);if(!t)return!1;const i=document.querySelector(`.${k5}`);return i?.dataset.videoKey===t?!0:(i?.remove(),ty(),!!hR(e))}function iy(e=!1){Q_?.disconnect(),Q_=void 0,J_&&(clearTimeout(J_),J_=void 0);const t=S5;S5=void 0,t?.(e)}function t0e(){if(!p.value.externalWatchLaterButton)return Promise.resolve(!1);const e=C5();return iy(e),e?Promise.resolve(!0):new Promise(t=>{S5=t,Q_=new MutationObserver(i=>{i.some(o=>o.addedNodes.length>0)&&iy(p.value.externalWatchLaterButton&&C5())}),Q_.observe(document.body,{childList:!0,subtree:!0}),J_=setTimeout(()=>{iy(!1)},jhe)})}function i0e(){iy(!1),ty(),document.querySelector(`.${k5}`)?.remove()}const vR=Object.freeze(Object.defineProperty({__proto__:null,addWatchLaterButton:C5,extractVideoIds:gu,mountWatchLaterButtonWhenToolbarReady:t0e,removeWatchLaterButton:i0e},Symbol.toStringTag,{value:"Module"})),o0e=1e3;function n0e(){const e=new Set;window.addEventListener("message",t=>{if(t.source!==window||t.data?.type!=="IB_VIDEO_TRIPLE"||!p.value.favoriteOrganizerSyncAfterTriple||!p.value.favoriteOrganizerFolders.length)return;const i=Number(t.data.aid)||void 0,o=typeof t.data.bvid=="string"?t.data.bvid:void 0,n=i||o?{aid:i,bvid:o}:gu(location.href),a=String(n.aid||n.bvid||"");!a||e.has(a)||(e.add(a),window.setTimeout(()=>{zhe(n).then(r=>{r.length&&($o().success(ko.global.t("settings.favorite_organizer.triple_synced",{folders:r.join("、")})),Mo().notifyFavoritesChanged().catch(l=>{console.error("通知顶栏收藏状态变化失败:",l)}))}).catch(r=>{console.error("三连后同步收藏夹失败:",r),$o().error(ko.global.t("settings.favorite_organizer.triple_sync_failed"))}).finally(()=>e.delete(a))},o0e))})}const a0e=".bpx-player-container, .bilib-player";let xg=null,oy=!1,jc=null,x5=!1,E5=null,Eg=null,ny=null;function _R(e){return e.classList.contains("pswp")||e.classList.contains("ib-opus-viewer")}function r0e(e){if(e.type==="attributes"){const t=e.target;return t instanceof Element?_R(t)||oy&&(!jc||t===jc):!1}if(oy&&e.removedNodes.length>0&&(!jc?.isConnected||!jc.matches(g4)))return!0;if(e.addedNodes.length===0||e.target instanceof Element&&e.target.closest(a0e))return!1;for(let t=0;t<e.addedNodes.length;t++){const i=e.addedNodes[t];if(i instanceof Element&&(_R(i)||i.childElementCount>0&&h4(i)!==null))return!0}return!1}function s0e(){x5||(x5=!0,queueMicrotask(()=>{x5=!1,xg&&yR()}))}function T5(){if(xg)return;const e=document.body??document.documentElement;if(!e){document.readyState==="loading"?Eg||(Eg=()=>{Eg=null,T5()},document.addEventListener("DOMContentLoaded",Eg,{once:!0})):ny===null&&(ny=window.setTimeout(()=>{ny=null,T5()},0));return}xg=new MutationObserver(t=>{t.some(r0e)&&s0e()}),xg.observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class"]}),yR()}function l0e(){window.self!==window.top&&(xg||E5||Eg||ny!==null||(E5=__(()=>{E5=null,T5()})))}function yR(){const e=jc?.isConnected&&jc.matches(g4)?jc:h4();jc=e;const t=e!==null;t!==oy&&(oy=t,window.parent.postMessage({type:"IFRAME_PHOTO_VIEWER_STATE",isOpen:t},"*"))}const c0e=".recommended-container_floor-aside .feed-card",wR=(e,t)=>e.length===t.length&&e.every((i,o)=>i===t[o]),ay=e=>e.map(t=>t.querySelector("a[href]")?.href||"").join(`
`),ry=e=>({cards:e,signature:ay(e)});function d0e(){if(!ki())return;let e=[],t=-1,i=[],o=!1,n=!1,a,r,l,c,d=null;const u=()=>Array.from(document.querySelectorAll(c0e));function m(v){const S=u(),C=S[0]?.parentElement;if(!C||!v.length||S.some(T=>T.parentElement!==C))return!1;const P=S[S.length-1].nextSibling;for(const T of v)C.insertBefore(T,P);for(const T of S)v.includes(T)||T.remove();return!0}function f(){!r||!l||(r.disabled=n||t<=0,l.disabled=n||t>=e.length-1,r.title=r.ariaLabel=String(ko.global.t("settings.native_home_feed_back")),l.title=l.ariaLabel=String(ko.global.t("settings.native_home_feed_forward")))}function b(v){if(n)return;const S=t+v;e[S]&&m(e[S].cards)&&(t=S),f()}function w(v){const S=document.createElement("button");S.type="button",S.className="primary-btn ib-native-feed-history";const C=document.createElementNS("http://www.w3.org/2000/svg","svg");C.setAttribute("viewBox","0 0 24 24"),C.setAttribute("aria-hidden","true"),C.setAttribute("focusable","false");const P=document.createElementNS("http://www.w3.org/2000/svg","path");return P.setAttribute("fill","currentColor"),P.setAttribute("d",v<0?"M13.5 7a6.5 6.5 0 0 1 6.5 6.5a6.5 6.5 0 0 1-6.5 6.5H10v-2h3.5c2.5 0 4.5-2 4.5-4.5S16 9 13.5 9H7.83l3.08 3.09L9.5 13.5L4 8l5.5-5.5l1.42 1.41L7.83 7zM6 18h2v2H6z":"M10.5 7A6.5 6.5 0 0 0 4 13.5a6.5 6.5 0 0 0 6.5 6.5H14v-2h-3.5C8 18 6 16 6 13.5S8 9 10.5 9h5.67l-3.08 3.09l1.41 1.41L20 8l-5.5-5.5l-1.42 1.41L16.17 7zM18 18h-2v2h2z"),C.append(P),S.append(C),S.addEventListener("click",()=>b(v)),S}function k(){if(!o)return;const v=document.querySelector(".roll-btn"),S=v?.parentElement,C=document.querySelector(".recommended-container_floor-aside");if(d&&d!==C&&(clearTimeout(a),e=[],t=-1,i=[],n=!1),d=C,!(!v||!S||!d)){if((!r?.isConnected||r.parentElement!==S)&&(r?.remove(),l?.remove(),r=w(-1),l=w(1),v.after(r,l)),!n&&t<0){const P=u();P.length&&P.some(T=>T.querySelector("a[href]"))&&(i=P,e=[ry(P)],t=0)}f()}}const x=new MutationObserver(k);function _(v){if(!(v.target instanceof Element))return;const S=v.target.closest(".roll-btn");if(!S||S.disabled||S.getAttribute("aria-disabled")==="true")return;if(n){v.preventDefault(),v.stopImmediatePropagation();return}const C=u();if(!C.length||(t<0?(e=[ry(C)],t=0):e[t]=ry(C),i.length&&!wR(C,i)&&!m(i)))return;const P=u(),T=ay(P);n=!0,f();let F=0,B=[],L="";function q(){const K=u(),M=ay(K),$=K.length>0&&!!M.trim()&&M!==T;$&&wR(B,K)&&L===M?(e.splice(t+1),e=e.filter(G=>G.signature===ay(G.cards)&&G.signature!==M),e.push(ry(K)),e.length>5&&e.shift(),t=e.length-1,i=K,n=!1,f()):++F<100?(B=$?K:[],L=M,a=setTimeout(q,100)):(i=K,m(C),n=!1,f())}a=setTimeout(q,100)}function y(){const v=p.value.enableNativeHomeFeedHistory&&(eo()||p.value.useOriginalBilibiliHomepage)&&ki();if(v===o){f();return}o=v,o?(c=document.createElement("style"),c.textContent=`
        .primary-btn.ib-native-feed-history {
          display: flex; align-items: center; justify-content: center; box-sizing: border-box;
          width: var(--ib-space-10, 40px); height: var(--ib-space-10, 40px);
          margin: var(--ib-space-1, 4px) 0 0;
          min-width: 24px; min-height: 24px;
          padding: var(--ib-space-1, 4px);
          font-size: var(--ib-icon-size-sm, 16px); color: rgb(24, 25, 28);
          line-height: 1; cursor: pointer;
        }
        .primary-btn.ib-native-feed-history > svg {
          display: block; flex: none; margin: 0; color: inherit;
          width: 1em; height: 1em;
        }
        .primary-btn.ib-native-feed-history > svg > path { fill: currentColor; }
        .primary-btn.ib-native-feed-history:disabled {
          color: rgb(24, 25, 28); opacity: 1; cursor: not-allowed;
        }
        .ib-native-feed-history:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
        .ib-native-feed-history:not(:disabled):hover { color: var(--brand_blue, #00aeec); }
        .ib-native-feed-history:not(:disabled):active { opacity: .7; }
      `,document.documentElement.append(c),document.addEventListener("click",_,!0),x.observe(document.documentElement,{childList:!0,subtree:!0}),k()):(x.disconnect(),document.removeEventListener("click",_,!0),clearTimeout(a),!n&&i.length&&m(i),r?.remove(),l?.remove(),c?.remove(),r=l=void 0,e=[],i=[],t=-1,n=!1,d=null)}Un.then(()=>{Ee(()=>[p.value.enableNativeHomeFeedHistory,p.value.useOriginalBilibiliHomepage,p.value.language],y,{immediate:!0}),window.addEventListener("popstate",y),window.addEventListener("pageshow",y)})}const u0e=800;function m0e(){if(!h0())return;let e;function t(){e&&clearTimeout(e),e=setTimeout(()=>{const i=Number(Ci());i&&Fo(lr.INVALIDATE,{accountId:i}).catch(()=>{})},u0e)}window.addEventListener("hashchange",t),document.addEventListener("click",t,!0),t()}const kR="ibOpusSplit",SR="ibOpusReady",hu="ibOpusLayoutMode",p0e="IB_OPUS_LAYOUT_READY",f0e=[".horizontal-scroll-album",".bili-album",".opus-module-top__album__cover",".opus-module-top__album__scroll",".bili-dyn-gallery__window",".opus-pic-view",".bili-album__watch",".opus-module-top"].join(","),b0e=[".horizontal-scroll-album",".bili-album",".opus-module-top__album__scroll",".bili-dyn-gallery__window",".opus-pic-view",".bili-album__watch"].join(","),g0e=[".opus-module-author",".opus-module-content",".opus-module-title",".author-info",".bili-comment-container",".horizontal-scroll-album",".bili-album",".opus-module-top__album__cover"].join(","),h0e=[".bili-comment-container",".reply-item",".sub-reply-item",".opus-module-stat",".opus-module-bottom",".opus-module-extend",".bili-dyn-card-goods",".bili-dyn-card-common",".bili-dyn-card-reserve",".bili-dyn-card-match",".dyn-card",".goods",".additional-card",".opus-additional",".opus-module-additional",".side-toolbar",".right-sidebar-wrap","header","footer"].join(",");let vu=null,_u=null,wp=null,kp=null,Br=null,Or=!1,kn="pending",Dr=!1,Sp=0,A5=0,yu=null,Tg=null,Ks=null,L5=[],$5=[],Ag=!1,wu=null,Pp=null,sy=0;const v0e=`
html.momentsPage.drawer.ib-opus-layout #bili-header-container,
html.momentsPage.drawer.ib-opus-layout .bili-header,
html.momentsPage.drawer.ib-opus-layout #biliMainHeader,
html.momentsPage.drawer.ib-opus-layout .right-sidebar-wrap,
html.momentsPage.drawer.ib-opus-layout .side-toolbar,
html.momentsPage.drawer.ib-opus-layout #app .bg,
html.momentsPage.drawer.ib-opus-layout #app .bgc {
  display: none !important;
}
html.momentsPage.drawer.ib-opus-layout,
html.momentsPage.drawer.ib-opus-layout body {
  min-width: 0 !important;
  max-width: 100% !important;
  background: var(--bg1, #fff) !important;
}
html.momentsPage.drawer.ib-opus-layout #app,
html.momentsPage.drawer.ib-opus-layout #opus-detail-app {
  min-width: 0 !important;
  max-width: 100% !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}
html.momentsPage.drawer.ib-opus-layout,
html.momentsPage.drawer.ib-opus-layout body {
  overflow-x: hidden !important;
}
html.momentsPage.drawer.ib-opus-layout #app,
html.momentsPage.drawer.ib-opus-layout #opus-detail-app,
html.momentsPage.drawer.ib-opus-layout .opus-detail,
html.momentsPage.drawer.ib-opus-layout .bili-opus-view,
html.momentsPage.drawer.ib-opus-layout .bili-opus-view-wrap {
  overflow-x: hidden !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
}
