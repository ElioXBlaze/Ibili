pe:Function}},emits:["cancel","openImagePreview"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=Mo(),r=O(null),l=O(null),c=O([]),d=O(!1),u=O(!1),m=O("");let f=0,b=!0;const w=H(()=>r.value?.remaining??RT),k=H(()=>!r.value?.nodes.some(C=>C.raw_text.trim())&&!c.value.length);function x(C){m.value="";for(const P of C){if(c.value.length>=X3){m.value=n("moment_card.comment_image_limit",{count:X3});break}if(!P.type.startsWith("image/")){m.value=n("moment_card.comment_image_invalid");continue}if(P.size>IT){m.value=n("moment_card.comment_image_too_large",{size:IT/1024/1024});continue}c.value.push({id:++f,file:P,preview:URL.createObjectURL(P)})}}function _(C){const P=C.target;x(Array.from(P.files||[])),P.value="",r.value?.focus()}function y(C){const P=c.value.find(T=>T.id===C);P&&URL.revokeObjectURL(P.preview),c.value=c.value.filter(T=>T.id!==C)}function v(C,P){o("openImagePreview",c.value.map(T=>T.preview),C,P.currentTarget instanceof HTMLElement?P.currentTarget:null)}async function S(){if(d.value||i.disabled||!r.value)return;if(r.value.sync(),m.value="",w.value<0){m.value=n("moment_card.repost_too_long");return}if(k.value)return;const C=r.value.nodes,P={};for(const T of C)T.type===2&&/^\d+$/.test(T.biz_id)&&(P[T.raw_text.replace(/^@/,"")]??=Number(T.biz_id));d.value=!0;try{const T=await Promise.all(c.value.map(F=>i.upload(F.file)));if(await i.submit({message:C.map(F=>F.raw_text).join("").trim(),atNameToMid:P,pictures:T,syncToDynamic:!i.replyName&&i.canSyncToDynamic&&u.value}),$c.delete(i.draftKey),!b)return;c.value.forEach(F=>URL.revokeObjectURL(F.preview)),c.value=[],u.value=!1,r.value?.setNodes([]),i.replyName&&o("cancel")}catch(T){b&&(m.value=T instanceof Error?T.message:n("moment_card.comment_send_failed"))}finally{b&&(d.value=!1)}}return Ht(()=>{const C=$c.get(i.draftKey);C&&(r.value?.setNodes(C.nodes),c.value=C.files.map(P=>({id:++f,file:P,preview:URL.createObjectURL(P)})))}),ri(()=>{if(b=!1,c.value.forEach(T=>URL.revokeObjectURL(T.preview)),!r.value)return;r.value.sync();const C=r.value.nodes,P=c.value.map(T=>T.file);C.some(T=>T.raw_text.trim())||P.length?($c.size>=50&&!$c.has(i.draftKey)&&$c.delete($c.keys().next().value),$c.set(i.draftKey,{nodes:C,files:P})):$c.delete(i.draftKey)}),(C,P)=>(g(),E("section",{class:_e(["moment-comment-composer",{"is-reply":C.replyName}]),"aria-label":C.replyName?s(n)("moment_card.comment_reply_to",{name:C.replyName}):s(n)("moment_card.comment_send"),onClick:P[5]||(P[5]=ht(()=>{},["stop"])),onKeydown:P[6]||(P[6]=ht(()=>{},["stop"]))},[!C.replyName&&s(a).userInfo.face?(g(),E("img",{key:0,class:"moment-comment-composer__avatar",src:s(a).userInfo.face,alt:""},null,8,UJ)):D("",!0),h("div",zJ,[C.replyName?(g(),E("p",HJ,R(s(n)("moment_card.comment_reply_to",{name:C.replyName})),1)):D("",!0),A(Z3,{ref_key:"editor",ref:r,placeholder:C.placeholder,"max-length":RT,disabled:d.value||C.disabled,autofocus:C.autofocus,"accepts-files":!C.replyName,"toolbar-pinned":d.value||c.value.length>0,onSubmit:S,onPasteFiles:x},{attachments:I(()=>[c.value.length?(g(),E("ul",WJ,[(g(!0),E(ye,null,Ze(c.value,(T,F)=>(g(),E("li",{key:T.id},[h("button",{type:"button",class:"moment-comment-composer__preview","aria-label":s(n)("moment_card.comment_image",{index:F+1}),title:s(n)("moment_card.comment_image",{index:F+1}),onClick:B=>v(F,B)},[h("img",{src:T.preview,alt:""},null,8,jJ)],8,qJ),h("button",{type:"button",class:"moment-comment-composer__remove",disabled:d.value,"aria-label":s(n)("moment_card.comment_image_remove",{index:F+1}),title:s(n)("moment_card.comment_image_remove",{index:F+1}),onClick:B=>y(T.id)},[...P[7]||(P[7]=[h("span",{"i-tabler-x":"","aria-hidden":"true"},null,-1)])],8,KJ)]))),128))])):D("",!0)]),tools:I(()=>[C.replyName?D("",!0):(g(),E("button",{key:0,class:"ib-segment-control__item ib-segment-control__item--icon",type:"button",title:s(n)("moment_card.comment_image_add"),"aria-label":s(n)("moment_card.comment_image_add"),disabled:d.value||C.disabled||c.value.length>=X3,onMousedown:P[0]||(P[0]=ht(()=>{},["prevent"])),onClick:P[1]||(P[1]=T=>l.value?.click())},[...P[8]||(P[8]=[h("span",{"i-tabler-photo":""},null,-1)])],40,GJ)),!C.replyName&&C.canSyncToDynamic?(g(),E("button",{key:1,class:"ib-segment-control__item moment-comment-composer__sync",type:"button",role:"switch","aria-checked":u.value,disabled:d.value||C.disabled,onMousedown:P[2]||(P[2]=ht(()=>{},["prevent"])),onClick:P[3]||(P[3]=T=>u.value=!u.value)},[P[9]||(P[9]=h("span",{class:"moment-comment-composer__sync-track","aria-hidden":"true"},[h("span",{class:"moment-comment-composer__sync-thumb"})],-1)),He(" "+R(s(n)("moment_card.comment_sync_repost")),1)],40,YJ)):D("",!0)]),actions:I(()=>[C.replyName?(g(),ue(so,{key:0,size:"small",disabled:d.value,onClick:P[4]||(P[4]=T=>o("cancel"))},{default:I(()=>[He(R(s(n)("common.operation.cancel")),1)]),_:1},8,["disabled"])):D("",!0),h("span",ZJ,R(s(n)("moment_card.comment_send_keys")),1),A(so,{type:"primary",size:"small",disabled:C.disabled||k.value||w.value<0,"aria-disabled":d.value||C.disabled||k.value||w.value<0,"aria-busy":d.value,title:s(n)("moment_card.comment_send_shortcut"),onClick:S},{default:I(()=>[d.value?(g(),E("span",XJ)):D("",!0),h("span",{class:_e(["ib-submit-label",{"is-hidden":d.value}])},R(s(n)(C.replyName?"moment_card.comment_reply":"moment_card.comment_send")),3)]),_:1},8,["disabled","aria-disabled","aria-busy","title"])]),_:1},8,["placeholder","disabled","autofocus","accepts-files","toolbar-pinned"]),h("input",{ref_key:"fileInput",ref:l,class:"moment-comment-composer__file",type:"file",accept:"image/png,image/jpeg,image/gif,image/webp",multiple:"",tabindex:"-1","aria-hidden":"true",onChange:_},null,544),m.value?(g(),E("p",QJ,R(m.value),1)):D("",!0)])],42,NJ))}}),[["__scopeId","data-v-14fc6b68"]]),JJ=Object.freeze(Object.defineProperty({__proto__:null,default:Q3},Symbol.toStringTag,{value:"Module"}));function eee(e){return String(Math.round(e*100)/100)}function tee(e,t,i){if(t.length===0)return Math.max(e.bottom+i,e.toggleY);const o=t[t.length-1].centerY,n=e.bottom+i,a=o-i;return a<=n?e.bottom+(o-e.bottom)/2:Math.min(Math.max(e.toggleY,n),a)}function iee(e,t,i){const o=eee,{childAnchors:n,collapsed:a,collapseParentBody:r,parentAnchor:l,trunkExtendY:c}=e,d=l.centerX;if(a){if(r)return`M ${o(d)} ${o(l.centerY)}`;const b=BT(e,i),w=l.bottom,k=Math.max(b+i,l.bottom+i*2);return[`M ${o(d)} ${o(w)}`,`V ${o(k)}`].join(" ")}if(n.length===0&&typeof c!="number")return null;const u=[],m=n.map(b=>{const w=b.left-d;if(w<=0)return 0;const k=Math.max(0,b.centerY-l.bottom);return k<=0?0:Math.min(t,w,k)});let f=l.bottom;if(n.length>0){const b=n.length-1,w=n[b],k=m[b];f=w.centerY-k}return typeof c=="number"&&Number.isFinite(c)&&(f=Math.max(f,c)),f>l.bottom+.5&&u.push(`M ${o(d)} ${o(l.bottom)}`,`V ${o(f)}`),n.forEach((b,w)=>{if(b.left-d<=0)return;const x=m[w];if(x<=0){u.push(`M ${o(d)} ${o(b.centerY)}`,`H ${o(b.left)}`);return}u.push(`M ${o(d)} ${o(b.centerY-x)}`,`A ${o(x)} ${o(x)} 0 0 0 ${o(d+x)} ${o(b.centerY)}`,`H ${o(b.left)}`)}),u.length>0?u.join(" "):null}function BT(e,t){const{childAnchors:i,collapsed:o,collapseParentBody:n,parentAnchor:a}=e;return o?n?a.centerY:Math.max(a.bottom+t,a.toggleY):tee(a,i,t)}const oee=["viewBox"],nee=["aria-expanded","aria-label","onClick","onKeydown"],aee=["d"],ree=["d"],see=["cx","cy"],lee=["cx","cy"],cee=["cx","cy"],dee=["d"],OT=st(qe({__name:"MomentCommentTree",props:{rows:{},enabled:{type:Boolean}},emits:["toggle"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=O(),r=O(24),l=O([]),c=O({width:1,height:1});let d=0;function u(){d=0;const f=a.value;if(!f)return;const b=f.getBoundingClientRect();if(!b.width||!b.height)return;const w=Math.max(1,...i.rows.map(v=>Math.min(v.depth,10))),k=Math.max(16,Math.min(24,Math.floor((b.width-150-36)/w)));if(r.value!==k){r.value=k;return}if((c.value.width!==b.width||c.value.height!==b.height)&&(c.value={width:b.width,height:b.height}),!i.enabled){l.value.length&&(l.value=[]);return}const x=new Map;for(const v of Array.from(f.querySelectorAll("[data-comment-id]"))){const S=v.querySelector("[data-comment-avatar]");if(!S)continue;const C=S.getBoundingClientRect(),P=v.querySelector("footer")?.getBoundingClientRect(),T=i.rows.find(B=>B.comment.id===v.dataset.commentId),F=C.top+C.height/2-b.top;x.set(v.dataset.commentId,{bottom:T?.hideBody?F:C.bottom-b.top,centerX:C.left+C.width/2-b.left,centerY:F,left:C.left-b.left,toggleY:P?P.top+P.height/2-b.top:F})}const _=[];for(const v of i.rows){const S=x.get(v.comment.id);if(!v.hasChildren||!S)continue;const C=i.rows.filter(F=>F.parentId===v.comment.id).map(F=>x.get(F.comment.id)).filter(F=>!!(F&&F.left>S.centerX)),P={key:v.comment.id,parentAuthorName:v.comment.author,parentAnchor:S,childAnchors:C,collapsed:v.collapsed,collapseParentBody:v.hideBody},T=iee(P,12,12);T&&_.push({row:v,path:T,x:S.centerX,y:BT(P,12)})}const y=v=>v.map(S=>[S.row.comment.id,S.row.collapsed,S.path,S.x,S.y]);(_.some((v,S)=>Wi(v.row.comment)!==Wi(l.value[S]?.row.comment))||JSON.stringify(y(_))!==JSON.stringify(y(l.value)))&&(l.value=_)}function m(){d||(d=requestAnimationFrame(u))}return Yn(a,m),Ee(()=>[i.rows,i.enabled],m,{deep:!0,flush:"post"}),Ht(m),gd(m),ri(()=>cancelAnimationFrame(d)),(f,b)=>(g(),E("section",{ref_key:"container",ref:a,class:"moment-comment-tree",style:dt({"--ib-comment-reply-indent-step":`${r.value}px`}),onLoadCapture:m},[hi(f.$slots,"default",{},void 0,!0),f.enabled?(g(),E("svg",{key:0,class:"ib-comment-reply-tree-guides",viewBox:`0 0 ${c.value.width} ${c.value.height}`,preserveAspectRatio:"none",focusable:"false"},[(g(!0),E(ye,null,Ze(l.value,w=>(g(),E("g",{key:w.row.comment.id,class:"ib-comment-reply-branch",role:"button",tabindex:"0","aria-expanded":!w.row.collapsed,"aria-label":s(n)(w.row.collapsed?"moment_card.expand_comment_thread":"moment_card.collapse_comment_thread"),onClick:ht(k=>o("toggle",w.row.comment),["stop","prevent"]),onKeydown:[Io(ht(k=>o("toggle",w.row.comment),["stop","prevent"]),["enter"]),Io(ht(k=>o("toggle",w.row.comment),["stop","prevent"]),["space"])]},[h("path",{class:"ib-comment-reply-branch__line",d:w.path},null,8,aee),h("path",{class:"ib-comment-reply-branch__hit",d:w.path},null,8,ree),h("circle",{class:"ib-comment-reply-branch__node-hit",cx:w.x,cy:w.y,r:"12"},null,8,see),h("circle",{class:"ib-comment-reply-branch__focus",cx:w.x,cy:w.y,r:"10"},null,8,lee),h("circle",{class:"ib-comment-reply-branch__node",cx:w.x,cy:w.y,r:"6"},null,8,cee),h("path",{class:"ib-comment-reply-branch__symbol",d:`M ${w.x-3} ${w.y} H ${w.x+3}${w.row.collapsed?` M ${w.x} ${w.y-3} V ${w.y+3}`:""}`},null,8,dee)],40,nee))),128))],8,oee)):D("",!0)],36))}}),[["__scopeId","data-v-259ebdbb"]]),uee=Object.freeze(Object.defineProperty({__proto__:null,default:OT},Symbol.toStringTag,{value:"Module"})),mee=1200,pee=2,fee=4,bee=500;function gee(e){return e?/HTTP (?:429|5\d\d)\b|timed out/iu.test(e):!1}function hee(e){return new Promise(t=>setTimeout(t,e))}const Ar=new Map;function _b(){const e=p.value;return`${[...e.commentAiFilterDimensions||[]].sort().join(",")}|${e.commentAiFilterCustomPrompt.trim()}`}function Mv(e,t,i,o){const n=i?.trim()??"";return`${e}
${o?"R":"M"}
${n}
${t}`}function vee(e,t){if(Ar.has(e)&&Ar.delete(e),Ar.set(e,t),Ar.size>mee){const i=Ar.keys().next().value;i!==void 0&&Ar.delete(i)}}function J3(e){if(!e?.length){Ar.clear();return}const t=_b();for(const i of e){const o=m0(i.text);o&&Ar.delete(Mv(t,o,i.author,i.isReply))}}function _ee(e,t,i){const o=m0(e);if(!o)return;const n=Mv(_b(),o,t,i),a=Ar.get(n);if(a)return Ar.delete(n),Ar.set(n,a),a}async function e4(e,t){if(!e.length)return{ok:!0,results:[]};const i=_b(),o=new Map,n=[],a=new Map,r=[],l=p.value.commentAiFilterDimensions||[];for(const _ of e){const y=m0(_.text);if(!y){const P={id:_.id,lowQuality:!1};o.set(_.id,P),n.push(P);continue}const v=xU(_,l);if(v){o.set(_.id,v),n.push(v);continue}const S=Mv(i,y,_.author,_.isReply);if(!t?.bypassCache){const P=Ar.get(S);if(P){const T={id:_.id,lowQuality:P.lowQuality,category:P.category,reason:P.reason};o.set(_.id,T),n.push(T);continue}}const C=a.get(S);C?C.push(_):(a.set(S,[_]),r.push({..._,text:y}))}if(n.length>0&&t?.onChunkResult?.(n),!r.length)return{ok:!0,results:e.map(_=>o.get(_.id)).filter(_=>!!_)};const c=A1(p.value.commentAiFilterBatchSize),d=[];for(let _=0;_<r.length;_+=c)d.push(r.slice(_,_+c));let u,m=0;async function f(_){let y=await Fo(LS,{comments:_,context:t?.context});return y&&!y.ok&&gee(y.error)&&(await hee(bee),y=await Fo(LS,{comments:_,context:t?.context})),y}async function b(){for(;m<d.length;){const _=m;m+=1;const y=d[_];if(y?.length)try{const v=await f(y);if(!v||!v.ok){u=v?.error||"AI classification failed.";continue}const S=new Map(v.results.map(P=>[P.id,P])),C=[];for(const P of y){const T=S.get(P.id)??{id:P.id,lowQuality:!1},F={lowQuality:T.lowQuality,category:T.category,reason:T.reason},B=Mv(i,P.text,P.author,P.isReply);vee(B,F);const L=a.get(B)??[P];for(const q of L){const K={id:q.id,lowQuality:T.lowQuality,category:T.category,reason:T.reason};o.set(q.id,K),C.push(K)}}C.length>0&&t?.onChunkResult?.(C)}catch(v){u=v instanceof Error?v.message:String(v)}}}const k=Math.min(c===1?fee:pee,d.length);await Promise.all(Array.from({length:k},()=>b()));const x=e.map(_=>o.get(_.id)).filter(_=>!!_);return{ok:!u,results:x,error:u}}function yee(e){return Fo(bU,e?{config:e}:{})}const wee=350;function kee(e){return e.content.map(t=>t.text).join("")}function See(e,t,i){const o=H(()=>p.value.enableCommentEnhancements&&p.value.enableCommentAiFilter),n=H(()=>p.value.commentAiFilterDisplayMode),a=H(()=>p.value.commentAiFilterAutoScan),r=H(()=>p.value.commentAiFilterIncludeReplies),l=O(!1),c=O(!1),d=O(""),u=ci(new Map),m=ci(new Map),f=ci(new Set),b=ci(new Set),w=ci(new Set),k=ci(new Set);let x=0,_,y=null,v=new WeakSet;function S(){y?.disconnect(),y=null,v=new WeakSet,w.clear()}function C(){const ie=i?.value;if(!ie||!t.expanded||!o.value||typeof IntersectionObserver>"u"){S();return}y||(y=new IntersectionObserver(Y=>{for(const X of Y){const te=X.target.dataset.commentId;te&&(X.isIntersecting?w.add(te):w.delete(te))}},{root:ie,rootMargin:"80px 0px",threshold:.01}));const ee=Array.from(ie.querySelectorAll("[data-comment-id]"));for(const Y of ee)v.has(Y)||(v.add(Y),y.observe(Y))}function P(ie){return!i||typeof IntersectionObserver>"u"?!0:w.has(ie)}const T=H(()=>{const ie=[],ee=new Set,Y=(X,te)=>{if(!X.id||ee.has(X.id))return;const be=kee(X);m0(be)&&(ee.add(X.id),ie.push({id:X.id,author:X.author||void 0,text:be,isReply:te,likeCount:X.likeCount,hasPictures:X.pictures.length>0}))};for(const X of t.comments)if(Y(X,!1),r.value){const te=X.repliesExpanded&&X.replyPage>0?X.replies:X.hotReplies;for(const be of te)Y(be,!0)}return ie}),F=H(()=>T.value.filter(ie=>P(ie.id)&&!u.has(ie.id)&&!k.has(ie.id))),B=H(()=>{if(!o.value||l.value)return 0;let ie=0;for(const ee of T.value)b.has(ee.id)||u.get(ee.id)?.lowQuality&&(ie+=1);return ie});function L(ie){for(const ee of ie){if(u.has(ee.id))continue;const Y=_ee(ee.text,ee.author,ee.isReply);Y&&u.set(ee.id,{id:ee.id,lowQuality:Y.lowQuality,category:Y.category,reason:Y.reason})}}function q(ie){if(!o.value||l.value)return null;if(b.has(ie))return"passed";if(k.has(ie))return"analyzing";const ee=u.get(ie);return ee?ee.lowQuality?"flagged":"passed":m.has(ie)?"error":null}function K(ie){return m.get(ie)??""}async function M(ie){if(!o.value||l.value)return;const ee=T.value.find(X=>X.id===ie);if(!ee||k.has(ie))return;const Y=x;m.delete(ie),k.add(ie),c.value=!0;try{const X=await e4([ee],{context:{title:e.title||e.author.name||"",source:"moments"},bypassCache:!0});if(Y!==x)return;for(const te of X.results)u.set(te.id,te),m.delete(te.id);!X.ok&&X.error&&!u.has(ie)&&m.set(ie,X.error)}catch(X){Y===x&&m.set(ie,X instanceof Error?X.message:String(X))}finally{k.delete(ie),Y===x&&(c.value=k.size>0)}}function $(ie){if(!o.value||l.value||b.has(ie))return;const ee=u.get(ie);return ee?.lowQuality?ee:void 0}function G(ie){return!!$(ie)&&n.value==="hide"}function N(ie){return!!$(ie)&&n.value==="collapse"&&!f.has(ie)}function W(ie){return f.has(ie)}function V(ie){f.has(ie)?f.delete(ie):f.add(ie)}function z(ie){b.add(ie)}async function Z(ie=!1){if(!o.value)return;l.value=!1,d.value="",ie?(x+=1,u.clear(),m.clear(),b.clear(),k.clear(),J3(T.value)):L(T.value);const ee=T.value.filter(te=>P(te.id)),Y=ie?ee:[...F.value];if(!Y.length)return;const X=x;for(const te of Y)k.add(te.id),m.delete(te.id);c.value=!0;try{const te=await e4(Y,{context:{title:e.title||e.author.name||"",source:"moments"},bypassCache:ie,onChunkResult:be=>{if(X===x)for(const we of be)u.set(we.id,we),m.delete(we.id),k.delete(we.id)}});if(X!==x)return;for(const be of te.results)u.set(be.id,be),m.delete(be.id);if(!te.ok&&te.error){d.value=te.error;for(const be of Y)u.has(be.id)||m.set(be.id,te.error)}}catch(te){if(X===x){const be=te instanceof Error?te.message:String(te);d.value=be;for(const we of Y)u.has(we.id)||m.set(we.id,be)}}finally{for(const te of Y)k.delete(te.id);X===x&&(c.value=k.size>0)}}function ae(){l.value=!l.value,!l.value&&a.value&&Z(!1)}function de(){clearTimeout(_),!(!t.expanded||!o.value||l.value||!a.value)&&(L(T.value),F.value.length&&(_=setTimeout(()=>{_=void 0,t.expanded&&o.value&&!l.value&&a.value&&Z(!1)},wee)))}return Ee(_b,()=>{x+=1,u.clear(),k.clear(),d.value="",c.value=!1,de()}),Ee(()=>[t.expanded,o.value,i?.value,T.value.map(ie=>ie.id).join(",")],()=>{Pt(()=>C())},{immediate:!0}),Ee(()=>[t.expanded,o.value,l.value,a.value,F.value.map(ie=>ie.id).join(",")],()=>{de()},{immediate:!0}),ri(()=>{clearTimeout(_),S(),x+=1}),{enabled:o,displayMode:n,autoScan:a,paused:l,scanning:c,error:d,eligibleComments:T,unscannedComments:F,flaggedCount:B,getCommentAiStatus:q,getCommentError:K,retryComment:M,getFlaggedVerdict:$,isCommentHidden:G,isCommentCollapsed:N,isCommentExpanded:W,toggleExpand:V,dismissComment:z,togglePaused:ae,scanNow:Z}}function Pee(e){return new Promise((t,i)=>{const o=new FileReader;o.onload=()=>t(String(o.result)),o.onerror=()=>i(o.error),o.readAsDataURL(e)})}function Cee(e,t,i,o){const{t:n}=At(),a=$o();let r=!1;!t.comments.length&&!t.page&&(p0.value===0||p0.value===1)&&(t.sort=p0.value),qn(()=>{r=!0,t.comments=[],t.target=void 0,t.page=0,t.loading=!1,t.error="",t.done=!1,t.scrollTop=0,t.inputDisabled=!1,t.rootPlaceholder="",t.childPlaceholder="",t.replyTarget=void 0});async function l(){if(t.target)return t.target;if(e.commentTarget)return t.target=e.commentTarget;const v=await it.moment.getMomentDetail({id:e.id});if(r)return;const S=v?.data?.item?.basic;if(v?.code!==0||!S?.comment_id_str||!(Number(S.comment_type)>0))throw new Error(n("moment_card.comments_unavailable"));return t.target={oid:String(S.comment_id_str),type:Number(S.comment_type)},t.target}async function c(){if(!(r||!t.expanded||t.loading||t.done)){t.loading=!0,t.error="";try{const v=await l();if(r||!v)return;const S=t.page+1,C=await it.moment.getMomentComments({...v,pn:S,sort:t.sort});if(r)return;if(C?.code!==0||!C.data)throw new Error(C?.message||n("moment_card.comments_load_failed"));const P=C.data;S===1&&(t.inputDisabled=!!P.control?.input_disable,t.rootPlaceholder=P.control?.root_input_text||"",t.childPlaceholder=P.control?.child_input_text||""),t.comments=G3(t.comments,K3(P.replies)),t.page=S,t.done=LT(P,S)}catch(v){r||(t.error=v instanceof Error?v.message:n("moment_card.comments_load_failed"))}finally{r||(t.loading=!1)}}}async function d(v,S=!0){r||t.loading||t.sort===v||(t.sort=v,S&&(p0.value=v),t.comments=[],t.page=0,t.done=!1,t.error="",t.scrollTop=0,await c())}async function u(v){if(!(r||v.repliesLoading||v.repliesDone||!t.target)){v.repliesLoading=!0,v.repliesError="";try{const S=v.replyPage+1,C=await it.moment.getMomentCommentReplies({...t.target,root:v.id,pn:S});if(r)return;if(C?.code!==0||!C.data)throw new Error(C?.message||n("moment_card.comments_load_failed"));const P=C.data,T=G3([...v.hotReplies,...v.replies],K3(P.replies),!0);v.replies=G3(v.replies,T,S===1),v.replyPage=S,v.repliesDone=LT(P,S),P.page?.count!==void 0&&(v.replyCount=Math.max(0,Number(P.page.count)||0))}catch(S){r||(v.repliesError=S instanceof Error?S.message:n("moment_card.comments_load_failed"))}finally{r||(v.repliesLoading=!1)}}}function m(v){r||(v.repliesExpanded=!v.repliesExpanded,v.collapsed=!1,v.repliesExpanded&&(v.replyPage||u(v)))}async function f(v){if(r||v.liking||!t.target)return;const S=xi();if(!S||!Ci()){a.warning(n("common.please_log_in_first"));return}v.liking=!0;const C=!v.liked;try{const P=await it.moment.setMomentCommentLike({...t.target,rpid:v.id,action:C?1:0,csrf:S});if(r)return;if(P?.code!==0)throw new Error(P?.message||n("moment_card.comment_like_failed"));v.liked=C,v.likeCount=Math.max(0,v.likeCount+(C?1:-1))}catch(P){r||a.error(P instanceof Error?P.message:n("moment_card.comment_like_failed"))}finally{r||(v.liking=!1)}}function b(){const v=xi();if(!v||!Ci())throw new Error(n("common.please_log_in_first"));return v}async function w(v){const S=b(),C=await it.moment.uploadMomentCommentImage({file_up:await Pee(v),file_name:v.name||"image",csrf:S});if(C?.code!==0||!C.data?.image_url)throw new Error(C?.message||n("moment_card.comment_image_upload_failed"));return{img_src:String(C.data.image_url),img_width:Number(C.data.image_width)||0,img_height:Number(C.data.image_height)||0,img_size:Number(C.data.img_size)||v.size/1024}}async function k(v,S){const C=b(),P=await l();if(r||!P)return;const T=S&&S.comment!==S.root,F=await it.moment.addMomentComment({...P,root:S?.root.id||"",parent:S?.comment.id||"",message:T?`回复 @${S.comment.author} :${v.message}`:v.message,at_name_to_mid:Object.keys(v.atNameToMid).length?JSON.stringify(v.atNameToMid):"",pictures:v.pictures.length?JSON.stringify(v.pictures):"",sync_to_dynamic:v.syncToDynamic&&!S?1:"",csrf:C});if(F?.code!==0)throw new Error(F?.message||n("moment_card.comment_send_failed"));i?.(1),v.syncToDynamic&&!S&&o?.();const B=F.data?.reply;if(r||!B)return;const L=AT(B);if(!L.id)return;if(!S){t.comments=[L,...t.comments.filter(K=>K.id!==L.id)];return}const{root:q}=S;q.hotReplies=[...q.hotReplies.filter(K=>K.id!==L.id),L],q.replyPage>0&&(q.replies=[...q.replies.filter(K=>K.id!==L.id),L]),q.replyCount++,q.collapsed=!1,S.comment!==q&&(S.comment.collapsed=!1)}async function x(v,S){if(!(r||v.deleting||!t.target)){v.deleting=!0;try{const C=await it.moment.deleteMomentComment({...t.target,rpid:v.id,csrf:b()});if(r)return;if(C?.code!==0)throw new Error(C?.message||n("moment_card.comment_delete_failed"));!S||S===v?(t.comments=t.comments.filter(P=>P!==v),t.replyTarget?.root===v&&(t.replyTarget=void 0),i?.(-1-v.replyCount)):(S.hotReplies=S.hotReplies.filter(P=>P!==v),S.replies=S.replies.filter(P=>P!==v),S.replyCount=Math.max(0,S.replyCount-1),t.replyTarget?.comment===v&&(t.replyTarget=void 0),i?.(-1))}catch(C){r||a.error(C instanceof Error?C.message:n("moment_card.comment_delete_failed"))}finally{r||(v.deleting=!1)}}}function _(v){r||(t.replyTarget=v)}function y(v){!r&&t.expanded&&(t.scrollTop=v)}return{loadComments:c,changeSort:d,loadReplies:u,toggleReplies:m,toggleLike:f,uploadImage:w,addComment:k,deleteComment:x,setReplyTarget:_,saveScrollPosition:y}}const xee=["aria-label"],Eee={class:"moment-comments__toolbar"},Tee=["aria-label"],Aee=["data-active","aria-pressed","disabled","onClick"],Lee={key:0,class:"moment-comments__ai-toolbar"},$ee=["aria-pressed","title"],Mee={key:0,"i-svg-spinners:ring-resize":"","aria-hidden":"true"},Ree={key:1,"i-tabler-sparkles":"","aria-hidden":"true"},Iee=["aria-label","aria-busy"],Bee={key:1,class:"moment-comments__login"},Oee=["data-comment-id"],Dee={class:"moment-comments__author moment-comments__missing"},Fee={key:0},Vee=["title"],Nee={class:"moment-comments__author"},Uee=["href"],zee={class:"moment-comments__avatar","data-comment-avatar":""},Hee=["src"],Wee={key:1,"i-tabler-user":"","aria-hidden":"true"},qee=["fill","aria-label"],jee=["d"],Kee={key:3,class:"moment-comments__host"},Gee={key:4,class:"moment-comments__location"},Yee=["title","aria-label","onClick"],Zee=["title","aria-label"],Xee={key:0,class:"moment-comments__ai-banner"},Qee=["title"],Jee={class:"moment-comments__ai-banner-tag"},ete={class:"moment-comments__ai-banner-reason"},tte={class:"moment-comments__ai-banner-actions"},ite=["onClick"],ote=["onClick"],nte={class:"moment-comments__content"},ate=["src","alt","title"],rte=["href","title"],ste={key:0,class:"moment-comments__pictures"},lte=["aria-label","onClick"],cte=["src"],dte={class:"moment-comments__meta"},ute=["datetime"],mte={class:"moment-comments__actions"},pte=["aria-label","aria-pressed","aria-busy","aria-disabled","onClick"],fte={key:0,"i-svg-spinners:ring-resize":"","aria-hidden":"true"},bte=["aria-expanded","onClick"],gte=["aria-busy","aria-disabled","onClick"],hte={key:0,"i-svg-spinners:ring-resize":"","aria-hidden":"true"},vte={key:1,"i-tabler-trash":"","aria-hidden":"true"},_te={key:0,class:"moment-comments__more-replies"},yte={key:0,role:"alert"},wte=["aria-disabled","aria-busy","onClick"],kte=["aria-expanded","onClick"],Ste={class:"moment-comments__status","aria-live":"polite"},Pte={key:0,role:"alert"},Cte={key:1},xte={key:2},Ete={key:3},Tte={class:"moment-comments__footer"},DT=st(qe({__name:"MomentComments",props:{moment:{},state:{}},emits:["collapse","ready","openImagePreview","countChange","reposted"],setup(e,{expose:t,emit:i}){const o=i,{t:n}=At(),a=Mo(),{loadComments:r,changeSort:l,loadReplies:c,toggleReplies:d,toggleLike:u,uploadImage:m,addComment:f,deleteComment:b,setReplyTarget:w,saveScrollPosition:k}=Cee(e.moment,e.state,se=>o("countChange",se),()=>o("reposted")),x=O(),_=See(e.moment,e.state,x),{reset:y}=Uj(x,r,{distance:80,canLoadMore:()=>e.state.expanded&&!e.state.loading&&!e.state.done&&!e.state.error}),v=[{value:1,label:"moment_card.comments_sort_hot"},{value:0,label:"moment_card.comments_sort_latest"}];function S(se){e.state.loading||e.state.sort===se||(l(se),x.value&&(x.value.scrollTop=0))}const C=H(()=>p.value.enableCommentReplyTreeDisplay),P=H(()=>p.value.commentReplyTreeMode),T=H(()=>e.state.comments.filter(se=>!_.isCommentHidden(se.id)).map(se=>{const ge=iJ(se,C.value,P.value),ce=new Set,U=ge.filter(fe=>fe.parentId&&ce.has(fe.parentId)||!fe.comment.missing&&_.isCommentHidden(fe.comment.id)?(ce.add(fe.comment.id),!1):!0),oe=new Set(U.map(fe=>fe.parentId).filter(fe=>!!fe)),le=U.map(fe=>({...fe,hasChildren:fe.collapsed?fe.hasChildren:oe.has(fe.comment.id)}));return{root:se,rows:le}}));function F(){if(!_.paused.value&&!_.scanning.value&&_.error.value){_.scanNow(!1);return}if(!_.paused.value&&!_.autoScan.value&&_.unscannedComments.value.length>0){_.scanNow(!1);return}_.togglePaused()}const B=H(()=>a.isLogin?String(Ci()||""):""),L=H(()=>`${B.value}:${e.moment.id}`),q=O("");let K;function M(se,ge){const ce=e.state.replyTarget;if(ce?.root===se&&ce.comment===ge){w();return}w({root:se,comment:ge}),Pt(()=>x.value?.querySelector(".moment-comment-composer.is-reply")?.scrollIntoView({block:"nearest"}))}function $(se,ge){if(clearTimeout(K),q.value!==se.id){q.value=se.id,K=setTimeout(()=>q.value="",4e3);return}q.value="",b(se,ge)}function G(se,ge,ce){o("openImagePreview",ge,ce,se.currentTarget instanceof HTMLElement?se.currentTarget:null)}function N(){e.state.expanded&&x.value&&k(x.value.scrollTop)}async function W(){await Pt(),x.value&&e.state.expanded&&(x.value.scrollTop=e.state.scrollTop,y())}const V=O(""),z=H(()=>e.state.sort===1);let Z,ae=!1;function de(se){return se.replace(/\s+/gu,"").replace(/(?:…|\.{3})+$/u,"")}function ie(se){return de(se.content.map(ge=>ge.text).join(""))}function ee(se,ge,ce=!0){let U=null;for(const oe of e.state.comments)for(const le of[oe,...oe.hotReplies,...oe.replies]){if(se&&le.mid&&le.mid!==se)continue;const fe=ie(le);if(fe){if(fe===ge)return{root:oe,comment:le};!U&&ce&&fe.startsWith(ge)&&(U={root:oe,comment:le})}}return U}function Y(se,ge){const ce=ee(se,ge);return ce||!se?ce:ee("",ge,!1)}function X(se,ge){if(ge===se)return;const ce=new Map;for(const le of[se,...se.hotReplies,...se.replies])ce.set(le.id,le);const U=new Set;let oe=ge;for(;oe&&oe.id!==se.id&&!U.has(oe.id);)U.add(oe.id),oe.collapsed=!1,oe=oe.parentId&&oe.parentId!=="0"?ce.get(oe.parentId):void 0;se.collapsed=!1}function te(){return new Promise(se=>requestAnimationFrame(()=>se()))}async function be(){const se=Date.now()+1e4;for(;e.state.loading&&!e.state.error&&Date.now()<se;)await new Promise(ge=>setTimeout(ge,60))}function we(se){const ge=x.value;return ge?Array.from(ge.querySelectorAll("[data-comment-id]")).find(ce=>ce.dataset.commentId===se)??null:null}async function Ae(se){await Pt();const ge=x.value;if(!ge)return;const ce=performance.now()+700;for(;performance.now()<ce;){const De=ge.clientHeight;if(await te(),De>0&&ge.clientHeight===De)break}const U=we(se.id);if(!U)return;const oe=ge.getBoundingClientRect(),le=U.getBoundingClientRect(),fe=Math.max(0,(ge.clientHeight-le.height)/2);ge.scrollTop+=le.top-oe.top-fe,V.value=se.id,clearTimeout(Z),Z=setTimeout(()=>{V.value=""},2400)}function We(se){if(se.authorMid)return se.authorMid;for(const ge of se.richText){if(ge.type!=="link"||!/[：:]$/.test(ge.text))continue;const ce=/space\.bilibili\.com\/(\d+)/.exec(ge.url||"");if(ce)return ce[1]}return""}async function Qe(){const se=e.moment.hotComment;if(ae||!se)return;const ge=de(se.text);if(!ge)return;const ce=We(se);ae=!0;try{await be();let U=Y(ce,ge);if(!U&&!z.value){for(let oe=0;oe<3&&!z.value;oe++)await be(),await l(1,!1),await be();U=Y(ce,ge)}for(let oe=0;!U&&oe<2&&!e.state.error&&(await be(),U=Y(ce,ge),!(U||e.state.done));oe++)await r(),await be(),U=Y(ce,ge);if(!U)return;X(U.root,U.comment),await Ae(U.comment)}finally{ae=!1}}t({locateHotComment:Qe}),Ee(()=>e.state.expanded,se=>se&&void W()),Ee(()=>e.state.loading,se=>!se&&y());let re=!1;function J(){re||!e.state.expanded||(e.state.page>0||e.state.error||e.state.done)&&(re=!0,o("ready"))}return Ee(()=>[e.state.loading,e.state.page,e.state.error,e.state.done],()=>{e.state.loading||J()}),Ht(()=>{e.state.page||r(),W()}),ri(()=>{clearTimeout(K),clearTimeout(Z)}),(se,ge)=>(g(),E("section",{class:"moment-comments","aria-label":s(n)("moment_card.view_comments"),onClick:ge[6]||(ge[6]=ht(()=>{},["stop"])),onKeydown:ge[7]||(ge[7]=ht(()=>{},["stop"]))},[h("header",Eee,[h("div",{class:"ib-segment-control ib-segment-control--static",role:"group","aria-label":s(n)("moment_card.comments_sort")},[(g(),E(ye,null,Ze(v,ce=>h("button",{key:ce.value,type:"button",class:"ib-segment-control__item","data-active":se.state.sort===ce.value,"aria-pressed":se.state.sort===ce.value,disabled:se.state.loading,onClick:U=>S(ce.value)},R(s(n)(ce.label)),9,Aee)),64))],8,Tee),s(_).enabled.value?(g(),E("div",Lee,[h("button",{type:"button",class:_e(["moment-comments__ai-chip",{"is-error":!s(_).paused.value&&!s(_).scanning.value&&!!s(_).error.value,"is-active":!s(_).paused.value&&(s(_).scanning.value||!s(_).error.value)}]),"aria-pressed":!s(_).paused.value,title:s(_).error.value||void 0,onClick:F},[!s(_).paused.value&&s(_).scanning.value?(g(),E("span",Mee)):(g(),E("span",Ree)),He(" "+R(s(_).paused.value?s(n)("inject.ai_filter_paused"):!s(_).scanning.value&&s(_).error.value?s(n)("inject.ai_filter_retry"):s(n)("inject.ai_filter_label")),1)],10,$ee)])):D("",!0)]),h("div",{ref_key:"scroller",ref:x,class:"moment-comments__scroller",tabindex:"0",role:"region","aria-label":s(n)("moment_card.comments_preview"),"aria-busy":se.state.loading,onScrollPassive:N},[B.value?(g(),ue(Q3,{key:0,class:"moment-comments__composer","draft-key":`${L.value}:root`,placeholder:se.state.rootPlaceholder||s(n)("moment_card.comment_placeholder"),disabled:se.state.inputDisabled,"can-sync-to-dynamic":!se.moment.isForwardDisabled,submit:ce=>s(f)(ce),upload:s(m),onOpenImagePreview:ge[0]||(ge[0]=(ce,U,oe)=>o("openImagePreview",ce,U,oe))},null,8,["draft-key","placeholder","disabled","can-sync-to-dynamic","submit","upload"])):(g(),E("p",Bee,R(s(n)("moment_card.comment_login")),1)),(g(!0),E(ye,null,Ze(T.value,ce=>(g(),ue(OT,{key:ce.root.id,class:"moment-comments__thread",rows:ce.rows,enabled:C.value&&P.value!=="indentOnly",onToggle:ge[3]||(ge[3]=U=>U.collapsed=!U.collapsed)},{default:I(()=>[(g(!0),E(ye,null,Ze(ce.rows,U=>(g(),E("article",{key:U.comment.id,class:_e(["moment-comments__comment",{"is-collapsed-body":U.hideBody,"is-located":U.comment.id===V.value,"is-ai-collapsed":!U.comment.missing&&s(_).isCommentCollapsed(U.comment.id),"is-ai-marked":!U.comment.missing&&!!s(_).getFlaggedVerdict(U.comment.id)&&!s(_).isCommentCollapsed(U.comment.id)}]),"data-comment-id":U.comment.id,style:dt({"--comment-depth":Math.min(U.depth,10)})},[U.comment.missing?(g(),E(ye,{key:0},[h("header",Dee,[ge[8]||(ge[8]=h("span",{class:"moment-comments__avatar","data-comment-avatar":""},[h("span",{"aria-hidden":"true"},"?")],-1)),U.hideBody?D("",!0):(g(),E(ye,{key:0},[U.comment.author?(g(),E("span",Fee,"@"+R(U.comment.author),1)):D("",!0),h("span",null,R(s(n)("moment_card.comment_missing_parent")),1)],64))]),!U.hideBody&&U.comment.message?(g(),E("p",{key:0,class:"moment-comments__content",title:U.comment.message},R(U.comment.message.length>96?`${U.comment.message.slice(0,96)}…`:U.comment.message),9,Vee)):D("",!0)],64)):(g(),E(ye,{key:1},[h("header",Nee,[U.comment.mid?(g(),E("a",{key:0,href:s(IE)(U.comment.mid),target:"_blank",rel:"noopener noreferrer"},[h("span",zee,[U.comment.avatar?(g(),E("img",{key:0,src:U.comment.avatar,alt:"",loading:"lazy",decoding:"async"},null,8,Hee)):(g(),E("span",Wee))]),h("span",null,R(U.comment.author||s(n)("moments.bilibili_user")),1)],8,Uee)):(g(),E(ye,{key:1},[ge[9]||(ge[9]=h("span",{class:"moment-comments__avatar","data-comment-avatar":""},[h("span",{"i-tabler-user":"","aria-hidden":"true"})],-1)),h("span",null,R(U.comment.author||s(n)("moments.bilibili_user")),1)],64)),s(p).showSex&&s(Tv)(U.comment.sex)&&!U.hideBody?(g(),E("svg",{key:2,class:"moment-comments__sex",viewBox:"0 0 24 24",fill:s(Tv)(U.comment.sex)?.color,role:"img","aria-label":s(n)(`moment_card.comment_sex_${s(Tv)(U.comment.sex)?.key}`)},[h("path",{d:s(Tv)(U.comment.sex)?.path},null,8,jee)],8,qee)):D("",!0),s(p).showCommentHostTag&&U.comment!==ce.root&&U.comment.mid&&U.comment.mid===ce.root.mid&&!U.hideBody?(g(),E("span",Kee,R(s(n)("moment_card.comment_host")),1)):D("",!0),s(p).showIPLocation&&U.comment.location&&!U.hideBody?(g(),E("span",Gee,R(U.comment.location),1)):D("",!0),!U.hideBody&&s(_).getCommentAiStatus(U.comment.id)==="error"?(g(),E("button",{key:5,type:"button",class:"moment-comments__ai-status is-error",title:s(_).getCommentError(U.comment.id)?`${s(n)("inject.ai_filter_item_error")} (${s(_).getCommentError(U.comment.id)})`:s(n)("inject.ai_filter_item_error"),"aria-label":s(n)("inject.ai_filter_item_error"),onClick:oe=>s(_).retryComment(U.comment.id)},[...ge[10]||(ge[10]=[h("span",{"i-tabler-refresh":"","aria-hidden":"true"},null,-1)])],8,Yee)):!U.hideBody&&s(_).getCommentAiStatus(U.comment.id)?(g(),E("span",{key:6,class:_e(["moment-comments__ai-status",`is-${s(_).getCommentAiStatus(U.comment.id)}`]),title:s(n)(`inject.ai_filter_item_${s(_).getCommentAiStatus(U.comment.id)}`),"aria-label":s(n)(`inject.ai_filter_item_${s(_).getCommentAiStatus(U.comment.id)}`)},[h("span",{class:_e(s(_).getCommentAiStatus(U.comment.id)==="flagged"?"i-tabler-filter":"i-tabler-sparkles"),"aria-hidden":"true"},null,2)],10,Zee)):D("",!0)]),U.hideBody?D("",!0):(g(),E(ye,{key:0},[s(_).getFlaggedVerdict(U.comment.id)?(g(),E("div",Xee,[ge[11]||(ge[11]=h("span",{class:"moment-comments__ai-banner-icon","i-tabler-filter":"","aria-hidden":"true"},null,-1)),h("span",{class:"moment-comments__ai-banner-summary",title:`${s(_).getFlaggedVerdict(U.comment.id)?.category?s(n)("inject.ai_filter_badge_with_category",{category:s(_).getFlaggedVerdict(U.comment.id)?.category}):s(n)("inject.ai_filter_badge")} · ${s(_).getFlaggedVerdict(U.comment.id)?.reason||s(n)("inject.ai_filter_default_reason")}`},[h("span",Jee,R(s(_).getFlaggedVerdict(U.comment.id)?.category?s(n)("inject.ai_filter_badge_with_category",{category:s(_).getFlaggedVerdict(U.comment.id)?.category}):s(n)("inject.ai_filter_badge")),1),h("span",ete,R(s(_).getFlaggedVerdict(U.comment.id)?.reason||s(n)("inject.ai_filter_default_reason")),1)],8,Qee),h("span",tte,[s(_).displayMode.value==="collapse"?(g(),E("button",{key:0,type:"button",class:"moment-comments__ai-banner-btn",onClick:oe=>s(_).toggleExpand(U.comment.id)},R(s(_).isCommentExpanded(U.comment.id)?s(n)("inject.ai_filter_collapse"):s(n)("inject.ai_filter_expand")),9,ite)):D("",!0),h("button",{type:"button",class:"moment-comments__ai-banner-btn is-muted",onClick:oe=>s(_).dismissComment(U.comment.id)},R(s(n)("inject.ai_filter_dismiss")),9,ote)])])):D("",!0),s(_).isCommentCollapsed(U.comment.id)?D("",!0):(g(),E(ye,{key:1},[h("p",nte,[(g(!0),E(ye,null,Ze(U.comment.content,(oe,le)=>(g(),E(ye,{key:le},[oe.image?(g(),E("img",{key:0,src:oe.image,alt:oe.text,title:oe.text,class:"moment-comments__emoji",loading:"lazy"},null,8,ate)):oe.url?(g(),E("a",{key:1,class:"moment-comments__link",href:oe.url,title:oe.title,target:"_blank",rel:"noopener noreferrer"},R(oe.text),9,rte)):(g(),E(ye,{key:2},[He(R(oe.text),1)],64))],64))),128))]),U.comment.pictures.length?(g(),E("div",ste,[(g(!0),E(ye,null,Ze(U.comment.pictures,(oe,le)=>(g(),E("button",{key:oe,type:"button",class:"ib-ghost-button ib-ghost-button--theme","aria-label":s(n)("moment_card.comment_image",{index:le+1}),onClick:fe=>G(fe,U.comment.pictures,le)},[h("img",{src:oe,alt:"",loading:"lazy",decoding:"async"},null,8,cte)],8,lte))),128))])):D("",!0),h("footer",dte,[U.comment.time?(g(),E("time",{key:0,datetime:new Date(U.comment.time*1e3).toISOString()},R(new Date(U.comment.time*1e3).toLocaleString()),9,ute)):D("",!0),h("span",mte,[h("button",{type:"button",class:"ib-ghost-button ib-ghost-button--theme","aria-label":s(n)(U.comment.liked?"moment_card.unlike":"moment_card.like"),"aria-pressed":U.comment.liked,"aria-busy":U.comment.liking,"aria-disabled":U.comment.liking,onClick:oe=>s(u)(U.comment)},[U.comment.liking?(g(),E("span",fte)):(g(),E("span",{key:1,class:_e(U.comment.liked?"i-tabler-thumb-up-filled":"i-tabler-thumb-up"),"aria-hidden":"true"},null,2)),He(" "+R(s(mb)(U.comment.likeCount)),1)],8,pte),B.value&&!se.state.inputDisabled?(g(),E("button",{key:0,type:"button",class:"ib-ghost-button ib-ghost-button--theme","aria-expanded":se.state.replyTarget?.comment===U.comment,onClick:oe=>M(ce.root,U.comment)},[ge[12]||(ge[12]=h("span",{"i-tabler-message-circle":"","aria-hidden":"true"},null,-1)),He(" "+R(s(n)("moment_card.comment_reply")),1)],8,bte)):D("",!0),B.value&&U.comment.mid===B.value?(g(),E("button",{key:1,type:"button",class:_e(["ib-ghost-button ib-ghost-button--theme",{"is-danger":q.value===U.comment.id}]),"aria-busy":U.comment.deleting,"aria-disabled":U.comment.deleting,onClick:oe=>!U.comment.deleting&&$(U.comment,ce.root)},[U.comment.deleting?(g(),E("span",hte)):(g(),E("span",vte)),He(" "+R(s(n)(q.value===U.comment.id?"moment_card.comment_delete_confirm":"common.operation.delete")),1)],10,gte)):D("",!0)])])],64))],64))],64))],14,Oee))),128)),ce.root.replyCount>ce.root.hotReplies.length||ce.root.repliesExpanded?(g(),E("div",_te,[ce.root.repliesExpanded&&ce.root.repliesError?(g(),E("span",yte,R(ce.root.repliesError),1)):D("",!0),ce.root.repliesExpanded&&!ce.root.repliesDone?(g(),E("button",{key:1,type:"button",class:"ib-ghost-button ib-ghost-button--theme","aria-disabled":ce.root.repliesLoading,"aria-busy":ce.root.repliesLoading,onClick:U=>s(c)(ce.root)},R(ce.root.repliesLoading?s(n)("common.loading"):ce.root.repliesError?s(n)("moment_card.comments_retry"):s(n)("moment_card.load_comment_replies")),9,wte)):D("",!0),h("button",{type:"button",class:"ib-ghost-button ib-ghost-button--theme","aria-expanded":ce.root.repliesExpanded,onClick:U=>s(d)(ce.root)},R(ce.root.repliesExpanded?s(n)("moment_card.collapse_comment_replies"):s(n)("moment_card.expand_comment_replies",{count:ce.root.replyCount})),9,kte)])):D("",!0),se.state.replyTarget?.root===ce.root?(g(),ue(Q3,{key:se.state.replyTarget.comment.id,class:"moment-comments__reply-composer","draft-key":`${L.value}:${se.state.replyTarget.comment.id}`,"reply-name":se.state.replyTarget.comment.author||s(n)("moments.bilibili_user"),placeholder:se.state.childPlaceholder||s(n)("moment_card.comment_placeholder"),disabled:se.state.inputDisabled,submit:U=>s(f)(U,se.state.replyTarget),upload:s(m),autofocus:"",onCancel:ge[1]||(ge[1]=U=>s(w)()),onOpenImagePreview:ge[2]||(ge[2]=(U,oe,le)=>o("openImagePreview",U,oe,le))},null,8,["draft-key","reply-name","placeholder","disabled","submit","upload"])):D("",!0)]),_:2},1032,["rows","enabled"]))),128)),h("div",Ste,[se.state.error?(g(),E("span",Pte,R(se.state.error),1)):se.state.loading?(g(),E("span",Cte,R(s(n)("common.loading")),1)):!se.state.comments.length&&se.state.done?(g(),E("span",xte,R(s(n)("moment_card.comments_empty")),1)):se.state.done?(g(),E("span",Ete,R(s(n)("common.no_more_content")),1)):D("",!0),se.state.error&&!se.state.loading?(g(),E("button",{key:4,type:"button",class:"ib-ghost-button ib-ghost-button--theme",onClick:ge[4]||(ge[4]=(...ce)=>s(r)&&s(r)(...ce))},R(s(n)("moment_card.comments_retry")),1)):D("",!0)])],40,Iee),h("footer",Tte,[h("button",{type:"button",class:"ib-ghost-button ib-ghost-button--theme",onClick:ge[5]||(ge[5]=ce=>o("collapse"))},[ge[13]||(ge[13]=h("span",{"i-tabler-chevron-up":"",text:"size-$ib-icon-size-sm","aria-hidden":"true"},null,-1)),He(" "+R(s(n)("moment_card.collapse_comments")),1)])])],40,xee))}}),[["__scopeId","data-v-20acc296"]]),Ate=Object.freeze(Object.defineProperty({__proto__:null,default:DT},Symbol.toStringTag,{value:"Module"})),Lte={flex:"~ col gap-4"},$te={text:"$ib-text-1"},Mte={text:"$ib-text-3 sm"},FT=qe({__name:"FollowUserConfirmDialog",props:$n({modelValue:{type:Boolean},video:{}},{modelValue:{type:Boolean},modelModifiers:{}}),emits:$n(["confirm","close"],["update:modelValue"]),setup(e,{emit:t}){const i=e,o=t,n=Kn(e,"modelValue"),a=H(()=>Array.isArray(i.video.author)?i.video.author[0]?.name||"":i.video.author?.name||"");function r(){o("confirm")}function l(){n.value=!1,o("close")}return(c,d)=>{const u=Et("Dialog");return n.value?(g(),ue(u,{key:0,title:c.$t("video_card.follow_user_confirm.title"),width:"420px","append-to-ib-body":"",onClose:l,onConfirm:r},{default:I(()=>[h("div",Lte,[h("p",$te,R(c.$t("video_card.follow_user_confirm.message",{name:s(a)})),1),h("p",Mte,R(c.$t("video_card.follow_user_confirm.warning")),1)])]),_:1},8,["title"])):D("",!0)}}}),Rte={flex:"~ col gap-4"},Ite={text:"$ib-text-1"},Bte={text:"$ib-text-3 sm"},VT=qe({__name:"UnfollowUserConfirmDialog",props:$n({modelValue:{type:Boolean},video:{}},{modelValue:{type:Boolean},modelModifiers:{}}),emits:$n(["confirm","close"],["update:modelValue"]),setup(e,{emit:t}){const i=e,o=t,n=Kn(e,"modelValue"),a=H(()=>Array.isArray(i.video.author)?i.video.author[0]?.name||"":i.video.author?.name||"");function r(){o("confirm")}function l(){n.value=!1,o("close")}return(c,d)=>{const u=Et("Dialog");return n.value?(g(),ue(u,{key:0,title:c.$t("video_card.unfollow_user_confirm.title"),width:"420px","append-to-ib-body":"",onClose:l,onConfirm:r},{default:I(()=>[h("div",Rte,[h("p",Ite,R(c.$t("video_card.unfollow_user_confirm.message",{name:s(a)})),1),h("p",Bte,R(c.$t("video_card.unfollow_user_confirm.warning")),1)])]),_:1},8,["title"])):D("",!0)}}}),Ote=["aria-label"],Dte=["onClick"],Fte={key:0,class:"divider",role:"separator"},Vte=["aria-label"],NT=st(qe({__name:"ContextMenuPanel",props:{show:{type:Boolean},groups:{},menuStyles:{},triggerElement:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=H(()=>i.menuStyles.bottom!==void 0&&i.menuStyles.top===void 0),r=H(()=>i.groups.filter(C=>C.length>0)),l=O(null),c=O(!1),d=O(!1),u=O(0);let m=!0;function f(){return Array.from(l.value?.querySelectorAll('[role="menuitem"]')??[])}function b(C){const P=f();P.length&&(u.value=(C+P.length)%P.length,P.forEach((T,F)=>T.tabIndex=F===u.value?0:-1),P[u.value].focus({preventScroll:!0}))}function w(C){const P=f().indexOf(C.currentTarget);P>=0&&(u.value=P)}function k(C){switch(C.key){case"ArrowDown":C.preventDefault(),b(u.value+1);break;case"ArrowUp":C.preventDefault(),b(u.value-1);break;case"Home":C.preventDefault(),b(0);break;case"End":C.preventDefault(),b(f().length-1);break;case"Escape":C.preventDefault(),C.stopPropagation(),o("close");break;case"Tab":m=!1,o("close");break}}function x(){if(!l.value)return;const{scrollTop:C,scrollHeight:P,clientHeight:T}=l.value;c.value=C>0,d.value=C<P-T-5}function _(){l.value?.scrollTo({top:0,behavior:"smooth"})}function y(){l.value&&l.value.scrollTo({top:l.value.scrollHeight,behavior:"smooth"})}let v=null;Ee(()=>i.show,C=>{v?.disconnect(),v=null,C&&Pt(()=>{x(),b(0),l.value&&(v=new ResizeObserver(x),v.observe(l.value))})},{immediate:!0});function S(){i.show&&o("close")}return Ht(()=>{window.addEventListener("resize",S),window.visualViewport?.addEventListener("resize",S)}),vn(()=>{window.removeEventListener("resize",S),window.visualViewport?.removeEventListener("resize",S),v?.disconnect(),v=null,m&&i.triggerElement?.isConnected&&i.triggerElement.focus({preventScroll:!0})}),(C,P)=>(g(),E(ye,null,[A(Jt,{name:"ib-pop",appear:""},{default:I(()=>[C.show?(g(),E("div",{key:0,style:dt([{"backdrop-filter":"var(--ib-pop-glass, var(--ib-filter-glass-1))"},C.menuStyles]),class:_e(["context-menu-container ib-popover-surface",s(a)&&"context-menu-container--up"])},[oi(h("button",{type:"button",class:"scroll-indicator scroll-indicator-top","aria-label":s(n)("video_card.operation.scroll_top"),onClick:_},[...P[2]||(P[2]=[h("i",{class:"i-mingcute:up-line","aria-hidden":"true"},null,-1)])],8,Ote),[[Ui,s(c)]]),h("ul",{ref_key:"menuListRef",ref:l,flex:"~ col gap-1",class:"context-menu-list",role:"menu","aria-orientation":"vertical",onScroll:x,onKeydown:k},[(g(!0),E(ye,null,Ze(s(r),(T,F)=>(g(),E(ye,{key:F},[(g(!0),E(ye,null,Ze(T,B=>(g(),E("li",{key:B.key,role:"none"},[h("button",{type:"button",role:"menuitem",tabindex:"-1",class:_e(["context-menu-item",B.color]),onFocus:w,onClick:L=>B.select()},[h("i",{class:_e(["item-icon",[B.icon,B.color]])},null,2),He(" "+R(B.name),1)],42,Dte)]))),128)),F!==s(r).length-1?(g(),E("div",Fte)):D("",!0)],64))),128))],544),oi(h("button",{type:"button",class:"scroll-indicator scroll-indicator-bottom","aria-label":s(n)("video_card.operation.scroll_bottom"),onClick:y},[...P[3]||(P[3]=[h("i",{class:"i-mingcute:down-line","aria-hidden":"true"},null,-1)])],8,Vte),[[Ui,s(d)]])],6)):D("",!0)]),_:1}),A(Jt,{name:"fade"},{default:I(()=>[C.show?(g(),E("div",{key:0,pos:"fixed top-0 left-0","w-full":"","h-full":"",style:{"z-index":"9998"},onClick:P[0]||(P[0]=T=>o("close")),onContextmenu:P[1]||(P[1]=ht(T=>o("close"),["right","prevent","stop"]))},null,32)):D("",!0)]),_:1})],64))}}),[["__scopeId","data-v-0297f3be"]]);var qa=(e=>(e.Dislike="dislike",e.Feedback="feedback",e.WatchLater="watch_later",e))(qa||{});const Nte={flex:"~ col gap-4"},Ute={text:"$ib-text-1"},zte={text:"$ib-text-3 sm"},Hte=qe({__name:"BlockUserConfirmDialog",props:$n({modelValue:{type:Boolean},video:{}},{modelValue:{type:Boolean},modelModifiers:{}}),emits:$n(["confirm","close"],["update:modelValue"]),setup(e,{emit:t}){const i=e,o=t,n=Kn(e,"modelValue"),a=H(()=>Array.isArray(i.video.author)?i.video.author[0]?.name||"":i.video.author?.name||"");function r(){o("confirm")}function l(){n.value=!1,o("close")}return(c,d)=>{const u=Et("Dialog");return n.value?(g(),ue(u,{key:0,title:c.$t("video_card.block_user_confirm.title"),width:"420px","append-to-ib-body":"",onClose:l,onConfirm:r},{default:I(()=>[h("div",Nte,[h("p",Ute,R(c.$t("video_card.block_user_confirm.message",{name:s(a)})),1),h("p",zte,R(c.$t("video_card.block_user_confirm.warning")),1)])]),_:1},8,["title"])):D("",!0)}}}),Wte={key:0,flex:"~ col gap-2"},qte=["onClick"],jte={flex:"~ gap-2"},Kte={bg:"$ib-theme-color","color-white":"","w-20px":"","h-20px":"","rounded-10":"",flex:"~ justify-center items-center"},Gte={key:0,class:"divider"},Yte={flex:"~ col gap-2"},Zte=["onClick"],Xte={flex:"~ gap-2"},Qte={bg:"$ib-theme-color","color-white":"","w-20px":"","h-20px":"","rounded-10":"",flex:"~ justify-center items-center"},Jte=["innerHTML"],eie=st(qe({__name:"DislikeDialog",props:$n({modelValue:{type:Boolean},video:{}},{modelValue:{type:Boolean},modelModifiers:{}}),emits:$n(["removed","close"],["update:modelValue"]),setup(e,{emit:t}){const i=e,o=t,n=Kn(e,"modelValue"),a=$o(),{t:r}=At(),l=O(!1),c=O(0),d=H(()=>i.video?.threePointV2?.find(_=>_.type===qa.Dislike)?.reasons||[]),u=H(()=>i.video?.threePointV2?.find(_=>_.type===qa.Feedback)?.reasons||[]),m=_=>y=>({type:_,reason:y}),f=H(()=>[...d.value.map(m(qa.Dislike)),...u.value.map(m(qa.Feedback))]);Ee(f,()=>{c.value=0});function b(_){_>=0&&_<f.value.length&&(c.value=_)}function w(){const _=f.value[c.value];if(!_)return;const{id:y,mid:v,rid:S,tag_id:C}=_.reason;return _.type===qa.Feedback?{feedback_id:y}:{reason_id:y,mid:v,rid:S,tag_id:C}}function k(){n.value=!1,o("close")}async function x(){if(!an.value.accessToken){a.warning(r("auth.auth_access_key_first"));return}const _=w();if(!_){a.warning(r("video_card.feedback_options_unavailable"));return}l.value=!0;try{if(!await Aw()){a.warning(r("auth.auth_access_key_first"));return}const y=await km("feedDislike",{access_key:an.value.accessToken,goto:i.video?.goto,id:i.video?.param||i.video?.id,..._,build:1,mobi_app:"android"});y.code===0?o("removed"):a.error(y.message)}finally{l.value=!1}}return ga(_=>{n.value&&(_.key>="1"&&_.key<="9"?(_.preventDefault(),b(Number(_.key)-1)):_.key==="ArrowUp"?(_.preventDefault(),b(c.value-1)):_.key==="ArrowDown"&&(_.preventDefault(),b(c.value+1)))}),(_,y)=>{const v=Et("Dialog");return n.value?(g(),ue(v,{key:0,title:_.$t("home.tell_us_why"),width:"420px","append-to-ib-body":"",loading:s(l),onClose:k,onConfirm:x},{default:I(()=>[s(d).length>0?(g(),E("ul",Wte,[(g(!0),E(ye,null,Ze(s(d),(S,C)=>(g(),E("li",{key:C,class:_e({"activated-dislike-reason":s(c)===C}),p:"x-6 y-4",rounded:"$ib-radius","cursor-pointer":"",bg:"$ib-fill-1 hover:$ib-fill-2",flex:"~ gap-2 items-center justify-between",onClick:P=>b(C)},[h("div",jte,[h("div",Kte,R(C+1),1),He(" "+R(S.name),1)]),s(c)===C?(g(),ue(bo,{key:0,icon:"line-md:confirm","w-18px":"","h-18px":""})):D("",!0)],10,qte))),128))])):D("",!0),s(u).length>0?(g(),E(ye,{key:1},[s(d).length>0?(g(),E("div",Gte)):D("",!0),h("ul",Yte,[(g(!0),E(ye,null,Ze(s(u),(S,C)=>(g(),E("li",{key:C,class:_e({"activated-dislike-reason":s(c)===s(d).length+C}),p:"x-6 y-4",rounded:"$ib-radius","cursor-pointer":"",bg:"$ib-fill-1 hover:$ib-fill-2",flex:"~ gap-2 items-center justify-between",onClick:P=>b(s(d).length+C)},[h("div",Xte,[h("div",Qte,R(s(d).length+C+1),1),He(" "+R(S.name),1)]),s(c)===s(d).length+C?(g(),ue(bo,{key:0,icon:"line-md:confirm","w-18px":"","h-18px":""})):D("",!0)],10,Zte))),128))])],64)):D("",!0),h("p",{text:"$ib-text-3 sm","mt-4":"",innerHTML:_.$t("home.not_interested_desc")},null,8,Jte)]),_:1},8,["title","loading"])):D("",!0)}}}),[["__scopeId","data-v-9d2213a3"]]),tie={class:"favorite-video-dialog"},iie={class:"favorite-video-dialog__title"},oie={key:0,role:"status"},nie={key:1,role:"alert"},aie={key:0},rie={key:1,class:"favorite-video-dialog__folders"},sie=["value","disabled"],lie={class:"favorite-video-dialog__folder-name"},cie={class:"favorite-video-dialog__count"},die={class:"favorite-video-dialog__actions"},uie=st(qe({__name:"FavoriteVideoDialog",props:{video:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=$o(),r=Mo(),l=O(),c=O([]),d=O([]),u=O(!1),m=O(!1),f=O(!1),b=O(""),w=Ci();let k=0,x=!1;ri(()=>{x=!0}),Ht(y);function _(){if(!w||Ci()!==w||!xi())throw new Error(n("common.please_log_in_first"))}async function y(){if(!(u.value||m.value||x)){u.value=!0,f.value=!1,b.value="";try{if(_(),k=Number(i.video.aid||(i.video.bvid?0:i.video.id)),!k&&i.video.bvid){const C=await it.video.getVideoInfo({bvid:i.video.bvid});if(C.code!==0)throw new Error(C.message||n("common.load_failed"));k=Number(C.data?.aid)}if(!Number.isSafeInteger(k)||k<=0)throw new Error(n("common.load_failed"));if(x)return;_();const S=await it.favorite.getFavoriteCategories({up_mid:w,type:2,rid:k});if(x)return;if(_(),S.code!==0||!S.data)throw new Error(S.message||n("common.load_failed"));c.value=S.data.list??[],d.value=c.value.filter(C=>C.fav_state===1).map(C=>C.id),f.value=!0}catch(S){x||(b.value=S instanceof Error?S.message:n("common.load_failed"))}finally{u.value=!1}}}async function v(){if(!f.value||!c.value.length||u.value||m.value||x)return;m.value=!0,b.value="";let S=!1;try{_();const C=new Set(d.value),P=c.value.filter(F=>C.has(F.id)&&F.fav_state!==1),T=c.value.filter(F=>!C.has(F.id)&&F.fav_state===1);if(P.length||T.length){const F=await it.favorite.updateVideoFavorites({rid:k,add_media_ids:P.map(B=>B.id).join(","),del_media_ids:T.map(B=>B.id).join(","),csrf:xi()});if(F.code!==0)throw new Error(F.message||n("video_card.favorite_dialog.save_failed"));Ci()===w&&r.notifyFavoritesChanged().catch(B=>{console.error("通知顶栏收藏状态变化失败:",B)}),x||a.success(n("video_card.favorite_dialog.saved"))}S=!0}catch(C){x||(b.value=C instanceof Error?C.message:n("video_card.favorite_dialog.save_failed"))}finally{m.value=!1}S&&!x&&l.value?.close()}return(S,C)=>(g(),ue(Ma,{ref_key:"dialog",ref:l,title:s(n)("video_card.operation.favorite"),width:"440px","max-width":"calc(100vw - 16px)","content-max-height":"calc(100dvh - 120px)","show-footer":!1,"close-on-confirm":!1,loading:s(m),"append-to-ib-body":"",onClose:C[2]||(C[2]=P=>o("close")),onConfirm:v},{default:I(()=>[h("div",tie,[h("p",iie,R(S.video.title),1),h("p",null,R(s(n)("video_card.favorite_dialog.hint")),1),s(u)?(g(),E("p",oie,R(s(n)("common.loading")),1)):D("",!0),s(b)?(g(),E("p",nie,R(s(b)),1)):D("",!0),!s(u)&&(!s(f)||!s(c).length)?(g(),ue(so,{key:2,type:"secondary",onClick:y},{default:I(()=>[He(R(s(n)("common.operation.refresh")),1)]),_:1})):D("",!0),s(f)?(g(),E(ye,{key:3},[s(c).length?(g(),E("div",rie,[(g(!0),E(ye,null,Ze(s(c),P=>(g(),E("label",{key:P.id,class:"favorite-video-dialog__folder"},[oi(h("input",{"onUpdate:modelValue":C[0]||(C[0]=T=>si(d)?d.value=T:null),type:"checkbox",value:P.id,disabled:s(m)},null,8,sie),[[rm,s(d)]]),h("span",lie,R(P.title),1),h("span",cie,R(P.media_count),1)]))),128))])):(g(),E("p",aie,R(s(n)("video_card.favorite_dialog.empty")),1))],64)):D("",!0),h("div",die,[A(so,{type:"tertiary",disabled:s(m),onClick:C[1]||(C[1]=P=>s(l)?.close())},{default:I(()=>[He(R(s(n)("common.operation.cancel")),1)]),_:1},8,["disabled"]),A(so,{type:"primary",disabled:!s(f)||s(u)||s(m)||!s(c).length,onClick:v},{default:I(()=>[He(R(s(n)("common.operation.confirm")),1)]),_:1},8,["disabled"])])])]),_:1},8,["title","loading"]))}}),[["__scopeId","data-v-69505039"]]),t4=qe({__name:"VideoCardContextMenu",props:{video:{},contextMenuStyles:{},isFollowingPage:{type:Boolean,default:!1},hideBlockUser:{type:Boolean,default:!1},triggerElement:{},extraGroups:{default:()=>[]}},emits:["removed","close"],setup(e,{emit:t}){const i=e,o=t,n=nn("getVideoType"),{t:a}=At(),r=$o(),l=Lc();Km(()=>{const X=K();return X?[X]:[]});const c=H(()=>[{id:1,reasonId:1,key:"notInterested",name:a("video_card.operation.not_interested")},{id:2,reasonId:4,key:"notInterestedUploader",name:a("video_card.operation.not_interested_uploader")}].filter(X=>P(X.key))),d=H(()=>(i.video.threePointV2??[]).filter(X=>X.type!==qa.WatchLater&&X.type!==qa.Feedback&&(X.type!==qa.Dislike||P("notInterested")))),u=H(()=>n()==="appRcmd"?d.value.map(X=>({key:`app-${X.type}`,name:X.type===qa.Dislike?a("video_card.operation.not_interested"):X.title,icon:"i-solar:confounded-circle-bold-duotone",select:()=>G(X.type)})):n()==="rcmd"?c.value.map(X=>({key:`rcmd-${X.id}`,name:X.name,icon:"i-solar:confounded-circle-bold-duotone",select:()=>$(X.reasonId)})):[]),m=O(!0),f=O(!1),b=O(!1),w=O(!1),k=O(!1),x=O(!1),_=O(!1),y=O(!1),{openIframeDrawer:v,openVideoDialog:S,openSettings:C}=Mi();function P(X){return p.value.videoCardContextMenuConfig.find(te=>te.key===X)?.visible??!0}const T=H(()=>{const X=i.video;return n()==="bangumi"||n()==="live"||X.roomid||X.epid||X.type==="bangumi"||X.type==="ketang"?!1:!!(X.bvid||X.aid||X.id>0&&/\/video\/av\d+/.test(X.url||""))}),F=H(()=>{let X=[T.value?[{command:6,key:"favorite",name:a("video_card.operation.favorite"),icon:"i-solar:star-bold-duotone"}]:[],[...i.video.url?[{command:0,key:"openInNewTab",name:a("video_card.operation.open_in_new_tab"),icon:"i-solar:square-top-down-bold-duotone"},{command:1,key:"openInBackground",name:a("video_card.operation.open_in_background"),icon:"i-solar:square-top-down-bold-duotone"},{command:3,key:"openInNewWindow",name:a("video_card.operation.open_in_new_window"),icon:"i-solar:maximize-square-3-bold-duotone"},{command:2,key:"openInCurrentTab",name:a("video_card.operation.open_in_current_tab"),icon:"i-solar:square-top-down-bold-duotone"},{command:4,key:"openInDrawer",name:a("video_card.operation.open_in_drawer"),icon:"i-solar:archive-up-minimlistic-bold-duotone"},{command:5,key:"openInDialog",name:a("video_card.operation.open_in_dialog"),icon:"i-solar:window-frame-bold-duotone"}]:[]],[...i.video.url?[{command:9,key:"copyVideoLink",name:a("video_card.operation.copy_video_link"),icon:"i-solar:copy-bold-duotone"}]:[],...p.value.enableCleanShareLink&&i.video.url?[{command:10,key:"copyCleanVideoLink",name:a("video_card.operation.copy_clean_video_link"),icon:"i-solar:link-minimalistic-2-bold-duotone"}]:[],...i.video.bvid?[{command:11,key:"copyBVNumber",name:a("video_card.operation.copy_bv_number"),icon:"i-solar:copy-bold-duotone"}]:[],...i.video.id?[{command:12,key:"copyAVNumber",name:a("video_card.operation.copy_av_number"),icon:"i-solar:copy-bold-duotone"}]:[]],[...i.video.cover?[{command:7,key:"viewOriginalCover",name:a("video_card.operation.view_the_original_cover"),icon:"i-solar:gallery-minimalistic-bold-duotone"}]:[]]];const te=K(),be=Array.isArray(i.video.author)?i.video.author[0]?.followed:i.video.author?.followed,we=l.getFollowing(te)??be;return te&&l.accountMid&&te!==l.accountMid&&(we!==void 0||i.isFollowingPage)&&(we===!0||i.isFollowingPage&&we!==!1?X.push([{command:14,key:"followUser",name:a("video_card.operation.unfollow_user"),icon:"i-solar:user-minus-bold-duotone",color:"text-orange-500"}]):X.push([{command:13,key:"followUser",name:a("video_card.operation.follow_user"),icon:"i-solar:user-plus-bold-duotone",color:"text-blue-500"}])),te&&te!==l.accountMid&&we!==!0&&!i.isFollowingPage&&!i.hideBlockUser&&X.push([{command:15,key:"blockUser",name:a("video_card.operation.block_user"),icon:"i-solar:user-block-bold-duotone",color:"text-red-500"}]),(n()==="bangumi"||n()==="live"||jw(i.video))&&(X=X.map(We=>We.filter(Qe=>Qe.command!==11&&Qe.command!==12&&Qe.command!==10&&Qe.command!==8))),X.map(We=>We.filter(Qe=>P(Qe.key))).filter(We=>We.length>0)}),B=H(()=>P("customizeMenu")?[{key:"customize-menu",name:a("video_card.operation.customize_menu"),icon:"i-solar:settings-bold-duotone",select:q}]:[]),L=H(()=>[u.value,...F.value.map(X=>X.map(te=>({key:te.command,name:te.name,icon:te.icon,color:te.color,select:()=>N(te.command)}))),...i.extraGroups,B.value]);function q(){ae(),C({menu:"IbComponents",secondaryPage:"video-card",targetTitleKey:"settings.group_video_card_context_menu"})}function K(){if(i.video.author)return Array.isArray(i.video.author)?i.video.author[0]?.mid:i.video.author.mid}async function M(X){const te=xi(),be=K();if(!(!te||!i.video.id||!be)&&!y.value){y.value=!0;try{const we=await it.video.webDislikeVideo({goto:i.video.goto||"av",id:i.video.id,mid:be,track_id:i.video.trackId||"",reason_id:X,csrf:te});we.code!==0&&console.warn("Web dislike request failed:",we.message)}catch(we){console.warn("Web dislike request error:",we)}finally{y.value=!1}}}function $(X){de(),M(X)}function G(X){switch(X){case qa.Feedback:break;case qa.Dislike:W();break}}function N(X){switch(X){case 6:if(!Ci()||!xi()){r.warning(a("common.please_log_in_first")),ae();break}b.value=!0,m.value=!1;break;case 0:pa(i.video.url),ae();break;case 1:Jr(i.video.url),ae();break;case 3:_.value=!0;break;case 2:window.open(i.video.url,"_self"),ae();break;case 4:v(i.video.url||""),ae();break;case 5:S(i.video.url||""),ae();break;case 9:navigator.clipboard.writeText(p.value.enableCleanShareLink&&p.value.cleanShareLinkRemoveTrackingParams?v0(i.video.url):i.video.url),ae();break;case 10:{const te=v0(i.video.url),be=p.value.cleanShareLinkIncludeTitle&&i.video.title?`${i.video.title} ${te}`:te;navigator.clipboard.writeText(be),ae();break}case 11:navigator.clipboard.writeText(i.video.bvid),ae();break;case 12:navigator.clipboard.writeText(`av${i.video.id.toString()}`),ae();break;case 7:window.open(i.video.cover,"_blank"),ae();break;case 13:V();break;case 14:z();break;case 15:Z();break}}function W(){f.value=!0,m.value=!1}function V(){k.value=!0,m.value=!1}function z(){x.value=!0,m.value=!1}function Z(){w.value=!0,m.value=!1}function ae(){m.value=!1,_.value=!1,o("close")}function de(){o("removed"),ae()}async function ie(){const X=K(),te=l.accountMid;if(!X){console.error("No author mid available");return}try{const be=await it.user.relationModify({fid:X.toString(),act:5,re_src:11,csrf:xi()});be.code===0?(l.setFollowing(X,!1,te),de()):console.error("Block user failed:",be.message)}catch(be){console.error("Block user error:",be)}}async function ee(){const X=K(),te=l.accountMid;if(!X){console.error("No author mid available");return}try{const be=await it.user.relationModify({fid:X.toString(),act:1,re_src:11,csrf:xi()});be.code===0?(l.setFollowing(X,!0,te),ae()):console.error("Follow user failed:",be.message)}catch(be){console.error("Follow user error:",be)}}async function Y(){const X=K(),te=l.accountMid;if(!X){console.error("No author mid available");return}try{const be=await it.user.relationModify({fid:X.toString(),act:2,re_src:11,csrf:xi()});be.code===0?(l.setFollowing(X,!1,te),ae()):console.error("Unfollow user failed:",be.message)}catch(be){console.error("Unfollow user error:",be)}}return(X,te)=>{const be=Et("PipWindow");return g(),E("div",null,[A(NT,{show:s(m),groups:s(L),"menu-styles":X.contextMenuStyles,"trigger-element":X.triggerElement,onClose:ae},null,8,["show","groups","menu-styles","trigger-element"]),s(b)?(g(),ue(uie,{key:0,video:X.video,onClose:ae},null,8,["video"])):D("",!0),s(f)?(g(),ue(eie,{key:1,modelValue:s(f),"onUpdate:modelValue":te[0]||(te[0]=we=>si(f)?f.value=we:null),video:X.video,onClose:ae,onRemoved:de},null,8,["modelValue","video"])):D("",!0),s(k)?(g(),ue(FT,{key:2,modelValue:s(k),"onUpdate:modelValue":te[1]||(te[1]=we=>si(k)?k.value=we:null),video:X.video,onClose:ae,onConfirm:ee},null,8,["modelValue","video"])):D("",!0),s(x)?(g(),ue(VT,{key:3,modelValue:s(x),"onUpdate:modelValue":te[2]||(te[2]=we=>si(x)?x.value=we:null),video:X.video,onClose:ae,onConfirm:Y},null,8,["modelValue","video"])):D("",!0),s(w)?(g(),ue(Hte,{key:4,modelValue:s(w),"onUpdate:modelValue":te[3]||(te[3]=we=>si(w)?w.value=we:null),video:X.video,onClose:ae,onConfirm:ie},null,8,["modelValue","video"])):D("",!0),s(_)?(g(),ue(be,{key:5,url:X.video.url,onClose:ae},null,8,["url"])):D("",!0)])}}}),mie={class:"moment-report"},pie={class:"moment-report__legend"},fie={class:"moment-report__options"},bie=["value"],gie={key:0,class:"moment-report__remark"},hie=["placeholder","aria-label"],vie={class:"moment-report__count","aria-hidden":"true"},UT=60,zT=st(qe({__name:"MomentReportDialog",props:{momentId:{},authorMid:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,n=[{value:4,key:"spam"},{value:8,key:"inciting_conflict"},{value:1,key:"pornography"},{value:5,key:"personal_attack"},{value:3,key:"illegal_content"},{value:9,key:"political_rumors"},{value:10,key:"social_event_rumor"},{value:12,key:"false_information"},{value:13,key:"illegal_link"},{value:0,key:"other"}],{t:a}=At(),r=$o(),l=`moment-report-${dc()}`,c=O(null),d=O(null),u=O(""),m=O(!1),f=H(()=>n.map(w=>({value:w.value,label:a(`moment_card.report_reasons.${w.key}`)})));async function b(){if(m.value)return;if(d.value===null){r.warning(a("moment_card.report_select_reason"));return}const w=u.value.trim();if(d.value===0&&!w){r.warning(a("moment_card.report_remark_required"));return}const k=xi();if(!k||!Ci()){r.warning(a("common.please_log_in_first"));return}m.value=!0;let x=!1;try{const _=await it.moment.reportMoment({accused_uid:Number(i.authorMid),dynamic_id:i.momentId,reason_type:d.value,reason_desc:d.value===0?w:null,csrf:k});if(_?.code!==0)throw new Error(_?.message||a("moment_card.report_failed"));r.success(_.data?.message||a("moment_card.report_success")),x=!0}catch(_){r.error(_ instanceof Error?_.message:a("moment_card.report_failed"))}finally{m.value=!1}x&&(await Pt(),c.value?.close())}return(w,k)=>(g(),ue(Ma,{ref_key:"dialogRef",ref:c,title:s(a)("moment_card.report_title"),width:"440px","max-width":"calc(100vw - 16px)","append-to-ib-body":"",loading:m.value,"close-on-confirm":!1,onClose:k[3]||(k[3]=x=>o("close")),onConfirm:b},{default:I(()=>[h("fieldset",mie,[h("legend",pie,R(s(a)("moment_card.report_select_reason")),1),h("div",fie,[(g(!0),E(ye,null,Ze(f.value,x=>(g(),E("label",{key:x.value,class:_e(["moment-report__option",{"is-selected":d.value===x.value}])},[oi(h("input",{"onUpdate:modelValue":k[0]||(k[0]=_=>d.value=_),class:"moment-report__radio",type:"radio",name:l,value:x.value},null,8,bie),[[n0,d.value]]),h("span",null,R(x.label),1)],2))),128))]),d.value===0?(g(),E("div",gie,[oi(h("textarea",{"onUpdate:modelValue":k[1]||(k[1]=x=>u.value=x),class:"moment-report__textarea",rows:"3",maxlength:UT,placeholder:s(a)("moment_card.report_remark_placeholder"),"aria-label":s(a)("moment_card.report_remark_placeholder"),onKeydown:k[2]||(k[2]=Io(ht(()=>{},["stop"]),["enter"]))},null,40,hie),[[Vn,u.value]]),h("span",vie,R(u.value.length)+"/"+R(UT),1)])):D("",!0)])]),_:1},8,["title","loading"]))}}),[["__scopeId","data-v-0dc13ed9"]]),_ie=Object.freeze(Object.defineProperty({__proto__:null,default:zT},Symbol.toStringTag,{value:"Module"})),yie={text:"$ib-text-1"},HT=qe({__name:"MomentContextMenu",props:{moment:{},video:{},menuStyles:{},triggerElement:{}},emits:["close","removed"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=$o(),r=Lc(),l=O(null),c=O(null),d=O(!1);let u=!1;const m=H(()=>Number(i.moment.author.mid)||void 0),f=H(()=>!!(m.value&&m.value===r.accountMid)),b=H(()=>i.moment.canDelete??f.value),w=H(()=>!!m.value&&(i.moment.canReport??!!(r.accountMid&&!f.value))),k=H(()=>({author:{name:i.moment.author.name,authorFace:i.moment.author.face,mid:m.value}}));function x(T){l.value=T}function _(){return p.value.videoCardContextMenuConfig.find(T=>T.key==="followUser")?.visible??!0}const y=H(()=>{if(i.video)return[];const T=[[{key:"open",name:n("video_card.operation.open_in_new_tab"),icon:"i-solar:square-top-down-bold-duotone",select:()=>{pa(i.moment.url),o("close")}},{key:"copy",name:n("moment_card.copy_link"),icon:"i-solar:copy-bold-duotone",select:()=>{navigator.clipboard.writeText(i.moment.url),o("close")}}]],F=r.getFollowing(m.value);return m.value&&r.accountMid&&!f.value&&F!==void 0&&_()&&T.push([F?{key:"unfollow",name:n("video_card.operation.unfollow_user"),icon:"i-solar:user-minus-bold-duotone",color:"text-orange-500",select:()=>x("unfollow")}:{key:"follow",name:n("video_card.operation.follow_user"),icon:"i-solar:user-plus-bold-duotone",color:"text-blue-500",select:()=>x("follow")}]),T}),v=H(()=>[[...w.value?[{key:"report",name:n("moment_card.report"),icon:"i-solar:danger-triangle-bold-duotone",select:()=>x("report")}]:[],...b.value?[{key:"delete",name:n("moment_card.delete"),icon:"i-solar:trash-bin-trash-bold-duotone",color:"text-red-500",select:()=>x("delete")}]:[]]]);async function S(T){const F=m.value,B=r.accountMid;if(F)try{const L=await it.user.relationModify({fid:String(F),act:T?1:2,re_src:11,csrf:xi()});if(L?.code!==0)throw new Error(L?.message);r.setFollowing(F,T,B)}catch(L){console.error(T?"Follow user failed:":"Unfollow user failed:",L)}}async function C(){if(d.value)return;const T=xi();if(!T||!Ci()){a.warning(n("common.please_log_in_first"));return}d.value=!0;try{const F=await it.moment.removeMoment({dyn_id_str:i.moment.id,extra:i.moment.deleteParams??{},csrf:T});if(F?.code!==0)throw new Error(F?.message||n("moment_card.delete_failed"));a.success(n("moment_card.delete_success")),u=!0}catch(F){a.error(F instanceof Error?F.message:n("moment_card.delete_failed"))}finally{d.value=!1}u&&(await Pt(),c.value?.close())}function P(){u&&o("removed"),o("close")}return(T,F)=>(g(),E(ye,null,[T.video&&!l.value?(g(),ue(t4,{key:0,video:T.video,"context-menu-styles":T.menuStyles,"trigger-element":T.triggerElement,"extra-groups":v.value,"hide-block-user":"",onClose:F[0]||(F[0]=B=>o("close")),onRemoved:F[1]||(F[1]=B=>o("close"))},null,8,["video","context-menu-styles","trigger-element","extra-groups"])):T.video?D("",!0):(g(),ue(NT,{key:1,show:!l.value,groups:[...y.value,...v.value],"menu-styles":T.menuStyles,"trigger-element":T.triggerElement,onClose:F[2]||(F[2]=B=>o("close"))},null,8,["show","groups","menu-styles","trigger-element"])),l.value==="delete"?(g(),ue(Ma,{key:2,ref_key:"deleteDialogRef",ref:c,title:s(n)("moment_card.delete_title"),width:"420px","max-width":"calc(100vw - 16px)","append-to-ib-body":"",loading:d.value,"close-on-confirm":!1,onClose:P,onConfirm:C},{default:I(()=>[h("p",yie,R(s(n)("moment_card.delete_confirm")),1)]),_:1},8,["title","loading"])):l.value==="report"?(g(),ue(zT,{key:3,"moment-id":T.moment.id,"author-mid":T.moment.author.mid,onClose:P},null,8,["moment-id","author-mid"])):l.value==="follow"?(g(),ue(FT,{key:4,"model-value":!0,video:k.value,onClose:P,onConfirm:F[3]||(F[3]=B=>S(!0))},null,8,["video"])):l.value==="unfollow"?(g(),ue(VT,{key:5,"model-value":!0,video:k.value,onClose:P,onConfirm:F[4]||(F[4]=B=>S(!1))},null,8,["video"])):D("",!0)],64))}}),wie=Object.freeze(Object.defineProperty({__proto__:null,default:HT},Symbol.toStringTag,{value:"Module"})),kie=["href","target","tabindex","onClick"],Sie=["src","alt","title"],Pie={key:0,"i-tabler-gift":"",class:"moment-card__lottery-icon","aria-hidden":"true"},Cie=["src","alt","title"],Rv=st(qe({__name:"MomentRichText",props:{segments:{},href:{default:""},linkable:{type:Boolean,default:!0}},emits:["linkClick","textClick"],setup(e,{emit:t}){const i=t;function o(a){return a.type==="link"&&!!a.url}function n(a,r){o(r)?i("linkClick",a,r.url):i("textClick",a)}return(a,r)=>a.linkable?(g(!0),E(ye,{key:0},Ze(a.segments,(l,c)=>(g(),E("a",{key:c,draggable:"false",href:o(l)?l.url:a.href,target:o(l)?"_blank":void 0,tabindex:o(l)?void 0:-1,rel:"noopener noreferrer",class:_e(o(l)?"moment-card__rich-link":"moment-card__text-link"),onClick:d=>n(d,l)},[l.type==="emoji"&&l.imageUrl?(g(),E("img",{key:0,src:l.imageUrl,alt:l.text,title:l.text,class:_e(["moment-card__emoji",{"moment-card__emoji--large":l.size===2}]),loading:"lazy",decoding:"async"},null,10,Sie)):(g(),E(ye,{key:1},[l.isLottery?(g(),E("span",Pie)):D("",!0),He(R(l.text),1)],64))],10,kie))),128)):(g(!0),E(ye,{key:1},Ze(a.segments,(l,c)=>(g(),E(ye,{key:c},[l.type==="emoji"&&l.imageUrl?(g(),E("img",{key:0,src:l.imageUrl,alt:l.text,title:l.text,class:_e(["moment-card__emoji",{"moment-card__emoji--large":l.size===2}]),loading:"lazy",decoding:"async"},null,10,Cie)):(g(),E(ye,{key:1},[He(R(l.text),1)],64))],64))),128))}}),[["__scopeId","data-v-094f9288"]]),xie=Object.freeze(Object.defineProperty({__proto__:null,default:Rv},Symbol.toStringTag,{value:"Module"})),Eie=["id"],Tie=["href"],Aie=["aria-controls","aria-expanded"],i4=st(qe({__name:"MomentDescription",props:{id:{},segments:{},text:{default:""},href:{default:""},resetKey:{}},emits:["linkClick","textClick"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=O(null),a=O(!1),r=O(!1);function l(){const d=n.value;if(!d){r.value=!1;return}r.value=a.value||d.scrollHeight>d.clientHeight+1}function c(){a.value=!a.value,Pt(l)}return Yn(n,l),Ht(()=>void Pt(l)),Ee(()=>e.resetKey,()=>{a.value=!1,Pt(l)}),(d,u)=>(g(),E(ye,null,[h("p",{id:d.id,ref_key:"descriptionRef",ref:n,class:_e(["moment-card__desc",{"moment-card__desc--expanded":a.value}])},[d.segments.length?(g(),ue(Rv,{key:0,segments:d.segments,href:d.href,onLinkClick:u[0]||(u[0]=(m,f)=>i("linkClick",m,f)),onTextClick:u[1]||(u[1]=m=>i("textClick",m))},null,8,["segments","href"])):(g(),E("a",{key:1,href:d.href,class:"moment-card__text-link",draggable:"false",tabindex:"-1",onClick:u[2]||(u[2]=m=>i("textClick",m))},R(d.text),9,Tie))],10,Eie),r.value?(g(),E("button",{key:0,type:"button",class:"moment-card__desc-toggle","aria-controls":d.id,"aria-expanded":a.value,onClick:ht(c,["stop"])},[He(R(s(o)(a.value?"moment_card.collapse_text":"moment_card.expand_text"))+" ",1),h("span",{class:_e(a.value?"i-mingcute:up-line":"i-mingcute:down-line"),"aria-hidden":"true"},null,2)],8,Aie)):D("",!0)],64))}}),[["__scopeId","data-v-4aa5406d"]]),Lie=Object.freeze(Object.defineProperty({__proto__:null,default:i4},Symbol.toStringTag,{value:"Module"})),$ie=["aria-label"],Mie=["aria-label","onClick"],Rie=["src","alt","fetchpriority","onLoad"],Iie=["tabindex","aria-hidden","aria-label"],Bie=["tabindex","aria-hidden","aria-label"],Oie=8,WT=st(qe({__name:"MomentImageGallery",props:{images:{},imageRatios:{},altPrefix:{},containerWidth:{default:0}},emits:["coverLoad","preview"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=O(null),a=O(null),r=O(0),l=O([]),c=O(!1),d=O(!1),u=H(()=>e.images.map(z=>k3(z))),m=H(()=>e.images.map((z,Z)=>{const ae=e.imageRatios?.[Z];if(Nd(ae))return ae;const de=l.value[Z];return Nd(de)?de:void 0})),f=H(()=>r.value||e.containerWidth||0),b=H(()=>E3(f.value,m.value)),w=H(()=>e.images.length<=1),k=H(()=>({"--moment-gallery-height":`${b.value}px`,height:`${b.value}px`,maxHeight:`${P3}px`})),x={id:-1,startX:0,startY:0,lastX:0,lastY:0,startScroll:0,active:!1};let _=!1,y=0;function v(z){return m.value[z]}function S(z){const Z=v(z);return Nd(Z)&&Z<OE}function C(z){const Z=x3(v(z));if(Z)return{aspectRatio:String(Z),width:`calc(var(--moment-gallery-height, ${P3}px) * ${Z})`}}function P(z,Z){return xc(z,yX(v(Z),b.value))}function T(){const z=a.value;if(!z){c.value=!1,d.value=!1;return}const Z=z.scrollWidth-z.clientWidth;if(Z<=1){c.value=!1,d.value=!1;return}c.value=z.scrollLeft>1,d.value=z.scrollLeft<Z-1}function F(){y||(y=window.requestAnimationFrame(()=>{y=0,T()}))}function B(z){const Z=a.value;if(!Z)return;const ae=Array.from(Z.querySelectorAll("[data-gallery-item]"));if(!ae.length)return;const de=Z.scrollLeft,ie=z>0?ae.find(ee=>ee.offsetLeft>de+8):[...ae].reverse().find(ee=>ee.offsetLeft<de-8);Z.scrollTo({left:ie?ie.offsetLeft:de+z*Math.max(Z.clientWidth*.8,1),behavior:"smooth"})}function L(z,Z){z.preventDefault(),z.stopPropagation(),!(Z<0&&!c.value||Z>0&&!d.value)&&B(Z)}function q(z,Z){z.preventDefault(),z.stopPropagation();const ae=z.currentTarget instanceof HTMLElement?z.currentTarget:null;i("preview",u.value,Z,ae)}function K(z,Z){if(_){z.preventDefault(),z.stopPropagation(),_=!1;return}q(z,Z)}function M(z,Z){const ae=z.target instanceof HTMLImageElement?z.target:null;if(ae?.naturalWidth&&ae.naturalHeight){const de=ae.naturalWidth/ae.naturalHeight;if(Number.isFinite(de)&&de>0&&l.value[Z]!==de){const ie=l.value.slice();ie[Z]=de,l.value=ie}}Z===0&&i("coverLoad",z),F()}function $(z){if(w.value||z.pointerType!=="mouse"||z.button!==0)return;const Z=a.value;Z&&(x.id=z.pointerId,x.startX=x.lastX=z.clientX,x.startY=x.lastY=z.clientY,x.startScroll=Z.scrollLeft,x.active=!1,_=!1)}function G(z){if(z.pointerId!==x.id)return;const Z=a.value;if(!Z)return;x.lastX=z.clientX,x.lastY=z.clientY;const ae=z.clientX-x.startX;if(!x.active){if(Math.abs(ae)<Oie)return;x.active=!0,_=!0,n.value?.classList.add("moment-image-gallery--dragging"),Z.setPointerCapture(z.pointerId)}Z.scrollLeft=x.startScroll-ae}function N(z){if(z.pointerId!==x.id)return;const Z=a.value;x.active&&Z?.hasPointerCapture(z.pointerId)&&Z.releasePointerCapture(z.pointerId),x.id=-1,x.active=!1,n.value?.classList.remove("moment-image-gallery--dragging"),_&&window.setTimeout(()=>{_=!1},0)}function W(z){Math.abs(x.lastX-x.startX)>Math.abs(x.lastY-x.startY)&&(c.value||d.value)&&z.preventDefault()}function V(z){z.key==="ArrowRight"&&d.value?(z.preventDefault(),z.stopPropagation(),B(1)):z.key==="ArrowLeft"&&c.value&&(z.preventDefault(),z.stopPropagation(),B(-1))}return Yn(n,z=>{const Z=z[0]?.contentRect.width||0;Z>0&&Math.abs(Z-r.value)>.5&&(r.value=Z),F()}),di(a,"scroll",F,{passive:!0}),di(a,"pointerdown",$,{passive:!0}),di(a,"pointermove",G,{passive:!0}),di(a,"pointerup",N,{passive:!0}),di(a,"pointercancel",N,{passive:!0}),Ee(()=>[e.images,b.value],()=>{Pt(T)}),Ht(T),ri(()=>{y&&window.cancelAnimationFrame(y)}),(z,Z)=>(g(),E("div",{ref_key:"rootRef",ref:n,class:_e(["moment-image-gallery",{"moment-image-gallery--single":s(w)}]),style:dt(s(k)),onKeydown:V},[h("div",{ref_key:"trackRef",ref:a,class:"moment-image-gallery__track",role:"region","aria-label":s(o)("moment_card.gallery_region",{images:z.altPrefix})},[(g(!0),E(ye,null,Ze(z.images,(ae,de)=>(g(),E("button",{key:`${ae}-${de}`,type:"button","data-gallery-item":"",class:_e(["moment-image-gallery__item",{"moment-image-gallery__item--unknown-ratio":!v(de)}]),"aria-label":s(o)("moment_card.view_image",{images:z.altPrefix,index:de+1}),style:dt(C(de)),draggable:"false",onClick:ie=>K(ie,de)},[h("img",{class:_e(["moment-image-gallery__image",{"moment-image-gallery__image--long":S(de)}]),src:P(ae,de),alt:`${z.altPrefix} ${de+1}`,loading:"eager",fetchpriority:de<3?"auto":"low",decoding:"async",onLoad:ie=>M(ie,de),onDragstart:W},null,42,Rie)],14,Mie))),128))],8,$ie),h("button",{type:"button",class:_e(["moment-image-gallery__nav moment-image-gallery__nav--prev",{"is-enabled":s(c)}]),tabindex:s(c)?0:-1,"aria-hidden":!s(c),"aria-label":s(o)("moments.previous_image"),onClick:Z[0]||(Z[0]=ae=>L(ae,-1))},[...Z[2]||(Z[2]=[h("span",{"i-mingcute:left-line":"","aria-hidden":"true"},null,-1)])],10,Iie),h("button",{type:"button",class:_e(["moment-image-gallery__nav moment-image-gallery__nav--next",{"is-enabled":s(d)}]),tabindex:s(d)?0:-1,"aria-hidden":!s(d),"aria-label":s(o)("moments.next_image"),onClick:Z[1]||(Z[1]=ae=>L(ae,1))},[...Z[3]||(Z[3]=[h("span",{"i-mingcute:right-line":"","aria-hidden":"true"},null,-1)])],10,Bie),hi(z.$slots,"default",{},void 0,!0)],38))}}),[["__scopeId","data-v-df13c06b"]]),Die=Object.freeze(Object.defineProperty({__proto__:null,default:WT},Symbol.toStringTag,{value:"Module"})),Fie=["aria-label"],Vie=["aria-label","onClick"],Nie=["src","alt","fetchpriority","onLoad"],qT=st(qe({__name:"MomentImageGrid",props:{images:{},altPrefix:{}},emits:["coverLoad","preview"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=H(()=>e.images.map(c=>k3(c))),a=H(()=>DE(e.images.length)===2);function r(c,d){c.preventDefault(),c.stopPropagation();const u=c.currentTarget instanceof HTMLElement?c.currentTarget:null;i("preview",n.value,d,u)}function l(c,d){d===0&&i("coverLoad",c)}return(c,d)=>(g(),E("div",{class:_e(["moment-image-grid",{"moment-image-grid--two-columns":a.value}]),role:"region","aria-label":c.altPrefix},[(g(!0),E(ye,null,Ze(c.images,(u,m)=>(g(),E("button",{key:`${u}-${m}`,type:"button",class:"moment-image-grid__item","aria-label":s(o)("moment_card.view_image",{images:c.altPrefix,index:m+1}),onClick:f=>r(f,m)},[h("img",{class:"moment-image-grid__image",src:s(xc)(u,480),alt:`${c.altPrefix} ${m+1}`,loading:"eager",fetchpriority:m<3?"auto":"low",decoding:"async",onLoad:f=>l(f,m)},null,40,Nie)],8,Vie))),128)),hi(c.$slots,"default",{},void 0,!0)],10,Fie))}}),[["__scopeId","data-v-f08e59cb"]]),Uie=Object.freeze(Object.defineProperty({__proto__:null,default:qT},Symbol.toStringTag,{value:"Module"})),zie=["src","alt","aria-label"],o4=st(qe({__name:"MomentImageSet",props:{images:{},imageRatios:{},isNineGrid:{type:Boolean,default:!1},imageRatio:{},containerWidth:{default:0},authorName:{},forward:{type:Boolean,default:!1}},emits:["coverLoad","preview"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=H(()=>e.forward?"moment-card__forward-":"moment-card__"),a=H(()=>bv(e.images,e.isNineGrid)),r=H(()=>!a.value&&T3(e.images,{imageRatio:e.imageRatio,imageRatios:e.imageRatios})),l=H(()=>o("moment_card.author_images",{name:e.authorName})),c=H(()=>{const m=e.imageRatios?.[0]??e.imageRatio;if(!(m===void 0||!Number.isFinite(m)||m<=0||VE(m)))return{aspectRatio:String(Math.max(1,m)),maxWidth:`${fv}px`}});function d(m){m.preventDefault(),m.stopPropagation();const f=m.currentTarget instanceof HTMLElement?m.currentTarget:null;i("preview",e.images.map(b=>k3(b)),0,f)}function u(m){(m.key==="Enter"||m.key===" ")&&d(m)}return(m,f)=>a.value?(g(),E("div",{key:0,class:_e(`${n.value}grid-host`)},[A(qT,{images:m.images,"alt-prefix":l.value,onCoverLoad:f[0]||(f[0]=b=>i("coverLoad",b)),onPreview:f[1]||(f[1]=(b,w,k)=>i("preview",b,w,k))},{default:I(()=>[hi(m.$slots,"default",{},void 0,!0)]),_:3},8,["images","alt-prefix"])],2)):r.value?(g(),E("div",{key:1,class:_e(`${n.value}gallery-host`)},[A(WT,{images:m.images,"image-ratios":m.imageRatios,"alt-prefix":l.value,"container-width":m.containerWidth,onCoverLoad:f[2]||(f[2]=b=>i("coverLoad",b)),onPreview:f[3]||(f[3]=(b,w,k)=>i("preview",b,w,k))},{default:I(()=>[hi(m.$slots,"default",{},void 0,!0)]),_:3},8,["images","image-ratios","alt-prefix","container-width"])],2)):m.images.length?(g(),E("div",{key:2,class:_e([`${n.value}gallery`,`${n.value}gallery--1`]),style:dt(c.value),tabindex:"0",role:"button",onClick:d,onKeydown:u},[h("img",{src:s(xc)(m.images[0],s(fv)*2),alt:l.value,"aria-label":s(o)("moment_card.view_author_images",{name:m.authorName}),loading:"lazy",decoding:"async",onLoad:f[4]||(f[4]=b=>i("coverLoad",b))},null,40,zie),hi(m.$slots,"default",{},void 0,!0)],38)):D("",!0)}}),[["__scopeId","data-v-13fc5e58"]]),Hie=Object.freeze(Object.defineProperty({__proto__:null,default:o4},Symbol.toStringTag,{value:"Module"})),Wie=["aria-label"],qie=["href"],jie={class:"moment-card__forward-copy"},Kie=["href"],Gie={key:1},Yie=["href"],Zie=["href"],Xie=["href","aria-label"],jT=st(qe({__name:"MomentForwardCard",props:{forward:{},fallbackHref:{default:""},imageRatio:{},containerWidth:{default:0}},emits:["cardClick","activate","textClick","viewOriginalClick","authorClick","linkClick","coverLoad","preview"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=H(()=>e.forward.url||e.fallbackHref),a=H(()=>pb({mid:e.forward.authorMid,url:e.forward.authorUrl}));return(r,l)=>(g(),E("div",{class:_e(["moment-card__forward",{"moment-card__forward--draw":!!r.forward.images?.length}]),role:"button",tabindex:"0","aria-label":s(o)("moment_card.open_origin_moment",{name:r.forward.author}),onClick:l[9]||(l[9]=c=>i("cardClick",c)),onKeydown:[l[10]||(l[10]=Io(ht(c=>i("activate"),["self","stop"]),["enter"])),l[11]||(l[11]=Io(ht(c=>i("activate"),["self","stop","prevent"]),["space"]))]},[h("a",{href:n.value,class:"moment-card__permalink",draggable:"false",tabindex:"-1","aria-hidden":"true",onClick:l[0]||(l[0]=c=>i("textClick",c))},null,8,qie),h("div",jie,[a.value?(g(),E("a",{key:0,draggable:"false",href:a.value,class:"moment-card__forward-author",rel:"noopener noreferrer",onClick:l[1]||(l[1]=c=>i("authorClick",c))},"@"+R(r.forward.author),9,Kie)):(g(),E("strong",Gie,[h("a",{href:n.value,class:"moment-card__text-link",draggable:"false",tabindex:"-1",onClick:l[2]||(l[2]=c=>i("textClick",c))},"@"+R(r.forward.author),9,Yie)])),h("p",null,[!r.forward.title&&r.forward.richText?.length?(g(),ue(Rv,{key:0,segments:r.forward.richText,href:n.value,onLinkClick:l[3]||(l[3]=(c,d)=>i("linkClick",c,d)),onTextClick:l[4]||(l[4]=c=>i("textClick",c))},null,8,["segments","href"])):(g(),E("a",{key:1,href:n.value,class:"moment-card__text-link",draggable:"false",tabindex:"-1",onClick:l[5]||(l[5]=c=>i("textClick",c))},R(r.forward.title||r.forward.text||r.forward.fallback),9,Zie))]),h("a",{href:n.value,draggable:"false",class:"moment-card__desc-toggle","aria-label":s(o)("moment_card.open_origin_moment",{name:r.forward.author}),onClick:l[6]||(l[6]=c=>i("viewOriginalClick",c))},[He(R(s(o)("moment_card.view_original_post"))+" ",1),l[12]||(l[12]=h("span",{"i-tabler-chevron-right":"","aria-hidden":"true"},null,-1))],8,Xie)]),r.forward.images?.length?(g(),ue(o4,{key:0,forward:"",images:r.forward.images,"image-ratios":r.forward.imageRatios,"is-nine-grid":r.forward.isNineGrid,"image-ratio":r.imageRatio,"container-width":r.containerWidth,"author-name":r.forward.author,onCoverLoad:l[7]||(l[7]=c=>i("coverLoad",c)),onPreview:l[8]||(l[8]=(c,d,u)=>i("preview",c,d,u))},null,8,["images","image-ratios","is-nine-grid","image-ratio","container-width","author-name"])):D("",!0)],42,Wie))}}),[["__scopeId","data-v-3f1387c4"]]),Qie=Object.freeze(Object.defineProperty({__proto__:null,default:jT},Symbol.toStringTag,{value:"Module"}));function KT(e,t,i,o=()=>{}){const n=O(!1),a=O(0);let r=null,l=0,c=0,d=0,u=0,m=!1,f=!1,b=null,w=null,k=null,x=null,_=0;const y=18,v=30,S=120;function C(W){a.value=Number.isFinite(W.duration)&&W.duration>0?Math.min(100,Math.max(0,W.currentTime/W.duration*100)):0}function P(){k!==null&&(cancelAnimationFrame(k),k=null),x!==null&&(clearTimeout(x),x=null)}function T(){P(),r=null,m=!1,n.value=!1,w=null,u=0,_=0}function F(W,V){if(u<=0)return null;const z=W.duration;if(!Number.isFinite(z)||z<=0)return null;const Z=Math.min(z,v),ae=V-l;return Math.min(z,Math.max(0,d+ae/u*Z))}function B(W,V=performance.now()){const z=w;z!==null&&(_=V,W.currentTime=z)}function L(W,V){w=V,a.value=Math.min(100,Math.max(0,V/W.duration*100));const z=performance.now(),Z=z-_;if(Z>=S){P(),B(W,z);return}if(x!==null||k!==null)return;const ae=Math.max(0,S-Z);x=window.setTimeout(()=>{x=null,k=requestAnimationFrame(de=>{k=null,!(w===null||!m)&&B(W,de)})},ae)}function q(W){const V=e.value,z=W.currentTarget;if(!t.value||!V||W.button!==0||!Number.isFinite(V.duration)||V.duration<=0)return;const Z=z.getBoundingClientRect();i.value&&W.clientY>=Z.bottom-40||(r=W.pointerId,l=W.clientX,c=W.clientY,d=V.currentTime,u=Z.width,m=!1,w=null,_=0)}function K(W){if(m||o(),r!==W.pointerId)return;const V=e.value,z=W.currentTarget;if(!V||!Number.isFinite(V.duration)||V.duration<=0)return;const Z=W.clientX-l,ae=W.clientY-c;if(!m){const ie=Math.abs(Z),ee=Math.abs(ae);if(ie<y)return;if(ie<=ee){T();return}m=!0,n.value=!0,w=d,C(V),z.setPointerCapture(W.pointerId)}const de=F(V,W.clientX);de!==null&&L(V,de),W.preventDefault(),W.stopPropagation()}function M(W,V=!1){if(r!==W.pointerId)return;const z=W.currentTarget;z.hasPointerCapture(W.pointerId)&&z.releasePointerCapture(W.pointerId);const Z=m,ae=w;if(T(),!Z||V)return;const de=e.value;de&&ae!==null&&(de.currentTime=ae),f=!0,b!==null&&clearTimeout(b),b=window.setTimeout(()=>{f=!1,b=null},0),W.preventDefault(),W.stopPropagation()}function $(W){f&&(f=!1,W.preventDefault(),W.stopPropagation())}function G(W){W.preventDefault()}function N(){T(),b!==null&&(clearTimeout(b),b=null),f=!1}return ri(N),{isScrubbing:n,scrubProgress:a,resetPreviewScrub:T,disposeSwipeSeek:N,handlePreviewPointerDown:q,handlePreviewPointerMove:K,finishPreviewScrub:M,handlePreviewClick:$,handlePreviewDragStart:G}}const Jie=["src","controls","loop"],eoe={key:0,class:"moment-video-preview__progress","aria-hidden":"true"},n4=st(qe({__name:"MomentVideoPreview",props:{url:{},live:{type:Boolean}},emits:["video","canplay","leave"],setup(e,{emit:t}){const i=e,o=t,n=O(null),a=H(()=>!i.live&&p.value.momentsEnableVideoControls),r=H(()=>!i.live&&p.value.momentsEnableVideoPreviewSwipeSeek),{isScrubbing:l,scrubProgress:c,resetPreviewScrub:d,handlePreviewPointerDown:u,handlePreviewPointerMove:m,finishPreviewScrub:f,handlePreviewClick:b,handlePreviewDragStart:w}=KT(n,r,a),k=H(()=>r.value?{pointerdown:u,pointermove:m,pointerup:f,pointercancel:v=>f(v,!0),dragstart:w}:{});function x(v){b(v),a.value&&(v.preventDefault(),v.stopPropagation())}let _=!1;function y(){const v=!!n.value?.matches(":fullscreen"),S=p.value.momentsOnlyCoverVideoPreview?".moment-card__video-card-cover, .moment-card__cover--media":".moment-card";_&&!v&&!n.value?.closest(S)?.matches(":hover")&&o("leave"),_=v}return Ee(n,v=>o("video",v),{flush:"post"}),Ee(r,d),Ht(()=>document.addEventListener("fullscreenchange",y)),ri(()=>{document.removeEventListener("fullscreenchange",y),o("video",null)}),(v,S)=>(g(),E("span",ua({class:["moment-video-preview",{"moment-video-preview--scrubbable":r.value}]},im(k.value,!0),{onClick:x,onKeydown:S[1]||(S[1]=ht(()=>{},["stop"]))}),[h("video",{ref_key:"videoRef",ref:n,src:v.live?void 0:v.url,controls:a.value,loop:!v.live,draggable:!1,autoplay:"",muted:"",playsinline:"",onCanplayOnce:S[0]||(S[0]=C=>o("canplay",C))},null,40,Jie),s(l)&&!a.value?(g(),E("span",eoe,[h("span",{style:dt({transform:`scaleX(${s(c)/100})`})},null,4)])):D("",!0)],16))}}),[["__scopeId","data-v-e519d515"]]),toe=Object.freeze(Object.defineProperty({__proto__:null,default:n4},Symbol.toStringTag,{value:"Module"})),ioe=["src","alt"],ooe={key:1,class:"moment-card__text-cover moment-card__text-cover--video"},noe={key:3,class:"moment-card__video-stats"},aoe={class:"moment-card__video-stat-group"},roe={key:0},soe={key:0,class:"moment-card__video-duration"},loe={key:4,class:"moment-card__charge-badge"},coe={class:"moment-card__video-card-info"},doe={key:0,class:"moment-card__video-card-desc"},uoe={key:1,class:"moment-card__video-info-stats"},moe={key:0},poe={key:1},foe={key:2},boe=["href"],a4=st(qe({__name:"MomentVideoCard",props:{variant:{default:"original"},cover:{},coverAlt:{},title:{},desc:{},author:{},authorHref:{},textCoverText:{},chargeBadge:{},showStats:{type:Boolean},showPlay:{type:Boolean},play:{},statsInInfo:{type:Boolean},showDanmaku:{type:Boolean},danmaku:{},showDuration:{type:Boolean},duration:{},watchedAid:{},watchedBvid:{},previewActive:{type:Boolean},previewUrl:{}},emits:["coverLoad","mediaEnter","mediaLeave","previewVideo","previewCanplay","previewLeave","authorClick"],setup(e,{emit:t}){const i=t;function o(n){i("previewVideo",n instanceof Element?n:null)}return(n,a)=>(g(),E("a",{draggable:"false",class:_e(["moment-card__video-card",`moment-card__video-card--${n.variant}`])},[h("span",{class:"moment-card__video-card-cover ib-cover-action-host",onMouseenter:a[3]||(a[3]=r=>i("mediaEnter")),onMouseleave:a[4]||(a[4]=r=>i("mediaLeave"))},[n.cover?(g(),E("img",{key:0,src:n.cover,alt:n.coverAlt||n.title,loading:"lazy",decoding:"async",onLoad:a[0]||(a[0]=r=>i("coverLoad",r))},null,40,ioe)):(g(),E("span",ooe,[a[6]||(a[6]=h("span",{"i-tabler-player-play-filled":"",class:"moment-card__text-cover-icon","aria-hidden":"true"},null,-1)),h("span",null,R(n.textCoverText),1)])),n.previewActive&&n.previewUrl?(g(),ue(n4,{key:2,url:n.previewUrl,onVideo:o,onCanplay:a[1]||(a[1]=r=>i("previewCanplay",r)),onLeave:a[2]||(a[2]=r=>i("previewLeave"))},null,8,["url"])):D("",!0),n.showStats?(g(),E("span",noe,[h("span",aoe,[n.showPlay&&!n.statsInInfo?(g(),E("span",roe,[a[7]||(a[7]=h("span",{"i-mingcute:play-circle-line":"","aria-hidden":"true"},null,-1)),He(" "+R(n.play),1)])):D("",!0)]),n.showDuration?(g(),E("span",soe,R(n.duration),1)):D("",!0)])):D("",!0),n.chargeBadge?(g(),E("span",loe,R(n.chargeBadge),1)):D("",!0),hi(n.$slots,"coverAction",{},void 0,!0)],32),h("span",coe,[h("strong",null,[A(yv,{aid:n.watchedAid,bvid:n.watchedBvid},null,8,["aid","bvid"]),He(" "+R(n.title),1)]),n.desc?(g(),E("p",doe,R(n.desc),1)):D("",!0),n.statsInInfo&&(n.showPlay||n.showDanmaku)?(g(),E("small",uoe,[n.showPlay?(g(),E("span",moe,[a[8]||(a[8]=h("span",{"i-mingcute:play-circle-line":"","aria-hidden":"true"},null,-1)),He(" "+R(n.play),1)])):D("",!0),n.showDanmaku?(g(),E("span",poe,[a[9]||(a[9]=h("span",{"i-mingcute:danmaku-line":"","aria-hidden":"true"},null,-1)),He(" "+R(n.danmaku),1)])):D("",!0)])):n.statsInInfo?D("",!0):(g(),E("small",foe,[a[10]||(a[10]=h("span",{"i-tabler-user":"","aria-hidden":"true"},null,-1)),n.authorHref?(g(),E("a",{key:0,draggable:"false",href:n.authorHref,class:"moment-card__forward-author",rel:"noopener noreferrer",onClick:a[5]||(a[5]=r=>i("authorClick",r))},R(n.author),9,boe)):(g(),E(ye,{key:1},[He(R(n.author),1)],64))]))])],2))}}),[["__scopeId","data-v-e530266e"]]),goe=Object.freeze(Object.defineProperty({__proto__:null,default:a4},Symbol.toStringTag,{value:"Module"})),hoe={class:"moment-card__forward-video"},voe={class:"moment-card__forward-video-header"},_oe=["src"],yoe={key:1,class:"moment-card__forward-video-avatar","aria-hidden":"true"},woe={class:"moment-card__forward-video-name"},koe=["href"],GT=st(qe({__name:"MomentForwardVideo",props:{video:{},author:{},authorMid:{},authorUrl:{},authorFace:{},authorAction:{},fallback:{},href:{default:""},previewActive:{type:Boolean,default:!1},previewUrl:{default:""}},emits:["authorClick","actionClick","videoClick","mediaEnter","mediaLeave","previewLeave","previewVideo","previewCanplay"],setup(e,{emit:t}){const i=t,{t:o}=At(),n=H(()=>pb({mid:e.authorMid,url:e.authorUrl})),a=H(()=>W3(e.video)),r=H(()=>p.value.showVideoCardDuration&&!!e.video.duration);function l(c){i("previewVideo",c instanceof Element?c:null)}return(c,d)=>(g(),E("div",hoe,[h("div",voe,[(g(),ue(jn(n.value?"a":"span"),{href:n.value||void 0,class:"moment-card__forward-author moment-card__forward-video-identity",rel:n.value?"noopener noreferrer":void 0,onClick:d[0]||(d[0]=u=>n.value&&i("authorClick",u))},{default:I(()=>[c.authorFace?(g(),E("img",{key:0,src:s(pv)(c.authorFace),alt:"",loading:"lazy",decoding:"async"},null,8,_oe)):(g(),E("span",yoe,[...d[7]||(d[7]=[h("span",{"i-tabler-user":""},null,-1)])])),h("span",woe,R(c.author),1)]),_:1},8,["href","rel"])),h("a",{href:c.href,class:"moment-card__forward-video-action moment-card__text-link",draggable:"false",tabindex:"-1",onClick:d[1]||(d[1]=u=>i("actionClick",u))},R(c.authorAction||s(o)("moment_card.video_post")),9,koe)]),A(a4,{variant:"forward",href:c.video.url||void 0,target:"_blank",rel:"noopener noreferrer","aria-label":s(o)("moment_card.open_original_video",{title:c.video.title}),cover:s(xc)(c.video.cover),"cover-alt":c.video.title,title:c.video.title||c.fallback,desc:c.video.desc,author:c.author,"text-cover-text":c.fallback,"stats-in-info":"","show-stats":r.value&&!(c.previewActive&&s(p).momentsEnableVideoControls),"show-play":s(p).showVideoCardViewCount&&!!c.video.play,play:c.video.play,"show-danmaku":s(p).showVideoCardDanmakuCount&&!!c.video.danmaku,danmaku:c.video.danmaku,"show-duration":r.value,duration:c.video.duration,"watched-aid":c.video.aid,"watched-bvid":c.video.bvid,"preview-active":c.previewActive,"preview-url":c.previewUrl,onClick:d[2]||(d[2]=u=>i("videoClick",u)),onMediaEnter:d[3]||(d[3]=u=>i("mediaEnter")),onMediaLeave:d[4]||(d[4]=u=>i("mediaLeave")),onPreviewLeave:d[5]||(d[5]=u=>i("previewLeave")),onPreviewVideo:l,onPreviewCanplay:d[6]||(d[6]=u=>i("previewCanplay",u))},{coverAction:I(()=>[A(jm,{target:a.value,persistent:""},null,8,["target"])]),_:1},8,["href","aria-label","cover","cover-alt","title","desc","author","text-cover-text","show-stats","show-play","play","show-danmaku","danmaku","show-duration","duration","watched-aid","watched-bvid","preview-active","preview-url"])]))}}),[["__scopeId","data-v-1c9a932f"]]),Soe=Object.freeze(Object.defineProperty({__proto__:null,default:GT},Symbol.toStringTag,{value:"Module"})),Poe=["aria-label","aria-expanded","aria-controls"],Coe={class:"moment-card__hot-comment-label"},xoe={key:0,"i-svg-spinners:ring-resize":"","aria-hidden":"true"},Eoe={key:1,"i-tabler-message-circle-filled":"","aria-hidden":"true"},Toe={class:"moment-card__hot-comment-content"},YT=st(qe({__name:"MomentHotComment",props:{comment:{},expanded:{type:Boolean,default:!1},loading:{type:Boolean,default:!1},controls:{}},emits:["open"],setup(e,{emit:t}){const i=t,{t:o}=At();return(n,a)=>(g(),E("button",{type:"button",class:"moment-card__hot-comment","aria-label":s(o)("moment_card.view_hot_comment"),"aria-expanded":n.expanded,"aria-controls":n.controls,onClick:a[0]||(a[0]=ht(r=>i("open"),["stop"]))},[h("span",Coe,[n.loading?(g(),E("span",xoe)):(g(),E("span",Eoe)),He(" "+R(s(o)("moment_card.hot_comment")),1)]),h("span",Toe,[n.comment.richText.length?(g(),ue(Rv,{key:0,segments:n.comment.richText,linkable:!1},null,8,["segments"])):(g(),E(ye,{key:1},[He(R(n.comment.text),1)],64))])],8,Poe))}}),[["__scopeId","data-v-c379de3e"]]),Aoe=Object.freeze(Object.defineProperty({__proto__:null,default:YT},Symbol.toStringTag,{value:"Module"})),Loe=["href"],$oe=["src","alt"],Moe={key:2,class:"moment-card__video-stats"},Roe={class:"moment-card__video-stat-group"},Ioe={key:0},Boe={key:0,class:"moment-card__video-duration"},Ooe={key:3,class:"moment-card__live-mark"},Doe={key:4,class:"moment-card__charge-badge"},Foe={key:1,class:"moment-card__media moment-card__cover moment-card__text-cover moment-card__text-cover--video"},Voe=["href"],Noe={key:1,"i-tabler-live-photo":"",class:"moment-card__text-cover-icon"},Uoe={key:2,"i-tabler-player-play-filled":"",class:"moment-card__text-cover-icon"},ZT=st(qe({__name:"MomentMediaCover",props:{cover:{default:""},alt:{default:""},href:{default:""},live:{type:Boolean,default:!1},ready:{type:Boolean,default:!1},previewActive:{type:Boolean,default:!1},previewUrl:{default:""},showStats:{type:Boolean,default:!1},showPlay:{type:Boolean,default:!1},play:{default:""},showDuration:{type:Boolean,default:!1},duration:{default:""},chargeBadge:{default:""}},emits:["permalinkClick","mediaEnter","mediaLeave","coverLoad","previewVideo","previewCanplay","previewLeave"],setup(e,{emit:t}){const i=t,{t:o}=At();function n(a){i("previewVideo",a instanceof Element?a:null)}return(a,r)=>a.cover?(g(),E("div",{key:0,class:"moment-card__media moment-card__cover moment-card__cover--media",onMouseenter:r[4]||(r[4]=l=>i("mediaEnter")),onMouseleave:r[5]||(r[5]=l=>i("mediaLeave"))},[a.href?(g(),E("a",{key:0,class:"moment-card__permalink",href:a.href,tabindex:"-1","aria-hidden":"true",rel:"noopener noreferrer",onClickCapture:r[0]||(r[0]=l=>i("permalinkClick",l))},null,40,Loe)):D("",!0),h("img",{src:a.cover,alt:a.alt,class:_e({"is-ready":a.ready}),loading:"lazy",decoding:"async",onLoad:r[1]||(r[1]=l=>i("coverLoad",l))},null,42,$oe),a.previewActive&&a.previewUrl?(g(),ue(n4,{key:1,url:a.previewUrl,live:a.live,onVideo:n,onCanplay:r[2]||(r[2]=l=>i("previewCanplay",l)),onLeave:r[3]||(r[3]=l=>i("previewLeave"))},null,8,["url","live"])):D("",!0),a.showStats?(g(),E("span",Moe,[h("span",Roe,[a.showPlay?(g(),E("span",Ioe,[r[7]||(r[7]=h("span",{"i-mingcute:play-circle-line":"","aria-hidden":"true"},null,-1)),He(" "+R(a.play),1)])):D("",!0)]),a.showDuration?(g(),E("span",Boe,R(a.duration),1)):D("",!0)])):D("",!0),a.live?(g(),E("span",Ooe,[...r[8]||(r[8]=[He(" LIVE ",-1),h("span",{"i-svg-spinners:pulse-3":"","aria-hidden":"true"},null,-1)])])):D("",!0),a.chargeBadge?(g(),E("span",Doe,R(a.chargeBadge),1)):D("",!0)],32)):(g(),E("div",Foe,[a.href?(g(),E("a",{key:0,draggable:"false",class:"moment-card__permalink",href:a.href,tabindex:"-1","aria-hidden":"true",rel:"noopener noreferrer",onClickCapture:r[6]||(r[6]=l=>i("permalinkClick",l))},null,40,Voe)):D("",!0),a.live?(g(),E("span",Noe)):(g(),E("span",Uoe)),h("span",null,R(a.live?s(o)("moment_card.live_post"):s(o)("moment_card.video_post")),1)]))}}),[["__scopeId","data-v-ec73ca0a"]]),zoe=Object.freeze(Object.defineProperty({__proto__:null,default:ZT},Symbol.toStringTag,{value:"Module"})),Hoe=["aria-label"],Woe=["src"],qoe={class:"moment-repost__body"},joe=["disabled"],Koe={class:"moment-repost__shortcut"},Goe={key:0,class:"ib-submit-spinner","aria-hidden":"true"},Yoe={key:0,class:"moment-repost__error",role:"alert"},Zoe=["href"],XT=st(qe({__name:"MomentRepost",props:{momentId:{}},emits:["close","sent"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=$o(),r=Mo(),l=O(null),c=O(),d=O(!1),u=O(!0),m=O(!1),f=O(!1),b=O(""),w=O(1e3),k=O(20),x=String(Ci()||""),_=`${x}:${i.momentId}`,y=`${x}_${Math.floor(Date.now()/1e3)}_${Math.floor(Math.random()*1e4)}`,v=H(()=>l.value?.remaining??w.value);let S=!0,C=!1;function P(){return l.value?.nodes.findLast(L=>L.topic)?.topic}function T(L){if(L?.code!==0)throw new Error(L?.message||L?.msg||n("moment_card.repost_failed"));return L.data}async function F(){u.value=!0,b.value="";try{if(!xi()||!x)throw new Error(n("moment_card.repost_login"));const L=T(await it.moment.getRepostConfig());if(!S)return;w.value=Number(L?.settings?.max_content_length)||1e3,k.value=Number(L?.settings?.max_at_count)||20,d.value=!!L?.permissions?.commercial?.allowable,m.value=!0}catch(L){S&&(b.value=L instanceof Error?L.message:n("moment_card.repost_failed"))}finally{S&&(u.value=!1)}}async function B(){if(f.value||!m.value||!l.value)return;if(Y3.has(_)){b.value=n("moment_card.repost_pending");return}if(l.value.sync(),b.value="",v.value<0){b.value=n("moment_card.repost_too_long");return}const L=xi();if(!L||String(Ci()||"")!==x){b.value=n("moment_card.repost_login");return}const q=vJ(i.momentId,l.value.nodes,y,P(),Number(c.value?.id)||void 0);Y3.add(_),f.value=!0;try{T(await it.moment.checkRepost({content:q.dyn_req.content,scene:4,attach_card:q.dyn_req.attach_card,csrf:L})),T(await it.moment.submitRepost({...q,csrf:L})),C=!0,zd.delete(_),a.success(n("moment_card.repost_success")),S&&o("sent")}catch(K){const M=K instanceof Error?K.message:n("moment_card.repost_failed");S?b.value=M:a.error(M)}finally{Y3.delete(_),f.value=!1}}return Ht(()=>{const L=zd.get(_);L&&(l.value?.setNodes(L.nodes),L.commercialId&&(c.value={id:String(L.commercialId),name:n("moment_card.repost_commercial")})),F()}),ri(()=>{if(S=!1,C||!l.value)return;l.value.sync();const L=l.value.nodes;L.length||c.value?(zd.size>=50&&zd.delete(zd.keys().next().value),zd.set(_,{nodes:L,topic:P(),commercialId:Number(c.value?.id)||void 0})):zd.delete(_)}),(L,q)=>(g(),E("section",{class:"moment-repost","aria-label":s(n)("moment_card.repost"),onClick:q[2]||(q[2]=ht(()=>{},["stop"])),onKeydown:q[3]||(q[3]=ht(()=>{},["stop"]))},[s(r).userInfo.face?(g(),E("img",{key:0,class:"moment-repost__avatar",src:s(r).userInfo.face,alt:""},null,8,Woe)):D("",!0),h("div",qoe,[A(Z3,{ref_key:"editor",ref:l,placeholder:s(n)("moment_card.repost_placeholder"),"max-length":w.value,"max-mentions":k.value,disabled:f.value,"commercial-allowed":d.value,autofocus:"","toolbar-pinned":"",onSubmit:B,onCommercial:q[1]||(q[1]=K=>c.value=K)},{attachments:I(()=>[c.value?(g(),E("button",{key:0,class:"moment-repost__selection ib-ghost-button",type:"button",disabled:f.value,onClick:q[0]||(q[0]=K=>c.value=void 0)},[He(R(c.value.name)+" ",1),q[4]||(q[4]=h("span",{"i-tabler-x":"","aria-hidden":"true"},null,-1))],8,joe)):D("",!0)]),actions:I(()=>[h("span",Koe,R(s(n)("moment_card.comment_send_keys")),1),A(so,{class:"moment-repost__submit",type:"primary",size:"small",title:s(n)("moment_card.comment_send_shortcut"),disabled:u.value||!m.value||v.value<0,"aria-disabled":f.value||u.value||!m.value||v.value<0,"aria-busy":f.value,onClick:B},{default:I(()=>[f.value?(g(),E("span",Goe)):D("",!0),h("span",{class:_e(["ib-submit-label",{"is-hidden":f.value}])},R(s(n)("moment_card.repost")),3)]),_:1},8,["title","disabled","aria-disabled","aria-busy"])]),_:1},8,["placeholder","max-length","max-mentions","disabled","commercial-allowed"]),b.value?(g(),E("p",Yoe,[He(R(b.value)+" ",1),m.value?D("",!0):(g(),E("button",{key:0,class:"ib-ghost-button",type:"button",onClick:F},R(s(n)("moment_card.repost_retry")),1)),h("a",{href:`https://t.bilibili.com/${L.momentId}?tab=1`,target:"_blank",rel:"noopener noreferrer"},R(s(n)("moments.new_tab")),9,Zoe)])):D("",!0)])],40,Hoe))}}),[["__scopeId","data-v-9dc9c420"]]),Xoe=Object.freeze(Object.defineProperty({__proto__:null,default:XT},Symbol.toStringTag,{value:"Module"})),Qoe={class:"moment-vote__header"},Joe={key:0},ene=["aria-label"],tne={key:1,class:"moment-vote__error"},ine={key:0,class:"moment-vote__hint"},one=["role"],nne=["role","aria-checked","disabled","onClick"],ane={key:1,class:"moment-vote__option-image"},rne=["src"],sne={key:1,"i-tabler-photo-off":"","aria-hidden":"true"},lne={class:"moment-vote__option-body"},cne={class:"moment-vote__option-text"},dne=["aria-label"],une={key:1,class:"moment-vote__option-result"},mne=["aria-expanded"],pne={class:"moment-vote__meta"},fne=["disabled","aria-busy"],bne={key:0,"i-svg-spinners:ring-resize":"","aria-hidden":"true"},gne={key:1},r4=6,QT=st(qe({__name:"MomentVote",props:{voteId:{},momentId:{},fallbackTitle:{},fallbackDesc:{},fallbackEndTime:{}},setup(e){const t=e,{t:i}=At(),o=$o(),n=O(null),a=O([]),r=O([]),l=O(!1),c=O(!1),d=O(""),u=O(!1),m=O();let f=0;const b=H(()=>Math.max(1,n.value?.choiceCount||1)),w=H(()=>!!(n.value?.type===1||n.value?.options.some(V=>V.imageUrl))),k=H(()=>{const V=n.value?.endTime||t.fallbackEndTime||0;return V>0&&Date.now()/1e3>=V||n.value?.status===4}),x=H(()=>!!(r.value.length||n.value?.selectedVotes.length)),_=H(()=>k.value||x.value),y=H(()=>(n.value?.options.length||0)>r4),v=H(()=>y.value?(n.value?.options.length||0)-r4:0),S=H(()=>{const V=n.value?.options||[];return y.value&&!u.value?V.slice(0,r4):V}),C=H(()=>Math.max(0,n.value?.total||0)),P=H(()=>Math.max(0,...n.value?.options.map(V=>V.count)||[])),T=H(()=>{const V=n.value?.endTime||t.fallbackEndTime||0,z=Math.ceil((V-Date.now()/1e3)/60);if(z<=0)return"";const Z=Math.floor(z/1440),ae=Math.floor(z%1440/60),de=z%60,ie=[Z>0?i("moments.vote_time_day",{count:Z}):"",ae>0?i("moments.vote_time_hour",{count:ae}):"",de>0||!Z&&!ae?i("moments.vote_time_minute",{count:de}):""].filter(Boolean);return i("moments.vote_ends_in",{time:ie.join("")})});function F(V){if(Array.isArray(V))return V.map(Number).filter(Z=>Number.isInteger(Z)&&Z>0);if(typeof V=="string")return V.split(",").map(Number).filter(Z=>Number.isInteger(Z)&&Z>0);const z=Number(V);return Number.isInteger(z)&&z>0?[z]:[]}function B(V){const z=V?.data?.vote_info||V?.data?.info;if(!z||typeof z!="object")return null;const Z=Array.isArray(z.options)?z.options:[],ae=Z.map((ee,Y)=>({index:Number(ee.opt_idx??ee.idx??Y+1),text:String(ee.opt_desc??ee.desc??ee.title??""),count:Math.max(0,Number(ee.cnt??ee.total)||0),imageUrl:String(ee.img_url??ee.cover??"")})).filter(ee=>ee.index>0&&(ee.text||ee.imageUrl)),de=Z.filter(ee=>!!(ee.is_vote??ee.my_vote??ee.checked)).map((ee,Y)=>Number(ee.opt_idx??ee.idx??Y+1)),ie=[...F(z.my_votes??z.my_vote??z.votes),...F(V?.data?.my_votes??V?.data?.my_vote??V?.data?.votes),...de].filter((ee,Y,X)=>X.indexOf(ee)===Y);return{title:String(z.title||t.fallbackTitle||""),type:Number(z.type)||0,choiceCount:Math.max(1,Number(z.choice_cnt)||1),endTime:Math.max(0,Number(z.end_time??z.endtime)||t.fallbackEndTime||0),status:Number(z.status)||0,total:Math.max(0,Number(z.join_num??z.cnt??z.total)||0),options:ae,selectedVotes:ie}}async function L(){const V=++f;l.value=!0,d.value="";try{const z=await it.moment.getMomentVote({vote_id:t.voteId});if(V!==f)return;if(z?.code!==0)throw new Error(z?.message||i("moments.vote_load_failed"));const Z=B(z);if(!Z||!Z.options.length)throw new Error(i("moments.vote_load_failed"));n.value=Z,r.value.length||(a.value=[...Z.selectedVotes])}catch(z){V===f&&(d.value=z instanceof Error?z.message:i("moments.vote_load_failed"))}finally{V===f&&(l.value=!1)}}function q(V){return a.value.includes(V)||r.value.includes(V)||!!n.value?.selectedVotes.includes(V)}function K(V){if(!(k.value||x.value||c.value)){if(b.value===1){a.value=[V];return}if(a.value.includes(V)){a.value=a.value.filter(z=>z!==V);return}a.value.length<b.value&&(a.value=[...a.value,V])}}function M(V){return C.value?Math.min(100,Math.max(0,V.count/C.value*100)):0}function $(V){return M(V).toFixed(1)}function G(V){return _.value&&P.value>0&&V.count===P.value}function N(){u.value=!u.value,!u.value&&Pt(()=>{const V=m.value;V&&V.getBoundingClientRect().top<0&&V.scrollIntoView({block:"nearest"})})}async function W(){if(!a.value.length||c.value||k.value||x.value)return;const V=xi(),z=Number(Ci());if(!V||!Number.isSafeInteger(z)||z<=0){o.warning(i("moments.login_to_vote"));return}c.value=!0;try{const Z=await it.moment.submitMomentVote({vote_id:Number(t.voteId),votes:a.value,voter_uid:z,status:0,op_bit:0,dynamic_id:t.momentId,csrf:V,csrf_token:V});if(Z?.code!==0)throw new Error(Z?.message||i("moments.vote_submit_failed"));r.value=[...a.value],o.success(i("moments.vote_submit_succeeded")),await L()}catch(Z){o.error(Z instanceof Error?Z.message:i("moments.vote_submit_failed"))}finally{c.value=!1}}return Ee(()=>t.voteId,()=>{n.value=null,a.value=[],r.value=[],u.value=!1,L()},{immediate:!0}),(V,z)=>(g(),E("section",{ref_key:"rootRef",ref:m,class:"moment-vote",onClick:z[0]||(z[0]=ht(()=>{},["stop"])),onKeydown:z[1]||(z[1]=ht(()=>{},["stop"]))},[h("header",Qoe,[h("strong",null,R(n.value?.title||V.fallbackTitle),1),!n.value&&V.fallbackDesc?(g(),E("small",Joe,R(V.fallbackDesc),1)):D("",!0)]),l.value&&!n.value?(g(),E("div",{key:0,class:"moment-vote__loading","aria-label":s(i)("moments.vote_loading")},[(g(),E(ye,null,Ze(2,Z=>h("span",{key:Z})),64))],8,ene)):d.value&&!n.value?(g(),E("div",tne,[h("span",null,R(d.value),1),h("button",{type:"button",onClick:L},R(s(i)("moments.vote_retry")),1)])):n.value?(g(),E(ye,{key:2},[b.value>1&&!_.value?(g(),E("small",ine,R(s(i)("moments.vote_select_up_to",{count:b.value})),1)):D("",!0),h("div",{class:_e(["moment-vote__options",{"moment-vote__options--image":w.value}]),role:b.value===1?"radiogroup":"group"},[(g(!0),E(ye,null,Ze(S.value,Z=>(g(),E("button",{key:Z.index,type:"button",class:_e(["moment-vote__option",{"is-selected":q(Z.index),"is-result":_.value,"is-max-result":G(Z)}]),role:b.value===1?"radio":"checkbox","aria-checked":q(Z.index),disabled:k.value||x.value||c.value,onClick:ae=>K(Z.index)},[_.value?(g(),E("span",{key:0,class:"moment-vote__option-fill",style:dt({width:`${M(Z)}%`})},null,4)):D("",!0),w.value?(g(),E("span",ane,[Z.imageUrl?(g(),E("img",{key:0,src:s(xc)(Z.imageUrl,320),alt:"",loading:"lazy",decoding:"async"},null,8,rne)):(g(),E("span",sne))])):D("",!0),h("span",lne,[h("span",cne,R(Z.text),1),_.value&&q(Z.index)?(g(),E("span",{key:0,"i-tabler-circle-check-filled":"",class:"moment-vote__option-selected","aria-label":s(i)("moments.vote_selected")},null,8,dne)):D("",!0),_.value?(g(),E("span",une,R($(Z))+"% ",1)):(g(),E("span",{key:2,class:_e(["moment-vote__option-check",b.value===1?"is-radio":""]),"aria-hidden":"true"},null,2))])],10,nne))),128))],10,one),y.value?(g(),E("button",{key:1,type:"button",class:"moment-vote__toggle","aria-expanded":u.value,onClick:N},[h("span",null,R(u.value?s(i)("moments.vote_collapse_options"):s(i)("moments.vote_expand_options",{count:v.value})),1),h("span",{class:_e(u.value?"i-mingcute:up-line":"i-mingcute:down-line"),"aria-hidden":"true"},null,2)],8,mne)):D("",!0),h("footer",pne,[h("span",null,[He(R(s(i)("moments.vote_participants",{count:n.value.total}))+" ",1),T.value?(g(),E(ye,{key:0},[He(" · "+R(T.value),1)],64)):D("",!0)]),h("span",null,R(k.value?s(i)("moments.vote_ended"):x.value?s(i)("moments.vote_submitted"):s(i)("moments.vote_ongoing")),1)]),_.value?D("",!0):(g(),E("button",{key:2,type:"button",class:"moment-vote__submit",disabled:!a.value.length||c.value,"aria-busy":c.value||void 0,onClick:W},[c.value?(g(),E("span",bne)):(g(),E("span",gne,R(s(i)("moments.vote_submit")),1))],8,fne))],64)):D("",!0)],544))}}),[["__scopeId","data-v-686a62d7"]]),hne=Object.freeze(Object.defineProperty({__proto__:null,default:QT},Symbol.toStringTag,{value:"Module"})),vne={key:0,class:"moment-card__last-seen"},_ne={class:"moment-card__surface"},yne=["aria-label","aria-expanded","title","onKeydown"],wne=["href"],kne={key:0,class:"moment-card__body"},Sne={class:"moment-card__body"},Pne={key:0,class:"moment-card__title"},Cne=["href"],xne=["href"],Ene={key:0,class:"moment-card__charge-badge"},JT=st(qe({__name:"MomentCard",props:{moment:{},cardWidth:{default:520},imageRatio:{},ready:{type:Boolean,default:!1},entering:{type:Boolean,default:!1},previewActive:{type:Boolean,default:!1},previewUrl:{default:""},isLikeLoading:{type:Boolean,default:!1},isReservationLoading:{type:Boolean,default:!1},lastSeen:{type:Boolean,default:!1}},emits:["cardElement","openLottery","openDetail","openMedia","openImagePreview","mediaEnter","mediaLeave","coverLoad","previewVideo","previewCanplay","openLink","toggleLike","toggleReservation","removed"],setup(e,{emit:t}){const i=t,{t:o}=At(),{mainAppRef:n}=Mi(),a=QQ();Km(()=>[Number(e.moment.author.mid)]);const r=H(()=>{const Q=Math.max(1,e.cardWidth/520);return{"--moment-card-text-cover-min-height":`${Math.round(176*Q)}px`}}),l=H(()=>pb(e.moment.author)),c=H(()=>pb({mid:e.moment.forward?.authorMid,url:e.moment.forward?.authorUrl})),d=H(()=>W3({aid:e.moment.aid,bvid:e.moment.bvid,epid:e.moment.epid})),u=H(()=>`moment-card-desc-${e.moment.id.replace(/[^\w-]/g,"-")}`),m=H(()=>`moment-card-comments-${e.moment.id.replace(/[^\w-]/g,"-")}`),f=O(!1),b=O(0),w=O(0),k=O(null);function x(){a.expanded||(f.value=!1),j3(a)}function _(){f.value=!f.value,f.value&&a.expanded&&j3(a)}function y(Q){const ve=O(!1),Oe=O(!1);let xe;function je(){clearTimeout(xe),Oe.value=!1,ve.value=!0}function et(){requestAnimationFrame(()=>{requestAnimationFrame(()=>{Q()&&(Oe.value=!0)})})}function ot(){clearTimeout(xe),Oe.value=!1,xe=setTimeout(()=>{ve.value=!1},220)}return ri(()=>clearTimeout(xe)),{mounted:ve,entered:Oe,mount:je,enter:et,leave:ot}}const v=y(()=>f.value),{mounted:S,entered:C}=v;Ee(f,Q=>{Q?(v.mount(),v.enter()):v.leave()});const P=y(()=>a.expanded),{mounted:T,entered:F}=P,B=O(null),L=O(!1);let q=!1,K=!1,M;Ee(()=>a.expanded,Q=>{Q?(q=!1,L.value=!0,P.mount(),!a.loading&&(a.page>0||a.error||a.done)&&$()):(K=!1,clearTimeout(M),L.value=!1,P.leave())});function $(){q||(q=!0,L.value=!1,P.enter(),K&&(K=!1,clearTimeout(M),M=setTimeout(()=>{B.value?.locateHotComment()},260)))}function G(){if(!a.expanded){K=!0,f.value=!1,j3(a);return}B.value?.locateHotComment()}ri(()=>clearTimeout(M));async function N(){a.expanded&&(x(),await Pt(),k.value?.focusCommentsToggle())}const W=H(()=>Math.max(0,e.cardWidth-32)),V=H(()=>Math.max(0,e.cardWidth-58)),z=H(()=>p.value.showVideoCardDuration&&!!e.moment.duration),Z=H(()=>p.value.showVideoCardViewCount&&!!e.moment.videoPlay||z.value);function ae(Q){const ve=Number(Q.aid||0);if(!Number.isFinite(ve)||ve<=0)return null;const Oe=zo(Q.url||(Q.bvid?`https://www.bilibili.com/video/${Q.bvid}`:`https://www.bilibili.com/video/av${ve}`));return Oe?{id:ve,aid:ve,bvid:Q.bvid,title:Q.title,cover:Q.cover,durationStr:Q.duration,viewStr:Q.play,danmakuStr:Q.danmaku,url:Oe,author:Q.author,threePointV2:[]}:null}const de=H(()=>!e.moment.isVideo||e.moment.isLive?null:ae({aid:e.moment.aid,bvid:e.moment.bvid,title:e.moment.title||o("moment_card.video_post"),cover:e.moment.images[0]||e.moment.chargeCover||"",duration:e.moment.duration,play:e.moment.videoPlay,danmaku:e.moment.videoDanmaku,url:e.moment.videoUrl,author:{name:e.moment.author.name,authorFace:pv(e.moment.author.face),mid:Number(e.moment.author.mid)||void 0,authorUrl:e.moment.author.url||void 0}})),ie=H(()=>e.moment.isLive&&e.moment.roomId?`https://live.bilibili.com/${e.moment.roomId}`:e.moment.isVideo&&w3(e.moment)||e.moment.url),ee=O(!1),Y=O({}),X=O(null);function te(Q){if(Q.stopPropagation(),Q.preventDefault(),!X.value)return;const ve=X.value.getBoundingClientRect(),Oe=q3(ve,window.innerWidth,window.innerHeight);ee.value=!1,Y.value={position:"fixed",top:Oe.top,bottom:Oe.bottom,left:`${Oe.left}px`,width:`${Oe.width}px`,maxHeight:`${Oe.maxHeight}px`},ee.value=!0}function be(){ee.value=!1}let we=null,Ae,We=!1;function Qe(Q=we){const Oe=we?.getRootNode()?.getSelection?.()||window.getSelection();return!!(Q&&Oe?.toString()&&Oe.rangeCount&&Oe.getRangeAt(0).intersectsNode(Q))}function re(Q){!Q.isPrimary||Q.button!==0||(Ae={id:Q.pointerId,x:Q.clientX,y:Q.clientY,time:Q.timeStamp},We=Qe())}function J(Q){!Ae||Ae.id!==Q.pointerId||Math.hypot(Q.clientX-Ae.x,Q.clientY-Ae.y)>6&&(We=!0)}function se(Q){!Ae||Ae.id!==Q.pointerId||(J(Q),(Q.timeStamp-Ae.time>=500||Q.type==="pointercancel")&&(We=!0),Ae=void 0)}function ge(Q){return Om(Q)||!Q.detail||!We&&!Qe()?!1:(Q.preventDefault(),Q.stopPropagation(),!0)}function ce(Q,ve=e.moment){if(Q.defaultPrevented||Om(Q))return;const Oe=Q.target;if(Oe instanceof Element){const xe=Oe.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]');if(xe&&xe!==Q.currentTarget)return}ge(Q)||(Q.stopPropagation(),i("openDetail",ve))}function U(Q,ve=e.moment,Oe=!1){Om(Q)||ge(Q)||(Q.preventDefault(),Q.stopPropagation(),i("openDetail",ve,Oe))}function oe(Q){if(Q.eventPhase===Event.CAPTURING_PHASE&&Q.target?.closest(".moment-video-preview"))return;const ve=Q.target?.closest("button, a");if(ve&&ve!==Q.currentTarget){Q.preventDefault();return}ge(Q)||Om(Q)||(Q.preventDefault(),Q.stopPropagation(),i("openMedia",e.moment))}function le(){const Q=e.moment.forward;if(!Q?.url)return null;const ve=Q.images||[];return{id:Q.id||Q.url,author:{mid:Q.authorMid||"",name:Q.author,face:Q.authorFace||"",url:Q.authorUrl},publishedAt:e.moment.publishedAt,title:Q.title,text:Q.text,richText:[],images:ve,imageRatios:Q.imageRatios,isNineGrid:Q.isNineGrid,time:"",likeCount:0,isLiked:!1,isLikeDisabled:!0,commentCount:0,url:Q.url,isVideo:!1,isRegularVideo:!1,isUgcSeason:!1,isDraw:ve.length>0,isPgc:!1,isLive:!1,isChargeExclusive:!1,isForward:!1,isArticle:!!Q.isArticle,isUpRecommendation:!1,isVideoReservation:!1,isLiveReservation:!1,mediaMeta:"",liveArea:"",livePopularity:"",duration:"",videoPlay:"",videoDanmaku:""}}const fe=H(()=>le()??e.moment);Aa("getVideoType",()=>"common");function De(Q){we=Q instanceof HTMLElement?Q:null,i("cardElement",we)}ri(()=>{we?.querySelectorAll("source").forEach(Q=>Q.removeAttribute("srcset")),we?.querySelectorAll("img").forEach(Q=>{Q.removeAttribute("srcset"),Q.removeAttribute("src")}),we=null});function ke(Q){i("coverLoad",Q,e.moment.id)}function me(Q,ve,Oe){i("openImagePreview",Q,ve,Oe)}function Le(Q){i("previewVideo",Q instanceof Element?Q:null,e.moment)}function $e(Q,ve,Oe,xe){ge(Q)||!ve||Om(Q)||(Q.preventDefault(),Q.stopPropagation(),i("openLink",{url:ve,kind:Oe||S3(ve),video:xe}))}function Be(Q){$e(Q,l.value,"other")}function Ne(Q){$e(Q,c.value,"other")}function Se(Q){const ve=e.moment.forward?.video;ve?.url&&$e(Q,ve.url,"video",ve)}function he(Q,ve){if(!ge(Q)){if(ve&&Lv(ve)&&!Om(Q)){Q.preventDefault(),Q.stopPropagation(),i("openLottery",ve);return}$e(Q,ve,ve?S3(ve):"other")}}function Ce(Q){const ve=e.moment.additional?.url;he(Q,ve)}return(Q,ve)=>(g(),E("article",{ref:De,class:_e(["moment-card",{"moment-card--text":!Q.moment.images.length&&!Q.moment.isVideo&&!Q.moment.isLive&&!Q.moment.isChargeExclusive&&!Q.moment.forward?.video,"moment-card--compact-text":s(RE)(Q.moment),"moment-card--forward-video":!!Q.moment.forward?.video,"moment-card--forward-draw":!!Q.moment.forward?.images?.length,"moment-card--charge":Q.moment.isChargeExclusive,"moment-card--preparing":!Q.ready,"moment-card--entering":Q.entering}]),"data-layout-edit-target":"moment-card","data-layout-settings-menu":"IbPages","data-layout-settings-page":"moments","data-layout-settings-title-key":"settings.moments_card_open_mode",tabindex:"0",role:"button",style:dt(r.value),onMouseenter:ve[31]||(ve[31]=Oe=>!Q.moment.isLive&&!s(p).momentsOnlyCoverVideoPreview&&i("mediaEnter",Q.moment)),onMouseleave:ve[32]||(ve[32]=Oe=>i("mediaLeave",Q.moment)),onPointerdownCapture:re,onPointermoveCapture:J,onPointerupCapture:se,onPointercancelCapture:se,onClick:ve[33]||(ve[33]=Oe=>ce(Oe)),onKeydown:[ve[34]||(ve[34]=Io(ht(Oe=>i("openDetail",Q.moment),["self"]),["enter"])),ve[35]||(ve[35]=Io(ht(Oe=>i("openDetail",Q.moment),["self","prevent"]),["space"]))]},[Q.lastSeen?(g(),E("span",vne,R(s(o)("moments.last_seen")),1)):D("",!0),h("div",_ne,[A(UE,{author:Q.moment.author,href:Q.moment.url,time:Q.moment.time,meta:Q.moment.isVideo&&!Q.moment.isLive?s(o)("moment_card.video_post"):"",onAuthorClick:Be,onDetailClick:ve[0]||(ve[0]=Oe=>U(Oe))},{actions:I(()=>[h("button",{ref_key:"moreBtnRef",ref:X,type:"button",class:_e(["moment-card__more-btn",{"is-open":ee.value}]),"data-layout-edit-target":"moment-card-more","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"video-card","data-layout-settings-title-key":"settings.group_video_card_context_menu","aria-label":s(o)("video_card.operation.more_options"),"aria-haspopup":"menu","aria-expanded":ee.value,title:s(o)("video_card.operation.more_options"),onClick:ht(te,["stop","prevent"]),onKeydown:[Io(ht(te,["stop","prevent"]),["enter"]),Io(ht(te,["stop","prevent"]),["space"])]},[...ve[36]||(ve[36]=[h("span",{"i-mingcute:more-2-line":"","aria-hidden":"true"},null,-1)])],42,yne)]),_:1},8,["author","href","time","meta"]),h("div",{class:_e(["moment-card__main",{"moment-card__main--video":Q.moment.isVideo||!Q.moment.isChargeExclusive&&Q.moment.isLive,"moment-card__main--live":!Q.moment.isChargeExclusive&&Q.moment.isLive}])},[h("a",{href:Q.moment.url,class:"moment-card__permalink",draggable:"false",tabindex:"-1","aria-hidden":"true",onClick:ve[1]||(ve[1]=Oe=>U(Oe))},null,8,wne),Q.moment.isVideo&&!Q.moment.isLive?(g(),E(ye,{key:0},[!Q.moment.descInherited&&(Q.moment.richText.length||s(Bm)(Q.moment))?(g(),E("div",kne,[A(i4,{id:u.value,segments:Q.moment.richText,text:s(Bm)(Q.moment),href:Q.moment.url,"reset-key":Q.moment.id,onLinkClick:he,onTextClick:ve[2]||(ve[2]=Oe=>U(Oe))},null,8,["id","segments","text","href","reset-key"])])):D("",!0),A(a4,{variant:"original",href:ie.value||void 0,"aria-label":s(o)("moment_card.open_original_video",{title:Q.moment.title}),cover:Q.moment.images.length?s(xc)(Q.moment.images[0]):"","cover-alt":Q.moment.title,title:Q.moment.title||s(o)("moment_card.video_post"),desc:Q.moment.descInherited?s(Bm)(Q.moment):"",author:Q.moment.author.name,"text-cover-text":s(o)("moment_card.video_post"),"charge-badge":Q.moment.isChargeExclusive?Q.moment.chargeBadge||s(o)("moment_card.charging_exclusive"):"","show-stats":Z.value&&!(Q.previewActive&&s(p).momentsEnableVideoControls),"show-play":s(p).showVideoCardViewCount&&!!Q.moment.videoPlay,play:Q.moment.videoPlay,"show-duration":z.value,duration:Q.moment.duration,"watched-aid":Q.moment.aid,"watched-bvid":Q.moment.bvid,"preview-active":Q.previewActive,"preview-url":Q.previewUrl,onClickCapture:oe,onClick:oe,onCoverLoad:ke,onMediaEnter:ve[3]||(ve[3]=Oe=>s(p).momentsOnlyCoverVideoPreview&&i("mediaEnter",Q.moment)),onMediaLeave:ve[4]||(ve[4]=Oe=>s(p).momentsOnlyCoverVideoPreview&&i("mediaLeave",Q.moment)),onPreviewLeave:ve[5]||(ve[5]=Oe=>i("mediaLeave",Q.moment)),onPreviewVideo:Le,onPreviewCanplay:ve[6]||(ve[6]=Oe=>i("previewCanplay",Oe))},{coverAction:I(()=>[A(jm,{target:d.value,persistent:""},null,8,["target"])]),_:1},8,["href","aria-label","cover","cover-alt","title","desc","author","text-cover-text","charge-badge","show-stats","show-play","play","show-duration","duration","watched-aid","watched-bvid","preview-active","preview-url"])],64)):(g(),E(ye,{key:1},[(Q.moment.isVideo||Q.moment.isLive)&&(Q.moment.images.length||!Q.moment.isChargeExclusive||Q.moment.isVideo)?(g(),ue(ZT,{key:0,cover:Q.moment.images.length?s(xc)(Q.moment.images[0]):"",alt:Q.moment.title,href:ie.value,live:Q.moment.isLive,ready:Q.ready,"preview-active":Q.previewActive,"preview-url":Q.previewUrl,"show-stats":Q.moment.isVideo&&Z.value&&!(Q.previewActive&&s(p).momentsEnableVideoControls),"show-play":s(p).showVideoCardViewCount&&!!Q.moment.videoPlay,play:Q.moment.videoPlay,"show-duration":z.value,duration:Q.moment.duration,"charge-badge":Q.moment.isChargeExclusive?Q.moment.chargeBadge||s(o)("moment_card.charging_exclusive"):"",onPermalinkClick:oe,onMediaEnter:ve[7]||(ve[7]=Oe=>(Q.moment.isLive||s(p).momentsOnlyCoverVideoPreview)&&i("mediaEnter",Q.moment)),onMediaLeave:ve[8]||(ve[8]=Oe=>(Q.moment.isLive||s(p).momentsOnlyCoverVideoPreview)&&i("mediaLeave",Q.moment)),onCoverLoad:ke,onPreviewVideo:Le,onPreviewCanplay:ve[9]||(ve[9]=Oe=>i("previewCanplay",Oe)),onPreviewLeave:ve[10]||(ve[10]=Oe=>i("mediaLeave",Q.moment))},null,8,["cover","alt","href","live","ready","preview-active","preview-url","show-stats","show-play","play","show-duration","duration","charge-badge"])):D("",!0),h("div",Sne,[Q.moment.title&&!Q.moment.forward?.video?(g(),E("p",Pne,[h("a",{href:Q.moment.url,class:"moment-card__text-link",draggable:"false",tabindex:"-1",onClick:ve[11]||(ve[11]=Oe=>U(Oe))},[Q.moment.isVideo?(g(),ue(yv,{key:0,aid:Q.moment.aid,bvid:Q.moment.bvid},null,8,["aid","bvid"])):D("",!0),He(" "+R(Q.moment.title),1)],8,Cne)])):D("",!0),Q.moment.mediaMeta&&!Q.moment.isForward&&!Q.moment.isChargeExclusive&&(!Q.moment.isVideo||Q.moment.isLive)?(g(),E("p",{key:1,class:_e(["moment-card__media-meta",{"moment-card__media-meta--live":Q.moment.isLive}])},[h("a",{href:Q.moment.url,class:"moment-card__text-link",draggable:"false",tabindex:"-1",onClick:ve[12]||(ve[12]=Oe=>U(Oe))},R(Q.moment.mediaMeta),9,xne)],2)):D("",!0),!Q.moment.isLive&&(Q.moment.richText.length||s(Bm)(Q.moment))?(g(),ue(i4,{key:2,id:u.value,segments:Q.moment.richText,text:s(Bm)(Q.moment),href:Q.moment.url,"reset-key":Q.moment.id,onLinkClick:he,onTextClick:ve[13]||(ve[13]=Oe=>U(Oe))},null,8,["id","segments","text","href","reset-key"])):D("",!0),Q.moment.forward?.video?(g(),ue(GT,{key:3,video:Q.moment.forward.video,author:Q.moment.forward.author,"author-mid":Q.moment.forward.authorMid,"author-url":Q.moment.forward.authorUrl,"author-face":Q.moment.forward.authorFace,"author-action":Q.moment.forward.authorAction,fallback:Q.moment.forward.fallback,href:Q.moment.url,"preview-active":Q.previewActive,"preview-url":Q.previewUrl,onAuthorClick:Ne,onActionClick:ve[14]||(ve[14]=Oe=>U(Oe)),onVideoClick:Se,onMediaEnter:ve[15]||(ve[15]=Oe=>s(p).momentsOnlyCoverVideoPreview&&i("mediaEnter",Q.moment)),onMediaLeave:ve[16]||(ve[16]=Oe=>s(p).momentsOnlyCoverVideoPreview&&i("mediaLeave",Q.moment)),onPreviewLeave:ve[17]||(ve[17]=Oe=>i("mediaLeave",Q.moment)),onPreviewVideo:Le,onPreviewCanplay:ve[18]||(ve[18]=Oe=>i("previewCanplay",Oe))},null,8,["video","author","author-mid","author-url","author-face","author-action","fallback","href","preview-active","preview-url"])):Q.moment.forward?(g(),ue(jT,{key:4,forward:Q.moment.forward,"fallback-href":Q.moment.url,"image-ratio":Q.imageRatio,"container-width":V.value,onCardClick:ve[19]||(ve[19]=Oe=>ce(Oe,fe.value)),onActivate:ve[20]||(ve[20]=Oe=>i("openDetail",fe.value)),onTextClick:ve[21]||(ve[21]=Oe=>U(Oe,fe.value)),onViewOriginalClick:ve[22]||(ve[22]=Oe=>U(Oe,fe.value,!0)),onAuthorClick:Ne,onLinkClick:he,onCoverLoad:ke,onPreview:me},null,8,["forward","fallback-href","image-ratio","container-width"])):D("",!0)]),Q.moment.images.length&&!Q.moment.isVideo&&!Q.moment.isLive?(g(),ue(o4,{key:1,images:Q.moment.images,"image-ratios":Q.moment.imageRatios,"is-nine-grid":Q.moment.isNineGrid,"image-ratio":Q.imageRatio,"container-width":W.value,"author-name":Q.moment.author.name,onCoverLoad:ke,onPreview:me},{default:I(()=>[Q.moment.isChargeExclusive?(g(),E("span",Ene,R(Q.moment.chargeBadge||s(o)("moment_card.charging_exclusive")),1)):D("",!0)]),_:1},8,["images","image-ratios","is-nine-grid","image-ratio","container-width","author-name"])):D("",!0)],64))],2),ee.value?(g(),ue(Jn,{key:0,to:s(n)},[A(HT,{moment:Q.moment,video:de.value,"menu-styles":Y.value,"trigger-element":X.value,onClose:be,onRemoved:ve[23]||(ve[23]=Oe=>i("removed",Q.moment))},null,8,["moment","video","menu-styles","trigger-element"])],8,["to"])):D("",!0),Q.moment.additional?.isVote&&Q.moment.additional.voteId?(g(),ue(QT,{key:1,"vote-id":Q.moment.additional.voteId,"moment-id":Q.moment.id,"fallback-title":Q.moment.additional.title,"fallback-desc":Q.moment.additional.desc,"fallback-end-time":Q.moment.additional.voteEndTime},null,8,["vote-id","moment-id","fallback-title","fallback-desc","fallback-end-time"])):Q.moment.additional?(g(),ue(NE,{key:2,additional:Q.moment.additional,charge:Q.moment.isChargeExclusive,"reservation-loading":Q.isReservationLoading,onOpen:Ce,onToggleReservation:ve[24]||(ve[24]=Oe=>i("toggleReservation",Q.moment))},null,8,["additional","charge","reservation-loading"])):D("",!0),Q.moment.hotComment?(g(),ue(YT,{key:3,comment:Q.moment.hotComment,expanded:s(a).expanded,loading:L.value,controls:m.value,onOpen:G},null,8,["comment","expanded","loading","controls"])):D("",!0),A(MT,{ref_key:"footerRef",ref:k,moment:Q.moment,"repost-expanded":f.value,"repost-count":b.value,"comment-count":Math.max(0,Q.moment.commentCount+w.value),"comments-expanded":s(a).expanded,"comments-loading":L.value,"comments-controls":m.value,"like-loading":Q.isLikeLoading,onToggleRepost:_,onToggleComments:x,onToggleLike:ve[25]||(ve[25]=Oe=>i("toggleLike",Q.moment))},null,8,["moment","repost-expanded","repost-count","comment-count","comments-expanded","comments-loading","comments-controls","like-loading"]),s(S)?(g(),E("div",{key:4,class:_e(["ib-expand-host",{"is-entered":s(C)}])},[A(XT,{"moment-id":Q.moment.id,onClose:ve[26]||(ve[26]=Oe=>f.value=!1),onSent:ve[27]||(ve[27]=Oe=>{b.value++,f.value=!1})},null,8,["moment-id"])],2)):D("",!0),s(T)?(g(),E("div",{key:5,class:_e(["ib-expand-host",{"is-entered":s(F)}])},[A(DT,{id:m.value,ref_key:"commentsRef",ref:B,moment:Q.moment,state:s(a),onReady:$,onCollapse:N,onCountChange:ve[28]||(ve[28]=Oe=>w.value+=Oe),onReposted:ve[29]||(ve[29]=Oe=>b.value++),onOpenImagePreview:ve[30]||(ve[30]=(Oe,xe,je)=>i("openImagePreview",Oe,xe,je))},null,8,["id","moment","state"])],2)):D("",!0)])],38))}}),[["__scopeId","data-v-e9e3b0f8"]]),Tne=Object.freeze(Object.defineProperty({__proto__:null,default:JT},Symbol.toStringTag,{value:"Module"})),Ane=["src","title"],eA=st(qe({__name:"MomentLotteryDialog",props:{url:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,{t:n}=At(),a=O(null);let r=null;function l(d){d.key==="Escape"&&o("close")}function c(){try{r?.removeEventListener("keydown",l),r=a.value?.contentWindow||null,r?.addEventListener("keydown",l)}catch{r=null}}return ri(()=>{r?.removeEventListener("keydown",l),a.value&&(a.value.src="about:blank")}),(d,u)=>(g(),ue(Ma,{"append-to-ib-body":"","content-flush":"",title:s(n)("moment_card.lottery_details"),width:"560px","max-width":"calc(100vw - 16px)","content-height":"min(509px, calc(100dvh - 120px))","show-footer":!1,"close-on-confirm":!1,onClose:u[0]||(u[0]=m=>o("close"))},{default:I(()=>[s(Lv)(i.url)?(g(),E("iframe",{key:0,ref_key:"frame",ref:a,class:"moment-lottery-frame",src:i.url,title:s(n)("moment_card.lottery_details"),onLoad:c},null,40,Ane)):D("",!0)]),_:1},8,["title"]))}}),[["__scopeId","data-v-6f9a1fec"]]),Lne=Object.freeze(Object.defineProperty({__proto__:null,default:eA},Symbol.toStringTag,{value:"Module"})),$ne={class:"poster"},Mne=["src","alt"],Rne={key:1,class:"poster-fallback"},Ine={key:2,class:"score-chip"},Bne={key:3,class:"type-chip"},One={class:"info"},Dne={class:"title"},Fne={key:0,class:"meta"},Vne={key:1,class:"description"},Nne={key:2,class:"tags"},Une=Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"MovieCard",props:{media:{}},setup(e){const t=e,i=H(()=>{const n=t.media.cover;if(!n)return"";const a=Mn(n);return a.includes("@")?a:`${a}@320w_452h_1c.webp`}),o=H(()=>[t.media.year,t.media.area].filter(Boolean).join(" · "));return(n,a)=>{const r=Et("ALink");return g(),ue(r,{href:n.media.url,type:"videoCard",class:"movie-card"},{default:I(()=>[h("div",$ne,[i.value?(g(),E("img",{key:0,src:i.value,alt:n.media.title},null,8,Mne)):(g(),E("div",Rne)),n.media.score?(g(),E("div",Ine,R(typeof n.media.score=="number"?n.media.score.toFixed(1):n.media.score),1)):D("",!0),n.media.typeName?(g(),E("div",Bne,R(n.media.typeName),1)):D("",!0)]),h("div",One,[h("div",Dne,R(n.media.title),1),o.value?(g(),E("div",Fne,R(o.value),1)):D("",!0),n.media.desc?(g(),E("p",Vne,R(n.media.desc),1)):D("",!0),n.media.tags?.length?(g(),E("div",Nne,[(g(!0),E(ye,null,Ze(n.media.tags.slice(0,3),l=>(g(),E("span",{key:l},R(l),1))),128))])):D("",!0)])]),_:1},8,["href"])}}}),[["__scopeId","data-v-0b5a6890"]])},Symbol.toStringTag,{value:"Module"})),zne=["srcset"],Hne=["srcset"],Wne=["src","loading","alt"],tA=qe({__name:"Picture",props:{src:{},loading:{},alt:{},aspectRatio:{default:"16 / 9"}},setup(e){return(t,i)=>(g(),E("picture",{"w-full":"","max-w-full":"","align-middle":"","object-cover":"",rounded:"$ib-radius",bg:"$ib-skeleton",style:dt({aspectRatio:t.aspectRatio,display:"block"})},[h("source",{srcset:`${t.src}.avif`,type:"image/avif"},null,8,zne),h("source",{srcset:`${t.src}.webp`,type:"image/webp"},null,8,Hne),h("img",{src:t.src,loading:t.loading||"lazy",alt:t.alt,decoding:"async",block:"","w-full":"","h-full":"","object-cover":"","rounded-inherit":"",style:dt({aspectRatio:t.aspectRatio})},null,12,Wne)],4))}}),qne=Object.freeze(Object.defineProperty({__proto__:null,default:tA},Symbol.toStringTag,{value:"Module"})),jne={pos:"absolute top-0 left-0","w-full":"","h-full":""},Kne={pos:"relative top-0","z-1":"",flex:"~ items-center justify-end gap-2","w-full":"",h:"$ib-top-bar-height","pointer-events-none":""},Gne=["src"],Yne=Object.freeze(Object.defineProperty({__proto__:null,default:qe({__name:"PipWindow",props:{url:{}},emits:["close"],setup(e,{emit:t}){const i=e,o=t,n=O(null),a=O(null),r=O(null),l=O(i.url),{isDark:c}=Wa();Ht(()=>{d()});async function d(){if("documentPictureInPicture"in window){const w=window.innerWidth*.8,k=window.innerHeight*.8;a.value=await window.documentPictureInPicture.requestWindow({disallowReturnToOpener:!0,width:w,height:k}),a.value.document.body.style.padding="0",a.value.document.body.style.margin="0",c.value&&(a.value.document.documentElement.style.background="var(--ib-bg)",a.value.document.documentElement.classList.add("dark")),a.value.document.body.append(n.value),a.value.addEventListener("pagehide",()=>{m()})}else{const w=window.innerWidth*.8,k=window.innerHeight*.8,x=screen.width/2-w/2,_=screen.height/2-k/2;window.open(l.value,"",`width=${w}px,height=${k}px,left=${x}px,top=${_}px,toolbar=no,location=no,directories=no,menubar=no,scrollbars=yes,resizable=yes,status=no`),m()}}function u(){window.open(l.value,"_blank"),m()}async function m(){await f(),await Pt(),a.value&&a.value.close(),await Pt(),o("close")}async function f(){l.value="about:blank",r.value?.contentWindow?.document.write(""),await Pt(),r.value?.contentWindow?.close(),r.value?.parentNode?.removeChild(r.value),await Pt(),r.value=null}const b=O(!1);return(w,k)=>{const x=Et("Button");return g(),E("div",{ref_key:"pipWindowRef",ref:n},[h("div",jne,[h("div",Kne,[A(x,{style:{"--b-button-color":"var(--ib-elevated-solid)","--b-button-color-hover":"var(--ib-elevated-solid-hover)"},"pointer-events-auto":"",onClick:u},{left:I(()=>[...k[0]||(k[0]=[h("i",{"i-mingcute:external-link-line":""},null,-1)])]),default:I(()=>[He(" "+R(w.$t("iframe_drawer.open_in_new_tab")),1)]),_:1}),s(b)?(g(),ue(x,{key:1,type:"error",onClick:m},{left:I(()=>[...k[2]||(k[2]=[h("i",{"i-mingcute:close-line":""},null,-1)])]),default:I(()=>[He(" "+R(w.$t("iframe_drawer.press_esc_again_to_close")),1)]),_:1})):(g(),ue(x,{key:0,style:{"--b-button-color":"var(--ib-elevated-solid)","--b-button-color-hover":"var(--ib-elevated-solid-hover)"},"pointer-events-auto":"","mr-8":"",onClick:m},{left:I(()=>[...k[1]||(k[1]=[h("i",{"i-mingcute:close-line":""},null,-1)])]),default:I(()=>[He(" "+R(w.$t("iframe_drawer.close")),1)]),_:1}))]),h("iframe",{ref_key:"iframeRef",ref:r,src:w.url,frameborder:"0","w-full":"","h-full":"","p-0":"",pos:"absolute top-0 left-0",bg:"$ib-bg"},null,8,Gne)])],512)}}})},Symbol.toStringTag,{value:"Module"})),So=ci({rotation:0,flipX:!1,flipY:!1,audioDelay:0}),Hd=O(!1);let iA="";function Zne(){return`${location.pathname}?p=${new URLSearchParams(location.search).get("p")??""}`}function oA(){So.rotation=0,So.flipX=!1,So.flipY=!1}function nA(){oA(),So.audioDelay=0}function Xne(){const e=Zne();e!==iA&&(iA=e,nA())}function aA(){return So.rotation!==0||So.flipX||So.flipY}function yb(e){const{rotation:t,flipX:i,flipY:o}=So;if(!aA()){e.style.removeProperty("rotate"),e.style.removeProperty("scale");return}const n=t%180!==0;let a=1;const r=e.clientWidth,l=e.clientHeight,c=e.videoWidth/e.videoHeight;if(n&&r&&l&&Number.isFinite(c)&&c>0){const m=Math.min(r,l*c),f=m/c;a=Math.min(r/f,l/m)}const d=(n?o:i)?-a:a,u=(n?i:o)?-a:a;e.style.setProperty("rotate",`${t}deg`),e.style.setProperty("scale",`${d} ${u}`)}const Qne=["aria-label","aria-expanded"],Jne={class:"bpx-common-svg-icon"},eae={viewBox:"0 0 88 88",fill:"#fff","aria-hidden":"true"},tae=["mask"],iae=["aria-label"],oae={key:0,class:"panel-section"},nae={class:"section-heading"},aae={class:"picture-actions"},rae=["aria-pressed"],sae=["aria-pressed"],lae={key:1,class:"panel-section"},cae={class:"section-heading"},dae={class:"parameter"},uae=["value","aria-label"],mae={class:"hint",role:"status"},pae={key:2,class:"panel-section"},fae={class:"section-heading"},bae={class:"toggle-row"},gae={class:"parameter"},hae=["value","aria-label"],vae={class:"parameter"},_ae=["value","aria-label"],yae={class:"status"},wae={class:"status-heading"},kae={key:0},Sae=["aria-label"],Pae=["d"],Cae={class:"chart-caption"},xae={role:"status"},Eae=250,Tae=150,rA=st(qe({__name:"PlayerLoudnessControl",props:{video:{}},setup(e){const t=e,{t:i}=At(),o=O(),n=`ib-loudness-knobs-${dc()}`,a=O(),r=O(),l=O(!1),c=O("waiting"),d=O(null),u=O([]),m=H(()=>{const Y=u.value,X=Y.at(-1)?.time??0;return Y.map((te,be)=>{const we=30+(1-(X-te.time)/6e4)*226,Ae=8+(6-Math.max(-18,Math.min(6,te.db)))/24*72;return`${be===0||te.time-Y[be-1].time>2500?"M":"L"}${we.toFixed(1)},${Ae.toFixed(1)}`}).join(" ")}),f=H({get:()=>!Hd.value,set:Y=>{Hd.value=!Y}});Ee(()=>[p.value.localLoudnessEnabled,Hd.value],()=>{u.value=[],d.value=null});function b(Y,X){const te=Y.target.valueAsNumber;Number.isFinite(te)&&(p.value[X]=te)}const w=new Set(["off","waiting","active","error","native-unavailable","unsupported"]),k=H(()=>p.value.localLoudnessEnabled&&!Hd.value?c.value:"off"),x=new AbortController,_=new ResizeObserver(W),y=new Set(["off","waiting","active","unsupported","error"]),v=O("off"),S=H(aA),C=H(()=>S.value||So.audioDelay>0),P=H(()=>So.audioDelay>0&&["waiting","unsupported","error"].includes(v.value)?i(`settings.player_adjustment.audio_delay_states.${v.value}`):i("settings.player_adjustment.audio_delay_desc")),T=new ResizeObserver(()=>yb(t.video));Ee(()=>[So.rotation,So.flipX,So.flipY],()=>{yb(t.video)},{immediate:!0}),Ee(()=>So.audioDelay,Y=>{window.postMessage({type:"IB_AUDIO_DELAY",delay:Y},location.origin)},{immediate:!0});function F(Y){So.rotation=(So.rotation+Y+360)%360}function B(){So.rotation=0,So.flipX=!1,So.flipY=!1}function L(Y){const X=Y.target.valueAsNumber;Number.isFinite(X)&&(So.audioDelay=X)}Ee(l,Y=>{Y?(r.value?.showPopover(),W()):r.value?.hidePopover()},{flush:"post"});let q,K;function M(){q!==void 0&&(clearTimeout(q),q=void 0),K!==void 0&&(clearTimeout(K),K=void 0)}function $(){window.postMessage({type:"IB_LOUDNESS_STATUS_REQUEST"},location.origin),window.postMessage({type:"IB_AUDIO_DELAY_STATUS_REQUEST"},location.origin)}function G(){M(),l.value=!0,$()}function N(){K!==void 0&&(clearTimeout(K),K=void 0),!(l.value||q!==void 0)&&(q=setTimeout(()=>{q=void 0,G()},Eae))}function W(){if(!r.value||!a.value||!l.value)return;const Y=a.value.getBoundingClientRect(),X=document.documentElement.clientWidth,te=document.documentElement.clientHeight;if(Y.width===0||Y.height===0||Y.bottom<=0||Y.top>=te||Y.right<=0||Y.left>=X){V();return}const be=8,we=Math.max(be,Math.min(Y.top,te-be)),Ae=Math.max(be,Math.min(Y.bottom,te-be)),We=Math.max(0,we-be),Qe=Math.max(0,te-be-Ae);r.value.style.maxWidth=`${Math.max(0,X-be*2)}px`;const re=We>=r.value.scrollHeight||We>=Qe;r.value.style.maxHeight=`${re?We:Qe}px`;const J=r.value.getBoundingClientRect();r.value.style.left=`${Math.max(be,Math.min(Y.right-J.width,X-be-J.width))}px`,r.value.style.top=`${re?we-J.height:Ae}px`}function V(){M(),l.value=!1}function z(Y){(!(Y.relatedTarget instanceof Node)||!o.value?.contains(Y.relatedTarget))&&V()}function Z(){a.value?.matches(":focus-visible")&&G()}function ae(){q!==void 0&&(clearTimeout(q),q=void 0),!(!l.value||o.value?.contains(document.activeElement))&&(K!==void 0&&clearTimeout(K),K=setTimeout(()=>{K=void 0,o.value?.contains(document.activeElement)||(l.value=!1)},Tae))}function de(Y){Y.key==="Escape"?(a.value?.focus(),V()):Y.key==="ArrowDown"&&Y.target===a.value&&(Y.preventDefault(),G(),Pt(()=>r.value?.querySelector("button, input")?.focus()))}function ie(){c.value="waiting",d.value=null,u.value=[],$()}function ee(Y){const X=Y.data;if(Y.source===window&&X?.type==="IB_AUDIO_DELAY_STATUS"&&y.has(X.state)&&X.url===location.href){v.value=X.state;return}if(!(Y.source!==window||X?.type!=="IB_LOUDNESS_STATUS"||!w.has(X.state)||X.url!==location.href||X.src!==t.video.currentSrc)){if(c.value=X.state,X.state!=="active"){d.value=null;return}if(typeof X.gainDb=="number"&&Number.isFinite(X.gainDb)){d.value=X.gainDb;const te=performance.now();u.value=[...u.value.filter(be=>te-be.time<=6e4).slice(-60),{time:te,db:X.gainDb}]}}}return Ht(()=>{window.addEventListener("message",ee,{signal:x.signal}),window.addEventListener("resize",W,{signal:x.signal}),window.addEventListener("scroll",W,{capture:!0,signal:x.signal}),document.addEventListener("fullscreenchange",V,{signal:x.signal});for(const Y of[a.value,r.value,o.value?.closest(".bpx-player-container")])Y&&_.observe(Y);for(const Y of["emptied","loadedmetadata"])t.video.addEventListener(Y,ie,{signal:x.signal});for(const Y of["loadedmetadata","resize"])t.video.addEventListener(Y,()=>yb(t.video),{signal:x.signal});T.observe(t.video),$()}),ri(()=>{M(),x.abort(),_.disconnect(),T.disconnect(),r.value?.hidePopover()}),(Y,X)=>(g(),E("div",{ref_key:"root",ref:o,class:"loudness-widget",onMouseenter:N,onMouseleave:ae,onFocusout:z,onKeydown:ht(de,["stop"]),onKeyup:X[9]||(X[9]=ht(()=>{},["stop"])),onClick:X[10]||(X[10]=ht(()=>{},["stop"])),onDblclick:X[11]||(X[11]=ht(()=>{},["stop"])),onPointerdown:X[12]||(X[12]=ht(()=>{},["stop"])),onMousedown:X[13]||(X[13]=ht(()=>{},["stop"])),onWheel:X[14]||(X[14]=ht(()=>{},["stop"]))},[h("button",{ref_key:"button",ref:a,type:"button",class:_e(["bpx-player-ctrl-btn-icon loudness-button",{"is-adjusted":s(C)}]),"aria-label":s(i)("settings.player_adjustment.title"),"aria-expanded":s(l),"aria-controls":"ib-loudness-panel",onClick:X[0]||(X[0]=te=>s(l)?V():G()),onFocus:Z},[h("span",Jne,[(g(),E("svg",eae,[h("mask",{id:n,maskUnits:"userSpaceOnUse",x:"0",y:"0",width:"88",height:"88"},[...X[15]||(X[15]=[h("rect",{width:"88",height:"88",fill:"#fff"},null,-1),h("rect",{class:"knob knob-1",x:"10",y:"22",width:"20",height:"20",fill:"#000"},null,-1),h("rect",{class:"knob knob-2",x:"34",y:"44",width:"20",height:"20",fill:"#000"},null,-1),h("rect",{class:"knob knob-3",x:"58",y:"30",width:"20",height:"20",fill:"#000"},null,-1)])]),h("g",{mask:`url(#${n})`},[...X[16]||(X[16]=[h("rect",{x:"16",y:"16",width:"8",height:"56",rx:"2"},null,-1),h("rect",{x:"40",y:"16",width:"8",height:"56",rx:"2"},null,-1),h("rect",{x:"64",y:"16",width:"8",height:"56",rx:"2"},null,-1)])],8,tae),X[17]||(X[17]=h("rect",{class:"knob knob-1",x:"10",y:"26",width:"20",height:"12",rx:"3"},null,-1)),X[18]||(X[18]=h("rect",{class:"knob knob-2",x:"34",y:"48",width:"20",height:"12",rx:"3"},null,-1)),X[19]||(X[19]=h("rect",{class:"knob knob-3",x:"58",y:"34",width:"20",height:"12",rx:"3"},null,-1))]))])],42,Qne),h("div",{id:"ib-loudness-panel",ref_key:"panel",ref:r,class:"loudness-panel",role:"group",popover:"manual","aria-label":s(i)("settings.player_adjustment.title")},[s(p).playerPictureAdjustmentEnabled?(g(),E("div",oae,[h("div",nae,[h("span",null,R(s(i)("settings.player_adjustment.picture")),1),s(S)?(g(),E("button",{key:0,type:"button",class:"text-button",onClick:B},R(s(i)("settings.player_adjustment.reset")),1)):D("",!0)]),h("div",aae,[h("button",{type:"button",class:"action-button",onClick:X[1]||(X[1]=te=>F(-90))},R(s(i)("settings.player_adjustment.rotate_left")),1),h("button",{type:"button",class:"action-button",onClick:X[2]||(X[2]=te=>F(90))},R(s(i)("settings.player_adjustment.rotate_right")),1),h("button",{type:"button",class:"action-button","aria-pressed":s(So).flipX,onClick:X[3]||(X[3]=te=>s(So).flipX=!s(So).flipX)},R(s(i)("settings.player_adjustment.flip_horizontal")),9,rae),h("button",{type:"button",class:"action-button","aria-pressed":s(So).flipY,onClick:X[4]||(X[4]=te=>s(So).flipY=!s(So).flipY)},R(s(i)("settings.player_adjustment.flip_vertical")),9,sae)])])):D("",!0),s(p).playerAudioDelayEnabled?(g(),E("div",lae,[h("div",cae,[h("span",null,R(s(i)("settings.player_adjustment.audio_sync")),1),s(So).audioDelay>0?(g(),E("button",{key:0,type:"button",class:"text-button",onClick:X[5]||(X[5]=te=>s(So).audioDelay=0)},R(s(i)("settings.player_adjustment.reset")),1)):D("",!0)]),h("label",dae,[h("span",null,[He(R(s(i)("settings.player_adjustment.audio_delay"))+" ",1),h("output",null,R(s(So).audioDelay)+" ms",1)]),h("input",{type:"range",value:s(So).audioDelay,min:"0",max:"1000",step:"10","aria-label":s(i)("settings.player_adjustment.audio_delay"),style:dt({"--loudness-progress":`${s(So).audioDelay/10}%`}),onInput:L},null,44,uae)]),h("div",mae,R(s(P)),1)])):D("",!0),s(p).localLoudnessEnabled&&s(p).showLocalLoudnessControl?(g(),E("div",pae,[h("div",fae,R(s(i)("settings.local_loudness.title")),1),h("label",bae,[h("span",null,R(s(i)("settings.local_loudness.enable")),1),oi(h("input",{"onUpdate:modelValue":X[6]||(X[6]=te=>si(f)?f.value=te:null),type:"checkbox",class:"native-switch"},null,512),[[rm,s(f)]])]),h("label",gae,[h("span",null,[He(R(s(i)("settings.local_loudness.target"))+" ",1),h("output",null,R(s(p).localLoudnessTarget)+" LUFS",1)]),h("input",{type:"range",value:s(p).localLoudnessTarget,min:"-24",max:"-14","aria-label":s(i)("settings.local_loudness.target"),style:dt({"--loudness-progress":`${(s(p).localLoudnessTarget+24)/10*100}%`}),onInput:X[7]||(X[7]=te=>b(te,"localLoudnessTarget"))},null,44,hae)]),h("label",vae,[h("span",null,[He(R(s(i)("settings.local_loudness.strength"))+" ",1),h("output",null,R(s(p).localLoudnessStrength)+"%",1)]),h("input",{type:"range",value:s(p).localLoudnessStrength,min:"40",max:"100","aria-label":s(i)("settings.local_loudness.strength"),style:dt({"--loudness-progress":`${(s(p).localLoudnessStrength-40)/60*100}%`}),onInput:X[8]||(X[8]=te=>b(te,"localLoudnessStrength"))},null,44,_ae)]),h("div",yae,[h("div",wae,[h("span",null,R(s(i)("settings.local_loudness.status")),1),s(k)==="active"&&s(d)!==null?(g(),E("span",kae,R(s(d)>0?"+":"")+R(s(d).toFixed(1))+" dB",1)):D("",!0)]),(g(),E("svg",{class:"gain-chart",viewBox:"0 0 264 98",role:"img","aria-label":s(i)("settings.local_loudness.gain_history")},[h("title",null,R(s(i)("settings.local_loudness.gain_history")),1),X[20]||(X[20]=r1('<path class="chart-grid" d="M30 8H256 M30 26H256 M30 80H256" data-v-c9fce8a0></path><text x="0" y="12" data-v-c9fce8a0>+6</text><text x="0" y="30" data-v-c9fce8a0>0</text><text x="0" y="84" data-v-c9fce8a0>−18</text><text x="30" y="96" data-v-c9fce8a0>−60 s</text><text x="240" y="96" data-v-c9fce8a0>dB</text>',6)),s(u).length>1?(g(),E("path",{key:0,class:"chart-line",d:s(m)},null,8,Pae)):D("",!0)],8,Sae)),h("div",Cae,R(s(i)("settings.local_loudness.gain_history")),1),h("span",xae,R(s(i)(`settings.local_loudness.states.${s(k)}`)),1)])])):D("",!0)],8,iae)],544))}}),[["__scopeId","data-v-c9fce8a0"]]),Aae=Object.freeze(Object.defineProperty({__proto__:null,default:rA},Symbol.toStringTag,{value:"Module"})),wb=qe({__name:"Progress",props:{percentage:{},color:{default:"var(--ib-theme-color)"},height:{}},setup(e){const t=e;return(i,o)=>(g(),E("div",{h:"6px",rounded:"$ib-radius-full",style:dt({width:`${i.percentage}%`,backgroundColor:t.color,height:typeof t.height=="number"?`${t.height}px`:t.height})},null,4))}}),Lae=Object.freeze(Object.defineProperty({__proto__:null,default:wb},Symbol.toStringTag,{value:"Module"}));/*! @license DOMPurify 3.2.6 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.2.6/LICENSE */const{entries:sA,setPrototypeOf:lA,isFrozen:$ae,getPrototypeOf:Mae,getOwnPropertyDescriptor:Rae}=Object;let{freeze:Ia,seal:Lr,create:cA}=Object,{apply:s4,construct:l4}=typeof Reflect<"u"&&Reflect;Ia||(Ia=function(t){return t}),Lr||(Lr=function(t){return t}),s4||(s4=function(t,i,o){return t.apply(i,o)}),l4||(l4=function(t,i){return new t(...i)});const Iv=Oa(Array.prototype.forEach),Iae=Oa(Array.prototype.lastIndexOf),dA=Oa(Array.prototype.pop),kb=Oa(Array.prototype.push),Bae=Oa(Array.prototype.splice),Bv=Oa(String.prototype.toLowerCase),c4=Oa(String.prototype.toString),uA=Oa(String.prototype.match),Sb=Oa(String.prototype.replace),Oae=Oa(String.prototype.indexOf),Dae=Oa(String.prototype.trim),rs=Oa(Object.prototype.hasOwnProperty),Ba=Oa(RegExp.prototype.test),Pb=Fae(TypeError);function Oa(e){return function(t){t instanceof RegExp&&(t.lastIndex=0);for(var i=arguments.length,o=new Array(i>1?i-1:0),n=1;n<i;n++)o[n-1]=arguments[n];return s4(e,t,o)}}function Fae(e){return function(){for(var t=arguments.length,i=new Array(t),o=0;o<t;o++)i[o]=arguments[o];return l4(e,i)}}function oo(e,t){let i=arguments.length>2&&arguments[2]!==void 0?arguments[2]:Bv;lA&&lA(e,null);let o=t.length;for(;o--;){let n=t[o];if(typeof n=="string"){const a=i(n);a!==n&&($ae(t)||(t[o]=a),n=a)}e[n]=!0}return e}function Vae(e){for(let t=0;t<e.length;t++)rs(e,t)||(e[t]=null);return e}function Ml(e){const t=cA(null);for(const[i,o]of sA(e))rs(e,i)&&(Array.isArray(o)?t[i]=Vae(o):o&&typeof o=="object"&&o.constructor===Object?t[i]=Ml(o):t[i]=o);return t}function Cb(e,t){for(;e!==null;){const o=Rae(e,t);if(o){if(o.get)return Oa(o.get);if(typeof o.value=="function")return Oa(o.value)}e=Mae(e)}function i(){return null}return i}const mA=Ia(["a","abbr","acronym","address","area","article","aside","audio","b","bdi","bdo","big","blink","blockquote","body","br","button","canvas","caption","center","cite","code","col","colgroup","content","data","datalist","dd","decorator","del","details","dfn","dialog","dir","div","dl","dt","element","em","fieldset","figcaption","figure","font","footer","form","h1","h2","h3","h4","h5","h6","head","header","hgroup","hr","html","i","img","input","ins","kbd","label","legend","li","main","map","mark","marquee","menu","menuitem","meter","nav","nobr","ol","optgroup","option","output","p","picture","pre","progress","q","rp","rt","ruby","s","samp","section","select","shadow","small","source","spacer","span","strike","strong","style","sub","summary","sup","table","tbody","td","template","textarea","tfoot","th","thead","time","tr","track","tt","u","ul","var","video","wbr"]),d4=Ia(["svg","a","altglyph","altglyphdef","altglyphitem","animatecolor","animatemotion","animatetransform","circle","clippath","defs","desc","ellipse","filter","font","g","glyph","glyphref","hkern","image","line","lineargradient","marker","mask","metadata","mpath","path","pattern","polygon","polyline","radialgradient","rect","stop","style","switch","symbol","text","textpath","title","tref","tspan","view","vkern"]),u4=Ia(["feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feDropShadow","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence"]),Nae=Ia(["animate","color-profile","cursor","discard","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","foreignobject","hatch","hatchpath","mesh","meshgradient","meshpatch","meshrow","missing-glyph","script","set","solidcolor","unknown","use"]),m4=Ia(["math","menclose","merror","mfenced","mfrac","mglyph","mi","mlabeledtr","mmultiscripts","mn","mo","mover","mpadded","mphantom","mroot","mrow","ms","mspace","msqrt","mstyle","msub","msup","msubsup","mtable","mtd","mtext","mtr","munder","munderover","mprescripts"]),Uae=Ia(["maction","maligngroup","malignmark","mlongdiv","mscarries","mscarry","msgroup","mstack","msline","msrow","semantics","annotation","annotation-xml","mprescripts","none"]),pA=Ia(["#text"]),fA=Ia(["accept","action","align","alt","autocapitalize","autocomplete","autopictureinpicture","autoplay","background","bgcolor","border","capture","cellpadding","cellspacing","checked","cite","class","clear","color","cols","colspan","controls","controlslist","coords","crossorigin","datetime","decoding","default","dir","disabled","disablepictureinpicture","disableremoteplayback","download","draggable","enctype","enterkeyhint","face","for","headers","height","hidden","high","href","hreflang","id","inputmode","integrity","ismap","kind","label","lang","list","loading","loop","low","max","maxlength","media","method","min","minlength","multiple","muted","name","nonce","noshade","novalidate","nowrap","open","optimum","pattern","placeholder","playsinline","popover","popovertarget","popovertargetaction","poster","preload","pubdate","radiogroup","readonly","rel","required","rev","reversed","role","rows","rowspan","spellcheck","scope","selected","shape","size","sizes","span","srclang","start","src","srcset","step","style","summary","tabindex","title","translate","type","usemap","valign","value","width","wrap","xmlns","slot"]),p4=Ia(["accent-height","accumulate","additive","alignment-baseline","amplitude","ascent","attributename","attributetype","azimuth","basefrequency","baseline-shift","begin","bias","by","class","clip","clippathunits","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","color-profile","color-rendering","cx","cy","d","dx","dy","diffuseconstant","direction","display","divisor","dur","edgemode","elevation","end","exponent","fill","fill-opacity","fill-rule","filter","filterunits","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","fx","fy","g1","g2","glyph-name","glyphref","gradientunits","gradienttransform","height","href","id","image-rendering","in","in2","intercept","k","k1","k2","k3","k4","kerning","keypoints","keysplines","keytimes","lang","lengthadjust","letter-spacing","kernelmatrix","kernelunitlength","lighting-color","local","marker-end","marker-mid","marker-start","markerheight","markerunits","markerwidth","maskcontentunits","maskunits","max","mask","media","method","mode","min","name","numoctaves","offset","operator","opacity","order","orient","orientation","origin","overflow","paint-order","path","pathlength","patterncontentunits","patterntransform","patternunits","points","preservealpha","preserveaspectratio","primitiveunits","r","rx","ry","radius","refx","refy","repeatcount","repeatdur","restart","result","rotate","scale","seed","shape-rendering","slope","specularconstant","specularexponent","spreadmethod","startoffset","stddeviation","stitchtiles","stop-color","stop-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke","stroke-width","style","surfacescale","systemlanguage","tabindex","tablevalues","targetx","targety","transform","transform-origin","text-anchor","text-decoration","text-rendering","textlength","type","u1","u2","unicode","values","viewbox","visibility","version","vert-adv-y","vert-origin-x","vert-origin-y","width","word-spacing","wrap","writing-mode","xchannelselector","ychannelselector","x","x1","x2","xmlns","y","y1","y2","z","zoomandpan"]),bA=Ia(["accent","accentunder","align","bevelled","close","columnsalign","columnlines","columnspan","denomalign","depth","dir","display","displaystyle","encoding","fence","frame","height","href","id","largeop","length","linethickness","lspace","lquote","mathbackground","mathcolor","mathsize","mathvariant","maxsize","minsize","movablelimits","notation","numalign","open","rowalign","rowlines","rowspacing","rowspan","rspace","rquote","scriptlevel","scriptminsize","scriptsizemultiplier","selection","separator","separators","stretchy","subscriptshift","supscriptshift","symmetric","voffset","width","xmlns"]),Ov=Ia(["xlink:href","xml:id","xlink:title","xml:space","xmlns:xlink"]),zae=Lr(/\{\{[\w\W]*|[\w\W]*\}\}/gm),Hae=Lr(/<%[\w\W]*|[\w\W]*%>/gm),Wae=Lr(/\$\{[\w\W]*/gm),qae=Lr(/^data-[\-\w.\u00B7-\uFFFF]+$/),jae=Lr(/^aria-[\-\w]+$/),gA=Lr(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),Kae=Lr(/^(?:\w+script|data):/i),Gae=Lr(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),hA=Lr(/^html$/i),Yae=Lr(/^[a-z][.\w]*(-[.\w]+)+$/i);var vA=Object.freeze({__proto__:null,ARIA_ATTR:jae,ATTR_WHITESPACE:Gae,CUSTOM_ELEMENT:Yae,DATA_ATTR:qae,DOCTYPE_NAME:hA,ERB_EXPR:Hae,IS_ALLOWED_URI:gA,IS_SCRIPT_OR_DATA:Kae,MUSTACHE_EXPR:zae,TMPLIT_EXPR:Wae});const xb={element:1,text:3,progressingInstruction:7,comment:8,document:9},Zae=function(){return typeof window>"u"?null:window},Xae=function(t,i){if(typeof t!="object"||typeof t.createPolicy!="function")return null;let o=null;const n="data-tt-policy-suffix";i&&i.hasAttribute(n)&&(o=i.getAttribute(n));const a="dompurify"+(o?"#"+o:"");try{return t.createPolicy(a,{createHTML(r){return r},createScriptURL(r){return r}})}catch{return console.warn("TrustedTypes policy "+a+" could not be created."),null}},_A=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}};function yA(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:Zae();const t=tt=>yA(tt);if(t.version="3.2.6",t.removed=[],!e||!e.document||e.document.nodeType!==xb.document||!e.Element)return t.isSupported=!1,t;let{document:i}=e;const o=i,n=o.currentScript,{DocumentFragment:a,HTMLTemplateElement:r,Node:l,Element:c,NodeFilter:d,NamedNodeMap:u=e.NamedNodeMap||e.MozNamedAttrMap,HTMLFormElement:m,DOMParser:f,trustedTypes:b}=e,w=c.prototype,k=Cb(w,"cloneNode"),x=Cb(w,"remove"),_=Cb(w,"nextSibling"),y=Cb(w,"childNodes"),v=Cb(w,"parentNode");if(typeof r=="function"){const tt=i.createElement("template");tt.content&&tt.content.ownerDocument&&(i=tt.content.ownerDocument)}let S,C="";const{implementation:P,createNodeIterator:T,createDocumentFragment:F,getElementsByTagName:B}=i,{importNode:L}=o;let q=_A();t.isSupported=typeof sA=="function"&&typeof v=="function"&&P&&P.createHTMLDocument!==void 0;const{MUSTACHE_EXPR:K,ERB_EXPR:M,TMPLIT_EXPR:$,DATA_ATTR:G,ARIA_ATTR:N,IS_SCRIPT_OR_DATA:W,ATTR_WHITESPACE:V,CUSTOM_ELEMENT:z}=vA;let{IS_ALLOWED_URI:Z}=vA,ae=null;const de=oo({},[...mA,...d4,...u4,...m4,...pA]);let ie=null;const ee=oo({},[...fA,...p4,...bA,...Ov]);let Y=Object.seal(cA(null,{tagNameCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeNameCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},allowCustomizedBuiltInElements:{writable:!0,configurable:!1,enumerable:!0,value:!1}})),X=null,te=null,be=!0,we=!0,Ae=!1,We=!0,Qe=!1,re=!0,J=!1,se=!1,ge=!1,ce=!1,U=!1,oe=!1,le=!0,fe=!1;const De="user-content-";let ke=!0,me=!1,Le={},$e=null;const Be=oo({},["annotation-xml","audio","colgroup","desc","foreignobject","head","iframe","math","mi","mn","mo","ms","mtext","noembed","noframes","noscript","plaintext","script","style","svg","template","thead","title","video","xmp"]);let Ne=null;const Se=oo({},["audio","video","img","source","image","track"]);let he=null;const Ce=oo({},["alt","class","for","id","label","name","pattern","placeholder","role","summary","title","value","style","xmlns"]),Q="http://www.w3.org/1998/Math/MathML",ve="http://www.w3.org/2000/svg",Oe="http://www.w3.org/1999/xhtml";let xe=Oe,je=!1,et=null;const ot=oo({},[Q,ve,Oe],c4);let rt=oo({},["mi","mo","mn","ms","mtext"]),Tt=oo({},["annotation-xml"]);const Wt=oo({},["title","style","font","a","script"]);let Ft=null;const Si=["application/xhtml+xml","text/html"],Hi="text/html";let ze=null,yt=null;const Je=i.createElement("form"),ft=function(Me){return Me instanceof RegExp||Me instanceof Function},nt=function(){let Me=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};if(!(yt&&yt===Me)){if((!Me||typeof Me!="object")&&(Me={}),Me=Ml(Me),Ft=Si.indexOf(Me.PARSER_MEDIA_TYPE)===-1?Hi:Me.PARSER_MEDIA_TYPE,ze=Ft==="application/xhtml+xml"?c4:Bv,ae=rs(Me,"ALLOWED_TAGS")?oo({},Me.ALLOWED_TAGS,ze):de,ie=rs(Me,"ALLOWED_ATTR")?oo({},Me.ALLOWED_ATTR,ze):ee,et=rs(Me,"ALLOWED_NAMESPACES")?oo({},Me.ALLOWED_NAMESPACES,c4):ot,he=rs(Me,"ADD_URI_SAFE_ATTR")?oo(Ml(Ce),Me.ADD_URI_SAFE_ATTR,ze):Ce,Ne=rs(Me,"ADD_DATA_URI_TAGS")?oo(Ml(Se),Me.ADD_DATA_URI_TAGS,ze):Se,$e=rs(Me,"FORBID_CONTENTS")?oo({},Me.FORBID_CONTENTS,ze):Be,X=rs(Me,"FORBID_TAGS")?oo({},Me.FORBID_TAGS,ze):Ml({}),te=rs(Me,"FORBID_ATTR")?oo({},Me.FORBID_ATTR,ze):Ml({}),Le=rs(Me,"USE_PROFILES")?Me.USE_PROFILES:!1,be=Me.ALLOW_ARIA_ATTR!==!1,we=Me.ALLOW_DATA_ATTR!==!1,Ae=Me.ALLOW_UNKNOWN_PROTOCOLS||!1,We=Me.ALLOW_SELF_CLOSE_IN_ATTR!==!1,Qe=Me.SAFE_FOR_TEMPLATES||!1,re=Me.SAFE_FOR_XML!==!1,J=Me.WHOLE_DOCUMENT||!1,ce=Me.RETURN_DOM||!1,U=Me.RETURN_DOM_FRAGMENT||!1,oe=Me.RETURN_TRUSTED_TYPE||!1,ge=Me.FORCE_BODY||!1,le=Me.SANITIZE_DOM!==!1,fe=Me.SANITIZE_NAMED_PROPS||!1,ke=Me.KEEP_CONTENT!==!1,me=Me.IN_PLACE||!1,Z=Me.ALLOWED_URI_REGEXP||gA,xe=Me.NAMESPACE||Oe,rt=Me.MATHML_TEXT_INTEGRATION_POINTS||rt,Tt=Me.HTML_INTEGRATION_POINTS||Tt,Y=Me.CUSTOM_ELEMENT_HANDLING||{},Me.CUSTOM_ELEMENT_HANDLING&&ft(Me.CUSTOM_ELEMENT_HANDLING.tagNameCheck)&&(Y.tagNameCheck=Me.CUSTOM_ELEMENT_HANDLING.tagNameCheck),Me.CUSTOM_ELEMENT_HANDLING&&ft(Me.CUSTOM_ELEMENT_HANDLING.attributeNameCheck)&&(Y.attributeNameCheck=Me.CUSTOM_ELEMENT_HANDLING.attributeNameCheck),Me.CUSTOM_ELEMENT_HANDLING&&typeof Me.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements=="boolean"&&(Y.allowCustomizedBuiltInElements=Me.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements),Qe&&(we=!1),U&&(ce=!0),Le&&(ae=oo({},pA),ie=[],Le.html===!0&&(oo(ae,mA),oo(ie,fA)),Le.svg===!0&&(oo(ae,d4),oo(ie,p4),oo(ie,Ov)),Le.svgFilters===!0&&(oo(ae,u4),oo(ie,p4),oo(ie,Ov)),Le.mathMl===!0&&(oo(ae,m4),oo(ie,bA),oo(ie,Ov))),Me.ADD_TAGS&&(ae===de&&(ae=Ml(ae)),oo(ae,Me.ADD_TAGS,ze)),Me.ADD_ATTR&&(ie===ee&&(ie=Ml(ie)),oo(ie,Me.ADD_ATTR,ze)),Me.ADD_URI_SAFE_ATTR&&oo(he,Me.ADD_URI_SAFE_ATTR,ze),Me.FORBID_CONTENTS&&($e===Be&&($e=Ml($e)),oo($e,Me.FORBID_CONTENTS,ze)),ke&&(ae["#text"]=!0),J&&oo(ae,["html","head","body"]),ae.table&&(oo(ae,["tbody"]),delete X.tbody),Me.TRUSTED_TYPES_POLICY){if(typeof Me.TRUSTED_TYPES_POLICY.createHTML!="function")throw Pb('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');if(typeof Me.TRUSTED_TYPES_POLICY.createScriptURL!="function")throw Pb('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');S=Me.TRUSTED_TYPES_POLICY,C=S.createHTML("")}else S===void 0&&(S=Xae(b,n)),S!==null&&typeof C=="string"&&(C=S.createHTML(""));Ia&&Ia(Me),yt=Me}},Bt=oo({},[...d4,...u4,...Nae]),$i=oo({},[...m4,...Uae]),fi=function(Me){let mt=v(Me);(!mt||!mt.tagName)&&(mt={namespaceURI:xe,tagName:"template"});const St=Bv(Me.tagName),zt=Bv(mt.tagName);return et[Me.namespaceURI]?Me.namespaceURI===ve?mt.namespaceURI===Oe?St==="svg":mt.namespaceURI===Q?St==="svg"&&(zt==="annotation-xml"||rt[zt]):!!Bt[St]:Me.namespaceURI===Q?mt.namespaceURI===Oe?St==="math":mt.namespaceURI===ve?St==="math"&&Tt[zt]:!!$i[St]:Me.namespaceURI===Oe?mt.namespaceURI===ve&&!Tt[zt]||mt.namespaceURI===Q&&!rt[zt]?!1:!$i[St]&&(Wt[St]||!Bt[St]):!!(Ft==="application/xhtml+xml"&&et[Me.namespaceURI]):!1},ui=function(Me){kb(t.removed,{element:Me});try{v(Me).removeChild(Me)}catch{x(Me)}},Ri=function(Me,mt){try{kb(t.removed,{attribute:mt.getAttributeNode(Me),from:mt})}catch{kb(t.removed,{attribute:null,from:mt})}if(mt.removeAttribute(Me),Me==="is")if(ce||U)try{ui(mt)}catch{}else try{mt.setAttribute(Me,"")}catch{}},Xe=function(Me){let mt=null,St=null;if(ge)Me="<remove></remove>"+Me;else{const Pi=uA(Me,/^[\r\n\t ]+/);St=Pi&&Pi[0]}Ft==="application/xhtml+xml"&&xe===Oe&&(Me='<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>'+Me+"</body></html>");const zt=S?S.createHTML(Me):Me;if(xe===Oe)try{mt=new f().parseFromString(zt,Ft)}catch{}if(!mt||!mt.documentElement){mt=P.createDocument(xe,"template",null);try{mt.documentElement.innerHTML=je?C:zt}catch{}}const Xt=mt.body||mt.documentElement;return Me&&St&&Xt.insertBefore(i.createTextNode(St),Xt.childNodes[0]||null),xe===Oe?B.call(mt,J?"html":"body")[0]:J?mt.documentElement:Xt},ut=function(Me){return T.call(Me.ownerDocument||Me,Me,d.SHOW_ELEMENT|d.SHOW_COMMENT|d.SHOW_TEXT|d.SHOW_PROCESSING_INSTRUCTION|d.SHOW_CDATA_SECTION,null)},xt=function(Me){return Me instanceof m&&(typeof Me.nodeName!="string"||typeof Me.textContent!="string"||typeof Me.removeChild!="function"||!(Me.attributes instanceof u)||typeof Me.removeAttribute!="function"||typeof Me.setAttribute!="function"||typeof Me.namespaceURI!="string"||typeof Me.insertBefore!="function"||typeof Me.hasChildNodes!="function")},Mt=function(Me){return typeof l=="function"&&Me instanceof l};function Vt(tt,Me,mt){Iv(tt,St=>{St.call(t,Me,mt,yt)})}const Qt=function(Me){let mt=null;if(Vt(q.beforeSanitizeElements,Me,null),xt(Me))return ui(Me),!0;const St=ze(Me.nodeName);if(Vt(q.uponSanitizeElement,Me,{tagName:St,allowedTags:ae}),re&&Me.hasChildNodes()&&!Mt(Me.firstElementChild)&&Ba(/<[/\w!]/g,Me.innerHTML)&&Ba(/<[/\w!]/g,Me.textContent)||Me.nodeType===xb.progressingInstruction||re&&Me.nodeType===xb.comment&&Ba(/<[/\w]/g,Me.data))return ui(Me),!0;if(!ae[St]||X[St]){if(!X[St]&&Ge(St)&&(Y.tagNameCheck instanceof RegExp&&Ba(Y.tagNameCheck,St)||Y.tagNameCheck instanceof Function&&Y.tagNameCheck(St)))return!1;if(ke&&!$e[St]){const zt=v(Me)||Me.parentNode,Xt=y(Me)||Me.childNodes;if(Xt&&zt){const Pi=Xt.length;for(let Vi=Pi-1;Vi>=0;--Vi){const Oi=k(Xt[Vi],!0);Oi.__removalCount=(Me.__removalCount||0)+1,zt.insertBefore(Oi,_(Me))}}}return ui(Me),!0}return Me instanceof c&&!fi(Me)||(St==="noscript"||St==="noembed"||St==="noframes")&&Ba(/<\/no(script|embed|frames)/i,Me.innerHTML)?(ui(Me),!0):(Qe&&Me.nodeType===xb.text&&(mt=Me.textContent,Iv([K,M,$],zt=>{mt=Sb(mt,zt," ")}),Me.textContent!==mt&&(kb(t.removed,{element:Me.cloneNode()}),Me.textContent=mt)),Vt(q.afterSanitizeElements,Me,null),!1)},Te=function(Me,mt,St){if(le&&(mt==="id"||mt==="name")&&(St in i||St in Je))return!1;if(!(we&&!te[mt]&&Ba(G,mt))){if(!(be&&Ba(N,mt))){if(!ie[mt]||te[mt]){if(!(Ge(Me)&&(Y.tagNameCheck instanceof RegExp&&Ba(Y.tagNameCheck,Me)||Y.tagNameCheck instanceof Function&&Y.tagNameCheck(Me))&&(Y.attributeNameCheck instanceof RegExp&&Ba(Y.attributeNameCheck,mt)||Y.attributeNameCheck instanceof Function&&Y.attributeNameCheck(mt))||mt==="is"&&Y.allowCustomizedBuiltInElements&&(Y.tagNameCheck instanceof RegExp&&Ba(Y.tagNameCheck,St)||Y.tagNameCheck instanceof Function&&Y.tagNameCheck(St))))return!1}else if(!he[mt]){if(!Ba(Z,Sb(St,V,""))){if(!((mt==="src"||mt==="xlink:href"||mt==="href")&&Me!=="script"&&Oae(St,"data:")===0&&Ne[Me])){if(!(Ae&&!Ba(W,Sb(St,V,"")))){if(St)return!1}}}}}}return!0},Ge=function(Me){return Me!=="annotation-xml"&&uA(Me,z)},_t=function(Me){Vt(q.beforeSanitizeAttributes,Me,null);const{attributes:mt}=Me;if(!mt||xt(Me))return;const St={attrName:"",attrValue:"",keepAttr:!0,allowedAttributes:ie,forceKeepAttr:void 0};let zt=mt.length;for(;zt--;){const Xt=mt[zt],{name:Pi,namespaceURI:Vi,value:Oi}=Xt,Ue=ze(Pi),wt=Oi;let kt=Pi==="value"?wt:Dae(wt);if(St.attrName=Ue,St.attrValue=kt,St.keepAttr=!0,St.forceKeepAttr=void 0,Vt(q.uponSanitizeAttribute,Me,St),kt=St.attrValue,fe&&(Ue==="id"||Ue==="name")&&(Ri(Pi,Me),kt=De+kt),re&&Ba(/((--!?|])>)|<\/(style|title)/i,kt)){Ri(Pi,Me);continue}if(St.forceKeepAttr)continue;if(!St.keepAttr){Ri(Pi,Me);continue}if(!We&&Ba(/\/>/i,kt)){Ri(Pi,Me);continue}Qe&&Iv([K,M,$],Gt=>{kt=Sb(kt,Gt," ")});const ei=ze(Me.nodeName);if(!Te(ei,Ue,kt)){Ri(Pi,Me);continue}if(S&&typeof b=="object"&&typeof b.getAttributeType=="function"&&!Vi)switch(b.getAttributeType(ei,Ue)){case"TrustedHTML":{kt=S.createHTML(kt);break}case"TrustedScriptURL":{kt=S.createScriptURL(kt);break}}if(kt!==wt)try{Vi?Me.setAttributeNS(Vi,Pi,kt):Me.setAttribute(Pi,kt),xt(Me)?ui(Me):dA(t.removed)}catch{Ri(Pi,Me)}}Vt(q.afterSanitizeAttributes,Me,null)},Ct=function tt(Me){let mt=null;const St=ut(Me);for(Vt(q.beforeSanitizeShadowDOM,Me,null);mt=St.nextNode();)Vt(q.uponSanitizeShadowNode,mt,null),Qt(mt),_t(mt),mt.content instanceof a&&tt(mt.content);Vt(q.afterSanitizeShadowDOM,Me,null)};return t.sanitize=function(tt){let Me=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},mt=null,St=null,zt=null,Xt=null;if(je=!tt,je&&(tt="<!-->"),typeof tt!="string"&&!Mt(tt))if(typeof tt.toString=="function"){if(tt=tt.toString(),typeof tt!="string")throw Pb("dirty is not a string, aborting")}else throw Pb("toString is not a function");if(!t.isSupported)return tt;if(se||nt(Me),t.removed=[],typeof tt=="string"&&(me=!1),me){if(tt.nodeName){const Oi=ze(tt.nodeName);if(!ae[Oi]||X[Oi])throw Pb("root node is forbidden and cannot be sanitized in-place")}}else if(tt instanceof l)mt=Xe("<!---->"),St=mt.ownerDocument.importNode(tt,!0),St.nodeType===xb.element&&St.nodeName==="BODY"||St.nodeName==="HTML"?mt=St:mt.appendChild(St);else{if(!ce&&!Qe&&!J&&tt.indexOf("<")===-1)return S&&oe?S.createHTML(tt):tt;if(mt=Xe(tt),!mt)return ce?null:oe?C:""}mt&&ge&&ui(mt.firstChild);const Pi=ut(me?tt:mt);for(;zt=Pi.nextNode();)Qt(zt),_t(zt),zt.content instanceof a&&Ct(zt.content);if(me)return tt;if(ce){if(U)for(Xt=F.call(mt.ownerDocument);mt.firstChild;)Xt.appendChild(mt.firstChild);else Xt=mt;return(ie.shadowroot||ie.shadowrootmode)&&(Xt=L.call(o,Xt,!0)),Xt}let Vi=J?mt.outerHTML:mt.innerHTML;return J&&ae["!doctype"]&&mt.ownerDocument&&mt.ownerDocument.doctype&&mt.ownerDocument.doctype.name&&Ba(hA,mt.ownerDocument.doctype.name)&&(Vi="<!DOCTYPE "+mt.ownerDocument.doctype.name+`>
`+Vi),Qe&&Iv([K,M,$],Oi=>{Vi=Sb(Vi,Oi," ")}),S&&oe?S.createHTML(Vi):Vi},t.setConfig=function(){let tt=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};nt(tt),se=!0},t.clearConfig=function(){yt=null,se=!1},t.isValidAttribute=function(tt,Me,mt){yt||nt({});const St=ze(tt),zt=ze(Me);return Te(St,zt,mt)},t.addHook=function(tt,Me){typeof Me=="function"&&kb(q[tt],Me)},t.removeHook=function(tt,Me){if(Me!==void 0){const mt=Iae(q[tt],Me);return mt===-1?void 0:Bae(q[tt],mt,1)[0]}return dA(q[tt])},t.removeHooks=function(tt){q[tt]=[]},t.removeAllHooks=function(){q=_A()},t}var Wd=yA();function Qae(e){if(e.shadowRoot)return e.shadowRoot}function Eb(e){const t=e?.activeElement;if(!t)return;const i=Qae(t);return i&&i.activeElement?Eb(i):t}const Jae=20,ere=1200,tre=1500;function ire(e){return e.sort((t,i)=>i.timestamp-t.timestamp),e}const ic=class ic{findIframe(){return Array.from(document.getElementsByTagName("iframe")).find(t=>t.src.includes(ic.BILIBILI_COLS_IFRAME_URL))}async waitForBody(){document.body||await new Promise(t=>{window.addEventListener("DOMContentLoaded",()=>t(),{once:!0})})}async createIframe(){await this.waitForBody();const t=document.createElement("iframe");return t.src=ic.BILIBILI_COLS_IFRAME_URL,t.tabIndex=-1,t.setAttribute("aria-hidden","true"),t.style.position="absolute",t.style.width="0",t.style.height="0",t.style.border="0",t.style.visibility="hidden",t.style.pointerEvents="none",document.body.appendChild(t),await new Promise(i=>{const o=window.setTimeout(i,tre);t.addEventListener("load",()=>{window.clearTimeout(o),i()},{once:!0})}),t}async getIframe(){return this.iframe?.isConnected?this.iframe:(this.iframe=this.findIframe()??await this.createIframe(),this.iframe)}async operate(t,i){const o=await this.getIframe();switch(t){case"COLS_GET":return new Promise(n=>{let a,r;const l=()=>{window.clearTimeout(a),window.removeEventListener("message",r)};r=c=>{c.origin==="https://s1.hdslb.com"&&c.data&&c.data?.type==="COLS_RES"&&c.data?.key===ic.BILIBILI_HISTORY_KEY&&(l(),n(c.data))},a=window.setTimeout(()=>{l(),n(void 0)},ere),window.addEventListener("message",r),o.contentWindow.postMessage({type:"COLS_GET",key:ic.BILIBILI_HISTORY_KEY},o.src)});case"COLS_CLR":return o.contentWindow.postMessage({type:"COLS_CLR",key:"search_history"},o.src);case"COLS_SET":return o.contentWindow.postMessage({type:"COLS_SET",key:ic.BILIBILI_HISTORY_KEY,value:i},o.src)}}getSearchHistory(){return this.operate("COLS_GET")}clearSearchHistory(){return this.operate("COLS_CLR")}addSearchHistory(t){return this.operate("COLS_SET",t)}removeSearchHistory(t){return this.operate("COLS_SET",t)}};ic.BILIBILI_HISTORY_KEY="search_history:search_history",ic.BILIBILI_COLS_IFRAME_URL="https://s1.hdslb.com/bfs/seed/jinkela/short/cols/iframe.html";let f4=ic;const Dv=new f4;async function b4(){const e=await Dv.getSearchHistory();if(!e)return[];try{const t=JSON.parse(e.value);return ire(t)}catch{return[]}}async function ore(e){let t=await b4(),i=!1;return t.forEach(o=>{o.value===e.value&&(o.timestamp=e.timestamp,i=!0)}),i||t.unshift(e),t=t.filter((o,n)=>n<Jae?o:!1),Dv.addSearchHistory(JSON.stringify(t)),t}async function nre(e){let t=await b4();return t=t.filter(i=>i.value!==e),Dv.removeSearchHistory(JSON.stringify(t)),t}async function wA(){return Dv.clearSearchHistory()}const are=["src"],rre=["aria-label","aria-activedescendant","aria-controls","aria-expanded","value","placeholder","onKeydown","onKeyupPassive"],sre={key:0,class:"hot-search-section"},lre={class:"title p-2 pb-0"},cre={class:"hot-search-container p-2 grid grid-cols-2 gap-x-4 gap-y-1"},dre={class:"keyword",text:"base $ib-text-1",truncate:"","flex-1":""},ure=["src"],mre={key:1,class:"divider","mx-2":"","my-1":"","h-px":"",bg:"$ib-border-color"},pre={key:2,class:"history-section"},fre={class:"title p-2 pb-0 flex justify-between"},bre={class:"history-item-container p2 flex flex-wrap gap-x-3 gap-y-3"},gre=["onClick"],hre=["id","aria-selected","onClick"],vre=["innerHTML"],_re=Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"SearchBar",props:{darkenOnFocus:{type:Boolean},blurredOnFocus:{type:Boolean},focusedCharacter:{},showHotSearch:{type:Boolean},modelValue:{},searchBehavior:{},topBarMode:{type:Boolean}},emits:["update:modelValue","search"],setup(e,{emit:t}){const i=e,o=t,n=H(()=>TS(i.focusedCharacter??"")),a=O(),{left:r,top:l,update:c}=Iw(a,{windowScroll:!1,updateTiming:"next-frame"}),d=O(),u=O(!1),m=O(i.modelValue??""),f=ci([]),b=O(-1),w=O("none"),k=O(m.value),x=qi([]),_=O([]),y=O(!1),v=O(null),S=O(!1),C=Dj(),P=Zf("(max-width: 767px)"),T=H(()=>i.searchBehavior??"navigate"),F=H(()=>T.value==="stay"),B=H(()=>{const ke=i.topBarMode&&P.value?5:10;return _.value.slice(0,ke)}),L=H(()=>{if(!(!i.topBarMode||!P.value))return{position:"absolute",top:`calc(var(--ib-top-bar-height) + 4px - ${l.value}px)`,right:"auto",left:`calc(8px - ${r.value}px)`,width:"calc(100vw - 16px)",maxHeight:"calc(100dvh - var(--ib-top-bar-height) - 12px)",marginTop:"0"}}),q=H(()=>u.value&&m.value.trim().length>0&&f.length!==0?"suggestions":u.value&&m.value.length===0&&x.value.length!==0?"history":"none"),K=H(()=>{if(!u.value)return!1;const ke=(i.showHotSearch??p.value.showHotSearchInTopBar)&&_.value.length>0,me=x.value.length!==0;return!ke&&!me?!1:m.value.length===0||w.value==="history"}),M=H(()=>p.value.showSearchRecommendation&&v.value?v.value.show_name||v.value.name:""),$=nn("IB_APP",void 0);Ee(()=>i.modelValue,ke=>{const me=ke??"";me!==m.value&&(se(),m.value=me,u.value?Y(me):de())}),Ee(m,ke=>{b.value===-1&&(k.value=ke),ke!==(i.modelValue??"")&&o("update:modelValue",ke)}),Ee(u,async ke=>{if(i.darkenOnFocus&&$&&($.searchFocusOverlayActive.value=ke),ke){try{p.value.enableSearchHistory?x.value=await b4():x.value=[]}catch(me){console.error("Failed to load search history:",me),x.value=[]}if(i.showHotSearch??p.value.showHotSearchInTopBar)try{await G()}catch(me){console.error("Failed to load hot search list:",me)}}}),V0(a,()=>{u.value=!1,se()});async function G(){if(!y.value)try{y.value=!0;const ke=await it.search.getHotSearchList({limit:10});ke&&ke.code===0&&(_.value=ke.data.trending.list.slice(0,10))}catch(ke){console.error("Failed to load hot search data:",ke)}finally{y.value=!1}}async function N(){if(!S.value)try{S.value=!0;const ke=await it.search.getDefaultSearchRecommendation();ke&&ke.code===0&&p.value.showSearchRecommendation&&(v.value=ke.data)}catch(ke){console.error("Failed to load search recommendation:",ke)}finally{S.value=!1}}let W=null;function V(){z(),!(!p.value.showSearchRecommendation||C.value!=="visible")&&(N(),W=setInterval(()=>{p.value.showSearchRecommendation&&C.value==="visible"&&N()},600*1e3))}function z(){W&&(clearInterval(W),W=null)}Ee([()=>p.value.showSearchRecommendation,C],([ke])=>{ke?V():(z(),v.value=null)}),Ee(()=>p.value.enableSearchHistory,async(ke,me)=>{me===!0&&ke===!1&&(await wA(),x.value=[])}),Ht(()=>{p.value.showSearchRecommendation&&V()}),ri(()=>{i.darkenOnFocus&&$&&($.searchFocusOverlayActive.value=!1),z()}),ga("/",ke=>{const me=ke.target,Le=["INPUT","TEXTAREA"];if(me&&(Le.includes(me.tagName)||me.isContentEditable))return;const $e=Eb(document);$e&&me!==$e&&(Le.includes($e.tagName)||$e.isContentEditable)||(ke.preventDefault(),d.value?.focus())}),ga("Escape",ke=>{ke.preventDefault(),d.value?.blur(),u.value=!1,se()},{target:d});let Z=0,ae="";function de(){Z++,ae="",f.length=0}async function ie(ke,me){if(!(me!==Z||m.value.trim()!==ke))try{const Le=await it.search.getSearchSuggestion({term:ke});if(me!==Z||m.value.trim()!==ke)return;if(!Le||Le.code!==0){ae="";return}const $e=Array.isArray(Le.result?.tag)?Le.result.tag:[];f.splice(0,f.length,...$e),ae=ke}catch(Le){me===Z&&(ae="",f.length=0),console.error("Failed to load search suggestions:",Le)}}const ee=O0((ke,me)=>{ie(ke,me)},200);function Y(ke){const me=ke.trim();if(!me){de();return}if(me===ae&&f.length>0)return;const Le=++Z;ae="",f.length=0,ee(me,Le)}function X(ke){const me=ke.target.value;if(se(),m.value=me,ke.isComposing){de();return}Y(me)}function te(ke){const me=ke.target.value;m.value=me,Y(me)}function be(){u.value=!0,c(),Y(m.value)}function we(ke){return q0(ke)}function Ae(ke){try{return new URL(ke).searchParams.get("keyword")||""}catch{return""}}async function We(ke){let me=(ke||m.value).trim();if(!me&&p.value.showSearchRecommendation&&v.value&&(me=Ae(v.value.url)),!me)return;if(p.value.enableSearchHistory){const Be={value:me,timestamp:Number(new Date)};try{x.value=await ore(Be)}catch(Ne){console.error("Failed to add search history:",Ne)}}if(F.value){o("search",me),u.value=!1,se();return}if(i.topBarMode&&ki()&&$?.activatedPage.value===Rt.SearchResults?j0(me):qw(me)){o("search",me),u.value=!1,se();return}Ww(me),se()}function Qe(ke,me){me.preventDefault(),me.stopPropagation(),We(ke)}async function re(ke){x.value=await nre(ke)}function J(ke){return ke==="suggestions"?f.map(me=>me.value):ke==="history"?x.value.map(me=>me.value):[]}function se(ke={}){const{restoreKeyword:me=!1}=ke,Le=k.value;b.value=-1,w.value="none",me&&(m.value=Le)}function ge(){const ke=b.value===-1?q.value:w.value;if(ke==="none")return null;const me=J(ke);return me.length===0?(se(),null):(b.value===-1&&(k.value=m.value),w.value=ke,{items:me,mode:ke})}function ce(ke){if(ke.isComposing)return;const me=ge();if(!(!me||b.value===-1)){if(b.value===0){se({restoreKeyword:!0});return}b.value--,m.value=me.items[b.value]}}function U(ke){if(ke.isComposing)return;const me=ge();if(me){if(b.value>=me.items.length-1){b.value=me.items.length-1,m.value=me.items[b.value];return}b.value++,m.value=me.items[b.value]}}function oe(ke){!ke.shiftKey&&ke.key==="Enter"&&!ke.isComposing&&(ke.preventDefault(),We(m.value))}async function le(){await wA(),x.value=[]}function fe(ke){const me=ke.relatedTarget;me&&a.value?.contains(me)||(u.value=!1,se())}function De(){se(),m.value="",de()}return(ke,me)=>{const Le=Et("ALink");return g(),E("div",{id:"search-wrap",ref_key:"searchWrapRef",ref:a,class:_e({"search-wrap--top-bar":ke.topBarMode}),w:"full","max-w":"550px",pos:"relative",onFocusout:fe},[!ke.darkenOnFocus&&u.value?(g(),E("div",{key:0,pos:"fixed top-0 left-0",w:"full",h:"full",content:"~",onClick:me[0]||(me[0]=$e=>u.value=!1)})):D("",!0),A(Jt,{name:"mask"},{default:I(()=>[ke.darkenOnFocus&&u.value?(g(),E("div",{key:0,pos:"fixed top-0 left-0","w-full":"","h-full":"",bg:"black opacity-60",onClick:me[1]||(me[1]=$e=>u.value=!1)})):D("",!0)]),_:1}),ke.blurredOnFocus?(g(),E("div",{key:1,pos:"fixed top-0 left-0","w-full":"","h-full":"","duration-500":"","pointer-events-none":"","ease-out":"",style:dt({backdropFilter:u.value?"blur(15px)":"blur(0)"})},null,4)):D("",!0),h("form",{class:_e(["search-bar group",u.value?"focus":""]),role:"search",autocomplete:"off",flex:"~ items-center",pos:"relative","h-inherit":"",onSubmit:me[3]||(me[3]=ht(()=>{},["prevent"]))},[A(Jt,{name:"focus-character"},{default:I(()=>[oi(h("img",{src:n.value,class:"focus-character-image",width:"100","object-contain":""},null,8,are),[[Ui,n.value&&u.value]])]),_:1}),h("input",{ref_key:"keywordRef",ref:d,"aria-label":ke.$t("common.search"),"aria-activedescendant":w.value==="suggestions"&&b.value>=0?`search-suggestion-${b.value}`:void 0,"aria-controls":f.length>0?"search-suggestion":void 0,"aria-expanded":u.value&&f.length>0,"aria-autocomplete":"list",role:"combobox",value:m.value,placeholder:M.value,autocomplete:"off",autocapitalize:"off",autocorrect:"off",class:"group",enterkeyhint:"search",name:"ib-search-input",p:"l-6 r-18 y-3","h-inherit":"",spellcheck:"false",type:"search","un-border":"1 solid $ib-border-color",onFocus:be,onInput:X,onCompositionend:te,onKeydown:[Io(ht(oe,["stop"]),["enter"]),ht(()=>{},["stop"])],onKeyupPassive:[Io(ht(ce,["stop"]),["up"]),Io(ht(U,["stop"]),["down"])]},null,40,rre),u.value&&m.value?(g(),E("button",{key:0,type:"button",pos:"absolute right-12",bg:"$ib-fill-1 hover:$ib-fill-2",text:"xs",rounded:"$ib-radius-half","p-1":"",flex:"~ items-center justify-between",onClick:De},[...me[5]||(me[5]=[h("div",{"i-ic-baseline-clear":"","shrink-0":""},null,-1)])])):D("",!0),h("button",{type:"button",class:"search-submit-btn","p-2":"","rounded-full":"",text:"lg leading-0","border-none":"","outline-none":"",pos:"absolute right-6px",onClick:me[2]||(me[2]=$e=>We(m.value))},[...me[6]||(me[6]=[h("div",{"i-tabler:search":"",block:"","align-middle":""},null,-1)])])],34),A(Jt,{name:"result-list"},{default:I(()=>[K.value?(g(),E("div",{key:0,id:"search-dropdown",class:"ib-popover-surface",style:dt(L.value)},[(ke.showHotSearch??s(p).showHotSearchInTopBar)&&_.value.length>0?(g(),E("div",sre,[h("div",lre,[h("span",null,R(ke.$t("search_bar.hot_search_title")),1)]),h("div",cre,[(g(!0),E(ye,null,Ze(B.value,($e,Be)=>(g(),ue(Le,{key:$e.keyword,href:we($e.keyword),type:"searchBar","custom-click-event":!0,class:"hot-search-item cursor-pointer duration-300",flex:"","items-center":"","gap-2":"",p:"x-2 y-1",onClick:Ne=>Qe($e.keyword,Ne)},{default:I(()=>[h("span",{class:_e(["index",{"top-1":Be===0,"top-2":Be===1,"top-3":Be===2,normal:Be>2}])},R(Be+1),3),h("span",dre,R($e.show_name),1),$e.icon&&!$e.icon.includes(".gif")?(g(),E("img",{key:0,src:$e.icon,class:"hot-search-icon","w-4":"","h-4":"","object-contain":"",alt:""},null,8,ure)):D("",!0)]),_:2},1032,["href","onClick"]))),128))])])):D("",!0),(ke.showHotSearch??s(p).showHotSearchInTopBar)&&_.value.length>0&&x.value.length>0?(g(),E("div",mre)):D("",!0),x.value.length!==0?(g(),E("div",pre,[h("div",fre,[h("span",null,R(ke.$t("search_bar.history_title")),1),h("button",{class:"rounded-2 duration-300 pointer-events-auto cursor-pointer",hover:"text-$ib-theme-color",text:"base $ib-text-2",onClick:le},R(ke.$t("search_bar.clear_history")),1)]),h("div",bre,[(g(!0),E(ye,null,Ze(x.value,($e,Be)=>(g(),ue(Le,{key:$e.timestamp,href:we($e.value),type:"searchBar","custom-click-event":!0,class:_e(["history-item group",{active:w.value==="history"&&b.value===Be}]),flex:"","justify-between":"","items-center":"",onClick:Ne=>Qe($e.value,Ne)},{default:I(()=>[h("span",null,R($e.value),1),h("button",{"rounded-full":"","duration-300":"","pointer-events-auto":"","cursor-pointer":"","p-1":"",text:"xs $ib-text-2 hover:white","leading-0":"",bg:"$ib-fill-2 hover:$ib-theme-color",pos:"absolute top-0 right-0","scale-80":"","opacity-0":"","group-hover:opacity-100":"",onMousedown:me[4]||(me[4]=ht(()=>{},["prevent"])),onClick:ht(Ne=>re($e.value),["stop","prevent"])},[...me[7]||(me[7]=[h("div",{"i-ic-baseline-clear":""},null,-1)])],40,gre)]),_:2},1032,["href","class","onClick"]))),128))])])):D("",!0)],4)):D("",!0)]),_:1}),A(Jt,{name:"result-list"},{default:I(()=>[u.value&&f.length!==0&&m.value.length>0?(g(),E("div",{key:0,id:"search-suggestion",role:"listbox",class:"ib-popover-surface",style:dt(L.value)},[(g(!0),E(ye,null,Ze(f,($e,Be)=>(g(),E("div",{id:`search-suggestion-${Be}`,key:$e.value,role:"option","aria-selected":w.value==="suggestions"&&b.value===Be,class:_e(["suggestion-item",{active:w.value==="suggestions"&&b.value===Be}]),onClick:Ne=>We($e.value)},[h("span",{innerHTML:s(Wd).sanitize($e.name)},null,8,vre)],10,hre))),128))],4)):D("",!0)]),_:1})],34)}}}),[["__scopeId","data-v-f785eb33"]])},Symbol.toStringTag,{value:"Module"})),yre=["aria-disabled","aria-expanded","aria-label","ring"],wre=["textContent"],kre={class:"select-arrow-slot",flex:"none",grid:"","place-items":"center",m:"l-2"},Sre=["border-color","transform"],Pre=["onClick"],Cre=["textContent"],Fv=8,Vv=300,Li=st(qe({__name:"Select",props:{options:{},modelValue:{},disabled:{type:Boolean,default:!1},inDialog:{type:Boolean,default:!1},ariaLabel:{default:void 0},placeholder:{default:""}},emits:["update:modelValue","change"],setup(e,{emit:t}){const i=e,o=t,{mainAppRef:n}=Mi(),a=H(()=>i.options?.find(y=>y.value===i.modelValue)?.label??i.placeholder),r=O(!1),l=O({top:0,left:0,width:0,openUp:!1,maxHeight:Vv}),c=O(null),d=O(null);Ht(()=>{window.addEventListener("resize",u)}),vn(()=>{window.removeEventListener("resize",u),window.removeEventListener("click",k)});function u(){r.value&&m(d.value?.scrollHeight??Vv)}function m(y){if(!c.value)return;const v=c.value.getBoundingClientRect(),S=window.innerHeight-v.bottom-Fv,C=v.top-Fv,P=y>0?S<y&&C>S:!1,T=P?C:S;l.value={top:P?v.top:v.bottom,left:v.left,width:v.width,openUp:P,maxHeight:Math.max(Math.min(Vv,T),0)}}function f(){i.disabled||(m(Vv),r.value=!0)}function b(){i.disabled||(r.value?r.value=!1:f())}Ee(r,async y=>{y&&(await Pt(),d.value&&m(d.value.scrollHeight))},{flush:"post"}),Ee(()=>i.disabled,y=>{y&&(r.value=!1,window.removeEventListener("click",k))});function w(y){i.disabled||(window.removeEventListener("click",k),o("update:modelValue",y.value),o("change",y.value),r.value=!1)}function k(){r.value=!1}function x(){i.disabled||window.addEventListener("click",k)}function _(){window.removeEventListener("click",k)}return(y,v)=>(g(),E("div",{ref_key:"containerRef",ref:c,pos:"relative","data-layout-edit-control":"",onMouseleave:x,onMouseenter:_},[h("div",{class:_e(["select-trigger",{"is-disabled":i.disabled}]),"aria-disabled":i.disabled,"aria-expanded":s(r),"aria-label":y.ariaLabel,p:"x-4 y-2",bg:"$ib-fill-1",rounded:"$ib-interactive-radius",text:"center $ib-text-1",cursor:"pointer",flex:"~",justify:"between",items:"center",w:"full",ring:s(r)?"2px $ib-theme-color":"","duration-300":"",onClick:b},[h("div",{truncate:"",overflow:"hidden",m:"r-2",class:"min-h-[1.5em]",textContent:R(s(a))},null,8,wre),h("div",kre,[h("div",{class:"select-arrow",border:"~ solid t-0 l-0 r-2 b-2","border-color":s(r)?"$ib-theme-color":"$ib-fill-4",p:"3px",display:"inline-block",transform:`~ ${s(r)?"rotate-225 translate-y-1/4":"rotate-45 -translate-y-1/4"} `,transition:"background-color duration-200, border-color duration-200, transform duration-200"},null,8,Sre)])],10,yre),(g(),ue(Jn,{to:s(n)},[A(Jt,{name:s(l).openUp?"dropdown-up":"dropdown"},{default:I(()=>[s(r)?(g(),E("div",{key:0,ref_key:"dropdownRef",ref:d,class:"ib-popover-surface","data-layout-edit-control":"",style:dt({top:`${s(l).top}px`,left:`${s(l).left}px`,width:`${s(l).width}px`,maxHeight:`${s(l).maxHeight}px`,transform:s(l).openUp?`translateY(calc(-100% - ${Fv}px))`:void 0,marginTop:s(l).openUp?void 0:`${Fv}px`,zIndex:y.inDialog?"calc(var(--ib-z-dialog) + 2)":10004}),pos:"fixed",p:"2",flex:"~ col gap-1",w:"full","overflow-y-overlay":"","will-change-transform":""},[(g(!0),E(ye,null,Ze(y.options,S=>(g(),E("div",{key:S.value,p:"x-2 y-2",rounded:"$ib-interactive-radius",w:"full","hover:bg":"$ib-fill-2",transition:"colors","duration-200":"",cursor:"pointer",onClick:C=>w(S)},[h("span",{textContent:R(S.label)},null,8,Cre)],8,Pre))),128))],4)):D("",!0)]),_:1},8,["name"]),s(r)?(g(),E("div",{key:0,"data-layout-edit-control":"",pos:"fixed top-0 left-0","w-full":"","h-full":"",style:dt({zIndex:y.inDialog?"calc(var(--ib-z-dialog) + 1)":10003}),onWheel:k},null,36)):D("",!0)],8,["to"]))],544))}}),[["__scopeId","data-v-66ff3f8a"]]),xre=Object.freeze(Object.defineProperty({__proto__:null,default:Li},Symbol.toStringTag,{value:"Module"})),Ere={absolute:"",flex:""},Tre={absolute:"",flex:""},Are=Object.freeze(Object.defineProperty({__proto__:null,default:st(qe({__name:"SideBar",setup(e){const{isDark:t,toggleDark:i}=Wa(),{openSettings:o}=Mi(),{isLayoutEditing:n,toggleLayoutEditMode:a}=rr(),r=O(!1),l=O(!1),c=Xw({enterDelay:100,leaveDelay:600,enter:()=>{l.value=!0,u(!1)},leave:()=>{l.value=!1,u(!0)}}),d=ci({themeMode:!1});Ee(()=>p.value.autoHideSidebar,m=>{m?r.value=!0:r.value=!1},{immediate:!0});function u(m){if(n.value){r.value=!1;return}p.value.autoHideSidebar?r.value=m:r.value=!1}return(m,f)=>{const b=Et("Button");return g(),E("div",{class:_e({"left-side":s(p).sidebarPosition==="left","right-side":s(p).sidebarPosition==="right",hide:s(r)&&!s(n)}),pos:"fixed top-0","h-full":"",flex:"","items-center":"","px-6px":"","z-10":"","pointer-events-none":""},[s(p).autoHideSidebar&&s(r)&&!s(n)?(g(),E("div",{key:0,class:_e(["sidebar-edge",`sidebar-edge-${s(p).sidebarPosition}`]),"pointer-events-auto":"",onMouseenter:f[0]||(f[0]=w=>u(!1)),onMouseleave:f[1]||(f[1]=w=>u(!0))},null,34)):D("",!0),h("div",{ref_key:"sideBarContentRef",ref:c,class:_e(["sidebar-content",{hover:s(l),editing:s(n)}]),"data-layout-edit-target":"sidebar","data-layout-edit-direct":"","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"dock","data-layout-settings-title-key":"settings.group_sidebar",flex:"~ gap-2 col justify-center items-center","pointer-events-auto":"","duration-300":""},[A(ns,{content:s(t)?m.$t("dock.dark_mode"):m.$t("dock.light_mode"),placement:"left"},{default:I(()=>[A(b,{class:"ctrl-btn","data-layout-edit-target":"sidebar-theme","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"dock","data-layout-settings-title-key":"settings.group_sidebar",style:{"backdrop-filter":"var(--ib-filter-glass-1)"},center:"",size:"small",round:"",onClick:s(i),onMouseenter:f[2]||(f[2]=w=>s(d).themeMode=!0),onMouseleave:f[3]||(f[3]=w=>s(d).themeMode=!1)},{default:I(()=>[A(Jt,{name:"fade"},{default:I(()=>[oi(h("div",Ere,[s(t)?(g(),ue(bo,{key:0,icon:"line-md:sunny-outline-to-moon-loop-transition"})):(g(),ue(bo,{key:1,icon:"line-md:moon-alt-to-sunny-outline-loop-transition"}))],512),[[Ui,s(d).themeMode]])]),_:1}),A(Jt,{name:"fade"},{default:I(()=>[oi(h("div",Tre,[s(t)?(g(),ue(bo,{key:0,icon:"line-md:sunny-outline-to-moon-transition"})):(g(),ue(bo,{key:1,icon:"line-md:moon-to-sunny-outline-transition"}))],512),[[Ui,!s(d).themeMode]])]),_:1})]),_:1},8,["onClick"])]),_:1},8,["content"]),A(ns,{content:m.$t("dock.settings"),placement:"left"},{default:I(()=>[A(b,{class:"ctrl-btn group","data-layout-edit-target":"sidebar-settings","data-layout-settings-menu":"IbComponents","data-layout-settings-page":"dock","data-layout-settings-title-key":"settings.group_sidebar",style:{"backdrop-filter":"var(--ib-filter-glass-1)"},center:"",size:"small",round:"",onClick:f[4]||(f[4]=w=>s(o)())},{default:I(()=>[...f[6]||(f[6]=[h("div",{"mt--2px":""},[h("i",{"i-mingcute:settings-3-line":"","w-20px":"","h-20px":"","group-hover:rotate-180":"",transition:"transform duration-400 ease-out"})],-1)])]),_:1})]),_:1},8,["content"]),s(p).showLayoutEditButton||s(n)?(g(),ue(ns,{key:0,content:m.$t(s(n)?"layout_editor.finish":"layout_editor.edit_sidebar"),placement:"left"},{default:I(()=>[A(b,{class:_e(["ctrl-btn sidebar-edit-button",{active:s(n)}]),"data-layout-edit-control":"","aria-pressed":s(n),style:{"backdrop-filter":"var(--ib-filter-glass-1)"},center:"",size:"small",round:"",onClick:f[5]||(f[5]=w=>s(a)("sidebar"))},{default:I(()=>[A(bo,{icon:s(n)?"mingcute:check-line":"mingcute:edit-3-line"},null,8,["icon"])]),_:1},8,["class","aria-pressed"])]),_:1},8,["content"])):D("",!0)],2)],2)}}}),[["__scopeId","data-v-f731feb5"]])},Symbol.toStringTag,{value:"Module"})),Lre=["value","min","max","step","aria-label"],$re={class:"slider-unit"},Mre={key:1,class:"slider-label"},cr=st(qe({__name:"Slider",props:$n({min:{default:0},max:{default:100},step:{default:1},label:{},editable:{type:Boolean,default:!1},unit:{},ariaLabel:{}},{modelValue:{required:!0},modelModifiers:{}}),emits:["update:modelValue"],setup(e){const t=e,i=Kn(e,"modelValue"),o=O(null);function n(m){const f=m.target.valueAsNumber;Number.isFinite(f)&&(i.value=f)}function a(m){const f=String(m),b=f.indexOf(".");return b<0?0:f.length-b-1}function r(m){const f=Math.max(a(t.step),a(t.min)),b=t.min+Math.round((m-t.min)/t.step)*t.step;return Number(Math.min(t.max,Math.max(t.min,b)).toFixed(f))}const l=O(String(i.value));function c(){return typeof l.value=="number"?l.value:Number.parseFloat(l.value)}Ee(l,()=>{const m=c();Number.isFinite(m)&&m>=t.min&&m<=t.max&&r(m)===m&&m!==i.value&&(i.value=m)}),Ee(i,m=>{c()!==m&&(l.value=String(m))});function d(){const m=c(),f=Number.isFinite(m)?r(m):i.value;i.value=f,l.value=String(f)}function u(){const m=o.value;if(!m)return;const f=t.max-t.min,b=f===0?0:(i.value-t.min)/f*100;m.style.setProperty("--b-slider-progress",`${b}%`)}return Ee([i,()=>t.min,()=>t.max],u,{flush:"post"}),Ht(u),(m,f)=>(g(),ue(jn(m.editable?"div":"label"),{class:_e(["b-slider",{"cursor-pointer":!m.editable}]),flex:"","items-center":"","gap-3":"",w:"$b-slider-width"},{default:I(()=>[h("input",{ref_key:"rangeRef",ref:o,type:"range",value:i.value,min:m.min,max:m.max,step:m.step,class:"slider","appearance-none":"","outline-none":"",w:"$b-slider-width",h:"$b-slider-height","aria-label":m.ariaLabel,onInput:n},null,40,Lre),m.editable?(g(),ue(va,{key:0,modelValue:s(l),"onUpdate:modelValue":f[0]||(f[0]=b=>si(l)?l.value=b:null),class:"slider-input",size:"small",type:"number",min:m.min,max:m.max,step:m.step,"aria-label":m.ariaLabel,onEnter:d,onBlur:d},Sr({_:2},[m.unit?{name:"suffix",fn:I(()=>[h("span",$re,R(m.unit),1)]),key:"0"}:void 0]),1032,["modelValue","min","max","step","aria-label"])):(g(),E("span",Mre,R(m.label),1))]),_:1},8,["class"]))}}),[["__scopeId","data-v-562519b2"]]),Rre=Object.freeze(Object.defineProperty({__proto__:null,default:cr},Symbol.toStringTag,{value:"Module"})),Ire={key:0,flex:"~ items-center",justify:"center",class:"loading-content"},Bre=["src"],qd=st(qe({__name:"SmoothLoading",props:{show:{type:[Boolean,null]},keepSpace:{type:Boolean},minHeight:{}},setup(e){const t=e,o=H(()=>({"loading-visible":!!t.show,"loading-hidden":!t.show&&!t.keepSpace,"loading-keep-space":!t.show&&t.keepSpace,"pointer-events-none":!t.show}));return(n,a)=>(g(),E("div",{w:"full",class:_e(["loading-container",s(o)]),style:dt({minHeight:n.minHeight||"46px"}),flex:"~",justify:"center",items:"center"},[A(Jt,{name:"fade-scale"},{default:I(()=>[n.show?(g(),E("div",Ire,[h("span",null,R(n.$t("common.loading")),1)])):D("",!0)]),_:1})],6))}}),[["__scopeId","data-v-8857458d"]]),Ore=Object.freeze(Object.defineProperty({__proto__:null,default:qd},Symbol.toStringTag,{value:"Module"})),g4=".pswp.pswp--open, .ib-opus-viewer.is-open";function h4(e=document){return e.querySelector(g4)}function v4(e=document){return h4(e)!==null}const kA="ib-immersive-feed",_4="ib-immersive-feed-preload",SA="ib-immersive-feed";var jo=(e=>(e.Ready="ready",e.Shown="shown",e.Prepared="prepared",e.State="state",e.Select="select",e.Previous="previous",e.Next="next",e.Ended="ended",e.LoadMore="loadMore",e.Close="close",e))(jo||{});function y4(){return eo()&&(window.name===kA||window.name===_4)}function PA(e){if(!(e instanceof HTMLElement))return!1;const t=e.tagName.toLowerCase();return e.isContentEditable||t==="textarea"||t==="select"||t==="input"&&!["button","checkbox","radio","range","submit","reset"].includes(e.type)}function CA(e){if(e.isComposing||e.composedPath().some(i=>PA(i)))return!0;let t=document.activeElement;for(;t;){if(PA(t))return!0;t=t.shadowRoot?.activeElement??null}return!1}function xA(e){return!!e&&typeof e=="object"&&e.source===SA&&Object.values(jo).includes(e.type)}function EA(e,t={}){return{source:SA,type:e,...t}}const Dre=/^\/video\/(bv[0-9a-z]{10}|av\d+)\/?$/i;let Tb=null,w4=null,Ab=null;function TA(e=location.href){try{const t=cd(e).match(Dre)?.[1];return t?/^av/i.test(t)?`av${t.slice(2)}`:`BV${t.slice(2)}`:null}catch{return null}}function Fre(e=location.href){try{const t=Number.parseInt(new URL(e).searchParams.get("p")??"",10);return Number.isSafeInteger(t)&&t>0?t:1}catch{return 1}}function k4(){const e=TA();return e&&Tb?.videoId===e?Tb:null}async function Vre(e){try{const t=e.startsWith("av")?{aid:e.slice(2)}:{bvid:e},i=await it.video.getVideoInfo(t);if(i?.code!==0||!i.data)return null;const o=(Array.isArray(i.data.pages)?i.data.pages.length:0)||Number(i.data.videos)||1;return{videoId:e,pageCount:o,inSeason:!!i.data.ugc_season}}catch{return null}}function Nre(){const e=TA();if(!e)return Promise.resolve(null);if(Tb?.videoId===e)return Promise.resolve(Tb);if(Ab&&w4===e)return Ab;const t=Vre(e).then(i=>(i&&(Tb=i),i)).finally(()=>{Ab===t&&(Ab=null,w4=null)});return w4=e,Ab=t,t}function jd(e,t={}){return String(ko.global.t(e,t))}const An={danmuBtn:".bilib-player-video-danmaku-switch > input[type=checkbox],.bpx-player-dm-switch input[type=checkbox]",playBtn:".bpx-player-ctrl-play,.bilib-player-video-btn-start,.squirtle-video-start",state:".bilib-player-video-state,.bpx-player-state-wrap,.bpx-player-video-state",title:".video-title,.bilib-player-video-top-title,#player-title,.season-info .title",subtitle:".video-pod__item.active>.title,.simple-base-item.active .title-txt,.multip-list-item.multip-list-item-active",widescreen:".bpx-player-ctrl-wide,.bilib-player-video-btn-widescreen,.squirtle-video-widescreen",pagefullscreen:".bpx-player-ctrl-web,.bilib-player-video-web-fullscreen,.squirtle-video-pagefullscreen",videoArea:".bilib-player-video-wrap,.bpx-player-video-area",video:'#bilibiliPlayer video,#bilib-player video,.bilib-player video,.player-container video,#bilibiliPlayer bwp-video,#bilib-player bwp-video,.bilib-player bwp-video,.player-container bwp-video,#bofqi video,[aria-label="哔哩哔哩播放器"] video',player:"#bilib-player,.bpx-player-container",autoPlaySwitchOn:".auto-play .switch-btn.on"},AA=new WeakSet,Nv=new WeakSet,LA=new WeakSet,S4=30;let Lb=0,$b,Mb=0,Rb,Uv=0,Ib;function Ure(e){AA.has(e)||(AA.add(e),e.addEventListener("change",()=>{p.value.defaultDanmakuState==="remember"&&Yre(e.checked)}))}function zre(e,t){Nv.has(e)||(Nv.add(e),e.addEventListener("click",()=>{p.value.defaultCaptionState==="remember"&&E4(!1)})),Nv.has(t)||(Nv.add(t),t.addEventListener("click",()=>{p.value.defaultCaptionState==="remember"&&E4(!0)}))}class Kd{constructor(t,i,o,n={}){this.max=t,this.timeout=i,this.fn=o,this.options=n,this.count=0,this.finished=!1,this.stop=()=>{this.finished||(this.finished=!0,clearTimeout(this.timer),this.options.signal?.removeEventListener("abort",this.stop),this.options.onFinished?.())},n.signal?.addEventListener("abort",this.stop,{once:!0})}start(){if(!this.finished){if(this.options.signal?.aborted){this.stop();return}if(this.count++,this.count>this.max){this.stop();return}try{if(this.fn()||this.count>=this.max){this.stop();return}}catch(t){throw this.stop(),t}this.finished||(this.timer=setTimeout(()=>this.start(),this.timeout))}}}let Mc=null,ss=null,ls=null,$r=null,Bb=null,Rc=null;function zi(e=document){return e.querySelector(An.video)}function Hre(e){return e==="ibWidescreen"?!!(document.querySelector(An.player)||document.querySelector("#playerWrap")||zi()):e==="widescreen"?!!document.querySelector("[data-screen='wide'], .bpx-player-ctrl-wide, .bilib-player-video-btn-widescreen, .squirtle-video-widescreen"):e==="webFullscreen"?!!document.querySelector("[data-screen='web'], .bpx-player-ctrl-web, .bilib-player-video-web-fullscreen, .squirtle-video-pagefullscreen"):!!(document.querySelector(An.player)||zi())}function P4(){return cd().startsWith("/video/")}function C4(){const e=cd();return e==="/list/watchlater"||e==="/list/watchlater/"}function x4(e){const t=Math.floor(e/60);return e=Math.floor(e%60),`${t<10?`0${t}`:t}:${e<10?`0${e}`:e}`}function Ic(e){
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
                ${s(oa)(P.duration)}`),1)):s(a)===1&&P.live_status===1?(g(),E("div",rde,[...v[1]||(v[1]=[He(" LIVE ",-1),h("i",{"i-svg-spinners:pulse-3":"","align-middle":"","mt--0.2em":""},null,-1)])])):s(a)===1?(g(),E("div",sde," OFFLINE ")):D("",!0)]),bylineExtra:I(()=>[P.live_status===1?(g(),E("span",lde,[...v[2]||(v[2]=[He(" LIVE ",-1),h("i",{"i-svg-spinners:pulse-3":"","align-middle":"","mt--0.2em":""},null,-1)])])):D("",!0)]),meta:I(()=>[h("p",cde,R(s(F0)(P.view_at*1e3,"YYYY-MM-DD HH:mm:ss").value),1)]),_:2},[s(a)===0?{name:"coverBelow",fn:I(()=>[A(wb,{percentage:P.progress/P.duration*100},null,8,["percentage"])]),key:"0"}:void 0]),1032,["title","cover","contain","author-name","author-href"])]),_:2},1032,["href"]))),128))]),_:1}),!s(r)&&s(c)&&s(o).length>0?(g(),E("div",dde,[h("span",null,R(y.$t("common.load_failed")),1),A(C,{type:"tertiary",size:"small",onClick:f},{default:I(()=>[He(R(y.$t("common.operation.refresh")),1)]),_:1})])):D("",!0),A(Jt,{name:"fade"},{default:I(()=>[s(r)&&s(o).length!==0?(g(),ue(Ns,{key:0,m:"b-4"})):D("",!0)]),_:1})],512)])}}}),[["__scopeId","data-v-f640efff"]]),mde={h:"[calc(100vh-100px)]","max-h-500px":"","important-overflow-y-overlay":"",bg:"$ib-elevated",w:"380px",pos:"relative",shadow:"$ib-shadow-3",border:"1 $ib-popover-border-color",class:"moments-pop ib-popover","data-key":"moments",flex:"~ col"},pde={flex:"~ items-center justify-between",p:"x-6 y-5",pos:"sticky top-0 left-0",w:"full",z:"2"},fde={flex:"~"},bde=["onClick"],gde={flex:"~ items-center gap-3"},hde={text:"sm"},vde={text:"sm"},_de={key:0,class:"moments-pop__last-seen"},yde={key:0,rounded:"full",w:"8px",h:"8px",m:"-2",bg:"$ib-theme-color",pos:"absolute -top-12px -left-12px",style:{"box-shadow":"0 0 4px var(--ib-theme-color)"}},wde={class:"moments-pop__byline",flex:"~ items-center gap-1","min-w-0":""},kde=["src"],Sde={class:"ib-top-bar-media-author--compact moments-pop__author","min-w-0":"","flex-1":""},Pde={key:0,text:"$ib-text-2"},Cde={class:"ib-top-bar-media-meta","shrink-0":"","whitespace-nowrap":""},xde={key:0,text:"$ib-text-2"},Ede={key:1,text:"$ib-theme-color",font:"semibold",flex:"~ items-center"},Tde=8,Ade=st(qe({__name:"MomentsPop",setup(e,{expose:t}){const i=Mo(),{t:o}=At(),n=H(()=>[{type:"video",name:p.value.filterArticlesInMoments?o("topbar.moments_dropdown.tabs.videos"):o("topbar.moments_dropdown.tabs.all")},{type:"live",name:o("topbar.moments_dropdown.tabs.live")}]),a=O(n.value[0]),r=O();Ee(()=>a.value.type,(x,_)=>{x!==_&&(r.value&&vm(r.value),u())});function l(){i.isLoadingMoments||i.moments.length===0||b()}function c(){i.isLoadingMoments||i.moments.length===0||w()}r_(r,{onReachBottom:l,onReachTop:c},{bottomThreshold:400,topThreshold:200,throttleDelay:100});function d(x){i.isLoadingMoments||x.type===a.value.type||(a.value=x)}async function u(){Ud(),await f(x=>i.initMomentsData(x))}async function m(){i.isLoadingMoments||await f(x=>i.jumpToLastSeenMoment(x))}async function f(x){r.value&&(r.value.scrollTop=0);const _=a.value.type;await x(_),_===a.value.type&&i.hasNewerMoments&&await w()}function b(){i.getMomentsData(a.value.type)}async function w(){const x=r.value;if(!x||!i.hasNewerMoments||i.isLoadingNewerMoments)return;const _=a.value.type,y=x.scrollHeight;await i.getNewerTopBarMoments(_),_===a.value.type&&(await Pt(),x.scrollTop+=x.scrollHeight-y)}function k(x){return x.itemType===Tde}return t({initData:u}),(x,_)=>{const y=Et("ALink");return g(),E("div",mde,[h("header",pde,[h("div",fde,[(g(!0),E(ye,null,Ze(s(n),v=>(g(),E("div",{key:v.type,m:"r-4",transition:"background-color duration-200, color duration-200, opacity duration-200",class:_e(["tab",v.type===s(a).type?"tab-selected":""]),cursor:"pointer",onClick:S=>d(v)},R(v.name),11,bde))),128))]),h("div",gde,[s(a).type==="video"&&s(i).canJumpToLastSeenMoment?(g(),E("button",{key:0,type:"button",class:"ib-top-bar-pop-action",flex:"~ items-center gap-1",onClick:m},[_[0]||(_[0]=h("span",{"i-tabler-arrow-down":""},null,-1)),h("span",hde,R(x.$t("topbar.moments_dropdown.jump_to_last_seen")),1)])):D("",!0),A(y,{href:"https://t.bilibili.com/",type:"topBar",class:"ib-top-bar-pop-action",flex:"~ items-center"},{default:I(()=>[h("span",vde,R(x.$t("common.view_all")),1)]),_:1})])]),h("main",{ref_key:"momentsWrap",ref:r,class:"moments-pop__list","overflow-x-hidden":"","overflow-y-auto":"",p:"x-3",flex:"~ col gap-2","flex-1":"","min-h-0":""},[s(i).isLoadingMoments&&s(i).moments.length===0?(g(),ue(Ns,{key:0,h:"full",flex:"~",items:"center"})):!s(i).isLoadingMoments&&s(i).moments.length===0?(g(),ue(ha,{key:1,pos:"absolute top-0 left-0",z:"0",w:"full",h:"full",flex:"~ items-center"})):D("",!0),A(bc,{name:"list","move-class":"moments-pop__item-no-move"},{default:I(()=>[(g(!0),E(ye,null,Ze(s(i).moments,(v,S)=>(g(),E(ye,{key:v.id_str},[s(a).type==="video"&&s(i).isLastSeenMoment(S)?(g(),E("div",_de,R(x.$t("topbar.moments_dropdown.last_seen")),1)):D("",!0),A(y,{href:v.link,type:"topBar",block:"",class:"group ib-content-card",m:"last:b-4",p:"2","hover:bg":"$ib-fill-2","duration-300":"",pos:"relative"},{default:I(()=>[s(i).isNewMoment(S)&&s(a).type==="video"?(g(),E("div",yde)):D("",!0),A(s_,{title:v.title,cover:`${v.cover}@240w_135h_1c`,stretch:"",narrow:"","cover-class":"ib-cover-action-host","copy-class":"moments-pop__copy","title-class":"moments-pop__title"},{byline:I(()=>[h("div",wde,[A(y,{href:v.authorJumpUrl,type:"topBar","stop-propagation":!0,rounded:"1/2",w:"24px",h:"24px",bg:"$ib-skeleton",flex:"~ items-center justify-center","shrink-0":""},{default:I(()=>[h("img",{src:`${v.authorFace}@48w_48h_1c`,rounded:"1/2",w:"20px",h:"20px"},null,8,kde)]),_:2},1032,["href"]),h("div",Sde,[v.isCollaborative&&v.authors?(g(!0),E(ye,{key:0},Ze(v.authors,(C,P)=>(g(),E(ye,{key:C.jump_url},[A(y,{href:C.jump_url,type:"topBar","stop-propagation":!0,class:"ib-top-bar-media-author"},{default:I(()=>[He(R(C.name),1)]),_:2},1032,["href"]),Number(P)<v.authors.length-1?(g(),E("span",Pde,"/")):D("",!0)],64))),128)):(g(),ue(y,{key:1,href:v.authorJumpUrl,type:"topBar","stop-propagation":!0,class:"ib-top-bar-media-author"},{default:I(()=>[He(R(v.author),1)]),_:2},1032,["href"]))]),h("div",Cde,[s(a).type!=="live"?(g(),E("span",xde,R(v.pubTime),1)):(g(),E("span",Ede,[_[1]||(_[1]=h("span",{"i-fluent:live-24-filled":"",m:"r-1"},null,-1)),He(" "+R(x.$t("topbar.moments_dropdown.live_status")),1)]))])])]),coverTopRight:I(()=>[A(jm,{target:k(v)?{aid:v.rid}:void 0,size:"sm","tooltip-placement":"left"},null,8,["target"])]),_:2},1032,["title","cover"])]),_:2},1032,["href"])],64))),128))]),_:1}),A(Jt,{name:"fa