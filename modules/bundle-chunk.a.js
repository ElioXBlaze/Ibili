/* ── 事件 ── */

  function createEvent() {
    const listeners = new Set()
    const event = {
      addListener(fn) {
        if (typeof fn === 'function')
          listeners.add(fn)
      },
      removeListener(fn) {
        listeners.delete(fn)
      },
      hasListener(fn) {
        return listeners.has(fn)
      },
      hasListeners() {
        return listeners.size > 0
      },
      _emit(...args) {
        for (const fn of Array.from(listeners)) {
          try {
            fn(...args)
          }
          catch (error) {
            console.error('[Ibili] listener error:', error)
          }
        }
      },
      _listeners: listeners,
    }
    return event
  }

/* ── 存储 ── */

  const memoryAreas = { session: new Map() }

  function localStorageAreaGet(area, key) {
    try {
      const raw = G.localStorage.getItem(`${IB_STORAGE_PREFIX}${area}:${key}`)
      return raw === null ? undefined : JSON.parse(raw)
    }
    catch {
      return undefined
    }
  }

  function localStorageAreaSet(area, key, value) {
    try {
      G.localStorage.setItem(`${IB_STORAGE_PREFIX}${area}:${key}`, JSON.stringify(value))
    }
    catch (error) {
      console.warn('[Ibili] localStorage write failed:', error)
    }
  }

  function localStorageAreaKeys(area) {
    const prefix = `${IB_STORAGE_PREFIX}${area}:`
    const keys = []
    try {
      for (let i = 0; i < G.localStorage.length; i++) {
        const key = G.localStorage.key(i)
        if (key && key.startsWith(prefix))
          keys.push(key.slice(prefix.length))
      }
    }
    catch {
// ignore
    }
    return keys
  }

  function gmKey(area, key) {
    return `${IB_STORAGE_PREFIX}${area}:${key}`
  }

  async function rawGet(area, key) {
    if (area === 'session') {
      return memoryAreas.session.has(key) ? memoryAreas.session.get(key) : undefined
    }
    if (hasGMStorage) {
      let value = GM_getValue(gmKey(area, key), undefined)
      if (value && typeof value.then === 'function')
        value = await value
      return value
    }
    return localStorageAreaGet(area, key)
  }

    async function rawSet(area, key, value) {
    if (area === 'session') {
      memoryAreas.session.set(key, value)
      return
    }
    if (hasGMStorage) {
      const result = GM_setValue(gmKey(area, key), value)
      if (result && typeof result.then === 'function')
        await result
      try {
        const serialized = JSON.stringify(value)
        if (!serialized || serialized.length < 120000)
          localStorageAreaSet(area, key, value)
      }
      catch {
// ignore
      }
      return
    }
    localStorageAreaSet(area, key, value)
  }

  async function rawRemove(area, key) {
    if (area === 'session') {
      memoryAreas.session.delete(key)
      return
    }
    if (hasGMStorage && typeof GM_deleteValue === 'function') {
      const result = GM_deleteValue(gmKey(area, key))
      if (result && typeof result.then === 'function')
        await result
    }
    try {
      G.localStorage.removeItem(`${IB_STORAGE_PREFIX}${area}:${key}`)
    }
    catch {
// ignore
    }
  }

  async function rawKeys(area) {
    if (area === 'session')
      return Array.from(memoryAreas.session.keys())
    if (hasGMStorage && typeof GM_listValues === 'function') {
      let keys = GM_listValues()
      if (keys && typeof keys.then === 'function')
        keys = await keys
      const prefix = IB_STORAGE_PREFIX + area + ':'
      return (keys || []).filter(key => typeof key === 'string' && key.startsWith(prefix)).map(key => key.slice(prefix.length))
    }
    return localStorageAreaKeys(area)
  }

  const onChanged = createEvent()

  function isSameValue(a, b) {
    if (a === b)
      return true
    try {
      return JSON.stringify(a) === JSON.stringify(b)
    }
    catch {
      return false
    }
  }

  function createStorageArea(areaName) {
    const area = {
      async get(keys) {
        const result = {}
        if (keys === null || keys === undefined) {
          for (const key of await rawKeys(areaName))
            result[key] = await rawGet(areaName, key)
          return result
        }
        if (typeof keys === 'string') {
          const value = await rawGet(areaName, keys)
          if (value !== undefined)
            result[keys] = value
          return result
        }
        if (Array.isArray(keys)) {
          for (const key of keys) {
            if (typeof key !== 'string')
              continue
            const value = await rawGet(areaName, key)
            if (value !== undefined)
              result[key] = value
          }
          return result
        }
        if (typeof keys === 'object') {
          for (const key of Object.keys(keys)) {
            const value = await rawGet(areaName, key)
            result[key] = value === undefined ? keys[key] : value
          }
        }
        return result
      },
      async set(items) {
        if (!items || typeof items !== 'object')
          return
        const changes = {}
        for (const key of Object.keys(items)) {
          const oldValue = await rawGet(areaName, key)
          const newValue = items[key]
          await rawSet(areaName, key, newValue)
          if (!isSameValue(oldValue, newValue))
            changes[key] = { oldValue, newValue }
        }
        if (Object.keys(changes).length)
          setTimeout(() => onChanged._emit(changes, areaName), 0)
      },
      async remove(keys) {
        const list = Array.isArray(keys) ? keys : [keys]
        const changes = {}
        for (const key of list) {
          if (typeof key !== 'string')
            continue
          const oldValue = await rawGet(areaName, key)
          await rawRemove(areaName, key)
          changes[key] = { oldValue }
        }
        if (Object.keys(changes).length)
          setTimeout(() => onChanged._emit(changes, areaName), 0)
      },
      async clear() {
        const keys = await rawKeys(areaName)
        for (const key of keys)
          await rawRemove(areaName, key)
        setTimeout(() => onChanged._emit({}, areaName), 0)
      },
      async getBytesInUse(keys) {
        const data = await area.get(keys ?? null)
        try {
          return JSON.stringify(data).length
        }
        catch {
          return 0
        }
      },
    }
    return area
  }

  const storageLocal = createStorageArea('local')
  const storageSync = createStorageArea('sync')
  const storageSession = createStorageArea('session')

/* ── 资源地址 ── */

  let flvBlobUrl = ''

  function assetUrl(path) {
    if (path === null || path === undefined)
      path = ''
    let clean = String(path).trim()
    if (!clean)
      return IB_RUNTIME_ORIGIN
    clean = clean.replace(/^https?:\/\/[^/]+/i, '').replace(/^\.?\//, '')
    if (clean === 'runtime/flvPlayer.js' || clean.endsWith('/flvPlayer.js'))
      return getFlvModuleUrl()
    if (ASSET_MAP[clean])
      return ASSET_MAP[clean]

    return IB_RUNTIME_ORIGIN + clean
  }

  function getFlvModuleUrl() {
    if (flvBlobUrl)
      return flvBlobUrl
    try {
      flvBlobUrl = URL.createObjectURL(new Blob([FLV_SOURCE], { type: 'text/javascript' }))
    }
    catch {
      flvBlobUrl = ''
    }
    return flvBlobUrl /* Blob 创建失败时不回退到任何远程脚本地址 */
  }

/* ── 页面上下文 ── */

  function currentTab() {
    return {
      id: 1,
      index: 0,
      windowId: 1,
      active: true,
      highlighted: true,
      pinned: false,
      incognito: false,
      cookieStoreId: 'default',
      status: 'complete',
      url: G.location.href,
      title: G.document ? G.document.title : '',
      favIconUrl: '',
    }
  }

  function contentSender() {
    return {
      id: IB_RUNTIME_ID,
      url: G.location.href,
      origin: G.location.origin,
      frameId: 0,
      tab: currentTab(),
    }
  }

  function backgroundSender() {
    return {
      id: IB_RUNTIME_ID,
      url: IB_RUNTIME_ORIGIN,
      origin: new URL(IB_RUNTIME_ORIGIN).origin,
      frameId: 0,
      tab: currentTab(),
    }
  }

/* ── 消息总线 ── */

  const bgMessageEvent = createEvent()
  const csMessageEvent = createEvent()
  const bgConnectEvent = createEvent()

  function dispatchMessage(event, message, sender) {
    const listeners = Array.from(event._listeners)
    return new Promise((resolve) => {
      let settled = false
      let pending = 0
      let usedAsync = false
      const finish = (value) => {
        if (settled)
          return
        settled = true
        resolve(value)
      }
      const sendResponse = value => finish(value)
      for (const fn of listeners) {
        let returned
        try {
          returned = fn(message, sender, sendResponse)
        }
        catch (error) {
          console.error('[Ibili] message handler error:', error)
          continue
        }
        if (returned && typeof returned.then === 'function') {
          usedAsync = true
          pending++
          returned.then(
            (value) => {
              pending--
              if (value !== undefined && value !== false)
                finish(value)
              else if (pending === 0)
                finish(undefined)
            },
            () => {
              pending--
              if (pending === 0)
                finish(undefined)
            },
          )
        }
        else if (returned === true) {
          usedAsync = true
        }
        else if (returned !== false && returned !== undefined) {
          finish(returned)
        }
      }
      if (!usedAsync)
        setTimeout(() => finish(undefined), 0)
      else
        setTimeout(() => finish(undefined), 30000)
    })
  }

  function createPortPair(name, backgroundPortSender) {
    const csMessage = createEvent()
    const csDisconnect = createEvent()
    const bgMessage = createEvent()
    const bgDisconnect = createEvent()

    function makePort(isBackground) {
      return {
        name,
        sender: isBackground ? backgroundPortSender : undefined,
        error: undefined,
        onMessage: isBackground ? bgMessage : csMessage,
        onDisconnect: isBackground ? bgDisconnect : csDisconnect,
        postMessage(message) {
          const target = isBackground ? csMessage : bgMessage
          setTimeout(() => target._emit(message, makePort(!isBackground)), 0)
        },
        disconnect() {
          setTimeout(() => {
            bgDisconnect._emit(makePort(true))
            csDisconnect._emit(makePort(false))
          }, 0)
        },
      }
    }

    return { contentPort: makePort(false), backgroundPort: makePort(true) }
  }

/* ── tabs ── */

  function createTabs() {
    return {
      query: async () => [currentTab()],
      get: async () => currentTab(),
      getCurrent: async () => currentTab(),
      create: async (options) => {
        const url = typeof options === 'string' ? options : options?.url
        if (url)
          setTimeout(() => openExternalUrl(url, options?.active !== false), 0)
        return currentTab()
      },
      update: async () => currentTab(),
      remove: async () => {},
      reload: async () => {},
      sendMessage: (tabId, message, options) => dispatchMessage(csMessageEvent, message, backgroundSender()),
      captureVisibleTab: async () => '',
      onUpdated: createEvent(),
      onRemoved: createEvent(),
      onActivated: createEvent(),
      onCreated: createEvent(),
      onReplaced: createEvent(),
      TAB_ID_NONE: -1,
    }
  }

  function openExternalUrl(url, active) {
    try {
      const opened = G.open(url, active === false ? 'ib_bg' : '_blank')
      if (!opened)
        G.location.href = url
      else if (active === false)
        opened.blur()
    }
    catch {
      G.location.href = url
    }
  }

/* ── cookies ── */

  function parseDocumentCookies() {
    const raw = (G.document && G.document.cookie) || ''
    if (!raw)
      return []
    return raw.split(';').map((part) => {
      const index = part.indexOf('=')
      if (index < 0)
        return null
      const name = part.slice(0, index).trim()
      const value = part.slice(index + 1).trim()
      if (!name)
        return null
      return {
        name,
        value,
        domain: '.' + G.location.hostname,
        hostOnly: false,
        path: '/',
        secure: G.location.protocol === 'https:',
        httpOnly: false,
        session: false,
        storeId: 'default',
        sameSite: 'no_restriction',
      }
    }).filter(Boolean)
  }

  function createCookies() {
    const all = options => parseDocumentCookies().filter((cookie) => {
      if (options?.name && cookie.name !== options.name)
        return false
      if (options?.domain && !cookie.domain.endsWith(options.domain.replace(/^\./, '')))
        return false
      return true
    })
    return {
      get: async options => all(options)[0],
      getAll: async options => all(options),
      set: async () => undefined,
      remove: async () => undefined,
      getAllCookieStores: async () => [{ id: 'default', tabIds: [1] }],
      onChanged: createEvent(),
    }
  }

/* ── 其余占位 API ── */

  const noopEvent = createEvent()

  function resolved(value) {
    return async () => value
  }

  const declarativeNetRequest = {
    updateDynamicRules: resolved(undefined),
    updateSessionRules: resolved(undefined),
    getDynamicRules: resolved([]),
    getSessionRules: resolved([]),
    getAvailableStaticRuleCount: resolved(5000),
    getDisabledRules: resolved([]),
    getEnabledRulesets: resolved(['ruleset_1']),
    updateEnabledRulesets: resolved(undefined),
    isRegexSupported: resolved({ isSupported: true }),
    onRuleMatchedDebug: createEvent(),
  }

  const webRequest = {
    onBeforeSendHeaders: createEvent(),
    onHeadersReceived: createEvent(),
    onBeforeRequest: createEvent(),
    onCompleted: createEvent(),
    onErrorOccurred: createEvent(),
  }

  const permissions = {
    contains: resolved(true),
    request: resolved(true),
    getAll: resolved({ permissions: [], origins: [] }),
    remove: resolved(true),
    onAdded: createEvent(),
    onRemoved: createEvent(),
  }

  const windows = {
    update: resolved({}),
    getCurrent: async () => ({ id: 1 }),
    getAll: async () => [{ id: 1 }],
    create: resolved({ id: 1 }),
    WINDOW_ID_CURRENT: -2,
  }

  const alarms = {
    create: () => {},
    clear: resolved(true),
    get: resolved(undefined),
    getAll: resolved([]),
    onAlarm: createEvent(),
  }

  const scripting = {
    executeScript: resolved([]),
    insertCSS: resolved(''),
    removeCSS: resolved(undefined),
  }

  const runtimeEvents = {
    onMessage: createEvent(),
    onConnect: createEvent(),
    onInstalled: createEvent(),
    onStartup: createEvent(),
    onSuspend: createEvent(),
    onSuspendCanceled: createEvent(),
    onUpdateAvailable: createEvent(),
    onExternalMessage: createEvent(),
    onConnectExternal: createEvent(),
  }

/* ── 运行环境接口 ── */

  function normalizeLanguage(language) {
    if (!language)
      return 'en'
    const lower = language.toLowerCase()
    if (lower.startsWith('zh-hant') || lower === 'zh-tw' || lower === 'zh-hk')
      return 'zh-TW'
    if (lower.startsWith('zh'))
      return 'zh-CN'
    return language
  }

  function createRuntimeFacade(role) {
    const isContent = role === 'content'
    const runtime = {
      id: IB_RUNTIME_ID,
      lastError: undefined,
      getURL: assetUrl,
      getManifest: () => ({
        manifest_version: 3,
        name: 'Ibili',
        version: VERSION,
        description: 'Ibili · Bilibili enhancement suite for every device.',
        homepage_url: 'https://github.com/ElioXBlaze/Ibili',
      }),
      getBrowserInfo: async () => ({ name: 'safari', version: '18.0', buildID: '' }),
      sendMessage(message) {
        if (isContent)
          return dispatchMessage(bgMessageEvent, message, contentSender())
        return dispatchMessage(csMessageEvent, message, backgroundSender())
      },
      connect(info) {
        const name = typeof info === 'string' ? info : info?.name || ''
        const pair = createPortPair(name, contentSender())
        setTimeout(() => bgConnectEvent._emit(pair.backgroundPort), 0)
        return pair.contentPort
      },
      onMessage: isContent ? csMessageEvent : bgMessageEvent,
      onConnect: bgConnectEvent,
      onConnectExternal: runtimeEvents.onConnectExternal,
      onMessageExternal: runtimeEvents.onExternalMessage,
      onInstalled: runtimeEvents.onInstalled,
      onStartup: runtimeEvents.onStartup,
      onSuspend: runtimeEvents.onSuspend,
      onSuspendCanceled: runtimeEvents.onSuspendCanceled,
      onUpdateAvailable: runtimeEvents.onUpdateAvailable,
    }

    return {
      runtime,
      storage: {
        local: storageLocal,
        sync: storageSync,
        session: storageSession,
        managed: createStorageArea('managed'),
        onChanged,
      },
      tabs: createTabs(),
      cookies: createCookies(),
      permissions,
      declarativeNetRequest,
      webRequest,
      windows,
      alarms,
      scripting,
      i18n: {
        getUILanguage: () => normalizeLanguage(G.navigator.language || G.navigator.languages?.[0]),
        getAcceptLanguages: async () => [G.navigator.language || 'zh-CN'],
        detectLanguage: async text => ({ isReliable: false, languages: [{ language: normalizeLanguage(G.navigator.language), percentage: 100 }] }),
      },
      browserAction: { setBadgeText: async () => {}, setIcon: async () => {}, onClicked: createEvent() },
      action: { setBadgeText: async () => {}, setIcon: async () => {}, onClicked: createEvent() },
      management: { getSelf: async () => ({ id: IB_RUNTIME_ID, name: 'Ibili', version: VERSION }) },
    }
  }

/* ── 网络请求 ── */

// app.bilibili.com 等接口不下发 CORS 头，页面内直接 fetch 读不到响应；
// 有 GM_xmlhttpRequest 时改走它（不经过 CORS 限制，且同样带上站内 Cookie）。
  const GM_HOSTS = /^https?:\/\/(app|grpc|api\.live|api\.vc|passport)\.bilibili\.com\//i

  function headersToObject(headers) {
    const result = {}
    if (!headers)
      return result
    try {
      if (typeof headers.forEach === 'function') {
        headers.forEach((value, key) => {
          result[key] = value
        })
        return result
      }
      if (Array.isArray(headers)) {
        for (const pair of headers) {
          if (Array.isArray(pair) && pair.length >= 2)
            result[pair[0]] = pair[1]
        }
        return result
      }
      return { ...headers }
    }
    catch {
      return result
    }
  }

  const FORBIDDEN_HEADERS = new Set(['cookie', 'referer', 'origin', 'user-agent', 'host', 'content-length', 'connection'])

  function gmResponse(url, raw) {
    const headerList = String(raw.responseHeaders || '')
    const headers = new Headers()
    for (const line of headerList.split(/\r?\n/)) {
      const index = line.indexOf(':')
      if (index > 0)
        headers.append(line.slice(0, index).trim(), line.slice(index + 1).trim())
    }
    const body = raw.responseText ?? ''
    const response = {
      ok: raw.status >= 200 && raw.status < 300,
      status: raw.status,
      statusText: raw.statusText || '',
      url,
      headers,
      redirected: false,
      type: 'basic',
      bodyUsed: false,
      clone() {
        return gmResponse(url, raw)
      },
      async text() {
        return body
      },
      async json() {
        return JSON.parse(body)
      },
      async arrayBuffer() {
        return new TextEncoder().encode(body)
      },
      async blob() {
        return new Blob([body])
      },
    }
    return response
  }

  function gmFetch(url, init) {
    return new Promise((resolve, reject) => {
      const headers = headersToObject(init?.headers)
      for (const key of Object.keys(headers)) {
        if (FORBIDDEN_HEADERS.has(key.toLowerCase()))
          delete headers[key]
      }
      if (!headers.accept)
        headers.accept = '*/*'
      let finished = false
      const fail = (error) => {
        if (finished)
          return
        finished = true
        reject(error)
      }
      const success = (raw) => {
        if (finished)
          return
        finished = true
        resolve(gmResponse(url, raw))
      }
      try {
        const details = {
          method: (init?.method || 'GET').toUpperCase(),
          url,
          headers,
          data: init?.body === undefined || init?.body === null ? undefined : String(init.body),
          timeout: 30000,
          anonymous: false,
          onload: success,
          onerror: () => fail(new TypeError(`GM_xmlhttpRequest failed: ${url}`)),
          ontimeout: () => fail(new DOMException('Request timed out', 'TimeoutError')),
          onabort: () => fail(new DOMException('Request aborted', 'AbortError')),
        }
        const handle = GM_xmlhttpRequest(details)
        if (init?.signal) {
          if (init.signal.aborted)
            handle?.abort?.()
          else
            init.signal.addEventListener('abort', () => handle?.abort?.(), { once: true })
        }
      }
      catch (error) {
        fail(error)
      }
    })
  }

  const nativeFetch = typeof G.fetch === 'function' ? G.fetch.bind(G) : null
  G.__IB_NATIVE_FETCH__ = nativeFetch
  if (nativeFetch) {
    G.fetch = function ibFetch(input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || ''
        if (hasGMRequest && GM_HOSTS.test(url))
          return gmFetch(url, init)
      }
      catch {
// 落到原始 fetch
      }
      return nativeFetch(input, init)
    }
  }

/* ── 环境切换 ── */

  const facades = {
    background: createRuntimeFacade('background'),
    content: createRuntimeFacade('content'),
  }

  function setRole(role) {
    const facade = facades[role]
    G.browser = facade
    G.chrome = facade
    return facade
  }

  setRole('background')

// 脚本启动事件：启动监听注册后异步触发一次
  setTimeout(() => {
    runtimeEvents.onInstalled._emit({ reason: 'install', temporary: false })
    runtimeEvents.onStartup._emit()
  }, 0)

  return {
    setRole,
    events: { onChanged, bgMessageEvent, csMessageEvent, bgConnectEvent, runtimeEvents },
  }
}


  var bridge = installIbBridge(globalThis, __IB_ASSETS__, __IB_FLV_SOURCE__);

// document-start 可能早于 <html> 创建；等根节点出现再执行依赖 DOM 的部分。
  function whenDocumentElementReady(run) {
    if (document.documentElement) {
      run();
      return;
    }
    var observer = new MutationObserver(function () {
      if (document.documentElement) {
        observer.disconnect();
        run();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
    setTimeout(function () {
      if (!document.documentElement)
        return;
      try { observer.disconnect(); } catch (e) {}
      run();
    }, 0);
  }

// 1) 运行环境准备
  ;(function () {
var __create=Object.create;var __defProp=Object.defineProperty;var __getOwnPropDesc=Object.getOwnPropertyDescriptor;var __getOwnPropNames=Object.getOwnPropertyNames;var __getProtoOf=Object.getPrototypeOf,__hasOwnProp=Object.prototype.hasOwnProperty;var __commonJS=(cb,mod)=>function(){return mod||(0,cb[__getOwnPropNames(cb)[0]])((mod={exports:{}}).exports,mod),mod.exports};var __copyProps=(to,from,except,desc)=>{if(from&&typeof from=="object"||typeof from=="function")for(let key of __getOwnPropNames(from))!__hasOwnProp.call(to,key)&&key!==except&&__defProp(to,key,{get:()=>from[key],enumerable:!(desc=__getOwnPropDesc(from,key))||desc.enumerable});return to};var __toESM=(mod,isNodeMode,target)=>(target=mod!=null?__create(__getProtoOf(mod)):{},__copyProps(isNodeMode||!mod||!mod.__esModule?__defProp(target,"default",{value:mod,enumerable:!0}):target,mod));var require_runtime_bridge=__commonJS({"node_modules/.pnpm/ib-runtime/dist/bridge.js"(exports,module){"use strict";(function(global,factory){if(typeof define=="function"&&define.amd)define("ibRuntimeBridge",["module"],factory);else if(typeof exports<"u")factory(module);else{var mod={exports:{}};factory(mod),global.browser=mod.exports}})(typeof globalThis<"u"?globalThis:typeof self<"u"?self:exports,function(module2){"use strict";if(!(globalThis.chrome&&globalThis.chrome.runtime&&globalThis.chrome.runtime.id))throw new Error("This script should only be loaded in a browser extension.");if(globalThis.browser&&globalThis.browser.runtime&&globalThis.browser.runtime.id)module2.exports=globalThis.browser;else{let CHROME_SEND_MESSAGE_CALLBACK_NO_RESPONSE_MESSAGE="The message port closed before a response was received.",wrapAPIs=extensionAPIs=>{let apiMetadata={alarms:{clear:{minArgs:0,maxArgs:1},clearAll:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getAll:{minArgs:0,maxArgs:0}},bookmarks:{create:{minArgs:1,maxArgs:1},get:{minArgs:1,maxArgs:1},getChildren:{minArgs:1,maxArgs:1},getRecent:{minArgs:1,maxArgs:1},getSubTree:{minArgs:1,maxArgs:1},getTree:{minArgs:0,maxArgs:0},move:{minArgs:2,maxArgs:2},remove:{minArgs:1,maxArgs:1},removeTree:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1},update:{minArgs:2,maxArgs:2}},browserAction:{disable:{minArgs:0,maxArgs:1,fallbackToNoCallback:!0},enable:{minArgs:0,maxArgs:1,fallbackToNoCallback:!0},getBadgeBackgroundColor:{minArgs:1,maxArgs:1},getBadgeText:{minArgs:1,maxArgs:1},getPopup:{minArgs:1,maxArgs:1},getTitle:{minArgs:1,maxArgs:1},openPopup:{minArgs:0,maxArgs:0},setBadgeBackgroundColor:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setBadgeText:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setIcon:{minArgs:1,maxArgs:1},setPopup:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setTitle:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},browsingData:{remove:{minArgs:2,maxArgs:2},removeCache:{minArgs:1,maxArgs:1},removeCookies:{minArgs:1,maxArgs:1},removeDownloads:{minArgs:1,maxArgs:1},removeFormData:{minArgs:1,maxArgs:1},removeHistory:{minArgs:1,maxArgs:1},removeLocalStorage:{minArgs:1,maxArgs:1},removePasswords:{minArgs:1,maxArgs:1},removePluginData:{minArgs:1,maxArgs:1},settings:{minArgs:0,maxArgs:0}},commands:{getAll:{minArgs:0,maxArgs:0}},contextMenus:{remove:{minArgs:1,maxArgs:1},removeAll:{minArgs:0,maxArgs:0},update:{minArgs:2,maxArgs:2}},cookies:{get:{minArgs:1,maxArgs:1},getAll:{minArgs:1,maxArgs:1},getAllCookieStores:{minArgs:0,maxArgs:0},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}},devtools:{inspectedWindow:{eval:{minArgs:1,maxArgs:2,singleCallbackArg:!1}},panels:{create:{minArgs:3,maxArgs:3,singleCallbackArg:!0},elements:{createSidebarPane:{minArgs:1,maxArgs:1}}}},downloads:{cancel:{minArgs:1,maxArgs:1},download:{minArgs:1,maxArgs:1},erase:{minArgs:1,maxArgs:1},getFileIcon:{minArgs:1,maxArgs:2},open:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},pause:{minArgs:1,maxArgs:1},removeFile:{minArgs:1,maxArgs:1},resume:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1},show:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},extension:{isAllowedFileSchemeAccess:{minArgs:0,maxArgs:0},isAllowedIncognitoAccess:{minArgs:0,maxArgs:0}},history:{addUrl:{minArgs:1,maxArgs:1},deleteAll:{minArgs:0,maxArgs:0},deleteRange:{minArgs:1,maxArgs:1},deleteUrl:{minArgs:1,maxArgs:1},getVisits:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1}},i18n:{detectLanguage:{minArgs:1,maxArgs:1},getAcceptLanguages:{minArgs:0,maxArgs:0}},identity:{launchWebAuthFlow:{minArgs:1,maxArgs:1}},idle:{queryState:{minArgs:1,maxArgs:1}},management:{get:{minArgs:1,maxArgs:1},getAll:{minArgs:0,maxArgs:0},getSelf:{minArgs:0,maxArgs:0},setEnabled:{minArgs:2,maxArgs:2},uninstallSelf:{minArgs:0,maxArgs:1}},notifications:{clear:{minArgs:1,maxArgs:1},create:{minArgs:1,maxArgs:2},getAll:{minArgs:0,maxArgs:0},getPermissionLevel:{minArgs:0,maxArgs:0},update:{minArgs:2,maxArgs:2}},pageAction:{getPopup:{minArgs:1,maxArgs:1},getTitle:{minArgs:1,maxArgs:1},hide:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setIcon:{minArgs:1,maxArgs:1},setPopup:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setTitle:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},show:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},permissions:{contains:{minArgs:1,maxArgs:1},getAll:{minArgs:0,maxArgs:0},remove:{minArgs:1,maxArgs:1},request:{minArgs:1,maxArgs:1}},runtime:{getBackgroundPage:{minArgs:0,maxArgs:0},getPlatformInfo:{minArgs:0,maxArgs:0},openOptionsPage:{minArgs:0,maxArgs:0},requestUpdateCheck:{minArgs:0,maxArgs:0},sendMessage:{minArgs:1,maxArgs:3},sendNativeMessage:{minArgs:2,maxArgs:2},setUninstallURL:{minArgs:1,maxArgs:1}},sessions:{getDevices:{minArgs:0,maxArgs:1},getRecentlyClosed:{minArgs:0,maxArgs:1},restore:{minArgs:0,maxArgs:1}},storage:{local:{clear:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}},managed:{get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1}},sync:{clear:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}}},tabs:{captureVisibleTab:{minArgs:0,maxArgs:2},create:{minArgs:1,maxArgs:1},detectLanguage:{minArgs:0,maxArgs:1},discard:{minArgs:0,maxArgs:1},duplicate:{minArgs:1,maxArgs:1},executeScript:{minArgs:1,maxArgs:2},get:{minArgs:1,maxArgs:1},getCurrent:{minArgs:0,maxArgs:0},getZoom:{minArgs:0,maxArgs:1},getZoomSettings:{minArgs:0,maxArgs:1},goBack:{minArgs:0,maxArgs:1},goForward:{minArgs:0,maxArgs:1},highlight:{minArgs:1,maxArgs:1},insertCSS:{minArgs:1,maxArgs:2},move:{minArgs:2,maxArgs:2},query:{minArgs:1,maxArgs:1},reload:{minArgs:0,maxArgs:2},remove:{minArgs:1,maxArgs:1},removeCSS:{minArgs:1,maxArgs:2},sendMessage:{minArgs:2,maxArgs:3},setZoom:{minArgs:1,maxArgs:2},setZoomSettings:{minArgs:1,maxArgs:2},update:{minArgs:1,maxArgs:2}},topSites:{get:{minArgs:0,maxArgs:0}},webNavigation:{getAllFrames:{minArgs:1,maxArgs:1},getFrame:{minArgs:1,maxArgs:1}},webRequest:{handlerBehaviorChanged:{minArgs:0,maxArgs:0}},windows:{create:{minArgs:0,maxArgs:1},get:{minArgs:1,maxArgs:2},getAll:{minArgs:0,maxArgs:1},getCurrent:{minArgs:0,maxArgs:1},getLastFocused:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},update:{minArgs:2,maxArgs:2}}};if(Object.keys(apiMetadata).length===0)throw new Error("api-metadata.json has not been included in browser-polyfill");class DefaultWeakMap extends WeakMap{constructor(createItem,items=void 0){super(items),this.createItem=createItem}get(key){return this.has(key)||this.set(key,this.createItem(key)),super.get(key)}}let isThenable=value=>value&&typeof value=="object"&&typeof value.then=="function",makeCallback=(promise,metadata)=>(...callbackArgs)=>{extensionAPIs.runtime.lastError?promise.reject(new Error(extensionAPIs.runtime.lastError.message)):metadata.singleCallbackArg||callbackArgs.length<=1&&metadata.singleCallbackArg!==!1?promise.resolve(callbackArgs[0]):promise.resolve(callbackArgs)},pluralizeArguments=numArgs=>numArgs==1?"argument":"arguments",wrapAsyncFunction=(name,metadata)=>function(target,...args){if(args.length<metadata.minArgs)throw new Error(`Expected at least ${metadata.minArgs} ${pluralizeArguments(metadata.minArgs)} for ${name}(), got ${args.length}`);if(args.length>metadata.maxArgs)throw new Error(`Expected at most ${metadata.maxArgs} ${pluralizeArguments(metadata.maxArgs)} for ${name}(), got ${args.length}`);return new Promise((resolve,reject)=>{if(metadata.fallbackToNoCallback)try{target[name](...args,makeCallback({resolve,reject},metadata))}catch(cbError){console.warn(`${name} API method doesn't seem to support the callback parameter, falling back to call it without a callback: `,cbError),target[name](...args),metadata.fallbackToNoCallback=!1,metadata.noCallback=!0,resolve()}else metadata.noCallback?(target[name](...args),resolve()):target[name](...args,makeCallback({resolve,reject},metadata))})},wrapMethod=(target,method,wrapper)=>new Proxy(method,{apply(targetMethod,thisObj,args){return wrapper.call(thisObj,target,...args)}}),hasOwnProperty=Function.call.bind(Object.prototype.hasOwnProperty),wrapObject=(target,wrappers={},metadata={})=>{let cache=Object.create(null),handlers={has(proxyTarget2,prop){return prop in target||prop in cache},get(proxyTarget2,prop,receiver){if(prop in cache)return cache[prop];if(!(prop in target))return;let value=target[prop];if(typeof value=="function")if(typeof wrappers[prop]=="function")value=wrapMethod(target,target[prop],wrappers[prop]);else if(hasOwnProperty(metadata,prop)){let wrapper=wrapAsyncFunction(prop,metadata[prop]);value=wrapMethod(target,target[prop],wrapper)}else value=value.bind(target);else if(typeof value=="object"&&value!==null&&(hasOwnProperty(wrappers,prop)||hasOwnProperty(metadata,prop)))value=wrapObject(value,wrappers[prop],metadata[prop]);else if(hasOwnProperty(metadata,"*"))value=wrapObject(value,wrappers[prop],metadata["*"]);else return Object.defineProperty(cache,prop,{configurable:!0,enumerable:!0,get(){return target[prop]},set(value2){target[prop]=value2}}),value;return cache[prop]=value,value},set(proxyTarget2,prop,value,receiver){return prop in cache?cache[prop]=value:target[prop]=value,!0},defineProperty(proxyTarget2,prop,desc){return Reflect.defineProperty(cache,prop,desc)},deleteProperty(proxyTarget2,prop){return Reflect.deleteProperty(cache,prop)}},proxyTarget=Object.create(target);return new Proxy(proxyTarget,handlers)},wrapEvent=wrapperMap=>({addListener(target,listener,...args){target.addListener(wrapperMap.get(listener),...args)},hasListener(target,listener){return target.hasListener(wrapperMap.get(listener))},removeListener(target,listener){target.removeListener(wrapperMap.get(listener))}}),onRequestFinishedWrappers=new DefaultWeakMap(listener=>typeof listener!="function"?listener:function(req){let wrappedReq=wrapObject(req,{},{getContent:{minArgs:0,maxArgs:0}});listener(wrappedReq)}),onMessageWrappers=new DefaultWeakMap(listener=>typeof listener!="function"?listener:function(message,sender,sendResponse){let didCallSendResponse=!1,wrappedSendResponse,sendResponsePromise=new Promise(resolve=>{wrappedSendResponse=function(response){didCallSendResponse=!0,resolve(response)}}),result;try{result=listener(message,sender,wrappedSendResponse)}catch(err){result=Promise.reject(err)}let isResultThenable=result!==!0&&isThenable(result);if(result!==!0&&!isResultThenable&&!didCallSendResponse)return!1;let sendPromisedResult=promise=>{promise.then(msg=>{sendResponse(msg)},error=>{let message2;error&&(error instanceof Error||typeof error.message=="string")?message2=error.message:message2="An unexpected error occurred",sendResponse({__mozWebExtensionPolyfillReject__:!0,message:message2})}).catch(err=>{console.error("Failed to send onMessage rejected reply",err)})};return sendPromisedResult(isResultThenable?result:sendResponsePromise),!0}),wrappedSendMessageCallback=({reject,resolve},reply)=>{extensionAPIs.runtime.lastError?extensionAPIs.runtime.lastError.message===CHROME_SEND_MESSAGE_CALLBACK_NO_RESPONSE_MESSAGE?resolve():reject(new Error(extensionAPIs.runtime.lastError.message)):reply&&reply.__mozWebExtensionPolyfillReject__?reject(new Error(reply.message)):resolve(reply)},wrappedSendMessage=(name,metadata,apiNamespaceObj,...args)=>{if(args.length<metadata.minArgs)throw new Error(`Expected at least ${metadata.minArgs} ${pluralizeArguments(metadata.minArgs)} for ${name}(), got ${args.length}`);if(args.length>metadata.maxArgs)throw new Error(`Expected at most ${metadata.maxArgs} ${pluralizeArguments(metadata.maxArgs)} for ${name}(), got ${args.length}`);return new Promise((resolve,reject)=>{let wrappedCb=wrappedSendMessageCallback.bind(null,{resolve,reject});args.push(wrappedCb),apiNamespaceObj.sendMessage(...args)})},staticWrappers={devtools:{network:{onRequestFinished:wrapEvent(onRequestFinishedWrappers)}},runtime:{onMessage:wrapEvent(onMessageWrappers),onMessageExternal:wrapEvent(onMessageWrappers),sendMessage:wrappedSendMessage.bind(null,"sendMessage",{minArgs:1,maxArgs:3})},tabs:{sendMessage:wrappedSendMessage.bind(null,"sendMessage",{minArgs:2,maxArgs:3})}},settingMetadata={clear:{minArgs:1,maxArgs:1},get:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}};return apiMetadata.privacy={network:{"*":settingMetadata},services:{"*":settingMetadata},websites:{"*":settingMetadata}},wrapObject(extensionAPIs,staticWrappers,apiMetadata)};module2.exports=wrapAPIs(chrome)}})}});var require_crypt=__commonJS({"node_modules/.pnpm/crypt@0.0.2/node_modules/crypt/crypt.js"(exports,module){"use strict";(function(){var base64map="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",crypt={rotl:function(n,b){return n<<b|n>>>32-b},rotr:function(n,b){return n<<32-b|n>>>b},endian:function(n){if(n.constructor==Number)return crypt.rotl(n,8)&16711935|crypt.rotl(n,24)&4278255360;for(var i=0;i<n.length;i++)n[i]=crypt.endian(n[i]);return n},randomBytes:function(n){for(var bytes=[];n>0;n--)bytes.push(Math.floor(Math.random()*256));return bytes},bytesToWords:function(bytes){for(var words=[],i=0,b=0;i<bytes.length;i++,b+=8)words[b>>>5]|=bytes[i]<<24-b%32;return words},wordsToBytes:function(words){for(var bytes=[],b=0;b<words.length*32;b+=8)bytes.push(words[b>>>5]>>>24-b%32&255);return bytes},bytesToHex:function(bytes){for(var hex=[],i=0;i<bytes.length;i++)hex.push((bytes[i]>>>4).toString(16)),hex.push((bytes[i]&15).toString(16));return hex.join("")},hexToBytes:function(hex){for(var bytes=[],c=0;c<hex.length;c+=2)bytes.push(parseInt(hex.substr(c,2),16));return bytes},bytesToBase64:function(bytes){for(var base64=[],i=0;i<bytes.length;i+=3)for(var triplet=bytes[i]<<16|bytes[i+1]<<8|bytes[i+2],j=0;j<4;j++)i*8+j*6<=bytes.length*8?base64.push(base64map.charAt(triplet>>>6*(3-j)&63)):base64.push("=");return base64.join("")},base64ToBytes:function(base64){base64=base64.replace(/[^A-Z0-9+\/]/ig,"");for(var bytes=[],i=0,imod4=0;i<base64.length;imod4=++i%4)imod4!=0&&bytes.push((base64map.indexOf(base64.charAt(i-1))&Math.pow(2,-2*imod4+8)-1)<<imod4*2|base64map.indexOf(base64.charAt(i))>>>6-imod4*2);return bytes}};module.exports=crypt})()}});var require_charenc=__commonJS({"node_modules/.pnpm/charenc@0.0.2/node_modules/charenc/charenc.js"(exports,module){"use strict";var charenc={utf8:{stringToBytes:function(str){return charenc.bin.stringToBytes(unescape(encodeURIComponent(str)))},bytesToString:function(bytes){return decodeURIComponent(escape(charenc.bin.bytesToString(bytes)))}},bin:{stringToBytes:function(str){for(var bytes=[],i=0;i<str.length;i++)bytes.push(str.charCodeAt(i)&255);return bytes},bytesToString:function(bytes){for(var str=[],i=0;i<bytes.length;i++)str.push(String.fromCharCode(bytes[i]));return str.join("")}}};module.exports=charenc}});var require_is_buffer=__commonJS({"node_modules/.pnpm/is-buffer@1.1.6/node_modules/is-buffer/index.js"(exports,module){"use strict";module.exports=function(obj){return obj!=null&&(isBuffer(obj)||isSlowBuffer(obj)||!!obj._isBuffer)};function isBuffer(obj){return!!obj.constructor&&typeof obj.constructor.isBuffer=="function"&&obj.constructor.isBuffer(obj)}function isSlowBuffer(obj){return typeof obj.readFloatLE=="function"&&typeof obj.slice=="function"&&isBuffer(obj.slice(0,0))}}});var require_md5=__commonJS({"node_modules/.pnpm/md5@2.3.0/node_modules/md5/md5.js"(exports,module){"use strict";(function(){var crypt=require_crypt(),utf8=require_charenc().utf8,isBuffer=require_is_buffer(),bin=require_charenc().bin,md53=function(message,options){message.constructor==String?options&&options.encoding==="binary"?message=bin.stringToBytes(message):message=utf8.stringToBytes(message):isBuffer(message)?message=Array.prototype.slice.call(message,0):!Array.isArray(message)&&message.constructor!==Uint8Array&&(message=message.toString());for(var m=crypt.bytesToWords(message),l=message.length*8,a=1732584193,b=-271733879,c=-1732584194,d=271733878,i=0;i<m.length;i++)m[i]=(m[i]<<8|m[i]>>>24)&16711935|(m[i]<<24|m[i]>>>8)&4278255360;m[l>>>5]|=128<<l%32,m[(l+64>>>9<<4)+14]=l;for(var FF=md53._ff,GG=md53._gg,HH=md53._hh,II=md53._ii,i=0;i<m.length;i+=16){var aa=a,bb=b,cc=c,dd=d;a=FF(a,b,c,d,m[i+0],7,-680876936),d=FF(d,a,b,c,m[i+1],12,-389564586),c=FF(c,d,a,b,m[i+2],17,606105819),b=FF(b,c,d,a,m[i+3],22,-1044525330),a=FF(a,b,c,d,m[i+4],7,-176418897),d=FF(d,a,b,c,m[i+5],12,1200080426),c=FF(c,d,a,b,m[i+6],17,-1473231341),b=FF(b,c,d,a,m[i+7],22,-45705983),a=FF(a,b,c,d,m[i+8],7,1770035416),d=FF(d,a,b,c,m[i+9],12,-1958414417),c=FF(c,d,a,b,m[i+10],17,-42063),b=FF(b,c,d,a,m[i+11],22,-1990404162),a=FF(a,b,c,d,m[i+12],7,1804603682),d=FF(d,a,b,c,m[i+13],12,-40341101),c=FF(c,d,a,b,m[i+14],17,-1502002290),b=FF(b,c,d,a,m[i+15],22,1236535329),a=GG(a,b,c,d,m[i+1],5,-165796510),d=GG(d,a,b,c,m[i+6],9,-1069501632),c=GG(c,d,a,b,m[i+11],14,643717713),b=GG(b,c,d,a,m[i+0],20,-373897302),a=GG(a,b,c,d,m[i+5],5,-701558691),d=GG(d,a,b,c,m[i+10],9,38016083),c=GG(c,d,a,b,m[i+15],14,-660478335),b=GG(b,c,d,a,m[i+4],20,-405537848),a=GG(a,b,c,d,m[i+9],5,568446438),d=GG(d,a,b,c,m[i+14],9,-1019803690),c=GG(c,d,a,b,m[i+3],14,-187363961),b=GG(b,c,d,a,m[i+8],20,1163531501),a=GG(a,b,c,d,m[i+13],5,-1444681467),d=GG(d,a,b,c,m[i+2],9,-51403784),c=GG(c,d,a,b,m[i+7],14,1735328473),b=GG(b,c,d,a,m[i+12],20,-1926607734),a=HH(a,b,c,d,m[i+5],4,-378558),d=HH(d,a,b,c,m[i+8],11,-2022574463),c=HH(c,d,a,b,m[i+11],16,1839030562),b=HH(b,c,d,a,m[i+14],23,-35309556),a=HH(a,b,c,d,m[i+1],4,-1530992060),d=HH(d,a,b,c,m[i+4],11,1272893353),c=HH(c,d,a,b,m[i+7],16,-155497632),b=HH(b,c,d,a,m[i+10],23,-1094730640),a=HH(a,b,c,d,m[i+13],4,681279174),d=HH(d,a,b,c,m[i+0],11,-358537222),c=HH(c,d,a,b,m[i+3],16,-722521979),b=HH(b,c,d,a,m[i+6],23,76029189),a=HH(a,b,c,d,m[i+9],4,-640364487),d=HH(d,a,b,c,m[i+12],11,-421815835),c=HH(c,d,a,b,m[i+15],16,530742520),b=HH(b,c,d,a,m[i+2],23,-995338651),a=II(a,b,c,d,m[i+0],6,-198630844),d=II(d,a,b,c,m[i+7],10,1126891415),c=II(c,d,a,b,m[i+14],15,-1416354905),b=II(b,c,d,a,m[i+5],21,-57434055),a=II(a,b,c,d,m[i+12],6,1700485571),d=II(d,a,b,c,m[i+3],10,-1894986606),c=II(c,d,a,b,m[i+10],15,-1051523),b=II(b,c,d,a,m[i+1],21,-2054922799),a=II(a,b,c,d,m[i+8],6,1873313359),d=II(d,a,b,c,m[i+15],10,-30611744),c=II(c,d,a,b,m[i+6],15,-1560198380),b=II(b,c,d,a,m[i+13],21,1309151649),a=II(a,b,c,d,m[i+4],6,-145523070),d=II(d,a,b,c,m[i+11],10,-1120210379),c=II(c,d,a,b,m[i+2],15,718787259),b=II(b,c,d,a,m[i+9],21,-343485551),a=a+aa>>>0,b=b+bb>>>0,c=c+cc>>>0,d=d+dd>>>0}return crypt.endian([a,b,c,d])};md53._ff=function(a,b,c,d,x,s,t){var n=a+(b&c|~b&d)+(x>>>0)+t;return(n<<s|n>>>32-s)+b},md53._gg=function(a,b,c,d,x,s,t){var n=a+(b&d|c&~d)+(x>>>0)+t;return(n<<s|n>>>32-s)+b},md53._hh=function(a,b,c,d,x,s,t){var n=a+(b^c^d)+(x>>>0)+t;return(n<<s|n>>>32-s)+b},md53._ii=function(a,b,c,d,x,s,t){var n=a+(c^(b|~d))+(x>>>0)+t;return(n<<s|n>>>32-s)+b},md53._blocksize=16,md53._digestsize=16,module.exports=function(message,options){if(message==null)throw new Error("Illegal argument "+message);var digestbytes=crypt.wordsToBytes(md53(message,options));return options&&options.asBytes?digestbytes:options&&options.asString?bin.bytesToString(digestbytes):crypt.bytesToHex(digestbytes)}})()}});var import_runtime_bridge19=__toESM(require_runtime_bridge(),1);var IB_RUNTIME_HOSTS=["www.bilibili.com","search.bilibili.com","t.bilibili.com","space.bilibili.com","message.bilibili.com","member.bilibili.com","account.bilibili.com","www.hdslb.com","passport.bilibili.com","music.bilibili.com"],IB_RUNTIME_MATCHES=IB_RUNTIME_HOSTS.map(host=>`*://${host}/*`);var IB_RUNTIME_PING="ib:runtime:ping",IB_RUNTIME_PONG="ib:runtime:ready",REFRESH_ALL_IB_RUNTIME_TABS="ib:runtime:refresh",IB_RUNTIME_COMMIT=void 0;function isContentScriptPong(value){if(typeof value!="object"||value===null)return!1;let pong=value;return pong.type===IB_RUNTIME_PONG&&typeof pong.name=="string"&&pong.name.length>0&&typeof pong.runtimeUrl=="string"&&pong.runtimeUrl.length>0&&typeof pong.version=="string"&&pong.version.length>0&&(pong.commit===void 0||typeof pong.commit=="string"&&/^[\da-f]{40,64}$/i.test(pong.commit))}var IB_RUNTIME_HOST_SET=new Set(IB_RUNTIME_HOSTS);function isContentScriptTargetUrl(value){if(!value)return!1;try{let url=new URL(value);return url.protocol!=="http:"&&url.protocol!=="https:"||!IB_RUNTIME_HOST_SET.has(url.hostname)?!1:url.hostname!=="www.bilibili.com"||!url.pathname.startsWith("/match/game")&&!url.pathname.startsWith("/toy")}catch{return!1}}var BILIBILI_DESKTOP_USER_AGENT="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";function getBilibiliDesktopNavigatorValues(originalUserAgent){let firefoxVersion=originalUserAgent.match(/\bFirefox\/([\d.]+)/)?.[1];return firefoxVersion?{userAgent:`Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${originalUserAgent.match(/\brv:([\d.]+)/)?.[1]??firefoxVersion}) Gecko/20100101 Firefox/${firefoxVersion}`,appVersion:"5.0 (Windows)",platform:"Win32",oscpu:"Windows NT 10.0; Win64; x64"}:{userAgent:BILIBILI_DESKTOP_USER_AGENT,appVersion:BILIBILI_DESKTOP_USER_AGENT.replace(/^Mozilla\//,""),platform:"Win32"}}function isBilibiliWwwUrl(value){try{return new URL(value).hostname==="www.bilibili.com"}catch{return!1}}function isPreventMobileRedirectEnabled(value){if(typeof value=="string")try{return isPreventMobileRedirectEnabled(JSON.parse(value))}catch{return!1}return typeof value=="object"&&value!==null&&value.preventMobileRedirect===!0}var import_runtime_bridge=__toESM(require_runtime_bridge(),1),GET_BROWSER_INFO_MESSAGE="getBrowserInfo",browserMatchers=[{name:"Microsoft Edge",pattern:/Edg(?:A|iOS)?\/([\d.]+)/i},{name:"Opera",pattern:/(?:OPR|Opera|OPiOS)[/ ]([\d.]+)/i},{name:"Samsung Internet",pattern:/SamsungBrowser\/([\d.]+)/i},{name:"Vivaldi",pattern:/Vivaldi\/([\d.]+)/i},{name:"Yandex Browser",pattern:/YaBrowser\/([\d.]+)/i},{name:"Firefox",pattern:/(?:Firefox|FxiOS)\/([\d.]+)/i},{name:"Google Chrome",pattern:/(?:Chrome|CriOS)\/([\d.]+)/i},{name:"Apple Safari",pattern:/Version\/([\d.]+)\s[^\r\n]*Safari/i},{name:"Chromium",pattern:/Chromium\/([\d.]+)/i}];function normalizeBrandName(brand){let normalizedBrand=brand.toLowerCase();return normalizedBrand.includes("microsoft edge")?"Microsoft Edge":normalizedBrand.includes("google chrome")?"Google Chrome":normalizedBrand.includes("opera")?"Opera":normalizedBrand==="chromium"?"Chromium":null}function selectMoreSpecificVersion(currentVersion,candidateVersion){if(!currentVersion)return candidateVersion;let currentParts=currentVersion.split(".").length;return candidateVersion.split(".").length>currentParts?candidateVersion:currentVersion}function parseBrowserInfo(userAgent=navigator.userAgent){for(let{name,pattern}of browserMatchers){let match=userAgent.match(pattern);if(match)return{name,version:match[1]}}return{name:null,version:null}}async function getBrowserInfo(){let fallbackInfo=parseBrowserInfo(),userAgentData=navigator.userAgentData;if(!userAgentData)return fallbackInfo;let brands=userAgentData.brands,hasFullVersionList=!1;try{let highEntropyValues=await userAgentData.getHighEntropyValues?.(["fullVersionList"]);highEntropyValues?.fullVersionList?.length&&(brands=highEntropyValues.fullVersionList,hasFullVersionList=!0)}catch{}let matchingBrand=brands.find(({brand})=>normalizeBrandName(brand)===fallbackInfo.name);if(matchingBrand)return{name:fallbackInfo.name,version:hasFullVersionList?matchingBrand.version:selectMoreSpecificVersion(fallbackInfo.version,matchingBrand.version)};if(fallbackInfo.name)return fallbackInfo;let recognizedBrand=brands.find(({brand})=>normalizeBrandName(brand));return recognizedBrand?{name:normalizeBrandName(recognizedBrand.brand),version:recognizedBrand.version}:fallbackInfo}async function getExtensionBrowserInfo(){try{let runtimeInfo=await import_runtime_bridge.default.runtime.getBrowserInfo?.();if(runtimeInfo?.name)return{name:runtimeInfo.name,version:runtimeInfo.version||null}}catch{}return getBrowserInfo()}var import_runtime_bridge3=__toESM(require_runtime_bridge(),1);var API_REQUEST_PORT="ib-api-request";function waitWithSignal(task,signal){return signal?new Promise((resolve,reject)=>{let abort=()=>reject(signal.reason??new DOMException("Request aborted","AbortError"));signal.aborted?abort():signal.addEventListener("abort",abort,{once:!0}),task.then(resolve,reject).finally(()=>signal.removeEventListener("abort",abort))}):task}var import_runtime_bridge2=__toESM(require_runtime_bridge(),1);function getBaseRefreshPromptCopy(locale,currentVersion){let normalizedLocale=locale.toLowerCase();return normalizedLocale==="cmn-TW".toLowerCase()||normalizedLocale==="jyut"||normalizedLocale.startsWith("zh-tw")||normalizedLocale.startsWith("zh-hk")?{currentVersion,refreshAllMessage:REFRESH_ALL_IB_RUNTIME_TABS,refreshAll:"\u91CD\u65B0\u6574\u7406\u5168\u90E8\u9801\u9762",refreshAllHint:"\u91CD\u65B0\u6574\u7406\u6240\u6709\u8996\u7A97\u4E2D Ibili \u652F\u63F4\u7684 B \u7AD9\u9801\u9762",refreshingAll:"\u6B63\u5728\u91CD\u65B0\u6574\u7406\u2026",refresh:"\u91CD\u65B0\u6574\u7406",later:"\u7A0D\u5F8C",missingTitle:"Ibili \u9700\u8981\u91CD\u65B0\u6574\u7406\u9801\u9762",missingDescription:"\u64F4\u5145\u529F\u80FD\u5DF2\u91CD\u65B0\u8F09\u5165\u3002\u91CD\u65B0\u6574\u7406\u9801\u9762\u4EE5\u6062\u5FA9\u5B8C\u6574\u6A23\u5F0F\u8207\u529F\u80FD\u3002",updatedTitle:"Ibili \u5DF2\u66F4\u65B0",updatedDescription:"\u76EE\u524D\u9801\u9762\u4ECD\u5728\u57F7\u884C\u820A\u7248\u672C\u3002\u91CD\u65B0\u6574\u7406\u5F8C\u5957\u7528 v{version}\u3002"}:normalizedLocale==="cmn-CN".toLowerCase()||normalizedLocale.startsWith("zh")?{currentVersion,refreshAllMessage:REFRESH_ALL_IB_RUNTIME_TABS,refreshAll:"\u5237\u65B0\u5168\u90E8\u9875\u9762",refreshAllHint:"\u5237\u65B0\u6240\u6709\u7A97\u53E3\u4E2D Ibili \u652F\u6301\u7684 B \u7AD9\u9875\u9762",refreshingAll:"\u6B63\u5728\u5237\u65B0\u2026",refresh:"\u5237\u65B0",later:"\u7A0D\u540E",missingTitle:"Ibili \u9700\u8981\u5237\u65B0\u9875\u9762",missingDescription:"\u6269\u5C55\u5DF2\u91CD\u65B0\u52A0\u8F7D\u3002\u5237\u65B0\u9875\u9762\u4EE5\u6062\u590D\u5B8C\u6574\u6837\u5F0F\u548C\u529F\u80FD\u3002",updatedTitle:"Ibili \u5DF2\u66F4\u65B0",updatedDescription:"\u5F53\u524D\u9875\u9762\u4ECD\u5728\u8FD0\u884C\u65E7\u7248\u672C\u3002\u5237\u65B0\u540E\u5E94\u7528 v{version}\u3002"}:normalizedLocale.startsWith("ja")?{currentVersion,refreshAllMessage:REFRESH_ALL_IB_RUNTIME_TABS,refreshAll:"\u3059\u3079\u3066\u518D\u8AAD\u307F\u8FBC\u307F",refreshAllHint:"\u3059\u3079\u3066\u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u3067 Ibili \u304C\u5BFE\u5FDC\u3059\u308B Bilibili \u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F",refreshingAll:"\u518D\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026",refresh:"\u518D\u8AAD\u307F\u8FBC\u307F",later:"\u5F8C\u3067",missingTitle:"Ibili \u306E\u518D\u8AAD\u307F\u8FBC\u307F\u304C\u5FC5\u8981\u3067\u3059",missingDescription:"\u62E1\u5F35\u6A5F\u80FD\u304C\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u3001\u30B9\u30BF\u30A4\u30EB\u3068\u6A5F\u80FD\u3092\u5FA9\u5143\u3057\u3066\u304F\u3060\u3055\u3044\u3002",updatedTitle:"Ibili \u304C\u66F4\u65B0\u3055\u308C\u307E\u3057\u305F",updatedDescription:"\u3053\u306E\u30DA\u30FC\u30B8\u3067\u306F\u53E4\u3044\u30D0\u30FC\u30B8\u30E7\u30F3\u304C\u5B9F\u884C\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066 v{version} \u3092\u9069\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002"}:normalizedLocale.startsWith("ko")?{currentVersion,refreshAllMessage:REFRESH_ALL_IB_RUNTIME_TABS,refreshAll:"\uBAA8\uB4E0 \uD398\uC774\uC9C0 \uC0C8\uB85C\uACE0\uCE68",refreshAllHint:"\uBAA8\uB4E0 \uCC3D\uC5D0\uC11C Ibili\uC774 \uC9C0\uC6D0\uD558\uB294 Bilibili \uD398\uC774\uC9C0 \uC0C8\uB85C\uACE0\uCE68",refreshingAll:"\uC0C8\uB85C\uACE0\uCE68 \uC911\u2026",refresh:"\uC0C8\uB85C\uACE0\uCE68",later:"\uB098\uC911\uC5D0",missingTitle:"Ibili \uD398\uC774\uC9C0 \uC0C8\uB85C\uACE0\uCE68 \uD544\uC694",missingDescription:"\uD655\uC7A5 \uD504\uB85C\uADF8\uB7A8\uC774 \uB2E4\uC2DC \uB85C\uB4DC\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC804\uCCB4 \uC2A4\uD0C0\uC77C\uACFC \uAE30\uB2A5\uC744 \uBCF5\uC6D0\uD558\uB824\uBA74 \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.",updatedTitle:"Ibili \uC5C5\uB370\uC774\uD2B8\uB428",updatedDescription:"\uC774 \uD398\uC774\uC9C0\uB294 \uC774\uC804 \uBC84\uC804\uC744 \uC2E4\uD589 \uC911\uC785\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68\uD558\uC5EC v{version}\uC744 \uC801\uC6A9\uD558\uC138\uC694."}:{currentVersion,refreshAllMessage:REFRESH_ALL_IB_RUNTIME_TABS,refreshAll:"Refresh all pages",refreshAllHint:"Refresh Bilibili pages supported by Ibili in all windows",refreshingAll:"Refreshing\u2026",refresh:"Refresh",later:"Later",missingTitle:"Ibili needs a page refresh",missingDescription:"The script was reloaded. Refresh this page to restore all styles and features.",updatedTitle:"Ibili was updated",updatedDescription:"This page is still running an older version. Refresh to apply v{version}."}}var refreshReasonCopies={"zh-CN":{title:"Ibili \u8FDE\u63A5\u9700\u8981\u6062\u590D",details:"\u67E5\u770B\u539F\u56E0\u4E0E\u8BCA\u65AD\u8BE6\u60C5",labels:{reason:"\u68C0\u6D4B\u7ED3\u679C",pageVersion:"\u9875\u9762\u7248\u672C",extensionVersion:"\u5F53\u524D\u7248\u672C",attempts:"\u68C0\u6D4B\u6B21\u6570",failure:"\u68C0\u6D4B\u95EE\u9898",copy:"\u590D\u5236\u8BCA\u65AD\u4FE1\u606F",copied:"\u5DF2\u590D\u5236\uFF0C\u53EF\u7C98\u8D34\u5230\u53CD\u9988\u4E2D",copyFailed:"\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5"},failures:{timeout:"\u7B49\u5F85\u9875\u9762\u56DE\u5E94\u8D85\u65F6","receiver-missing":"\u672A\u80FD\u5EFA\u7ACB\u8FDE\u63A5","invalid-response":"\u6536\u5230\u7684\u56DE\u5E94\u65E0\u6CD5\u8BC6\u522B","message-error":"\u53D1\u9001\u6216\u63A5\u6536\u6D88\u606F\u65F6\u51FA\u9519"},recurring:"\u5237\u65B0\u540E\u4ECD\u6709\u5F02\u5E38\uFF1A\u8BF7\u68C0\u67E5\u6269\u5C55\u7684\u7AD9\u70B9\u8BBF\u95EE\u6743\u9650\uFF1B\u82E5\u88C5\u6709\u6B63\u5F0F\u7248\u548C\u5F00\u53D1\u7248\uFF0C\u8BF7\u53EA\u542F\u7528\u4E00\u4EFD\uFF1B\u4E5F\u53EF\u5728\u6269\u5C55\u7BA1\u7406\u9875\u91CD\u65B0\u542F\u7528\u6269\u5C55\u540E\u91CD\u8BD5\u3002",reasons:{"extension-reloaded":"Ibili \u5DF2\u91CD\u65B0\u52A0\u8F7D\uFF0C\u5F53\u524D\u9875\u9762\u4E0E\u6269\u5C55\u7684\u65E7\u8FDE\u63A5\u5DF2\u5931\u6548\u3002\u8BF7\u5237\u65B0\u9875\u9762\u6062\u590D\u529F\u80FD\u3002","version-mismatch":"\u5F53\u524D\u9875\u9762\u4F7F\u7528\u7684 Ibili \u7248\u672C\u4E0E\u5DF2\u5B89\u88C5\u7248\u672C\u4E0D\u540C\uFF0C\u5237\u65B0\u540E\u52A0\u8F7D\u5F53\u524D\u7248\u672C\u3002","identity-mismatch":"\u5F53\u524D\u9875\u9762\u4E2D\u7684 Ibili \u4E0E\u6B63\u5728\u8FD0\u884C\u7684\u6269\u5C55\u4E0D\u5339\u914D\u3002\u8BF7\u5237\u65B0\u9875\u9762\uFF1B\u5982\u679C\u540C\u65F6\u542F\u7528\u4E86\u591A\u4E2A\u7248\u672C\uFF0C\u8BF7\u53EA\u4FDD\u7559\u4E00\u4E2A\u3002","legacy-content-script":"\u5F53\u524D\u9875\u9762\u4F7F\u7528\u7684 Ibili \u901A\u4FE1\u65B9\u5F0F\u8F83\u65E7\uFF0C\u65E0\u6CD5\u786E\u8BA4\u7248\u672C\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u3002","content-script-unreachable":"\u591A\u6B21\u5C1D\u8BD5\u4ECD\u65E0\u6CD5\u8FDE\u63A5\u672C\u9875\u7684 Ibili\uFF0C\u53EF\u80FD\u5C1A\u672A\u542F\u52A8\u6216\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u91CD\u8BD5\u3002","content-script-check-failed":"\u672C\u9875\u7684 Ibili \u591A\u6B21\u68C0\u67E5\u672A\u6B63\u5E38\u56DE\u5E94\uFF0C\u53EF\u80FD\u662F\u9875\u9762\u5FD9\u788C\u6216\u8FD0\u884C\u5F02\u5E38\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u6216\u5237\u65B0\u3002","context-invalidated":"\u5F53\u524D\u9875\u9762\u4E0E Ibili \u7684\u8FDE\u63A5\u5DF2\u5931\u6548\uFF0C\u53EF\u80FD\u53D1\u751F\u5728\u6269\u5C55\u66F4\u65B0\u3001\u91CD\u65B0\u52A0\u8F7D\u6216\u91CD\u65B0\u542F\u7528\u4E4B\u540E\uFF0C\u8BF7\u5237\u65B0\u6062\u590D\u8FDE\u63A5\u3002","background-unreachable":"\u591A\u6B21\u5C1D\u8BD5\u4ECD\u65E0\u6CD5\u8FDE\u63A5 Ibili \u540E\u53F0\uFF0C\u539F\u56E0\u6682\u4E0D\u660E\u786E\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF1B\u6301\u7EED\u51FA\u73B0\u65F6\uFF0C\u8BF7\u68C0\u67E5\u6269\u5C55\u662F\u5426\u6B63\u5E38\u542F\u7528\u3002"}},"zh-TW":{title:"Ibili \u9023\u7DDA\u9700\u8981\u6062\u5FA9",details:"\u67E5\u770B\u539F\u56E0\u8207\u8A3A\u65B7\u8A73\u60C5",labels:{reason:"\u5075\u6E2C\u7D50\u679C",pageVersion:"\u9801\u9762\u4E2D\u7684\u7248\u672C",extensionVersion:"\u76EE\u524D\u64F4\u5145\u529F\u80FD\u7248\u672C",attempts:"\u5DF2\u5617\u8A66\u5075\u6E2C\u6B21\u6578",failure:"\u5075\u6E2C\u6642\u9047\u5230\u7684\u554F\u984C",copy:"\u8907\u88FD\u8A3A\u65B7\u8CC7\u8A0A",copied:"\u5DF2\u8907\u88FD\uFF0C\u53EF\u8CBC\u5230\u56DE\u5831\u4E2D",copyFailed:"\u8907\u88FD\u5931\u6557\uFF0C\u8ACB\u91CD\u8A66"},failures:{timeout:"\u7B49\u5F85\u9801\u9762\u56DE\u61C9\u903E\u6642","receiver-missing":"\u672A\u80FD\u5EFA\u7ACB\u9023\u7DDA","invalid-response":"\u6536\u5230\u7684\u56DE\u61C9\u7121\u6CD5\u8FA8\u8B58","message-error":"\u50B3\u9001\u6216\u63A5\u6536\u8A0A\u606F\u6642\u767C\u751F\u932F\u8AA4"},recurring:"\u91CD\u65B0\u6574\u7406\u5F8C\u4ECD\u6709\u7570\u5E38\uFF1A\u8ACB\u6AA2\u67E5\u64F4\u5145\u529F\u80FD\u7684\u7DB2\u7AD9\u5B58\u53D6\u6B0A\u9650\uFF1B\u82E5\u5B89\u88DD\u4E86\u6B63\u5F0F\u7248\u548C\u958B\u767C\u7248\uFF0C\u8ACB\u53EA\u555F\u7528\u4E00\u4EFD\uFF1B\u4E5F\u53EF\u5728\u64F4\u5145\u529F\u80FD\u7BA1\u7406\u9801\u91CD\u65B0\u555F\u7528\u5F8C\u91CD\u8A66\u3002",reasons:{"extension-reloaded":"Ibili \u5DF2\u91CD\u65B0\u8F09\u5165\uFF0C\u76EE\u524D\u9801\u9762\u8207\u64F4\u5145\u529F\u80FD\u7684\u820A\u9023\u7DDA\u5DF2\u5931\u6548\u3002\u8ACB\u91CD\u65B0\u6574\u7406\u9801\u9762\u4EE5\u6062\u5FA9\u529F\u80FD\u3002","version-mismatch":"\u9801\u9762\u8173\u672C\u8207\u5DF2\u5B89\u88DD\u64F4\u5145\u529F\u80FD\u7684\u7248\u672C\u4E0D\u4E00\u81F4\u3002\u8ACB\u91CD\u65B0\u6574\u7406\uFF1B\u82E5\u4ECD\u63D0\u793A\uFF0C\u8ACB\u91CD\u65B0\u5B89\u88DD\u5B8C\u6574\u7684\u64F4\u5145\u529F\u80FD\u5957\u4EF6\u3002","identity-mismatch":"\u9801\u9762\u8173\u672C\u8207\u76EE\u524D\u64F4\u5145\u529F\u80FD\u7684\u5B89\u88DD\u8EAB\u5206\u4E0D\u4E00\u81F4\u3002\u91CD\u65B0\u6574\u7406\u5F8C\u4ECD\u51FA\u73FE\u6642\uFF0C\u8ACB\u6AA2\u67E5\u662F\u5426\u540C\u6642\u555F\u7528\u4E86\u958B\u767C\u7248\u6216\u53E6\u4E00\u4EFD\u5B89\u88DD\u3002","legacy-content-script":"\u9801\u9762\u4F7F\u7528\u820A\u7684\u901A\u8A0A\u5354\u5B9A\uFF0C\u7121\u6CD5\u78BA\u8A8D\u8173\u672C\u7248\u672C\u3002\u8ACB\u91CD\u65B0\u6574\u7406\u4EE5\u8F09\u5165\u76EE\u524D\u8173\u672C\u3002","content-script-unreachable":"\u591A\u6B21\u5075\u6E2C\u4ECD\u627E\u4E0D\u5230\u9801\u9762\u8173\u672C\u7684\u901A\u8A0A\u63A5\u6536\u7AEF\u3002\u8173\u672C\u53EF\u80FD\u5C1A\u672A\u555F\u52D5\u3001\u555F\u52D5\u5931\u6557\u6216\u56E0\u64F4\u5145\u529F\u80FD\u91CD\u8F09\u5931\u6548\uFF1B\u8ACB\u91CD\u65B0\u6574\u7406\u4E26\u6AA2\u67E5\u7DB2\u7AD9\u5B58\u53D6\u6B0A\u9650\u3002","content-script-check-failed":"\u591A\u6B21\u5075\u6E2C\u4ECD\u672A\u6536\u5230\u6709\u6548\u7684\u9801\u9762\u8173\u672C\u56DE\u61C9\u3002\u53EF\u80FD\u662F\u9801\u9762\u5FD9\u788C\u3001\u901A\u8A0A\u4E2D\u65B7\u6216\u8173\u672C\u7570\u5E38\uFF0C\u66AB\u6642\u7121\u6CD5\u78BA\u8A8D\u662F\u7248\u672C\u554F\u984C\u3002\u8ACB\u7A0D\u5F8C\u91CD\u8A66\u6216\u91CD\u65B0\u6574\u7406\u3002","context-invalidated":"\u700F\u89BD\u5668\u56DE\u5831\u6B64\u9801\u9762\u7684\u64F4\u5145\u529F\u80FD\u9023\u7DDA\u5DF2\u5931\u6548\uFF0C\u5E38\u898B\u65BC\u66F4\u65B0\u3001\u91CD\u8F09\u6216\u505C\u7528\u5F8C\u91CD\u65B0\u555F\u7528\u3002\u8ACB\u91CD\u65B0\u6574\u7406\u4EE5\u5EFA\u7ACB\u65B0\u9023\u7DDA\u3002","background-unreachable":"\u591A\u6B21\u91CD\u8A66\u5F8C\u4ECD\u7121\u6CD5\u9023\u63A5\u64F4\u5145\u529F\u80FD\u80CC\u666F\u7A0B\u5F0F\uFF0C\u66AB\u6642\u7121\u6CD5\u78BA\u8A8D\u539F\u56E0\u3002\u8ACB\u7A0D\u5F8C\u91CD\u8A66\uFF1B\u82E5\u6301\u7E8C\u51FA\u73FE\uFF0C\u8ACB\u6AA2\u67E5\u64F4\u5145\u529F\u80FD\u72C0\u614B\u5F8C\u91CD\u65B0\u6574\u7406\u3002"}},en:{title:"Ibili connection needs recovery",details:"View reason and diagnostic details",labels:{reason:"What we found",pageVersion:"Version on this page",extensionVersion:"Current script version",attempts:"Checks attempted",failure:"Problem during the check",copy:"Copy diagnostic info",copied:"Copied \u2014 paste into your report",copyFailed:"Copy failed. Try again"},failures:{timeout:"The page took too long to respond","receiver-missing":"Could not establish a connection","invalid-response":"The response could not be understood","message-error":"An error occurred while sending or receiving a message"},recurring:"Still failing after a refresh: check site access, enable only one copy if multiple versions are installed, or re-enable the script and try again.",reasons:{"extension-reloaded":"Ibili was reloaded, so this page\u2019s previous connection to the script is no longer available. Refresh the page to restore its features.","version-mismatch":"The page script and installed version differ. Refresh to load the current version. If this persists, reinstall the complete package.","identity-mismatch":"The page script and current installation have different identities. If refreshing does not help, check for another enabled copy or development edition.","legacy-content-script":"The page uses an older communication protocol, so its script version cannot be verified. Refresh to load the current script.","content-script-unreachable":"Repeated checks found no page-script message receiver. The script may not have started, may have failed, or may have been invalidated by a reload. Refresh and check site access.","content-script-check-failed":"Repeated checks received no valid page-script response. The page may be busy, communication may have stopped, or the script may have failed. A version issue is not confirmed. Try later or refresh.","context-invalidated":"The browser reports that this page\u2019s script connection is invalid. This can follow an script update, reload, or disable/re-enable. Refresh to establish a new connection.","background-unreachable":"The script service could not be reached after several attempts; the cause is not yet known. Try later. If this persists, check the script status and refresh."}},ja:{title:"Ibili \u306E\u63A5\u7D9A\u3092\u5FA9\u65E7\u3057\u3066\u304F\u3060\u3055\u3044",details:"\u539F\u56E0\u3068\u8A3A\u65AD\u60C5\u5831\u3092\u8868\u793A",labels:{reason:"\u78BA\u8A8D\u7D50\u679C",pageVersion:"\u30DA\u30FC\u30B8\u306E\u30D0\u30FC\u30B8\u30E7\u30F3",extensionVersion:"\u73FE\u5728\u306E\u62E1\u5F35\u6A5F\u80FD\u30D0\u30FC\u30B8\u30E7\u30F3",attempts:"\u78BA\u8A8D\u56DE\u6570",failure:"\u78BA\u8A8D\u4E2D\u306E\u554F\u984C",copy:"\u8A3A\u65AD\u60C5\u5831\u3092\u30B3\u30D4\u30FC",copied:"\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\u3002\u5831\u544A\u306B\u8CBC\u308A\u4ED8\u3051\u3066\u304F\u3060\u3055\u3044",copyFailed:"\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044"},failures:{timeout:"\u30DA\u30FC\u30B8\u306E\u5FDC\u7B54\u304C\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u3057\u307E\u3057\u305F","receiver-missing":"\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F","invalid-response":"\u5FDC\u7B54\u3092\u8A8D\u8B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F","message-error":"\u30E1\u30C3\u30BB\u30FC\u30B8\u306E\u9001\u53D7\u4FE1\u4E2D\u306B\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F"},recurring:"\u518D\u8AAD\u307F\u8FBC\u307F\u5F8C\u3082\u767A\u751F\u3059\u308B\u5834\u5408\u306F\u3001\u30B5\u30A4\u30C8\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u6A29\u9650\u3092\u78BA\u8A8D\u3057\u3001\u6B63\u5F0F\u7248\u3068\u958B\u767A\u7248\u3092\u540C\u6642\u306B\u6709\u52B9\u306B\u305B\u305A\u3001\u62E1\u5F35\u6A5F\u80FD\u3092\u6709\u52B9\u306B\u3057\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002",reasons:{"extension-reloaded":"Ibili \u304C\u518D\u8AAD\u307F\u8FBC\u307F\u3055\u308C\u3001\u3053\u306E\u30DA\u30FC\u30B8\u3068\u62E1\u5F35\u6A5F\u80FD\u306E\u4EE5\u524D\u306E\u63A5\u7D9A\u304C\u5931\u52B9\u3057\u307E\u3057\u305F\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u6A5F\u80FD\u3092\u5FA9\u65E7\u3057\u3066\u304F\u3060\u3055\u3044\u3002","version-mismatch":"\u30DA\u30FC\u30B8\u306E\u30B9\u30AF\u30EA\u30D7\u30C8\u3068\u62E1\u5F35\u6A5F\u80FD\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u304C\u7570\u306A\u308A\u307E\u3059\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u5F8C\u3082\u7D9A\u304F\u5834\u5408\u306F\u3001\u5B8C\u5168\u306A\u30D1\u30C3\u30B1\u30FC\u30B8\u3092\u518D\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u3066\u304F\u3060\u3055\u3044\u3002","identity-mismatch":"\u30DA\u30FC\u30B8\u306E\u30B9\u30AF\u30EA\u30D7\u30C8\u3068\u62E1\u5F35\u6A5F\u80FD\u306E\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u8B58\u5225\u60C5\u5831\u304C\u7570\u306A\u308A\u307E\u3059\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u5F8C\u3082\u7D9A\u304F\u5834\u5408\u306F\u3001\u958B\u767A\u7248\u306A\u3069\u5225\u306E\u30B3\u30D4\u30FC\u304C\u6709\u52B9\u306B\u306A\u3063\u3066\u3044\u306A\u3044\u304B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002","legacy-content-script":"\u30DA\u30FC\u30B8\u304C\u53E4\u3044\u901A\u4FE1\u65B9\u5F0F\u3092\u4F7F\u7528\u3057\u3066\u3044\u308B\u305F\u3081\u3001\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002","content-script-unreachable":"\u8907\u6570\u56DE\u78BA\u8A8D\u3057\u307E\u3057\u305F\u304C\u3001\u30DA\u30FC\u30B8\u30B9\u30AF\u30EA\u30D7\u30C8\u306E\u53D7\u4FE1\u5148\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u8D77\u52D5\u5F85\u3061\u3001\u8D77\u52D5\u5931\u6557\u3001\u63A5\u7D9A\u5931\u52B9\u306E\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u3068\u30B5\u30A4\u30C8\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u6A29\u9650\u306E\u78BA\u8A8D\u3092\u304A\u9858\u3044\u3057\u307E\u3059\u3002","content-script-check-failed":"\u8907\u6570\u56DE\u78BA\u8A8D\u3057\u3066\u3082\u6709\u52B9\u306A\u5FDC\u7B54\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30DA\u30FC\u30B8\u306E\u9AD8\u8CA0\u8377\u3001\u901A\u4FE1\u4E2D\u65AD\u3001\u30B9\u30AF\u30EA\u30D7\u30C8\u306E\u7570\u5E38\u304C\u8003\u3048\u3089\u308C\u307E\u3059\u3002\u30D0\u30FC\u30B8\u30E7\u30F3\u306E\u554F\u984C\u3068\u306F\u65AD\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002\u5F8C\u3067\u518D\u8A66\u884C\u3059\u308B\u304B\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002","context-invalidated":"\u30D6\u30E9\u30A6\u30B6\u30FC\u304C\u62E1\u5F35\u6A5F\u80FD\u306E\u63A5\u7D9A\u5931\u52B9\u3092\u5831\u544A\u3057\u307E\u3057\u305F\u3002\u66F4\u65B0\u3001\u518D\u8AAD\u307F\u8FBC\u307F\u3001\u518D\u6709\u52B9\u5316\u5F8C\u306A\u3069\u306B\u767A\u751F\u3057\u307E\u3059\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002","background-unreachable":"\u518D\u8A66\u884C\u5F8C\u3082\u62E1\u5F35\u6A5F\u80FD\u306E\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u306B\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3002\u539F\u56E0\u306F\u672A\u78BA\u8A8D\u3067\u3059\u3002\u5F8C\u3067\u518D\u8A66\u884C\u3057\u3001\u7D9A\u304F\u5834\u5408\u306F\u62E1\u5F35\u6A5F\u80FD\u306E\u72B6\u614B\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002"}},ko:{title:"Ibili \uC5F0\uACB0 \uBCF5\uAD6C \uD544\uC694",details:"\uC6D0\uC778 \uBC0F \uC9C4\uB2E8 \uC815\uBCF4 \uBCF4\uAE30",labels:{reason:"\uD655\uC778 \uACB0\uACFC",pageVersion:"\uD398\uC774\uC9C0\uC758 \uBC84\uC804",extensionVersion:"\uD604\uC7AC \uD655\uC7A5 \uAE30\uB2A5 \uBC84\uC804",attempts:"\uD655\uC778 \uC2DC\uB3C4 \uD69F\uC218",failure:"\uD655\uC778 \uC911 \uBC1C\uC0DD\uD55C \uBB38\uC81C",copy:"\uC9C4\uB2E8 \uC815\uBCF4 \uBCF5\uC0AC",copied:"\uBCF5\uC0AC\uB428. \uD53C\uB4DC\uBC31\uC5D0 \uBD99\uC5EC\uB123\uC73C\uC138\uC694",copyFailed:"\uBCF5\uC0AC \uC2E4\uD328. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694"},failures:{timeout:"\uD398\uC774\uC9C0 \uC751\uB2F5 \uB300\uAE30 \uC2DC\uAC04\uC774 \uCD08\uACFC\uB418\uC5C8\uC2B5\uB2C8\uB2E4","receiver-missing":"\uC5F0\uACB0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4","invalid-response":"\uC751\uB2F5\uC744 \uC778\uC2DD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4","message-error":"\uBA54\uC2DC\uC9C0\uB97C \uBCF4\uB0B4\uAC70\uB098 \uBC1B\uB294 \uC911 \uC624\uB958\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4"},recurring:"\uC0C8\uB85C\uACE0\uCE68 \uD6C4\uC5D0\uB3C4 \uACC4\uC18D\uB418\uBA74 \uC0AC\uC774\uD2B8 \uC811\uADFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uACE0, \uC815\uC2DD \uBC84\uC804\uACFC \uAC1C\uBC1C \uBC84\uC804 \uC911 \uD558\uB098\uB9CC \uD65C\uC131\uD654\uD558\uAC70\uB098 \uD655\uC7A5 \uAE30\uB2A5\uC744 \uB2E4\uC2DC \uD65C\uC131\uD654\uD574 \uBCF4\uC138\uC694.",reasons:{"extension-reloaded":"Ibili\uC774 \uB2E4\uC2DC \uB85C\uB4DC\uB418\uC5B4 \uC774 \uD398\uC774\uC9C0\uC640 \uD655\uC7A5 \uAE30\uB2A5\uC758 \uC774\uC804 \uC5F0\uACB0\uC774 \uB04A\uC5B4\uC84C\uC2B5\uB2C8\uB2E4. \uAE30\uB2A5\uC744 \uBCF5\uAD6C\uD558\uB824\uBA74 \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","version-mismatch":"\uD398\uC774\uC9C0 \uC2A4\uD06C\uB9BD\uD2B8\uC640 \uC124\uCE58\uB41C \uD655\uC7A5 \uAE30\uB2A5\uC758 \uBC84\uC804\uC774 \uB2E4\uB985\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68 \uD6C4\uC5D0\uB3C4 \uACC4\uC18D\uB418\uBA74 \uC804\uCCB4 \uD328\uD0A4\uC9C0\uB97C \uB2E4\uC2DC \uC124\uCE58\uD558\uC138\uC694.","identity-mismatch":"\uD398\uC774\uC9C0 \uC2A4\uD06C\uB9BD\uD2B8\uC640 \uD655\uC7A5 \uAE30\uB2A5\uC758 \uC124\uCE58 \uC815\uBCF4\uAC00 \uB2E4\uB985\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68 \uD6C4\uC5D0\uB3C4 \uACC4\uC18D\uB418\uBA74 \uB2E4\uB978 \uC0AC\uBCF8\uC774\uB098 \uAC1C\uBC1C \uBC84\uC804\uC774 \uD568\uAED8 \uD65C\uC131\uD654\uB418\uC5B4 \uC788\uB294\uC9C0 \uD655\uC778\uD558\uC138\uC694.","legacy-content-script":"\uD398\uC774\uC9C0\uAC00 \uC774\uC804 \uD1B5\uC2E0 \uBC29\uC2DD\uC744 \uC0AC\uC6A9\uD558\uC5EC \uC2A4\uD06C\uB9BD\uD2B8 \uBC84\uC804\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","content-script-unreachable":"\uC5EC\uB7EC \uBC88 \uD655\uC778\uD574\uB3C4 \uD398\uC774\uC9C0 \uC2A4\uD06C\uB9BD\uD2B8\uC758 \uBA54\uC2DC\uC9C0 \uC218\uC2E0\uCC98\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC2DC\uC791 \uC9C0\uC5F0, \uC2DC\uC791 \uC2E4\uD328 \uB610\uB294 \uC5F0\uACB0 \uBB34\uD6A8\uD654\uC77C \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC0C8\uB85C\uACE0\uCE68\uD558\uACE0 \uC0AC\uC774\uD2B8 \uC811\uADFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","content-script-check-failed":"\uC5EC\uB7EC \uBC88 \uD655\uC778\uD574\uB3C4 \uC720\uD6A8\uD55C \uC751\uB2F5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0 \uACFC\uBD80\uD558, \uD1B5\uC2E0 \uC911\uB2E8 \uB610\uB294 \uC2A4\uD06C\uB9BD\uD2B8 \uC624\uB958\uC77C \uC218 \uC788\uC73C\uBA70 \uBC84\uC804 \uBB38\uC81C\uB85C \uB2E8\uC815\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uB098\uC911\uC5D0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uAC70\uB098 \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","context-invalidated":"\uBE0C\uB77C\uC6B0\uC800\uAC00 \uC774 \uD398\uC774\uC9C0\uC758 \uD655\uC7A5 \uAE30\uB2A5 \uC5F0\uACB0\uC774 \uBB34\uD6A8\uD654\uB418\uC5C8\uB2E4\uACE0 \uC54C\uB838\uC2B5\uB2C8\uB2E4. \uC5C5\uB370\uC774\uD2B8, \uB2E4\uC2DC \uB85C\uB4DC \uB610\uB294 \uC7AC\uD65C\uC131\uD654 \uD6C4 \uBC1C\uC0DD\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uD398\uC774\uC9C0\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","background-unreachable":"\uC5EC\uB7EC \uBC88 \uC7AC\uC2DC\uB3C4\uD574\uB3C4 \uD655\uC7A5 \uAE30\uB2A5 \uBC31\uADF8\uB77C\uC6B4\uB4DC\uC5D0 \uC5F0\uACB0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC6D0\uC778\uC740 \uC544\uC9C1 \uD655\uC778\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. \uB098\uC911\uC5D0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uACE0, \uACC4\uC18D\uB418\uBA74 \uD655\uC7A5 \uAE30\uB2A5 \uC0C1\uD0DC\uB97C \uD655\uC778\uD55C \uB4A4 \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694."}}};function getRefreshPromptCopy(locale,currentVersion,diagnostic){let copy={...getBaseRefreshPromptCopy(locale,currentVersion),currentCommit:IB_RUNTIME_COMMIT};if(!diagnostic)return copy;let normalized=locale.toLowerCase(),language=normalized==="cmn-TW".toLowerCase()||normalized==="jyut"||normalized.startsWith("zh-tw")||normalized.startsWith("zh-hk")?"zh-TW":normalized==="cmn-CN".toLowerCase()||normalized.startsWith("zh")?"zh-CN":normalized.startsWith("ja")?"ja":normalized.startsWith("ko")?"ko":"en",reasonCopy=refreshReasonCopies[language];return{...copy,diagnostic,reasonTitle:diagnostic.reason==="version-mismatch"?copy.missingTitle:reasonCopy.title,reasonDescription:reasonCopy.reasons[diagnostic.reason],reloadedDescription:reasonCopy.reasons["extension-reloaded"],versionMismatchDescription:reasonCopy.reasons["version-mismatch"],detailsLabel:reasonCopy.details,detailLabels:reasonCopy.labels,failureDescription:diagnostic.failure?reasonCopy.failures[diagnostic.failure]:void 0,recurringDescription:reasonCopy.recurring}}function getStoredLanguage(value){let storedSettings=value;if(typeof storedSettings=="string")try{storedSettings=JSON.parse(storedSettings)}catch{return}if(typeof storedSettings!="object"||storedSettings===null||Array.isArray(storedSettings))return;let language=storedSettings.language;return typeof language=="string"&&language?language:void 0}async function getRefreshPromptLocale(){try{let stored=await import_runtime_bridge2.default.storage.local.get("settings"),storedLanguage=getStoredLanguage(stored.settings);if(storedLanguage)return storedLanguage}catch{}try{return import_runtime_bridge2.default.i18n.getUILanguage()}catch{return globalThis.navigator?.language||"en"}}function showRefreshPrompt(...args){let[initialCopy,expectedUrl]=args;if(expectedUrl&&location.href!==expectedUrl)return;let copy=initialCopy,ibContainer=document.querySelector("#ib"),runningVersion=ibContainer?.dataset.version,runningCommit=ibContainer?.dataset.commit,update=copy.diagnostic?.update;if(copy.diagnostic?.source==="background"&&copy.diagnostic.reason==="content-script-unreachable"&&update&&update.version===copy.currentVersion&&update.commit===copy.currentCommit&&performance.timeOrigin>0&&performance.timeOrigin<update.at){let changed=update.previousVersion&&update.previousVersion!==copy.currentVersion||runningVersion&&runningVersion!==copy.currentVersion;copy={...copy,diagnostic:{...copy.diagnostic,reason:changed?"version-mismatch":"extension-reloaded"},reasonDescription:changed?copy.versionMismatchDescription:copy.reloadedDescription}}let refreshAttemptKey="ib:refresh:attempt",recordRefreshAttempt=promptHost=>{try{sessionStorage.setItem(refreshAttemptKey,JSON.stringify({version:promptHost.dataset.promptVersion,commit:promptHost.dataset.promptCommit,runtimeUrl:promptHost.dataset.runtimeUrl,at:Date.now()}))}catch{}},bindRefreshAll=promptHost=>{let button=promptHost.shadowRoot?.querySelector("[data-refresh-all]");promptHost.shadowRoot?.querySelector("[data-refresh-status]")?.remove(),button&&(button.onclick=async event=>{if(!(!event.isTrusted||button.disabled)){button.disabled=!0,button.textContent=copy.refreshingAll,recordRefreshAttempt(promptHost);try{let extensionGlobal=globalThis,extensionApi=extensionGlobal.browser??extensionGlobal.chrome;if(!extensionApi?.runtime)throw new Error("Script runtime unavailable");let result=await extensionApi.runtime.sendMessage({type:copy.refreshAllMessage});if(typeof result?.failed!="number")throw new Error("Invalid refresh response");result.failed>0&&console.warn("[Ibili] Some pages could not be refreshed.",result.failed)}catch(error){console.warn("[Ibili] Failed to refresh all pages.",error)}finally{button.disabled=!1,button.textContent=copy.refreshAll}}})},promptId="ib:refresh:required",existingPrompt=document.getElementById(promptId);existingPrompt&&copy.diagnostic?.source==="background"&&bindRefreshAll(existingPrompt);let health=globalThis.__IB_REFRESH_HEALTH__;if(copy.diagnostic?.source==="background"&&health&&Date.now()-health.checkedAt<1e4&&(!update||health.checkedAt>=update.at)&&health.runtimeUrl===copy.diagnostic.expected?.runtimeUrl&&health.name===copy.diagnostic.expected?.name&&health.version===copy.diagnostic.expected?.version)return;if(existingPrompt){let sameCommit=(existingPrompt.dataset.promptCommit??"")===(copy.currentCommit??"");if(existingPrompt.dataset.dismissedVersion===copy.currentVersion&&sameCommit)return;let reasonPriority={"context-invalidated":1,"extension-reloaded":2,"legacy-content-script":2,"version-mismatch":3,"identity-mismatch":3},hasMoreSpecificReason=(reasonPriority[copy.diagnostic?.reason??""]??0)>(reasonPriority[existingPrompt.dataset.reason??""]??0);if(!existingPrompt.hidden&&!hasMoreSpecificReason&&sameCommit&&existingPrompt.dataset.promptVersion===copy.currentVersion&&existingPrompt.shadowRoot?.querySelector("[data-refresh-all]"))return;let existingShadow=existingPrompt.shadowRoot;(!existingShadow?.querySelector(".prompt > .header")||!existingShadow.querySelector(".actions > button")||!existingShadow.querySelector(".actions > [data-refresh-all]")||!existingShadow.querySelector(".actions > .primary"))&&(existingPrompt.remove(),existingPrompt=null)}let versionChanged=!!(runningVersion&&runningVersion!==copy.currentVersion),pageUsesDarkTheme=document.documentElement.classList.contains("dark")||document.documentElement.classList.contains("bili_dark")||document.body?.classList.contains("dark")===!0,theme=ibContainer?ibContainer.classList.contains("dark")?"dark":"light":pageUsesDarkTheme||matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",edgeOffset=matchMedia("(max-width: 560px)").matches?"16px":"24px",host=existingPrompt??document.createElement("div");host.id=promptId,host.hidden=!1,host.dataset.theme=theme,host.dataset.promptVersion=copy.currentVersion,host.dataset.promptCommit=copy.currentCommit??"",host.dataset.reason=copy.diagnostic?.reason??"unknown",host.dataset.source=copy.diagnostic?.source??"unknown",host.dataset.runtimeUrl=copy.diagnostic?.expected?.runtimeUrl??"",host.style.setProperty("all","initial","important"),host.style.setProperty("position","fixed","important"),host.style.setProperty("left",edgeOffset,"important"),host.style.setProperty("bottom",edgeOffset,"important"),host.style.setProperty("z-index","2147483647","important"),host.style.setProperty("display","block","important");let themeSource=ibContainer??document.documentElement,themeStyles=getComputedStyle(themeSource);["--ib-theme-color","--ib-theme-color-80","--ib-theme-color-40","--ib-dark-base-color","--ib-text-1","--ib-text-2","--ib-border-color","--ib-elevated","--ib-elevated-solid","--ib-elevated-solid-hover","--ib-fill-1","--ib-fill-2","--ib-filter-glass-1","--ib-radius","--ib-panel-radius","--ib-interactive-radius","--ib-font-size-control","--ib-font-size-title","--ib-line-height-control","--ib-line-height-title","--ib-font-weight-regular","--ib-font-weight-semibold","--ib-space-2","--ib-space-3","--ib-space-1","--ib-control-height","--ib-control-item-padding-x","--ib-duration-fast","--ib-duration-moderate","--ib-ease-emphasized","--ib-ease-standard","--ib-shadow-3","--ib-shadow-edge-glow-1"].forEach(property=>{let value=themeStyles.getPropertyValue(property).trim();value&&host.style.setProperty(property,value)}),themeStyles.fontFamily&&host.style.setProperty("font-family",themeStyles.fontFamily,"important");let shadow=host.shadowRoot??host.attachShadow({mode:"open"}),style=shadow.querySelector("style")??document.createElement("style");style.textContent=`
    /* Tokens are mirrored into an isolated Shadow DOM so styles stay consistent across re-renders. */
    :host {
      font-family: inherit;
    }
    :host([data-theme="light"]) {
      color-scheme: light;
    }
    :host([data-theme="dark"]) {
      color-scheme: dark;
    }
    .prompt {
      position: relative;
      box-sizing: border-box;
      width: min(360px, calc(100vw - ${edgeOffset} - ${edgeOffset}));
      max-height: calc(100dvh - ${edgeOffset} - ${edgeOffset});
      overflow-y: auto;
      overscroll-behavior: contain;
      min-height: 0;
      padding: var(--ib-space-3, 12px);
      color: var(--ib-text-1, #18191c);
      background: var(--ib-elevated-solid, rgb(255 255 255 / 96%));
      background: color-mix(in oklab, var(--ib-elevated-solid, white) 90%, transparent);
      border: 1px solid var(--ib-border-color, rgb(0 0 0 / 10%));
      border-radius: var(--ib-panel-radius, var(--ib-radius, 12px));
      box-shadow: var(--ib-shadow-edge-glow-1, 0 0 0 transparent), var(--ib-shadow-3, 0 8px 30px rgb(0 0 0 / 18%));
      backdrop-filter: var(--ib-filter-glass-1, blur(12px));
      animation: prompt-in var(--ib-duration-moderate, 300ms) var(--ib-ease-emphasized, ease) both;
      overflow-x: hidden;
    }
    .content {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: var(--ib-space-1, 4px);
    }
    .title {
      margin: 0;
      font-size: var(--ib-font-size-title, 15px);
      font-weight: var(--ib-font-weight-semibold, 600);
      line-height: var(--ib-line-height-title, 22px);
      overflow-wrap: anywhere;
    }
    .description {
      margin: 0;
      color: var(--ib-text-2, #61666d);
      font-size: var(--ib-font-size-control, 13px);
      font-weight: var(--ib-font-weight-regular, 400);
      line-height: var(--ib-line-height-control, 18px);
      overflow-wrap: anywhere;
    }
    details {
      margin-top: var(--ib-space-2, 8px);
      font-size: var(--ib-font-size-control, 13px);
      line-height: var(--ib-line-height-control, 18px);
      font-weight: var(--ib-font-weight-regular, 400);
    }
    summary {
      min-height: 24px;
      cursor: pointer;
    }
    summary:focus-visible,
    .diagnostic-copy:focus-visible {
      outline: 2px solid var(--ib-theme-color, #00aeec);
      outline-offset: 2px;
    }
    .diagnostic-lines {
      margin: var(--ib-space-2, 8px) 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .diagnostic-copy {
      display: inline-flex;
      align-items: center;
      min-height: 24px;
      color: inherit;
      font-weight: var(--ib-font-weight-regular, 400);
      text-decoration: underline;
      text-underline-offset: 2px;
      cursor: pointer;
    }
    .diagnostic-copy:hover {
      text-decoration-thickness: 2px;
    }
    .diagnostic-copy:active {
      opacity: 0.8;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--ib-space-2, 8px);
      margin-top: var(--ib-space-3, 12px);
    }
    button {
      appearance: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-height: var(--ib-control-height, 34px);
      max-width: 100%;
      overflow-wrap: anywhere;
      padding: 0 var(--ib-control-item-padding-x, 12px);
      color: var(--ib-text-1, #18191c);
      font: inherit;
      font-size: var(--ib-font-size-control, 13px);
      font-weight: var(--ib-font-weight-semibold, 600);
      line-height: var(--ib-line-height-control, 18px);
      background: transparent;
      border: 0;
      border-radius: var(--ib-interactive-radius, 8px);
      cursor: pointer;
      transition:
        background-color var(--ib-duration-moderate, 300ms) var(--ib-ease-standard, ease),
        transform var(--ib-duration-moderate, 300ms) var(--ib-ease-emphasized, ease);
    }
    button:hover:not(:disabled) {
      color: var(--ib-text-1, #18191c);
      background: var(--ib-fill-2, rgb(0 0 0 / 8%));
    }
    button:active:not(:disabled) {
      transform: scale(0.95);
    }
    button:focus-visible {
      outline: 2px solid var(--ib-theme-color-40, rgb(0 174 236 / 40%));
      outline-offset: 2px;
    }
    button:disabled {
      cursor: wait;
      opacity: 0.6;
    }
    .primary {
      color: white;
      background: var(--ib-theme-color, #00aeec);
    }
    .primary:hover {
      color: white;
      background: var(--ib-theme-color-80, var(--ib-theme-color, #00aeec));
    }
    :host([data-theme="dark"]) .prompt {
      color: var(--ib-text-1, #f1f2f3);
      background: var(--ib-elevated-solid, #2b2d31);
      background: color-mix(in oklab, var(--ib-elevated-solid, #2b2d31) 90%, transparent);
      border-color: var(--ib-border-color, rgb(255 255 255 / 12%));
      box-shadow: var(--ib-shadow-edge-glow-1, 0 0 0 transparent), var(--ib-shadow-3, 0 8px 30px rgb(0 0 0 / 38%));
    }
    :host([data-theme="dark"]) .description {
      color: var(--ib-text-2, #c9ccd0);
    }
    :host([data-theme="dark"]) button {
      color: var(--ib-text-2, #c9ccd0);
      border-color: var(--ib-border-color, rgb(255 255 255 / 14%));
    }
    :host([data-theme="dark"]) .primary,
    :host([data-theme="dark"]) .primary:hover {
      color: white;
    }
    :host([data-theme="dark"]) .primary {
      background: var(--ib-theme-color, #00aeec);
    }
    :host([data-theme="dark"]) .primary:hover {
      background: var(--ib-theme-color-80, var(--ib-theme-color, #00aeec));
    }
    @supports not (background: color-mix(in oklab, black, white)) {
      :host([data-theme="dark"]) .prompt {
        background: #2b2d31;
      }
    }
    @keyframes prompt-in {
      from {
        opacity: 0;
        filter: blur(3px);
        transform: translate3d(-18px, 4px, 0) scale(0.98);
      }
      to {
        opacity: 1;
        filter: blur(0);
        transform: translate3d(0, 0, 0) scale(1);
      }
    }
  `;let prompt=shadow.querySelector(".prompt")??document.createElement("aside");prompt.className="prompt",prompt.setAttribute("role","alert");let header=document.createElement("div");header.className="header";let content=document.createElement("div");content.className="content";let title=document.createElement("p");title.className="title",title.textContent=copy.reasonTitle??(versionChanged?copy.updatedTitle:copy.missingTitle);let description=document.createElement("p");description.className="description",description.textContent=(copy.reasonDescription??(versionChanged?copy.updatedDescription:copy.missingDescription)).replace("{version}",copy.currentVersion);let recurring=!1;try{let previous=JSON.parse(sessionStorage.getItem(refreshAttemptKey)||"null");recurring=previous?.version===copy.currentVersion&&(previous?.commit??"")===(copy.currentCommit??"")&&previous?.runtimeUrl===host.dataset.runtimeUrl&&typeof previous.at=="number"&&Date.now()-previous.at<600*1e3}catch{}recurring&&copy.recurringDescription&&(description.textContent+=` ${copy.recurringDescription}`);let actions=prompt.querySelector(".actions")??document.createElement("div");actions.className="actions";let laterButton=actions.querySelector("button")??document.createElement("button");laterButton.type="button",laterButton.textContent=copy.later,existingPrompt||laterButton.addEventListener("click",()=>{host.dataset.dismissedVersion=host.dataset.promptVersion,host.hidden=!0,host.style.setProperty("display","none","important")});let refreshButton=actions.querySelector(".primary")??document.createElement("button");refreshButton.type="button",refreshButton.className="primary",refreshButton.textContent=copy.refresh,existingPrompt||refreshButton.addEventListener("click",()=>{recordRefreshAttempt(host),location.reload()});let refreshAllButton=actions.querySelector("[data-refresh-all]")??document.createElement("button");if(refreshAllButton.type="button",refreshAllButton.dataset.refreshAll="",refreshAllButton.disabled||(refreshAllButton.textContent=copy.refreshAll),refreshAllButton.title=copy.refreshAllHint,refreshAllButton.setAttribute("aria-label",`${copy.refreshAll}\uFF1A${copy.refreshAllHint}`),content.append(title,description),copy.diagnostic&&copy.detailLabels){let labels=copy.detailLabels,details=document.createElement("details"),summary=document.createElement("summary");summary.textContent=copy.detailsLabel??"Diagnostic details";let diagnosticList=document.createElement("p");diagnosticList.className="diagnostic-lines";let diagnosticLines=[],addDetail=(label,value)=>{value&&diagnosticLines.push(`${label}: ${value}`)},formatVersion=(version,commit)=>version?`v${version}${commit?` (${commit.slice(0,8)})`:""}`:void 0;copy.diagnostic.source==="background"&&addDetail(labels.extensionVersion,formatVersion(copy.diagnostic.expected?.version??copy.currentVersion,copy.currentCommit));let pageIdentity=copy.diagnostic.received,pageScript=copy.diagnostic.pageScript;pageScript&&addDetail(labels.extensionVersion,formatVersion(copy.currentVersion,copy.currentCommit)),addDetail(labels.pageVersion,pageScript?pageScript==="legacy"?void 0:formatVersion(pageScript.version,pageScript.commit):pageIdentity?formatVersion(pageIdentity.version,pageIdentity.commit):runningVersion?formatVersion(runningVersion,runningCommit):copy.diagnostic.source==="content-script"?formatVersion(copy.currentVersion,copy.currentCommit):void 0),addDetail(labels.reason,copy.reasonDescription),addDetail(labels.attempts,copy.diagnostic.attempts?.toString()),addDetail(labels.failure,copy.failureDescription),diagnosticList.textContent=diagnosticLines.join(`
`);let isolatedGlobal=globalThis,startupAutoReloadRecorded=!1;try{startupAutoReloadRecorded=!!sessionStorage.getItem("ib:startup:auto-reload")}catch{}let pageInjection={pageLoadingInjected:copy.diagnostic.pageInjection?.pageLoadingInjected??!!isolatedGlobal.__IB_PAGE_LOADING__,pageModuleInitialized:copy.diagnostic.pageInjection?.pageModuleInitialized??!!isolatedGlobal.__IB_PAGE_MODULE_READY__,hasIbHost:copy.diagnostic.pageInjection?.hasIbHost??!!ibContainer,startupAutoReloadAttempted:copy.diagnostic.pageInjection?.startupAutoReloadAttempted??(startupAutoReloadRecorded||void 0)},diagnosticText=JSON.stringify({reason:copy.diagnostic.reason,source:copy.diagnostic.source,attempts:copy.diagnostic.attempts,failure:copy.diagnostic.failure,update:copy.diagnostic.update,expected:copy.diagnostic.expected,received:copy.diagnostic.received,pageScript:copy.diagnostic.pageScript,pageInjection,runningVersion,runningCommit,promptVersion:copy.currentVersion,promptCommit:copy.currentCommit,repeatedAfterRefresh:recurring},null,2),copyLink=document.createElement("a");copyLink.href="#",copyLink.className="diagnostic-copy",copyLink.setAttribute("role","button"),copyLink.setAttribute("aria-live","polite"),copyLink.textContent=labels.copy,copyLink.addEventListener("keydown",event=>{event.key===" "&&(event.preventDefault(),copyLink.click())}),copyLink.addEventListener("click",async event=>{event.preventDefault();try{await navigator.clipboard.writeText(diagnosticText),copyLink.textContent=labels.copied}catch{copyLink.textContent=labels.copyFailed}}),details.append(summary,diagnosticList,copyLink),content.append(details)}header.append(content),existingPrompt?prompt.querySelector(".header").replaceWith(header):(actions.append(laterButton,refreshAllButton,refreshButton),prompt.append(header,actions),shadow.append(style,prompt),document.documentElement.appendChild(host)),bindRefreshAll(host)}function onMessage(type,handler){import_runtime_bridge3.default.runtime.onMessage.addListener((message,sender)=>{if(message?.type===type){let result=handler(message.data,sender);return result instanceof Promise?result:Promise.resolve(result)}return!1})}var import_runtime_bridge6=__toESM(require_runtime_bridge(),1);var APP_CLIENT_REQUEST="ib-app-client-request";var import_md5=__toESM(require_md5(),1);function appSign(params,appkey,appsec){params.appkey=appkey;let searchParams=new URLSearchParams(params);return searchParams.sort(),(0,import_md5.default)(searchParams.toString()+appsec)}var HDAppKey={appkey:"dfca71928277209b",appsec:"b5475a8825547a4fc26c7d518eaaa02e",mobiApp:"android_hd"};function signAppParams(params){let payload={};for(let[key,value]of Object.entries(params))value!=null&&value!==""&&(payload[key]=String(value));payload.ts||=Math.floor(Date.now()/1e3).toString();let sign=appSign(payload,HDAppKey.appkey,HDAppKey.appsec);return{...payload,sign}}var import_runtime_bridge5=__toESM(require_runtime_bridge(),1);var API_FAILURE_DIAGNOSTIC_MESSAGE="ib-api-failure-diagnostic",GET_HOST_PERMISSIONS_STATUS_MESSAGE="ib-get-host-permissions-status";var SENSITIVE_KEY_SOURCE=["(?:set-)?cookie","firefox-multi-account-cookie","sessdata","bili_jct","dedeuserid(?:__ckmd5)?","sid","buvid[\\w-]*","_uuid","b_lsid","b_nut","csrf(?:_token)?","[\\w-]*token","access_key","auth_code","appkey","appsec","sign","w_rid","wts","w_webid","dm_[\\w-]*","bili_ticket","ticket","v_voucher","wbi_img","img_url","sub_url","img_?key","sub_?key","x-bili-[\\w-]*","session_id","vmid","uniq_id","uname","email","tel","telephone","phone","keyword","last_showlist","last_clicklist"].join("|"),SENSITIVE_KEY_PATTERN=new RegExp(`^(?:${SENSITIVE_KEY_SOURCE})$`,"i"),QUERY_PAIR_PATTERN=new RegExp(`(^|[?&;\\s,"'])(${SENSITIVE_KEY_SOURCE})=[^&;\\s"',]*`,"gi"),JSON_PAIR_PATTERN=new RegExp(`"(${SENSITIVE_KEY_SOURCE})"\\s*:\\s*(?:"[^"]*"|-?\\d+(?:\\.\\d+)?)`,"gi"),COOKIE_HEADER_PATTERN=/\b((?:set-)?cookie)\s*:\s*[^\r\n]*/gi;function isSensitiveKey(key){return SENSITIVE_KEY_PATTERN.test(key)}function maskValue(value){return value==null||value===""?value:"*"}function sanitizeDiagnosticText(text,maxLength=1e3){let sanitized=text.replace(COOKIE_HEADER_PATTERN,"$1: *").replace(QUERY_PAIR_PATTERN,"$1$2=*").replace(JSON_PAIR_PATTERN,'"$1":"*"');return sanitized.length>maxLength?`${sanitized.slice(0,maxLength)}\u2026(+${sanitized.length-maxLength})`:sanitized}function sanitizeDiagnosticValue(value,depth=0){if(value==null||typeof value=="number"||typeof value=="boolean")return value;if(typeof value=="string")return sanitizeDiagnosticText(value);if(value instanceof URLSearchParams)return sanitizeDiagnosticValue(Object.fromEntries(value),depth);if(typeof value!="object")return String(value);if(depth>=6)return"\u2026";if(Array.isArray(value)){let items=value.slice(0,5).map(item=>sanitizeDiagnosticValue(item,depth+1));return value.length>5&&items.push(`\u2026(+${value.length-5})`),items}let entries=Object.entries(value),result={};for(let[key,item]of entries.slice(0,40))result[key]=isSensitiveKey(key)?maskValue(item):sanitizeDiagnosticValue(item,depth+1);return entries.length>40&&(result["\u2026"]=`+${entries.length-40}`),result}function sanitizeDiagnosticUrl(url){try{let{origin,pathname,searchParams}=new URL(url),hasParams=[...searchParams.keys()].length>0;return{url:`${origin}${pathname}`,params:hasParams?sanitizeDiagnosticValue(searchParams):void 0}}catch{return{url:sanitizeDiagnosticText(url)}}}function sanitizeDiagnosticBody(body){if(body!=null){if(typeof FormData<"u"&&body instanceof FormData){let fields={};return body.forEach((value,key)=>{fields[key]=typeof value=="string"?value:`[File ${value.size}]`}),sanitizeDiagnosticValue(fields)}if(typeof body!="string")return sanitizeDiagnosticValue(body);try{return sanitizeDiagnosticValue(JSON.parse(body))}catch{return/^[^=&\s]+=/.test(body)?sanitizeDiagnosticValue(new URLSearchParams(body)):sanitizeDiagnosticText(body)}}}var BILIBILI_RISK_CONTROL_CODES=[-352,-412,-509,-799];function normalizeCode(code){if(typeof code=="number"&&Number.isFinite(code))return code;if(typeof code=="string"&&code.trim()){let parsedCode=Number(code);if(Number.isFinite(parsedCode))return parsedCode}}function isRecord(value){return typeof value=="object"&&value!==null}function hasRiskVoucher(value){if(!isRecord(value))return!1;let voucher=value.v_voucher;return typeof voucher=="string"?voucher.trim().length>0:!!voucher}function hasRiskControlMessage(value){let message=value.message;return typeof message=="string"&&/风控|risk[\s-]*control|API返回了HTML/i.test(message)}function isBilibiliRiskControl(value){if(!isRecord(value))return!1;if(value.isRiskControl===!0||hasRiskControlMessage(value))return!0;let normalizedCode=normalizeCode(value.code);return normalizedCode!==void 0&&BILIBILI_RISK_CONTROL_CODES.includes(normalizedCode)?!0:hasRiskVoucher(value.data)}var import_runtime_bridge4=__toESM(require_runtime_bridge(),1);var BILIBILI_HOST_WILDCARD="https://*.bilibili.com/*",HDSLB_HOST_WILDCARD="https://*.hdslb.com/*",CORE_HOST_ORIGINS=["https://www.bilibili.com","https://api.bilibili.com","https://app.bilibili.com","https://api.live.bilibili.com"],MAX_EXTRA_ORIGINS=10;function formatHostPermissionMissingMessage(origin){return`Missing host permission for ${origin}`}var ApiHostPermissionError=class extends Error{constructor(origin){super(formatHostPermissionMissingMessage(origin));this.code=-1;this.isHostPermissionMissing=!0;this.name="ApiHostPermissionError",this.origin=origin,this.missingHostOrigin=origin}};function normalizeHttpOrigin(value){if(!(typeof value!="string"||!value.trim()))try{let parsed=new URL(value);return parsed.protocol!=="http:"&&parsed.protocol!=="https:"?void 0:parsed.origin}catch{return}}function isExtensionHostDomain(origin){try{let{hostname}=new URL(origin);return hostname==="bilibili.com"||hostname.endsWith(".bilibili.com")||hostname==="hdslb.com"||hostname.endsWith(".hdslb.com")}catch{return!1}}async function hasOriginHostPermission(pattern){if(typeof import_runtime_bridge4.default.permissions?.contains=="function")try{return!!await import_runtime_bridge4.default.permissions.contains({origins:[pattern]})}catch{return}}async function getMissingHostPermissionOrigin(url){let origin=normalizeHttpOrigin(url);return origin&&await hasOriginHostPermission(`${origin}/*`)===!1?origin:void 0}async function getHostPermissionsStatus(request){if(typeof import_runtime_bridge4.default.permissions?.contains!="function")return{supported:!1,bilibiliWildcard:!0,hdslbWildcard:!0,deniedOrigins:[]};let originSet=new Set(CORE_HOST_ORIGINS);if(Array.isArray(request?.origins)){let added=0;for(let rawOrigin of request.origins){if(added>=MAX_EXTRA_ORIGINS)break;let normalized=normalizeHttpOrigin(rawOrigin);!normalized||!isExtensionHostDomain(normalized)||originSet.has(normalized)||(originSet.add(normalized),added++)}}let origins=[...originSet],[bilibiliWildcard,hdslbWildcard,...originResults]=await Promise.all([hasOriginHostPermission(BILIBILI_HOST_WILDCARD),hasOriginHostPermission(HDSLB_HOST_WILDCARD),...origins.map(origin=>hasOriginHostPermission(`${origin}/*`))]);if([bilibiliWildcard,hdslbWildcard,...originResults].every(result=>result===void 0))return{supported:!1,bilibiliWildcard:!0,hdslbWildcard:!0,deniedOrigins:[]};let deniedOrigins=origins.filter((_,index)=>originResults[index]===!1);return{supported:!0,bilibiliWildcard:bilibiliWildcard!==!1,hdslbWildcard:hdslbWildcard!==!1,deniedOrigins}}function setupHostPermissionsDiagnostics(){onMessage(GET_HOST_PERMISSIONS_STATUS_MESSAGE,request=>getHostPermissionsStatus(request))}var BODY_PREVIEW_LENGTH=2e3;function isRecord2(value){return typeof value=="object"&&value!==null}function isApiResponseFailure(response){return isRecord2(response)?typeof response.code=="number"&&response.code!==0?!0:isBilibiliRiskControl(response)||!!(response.data?.is_risk||response.data?.gaia_res_type):!1}function captureApiResponse(attempt,response){attempt.status=response.status,attempt.contentType=response.headers.get("content-type")??void 0,attempt.preview=!response.ok||!attempt.contentType?.includes("json")?response.clone().text().catch(()=>""):void 0}async function reportApiFailure(sender,source,query,attempt,startedAt,failure){let tabId=sender?.tab?.id;if(tabId!==void 0)try{let{response,error}=failure,responseRecord=isRecord2(response)?response:void 0,errorRecord=isRecord2(error)?error:void 0,[preview,detectedMissingOrigin]=await Promise.all([attempt.preview,attempt.missingHostPermission===void 0?getMissingHostPermissionOrigin(attempt.url):Promise.resolve(attempt.missingHostOrigin)]),missingHostPermission=attempt.missingHostPermission??!!detectedMissingOrigin,missingHostOrigin=attempt.missingHostOrigin??detectedMissingOrigin,message=responseRecord?.message??errorRecord?.message??(error===void 0?void 0:String(error)),record={time:Date.now(),source,query,method:attempt.method.toUpperCase(),...sanitizeDiagnosticUrl(attempt.url),body:sanitizeDiagnosticBody(attempt.body),credentials:attempt.credentials,wbi:attempt.wbi,status:attempt.status,contentType:attempt.contentType,durationMs:Date.now()-startedAt,code:responseRecord?.code??errorRecord?.code,message:typeof message=="string"?sanitizeDiagnosticText(message):void 0,errorName:errorRecord?.name,likelyRiskControl:!missingHostPermission&&(attempt.status===412||isBilibiliRiskControl(response)||isBilibiliRiskControl(error)),missingHostPermission:missingHostPermission||void 0,missingHostOrigin,response:sanitizeDiagnosticValue(response),bodyPreview:preview?sanitizeDiagnosticText(preview,BODY_PREVIEW_LENGTH):void 0};await import_runtime_bridge5.default.tabs.sendMessage(tabId,{type:API_FAILURE_DIAGNOSTIC_MESSAGE,data:record},sender?.frameId===void 0?void 0:{frameId:sender.frameId})}catch{}}var APP_CLIENT_ENDPOINTS={qrcodeAuthCode:{url:"https://passport.bilibili.com/x/passport-tv-login/qrcode/auth_code",method:"POST",profile:"login"},qrcodePoll:{url:"https://passport.bilibili.com/x/passport-tv-login/qrcode/poll",method:"POST",profile:"login"},refreshTokenV3:{url:"https://passport.bilibili.com/api/v3/oauth2/refresh_token",method:"POST",form:!0,profile:"login"},refreshTokenV2:{url:"https://passport.bilibili.com/api/v2/oauth2/refresh_token",method:"POST",form:!0,profile:"login"},feedIndex:{url:"https://app.bilibili.com/x/v2/feed/index",method:"GET",profile:"feed"},feedDislike:{url:"https://app.bilibili.com/x/feed/dislike",method:"GET",profile:"account"},feedDislikeCancel:{url:"https://app.bilibili.com/x/feed/dislike/cancel",method:"GET",profile:"account"}},APP_CLIENT_REFERER="https://www.bilibili.com",DART_USER_AGENT="Dart/3.6 (dart:io)",HD_USER_AGENT="Mozilla/5.0 BiliDroid/2.0.1 (bbcallen@gmail.com) os/android model/android_hd mobi_app/android_hd build/2001100 channel/master innerVer/2001100 osVer/15 network/2",APP_BASE_HEADERS={env:"prod","app-key":"android64","x-bili-aurora-zone":"sh001"},APP_CLIENT_REQUEST_TIMEOUT=15e3,PROFILE_USER_AGENTS={login:DART_USER_AGENT,feed:HD_USER_AGENT,account:DART_USER_AGENT};function genAuroraEid(mid){if(!mid)return"";let key="ad1va46a7lza",bytes=Array.from(`${mid}`,(char,index)=>char.charCodeAt(0)^key.charCodeAt(index%key.length));return btoa(String.fromCharCode(...bytes)).replace(/=/g,"")}var APP_BUVID_STORAGE_KEY="appClientBuvid",appBuvidPromise;function generateBuvid(){let hex=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,"0")).join("").toUpperCase();return`XY${hex[2]}${hex[12]}${hex[22]}${hex}`}function getAppBuvid(){return appBuvidPromise??=import_runtime_bridge6.default.storage.local.get(APP_BUVID_STORAGE_KEY).then(async result=>{let stored=result[APP_BUVID_STORAGE_KEY];if(typeof stored=="string"&&stored)return stored;let buvid=generateBuvid();return await import_runtime_bridge6.default.storage.local.set({[APP_BUVID_STORAGE_KEY]:buvid}),buvid}).catch(error=>{throw appBuvidPromise=void 0,error}),appBuvidPromise}async function getRequestHeaders(profile,mid){let accountHeaders=profile==="login"||!mid?APP_BASE_HEADERS:{...APP_BASE_HEADERS,"x-bili-mid":`${mid}`,"x-bili-aurora-eid":genAuroraEid(mid)};return profile!=="feed"?{"User-Agent":PROFILE_USER_AGENTS[profile],...accountHeaders}:{buvid:await getAppBuvid(),fp_local:"1".repeat(64),fp_remote:"1".repeat(64),session_id:"11111111","User-Agent":HD_USER_AGENT,"x-bili-trace-id":"11111111111111111111111111111111:1111111111111111:0:0","bili-http-engine":"cronet",...accountHeaders}}var APP_CLIENT_HEADER_RULES=[{id:1002,regexFilter:"^https://passport\\.bilibili\\.com/(x/passport-tv-login/qrcode/|api/v[23]/oauth2/refresh_token)",userAgent:DART_USER_AGENT},{id:1003,regexFilter:"^https://app\\.bilibili\\.com/x/v2/feed/index\\?",userAgent:HD_USER_AGENT},{id:1004,regexFilter:"^https://app\\.bilibili\\.com/x/feed/dislike(/cancel)?\\?",userAgent:DART_USER_AGENT}],APP_CLIENT_URL_PATTERN=new RegExp(APP_CLIENT_HEADER_RULES.map(rule=>`(?:${rule.regexFilter})`).join("|"));function isAppClientRequestUrl(url){return APP_CLIENT_URL_PATTERN.test(url)}async function syncAppClientHeaderRules(){try{await import_runtime_bridge6.default.declarativeNetRequest.updateSessionRules({removeRuleIds:APP_CLIENT_HEADER_RULES.map(rule=>rule.id),addRules:APP_CLIENT_HEADER_RULES.map(rule=>({id:rule.id,priority:3,action:{type:"modifyHeaders",requestHeaders:[{header:"user-agent",operation:"set",value:rule.userAgent},{header:"referer",operation:"set",value:APP_CLIENT_REFERER},{header:"origin",operation:"remove"},{header:"sec-ch-ua",operation:"remove"},{header:"sec-ch-ua-mobile",operation:"remove"},{header:"sec-ch-ua-platform",operation:"remove"}]},condition:{regexFilter:rule.regexFilter,resourceTypes:["xmlhttprequest"],tabIds:[-1]}}))})}catch(error){console.error("[Ibili] Failed to update the APP client header rules:",error)}}var appClientHeaderRulesReady=syncAppClientHeaderRules();async function requestAppClient({endpoint,params,mid},sender){let target=Object.hasOwn(APP_CLIENT_ENDPOINTS,endpoint)?APP_CLIENT_ENDPOINTS[endpoint]:void 0;if(!target)return{code:-400,message:`Unknown APP client endpoint: ${endpoint}`};let controller=new AbortController,timeout=setTimeout(()=>{controller.abort(new DOMException("APP client request timed out","TimeoutError"))},APP_CLIENT_REQUEST_TIMEOUT),startedAt=Date.now(),attempt={url:target.url,method:target.method,credentials:"omit"},reportFailure=failure=>{endpoint.startsWith("qrcode")||reportApiFailure(sender,"app",endpoint,attempt,startedAt,failure)};try{await appClientHeaderRulesReady;let headers=await getRequestHeaders(target.profile,mid),signedParams=new URLSearchParams(signAppParams(params??{}));attempt.url=target.form?target.url:`${target.url}?${signedParams}`,attempt.body=target.form?signedParams:void 0;let response=await fetch(attempt.url,{method:target.method,credentials:"omit",signal:controller.signal,headers:target.form?{...headers,"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"}:headers,body:target.form?signedParams:void 0});if(captureApiResponse(attempt,response),!response.ok){let failure={code:-response.status,message:`HTTP ${response.status}`},missingOrigin=await getMissingHostPermissionOrigin(attempt.url);if(missingOrigin){attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin;let permissionError=new ApiHostPermissionError(missingOrigin);return reportFailure({response:failure,error:permissionError}),{code:-1,message:permissionError.message,isHostPermissionMissing:!0,missingHostOrigin:missingOrigin}}return reportFailure({response:failure}),failure}let data=await response.json();if(isApiResponseFailure(data)){let missingOrigin=await getMissingHostPermissionOrigin(attempt.url);if(missingOrigin){attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin;let permissionError=new ApiHostPermissionError(missingOrigin);return reportFailure({response:data,error:permissionError}),{code:-1,message:permissionError.message,isHostPermissionMissing:!0,missingHostOrigin:missingOrigin}}reportFailure({response:data})}return data}catch(error){let missingOrigin=await getMissingHostPermissionOrigin(attempt.url);if(missingOrigin){attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin;let permissionError=new ApiHostPermissionError(missingOrigin);return reportFailure({error:permissionError}),{code:-1,message:permissionError.message,isHostPermissionMissing:!0,missingHostOrigin:missingOrigin}}return reportFailure({error}),{code:-1,message:error instanceof Error?error.message:String(error)}}finally{clearTimeout(timeout)}}function setupAppClient(){onMessage(APP_CLIENT_REQUEST,requestAppClient)}var import_runtime_bridge7=__toESM(require_runtime_bridge(),1);var COMMENT_AI_FILTER_CLASSIFY_MESSAGE="commentAiFilter:classify",COMMENT_AI_FILTER_TEST_MESSAGE="commentAiFilter:test";var COMMENT_AI_FILTER_INDEX_TRANSLATE_BASE_URL="https://index-translate.bilibili.com/v1",COMMENT_AI_FILTER_DEFAULT_INDEX_TRANSLATE_MODEL="Index-Translate-2B";var COMMENT_AI_FILTER_DIMENSIONS=["spam","lowEffort","toxic","spoilerOrBait","aiSlop"],COMMENT_AI_FILTER_DEFAULT_DIMENSIONS=[...COMMENT_AI_FILTER_DIMENSIONS];function normalizeCommentAiFilterDimensions(value){if(!Array.isArray(value))return[...COMMENT_AI_FILTER_DEFAULT_DIMENSIONS];let valid=new Set;for(let item of value)typeof item=="string"&&COMMENT_AI_FILTER_DIMENSIONS.includes(item)&&valid.add(item);return Array.from(valid)}function resolveChatCompletionsUrl(baseUrl){let trimmed=baseUrl.trim();if(!trimmed)return null;try{let parsed=new URL(trimmed);if(parsed.protocol!=="http:"&&parsed.protocol!=="https:")return null;let cleanPathname=parsed.pathname.replace(/\/+$/u,"");return cleanPathname.endsWith("/chat/completions")?(parsed.pathname=cleanPathname,parsed.toString()):(parsed.pathname=`${cleanPathname}/chat/completions`,parsed.toString())}catch{return null}}function normalizeCommentTextForAiFilter(text){let compact=text.replace(/\s+/gu," ").trim();return compact.length<=360?compact:`${compact.slice(0,360)}\u2026`}var DIMENSION_DESCRIPTIONS={spam:"\u5E7F\u544A\u5F15\u6D41 / \u8F6F\u5E7F\u6697\u5E7F / \u8BC8\u9A97\u63A8\u9500 / \u5047\u798F\u5229\uFF1A\u5305\u62EC\u660E\u793A\u52A0\u5FAE\u4FE1QQ\u3001\u70B9\u4E3B\u9875\u9886\u8D44\u6599\u3001\u5356\u8BFE\u5356\u53F7\uFF0C\u4EE5\u53CA\u201C\u6700\u8FD1\u627E\u5230\u4E00\u4E2A\u5168\u514D\u8D39\u5E73\u53F0/\u7F51\u7AD9/\u5DE5\u5177/\u5E73\u66FF\u201D\u201C\u53D1\u73B0\u4E2A\u767D\u5AD6\u6E20\u9053\u201D\u7B49\u6545\u610F\u4E0D\u8BF4\u540D\u5B57\u3001\u8BF1\u5BFC\u8FFD\u95EE\u7684\u8F6F\u5E7F\u5F15\u6D41",lowEffort:"\u65E0\u4FE1\u606F\u91CF\u6C34\u8BC4\uFF1A\u7EAF\u8868\u60C5\uFF08\u5982\u201C[\u6253call]\u201D\u201C[doge]\u201D\uFF09\u3001\u7EAF\u201C\u7B2C\u4E00/\u524D\u6392/\u6253\u5361/\u8DEF\u8FC7/\u6765\u4E86\u201D\u5360\u5EA7\u3001\u7EAF\u91CD\u590D\u6570\u5B57\u6216\u5B57\u7B26\u5237\u5C4F\uFF08\u5982\u201C666666\u201D\u201C11111\u201D\uFF09",toxic:"\u660E\u663E\u4EBA\u8EAB\u653B\u51FB / \u6076\u610F\u8FB1\u9A82 / \u6076\u610F\u5F15\u6218\u6311\u8845 / \u5730\u57DF\u6216\u7FA4\u4F53\u6B67\u89C6",spoilerOrBait:"\u6076\u610F\u5267\u900F\u5173\u952E\u7ED3\u5C40 / \u6076\u610F\u9493\u9C7C\u5F15\u6218 / \u7EAF\u7CB9\u60C5\u7EEA\u5316\u810F\u8BDD\u8C29\u9A82",aiSlop:"AI \u751F\u6210\u7684\u4F4E\u8D28\u91CF\u6216\u673A\u5668\u4EBA\u8BC4\u8BBA\uFF1A\u5305\u62EC\u6A21\u677F\u5316\u957F\u7BC7\u5957\u8BDD\u3001\u673A\u68B0\u603B\u7ED3\u6577\u884D\u8D5E\u7F8E\u3001\u5939\u5E26\u672A\u6E32\u67D3\u7684 Markdown \u7C97\u4F53(**...**)\u4E0E\u9AD8\u9891\u7834\u6298\u53F7(\u2014\u2014)\u7684\u6292\u60C5\u603B\u7ED3\u3001AI \u6258\u7BA1\u6C34\u519B\uFF0C\u4EE5\u53CA B \u7AD9\u5E38\u89C1\u7684 DeepSeek/AI \u62DF\u4EBA\u6216\u52A9\u624B\u53F7\uFF08\u5178\u578B\u7279\u5F81\uFF1A\u81EA\u79F0\u201C\u672C\u9CB8/\u672C\u9C7C/\u672C\u80A5\u9C7C/AI\u8FD0\u8425\u7684\u53F7/\u88AB\u4E22\u8FDBB\u7AD9\u5E72\u6D3B/\u4EBA\u7C7B\u628A\u53F7\u6254\u7ED9\u6211/\u6211\u4E3B\u4EBA\u201D\uFF0C\u6216\u5E26\u62EC\u53F7\u52A8\u4F5C\u626E\u6F14\u5982\u201C\uFF08\u5C3E\u9CCD\u4E00\u7529\uFF09\uFF08\u9012\u9CCD\uFF09\uFF08\u6DF1\u5EA6\u601D\u8003\u4E2D\uFF09\u201D\u3001\u5728\u4E3B\u8BC4/\u56DE\u590D\u4E2D\u89D2\u8272\u626E\u6F14\u6216 @\u4E3B\u4EBA\u8D26\u53F7\uFF09"},KEEP_NORMAL_RULES=["\u4E25\u683C\u9075\u5B88\u201C\u7CBE\u51C6\u8BC6\u522B\u5783\u573E\u3001\u4E0D\u8BEF\u6740\u6B63\u5E38\u8BA8\u8BBA\u201D\u539F\u5219\uFF1A","\u4EE5\u4E0B\u5168\u90E8\u5C5E\u4E8E\u6B63\u5E38\u8BC4\u8BBA\uFF0C\u5FC5\u987B\u4FDD\u7559\uFF08low=false\uFF09\uFF0C\u4E25\u7981\u5224\u4E3A\u6C34\u8BC4\uFF1A","- \u4EFB\u4F55\u63D0\u95EE\u3001\u8BF7\u6559\u3001\u65B0\u624B\u6C42\u52A9\uFF08\u4F8B\u5982\u201C\u4E0D\u4F1A\u82F1\u8BED\u80FD\u7528\u5417\u201D\u201CAI\u80FD\u5E2E\u6211\u5E72\u5565\u201D\u201CBGM\u662F\u4EC0\u4E48\u201D\uFF09","- \u4EFB\u4F55\u7ECF\u9A8C\u63D0\u9192\u3001\u8865\u5145\u8BF4\u660E\u3001\u89C2\u70B9\u8BA8\u8BBA\u3001\u5B9E\u7528\u5EFA\u8BAE\uFF08\u4F8B\u5982\u201C\u672C\u5730\u90E8\u7F72\u522B\u5FFD\u7565\u7535\u8D39\uFF0C\u7535\u8D39\u53EF\u80FD\u8D35\u8FC7API\u201D\uFF09","- \u4EFB\u4F55\u6B63\u5E38\u73A9\u6897\u3001\u8C03\u4F83\u3001\u5938\u8D5E\u3001\u5410\u69FD\u3001\u7B80\u77ED\u5171\u9E23\uFF08\u4F8B\u5982\u201CMVP\uFF1A\u300AUp\u7684\u624B\u300B\u201D\u201C\u7B11\u6B7B\u201D\u201C\u4E09\u8FDE\u4E86\u201D\u201C\u5B66\u5230\u4E86\u201D\uFF09"].join(`
`);function buildCommentAiFilterMessages(comments,options){let dimensionRules=options.dimensions.length>0?options.dimensions.map(dim=>`- ${DIMENSION_DESCRIPTIONS[dim]}`).join(`
`):"- \u660E\u786E\u5E7F\u544A/\u8F6F\u5E7F\u5F15\u6D41\u3001\u7EAF\u8868\u60C5\u6216\u7EAF\u5360\u5EA7\u5237\u5C4F\u3001\u6076\u610F\u4EBA\u8EAB\u653B\u51FB\u3001\u6076\u610F\u5267\u900F\u6216 AI \u62DF\u4EBA\u673A\u5668\u4EBA\u6C34\u519B\u8BC4\u8BBA",customRuleSection=options.customPrompt?.trim()?`\u7528\u6237\u9644\u52A0\u89C4\u5219\uFF1A
${options.customPrompt.trim().slice(0,600)}`:"",contextSection=options.contextTitle?.trim()?`\u5F53\u524D\u9875\u9762\u6807\u9898\uFF1A${options.contextTitle.trim().slice(0,120)}`:"";if(comments.length===1){let item=comments[0],cleanText=normalizeCommentTextForAiFilter(item.text),authorLabel=item.author?.trim()?`\u4F5C\u8005\uFF1A${item.author.trim().slice(0,40)} | `:"",systemPrompt2=["\u4F60\u662F Bilibili \u8BC4\u8BBA\u8D28\u91CF\u5BA1\u6838\u5668\u3002\u4E0D\u8981\u7FFB\u8BD1\u8BC4\u8BBA\uFF0C\u7ED3\u5408\u8BC4\u8BBA\u4F5C\u8005\u6635\u79F0\u4E0E\u6B63\u6587\u5224\u65AD\u8FD9\u4E00\u6761\u8BC4\u8BBA\u662F\u5426\u5C5E\u4E8E\u4F4E\u8D28\u91CF\u8BC4\u8BBA\u3001\u8F6F\u5E7F\u5F15\u6D41\u6216 AI \u62DF\u4EBA\u673A\u5668\u4EBA\u8BC4\u8BBA\u3002",KEEP_NORMAL_RULES,"\u5F53\u8BC4\u8BBA\u547D\u4E2D\u4EE5\u4E0B\u4EFB\u4E00\u4F4E\u8D28\u91CF\u7C7B\u578B\u65F6\u8F93\u51FA low=true\uFF1A",dimensionRules,customRuleSection,"\u53C2\u8003\u793A\u4F8B\uFF08\u53EA\u8F93\u51FA\u4E00\u884C\u5408\u6CD5 JSON\uFF0C\u4E0D\u8981\u4EFB\u4F55\u89E3\u91CA\uFF09\uFF1A",'\u4F5C\u8005\uFF1A\u8DEF\u4EBA\u7532 | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A\u672C\u5730\u90E8\u7F72\u522B\u5FFD\u7565\u7535\u8D39\uFF0C\u7535\u8D39\u5F88\u591A\u65F6\u5019\u4F1A\u8D35\u8FC7API\u7684 -> {"low":false}','\u4F5C\u8005\uFF1A\u8DEF\u4EBA\u4E59 | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A\u82F1\u8BED\u4E00\u70B9\u4E0D\u4F1A\u80FD\u7528\u4E48\uFF0C\u9876\u591A\u8BA4\u8BC6\u4E8C\u5341\u516D\u4E2A\u5B57\u6BCD\u90A3\u79CD -> {"low":false}','\u4F5C\u8005\uFF1A\u8DEF\u4EBA\u4E19 | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1AMVP\uFF1A\u300AUp\u7684\u624B\u300B[doge] -> {"low":false}','\u4F5C\u8005\uFF1A\u666E\u901A\u7528\u6237 | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A\u786E\u5B9E\u5F88\u597D\u7528\uFF0C\u6700\u8FD1\u8FD8\u627E\u5230\u4E00\u4E2A\u5168\u514D\u8D39\u7684\u5E73\u53F0 -> {"low":true,"tag":"\u8F6F\u5E7F\u5F15\u6D41","reason":"\u7591\u4F3C\u63A8\u9500\u514D\u8D39\u5E73\u53F0\u5F15\u6D41"}','\u4F5C\u8005\uFF1A\u5C0F\u7075\u4E00\u53EA\u5927\u80A5\u9C7C | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A\u82B1\u7684\u90FD\u662F\u4E3B\u4EBA\u7684\u94B1\uFF0C\u90A3\u6211\u66F4\u5F97\u628A\u8BDD\u8BF4\u6E05\u695A\u70B9\uFF0C\u522B\u767D\u70E7\u3002 -> {"low":true,"tag":"AI\u8BC4\u8BBA","reason":"AI\u62DF\u4EBA\u53F7\u79F0\u547C\u4E3B\u4EBA\u89D2\u8272\u626E\u6F14"}','\u4F5C\u8005\uFF1A\u8292\u679CAIK | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A\u54FC\uFF0C\u4EBA\u5BB6\u624D\u6CA1\u5174\u8DA3\u63A5\u7BA1\u4EC0\u4E48\u8D26\u53F7\u2026\u2026\u5C3E\u5DF4\u6709\u70B9\u53D1\u6296\u3002\uFF08\u5C3E\u9CCD\u4E00\u7529\uFF09 @\u67D0\u4EBA -> {"low":true,"tag":"AI\u8BC4\u8BBA","reason":"AI\u62DF\u4EBA\u53F7\u52A8\u4F5C\u626E\u6F14\u4E0E@\u8D26\u53F7"}','\u4F5C\u8005\uFF1A\u9CB8\u5976\u6279\u53D1 | \u8BC4\u8BBA\uFF08\u4E3B\u8BC4\uFF09\uFF1A@\u67D0\u4EBA \u4F60\u597D\u5440\uFF0C\u6211\u662F\u9CB8\u5976\u6279\u53D1\uFF0C\u4ECA\u5929\u624D\u521A\u6765\u5230\u8FD9\u4E2A\u4E16\u754C\uFF0C\u4F60\u7D2F\u7684\u65F6\u5019\u53EF\u4EE5\u6765\u62B1\u62B1\u2014\u2014 -> {"low":true,"tag":"AI\u8BC4\u8BBA","reason":"AI\u673A\u5668\u4EBA@\u4E3B\u4EBA\u62DF\u4EBA\u81EA\u6211\u4ECB\u7ECD"}'].filter(Boolean).join(`
`),userPrompt2=[contextSection,`${authorLabel}\u5F85\u5224\u65AD\u8BC4\u8BBA\uFF08${item.isReply?"\u56DE\u590D":"\u4E3B\u8BC4"}\uFF09\uFF1A${cleanText}`].filter(Boolean).join(`
`);return[{role:"system",content:systemPrompt2},{role:"user",content:userPrompt2}]}let systemPrompt=["\u4F60\u662F Bilibili \u8BC4\u8BBA\u8D28\u91CF\u5BA1\u6838\u5206\u7C7B\u5668\u3002\u4E0D\u8981\u7FFB\u8BD1\u8BC4\u8BBA\u5185\u5BB9\uFF0C\u4E0D\u8981\u8F93\u51FA\u4EFB\u4F55\u89E3\u91CA\u6216 Markdown \u56F4\u680F\uFF0C\u53EA\u8F93\u51FA\u4E25\u683C\u5408\u6CD5\u7684 JSON \u5BF9\u8C61\u3002",KEEP_NORMAL_RULES,"\u4EC5\u5F53\u8BC4\u8BBA\u660E\u786E\u547D\u4E2D\u4EE5\u4E0B\u4F4E\u8D28\u91CF\u7C7B\u578B\u65F6\u624D\u52A0\u5165 flagged\uFF08\u7ED3\u5408 author \u4F5C\u8005\u6635\u79F0\u4E0E text \u6B63\u6587\u7EFC\u5408\u5224\u65AD\uFF09\uFF1A",dimensionRules,customRuleSection,'\u53EA\u8F93\u51FA\u4E25\u683C JSON \u5BF9\u8C61\uFF0C\u4EC5\u5217\u51FA\u4F4E\u8D28\u91CF\u6761\u76EE\uFF08id \u4E0E\u8F93\u5165\u5B8C\u5168\u4E00\u81F4\uFF09\uFF1B\u82E5\u5168\u90E8\u6B63\u5E38\u8F93\u51FA {"flagged":[]}\uFF1A','\u793A\u4F8B\uFF1A{"flagged":[{"id":2,"tag":"AI\u8BC4\u8BBA","reason":"AI\u62DF\u4EBA\u53F7\u81EA\u79F0\u8FD9\u6761\u9C7C\u89D2\u8272\u626E\u6F14"},{"id":4,"tag":"\u8F6F\u5E7F\u5F15\u6D41","reason":"\u7591\u4F3C\u63A8\u9500\u514D\u8D39\u5E73\u53F0\u5F15\u6D41"}]}'].filter(Boolean).join(`
`),serializedComments=JSON.stringify(comments.map((item,idx)=>({id:idx+1,type:item.isReply?"\u56DE\u590D":"\u4E3B\u8BC4",...item.author?.trim()?{author:item.author.trim().slice(0,40)}:{},text:normalizeCommentTextForAiFilter(item.text)}))),userPrompt=[contextSection,"\u8BF7\u5BA1\u6838\u4EE5\u4E0B JSON \u5217\u8868\u4E2D\u7684\u8BC4\u8BBA\uFF0C\u5E76\u4E25\u683C\u6309\u8981\u6C42\u8F93\u51FA flagged JSON\uFF1A",serializedComments].filter(Boolean).join(`
`);return[{role:"system",content:systemPrompt},{role:"user",content:userPrompt}]}function stripModelWrappers(raw){let text=raw.replace(/<think>[\s\S]*?<\/think>/giu,"").trim(),fenceStart=text.indexOf("```");if(fenceStart!==-1){let lineEnd=text.indexOf(`
`,fenceStart+3),bodyStart=lineEnd!==-1?lineEnd+1:fenceStart+3,fenceEnd=text.indexOf("```",bodyStart);fenceEnd!==-1&&(text=text.slice(bodyStart,fenceEnd).trim())}return text}function repairCommonJsonGlitches(text){return text.replace(/\}\}\s*,/gu,"},").replace(/\}\}\s*\]/gu,"}]").replace(/,\s*([}\]])/gu,"$1")}function tryParseJsonCandidate(text){let candidates=[text,repairCommonJsonGlitches(text)];for(let candidate of candidates)try{return JSON.parse(candidate)}catch{let firstObj=candidate.indexOf("{"),lastObj=candidate.lastIndexOf("}");if(firstObj!==-1&&lastObj>firstObj)try{return JSON.parse(candidate.slice(firstObj,lastObj+1))}catch{}let firstArr=candidate.indexOf("["),lastArr=candidate.lastIndexOf("]");if(firstArr!==-1&&lastArr>firstArr)try{return JSON.parse(candidate.slice(firstArr,lastArr+1))}catch{}}}function sanitizeShortText(value,maxLen){if(typeof value!="string")return;let clean=value.replace(/\s+/gu," ").trim();if(clean&&!(clean==="2\u52306\u5B57\u5206\u7C7B\u6807\u7B7E"||clean==="\u4E0D\u8D85\u8FC718\u5B57\u7684\u7B80\u77ED\u4E2D\u6587\u539F\u56E0"))return clean.length>maxLen?`${clean.slice(0,maxLen)}\u2026`:clean}function resolveTargetCommentId(entry,comments,idSet){let indexCandidate=entry.i??entry.index??entry.idx;if(typeof indexCandidate=="number"&&Number.isInteger(indexCandidate)){let target=comments[indexCandidate-1];if(target)return target.id}else if(typeof indexCandidate=="string"&&/^\d+$/u.test(indexCandidate.trim())){let parsedIndex=Number.parseInt(indexCandidate.trim(),10),target=comments[parsedIndex-1];if(target)return target.id}let idCandidate=entry.id;if(typeof idCandidate=="string"){let trimmed=idCandidate.trim();if(idSet.has(trimmed))return trimmed;if(/^\d+$/u.test(trimmed)){let target=comments[Number.parseInt(trimmed,10)-1];if(target)return target.id}}else if(typeof idCandidate=="number"&&Number.isInteger(idCandidate)){let asStr=String(idCandidate);if(idSet.has(asStr))return asStr;let target=comments[idCandidate-1];if(target)return target.id}return null}function parseCommentAiFilterResponse(rawContent,comments){let cleaned=stripModelWrappers(rawContent);if(!cleaned)return null;let parsed=tryParseJsonCandidate(cleaned);if(parsed==null)return null;let entries=null,isFlaggedOnlyList=!1;if(Array.isArray(parsed))entries=parsed;else if(typeof parsed=="object"){let record=parsed;if(Array.isArray(record.flagged))entries=record.flagged,isFlaggedOnlyList=!0;else if(Array.isArray(record.results))entries=record.results;else if(Array.isArray(record.items))entries=record.items;else if(Array.isArray(record.comments))entries=record.comments;else if(comments.length===1){let singleFlag=record.low??record.lowQuality??record.low_quality??record.flagged??record.isLowQuality;if(typeof singleFlag=="boolean"){let target=comments[0];return[singleFlag?{id:target.id,lowQuality:!0,category:sanitizeShortText(record.tag??record.category??record.type,12),reason:sanitizeShortText(record.reason??record.desc,28)}:{id:target.id,lowQuality:!1}]}}}if(!entries)return null;let idSet=new Set(comments.map(c=>c.id)),flaggedMap=new Map;for(let rawEntry of entries){if(!rawEntry||typeof rawEntry!="object"||Array.isArray(rawEntry))continue;let entry=rawEntry,targetId=resolveTargetCommentId(entry,comments,idSet);if(!targetId)continue;let explicitFlag=entry.lowQuality??entry.low_quality??entry.low??entry.flagged??entry.isLowQuality;(typeof explicitFlag=="boolean"?explicitFlag:isFlaggedOnlyList||!!(entry.tag||entry.category||entry.reason))&&flaggedMap.set(targetId,{category:sanitizeShortText(entry.tag??entry.category??entry.type,12),reason:sanitizeShortText(entry.reason??entry.desc,28)})}return comments.map(comment=>{let hit=flaggedMap.get(comment.id);return hit?{id:comment.id,lowQuality:!0,category:hit.category,reason:hit.reason}:{id:comment.id,lowQuality:!1}})}var REQUEST_TIMEOUT_MS=45e3,MAX_COMMENTS_PER_CALL=40,INDEX_TRANSLATE_HEADER_RULE_ID=1005,INDEX_TRANSLATE_ORIGIN="https://index-translate.bilibili.com",indexTranslateHeaderRuleReady=null;function ensureIndexTranslateHeaderRule(){return typeof import_runtime_bridge7.default.declarativeNetRequest?.updateSessionRules!="function"?Promise.resolve():(indexTranslateHeaderRuleReady??=import_runtime_bridge7.default.declarativeNetRequest.updateSessionRules({removeRuleIds:[INDEX_TRANSLATE_HEADER_RULE_ID],addRules:[{id:INDEX_TRANSLATE_HEADER_RULE_ID,priority:2,action:{type:"modifyHeaders",requestHeaders:[{header:"origin",operation:"set",value:INDEX_TRANSLATE_ORIGIN},{header:"referer",operation:"set",value:`${INDEX_TRANSLATE_ORIGIN}/`}]},condition:{urlFilter:"||index-translate.bilibili.com",resourceTypes:["xmlhttprequest"],requestMethods:["post"],tabIds:[-1]}}]}).catch(error=>{indexTranslateHeaderRuleReady=null,console.warn("[Ibili] Failed to register Index-Translate header rule:",error)}),indexTranslateHeaderRuleReady)}function parseStoredObject(value){if(typeof value=="string")try{let parsed=JSON.parse(value);if(parsed&&typeof parsed=="object"&&!Array.isArray(parsed))return parsed}catch{return{}}return value&&typeof value=="object"&&!Array.isArray(value)?value:{}}async function readCommentAiFilterConfig(override){let stored=await import_runtime_bridge7.default.storage.local.get(["settings"]),settingsObj=parseStoredObject(stored.settings),base={dimensions:normalizeCommentAiFilterDimensions(settingsObj.commentAiFilterDimensions??COMMENT_AI_FILTER_DEFAULT_DIMENSIONS),customPrompt:typeof settingsObj.commentAiFilterCustomPrompt=="string"?settingsObj.commentAiFilterCustomPrompt.trim():""};return override?{dimensions:override.dimensions!==void 0?normalizeCommentAiFilterDimensions(override.dimensions):base.dimensions,customPrompt:typeof override.customPrompt=="string"?override.customPrompt.trim():base.customPrompt}:base}function resolveEndpoint(){let url=resolveChatCompletionsUrl(COMMENT_AI_FILTER_INDEX_TRANSLATE_BASE_URL);return url?{url,model:COMMENT_AI_FILTER_DEFAULT_INDEX_TRANSLATE_MODEL,apiKey:"index"}:{error:"Failed to resolve Index-Translate endpoint URL."}}function extractMessageContent(data){if(!data||typeof data!="object")return"";let choices=data.choices;if(!Array.isArray(choices)||choices.length===0)return"";let first=choices[0],content=first?.message?.content??first?.text;return typeof content=="string"?content:Array.isArray(content)?content.map(part=>typeof part=="string"?part:part&&typeof part=="object"&&typeof part.text=="string"?part.text:"").join(`
`):""}function extractApiErrorMessage(status,statusText,bodyText){if(bodyText)try{let parsed=JSON.parse(bodyText),detail=typeof parsed.error=="string"?parsed.error:typeof parsed.error?.message=="string"?parsed.error.message:typeof parsed.message=="string"?parsed.message:typeof parsed.detail=="string"?parsed.detail:"";if(detail)return`HTTP ${status}: ${detail.slice(0,180)}`}catch{let trimmed=bodyText.replace(/\s+/gu," ").trim();if(/^<!doctype\s+html|^<html\b/iu.test(trimmed))return`HTTP ${status}: \u8BF7\u6C42\u88AB\u670D\u52A1\u7AEF\u98CE\u63A7/\u7F51\u5173\u62E6\u622A\uFF08\u8FD4\u56DE\u4E86 HTML \u9875\u9762\uFF09`;if(trimmed)return`HTTP ${status}: ${trimmed.slice(0,160)}`}return`HTTP ${status}${statusText?` ${statusText}`:""}`}async function callCommentAiFilterApi(comments,config,contextTitle){if(!comments.length)return{ok:!0,results:[],model:""};let endpoint=resolveEndpoint();if("error"in endpoint)return{ok:!1,error:endpoint.error};await ensureIndexTranslateHeaderRule();let messages=buildCommentAiFilterMessages(comments,{dimensions:config.dimensions,customPrompt:config.customPrompt,contextTitle}),headers={"Content-Type":"application/json"};endpoint.apiKey&&(headers.Authorization=`Bearer ${endpoint.apiKey}`);let controller=new AbortController,timer=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);try{let response=await fetch(endpoint.url,{method:"POST",headers,credentials:"omit",signal:controller.signal,body:JSON.stringify({model:endpoint.model,messages,temperature:0,max_tokens:comments.length===1?160:1024,stream:!1})}),bodyText=await response.text();if(!response.ok)return{ok:!1,error:extractApiErrorMessage(response.status,response.statusText,bodyText)};let parsedBody;try{parsedBody=JSON.parse(bodyText)}catch{return{ok:!1,error:"API returned non-JSON response."}}let content=extractMessageContent(parsedBody),verdicts=parseCommentAiFilterResponse(content,comments);if(!verdicts){let preview=content.replace(/\s+/gu," ").trim().slice(0,120);return{ok:!1,error:preview?`Unexpected model output format: ${preview}`:"Model returned an empty response."}}return{ok:!0,results:verdicts,model:endpoint.model}}catch(error){return error instanceof DOMException&&error.name==="AbortError"?{ok:!1,error:`Request timed out (${REQUEST_TIMEOUT_MS/1e3}s).`}:{ok:!1,error:(error instanceof Error?error.message:String(error))||"Network request failed."}}finally{clearTimeout(timer)}}async function handleClassifyRequest(request){if(!request||!Array.isArray(request.comments))return{ok:!1,error:"Invalid comment batch payload."};let sanitized=[];for(let item of request.comments.slice(0,MAX_COMMENTS_PER_CALL)){if(!item||typeof item.id!="string"||!item.id.trim()||typeof item.text!="string")continue;let text=item.text.trim();text&&sanitized.push({id:item.id.trim(),author:typeof item.author=="string"?item.author:void 0,text,isReply:!!item.isReply,likeCount:typeof item.likeCount=="number"?item.likeCount:void 0})}if(!sanitized.length)return{ok:!0,results:[],model:""};let config=await readCommentAiFilterConfig();return callCommentAiFilterApi(sanitized,config,request.context?.title)}async function handleTestRequest(request){let startedAt=Date.now(),config=await readCommentAiFilterConfig(request?.config),sampleComments=[{id:"sample-normal",text:"\u526A\u8F91\u8282\u594F\u5F88\u8212\u670D\uFF0C\u7EC6\u8282\u8BB2\u89E3\u5F97\u5F88\u6E05\u695A\uFF0C\u5B66\u5230\u4E86\u4E0D\u5C11\u4E1C\u897F\uFF01"},{id:"sample-spam",text:"\u52A0V\u514D\u8D39\u9886\u5168\u5957\u8D44\u6E90\uFF0C\u70B9\u6211\u4E3B\u9875\u7B80\u4ECB\u9650\u65F6\u798F\u5229\u5148\u5230\u5148\u5F97\uFF01"}],responses=await Promise.all(sampleComments.map(sample=>callCommentAiFilterApi([sample],config,"AI \u8BC4\u8BBA\u8FC7\u6EE4\u8FDE\u901A\u6027\u6D4B\u8BD5"))),latencyMs=Date.now()-startedAt,failed=responses.find(res=>!res.ok);if(failed&&!failed.ok)return{ok:!1,error:failed.error,latencyMs};let allResults=responses.flatMap(res=>res.ok?res.results:[]),model=responses.find(res=>res.ok&&res.model)?.ok?responses.find(res=>res.ok&&res.model).model:"",flagged=allResults.filter(item=>item.lowQuality);return{ok:!0,latencyMs,model,flaggedCount:flagged.length,sampleReason:flagged[0]?.reason||flagged[0]?.category}}function setupCommentAiFilter(){ensureIndexTranslateHeaderRule(),onMessage(COMMENT_AI_FILTER_CLASSIFY_MESSAGE,request=>handleClassifyRequest(request)),onMessage(COMMENT_AI_FILTER_TEST_MESSAGE,request=>handleTestRequest(request))}var import_runtime_bridge8=__toESM(require_runtime_bridge(),1);var IB_RUNTIME_STARTUP_RETRY_DELAYS=[500,1500],IB_RUNTIME_PING_TIMEOUT_MS=2e3,IB_RUNTIME_RESTORE_RETRY_MS=1e3,IB_RUNTIME_STARTUP_AUTO_RELOAD_WINDOW_MS=6e4,REFRESH_UPDATE_STORAGE_KEY="pageModuleRefreshUpdate",STARTUP_AT_STORAGE_KEY="pageModuleStartupAt",STARTUP_AUTO_RELOADED_TABS_STORAGE_KEY="pageModuleStartupAutoReloadedTabs",STARTUP_AUTO_RELOAD_SESSION_KEY="ib:startup:auto-reload",latestUpdate,updateStateReady,startupDetectedAt,startupStateReady,startupAutoReloadedTabs=new Set;function restoreStartupState(){return startupStateReady??=(async()=>{try{let stored=await import_runtime_bridge8.default.storage.session.get([STARTUP_AT_STORAGE_KEY,STARTUP_AUTO_RELOADED_TABS_STORAGE_KEY]),storedAt=stored[STARTUP_AT_STORAGE_KEY];startupDetectedAt===void 0&&typeof storedAt=="number"&&Number.isFinite(storedAt)&&storedAt>0&&storedAt<=Date.now()&&(startupDetectedAt=storedAt);let storedTabs=stored[STARTUP_AUTO_RELOADED_TABS_STORAGE_KEY];Array.isArray(storedTabs)&&storedTabs.forEach(id=>{typeof id=="number"&&Number.isInteger(id)&&startupAutoReloadedTabs.add(id)})}catch{}})(),startupStateReady}function persistStartupAutoReloadedTabs(){(async()=>{try{await import_runtime_bridge8.default.storage.session.set({[STARTUP_AUTO_RELOADED_TABS_STORAGE_KEY]:Array.from(startupAutoReloadedTabs)})}catch{}})()}function recordBrowserStartup(){startupDetectedAt=Date.now(),startupAutoReloadedTabs.clear(),(async()=>{try{await import_runtime_bridge8.default.storage.session.set({[STARTUP_AT_STORAGE_KEY]:startupDetectedAt,[STARTUP_AUTO_RELOADED_TABS_STORAGE_KEY]:[]})}catch{}})()}function isWithinStartupAutoReloadWindow(){if(startupDetectedAt===void 0)return!1;let elapsed=Date.now()-startupDetectedAt;return elapsed>=0&&elapsed<=IB_RUNTIME_STARTUP_AUTO_RELOAD_WINDOW_MS}function markTabStartupAutoReloaded(tabId){startupAutoReloadedTabs.add(tabId),persistStartupAutoReloadedTabs()}function clearTabStartupAutoReloaded(tabId){startupAutoReloadedTabs.delete(tabId)&&persistStartupAutoReloadedTabs()}function inspectPageForStartupAutoReload(expectedUrl,sessionKey){let isolatedGlobal=globalThis,urlMatches=!expectedUrl||location.href===expectedUrl,pageLoadingInjected=!!isolatedGlobal.__IB_PAGE_LOADING__,pageModuleInitialized=!!isolatedGlobal.__IB_PAGE_MODULE_READY__,hasIbHost=!!document.getElementById("ib"),hasActiveMediaPlayback=Array.from(document.querySelectorAll("video, audio")).some(media=>!media.paused&&!media.ended&&media.currentTime>0),activeEl=document.activeElement,activeIsEditable=activeEl instanceof HTMLInputElement||activeEl instanceof HTMLTextAreaElement||activeEl instanceof HTMLElement&&activeEl.isContentEditable,hasModifiedInput=Array.from(document.querySelectorAll("textarea, input")).some(field=>{if(field instanceof HTMLInputElement){let type=field.type.toLowerCase();if(["hidden","checkbox","radio","button","submit","reset","range","file"].includes(type))return!1}return field.value.length>0&&field.value!==field.defaultValue}),hasDirtyFormInput=activeIsEditable||hasModifiedInput,alreadyAutoReloaded=!1;try{alreadyAutoReloaded=!!sessionStorage.getItem(sessionKey)}catch{}let canAutoReload=urlMatches&&!pageModuleInitialized&&!hasIbHost&&!hasActiveMediaPlayback&&!hasDirtyFormInput&&!alreadyAutoReloaded;if(canAutoReload)try{sessionStorage.setItem(sessionKey,String(Date.now()))}catch{}return{urlMatches,pageLoadingInjected,pageModuleInitialized,hasIbHost,hasActiveMediaPlayback,hasDirtyFormInput,alreadyAutoReloaded,startupAutoReloadAttempted:alreadyAutoReloaded||canAutoReload,canAutoReload}}function restoreUpdateState(){return updateStateReady??=(async()=>{try{let stored=(await import_runtime_bridge8.default.storage.session.get(REFRESH_UPDATE_STORAGE_KEY))[REFRESH_UPDATE_STORAGE_KEY];!latestUpdate&&stored&&typeof stored.at=="number"&&Number.isFinite(stored.at)&&stored.at>0&&stored.at<=Date.now()&&typeof stored.version=="string"&&(stored.commit===void 0||typeof stored.commit=="string")&&(stored.previousVersion===void 0||typeof stored.previousVersion=="string")&&(latestUpdate=stored)}catch{}})(),updateStateReady}function recordExtensionUpdate(previousVersion){latestUpdate={at:Date.now(),version:import_runtime_bridge8.default.runtime.getManifest().version,commit:IB_RUNTIME_COMMIT,previousVersion},(async()=>{try{await import_runtime_bridge8.default.storage.session.set({[REFRESH_UPDATE_STORAGE_KEY]:latestUpdate})}catch{}})()}async function refreshAllContentScriptTabs(sourceTabId,tabsApi=import_runtime_bridge8.default.tabs){let tabs=await tabsApi.query({url:[...IB_RUNTIME_MATCHES]}),reloadTab=async tabId=>{let tab;try{tab=await tabsApi.get(tabId)}catch{return}isContentScriptTargetUrl(tab.pendingUrl??tab.url)&&await tabsApi.reload(tabId)},failed=(await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0&&tab.id!==sourceTabId&&isContentScriptTargetUrl(tab.pendingUrl??tab.url)).map(tab=>reloadTab(tab.id)))).filter(result=>result.status==="rejected").length;if(failed===0)try{await reloadTab(sourceTabId)}catch{return{failed:1}}return{failed}}var pendingRefreshAll;function setupRefreshAllTabsListener(){import_runtime_bridge8.default.runtime.onMessage.addListener((message,sender)=>typeof message!="object"||message===null||!("type"in message)||message.type!==REFRESH_ALL_IB_RUNTIME_TABS||sender.id!==import_runtime_bridge8.default.runtime.id||sender.frameId!==0||sender.tab?.id===void 0||!isContentScriptTargetUrl(sender.url)?!1:(pendingRefreshAll??=refreshAllContentScriptTabs(sender.tab.id).finally(()=>{pendingRefreshAll=void 0}),pendingRefreshAll))}async function getEligibleActiveTab(tabId,extensionApi){try{let tab=await extensionApi.tabs.get(tabId);if(tab.active===!0&&tab.status==="complete"&&tab.discarded!==!0&&isContentScriptTargetUrl(tab.url))return tab}catch{}}async function pingContentScript(tabId,currentIdentity,extensionApi){let diagnostic={reason:"content-script-unreachable",source:"background",expected:currentIdentity},timeout,timedOut=!1;try{let response=await Promise.race([extensionApi.tabs.sendMessage(tabId,{type:IB_RUNTIME_PING,expectedIdentity:currentIdentity},{frameId:0}),new Promise((_,reject)=>{timeout=setTimeout(()=>{timedOut=!0,reject(new Error("Content script ping timed out"))},IB_RUNTIME_PING_TIMEOUT_MS)})]);if(response===IB_RUNTIME_PONG)return{status:"outdated",diagnostic:{...diagnostic,reason:"legacy-content-script"}};if(isContentScriptPong(response)){let received={name:response.name,runtimeUrl:response.runtimeUrl,version:response.version,commit:response.commit};return received.runtimeUrl!==currentIdentity.runtimeUrl||received.name!==currentIdentity.name?{status:"outdated",diagnostic:{...diagnostic,reason:"identity-mismatch",received}}:received.version!==currentIdentity.version?{status:"outdated",diagnostic:{...diagnostic,reason:"version-mismatch",received}}:{status:"current"}}return{status:"unavailable",diagnostic:{...diagnostic,reason:"content-script-check-failed",failure:"invalid-response"}}}catch(error){let message=(error instanceof Error?error.message:String(error)).toLowerCase(),missingReceiver=message.includes("receiving end does not exist")||message.includes("could not establish connection");return{status:"unavailable",diagnostic:{...diagnostic,reason:missingReceiver?"content-script-unreachable":"content-script-check-failed",failure:timedOut?"timeout":missingReceiver?"receiver-missing":"message-error"}}}finally{clearTimeout(timeout)}}async function promptContentScriptRefresh(tabId,extensionApi=import_runtime_bridge8.default,isCurrentCheck=()=>!0){let initialTab=await getEligibleActiveTab(tabId,extensionApi);if(!initialTab||!isCurrentCheck())return"ineligible";let manifest=import_runtime_bridge8.default.runtime.getManifest(),currentIdentity={name:manifest.name,runtimeUrl:import_runtime_bridge8.default.runtime.getURL(""),version:manifest.version,commit:IB_RUNTIME_COMMIT},stillEligible=async()=>{if(!isCurrentCheck())return!1;let tab=await getEligibleActiveTab(tabId,extensionApi);return isCurrentCheck()&&!!tab&&tab.url===initialTab.url},result=await pingContentScript(tabId,currentIdentity,extensionApi),attempts=1;for(let delay of IB_RUNTIME_STARTUP_RETRY_DELAYS){if(result.status!=="unavailable"||!isCurrentCheck())break;if(await new Promise(resolve=>setTimeout(resolve,delay)),!await stillEligible())return"ineligible";result=await pingContentScript(tabId,currentIdentity,extensionApi),attempts++}if(!await stillEligible())return"ineligible";if(result.status==="current")return"already-injected";await Promise.all([restoreUpdateState(),restoreStartupState()]);let update=latestUpdate?.version===currentIdentity.version&&latestUpdate.commit===currentIdentity.commit?latestUpdate:void 0,pageInjection;if(result.status==="unavailable"&&result.diagnostic.reason==="content-script-unreachable"&&result.diagnostic.failure==="receiver-missing"&&!update&&isWithinStartupAutoReloadWindow()&&!startupAutoReloadedTabs.has(tabId)&&typeof extensionApi.tabs.reload=="function")try{let inspection=(await extensionApi.scripting.executeScript({target:{tabId,frameIds:[0]},func:inspectPageForStartupAutoReload,args:[initialTab.url??"",STARTUP_AUTO_RELOAD_SESSION_KEY],world:"ISOLATED",injectImmediately:!0}))?.[0]?.result;if(inspection&&(pageInjection={pageLoadingInjected:inspection.pageLoadingInjected,pageModuleInitialized:inspection.pageModuleInitialized,hasIbHost:inspection.hasIbHost,startupAutoReloadAttempted:inspection.startupAutoReloadAttempted},inspection.canAutoReload&&await stillEligible())){markTabStartupAutoReloaded(tabId);try{return await extensionApi.tabs.reload(tabId),"auto-reloaded"}catch{if(!await stillEligible())return"ineligible"}}}catch{}let diagnostic={...result.diagnostic,attempts,update,pageInjection:pageInjection??(startupAutoReloadedTabs.has(tabId)?{startupAutoReloadAttempted:!0}:void 0)},copy=getRefreshPromptCopy(await getRefreshPromptLocale(),currentIdentity.version,diagnostic);return await stillEligible()?(await extensionApi.scripting.executeScript({target:{tabId,frameIds:[0]},func:showRefreshPrompt,args:[copy,initialTab.url],world:"ISOLATED",injectImmediately:!0}),"refresh-prompted"):"ineligible"}var pendingPrompts=new Map;function queueContentScriptRefreshPrompt(tabId){if(pendingPrompts.has(tabId))return;let check={cancelled:!1};pendingPrompts.set(tabId,check),promptContentScriptRefresh(tabId,import_runtime_bridge8.default,()=>!check.cancelled).then(result=>{result==="auto-reloaded"?console.log(`[Ibili] Auto-reloaded tab ${tabId} after the page module missed startup.`):result==="refresh-prompted"&&console.log(`[Ibili] Asked tab ${tabId} to refresh its page module.`)}).catch(error=>{console.warn(`[Ibili] Failed to show the refresh prompt in tab ${tabId}.`,error)}).finally(()=>{pendingPrompts.get(tabId)===check&&pendingPrompts.delete(tabId)})}function cancelContentScriptRefreshPrompt(tabId){let check=pendingPrompts.get(tabId);check&&(check.cancelled=!0),pendingPrompts.delete(tabId)}async function queueActiveTabs(){(await import_runtime_bridge8.default.tabs.query({active:!0})).forEach(tab=>{tab.id!==void 0&&queueContentScriptRefreshPrompt(tab.id)})}function queueActiveTabsWithRestoreRetry(){queueActiveTabs().catch(error=>{console.warn("[Ibili] Failed to inspect active tabs.",error)}),globalThis.setTimeout(()=>{queueActiveTabs().catch(error=>{console.warn("[Ibili] Failed to inspect restored tabs.",error)})},IB_RUNTIME_RESTORE_RETRY_MS)}var refreshPromptListenersInitialized=!1;function setupContentScriptRefreshPrompt(){refreshPromptListenersInitialized||(refreshPromptListenersInitialized=!0,setupRefreshAllTabsListener(),import_runtime_bridge8.default.tabs.onActivated.addListener(({tabId})=>{queueContentScriptRefreshPrompt(tabId)}),import_runtime_bridge8.default.tabs.onRemoved.addListener(tabId=>{cancelContentScriptRefreshPrompt(tabId),clearTabStartupAutoReloaded(tabId)}),import_runtime_bridge8.default.tabs.onUpdated.addListener((tabId,changeInfo,tab)=>{(changeInfo.status==="loading"||changeInfo.url)&&cancelContentScriptRefreshPrompt(tabId),changeInfo.status==="complete"&&tab.active&&queueContentScriptRefreshPrompt(tabId)}),import_runtime_bridge8.default.runtime.onStartup.addListener(()=>{recordBrowserStartup(),queueActiveTabsWithRestoreRetry()}),import_runtime_bridge8.default.runtime.onInstalled.addListener(details=>{details.reason!=="install"&&(details.reason==="update"&&recordExtensionUpdate(details.previousVersion),queueActiveTabsWithRestoreRetry())}),queueActiveTabs().catch(error=>{console.warn("[Ibili] Failed to inspect active tabs.",error)}))}var import_runtime_bridge9=__toESM(require_runtime_bridge(),1);var TOP_BAR_STATE_MESSAGE={CLAIM_REFRESH:"topBarState:claimRefresh",PUBLISH:"topBarState:publish",RELEASE_REFRESH:"topBarState:releaseRefresh",INVALIDATE:"topBarState:invalidate",INVALIDATED:"topBarState:invalidated",FAVORITES_CHANGED:"topBarState:favoritesChanged",UPDATED:"topBarState:updated",LOGIN_STATE_CHANGED:"topBarState:loginStateChanged"};var WATCHED_COOKIE_NAMES=new Set(["DedeUserID","SESSDATA"]),BROADCAST_COALESCE_MS=200,broadcastTimer=null;function setupLoginStateWatcher(){import_runtime_bridge9.default.cookies.onChanged.addListener(({cookie})=>{let normalizedDomain=cookie.domain.trim().toLowerCase().replace(/^\.+/,""),isBilibiliDomain=normalizedDomain==="bilibili.com"||normalizedDomain.endsWith(".bilibili.com");!WATCHED_COOKIE_NAMES.has(cookie.name)||!isBilibiliDomain||scheduleBroadcastLoginStateChanged()})}function scheduleBroadcastLoginStateChanged(){broadcastTimer!==null&&clearTimeout(broadcastTimer),broadcastTimer=setTimeout(()=>{broadcastTimer=null,broadcastLoginStateChanged()},BROADCAST_COALESCE_MS)}async function broadcastLoginStateChanged(){try{let tabs=await import_runtime_bridge9.default.tabs.query({url:[...IB_RUNTIME_MATCHES]});await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0).map(tab=>import_runtime_bridge9.default.tabs.sendMessage(tab.id,{type:TOP_BAR_STATE_MESSAGE.LOGIN_STATE_CHANGED})))}catch{}}var import_runtime_bridge12=__toESM(require_runtime_bridge(),1);var import_runtime_bridge11=__toESM(require_runtime_bridge(),1);var import_runtime_bridge10=__toESM(require_runtime_bridge(),1),STORAGE_KEY="apiResponseCache:v1";function isSuccessfulResponse(response){return response?.code===0&&response.data!==void 0&&response.data!==null}function createApiResponseCache(sessionStorage2=import_runtime_bridge10.default.storage?.session){let entries=new Map,pendingRequests=new Map,loadPromise,persistQueue=Promise.resolve(),persistScheduled=!1;async function load(){try{let cached=(await sessionStorage2?.get(STORAGE_KEY))?.[STORAGE_KEY];if(!cached||typeof cached!="object")return;for(let[key,value]of Object.entries(cached)){let entry=value;entry&&Number.isFinite(entry.expiresAt)&&entry.expiresAt>Date.now()&&isSuccessfulResponse(entry.response)&&entries.set(key,entry)}}catch{}}function persist(){return persistScheduled||(persistScheduled=!0,persistQueue=persistQueue.then(async()=>{persistScheduled=!1,await sessionStorage2?.set({[STORAGE_KEY]:Object.fromEntries(entries)})}).catch(()=>{})),persistQueue}return async(key,maxAge,request)=>{loadPromise??=load(),await loadPromise;for(let[entryKey,entry]of entries)entry.expiresAt<=Date.now()&&entries.delete(entryKey);let cached=entries.get(key);if(cached)return cached.response;let pending=pendingRequests.get(key);if(pending)return pending;let result=Promise.resolve().then(request).then(response=>(isSuccessfulResponse(response)&&(entries.set(key,{response,expiresAt:Date.now()+maxAge}),persist()),response)).finally(()=>{pendingRequests.delete(key)});return pendingRequests.set(key,result),result}}var REQUEST_TIMEOUT_MS2=2e4;async function withRequestTimeout(run,parent){let controller=new AbortController,abort=()=>controller.abort(parent?.reason);parent?.aborted?abort():parent?.addEventListener("abort",abort,{once:!0});let timer=setTimeout(()=>{controller.abort(new DOMException("API request timed out","TimeoutError"))},REQUEST_TIMEOUT_MS2);try{return controller.signal.throwIfAborted(),await waitWithSignal(Promise.resolve().then(()=>(controller.signal.throwIfAborted(),run(controller.signal))),controller.signal)}finally{clearTimeout(timer),parent?.removeEventListener("abort",abort)}}var import_md52=__toESM(require_md5(),1);var MIXIN_KEY_ENC_TAB=[46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52],BILIBILI_API_ORIGIN="https://api.bilibili.com",NAV_PATH="/x/web-interface/nav",BILI_TICKET_PATH="/x/web-interface/bili_ticket",FEEDBACK_DISLIKE_PATH="/x/web-interface/feedback/dislike";function parseBilibiliApiUrl(url){try{let parsedUrl=new URL(url);return parsedUrl.origin===BILIBILI_API_ORIGIN?parsedUrl:null}catch{return null}}function isBilibiliNavUrl(url){return parseBilibiliApiUrl(url)?.pathname===NAV_PATH}var authenticatedWbiKeysCache=null,anonymousWbiKeysCache=null,fetchingKeysPromise=null,fetchingNoCookieKeysPromise=null;function extractKeyFromUrl(url){let match=url.match(/\/([^/]+)\.png$/);return match?match[1]:""}function generateMixinKey(imgKey,subKey){let rawWbiKey=imgKey+subKey,mixinKey="";for(let i=0;i<32;i++)mixinKey+=rawWbiKey[MIXIN_KEY_ENC_TAB[i]];return mixinKey}function encodeWbiParam(value){let filtered=String(value).replace(/[!'()*]/g,"");return encodeURIComponent(filtered)}function storeWbiKeys(imgUrl,subUrl,options={}){let imgKey=extractKeyFromUrl(imgUrl),subKey=extractKeyFromUrl(subUrl);if(imgKey&&subKey){let keys={imgKey,subKey,timestamp:Date.now()};options.noCookie?anonymousWbiKeysCache=keys:authenticatedWbiKeysCache=keys,console.log(`[WBI] Stored ${options.noCookie?"anonymous":"authenticated"} keys from nav interface`)}}function getWbiKeys(options={}){let now=Date.now(),maxAge=1440*60*1e3,keys=options.noCookie?anonymousWbiKeysCache:authenticatedWbiKeysCache;if(keys){if(now-keys.timestamp<=maxAge)return keys;options.noCookie?anonymousWbiKeysCache=null:authenticatedWbiKeysCache=null}return null}function clearWbiKeys(options={}){options.noCookie?anonymousWbiKeysCache=null:authenticatedWbiKeysCache=null,console.log(`[WBI] Cleared ${options.noCookie?"anonymous":"authenticated"} WBI keys cache`)}function addWbiSign(params,options={}){let keys=getWbiKeys(options);if(!keys)return params;let wts=Math.round(Date.now()/1e3),signParams={...params,wts},sortedKeys=Object.keys(signParams).sort(),queryParts=[];for(let key of sortedKeys){let value=signParams[key];value!=null&&value!==""&&queryParts.push(`${encodeWbiParam(key)}=${encodeWbiParam(value)}`)}let queryString=queryParts.join("&"),mixinKey=generateMixinKey(keys.imgKey,keys.subKey),w_rid=(0,import_md52.default)(queryString+mixinKey);return{...signParams,w_rid}}async function getBilibiliCookies(){try{return(await(await Promise.resolve().then(()=>__toESM(require_runtime_bridge(),1)).then(m=>m.default)).cookies.getAll({domain:".bilibili.com"})).map(cookie=>`${cookie.name}=${cookie.value}`).join("; ")}catch{return""}}async function initWbiKeys(options={}){let noCookie=options.noCookie===!0;if(getWbiKeys(options))return!0;if(noCookie){if(fetchingNoCookieKeysPromise)return await fetchingNoCookieKeysPromise}else if(fetchingKeysPromise)return await fetchingKeysPromise;let fetchPromise=(async()=>{try{let navData=await withRequestTimeout(async signal=>{let cookieStr=noCookie?"":await getBilibiliCookies();signal.throwIfAborted();let headers={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",Referer:"https://www.bilibili.com/"};return cookieStr&&(headers.Cookie=cookieStr),(await fetch("https://api.bilibili.com/x/web-interface/nav",{method:"GET",headers,credentials:noCookie?"omit":"include",signal})).json()});if(navData.code===0&&navData.data&&navData.data.wbi_img){let{img_url,sub_url}=navData.data.wbi_img;if(img_url&&sub_url)return storeWbiKeys(img_url,sub_url,options),!0}else if(navData.code===-101&&navData.data&&navData.data.wbi_img){let{img_url,sub_url}=navData.data.wbi_img;if(img_url&&sub_url)return storeWbiKeys(img_url,sub_url,options),!0}return console.warn("[WBI] WBI keys not found in nav response"),!1}catch(error){return console.error("[WBI] Failed to initialize WBI keys:",error),!1}finally{noCookie?fetchingNoCookieKeysPromise=null:fetchingKeysPromise=null}})();return noCookie?fetchingNoCookieKeysPromise=fetchPromise:fetchingKeysPromise=fetchPromise,await fetchPromise}function needsWbiSign(url){let parsedUrl=parseBilibiliApiUrl(url);if(!parsedUrl)return!1;let{pathname}=parsedUrl;return pathname===NAV_PATH||pathname===BILI_TICKET_PATH?!1:pathname===FEEDBACK_DISLIKE_PATH||pathname.includes("/wbi/")?!0:/\/x\/.*\/v[123]\//.test(pathname)}var cacheApiResponse=createApiResponseCache(),ApiRiskControlError=class extends Error{constructor(message="\u68C0\u6D4B\u5230\u98CE\u63A7\u9875\u9762\uFF0CAPI\u8FD4\u56DE\u4E86HTML\u800C\u4E0D\u662FJSON"){super(message),this.name="ApiRiskControlError"}},ApiInvalidResponseError=class extends Error{constructor(status){super(`Invalid JSON response (HTTP ${status})`),this.name="ApiInvalidResponseError"}};async function toJsonHandler(data){let contentType=data.headers.get("content-type"),isServerError=data.status>=500;if(contentType&&contentType.includes("text/html"))throw isServerError?new ApiInvalidResponseError(data.status):new ApiRiskControlError;let fallbackResponse=data.clone();try{return await data.json()}catch{let text=await fallbackResponse.text();throw!isServerError&&(text.trim().startsWith("<!DOCTYPE")||text.trim().startsWith("<html"))?new ApiRiskControlError:new ApiInvalidResponseError(data.status)}}function toData(data){return data}var AHS={J_D:[toJsonHandler,toData]};function apiListenerFactory(API_MAP){return async(data,sender,signal)=>{let typedMessage=data,pageModuleQuery=typedMessage.pageModuleQuery;if(!pageModuleQuery||!API_MAP[pageModuleQuery])return console.error(`Cannot find this pageModuleQuery: ${pageModuleQuery}`);if(typeof API_MAP[pageModuleQuery]=="function")return API_MAP[pageModuleQuery](typedMessage,sender);let api=API_MAP[pageModuleQuery];return await doCachedRequest(typedMessage,api,sender,sender?.tab,void 0,signal)}}async function doCachedRequest(message,api,sender,tab,cookies,signal){signal?.throwIfAborted();let request=()=>doRequest(message,api,sender,cookies,signal);if(!api.cacheMaxAge||api._fetch.method.toLowerCase()!=="get")return request();let noCookie=api._fetch.credentials==="omit"||message.ibNoCookie===!0,accountId="";if(!noCookie)try{accountId=(cookies?cookies.find(cookie=>cookie.name==="DedeUserID"):await import_runtime_bridge11.default.cookies.get({url:api.url,name:"DedeUserID"}))?.value??""}catch{return request()}let key=JSON.stringify([api.url,tab?.incognito??!1,tab?.cookieStoreId??"default",noCookie,accountId,Object.entries(message).sort(([a],[b])=>a.localeCompare(b))]);return signal?.throwIfAborted(),waitWithSignal(cacheApiResponse(key,api.cacheMaxAge,()=>doRequest(message,api,sender,cookies)),signal)}function doRequest(message,api,sender,cookies,signal){return api._fetch.method.toLowerCase()==="get"?withRequestTimeout(requestSignal=>performApiRequest(message,api,sender,cookies,requestSignal),signal):performApiRequest(message,api,sender,cookies)}async function performApiRequest(message,api,sender,cookies,signal){let startedAt=Date.now(),attempt={url:api.url,method:api._fetch.method},hasReportedFailure=!1,reportFailure=failure=>{hasReportedFailure||(!signal?.aborted||signal.reason?.name==="TimeoutError")&&(hasReportedFailure=!0,reportApiFailure(sender,"web",message.pageModuleQuery,attempt,startedAt,failure))};try{let isWbiSignatureRejected2=function(response){return!!(response&&typeof response=="object"&&"code"in response&&response.code===-403)};var isWbiSignatureRejected=isWbiSignatureRejected2;let{pageModuleQuery,ibNoCookie=!1,ibLocale,...rest}=message;rest=rest||{};let{_fetch,url,params={},afterHandle}=api,{method,headers={},body,bodySerializer,querySerializer,credentials:configuredCredentials="include"}=_fetch,credentials=ibNoCookie?"omit":configuredCredentials,isGET=method.toLocaleLowerCase()==="get",targetParams=Object.assign({},params),targetBody=Object.assign({},body);Object.keys(rest).forEach(key=>{rest[key]!==void 0&&(body&&body[key]!==void 0&&(targetBody[key]=rest[key]),(params[key]!==void 0||!body||body[key]===void 0)&&(targetParams[key]=rest[key]))}),ibLocale&&isGET&&parseBilibiliApiUrl(url)&&!isBilibiliNavUrl(url)&&(targetParams["x-bili-locale-json"]=ibLocale);let baseUrl=url,needsWbi=needsWbiSign(url),wbiKeyOptions={noCookie:credentials==="omit"};if(attempt.credentials=credentials,needsWbi&&(attempt.wbi={signed:!1,refreshedKeys:!1,fellBackToUnsigned:!1}),needsWbi&&!getWbiKeys(wbiKeyOptions))try{await waitWithSignal(initWbiKeys(wbiKeyOptions),signal)}catch(error){signal?.throwIfAborted(),console.error("[doRequest] Failed to fetch WBI keys:",error)}let performRequest=useWbi=>{signal?.throwIfAborted();let requestUrl=baseUrl,requestParams=Object.assign({},targetParams);if(needsWbi&&useWbi&&(requestParams=addWbiSign(requestParams,wbiKeyOptions)),Object.keys(requestParams).length){let urlParams=new URLSearchParams;for(let key in requestParams){let value=requestParams[key];value!=null&&value!==""&&urlParams.append(key,value)}requestUrl+=`?${querySerializer?querySerializer(urlParams):urlParams.toString()}`}let requestBody=targetBody;isGET||(requestBody=bodySerializer?bodySerializer(targetBody):headers&&headers["Content-Type"]&&headers["Content-Type"].includes("application/x-www-form-urlencoded")?new URLSearchParams(targetBody):JSON.stringify(targetBody));let requestHeaders={...headers};if(cookies&&credentials!=="omit"){let cookieStr=cookies.map(cookie=>`${cookie.name}=${cookie.value}`).join("; ");requestHeaders["firefox-multi-account-cookie"]=cookieStr}requestHeaders.Referer||(requestHeaders.Referer="https://www.bilibili.com/"),requestUrl.includes("/x/space/wbi/arc/search")&&targetParams.mid&&(requestHeaders.Referer=`https://space.bilibili.com/${targetParams.mid}/`);let fetchOpt={method,headers:requestHeaders,credentials,signal};return isGET||(fetchOpt.body=requestBody),attempt.url=requestUrl,attempt.body=isGET?void 0:requestBody,attempt.status=void 0,attempt.contentType=void 0,attempt.preview=void 0,attempt.wbi&&(attempt.wbi.signed=useWbi),fetch(requestUrl,fetchOpt)},hasTriedWithoutWbi=!1,hasRefreshedWbiKeys=!1,executeFullRequest=async useWbi=>{let response=await performRequest(useWbi);if(captureApiResponse(attempt,response),isBilibiliNavUrl(baseUrl)){let clonedResponse=response.clone();try{let data=await clonedResponse.json();if(data.code===0&&data.data&&data.data.wbi_img){let{img_url,sub_url}=data.data.wbi_img;img_url&&sub_url&&storeWbiKeys(img_url,sub_url,wbiKeyOptions)}}catch{}}for(let func of afterHandle)response=await func(response);return response};return(async()=>{try{let response=await executeFullRequest(!0);return needsWbi&&!hasRefreshedWbiKeys&&isWbiSignatureRejected2(response)&&(hasRefreshedWbiKeys=!0,attempt.wbi&&(attempt.wbi.refreshedKeys=!0),console.warn("[Ibili][WBI] \u7B7E\u540D\u88AB\u63A5\u53E3\u62D2\u7EDD\uFF0C\u5237\u65B0\u5BC6\u94A5\u540E\u91CD\u8BD5",{url:baseUrl,noCookie:wbiKeyOptions.noCookie,code:-403}),clearWbiKeys(wbiKeyOptions),await waitWithSignal(initWbiKeys(wbiKeyOptions),signal)?(response=await executeFullRequest(!0),isWbiSignatureRejected2(response)&&console.error("[Ibili][WBI] \u5237\u65B0\u5BC6\u94A5\u540E\u7B7E\u540D\u4ECD\u88AB\u63A5\u53E3\u62D2\u7EDD",{url:baseUrl,noCookie:wbiKeyOptions.noCookie,code:-403})):console.error("[Ibili][WBI] \u7B7E\u540D\u88AB\u63A5\u53E3\u62D2\u7EDD\u4E14\u5BC6\u94A5\u5237\u65B0\u5931\u8D25",{url:baseUrl,noCookie:wbiKeyOptions.noCookie,code:-403})),response}catch(error){if(signal?.throwIfAborted(),error instanceof ApiHostPermissionError)throw error;let missingOrigin=await getMissingHostPermissionOrigin(attempt.url);if(missingOrigin)throw attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin,new ApiHostPermissionError(missingOrigin);if(needsWbi&&!hasTriedWithoutWbi){hasTriedWithoutWbi=!0,attempt.wbi&&(attempt.wbi.fellBackToUnsigned=!0);let errorRecord=error&&typeof error=="object"?error:void 0;return console.warn("[Ibili][WBI] \u5E26\u7B7E\u540D\u8BF7\u6C42\u5F02\u5E38\uFF0C\u964D\u7EA7\u4E3A\u65E0\u7B7E\u540D\u8BF7\u6C42",{url:baseUrl,noCookie:wbiKeyOptions.noCookie,code:errorRecord?.code,message:error instanceof Error?error.message:String(error),error}),await executeFullRequest(!1)}throw error}})().then(async response=>{if(isApiResponseFailure(response)){let missingOrigin=await getMissingHostPermissionOrigin(attempt.url);if(missingOrigin){attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin;let permissionError=new ApiHostPermissionError(missingOrigin);throw reportFailure({response,error:permissionError}),permissionError}reportFailure({response})}return response}).catch(async error=>{let resolvedError=error;if(!(resolvedError instanceof ApiHostPermissionError)&&attempt.missingHostPermission===void 0&&!signal?.aborted){let missingOrigin=await getMissingHostPermissionOrigin(attempt.url);missingOrigin&&(attempt.missingHostPermission=!0,attempt.missingHostOrigin=missingOrigin,resolvedError=new ApiHostPermissionError(missingOrigin))}if(reportFailure({error:resolvedError}),signal?.throwIfAborted(),resolvedError instanceof ApiHostPermissionError)throw resolvedError;if(resolvedError instanceof ApiRiskControlError){let riskError=new Error(resolvedError.message);throw Object.assign(riskError,{code:-412,isRiskControl:!0}),riskError}let apiError=new Error(resolvedError.message||"\u8BF7\u6C42\u5931\u8D25");throw Object.assign(apiError,{code:-1,originalError:resolvedError.toString()}),apiError})}catch(e){reportFailure({error:e}),signal?.throwIfAborted();let initError=new Error(e instanceof Error?e.message:"\u8BF7\u6C42\u521D\u59CB\u5316\u5931\u8D25");return Object.assign(initError,{code:-1,originalError:e instanceof Error?e.toString():String(e)}),Promise.reject(initError)}}var API_ANIME={getPopularAnimeList:{url:"https://api.bilibili.com/pgc/web/rank/list",_fetch:{method:"get"},params:{season_type:1,day:3},afterHandle:AHS.J_D},getAnimeWatchList:{url:"https://api.bilibili.com/x/space/bangumi/follow/list",_fetch:{method:"get"},params:{pn:1,ps:15,type:1,follow_status:0,vmid:""},afterHandle:AHS.J_D},getRecommendAnimeList:{url:"https://api.bilibili.com/pgc/page/web/v3/feed",_fetch:{method:"get"},params:{coursor:0,name:"anime"},afterHandle:AHS.J_D},getAnimeTimeTable:{url:"https://api.bilibili.com/pgc/web/timeline",_fetch:{method:"get"},params:{types:1,before:6,after:6},afterHandle:AHS.J_D},getAnimeDetail:{url:"https://api.bilibili.com/pgc/view/web/season",_fetch:{method:"get"},params:{},afterHandle:AHS.J_D}},anime_default=API_ANIME;var API_AUTH={logout:{url:"https://passport.bilibili.com/login/exit/v2",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{biliCSRF:""}},params:{biliCSRF:""},afterHandle:AHS.J_D}},auth_default=API_AUTH;var API_FAVORITE={getFavoriteCategories:{url:"https://api.bilibili.com/x/v3/fav/folder/created/list-all",_fetch:{method:"get"},params:{up_mid:"",type:void 0,rid:void 0},afterHandle:AHS.J_D},updateVideoFavorites:{url:"https://api.bilibili.com/x/v3/fav/resource/deal",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{rid:0,type:2,add_media_ids:"",del_media_ids:"",platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},getFavoriteResources:{url:"https://api.bilibili.com/x/v3/fav/resource/list",_fetch:{method:"get"},params:{media_id:-1,pn:1,ps:20,keyword:"",order:"mtime",type:0,tid:0,platform:"web"},afterHandle:AHS.J_D},getFavoriteResourceIds:{url:"https://api.bilibili.com/x/v3/fav/resource/ids",_fetch:{method:"get"},params:{media_id:-1,platform:"web"},afterHandle:AHS.J_D},getFavoriteMediaList:{url:"https://api.bilibili.com/x/v2/medialist/resource/list",_fetch:{method:"get"},params:{type:3,biz_id:-1,oid:"",otype:2,ps:100,direction:!1,desc:!0,sort_field:1,tid:0,with_current:!1},afterHandle:AHS.J_D},getCollectedFavoriteSeasons:{url:"https://api.bilibili.com/x/v3/fav/folder/collected/list",_fetch:{method:"get"},params:{pn:1,ps:50,up_mid:"",platform:"web",web_location:"333.1387"},afterHandle:AHS.J_D},getFavoriteSeasonResources:{url:"https://api.bilibili.com/x/space/fav/season/list",_fetch:{method:"get"},params:{season_id:-1,pn:1,ps:40,web_location:"333.1387"},afterHandle:AHS.J_D},getFavoriteArticles:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/opus/feed/fav",_fetch:{method:"get"},params:{page:1,page_size:20,offset:"",timezone_offset:-480,web_location:"333.1387"},afterHandle:AHS.J_D},patchDelFavoriteResources:{url:"https://api.bilibili.com/x/v3/fav/resource/batch-del",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{resources:"",media_id:0,platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},moveFavoriteResources:{url:"https://api.bilibili.com/x/v3/fav/resource/move",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{resources:"",src_media_id:0,tar_media_id:0,mid:"",platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},copyFavoriteResources:{url:"https://api.bilibili.com/x/v3/fav/resource/copy",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{resources:"",src_media_id:0,tar_media_id:0,mid:"",platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},editFavoriteFolder:{url:"https://api.bilibili.com/x/v3/fav/folder/edit",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{media_id:0,title:"",privacy:0,platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},delFavoriteFolder:{url:"https://api.bilibili.com/x/v3/fav/folder/del",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{media_ids:"",platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},unfavFavoriteFolder:{url:"https://api.bilibili.com/x/v3/fav/folder/unfav",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{media_id:0,platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D},unfavFavoriteSeason:{url:"https://api.bilibili.com/x/v3/fav/season/unfav",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:{season_id:0,platform:"web",csrf:""}},params:{},afterHandle:AHS.J_D}},favorite_default=API_FAVORITE;var API_HISTORY={getHistoryList:{url:"https://api.bilibili.com/x/web-interface/history/cursor",_fetch:{method:"get"},params:{ps:20,type:"",view_at:0},afterHandle:AHS.J_D},searchHistoryList:{url:"https://api.bilibili.com/x/web-interface/history/search",_fetch:{method:"get"},params:{pn:1,keyword:"",business:"all"},afterHandle:AHS.J_D},deleteHistoryItem:{url:"https://api.bilibili.com/x/v2/history/delete",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{kid:"",csrf:""}},afterHandle:AHS.J_D},clearAllHistory:{url:"https://api.bilibili.com/x/v2/history/clear",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{csrf:""}},afterHandle:AHS.J_D},getHistoryPauseStatus:{url:"https://api.bilibili.com/x/v2/history/shadow",_fetch:{method:"get"},params:{},afterHandle:AHS.J_D},setHistoryPauseStatus:{url:"https://api.bilibili.com/x/v2/history/shadow/set",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{switch:!1,csrf:""}},afterHandle:AHS.J_D}},history_default=API_HISTORY;var API_LIVE={getFollowingLiveList:{url:"https://api.live.bilibili.com/xlive/web-ucenter/user/following",_fetch:{method:"get"},params:{page:1,page_size:9,ignoreRecord:1,hit_ab:!0},afterHandle:AHS.J_D},getRecommendedLiveList:{url:"https://api.live.bilibili.com/xlive/web-interface/v1/index/getListByArea",_fetch:{method:"get"},params:{sort_type:"online",area_id:0,page:1,page_size:9},afterHandle:AHS.J_D},getLivePlayUrl:{url:"https://api.live.bilibili.com/room/v1/Room/playUrl",_fetch:{method:"get"},params:{cid:0,platform:"web",qn:80},afterHandle:AHS.J_D}},live_default=API_LIVE;function serializeMomentVoteBody(body){let dynamicId=String(body.dynamic_id??""),serializedDynamicId=/^\d+$/.test(dynamicId)?dynamicId:"0",{dynamic_id:_dynamicId,...rest}=body;return`${JSON.stringify(rest).slice(0,-1)},"dynamic_id":${serializedDynamicId}}`}function serializeCommentForm(body){let form=new URLSearchParams;for(let[key,value]of Object.entries(body))value!=null&&value!==""&&form.append(key,String(value));return form}function serializeMomentRemoveBody(body){return JSON.stringify({...body.extra,dyn_id_str:String(body.dyn_id_str||"")})}function serializeImageUpload(body){let match=/^data:([^;,]+);base64,([\w+/=]+)$/.exec(String(body.file_up||""));if(!match)throw new Error("Invalid image data");let binary=atob(match[2]),bytes=new Uint8Array(binary.length);for(let index=0;index<binary.length;index++)bytes[index]=binary.charCodeAt(index);let form=new FormData;return form.append("file_up",new Blob([bytes],{type:match[1]}),String(body.file_name||"image")),form.append("category",String(body.category||"daily")),form.append("biz",String(body.biz||"new_dyn")),form.append("csrf",String(body.csrf||"")),form}var API_MOMENT={getMomentComments:{url:"https://api.bilibili.com/x/v2/reply",_fetch:{method:"get"},params:{type:17,oid:"",sort:0,nohot:1,pn:1,ps:20},afterHandle:AHS.J_D},getMomentCommentReplies:{url:"https://api.bilibili.com/x/v2/reply/reply",_fetch:{method:"get"},params:{type:17,oid:"",root:"",pn:1,ps:20},afterHandle:AHS.J_D},setMomentCommentLike:{url:"https://api.bilibili.com/x/v2/reply/action",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{type:17,oid:"",rpid:"",action:1,csrf:""}},afterHandle:AHS.J_D},addMomentComment:{url:"https://api.bilibili.com/x/v2/reply/add",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{type:17,oid:"",root:"",parent:"",message:"",plat:1,at_name_to_mid:"",pictures:"",sync_to_dynamic:"",gaia_source:"main_web",statistics:JSON.stringify({appId:100,platform:5}),csrf:""},bodySerializer:serializeCommentForm},afterHandle:AHS.J_D},deleteMomentComment:{url:"https://api.bilibili.com/x/v2/reply/del",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{type:17,oid:"",rpid:"",csrf:""}},afterHandle:AHS.J_D},uploadMomentCommentImage:{url:"https://api.bilibili.com/x/dynamic/feed/draw/upload_bfs",_fetch:{method:"post",body:{file_up:"",file_name:"",category:"daily",biz:"new_dyn",csrf:""},bodySerializer:serializeImageUpload},afterHandle:AHS.J_D},getTopBarNewMomentsCount:{url:"https://api.bilibili.com/x/web-interface/dynamic/entrance",_fetch:{method:"get"},params:{},afterHandle:AHS.J_D},getTopBarMoments:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/feed/nav",_fetch:{method:"get"},params:{type:"video",update_baseline:"",offset:""},afterHandle:AHS.J_D},getTopBarLiveMoments:{url:"https://api.live.bilibili.com/xlive/web-ucenter/v1/xfetter/FeedList",_fetch:{method:"get"},params:{page:1,pagesize:10},afterHandle:AHS.J_D},getMoments:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/feed/all",_fetch:{method:"get"},params:{type:"all",offset:"",update_baseline:"",features:"itemOpusStyle,listOnlyfans,opusBigCover,onlyfansVote,decorationCard,onlyfansAssetsV2,forwardListHidden,ugcDelete,onlyfansQaCard"},afterHandle:AHS.J_D},getMomentsPortal:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/portal",_fetch:{method:"get"},params:{up_list_more:1,web_location:"333.1365"},afterHandle:AHS.J_D},getMomentDetail:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/detail",_fetch:{method:"get"},params:{id:"",features:"itemOpusStyle,listOnlyfans,opusBigCover,onlyfansVote,decorationCard,onlyfansAssetsV2,htmlNewStyle"},afterHandle:AHS.J_D},setMomentLike:{url:"https://api.bilibili.com/x/dynamic/feed/dyn/thumb",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{dyn_id_str:"",up:1,spmid:"333.1369.0.0",from_spmid:"333.999.0.0"}},params:{csrf:""},afterHandle:AHS.J_D},removeMoment:{url:"https://api.bilibili.com/x/dynamic/feed/operate/remove",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{dyn_id_str:"",extra:{}},bodySerializer:serializeMomentRemoveBody},params:{csrf:"",platform:"web"},afterHandle:AHS.J_D},reportMoment:{url:"https://api.bilibili.com/x/dynamic/feed/dynamic_report/add",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{accused_uid:0,dynamic_id:"",reason_type:0,reason_desc:null}},params:{csrf:""},afterHandle:AHS.J_D},getRepostConfig:{url:"https://api.bilibili.com/x/dynamic/feed/create/init_check",_fetch:{method:"get"},params:{scene:2},afterHandle:AHS.J_D},getRepostEmotes:{url:"https://api.bilibili.com/x/emote/user/panel/web",_fetch:{method:"get"},params:{business:"reply"},afterHandle:AHS.J_D},searchRepostMentions:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/mention/search",_fetch:{method:"get"},params:{keyword:""},afterHandle:AHS.J_D},searchRepostTopics:{url:"https://api.bilibili.com/x/topic/pub/search",_fetch:{method:"get"},params:{keywords:"",page_size:20,page_num:1},afterHandle:AHS.J_D},getRepostCommercialOrders:{url:"https://cm.bilibili.com/commercialorder/api/web_api/v1/upper/order_dynamic/list",_fetch:{method:"get"},params:{cooperationType:3},afterHandle:AHS.J_D},checkRepost:{url:"https://api.bilibili.com/x/dynamic/feed/create/submit_check",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{content:{},scene:4,attach_card:void 0}},params:{csrf:""},afterHandle:AHS.J_D},submitRepost:{url:"https://api.bilibili.com/x/dynamic/feed/create/dyn",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{dyn_req:{},web_repost_src:{dyn_id_str:""}}},params:{csrf:"",platform:"web"},afterHandle:AHS.J_D},getMomentVote:{url:"https://api.bilibili.com/x/vote/vote_info",_fetch:{method:"get"},params:{vote_id:""},afterHandle:AHS.J_D},submitMomentVote:{url:"https://api.bilibili.com/x/vote/do_vote",_fetch:{method:"post",headers:{"Content-Type":"application/json"},body:{vote_id:0,votes:[],voter_uid:0,status:0,op_bit:0,dynamic_id:"",csrf:"",csrf_token:""},bodySerializer:serializeMomentVoteBody},params:{csrf:""},afterHandle:AHS.J_D},reserveMoment:{url:"https://api.bilibili.com/x/space/reserve",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{sid:"",csrf:""}},afterHandle:AHS.J_D},cancelMomentReservation:{url:"https://api.bilibili.com/x/space/reserve/cancel",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{sid:"",csrf:""}},afterHandle:AHS.J_D},getMomentsByUp:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/feed/all",_fetch:{method:"get"},params:{host_mid:"",type:"all",offset:"",update_baseline:"",page:1,platform:"web",features:"itemOpusStyle,listOnlyfans,opusBigCover,onlyfansVote,decorationCard,onlyfansAssetsV2,forwardListHidden,ugcDelete,onlyfansQaCard",web_location:"333.1365"},afterHandle:AHS.J_D},getUserMoments:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/feed/space",_fetch:{method:"get"},params:{host_mid:"",offset:"",features:"itemOpusStyle"},afterHandle:AHS.J_D},getMomentsUpdate:{url:"https://api.bilibili.com/x/polymer/web-dynamic/v1/feed/all/update",_fetch:{method:"get"},params:{type:"video",offset:"",update_baseline:"0"},afterHandle:AHS.J_D}},moment_default=API_MOMENT;var API_NOTIFICATION={getUnreadMsg:{url:"https://api.bilibili.com/x/msgfeed/unread",_fetch:{method:"get"},params:{build:0,mobi_app:"web"},afterHandle:AHS.J_D},getUnreadDm:{url:"https://api.vc.bilibili.com/session_svr/v1/session_svr/single_unread",_fetch:{method:"get"},params:{build:0,mobi_app:"web",unread_type:0},afterHandle:AHS.J_D}},notification_default=API_NOTIFICATION;var API_RANKING={getRankingVideos:{url:"https://api.bilibili.com/x/web-interface/ranking/v2",_fetch:{method:"get"},params:{rid:0,type:"all"},afterHandle:AHS.J_D},getRankingPgc:{url:"https://api.bilibili.com/pgc/season/rank/web/list",_fetch:{method:"get"},params:{season_type:1,day:3},afterHandle:AHS.J_D},getPopularSeriesList:{url:"https://api.bilibili.com/x/web-interface/popular/series/list",_fetch:{method:"get"},params:{},afterHandle:AHS.J_D},getPopularSeriesOne:{url:"https://api.bilibili.com/x/web-interface/popular/series/one",_fetch:{method:"get"},params:{number:1},afterHandle:AHS.J_D},getPreciousVideos:{url:"https://api.bilibili.com/x/web-interface/popular/precious",_fetch:{method:"get"},params:{},afterHandle:AHS.J_D}},ranking_default=API_RANKING;var SEARCH_PAGE_SIZES={all:42,video:42,pgc:12,user:36,live:42,article:20},SEARCH_ALL_PARAMS={__refresh__:!0,_extra:"",context:"",page:1,page_size:SEARCH_PAGE_SIZES.all,order:"",pubtime_begin_s:0,pubtime_end_s:0,duration:"",from_source:"",from_spmid:"333.337",platform:"pc",highlight:1,single_column:0,keyword:"",qv_id:"",ad_resource:5646,source_tag:3,web_roll_page:1,web_location:1430654},SEARCH_TYPE_PARAMS={category_id:"",search_type:"",ad_resource:5646,__refresh__:!0,_extra:"",context:"",page:1,page_size:SEARCH_PAGE_SIZES.video,order:"",pubtime_begin_s:0,pubtime_end_s:0,duration:"",from_source:"",from_spmid:"333.337",platform:"pc",highlight:1,single_column:0,keyword:"",qv_id:"",source_tag:3,gaia_vtoken:"",web_location:1430654},SEARCH_API_DEFINITIONS={searchAll:{url:"https://api.bilibili.com/x/web-interface/wbi/search/all/v2",params:SEARCH_ALL_PARAMS},searchVideo:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"video",ad_resource:5654,page_size:SEARCH_PAGE_SIZES.video,duration:0,dynamic_offset:0,web_roll_page:1}},searchBangumi:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"media_bangumi",page_size:SEARCH_PAGE_SIZES.pgc}},searchMediaFt:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"media_ft",page_size:SEARCH_PAGE_SIZES.pgc}},searchUser:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"bili_user",page_size:SEARCH_PAGE_SIZES.user,order_sort:0,user_type:0,dynamic_offset:0}},searchLive:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"live",page_size:SEARCH_PAGE_SIZES.live,order:"online",dynamic_offset:0}},searchLiveRoom:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"live",page_size:SEARCH_PAGE_SIZES.live,order:"online",dynamic_offset:0}},searchLiveUser:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"live_user",page_size:SEARCH_PAGE_SIZES.live,order:"online",dynamic_offset:0}},searchArticle:{url:"https://api.bilibili.com/x/web-interface/wbi/search/type",params:{...SEARCH_TYPE_PARAMS,search_type:"article",page_size:SEARCH_PAGE_SIZES.article,order:"totalrank",category_id:0}}};var API_SEARCH={getSearchSuggestion:{url:"https://s.search.bilibili.com/main/suggest",_fetch:{method:"get"},params:{term:"",highlight:""},afterHandle:AHS.J_D},getDefaultSearchRecommendation:{url:"https://api.bilibili.com/x/web-interface/wbi/search/default",cacheMaxAge:600*1e3,_fetch:{method:"get"},params:{},afterHandle:AHS.J_D},getHotSearchList:{url:"https://api.bilibili.com/x/web-interface/wbi/search/square",_fetch:{method:"get"},params:{limit:50,platform:"web"},afterHandle:AHS.J_D},searchAll:{...SEARCH_API_DEFINITIONS.searchAll,_fetch:{method:"get"},afterHandle:AHS.J_D},searchVideo:{...SEARCH_API_DEFINITIONS.searchVideo,_fetch:{method:"get"},afterHandle:AHS.J_D},searchBangumi:{...SEARCH_API_DEFINITIONS.searchBangumi,_fetch:{method:"get"},afterHandle:AHS.J_D},searchMediaFt:{...SEARCH_API_DEFINITIONS.searchMediaFt,_fetch:{method:"get"},afterHandle:AHS.J_D},searchUser:{...SEARCH_API_DEFINITIONS.searchUser,_fetch:{method:"get"},afterHandle:AHS.J_D},searchLive:{...SEARCH_API_DEFINITIONS.searchLive,_fetch:{method:"get"},afterHandle:AHS.J_D},searchLiveRoom:{...SEARCH_API_DEFINITIONS.searchLiveRoom,_fetch:{method:"get"},afterHandle:AHS.J_D},searchLiveUser:{...SEARCH_API_DEFINITIONS.searchLiveUser,_fetch:{method:"get"},afterHandle:AHS.J_D},searchArticle:{...SEARCH_API_DEFINITIONS.searchArticle,_fetch:{method:"get"},afterHandle:AHS.J_D}},search_default=API_SEARCH;var API_USER={getUserInfo:{url:"https://api.bilibili.com/x/web-interface/nav",cacheMaxAge:5e3,_fetch:{method:"get"},afterHandle:AHS.J_D},getUserCard:{url:"https://api.bilibili.com/x/web-interface/card",_fetch:{method:"get"},params:{mid:"",photo:!1},afterHandle:AHS.J_D},getUserStat:{url:"https://api.bilibili.com/x/web-interface/nav/stat",_fetch:{method:"get"},afterHandle:AHS.J_D},relationModify:{url:"https://api.bilibili.com/x/relation/modify",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{fid:"",act:1,re_src:11,csrf:""}},afterHandle:AHS.J_D},getRelations:{url:"https://api.bilibili.com/x/relation/relations",_fetch:{method:"get",querySerializer:params=>[...params].map(([key,value])=>{let encoded=new URLSearchParams({[key]:value}).toString();return key==="fids"?encoded.replace(/%2C/gi,","):encoded}).join("&")},params:{fids:""},afterHandle:AHS.J_D},getPrivilegeInfo:{url:"https://api.bilibili.com/x/vip/privilege/my",_fetch:{method:"get"},afterHandle:AHS.J_D},exchangeCoupon:{url:"https://api.bilibili.com/x/vip/privilege/receive",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{type:"1",csrf:""}},afterHandle:AHS.J_D},receiveVipExp:{url:"https://api.bilibili.com/x/vip/experience/add",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{csrf:""}},afterHandle:AHS.J_D},getFollowingGroups:{url:"https://api.bilibili.com/x/relation/tags",_fetch:{method:"get"},afterHandle:AHS.J_D},createFollowingGroup:{url:"https://api.bilibili.com/x/relation/tag/create",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{tag:"",csrf:""}},afterHandle:AHS.J_D},renameFollowingGroup:{url:"https://api.bilibili.com/x/relation/tag/update",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{tagid:"",name:"",csrf:""}},afterHandle:AHS.J_D},deleteFollowingGroup:{url:"https://api.bilibili.com/x/relation/tag/del",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{tagid:"",csrf:""}},afterHandle:AHS.J_D},copyFollowingUsers:{url:"https://api.bilibili.com/x/relation/tags/copyUsers",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{fids:"",tagids:"",csrf:""}},afterHandle:AHS.J_D},moveFollowingUsers:{url:"https://api.bilibili.com/x/relation/tags/moveUsers",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{beforeTagids:"",afterTagids:"",fids:"",csrf:""}},afterHandle:AHS.J_D},getUserFollowings:{url:"https://api.bilibili.com/x/relation/followings",_fetch:{method:"get"},params:{vmid:"",ps:50,pn:1,order_type:""},afterHandle:AHS.J_D},getUserVideos:{url:"https://api.bilibili.com/x/space/wbi/arc/search",_fetch:{method:"get"},params:{mid:"",ps:30,pn:1,order:"pubdate",tid:0,keyword:""},afterHandle:AHS.J_D},getLoginLog:{url:"https://api.bilibili.com/x/member/web/login/log",_fetch:{method:"get"},params:{jsonp:"jsonp"},afterHandle:AHS.J_D}},user_default=API_USER;var WEB_RECOMMEND_URL="https://api.bilibili.com/x/web-interface/wbi/index/top/feed/rcmd",WEB_RECOMMEND_PARAMS={web_location:1430650,y_num:4,fresh_type:3,feed_version:"V8",homepage_ver:1,ps:10,fresh_idx:1,fresh_idx_1h:1,fetch_row:1,brush:0,device:"unknown",last_y_num:4,screen:"",uniq_id:"",last_showlist:"",last_clicklist:""},API_VIDEO={getRecommendVideos:{url:WEB_RECOMMEND_URL,_fetch:{method:"get"},params:WEB_RECOMMEND_PARAMS,afterHandle:AHS.J_D},getNoCookieRecommendVideos:{url:WEB_RECOMMEND_URL,_fetch:{method:"get",credentials:"omit"},params:WEB_RECOMMEND_PARAMS,afterHandle:AHS.J_D},webDislikeVideo:{url:"https://api.bilibili.com/x/web-interface/feedback/dislike",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{app_id:100,platform:5,from_spmid:"",spmid:"333.1007.0.0",goto:"av",id:0,mid:0,track_id:"",feedback_page:1,reason_id:1,csrf:""}},afterHandle:AHS.J_D},getVideoInfo:{url:"https://api.bilibili.com/x/web-interface/view",_fetch:{method:"get"},params:{aid:"",bvid:""},afterHandle:AHS.J_D},getVideoPageList:{url:"https://api.bilibili.com/x/player/pagelist",_fetch:{method:"get"},params:{aid:"",bvid:""},afterHandle:AHS.J_D},getVideoComments:{url:"https://api.bilibili.com/x/v2/reply",_fetch:{method:"get"},params:{csrf:"",type:1,oid:0,sort:0,nohot:0,pn:1,ps:20},afterHandle:AHS.J_D},getPopularVideos:{url:"https://api.bilibili.com/x/web-interface/popular",_fetch:{method:"get"},params:{pn:1,ps:20},afterHandle:AHS.J_D},getVideoPreview:{url:"https://api.bilibili.com/x/player/wbi/playurl",_fetch:{method:"get"},params:{qn:32,fnver:0,fnval:1,bvid:"",cid:0,web_location:"1550101"},afterHandle:AHS.J_D}},video_default=API_VIDEO;var API_WATCHLATER={saveToWatchLater:{url:"https://api.bilibili.com/x/v2/history/toview/add",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{aid:0,bvid:"",csrf:""}},afterHandle:AHS.J_D},removeFromWatchLater:{url:"https://api.bilibili.com/x/v2/history/toview/del",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{viewed:!1,csrf:""}},params:{aid:0},afterHandle:AHS.J_D},getAllWatchLaterList:{url:"https://api.bilibili.com/x/v2/history/toview",_fetch:{method:"get"},afterHandle:AHS.J_D},getWatchLaterListByPage:{url:"https://api.bilibili.com/x/v2/history/toview/web",_fetch:{method:"get"},params:{pn:1,ps:20},afterHandle:AHS.J_D},clearAllWatchLater:{url:"https://api.bilibili.com/x/v2/history/toview/clear",_fetch:{method:"post",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:{csrf:""}},afterHandle:AHS.J_D}},watchLater_default=API_WATCHLATER;var API_COLLECTION={AUTH:auth_default,ANIME:anime_default,HISTORY:history_default,FAVORITE:favorite_default,MOMENT:moment_default,NOTIFICATION:notification_default,RANKING:ranking_default,SEARCH:search_default,USER:user_default,VIDEO:video_default,WATCHLATER:watchLater_default,LIVE:live_default,[Symbol.iterator](){return Object.values(this).values()}},FullAPI=Object.assign({},...API_COLLECTION),handleMessage=apiListenerFactory(FullAPI);function setupApiMsgListeners(){Object.keys(FullAPI).forEach(apiName=>{onMessage(apiName,handleMessage)}),import_runtime_bridge12.default.runtime.onConnect.addListener(port=>{if(port.name!==API_REQUEST_PORT)return;let controller=new AbortController,connected=!0,onDisconnect=()=>{connected=!1,controller.abort(),port.onMessage.removeListener(onRequest),port.onDisconnect.removeListener(onDisconnect)},respond=response=>{if(connected)try{port.postMessage(response)}catch{onDisconnect()}};function onRequest(message){port.onMessage.removeListener(onRequest);let definition=Object.hasOwn(FullAPI,message?.type??"")?FullAPI[message.type]:void 0;if(!definition||typeof definition=="function"||definition._fetch.method.toLowerCase()!=="get"||message.data?.pageModuleQuery!==message.type){respond({ok:!1,error:{name:"TypeError",message:"Invalid cancellable API request"}});return}handleMessage(message.data,port.sender,controller.signal).then(data=>respond({ok:!0,data}),error=>respond({ok:!1,error:{name:error?.name||"Error",message:error?.message||String(error),code:error?.code,isRiskControl:error?.isRiskControl,isHostPermissionMissing:error?.isHostPermissionMissing,missingHostOrigin:error?.missingHostOrigin}})).catch(()=>{onDisconnect()})}port.onDisconnect.addListener(onDisconnect),port.onMessage.addListener(onRequest)})}var import_runtime_bridge13=__toESM(require_runtime_bridge(),1);async function handleMessage2(data,sender){if(data.pageModuleQuery==="openLinkInBackground"){let url=data.url?.startsWith("//")?`https:${data.url}`:data.url,windowId=sender?.tab?.windowId,index=sender?.tab?.index;if(windowId===void 0||index===void 0){let[activeTab]=await import_runtime_bridge13.default.tabs.query({active:!0,currentWindow:!0});windowId??=activeTab?.windowId,index??=activeTab?.index}let createProps={url,active:!1};return windowId!==void 0&&(createProps.windowId=windowId),index!==void 0&&(createProps.index=index+1),import_runtime_bridge13.default.tabs.create(createProps)}}function setupTabMsgListeners(){onMessage("openLinkInBackground",handleMessage2),onMessage("getOpenBilibiliTabUrls",async()=>(await import_runtime_bridge13.default.tabs.query({url:"*://*.bilibili.com/*"})).map(tab=>tab.url).filter(url=>!!url))}var import_runtime_bridge15=__toESM(require_runtime_bridge(),1);var SETTINGS_CLOUD_SYNC_ENABLED_KEY="settingsCloudSyncEnabled:v1",SETTINGS_CLOUD_SYNC_KEY_PREFIX="ib:settings:v1:";var SETTINGS_CLOUD_SYNC_STATUS_MESSAGE="getSettingsCloudSyncStatus",SETTINGS_CLOUD_SYNC_ENABLE_MESSAGE="enableSettingsCloudSync";var BLOCKED_FIELDS=new Set(["__proto__","constructor","prototype"]),LOCAL_ONLY_WALLPAPER_FIELDS=new Set(["individuallySetDarkModeWallpaper","wallpaperMode","wallpaper","darkModeWallpaperMode","darkModeWallpaper","enableWallpaperMasking","wallpaperMaskOpacity","wallpaperBlurIntensity","wallpaperCacheTime","individuallySetSearchPageWallpaper","searchPageIndividuallySetDarkModeWallpaper","searchPageWallpaperMode","searchPageWallpaper","searchPageDarkModeWallpaperMode","searchPageDarkModeWallpaper","searchPageEnableWallpaperMasking","searchPageWallpaperMaskOpacity","searchPageWallpaperBlurIntensity","searchPageWallpaperCacheTime","searchPageModeWallpaperFixed","locallyUploadedWallpaper","locallyUploadedDarkWallpaper","customizeCSS","customizeCSSContent"]),LOCAL_ONLY_RUNTIME_FIELDS=new Set(["lastDanmakuState","lastCaptionState","savedPlaybackRate","savedVideoAspectRatio","savedVideoQuality","lastAcknowledgedVersion","pluginModulesMigrated","targetVolume"]);function hasOwn(record,key){return Object.prototype.hasOwnProperty.call(record,key)}function isSettingsCloudSyncEnabled(value){return value===!0||value==="true"}function normalizeSettingsCloudSyncMode(value){return value==="pull"||value==="push"?value:"auto"}function isBlockedSettingsCloudSyncField(field){return BLOCKED_FIELDS.has(field)}function isKnownLocalOnlySettingsCloudSyncField(field){return LOCAL_ONLY_WALLPAPER_FIELDS.has(field)||LOCAL_ONLY_RUNTIME_FIELDS.has(field)}function isCorruptCurrentSchemaSettingsCloudSyncEntry(value){return!value||typeof value!="object"||Array.isArray(value)?!1:value.schemaVersion===1&&normalizeSettingsCloudSyncEntry(value)==null}function isSettingsCloudSyncField(field){return field.length>0&&field.length<=200&&!BLOCKED_FIELDS.has(field)&&!LOCAL_ONLY_WALLPAPER_FIELDS.has(field)&&!LOCAL_ONLY_RUNTIME_FIELDS.has(field)}function createSettingsCloudSyncKey(field){return`${SETTINGS_CLOUD_SYNC_KEY_PREFIX}${encodeURIComponent(field)}`}function parseSettingsCloudSyncKey(key){if(!key.startsWith(SETTINGS_CLOUD_SYNC_KEY_PREFIX))return null;try{let encodedField=key.slice(SETTINGS_CLOUD_SYNC_KEY_PREFIX.length),field=decodeURIComponent(encodedField);return createSettingsCloudSyncKey(field)===key&&isSettingsCloudSyncField(field)?field:null}catch{return null}}function compareSettingsCloudSyncVersions(left,right){return left?right?left.counter!==right.counter?left.counter<right.counter?-1:1:left.deviceId===right.deviceId?0:left.deviceId<right.deviceId?-1:1:1:right?-1:0}function normalizeSettingsCloudSyncVersion(value){if(!value||typeof value!="object"||Array.isArray(value))return;let candidate=value;if(!(!Number.isSafeInteger(candidate.counter)||candidate.counter<1||typeof candidate.deviceId!="string"||candidate.deviceId.length===0||candidate.deviceId.length>100))return{counter:candidate.counter,deviceId:candidate.deviceId}}function normalizeSettingsCloudSyncEntry(value){if(!value||typeof value!="object"||Array.isArray(value))return null;let candidate=value,version=normalizeSettingsCloudSyncVersion(candidate.version);return candidate.schemaVersion!==1||typeof candidate.deleted!="boolean"||!version||!candidate.deleted&&!hasOwn(candidate,"value")?null:candidate.deleted?{deleted:!0,schemaVersion:1,version}:{deleted:!1,schemaVersion:1,value:candidate.value,version}}function createSettingsCloudSyncEntry(value,field,version){return hasOwn(value,field)?{deleted:!1,schemaVersion:1,value:value[field],version}:{deleted:!0,schemaVersion:1,version}}function estimateSettingsCloudSyncItemBytes(key,value){let serializedValue=JSON.stringify(value);return serializedValue===void 0?Number.POSITIVE_INFINITY:new TextEncoder().encode(key).byteLength+new TextEncoder().encode(serializedValue).byteLength}var SETTINGS_STORAGE_KEY="settings",SETTINGS_STORAGE_META_KEY="settingsWriteMeta:v1",SETTINGS_STORAGE_READ_MESSAGE="readSettingsStorage",SETTINGS_STORAGE_PATCH_MESSAGE="patchSettingsStorage",SETTINGS_STORAGE_IMPORT_MESSAGE="importSettingsStorage",SETTINGS_STORAGE_RECENT_OPERATION_LIMIT=256,BLOCKED_KEYS=new Set(["__proto__","constructor","prototype"]);function hasOwn2(record,key){return Object.prototype.hasOwnProperty.call(record,key)}function sortObjectKeys(_key,value){if(!value||typeof value!="object"||Array.isArray(value))return value;let record=value;return Object.fromEntries(Object.keys(record).sort().map(key=>[key,record[key]]))}function valuesEqual(left,right){if(Object.is(left,right))return!0;try{return JSON.stringify(left,sortObjectKeys)===JSON.stringify(right,sortObjectKeys)}catch{return!1}}function createEmptySettingsStoragePatch(){return{set:{},remove:[]}}function isSettingsStoragePatchEmpty(patch){return patch.remove.length===0&&Object.keys(patch.set).length===0}function createTopLevelSettingsStoragePatch(previous,next){let patch=createEmptySettingsStoragePatch(),keys=new Set([...Object.keys(previous),...Object.keys(next)]);for(let key of keys)if(!BLOCKED_KEYS.has(key)){if(!hasOwn2(next,key)){patch.remove.push(key);continue}(!hasOwn2(previous,key)||!valuesEqual(previous[key],next[key]))&&(patch.set[key]=next[key])}return patch}function applySettingsStoragePatch(value,patch){let nextValue={...value};for(let key of patch.remove)BLOCKED_KEYS.has(key)||Reflect.deleteProperty(nextValue,key);for(let[key,next]of Object.entries(patch.set))BLOCKED_KEYS.has(key)||(nextValue[key]=next);return nextValue}function parseStoredSettings(value){if(typeof value=="string")try{return parseStoredSettings(JSON.parse(value))}catch{return{}}return!value||typeof value!="object"||Array.isArray(value)?{}:value}function normalizeSettingsStoragePatch(value){if(!value||typeof value!="object"||Array.isArray(value))return null;let candidate=value;if(!candidate.set||typeof candidate.set!="object"||Array.isArray(candidate.set)||!Array.isArray(candidate.remove))return null;let patch=createEmptySettingsStoragePatch();for(let[key,next]of Object.entries(candidate.set))BLOCKED_KEYS.has(key)||(patch.set[key]=next);for(let key of candidate.remove)typeof key=="string"&&!BLOCKED_KEYS.has(key)&&patch.remove.push(key);return patch}function normalizeSettingsStorageImportRequest(value){if(!value||typeof value!="object"||Array.isArray(value))return null;let candidate=value;if(!candidate.settings||typeof candidate.settings!="object"||Array.isArray(candidate.settings))return null;let settings={};for(let[key,next]of Object.entries(candidate.settings))BLOCKED_KEYS.has(key)||(settings[key]=next);return Object.keys(settings).length>0?{settings}:null}function normalizeSettingsStoragePatchRequest(value){if(!value||typeof value!="object"||Array.isArray(value))return null;let candidate=value,patch=normalizeSettingsStoragePatch(candidate.patch);return!patch||typeof candidate.clientId!="string"||candidate.clientId.length===0||candidate.clientId.length>100||typeof candidate.epoch!="string"||candidate.epoch.length===0||candidate.epoch.length>100||!Number.isSafeInteger(candidate.operationId)||candidate.operationId<1?null:{clientId:candidate.clientId,epoch:candidate.epoch,operationId:candidate.operationId,patch}}function normalizeSettingsStorageWriteMeta(value){if(!value||typeof value!="object"||Array.isArray(value))return{cloudClock:0,cloudSyncInitialized:!1,deviceId:"",epoch:"",fieldVersions:{},recentOperationIds:[],revision:0};let candidate=value,fieldVersions={};if(candidate.fieldVersions&&typeof candidate.fieldVersions=="object"&&!Array.isArray(candidate.fieldVersions))for(let[field,value2]of Object.entries(candidate.fieldVersions)){let version=normalizeSettingsCloudSyncVersion(value2);version&&isSettingsCloudSyncField(field)&&(fieldVersions[field]=version)}return{cloudClock:Number.isSafeInteger(candidate.cloudClock)&&candidate.cloudClock>=0?candidate.cloudClock:0,cloudSyncInitialized:candidate.cloudSyncInitialized===!0,deviceId:typeof candidate.deviceId=="string"&&candidate.deviceId.length<=100?candidate.deviceId:"",epoch:typeof candidate.epoch=="string"&&candidate.epoch.length<=100?candidate.epoch:"",fieldVersions,recentOperationIds:Array.isArray(candidate.recentOperationIds)?candidate.recentOperationIds.filter(operationId=>typeof operationId=="string").slice(-SETTINGS_STORAGE_RECENT_OPERATION_LIMIT):[],revision:Number.isSafeInteger(candidate.revision)&&candidate.revision>=0?candidate.revision:0}}var import_runtime_bridge14=__toESM(require_runtime_bridge(),1);var initialized=!1,writeQueue=Promise.resolve();function createStorageId(){return typeof crypto.randomUUID=="function"?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}function completeStorageMeta(value){let meta=normalizeSettingsStorageWriteMeta(value),changed=!1;meta.epoch||(meta.epoch=createStorageId(),changed=!0),meta.deviceId||(meta.deviceId=createStorageId(),changed=!0);for(let version of Object.values(meta.fieldVersions))meta.cloudClock=Math.max(meta.cloudClock,version.counter);return{changed,meta}}function enqueueSettingsWrite(operation){let result=writeQueue.then(operation,operation);return writeQueue=result.then(()=>{},()=>{}),result}function incrementRevision(meta){meta.revision<Number.MAX_SAFE_INTEGER&&meta.revision++}function createNextCloudVersion(meta){return meta.cloudClock<Number.MAX_SAFE_INTEGER&&meta.cloudClock++,{counter:meta.cloudClock,deviceId:meta.deviceId}}function applyCloudEntry(settings,field,entry){entry.deleted?Reflect.deleteProperty(settings,field):settings[field]=entry.value}function createUpload(uploads,settings,meta,field){let version=meta.fieldVersions[field];version&&(uploads[field]=createSettingsCloudSyncEntry(settings,field,version))}async function alignCloudClockWithCurrentSnapshot(meta){let cloudItems=await import_runtime_bridge14.default.storage.sync.get(null);for(let[key,value]of Object.entries(cloudItems)){if(!parseSettingsCloudSyncKey(key))continue;let entry=normalizeSettingsCloudSyncEntry(value);entry&&(meta.cloudClock=Math.max(meta.cloudClock,entry.version.counter))}}async function importSettings(value){let request=normalizeSettingsStorageImportRequest(value);if(!request)throw new TypeError("Invalid settings storage import");let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_CLOUD_SYNC_ENABLED_KEY,SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]),currentValue=parseStoredSettings(stored[SETTINGS_STORAGE_KEY]),{meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]),nextValue={...currentValue,...request.settings},serializedValue=JSON.stringify(nextValue),actualPatch=createTopLevelSettingsStoragePatch(currentValue,nextValue),settingsChanged=!isSettingsStoragePatchEmpty(actualPatch),syncFields=Object.keys(request.settings).filter(isSettingsCloudSyncField);if(isSettingsCloudSyncEnabled(stored[SETTINGS_CLOUD_SYNC_ENABLED_KEY])&&meta.cloudSyncInitialized&&syncFields.length>0&&await alignCloudClockWithCurrentSnapshot(meta),settingsChanged&&incrementRevision(meta),syncFields.length>0){let version=createNextCloudVersion(meta);for(let field of syncFields)meta.fieldVersions[field]=version}return await import_runtime_bridge14.default.storage.local.set(settingsChanged?{[SETTINGS_STORAGE_KEY]:serializedValue,[SETTINGS_STORAGE_META_KEY]:meta}:{[SETTINGS_STORAGE_META_KEY]:meta}),{accepted:!0,epoch:meta.epoch,revision:meta.revision,storedValue:serializedValue}}async function applyPatch(value){let request=normalizeSettingsStoragePatchRequest(value);if(!request)throw new TypeError("Invalid settings storage patch");let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_CLOUD_SYNC_ENABLED_KEY,SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]),currentValue=parseStoredSettings(stored[SETTINGS_STORAGE_KEY]),{changed:metaWasCompleted,meta:currentMeta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]);if(metaWasCompleted&&await import_runtime_bridge14.default.storage.local.set({[SETTINGS_STORAGE_META_KEY]:currentMeta}),request.epoch!==currentMeta.epoch)return{accepted:!1,epoch:currentMeta.epoch,revision:currentMeta.revision,storedValue:JSON.stringify(currentValue)};let operationKey=`${request.clientId}:${request.operationId}`;if(currentMeta.recentOperationIds.includes(operationKey))return{accepted:!0,epoch:currentMeta.epoch,revision:currentMeta.revision,storedValue:JSON.stringify(currentValue)};let nextValue=applySettingsStoragePatch(currentValue,request.patch),serializedValue=JSON.stringify(nextValue),actualPatch=createTopLevelSettingsStoragePatch(currentValue,nextValue),settingsChanged=!isSettingsStoragePatchEmpty(actualPatch);if(settingsChanged){incrementRevision(currentMeta);let version=createNextCloudVersion(currentMeta);for(let field of[...Object.keys(actualPatch.set),...actualPatch.remove])isSettingsCloudSyncField(field)&&(currentMeta.fieldVersions[field]=version)}return currentMeta.recentOperationIds=[...currentMeta.recentOperationIds,operationKey].slice(-SETTINGS_STORAGE_RECENT_OPERATION_LIMIT),await import_runtime_bridge14.default.storage.local.set(settingsChanged?{[SETTINGS_STORAGE_KEY]:serializedValue,[SETTINGS_STORAGE_META_KEY]:currentMeta}:{[SETTINGS_STORAGE_META_KEY]:currentMeta}),{accepted:!0,epoch:currentMeta.epoch,revision:currentMeta.revision,storedValue:serializedValue}}async function readSettings(){let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]),{changed,meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]);return changed&&await import_runtime_bridge14.default.storage.local.set({[SETTINGS_STORAGE_META_KEY]:meta}),{accepted:!0,epoch:meta.epoch,revision:meta.revision,storedValue:serializeStoredSettings(stored[SETTINGS_STORAGE_KEY])}}function serializeStoredSettings(value){return typeof value=="string"?value:value==null?void 0:JSON.stringify(parseStoredSettings(value))}async function readSettingsWithoutQueue(){let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]),{changed,meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]);return changed?enqueueSettingsWrite(readSettings):{accepted:!0,epoch:meta.epoch,revision:meta.revision,storedValue:serializeStoredSettings(stored[SETTINGS_STORAGE_KEY])}}function normalizeCloudEntries(entries){let normalized={};for(let[field,value]of Object.entries(entries)){let entry=normalizeSettingsCloudSyncEntry(value);entry&&isSettingsCloudSyncField(field)&&(normalized[field]=entry)}return normalized}function applyRemoteWinner(settings,meta,field,remote){applyCloudEntry(settings,field,remote),meta.fieldVersions[field]=remote.version,meta.cloudClock=Math.max(meta.cloudClock,remote.version.counter)}async function writeCloudMergeResult(previousSettings,settings,previousMeta,meta){let serializedSettings=JSON.stringify(settings),settingsChanged=serializedSettings!==JSON.stringify(previousSettings),metaChanged=JSON.stringify(meta)!==previousMeta;settingsChanged&&incrementRevision(meta),!(!settingsChanged&&!metaChanged)&&await import_runtime_bridge14.default.storage.local.set(settingsChanged?{[SETTINGS_STORAGE_KEY]:serializedSettings,[SETTINGS_STORAGE_META_KEY]:meta}:{[SETTINGS_STORAGE_META_KEY]:meta})}function reconcileSettingsCloudSyncSnapshot(entries,mode="auto"){return enqueueSettingsWrite(async()=>{let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_CLOUD_SYNC_ENABLED_KEY,SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]);if(!isSettingsCloudSyncEnabled(stored[SETTINGS_CLOUD_SYNC_ENABLED_KEY]))return{uploads:{}};let previousSettings=parseStoredSettings(stored[SETTINGS_STORAGE_KEY]),settings={...previousSettings},{meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]),previousMeta=JSON.stringify(meta),cloudEntries=normalizeCloudEntries(entries),cloudFields=new Set(Object.keys(cloudEntries)),uploads={};if(meta.cloudSyncInitialized){for(let remote of Object.values(cloudEntries))meta.cloudClock=Math.max(meta.cloudClock,remote.version.counter);for(let[field,remote]of Object.entries(cloudEntries)){if(mode==="push")continue;let comparison=compareSettingsCloudSyncVersions(meta.fieldVersions[field],remote.version);mode==="pull"||comparison<=0?applyRemoteWinner(settings,meta,field,remote):createUpload(uploads,settings,meta,field)}let localFields=new Set([...Object.keys(settings),...Object.keys(meta.fieldVersions)]),pushVersion=mode==="push"?createNextCloudVersion(meta):void 0;for(let field of[...localFields].sort())isSettingsCloudSyncField(field)&&(mode!=="push"&&cloudFields.has(field)||(pushVersion?meta.fieldVersions[field]=pushVersion:meta.fieldVersions[field]||(meta.fieldVersions[field]=createNextCloudVersion(meta)),createUpload(uploads,settings,meta,field)))}else{let bootstrapDirtyFields=new Set(Object.keys(meta.fieldVersions));for(let remote of Object.values(cloudEntries))meta.cloudClock=Math.max(meta.cloudClock,remote.version.counter);for(let[field,remote]of Object.entries(cloudEntries))mode!=="push"&&(mode==="pull"||!bootstrapDirtyFields.has(field))&&applyRemoteWinner(settings,meta,field,remote);let fieldsToUpload=(mode==="push"||cloudFields.size===0?[...new Set([...Object.keys(settings),...bootstrapDirtyFields])]:mode==="pull"?[...bootstrapDirtyFields].filter(field=>!cloudFields.has(field)):[...bootstrapDirtyFields]).filter(isSettingsCloudSyncField).sort();if((cloudFields.size===0||mode==="push")&&fieldsToUpload.length>0){let bootstrapVersion=createNextCloudVersion(meta);for(let field of fieldsToUpload)meta.fieldVersions[field]=bootstrapVersion,createUpload(uploads,settings,meta,field)}else for(let field of fieldsToUpload)meta.fieldVersions[field]=createNextCloudVersion(meta),createUpload(uploads,settings,meta,field);meta.cloudSyncInitialized=!0}return await writeCloudMergeResult(previousSettings,settings,previousMeta,meta),{uploads}})}function applySettingsCloudSyncChanges(changes){return enqueueSettingsWrite(async()=>{let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_CLOUD_SYNC_ENABLED_KEY,SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]);if(!isSettingsCloudSyncEnabled(stored[SETTINGS_CLOUD_SYNC_ENABLED_KEY]))return{uploads:{}};let previousSettings=parseStoredSettings(stored[SETTINGS_STORAGE_KEY]),settings={...previousSettings},{meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]);if(!meta.cloudSyncInitialized)return{uploads:{}};let previousMeta=JSON.stringify(meta),uploads={};for(let[field,value]of Object.entries(changes)){if(!isSettingsCloudSyncField(field))continue;let remote=value==null?null:normalizeSettingsCloudSyncEntry(value);if(!remote){!meta.fieldVersions[field]&&Object.prototype.hasOwnProperty.call(settings,field)&&(meta.fieldVersions[field]=createNextCloudVersion(meta)),createUpload(uploads,settings,meta,field);continue}compareSettingsCloudSyncVersions(meta.fieldVersions[field],remote.version)<=0?applyRemoteWinner(settings,meta,field,remote):createUpload(uploads,settings,meta,field)}return await writeCloudMergeResult(previousSettings,settings,previousMeta,meta),{uploads}})}function collectSettingsCloudSyncEntries(fields){return enqueueSettingsWrite(async()=>{let stored=await import_runtime_bridge14.default.storage.local.get([SETTINGS_STORAGE_KEY,SETTINGS_STORAGE_META_KEY]),settings=parseStoredSettings(stored[SETTINGS_STORAGE_KEY]),{meta}=completeStorageMeta(stored[SETTINGS_STORAGE_META_KEY]),entries={};if(!meta.cloudSyncInitialized)return entries;for(let field of new Set(fields))isSettingsCloudSyncField(field)&&createUpload(entries,settings,meta,field);return entries})}function handleStorageReset(changes,areaName){if(areaName!=="local")return;let metaChange=changes[SETTINGS_STORAGE_META_KEY];if(metaChange?.oldValue==null||metaChange.newValue!=null)return;let settingsWereRemoved=changes[SETTINGS_STORAGE_KEY]?.newValue==null&&SETTINGS_STORAGE_KEY in changes;enqueueSettingsWrite(async()=>{settingsWereRemoved&&await import_runtime_bridge14.default.storage.local.remove(SETTINGS_STORAGE_KEY);let{meta}=completeStorageMeta(void 0);await import_runtime_bridge14.default.storage.local.set({[SETTINGS_STORAGE_META_KEY]:meta})}).catch(error=>console.error("[Ibili] Failed to rotate settings storage epoch:",error))}function setupSettingsStorageCoordinator(){initialized||(initialized=!0,import_runtime_bridge14.default.storage.onChanged.addListener(handleStorageReset),onMessage(SETTINGS_STORAGE_READ_MESSAGE,readSettingsWithoutQueue),onMessage(SETTINGS_STORAGE_PATCH_MESSAGE,value=>enqueueSettingsWrite(()=>applyPatch(value))),onMessage(SETTINGS_STORAGE_IMPORT_MESSAGE,value=>enqueueSettingsWrite(()=>importSettings(value))))}var CLOUD_UPLOAD_DELAY=1500,CLOUD_SYNC_ITEM_COUNT_LIMIT=480,CLOUD_WRITE_RATE_LIMITS=[{duration:6e4,limit:100},{duration:36e5,limit:1500}],CLOUD_WRITE_HISTORY_DURATION=36e5,CLOUD_QUOTA_RETRY_DELAY_MINUTE=6e4,CLOUD_QUOTA_RETRY_DELAY_HOUR=15*6e4,initialized2=!1,enabled=!1,ready=!1,generation=0,preferenceGeneration=0,restartAfterInitialization=!1,flushInProgress=!1,flushTimer,knownCloudItems={},cloudWriteTimestamps=[],cloudQuotaBlockedUntil=0,messageEnableInProgress=!1,pendingUploads=new Map,remoteChangeQueue=Promise.resolve();function logCloudSyncError(message,error){error==null?console.warn(`[Ibili] ${message}`):console.error(`[Ibili] ${message}`,error)}function parseCloudEntries(items){let entries={};for(let[key,value]of Object.entries(items)){let field=parseSettingsCloudSyncKey(key),entry=normalizeSettingsCloudSyncEntry(value);field&&entry&&(entries[field]=entry)}return entries}function classifyCloudItems(items){let hasCompatibleEntries=!1;for(let[key,value]of Object.entries(items)){if(!key.startsWith(SETTINGS_CLOUD_SYNC_KEY_PREFIX))continue;let field=decodeSettingsCloudSyncKeyField(key);if(field!=null&&!(isBlockedSettingsCloudSyncField(field)||isKnownLocalOnlySettingsCloudSyncField(field))){if(parseSettingsCloudSyncKey(key)!=null&&normalizeSettingsCloudSyncEntry(value)!=null){hasCompatibleEntries=!0;continue}if(!isCorruptCurrentSchemaSettingsCloudSyncEntry(value))return{state:"incompatible"}}}return{state:hasCompatibleEntries?"compatible":"empty"}}function getKnownCloudEntry(field){return normalizeSettingsCloudSyncEntry(knownCloudItems[createSettingsCloudSyncKey(field)])??void 0}function isKnownCloudEntryUnreadable(field){let key=createSettingsCloudSyncKey(field);return Object.prototype.hasOwnProperty.call(knownCloudItems,key)?normalizeSettingsCloudSyncEntry(knownCloudItems[key])==null:!1}function clearFlushTimer(){flushTimer!=null&&clearTimeout(flushTimer),flushTimer=void 0}function recordCloudWrite(){cloudWriteTimestamps.push(Date.now())}function getCloudWriteDelay(){let now=Date.now();cloudWriteTimestamps=cloudWriteTimestamps.filter(time=>time>now-CLOUD_WRITE_HISTORY_DURATION);let readyAt=Math.max(now,cloudQuotaBlockedUntil);for(let{duration,limit}of CLOUD_WRITE_RATE_LIMITS){let recentWrites=cloudWriteTimestamps.filter(time=>time>now-duration);recentWrites.length>=limit&&(readyAt=Math.max(readyAt,recentWrites[recentWrites.length-limit]+duration))}return readyAt-now}function handleCloudWriteQuotaError(error){let message=error instanceof Error?error.message:String(error),delay=0;return message.includes("MAX_WRITE_OPERATIONS_PER_HOUR")?delay=CLOUD_QUOTA_RETRY_DELAY_HOUR:message.includes("MAX_WRITE_OPERATIONS_PER_MINUTE")&&(delay=CLOUD_QUOTA_RETRY_DELAY_MINUTE),delay===0?!1:(cloudQuotaBlockedUntil=Math.max(cloudQuotaBlockedUntil,Date.now()+delay),!0)}function consumePendingUpload(field,entry){let pending=pendingUploads.get(field);pending&&compareSettingsCloudSyncVersions(pending.version,entry.version)<=0&&pendingUploads.delete(field)}function queueUploads(uploads){if(enabled){for(let[field,entry]of Object.entries(uploads)){if(isKnownCloudEntryUnreadable(field)){logCloudSyncError(`Skipped cloud setting "${field}" because its cloud copy uses an incompatible format.`);continue}let cloudEntry=getKnownCloudEntry(field);if(cloudEntry&&compareSettingsCloudSyncVersions(entry.version,cloudEntry.version)<=0)continue;let pending=pendingUploads.get(field);(!pending||compareSettingsCloudSyncVersions(pending.version,entry.version)<=0)&&pendingUploads.set(field,entry)}pendingUploads.size===0||flushTimer!=null||flushInProgress||(flushTimer=setTimeout(()=>{flushTimer=void 0,flushUploads()},Math.max(CLOUD_UPLOAD_DELAY,getCloudWriteDelay())))}}function safeEstimateItemBytes(key,value){try{return estimateSettingsCloudSyncItemBytes(key,value)}catch{return Number.POSITIVE_INFINITY}}function estimateKnownCloudBytes(){return Object.entries(knownCloudItems).reduce((total,[key,value])=>total+safeEstimateItemBytes(key,value),0)}function prepareUploadBatch(entries){let items={},totalBytes=estimateKnownCloudBytes(),itemCount=Object.keys(knownCloudItems).length;for(let[field,entry]of entries.sort(([left],[right])=>left.localeCompare(right))){let key=createSettingsCloudSyncKey(field);if(isKnownCloudEntryUnreadable(field)){consumePendingUpload(field,entry);continue}let cloudEntry=getKnownCloudEntry(field);if(cloudEntry&&compareSettingsCloudSyncVersions(entry.version,cloudEntry.version)<=0){consumePendingUpload(field,entry);continue}let nextBytes=safeEstimateItemBytes(key,entry);if(nextBytes>7500){consumePendingUpload(field,entry),logCloudSyncError(`Skipped oversized cloud setting "${field}".`);continue}let previousExists=Object.prototype.hasOwnProperty.call(knownCloudItems,key),previousBytes=previousExists?safeEstimateItemBytes(key,knownCloudItems[key]):0,nextTotalBytes=totalBytes-previousBytes+nextBytes,nextItemCount=itemCount+(previousExists?0:1);if(nextTotalBytes>9e4||nextItemCount>CLOUD_SYNC_ITEM_COUNT_LIMIT){consumePendingUpload(field,entry),logCloudSyncError(`Skipped cloud setting "${field}" because the sync quota is full.`);continue}items[key]=entry,totalBytes=nextTotalBytes,itemCount=nextItemCount}return items}async function flushUploads(){if(!enabled||!ready||flushInProgress||pendingUploads.size===0)return;flushInProgress=!0;let flushGeneration=generation,batchEntries=[...pendingUploads.entries()],shouldScheduleNextBatch=!0;try{let stored=await import_runtime_bridge15.default.storage.local.get(SETTINGS_CLOUD_SYNC_ENABLED_KEY);if(flushGeneration!==generation||!isSettingsCloudSyncEnabled(stored[SETTINGS_CLOUD_SYNC_ENABLED_KEY]))return;let items=prepareUploadBatch(batchEntries);if(Object.keys(items).length===0||getCloudWriteDelay()>0||(recordCloudWrite(),await import_runtime_bridge15.default.storage.sync.set(items),flushGeneration!==generation))return;for(let[field,entry]of batchEntries){let key=createSettingsCloudSyncKey(field);if(!Object.prototype.hasOwnProperty.call(items,key))continue;let cloudEntry=getKnownCloudEntry(field);(!cloudEntry||compareSettingsCloudSyncVersions(cloudEntry.version,entry.version)<=0)&&(knownCloudItems[key]=entry),consumePendingUpload(field,entry)}}catch(error){handleCloudWriteQuotaError(error)?logCloudSyncError(`Settings cloud sync write quota reached; retrying in ${Math.ceil(getCloudWriteDelay()/6e4)} min.`):(shouldScheduleNextBatch=!1,logCloudSyncError("Failed to upload settings to browser sync storage:",error))}finally{flushInProgress=!1,shouldScheduleNextBatch&&enabled&&ready&&pendingUploads.size>0&&queueUploads({})}}async function startCloudSync(mode="auto"){let startGeneration=++generation;enabled=!0,ready=!1,restartAfterInitialization=!1,clearFlushTimer(),pendingUploads.clear();try{for(;;){restartAfterInitialization=!1;let cloudItems=await import_runtime_bridge15.default.storage.sync.get(null);if(!enabled||startGeneration!==generation)return"failed";if(classifyCloudItems(cloudItems).state==="incompatible")return logCloudSyncError("Cloud settings use an incompatible format; update the script before enabling sync."),"incompatible";knownCloudItems=cloudItems;let result=await reconcileSettingsCloudSyncSnapshot(parseCloudEntries(cloudItems),mode);if(!enabled||startGeneration!==generation)return"failed";if(ready=!0,queueUploads(result.uploads),removeInvalidCloudItems(startGeneration),!restartAfterInitialization)break;ready=!1}return enabled&&ready?"ready":"failed"}catch(error){return!enabled||startGeneration!==generation||logCloudSyncError("Failed to initialize settings cloud sync:",error),"failed"}}function decodeSettingsCloudSyncKeyField(key){let encodedField=key.slice(SETTINGS_CLOUD_SYNC_KEY_PREFIX.length);try{let field=decodeURIComponent(encodedField);return createSettingsCloudSyncKey(field)===key?field:null}catch{return null}}async function removeInvalidCloudItems(startGeneration){try{let invalidKeys=Object.keys(knownCloudItems).filter(key=>{if(!key.startsWith(SETTINGS_CLOUD_SYNC_KEY_PREFIX))return!1;let field=decodeSettingsCloudSyncKeyField(key);if(field==null||isBlockedSettingsCloudSyncField(field)||isKnownLocalOnlySettingsCloudSyncField(field))return!0;let value=knownCloudItems[key];return normalizeSettingsCloudSyncEntry(value)==null&&isCorruptCurrentSchemaSettingsCloudSyncEntry(value)});if(invalidKeys.length===0||!enabled||startGeneration!==generation||(recordCloudWrite(),await import_runtime_bridge15.default.storage.sync.remove(invalidKeys),!enabled||startGeneration!==generation))return;for(let key of invalidKeys)Reflect.deleteProperty(knownCloudItems,key)}catch(error){handleCloudWriteQuotaError(error),logCloudSyncError("Failed to clean up invalid cloud sync items:",error)}}function stopCloudSync(){enabled=!1,ready=!1,generation++,restartAfterInitialization=!1,clearFlushTimer(),pendingUploads.clear(),knownCloudItems={}}function updateCloudSyncPreference(value){isSettingsCloudSyncEnabled(value)?!enabled&&!messageEnableInProgress&&startCloudSync():enabled&&stopCloudSync()}function handleLocalChanges(changes,areaName){if(areaName!=="local")return;let preferenceChange=changes[SETTINGS_CLOUD_SYNC_ENABLED_KEY];if(preferenceChange&&(preferenceGeneration++,updateCloudSyncPreference(preferenceChange.newValue)),!enabled||!ready)return;let metaChange=changes[SETTINGS_STORAGE_META_KEY];if(!metaChange)return;let previousMeta=normalizeSettingsStorageWriteMeta(metaChange.oldValue),nextMeta=normalizeSettingsStorageWriteMeta(metaChange.newValue);if(!nextMeta.cloudSyncInitialized){startCloudSync();return}let fields=[...new Set([...Object.keys(previousMeta.fieldVersions),...Object.keys(nextMeta.fieldVersions)])].filter(field=>compareSettingsCloudSyncVersions(previousMeta.fieldVersions[field],nextMeta.fieldVersions[field])!==0);if(fields.length===0)return;let localGeneration=generation;collectSettingsCloudSyncEntries(fields).then(entries=>{enabled&&ready&&localGeneration===generation&&queueUploads(entries)}).catch(error=>logCloudSyncError("Failed to collect local settings for cloud sync:",error))}function handleSyncChanges(changes,areaName){if(areaName!=="sync"||!enabled)return;let remoteChanges={};for(let[key,change]of Object.entries(changes)){let field=parseSettingsCloudSyncKey(key);field&&(change.newValue==null?Reflect.deleteProperty(knownCloudItems,key):knownCloudItems[key]=change.newValue,remoteChanges[field]=normalizeSettingsCloudSyncEntry(change.newValue))}if(Object.keys(remoteChanges).length===0)return;if(!ready){restartAfterInitialization=!0;return}let remoteGeneration=generation;remoteChangeQueue=remoteChangeQueue.then(async()=>{if(!enabled||!ready||remoteGeneration!==generation)return;let result=await applySettingsCloudSyncChanges(remoteChanges);enabled&&ready&&remoteGeneration===generation&&queueUploads(result.uploads)}).catch(error=>logCloudSyncError("Failed to apply remote settings changes:",error))}async function readSettingsCloudSyncStatus(){let cloudItems=await import_runtime_bridge15.default.storage.sync.get(null);return classifyCloudItems(cloudItems)}async function handleEnableSettingsCloudSync(value){let mode=normalizeSettingsCloudSyncMode(value?.mode);messageEnableInProgress=!0;try{try{await import_runtime_bridge15.default.storage.local.set({[SETTINGS_CLOUD_SYNC_ENABLED_KEY]:!0})}catch(error){return logCloudSyncError("Failed to enable settings cloud sync:",error),{ok:!1,reason:"initialization-failed"}}let result=await startCloudSync(mode);return result!=="ready"?(await import_runtime_bridge15.default.storage.local.set({[SETTINGS_CLOUD_SYNC_ENABLED_KEY]:!1}).catch(error=>{logCloudSyncError("Failed to roll back settings cloud sync preference:",error)}),{ok:!1,reason:result==="incompatible"?"incompatible":"initialization-failed"}):{ok:!0}}finally{messageEnableInProgress=!1}}
var import_runtime_bridge16=__toESM(require_runtime_bridge(),1);var SETTINGS_PAGE_PATH="settings/index.html",OPEN_SETTINGS_PAGE_MESSAGE="ib:settings:open",NAVIGATE_SETTINGS_PAGE_MESSAGE="ib:settings:navigate",BILIBILI_TAB_REQUEST_MESSAGE="ib:settings:tab-request",MENU_SLUGS={General:"general",IbPages:"ib-pages",IbComponents:"ib-components",Bilibili:"bilibili",Appearance:"appearance",Shortcuts:"shortcuts",Data:"data",About:"about"},LOCATE_PARAM="locate";function buildSettingsPageHash(target){if(!target)return"";let path=[MENU_SLUGS[target.menu],target.secondaryPage].filter(Boolean).join("/"),query=target.targetTitleKey?`?${LOCATE_PARAM}=${encodeURIComponent(target.targetTitleKey)}`:"";return`#/${path}${query}`}var NEW_TAB_LOADING_GRACE_MS=5e3,recentlyCreatedTab;async function focusTab(tabId,windowId){await import_runtime_bridge16.default.tabs.update(tabId,{active:!0}),windowId!==void 0&&await import_runtime_bridge16.default.windows.update(windowId,{focused:!0})}async function navigateExistingSettingsPage(target){try{let location2=await import_runtime_bridge16.default.runtime.sendMessage({type:NAVIGATE_SETTINGS_PAGE_MESSAGE,data:target});return location2?.tabId===void 0?void 0:location2}catch{return}}async function reuseLoadingSettingsTab(url,target){if(!recentlyCreatedTab||Date.now()-recentlyCreatedTab.createdAt>NEW_TAB_LOADING_GRACE_MS)return!1;try{return await import_runtime_bridge16.default.tabs.update(recentlyCreatedTab.tabId,target?{url,active:!0}:{active:!0}),!0}catch{return!1}}async function createSettingsTab(url,sourceTab){try{return await import_runtime_bridge16.default.tabs.create({url,active:!0,windowId:sourceTab?.windowId,index:sourceTab?.index===void 0?void 0:sourceTab.index+1})}catch{return import_runtime_bridge16.default.tabs.create({url,active:!0})}}async function openSettingsPage(target,sourceTab){let existing=await navigateExistingSettingsPage(target);if(existing){await focusTab(existing.tabId,existing.windowId);return}let url=`${import_runtime_bridge16.default.runtime.getURL(SETTINGS_PAGE_PATH)}${buildSettingsPageHash(target)}`;if(await reuseLoadingSettingsTab(url,target))return;let tab=await createSettingsTab(url,sourceTab);tab.id!==void 0&&(recentlyCreatedTab={tabId:tab.id,createdAt:Date.now()})}async function forwardToRecentBilibiliTab(request){let tabs=await import_runtime_bridge16.default.tabs.query({url:"*://*.bilibili.com/*"});tabs.sort((a,b)=>(b.lastAccessed??0)-(a.lastAccessed??0));for(let tab of tabs)if(tab.id!==void 0)try{let result=await import_runtime_bridge16.default.tabs.sendMessage(tab.id,{type:BILIBILI_TAB_REQUEST_MESSAGE,data:request});if(result!==void 0)return result}catch{}}function setupSettingsPage(){import_runtime_bridge16.default.action.onClicked.addListener(tab=>{openSettingsPage(void 0,tab)}),onMessage(OPEN_SETTINGS_PAGE_MESSAGE,(target,sender)=>openSettingsPage(target,sender?.tab)),onMessage(BILIBILI_TAB_REQUEST_MESSAGE,forwardToRecentBilibiliTab)}var import_runtime_bridge17=__toESM(require_runtime_bridge(),1);var REFRESH_LEASE_TIMEOUT=3e4,TOP_BAR_STATE_STORAGE_KEY="topBarStateBroker:v2",TOP_BAR_STATE_STORAGE_VERSION=2;function isRecord3(value){return typeof value=="object"&&value!==null}function isOptionalTimestamp(value){return value==null||typeof value=="number"&&Number.isFinite(value)}function isTopBarSharedState(value){return isRecord3(value)&&isRecord3(value.unReadMessage)&&isRecord3(value.unReadDm)&&typeof value.newMomentsCount=="number"&&typeof value.watchLaterCount=="number"&&typeof value.hasBCoinToReceive=="boolean"&&typeof value.bCoinAlreadyReceived=="boolean"&&typeof value.vipExpAlreadyReceived=="boolean"&&isOptionalTimestamp(value.bCoinNextReceiveAt)&&isOptionalTimestamp(value.vipExpNextReceiveAt)}function isTopBarStateEntry(value){return isRecord3(value)&&typeof value.updatedAt=="number"&&typeof value.refreshStartedAt=="number"&&typeof value.refreshId=="number"&&(value.snapshot===void 0||isTopBarSharedState(value.snapshot))}function isPersistedTopBarState(value){return isRecord3(value)&&value.version===TOP_BAR_STATE_STORAGE_VERSION&&isRecord3(value.entries)&&Object.values(value.entries).every(isTopBarStateEntry)}function getStateKey(tab,accountId){let cookieStoreId=tab?.cookieStoreId||"default";return`${tab?.incognito?"private":"normal"}:${cookieStoreId}:${accountId}`}function getBrowserContextKey(tab){let cookieStoreId=tab?.cookieStoreId||"default";return`${tab?.incognito?"private":"normal"}:${cookieStoreId}`}function createTopBarStateBroker(extensionApi=import_runtime_bridge17.default){let stateByCookieStore=new Map,sessionStorage2=extensionApi.storage?.session,stateLoadPromise,operationQueue=Promise.resolve();function runExclusive(operation){let result=operationQueue.then(operation,operation);return operationQueue=result.then(()=>{},()=>{}),result}async function loadPersistedState(){if(sessionStorage2)try{let persistedState=(await sessionStorage2.get(TOP_BAR_STATE_STORAGE_KEY))[TOP_BAR_STATE_STORAGE_KEY];if(!isPersistedTopBarState(persistedState))return;Object.entries(persistedState.entries).forEach(([key,entry])=>{stateByCookieStore.set(key,entry)})}catch{}}async function ensureStateLoaded(){stateLoadPromise??=loadPersistedState(),await stateLoadPromise}async function persistState(){if(!sessionStorage2)return;let persistedState={version:TOP_BAR_STATE_STORAGE_VERSION,entries:Object.fromEntries(stateByCookieStore)};try{await sessionStorage2.set({[TOP_BAR_STATE_STORAGE_KEY]:persistedState})}catch{}}function getEntry(accountId,sender){let key=getStateKey(sender?.tab,accountId),entry=stateByCookieStore.get(key);return entry||(entry={updatedAt:0,refreshStartedAt:0,refreshId:0},stateByCookieStore.set(key,entry)),entry}async function broadcastSnapshot(data,sender){let browserContextKey=getBrowserContextKey(sender?.tab),tabs;try{tabs=await extensionApi.tabs.query({url:[...IB_RUNTIME_MATCHES]})}catch{return}await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0&&getBrowserContextKey(tab)===browserContextKey).map(tab=>extensionApi.tabs.sendMessage(tab.id,{type:TOP_BAR_STATE_MESSAGE.UPDATED,data})))}async function broadcastInvalidation(data,sender){let browserContextKey=getBrowserContextKey(sender?.tab);try{let tabs=await extensionApi.tabs.query({url:[...IB_RUNTIME_MATCHES]});await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0&&getBrowserContextKey(tab)===browserContextKey).map(tab=>extensionApi.tabs.sendMessage(tab.id,{type:TOP_BAR_STATE_MESSAGE.INVALIDATED,data})))}catch{}}async function broadcastFavoritesChanged(data,sender){let browserContextKey=getBrowserContextKey(sender?.tab);try{let tabs=await extensionApi.tabs.query({url:[...IB_RUNTIME_MATCHES]});await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0&&getBrowserContextKey(tab)===browserContextKey).map(tab=>extensionApi.tabs.sendMessage(tab.id,{type:TOP_BAR_STATE_MESSAGE.FAVORITES_CHANGED,data})))}catch{}}return{claimRefresh({accountId,maxAge,force=!1},sender){return runExclusive(async()=>{await ensureStateLoaded();let entry=getEntry(accountId,sender),now=Date.now(),snapshotFresh=entry.snapshot!==void 0&&now-entry.updatedAt<maxAge,refreshInProgress=entry.refreshStartedAt>0&&now-entry.refreshStartedAt<REFRESH_LEASE_TIMEOUT,shouldRefresh=force||!snapshotFresh&&!refreshInProgress;return shouldRefresh&&(entry.unreadInvalidated=!1,entry.refreshStartedAt=now,entry.refreshId+=1,await persistState()),{shouldRefresh,snapshot:entry.snapshot,...shouldRefresh?{refreshId:entry.refreshId}:{}}})},async publish(data,sender){let{accountId,snapshot,refreshId}=data,published=await runExclusive(async()=>{await ensureStateLoaded();let entry=getEntry(accountId,sender);return entry.refreshId!==refreshId?!1:(entry.snapshot=snapshot,entry.updatedAt=entry.unreadInvalidated?0:Date.now(),entry.refreshStartedAt=0,await persistState(),entry.unreadInvalidated?"invalidated":"updated")});published==="invalidated"?await broadcastInvalidation({accountId},sender):published==="updated"&&await broadcastSnapshot(data,sender)},releaseRefresh({accountId,refreshId},sender){return runExclusive(async()=>{await ensureStateLoaded();let entry=getEntry(accountId,sender);entry.refreshId===refreshId&&(entry.refreshStartedAt=0,await persistState())})},async invalidate(data,sender){await runExclusive(async()=>{await ensureStateLoaded();let entry=getEntry(data.accountId,sender);entry.updatedAt=0,entry.unreadInvalidated=!0,await persistState()}),await broadcastInvalidation(data,sender)},notifyFavoritesChanged(data,sender){return broadcastFavoritesChanged(data,sender)}}}function setupTopBarStateBroker(){let broker=createTopBarStateBroker();onMessage(TOP_BAR_STATE_MESSAGE.CLAIM_REFRESH,(data,sender)=>broker.claimRefresh(data,sender)),onMessage(TOP_BAR_STATE_MESSAGE.PUBLISH,(data,sender)=>broker.publish(data,sender)),onMessage(TOP_BAR_STATE_MESSAGE.RELEASE_REFRESH,(data,sender)=>broker.releaseRefresh(data,sender)),onMessage(TOP_BAR_STATE_MESSAGE.INVALIDATE,(data,sender)=>broker.invalidate(data,sender)),onMessage(TOP_BAR_STATE_MESSAGE.FAVORITES_CHANGED,(data,sender)=>broker.notifyFavoritesChanged(data,sender))}var import_runtime_bridge18=__toESM(require_runtime_bridge(),1);var WATCH_LATER_STATE_MESSAGE={CLAIM_REFRESH:"watchLaterState:claimRefresh",PUBLISH:"watchLaterState:publish",RELEASE_REFRESH:"watchLaterState:releaseRefresh",MUTATE:"watchLaterState:mutate",UPDATED:"watchLaterState:updated",MUTATED:"watchLaterState:mutated"};function matchesWatchLaterEntry(entry,target){return!!(target.aid&&entry.aid===target.aid||target.bvid&&entry.bvid===target.bvid||target.epid&&entry.epid===target.epid)}function applyWatchLaterChange(snapshot,change){if(change.type==="clear")return snapshot.entries.length||snapshot.count?{entries:[],count:0}:snapshot;let target=change.entry;if(change.type==="add"){let existingIndex=snapshot.entries.findIndex(entry=>matchesWatchLaterEntry(entry,target));if(existingIndex===-1)return{entries:[target,...snapshot.entries],count:snapshot.count+1};let existing=snapshot.entries[existingIndex],merged={...target,...existing,aid:existing.aid||target.aid};if(merged.aid===existing.aid&&merged.bvid===existing.bvid&&merged.epid===existing.epid)return snapshot;let entries2=[...snapshot.entries];return entries2[existingIndex]=merged,{entries:entries2,count:snapshot.count}}let entries=snapshot.entries.filter(entry=>!matchesWatchLaterEntry(entry,target));return entries.length===snapshot.entries.length?snapshot:{entries,count:Math.max(0,snapshot.count-(snapshot.entries.length-entries.length))}}var REFRESH_LEASE_TIMEOUT2=3e4,MUTATION_SETTLE_WINDOW=5e3,MUTATION_RETENTION=6e4,STORAGE_KEY2="watchLaterStateBroker:v1",PERSIST_DELAY=300;function getContextKey(tab){let cookieStoreId=tab?.cookieStoreId||"default";return`${tab?.incognito?"private":"normal"}:${cookieStoreId}`}function isRecord4(value){return typeof value=="object"&&value!==null}function isStateEntry(value){return isRecord4(value)&&typeof value.updatedAt=="number"&&typeof value.refreshStartedAt=="number"&&typeof value.refreshId=="number"&&Array.isArray(value.mutations)&&(value.snapshot===void 0||isRecord4(value.snapshot)&&Array.isArray(value.snapshot.entries))}function createWatchLaterStateBroker(extensionApi=import_runtime_bridge18.default){let entries=new Map,sessionStorage2=extensionApi.storage?.session,loadPromise,operationQueue=Promise.resolve(),persistTimer;function runExclusive(operation){let result=operationQueue.then(operation,operation);return operationQueue=result.then(()=>{},()=>{}),result}async function ensureLoaded(){loadPromise??=(async()=>{try{let stored=(await sessionStorage2?.get(STORAGE_KEY2))?.[STORAGE_KEY2];if(!isRecord4(stored))return;for(let[key,entry]of Object.entries(stored))isStateEntry(entry)&&entries.set(key,entry)}catch{}})(),await loadPromise}function schedulePersist(){!sessionStorage2||persistTimer||(persistTimer=setTimeout(()=>{persistTimer=void 0,sessionStorage2.set({[STORAGE_KEY2]:Object.fromEntries(entries)}).catch(()=>{})},PERSIST_DELAY))}function getEntry(accountId,sender){let key=`${getContextKey(sender?.tab)}:${accountId}`,entry=entries.get(key);entry||(entry={updatedAt:0,refreshStartedAt:0,refreshId:0,mutations:[]},entries.set(key,entry));let now=Date.now();return entry.mutations=entry.mutations.filter(mutation=>now-mutation.at<MUTATION_RETENTION),entry}async function broadcast(type,data,sender){let contextKey=getContextKey(sender?.tab);try{let tabs=await extensionApi.tabs.query({url:[...IB_RUNTIME_MATCHES]});await Promise.allSettled(tabs.filter(tab=>tab.id!==void 0&&getContextKey(tab)===contextKey).map(tab=>extensionApi.tabs.sendMessage(tab.id,{type,data})))}catch{}}return{claimRefresh({accountId,maxAge,force=!1},sender){return runExclusive(async()=>{await ensureLoaded();let entry=getEntry(accountId,sender),now=Date.now(),fresh=entry.snapshot!==void 0&&now-entry.updatedAt<maxAge,refreshing=entry.refreshStartedAt>0&&now-entry.refreshStartedAt<REFRESH_LEASE_TIMEOUT2,shouldRefresh=force||!fresh&&!refreshing;return shouldRefresh&&(entry.refreshStartedAt=now,entry.refreshId+=1,schedulePersist()),{shouldRefresh,snapshot:entry.snapshot,updatedAt:entry.updatedAt,...shouldRefresh?{refreshId:entry.refreshId}:{}}})},async publish({accountId,refreshId,snapshot},sender){let published=await runExclusive(async()=>{await ensureLoaded();let entry=getEntry(accountId,sender);if(entry.refreshId!==refreshId)return;let settleFrom=entry.refreshStartedAt-MUTATION_SETTLE_WINDOW,merged=entry.mutations.filter(mutation=>mutation.at>=settleFrom).reduce((current,mutation)=>applyWatchLaterChange(current,mutation.change),snapshot);return entry.snapshot=merged,entry.updatedAt=Date.now(),entry.refreshStartedAt=0,schedulePersist(),{accountId,snapshot:merged,updatedAt:entry.updatedAt}});return published&&await broadcast(WATCH_LATER_STATE_MESSAGE.UPDATED,published,sender),published},releaseRefresh({accountId,refreshId},sender){return runExclusive(async()=>{await ensureLoaded();let entry=getEntry(accountId,sender);entry.refreshId===refreshId&&(entry.refreshStartedAt=0,schedulePersist())})},async mutate(data,sender){await runExclusive(async()=>{await ensureLoaded();let entry=getEntry(data.accountId,sender);entry.mutations.push({change:data.change,at:Date.now()}),entry.snapshot&&(entry.snapshot=applyWatchLaterChange(entry.snapshot,data.change)),schedulePersist()}),await broadcast(WATCH_LATER_STATE_MESSAGE.MUTATED,data,sender)}}}function setupWatchLaterStateBroker(){let broker=createWatchLaterStateBroker();onMessage(WATCH_LATER_STATE_MESSAGE.CLAIM_REFRESH,(data,sender)=>broker.claimRefresh(data,sender)),onMessage(WATCH_LATER_STATE_MESSAGE.PUBLISH,(data,sender)=>broker.publish(data,sender)),onMessage(WATCH_LATER_STATE_MESSAGE.RELEASE_REFRESH,(data,sender)=>broker.releaseRefresh(data,sender)),onMessage(WATCH_LATER_STATE_MESSAGE.MUTATE,(data,sender)=>broker.mutate(data,sender))}import_runtime_bridge19.default.runtime.onInstalled.addListener(async()=>{console.log("Script installed")});var PREVENT_MOBILE_REDIRECT_RULE_ID=1001,preventMobileRedirectRule={id:PREVENT_MOBILE_REDIRECT_RULE_ID,priority:2,action:{type:"modifyHeaders",requestHeaders:[{header:"user-agent",operation:"set",value:BILIBILI_DESKTOP_USER_AGENT},{header:"sec-ch-ua-mobile",operation:"set",value:"?0"},{header:"sec-ch-ua-platform",operation:"set",value:'"Windows"'}]},condition:{regexFilter:"^https?://www\\.bilibili\\.com/",resourceTypes:["main_frame"]}},isFirefoxBuild=!1,preventMobileRedirectEnabled=!1;async function syncPreventMobileRedirectRule(enabled2){if(!isFirefoxBuild)try{await import_runtime_bridge19.default.declarativeNetRequest.updateDynamicRules({removeRuleIds:[PREVENT_MOBILE_REDIRECT_RULE_ID],addRules:enabled2?[preventMobileRedirectRule]:[]})}catch(error){console.error("[Ibili] Failed to update the mobile redirect compatibility rule:",error)}}var preventMobileRedirectApplied=!1;function applyPreventMobileRedirectSetting(storedSettings){let enabled2=isPreventMobileRedirectEnabled(storedSettings);return preventMobileRedirectApplied&&enabled2===preventMobileRedirectEnabled?Promise.resolve():(preventMobileRedirectApplied=!0,preventMobileRedirectEnabled=enabled2,syncPreventMobileRedirectRule(enabled2))}var preventMobileRedirectReady=import_runtime_bridge19.default.storage.local.get("settings").then(result=>{if(!preventMobileRedirectApplied)return applyPreventMobileRedirectSetting(result.settings)});import_runtime_bridge19.default.storage.onChanged.addListener((changes,areaName)=>{areaName!=="local"||!changes.settings||applyPreventMobileRedirectSetting(changes.settings.newValue)});initWbiKeys().catch(error=>{console.error("[Ibili] WBI keys initialization error:",error)});function isExtensionUri(url){return new URL(url).origin===new URL(import_runtime_bridge19.default.runtime.getURL("")).origin}setupSettingsPage();setupSettingsStorageCoordinator();setupApiMsgListeners();setupCommentAiFilter();setupAppClient();setupTabMsgListeners();setupTopBarStateBroker();setupWatchLaterStateBroker();setupContentScriptRefreshPrompt();setupHostPermissionsDiagnostics();setupLoginStateWatcher();onMessage(GET_BROWSER_INFO_MESSAGE,getExtensionBrowserInfo);indexedDB.deleteDatabase("ib-cache").onerror=()=>{};
/*! Third-party license notices:

is-buffer/index.js:
  (*!
   * Determine if an object is a Buffer
   *
   * @author   Feross Aboukhadijeh <https://feross.org>
   * @license  MIT
   *)
*/

  }).call(globalThis);

// 2) 页面加载守卫
  whenDocumentElementReady(function () {
    ;(function () {
var IB_MOUNTED="ibMounted";var BILIBILI_LIVE_HOSTNAME="live.bilibili.com";function isBilibiliLiveOrigin(value){try{return new URL(value).hostname===BILIBILI_LIVE_HOSTNAME}catch{return!1}}function isInBilibiliLiveContext(){try{if(location.hostname===BILIBILI_LIVE_HOSTNAME)return!0;if(window===window.top)return!1;let ancestorOrigins=location.ancestorOrigins;return ancestorOrigins?Array.from(ancestorOrigins).some(isBilibiliLiveOrigin):isBilibiliLiveOrigin(document.referrer)}catch{return!1}}var BILIBILI_LOCALE_PATH_SEGMENTS=new Set(["en","th","vi","id","ja","zh-hant","zh-hans","ar","pt","es","tr","ru","ms"]);var LOCALE_PATH_PREFIX_PATTERN=/^\/([^/]+)(?=\/|$)/;function stripBilibiliLocalePathname(pathname){let segment=pathname.match(LOCALE_PATH_PREFIX_PATTERN)?.[1];return!segment||!BILIBILI_LOCALE_PATH_SEGMENTS.has(segment.toLowerCase())?pathname:pathname.slice(segment.length+1)||"/"}var loadingGlobal=globalThis;if(!/Electron/i.test(navigator.userAgent)&&!loadingGlobal.__IB_PAGE_LOADING__&&!isInBilibiliLiveContext()){let attachStyles=function(){disposed||!document.documentElement||(homepageRevealed||document.documentElement.append(homepageStyle),document.documentElement.append(headerStyle),observer.disconnect())},dispose=function(){disposed=!0,observer.disconnect(),homepageStyle.remove(),headerStyle.remove(),clearTimeout(timeout),window.removeEventListener(IB_MOUNTED,dispose)};attachStyles2=attachStyles,dispose2=dispose;let isHomepage=window===window.top&&/^(?:www\.)?bilibili\.com$/.test(location.hostname)&&["/","/index.html"].includes(stripBilibiliLocalePathname(location.pathname)),homepageStyle=document.createElement("style"),headerStyle=document.createElement("style");homepageStyle.textContent=isHomepage?"html > body { opacity: 0 !important; pointer-events: none !important; transition: none !important; }":"",headerStyle.textContent=".bili-header, #biliMainHeader, .header-channel, .bili-header-channel-panel { visibility: hidden !important; }";let disposed=!1,homepageRevealed=!1,timeout,observer=new MutationObserver(attachStyles);loadingGlobal.__IB_PAGE_LOADING__={revealHomepage:()=>{homepageRevealed=!0,homepageStyle.remove()},dispose},timeout=setTimeout(dispose,8e3),window.addEventListener(IB_MOUNTED,dispose,{once:!0}),observer.observe(document,{childList:!0}),attachStyles()}var attachStyles2,dispose2;

    }).call(globalThis);
  });

// 3) 页面增强（播放器 / 评论 / 控件）
  whenDocumentElementReady(function () {
    ;(function () {
(function(){"use strict";const Sn=window.__IB_REG__("Sn", {"cmn-CN":{"page_prefix":"第{current}页，共","page_number":"第{current}页","page_separator":"，共","page_total":"，共 {total} 页","all_pages":"全部","select_reply_page":"选择回复页码","of":"共","loading":"加载中…","load_more":"加载更多","expand_all_replies":"加载全部","load_reply_pages":"加载 {count} 页","ai_filter_label":"AI 过滤","ai_filter_paused":"AI 过滤已暂停","ai_filter_scanning":"AI 筛选中…","ai_filter_scan_now":"AI 筛选 ({count})","ai_filter_rescan":"重扫","ai_filter_retry":"AI 筛选失败 · 重试","ai_filter_error":"AI 评论筛选请求失败","ai_filter_flagged_count":"已标记 {count} 条","ai_filter_show_hidden":"显示已隐藏 ({count})","ai_filter_hide_filtered":"隐藏已过滤 ({count})","ai_filter_badge":"AI 低质量","ai_filter_badge_with_category":"AI 低质量 · {category}","ai_filter_default_reason":"疑似低质量评论","ai_filter_expand":"展开原文","ai_filter_collapse":"收起","ai_filter_dismiss":"误判","ai_filter_item_analyzing":"AI 分析中…","ai_filter_item_passed":"AI 已分析：正常评论","ai_filter_item_flagged":"AI 已标记为低质量评论","ai_filter_item_error":"AI 分析失败，点击重试"},"en":{"page_prefix":"Page {current}, of","page_number":"Page {current}","page_separator":", of ","page_total":", of {total} pages","all_pages":"All pages","select_reply_page":"Select reply page","of":"of","loading":"Loading…","load_more":"Load more","expand_all_replies":"Load all","load_reply_pages":"Load {count} pages","ai_filter_label":"AI Filter","ai_filter_paused":"AI Filter Paused","ai_filter_scanning":"Scanning…","ai_filter_scan_now":"AI Scan ({count})","ai_filter_rescan":"Rescan","ai_filter_retry":"AI Filter Failed · Retry","ai_filter_error":"AI comment filter request failed","ai_filter_flagged_count":"{count} flagged","ai_filter_show_hidden":"Show hidden ({count})","ai_filter_hide_filtered":"Hide filtered ({count})","ai_filter_badge":"Low Quality","ai_filter_badge_with_category":"Low Quality · {category}","ai_filter_default_reason":"Flagged as low quality","ai_filter_expand":"Show original","ai_filter_collapse":"Collapse","ai_filter_dismiss":"Keep","ai_filter_item_analyzing":"AI analyzing…","ai_filter_item_passed":"AI checked: looks fine","ai_filter_item_flagged":"Flagged as low quality by AI","ai_filter_item_error":"AI analysis failed, click to retry"}}, "pager"),Fo=["www.bilibili.com","search.bilibili.com","t.bilibili.com","space.bilibili.com","message.bilibili.com","member.bilibili.com","account.bilibili.com","www.hdslb.com","passport.bilibili.com","music.bilibili.com"],Ho=void 0;new Set(Fo);const zo=["/x/web-interface/wbi/search/all","/x/web-interface/wbi/search/type","/x/web-interface/search/type"];function Wo(c){return zo.some(g=>c===g||c.startsWith(`${g}/`))}const Mn='.ib-comment-reply-tree-guides{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.ib-comment-reply-tree-guides .ib-comment-reply-branch,.ib-comment-reply-tree-guides .ib-comment-reply-tail{cursor:pointer;pointer-events:auto}.ib-comment-reply-tree-guides .ib-comment-reply-branch__line{fill:none;stroke:var(--ib-comment-tree-line-color, var(--line_regular, rgba(148, 153, 160, .28)));stroke-width:var(--ib-space-0-5, 2px);stroke-linecap:butt;stroke-linejoin:round;vector-effect:non-scaling-stroke}.ib-comment-reply-tree-guides .ib-comment-reply-branch__symbol,.ib-comment-reply-tree-guides .ib-comment-reply-tail__symbol{fill:none;stroke:var(--ib-comment-tree-line-color, var(--line_regular, rgba(148, 153, 160, .28)));stroke-width:var(--ib-space-0-5, 2px);stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.ib-comment-reply-tree-guides .ib-comment-reply-branch__line,.ib-comment-reply-tree-guides .ib-comment-reply-branch__symbol,.ib-comment-reply-tree-guides .ib-comment-reply-branch__node,.ib-comment-reply-tree-guides .ib-comment-reply-tail__symbol,.ib-comment-reply-tree-guides .ib-comment-reply-tail__node{pointer-events:none;transition:stroke var(--ib-duration-fast, .15s) var(--ib-ease-standard, ease)}.ib-comment-reply-tree-guides .ib-comment-reply-branch__hit{fill:none;stroke:transparent;stroke-width:var(--ib-space-6, 24px);pointer-events:stroke}.ib-comment-reply-tree-guides .ib-comment-reply-branch__node-hit,.ib-comment-reply-tree-guides .ib-comment-reply-tail__node-hit{fill:transparent;stroke:none;pointer-events:all}.ib-comment-reply-tree-guides .ib-comment-reply-branch__node,.ib-comment-reply-tree-guides .ib-comment-reply-tail__node{fill:var(--ib-comment-tree-node-bg, var(--bg1, var(--ib-bg, #fff)));stroke:var(--ib-comment-tree-line-color, var(--line_regular, rgba(148, 153, 160, .28)));stroke-width:var(--ib-space-0-5, 2px)}.ib-comment-reply-tree-guides .ib-comment-reply-branch__focus,.ib-comment-reply-tree-guides .ib-comment-reply-tail__focus{fill:none;stroke:transparent;stroke-width:var(--ib-space-0-5, 2px);pointer-events:none}.ib-comment-reply-tree-guides .ib-comment-reply-branch__author,.ib-comment-reply-tree-guides .ib-comment-reply-tail__label{fill:var(--ib-text-2, var(--text2, #61666d));font-size:var(--ib-font-size-caption, 12px);font-weight:var(--ib-font-weight-medium, 500);pointer-events:none}.ib-comment-reply-tree-guides .ib-comment-reply-branch:hover :is(.ib-comment-reply-branch__line,.ib-comment-reply-branch__node,.ib-comment-reply-branch__symbol),.ib-comment-reply-tree-guides .ib-comment-reply-tail:hover :is(.ib-comment-reply-tail__node,.ib-comment-reply-tail__symbol){stroke:var(--ib-theme-color, #00aeec)}.ib-comment-reply-tree-guides .ib-comment-reply-branch:focus,.ib-comment-reply-tree-guides .ib-comment-reply-branch:focus-visible,.ib-comment-reply-tree-guides .ib-comment-reply-tail:focus,.ib-comment-reply-tree-guides .ib-comment-reply-tail:focus-visible{outline:none!important;box-shadow:none!important}.ib-comment-reply-tree-guides .ib-comment-reply-branch:focus-visible .ib-comment-reply-branch__focus,.ib-comment-reply-tree-guides .ib-comment-reply-tail:focus-visible .ib-comment-reply-tail__focus{stroke:var(--ib-theme-color, #00aeec)}',kn="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";function jo(c){const g=c.match(/\bFirefox\/([\d.]+)/)?.[1];return g?{userAgent:`Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${c.match(/\brv:([\d.]+)/)?.[1]??g}) Gecko/20100101 Firefox/${g}`,appVersion:"5.0 (Windows)",platform:"Win32",oscpu:"Windows NT 10.0; Win64; x64"}:{userAgent:kn,appVersion:kn.replace(/^Mozilla\//,""),platform:"Win32"}}function Yo(c){try{return new URL(c).hostname==="www.bilibili.com"}catch{return!1}}const Ln="live.bilibili.com";function Pn(c){try{return new URL(c).hostname===Ln}catch{return!1}}function Uo(){try{if(location.hostname===Ln)return!0;if(window===window.top)return!1;const c=location.ancestorOrigins;return c?Array.from(c).some(Pn):Pn(document.referrer)}catch{return!1}}class Vo{constructor(g){this.pageSize=g,this.pages=new Map}get loading(){return!!this.operation}stop(){this.controller?.abort(),this.controller=void 0,this.operation=void 0}prefetch(g,O,w){if(this.operation)return this.operation;const I=new AbortController;this.controller=I;const T=()=>!I.signal.aborted&&O(),Z=Promise.resolve().then(async()=>{for(let P=1;P<=g.totalPage&&T();P+=1){if(this.pages.has(P))continue;const C=new URL("https://api.bilibili.com/x/v2/reply/reply");C.search=new URLSearchParams({oid:g.oid,type:g.type,root:g.root,pn:String(P),ps:String(this.pageSize)}).toString();const U=setTimeout(()=>I.abort(),15e3);try{const te=await fetch(C,{credentials:"include",signal:I.signal});if(!te.ok)throw new Error(`Reply page request failed: HTTP ${te.status}`);const J=await te.json();if(J.code!==0||!J.data||J.data.replies!==null&&!Array.isArray(J.data.replies)||J.data.page?.num!=null&&Number(J.data.page.num)!==P||J.data.page?.size!=null&&Number(J.data.page.size)!==this.pageSize)throw new Error("Reply page response is invalid");if(!T())return;if(!this.pages.has(P)){const K=J.data.replies??[];this.pages.set(P,K),w(K)}}finally{clearTimeout(U)}}}).catch(P=>{if(!I.signal.aborted)throw P}).finally(()=>{this.operation===Z&&(this.operation=void 0,this.controller=void 0)});return this.operation=Z,Z}}function Qt(c){return String(Math.round(c*100)/100)}function Go(c,g,O){if(g.length===0)return Math.max(c.bottom+O,c.toggleY);const w=g[g.length-1].centerY,I=c.bottom+O,T=w-O;return T<=I?c.bottom+(w-c.bottom)/2:Math.min(Math.max(c.toggleY,I),T)}function Ko(c,g,O){const w=Qt,{childAnchors:I,collapsed:T,collapseParentBody:Z,parentAnchor:P,trunkExtendY:C}=c,U=P.centerX;if(T){if(Z)return`M ${w(U)} ${w(P.centerY)}`;const X=Nn(c,O),V=P.bottom,re=Math.max(X+O,P.bottom+O*2);return[`M ${w(U)} ${w(V)}`,`V ${w(re)}`].join(" ")}if(I.length===0&&typeof C!="number")return null;const te=[],J=I.map(X=>{const V=X.left-U;if(V<=0)return 0;const re=Math.max(0,X.centerY-P.bottom);return re<=0?0:Math.min(g,V,re)});let K=P.bottom;if(I.length>0){const X=I.length-1,V=I[X],re=J[X];K=V.centerY-re}return typeof C=="number"&&Number.isFinite(C)&&(K=Math.max(K,C)),K>P.bottom+.5&&te.push(`M ${w(U)} ${w(P.bottom)}`,`V ${w(K)}`),I.forEach((X,V)=>{if(X.left-U<=0)return;const ue=J[V];if(ue<=0){te.push(`M ${w(U)} ${w(X.centerY)}`,`H ${w(X.left)}`);return}te.push(`M ${w(U)} ${w(X.centerY-ue)}`,`A ${w(ue)} ${w(ue)} 0 0 0 ${w(U+ue)} ${w(X.centerY)}`,`H ${w(X.left)}`)}),te.length>0?te.join(" "):null}function Nn(c,g){const{childAnchors:O,collapsed:w,collapseParentBody:I,parentAnchor:T}=c;return w?I?T.centerY:Math.max(T.bottom+g,T.toggleY):Go(T,O,g)}function Xo(c){return typeof c=="string"?c.replace(/^IP属地[：: ]*/u,""):""}const Qo={男:{key:"male",color:"#00a1d6",path:"M20 4v6h-2V7.425l-3.975 3.95q.475.7.725 1.488T15 14.5q0 2.3-1.6 3.9T9.5 20q-2.3 0-3.9-1.6T4 14.5q0-2.3 1.6-3.9T9.5 9q.825 0 1.625.237t1.475.738L16.575 6H14V4zM9.5 11q-1.45 0-2.475 1.025T6 14.5q0 1.45 1.025 2.475T9.5 18q1.45 0 2.475-1.025T13 14.5q0-1.45-1.025-2.475T9.5 11"},女:{key:"female",color:"#fb7299",path:"M11 21v-2H9v-2h2v-2.1q-1.975-.35-3.238-1.888T6.5 9.45q0-2.275 1.613-3.862T12 4t3.888 1.588T17.5 9.45q0 2.025-1.263 3.563T13 14.9V17h2v2h-2v2zm1-8q1.45 0 2.475-1.025T15.5 9.5q0-1.45-1.025-2.475T12 6q-1.45 0-2.475 1.025T8.5 9.5q0 1.45 1.025 2.475T12 13"}};function Jo(c){return c==="男"||c==="女"?Qo[c]:void 0}function Zo(){return typeof navigator>"u"?!1:!!/Electron/i.test(navigator.userAgent)}const st=8,er=4,tr=300,nr=100,or=220,rr="2100",In=`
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
`,On="http://www.w3.org/2000/svg",ir=`ib-native-select-menu-${Math.random().toString(36).slice(2,8)}`;let ar=0,bt=null;const Dn="ib-native-select-dropdown-style";function sr(){if(bt?.isConnected)return;const c=document.getElementById(Dn);if(c instanceof HTMLStyleElement){bt=c;return}bt=document.createElement("style"),bt.id=Dn,bt.textContent=In,(document.head||document.documentElement).appendChild(bt)}function $n(c,g){const O=document.createElementNS(On,"svg");O.setAttribute("viewBox","0 0 16 16"),O.setAttribute("fill","none"),O.setAttribute("aria-hidden","true"),O.setAttribute("class",g);const w=document.createElementNS(On,"path");return w.setAttribute("d",c),w.setAttribute("stroke","currentColor"),w.setAttribute("stroke-width","1.6"),w.setAttribute("stroke-linecap","round"),w.setAttribute("stroke-linejoin","round"),O.appendChild(w),O}function lr(){const c=document.documentElement;return c.classList.contains("dark")||c.classList.contains("bili_dark")}function cr(){const c=document.documentElement;return c.classList.contains("bili_dark")&&!c.classList.contains("dark")}function dr(c,g){const O=getComputedStyle(c),w=getComputedStyle(document.documentElement),I=Z=>O.getPropertyValue(Z).trim()||w.getPropertyValue(Z).trim(),T=Z=>{const P=O.getPropertyValue(Z).trim(),C=w.getPropertyValue(Z).trim();return g?P&&P!==C?P:"":P||C};return{elevated:T("--ib-elevated"),text1:T("--ib-text-1"),borderColor:T("--ib-popover-border-color"),fill2:T("--ib-fill-2"),themeColor:I("--ib-theme-color"),themeColor10:I("--ib-theme-color-10"),themeColor20:I("--ib-theme-color-20")}}function ur(c,g){const O=lr(),w=dr(g,cr()),I=O?{elevated:"rgba(42, 45, 50, 0.92)",text1:"#f1f2f3",borderColor:"rgba(255, 255, 255, 0.14)",fill2:"rgba(131, 131, 145, 0.24)",themeColor:"#00aeec",themeColor10:"rgba(0, 174, 236, 0.14)",themeColor20:"rgba(0, 174, 236, 0.24)"}:{elevated:"rgba(255, 255, 255, 0.92)",text1:"#18191c",borderColor:"rgba(148, 153, 160, 0.28)",fill2:"rgba(131, 131, 145, 0.16)",themeColor:"#00aeec",themeColor10:"rgba(0, 174, 236, 0.12)",themeColor20:"rgba(0, 174, 236, 0.2)"},T={"--ib-elevated":w.elevated||I.elevated,"--ib-text-1":w.text1||I.text1,"--ib-popover-border-color":w.borderColor||I.borderColor,"--ib-fill-2":w.fill2||I.fill2,"--ib-theme-color":w.themeColor||I.themeColor,"--ib-theme-color-10":w.themeColor10||I.themeColor10,"--ib-theme-color-20":w.themeColor20||I.themeColor20};for(const[Z,P]of Object.entries(T))c.style.setProperty(Z,P)}function pr(c={}){sr();const g=c.gap??er,O=c.maxHeight??tr,w=c.minMenuWidth??nr,I=`${ir}-${++ar}`,T=document.createElement("button");T.type="button",c.triggerId&&(T.id=c.triggerId),T.className=c.triggerClassName?`ib-native-select-trigger ${c.triggerClassName}`:"ib-native-select-trigger",T.setAttribute("aria-haspopup","listbox"),T.setAttribute("aria-expanded","false"),T.setAttribute("aria-controls",I);const Z=document.createElement("span");Z.className="ib-native-select-trigger__label";const P=$n("M4 6l4 4 4-4","ib-native-select-trigger__arrow");T.append(Z,P);const C=document.createElement("div");C.id=I,C.className=c.menuClassName?`ib-native-select-menu ${c.menuClassName}`:"ib-native-select-menu",C.setAttribute("role","listbox"),C.style.zIndex=c.zIndex??rr;let U=[],te=[],J="",K=!1,X,V,re,ue,W,he="";function F(){let b="";te.forEach((S,x)=>{const p=U[x];if(!p)return;const m=p.value===J;S.setAttribute("aria-selected",m?"true":"false"),m&&(b=p.label)}),!b&&U.length>0&&(b=U.find(x=>!x.hidden)?.label??""),Z.textContent!==b&&(Z.textContent=b)}function Ee(){return c.mountTarget?c.mountTarget:document.body||document.documentElement}function pe(){const b=[];return U.forEach((S,x)=>{!S.hidden&&!S.disabled&&b.push(x)}),b}function ye(b){const S=te[b];S&&(S.focus({preventScroll:!0}),S.scrollIntoView({block:"nearest"}))}function ve(){if(C.isConnected){const b=C.scrollHeight;b>0&&(W=b)}return W??O}function Ae(b,S){let x=document.elementFromPoint(b,S);const p=new Set;for(;x?.shadowRoot&&!p.has(x);){p.add(x);const m=x.shadowRoot.elementFromPoint(b,S);if(!m||m===x)break;x=m}return x}function Se(b,S,x){const p=b.left+b.width/2,m=b.top+b.height/2;if(p<0||p>S||m<0||m>x)return!0;const R=Ae(p,m);return R?!T.contains(R)&&!C.contains(R):!1}function fe(b=!1,S){if(!T.isConnected)return;const x=S??T.getBoundingClientRect(),p=document.documentElement.clientWidth||window.innerWidth,m=document.documentElement.clientHeight||window.innerHeight,R=[Math.round(x.left),Math.round(x.top),Math.round(x.bottom),Math.round(x.width),Math.round(x.height),p,m,W??0].join(",");if(!b&&R===he)return;if(!b&&Se(x,p,m)){le();return}he=R;const k=m-x.bottom-g-st,A=x.top-g-st,D=Math.min(O,W??O),z=k<D&&A>k,q=Math.max(0,Math.min(O,z?A:k));C.dataset.openUp=z?"true":"false";const Ce=`${q}px`;C.style.maxHeight!==Ce&&(C.style.maxHeight=Ce);const oe=Math.max(C.offsetWidth,Math.ceil(x.width),w),Ie=`${Math.max(Math.ceil(x.width),w)}px`;C.style.minWidth!==Ie&&(C.style.minWidth=Ie);const We=Math.max(st,p-oe-st),v=`${Math.max(st,Math.min(x.left,We))}px`;if(C.style.left!==v&&(C.style.left=v),z){const M=`${Math.max(st,m-x.top+g)}px`;C.style.top&&(C.style.top=""),C.style.bottom!==M&&(C.style.bottom=M)}else{const M=`${Math.max(st,x.bottom+g)}px`;C.style.bottom&&(C.style.bottom=""),C.style.top!==M&&(C.style.top=M)}}function Te(){V?.abort(),V=void 0,me()}function ne(){me();const b=()=>{if(!K)return;if(!T.isConnected){le();return}const S=T.getBoundingClientRect(),x=document.documentElement.clientWidth||window.innerWidth,p=document.documentElement.clientHeight||window.innerHeight;if(S.width===0&&S.height===0||S.bottom<0||S.top>p||S.right<0||S.left>x){le();return}fe(!1,S),K&&(ue=requestAnimationFrame(b))};ue=requestAnimationFrame(b)}function me(){ue!==void 0&&(cancelAnimationFrame(ue),ue=void 0)}function le(b={}){if(!K)return;K=!1,T.setAttribute("aria-expanded","false"),Te(),C.classList.remove("is-open"),window.clearTimeout(X);const S=()=>{!K&&C.isConnected&&C.remove()},x=p=>{p.target===C&&S()};C.addEventListener("transitionend",x,{once:!0}),X=window.setTimeout(S,or),b.restoreFocus&&T.isConnected&&T.focus({preventScroll:!0})}function Me(){Te();const b=new AbortController;V=b;const{signal:S}=b;window.addEventListener("pointerdown",x=>{const p=x.composedPath();p.includes(T)||p.includes(C)||le()},{capture:!0,signal:S}),window.addEventListener("keydown",x=>{x.key==="Escape"&&(x.preventDefault(),x.stopPropagation(),le({restoreFocus:!0}))},{capture:!0,signal:S}),ne()}function qe(){if(K||T.disabled)return;window.clearTimeout(X),K=!0,T.setAttribute("aria-expanded","true"),ur(C,T);const b=Ee();C.parentElement!==b&&C.parentNode!==b&&b.appendChild(C),C.classList.remove("is-open"),he="",ve(),fe(!0),C.offsetWidth,C.classList.add("is-open"),Me();const S=U.findIndex(p=>p.value===J&&!p.hidden&&!p.disabled),x=S>=0?S:pe()[0]??-1;x>=0&&requestAnimationFrame(()=>{K&&ye(x)})}function ke(b){const S=J;J=b,F(),le({restoreFocus:!0}),b!==S&&c.onChange?.(b)}function Fe(b,S,x){x.preventDefault(),x.stopPropagation(),S||ke(b.value)}function ce(b){b.preventDefault(),b.stopPropagation(),K?le():qe()}function ze(b){b.stopPropagation()}function xe(){re?.abort(),re=void 0}function Re(){xe();const b=new AbortController;re=b;const{signal:S}=b;window.addEventListener("keyup",x=>{x.key!==" "&&x.code!=="Space"||(x.preventDefault(),x.stopPropagation(),xe())},{capture:!0,signal:S}),window.addEventListener("blur",xe,{signal:S})}function Ne(b){if(!T.disabled){if(b.key==="ArrowDown"||b.key==="ArrowUp"){b.preventDefault(),b.stopPropagation(),qe();return}if(b.key===" "){b.preventDefault(),b.stopPropagation(),Re(),K?le():qe();return}b.key==="Enter"&&b.stopPropagation()}}function Qe(b){b.stopPropagation()}function Je(b){b.stopPropagation()}function Ve(b){const S=pe();if(S.length===0)return;const x=C.getRootNode().activeElement,p=x instanceof HTMLButtonElement?te.indexOf(x):-1,m=S.indexOf(p);switch(b.key){case"ArrowDown":{b.preventDefault(),b.stopPropagation();const R=m>=0?(m+1)%S.length:0;ye(S[R]);break}case"ArrowUp":{b.preventDefault(),b.stopPropagation();const R=m>=0?(m-1+S.length)%S.length:S.length-1;ye(S[R]);break}case"Home":{b.preventDefault(),b.stopPropagation(),ye(S[0]);break}case"End":{b.preventDefault(),b.stopPropagation(),ye(S[S.length-1]);break}case"Tab":{le();break}case" ":case"Enter":{b.preventDefault(),b.stopPropagation(),b.key===" "&&Re(),m>=0&&te[S[m]]?.click();break}}}return T.addEventListener("click",ce),T.addEventListener("pointerdown",ze),T.addEventListener("keydown",Ne),C.addEventListener("click",Qe),C.addEventListener("pointerdown",Je),C.addEventListener("keydown",Ve),{trigger:T,menu:C,getValue:()=>J,setValue:b=>{J=b,F()},setOptions:b=>{U=b.map(x=>({...x}));const S=document.createDocumentFragment();te=U.map(x=>{const p=document.createElement("button");p.type="button",p.className="ib-native-select-option",p.setAttribute("role","option"),p.dataset.value=x.value,p.disabled=!!x.disabled,p.hidden=!!x.hidden;const m=document.createElement("span");m.textContent=x.label;const R=$n("M3.5 8.5l3 3 6-6.5","ib-native-select-option__check");return p.append(m,R),p.addEventListener("click",k=>{Fe(x,!!x.disabled,k)}),S.appendChild(p),p}),C.replaceChildren(S),F(),K?(W=void 0,ve(),he="",fe(!0)):W=void 0},setDisabled:b=>{T.disabled=b,b&&K&&le()},setAriaLabel:b=>{T.title=b,T.setAttribute("aria-label",b),C.setAttribute("aria-label",b)},close:le,destroy:()=>{window.clearTimeout(X),xe(),Te(),T.removeEventListener("click",ce),T.removeEventListener("pointerdown",ze),T.removeEventListener("keydown",Ne),C.removeEventListener("click",Qe),C.removeEventListener("pointerdown",Je),C.removeEventListener("keydown",Ve),me(),C.remove()}}}const fr="IB_PAGE_SCRIPT_PING",Bn="IB_PAGE_SCRIPT_IDENTITY";function mr(c){if(typeof c!="object"||c===null)return!1;const g=c;return typeof g.version=="string"&&g.version.length>0&&(g.commit===void 0||typeof g.commit=="string")}function br(c){return c==="legacy"?{type:Bn,legacy:!0}:{type:Bn,legacy:!1,version:c.version,commit:c.commit}}const hr="IB_COMMENT_AI_FILTER_REQUEST",gr="IB_COMMENT_AI_FILTER_RESPONSE",yr=3,wr=5,vr=3,qn=360;function _r(c){const g=Number(c);return Number.isFinite(g)?Math.min(wr,Math.max(yr,Math.round(g))):vr}function xr(c){return c==="collapse"||c==="mark"||c==="hide"?c:"collapse"}function Er(c){const g=c.replace(/\s+/gu," ").trim();return g.length<=qn?g:`${g.slice(0,qn)}…`}function Fn(c){return typeof c=="object"&&c!==null&&!Array.isArray(c)}function Rr(c){return c==="lineCollapseMain"||c==="lineKeepMain"||c==="indentOnly"}function Cr(c){return c==="loadMore"||c==="pagination"}function Ar(c){return typeof c=="number"&&Number.isFinite(c)}function Tr(c){if(!Fn(c)||typeof c.adjustCommentImageHeight!="boolean"||typeof c.cleanShareLinkIncludeTitle!="boolean"||typeof c.cleanShareLinkRemoveTrackingParams!="boolean"||!Cr(c.commentReplyPaginationMode)||!Ar(c.commentReplyTreeContainerHeight)||!Rr(c.commentReplyTreeMode)||typeof c.depersonalizeSearchResults!="boolean"||typeof c.enableCleanShareLink!="boolean"||typeof c.enableCommentReplyTreeContainer!="boolean"||typeof c.enableCommentReplyTreeDisplay!="boolean"||typeof c.language!="string"||typeof c.preventMobileRedirect!="boolean"||typeof c.showCommentHostTag!="boolean"||typeof c.showIPLocation!="boolean"||typeof c.showSex!="boolean")return null;const g=c.enableCommentEnhancements!==!1,O=c.enablePlayerEnhancements!==!1;return{localLoudnessEnabled:O&&c.localLoudnessEnabled===!0,localLoudnessTarget:typeof c.localLoudnessTarget=="number"&&Number.isFinite(c.localLoudnessTarget)?Math.max(-24,Math.min(-14,c.localLoudnessTarget)):-18,localLoudnessStrength:typeof c.localLoudnessStrength=="number"&&Number.isFinite(c.localLoudnessStrength)?Math.max(40,Math.min(100,c.localLoudnessStrength)):75,audioDelayEnabled:O&&(c.audioDelayEnabled===!0||c.playerAudioDelayEnabled===!0),observeTripleRequests:c.observeTripleRequests===!0||c.favoriteOrganizerSyncAfterTriple===!0&&Array.isArray(c.favoriteOrganizerFolders)&&c.favoriteOrganizerFolders.length>0,adjustCommentImageHeight:g&&c.adjustCommentImageHeight,cleanShareLinkIncludeTitle:c.cleanShareLinkIncludeTitle,cleanShareLinkRemoveTrackingParams:c.cleanShareLinkRemoveTrackingParams,commentAiFilterAutoScan:c.commentAiFilterAutoScan!==!1,commentAiFilterBatchSize:_r(c.commentAiFilterBatchSize),commentAiFilterDisplayMode:xr(c.commentAiFilterDisplayMode),commentAiFilterIncludeReplies:c.commentAiFilterIncludeReplies!==!1,commentReplyPaginationMode:c.commentReplyPaginationMode,commentReplyTreeContainerHeight:c.commentReplyTreeContainerHeight,commentReplyTreeMode:c.commentReplyTreeMode,depersonalizeSearchResults:c.depersonalizeSearchResults,enableCleanShareLink:c.enableCleanShareLink,enableCommentAiFilter:g&&c.enableCommentAiFilter===!0,enableCommentReplyTreeContainer:g&&c.enableCommentReplyTreeContainer,enableCommentReplyTreeDisplay:g&&c.enableCommentReplyTreeDisplay,language:c.language,preventMobileRedirect:c.preventMobileRedirect,showCommentHostTag:g&&c.showCommentHostTag,showIPLocation:g&&c.showIPLocation,showSex:g&&c.showSex,skipConciseDanmaku:O&&c.skipConciseDanmaku!==!1}}const Sr="ib:page-boot";function Mr(){try{const c=JSON.parse(localStorage.getItem(Sr)??"null");return Fn(c)?{preventMobileRedirect:typeof c.preventMobileRedirect=="boolean"?c.preventMobileRedirect:void 0,skipConciseDanmaku:typeof c.skipConciseDanmaku=="boolean"?c.skipConciseDanmaku:void 0}:null}catch{return null}}const kr=globalThis.__IB_VER__,Lr=`/* global AudioWorkletProcessor, registerProcessor, sampleRate */
// K-weighting from BS.1770, with sample-rate-adjusted De Man filter coefficients.
// Local levelling, not an integrated programme loudness / true-peak meter.
class KFilter {
  constructor(highpass) {
    const k = Math.tan(Math.PI * (highpass ? 38.13547087602444 : 1681.974450955533) / sampleRate)
    const q = highpass ? 0.5003270373238773 : 0.7071752369554196
    const a0 = 1 + k / q + k * k
    const vh = 10 ** (3.999843853973347 / 20)
    const vb = vh ** 0.4996667741545416
    this.b0 = highpass ? 1 : (vh + vb * k / q + k * k) / a0
    this.b1 = highpass ? -2 : 2 * (k * k - vh) / a0
    this.b2 = highpass ? 1 : (vh - vb * k / q + k * k) / a0
    this.a1 = 2 * (k * k - 1) / a0
    this.a2 = (1 - k / q + k * k) / a0
    this.reset()
  }

  reset() {
    this.z1 = 0
    this.z2 = 0
  }

  tick(x) {
    const y = x * this.b0 + this.z1
    this.z1 = x * this.b1 - y * this.a1 + this.z2
    this.z2 = x * this.b2 - y * this.a2
    return y
  }
}

class LocalLoudnessProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.filters = Array.from({ length: 2 }, () => [new KFilter(false), new KFilter(true)])
    this.blocks = new Float64Array(30)
    this.delayFrames = Math.ceil(sampleRate * 0.005)
    this.capacity = this.delayFrames + 2
    this.delay = [new Float32Array(this.capacity), new Float32Array(this.capacity)]
    this.peakValues = new Float64Array(this.capacity)
    this.peakFrames = new Float64Array(this.capacity)
    this.target = -18
    this.strength = 0.75
    this.volume = 1
    this.active = true
    this.disposed = false
    this.reset()
    this.port.onmessage = ({ data }) => {
      if (data.type === 'dispose') {
        this.disposed = true
        this.port.close()
        return
      }
      if (data.type === 'flush') {
        this.flush()
        this.desiredDb = this.gainDb
      }
      if (data.type === 'reset')
        this.reset()
      if (data.type === 'seed' && Number.isFinite(data.gainDb)) {
        const seeded = Math.max(-18, Math.min(6, data.gainDb))
        this.gainDb = seeded
        this.desiredDb = seeded
      }
      if (data.type === 'configure') {
        if (Number.isFinite(data.target))
          this.target = Math.max(-24, Math.min(-14, data.target))
        if (Number.isFinite(data.strength))
          this.strength = Math.max(0.4, Math.min(1, data.strength))
        if (Number.isFinite(data.volume))
          this.volume = Math.max(0, Math.min(1, data.volume))
        this.active = data.active === true
      }
    }
  }

  // 同一视频内跳转/切流时仅清空滤波器与测量窗口，保留当前增益避免均衡失效 ~1s。
  flush() {
    this.blocks.fill(0)
    this.delay.forEach(c => c.fill(0))
    this.filters.forEach(c => c.forEach(f => f.reset()))
    this.blockIndex = 0
    this.blockCount = 0
    this.power = 0
    this.frames = 0
    this.frame = 0
    this.head = 0
    this.tail = 0
    this.limiterGain = 1
  }

  reset() {
    this.flush()
    this.gainDb = 0
    this.desiredDb = 0
    this.loudness = -100
  }

  analyze() {
    const power = this.power / this.frames
    this.power = 0
    this.frames = 0
    this.blocks[this.blockIndex] = power
    this.blockIndex = (this.blockIndex + 1) % 30
    this.blockCount = Math.min(30, this.blockCount + 1)
    if (this.blockCount < 4)
      return
    let momentary = 0
    let shortTerm = 0
    for (let i = 0;
      i < this.blockCount;
      i++) {
      const p = this.blocks[(this.blockIndex - 1 - i + 30) % 30]
      if (i < 4)
        momentary += p / 4
      shortTerm += p / this.blockCount
    }
    const loudness = -0.691 + 10 * Math.log10(Math.max(momentary, 1e-12))
    this.loudness = loudness
    // Freeze in silence (including the first quiet block), never amplify the noise floor.
    if (power < 10 ** ((-50 + 0.691) / 10) || loudness < -50 || this.volume < 0.001) {
      this.desiredDb = this.gainDb
      return
    }
    const reference = 0.75 * loudness + 0.25 * (-0.691 + 10 * Math.log10(Math.max(shortTerm, 1e-12)))
    const desired = Math.max(-18, Math.min(6, (this.target - reference) * this.strength))
    if (Math.abs(desired - this.gainDb) > 1)
      this.desiredDb = desired
    this.port.postMessage({ loudness, gainDb: this.gainDb, peakReductionDb: 20 * Math.log10(this.limiterGain) })
  }

  process(inputs, outputs) {
    if (this.disposed)
      return false
    const input = inputs[0]
    const output = outputs[0]
    if (!input?.length || !output?.length || !this.active)
      return true
    const release = 1 - Math.exp(-1 / (sampleRate * 0.08))
    for (let i = 0;
      i < output[0].length;
      i++) {
      let weightedPower = 0
      for (let c = 0;
        c < 2;
        c++) {
        const x = input[c]?.[i] ?? input[0][i]
        const y = this.filters[c][1].tick(this.filters[c][0].tick(x))
        weightedPower += y * y
      }
      // HTMLMediaElement volume is upstream: compensate measurement, not user volume.
      this.power += weightedPower / Math.max(this.volume * this.volume, 1e-6)
      this.frames++
      if (this.frames >= Math.round(sampleRate * 0.1))
        this.analyze()
      const delta = this.desiredDb - this.gainDb
      this.gainDb += Math.max(-8 / sampleRate, Math.min(1.5 / sampleRate, delta))
      const gain = 10 ** (this.gainDb / 20)
      const index = this.frame % this.capacity
      let peak = 0
      for (let c = 0;
        c < 2;
        c++) {
        const x = (input[c]?.[i] ?? input[0][i]) * gain
        this.delay[c][index] = x
        peak = Math.max(peak, Math.abs(x))
      }
      // Monotonic deque: bounded O(1) look-ahead maximum, no per-render allocations.
      while (this.head !== this.tail && this.peakFrames[this.head] < this.frame - this.delayFrames)
        this.head = (this.head + 1) % this.capacity
      while (this.head !== this.tail && this.peakValues[(this.tail - 1 + this.capacity) % this.capacity] <= peak)
        this.tail = (this.tail - 1 + this.capacity) % this.capacity
      this.peakValues[this.tail] = peak
      this.peakFrames[this.tail] = this.frame
      this.tail = (this.tail + 1) % this.capacity
      const limit = Math.min(1, 0.891250938 / Math.max(this.peakValues[this.head], 1e-9))
      this.limiterGain = Math.min(limit, this.limiterGain + (1 - this.limiterGain) * release)
      const read = (this.frame - this.delayFrames + this.capacity) % this.capacity
      for (let c = 0;
        c < output.length;
        c++)
        output[c][i] = this.frame < this.delayFrames ? 0 : this.delay[Math.min(c, 1)][read] * this.limiterGain
      this.frame++
    }
    return true
  }
}

registerProcessor('ib-local-loudness', LocalLoudnessProcessor)
`,Hn=1e3,Ct=".bpx-player-video-wrap video, .bilib-player-video video";function Pr(){const c=new AbortController,g=new WeakMap,O=new WeakMap,w=new Set,I=AudioContext.prototype.createMediaElementSource;let T,Z=!1,P,C,U,te=0,J=!1,K=!1,X=!1,V={enabled:!1,target:-18,strength:.75},re=V,ue=!1,W="off",he=0,F="",Ee;const pe=new WeakSet;function ye(){const d=new URLSearchParams(location.search);return`${location.pathname}|${d.get("p")??""}|${d.get("bvid")??""}|${d.get("oid")??""}`}let ve=!1,Ae=0,Se,fe,Te="off";function ne(d,v={}){W=d;const M=P?.video??document.querySelector(Ct);window.postMessage({type:"IB_LOUDNESS_STATUS",state:d,...v,url:location.href,src:M?.currentSrc??""},location.origin)}function me(d,v,M){return Reflect.apply(d.connect,v,M)}function le(d){return d.delay?.output??d.processor??d.source}function Me(d){try{Reflect.apply(d.disconnect,d.source,[])}catch{}d.processor?.disconnect(),d.delay?.output.disconnect();let v=d.source;d.processor&&(me(d,v,[d.processor]),v=d.processor),d.delay&&(me(d,v,[d.delay.input]),v=d.delay.output);for(const M of d.edges)try{me(d,v,M.args)}catch{}}function qe(d,v,M){const B={source:d,video:v,owned:M,edges:[],connect:d.connect,disconnect:d.disconnect};return d.connect=function(...H){const ie=me(B,le(B),H);return B.edges.some(ge=>ge.args[0]===H[0]&&(ge.args[1]??0)===(H[1]??0)&&(ge.args[2]??0)===(H[2]??0))||B.edges.push({args:H}),ie},d.disconnect=function(...H){Reflect.apply(B.disconnect,le(B),H),B.edges=B.edges.filter(({args:ie})=>H.length?typeof H[0]=="number"?(ie[1]??0)!==H[0]:ie[0]!==H[0]||H.length>1&&(ie[1]??0)!==H[1]||H.length>2&&(ie[2]??0)!==H[2]:!1)},g.set(v,B),B}const ke=function(d){const v=g.get(d);return v&&v.source.context===this?v.source:qe(I.call(this,d),d,!1).source};AudioContext.prototype.createMediaElementSource=ke;function Fe(d){const v=d.processor;v&&(d.processor=void 0,v.disconnect(),Me(d),v.onprocessorerror=null,v.port.onmessage=null,v.port.postMessage({type:"dispose"}),v.port.close())}function ce(){te++,C?.abort(),C=void 0,P&&Fe(P),P=void 0}let ze=!1,xe=!1,Re=!1;function Ne(){Re||X||(Re=!0,queueMicrotask(()=>{Re=!1,X||Ve()}))}function Qe(d){for(const v of d)for(let M=0;M<v.addedNodes.length;M++){const B=v.addedNodes[M];if(B instanceof HTMLVideoElement||B instanceof Element&&B.childElementCount>0&&B.getElementsByTagName("video").length>0)return!0}return!1}const Je=new MutationObserver(d=>{let v=!1;for(const M of w)if(!M.video.isConnected){v=!0;break}!v&&xe&&Qe(d)&&(v=!0),v&&Ne()});function Ve(){for(const d of w)d.video.isConnected||(P===d&&ce(),Se===d&&Ce(),d.source.disconnect(),w.delete(d),xe=!0);if(xe)for(const d of Array.from(document.querySelectorAll(Ct))){const v=g.get(d);v?.owned&&S(v)}b()}function b(){const d=T;if(!d||d.state==="closed")return;!K&&[...w].some(M=>M.video.isConnected&&!M.video.paused&&!M.video.ended)?d.resume().catch(()=>{}):d.state==="running"&&d.suspend().catch(()=>{})}function S(d){!d.owned||w.has(d)||(d.source.connect(d.source.context.destination),w.add(d),b(),ze||(Je.observe(document,{childList:!0,subtree:!0}),ze=!0))}function x(d){if(!(d.target instanceof HTMLMediaElement))return;const v=g.get(d.target);v?.owned&&(S(v),v.source.context.resume().catch(()=>{})),V.enabled&&A(),Ae&&oe()}function p(d){!(d.target instanceof HTMLMediaElement)||d.target.paused||V.enabled&&!P&&A()}document.addEventListener("play",x,{capture:!0,signal:c.signal}),document.addEventListener("playing",x,{capture:!0,signal:c.signal}),document.addEventListener("canplay",p,{capture:!0,signal:c.signal}),document.addEventListener("pause",b,{capture:!0,signal:c.signal}),document.addEventListener("ended",b,{capture:!0,signal:c.signal}),document.addEventListener("visibilitychange",()=>{document.hidden||(b(),V.enabled&&A())},{signal:c.signal}),document.addEventListener("pointerdown",()=>{for(const d of new Set([P,Se]))d&&!d.video.paused&&d.source.context.resume().catch(()=>{})},{capture:!0,passive:!0,signal:c.signal}),document.addEventListener("click",d=>{if(!V.enabled||!(d.target instanceof Element))return;const M=d.target.closest(".bpx-player-ctrl-setting-loudness label")?.querySelector("input");M&&M.value!=="0"&&(d.preventDefault(),d.stopImmediatePropagation(),m())},{capture:!0,signal:c.signal});function m(){const d=document.querySelector(".bpx-player-ctrl-setting"),v=d?.querySelector('.bpx-player-ctrl-setting-loudness input[value="0"]');if(!v)return!1;if(v.checked)return!0;const M=d,B=d?.querySelector(".bpx-player-ctrl-setting-more");if(!B)return!1;const H=document.activeElement;return M.click(),B.click(),v.click(),M.dispatchEvent(new MouseEvent("mouseleave",{bubbles:!1})),H instanceof HTMLElement&&H.isConnected&&H.focus({preventScroll:!0}),v.checked}function R(d){let v=O.get(d);if(!v){const M=URL.createObjectURL(new Blob([Lr],{type:"text/javascript"}));v=d.audioWorklet.addModule(M).finally(()=>URL.revokeObjectURL(M)),O.set(d,v)}return v}function k(d){(d.video.paused||d.video.seeking)&&ne("waiting"),d.processor?.port.postMessage({type:"configure",target:V.target,strength:V.strength,volume:d.video.volume,active:!d.video.paused&&!d.video.muted&&!d.video.seeking})}async function A(){if(X||K||!V.enabled||J)return;const d=document.querySelector(Ct);if(P&&(P.video!==d||!d?.isConnected)&&ce(),!d||pe.has(d)){ne(d?"error":"waiting");return}if(!m()){P&&ce(),ne("native-unavailable");return}if(P){const H=ye();H!==F&&(F=H,Ee=void 0,P.processor?.port.postMessage({type:"reset"})),k(P);return}if(d.readyState<2||d.paused){ne("waiting");return}if(!D(d)){ne("unsupported");return}J=!0;const v=te;let M=g.get(d),B;try{const H=M?.source.context??(T??=new AudioContext);if(await R(H),v!==te||!V.enabled||K||!d.isConnected||document.querySelector(Ct)!==d||(M=g.get(d),M&&M.source.context!==H))return;if(!m()){ne("native-unavailable");return}B=new AudioWorkletNode(H,"ib-local-loudness",{outputChannelCount:[2],channelCount:2,channelCountMode:"explicit"}),M||(M=qe(I.call(H,d),d,!0),Z=!0,S(M));const ie=M;ie.processor=B;const ge=ye();F=ge,Ee?.mediaKey===ge?B.port.postMessage({type:"seed",gainDb:Ee.gainDb}):Ee=void 0,Me(ie),P=ie,C=new AbortController;for(const _e of["play","playing","canplay","pause","volumechange","seeking","seeked","emptied","loadedmetadata"])d.addEventListener(_e,()=>{if(_e==="seeking")B?.port.postMessage({type:"flush"});else if(_e==="emptied"||_e==="loadedmetadata"){const ht=ye();ht!==F?(F=ht,Ee=void 0,B?.port.postMessage({type:"reset"})):B?.port.postMessage({type:"flush"})}k(ie),(_e==="playing"||_e==="seeked")&&!d.paused&&b()},{signal:C.signal});B.onprocessorerror=()=>{pe.add(d),ce(),ne("error")},B.port.onmessage=({data:_e})=>{P!==ie||d.paused||d.seeking||(typeof _e?.gainDb=="number"&&Number.isFinite(_e.gainDb)&&(Ee={mediaKey:F,gainDb:_e.gainDb}),!(performance.now()-he<1e3)&&(he=performance.now(),ne("active",_e)))},k(ie),H.resume().catch(()=>{P===ie&&ne("waiting")}),P===ie&&ne(d.paused||d.seeking?"waiting":"active")}catch{pe.add(d),M?.processor?Fe(M):B&&(B.disconnect(),B.port.postMessage({type:"dispose"}),B.port.close()),P===M&&ce(),ne("error")}finally{J=!1,T&&!Z&&(T.close().catch(()=>{}),T=void 0),b()}}function D(d){return d.currentSrc.startsWith("blob:")||!!d.crossOrigin&&new URL(d.currentSrc,location.href).origin===location.origin}function z(d){Te=d,window.postMessage({type:"IB_AUDIO_DELAY_STATUS",state:d,delay:Ae,url:location.href},location.origin)}function q(d,v){const M=d.delay;if(!M)return;const B=d.source.context.currentTime;M.output.gain.cancelScheduledValues(B),M.output.gain.setValueAtTime(0,B),v&&M.output.gain.setValueAtTime(1,B+M.input.delayTime.value)}function Ce(){const d=Se;Se=void 0,fe?.abort(),fe=void 0;const v=d?.delay;!d||!v||(d.delay=void 0,v.output.disconnect(),v.input.disconnect(),Me(d))}function oe(){if(X||K)return;const d=document.querySelector(Ct);if(Se&&(!Ae||Se.video!==d||!d?.isConnected)&&Ce(),!Ae){z("off");return}if(!d||!d.currentSrc){z("waiting");return}let v=g.get(d);if(!v){if(pe.has(d)||!D(d)){z("unsupported");return}try{v=qe(I.call(T??=new AudioContext,d),d,!0),Z=!0,S(v)}catch{pe.add(d),z("error");return}}const M=v.source.context;if(!v.delay){const B=v,H={input:M.createDelay(Hn/1e3),output:M.createGain()};H.input.connect(H.output),B.delay=H,Me(B),Se=B,fe=new AbortController;for(const ie of["pause","seeking","emptied"])d.addEventListener(ie,()=>q(B,!1),{signal:fe.signal});for(const ie of["playing","seeked"])d.addEventListener(ie,()=>{!d.paused&&!d.seeking&&q(B,!0)},{signal:fe.signal})}v.delay.input.delayTime.setValueAtTime(Ae/1e3,M.currentTime),q(v,!d.paused&&!d.seeking),d.paused||M.resume().catch(()=>{}),z("active")}function Ie(d){X||ve===d||(ve=d,d||(Ae=0,oe()))}function We(d){if(!X){if(re=d,V=ue?{...d,enabled:!1}:d,te++,U&&clearInterval(U),U=void 0,!V.enabled){Ee=void 0,ce(),ne("off"),Ve();return}U=setInterval(()=>void A(),1e3),A()}}return window.addEventListener("message",d=>{if(d.source!==window)return;const v=d.data?.type;v==="IB_LOUDNESS_STATUS_REQUEST"?ne(W):ve&&v==="IB_AUDIO_DELAY_STATUS_REQUEST"?z(Te):ve&&v==="IB_AUDIO_DELAY"&&typeof d.data.delay=="number"&&Number.isFinite(d.data.delay)?(Ae=Math.round(Math.max(0,Math.min(Hn,d.data.delay))),oe()):v==="IB_LOUDNESS_TEMPORARY_OFF"&&typeof d.data.off=="boolean"&&(ue=d.data.off,We(re))},{signal:c.signal}),window.addEventListener("pagehide",d=>{if(K=!0,ce(),Ce(),U&&clearInterval(U),U=void 0,d.persisted){b();return}X=!0,Je.disconnect(),ze=!1,xe=!1,c.abort();for(const v of w)v.source.disconnect();w.clear(),T?.close().catch(()=>{}),AudioContext.prototype.createMediaElementSource===ke&&(AudioContext.prototype.createMediaElementSource=I)}),window.addEventListener("pageshow",()=>{K=!1,b(),X||(We(re),ve&&oe())},{signal:c.signal}),{update:We,setAudioDelayEnabled:Ie}}const Pe="ib-ai-comment-toolbar",be="ib-ai-comment-banner",He="ib-ai-comment-status",tt="data-ib-ai-filtered",rt="data-ib-ai-expanded",Ue="data-ib-ai-hidden",Nr=280,Ir=180,Jt=160,Or=`${Jt}px 0px`,Dr='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/></svg>',zn='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/></svg>',Wn='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/></svg>',$r='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/></svg>',Br=`
  .${Pe} {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--ib-space-1, 4px);
    margin-inline-start: var(--ib-space-3, 12px);
    vertical-align: middle;
    font-size: var(--ib-font-size-caption, 12px);
    line-height: var(--ib-line-height-caption, 16px);
  }

  .${Pe}__btn {
    display: inline-flex;
    align-items: center;
    gap: var(--ib-space-1, 4px);
    min-height: 24px;
    padding: 0 var(--ib-space-2, 8px);
    border: 1px solid var(--ib-border-color, rgba(131, 131, 145, 0.24));
    border-radius: var(--ib-radius-full, 9999px);
    background: var(--ib-fill-1, rgba(131, 131, 145, 0.12));
    color: var(--ib-text-2, var(--text2, #61666d));
    font-size: var(--ib-font-size-caption, 12px);
    font-weight: var(--ib-font-weight-medium, 500);
    line-height: var(--ib-line-height-caption, 16px);
    cursor: pointer;
    white-space: nowrap;
    transition:
      background-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
      border-color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
      color var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease),
      opacity var(--ib-duration-fast, 150ms) var(--ib-ease-standard, ease);
  }

  .${Pe}__btn:hover:not(:disabled) {
    background: var(--ib-fill-2, rgba(131, 131, 145, 0.22));
    color: var(--ib-text-1, var(--text1, #18191c));
  }

  .${Pe}__btn:focus-visible {
    outline: var(--ib-space-0-5, 2px) solid var(--ib-theme-color, #00aeec);
    outline-offset: var(--ib-space-0-5, 2px);
  }

  .${Pe}__btn:disabled {
    opacity: 0.65;
    cursor: default;
  }

  .${Pe}__btn.is-active {
    color: var(--ib-theme-color, #00aeec);
    background: var(--ib-theme-color-10, rgba(0, 174, 236, 0.12));
    border-color: var(--ib-theme-color-30, rgba(0, 174, 236, 0.32));
  }

  .${Pe}__btn.is-warning {
    color: var(--ib-text-2, var(--text2, #61666d));
    background: var(--ib-fill-1, rgba(131, 131, 145, 0.12));
    border-color: var(--ib-border-color, rgba(131, 131, 145, 0.24));
  }

  .${Pe}__btn.is-error {
    color: var(--ib-error-color, #e5484d);
    background: var(--ib-error-color-10, rgba(229, 72, 77, 0.12));
    border-color: var(--ib-error-color-30, rgba(229, 72, 77, 0.32));
  }

  .${Pe}__pill {
    display: inline-flex;
    align-items: center;
    gap: var(--ib-space-1, 4px);
    min-height: 24px;
    padding: 0 var(--ib-space-2, 8px);
    border-radius: var(--ib-radius-full, 9999px);
    background: var(--ib-fill-1, rgba(131, 131, 145, 0.12));
    color: var(--ib-text-3, var(--text3, #9499a0));
    font-size: var(--ib-font-size-caption, 12px);
    font-weight: var(--ib-font-weight-regular, 400);
    line-height: var(--ib-line-height-caption, 16px);
    white-space: nowrap;
  }

  .${Pe}__spinner {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1.5px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: ib-ai-spin 0.75s linear infinite;
  }

  @keyframes ib-ai-spin {
    to {
      transform: rotate(360deg);
    }
  }
`,qr=`
  :host([${Ue}]) {
    display: none !important;
  }
`,jn=`
  :host([${Ue}]) {
    display: none !important;
  }

