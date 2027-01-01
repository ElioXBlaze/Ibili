

/* 菜单命令在 document-start 注册，随后派发。 */
(function () {
  'use strict';
  var W = window; W.__IB_VER__ = '4.4.0.0';   window.IB_TEXT_DANMAKU = window.__IB_REG__("IB_TEXT_DANMAKU", {"zh-CN":{"dmPresets":"弹幕预设","dmPresets_desc":"按住弹幕快捷键 + 数字 1~9 / 0 切换 10 套官方样式","dmPause":"输入弹幕时暂停视频","dmPause_desc":"聚焦官方弹幕框自动暂停，Enter 发送或 Esc 退出后继续播放","tripleFs":"三击画面切换全屏","keyVolHide":"键盘调音量隐藏音量条","brightSmooth":"亮度滑动跟手优化","dmPresetTitle":"10 套弹幕预设（颜色 / 字号 / 位置）","dmPresetTip":"切换预设时驱动 B 站官方弹幕样式控件；若页面改版未识别到控件，只记录预设并提示，不会静默失败。","key_dmInput":"弹幕输入 / 预设","dmInput":"弹幕输入","preset":"预设","color":"颜色","size":"字号","pos":"位置","roll":"滚动","top":"顶部","bottom":"底部","dmInOk":"弹幕输入已聚焦","dmInFail":"未找到官方弹幕输入框","dmPicked":"已切换弹幕预设","dmPart":"官方样式控件仅命中","dmMiss":"未识别到官方弹幕样式控件，仅保存预设","triple_fs":"三击 · 已切换网页全屏","dmPaused":"输入弹幕 · 已暂停","dmResumed":"弹幕输入结束 · 已继续播放"},"en":{"dmPresets":"Danmaku presets","dmPresets_desc":"Hold the danmaku key + 1~9 / 0 to switch 10 official styles","dmPause":"Pause video while typing danmaku","dmPause_desc":"Auto-pause when the official danmaku input is focused; resume on Enter or Esc","tripleFs":"Triple-tap to toggle fullscreen","keyVolHide":"Hide volume bar on keyboard volume keys","brightSmooth":"Smooth brightness swipe","dmPresetTitle":"10 danmaku presets (color / size / position)","dmPresetTip":"Presets drive Bilibili's official danmaku style controls. If the controls are not found, the preset is only saved and a hint is shown.","key_dmInput":"Danmaku input / presets","dmInput":"Danmaku input","preset":"Preset","color":"Color","size":"Size","pos":"Position","roll":"Rolling","top":"Top","bottom":"Bottom","dmInOk":"Danmaku input focused","dmInFail":"Official danmaku input not found","dmPicked":"Danmaku preset switched","dmPart":"Official style controls matched","dmMiss":"Official danmaku style controls not found; preset saved only","triple_fs":"Triple tap · web fullscreen toggled","dmPaused":"Typing danmaku · paused","dmResumed":"Danmaku input closed · resumed"}}, "dict"); window.IB_DANMAKU_DEFAULTS = [ {color:"#FFFFFF",fontsize:25,mode:1},{color:"#FE0302",fontsize:25,mode:1}, {color:"#FF7204",fontsize:25,mode:1},{color:"#FFAA02",fontsize:25,mode:5}, {color:"#A0EE00",fontsize:25,mode:1},{color:"#019899",fontsize:25,mode:4}, {color:"#4266BE",fontsize:36,mode:1},{color:"#CC0273",fontsize:25,mode:1}, {color:"#FF69B4",fontsize:18,mode:5},{color:"#FFFFFF",fontsize:36,mode:4} ]; window.IB_DANMAKU_T = function (k, fb) { try { var d = window.IB_TEXT_DANMAKU || {}, lg = document.documentElement.getAttribute("data-ib-lang") || "zh-CN"; var s = d[lg] || d.en || {}; return s[k] || (d.en && d.en[k]) || (d["zh-CN"] && d["zh-CN"][k]) || fb || k; } catch (e) { return fb || k; } }; /* 键位表与官方动作 */ window.IB_TEXT_SHORTCUT = window.__IB_REG__("IB_TEXT_SHORTCUT", {"zh-CN":{"officialTitle":"官方键位（可改键）","officialDesc":"B 站原生不给改键；这里给每个官方动作一个「自定义别名键」，按别名键时脚本模拟官方原键交给播放器。原键默认仍有效。","officialDefault":"官方默认","officialAlias":"自定义键","officialSet":"点右侧录键","conflictFree":"当前无冲突","conflictWith":"与","conflictClash":"冲突","conflictSame":"同功能接管","conflictAvoid":"一键避让冲突键","conflictAvoidDone":"已避让","conflictAvoidNone":"没有需要避让的键","conflictReject":"该键已被占用：","remapOn":"启用官方键位重映射","remapOnDesc":"关掉后所有官方别名键失效，完全回到 B 站原生键位","takeOver":"接管官方原键（实验）","takeOverDesc":"开启后官方原键被吞掉，只认你设的别名键；B 站升级可能导致失效，可随时关","groupPlay":"播放与进度","groupRate":"倍速","groupDm":"弹幕","groupSocial":"互动（点赞 / 投币 / 收藏）","groupView":"视图","aliasNone":"未设置","aliasClear":"清除别名","scriptKeys":"Ibili 键位（可改键）","scriptDesc":"下面这些是脚本自己的命令；与官方键撞车时脚本会抢走该键，官方动作就失效。可用「一键避让」自动挪开。","remapFail":"官方重映射未生效？关掉本页的总开关即可完全回到原生键位"},"en":{"officialTitle":"Built-in keys (rebindable)","officialDesc":"Bilibili does not offer key rebinding. Each built-in action gets a custom alias key; pressing it makes the script replay the original key to the player. Original keys stay active by default.","officialDefault":"Default","officialAlias":"Alias","officialSet":"Click to bind","conflictFree":"No conflicts","conflictWith":"vs","conflictClash":"clash","conflictSame":"same action, taken over","conflictAvoid":"Auto-avoid clashes","conflictAvoidDone":"Avoided","conflictAvoidNone":"Nothing to avoid","conflictReject":"Key already used by ","remapOn":"Enable built-in key remap","remapOnDesc":"Turn off to disable every alias key and return to stock Bilibili keys","takeOver":"Take over original keys (experimental)","takeOverDesc":"Original built-in keys are swallowed; only your alias works. May break after a Bilibili update.","groupPlay":"Playback & seek","groupRate":"Speed","groupDm":"Danmaku","groupSocial":"Social (like / coin / favorite)","groupView":"View","aliasNone":"Not set","aliasClear":"Clear alias","scriptKeys":"Ibili keys (rebindable)","scriptDesc":"These are the script's own commands. When one collides with a built-in key, the script wins and the built-in action stops working. Use Auto-avoid to move them.","remapFail":"Remap not working? Turn off the master switch to return to stock keys"}}, "dict");  window.IB_SHORTCUT_OFFICIAL = [ {id:"biliPlay",   def:"Space",      zh:"播放 / 暂停",            en:"Play / Pause",              g:"play"}, {id:"biliBack",   def:"ArrowLeft",  zh:"快退 5 秒",              en:"Seek -5s",                  g:"play"}, {id:"biliFwd",    def:"ArrowRight", zh:"快进 5 秒 / 长按倍速",   en:"Seek +5s / hold fast",      g:"play"}, {id:"biliVolUp",  def:"ArrowUp",    zh:"音量 +10%",              en:"Volume +10%",               g:"play"}, {id:"biliVolDn",  def:"ArrowDown",  zh:"音量 -10%",              en:"Volume -10%",               g:"play"}, {id:"biliFull",   def:"f",          zh:"全屏 / 退出全屏",        en:"Fullscreen",                g:"play"}, {id:"biliEsc",    def:"Escape",     zh:"退出全屏",               en:"Exit fullscreen",           g:"play"}, {id:"biliPrev",   def:"[",          zh:"上一 P",                 en:"Previous part",             g:"play"}, {id:"biliNext",   def:"]",          zh:"下一 P",                 en:"Next part",                 g:"play"}, {id:"biliRate1",  def:"Shift+!",    zh:"1 倍速（Shift+1）",      en:"1× (Shift+1)",              g:"rate"}, {id:"biliRate2",  def:"Shift+@",    zh:"2 倍速（Shift+2）",      en:"2× (Shift+2)",              g:"rate"}, {id:"biliDm",     def:"d",          zh:"弹幕开关",               en:"Danmaku on / off",          g:"dm"}, {id:"biliSend",   def:"Enter",      zh:"发弹幕（聚焦输入框）",   en:"Send danmaku (Enter)",      g:"dm"}, {id:"biliMute",   def:"m",          zh:"静音开关",               en:"Mute",                      g:"play"}, {id:"biliLike",   def:"q",          zh:"点赞 / 长按一键三连",    en:"Like / hold triple",        g:"social"}, {id:"biliCoin",   def:"w",          zh:"投币",                   en:"Coin",                      g:"social"}, {id:"biliFav",    def:"e",          zh:"收藏",                   en:"Favorite",                  g:"social"}, {id:"biliTriple", def:"r",          zh:"长按一键三连",           en:"Hold triple",               g:"social"}, {id:"biliFollow", def:"g",          zh:"关注 UP 主",             en:"Follow UP",                 g:"social"}, {id:"biliPip",    def:"i",          zh:"网页全屏 / 画中画（部分版本）", en:"Web fullscreen / PiP (some builds)", g:"view", note:1}, {id:"biliWide",   def:"t",          zh:"宽屏模式（部分版本）",   en:"Widescreen (some builds)",  g:"view", note:1}, {id:"biliP",      def:"p",          zh:"画中画（部分版本）",     en:"PiP (some builds)",         g:"view", note:1} ]; window.IB_SHORTCUT_T = function (k, fb) { try { var d = window.IB_TEXT_SHORTCUT || {}, lg = document.documentElement.getAttribute("data-ib-lang") || "zh-CN"; var s = d[lg] || {}, e = d.en || {}, z = d["zh-CN"] || {}; return s[k] || e[k] || z[k] || fb || k; } catch (err) { return fb || k; } }; window.IB_SHORTCUT_ACT = function (o) { var lg = document.documentElement.getAttribute("data-ib-lang") || "zh-CN"; return (lg === "zh-CN" || lg === "zh-HK" || lg === "zh-TW") ? (o.zh || o.en) : (o.en || o.zh); };  window.IB_B413 = (function () { var rev = {}; try { var N = window.IB_TEXT_NATIVE || {}; Object.keys(N).forEach(function (lg) { var m = N[lg] || {}; Object.keys(m).forEach(function (zh) { var v = m[zh]; if (v) rev[String(v).trim()] = String(zh).trim(); }); }); } catch (e) {} function toZh(x) { var s = String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); return rev[s] || s; }  var ROWS = [ '使用 Bilibili 默认自动播放行为', '合集视频', '分P视频', '收藏列表', '单视频推荐', '稍后再看', '播放列表起点', '自定义播放倍速', '记住倍速', '加速播放', '减速播放', '重置播放速度', '弹幕默认状态', '弹幕开关跳过精简弹幕', '覆盖弹幕字体', '方向键音量调节', '方向键音量调节幅度', '全屏滚轮调节音量', '滚轮音量调节幅度', '启用键盘快捷键', '重置所有扩展快捷键', '界面语言', '恢复默认设置' ]; /* 整组归同一分组标题：命中则连同标题一并收起。 */ var GROUPS = ['自动连播', '播放结束行为', '音量控制', '收藏夹整理', '播放倍速', '键盘快捷键', '鍵盤快捷鍵', '快捷键', '快速鍵']; var R = {}, G = {}; ROWS.forEach(function (s) { R[s] = 1; }); GROUPS.forEach(function (s) { G[s] = 1; }); function hidden(x) { return !!R[toZh(x)]; } function groupHidden(x) { return !!G[toZh(x)]; } function groupTitle(g) { try { var h = g.querySelector('.group-title, .settings-section-heading__content, .group-heading-main, p, h2'); return h ? String(h.textContent || '').trim() : ''; } catch (e) { return ''; } } function hiddenRow(el, txt) { if (hidden(txt)) return true; try { var g = el && el.closest && el.closest('.b-settings-item-group, .settings-item-group, section'); if (g && groupHidden(groupTitle(g))) return true; } catch (e) {} return false; }  function hideIn(root) { if (!root || !root.querySelectorAll) return 0; var n = 0; try { var rows = root.querySelectorAll('.b-settings-item[data-settings-title]'); for (var i = 0; i < rows.length; i++) { var r = rows[i]; if (!hidden(r.getAttribute('data-settings-title'))) continue; r.setAttribute('data-b413-hidden', '1'); try { r.style.setProperty('display', 'none', 'important'); } catch (e) {} n++; } var gs = root.querySelectorAll('.b-settings-item-group, .settings-item-group, section'); for (var j = 0; j < gs.length; j++) { var g = gs[j], rs = g.querySelectorAll('.b-settings-item[data-settings-title]'); var allHidden = rs.length > 0; for (var q = 0; q < rs.length; q++) { if (rs[q].getAttribute('data-b413-hidden') !== '1') { allHidden = false; break; } } if (groupHidden(groupTitle(g)) || allHidden) { g.setAttribute('data-b413-group-hidden', '1'); try { g.style.setProperty('display', 'none', 'important'); } catch (e) {} } } } catch (e) {} return n; }  function clickFirst(sels) { for (var i = 0; i < sels.length; i++) { var el = null; try { el = document.querySelector(sels[i]); } catch (e) {} if (el) { try { el.click(); return true; } catch (e) {} } } return false; } function betaCapture() { return clickFirst(['.ib-video-screenshot-control', '.bpx-player-ctrl-screenshot', '[class*="screenshot"][role="button"]']); } function betaPip() { if (clickFirst(['.bpx-player-ctrl-pip', '.bilib-player-video-btn-pip', '[class*="pip"][role="button"]'])) return true; try { var v = document.querySelector('video'); if (v && v.requestPictureInPicture && !document.pictureInPictureElement) { v.requestPictureInPicture(); return true; } } catch (e) {} return false; } function betaAction(which) { return which === 'capture' ? betaCapture() : betaPip(); }  function hotkey(k, e, sc) { try { if (e && e.repeat) return false; sc = sc || {}; var w = null; if (k && k === sc.capture) w = 'capture'; else if (k && k === sc.bgPip) w = 'pip'; if (!w) return false; if (betaAction(w)) { try { e.preventDefault(); e.stopPropagation(); } catch (_) {} return true; } } catch (_) {} return false; } return { toZh: toZh, hidden: hidden, groupHidden: groupHidden, hiddenRow: hiddenRow, hideIn: hideIn, betaAction: betaAction, hotkey: hotkey, rows: ROWS.length, groups: GROUPS.length }; })();  window.IB_KEY414 = (function () { var LABEL_MAP = { playPause: 'biliPlay', seekBack: 'biliBack', seekFwd: 'biliFwd', volUp: 'biliVolUp', volDn: 'biliVolDn', prevPart: 'biliPrev', nextPart: 'biliNext', rateSet1: 'biliRate1', rateSet2: 'biliRate2', like: 'biliLike', coin: 'biliCoin', fav: 'biliFav', follow: 'biliFollow', tripleHold: 'biliTriple', wideMode: 'biliWide' }; function T(cmd) { var id = LABEL_MAP[cmd]; if (!id) return cmd; var OFF = window.IB_SHORTCUT_OFFICIAL || []; for (var i = 0; i < OFF.length; i++) { if (OFF[i].id === id) { return window.IB_SHORTCUT_ACT ? window.IB_SHORTCUT_ACT(OFF[i]) : (OFF[i].zh || OFF[i].en || cmd); } } return cmd; } function editable(e) { var t = null; try { t = (e.composedPath && e.composedPath()[0]) || e.target; } catch (_) { t = e.target; } if (!t) return false; var tag = String(t.tagName || '').toLowerCase(); return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable === true || (t.getAttribute && t.getAttribute('contenteditable') === 'true'); } function exempt(k, e) { if (!k) return true; if (e && (e.metaKey || e.ctrlKey || e.altKey)) return true; if (k === 'Escape' || k === 'Enter' || /^F([1-9]|1[0-2])$/.test(k)) return true; if (editable(e)) return true; /* 焦点在按钮 / 链接上时空格是「激活控件」，不是播放器快捷键，放行 */ if (k === 'Space') { try { var t = (e.composedPath && e.composedPath()[0]) || e.target; var tg = String(t && t.tagName || '').toLowerCase(); if (tg === 'button' || tg === 'a' || tg === 'summary' || (t && t.getAttribute && t.getAttribute('role') === 'button')) return true; } catch (_) {} } try { if (document.querySelector('.ib-rec')) return true; } catch (_) {} return false; } function allKeys(sc) { var set = Object.create(null), OFF = window.IB_SHORTCUT_OFFICIAL || []; for (var i = 0; i < OFF.length; i++) if (OFF[i].def) set[OFF[i].def] = 1; if (sc) Object.keys(sc).forEach(function (id) { if (sc[id]) set[sc[id]] = 1; }); return set; } function swallow(e, withDefault) { if (withDefault) { try { e.preventDefault(); } catch (_) {} } try { e.stopImmediatePropagation(); } catch (_) {} try { e.stopPropagation(); } catch (_) {} } /* 主分发在 keydown 开头调用。吞掉官方键但【不打断主分发】， 后面的 keyMap[k] → Bus.exec(cmd) 照常执行我们自己的命令。 */ function guard(e, k, sc, takeAll) { if (takeAll === false || exempt(k, e)) return false; if (!allKeys(sc)[k]) return false; swallow(e, true); return true; } /* keyup 对称面：B 站常在 keyup 结算长按（三连 / 3× 恢复），只吞 keydown 会漏一次。 */ function guardUp(e, k, sc, takeAll) { if (takeAll === false || exempt(k, e)) return false; if (!allKeys(sc)[k]) return false; swallow(e, false); return true; } /* 纯函数给契约/冒烟用：某键是否会被吞 */ function wouldSwallow(k, sc, takeAll) { if (takeAll === false || !k || k === 'Escape' || /^F([1-9]|1[0-2])$/.test(k)) return false; return !!allKeys(sc)[k]; } return { T: T, guard: guard, guardUp: guardUp, wouldSwallow: wouldSwallow, allKeys: allKeys, exempt: exempt, labelMap: LABEL_MAP }; })(); window.__IB_DEFAULT_CFG__ = {"schema":40,"enabled":true,"nativeSearchToggle":true,"nativeFallbackFloat":true,"floatSuggest":true,"floatHot":true,"floatHistory":true,"rateEnabled":true,"rememberRate":true,"rate":1,"rateList":(window.__IB_RATE_TABLE__||[]).slice(),"touchRateCap":6,"touchV3Rates":(window.__IB_RATE_TABLE__||[]).filter(function(r){return r>=1&&r<=6}),"longPressCancelRate":true,"officialHoldToNormal":true,"rateCoalesce":true,"rateCoalesceMs":160,"rateNoPitch":false,"rateMuteSwap":false,"hidePlaceholder":true,"holdThresholdMs":340,"touchRate":true,"touchHoldMs":280,"touchLockSec":10,"touchSlidePx":44,"touchSlideLocks":true,"touchBrightVolume":true,"touchLockRate":0,"fillEnabled":true,"fillMode":"contain","autoPlay":true,"autoUnmute":true,"rememberVolume":true,"preferredVolume":1,"dmClipEnabled":true,"dmArea":0.25,"gestureLayer":true,"tapPassthrough":true,"touchV3":true,"touchV3HoldMs":280,"touchV3LockSec":10,"touchV3SlidePx":44,"touchAxisPx":28,"touchAxisRatio":1.35,"touchSlideScale":420,"touchHudSec":3,"touchSeekPass":true,"touchNeutralizeNativeEnd":true,"touchVolumeHold":true,"touchVolumeHoldMs":900,"touchVolumePin":true,"touchKillVolHud":true,"touchOwnVolume":true,"bgPlay":true,"bgAutoPip":true,"bgExitOnReturn":true,"bgMediaSession":true,"bgMetadata":true,"bgPrewarm":true,"bgPipButton":true,"bgNativePlayer":false,"touchBlockNative":true,"touchVolume":1,"touchReleaseEnd":true,"learnMode":false,"barMinimized":false,"barAvoidSearch":true,"focusText":"","focusImage":"","dockFocusShow":true,"dockFocusOrder":-1,"blockedTids":[1,3,4,5,11,23,119,129,155,160,181,211,217,223,234],"blockedUps":[],"zoneLookup":true,"showBlockButtons":true,"shortcuts":{"refresh":",","danmu":"d","dmInput":"u","searchZoom":"s","floatSearch":"Shift+S","triple":"y","capture":"j","playPause":"Space","fullscreen":"f","fillToggle":"Shift+F","fillReset":"Shift+R","mute":"m","rateDown":"-","rateUp":"=","learn":"l","bgPip":"x","seekBack":"ArrowLeft","seekFwd":"ArrowRight","volUp":"ArrowUp","volDn":"ArrowDown","prevPart":"【","nextPart":"】","rateSet1":"Shift+!","rateSet2":"Shift+@","like":"q","coin":"w","fav":"e","follow":"g","tripleHold":"r","wideMode":"t"},"confirmTriple":false,"searchMode":"panel","searchNewTab":false,"searchFallbackTab":false,"captureMaxWidth":1920,"downloadEnabled":true,"uiConsole":true,"uiToast":true,"uiTouchHud":true,"uiNoSelect":true,"searchGuard":true,"floatFocusBlur":true,"keyExclusive":true,"dmPresets":true,"dmPauseOnInput":true,"dmPresetList":null,"dmActive":0,"tripleTapFs":true,"keyVolHudHide":true,"brightSmooth":true,"officialRemap":true,"officialTakeOver":true,"officialKeys":{},"keyTakeAll":true,"legacyRemap":false,"volStep":6,"seekStep":5}; window.__IB_DEFAULT_HOST__ = {"ambilightEnabled":false,"ambilightPreset":"cinema","ambilightDiffusion":"gaussian","ambilightDiffusionQuality":"medium","ambilightDiffusionDecay":60,"ambilightDiffusionIterations":12,"ambilightDiffusionFeather":2,"ambilightStrength":80,"ambilightSpread":100,"ambilightSmoothing":65,"ambilightBlur":72,"ambilightSaturation":130,"ambilightFps":24,"playerPictureAdjustmentEnabled":true,"playerAudioDelayEnabled":true,"showLocalLoudnessControl":true,"localLoudnessEnabled":false,"localLoudnessTarget":-18,"localLoudnessStrength":75,"touchScreenOptimization":true,"showHomeButtonInTouchMode":true,"openTopBarItemsInIb":true,"enableGridLayoutSwitcher":true,"enableHorizontalScrolling":false,"showIPLocation":true,"showSex":true,"showCommentHostTag":true,"enableCommentReplyTreeDisplay":true,"commentReplyTreeMode":"lineKeepMain","commentReplyPaginationMode":"loadMore","enableCommentReplyTreeContainer":false,"commentReplyTreeContainerHeight":480,"adjustCommentImageHeight":true,"hideCommentImageScrollbar":false,"imageViewerCloseAtBottom":false,"enableCommentAiFilter":false,"commentAiFilterAutoScan":true,"commentAiFilterDisplayMode":"collapse","commentAiFilterIncludeReplies":true,"commentAiFilterDimensions":["spam","lowEffort","toxic","spoilerOrBait","aiSlop"],"commentAiFilterCustomPrompt":"","commentAiFilterBatchSize":3,"enlargeFavoriteDialog":false,"enableSidebarCoverBlur":true,"externalWatchLaterButton":true,"favoriteOrganizerFolders":[],"favoriteOrganizerSyncAfterTriple":false,"gridColumns":{"base":1,"sm":2,"md":3,"lg":4,"xl":5,"xxl":6},"autoSwitchListLayout":true,"autoSwitchListLayoutBreakpoint":640,"videoCardCoverRatioOneColumn":40,"videoCardCoverRatioTwoColumns":50,"language":"cmn-CN","customizeFont":"recommend","fontFamily":"CJKEmDash, Numbers, Onest, ShangguSansSCVF, -apple-system, BlinkMacSystemFont, InterVariable, Inter, \"Segoe UI\", Cantarell, \"Noto Sans\", \"Roboto Flex\", Roboto, sans-serif, ui-sans-serif, system-ui, \"Apple Color Emoji\", \"Twemoji Mozilla\", \"Noto Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", emoji","overrideDanmakuFont":true,"removeTheIndentFromChinesePunctuation":false,"enableCjkLatinAutospace":true,"enableFrostedGlass":true,"frostedGlassBlurIntensity":8,"enableLiquidSegmentIndicator":false,"enableShadow":true,"videoCardLinkOpenMode":"newTab","topBarLinkOpenMode":"currentTabIfNotHomepage","searchBarLinkOpenMode":"currentTabIfNotHomepage","closeDrawerWithoutPressingEscAgain":false,"showDrawerEscHint":true,"blockAds":true,"blockTopSearchPageAds":false,"cleanUrlArgument":true,"enableCleanShareLink":false,"cleanShareLinkIncludeTitle":false,"cleanShareLinkRemoveTrackingParams":true,"enableVideoPreview":true,"enableVideoCtrlBarOnVideoCard":false,"enableVideoPreviewSwipeSeek":false,"resumeFromVideoPreview":false,"hoverVideoCardDelayed":true,"onlyCoverVideoPreview":false,"showVideoCardAuthorAvatar":true,"showVideoCardAuthorName":true,"showVideoCardCategory":true,"showVideoCardVideoTag":true,"showVideoCardRecommendTag":true,"showVideoCardPublishTime":true,"showVideoCardViewCount":true,"showVideoCardDanmakuCount":true,"showVideoCardLikeCount":true,"showVideoCardDuration":true,"showVideoCardWatchLater":true,"showVideoCardMoreButton":true,"showVideoWatchedBadge":false,"videoCardContextMenuConfig":[{"key":"notInterested","visible":true},{"key":"notInterestedUploader","visible":true},{"key":"openInNewTab","visible":true},{"key":"openInBackground","visible":true},{"key":"openInNewWindow","visible":true},{"key":"openInCurrentTab","visible":true},{"key":"openInDrawer","visible":true},{"key":"openInDialog","visible":true},{"key":"favorite","visible":true},{"key":"copyVideoLink","visible":true},{"key":"copyCleanVideoLink","visible":true},{"key":"copyBVNumber","visible":true},{"key":"copyAVNumber","visible":true},{"key":"viewOriginalCover","visible":true},{"key":"followUser","visible":true},{"key":"blockUser","visible":true},{"key":"customizeMenu","visible":true}],"otherPageTopBarConfig":"alwaysShow","showLayoutEditButton":true,"videoPageTopBarConfig":"showOnScroll","topBarStyle":"default","showTopBarThemeColorGradient":true,"showIbOrBiliPageSwitcher":false,"showIbOrBiliPageSwitcherOnMorePages":false,"topBarLogoStyle":"icon","topBarComponentsConfig":[{"key":"moments","visible":true,"badgeType":"number"},{"key":"favorites","visible":true,"badgeType":"none"},{"key":"history","visible":true,"badgeType":"none"},{"key":"watchLater","visible":true,"badgeType":"number"},{"key":"creatorCenter","visible":true,"badgeType":"none"},{"key":"upload","visible":true,"badgeType":"none"},{"key":"notifications","visible":true,"badgeType":"number"},{"key":"pinnedChannels","visible":true,"badgeType":"none"},{"key":"avatar","visible":true,"badgeType":"none"},{"key":"topBarSwitcher","visible":false,"badgeType":"none"}],"topBarPinnedChannels":[],"openNotificationsPageAsDrawer":true,"showReplyNotificationReminder":true,"showAtNotificationReminder":true,"showLikeNotificationReminder":false,"showSystemNotificationReminder":true,"showFollowedPrivateMessageUnreadCount":true,"showUnfollowedPrivateMessageUnreadCount":false,"showTopBarUserPanelLv6LastLoginLocation":true,"showBCoinReceiveReminder":true,"autoReceiveBCoinCoupon":false,"autoReceiveVipExp":true,"filterArticlesInMoments":true,"originalMomentsShowUserCard":true,"originalMomentsShowLiveList":true,"originalMomentsShowCommunityCenter":true,"originalMomentsShowHotSearch":true,"originalMomentsShowUpList":true,"originalMomentsUseIbFilters":false,"originalMomentsShowFoldCommentsButton":true,"originalMomentsClickBlankToFoldComments":false,"momentsSidebarShowUserCard":true,"momentsSidebarShowPublish":true,"momentsSidebarShowLive":true,"momentsSidebarShowHotSearch":true,"momentsShowUpList":true,"momentsTabsPosition":"left","momentsStartFromLastSeen":true,"momentsEnableLivePreview":true,"momentsEnableVideoPreview":true,"momentsEnableVideoControls":false,"momentsEnableVideoPreviewSwipeSeek":false,"momentsVideoPreviewDelayed":false,"momentsOnlyCoverVideoPreview":true,"momentsGridColumns":"2","momentsShowFilterEntry":true,"momentsFilterUpRecommendation":false,"momentsHideChargeExclusive":false,"momentsHideVideoReservation":false,"momentsHideLiveReservation":false,"momentsHideLiveDynamics":false,"momentsHideVideoDynamics":false,"momentsHideDrawDynamics":false,"momentsHideUgcSeasonDynamics":false,"momentsHideForwardDynamics":false,"momentsHidePgcDynamics":false,"momentsHideArticleDynamics":false,"momentsEnableKeywordFilter":false,"momentsBlockedKeywords":"","momentsCardOpenMode":"dialog","momentsVideoCardOpenMode":"inherit","alwaysUseDock":true,"autoHideDock":false,"halfHideDock":false,"dockPosition":"right","dockItemsConfig":[{"page":"Home","visible":true,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"Search","visible":true,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"Favorites","visible":true,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"Anime","visible":false,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"History","visible":true,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"WatchLater","visible":true,"openInNewTab":false,"useOriginalBiliPage":false},{"page":"Moments","visible":true,"openInNewTab":false,"useOriginalBiliPage":true}],"enableDockGlowingEffect":true,"enableDockIconAnimation":true,"enableLightDarkModeSwitcherOnDock":true,"enableBackToTopButtonOnDock":true,"enableRefreshButtonOnDock":true,"backToTopAndRefreshButtonsAreSeparated":true,"alwaysShowDockActionsWhenAutoHide":false,"enableUndoRefreshButton":true,"enableNativeHomeFeedHistory":true,"sidebarPosition":"right","autoHideSidebar":false,"theme":"dark","themeScheduleStart":"06:00","themeScheduleEnd":"18:00","videoPageDarkMode":false,"videoPageGlassStyle":false,"videoPageGlassStyleOverlay":true,"roundedVideoPlayer":false,"themeColor":"#22c55e","darkModeBaseColor":"#2a2d32","useLinearGradientThemeColorBackground":false,"enableBackground":true,"individuallySetDarkModeWallpaper":false,"wallpaperMode":"buildIn","wallpaper":IB_MEDIA["/scenes/full/clouds.jpg"],"darkModeWallpaperMode":"buildIn","darkModeWallpaper":"","enableWallpaperMasking":true,"wallpaperMaskOpacity":60,"wallpaperBlurIntensity":0,"wallpaperCacheTime":0,"searchPageDarkenOnSearchFocus":true,"searchPageBlurredOnSearchFocus":true,"searchPageLogoColor":"themeColor","searchPageLogoGlow":true,"searchPageShowLogo":true,"searchPageSearchBarFocusCharacter":IB_MEDIA["/characters/iris/surprise.png"],"individuallySetSearchPageWallpaper":true,"searchPageIndividuallySetDarkModeWallpaper":false,"searchPageWallpaperMode":"buildIn","searchPageWallpaper":IB_MEDIA["/scenes/full/moonlight.jpg"],"searchPageDarkModeWallpaperMode":"buildIn","searchPageDarkModeWallpaper":"","searchPageEnableWallpaperMasking":false,"searchPageWallpaperMaskOpacity":0,"searchPageWallpaperBlurIntensity":0,"searchPageWallpaperCacheTime":0,"showHotSearchInTopBar":true,"showSearchRecommendation":false,"enableSearchHistory":true,"usePluginSearchResultsPage":true,"depersonalizeSearchResults":false,"showSearchIdentitySwitcher":false,"searchResultsPaginationMode":"scroll","recommendationMode":"web","appRecommendationColumn":"single","showRecommendationModeSwitcher":false,"recommendationModeSwitcherOptions":[{"mode":"web","visible":true},{"mode":"webNoCookie","visible":true},{"mode":"appSingle","visible":true},{"mode":"appDouble","visible":true}],"showImmersiveModeEntry":true,"immersiveWheelSwitch":true,"immersiveKeyboardSwitch":true,"immersiveAutoPlay":true,"immersiveAutoNext":true,"immersivePreloadNext":false,"autoSwitchRecommendationMode":true,"showRecommendationFilterEntry":true,"showRecommendationFilterRiskWarning":true,"disableFilterForFollowedUser":false,"filterOutVerticalVideos":false,"enableFilterByViewCount":false,"filterByViewCount":10000,"enableFilterByLikeCount":false,"filterByLikeCount":1000,"enableFilterByDuration":false,"filterByDuration":3600,"enableFilterByTitle":false,"filterByTitle":[],"enableFilterByUser":false,"filterByUser":[],"enableFilterByPublishTime":false,"filterByPublishTime":30,"followingTabShowLivestreamingVideos":false,"followingFilterChargingVideos":false,"followingFilterDynamicVideos":false,"useFollowingNewLayout":false,"followingUploaderSort":"updated","collectedSeasonPlayAllMode":"beginning","homePageTabVisibilityList":[{"page":"ForYou","visible":true},{"page":"Following","visible":true},{"page":"SubscribedSeries","visible":true},{"page":"Trending","visible":true},{"page":"Weekly","visible":true},{"page":"Precious","visible":false},{"page":"Ranking","visible":true},{"page":"Live","visible":true}],"homeTabsPosition":"left","fixedHomeTabsOnHomePage":false,"enableVersionReminder":true,"lastAcknowledgedVersion":"4.1.4","videoCardTitleFontSize":"base","videoCardAuthorFontSize":"sm","videoCardMetaFontSize":"xs","videoCardLayout":"modern","useSearchPageModeOnHomePage":true,"searchPageModeWallpaperFixed":false,"preserveForYouState":false,"rememberNoCookieRecommendationState":true,"adaptToOtherPageStyles":true,"enableTopBarModule":true,"enableTopBar":true,"enableDock":true,"enableSideBar":true,"enableCommentEnhancements":true,"enablePlayerEnhancements":true,"pluginModulesMigrated":true,"useOriginalBilibiliTopBar":false,"useOriginalBilibiliHomepage":false,"preventMobileRedirect":false,"enableFirefoxScrollbarRepaint":false,"defaultVideoPlayerMode":"default","ibWidescreenSidebarPosition":"right","ibWidescreenSidebarPriority":"video","ibWidescreenCenterVerticalVideo":false,"enableIbWidescreenSidebarResize":false,"defaultDanmakuState":"remember","defaultCaptionState":"system","skipConciseDanmaku":true,"lastDanmakuState":true,"lastCaptionState":false,"enableVideoPlayerModeOverrides":false,"videoPlayerModeOverrides":{"multipart":"inherit","collection":"inherit","bangumi":"inherit","watchLater":"inherit","playlist":"inherit","momentsDialog":"inherit"},"autoExitFullscreenOnEnd":false,"showVerticalVideoZoomButton":true,"showIbWidescreenButton":true,"showVideoScreenshotButton":true,"showVideoPipButton":true,"useBilibiliDefaultAutoPlay":true,"autoRemoveWatchLaterOnEnd":false,"autoPlayMultipart":"autoPlay","autoPlayCollection":"autoPlay","autoPlayRecommend":"autoPlay","autoPlayWatchLater":"autoPlay","autoPlayPlaylist":"autoPlay","keyboard":true,"videoPlayerScroll":true,"videoPlayerScrollMode":"sendingBar","shortcuts":{"danmuStatus":{"key":"Shift+D","enabled":true},"webFullscreen":{"key":"Shift+W","enabled":true},"widescreen":{"key":"T","enabled":true},"ibWidescreen":{"key":"Shift+T","enabled":true},"shortStepBackward":{"key":"J","enabled":false},"longStepBackward":{"key":"Shift+J","enabled":true},"playPause":{"key":"K","enabled":true},"shortStepForward":{"key":"L","enabled":true},"longStepForward":{"key":"Shift+L","enabled":true},"pip":{"key":"P","enabled":true},"turnOffLight":{"key":"I","enabled":true},"caption":{"key":"C","enabled":true},"videoScreenshot":{"key":"Shift+S","enabled":false},"increasePlaybackRate":{"key":"+","enabled":true},"decreasePlaybackRate":{"key":"-","enabled":false},"resetPlaybackRate":{"key":"0","enabled":true},"previousFrame":{"key":",","enabled":true},"nextFrame":{"key":".","enabled":true},"replay":{"key":"Shift+Backspace","enabled":true},"increaseVideoSize":{"key":"","enabled":false},"decreaseVideoSize":{"key":"","enabled":false},"resetVideoSize":{"key":"","enabled":false},"videoTitle":{"key":"B","enabled":false},"videoTime":{"key":"G","enabled":false},"clockTime":{"key":"H","enabled":true},"homeRefresh":{"key":"R","enabled":false},"toggleFollow":{"key":"Shift+F","enabled":false}},"rememberPlaybackRate":false,"savedPlaybackRate":1,"customFullscreenWheelVolume":false,"fullscreenWheelVolumeStep":3,"customKeyboardVolume":true,"keyboardVolumeStep":6,"rememberVideoQuality":false,"savedVideoQuality":null,"rememberVideoAspectRatio":false,"savedVideoAspectRatio":null,"enableRandomPlay":false,"defaultCustomPlayOrder":"random","enableCustomPlayOrderOverrides":false,"customPlayOrderOverrides":{"multipart":"inherit","collection":"inherit","watchLater":"inherit","playlist":"inherit"},"randomPlayMode":"manual","minVideosForRandom":5}; /* IP 属地显示 */ (function () {   'use strict';   var W = window, D = document;   var KEY = 'ibili.ipReveal.v1';   var MARK = 'data-ib-ip';   var LANGS = ['zh-CN', 'zh-HK', 'zh-TW', 'en', 'ja', 'ko', 'es', 'th', 'vi', 'id', 'ru'];       var I18N = {     'zh-CN': { title: '显示 IP 属地', desc: '在评论区与专栏显示 B 站已公开的 IP 属地（默认开启）',       format: '显示格式', raw: '原样（B 站原文）', region: '仅地区（去前缀）', country: '国家/地区 + 属地',       prefix: 'IP属地：', cn: '中国', prov: '省级', countryOnly: '仅国家/地区', unknown: '属地未知',       note: '境内精确到省，境外精确到国家/地区；B 站不下发原始 IP 或城市，无法精确到地级市。',       ia: 'IP 属地' },     'zh-HK': { title: '顯示 IP 屬地', desc: '在留言區與專欄顯示 B 站已公開的 IP 屬地（預設開啟）',       format: '顯示格式', raw: '原樣（B 站原文）', region: '只顯示地區', country: '國家／地區 + 屬地',       prefix: 'IP屬地：', cn: '中國', prov: '省級', countryOnly: '只到國家／地區', unknown: '屬地未知',       note: '境內精確到省，境外精確到國家／地區；B 站不提供原始 IP 或城市，無法精確到地級市。',       ia: 'IP 屬地' },     'zh-TW': { title: '顯示 IP 屬地', desc: '在留言區與專欄顯示 B 站已公開的 IP 屬地（預設開啟）',       format: '顯示格式', raw: '原樣（B 站原文）', region: '只顯示地區', country: '國家／地區 + 屬地',       prefix: 'IP屬地：', cn: '中國', prov: '省級', countryOnly: '只到國家／地區', unknown: '屬地未知',       note: '境內精確到省，境外精確到國家／地區；B 站不提供原始 IP 或城市，無法精確到地級市。',       ia: 'IP 屬地' },     'en': { title: 'Show IP location', desc: 'Show Bilibili\'s public IP location in comments and articles (on by default)',       format: 'Display format', raw: 'Original (Bilibili text)', region: 'Region only', country: 'Country/Region + area',       prefix: 'IP: ', cn: 'China', prov: 'province-level', countryOnly: 'country/region only', unknown: 'Unknown',       note: 'Domestic = province, overseas = country/region. Bilibili never sends the raw IP or city, so prefecture-level detail is impossible.',       ia: 'IP location' },     'ja': { title: 'IP 属地を表示', desc: 'コメントと記事に B 站が公開している IP 属地を表示します（既定でオン）',       format: '表示形式', raw: 'そのまま（B 站の表記）', region: '地域名のみ', country: '国・地域 + 属地',       prefix: 'IP属地：', cn: '中国', prov: '省レベル', countryOnly: '国・地域のみ', unknown: '属地不明',       note: '国内は省、海外は国・地域までです。B 站は生 IP や都市を配信しないため、地級市までは表示できません。',       ia: 'IP 属地' },     'ko': { title: 'IP 지역 표시', desc: '댓글과 칼럼에 Bilibili가 공개한 IP 지역을 표시합니다 (기본 켜짐)',       format: '표시 형식', raw: '원문 (Bilibili 표기)', region: '지역명만', country: '국가/지역 + 지역',       prefix: 'IP 지역: ', cn: '중국', prov: '성(省) 단위', countryOnly: '국가/지역만', unknown: '지역 불명',       note: '국내는 성(省), 해외는 국가/지역까지입니다. Bilibili는 원본 IP나 도시를 보내지 않으므로 시(市) 단위 표시는 불가능합니다.',       ia: 'IP 지역' },     'es': { title: 'Mostrar ubicación IP', desc: 'Muestra la ubicación IP pública de Bilibili en comentarios y artículos (activado por defecto)',       format: 'Formato', raw: 'Original (texto de Bilibili)', region: 'Solo región', country: 'País/región + zona',       prefix: 'IP: ', cn: 'China', prov: 'nivel provincial', countryOnly: 'solo país/región', unknown: 'Desconocida',       note: 'Dentro de China se muestra la provincia; fuera, el país/región. Bilibili no envía la IP ni la ciudad, así que no es posible llegar al nivel de prefectura.',       ia: 'Ubicación IP' },     'th': { title: 'แสดงที่อยู่ IP', desc: 'แสดงที่อยู่ IP ที่ Bilibili เปิดเผยในคอมเมนต์และบทความ (เปิดตามค่าเริ่มต้น)',       format: 'รูปแบบการแสดง', raw: 'ตามต้นฉบับ (ข้อความ Bilibili)', region: 'เฉพาะภูมิภาค', country: 'ประเทศ/ภูมิภาค + พื้นที่',       prefix: 'IP: ', cn: 'จีน', prov: 'ระดับมณฑล', countryOnly: 'เฉพาะประเทศ/ภูมิภาค', unknown: 'ไม่ทราบ',       note: 'ในประเทศแสดงถึงมณฑล ต่างประเทศแสดงถึงประเทศ/ภูมิภาค Bilibili ไม่ส่ง IP ดิบหรือเมือง จึงไม่สามารถแสดงระดับจังหวัดย่อยได้',       ia: 'ที่อยู่ IP' },     'vi': { title: 'Hiện vị trí IP', desc: 'Hiện vị trí IP công khai của Bilibili trong bình luận và bài viết (mặc định bật)',       format: 'Định dạng', raw: 'Nguyên bản (Bilibili)', region: 'Chỉ khu vực', country: 'Quốc gia/khu vực + vùng',       prefix: 'IP: ', cn: 'Trung Quốc', prov: 'cấp tỉnh', countryOnly: 'chỉ quốc gia/khu vực', unknown: 'Không rõ',       note: 'Trong nước hiển thị đến tỉnh, nước ngoài đến quốc gia/khu vực. Bilibili không gửi IP gốc hay thành phố nên không thể xuống cấp thành phố trực thuộc.',       ia: 'Vị trí IP' },     'id': { title: 'Tampilkan lokasi IP', desc: 'Tampilkan lokasi IP publik Bilibili di komentar dan artikel (aktif secara default)',       format: 'Format tampilan', raw: 'Asli (teks Bilibili)', region: 'Hanya wilayah', country: 'Negara/wilayah + daerah',       prefix: 'IP: ', cn: 'Tiongkok', prov: 'tingkat provinsi', countryOnly: 'hanya negara/wilayah', unknown: 'Tidak diketahui',       note: 'Domestik sampai provinsi, luar negeri sampai negara/wilayah. Bilibili tidak mengirim IP mentah atau kota, jadi tingkat kabupaten/kota tidak mungkin.',       ia: 'Lokasi IP' },     'ru': { title: 'Показывать регион IP', desc: 'Показывать открытый регион IP Bilibili в комментариях и статьях (включено по умолчанию)',       format: 'Формат', raw: 'Как у Bilibili', region: 'Только регион', country: 'Страна/регион + область',       prefix: 'IP: ', cn: 'Китай', prov: 'уровень провинции', countryOnly: 'только страна/регион', unknown: 'Неизвестно',       note: 'Внутри страны — до провинции, за рубежом — до страны/региона. Bilibili не передаёт исходный IP или город, поэтому уровень городского округа недоступен.',       ia: 'Регион IP' }   };    /* 中国 34 个省级行政区：只用来判断「这是国内省份」，不推城市 */   var PROV = ['北京', '天津', '河北', '山西', '内蒙古', '辽宁', '吉林', '黑龙江', '上海', '江苏',     '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南', '广东', '广西',     '海南', '重庆', '四川', '贵州', '云南', '西藏', '陕西', '甘肃', '青海', '宁夏',     '新疆', '香港', '澳门', '台湾'];    var state = { enabled: true, format: 'raw' };   try {     var saved = JSON.parse(W.localStorage.getItem(KEY) || 'null');     if (saved && typeof saved.enabled === 'boolean') state.enabled = saved.enabled;     if (saved && ['raw', 'region', 'country'].indexOf(saved.format) >= 0) state.format = saved.format;   } catch (e) {}    var curLang = 'zh-CN';   function T(k, fb) {     var d = I18N[curLang] || I18N['en'] || I18N['zh-CN'];     return d[k] != null ? d[k] : (I18N['en'][k] != null ? I18N['en'][k] : (fb != null ? fb : k));   }    /* 把 B 站下发的「IP属地：广东」按当前语言与格式重写。      只做显示层格式化：绝不补地级市，境外明确标「仅国家/地区」。 */   function strip(raw) {     return String(raw == null ? '' : raw).replace(/^\s*IP\s*属地\s*[：:\s]*/u, '').trim();   }   function formatLocation(raw, lg, fmt) {     var region = strip(raw);     if (!region) return '';     var old = curLang; if (lg && I18N[lg]) curLang = lg;     var f = fmt || state.format, out;     if (f === 'region') out = region;     else if (f === 'country') {       var domestic = PROV.some(function (p) { return region.indexOf(p) === 0; });       out = domestic ? (T('cn') + ' · ' + region + ' (' + T('prov') + ')')                      : (region + ' (' + T('countryOnly') + ')');     } else out = T('prefix') + region;     curLang = old;     return out;   }    function hostRef() {     try { var r = W.__IB_SETTINGS__; return r && r.value ? r.value : null; } catch (e) { return null; }   }      function syncHost() {     try {       var r = hostRef(); if (!r) return;       r.showIPLocation = state.enabled;       if (typeof W.__IB_PERSIST__ === 'function') {         var o = {}; o.showIPLocation = state.enabled;         W.__IB_PERSIST__(o);       }       try { W.dispatchEvent(new CustomEvent('ib-ip-change', { detail: { enabled: state.enabled, format: state.format } })); } catch (e) {}     } catch (e) {}   }   function save(patch) {     if (!patch || typeof patch !== 'object') return state;     if (typeof patch.enabled === 'boolean') state.enabled = patch.enabled;     if (['raw', 'region', 'country'].indexOf(patch.format) >= 0) state.format = patch.format;     if (patch.lang && I18N[patch.lang]) curLang = patch.lang;     try { W.localStorage.setItem(KEY, JSON.stringify({ enabled: state.enabled, format: state.format })); } catch (e) {}     syncHost();     if (!state.enabled) clearInjected();     else reformatAll();     return { enabled: state.enabled, format: state.format };   }    function clearInjected() {     try {       var list = D.querySelectorAll('[' + MARK + ']');       for (var i = 0; i < list.length; i++) { var el = list[i]; if (el && el.parentNode) el.parentNode.removeChild(el); }     } catch (e) {}   }   function reformatAll() {     try {       var list = D.querySelectorAll('[' + MARK + ']');       for (var i = 0; i < list.length; i++) {         var el = list[i], raw = el.getAttribute('data-raw');         if (raw != null) el.textContent = formatLocation(raw, curLang, state.format);       }     } catch (e) {}   }    /* 统一的插入器：带去重标记，绝不重复插 */   function inject(anchor, raw, cls, where) {     if (!state.enabled || !anchor || !raw) return null;     try {       var parent = anchor.parentNode || anchor;       if (parent && parent.querySelector && parent.querySelector('[' + MARK + ']')) return null;       var el = D.createElement('span');       el.setAttribute(MARK, '1');       el.setAttribute('data-raw', String(raw));       if (cls) el.className = cls;       el.textContent = formatLocation(raw, curLang, state.format);       if (where === 'before') anchor.insertAdjacentElement('beforebegin', el);       else anchor.insertAdjacentElement('afterend', el);       return el;     } catch (e) { return null; }   }       function articleLocation(url) {     var m = String(url).match(/\/read\/cv(\d+)/) || String(url).match(/\/opus\/(\d+)/);     var cv = m && m[1];     if (!cv) return;     try {       fetch('https://api.bilibili.com/x/article/viewinfo?id=' + encodeURIComponent(cv),             { credentials: 'include' })         .then(function (r) { return r.json(); })         .then(function (j) {           var loc = j && j.data && j.data.location;           if (!loc) return;           placeArticle(loc);         }).catch(function () {});     } catch (e) {}   }   function placeArticle(loc) {     var tries = 0;     (function tick() {       if (!state.enabled) return;       var a = D.querySelector('.article-detail .publish-text');       var b = D.querySelector('.opus-module-author__pub');       if (a) inject(a, loc, 'ib-ip-article');       else if (b) inject(b, loc, 'ib-ip-article', 'before');       if (!a && !b && tries++ < 40) setTimeout(tick, 250);     })();   }       function locationOf(node) {     try {       var v = node && node.__vue__;       var p = v && v.vnode && v.vnode.props;       var item = p && (p.reply || p.subReply);       return item && item.reply_control && item.reply_control.location;     } catch (e) { return null; }   }   function processReply(node) {     if (!state.enabled) return;     var cn = String(node.className || '');     if (['reply-item', 'sub-reply-item'].indexOf(cn) < 0) return;     var raw = locationOf(node);     if (!raw) return;     var info = node.querySelector(cn.indexOf('sub') === 0 ? '.sub-reply-info' : '.reply-info');     var anchor = info && info.children && info.children[0];     if (anchor) inject(anchor, raw, 'ib-ip-reply', 'before');   }   function observeReplies() {     var tries = 0;     (function tick() {       var root = D.querySelector('.reply-list');       if (!root) { if (tries++ < 40) setTimeout(tick, 250); return; }       try {         var seed = root.querySelectorAll('.reply-item, .sub-reply-item');         for (var i = 0; i < seed.length; i++) processReply(seed[i]);       } catch (e) {}       try {         new MutationObserver(function (recs) {           if (!state.enabled) return;           for (var i = 0; i < recs.length; i++) {             var n = recs[i].addedNodes;             for (var j = 0; j < n.length; j++) {               if (n[j].nodeType !== 1) continue;               processReply(n[j]);               try {                 var sub = n[j].querySelectorAll && n[j].querySelectorAll('.sub-reply-item');                 for (var k = 0; k < sub.length; k++) processReply(sub[k]);               } catch (e2) {}             }           }         }).observe(root, { childList: true, subtree: true });       } catch (e) {}     })();   }       function hookBBComment(variation) {     var Proto = W.bbComment && W.bbComment.prototype;     function patch(P) {       if (!P) return;       ['_createListCon', '_createSubReplyItem'].forEach(function (name) {         var orig = P[name];         if (typeof orig !== 'function' || orig.__ibiliIp) return;         var wrapped = function () {           var res = Reflect.apply(orig, this, arguments);           try {             var item = arguments[0], raw = item && item.reply_control && item.reply_control.location;             if (!state.enabled || !raw || typeof res !== 'string') return res;             var txt = formatLocation(raw, curLang, state.format);             var re = variation ? /<span class="time">(.*?)<\/span>/ : /<span class="reply-time">(.*?)<\/span>/;             if (!re.test(res)) return res;             return variation ? res.replace(re, '<span class="time">$1&nbsp;&nbsp;' + txt + '</span>')                              : res.replace(re, '<span class="reply-time">$1</span><span class="reply-location">' + txt + '</span>');           } catch (e) { return res; }         };         wrapped.__ibiliIp = true;         P[name] = wrapped;       });     }     if (Proto) { patch(Proto); return; }     var val;     try {       Object.defineProperty(W, 'bbComment', {         configurable: true,         get: function () { return val; },         set: function (v) { val = v; patch(v && v.prototype); }       });     } catch (e) {}   }    /* 路由：只处理首页未覆盖的页面；评论区沿用站点自定义元素。 */   function route() {     var u = location.href;     if (/\/read\/cv\d+/.test(u) || /\/opus\/\d+/.test(u)) articleLocation(u);     if (/blackboard\//.test(u) || /blackroom\/ban\//.test(u)) hookBBComment(/blackroom\/ban\//.test(u));     if (/\.bilibili\.com\/(video|list|bangumi|cheese|read|opus|festival)\//.test(u) ||         /t\.bilibili\.com\//.test(u) || /manga\.bilibili\.com\//.test(u)) observeReplies();   }    var API = {     version: '4.4.0.0',     langs: LANGS.slice(),     get: function () { return { enabled: state.enabled, format: state.format, lang: curLang }; },     set: save,     setLang: function (l) { if (I18N[l]) { curLang = l; reformatAll(); } return curLang; },     t: T,     i18n: I18N,     format: formatLocation,     diag: function () {       return { enabled: state.enabled, format: state.format, lang: curLang,                injected: D.querySelectorAll('[' + MARK + ']').length,                hostShowIPLocation: (hostRef() || {}).showIPLocation,                litHandledByBundle: true, proxyHooked: false };     }   };   W.__IB_IP__ = API;   W.IB_IP_T = function (k, fb) { return T(k, fb); };    try {     if (W.document.readyState === 'loading') W.document.addEventListener('DOMContentLoaded', boot, { once: true });     else boot();   } catch (e) { try { boot(); } catch (e2) {} }   function boot() {     syncHost();     route();     try { W.addEventListener('ib-ip-change', reformatAll); } catch (e) {}     /*SPA 路由改为事件驱动，去掉 1200ms 常驻轮询（W02） */
    try {
      var ibRouteTick = function () { try { route(); } catch (e) {} };
      W.addEventListener("popstate", ibRouteTick, true);
      W.addEventListener("hashchange", ibRouteTick, true);
      var _ibPS = history.pushState, _ibRS = history.replaceState;
      if (_ibPS) history.pushState = function () { var r = _ibPS.apply(history, arguments); ibRouteTick(); return r; };
      if (_ibRS) history.replaceState = function () { var r = _ibRS.apply(history, arguments); ibRouteTick(); return r; };
    } catch (e) {}   } })();   /* IB_RATE_FIX_BEGIN · 工具栏倍速纳入探针（document capture，零网络零权限） */ (function(){ var W=window; W.__IB_NATIVE_RATE__={rate:null,at:0}; function pick(e){ var path=(typeof e.composedPath==='function'&&e.composedPath())||[e.target]; for(var i=0;i<path.length&&i<10;i++){ var n=path[i]; if(!n||typeof n.textContent!=='string')continue; var m=n.textContent.trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*[xX×]\s*$/); if(m){ var r=parseFloat(m[1]); if(isFinite(r)&&r>0&&r<=32)return r; } } return null; } document.addEventListener('click',function(e){ var r=pick(e); if(r!=null) W.__IB_NATIVE_RATE__={rate:r,at:Date.now()}; },true); })();; /* IB_RATE_UNIFY_BEGIN · 倍速单一真值源：交互窗口内的外部倍速一律采纳，不再互相写回 */ (function(){ var W=window; W.__IB_RATE_HUB__={inputAt:0,src:''}; function mark(src){ W.__IB_RATE_HUB__.inputAt=Date.now(); W.__IB_RATE_HUB__.src=src||''; } ['pointerdown','mousedown','touchstart','keydown'].forEach(function(t){ try{ document.addEventListener(t,function(){ mark(t); },true); }catch(e){} }); try{ W.addEventListener('ib-rate-adopt',function(ev){ var d=ev&&ev.detail; if(d&&isFinite(d.rate)&&d.rate>0){ W.__IB_NATIVE_RATE__={rate:d.rate,at:Date.now()}; mark('adopt'); } },true); }catch(e){} })();  /* IB_IP_EXTRA_BEGIN · 4.1.10.0 三场景 IP 属地补显（视频页 / UP 预览卡 / 个人空间）
    只读、零写操作、不硬造数据：页面 state → 限定 DOM 文本 → B 站官方只读接口，
    取不到就静默跳过。三个场景都受总开关与「显示场景」分开关控制。 */
 (function(){ 'use strict';
 var W=window,D=document,MARK='data-ib-ip',CSS_ID='ib-ip-extra-css',KEY='ibili.ipReveal.v1';
 var SC_DEF={video:true,hover:true,space:true};
 var SC_I18N={
  'zh-CN':{sc_title:'显示场景',sc_video:'视频播放页',sc_hover:'用户预览卡',sc_space:'个人空间',sc_desc:'选择哪些页面显示 B 站已公开的 IP 属地'},
  'zh-HK':{sc_title:'顯示場景',sc_video:'影片播放頁',sc_hover:'用戶預覽卡',sc_space:'個人空間',sc_desc:'選擇哪些頁面顯示 B 站已公開的 IP 屬地'},
  'zh-TW':{sc_title:'顯示場景',sc_video:'影片播放頁',sc_hover:'使用者預覽卡',sc_space:'個人空間',sc_desc:'選擇哪些頁面顯示 B 站已公開的 IP 屬地'},
  'en':{sc_title:'Scenes',sc_video:'Video page',sc_hover:'User preview card',sc_space:'Profile page',sc_desc:'Pick where Bilibili public IP location is shown'},
  'ja':{sc_title:'表示シーン',sc_video:'動画再生ページ',sc_hover:'ユーザープレビュー',sc_space:'個人スペース',sc_desc:'B站が公開する IP 属地を表示する場面を選ぶ'},
  'ko':{sc_title:'표시 장면',sc_video:'동영상 재생 페이지',sc_hover:'사용자 미리보기',sc_space:'개인 공간',sc_desc:'B站이 공개한 IP 지역을 표시할 장면 선택'},
  'es':{sc_title:'Escenarios',sc_video:'Página de vídeo',sc_hover:'Tarjeta de usuario',sc_space:'Espacio personal',sc_desc:'Elige dónde mostrar la ubicación IP pública de B站'},
  'th':{sc_title:'ตำแหน่งที่แสดง',sc_video:'หน้าวิดีโอ',sc_hover:'การ์ดผู้ใช้',sc_space:'พื้นที่ส่วนตัว',sc_desc:'เลือกหน้าที่แสดง IP属地 ที่ B站 เปิดเผย'},
  'vi':{sc_title:'Ngữ cảnh hiển thị',sc_video:'Trang phát video',sc_hover:'Thẻ người dùng',sc_space:'Trang cá nhân',sc_desc:'Chọn nơi hiển thị IP属地 do B站 công khai'},
  'id':{sc_title:'Skena tampilan',sc_video:'Halaman video',sc_hover:'Kartu pengguna',sc_space:'Halaman profil',sc_desc:'Pilih halaman yang menampilkan IP属地 dari B站'},
  'ru':{sc_title:'Сцены показа',sc_video:'Страница видео',sc_hover:'Карточка пользователя',sc_space:'Личная страница',sc_desc:'Где показывать открытую B站 принадлежность IP'}
 };
 var cache={},pend={},hoverMid='',lastScan=0;
 function readCfg(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ return {}; } }
 function writeCfg(c){ try{ localStorage.setItem(KEY,JSON.stringify(c)); }catch(e){} }
 function scenes(){ var c=readCfg().scenes||{},o={}; Object.keys(SC_DEF).forEach(function(k){ o[k]=c[k]!==false; }); return o; }
 function setScenes(v){ var c=readCfg(); c.scenes=v; writeCfg(c); try{ W.dispatchEvent(new Event('ib-ip-change')); }catch(e){} }
 function enabled(){ try{ var a=W.__IB_IP__; return !!(a&&a.get().enabled); }catch(e){ return false; } }
 function fmt(raw){ try{ var a=W.__IB_IP__; return a?a.format(raw):raw; }catch(e){ return raw; } }
 function lang(){ try{ var a=W.__IB_UI_API__,l=a&&a.lang&&a.lang(); if(!l)l=D.documentElement.getAttribute('data-ib-lang')||'zh-CN'; return l; }catch(e){ return 'zh-CN'; } }
 function T(k,fb){ var d=SC_I18N[lang()]||SC_I18N['zh-CN']; return d[k]||fb||k; }
 /* 把「显示场景」读写挂到已有 __IB_IP__ API 上，设置页复用，不新增配置键。 */
 function hookApi(){ try{ var a=W.__IB_IP__; if(!a)return;
   a.scenes=scenes; a.setScenes=setScenes;
   if(a.i18n) Object.keys(SC_I18N).forEach(function(l){ if(a.i18n[l]) Object.keys(SC_I18N[l]).forEach(function(k){ a.i18n[l][k]=SC_I18N[l][k]; }); });
   a.sceneLabels=function(){ return {title:T('sc_title'),video:T('sc_video'),hover:T('sc_hover'),space:T('sc_space'),desc:T('sc_desc')}; };
 }catch(e){} }
 function css(){ if(D.getElementById(CSS_ID))return; var st=D.createElement('style'); st.id=CSS_ID;
   st.textContent='.ib-ip-toolbar,.ib-ip-hover,.ib-ip-meta,.ib-ip-space{color:var(--text3,#9499a0)!important;'+
     'font-size:12px!important;line-height:1.4!important;margin-left:8px!important;white-space:nowrap!important;'+
     'vertical-align:middle!important;pointer-events:none!important;display:inline-block!important;}'+
     '.ib-ip-space{margin-left:0!important;margin-right:8px!important;}';
   try{ (D.head||D.documentElement).appendChild(st); }catch(e){} }
 /* 只认 B 站自己下发的属地字符串：字段名匹配 + 短文本 + 非 URL。 */
 var KEYS=/^(ip_location|pub_location|iplocation|publocation|location)$/i;
 function shortStr(v){ return typeof v==='string'&&(v=v.trim())&&v.length>=2&&v.length<=24&&
   !/^https?:/i.test(v)&&!/[\r\n]/.test(v)&&/[\u4e00-\u9fa5A-Za-z]/.test(v); }
 function pick(o,dep){ if(!o||typeof o!=='object'||dep>7)return '';
   try{ var ks=Object.keys(o),i,v;
     for(i=0;i<ks.length;i++){ v=o[ks[i]]; if(KEYS.test(ks[i])&&shortStr(v))return v; }
     for(i=0;i<ks.length;i++){ var r=pick(o[ks[i]],dep+1); if(r)return r; }
   }catch(e){} return ''; }
 function stateLoc(){ var list=['__INITIAL_STATE__','__NEXT_DATA__','__NUXT__','__BILI_STATE__','__INITIAL_DATA__'],i,v;
   for(i=0;i<list.length;i++){ v=pick(W[list[i]],0); if(v)return v; }
   try{ var ss=D.querySelectorAll('script[type="application/json"],script#__NEXT_DATA__');
     for(i=0;i<ss.length&&i<12;i++){ var o=JSON.parse(ss[i].textContent||'{}'); v=pick(o,0); if(v)return v; } }catch(e){}
   return ''; }
 function domLoc(sel){ try{ var ns=D.querySelectorAll(sel);
   for(var i=0;i<ns.length&&i<50;i++){ var t=String(ns[i].textContent||''),m=t.match(/IP\s*属地\s*[：:]\s*([^\s，,。<>]{2,12})/u);
     if(m)return 'IP属地：'+m[1]; var m2=t.match(/(?:IP|ip)\s*[：:]\s*([^\s，,。<>]{2,12})/u); if(m2)return 'IP: '+m2[1]; } }catch(e){} return ''; }
 /* 官方只读接口：view?bvid= 取 pub_location；card?mid= / acc/info?mid= 取 ip_location。 */
 function gmGet(url,cb){ try{ if(typeof GM_xmlhttpRequest==='function'){
     GM_xmlhttpRequest({method:'GET',url:url,headers:{'Referer':location.href},
       onload:function(r){ var o=null; try{ o=JSON.parse(r.responseText||'{}'); }catch(e){} cb(o&&o.data?o.data:o); },
       onerror:function(){ cb(null); },ontimeout:function(){ cb(null); }}); return; } }catch(e){}
   try{ fetch(url,{credentials:'include'}).then(function(r){ return r.json(); })
     .then(function(o){ cb(o&&o.data?o.data:o); }).catch(function(){ cb(null); }); }catch(e){ cb(null); } }
 function fetchLoc(kind,id,cb){ if(!id){ cb(''); return; } var k=kind+':'+id;
   if(cache[k]!==undefined){ cb(cache[k]); return; } if(pend[k])return; pend[k]=1;
   var urls=kind==='video'
     ? ['https://api.bilibili.com/x/web-interface/view?bvid='+encodeURIComponent(id)]
     : ['https://api.bilibili.com/x/web-interface/card?mid='+encodeURIComponent(id)+'&photo=false',
        'https://api.bilibili.com/x/space/acc/info?mid='+encodeURIComponent(id)];
   var i=0,next=function(){ if(i>=urls.length){ cache[k]=''; pend[k]=0; cb(''); return; }
     gmGet(urls[i++],function(d){ var v=pick(d,0); if(v){ cache[k]=v; pend[k]=0; cb(v); } else next(); }); };
   next(); }
 function first(sel,root){ try{ return (root||D).querySelector(sel); }catch(e){ return null; } }
 function add(anchor,raw,cls,where){ if(!anchor||!raw||!enabled())return;
   var sc=cls==='ib-ip-space'?'space':(cls==='ib-ip-hover'?'hover':'video'); if(!scenes()[sc])return;
   try{ var p=anchor.parentNode||anchor; if(p&&p.querySelector&&p.querySelector('['+MARK+'].'+cls))return;
     var el=D.createElement('span'); el.setAttribute(MARK,'1'); el.setAttribute('data-raw',String(raw));
     el.className=cls; el.textContent=fmt(String(raw));
     if(where==='before')anchor.insertAdjacentElement('beforebegin',el);
     else if(where==='inside')anchor.appendChild(el);
     else anchor.insertAdjacentElement('afterend',el);
   }catch(e){} }
 var BAR='.video-toolbar, .video-toolbar-container, .toolbar-wrapper, .video-info-toolbar, '+
   '#arc-toolbar-report, [class*="video-toolbar"], [class*="toolbar-wrapper"]';
 var META='.video-info-meta, .video-info-detail, .up-detail-top, #viewbox_report, '+
   '.video-info-container, [class*="video-info-meta"]';
 var CARD='#id-card, .bili-user-profile-view, .user-card, .bili-user-card, '+
   '[class*="user-info-card"], [class*="user-card"], .bili-user-profile';
 var STATS='.n-statistics, #n-fs, .h-basic, .h-inner, [class*="n-statistics"], '+
   '[class*="space-statistics"], .space-user-info, #h-name';
 function placeVideo(raw){ var bar=first(BAR);
   if(bar){ var a=first('.video-share, .share, [class*="share-btn"], [class*="share"], .video-toolbar-right',bar);
     if(a)add(a,raw,'ib-ip-toolbar','after'); else add(bar,raw,'ib-ip-toolbar','inside'); }
   var m=first(META); if(m)add(m,raw,'ib-ip-meta','after'); }
 function placeHover(raw){ var c=first(CARD); if(!c)return;
   var a=first('.id-card__info, [class*="vip-label"], [class*="nameplate"], [class*="level-info"], '+
     '[class*="user-card__info"], [class*="profile__info"]',c);
   if(a)add(a,raw,'ib-ip-hover','after'); else add(c,raw,'ib-ip-hover','inside'); }
 function placeSpace(raw){ var s=first(STATS); if(!s)return;
   add(s,raw,'ib-ip-space','before'); }
 function bvid(){ var m=location.href.match(/BV[0-9A-Za-z]{10}/); return m?m[0]:''; }
 function spaceMid(){ var m=location.href.match(/space\.bilibili\.com\/(\d{3,})/);
   if(m)return m[1]; var n=location.pathname.match(/(\d{3,})/); return n?n[1]:''; }
 function cardMid(c){ try{ var a=c.querySelector('a[href*="space.bilibili.com/"]');
   var m=a&&a.getAttribute('href').match(/(\d{3,})/); if(m)return m[1]; }catch(e){}
   try{ var n=c.querySelector('[data-mid],[data-user-id],[mid]');
     if(n){ var v=n.getAttribute('data-mid')||n.getAttribute('data-user-id')||n.getAttribute('mid'); if(v)return v; } }catch(e){}
   return hoverMid; }
 /* 总开关或某个场景关掉后，把已经插入的标签收回，不留在页面上。 */
 function prune(){ var sc=scenes(),all=D.querySelectorAll('['+MARK+']'),i;
   if(!enabled()){ for(i=0;i<all.length;i++){ if(all[i].parentNode)all[i].parentNode.removeChild(all[i]); } return; }
   [['ib-ip-toolbar','video'],['ib-ip-meta','video'],['ib-ip-hover','hover'],['ib-ip-space','space']]
     .forEach(function(p){ if(sc[p[1]])return;
       var ns=D.querySelectorAll('['+MARK+'].'+p[0]);
       for(var j=0;j<ns.length;j++){ if(ns[j].parentNode)ns[j].parentNode.removeChild(ns[j]); } }); }
 function scan(){ if(!D.body)return; prune(); if(!enabled())return; css();
   var path=location.pathname,host=location.hostname,sc=scenes();
   var isVideo=/\/video\//.test(path)||/bangumi\/play/.test(path);
   var isSpace=/space\.bilibili\.com/.test(host);
   /* ① 视频播放页 */
   if(isVideo&&sc.video){ var v=stateLoc()||domLoc(META)||'';
     if(v)placeVideo(v); else { var bv=bvid(); if(bv)fetchLoc('video',bv,function(r){ if(r)placeVideo(r); }); } }
   /* ② UP 主预览卡 */
   if(sc.hover){ var c=first(CARD); if(c){ var h=domLoc(CARD)||'';
     if(h)placeHover(h); else { var mid=cardMid(c); if(mid)fetchLoc('user',mid,function(r){ if(r)placeHover(r); }); } } }
   /* ③ 个人空间 */
   if(isSpace&&sc.space){ var p=stateLoc()||domLoc(STATS)||'';
     if(p)placeSpace(p); else { var sm=spaceMid(); if(sm)fetchLoc('user',sm,function(r){ if(r)placeSpace(r); }); } }
 }
 function throttle(){ var n=Date.now(); if(n-lastScan<60)return; lastScan=n; try{ scan(); }catch(e){} }
 function boot(){ hookApi(); try{ scan(); }catch(e){}
   try{ D.addEventListener('mouseover',function(e){ var t=e&&e.target;
     if(t&&t.closest){ var a=t.closest('a[href*="space.bilibili.com/"]');
       if(a){ var m=a.getAttribute('href').match(/(\d{3,})/); if(m)hoverMid=m[1]; } }
     setTimeout(throttle,140); },true); }catch(e){}
   /* hover 卡片 / 空间资料区都是晚渲染，MutationObserver 持续补。 */
   try{ var mo=new MutationObserver(function(){ throttle(); });
     mo.observe(D.documentElement,{childList:true,subtree:true}); }catch(e){}
   var last=location.href;
   try{ setInterval(function(){ if (document.hidden) return; if(location.href!==last){ last=location.href; setTimeout(throttle,220); }
     else throttle(); },1500); }catch(e){}
   try{ W.addEventListener('ib-ip-change',function(){ setTimeout(function(){
     try{ var a=W.__IB_IP__; if(a)hookApi(); }catch(e){} throttle(); },60); },true); }catch(e){}
 }
 try{ if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot,{once:true}); else boot(); }
 catch(e){ try{ boot(); }catch(e2){} }
 })();
  W.__IB_BOOT__ = { version: '4.4.0.0', startedAt: Date.now(), menu: { sync: 0, modern: 0, fallback: true } };


  W.__IB_MENU_LOG__ = [];
  function mlog(act, ok, msg) {
    var line = '[' + new Date().toLocaleTimeString('zh-CN', { hour12: false }) + '] ' +
      (ok ? '✔ ' : '✘ ') + act + (msg ? ' · ' + msg : '');
    try { W.__IB_MENU_LOG__.push(line);
      if (W.__IB_MENU_LOG__.length > 60) W.__IB_MENU_LOG__.shift(); } catch (e) {}
    try { if (typeof GM_log === 'function') GM_log('Ibili 工程菜单: ' + line); } catch (e) {}
    try { var o = W.__IB_ENG_OUT__;
      if (o) { o.textContent = W.__IB_MENU_LOG__.slice(-14).join('\n'); o.scrollTop = o.scrollHeight; } } catch (e) {}
    return line;
  }
  W.__IB_MLOG__ = mlog;

  function envProbe() {
    var modern = false;
    try { var G = (typeof GM !== 'undefined' && GM) ? GM : (W.GM || null);
      modern = !!(G && typeof G.registerMenuCommand === 'function'); } catch (e) {}
    var handler = 'n/a';
    try { var gi = (typeof GM_info !== 'undefined') ? (typeof GM_info === 'function' ? GM_info() : GM_info) : null;
      if (!gi && W.GM && W.GM.info) gi = (typeof W.GM.info === 'function' ? W.GM.info() : W.GM.info);
      if (gi && gi.scriptHandler) handler = String(gi.scriptHandler); } catch (e) {}
    return {
      version: (globalThis.__IB_VER__ || '4.4.0.0'), ua: navigator.userAgent || '', href: W.location.href,
      runtime: (globalThis.__IB_RT_STATS__ ? globalThis.__IB_RT_STATS__.snapshot() : null),
      readyState: W.document.readyState,
      menuEarly: W.__IB_MENU_EARLY__ || null,
      menuReg: W.__IB_MENU_REG__ || null,
      resend: W.__IB_MENU_RESEND__ || null,
      api: {
        scriptHandler: handler,
        GM_registerMenuCommand: (typeof GM_registerMenuCommand === 'function' || typeof W.GM_registerMenuCommand === 'function'),
        GM_unregisterMenuCommand: (typeof GM_unregisterMenuCommand === 'function' || typeof W.GM_unregisterMenuCommand === 'function'),
        GM_registerMenuCommand_modern: modern,
        GM_log: typeof GM_log === 'function',
        GM_listValues: typeof GM_listValues === 'function'
      },
      bridges: {
        engineer: !!W.__IB_ENGINEER__, ui: !!W.__IB_UI_API__,
        suite: !!W.__IB_SUITE__, settings: !!W.__IB_SETTINGS__,
        persist: typeof W.__IB_PERSIST__ === 'function',
        remount: typeof W.__IB_REMOUNT__ === 'function'
      }
    };
  }
  

  function forceScript() {
    var out = [], U = W.__IB_UI_API__, E = W.__IB_ENGINEER__;
    try { ['ib.routeReloaded', 'ib.forceDock', 'ib.urlSegHealed'].forEach(function (k) {
      W.sessionStorage.removeItem(k); }); out.push('会话标记已清'); } catch (e) {}
    try { if (U && typeof U.applyBaseline === 'function') { U.applyBaseline(); out.push('applyBaseline() 已重跑'); } } catch (e) { out.push('applyBaseline: ' + e.message); }
    try { if (U && typeof U.seedBaseline === 'function') { U.seedBaseline(); out.push('seedBaseline() 已重跑'); } } catch (e) {}
    try { if (typeof W.__IB_INJECT_PAGE_CSS__ === 'function') { W.__IB_INJECT_PAGE_CSS__(true); out.push('Shadow CSS 已重注入'); } } catch (e) {}
    try { if (typeof W.__IB_REMOUNT__ === 'function') { W.__IB_REMOUNT__(); out.push('页面 UI 已重挂载'); } } catch (e) {}
    try { W.dispatchEvent(new CustomEvent('ibili:force-reload', { detail: { at: Date.now() } })); out.push('已广播 ibili:force-reload'); } catch (e) {}
    if (!U && !E) { out.push('运行接口未就绪，稍后重载');
      setTimeout(function () { try { W.location.reload(); } catch (e) {} }, 800); }
    else out.push('运行接口正常，重载完成');
    return out;
  }
/* 加载 Dock：置位、解除隐藏并落盘。 */
  function forceDock() {
    var out = [], E = W.__IB_ENGINEER__, n = 0;
    try { if (E && typeof E.forceDock === 'function') { E.forceDock(); out.push('Dock 加载已调用'); } } catch (e) { out.push('forceDock: ' + e.message); }
    try {
      var st = W.__IB_SETTINGS__;
      if (st && st.value) {
        st.value.alwaysUseDock = true; st.value.autoHideDock = false;
        st.value.halfHideDock = false; st.value.useOriginalBilibiliHomepage = false;
        st.value.enableTopBar = true; st.value.enableTopBarModule = true;
        out.push('Dock 开关已强制置位');
      } else out.push('未拿到 __IB_SETTINGS__，跳过设置置位');
    } catch (e) {}
    try {
      var roots = [W.document];
      W.document.querySelectorAll('*').forEach(function (el) { if (el.shadowRoot) roots.push(el.shadowRoot); });
      roots.forEach(function (r) {
        if (!r.querySelectorAll) return;
        r.querySelectorAll('[class*="dock"],[class*="Dock"],[data-ib-dock],#dock').forEach(function (el) {
          try { el.style.removeProperty('display'); el.style.removeProperty('visibility');
            el.style.setProperty('opacity', '1', 'important'); el.removeAttribute('hidden'); n++; } catch (e) {}
        });
      });
      out.push('已解除隐藏的 Dock 节点: ' + n);
    } catch (e) {}
    try { if (typeof W.__IB_PERSIST__ === 'function' && typeof W.__IB_NORMALIZE_SETTINGS__ === 'function') {
      W.__IB_PERSIST__(W.__IB_NORMALIZE_SETTINGS__({ alwaysUseDock: true, autoHideDock: false,
        halfHideDock: false, useOriginalBilibiliHomepage: false }));
      out.push('Dock 设置已落盘'); } } catch (e) {}
    return out;
  }
  function clearCache(alsoReset) {
    var out = [], total = 0;
    try {
      if (W.caches && W.caches.keys) {
        W.caches.keys().then(function (ks) {
          ks.forEach(function (k) { if (/^(ib|ibili)/i.test(String(k))) W.caches.delete(k); });
          mlog('clearcache', true, 'CacheStorage 已删除 ' + ks.length + ' 个缓存库');
        }).catch(function () {});
        out.push('CacheStorage 清理已发起');
      } else out.push('CacheStorage 不可用（iOS Safari 常见）');
    } catch (e) { out.push('CacheStorage: ' + e.message); }
    try {
      var del = [], i, k;
      for (i = 0; i < W.localStorage.length; i++) {
        k = W.localStorage.key(i);
        var KEEP = /^(ib\.recovery\.|ib\.i18n\.v1\.last\.|ib:startup:auto-reload$)/i;
        if (k && !KEEP.test(k) && /^(ibx\.|ib\.|ib|ibili\.|settings$|gridLayout$|sidePanel$|accessKey$|webext-demo$|bili_lang$|bilibili_lang$|intl_locale$|i18n_locale$)/i.test(k)) del.push(k);
      }
      del.forEach(function (x) { W.localStorage.removeItem(x); });
      total += del.length; out.push('localStorage 已清 ' + del.length + ' 键');
    } catch (e) { out.push('localStorage: ' + e.message); }
    try { var sn = W.sessionStorage.length; var sk = []; for (var si=0;si<sn;si++){var q=W.sessionStorage.key(si); if(q && /^(ib[:.]|ibx\.|ibili)/i.test(q)) sk.push(q);} sk.forEach(function(x){ W.sessionStorage.removeItem(x); }); total += sk.length;
      out.push('sessionStorage 已清 ' + sk.length + ' 键（按前缀）'); } catch (e) {}
    try {
      var gdel = 0, list = [];
      if (typeof GM_listValues === 'function') { try { list = GM_listValues() || []; } catch (e) {} }
      list.forEach(function (x) {
        if (/^(ib:|ib\.|ibx\.|ib[A-Za-z]{3}:|accessKey$|gridLayout$|sidePanel$|webext-demo$|bili_lang$|bilibili_lang$|intl_locale$|i18n_locale$|settings$|ibili\.)/i.test(String(x)) && !/^ib\.i18n\.v1\.last\.|^ib\.recovery\.|^ib:startup:auto-reload$/i.test(String(x))) {
          try { if (typeof GM_deleteValue === 'function') GM_deleteValue(x); gdel++; } catch (e) {}
        }
      });
      total += gdel; out.push('GM 存储已清 ' + gdel + ' 键');
    } catch (e) {}
    try { var A = W.__IB_ASSETS__; if (A && typeof A.purge === 'function') { A.purge(); out.push('资源缓存已接 purge()'); } } catch (e) {}
    if (alsoReset) {
      var E = W.__IB_ENGINEER__;
      if (E && typeof E.factoryReset === 'function') {
        out.push('已转交恢复出厂（含偏好 cookie / 整页重载）');
        setTimeout(function () { try { E.factoryReset(); } catch (e) {} }, 120);
      } else { out.push('运行接口不可用，稍后重载');
        setTimeout(function () { try { W.location.reload(); } catch (e) {} }, 800); }
    }
    out.push('合计清理条目: ' + total);
    return out;
  }
  function fallbackSelfTest(focus) {
    var p = envProbe();
    return [
      '【内置环境自检】运行接口未就绪，改由本地探测',
      '焦点: ' + focus + ' | 版本: ' + p.version + ' | readyState: ' + p.readyState,
      'UA: ' + p.ua,
      'scriptHandler: ' + p.api.scriptHandler,
      '菜单注册: ' + JSON.stringify(p.menuEarly),
      '重发结果: ' + JSON.stringify(p.resend),
      'GM_registerMenuCommand: ' + p.api.GM_registerMenuCommand,
      'GM.registerMenuCommand: ' + p.api.GM_registerMenuCommand_modern,
      'GM_log / GM_listValues: ' + p.api.GM_log + ' / ' + p.api.GM_listValues,
      '接口: ' + JSON.stringify(p.bridges),
      '若 GM_registerMenuCommand=false → Stay 未注入该 API，popup 必然「无注册菜单项」'
    ].join('\n');
  }

  W.__IB_MENU_ACT__ = function (act) {
    var tries = 0, done = false;
    function finish(ok, msg) { if (!done) { done = true; mlog(act, ok, msg); } }
    function go() {
      try {
        var E = W.__IB_ENGINEER__, U = W.__IB_UI_API__;
/* 备用入口不依赖主接口。 */
        if (act === 'panel') { if (W.__IB_ENGINEER_PANEL__) W.__IB_ENGINEER_PANEL__();
          return finish(true, '已打开页内工程面板（备用入口）'); }
        if (act === 'rebind') { var r = W.__IB_MENU_REBIND__ ? W.__IB_MENU_REBIND__() : null;
          return finish(!!(r && r.ok), '重新注册菜单: ' + JSON.stringify(r)); }
        if (act === 'forcescript') return finish(true, forceScript().join(' | '));
        if (act === 'forcedock' || act === 'dock') return finish(true, forceDock().join(' | '));
        if (act === 'clearcache') return finish(true, clearCache(false).join(' | '));
        if (act === 'recover') {
          var r = (typeof W.__IB_RECOVER_SETTINGS__ === 'function') ? W.__IB_RECOVER_SETTINGS__() : { error: 'unavailable' };
          return finish(true, '恢复上次设置: ' + JSON.stringify(r) + ' · 请刷新页面生效');
        }
        if (act === 'reset') return finish(true, clearCache(true).join(' | '));
        if (/^(all|touch|autoplay|refresh|volume|bg|login|i18n|danmaku|theme|search|storage|shortcut|network)$/.test(act)) {
          if (E && typeof E.check === 'function') { E.check(act);
            return finish(true, '已打开工程自检面板（焦点 ' + act + '）'); }
          return finish(true, fallbackSelfTest(act));
        }
        if (act === 'settings') {
          if (typeof W.__IB_OPEN_SETTINGS__ === 'function') { W.__IB_OPEN_SETTINGS__(); return finish(true, '已打开设置'); }
          if (U && typeof U.open === 'function') { U.open(); return finish(true, '已打开设置'); }
        } else if (act === 'lang') {
          if (U && typeof U.showWelcome === 'function') { U.showWelcome(); return finish(true, '已打开首次引导'); }
        } else if (act === 'help') {
          try { W.open('https://space.bilibili.com/589758859', '_blank'); return finish(true, '已打开帮助'); } catch (e) {}
        } else if (E) {
          if (act === 'export' && typeof E.exportSettings === 'function') { E.exportSettings(); return finish(true, '已导出设置'); }
          if (act === 'import' && typeof E.importSettings === 'function') { E.importSettings(); return finish(true, '已打开导入面板'); }
          if (typeof E.check === 'function') { E.check(act); return finish(true, '已执行 ' + act); }
        }
      } catch (e) { mlog(act, false, '异常: ' + e.message); }
      if (!done && tries++ < 10) setTimeout(go, 260);
      else if (!done) finish(false, '运行接口重试后仍未就绪，请用页内工程面板');
    }
    go();
  };

  W.__IB_ENGINEER_PANEL__ = function () {
    var ID = '__ibili_eng_panel_403__', doc = W.document;
    var el = doc.getElementById(ID);
    if (el) { try { el.remove(); W.__IB_ENG_OUT__ = null; } catch (e) {} return null; }
    if (!doc.body) { setTimeout(function () { W.__IB_ENGINEER_PANEL__(); }, 200); return null; }
    function mk(tag, css, txt) { var e = doc.createElement(tag); if (css) e.style.cssText = css;
      if (txt != null) e.textContent = txt; return e; }
    var wrap = mk('div', 'position:fixed;right:16px;bottom:16px;width:min(420px,92vw);max-height:78vh;overflow:auto;' +
      'z-index:2147483647;background:rgba(18,18,22,.97);color:#f2f3f5;border:1px solid rgba(255,255,255,.14);' +
      'border-radius:16px;box-shadow:0 18px 60px rgba(0,0,0,.6);padding:14px;' +
      'font:13px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif');
    wrap.id = ID; wrap.setAttribute('data-ib-keep-visible', '1');
    var head = mk('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px');
    head.appendChild(mk('div', 'font-size:15px;font-weight:700', 'Ibili · 工程菜单（页内备用）'));
    var x = mk('button', 'border:0;background:rgba(255,255,255,.1);color:#fff;width:28px;height:28px;' +
      'border-radius:50%;font-size:16px;cursor:pointer', '×');
    x.onclick = function () { try { wrap.remove(); W.__IB_ENG_OUT__ = null; } catch (e) {} };
    head.appendChild(x); wrap.appendChild(head);
    var p = envProbe();
    var st = mk('div', 'font-size:11px;color:#9aa0aa;background:rgba(255,255,255,.05);padding:8px;' +
      'border-radius:8px;margin-bottom:10px;word-break:break-all;white-space:pre-wrap');
    st.textContent = '版本 ' + p.version + ' · handler ' + p.api.scriptHandler +
      '\n菜单: ' + JSON.stringify(p.menuEarly) +
      '\nGM_registerMenuCommand=' + p.api.GM_registerMenuCommand +
      ' · GM.registerMenuCommand=' + p.api.GM_registerMenuCommand_modern +
      '\n模块接口=' + p.bridges.engineer + ' · 界面接口=' + p.bridges.ui +
      '\n监听/定时器: ' + (p.runtime ?
        (p.runtime.baseline.addEventListener + ' 注册 / ' + p.runtime.baseline.removeEventListener + ' 移除' +
         ' · 轮询 ' + p.runtime.guardedPolls + ' 已守 / ' + p.runtime.unguardedPolls + ' 裸奔' +
         ' · video 绑定 ' + p.runtime.live.attachBound + ' / 跳过 ' + p.runtime.live.attachSkipped)
        : 'n/a');
    wrap.appendChild(st);
    var groups = [
      ['功能自检', [['全部', 'all'], ['触控', 'touch'], ['起播', 'autoplay'], ['刷新', 'refresh'],
        ['音量', 'volume'], ['画中画', 'bg'], ['登录态', 'login'], ['多语言', 'i18n'],
        ['弹幕', 'danmaku'], ['主题', 'theme'], ['搜索', 'search'], ['存储', 'storage']]],
      ['维护', [['恢复上次设置', 'recover'], ['恢复出厂+清缓存', 'reset'], ['仅清缓存', 'clearcache'], ['导出设置', 'export'],
        ['导入设置', 'import'], ['打开设置', 'settings']]],
      ['强制 / 自救', [['强制加载脚本', 'forcescript'], ['强制加载 Dock', 'forcedock'],
        ['重新注册菜单', 'rebind'], ['首次引导', 'lang'], ['帮助', 'help']]]
    ];
    groups.forEach(function (g) {
      wrap.appendChild(mk('div', 'font-size:11px;color:#7f8792;margin:10px 0 6px;letter-spacing:.5px', g[0]));
      var row = mk('div', 'display:flex;flex-wrap:wrap;gap:6px');
      g[1].forEach(function (it) {
        var b = mk('button', 'border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);' +
          'color:#f2f3f5;padding:6px 10px;border-radius:8px;font-size:12px;cursor:pointer', it[0]);
        b.onclick = function () { W.__IB_MENU_ACT__(it[1]); };
        row.appendChild(b);
      });
      wrap.appendChild(row);
    });
    wrap.appendChild(mk('div', 'font-size:11px;color:#7f8792;margin:10px 0 4px', '执行结果（每次点击必有回显）'));
    var out = mk('pre', 'margin:0;padding:8px;background:#0b0b0e;border-radius:8px;' +
      'font:11px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-all;' +
      'max-height:160px;overflow:auto;color:#c8d0da');
    out.textContent = (W.__IB_MENU_LOG__ || []).slice(-14).join('\n') || '等待操作…';
    W.__IB_ENG_OUT__ = out;
    wrap.appendChild(out);
    doc.body.appendChild(wrap);
    mlog('panel', true, '页内工程面板已打开（' + groups.length + ' 组 / 23 功能）');
    return wrap;
  };

  (function () {
    function isStay() {
      try {
        var gi = null;
        if (typeof GM_info !== 'undefined') gi = (typeof GM_info === 'function') ? GM_info() : GM_info;
        if (!gi && typeof GM !== 'undefined' && GM && typeof GM.info !== 'undefined')
          gi = (typeof GM.info === 'function') ? GM.info() : GM.info;
        if (gi && gi.scriptHandler && String(gi.scriptHandler).toLowerCase().indexOf('stay') >= 0) return true;
      } catch (e) {}
/* 老 Stay：只注入同步形态、且是 iPad / iPhone / Mac Safari */
      try {
        if (typeof GM_registerMenuCommand === 'function' &&
            !(typeof GM !== 'undefined' && GM && typeof GM.registerMenuCommand === 'function') &&
            /iPad|iPhone|Macintosh/i.test(navigator.userAgent || '')) return true;
      } catch (e) {}
      return false;
    }
    var MENU_I18N = window.__IB_REG__("MENU_I18N", {"zh-CN":{"all":"工程自检（全部）","touch":"触控手势自检","autoplay":"自动起播自检","refresh":"刷新 / 重载自检","volume":"音量自检","bg":"后台画中画自检","login":"登录态自检","i18n":"多语言自检","dock":"强制加载 Dock","reset":"恢复出厂设置（清缓存）","export":"导出设置","import":"导入设置","settings":"打开设置","lang":"首次引导","help":"帮助与反馈","more":"更多","dislike":"不感兴趣","addlist":"加入名单","danmaku":"弹幕自检","theme":"主题外观自检","search":"搜索自检","storage":"设置存储自检","shortcut":"快捷键自检","network":"网络接口自检","clearcache":"仅清除缓存","forcescript":"强制加载脚本","forcedock":"强制加载 Dock 栏","panel":"工程面板（页内备用）","rebind":"重新注册菜单命令"},"en":{"all":"Full self-test","touch":"Touch gesture test","autoplay":"Autoplay test","refresh":"Refresh test","volume":"Volume test","bg":"Background PiP test","login":"Login state test","i18n":"i18n test","dock":"Force load Dock","reset":"Factory reset + clear cache","export":"Export settings","import":"Import settings","settings":"Open settings","lang":"First-run guide","help":"Help & feedback","more":"More","dislike":"Not interested","addlist":"Add to list","danmaku":"Danmaku test","theme":"Theme test","search":"Search test","storage":"Settings storage test","shortcut":"Shortcut test","network":"Network test","clearcache":"Clear cache only","forcescript":"Force load script","forcedock":"Force load Dock","panel":"Engineer panel (in-page)","rebind":"Re-register menu commands"}}, "dict");
    W.__IB_MENU_I18N__ = MENU_I18N;
    function mLang() {
      try { var a = W.__IB_UI_API__;
            if (a && typeof a.lang === 'function') { var v = a.lang(); if (v) return String(v); } } catch (e) {}
      try { var g = W.GM_getValue && W.GM_getValue('ib.lang', ''); if (g) return String(g); } catch (e) {}
      try { var d = document.documentElement.getAttribute('data-ib-lang'); if (d) return d; } catch (e) {}
      try {
        var n = String(navigator.language || 'zh-CN').toLowerCase();
        if (/^zh/.test(n)) return /hant|tw|hk|mo/i.test(n) ? 'zh-TW' : 'zh-CN';
        if (/^ja/.test(n)) return 'ja'; if (/^ko/.test(n)) return 'ko';
        if (/^ru/.test(n)) return 'ru'; if (/^es/.test(n)) return 'es';
        if (/^th/.test(n)) return 'th'; if (/^vi/.test(n)) return 'vi';
        if (/^id/.test(n)) return 'id';
        return 'en';
      } catch (e2) {}
      return 'en';
    }
    var ML = MENU_I18N[mLang()] || MENU_I18N.en || MENU_I18N['zh-CN'];
    var ITEMS = [
/* ── 功能自检（12）── */
      ['Ibili · ' + ML.all, 'all'],
      ['Ibili · ' + ML.touch, 'touch'],
      ['Ibili · ' + ML.autoplay, 'autoplay'],
      ['Ibili · ' + ML.refresh, 'refresh'],
      ['Ibili · ' + ML.volume, 'volume'],
      ['Ibili · ' + ML.bg, 'bg'],
      ['Ibili · ' + ML.login, 'login'],
      ['Ibili · ' + ML.i18n, 'i18n'],
      ['Ibili · ' + ML.danmaku, 'danmaku'],
      ['Ibili · ' + ML.theme, 'theme'],
      ['Ibili · ' + ML.search, 'search'],
      ['Ibili · ' + ML.storage, 'storage'],
/* ── 维护（5）── */
      ['Ibili · ' + ML.reset, 'reset'],
      ['Ibili · ' + ML.clearcache, 'clearcache'],
      ['Ibili · ' + ML.export, 'export'],
      ['Ibili · ' + ML.import, 'import'],
      ['Ibili · ' + ML.settings, 'settings'],
/* ── 强制 / 自救（4）── */
      ['Ibili · ' + ML.forcescript, 'forcescript'],
      ['Ibili · ' + ML.forcedock, 'forcedock'],
      ['Ibili · ' + ML.panel, 'panel'],
      ['Ibili · ' + ML.rebind, 'rebind'],
/* ── 引导 / 帮助（2）── */
      ['Ibili · ' + ML.lang, 'lang'],
      ['Ibili · ' + ML.help, 'help']
    ];
/* 点击时才查找接口（已内建重试），注册阶段不依赖其状态。 */
    var n = 0, registered = false, engine = '';
    W.__IB_MENU_IDS__ = []; W.__IB_MENU_RESEND__ = null; W.__IB_MENU_ATTEMPTS__ = 0;
    function doRegister() {
      if (registered) return;
      var reg = null, eng = '';
      try {
        if (typeof GM_registerMenuCommand === 'function') { reg = GM_registerMenuCommand; eng = 'sync'; }
        else if (typeof W.GM_registerMenuCommand === 'function') { reg = W.GM_registerMenuCommand; eng = 'sync'; }
        else if (typeof GM !== 'undefined' && GM && typeof GM.registerMenuCommand === 'function') {
          reg = GM.registerMenuCommand.bind(GM); eng = 'modern';
        }
        else if (W.GM && typeof W.GM.registerMenuCommand === 'function') {
          reg = W.GM.registerMenuCommand.bind(W.GM); eng = 'modern';
        }
      } catch (e) {}
      if (!reg) return;
      var cnt = 0;
      W.__IB_MENU_ATTEMPTS__++;
      ITEMS.forEach(function (it) {
        try {
/* 保存返回值：TM 返回 menuId（可精确注销）；Stay 返回 void。
             Stay 的 GM API 走异步消息，调用不抛错不等于菜单已落地。 */
          var id = reg(it[0], (function (a) { return function () { W.__IB_MENU_ACT__(a); }; })(it[1]));
          if (id !== undefined && id !== null) W.__IB_MENU_IDS__.push(id);
          cnt++;
        } catch (e) {}
      });
      if (!cnt) return;
      registered = true; n = cnt; engine = eng;
      try { if (typeof GM_log === 'function') GM_log('Ibili: registered ' + n + '/' +
        ITEMS.length + ' menu commands via ' + eng + ' (attempt ' + W.__IB_MENU_ATTEMPTS__ + ')'); } catch (e) {}
      W.__IB_MENU_EARLY__ = { engine: eng, count: n, items: ITEMS.length,
        handler: isStay() ? 'stay' : 'auto', at: 'document-start' };
      if (W.__IB_P2A__ && W.__IB_P2A__.menu) W.__IB_P2A__.menu.early = n;
    }
    doRegister();
    if (!registered) {
      W.__IB_MENU_EARLY__ = { engine: '', count: 0, items: ITEMS.length,
        handler: 'pending', at: 'document-start' };
      [0, 60, 200, 600, 1200].forEach(function (ms) { setTimeout(doRegister, ms); });
    }

    function resend(reason) {
      try {
        var ids = W.__IB_MENU_IDS__ || [], captions = ITEMS.map(function (it) { return it[0]; });
        var capCleared = 0;
        var un = null;
        if (typeof GM_unregisterMenuCommand === 'function') un = GM_unregisterMenuCommand;
        else if (W.GM && typeof W.GM.unregisterMenuCommand === 'function')
          un = W.GM.unregisterMenuCommand.bind(W.GM);
        if (un) {
          ids.forEach(function (id) { try { un(id); } catch (e) {} });
/* Stay 的 register 返回 void 时拿不到 id，再按 caption 试一次 */
          if (!ids.length) captions.forEach(function (c) { try { un(c); capCleared++; } catch (e) {} });
        }
        W.__IB_MENU_IDS__ = [];
        registered = false;
        doRegister();
        var d = { ok: n > 0, count: n, engine: engine, cleared: ids.length,
          captionCleared: capCleared, reason: reason, early: W.__IB_MENU_EARLY__ || null };
        W.__IB_MENU_RESEND__ = d;
        try { if (W.__IB_MLOG__) W.__IB_MLOG__('rebind', n > 0,
          reason + ' · 重发 ' + n + ' 项 · 清旧 id ' + ids.length +
          ' / 清同名 caption ' + capCleared); } catch (e) {}
        return d;
      } catch (e) { return { ok: false, error: e.message }; }
    }
    W.__IB_MENU_REBIND__ = function () { return resend('手动重新注册'); };
    try {
      var kick = function () { setTimeout(function () { resend('DOM 就绪重发'); }, 260); };
      if (W.document.readyState === 'complete' || W.document.readyState === 'interactive') kick();
      else W.document.addEventListener('DOMContentLoaded', kick, { once: true });
    } catch (e) {}

    function ensureFallbackEntry() {
      if (W.__IB_ENG_ENTRY__ || !W.document.body) return;
      try {
        var b = W.document.createElement('div');
        b.textContent = '⚙';
        b.title = 'Ibili 工程菜单（Stay 菜单未注册时的备用入口）';
        b.setAttribute('data-ib-keep-visible', '1');
        b.style.cssText = 'position:fixed;left:12px;bottom:12px;width:34px;height:34px;' +
          'border-radius:50%;background:var(--ib-elevated);color:var(--ib-text-1);font-size:18px;' +
          'line-height:34px;text-align:center;z-index:2147483646;opacity:.55;' +
          'border:1px solid var(--ib-border-color);user-select:none';
        b.addEventListener('click', function () {
          if (W.__IB_ENGINEER_PANEL__) W.__IB_ENGINEER_PANEL__();
        });
        W.document.body.appendChild(b);
        W.__IB_ENG_ENTRY__ = b;
      } catch (e) {}
    }
    setTimeout(function () {
      if (!registered) { ensureFallbackEntry(); }
    }, 1400);
  })();

/* ── 语小词典：弹幕三态 + 触控 HUD ── */
  var DM = {"zh-CN": {"on": "弹幕已开", "off": "弹幕已关", "half": "弹幕已半开"}, "zh-HK": {"on": "彈幕已開", "off": "彈幕已關", "half": "彈幕已半開"}, "zh-TW": {"on": "彈幕已開", "off": "彈幕已關", "half": "彈幕已半開"}, "en": {"on": "Danmaku on", "off": "Danmaku off", "half": "Danmaku filtered"}, "ja": {"on": "弾幕オン", "off": "弾幕オフ", "half": "弾幕一部表示"}, "ko": {"on": "탄막 켜짐", "off": "탄막 꺼짐", "half": "탄막 일부 표시"}, "es": {"on": "Danmaku activado", "off": "Danmaku desactivado", "half": "Danmaku filtrado"}, "th": {"on": "เปิดคำบรรยายลอย", "off": "ปิดคำบรรยายลอย", "half": "กรองคำบรรยายลอย"}, "vi": {"on": "Bật đạn mạc", "off": "Tắt đạn mạc", "half": "Lọc đạn mạc"}, "id": {"on": "Danmaku aktif", "off": "Danmaku mati", "half": "Danmaku difilter"}, "ru": {"on": "Данмаку включены", "off": "Данмаку выключены", "half": "Данмаку с фильтром"}};
  var HUD = {"zh-CN": {"brightness": "亮度 {v}%", "brightness_sub": "左半屏上下滑 · 画面视觉亮度（不动系统亮度）", "volume": "音量 {v}%", "volume_sub": "右半屏上下滑", "volume_system": "音量由系统控制", "volume_system_sub": "iPad 请用侧键 / 控制中心 · 网页无权读写", "rate_2x": "⚡ {v}× 倍速中", "rate_2x_sub": "松手回 {b}× · 上滑升档 · 下滑松手回原速", "rate_temp": "↩︎ 临时原速 1×", "rate_temp_sub": "已锁定 {v}× · 松手恢复 · 下滑松手可解锁", "rate_hold": "↩︎ 临时原速 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "再按 {n}s 锁定 · 松手恢复", "rate_slide": "↩︎ 松手恢复原速", "rate_slide_sub": "下滑松手 = 解除锁定并回到 1×", "rate_toast": "{tag}倍速 {v}×"}, "zh-HK": {"brightness": "亮度 {v}%", "brightness_sub": "左半屏上下滑 · 畫面視覺亮度（不動系統亮度）", "volume": "音量 {v}%", "volume_sub": "右半屏上下滑", "volume_system": "音量由系統控制", "volume_system_sub": "iPad 請用側鍵 / 控制中心 · 網頁無權讀寫", "rate_2x": "⚡ {v}× 倍速中", "rate_2x_sub": "鬆手回 {b}× · 上滑升檔 · 下滑鬆手回原速", "rate_temp": "↩︎ 臨時原速 1×", "rate_temp_sub": "已鎖定 {v}× · 鬆手恢復 · 下滑鬆手可解鎖", "rate_hold": "↩︎ 臨時原速 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "再按 {n}s 鎖定 · 鬆手恢復", "rate_slide": "↩︎ 鬆手恢復原速", "rate_slide_sub": "下滑鬆手 = 解除鎖定並回到 1×", "rate_toast": "{tag}倍速 {v}×"}, "zh-TW": {"brightness": "亮度 {v}%", "brightness_sub": "左半屏上下滑 · 畫面視覺亮度（不動系統亮度）", "volume": "音量 {v}%", "volume_sub": "右半屏上下滑", "volume_system": "音量由系統控制", "volume_system_sub": "iPad 請用側鍵 / 控制中心 · 網頁無權讀寫", "rate_2x": "⚡ {v}× 倍速中", "rate_2x_sub": "鬆手回 {b}× · 上滑升檔 · 下滑鬆手回原速", "rate_temp": "↩︎ 臨時原速 1×", "rate_temp_sub": "已鎖定 {v}× · 鬆手恢復 · 下滑鬆手可解鎖", "rate_hold": "↩︎ 臨時原速 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "再按 {n}s 鎖定 · 鬆手恢復", "rate_slide": "↩︎ 鬆手恢復原速", "rate_slide_sub": "下滑鬆手 = 解除鎖定並回到 1×", "rate_toast": "{tag}倍速 {v}×"}, "en": {"brightness": "Brightness {v}%", "brightness_sub": "Swipe on left half · visual brightness only", "volume": "Volume {v}%", "volume_sub": "Swipe on right half", "volume_system": "Volume controlled by system", "volume_system_sub": "On iPad use side buttons / Control Center · web pages cannot change it", "rate_2x": "⚡ {v}× speed", "rate_2x_sub": "Release to return to {b}× · swipe up/down to change", "rate_temp": "↩︎ Temporary 1×", "rate_temp_sub": "Locked at {v}× · release to restore · swipe down to unlock", "rate_hold": "↩︎ Temporary 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "Hold {n}s more to lock · release to restore", "rate_slide": "↩︎ Release to restore", "rate_slide_sub": "Swipe down and release = unlock and return to 1×", "rate_toast": "{tag}Speed {v}×"}, "ja": {"brightness": "明るさ {v}%", "brightness_sub": "左半分を上下スワイプ · 画面の見た目のみ（システム明るさは不変）", "volume": "音量 {v}%", "volume_sub": "右半分を上下スワイプ", "volume_system": "音量はシステム管理", "volume_system_sub": "iPad は側面ボタン / コントロールセンターで操作 · Web からは変更不可", "rate_2x": "⚡ {v}× 再生中", "rate_2x_sub": "離すと {b}× に復帰 · 上下スワイプで段階変更", "rate_temp": "↩︎ 一時的に 1×", "rate_temp_sub": "{v}× でロック中 · 離すと復帰 · 下スワイプで解除", "rate_hold": "↩︎ 一時的に 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "あと {n}s でロック · 離すと復帰", "rate_slide": "↩︎ 離すと原速に復帰", "rate_slide_sub": "下スワイプして離す = ロック解除して 1× へ", "rate_toast": "{tag}再生速度 {v}×"}, "ko": {"brightness": "밝기 {v}%", "brightness_sub": "왼쪽 절반 스와이프 · 화면 밝기만 변경", "volume": "볼륨 {v}%", "volume_sub": "오른쪽 절반 스와이프", "volume_system": "볼륨은 시스템이 제어", "volume_system_sub": "iPad는 측면 버튼 / 제어 센터 사용 · 웹에서 변경 불가", "rate_2x": "⚡ {v}× 재생 중", "rate_2x_sub": "손을 떼면 {b}× · 위/아래 스와이프로 변경", "rate_temp": "↩︎ 임시 1×", "rate_temp_sub": "{v}× 잠김 · 손을 떼면 복귀 · 아래로 스와이프해 해제", "rate_hold": "↩︎ 임시 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "{n}s 더 누르면 잠금 · 손을 떼면 복귀", "rate_slide": "↩︎ 손을 떼면 원래 속도", "rate_slide_sub": "아래로 스와이프 후 손 떼기 = 잠금 해제 후 1×", "rate_toast": "{tag}재생 속도 {v}×"}, "es": {"brightness": "Brillo {v}%", "brightness_sub": "Desliza en la mitad izquierda · solo brillo visual", "volume": "Volumen {v}%", "volume_sub": "Desliza en la mitad derecha", "volume_system": "Volumen controlado por el sistema", "volume_system_sub": "En iPad usa los botones laterales / Centro de control · la web no puede cambiarlo", "rate_2x": "⚡ {v}× de velocidad", "rate_2x_sub": "Suelta para volver a {b}× · desliza arriba/abajo para cambiar", "rate_temp": "↩︎ 1× temporal", "rate_temp_sub": "Bloqueado en {v}× · suelta para restaurar · desliza abajo para desbloquear", "rate_hold": "↩︎ 1× temporal", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "Mantén {n}s más para bloquear · suelta para restaurar", "rate_slide": "↩︎ Suelta para restaurar", "rate_slide_sub": "Desliza abajo y suelta = desbloquear y volver a 1×", "rate_toast": "{tag}Velocidad {v}×"}, "th": {"brightness": "ความสว่าง {v}%", "brightness_sub": "ปัดครึ่งซ้าย · ปรับเฉพาะภาพ ไม่แตะความสว่างระบบ", "volume": "ระดับเสียง {v}%", "volume_sub": "ปัดครึ่งขวา", "volume_system": "ระบบเป็นผู้ควบคุมเสียง", "volume_system_sub": "บน iPad ใช้ปุ่มด้านข้าง / ศูนย์ควบคุม · เว็บเปลี่ยนไม่ได้", "rate_2x": "⚡ ความเร็ว {v}×", "rate_2x_sub": "ปล่อยกลับ {b}× · ปัดขึ้น/ลงเปลี่ยนระดับ", "rate_temp": "↩︎ 1× ชั่วคราว", "rate_temp_sub": "ล็อกที่ {v}× · ปล่อยเพื่อกลับคืน · ปัดลงเพื่อปลดล็อก", "rate_hold": "↩︎ 1× ชั่วคราว", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "กดต่ออีก {n}s เพื่อล็อก · ปล่อยเพื่อกลับคืน", "rate_slide": "↩︎ ปล่อยเพื่อกลับความเร็วเดิม", "rate_slide_sub": "ปัดลงแล้วปล่อย = ปลดล็อกและกลับ 1×", "rate_toast": "{tag}ความเร็ว {v}×"}, "vi": {"brightness": "Độ sáng {v}%", "brightness_sub": "Vuốt nửa trái · chỉ đổi độ sáng hình ảnh", "volume": "Âm lượng {v}%", "volume_sub": "Vuốt nửa phải", "volume_system": "Âm lượng do hệ thống điều khiển", "volume_system_sub": "Trên iPad dùng nút cạnh / Trung tâm điều khiển · web không đổi được", "rate_2x": "⚡ Tốc độ {v}×", "rate_2x_sub": "Thả về {b}× · vuốt lên/xuống đổi mức", "rate_temp": "↩︎ 1× tạm thời", "rate_temp_sub": "Đã khóa {v}× · thả để khôi phục · vuốt xuống để mở khóa", "rate_hold": "↩︎ 1× tạm thời", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "Giữ thêm {n}s để khóa · thả để khôi phục", "rate_slide": "↩︎ Thả để về tốc độ gốc", "rate_slide_sub": "Vuốt xuống rồi thả = mở khóa và về 1×", "rate_toast": "{tag}Tốc độ {v}×"}, "id": {"brightness": "Kecerahan {v}%", "brightness_sub": "Geser di setengah kiri · hanya kecerahan visual", "volume": "Volume {v}%", "volume_sub": "Geser di setengah kanan", "volume_system": "Volume dikendalikan sistem", "volume_system_sub": "Di iPad pakai tombol samping / Pusat Kendali · web tak bisa mengubah", "rate_2x": "⚡ Kecepatan {v}×", "rate_2x_sub": "Lepas kembali ke {b}× · geser atas/bawah untuk ubah", "rate_temp": "↩︎ 1× sementara", "rate_temp_sub": "Terkunci {v}× · lepas untuk pulih · geser bawah untuk buka", "rate_hold": "↩︎ 1× sementara", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "Tahan {n}s lagi untuk mengunci · lepas untuk pulih", "rate_slide": "↩︎ Lepas untuk pulih", "rate_slide_sub": "Geser bawah lalu lepas = buka kunci dan kembali 1×", "rate_toast": "{tag}Kecepatan {v}×"}, "ru": {"brightness": "Яркость {v}%", "brightness_sub": "Свайп в левой половине · только визуальная яркость", "volume": "Громкость {v}%", "volume_sub": "Свайп в правой половине", "volume_system": "Громкость управляется системой", "volume_system_sub": "На iPad используйте боковые кнопки / Пункт управления · веб не может менять", "rate_2x": "⚡ Скорость {v}×", "rate_2x_sub": "Отпустите для возврата к {b}× · свайп вверх/вниз меняет ступень", "rate_temp": "↩︎ Временно 1×", "rate_temp_sub": "Заблокировано {v}× · отпустите для возврата · свайп вниз снимает блок", "rate_hold": "↩︎ Временно 1×", "rate_hold_fast": "⚡ {v}×", "rate_hold_sub": "Ещё {n}s до блокировки · отпустите для возврата", "rate_slide": "↩︎ Отпустите для возврата", "rate_slide_sub": "Свайп вниз и отпускание = снять блок и вернуть 1×", "rate_toast": "{tag}Скорость {v}×"}};
  
  
  function lang() {
    try { var a = W.__IB_UI_API__; if (a && typeof a.lang === 'function') { var v = a.lang(); if (v) return String(v); } } catch (e) {}
    try { var g = W.GM_getValue && W.GM_getValue('ib.lang', ''); if (g) return String(g); } catch (e) {}
    try { var d = document.documentElement.getAttribute('data-ib-lang'); if (d) return d; } catch (e) {}
    return 'zh-CN';
  }
  function H(key, vars) {
    var d = HUD[lang()] || HUD.en || {}, s = d[key];
    if (s == null) s = (HUD.en && HUD.en[key]) != null ? HUD.en[key] : key;
    s = String(s);
    if (vars) Object.keys(vars).forEach(function (k) {
      s = s.split('{' + k + '}').join(String(vars[k]));
    });
    return s;
  }
  W.__IB_HUD__ = H;
  

  W.__IB_DM_TEXT__ = function (state) {
    var d = DM[lang()] || DM.en;
    return (d && d[state]) || (DM.en[state]) || state;
  };
  W.__IB_DM_STATE__ = function () {
    var sig = '', on = null;
    try {
      var sel = '.bpx-player-dm-switch, [class*="dm-switch"], [class*="danmaku-switch"], ' +
                '.bpx-player-dm-btn, [class*="dm-btn"], input[type="checkbox"]';
      var list = document.querySelectorAll(sel);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        try {
          sig += ' ' + (el.className || '') + ' ' + (el.getAttribute('data-state') || '') +
                 ' ' + (el.getAttribute('data-active') || '') + ' ' + (el.getAttribute('aria-checked') || '') +
                 ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || '');
        } catch (e) {}
        if (on === null && el.tagName === 'INPUT' && el.type === 'checkbox') {
          try { if (el.closest && el.closest('[class*="dm"], [class*="danmaku"]')) on = !!el.checked; } catch (e) {}
        }
      }
    } catch (e) {}
    var state;
    if (/concise|filtered|filter|half|smart|simple|精简|過濾|过滤|半开|半開/i.test(sig)) state = 'half';
    else if (on === true || /bpx-state-active|data-active="true"|aria-checked="true"|dm-on|danmaku-on/i.test(sig)) state = 'on';
    else state = 'off';
    return state;
  };
  W.__IB_DM_STATUS__ = function () {
    var state = W.__IB_DM_STATE__();
    var text = W.__IB_DM_TEXT__(state);
    try { W.__IB_SUITE__ && W.__IB_SUITE__.toast && W.__IB_SUITE__.toast(text); } catch (e) {}
    return { state: state, text: text };
  };


  (function () {
    function roots() {
      var out = [document];
      try {
        var bw = document.getElementById('ib');
        if (bw && bw.shadowRoot) {
          out.push(bw.shadowRoot);
          bw.shadowRoot.querySelectorAll('*').forEach(function (el) {
            if (el.shadowRoot && out.indexOf(el.shadowRoot) < 0) out.push(el.shadowRoot);
          });
        }
      } catch (e) {}
      return out;
    }
    function forceCss(el, pairs) {
      pairs.forEach(function (p) {
        try { el.style.setProperty(p[0], p[1], 'important'); } catch (e) {}
      });
    }
    


    
/* 视频容器区分：首页 → 横排；播放页「接下来播放」侧栏 → 红圈位置纵排。
       判据只看页面与容器，绝不靠 up 名行或按钮自身的 class。 */
    function isSideLayoutGuide(el) {
      try {
        if (/\/video\//.test(location.pathname)) return true;
        if (el.closest('.recommend-list, .recommend-list-container, ' +
                       '[class*="recommend-list"], #reco_list, ' +
                       '.video-page-card, .video-page-card-small, ' +
                       '[class*="video-page-card"], [class*="next-play"], ' +
                       '.watch-later, [class*="right-side"]')) return true;
      } catch (e) {}
      return false;
    }
    function authorRow(el) {
      var up = null;
      try {
        up = el.querySelector('.channel-name, a[href*="space.bilibili.com"], ' +
                              '[data-mid], [data-up-mid], .up-name, ' +
                              '.bili-video-card__info--author, .video-card__meta, ' +
                              '[class*="author"], [class*="up-name"]');
      } catch (e) {}
      if (up) {
        var p = up.parentElement, guard = 0;
        while (p && p !== el && guard++ < 4) {
          var w = 0;
          try { w = p.getBoundingClientRect().width; } catch (e) {}
          if (w > 90) return p;
          p = p.parentElement;
        }
        if (up.parentElement && up.parentElement !== el) return up.parentElement;
      }
      var sels = ['.video-card-meta__author', '.bili-video-card__info--author',
                  '.video-card__info--author', '.video-card-meta',
                  '.bili-video-card__info', '.info--author', '.info',
                  '[class*="card-meta"]', '[class*="card-info"]', '[class*="info--"]'];
      for (var i = 0; i < sels.length; i++) {
        var n = null;
        try { n = el.querySelector(sels[i]); } catch (e) {}
        if (n && n !== el) return n;
      }
      return null;
    }
        /*三按钮与 UP 名同一高度：按 authorRow 的实际位置算 top，
     不再写死 bottom:10px（会压到卡片底部的标签行）。 */
  function alignFeedButtons(card) {
    try {
      if (!card || !card.classList || !card.classList.contains('ib-card--feed')) return 0;
      var up = authorRow(card);
      if (!up || !up.getBoundingClientRect) return 0;
      var cr = card.getBoundingClientRect(), ur = up.getBoundingClientRect();
      if (!cr.height || !ur.height) return 0;
      var top = Math.round(ur.top - cr.top + (ur.height - 26) / 2);
      if (top < 0 || top > cr.height - 20) return 0;
      var n = 0;
      ['.ib-native-x', '.ib-blk', '.ib-more-proxy'].forEach(function (sel) {
        try {
          var b = card.querySelector(':scope > ' + sel);
          if (!b) return;
          b.style.setProperty('--ib-btn-top', top + 'px', 'important');
          b.style.setProperty('bottom', 'auto', 'important');
          n++;
        } catch (e) {}
      });
      return n;
    } catch (e) { return 0; }
  }

  function unifyCard(el) {
      /*与 P2F 模块统一为纯去重：不建盒子、不搬 DOM、不换图标、
         不写皮肤。旧版两套模块各建一个 .ib-card-actions 互相覆盖，是「没 UI
         统一化」的结构性原因；自造的 ib-more-generated 没有事件 → 三点没菜单。 */
      if (!el || el.nodeType !== 1) return 0;
      var all = [], injected = [], native = [];
      try {
        all = Array.prototype.slice.call(el.querySelectorAll(
          '.ib-blk, .ib-plus, [data-ib-add], .ib-native-x, [data-ib-block], ' +
          '.video-card__more-btn, [data-layout-edit-target="video-card-more"], .ib-more-proxy'));
      } catch (e) { return 0; }
      if (!all.length) return 0;
      for (var i = 0; i < all.length; i++) {
        var c = String(all[i].className || '');
        if (/video-card__more-btn|data-layout-edit-target/.test(c)) native.push(all[i]);
        else injected.push(all[i]);
      }
      var seen = { more: false, cross: false, plus: false };
      var keepFirst = function (list) {
        for (var j = 0; j < list.length; j++) {
          var n = list[j], k;
          if (n.classList && n.classList.contains('video-card__more-btn')) k = 'more';
          else if (n.classList && n.classList.contains('ib-native-x')) k = 'cross';
          else k = 'plus';
          if (k === 'more') continue; /*⋮ 一律不隐藏 */
          if (!seen[k]) { seen[k] = true; continue; }
          try { n.setAttribute('data-ib-dup', '1'); n.style.setProperty('display', 'none', 'important'); } catch (e) {}
        }
      };
      keepFirst(native);
      /* 脚本自造按钮：原生同类已存在时整体隐藏，避免假按钮顶掉真菜单。 */
      for (var q = 0; q < injected.length; q++) {
        var n2 = injected[q], k2;
        if (n2.classList && n2.classList.contains('ib-native-x')) k2 = 'cross';
        else if (n2.classList && (n2.classList.contains('ib-more-generated') ||
                 n2.classList.contains('ib-more-proxy'))) k2 = 'more';
        else k2 = 'plus';
        if (k2 !== 'more' && seen[k2]) { /*⋮ 一律不隐藏 */
          try { n2.setAttribute('data-ib-dup', '1'); n2.style.setProperty('display', 'none', 'important'); } catch (e) {}
        } else { seen[k2] = true; }
      }
      W.__IB_P2A__.cardActions = (W.__IB_P2A__.cardActions || 0) + 1;
      try { alignFeedButtons(el); } catch (e) {}
      return 1;
    }

    function sweep() {
      var n = 0;
      /*不再每轮撤销 dup 标记。两套卡片模块现在都是幂等的纯去重，
         撤销会把另一套刚隐藏的副本重新放开，造成按钮反复出现/消失。
         B 站重渲染出来的新按钮本来就没有 dup 标记，不受影响。 */
      roots().forEach(function (r) {
        var list = [];
        try {
          list = r.querySelectorAll('.ib-card--feed, .ib-card--side, ' +
            '[data-ib-float-card], .video-card, .bili-video-card, ' +
            '.video-page-card, .recommend-list .card, .recommend-card');
        } catch (e) { return; }
        for (var i = 0; i < list.length; i++) {
          try { n += unifyCard(list[i]); } catch (e) {}
        }
      });
      try {
        var first = document.querySelector('.ib-card-actions');
        
      } catch (e) {}
      return n;
    }
    
    sweep();
    [120, 500, 1400, 3000].forEach(function (ms) { setTimeout(sweep, ms); });
    /*MO 加节流 + 自激防护。sweep 自己搬 DOM 会再触发 childList，
       旧逻辑无节流 → 视频播放时 B 站持续更新 DOM，形成「搬→触发→搬」高频重排，
       是卡片抖动与图标闪烁的放大因素。 */
    var _p2aBusy = false, _p2aPend = false;
    function safeSweep() {
      if (_p2aBusy || _p2aPend) return;
      _p2aPend = true;
      setTimeout(function () {
        _p2aPend = false;
        if (_p2aBusy) return;
        _p2aBusy = true;
        try { sweep(); } finally { _p2aBusy = false; }
      }, 180);
    }
    try {
      var mo = new MutationObserver(safeSweep);
      function arm() {
        var t = document.documentElement || document.body;
        if (!t) { setTimeout(arm, 20); return; }
        try { mo.observe(t, { childList: true, subtree: true }); } catch (e) {}
      }
      arm();
    } catch (e) {}
    try { setInterval(function () { if (!document.hidden) safeSweep(); }, 4000); } catch (e) {}
  })();

  (function () {
    var URL = 'https://space.bilibili.com/589758859';
    var _rootCache = null, _rootCacheAt = 0;
    function roots() {
      var now = Date.now();
      if (_rootCache && now - _rootCacheAt < 5000) return _rootCache;
      _rootCacheAt = now;
      var out = [document];
      try {
        var bw = document.getElementById('ib');
        if (bw && bw.shadowRoot) out.push(bw.shadowRoot);
      } catch (e) {}
      _rootCache = out;
      return out;
    }
    var sweeping = false, _last = 0;
    function sweep() {
      var now = Date.now();
      if (sweeping || now - _last < 120) return 0;
      _last = now; sweeping = true;
      var n = 0, legacy = 0;
      roots().forEach(function (r) {
        try {
          var dead = r.querySelectorAll(
            '.settings-usage-guide, [class*="settings-usage-guide"]');
          for (var j = 0; j < dead.length; j++) {
            var d = dead[j];
            try {
              if (!d.parentNode) continue;
/* 绝不误删我们的问号：若某个容器里含 a.ibs-guide，跳过 */
              if (d.querySelector && d.querySelector('a.ibs-guide[data-ib-guide]')) continue;
              d.parentNode.removeChild(d);
              legacy++;
            } catch (e) {}
          }
        } catch (e) {}
        var list = [];
        try {
          list = r.querySelectorAll(
            'a[data-ib-guide][href], .version-reminder-dialog__guide[href]');
        } catch (e) { return; }
        for (var i = 0; i < list.length; i++) {
          var a = list[i];
          try {
            if (a.getAttribute('href') !== URL) {
              a.setAttribute('href', URL);
              a.setAttribute('data-ib-guide', '1');
              n++;
            }
            if (!a.hasAttribute('target')) a.setAttribute('target', '_blank');
          } catch (e) {}
        }
      });
      
      sweeping = false;
      return n + legacy;
    }
    
    sweep();
    [80, 300, 900, 2200, 5000].forEach(function (ms) { setTimeout(function () {
      _last = 0; sweep();
    }, ms); });
    try {
      var pending = false;
      var mo = new MutationObserver(function () {
        if (pending || sweeping) return;
        pending = true;
        setTimeout(function () { pending = false; _last = 0; sweep(); }, 150);
      });
      function arm() {
        var t = document.documentElement || document.body;
        if (!t) { setTimeout(arm, 20); return; }
/* 不监听 attributes：sweep 自己改 href 会触发自激循环 */
        try { mo.observe(t, { childList: true, subtree: true }); } catch (e) {}
      }
      arm();
    } catch (e) {}
    try { setInterval(function () {
      if (!document.hidden) { _last = 0; sweep(); }
    }, 5000); } catch (e) {}
  })();
})();