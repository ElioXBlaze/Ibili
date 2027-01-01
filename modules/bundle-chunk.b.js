  /* 低质量折叠态整体弱化，避免比正常评论更显眼；悬停时轻微恢复方便操作 */
  :host([${tt}="collapse"]:not([${rt}])) :is(#header, bili-comment-user-info, #user-avatar, bili-avatar) {
    opacity: 0.45;
    transition: opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  :host([${tt}="collapse"]:not([${rt}]):hover) :is(#header, bili-comment-user-info, #user-avatar, bili-avatar) {
    opacity: 0.72;
  }

  :host([${tt}="collapse"]:not([${rt}])) :is(#content, bili-rich-text, #pictures, bili-comment-pictures-renderer, #vote, bili-comments-vote-card, #ornament, #footer, #note, #jump) {
    display: none !important;
  }

  /* 仅标记态与已展开态也保持克制：内容适度淡化，悬停恢复清晰 */
  :host([${tt}="mark"]) #body {
    opacity: 0.68;
    transition: opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  :host([${tt}="mark"]:hover) #body {
    opacity: 1;
  }

  .${be} {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: var(--ib-space-2, 8px);
    width: 100%;
    max-width: 100%;
    min-width: 0;
    box-sizing: border-box;
    margin: var(--ib-space-1, 4px) 0;
    padding: var(--ib-space-0-5, 2px) var(--ib-space-2, 8px);
    border-radius: var(--ib-radius-sm, 4px);
    background: var(--ib-fill-1, rgba(131, 131, 145, 0.08));
    color: var(--ib-text-3, var(--text3, #9499a0));
    font-size: var(--ib-font-size-caption, 12px);
    line-height: var(--ib-line-height-caption, 16px);
    opacity: 0.78;
    transition: opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  .${be}:hover {
    opacity: 1;
  }

  .${be}__icon {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    color: var(--ib-text-3, var(--text3, #9499a0));
  }

  .${be}__summary {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ib-text-3, var(--text3, #9499a0));
  }

  .${be}__tag {
    font-weight: var(--ib-font-weight-medium, 500);
  }

  .${be}__reason {
    margin-inline-start: var(--ib-space-1, 4px);
  }

  .${be}__actions {
    display: inline-flex;
    align-items: center;
    gap: var(--ib-space-1, 4px);
    margin-inline-start: auto;
    flex-shrink: 0;
  }

  .${be}__btn {
    display: inline-flex;
    align-items: center;
    min-height: 24px;
    padding: 0 var(--ib-space-1, 4px);
    border: none;
    border-radius: var(--ib-radius-sm, 4px);
    background: transparent;
    color: var(--ib-text-3, var(--text3, #9499a0));
    font-size: var(--ib-font-size-caption, 12px);
    font-weight: var(--ib-font-weight-regular, 400);
    line-height: var(--ib-line-height-caption, 16px);
    cursor: pointer;
    white-space: nowrap;
    transition:
      color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
      background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  .${be}__btn:hover {
    color: var(--ib-text-2, var(--text2, #61666d));
    background: var(--ib-fill-1, rgba(131, 131, 145, 0.14));
  }

  .${be}__btn:focus-visible {
    outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
    outline-offset: var(--ib-space-0-5, 2px);
  }

  .${be}__btn--muted {
    color: var(--ib-text-4, var(--text4, #aeb3b9));
  }

  .${He} {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    margin-inline-start: var(--ib-space-1, 4px);
    padding: 0 3px;
    min-height: 18px;
    border: none;
    border-radius: var(--ib-radius-sm, 4px);
    background: transparent;
    color: var(--ib-text-3, var(--text3, #9499a0));
    font-size: 11px;
    line-height: 1;
    vertical-align: middle;
    flex-shrink: 0;
    transition:
      opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
      color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  .${He}--analyzing {
    color: var(--ib-theme-color, #00aeec);
    opacity: 0.72;
    animation: ib-ai-pulse 1.2s ease-in-out infinite;
  }

  .${He}--passed {
    opacity: 0.28;
  }

  .${He}--passed:hover {
    opacity: 0.72;
  }

  .${He}--flagged {
    opacity: 0.55;
  }

  .${He}--error {
    color: var(--ib-error-color, #e5484d);
    opacity: 0.72;
    cursor: pointer;
  }

  .${He}--error:hover {
    opacity: 1;
    background: var(--ib-error-color-10, rgba(229, 72, 77, 0.1));
  }

  .${He}--error:focus-visible {
    outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
    outline-offset: 1px;
  }

  @keyframes ib-ai-pulse {
    0%, 100% {
      opacity: 0.35;
      transform: scale(0.92);
    }
    50% {
      opacity: 0.92;
      transform: scale(1.06);
    }
  }
`;function Yn(c){const g=c.getRootNode?.();return g instanceof ShadowRoot&&g.host instanceof HTMLElement&&g.host.localName==="bili-comment-thread-renderer"?g.host:null}function Fr(c){const{pageT:g,onLayoutChanged:O}=c;let w={enabled:!1,autoScan:!0,displayMode:"collapse",includeReplies:!0};const I=new Set,T=new Set,Z=new WeakMap,P=new WeakMap,C=new Set,U=new WeakMap,te=new Map,J=new Map,K=new Set,X=new Set,V=new Set,re=new Map,ue=new Map;let W=!1,he="",F=0,Ee=0,pe,ye,ve=null;function Ae(p){return p.shadowRoot?.querySelector("#body")??p}function Se(p){if(!ve)return;const m=Ae(p),R=Z.get(p);R!==m&&(R&&(ve.unobserve(R),P.delete(R)),Z.set(p,m),P.set(m,p),ve.observe(m))}function fe(p){const m=Z.get(p);m&&(ve?.unobserve(m),P.delete(m),Z.delete(p)),C.delete(p)}typeof IntersectionObserver<"u"&&(ve=new IntersectionObserver(p=>{let m=!1;for(const R of p){const k=P.get(R.target)??R.target;if(!k.isConnected){fe(k);continue}if(R.isIntersecting){C.has(k)||(C.add(k),m=!0);const A=U.get(k);A&&w.enabled&&!W&&w.autoScan&&Ve(A)}else C.delete(k)&&(m=!0)}m&&w.enabled&&x()},{rootMargin:Or,threshold:.01}));function Te(p){if(C.has(p))return!0;const R=Ae(p).getBoundingClientRect();return R.width===0&&R.height===0?!1:R.bottom>=-Jt&&R.top<=window.innerHeight+Jt&&R.right>=0&&R.left<=window.innerWidth}function ne(){if(ye=void 0,!w.enabled||W)return;le();let p=!1;for(const m of T){if(Se(m),!Te(m))continue;C.add(m);const R=U.get(m);R&&w.autoScan&&(Ve(R),p=!0)}p||x()}function me(){!w.enabled||W||ye||(ye=setTimeout(ne,Ir))}window.addEventListener("scroll",me,{capture:!0,passive:!0}),window.addEventListener("resize",me,{passive:!0});function le(){for(const p of I)p.isConnected||I.delete(p);for(const p of T)p.isConnected||(T.delete(p),fe(p))}function Me(p){return p.isReply&&!w.includeReplies?!1:!!Er(p.text)}function qe(){le();let p=0,m=0,R=0;const k=new Set;for(const A of T){const D=U.get(A);if(!D||!Me(D)||k.has(D.rpid))continue;k.add(D.rpid),p+=1;const z=te.get(D.rpid);z?z.lowQuality&&!X.has(D.rpid)&&(R+=1):!V.has(D.rpid)&&Te(A)&&(m+=1)}return{eligibleCount:p,unscannedCount:m,flaggedCount:R,scanning:ue.size>0||re.size>0}}function ke(p){p.shadowRoot?.querySelector(`.${He}`)?.remove()}function Fe(p,m,R,k){const A=p.shadowRoot;if(!A)return;const D=A.querySelector(`.${He}`);if(!R){D?.remove();return}const z=R==="error";let q=D;if(q&&q.tagName==="BUTTON"!==z&&(q.remove(),q=null),!q){q=document.createElement(z?"button":"span"),q instanceof HTMLButtonElement&&(q.type="button");const oe=A.querySelector("bili-comment-user-info"),Ie=A.querySelector("#header");if(oe)oe.insertAdjacentElement("afterend",q);else if(Ie)Ie.appendChild(q);else return}const Ce=`${m.rpid}|${R}|${k??""}`;q.dataset.ibAiStatusSig!==Ce&&(q.dataset.ibAiStatusSig=Ce,q.className=`${He} ${He}--${R}`,R==="analyzing"?(q.innerHTML=zn,q.title=g("inject.ai_filter_item_analyzing"),q.setAttribute("aria-label",q.title)):R==="passed"?(q.innerHTML=zn,q.title=g("inject.ai_filter_item_passed"),q.setAttribute("aria-label",q.title)):R==="flagged"?(q.innerHTML=Wn,q.title=g("inject.ai_filter_item_flagged"),q.setAttribute("aria-label",q.title)):R==="error"&&(q.innerHTML=$r,q.title=k?`${g("inject.ai_filter_item_error")} (${k})`:g("inject.ai_filter_item_error"),q.setAttribute("aria-label",q.title),q.onclick=oe=>{oe.preventDefault(),oe.stopPropagation(),J.delete(m.rpid),Ne([{id:m.rpid,author:m.author,text:m.text,isReply:m.isReply,likeCount:m.likeCount,hasPictures:m.hasPictures}],!0)}))}function ce(p,m=!1){const R=p.hasAttribute(tt)||p.hasAttribute(rt)||p.hasAttribute(Ue);p.removeAttribute(tt),p.removeAttribute(rt),p.removeAttribute(Ue);const k=Yn(p);k?.hasAttribute(Ue)&&k.removeAttribute(Ue);const A=p.shadowRoot?.querySelector(`.${be}`);A&&A.remove(),m||ke(p),(R||A)&&O?.(p)}function ze(p,m,R){const k=p.shadowRoot;if(!k)return;const A=k.querySelector("#main")??k.querySelector("#body");if(!A)return;let D=k.querySelector(`.${be}`);if(!D){D=document.createElement("div"),D.className=be;const ge=A.querySelector("#content")??A.querySelector("bili-rich-text");ge?ge.before(D):A.appendChild(D)}const z=m.id,q=K.has(z),Ce=R==="collapse",oe=m.category?g("inject.ai_filter_badge_with_category",{category:m.category}):g("inject.ai_filter_badge"),Ie=m.reason||g("inject.ai_filter_default_reason"),We=`${z}|${R}|${q?"1":"0"}|${oe}|${Ie}`;if(D.dataset.ibAiSig===We)return;D.dataset.ibAiSig=We,D.textContent="";const d=document.createElement("span");d.className=`${be}__icon`,d.innerHTML=Wn,D.appendChild(d);const v=document.createElement("span");v.className=`${be}__summary`,v.title=`${oe} · ${Ie}`;const M=document.createElement("span");M.className=`${be}__tag`,M.textContent=oe,v.appendChild(M);const B=document.createElement("span");B.className=`${be}__reason`,B.textContent=Ie,v.appendChild(B),D.appendChild(v);const H=document.createElement("span");if(H.className=`${be}__actions`,Ce){const ge=document.createElement("button");ge.type="button",ge.className=`${be}__btn`,ge.textContent=g(q?"inject.ai_filter_collapse":"inject.ai_filter_expand"),ge.addEventListener("click",_e=>{_e.preventDefault(),_e.stopPropagation(),K.has(z)?K.delete(z):K.add(z),xe(p)}),H.appendChild(ge)}const ie=document.createElement("button");ie.type="button",ie.className=`${be}__btn ${be}__btn--muted`,ie.textContent=g("inject.ai_filter_dismiss"),ie.addEventListener("click",ge=>{ge.preventDefault(),ge.stopPropagation(),X.add(z),xe(p),x()}),H.appendChild(ie),D.appendChild(H)}function xe(p){if(!p.isConnected)return;if(!w.enabled||W){ce(p);return}const m=U.get(p);if(!m||!Me(m)){ce(p);return}if(X.has(m.rpid)){ce(p,!0),Fe(p,m,"passed");return}if(V.has(m.rpid)||re.has(m.rpid)){ce(p,!0),Fe(p,m,"analyzing");return}const R=te.get(m.rpid);if(!R){const z=J.get(m.rpid);ce(p,!!z),Fe(p,m,z?"error":null,z);return}if(!R.lowQuality){ce(p,!0),Fe(p,m,"passed");return}Fe(p,m,"flagged");const k=w.displayMode,A=Yn(p);if(k==="hide"){p.removeAttribute(tt),p.removeAttribute(rt),A&&!m.isReply?(A.setAttribute(Ue,"true"),p.removeAttribute(Ue)):p.setAttribute(Ue,"true"),O?.(p);return}const D=k;A?.removeAttribute(Ue),p.removeAttribute(Ue),p.setAttribute(tt,D),D==="collapse"&&K.has(m.rpid)?p.setAttribute(rt,"true"):p.removeAttribute(rt),ze(p,R,D),O?.(p)}function Re(){le();for(const p of T)xe(p)}function Ne(p,m=!1){if(!p.length||!w.enabled||W)return;const R=F,k=`ib-ai-${++Ee}-${Date.now()}`,A=p.map(D=>D.id);for(const D of A)V.add(D),J.delete(D);ue.set(k,{ids:A,generation:R}),he="",Re(),x();try{window.postMessage({type:hr,requestId:k,comments:p,bypassCache:m,context:{title:document.title,source:"native"}},window.location.origin)}catch{ue.delete(k);for(const D of A)V.delete(D);he=g("inject.ai_filter_error"),x()}}function Qe(){if(pe&&(clearTimeout(pe),pe=void 0),!w.enabled||W||re.size===0){re.clear(),x();return}const p=Array.from(re.values());re.clear(),Ne(p,!1)}function Je(){pe&&clearTimeout(pe),pe=setTimeout(Qe,Nr)}function Ve(p){!w.enabled||W||!Me(p)||te.has(p.rpid)||V.has(p.rpid)||re.has(p.rpid)||(re.set(p.rpid,{id:p.rpid,author:p.author,text:p.text,isReply:p.isReply,likeCount:p.likeCount,hasPictures:p.hasPictures}),Re(),Je(),x())}function b(p){if(!w.enabled)return;W=!1,he="",le();const m=[],R=new Set;for(const k of T){if(!Te(k))continue;const A=U.get(k);!A||!Me(A)||R.has(A.rpid)||te.has(A.rpid)||V.has(A.rpid)||(R.add(A.rpid),m.push({id:A.rpid,author:A.author,text:A.text,isReply:A.isReply,likeCount:A.likeCount,hasPictures:A.hasPictures}))}m.length>0?Ne(m,p):x()}function S(p){const m=p.shadowRoot;if(!m)return;const R=m.querySelector(`.${Pe}`);if(!w.enabled){R?.remove();return}let k=R;if(!k){k=document.createElement("div"),k.className=Pe;const oe=m.querySelector("#navbar")??m.querySelector("#sort-actions")?.parentElement??m.querySelector("#top")??m.firstElementChild;oe?oe.appendChild(k):m.appendChild(k)}const A=qe(),D=[W?"1":"0",w.autoScan?"1":"0",A.scanning?"1":"0",A.unscannedCount,he,g("inject.ai_filter_label")].join("|");if(k.dataset.ibAiSig===D)return;k.dataset.ibAiSig=D,k.textContent="";const z=document.createElement("button");z.type="button";const q=!W&&!A.scanning&&!!he;if(z.className=`${Pe}__btn${q?" is-error":W?"":" is-active"}`,z.setAttribute("aria-pressed",String(!W)),he&&(z.title=he),!W&&A.scanning){const oe=document.createElement("span");oe.className=`${Pe}__spinner`,oe.setAttribute("aria-hidden","true"),z.appendChild(oe)}else z.innerHTML=Dr;const Ce=document.createElement("span");Ce.textContent=g(W?"inject.ai_filter_paused":q?"inject.ai_filter_retry":"inject.ai_filter_label"),z.appendChild(Ce),z.addEventListener("click",oe=>{if(oe.preventDefault(),oe.stopPropagation(),!W&&q){b(!1);return}if(!W&&!w.autoScan&&A.unscannedCount>0){b(!1);return}W=!W,!W&&w.autoScan&&b(!1),Re(),x()}),k.appendChild(z)}function x(){le();for(const p of I)S(p)}return window.addEventListener("message",p=>{if(p.source!==window||!p.data||typeof p.data!="object"||Array.isArray(p.data))return;const m=p.data;if(m.type!==gr||typeof m.requestId!="string")return;const R=ue.get(m.requestId);if(!R)return;const k=m.partial===!0;if(!k){ue.delete(m.requestId);for(const A of R.ids)V.delete(A)}if(R.generation!==F){k||x();return}if(Array.isArray(m.results))for(const A of m.results)A&&typeof A.id=="string"&&(te.set(A.id,A),J.delete(A.id),V.delete(A.id));if(!k)if(m.ok===!1&&typeof m.error=="string"&&m.error){he=m.error;for(const A of R.ids)te.has(A)||J.set(A,m.error)}else m.ok===!0&&(he="");Re(),x()}),{updateSettings(p){const m=w.enabled,R=w.includeReplies,k=w.autoScan,A=w.displayMode;if(w={...p},!w.enabled){F+=1,re.clear(),V.clear(),ue.clear(),he="",pe&&(clearTimeout(pe),pe=void 0),Re(),x();return}(!m||A!==w.displayMode||R!==w.includeReplies)&&Re(),w.autoScan&&(!m||!k||w.includeReplies&&!R)?b(!1):x()},observeHeader(p){I.add(p),S(p)},observeRenderer(p,m){if(T.add(p),Se(p),!m||!m.rpid){ce(p);return}const R=U.get(p);U.set(p,m),R&&R.rpid!==m.rpid&&ce(p),xe(p),w.enabled&&!W&&w.autoScan&&Te(p)?Ve(m):w.enabled&&x()},onNavigation(){F+=1,re.clear(),V.clear(),ue.clear(),J.clear(),C.clear(),he="",pe&&(clearTimeout(pe),pe=void 0),ye&&(clearTimeout(ye),ye=void 0),x()}}}let de=null;const Zt="en";function Xe(c,g={}){const O=de?.language||Zt,w=c.replace(/^inject\./,""),I=Sn[O]?.[w]??Sn[Zt]?.[w];return I===void 0?c:I.replace(/\{(\w+)\}/g,(T,Z)=>Z in g?String(g[Z]):T)}let Lt=!1,Pt=!1,en=null;const Un=new Promise(c=>{en=c}),Vn=globalThis,Gn=Object.freeze({version:kr,commit:Ho}),Kn=Vn.__IB_PAGE_SCRIPT_INITIALIZED__,Xn=!Uo(),Nt=!Kn&&Xn;Nt&&(Vn.__IB_PAGE_SCRIPT_INITIALIZED__=Gn);const Qn=Zo();function Hr(c){const g=()=>{try{window.postMessage(br(c),window.location.origin)}catch{}};window.addEventListener("message",O=>{O.source!==window||typeof O.data!="object"||O.data===null||O.data.type!==fr||g()}),g()}if(Xn&&!Qn&&(Nt||!mr(Kn))&&Hr(Nt?Gn:"legacy"),Qn)console.warn("[Ibili] Detected Electron environment, script disabled.");else if(Nt){let c=function(e,t,n){let o;vi(t)?o=t:o=[t];const i=o.reduce((r,a)=>(r[a]=e[a],r),{});return o.forEach(r=>{const a=(...s)=>(n(...s),i[r].apply(e,s));a.toString=e[r].toString,e[r]=a}),{originKeysValue:i,restore:()=>{for(const r in i)e[r]=i[r].bind(e)}}},g=function(e,t,n){if(e.querySelector(`#${t}`))return;const o=document.createElement("style");o.id=t,o.textContent=n,e.appendChild(o)},O=function(e,t){const n=t.querySelector("#emoji-popover"),o=e.showEmojiPicker===!0||n?.style.display==="block",i=e.getRootNode(),r=i instanceof ShadowRoot?i.host:null,a=e.closest(".ib-widescreen-panel")??r?.closest(".ib-widescreen-panel");if(!(a instanceof HTMLElement))return;a.toggleAttribute(_n,o);const s=a.parentElement;s?.classList.contains("ib-widescreen-panels")&&s.toggleAttribute(_n,!!s.querySelector(`.ib-widescreen-panel[${_n}]`))},w=function(e,t){let n=e;for(;n&&n!==Object.prototype;){const o=Object.getOwnPropertyDescriptor(n,t);if(o)return typeof o.value=="function"?o.value:null;n=Object.getPrototypeOf(n)}return null},I=function(e,t,n,o){const i=t?.prototype;if(!i)return console.warn(`[Ibili] Skip patching ${e}: prototype is unavailable.`),!1;if(i[xo])return!0;const r=f=>{if(gn.has(f))return;gn.add(f);const h=()=>{requestAnimationFrame(()=>{requestAnimationFrame(()=>{if(gn.delete(f),!(f instanceof Node&&!f.isConnected))try{n(f)}catch(_){console.warn(`[Ibili] Failed to enhance ${e}.`,_)}})})};Lt?h():Un.then(h)},a=["update","updated","connectedCallback"];let s=null,l=null;for(const f of a){const h=w(i,f);if(typeof h=="function"){s=f,l=h;break}}if(!s||!l)return console.warn(`[Ibili] Skip patching ${e}: no suitable lifecycle method.`),!1;const u=l;return Object.defineProperty(i,s,{configurable:!0,writable:!0,value:function(...f){const h=Reflect.apply(u,this,f);return r(this),h}}),Object.defineProperty(i,xo,{configurable:!0,value:!0}),!0},T=function(e){return Xo(e?.reply_control?.location)},Z=function(e){return e?.member?.sex},P=function(e){const t=de?.language||"cmn-CN";return(Io[t]??Io["cmn-CN"])(e)},C=function(e){const t=typeof e?.content?.message=="string"?e.content.message:typeof e?.message=="string"?e.message:null;return t&&t.match(/^(?:回复|回覆|Reply(?:\s+to)?)\s+@?([^\s:：]+)/iu)?.[1]?.trim()||null},U=function(e){return typeof e!="string"?null:e.replace(/^(?:回复|回覆|Reply(?:\s+to)?)\s+[^\s:：]+(?:\s*[:：]\s*|\s+)/iu,"").replace(/\s+/gu," ").trim()||null},te=function(e){if(!e||typeof e!="object")return null;const t=[e?.content?.message,e?.content?.text,e?.message,e?.text];for(const n of t){const o=U(typeof n=="string"?n:null);if(o)return o}return null},J=function(e,t){return e?t&&t.length>e.length?t:e:t??null},K=function(e,t=Mi){return e.length<=t?e:`${e.slice(0,t).trimEnd()}…`},X=function(e){const t=an(e);if(t.length===0)return null;const n=t.map(o=>{const i=o.cloneNode(!0);return i.querySelectorAll("[data-ib-hide-reply-at]").forEach(r=>r.remove()),i.textContent||""}).join(" ");return U(n)},V=function(){const e=de?.language||"cmn-CN";return Si[e]??"楼主"},re=function(e){const t=de?.language||"cmn-CN",n=Po[t]??Po["cmn-CN"];return e?n.expand:n.collapse},ue=function(e){const t=de?.language||"cmn-CN",n=No[t]??No["cmn-CN"];return e?n.expand:n.collapse},W=function(e){return e==null||e===""?null:String(e)},he=function(e){return W(e?.oid_str??e?.oid)},F=function(e){return W(e?.rpid_str??e?.rpid)},Ee=function(e){return W(e?.root_str??e?.root)},pe=function(e){return W(e?.parent_str??e?.parent)},ye=function(e){return W(e?.member?.mid)},ve=function(e){const t=e?.member?.uname??e?.member?.name??e?.uname??e?.name;return typeof t=="string"&&t.trim()?t.trim():null},Ae=function(e){if(!e)return null;const t=ve(fe(e));if(t)return t;const n=e.shadowRoot;if(!n)return null;const o=[n.querySelector("#user-name"),n.querySelector(".user-name"),n.querySelector("bili-comment-user-info")];for(const i of o){const r=i?.textContent?.trim();if(r)return r}return null},Se=function(e,t){const n=he(e);return n?`${n}:${t}`:t},fe=function(e){const t=e?.shadowRoot?.querySelector("bili-comment-user-info")?.data;return[e?.data,e?.reply,e?.replyItem,t].find(o=>o&&typeof o=="object")??null},Te=function(e,t){let n=e;for(;n&&n!==Object.prototype;){const o=Object.getOwnPropertyDescriptor(n,t);if(o)return o;n=Object.getPrototypeOf(n)}return null},ne=function(e){const t=fe(e)??{},n=W(e.oid)??he(t),o=W(e.type)??W(t.type??t.business),i=W(e.root)??F(t)??Ee(t);return[n??"",o??"",i??""].join("|")},me=function(){return Ge()!==null&&de?.commentReplyPaginationMode!=="pagination"},le=function(e){const t=ne(e);if(!t.split("|").every(r=>/^\d+$/.test(r)))return;const n=Number(e.pageSize)||20;if(!Number.isSafeInteger(n)||n<1||n>100)return;const o=`${t}|${n}`;let i=lt.get(o);for(i||(i=new Vo(n)),lt.delete(o),lt.set(o,i);lt.size>Ao;){const r=lt.keys().next().value;lt.get(r)?.stop(),lt.delete(r)}return i},Me=function(e,t){const n=we.get(e);n?.pages.forEach((a,s)=>t.pages.set(s,a));const o=ce(e);if(o.size&&t.pages.forEach((a,s)=>{t.pages.set(s,a.filter(l=>!o.has(F(l)??"")))}),e.showPagination!==!0||e.showSpinner||n?.loading)return;const i=Number(e.currentPage)||1,r=n?.mergedList===e.list?n?.pages.get(i):e.list;Array.isArray(r)&&t.pages.set(i,r.filter(a=>!o.has(F(a)??"")))},qe=function(e){const t=le(e);if(!t||Ge()===null)return;Me(e,t);const n=ne(e),[o,i,r]=n.split("|"),a=()=>e.isConnected&&e.showPagination===!0&&Ge()!==null&&n===ne(e),s=l=>{if(!a()||we.get(e)?.loading||e.showSpinner)return;const u=e.shadowRoot?.querySelectorAll(".ib-comment-missing-parent");if(!u?.length)return;const y=l?new Set(l.map(F)):void 0;if(y&&!Array.from(u).some(h=>y.has(h.dataset.parentRpid??"")))return;const f=Ie(e);Ze(e),We(f)};t.prefetch({oid:o,type:i,root:r,totalPage:D(e)},a,s).catch(l=>console.warn("[Ibili] Failed to cache other reply pages.",l)).finally(()=>s()),s()},ke=function(e){const t=e?.shadowRoot?.querySelector("#pagination-head");if(!t)return;const n=D(e);if(e.showPagination!==!0||n<=1||typeof e.handleChangePage!="function"){Fe(e);return}let o=t.parentElement?.querySelector(`#${dt}`);o||(o=document.createElement("span"),o.id=dt,t.after(o));let i=Wt.get(e),r=o.querySelector(`#${yn}`);(!i||!r)&&(i?.destroy(),i=pr({triggerId:yn,gap:4,minMenuWidth:96,onChange:f=>{ki(e,Number(f))}}),Wt.set(e,i),r=i.trigger,o.replaceChildren(r,document.createElement("span")));const a=we.get(e),s=a?.allRepliesExpanded===!0,l=`${n}|${s}|${de?.language??Zt}`;if(r.dataset.optionsKey!==l){const f=[];s&&f.push({value:"",label:Xe("inject.all_pages"),disabled:!0,hidden:!0});for(let h=1;h<=n;h+=1)f.push({value:String(h),label:Xe("inject.page_number",{current:h})});i.setOptions(f),r.dataset.optionsKey=l}i.setValue(s?"":String(Number(e.currentPage)||1)),i.setDisabled(!!(a?.loading||a?.expandAllLoading||e.showSpinner)),i.setAriaLabel(Xe("inject.select_reply_page"));const u=Xe("inject.page_total",{total:n}),y=r.nextElementSibling;y&&y.textContent!==u&&(y.textContent=u)},Fe=function(e){Wt.get(e)?.destroy(),Wt.delete(e);const t=e?.shadowRoot?.querySelector("#pagination-head");t&&t.parentElement?.querySelector(`#${dt}`)?.remove()},ce=function(e){return!e.invisibleID||typeof e.invisibleID!="object"?new Set:new Set(Object.keys(e.invisibleID).filter(t=>e.invisibleID[t]))},ze=function(e,t){const n=we.get(e);if(!n)return;const o=n.pages.get(n.currentPage);t&&n.mergedList&&e.list===n.mergedList&&o&&(e.list=o.slice(),e.requestUpdate?.()),v(n.pending?.layoutReservation),n.pending=void 0,n.loading=void 0,n.expandAllLoading=void 0,n.frozenTreeIndentStep=void 0,n.expandAllLayoutKey=void 0,e.removeAttribute?.(ut),e.removeAttribute?.("aria-busy"),n.pages.clear(),we.delete(e),e.requestUpdate?.()},xe=function(e){const t=we.get(e);!t||!t.pending&&!t.loading||(v(t.pending?.layoutReservation),!t.mergedList&&t.pages.size>0&&(t.mergedList=Qe(t)),t.mergedList&&(e.list=t.mergedList),t.pending=void 0,t.loading=void 0,e.requestUpdate?.())},Re=function(e,t){const n=we.get(e);n&&(n.suppressInvalidatedResultRestore=!0,n.allRepliesExpanded=!1,n.frozenTreeIndentStep=void 0,n.expandAllLayoutKey=void 0,t&&Array.isArray(e.list)&&(n.collapsedList=e.list.slice()),xe(e))},Ne=function(e){const t=ne(e),n=we.get(e);if(n&&n.identity===t)return n;n&&ze(e,!1);const o={identity:t,pages:new Map,currentPage:Number(e.currentPage)||1,allRepliesExpanded:!1};return we.set(e,o),o},Qe=function(e){return Je(...[...e.pages.entries()].sort(([t],[n])=>t-n).map(([,t])=>t))},Je=function(...e){const t=[],n=new Set;return e.forEach(o=>{o.forEach(i=>{const r=F(i);if(r){if(n.has(r))return;n.add(r)}t.push(i)})}),t},Ve=function(...e){const t=[],n=new Map,o=new Map;return e.forEach(i=>{i.forEach(r=>{const a=F(r),s=a?n.get(a):o.get(r);if(s!==void 0){t[s]=r;return}const l=t.length;t.push(r),a?n.set(a,l):o.set(r,l)})}),t},b=function(e){const t=fe(e),n=e?.localName==="bili-comment-action-buttons-renderer"?e:e?.shadowRoot?.querySelector("bili-comment-action-buttons-renderer");if(!n){if(!t)return null;const r={},a=Number(t.action),s=Number(t.like);return Number.isFinite(a)&&(r.action=a),Number.isFinite(s)&&(r.like=s),r.action!==void 0||r.like!==void 0?r:null}const o={};typeof n.isLike=="boolean"&&typeof n.isDislike=="boolean"&&(o.action=n.isLike?1:n.isDislike?2:0);const i=Number(n.likeCount);return Number.isFinite(i)&&(o.like=i),o.action!==void 0||o.like!==void 0?o:null},S=function(e,t,n){if(F(e)!==t)return e;const o=n.action===void 0||Number(e?.action)===n.action,i=n.like===void 0||Number(e?.like)===n.like;return o&&i?e:{...e,...n.action===void 0?{}:{action:n.action},...n.like===void 0?{}:{like:n.like}}},x=function(e,t,n){if(!Array.isArray(e))return e;let o=!1;const i=e.map(r=>{const a=S(r,t,n);return o||=a!==r,a});return o?i:e},p=function(e){const t=fe(e),n=F(t),o=b(e),i=H(e);if(!n||!o||!i)return;const r=x(i.list,n,o);r!==i.list&&(i.list=r),le(i)?.pages.forEach((l,u,y)=>{const f=x(l,n,o);f&&f!==l&&y.set(u,f)});const a=we.get(i);if(!a)return;const s=a.interactionByRpid??new Map;s.set(n,o),a.interactionByRpid=s,a.mergedList=x(a.mergedList,n,o),a.collapsedList=x(a.collapsedList,n,o),a.pending&&(a.pending.beforeList=x(a.pending.beforeList,n,o)??a.pending.beforeList),a.pages.forEach((l,u)=>{const y=x(l,n,o);y&&y!==l&&a.pages.set(u,y)})},m=function(e){const n=e?.shadowRoot?.querySelector("#expander-contents");return n?Array.from(n.children).filter(Tt).map(o=>{const i=fe(o),r=F(i),a=b(o);return i&&r&&a?S(i,r,a):i}).filter(o=>!!o):[]},R=function(e,t){const n=e.interactionByRpid??new Map;t.forEach(o=>{const i=F(o);if(!i)return;const r={};Number.isFinite(Number(o?.action))&&(r.action=Number(o.action)),Number.isFinite(Number(o?.like))&&(r.like=Number(o.like)),(r.action!==void 0||r.like!==void 0)&&n.set(i,r)}),e.interactionByRpid=n},k=function(e,t){const n=e.interactionByRpid;return n?.size?t.map(o=>{const i=F(o),r=i?n.get(i):void 0;if(!r)return o;const a=r.action===void 0||Number(o?.action)===r.action,s=r.like===void 0||Number(o?.like)===r.like;return a&&s?o:{...o,...r.action===void 0?{}:{action:r.action},...r.like===void 0?{}:{like:r.like}}}):t},A=function(e,t){const n=new Set(e.map(F).filter(r=>!!r)),o=new Set(e),i=new Set;return t.filter(r=>{const a=F(r);return a?n.has(a)||i.has(a)?!1:(i.add(a),!0):!o.has(r)})},D=function(e){const t=Number(e?.totalPage);if(Number.isSafeInteger(t)&&t>0)return t;const n=Number(e?.count),o=Number(e?.pageSize),i=Math.ceil(n/o);return o>0&&Number.isSafeInteger(i)&&i>0?i:1},z=function(e){const t=D(e),n=we.get(e)?.pages;return!!(n&&n.size===t&&[...n.keys()].every(o=>o>=1&&o<=t))},q=function(e){const t=D(e),n=we.get(e)?.pages,o=n?[...n.keys()].filter(i=>i>=1&&i<=t).length:0;return t-o>wn?Xe("inject.load_reply_pages",{count:wn}):Xe("inject.expand_all_replies")},Ce=function(e){const t=Ne(e);if(t.expandAllLoading)return t.expandAllLoading;t.allRepliesExpanded=!1,t.frozenTreeIndentStep=void 0,t.expandAllLayoutKey=void 0,e.setAttribute?.(ut,""),e.setAttribute?.("aria-busy","true");const n=(async()=>{if(!me()||!e?.user)return;let o=0;const i=new Set(t.pages.keys());if(e.showPagination!==!0){const r=e.handleViewMore;if(typeof r!="function")return;r.call(e,{stopPropagation(){}}),await Oo(e,t),o=[...t.pages.keys()].filter(a=>!i.has(a)).length}for(;me()&&e.showPagination===!0&&we.get(e)===t&&!z(e)&&o<wn;){const r=e.handleChangePage;if(typeof r!="function")break;let a=1;for(;t.pages.has(a)&&a<=D(e);)a+=1;if(r.call(e,{idx:a-1,clickable:!0}),await Oo(e,t),o+=1,!t.pages.has(a)&&!t.loading)break}t.allRepliesExpanded=!!(e.showPagination===!0&&z(e)),e.showPagination===!0&&we.get(e)===t&&(t.mergedList=k(t,Qe(t)),e.list=t.mergedList,M(e))})();return t.expandAllLoading=n,n.finally(()=>{we.get(e)===t&&(t.expandAllLoading=void 0,t.frozenTreeIndentStep=void 0,t.expandAllLayoutKey=void 0,e.removeAttribute?.(ut),e.removeAttribute?.("aria-busy"),e.requestUpdate?.(),requestAnimationFrame(()=>{e.isConnected&&Ge()!==null&&(ke(e),Ze(e))}))}).catch(()=>{}),n},oe=function(e){const t=e?.shadowRoot;if(!t)return;const n=t.querySelector(`#${at}`),o=we.get(e);if(e.showPagination===!0){n?.remove();return}if(!!!(me()&&e.user&&o?.allRepliesExpanded!==!0&&(e.showViewMore===!0&&Number(e.count)>Number(e.pageSize||0)))){n?.remove();return}const r=t.querySelector("#view-more");if(!r)return;const a=n??document.createElement("button");a.id=at,a.type="button",a.className="ib-comment-expand-all-replies",a.textContent=o?.expandAllLoading?Xe("inject.loading"):q(e),a.disabled=!!o?.expandAllLoading,a.setAttribute("aria-label",a.textContent),a.title=a.textContent,a.onclick=s=>{s.preventDefault(),s.stopPropagation(),Ce(e).catch(l=>{console.warn("[Ibili] Failed to expand all comment replies.",l)})},a.parentElement!==r&&r.appendChild(a)},Ie=function(e){const t=[],n=e?.shadowRoot?.querySelector?.(`#${dt}, #pagination-head:not(:has(+ #${dt}))`)??null,o=n?.getBoundingClientRect().top??0,i=new AbortController;n&&(Do.get(n)?.abort(),Do.set(n,i));for(const l of["wheel","touchstart","pointerdown","keydown"])window.addEventListener(l,()=>i.abort(),{signal:i.signal,passive:!0,capture:!0});let r=e??null;const a=new Set;for(;r&&!a.has(r);){if(a.add(r),r instanceof HTMLElement){const l=getComputedStyle(r);/auto|scroll|overlay/.test(`${l.overflow} ${l.overflowY} ${l.overflowX}`)&&(r.scrollHeight>r.clientHeight||r.scrollWidth>r.clientWidth)&&t.push({element:r,left:r.scrollLeft,top:r.scrollTop})}if(r.parentNode)r=r.parentNode;else if(r instanceof ShadowRoot)r=r.host;else{const l=r.getRootNode();r=l instanceof ShadowRoot?l.host:null}}const s=e?.shadowRoot?.querySelector?.("#expander-contents");return s&&s.scrollHeight>s.clientHeight&&t.push({element:s,left:s.scrollLeft,top:s.scrollTop}),{controller:i,anchor:n,anchorTop:o,elements:t,windowX:window.scrollX,windowY:window.scrollY}},We=function(e){if(!e||e.controller.signal.aborted)return;const{controller:t}=e,n=()=>{if(!t.signal.aborted){try{window.scrollTo({left:e.windowX,top:e.windowY,behavior:"instant"})}catch{window.scrollTo(e.windowX,e.windowY)}if(e.elements.forEach(({element:r,left:a,top:s})=>{r.isConnected&&(r.scrollLeft=a,r.scrollTop=s)}),e.anchor?.isConnected){const r=e.anchor.getBoundingClientRect().top-e.anchorTop;if(Math.abs(r)>.5){const a=e.elements[0]?.element;if(a?.isConnected)a.scrollTop+=r;else try{window.scrollBy({top:r,left:0,behavior:"instant"})}catch{window.scrollBy(0,r)}}}}};n();let o=60;const i=()=>{t.signal.aborted||(n(),o-=1,o>0?requestAnimationFrame(i):t.abort())};requestAnimationFrame(i)},d=function(e){const n=e?.shadowRoot?.querySelector("#expander-contents");if(!n)return;const o=Math.ceil(n.getBoundingClientRect().height);if(o<=0)return;const i=Ut.get(n),r=e instanceof HTMLElement?e:n,a={appliedMinHeight:`${o}px`,anchorHost:r,container:n,previousMinHeight:i?.previousMinHeight??n.style.minHeight,previousOverflowAnchor:i?.previousOverflowAnchor??r.style.getPropertyValue("overflow-anchor")};return n.style.minHeight=a.appliedMinHeight,r.style.setProperty("overflow-anchor","none"),Ut.set(n,a),a},v=function(e){if(!e)return;const{anchorHost:t,appliedMinHeight:n,container:o,previousMinHeight:i,previousOverflowAnchor:r}=e;Ut.get(o)===e&&(Ut.delete(o),o.style.minHeight===n&&(o.style.minHeight=i),t.style.getPropertyValue("overflow-anchor")==="none"&&(r?t.style.setProperty("overflow-anchor",r):t.style.removeProperty("overflow-anchor")))},M=function(e,t){const n=xt.get(e)??0;try{e.requestUpdate?.()}catch(o){throw v(t),o}requestAnimationFrame(()=>requestAnimationFrame(()=>{try{e.isConnected&&Ge()!==null&&(xt.get(e)??0)===n&&Ze(e)}finally{v(t)}}))},B=function(e){const t=e?.prototype;if(!t||t[Eo])return;const o=Te(t,"getList")?.value;typeof o=="function"&&Object.defineProperty(t,"getList",{configurable:!0,writable:!0,value(...y){if(!me())return ze(this,!0),Reflect.apply(o,this,y);const f=Ne(this);if(f.loading)return f.loading;const h=f.pageJump;f.pageJump=void 0,f.suppressInvalidatedResultRestore=!1,f.collapsedList=void 0,f.allRepliesExpanded=!1,f.expandAllLoading||(f.frozenTreeIndentStep=void 0,f.expandAllLayoutKey=void 0);const _=ce(this);_.size&&(f.pages.forEach((E,ee)=>{f.pages.set(ee,E.filter(De=>!_.has(F(De)??"")))}),f.mergedList&&(f.mergedList=f.mergedList.filter(E=>!_.has(F(E)??""))));const $=Array.isArray(this.list)?this.list.filter(E=>!_.has(F(E)??"")):[],j=m(this).filter(E=>!_.has(F(E)??""));R(f,j);const ae=k(f,Ve(f.mergedList??[],$,j));f.mergedList=ae;const L={page:Number(this.currentPage)||1,beforeList:ae,layoutReservation:d(this)},Y=()=>{!h||f.pending!==L||(this.currentPage=h.previousPage,this.list=ae,f.mergedList=ae,f.allRepliesExpanded=h.allRepliesExpanded,this.requestUpdate?.())};f.pending=L;let Q;try{Q=Reflect.apply(o,this,y)}catch(E){throw Y(),f.pending===L&&(v(L.layoutReservation),f.pending=void 0,f.loading=void 0),E}const G=Promise.resolve(Q).then(E=>{if(f.pending===L)if(f.pending=void 0,f.loading=void 0,me()&&f.identity===ne(this)&&Array.isArray(this.list)){const ee=ce(this),De=(h?[]:L.beforeList).filter($e=>!ee.has(F($e)??"")),Le=k(f,this.list.filter($e=>!ee.has(F($e)??""))),je=A(De,Le);f.pages.forEach(($e,kt)=>{f.pages.set(kt,$e.filter(Kt=>!ee.has(F(Kt)??"")))}),f.pages.set(L.page,Le),f.pages.forEach(($e,kt)=>{f.pages.set(kt,k(f,$e))}),f.currentPage=L.page;const et=Je(De,je);f.allRepliesExpanded=!h&&z(this)&&et.length===Qe(f).length,f.mergedList=et,this.list=et,M(this,L.layoutReservation)}else v(L.layoutReservation);else we.get(this)===f&&f.identity===ne(this)&&(f.suppressInvalidatedResultRestore&&f.collapsedList?(this.list=f.collapsedList,this.requestUpdate?.()):!f.pending&&!f.loading&&f.mergedList&&(this.list=f.mergedList,M(this)));return E},E=>{throw Y(),f.pending===L&&(v(L.layoutReservation),f.pending=void 0,f.loading=void 0),E});return f.loading=G,this.requestUpdate?.(),G}});const r=Te(t,"handleChangePage")?.value;typeof r=="function"&&Object.defineProperty(t,"handleChangePage",{configurable:!0,writable:!0,value(...y){if(!me())return Reflect.apply(r,this,y);const f=y[0];if(f?.idx===Et)return Ce(this).catch($=>{console.warn("[Ibili] Failed to expand all comment replies.",$)});const h=Ne(this);if(h.loading)return h.loading;const _=Number(this.currentPage)||1;return!h.pages.has(_)&&Array.isArray(this.list)&&this.list!==h.mergedList&&(h.pages.set(_,this.list.slice()),h.currentPage=_),h.pageJump&&f?.idx===_-1?this.getList():Reflect.apply(r,this,y)}});const s=Te(t,"paginationItems")?.get;typeof s=="function"&&Object.defineProperty(t,"paginationItems",{configurable:!0,get(){const y=Reflect.apply(s,this,[]);if(queueMicrotask(()=>ke(this)),!me()||this.showPagination!==!0||!Array.isArray(y))return y;try{const f=Ne(this),h=Number(this.currentPage)||1;if(f.loading||f.expandAllLoading)return[{text:Xe("inject.loading"),idx:h,clickable:!1}];if(f.allRepliesExpanded)return[];const _=Number(this.totalPage)||0;return[...h<_?[{text:Xe("inject.load_more"),idx:h,clickable:!0}]:[],{text:q(this),idx:Et,clickable:!0}]}catch(f){return console.warn("[Ibili] Failed to build reply pagination items.",f),y}}});const u=Te(t,"handleRevert")?.value;typeof u=="function"&&Object.defineProperty(t,"handleRevert",{configurable:!0,writable:!0,value(...y){const f=_=>{try{Re(this,_),tn(this)}catch($){console.warn("[Ibili] Failed to reset reply pagination state.",$)}};f(!1);let h;try{h=Reflect.apply(u,this,y)}catch(_){throw f(!0),_}return f(!0),h}}),Object.defineProperty(t,Eo,{configurable:!0,value:!0})},H=function(e){let t=e??null;for(let n=0;n<10&&t;n++){if(t instanceof ShadowRoot){t=t.host;continue}if(t instanceof HTMLElement&&t.localName==="bili-comment-replies-renderer")return t;t=t.parentNode}return null},ie=function(e){let t=e??null;for(let n=0;n<12&&t;n++){if(t instanceof ShadowRoot){if(t.host.localName==="bili-comment-thread-renderer")return t.querySelector("bili-comment-replies-renderer");t=t.host;continue}if(t instanceof HTMLElement&&t.localName==="bili-comment-thread-renderer")return t.shadowRoot?.querySelector("bili-comment-replies-renderer")??null;t=t.parentNode}return null},ge=function(e){let t=_t.get(e);return t?(t.collapsedTailKeys||(t.collapsedTailKeys=new Set),t.replyMetaByRpid||(t.replyMetaByRpid=new Map)):(t={collapsedNodeKeys:new Set,collapsedTailKeys:new Set,replyMetaByRpid:new Map,enabled:!1,nextOriginalOrder:0,originalOrderByRenderer:new WeakMap},_t.set(e,t)),t},_e=function(e,t,n){return!!(!e||e==="0"||n&&e===n||t&&e===t)},ht=function(e,t,n){const o=F(t);if(!o)return null;const i=e.replyMetaByRpid.get(o),r=te(t),a=J(J(i?.messageText,r),n?.messageText??null),s={authorName:ve(t)??i?.authorName??null,avatarUrl:t?.member?.avatar??i?.avatarUrl??null,ctime:eo(t)??i?.ctime??null,messageText:a,parentRpid:pe(t)??i?.parentRpid??null,rootRpid:Ee(t)??i?.rootRpid??null};return e.replyMetaByRpid.set(o,s),s},Jn=function(e,t){Array.isArray(t)&&t.forEach(n=>ht(e,n))},Zn=function(e,t){if(!e.split("|").every(Boolean))return;let n=St.get(e);if(!n)for(n=new Map,St.set(e,n);St.size>Ao;){const o=St.keys().next().value;if(o===void 0)break;St.delete(o)}n.forEach((o,i)=>{t.replyMetaByRpid.has(i)||t.replyMetaByRpid.set(i,o)}),t.replyMetaByRpid.forEach((o,i)=>n.set(i,o))},zr=function(e,t,n){const o=e.parentRpid;if(!o||_e(o,e.rootRpid,e.rpid))return{visualParent:void 0,directParentVisible:!0,directParentAuthorName:null,directParentMessageText:null};const i=t.get(o),r=n.get(o),a=i?.authorName??r?.authorName??null,s=r?.messageText??null;if(i&&i!==e)return{visualParent:i,directParentVisible:!0,directParentAuthorName:a,directParentMessageText:s};let l=r?.parentRpid??null;!e.rootRpid&&r?.rootRpid&&(e.rootRpid=r.rootRpid);const u=new Set([o]);for(e.rpid&&u.add(e.rpid);l&&!u.has(l);){if(u.add(l),_e(l,e.rootRpid,e.rpid))return{visualParent:void 0,directParentVisible:!1,directParentAuthorName:a,directParentMessageText:s};const y=t.get(l);if(y&&y!==e)return{visualParent:y,directParentVisible:!1,directParentAuthorName:a,directParentMessageText:s};const f=n.get(l);if(!f)return{visualParent:void 0,directParentVisible:!1,directParentAuthorName:a,directParentMessageText:s};!e.rootRpid&&f.rootRpid&&(e.rootRpid=f.rootRpid),l=f.parentRpid}return{visualParent:void 0,directParentVisible:!1,directParentAuthorName:a,directParentMessageText:s}},It=function(e){e.resizeObserver?.disconnect(),e.resizeObserver=void 0,e.observedTargetsKey=void 0,e.replyContainerMutationObserver?.disconnect(),e.replyContainerMutationObserver=void 0,e.replyContainerScrollAbort?.abort(),e.replyContainerScrollAbort=void 0,e.observedReplyContainer=void 0,e.imageLoadAbort?.abort(),e.imageLoadAbort=void 0,e.imageLoadListeners=void 0,e.layoutUpdateRaf!==void 0&&(cancelAnimationFrame(e.layoutUpdateRaf),e.layoutUpdateRaf=void 0)},tn=function(e){xt.set(e,(xt.get(e)??0)+1);const t=_t.get(e);if(t&&It(t),e instanceof HTMLElement){const n=e.shadowRoot,o=n?.querySelector("#expander-contents");if(o){wt(e,o),o.querySelectorAll(".ib-comment-missing-parent").forEach(r=>r.remove());const i=Array.from(o.children).filter(Tt);if(t?.enabled){const r=a=>t.originalOrderByRenderer.get(a)??Number.MAX_SAFE_INTEGER;co(o,[...i].sort((a,s)=>r(a)-r(s)))}i.forEach(r=>{delete r.dataset.ibCommentReplyDepth,delete r.dataset.ibCommentReplyHidden,delete r.dataset.ibCommentReplyCollapsed,r.style.removeProperty("--ib-comment-reply-indent"),r.style.removeProperty("--ib-comment-reply-order"),qt(r,!1),ln(r)})}yt(e)?.removeAttribute("data-ib-comment-reply-collapsed"),n?.querySelector(`#${at}`)?.remove(),Fe(e),e.removeAttribute("data-ib-comment-reply-tree"),on(e,!1),e.style.removeProperty("--ib-comment-reply-indent-step")}Yt.delete(e),_t.delete(e),zt.delete(e)},Wr=function(e){const t=e?.prototype;if(!t||t[Ro])return;const n=w(t,"disconnectedCallback");Object.defineProperty(t,"disconnectedCallback",{configurable:!0,writable:!0,value(...o){let i;try{return n&&(i=Reflect.apply(n,this,o)),i}finally{try{Re(this,!0),le(this)?.stop(),tn(this)}catch(r){console.warn("[Ibili] Failed to clean up reply renderer state.",r)}}}}),Object.defineProperty(t,Ro,{configurable:!0,value:!0})},gt=function(e){if(!e||Yt.has(e))return;const t=xt.get(e)??0;Yt.add(e),requestAnimationFrame(()=>{Yt.delete(e),!(!e?.isConnected||(xt.get(e)??0)!==t)&&Ze(e)})},jr=function(e,t,n){const o=$t(e),i=o?.host instanceof HTMLElement?o.host:null,r=yt(e),a=new Set,s=_=>{_ instanceof HTMLElement&&a.add(_)};s(n),s(i),s(r),s(e);const l="#body, #main, #header, #content, #pictures, #footer, #user-avatar, bili-comment-pictures-renderer, bili-rich-text, img",u=_=>{_.querySelectorAll(l).forEach(s),_.querySelectorAll("*").forEach($=>{$.shadowRoot&&u($.shadowRoot)})};o?u(o):e instanceof HTMLElement&&e.shadowRoot&&u(e.shadowRoot);const y=[...a],f=y.map(_=>`${_.localName}#${_.id||""}`).join("|");if((t.observedTargetsKey!==f||!t.resizeObserver)&&(It(t),t.observedTargetsKey=f,t.resizeObserver=new ResizeObserver(()=>{if(!e?.isConnected){It(t);return}gt(e)}),y.forEach(_=>t.resizeObserver?.observe(_))),t.observedReplyContainer!==n||!t.replyContainerMutationObserver){t.replyContainerMutationObserver?.disconnect();const _=new MutationObserver(j=>{if(!e?.isConnected){_.disconnect();return}const ae=Y=>Y instanceof Element&&(Y.id===ct||!!Y.closest(".ib-comment-missing-parent")||!!Y.closest(`#${ct}`));j.some(({target:Y,addedNodes:Q,removedNodes:G})=>Y instanceof Element&&(Y.id===ct||Y.closest(".ib-comment-missing-parent")||Y.closest(`#${ct}`))?!1:[...Array.from(Q),...Array.from(G)].some(E=>!ae(E)))&&gt(e)});_.observe(n,{childList:!0}),t.replyContainerScrollAbort?.abort();const $=new AbortController;n.addEventListener("scroll",()=>no(e,n),{passive:!0,signal:$.signal}),t.replyContainerScrollAbort=$,t.observedReplyContainer=n,t.replyContainerMutationObserver=_}const h=i??e;if(h instanceof HTMLElement){const _=t.imageLoadAbort??new AbortController;t.imageLoadAbort=_;const $=t.imageLoadListeners??new WeakSet;t.imageLoadListeners=$;const j=()=>gt(e),ae=L=>{L.querySelectorAll("img").forEach(Y=>{Y.complete||$.has(Y)||($.add(Y),Y.addEventListener("load",j,{once:!0,signal:_.signal}),Y.addEventListener("error",j,{once:!0,signal:_.signal}))}),L.querySelectorAll("*").forEach(Y=>{Y.shadowRoot&&ae(Y.shadowRoot)})};ae(h),h.shadowRoot&&ae(h.shadowRoot)}},Ot=function(e,t){let n=e.originalOrderByRenderer.get(t);return n===void 0&&(n=e.nextOriginalOrder,e.nextOriginalOrder+=1,e.originalOrderByRenderer.set(t,n)),n},eo=function(e){const t=e?.ctime;if(t==null||t==="")return null;const n=Number(t);return Number.isFinite(n)?n:null},nn=function(e,t){return e.ctime!==null&&t.ctime!==null&&e.ctime!==t.ctime?e.ctime-t.ctime:e.ctime!==null&&t.ctime===null?-1:e.ctime===null&&t.ctime!==null?1:e.originalOrder-t.originalOrder},Yr=function(e){return e<=0?"0px":e===1?ko:`calc(${Array.from({length:e},()=>ko).join(" + ")})`},to=function(e,t,n){const o=e.clientWidth<=xi?Ri:Ei,i=t.reduce((u,{depth:y})=>Math.max(u,y),0),r=Math.max(i,n??0);if(r<=0)return o;const s=Math.max(0,e.clientWidth-_i)/r,l=t.reduce((u,{node:y})=>{const h=(y.renderer.shadowRoot?.querySelector("#user-avatar")??y.renderer.shadowRoot?.querySelector("bili-avatar"))?.getBoundingClientRect().width??0,_=h>0?h/2:Mo;return Math.max(u,_+So)},Mo+So);return Math.max(l,Math.min(o,s))},Ge=function(){if(!de||de.enableCommentReplyTreeDisplay===!1)return null;const e=de.commentReplyTreeMode;return e==="lineCollapseMain"||e==="lineKeepMain"||e==="indentOnly"?e:de.enableCommentReplyTree===!0?"lineCollapseMain":"lineKeepMain"},Ur=function(){return Ge()!==null&&de?.enableCommentReplyTreeContainer===!0},Vr=function(){const e=Number(de?.commentReplyTreeContainerHeight);return Number.isFinite(e)?Math.min(Ai,Math.max(Ci,e)):Ti},no=function(e,t){if(!(e instanceof HTMLElement))return;if(!e.hasAttribute(Rt)||!t){e.removeAttribute(jt);return}const n=t.scrollHeight>t.clientHeight+1,o=t.scrollTop+t.clientHeight>=t.scrollHeight-1;e.toggleAttribute(jt,n&&!o)},on=function(e,t){e instanceof HTMLElement&&(e.toggleAttribute(Rt,t),t?e.style.setProperty(vn,`${Vr()}px`):(e.style.removeProperty(vn),e.removeAttribute(jt)))},Dt=function(e,t){const o=(e.shadowRoot?.querySelector("#user-avatar")??e.shadowRoot?.querySelector("bili-avatar")??e.querySelector(".ib-comment-missing-parent__avatar"))?.getBoundingClientRect(),i=!!(o&&o.width>0&&o.height>0);if(e.hasAttribute("data-ib-comment-reply-collapsed")){const u=e.getBoundingClientRect(),y=Number.parseFloat(getComputedStyle(e).getPropertyValue("--ib-space-6"))||24,f=u.height>0?u.height:y;if(u.width<=0&&f<=0)return null;const h=u.top+f/2-t.top,_=i?o.left+o.width/2-t.left:u.left+20-t.left,$=i?o.left-t.left:_-12;return{bottom:h,centerX:_,centerY:h,left:$,toggleY:h}}if(!i||!o)return null;const a=e.shadowRoot?.querySelector("#footer")?.getBoundingClientRect(),s=o.bottom-t.top,l=a&&a.height>0?a.top+a.height/2-t.top:s;return{bottom:s,centerX:o.left+o.width/2-t.left,centerY:o.top+o.height/2-t.top,left:o.left-t.left,toggleY:Math.max(s,l)}},$t=function(e){const t=e.getRootNode();return!(t instanceof ShadowRoot)||t.host.localName!=="bili-comment-thread-renderer"?null:t},yt=function(e){const t=$t(e);return t?t.querySelector("#comment")??t.querySelector("bili-comment-renderer"):null},nt=function(e){return e.rpid?`reply:${e.rpid}`:`order:${e.originalOrder}`},At=function(e,t){return`tail:${e}:after:${t}`},wt=function(e,t){t.querySelector(`#${ct}`)?.remove(),$t(e)?.querySelector(`#${ct}`)?.remove()},oo=function(e,t,n,o){let i=!1;n.forEach((r,a)=>{if(i){const l=u=>{o.add(u.renderer),u.children.forEach(l)};l(r);return}if(a>=n.length-1)return;const s=At(t,nt(r));e.collapsedTailKeys.has(s)&&(i=!0)})},Gr=function(e,t,n,o,i){const r=[],a=t.collapsedNodeKeys.has(pt);yt(e)?.toggleAttribute("data-ib-comment-reply-collapsed",i&&a);const s=new Set;oo(t,pt,o,s),n.forEach(({node:l})=>{l.children.length>1&&oo(t,nt(l),l.children,s)}),n.forEach(({depth:l,node:u})=>{const y=l===0?a:r[l-1]===!0,f=u.renderer.hasAttribute("data-ib-ai-hidden"),h=y||s.has(u.renderer),_=t.collapsedNodeKeys.has(nt(u)),$=!h&&!f&&i&&_;u.renderer.toggleAttribute("data-ib-comment-reply-hidden",h),u.renderer.toggleAttribute("data-ib-comment-reply-collapsed",$),r[l]=h||f||_,r.length=l+1})},Kr=function(e,t,n){t.collapsedNodeKeys.has(n)?t.collapsedNodeKeys.delete(n):(xe(e),t.collapsedNodeKeys.add(n)),Ze(e)},Xr=function(e,t,n){t.collapsedTailKeys.has(n)?t.collapsedTailKeys.delete(n):(xe(e),t.collapsedTailKeys.add(n)),Ze(e)},Qr=function(e,t,n,o,i){const r=Qt,a=i/2,s=document.createElementNS(Oe,"g");s.classList.add("ib-comment-reply-tail"),s.setAttribute("role","button"),s.setAttribute("tabindex","0"),s.setAttribute("aria-expanded",String(!n.collapsed)),s.setAttribute("aria-label",ue(n.collapsed));const l=document.createElementNS(Oe,"circle");l.classList.add("ib-comment-reply-tail__node-hit"),l.setAttribute("cx",r(n.x)),l.setAttribute("cy",r(n.y)),l.setAttribute("r",r(o)),s.appendChild(l);const u=document.createElementNS(Oe,"circle");u.classList.add("ib-comment-reply-tail__focus"),u.setAttribute("cx",r(n.x)),u.setAttribute("cy",r(n.y)),u.setAttribute("r",r(o-2)),s.appendChild(u);const y=document.createElementNS(Oe,"circle");y.classList.add("ib-comment-reply-tail__node"),y.setAttribute("cx",r(n.x)),y.setAttribute("cy",r(n.y)),y.setAttribute("r",r(i)),s.appendChild(y);const f=document.createElementNS(Oe,"path");f.classList.add("ib-comment-reply-tail__symbol");const h=`M ${r(n.x-a)} ${r(n.y)} H ${r(n.x+a)}`,_=`M ${r(n.x)} ${r(n.y-a)} V ${r(n.y+a)}`;f.setAttribute("d",n.collapsed?`${h} ${_}`:h),s.appendChild(f);const $=()=>Xr(e,t,n.key);return s.addEventListener("click",j=>{j.preventDefault(),j.stopPropagation(),$()}),s.addEventListener("keydown",j=>{j.key!=="Enter"&&j.key!==" "||(j.preventDefault(),j.stopPropagation(),$())}),s},ro=function(e,t,n,o,i,r){if(o.length<2)return[];let a=o.length;for(let l=0;l<o.length-1;l+=1){const u=At(t,nt(o[l]));if(e.collapsedTailKeys.has(u)){a=l+1;break}}const s=[];if(a<o.length){const l=o[a-1],u=i.get(l);if(u){const y=At(t,nt(l)),f=Math.max(u.bottom+r,u.toggleY);s.push({collapsed:!0,hiddenCount:o.length-a,key:y,x:n.centerX,y:f})}return s}for(let l=0;l<o.length-1;l+=1){const u=o[l],y=o[l+1],f=i.get(u),h=i.get(y);if(!f||!h)continue;const _=h.centerY-f.centerY;if(_<r*2)continue;const $=At(t,nt(u)),j=f.centerY+_/2;s.push({collapsed:!1,hiddenCount:o.length-l-1,key:$,x:n.centerX,y:j})}return s},Jr=function(e,t,n,o,i,r,a){const s=Qt,l=r/2,u=document.createElementNS(Oe,"g");u.classList.add("ib-comment-reply-branch"),u.setAttribute("role","button"),u.setAttribute("tabindex","0"),u.setAttribute("aria-expanded",String(!n.collapsed)),u.setAttribute("aria-label",re(n.collapsed));const y=document.createElementNS(Oe,"path");y.classList.add("ib-comment-reply-branch__line"),y.setAttribute("d",o),u.appendChild(y);const f=document.createElementNS(Oe,"path");f.classList.add("ib-comment-reply-branch__hit"),f.setAttribute("d",o),u.appendChild(f);const h=document.createElementNS(Oe,"circle");h.classList.add("ib-comment-reply-branch__node-hit"),h.setAttribute("cx",s(n.parentAnchor.centerX)),h.setAttribute("cy",s(a)),h.setAttribute("r",s(i)),u.appendChild(h);const _=document.createElementNS(Oe,"circle");_.classList.add("ib-comment-reply-branch__focus"),_.setAttribute("cx",s(n.parentAnchor.centerX)),_.setAttribute("cy",s(a)),_.setAttribute("r",s(i-2)),u.appendChild(_);const $=document.createElementNS(Oe,"circle");$.classList.add("ib-comment-reply-branch__node"),$.setAttribute("cx",s(n.parentAnchor.centerX)),$.setAttribute("cy",s(a)),$.setAttribute("r",s(r)),u.appendChild($);const j=document.createElementNS(Oe,"path");j.classList.add("ib-comment-reply-branch__symbol");const ae=`M ${s(n.parentAnchor.centerX-l)} ${s(a)} H ${s(n.parentAnchor.centerX+l)}`,L=`M ${s(n.parentAnchor.centerX)} ${s(a-l)} V ${s(a+l)}`;if(j.setAttribute("d",n.collapsed?`${ae} ${L}`:ae),u.appendChild(j),n.collapsed&&n.collapseParentBody){const Q=document.createElementNS(Oe,"text");Q.classList.add("ib-comment-reply-branch__author"),Q.setAttribute("x",s(n.parentAnchor.centerX+i+4)),Q.setAttribute("y",s(a)),Q.setAttribute("dominant-baseline","middle"),Q.textContent=n.parentAuthorName||"…",u.appendChild(Q)}const Y=()=>Kr(e,t,n.key);return u.addEventListener("click",Q=>{Q.preventDefault(),Q.stopPropagation(),Y()}),u.addEventListener("keydown",Q=>{Q.key!=="Enter"&&Q.key!==" "||(Q.preventDefault(),Q.stopPropagation(),Y())}),u},Bt=function(e){return!e.renderer.hasAttribute("data-ib-comment-reply-hidden")&&!e.renderer.hasAttribute("data-ib-ai-hidden")},Zr=function(e,t,n,o,i,r){const a=$t(e);if(a?.host instanceof HTMLElement&&a.host.hasAttribute("data-ib-ai-hidden")){wt(e,n);return}const s=e.hasAttribute(Rt),l=n.getBoundingClientRect(),u=s?{height:l.height,left:l.left,top:l.top-n.scrollTop,width:l.width}:a?a.host.getBoundingClientRect():l,y=s?n:a??n;if(u.width<=0||u.height<=0)return;if(a){const N=Mt["bili-comment-thread-renderer"];g(a,N.id,N.css)}const f=o.map(({node:N})=>N),h=new Map;let _=!1;f.forEach(N=>{if(!Bt(N))return;const se=Dt(N.renderer,u);if(se){h.set(N,se);return}_=!0});const $=()=>{const N=t.layoutRetryCount??0;N>=12||(t.layoutRetryCount=N+1,gt(e))};if(a&&!s){const N=yt(e);if(N&&!Dt(N,u)){$();return}}_||(t.layoutRetryCount=0);const j=getComputedStyle(e),ae=Number.parseFloat(j.getPropertyValue("--ib-comment-reply-branch-radius"))||12,L=Number.parseFloat(j.getPropertyValue("--ib-space-3"))||12,Y=Number.parseFloat(j.getPropertyValue("--ib-radius-half"))||6,Q=[],G=[],E=i.filter(Bt),ee=yt(e),De=t.collapsedNodeKeys.has(pt),Le=s?null:ee?Dt(ee,u):null;if(Le&&(E.length>0||De)){let N;if(!De&&E.length>1){const se=ro(t,pt,Le,E,h,L);G.push(...se),N=se.find(Ke=>Ke.collapsed)?.y}Q.push({childAnchors:E.map(se=>h.get(se)).filter(se=>!!se).filter(se=>se.left>Le.centerX),collapsed:De,collapseParentBody:r,key:pt,parentAnchor:Le,parentAuthorName:Ae(ee),trunkExtendY:N})}f.forEach(N=>{if(!Bt(N))return;let se=h.get(N);if(!se){const Ye=Dt(N.renderer,u);Ye&&(se=Ye,h.set(N,Ye))}if(!se||N.children.length===0)return;const Ke=t.collapsedNodeKeys.has(nt(N)),Xt=N.children.filter(Bt);if(Xt.length===0&&!Ke)return;let qo;if(!Ke&&Xt.length>1){const Ye=ro(t,nt(N),se,Xt,h,L);G.push(...Ye),qo=Ye.find(Hi=>Hi.collapsed)?.y}Q.push({childAnchors:Xt.map(Ye=>h.get(Ye)).filter(Ye=>!!Ye).filter(Ye=>Ye.left>se.centerX),collapsed:Ke,collapseParentBody:r,key:nt(N),parentAnchor:se,parentAuthorName:N.authorName??Ae(N.renderer),trunkExtendY:qo})});const je=Q.map(N=>{const se=Ko(N,ae,L);if(!se)return null;const Ke=Nn(N,L);return{branch:N,pathData:se,toggleY:Ke}}).filter(N=>!!N);if(je.length===0&&G.length===0){if(_){$();return}wt(e,n);return}const et=Math.min(0,...je.map(({branch:N})=>N.parentAnchor.centerX-L),...G.map(N=>N.x-L)),$e=Math.min(0,...je.map(({branch:N,toggleY:se})=>Math.min(N.parentAnchor.bottom,se-L)),...G.map(N=>N.y-L)),kt=Math.max(s?0:u.height,...je.flatMap(({branch:N,toggleY:se})=>[N.parentAnchor.centerY,N.parentAnchor.bottom+L*2,se+L,...N.childAnchors.map(Ke=>Ke.centerY)]),...G.map(N=>N.y+L)),Kt=Math.max(1,u.width-et),Bo=Math.max(1,kt-$e),Be=document.createElementNS(Oe,"svg");Be.id=ct,Be.classList.add("ib-comment-reply-tree-guides"),Be.setAttribute("focusable","false"),Be.setAttribute("viewBox",`${et} ${$e} ${Kt} ${Bo}`),Be.setAttribute("preserveAspectRatio","none"),Be.style.left=`${et}px`,Be.style.top=`${$e}px`,Be.style.right="auto",Be.style.bottom="auto",Be.style.width=`${Kt}px`,Be.style.height=`${Bo}px`,je.forEach(({branch:N,pathData:se,toggleY:Ke})=>{Be.appendChild(Jr(e,t,N,se,L,Y,Ke))}),G.forEach(N=>{Be.appendChild(Qr(e,t,N,L,Y))}),wt(e,n),y.appendChild(Be),_&&$()},Tt=function(e){return e.localName==="bili-comment-reply-renderer"||e.localName==="bili-comment-renderer"},ei=function(e){e.querySelectorAll("[data-ib-reply-at-rest]").forEach(t=>{const n=t.dataset.ibReplyAtOriginal;n!==void 0&&(t.textContent=n),delete t.dataset.ibReplyAtRest,delete t.dataset.ibReplyAtOriginal}),e.querySelectorAll("[data-ib-hide-reply-at]").forEach(t=>{const n=t.parentNode;if(n){for(;t.firstChild;)n.insertBefore(t.firstChild,t);n.removeChild(t)}})},ti=function(e){if(e.length===0)return;const t=e[0],n=t.parentNode;if(!n)return;const o=document.createElement("span");o.dataset.ibHideReplyAt="true",o.style.display="none",n.insertBefore(o,t),e.forEach(i=>o.appendChild(i))},io=function(e){for(const t of Array.from(e.childNodes)){if(t.nodeType===Node.TEXT_NODE){if((t.textContent||"").trim())return t;continue}if(t.nodeType!==Node.ELEMENT_NODE)continue;const n=io(t);if(n)return n}return null},rn=function(e){const t=e.data.match(Pi);if(!t)return!1;const n=e.parentNode;if(!n)return!1;const o=t[0],i=e.data.slice(o.length),r=document.createElement("span");if(r.dataset.ibHideReplyAt="true",r.style.display="none",r.textContent=o,i){const a=document.createTextNode(i);n.replaceChild(a,e),n.insertBefore(r,a)}else n.replaceChild(r,e);return!0},ni=function(e){return e instanceof HTMLElement?e.getAttribute("data-type")==="mention"||e.localName==="a"&&(e.textContent||"").trim().startsWith("@")?!0:!!e.querySelector?.('a[data-type="mention"], a[href*="space.bilibili.com"]'):!1},oi=function(e){if(e.querySelector("[data-ib-hide-reply-at], [data-ib-reply-at-rest]")){e.querySelectorAll("[data-ib-hide-reply-at]").forEach(s=>{s.style.display="none"});return}const t=Array.from(e.childNodes).filter(s=>s.nodeType===Node.TEXT_NODE?!!(s.textContent||"").trim():s.nodeType===Node.ELEMENT_NODE);if(t.length===1){const[s]=t;if(s?.nodeType===Node.TEXT_NODE)rn(s);else if(s instanceof HTMLElement){const l=io(s);l&&rn(l)}return}if(t.length<2)return;const n=t[0],o=t[1],i=t[2],r=(n.textContent||"").trimEnd();if(Li.test(r)&&ni(o)){const s=[n,o];if(i&&(i.nodeType===Node.ELEMENT_NODE||i.nodeType===Node.TEXT_NODE)){const l=i,u=l.textContent||"",y=u.match(Ni);if(y){const f=y[0],h=u.slice(f.length);if(l instanceof HTMLElement)l.dataset.ibReplyAtRest="true",l.dataset.ibReplyAtOriginal=u,l.textContent=h;else if(l.nodeType===Node.TEXT_NODE)if(h){const _=document.createTextNode(f),$=document.createTextNode(h),j=l.parentNode;j&&(j.replaceChild($,l),j.insertBefore(_,$),s.push(_))}else s.push(l)}}ti(s);return}n.nodeType===Node.TEXT_NODE&&rn(n)},an=function(e){const t=e.shadowRoot;if(!t)return[];const n=Array.from(t.querySelectorAll("bili-rich-text")),o=[];n.forEach(r=>{const a=r.shadowRoot?.querySelector("#contents");a&&o.push(a)});const i=t.querySelector("#content #contents, #contents");return i&&!o.includes(i)&&o.push(i),o},sn=function(e){const t=En.get(e);t&&(t.disconnect(),En.delete(e))},ri=function(e){sn(e);const t=new MutationObserver(()=>{if(!e.isConnected||!e.hasAttribute("data-ib-hide-reply-at")){sn(e);return}ao(e,!0)}),n=new Set;e.shadowRoot&&n.add(e.shadowRoot),an(e).forEach(o=>{n.add(o);const i=o.getRootNode();i instanceof ShadowRoot&&n.add(i)}),e.shadowRoot?.querySelectorAll("bili-rich-text").forEach(o=>{o.shadowRoot&&n.add(o.shadowRoot)}),n.forEach(o=>{t.observe(o,{childList:!0,subtree:!0,characterData:!0})}),En.set(e,t)},ao=function(e,t){an(e).forEach(n=>{if(!t){ei(n);return}oi(n)})},qt=function(e,t){e.toggleAttribute("data-ib-hide-reply-at",t),ao(e,t),t?ri(e):sn(e)},so=function(e,t){const{authorName:n,messageText:o,parentRpid:i,show:r}=t,a=e.shadowRoot,s=o?.trim()||"",l=r?s?"quote":i?"compact":null:null;if(!a){l||(delete e.dataset.ibParentOffpage,delete e.dataset.ibParentAuthor,delete e.dataset.ibParentRpid);return}let u=a.querySelector(`#${ot}`);if(!l){u?.remove(),delete e.dataset.ibParentOffpage,delete e.dataset.ibParentAuthor,delete e.dataset.ibParentRpid;return}if(e.dataset.ibParentOffpage=l,n?e.dataset.ibParentAuthor=n:delete e.dataset.ibParentAuthor,i?e.dataset.ibParentRpid=i:delete e.dataset.ibParentRpid,g(a,Ii,Oi),!u){u=document.createElement("div"),u.id=ot,u.innerHTML=['<div class="ib-reply-offpage-parent__head">','<span class="ib-reply-offpage-parent__reply-word"></span>','<span class="ib-reply-offpage-parent__at"></span>','<span class="ib-reply-offpage-parent__badge"></span>',"</div>",'<div class="ib-reply-offpage-parent__quote"></div>'].join("");const Q=a.querySelector("bili-rich-text"),G=a.querySelector("#body")??a.querySelector("#main");Q?.parentElement?Q.parentElement.insertBefore(u,Q):G?G.insertAdjacentElement("afterbegin",u):a.appendChild(u)}u.dataset.mode=l;const y=de?.language||"cmn-CN",f=y==="en"?"Reply to":y==="cmn-TW"||y==="jyut"?"回覆":"回复",h=y==="en"?"off-page":y==="cmn-TW"?"不在本頁":y==="jyut"?"唔喺呢頁":"不在本页",_=n?`@${n}`:"@…",$=u.querySelector(".ib-reply-offpage-parent__reply-word"),j=u.querySelector(".ib-reply-offpage-parent__at"),ae=u.querySelector(".ib-reply-offpage-parent__badge"),L=u.querySelector(".ib-reply-offpage-parent__quote");$&&($.textContent=f),j&&(j.textContent=_),ae&&(ae.textContent=h),L&&(l==="quote"?(L.textContent=K(s),L.hidden=!1):(L.textContent="",L.hidden=!0));const Y=n?P(n):`${f} ${_} · ${h}`;u.setAttribute("title",l==="quote"&&s?`${Y}
${s}`:Y)},ln=function(e){so(e,{authorName:null,messageText:null,parentRpid:null,show:!1})},lo=function(e,t,n){const o=new Map(t.map((i,r)=>[i,r]));return e.forEach(i=>{const r=o.get(i);r===void 0?i.style.removeProperty("--ib-comment-reply-order"):i.style.setProperty("--ib-comment-reply-order",String(r))}),n?co(n,t):!1},cn=function(e){return e?.nodeType===Node.COMMENT_NODE&&e.data===""},ii=function(e){if(!Tt(e))return[e];const t=e.previousSibling,n=e.nextSibling;return cn(t)&&cn(n)?[t,e,n]:null},co=function(e,t){const n=[];for(const s of t){if(s.parentNode!==e)return!1;const l=ii(s);if(!l)return!1;n.push(l)}if(n.length<2)return!1;const o=new Set(n.map(s=>s[0]));let i=null;for(const s of Array.from(e.childNodes))cn(s)&&s.nextSibling instanceof HTMLElement&&Tt(s.nextSibling)&&o.has(s)&&(i=s.nextSibling.nextSibling);if(!i)return!1;let r=i.nextSibling;for(;r&&o.has(r);)r=r.nextSibling;let a=!1;for(let s=n.length-1;s>=0;s--){const l=n[s];l[l.length-1].nextSibling!==r&&(l.forEach(u=>e.insertBefore(u,r)),a=!0),r=l[0]}return a},ai=function(e){return e.map((t,n)=>{const o=F(fe(t));return o?`r:${o}`:`i:${n}`}).join("|")},si=function(e,t,n){const o=new Map(e.filter(l=>l.rpid).map(l=>[l.rpid,l])),i=new Map(Array.from(n.querySelectorAll(".ib-comment-missing-parent")).map(l=>[l.dataset.parentRpid,l])),r=new Set,a=de?.language||"cmn-CN",s={en:"Comment not on this page or unavailable","cmn-TW":"評論不在本頁或已遺失",jyut:"留言唔喺呢一頁或已遺失","cmn-CN":"评论不在本页或已丢失"};for(let l=0;l<e.length;l++){const u=e[l],y=u.parentRpid;if(_e(y,u.rootRpid,u.rpid)||!y||o.has(y))continue;const f=t.get(y),h=f?.authorName??C(fe(u.renderer));let _=i.get(y);if(!_){_=document.createElement("div"),_.className="ib-comment-missing-parent",_.dataset.parentRpid=y;const G=document.createElement("div");G.className="ib-comment-missing-parent__body";const E=document.createElement("span");E.className="ib-comment-missing-parent__avatar",E.textContent="?",E.setAttribute("aria-hidden","true");const ee=document.createElement("span");ee.className="ib-comment-missing-parent__text",G.append(E,ee),_.append(G)}const $=s[a]??s["cmn-CN"],j=_.querySelector(".ib-comment-missing-parent__text"),ae=`${h?`@${h} · `:""}${f?.messageText||$}`;j.textContent!==ae&&(j.textContent=ae),_.toggleAttribute("data-cached",!!f?.messageText);const L=_.querySelector(".ib-comment-missing-parent__avatar"),Y=typeof f?.avatarUrl=="string"&&/^(?:https?:)?\/\//.test(f.avatarUrl)?f.avatarUrl:null;if(f?.messageText&&Y){let G=L.querySelector("img");G||(G=document.createElement("img"),G.alt="",L.replaceChildren(G)),G.getAttribute("src")!==Y&&G.setAttribute("src",Y)}else{const G=f?.messageText?h?.slice(0,1)||"·":"?";L.textContent!==G&&(L.textContent=G)}_.parentElement!==n&&n.append(_),r.add(y);const Q={authorName:h,renderer:_,rpid:y,parentRpid:f?.parentRpid??null,rootRpid:f?.rootRpid??u.rootRpid,ctime:f?.ctime??u.ctime,originalOrder:u.originalOrder,children:[],directParentVisible:!0,directParentAuthorName:null,directParentMessageText:null};o.set(y,Q),e.push(Q)}i.forEach((l,u)=>{r.has(u)||l.remove()})},li=function(e,t=new Map){const n=new Map;e.forEach(s=>{s.rpid&&!n.has(s.rpid)&&n.set(s.rpid,s)});const o=[];e.forEach(s=>{const l=zr(s,n,t);if(s.directParentVisible=l.directParentVisible,s.directParentAuthorName=l.directParentAuthorName,s.directParentMessageText=l.directParentMessageText,!s.directParentAuthorName&&s.parentRpid&&!s.directParentVisible){const u=fe(s.renderer);s.directParentAuthorName=C(u)}l.visualParent?l.visualParent.children.push(s):o.push(s)}),o.sort(nn),e.forEach(s=>s.children.sort(nn));const i=[],r=new Set,a=(s,l)=>{r.has(s.renderer)||(r.add(s.renderer),i.push({node:s,depth:Math.min(l,To)}),s.children.forEach(u=>a(u,l+1)))};return o.forEach(s=>a(s,0)),e.filter(s=>!r.has(s.renderer)).sort(nn).forEach(s=>a(s,0)),i},Ze=function(e){const t=e?.shadowRoot;if(!t)return;zt.add(e);const n=Ge(),o=me();Co.get(e)!==o&&(Co.set(e,o),e.requestUpdate?.()),o||ze(e,!0),ke(e);const i=_t.get(e),r=we.get(e),a=le(e);if(a&&Me(e,a),n===null&&!i?.enabled){e.removeAttribute("data-ib-comment-reply-tree"),on(e,!1);return}const s=t.querySelector("#expander-contents");if(!s)return;oe(e);const l=Array.from(s.children).filter(Tt),u=i??ge(e);Zn(ne(e),u),r?.pages.forEach(E=>Jn(u,E)),a?.pages.forEach(E=>Jn(u,E)),ce(e).forEach(E=>u.replyMetaByRpid.delete(E)),l.forEach(E=>Ot(u,E));const y=!!r?.expandAllLoading,f=y?ai(l):"";if(n!==null&&y&&u.enabled&&r?.expandAllLayoutKey===f){oe(e);return}r&&(r.expandAllLayoutKey=y?f:void 0);const h=n!==null,_=n==="lineCollapseMain"||n==="lineKeepMain",$=n==="lineCollapseMain",j=h&&Ur();if(e.toggleAttribute("data-ib-comment-reply-tree",h),on(e,j),j){u.collapsedNodeKeys.delete(pt);const E=At(pt,"");for(const ee of u.collapsedTailKeys)ee.startsWith(E)&&u.collapsedTailKeys.delete(ee)}if(!h){if(It(u),e.style.removeProperty("--ib-comment-reply-indent-step"),wt(e,s),s.querySelectorAll(".ib-comment-missing-parent").forEach(E=>E.remove()),u.collapsedNodeKeys.clear(),u.collapsedTailKeys.clear(),u.enabled){const E=[...l].sort((ee,De)=>Ot(u,ee)-Ot(u,De));lo(l,E,s)}l.forEach(E=>{delete E.dataset.ibCommentReplyDepth,delete E.dataset.ibCommentReplyHidden,delete E.dataset.ibCommentReplyCollapsed,E.style.removeProperty("--ib-comment-reply-indent"),E.style.removeProperty("--ib-comment-reply-order"),qt(E,!1),ln(E)}),delete yt(e)?.dataset.ibCommentReplyCollapsed,u.enabled=!1;return}_||(u.collapsedNodeKeys.clear(),u.collapsedTailKeys.clear()),jr(e,u,s);const ae=l.map(E=>{const ee=fe(E),De=X(E),Le=ht(u,ee,{messageText:De}),je=F(ee)??null,et=pe(ee)??Le?.parentRpid??null,$e=Ee(ee)??Le?.rootRpid??null;return{authorName:ve(ee)??Le?.authorName??null,renderer:E,rpid:je,parentRpid:_e(et,$e,je)?null:et,rootRpid:$e,ctime:eo(ee)??Le?.ctime??null,originalOrder:Ot(u,E),children:[],directParentVisible:!0,directParentAuthorName:null,directParentMessageText:null}});Zn(ne(e),u),ce(e).forEach(E=>u.replyMetaByRpid.delete(E)),si(ae,u.replyMetaByRpid,s);const L=li(ae,u.replyMetaByRpid),Y=L.filter(({depth:E})=>E===0).map(({node:E})=>E);y&&r&&r.frozenTreeIndentStep===void 0&&(r.frozenTreeIndentStep=to(s,L,To));const Q=y&&r?.frozenTreeIndentStep!==void 0?r.frozenTreeIndentStep:to(s,L);e.style.setProperty("--ib-comment-reply-indent-step",`${Q}px`),L.forEach(({depth:E,node:ee})=>{ee.renderer.dataset.ibCommentReplyDepth=String(E),ee.renderer.style.setProperty("--ib-comment-reply-indent",Yr(E))}),Gr(e,u,L,Y,$),lo(ae.map(E=>E.renderer),L.map(({node:E})=>E.renderer),s)&&u.replyContainerMutationObserver?.takeRecords(),L.forEach(({node:E})=>{const ee=!!(E.parentRpid&&!E.directParentVisible),De=!!E.directParentMessageText?.trim(),Le=!!(ee&&(De||E.parentRpid)),je=Le?!0:_&&!ee;qt(E.renderer,je),so(E.renderer,{authorName:E.directParentAuthorName,messageText:E.directParentMessageText,parentRpid:E.parentRpid,show:Le})}),l.forEach(E=>{L.some(({node:ee})=>ee.renderer===E)||(qt(E,!1),ln(E))}),_?Zr(e,u,s,L,Y,$):wt(e,s),no(e,s),oe(e),u.enabled=!0},dn=function(){zt.forEach(e=>{if(!e?.isConnected){Re(e,!0),tn(e);return}Ze(e)})},it=function(){return location.hash.match(Di)?.[1]??null},un=function(){for(;Vt.length>0;){const e=Vt.pop();e!==void 0&&window.clearTimeout(e)}Rn=0},vt=function(e="hash"){if(!it()||Ge()===null)return;if(Vt.length>0&&e!=="immediate"){Ft();return}un();const t=e==="immediate"?[0,50,120,280,500,900,1500,2500,4e3]:[0,100,300,600,1e3,1800,3e3,5e3];Rn=Date.now()+Math.max(...t)+500,t.forEach(n=>{const o=window.setTimeout(()=>{zt.forEach(i=>{const r=_t.get(i);r&&(r.layoutRetryCount=0)}),dn()},n);Vt.push(o)})},Ft=function(){Date.now()>Rn||!it()||Ge()===null||Cn||(Cn=!0,requestAnimationFrame(()=>{Cn=!1,dn()}))},ci=function(e){const t=F(e),n=Ee(e),o=ye(e);if(!t||!o||!(!n||n==="0"||n===t))return;const r=Se(e,t);xn.set(r,o)},di=function(e,t){const n=document.querySelectorAll("bili-comment-user-info");for(let o=0;o<n.length;o+=1){const r=n[o]?.data;if(!r||F(r)!==t)continue;const s=ye(r);if(s)return s}return null},ui=function(e){const t=Ee(e);if(!t||t==="0")return!1;const n=ye(e);if(!n)return!1;const o=Se(e,t);let i=xn.get(o);return i||(i=di(e,t)??void 0,i&&xn.set(o,i)),i===n},pn=function(e,t,n,o,i){if(!e)return null;let r=e.querySelector(`#${t}`);if(!n||!i)return r&&r.remove(),null;if(r||(r=document.createElement("div"),r.id=t,i.insertAdjacentElement("afterend",r)),t==="sex"){const a=Jo(String(o));if(!a)return r.remove(),null;r.style.cssText="display: inline-flex; align-items: center; margin-left: 4px; vertical-align: middle;",r.innerHTML=`<svg viewBox="0 0 24 24" width="14" height="14" fill="${a.color}" style="display: block;"><path d="${a.path}"/></svg>`}else if(t==="location"){r.dataset.ibLocationStyled!=="true"&&(r.style.cssText="display: inline-block; min-width: 3em; box-sizing: border-box; margin-left: 4px; padding: 1px 4px; font-size: 11px; color: var(--ib-ip-tag-text); background-color: var(--ib-ip-tag-bg); border-radius: 3px; text-align: center; vertical-align: middle; line-height: 1.4;",r.dataset.ibLocationStyled="true");const a=String(o);r.textContent!==a&&(r.textContent=a)}else t==="host-tag"&&(r.style.cssText="display: inline-block; margin-left: 4px; padding: 1px 4px; font-size: 11px; font-weight: 500; color: var(--ib-theme-color); background-color: var(--ib-theme-color-10); border-radius: 3px; vertical-align: middle; line-height: 1.4;"),r.textContent=String(o);return r},Ht=function(e,t){const n=fe(e),o=F(n);if(!o)return null;const i=te(n)??X(e)??"";if(!i.trim())return null;const r=t||!!H(e),a=!!(Array.isArray(n?.content?.pictures)&&n.content.pictures.length>0||e.shadowRoot?.querySelector("bili-comment-pictures-renderer"));return{rpid:o,text:i,author:ve(n)??Ae(e)??void 0,isReply:r,likeCount:typeof n?.like=="number"?n.like:void 0,hasPictures:a}},uo=function(e){return typeof e=="string"?e:e instanceof URL?e.href:e.url},po=function(e){if(window.location.hostname!=="search.bilibili.com")return!1;try{const t=new URL(uo(e),window.location.href);return t.hostname==="api.bilibili.com"&&Wo(t.pathname)}catch{return!1}},fo=function(e,t,n){if(!de?.depersonalizeSearchResults)return mt.call(e,t,n);const o={...n,credentials:"omit"};return t instanceof Request?mt.call(e,new Request(t,o)):mt.call(e,t,o)},mo=function(e){try{const t=new URL(e,window.location.href);return t.hostname==="api.bilibili.com"&&t.pathname===$i}catch{return!1}},pi=function(e){let t=null;if(typeof e=="string")t=new URLSearchParams(e);else if(e instanceof URLSearchParams)t=e;else if(e instanceof FormData){const i=new URLSearchParams;e.forEach((r,a)=>{typeof r=="string"&&i.append(a,r)}),t=i}const n=Number(t?.get("aid")||0),o=t?.get("bvid")||"";return{aid:Number.isSafeInteger(n)&&n>0?n:void 0,bvid:o||void 0}},bo=function(e,t){const n=e;n?.code!==0||!n.data?.fav||window.postMessage({type:"IB_VIDEO_TRIPLE",...pi(t)},window.location.origin)},fi=function(e,t){return e.then(n=>n.clone().json()).then(n=>bo(n,t?.body)).catch(()=>{}),e},mi=function(e){try{return Tn&&mo(uo(e))}catch{return!1}},ho=function(){mt||(mt=window.fetch,window.fetch=function(e,t){return mi(e)?fi(mt.call(this,e,t),t):po(e)&&!Lt?Un.then(()=>fo(this,e,t)):po(e)?fo(this,e,t):mt.call(this,e,t)})},bi=function(){if(Tn)return;Tn=!0,ho();const e=XMLHttpRequest.prototype.open,t=XMLHttpRequest.prototype.send,n=new WeakSet;XMLHttpRequest.prototype.open=function(...o){try{mo(String(o[1]))?n.add(this):n.delete(this)}catch{}return e.apply(this,o)},XMLHttpRequest.prototype.send=function(o){return n.has(this)&&this.addEventListener("load",()=>{try{const i=this.responseType==="json"?this.response:this.responseType===""||this.responseType==="text"?JSON.parse(this.responseText):null;bo(i,o)}catch{}},{once:!0}),t.call(this,o)}},go=function(e){try{const t=new URL(e),n=t.hostname.toLowerCase();if(!(n==="bilibili.com"||n==="b23.tv"||n.endsWith(".bilibili.com")||n.endsWith(".b23.tv")))return e;for(const r of Bi)t.searchParams.delete(r);let i=t.toString();return t.searchParams.toString()===""&&(i=i.replace(/\?$/,"")),i}catch{return e}},hi=function(e){const t=e.indexOf("【");if(t===-1)return null;let n=0;for(let o=t;o<e.length;o++)if(e[o]==="【"?n++:e[o]==="】"&&n--,n===0&&o>t)return e.slice(t+1,o);return null},gi=function(e,t,n){const o=hi(e),r=e.match(/(https?:\/\/\S+)/)?.[1];if(r){const a=n?go(r):r;return o&&t?`${o} ${a}`:a}return n?e.replace(/(https?:\/\/\S+)/g,a=>go(a)):e},yi=function(e){const t=Object.keys(e).find(o=>o.startsWith("__reactProps$")||o.startsWith("__reactEventHandlers$"));if(!t)return null;const n=e[t];return n&&typeof n=="object"?n:null},wi=function(e,t,n=!1){const o=e.target;if(!(o instanceof Element))return;const i=o.closest(`[${qi}="true"]`);if(!i)return;const r=[],a=n?e.relatedTarget:null;let s=o;for(;s&&i.contains(s)&&((!n||!(a instanceof Node)||!s.contains(a))&&r.push(s),s!==i);)s=s.parentElement;t==="onMouseEnter"&&r.reverse();for(const l of r){const u=yi(l)?.[t];if(typeof u!="function")continue;const y=new Proxy(e,{get(f,h){if(h==="nativeEvent")return f;if(h==="currentTarget")return l;if(h==="persist")return()=>{};if(h==="isDefaultPrevented")return()=>f.defaultPrevented;if(h==="isPropagationStopped")return()=>f.cancelBubble;if(h==="type"&&n)return t==="onMouseEnter"?"mouseenter":"mouseleave";const _=Reflect.get(f,h,f);return typeof _=="function"?_.bind(f):_}});if(u(y),e.cancelBubble)break}},fn;if(typeof AudioContext<"u")try{fn=Pr()}catch(e){console.warn("[Ibili] Failed to install local loudness control.",e)}const mn=Yo(location.href),bn=mn?Mr():null;if(mn&&bn?.preventMobileRedirect!==!1){const e={appVersion:navigator.appVersion,platform:navigator.platform,userAgent:navigator.userAgent,oscpu:navigator.oscpu},t=jo(e.userAgent),n=(i,r)=>{try{Object.defineProperty(navigator,i,{configurable:!0,get:()=>Pt?r:e[i]})}catch{}};n("userAgent",t.userAgent),n("appVersion",t.appVersion),n("platform",t.platform),t.oscpu&&e.oscpu!==void 0&&n("oscpu",t.oscpu);const o=navigator.userAgentData;if(o){const i=o.mobile,r=o.platform;try{Object.defineProperties(o,{mobile:{configurable:!0,get:()=>Pt?!1:i},platform:{configurable:!0,get:()=>Pt?"Windows":r}})}catch{}}}const yo="dm_three_state_switch",wo=new WeakSet;let vo;const _o=e=>{if(!(!e||typeof e!="object"||wo.has(e)))try{const t=Object.getOwnPropertyDescriptor(e,yo);if(t&&!("value"in t))return;let n=t?.value;Object.defineProperty(e,yo,{configurable:!0,enumerable:t?.enumerable??!1,get:()=>(vo??=de?.skipConciseDanmaku??bn?.skipConciseDanmaku??!0,vo?"false":n),set:o=>{n=o}}),wo.add(e)}catch{}},hn=Object.getOwnPropertyDescriptor(window,"webAbTest");if(mn&&bn?.skipConciseDanmaku!==!1&&(!hn||"value"in hn))try{let e=hn?.value;_o(e),Object.defineProperty(window,"webAbTest",{configurable:!0,enumerable:!0,get:()=>e,set:t=>{e=t,_o(t)}})}catch{}const vi=e=>Array.isArray(e),xo=Symbol("ib-comment-component-patched"),Eo=Symbol("ib-comment-reply-pagination-patched"),Ro=Symbol("ib-comment-replies-disconnect-patched"),gn=new WeakSet,zt=new Set,_t=new WeakMap,xt=new WeakMap,we=new WeakMap,Co=new WeakMap,Wt=new WeakMap,St=new Map,lt=new Map,Ao=64,To=10,_i=150,xi=640,Ei=32,Ri=24,So=4,Mo=12,ko="var(--ib-comment-reply-indent-step, var(--ib-space-8, 32px))",ct="ib-comment-reply-tree-guides",at="ib-comment-expand-all-replies",yn="ib-comment-reply-page-select",dt="ib-comment-reply-page-head",ut="data-ib-comment-expand-all-loading",Et=-2,wn=5,pt="thread-root",Rt="data-ib-comment-reply-container",jt="data-ib-comment-reply-footer-stuck",vn="--ib-comment-reply-container-height",Ci=240,Ai=960,Ti=480,_n="data-ib-comment-emoji-open",Oe="http://www.w3.org/2000/svg",Yt=new WeakSet,Lo=`
    :host-context(#ib-widescreen-root) #footer {
      display: flex !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      min-width: 0 !important;
      max-width: 100% !important;
      column-gap: var(--ib-space-3, 12px) !important;
      row-gap: var(--ib-space-1, 4px) !important;
    }

    :host-context(#ib-widescreen-root) #footer > * {
      flex: 0 0 auto !important;
      width: max-content !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      word-break: keep-all !important;
    }
  `,Mt={"bili-comments-header-renderer":{id:"ib-comment-header-style",css:`
        .bili-comments-bottom-fixed-wrapper > div {
          --_ib-box-bg: var(--ib-comment-bottom-fixed-box-bg);
          --_ib-box-bg-hover: var(--ib-comment-bottom-fixed-box-bg-hover);
          --_ib-box-bg-active: var(--ib-comment-bottom-fixed-box-bg-active);
          --_ib-box-filter: var(--ib-comment-bottom-fixed-box-filter);
          --_ib-box-shadow: var(--ib-comment-bottom-fixed-box-shadow);
          background-color: var(--ib-comment-bottom-fixed-bg, var(--bg1)) !important;
          -webkit-backdrop-filter: var(--ib-comment-bottom-fixed-filter, none);
          backdrop-filter: var(--ib-comment-bottom-fixed-filter, none);
          border-top-color: var(--ib-comment-bottom-fixed-border, var(--Ga2, var(--line_regular))) !important;
          border-radius: var(--ib-comment-bottom-fixed-radius, 0);
          box-shadow: var(--ib-comment-bottom-fixed-shadow, none) !important;
          transition:
            background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
            border-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
            box-shadow var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
        }

        .bili-comments-bottom-fixed-wrapper > div:focus-within {
          --_ib-box-bg: initial;
          --_ib-box-bg-hover: initial;
          --_ib-box-bg-active: initial;
          --_ib-box-filter: none;
          --_ib-box-shadow: none;
          background-color: var(--ib-comment-bottom-fixed-active-bg, var(--ib-comment-bottom-fixed-bg, var(--bg1))) !important;
          -webkit-backdrop-filter: var(--ib-comment-bottom-fixed-active-filter, var(--ib-comment-bottom-fixed-filter, none));
          backdrop-filter: var(--ib-comment-bottom-fixed-active-filter, var(--ib-comment-bottom-fixed-filter, none));
          border-top-color: var(--ib-comment-bottom-fixed-active-border, var(--ib-comment-bottom-fixed-border, var(--Ga2, var(--line_regular)))) !important;
          border-radius: var(--ib-comment-bottom-fixed-active-radius, var(--ib-comment-bottom-fixed-radius, 0));
          box-shadow: var(--ib-comment-bottom-fixed-active-shadow, var(--ib-comment-bottom-fixed-shadow, none)) !important;
        }

        ${Br}
      `},"bili-comment-thread-renderer":{id:"ib-comment-thread-style",css:`
        :host {
          position: relative;
        }

        :is(#comment, bili-comment-renderer)[data-ib-comment-reply-collapsed] {
          box-sizing: border-box;
          height: var(--ib-space-6, 24px) !important;
          min-height: var(--ib-space-6, 24px) !important;
          overflow: hidden !important;
          visibility: hidden !important;
        }

        ${Mn}
        ${qr}
      `},"bili-comment-replies-renderer":{id:"ib-comment-replies-style",css:`
        #spinner {
          background: var(--ib-comment-replies-mask-bg, rgba(var(--bg1_rgb), 0.85)) !important;
        }

        #pagination {
          color: var(--ib-text-3) !important;
        }

        #pagination-head:has(+ #${dt}) {
          display: none !important;
        }

        #${dt} {
          display: inline-flex;
          align-items: center;
          white-space: nowrap;
        }

        ${In}

        /* 分页加载中保留等待光标，覆盖公共禁用态的 not-allowed */
        #${yn}:disabled {
          cursor: wait;
        }

        #view-more:has(> #${at}) {
          display: flex;
          align-items: center;
          column-gap: var(--ib-space-2, 8px);
          width: 100%;
          box-sizing: border-box;
        }

        /* 展开后的按钮属于 Lit 分页列表，用 CSS 排列，不移动其 DOM 节点。 */
        #pagination:has(#pagination-body > [data-idx="${Et}"]) {
          width: 100%;
          box-sizing: border-box;
        }

        #pagination:has(#pagination-body > [data-idx="${Et}"]) #pagination-body {
          display: contents;
        }

        #pagination:has(#pagination-body > [data-idx="${Et}"]) #pagination-foot {
          order: 1;
        }

        #pagination #pagination-body > [data-idx="${Et}"] {
          order: 2;
          flex-shrink: 0;
          margin-inline-start: var(--ib-space-6, 24px);
          margin-inline-end: 0;
        }

        #${at} {
          flex-shrink: 0;
          min-height: var(--ib-space-6, 24px);
          margin-inline-start: var(--ib-space-4, 16px);
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--ib-text-3, var(--text3, #9499a0));
          font: inherit;
          line-height: inherit;
          cursor: pointer;
          white-space: nowrap;
        }

        #${at}:active:not(:disabled) {
          transform: scale(0.98);
        }

        #${at}:focus-visible {
          outline: 2px solid var(--ib-theme-color, #00aeec);
          outline-offset: 2px;
          border-radius: var(--ib-radius-sm, 4px);
        }

        #${at}:disabled {
          color: var(--ib-text-3, var(--text3, #9499a0));
          cursor: wait;
        }

        :host([${ut}]) {
          cursor: wait;
        }

        :host([${ut}]) #spinner {
          display: flex !important;
          opacity: 1 !important;
          visibility: visible !important;
        }

        :host([${ut}]) #expander-contents::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 2147483646;
          background: var(--ib-comment-replies-mask-bg, rgba(var(--bg1_rgb), 0.85));
          pointer-events: auto;
        }

        :host([${ut}]) #expander-contents::after {
          content: '';
          position: sticky;
          bottom: var(--ib-space-4, 16px);
          z-index: 2147483647;
          align-self: center;
          width: var(--ib-space-6, 24px);
          height: var(--ib-space-6, 24px);
          box-sizing: border-box;
          border: 2px solid color-mix(in srgb, var(--ib-theme-color, #00aeec) 25%, transparent);
          border-top-color: var(--ib-theme-color, #00aeec);
          border-radius: 50%;
          animation: ib-comment-expand-all-spin 0.8s linear infinite;
          pointer-events: none;
        }

        @keyframes ib-comment-expand-all-spin {
          to {
            transform: rotate(360deg);
          }
        }

        :host([data-ib-comment-reply-tree]) {
          --ib-comment-reply-branch-radius: var(--ib-radius-lg, 12px);
          --ib-comment-reply-indent-step: var(--ib-space-8, 32px);
        }

        :host([data-ib-comment-reply-tree]) #expander-contents {
          position: relative;
          /*
           * 树序优先连同 repeat 边界注释整段写入 DOM（见 setCommentReplyRendererOrder）；
           * flex order 作为兜底，在识别不到边界时仍保持正确的视觉顺序。
           */
          display: flex;
          flex-direction: column;
          align-items: stretch;
        }

        :host([data-ib-comment-reply-tree]) #expander-contents > :is(bili-comment-reply-renderer, bili-comment-renderer, .ib-comment-missing-parent)[data-ib-comment-reply-depth] {
          box-sizing: border-box;
          display: block;
          padding-inline-start: var(--ib-comment-reply-indent, 0px);
          width: 100%;
          order: var(--ib-comment-reply-order, 0);
        }

        :host([data-ib-comment-reply-tree]) #expander-contents > #expander-footer {
          order: 2147483647;
        }

        :host([data-ib-comment-reply-tree]) #expander-contents > :is(bili-comment-reply-renderer, bili-comment-renderer, .ib-comment-missing-parent)[data-ib-comment-reply-hidden] {
          display: none !important;
        }

        :host([data-ib-comment-reply-tree]) #expander-contents > :is(bili-comment-reply-renderer, bili-comment-renderer, .ib-comment-missing-parent)[data-ib-comment-reply-collapsed] {
          box-sizing: border-box;
          height: var(--ib-space-6, 24px) !important;
          min-height: var(--ib-space-6, 24px) !important;
          overflow: hidden !important;
          visibility: hidden !important;
        }

        /*
         * 展开后的回复树放进固定高度容器，超出时只在容器内滚动，
         * 避免回复很多（尤其「展开全部」）时把整层评论和页面撑得过长。
         */
        :host([${Rt}]) #expander-contents {
          max-height: var(${vn}, 480px);
          overflow-y: auto;
          overflow-x: hidden;
          /*
           * 容器嵌在页面正文流中，不能使用 overscroll-behavior: contain：
           * Chrome 会对未溢出的滚动容器同样生效，指针停在回复区时滚轮会被吞掉；
           * 溢出时滚到边界也无法继续滚动页面。保留默认滚动链。
           */
          /* 滚动条出现/消失都不改变可用宽度，避免缩进与线条被反复重算 */
          scrollbar-gutter: stable;
          /*
           * 吸底收起栏的 z-index 只在容器内比较。B 站吸底评论框（fixed, z-index: 1）
           * 在 DOM 中位于楼层之前，同级比较时会被收起栏/「共 x 条回复」盖住。
           */
          isolation: isolate;
        }

        /* 原生「收起回复」在回复列表末尾；滚动时钉在容器底边保持可达 */
        :host([${Rt}]) #expander-contents > #expander-footer {
          position: sticky;
          bottom: 0;
          z-index: 1;
          transition: background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
        }

        /* 仅在容器溢出且未滚到底部（底栏压在下方回复上）时铺底防叠字，避免未展开的「共 x 条回复」出现实色横条 */
        :host([${Rt}][${jt}]) #expander-contents > #expander-footer {
          /* 宽屏侧栏和原生评论区可有独立底色，不能优先取全局页面背景。 */
          background: var(--ib-comment-sticky-footer-bg, var(--ib-widescreen-sidebar-bg, var(--bg1, var(--ib-bg, #fff))));
          -webkit-backdrop-filter: var(--ib-comment-sticky-footer-filter, none);
          backdrop-filter: var(--ib-comment-sticky-footer-filter, none);
        }

        .ib-comment-missing-parent__body {
          display: flex;
          align-items: flex-start;
          gap: var(--ib-space-2, 8px);
          padding-block: var(--ib-space-3, 12px);
          color: var(--ib-text-2, var(--text2, #61666d));
          font-size: var(--ib-font-size-caption, 12px);
          line-height: var(--ib-line-height-caption, 16px);
          overflow-wrap: anywhere;
        }

        .ib-comment-missing-parent__avatar {
          display: grid;
          place-items: center;
          flex: 0 0 var(--ib-space-6, 24px);
          height: var(--ib-space-6, 24px);
          border-radius: var(--ib-radius-full, 50%);
          background: var(--ib-fill-2, var(--bg2, #f1f2f3));
          overflow: hidden;
        }

        .ib-comment-missing-parent__avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ib-comment-missing-parent[data-cached] .ib-comment-missing-parent__body {
          color: var(--ib-text-1, var(--text1, #18191c));
          font-size: var(--ib-font-size-body, 15px);
          line-height: var(--ib-line-height-body, 24px);
        }

        ${Mn}
      `},"bili-comment-renderer":{id:"ib-comment-renderer-style",css:`
        ${Lo}

        /* 外层主题变量会跨 Shadow DOM 继承，无需等待原生 #body 同步 dark 类。 */
        #body .tag {
          color: var(--ib-comment-tag-color, var(--bili-comment-tag-color)) !important;
          background-color: var(--ib-comment-tag-bg, var(--bili-comment-tag-bg)) !important;
        }

        #body.dark .tag {
          --bili-comment-tag-color: var(--ib-comment-tag-color, var(--bili-comment-tag-color-dark)) !important;
          --bili-comment-tag-bg: var(--ib-comment-tag-bg, var(--bili-comment-tag-bg-dark)) !important;
        }

        #body .tag:empty {
          display: none !important;
        }

        ${jn}
      `},"bili-comment-reply-renderer":{id:"ib-comment-reply-renderer-style",css:`
        ${Lo}
        ${jn}
      `},"bili-comment-action-buttons-renderer":{id:"ib-comment-action-buttons-style",css:`
        :host-context(#ib-widescreen-root),
        :host-context(#ib-widescreen-root) :is(#body, #like, #dislike, #reply, button, span) {
          white-space: nowrap !important;
          word-break: keep-all !important;
        }

        :host-context(#ib-widescreen-root) {
          display: inline-flex !important;
          flex: 0 0 auto !important;
          width: max-content !important;
          min-width: max-content !important;
        }
      `},"bili-comment-box":{id:"ib-comment-box-style",css:`
        /* 工具按钮与编辑框共用边框变量。 */
        #editor:not(:hover):not(.active) {
          border-color: var(--ib-comment-box-border, var(--Ga1)) !important;
        }

        /* 编辑框样式未设置时使用站点默认值。 */
        #editor {
          border-radius: var(--ib-comment-box-radius, 6px) !important;
          -webkit-backdrop-filter: var(--_ib-box-filter, var(--ib-comment-box-filter, none));
          backdrop-filter: var(--_ib-box-filter, var(--ib-comment-box-filter, none));
          box-shadow: var(--_ib-box-shadow, var(--ib-comment-box-shadow, none));
        }

        #editor:not(:hover):not(.active) {
          background-color: var(--_ib-box-bg, var(--ib-comment-box-bg, var(--bg3))) !important;
        }

        #editor:hover:not(.active) {
          background-color: var(--_ib-box-bg-hover, var(--ib-comment-box-bg-hover, var(--ib-comment-box-bg-active, var(--bg1)))) !important;
          border-color: var(--ib-comment-box-border-hover, var(--Ga2)) !important;
        }

        #editor.active {
          background-color: var(--_ib-box-bg-active, var(--ib-comment-box-bg-active, var(--bg1))) !important;
          border-color: var(--ib-comment-box-border-active, var(--Ga2)) !important;
          box-shadow: var(--_ib-box-shadow, var(--ib-comment-box-active-shadow, var(--ib-comment-box-shadow, none)));
        }

        .tool-btn {
          background-color: var(--ib-comment-tool-btn-bg, var(--bg1)) !important;
          border-color: var(--ib-comment-tool-btn-border, var(--ib-comment-box-border, var(--Ga1))) !important;
          border-radius: var(--ib-comment-tool-btn-radius, 4px) !important;
          -webkit-backdrop-filter: var(--_ib-box-filter, var(--ib-comment-tool-btn-filter, none));
          backdrop-filter: var(--_ib-box-filter, var(--ib-comment-tool-btn-filter, none));
          transition:
            background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
            border-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
            color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
        }

        .tool-btn:hover:not(.disabled) {
          background-color: var(--ib-comment-tool-btn-bg-hover, var(--ib-comment-tool-btn-bg, var(--bg1))) !important;
          border-color: var(--ib-comment-tool-btn-border-hover, var(--ib-comment-box-border-hover, var(--Ga2))) !important;
          color: var(--ib-text-1, var(--text1)) !important;
        }

        .tool-btn:active:not(.disabled) {
          background-color: var(--ib-comment-tool-btn-bg-active, var(--ib-comment-tool-btn-bg-hover, var(--bg1))) !important;
        }

        .tool-btn:focus-visible {
          outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
          outline-offset: var(--ib-space-0-5, 2px);
        }

        #pub button {
          border-radius: var(--ib-comment-pub-btn-radius, 4px) !important;
        }

        :is(#pub button, button[data-v-risk="fingerprint"]):not(:hover, :active, .active) {
          background-color: var(--ib-theme-color-60) !important;
        }
      `},"bili-checkbox":{id:"ib-comment-checkbox-style",css:`
        #input:not([checked]) #inner {
          background-color: var(--ib-comment-checkbox-bg, var(--bg1_float)) !important;
          border-color: var(--ib-comment-checkbox-border, var(--text4)) !important;
          border-radius: var(--ib-comment-checkbox-radius, var(--bili-checkbox-border-radius, 2px));
        }

        #input:not([checked]) #inner:hover,
        :host(:hover) #input:not([checked]) #inner {
          background-color: var(--ib-comment-checkbox-bg-hover, var(--ib-comment-checkbox-bg, var(--bg1_float))) !important;
          border-color: var(--ib-comment-checkbox-border-hover, var(--bili-checkbox-checked-color)) !important;
        }

        #input[checked] #inner {
          border-radius: var(--ib-comment-checkbox-radius, var(--bili-checkbox-border-radius, 2px));
        }

        #input:has(input:focus-visible) {
          outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
          outline-offset: var(--ib-space-0-5, 2px);
        }
      `},"bili-comments-vote-card":{id:"ib-vote-card-style",css:`
        :host {
          --option-color: var(--ib-text-1, #18191c) !important;
        }

        /* 投票卡片未设置时使用站点变量。 */
        #card {
          background: var(--ib-comment-vote-card-bg, var(--bg1, #fff)) !important;
          border-color: var(--ib-comment-vote-card-border, var(--Ga2, var(--line_regular, #e3e5e7))) !important;
          box-shadow: none !important;
        }

        #card:hover {
          background: var(--ib-comment-vote-card-bg-hover, var(--ib-comment-vote-card-bg, var(--bg1, #fff))) !important;
          border-color: var(--ib-comment-vote-card-border-hover, var(--ib-comment-vote-card-border, var(--Ga2, var(--line_regular, #e3e5e7)))) !important;
        }
      `}};c(window.history,["pushState"],(...e)=>{window.dispatchEvent(new CustomEvent("pushstate",{detail:e}))}),c(window.history,["replaceState"],(...e)=>{window.dispatchEvent(new CustomEvent("replacestate",{detail:e}))});const Si={en:"OP","cmn-TW":"樓主",jyut:"樓主","cmn-CN":"楼主"},Po={en:{collapse:"Collapse comment and replies",expand:"Expand comment and replies"},"cmn-TW":{collapse:"收合此評論及回覆",expand:"展開此評論及回覆"},jyut:{collapse:"收起呢條評論同回覆",expand:"展開呢條評論同回覆"},"cmn-CN":{collapse:"收起此评论及回复",expand:"展开此评论及回复"}},No={en:{collapse:"Collapse following sibling comments",expand:"Expand following sibling comments"},"cmn-TW":{collapse:"收合後續同層評論",expand:"展開後續同層評論"},jyut:{collapse:"收起後面嘅同層留言",expand:"展開後面嘅同層留言"},"cmn-CN":{collapse:"收起后续同级评论",expand:"展开后续同级评论"}},Io={en:e=>`Reply to @${e} · not on this page`,"cmn-TW":e=>`回覆 @${e} · 不在本頁`,jyut:e=>`回覆 @${e} · 唔喺呢一頁`,"cmn-CN":e=>`回复 @${e} · 不在本页`},Mi=96,xn=new Map;async function ki(e,t){const n=me()?Ne(e):we.get(e);if(!Number.isInteger(t)||t<1||t>D(e)||e.showPagination!==!0||e.showSpinner||n?.loading||n?.expandAllLoading){ke(e);return}const o=Number(e.currentPage)||1,i=Array.isArray(e.list)?e.list.slice():[],r=ne(e),a=le(e);if(a&&(Me(e,a),a.stop()),t===o&&!n?.mergedList){ke(e),qe(e);return}const s=Ie(e);{const l=a?.pages.get(t)??n?.pages.get(t);if(l){const u=ce(e),y=l.filter(h=>!u.has(F(h)??"")),f=n?k(n,y):y;n&&(n.pages.set(t,f),n.currentPage=t,n.mergedList=f,n.allRepliesExpanded=!1),e.currentPage=t,e.list=f,e.requestUpdate?.(),M(e),We(s),ke(e),qe(e);return}}me()&&n&&(n.pageJump={previousPage:o,allRepliesExpanded:n?.allRepliesExpanded});try{const l=e.handleChangePage({idx:t-1,clickable:!0});ke(e),await l;const u=we.get(e);u?.loading&&await u.loading}catch(l){!me()&&e.showPagination===!0&&r===ne(e)&&(e.currentPage=o,e.list=i,e.requestUpdate?.()),console.warn("[Ibili] Failed to change comment reply page.",l)}finally{n&&(n.pageJump=void 0),(!e.isConnected||r!==ne(e))&&s.controller.abort(),We(s),ke(e),r===ne(e)&&Number(e.currentPage)===t&&!e.showSpinner&&qe(e)}}async function Oo(e,t){const n=t.loading;if(n){await n;return}for(let o=0;o<120;o+=1){if(t.loading){await t.loading;return}if(e?.showSpinner===!1)return;await new Promise(i=>window.setTimeout(i,50))}}const Do=new WeakMap,Ut=new WeakMap,Li=/^(?:回复|回覆|Reply(?:\s+to)?)\s*$/i,Pi=/^(?:回复|回覆|Reply(?:\s+to)?)\s*[^\s:：]+\s*[:：]\s*/i,Ni=/^\s*[:：]\s*/,En=new WeakMap,ot="ib-reply-offpage-parent",Ii="ib-reply-offpage-parent-style",Oi=`
    #${ot} {
      display: block;
      box-sizing: border-box;
      margin: 0 0 var(--ib-space-2, 8px);
      padding: 0;
      border: none;
      background: transparent;
      font-size: var(--ib-font-size-caption, 12px);
      line-height: var(--ib-line-height-caption, 16px);
      color: var(--ib-text-3, var(--text3, #9499a0));
    }

    #${ot} .ib-reply-offpage-parent__head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ib-space-1, 4px) var(--ib-space-2, 8px);
      margin: 0;
      font-weight: var(--ib-font-weight-regular, 400);
      color: var(--ib-text-3, var(--text3, #9499a0));
    }

    #${ot} .ib-reply-offpage-parent__reply-word {
      flex: 0 0 auto;
    }

    #${ot} .ib-reply-offpage-parent__at {
      flex: 0 1 auto;
      color: var(--ib-theme-color, #00a1d6);
      font-weight: var(--ib-font-weight-medium, 500);
      word-break: break-all;
    }

    #${ot} .ib-reply-offpage-parent__badge {
      flex: 0 0 auto;
      padding: 0 var(--ib-space-1, 4px);
      border-radius: var(--ib-badge-radius, 9999px);
      border: 1px solid var(--ib-text-3, var(--text3, #9499a0));
      background: transparent;
      font-size: 11px;
      line-height: 16px;
      font-weight: var(--ib-font-weight-regular, 400);
      color: var(--ib-text-3, var(--text3, #9499a0));
    }

    /* 有正文缓存：仅文字下方浅色虚线，不拉满整行 */
    #${ot} .ib-reply-offpage-parent__quote {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      margin: var(--ib-space-1, 4px) 0 0;
      padding: 0;
      border: none;
      background: transparent;
      overflow: hidden;
      font-weight: var(--ib-font-weight-regular, 400);
      color: var(--ib-text-3, var(--text3, #9499a0));
      word-break: break-word;
      text-decoration: underline;
      text-decoration-style: dashed;
      text-decoration-thickness: 1px;
      text-underline-offset: 3px;
      text-decoration-color: color-mix(in srgb, var(--ib-text-3, #9499a0) 45%, transparent);
    }

    #${ot}[data-mode="compact"] .ib-reply-offpage-parent__quote {
      display: none;
    }
  `,Di=/#reply(\d+)/i,Vt=[];let Rn=0,Cn=!1;window.addEventListener("hashchange",()=>{it()?vt("hash"):un()}),window.addEventListener("scroll",Ft,{passive:!0,capture:!0}),window.addEventListener("resize",Ft,{passive:!0}),window.addEventListener("scrollend",Ft,{passive:!0,capture:!0}),it()&&vt("immediate");const ft=Fr({pageT:Xe,onLayoutChanged:e=>{const t=H(e)??ie(e);t&&gt(t)}});let $o=`${location.pathname}${location.search}`;const An=()=>{const e=`${location.pathname}${location.search}`;e!==$o&&($o=e,ft.onNavigation())};if(window.addEventListener("pushstate",An),window.addEventListener("replacestate",An),window.addEventListener("popstate",An),window.customElements){const e=(o,i)=>{if(typeof i!="function")return;if(o==="bili-comment-replies-renderer"&&(B(i),Wr(i)),o==="bili-comment-action-buttons-renderer"){try{I(o,i,a=>{const s=a.shadowRoot,l=Mt[o];s&&l&&g(s,l.id,l.css),p(a)})}catch(a){console.warn(`[Ibili] Failed to patch ${o}.`,a)}return}const r=Mt[o];if(r){try{I(o,i,a=>{const s=a.shadowRoot;if(s){if(g(s,r.id,r.css),o==="bili-comments-header-renderer"&&ft.observeHeader(a),o==="bili-comment-box"){const l=Mt["bili-checkbox"];l&&s.querySelectorAll("bili-checkbox").forEach(u=>{u.shadowRoot&&g(u.shadowRoot,l.id,l.css)})}if(o==="bili-comment-renderer"&&ft.observeRenderer(a,Ht(a,!1)),o==="bili-comment-thread-renderer"){const l=s.querySelector("#comment, bili-comment-renderer");l&&ft.observeRenderer(l,Ht(l,!1));const u=s.querySelector("bili-comment-replies-renderer");u&&(Ze(u),it()&&vt("hash"))}else if(o==="bili-comment-replies-renderer")Ze(a),it()&&vt("hash");else if(o==="bili-comment-box")O(a,s);else if(o==="bili-comment-reply-renderer"){ft.observeRenderer(a,Ht(a,!0));const l=a.getRootNode?.(),u=l instanceof ShadowRoot?l.host:null;u?.localName==="bili-comment-replies-renderer"&&(Ze(u),it()&&vt("hash"))}}})}catch(a){console.warn(`[Ibili] Failed to patch ${o}.`,a)}return}if(o==="bili-comment-pictures-renderer"){try{I(o,i,a=>{const s=a.shadowRoot;if(!s)return;if(de?.adjustCommentImageHeight){const u=s.querySelector("#content");u&&!u.classList.contains("flex")&&u.querySelectorAll("img").forEach(f=>{f.removeAttribute("height"),f.style.height="auto"})}const l=ie(a);l&&gt(l)})}catch(a){console.warn(`[Ibili] Failed to patch ${o}.`,a)}return}if(o==="bili-comment-user-info")try{I(o,i,a=>{const s=a.shadowRoot;if(!s)return;const l=s.querySelector("#user-name");if(!l)return;ci(a.data);const u=H(a);u&&a.data&&Ge()!==null&&ht(ge(u),a.data);const y=Z(a.data),f=!!(de?.showSex&&y),h=pn(s,"sex",f,y,l),_=!!(de?.showCommentHostTag&&ui(a.data)),$=h??l,j=pn(s,"host-tag",_,V(),$),ae=T(a.data),L=!!(de?.showIPLocation&&ae);pn(s,"location",L,ae,j??h??l);const Q=a.getRootNode?.(),G=Q instanceof ShadowRoot?Q.host:null;G instanceof HTMLElement&&(G.localName==="bili-comment-renderer"||G.localName==="bili-comment-reply-renderer")&&ft.observeRenderer(G,Ht(G,G.localName==="bili-comment-reply-renderer"))})}catch(a){console.warn(`[Ibili] Failed to patch ${o}.`,a)}},t=(o,i)=>{try{e(o,i)}catch(r){console.warn(`[Ibili] Failed to patch ${o}.`,r)}};try{const{define:o}=window.customElements;window.customElements.define=new Proxy(o,{apply:(i,r,a)=>{const[s,l]=a;return typeof s=="string"&&t(s,l),Reflect.apply(i,r,a)}})}catch(o){console.warn("[Ibili] Failed to hook customElements.define.",o)}const n=new Set([...Object.keys(Mt),"bili-comment-action-buttons-renderer","bili-comment-reply-renderer","bili-comment-pictures-renderer","bili-comment-user-info"]);for(const o of n)t(o,window.customElements.get(o))}window.addEventListener("message",e=>{if(e.source!==window||!e.data||typeof e.data!="object"||Array.isArray(e.data))return;const{type:t,data:n}=e.data;if(t==="IB_SETTINGS_UPDATE"){const o=Tr(n);if(!o)return;const i=!Lt;de=o,fn?.update({enabled:o.localLoudnessEnabled,target:o.localLoudnessTarget,strength:o.localLoudnessStrength/100}),fn?.setAudioDelayEnabled(o.audioDelayEnabled),Pt=o.preventMobileRedirect,o.observeTripleRequests&&bi(),Lt=!0,ft.updateSettings({enabled:o.enableCommentAiFilter,autoScan:o.commentAiFilterAutoScan,displayMode:o.commentAiFilterDisplayMode,includeReplies:o.commentAiFilterIncludeReplies,batchSize:o.commentAiFilterBatchSize}),dn(),Ge()===null&&un(),it()&&vt(i?"immediate":"hash"),en?.(),en=null}}),window.postMessage({type:"IB_REQUEST_SETTINGS"},window.location.origin);let mt,Tn=!1;const $i="/x/web-interface/archive/like/triple";window.location.hostname==="search.bilibili.com"&&ho();const Bi=["spm_id_from","hcfrom","vd_source","share_source","share_medium","share_plat","share_session_id","share_tag","share_times","unique_k","bbid","ts","from_source","from_spmid","from","buvid","is_story_h5","mid","plat_id","share_from","timestamp","csource","launch_id","-Arouter"],qi="data-ib-react-bridge",Fi={click:"onClick",mousedown:"onMouseDown",mousemove:"onMouseMove",mouseup:"onMouseUp",touchstart:"onTouchStart",touchmove:"onTouchMove",touchend:"onTouchEnd",touchcancel:"onTouchCancel",mouseover:"onMouseEnter",mouseout:"onMouseLeave"};for(const[e,t]of Object.entries(Fi))document.addEventListener(e,n=>wi(n,t,e==="mouseover"||e==="mouseout"),{capture:!0,passive:!1});const Gt=navigator.clipboard;if(Gt?.writeText){const e=Gt.writeText.bind(Gt),t=n=>{if(!de?.enableCleanShareLink||typeof n!="string")return n;const o=/【.+?】\s*https?:\/\//.test(n),i=/https?:\/\/(?:www\.)?bilibili\.com\//.test(n)||/https?:\/\/b23\.tv\//.test(n);if(!o&&!i)return n;const r=de?.cleanShareLinkIncludeTitle??!1,a=de?.cleanShareLinkRemoveTrackingParams!==!1;return gi(n,r,a)};try{Gt.writeText=function(n){let o=n;try{o=t(n)}catch{}return e(o)}}catch{}}}})();

    }).call(globalThis);
  });

// 4) 首页渲染
  whenDocumentElementReady(function () {
    bridge.setRole('content');
    ;(function () {
