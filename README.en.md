<div align="center">

# Ibili

**Bilibili on every device, redesigned from scratch.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　**English**　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Latest stable: see `@version` / Releases** · code GPL-3.0 · mascot © ElioXBlaze, no reposting or derivative works without written permission · single-file userscript

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## Our mascot · Iris

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Iris · Moonlit water (also the search page's default wallpaper)


She is not a sticker. She is the small, stubborn gentleness this project was built to protect.

A smoky-silver low ponytail falls over her shoulder, ashen at the roots, melting from gold into crimson at the tips; short strands frame her cheeks, and small pointed ears sit close to her hair. Her human eyes are mismatched round ones — left ice-blue, right warm gold — and only for an instant, when her ability stirs, does the right pupil narrow to a slit. A white short-sleeved sailor top, a light-blue pleated skirt, over-knee socks, buckled shoes, and that pale-blue hairpin, almost too small to see, always there.

Her mother is a dragon, her father an elf. The dragon half lives in the gold-to-crimson tips, the warm gold of her right eye, the slight roundness of her shoulders; the elf half gives her a slender waist, short pointed ears and ashen roots — neither has won. On our side of the world she belongs to a school-day spin-off: a corridor, the row by the window, the lamp still on after class, one panel where she glances up and looks back down at her book. She carries every small human flaw — shy, awkward, quick to hide, quick to break — and every best part too: gentleness, kindness, a naive courage, the stubbornness to try once more. That is why she appears when you want to be left alone: the focus-mode placeholder, the moment the search bar lights up. Full profile: [docs/iris.md](docs/iris.md).

> © ElioXBlaze (晞 / Xi). The character's written setting, model sheets and all artwork belong to the author; no reposting, adaptation or derivative works without written permission. See [docs/copyright.md](docs/copyright.md).
> The single authoritative source for her setting, model sheets and licensing: [Iris](https://github.com/ElioXBlaze/Iris-Aierlisi) (proprietary · all rights reserved). Ibili holds the author's **full written permission** covering use, adaptation, derivative works, redistribution, sublicensing and commercial use, with no limit on asset count, category or channel.
## At a glance

| | | |
|---|---|---|
| **35** speed steps, 1/180×–32× | **11** interface languages | **30** shortcuts |
| **No system fullscreen**, danmaku intact | **In-page search**: suggestions / trends / categories | **0** data collection |
| **Dark mode** and theming | **VIP benefits** auto-claim | **Two channels** update independently |

Settings are not a floating panel — they **live inside the site's own settings window**, with a search box that finds every setting. Videos you dislike disappear in one tap. Videos you want are always within reach. IP region and comment enhancements are switchable per scene.

---

## Main features

### ① Playback: full keyboard, full speed range, danmaku intact

Autoplay tries with sound first, falls back to muted only when the browser refuses, and quietly restores audio on your first gesture. Volume is remembered. **35 extended speed steps** (full range on keyboard, touch hold capped at 6×), with hold, lock, step-through and memory.

`f` forwards to **Bilibili's own web-fullscreen button only**. System fullscreen / AVKit paths are intercepted and redirected, because that layer drops danmaku, the control bar and every long-press gesture. `Shift+F` cycles the fill mode (complete frame by default; switchable in settings).

Background playback and PiP follow capability detection: enabled when supported, exited automatically when you return, media metadata wired into the system Control Center. What cannot be done is reported honestly, never faked.

### ② Touch: feels like an app, not a page

All gestures live in the web layer — the video is never handed to the native player: long-press for temporary 2×, hold to lock, slide up/down while holding to step or unlock, left half for visual brightness, right half for page volume, horizontal swipes yield to Bilibili's native seek. The 0–100% glass HUD inherits the theme, blur and opacity of the redesign layer. Since 4.0 the center-screen gesture HUD is gone — only the two side bars remain, so nothing covers the picture.

### ③ You control the feed

Bottom-right **×** = one-tap "Not interested": it runs the built-in "Not interested" entry, reports the official dislike, and the card disappears on the spot.
Bottom-left **＋** = your local blocklist, resolved by uploader name (never stores "unknown uploader"), and **only actually hides cards when Focus mode is on**. Two buttons, one visual language, two separate jobs.

Plus `y` one-tap triple (auto-substitutes like/favorite when coins run out), `l` Focus mode, and `,` refresh that **verifies the cards actually changed** before reporting success. The factory baseline ships 15 checkable blocked zones.

### ④ A full redesign — settings you can search

Home, search, zones, dynamics, spaces, Watch Later and favorites are all re-laid-out: top bar and Dock, card grid, wallpaper and glass, Search Page Mode (large logo + large search bar). Theme color defaults to `#22c55e`; light and dark modes included.

Ibili's settings are **merged into the site's native settings window**, organized as a three-level information architecture: 7 top-level categories (General / Playback / Pages / Appearance / Interaction / Content / About), second levels mounted on the native sidebar, and a centered "Find settings" search box on top — **it searches every setting, results really navigate there, breadcrumbs stay in sync**. After a category switch or a Vue rebuild the index rescans automatically; no reload needed.

Dark mode is more than a site-wide switch: scheduled light hours, video-page-only dark, dark base color and gradient theme background, plus separate wallpapers for light and dark. The theme color ring drives the whole control palette, 34 inline line icons take the theme tint, and frosted glass with blur strength, liquid segment indicator, Dock icon animation / auto-hide and typography options are all individual toggles.

### ⑤ Eleven languages, asked on first launch

简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

First run: hello carousel → language picker → a one-time support dialog → never prompted again. Change it any time in settings; the page reloads once and brings the settings window back. Settings text, first-run flow and the engineering menu all share one dictionary.

> Interface language covers more than Ibili's own text: the script also localizes 151 Bilibili site-UI strings and 118 toast phrases across four DOM layers (main document, #ib shadow root, other open shadow roots, same-origin iframes). Only UGC — video titles / uploader names / comments — is excluded and never translated or altered. Language preference cookies and `<html lang>` are still written. The large site-UI dictionary for ko / th / vi / id remains an English copy for now; settings pages and menus are unaffected.

### ⑥ Clean direct links and frame capture

On any playback page, Ibili lists the **watermark-free MP4 direct links** of the current video (read-only, only streams the page is allowed to play; the userscript manager's download capability takes over first), and `j` captures a frame (with a canvas-taint probe — if the canvas is untouchable, it says so instead of failing silently; max side 1920).

---

### ⑦ VIP benefits

**B-coin coupon reminders**, **automatic B-coin coupon claims**, **daily VIP experience auto-claim**, membership status and notices, all on one "VIP benefits" page. Only Bilibili's own official endpoints are used; enable what you want and turn off the rest individually.

### ⑧ Search, page tweaks and data

`s` opens the native search box, `Shift+S` opens a floating panel with suggestions / trends / categories. Local loudness balancing, rotation / mirror / A-V sync, ambient light around the player; comment enhancements, classic feed filtering, favorites organized by rules and synced after a triple-action; IP region only reads what the page already shows; plus de-personalized search, ad blocking, link cleanup, native home navigation compatibility, and export / import / reset of settings. Every item has its own switch — nothing is bundled or on by default.
## Install

<!-- IB_INSTALL_CHOOSER -->

Ibili has two install paths because the two packages install differently: the **userscript is a single `.user.js` file** loaded through a userscript manager (Tampermonkey / Stay / Via), so it works on phones, tablets and desktops; the **extension is an MV3 package** (`.crx` / `.zip`) loaded as a browser extension in desktop Edge / Chrome. They do not depend on each other — pick one. Features are trimmed to what each platform supports. Always open **`www.bilibili.com`** (the desktop site); `m.bilibili.com` only exposes part of the features.

| Button / format | Environment | Tutorial |
|---|---|---|
| `.user.js` stable | Phone / tablet / desktop browser + a userscript manager (Stay / Tampermonkey / Violentmonkey) | Userscript tutorials: iOS / iPadOS, Android, desktop |
| `.user.js` preview | Same devices; for trying new builds early and helping with testing | Same userscript tutorials; see the test-channel block at the end |
| `.crx` sideload | Desktop Windows / macOS Edge / Chrome with Developer mode on | Extension tutorial: desktop Edge / Chrome |
| `.zip` store package | Store submission and review only, not for manual installs | Extension tutorial: desktop (asset notes) |

### Userscript (single `.user.js` file)

#### Buttons and subscription URLs

> **Developers and anyone helping with testing: choose PREVIEW.** The stable channel carries released builds only; test builds ship on preview only. The two channels update independently and never cross-update.

Three kinds of control: `SOURCE` opens the script text (some browser extensions can install a script straight from source); `DOWNLOAD` fetches the `.user.js` file for your manager's "Import from file"; the two text boxes below are subscription URLs — click the copy button in the top-right corner of a box, paste into "Import from URL", and your manager checks `@updateURL` for updates afterwards. Each row is preview on the left, stable on the right: preview = released + test builds, stable = released builds only.

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"><img src="assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.4.0/Ibili.user.js"><img src="assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
</p>

Stable subscription URL (recommended)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

Preview subscription URL (released + test builds)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```

**Pick by goal** (which button installs which build)

1. **Released build, manager supports URL import** → copy the "Stable subscription URL" box → "Import from URL" in your manager; updates are automatic from then on.
2. **Released build, want the file** → click `STABLE · DOWNLOAD` → `Ibili.user.js` → "Import from file".
3. **A browser extension can install from source** → click `STABLE · SOURCE` and hand the opened source to it.
4. **Try new builds or help test** → copy the "Preview subscription URL" box, or click `PREVIEW · DOWNLOAD`; test builds live only on this channel.
5. **Just reading the code** → the two `SOURCE` buttons are the preview and stable source.

#### iOS / iPadOS: Stay + Safari

> First use "Pick by goal" above to get a subscription URL or file, then follow these steps.

1. Install **Stay** from the App Store, enable it under Settings → Safari → Extensions, and allow it on `www.bilibili.com`;
2. Stay → Userscripts → `+` → **Import from URL**, paste the subscription URL from "Buttons and subscription URLs" (or save the file to the Files app and use *Import from file*, or paste the source directly). **Make sure the script switch is on**;
3. Safari address bar → "Size / aA" → **Request Desktop Website**, keep `www.bilibili.com`;
4. Reload Bilibili. The first run asks you to pick a language.

#### Android: Edge + Stay (recommended) / Via (lightweight)

> First use "Pick by goal" above to get a subscription URL or file, then follow these steps.

**Option A · Microsoft Edge + Stay**

1. Install **Microsoft Edge** for Android, open `⋯` → **Extensions** → open the extension store, search for and install **Stay**, then enable it;
2. Open Stay → Userscripts → `+` → **Import from URL**, paste the subscription URL from "Buttons and subscription URLs";
3. **Make sure the script switch is on** and turn on "Desktop site / Desktop mode" in Edge's menu;
4. Reload Bilibili. The first run asks you to pick a language.

**Option B · Via Browser**

1. Install **Via Browser**;
2. Settings → **Scripts** (some builds call it *Userscripts / Extensions*) → Add → **Import from URL**, paste the subscription URL from "Buttons and subscription URLs";
3. Enable the script and turn on "Desktop mode / Request desktop site";
4. Reload Bilibili.

> Via exposes fewer `GM_*` APIs than Stay. The script probes capabilities and skips whatever is missing instead of white-screening; a few features such as download management and cross-origin requests may be unavailable on Via, while everything else keeps working.

#### Desktop browsers

> First use "Pick by goal" above; on desktop you can also use the extension in the next section.

The same single file also runs on desktop Chromium / Firefox with a userscript manager (Tampermonkey / Violentmonkey and friends).  Touch gestures do not fire with a mouse. For a packaged desktop build, see the next section.

### Extension (MV3 package)

#### Buttons

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Both buttons are direct Release asset links: `CRX · DOWNLOAD` is the sideload package, `ZIP · DOWNLOAD` is the store submission package (**not for manual installs**). Manual desktop install uses the CRX only: download it, enable Developer mode, rename `.crx` to `.zip`, extract to a fixed folder, then "Load unpacked" and select the folder containing `manifest.json`. A self-signed CRX does not auto-update; download and reload it for each new version.

#### Desktop Edge / Chrome: CRX

<!-- IB_CRX_INSTALL -->
The extension is a separate MV3 package. Download `Ibili-<V>.crx` from the `dist-v<V>` release on the `dist` branch; `Ibili-<V>-Extension-Store.zip` is the store submission package, not for manual installs. `<V>` is the four-part version number shown on the release page.

1. Open `edge://extensions` (Edge) or `chrome://extensions` (Chrome) and switch on **Developer mode**;
2. The reliable route: rename the `.crx` to `.zip`, extract it to a fixed folder, then choose **Load unpacked** and select the folder containing `manifest.json`. Recent Chrome (116+) and matching Edge versions on Windows / macOS block dragging a local `.crx` into the extensions page; dragging only works on older builds or some platforms, and Edge also needs "Allow extensions from other stores";
3. Confirm the prompt and reload Bilibili. A self-signed CRX has a different ID from a store-assigned one: it is for sideloading / self-hosting only, does not auto-update, and a new version means downloading and reloading it;
4. Chrome may show "Disable developer mode extensions" on each start — clicking Disable switches the extension off, so choose to keep it. Edge is more tolerant of locally signed CRX files and usually keeps them enabled after a restart.

#### Mobile Edge / Chrome: not supported

> **Do not use CRX on mobile Edge.** Stable Edge for Android has supported extensions since v134 (March 2025), but only a small Microsoft-curated set; Ibili is not in it. Only Edge Canary / Beta expose the hidden developer options (Settings → About Microsoft Edge → tap the build number repeatedly → Developer options → "Extension install by crx") that allow sideloading. This path is experimental: the card may appear while nothing changes on the page — a "fake install". Known causes include no support for changing the browser UI, custom toolbars or shortcuts, background service workers being killed by Android's memory management, and restricted permissions or site access. This package is about 19 MB (24 images plus 11 language packs bundled in), larger than typical mobile extensions, but size is only a guess and has not been confirmed item by item. Chrome for Android does not support extensions. **On phones and tablets, install the userscript (Stay / Via); CRX is not a mobile install path.**

### Links and subscriptions

Subscription URLs now sit next to the userscript buttons; this section only states the channel rule: stable and preview builds each declare their own `@updateURL` / `@downloadURL`, so your manager checks only the URL you subscribed to. Links are not repeated elsewhere.

Metadata: `@run-at document-start` plus the `@match` / `@connect` / `GM_*` declarations in the script header (see the header for the current list). Missing manager APIs degrade gracefully instead of white-screening.

<!-- IB_TEST_CHANNEL -->
> **Auto-update is on**: stable and preview builds each declare their own `@updateURL` / `@downloadURL`, so your manager checks only the URL you subscribed to — the two channels never cross-update.
> **Want to help test?** Testers use the two PREVIEW buttons or the preview subscription URL in "Buttons and subscription URLs" above (the stable URL receives released builds only).
> See [Versioning](docs/versioning.md) for the version rule; the current build is whatever `@version` declares, not a number hard-coded here.
> Report issues in QQ group **1134860332** with a screenshot + self-check output. Stable builds ship only on the main URL.


---
## Shortcut reference

**30** factory defaults, all rebindable in Settings → Key bindings, plus a "Shortcut exclusivity" switch (window capture + `stopImmediatePropagation`, so other scripts cannot claim the same key). The 22 official player actions are folded into the same key system — remapping, conflict overview and one-tap avoidance share a single source of truth.

| Key | Action | Key | Action |
|---|---|---|---|
| `Space` | Play / pause | `←` / `→` | Seek back / forward |
| `↑` / `↓` | Volume up / down | `m` | Mute |
| `-` / `=` | Speed down / up one step | `,` | Refresh feed |
| `f` | Web fullscreen | `Shift+F` | Picture fill toggle |
| `Shift+R` | Fill reset | `t` | Wide mode |
| `【` / `】` | Previous / next part | `Shift+!` / `Shift+@` | Speed preset 1 / 2 |
| `d` | Danmaku toggle | `u` | Danmaku input / preset |
| `s` | Native search | `Shift+S` | Zero-nav search overlay |
| `y` | One-tap triple (confirm / fallback) | `r` | Triple long-press |
| `q` | Like | `w` | Coin |
| `e` | Favorite | `g` | Follow |
| `j` | Frame capture | `x` | Mini / PiP window |
| `l` | Focus mode | | |

The `Shift+S` overlay carries suggestions, hot searches and category navigation with zero navigation; `s` hands the cursor to Bilibili's own search box. Triple-tap fullscreen, keyboard volume bar and smooth brightness each have a one-tap switch under "Gestures / Playback & volume", and the smooth mode can revert to the legacy feel at any time.

---

## Full feature list

**Playback** — autoplay (sound first → muted on refusal → unmute on first gesture), remembered volume, 35 speed steps, remembered rate, temporary 2× on long-press and cancel, optional pitch preservation, background playback and PiP (capability-detected, auto-exit on return, MediaSession metadata, prewarm), watermark-free MP4 direct links (read-only, GM_download first), `j` frame capture (canvas taint probe, max side 1920).

**Touch** — hold-to-lock / slide-up stepping / slide-down unlock, left brightness (0–100%) and right volume, glass HUD, horizontal swipe yielding to native seek, rate lock, 160ms coalescing, 340ms hold threshold, 280ms / 10s / 44px touch parameters, all adjustable; the bottom-right 140px is reserved for tablet window-resize corner gestures.

**Search** — `s` native search box toggle (falls back to the overlay when no native box exists), `Shift+S` overlay (suggestions, hot searches, categories, zero navigation), a search guard that does not hijack official submissions; the overlay inherits the same design variables.

**Feed control** — one-tap triple, Focus mode, 15 default blocked zones and an uploader-mid blocklist, a zone entry panel (19 top-level zones with sub-zone mapping), verified refresh, bottom-right × official dislike + silent report, bottom-left ＋ local list.

**IP location** — the `__BP_IP__` module bridges the host's official IP-location info and its display toggle (since 4.1.5), with a dedicated `ip` settings card under Feed control and 11-language texts.

**Interface** — full redesign, wallpaper and mask (Rocky Mountains by default, 60% mask), light / dark modes, theme color `#22c55e`, right Dock, Search Page Mode (large logo + large search bar), adjustable glass and opacity, secondary navigation forced visible + unified "Level › Sub-level" breadcrumbs, eleven UI languages, first-run flow and support dialog (donation codes embedded in the script, no external image host).Dark mode adds scheduled light hours, video-page-only dark, a dark base color and separate light/dark wallpapers; the theme ring drives control colors, with glass blur, liquid segment indicator and Dock animation as separate toggles.

**Engineering & data** — Script-menu commands registered synchronously at document-start (root-fixes the "no registered menu items" popup): one-tap self-checks generate a unified diagnostic log and **copy it to the clipboard** (all / touch / autoplay / refresh / volume / background PiP / login state / languages / danmaku / theme / search), Force-mount Dock, Factory reset, Export / Import all settings (export **auto-enumerates every storage key** via `GM_listValues` since 4.0.6 — one JSON, auto-copied and downloaded), re-pick language / replay the welcome flow.

**On-device self-checks** (userscript manager / browser console, all read-only)

```js
__BP_UI_API__.deviceCheck()        // version, language, buttons, request bridge, Dock, wallpaper
__BP_UI_API__.xhrBridge()          // which channel requests actually took
__BP_UI_API__.logoZone()           // zone entry state
__BP_UI_API__.wallpaperViewport()  // wallpaper pinning state
__BP_I18N_AUDIT__()                // walks the whole page, lists uncovered visible text
```

---

### Also in settings (feature addendum)

- **VIP benefits**: B-coin coupon reminder / auto-claim, daily VIP XP auto-claim, membership status and notifications (official endpoints only, each toggleable).
- **Player**: local loudness balancing, picture rotation / mirroring / audio sync, ambient light that follows the picture.
- **Browsing**: comment enhancements, original moments-page modules and filtering, favorite-folder organizer with auto-sync after a triple action.
- **Compatibility**: original homepage history navigation, depersonalized search, ad blocking, link cleanup.
- **Assets**: zero third-party CDN, resources served directly from `main`, container-level cache (localStorage / IndexedDB), one silent ETag check at startup, 34 inline SVG icons unified.
- **Speed & keys**: 35 steps from 1/180× to 32× from one source of truth; `j` captures a frame, `l` toggles Focus Mode, `,` refreshes recommendations. Shortcuts follow the settings page and the script default table.

## How it is built

The repository ships **one finished `Ibili.user.js`**: interface, playback enhancements, unified settings and lifecycle management all live in the same file, with no extra dependency or build step. There is one settings store, one menu and one lifecycle — no parallel listener stacks.

> There is **no `src/` and no build script** in the repo. The shipped file runs as-is; edit it directly and run the regression suite.

The hard parts came from differences across browsers and userscript managers:

- **Shadow DOM** — the interface mounts inside a ShadowRoot, which plain `document.querySelector` cannot reach. Injection, styles and click targeting walk shadowRoots individually; events use `composedPath()` to beat retargeting.
- **Request bridge** — the manager's `GM_xmlhttpRequest` loses login cookies cross-site to `api.bilibili.com`, so Watch Later / favorites falsely reported "not logged in". Now the `window.fetch` layer is the single choke point: reserved headers stripped, same-site rewrites for writes, missing csrf filled with `bili_jct` — every script's requests pass through it.
- **Settings search** — the settings index is built at runtime from real IA paths; hidden native rows never enter it; clicking a result really navigates and syncs the breadcrumb. The index rescans after Vue rebuilds, one search box = one visible result area.
- **Wallpaper viewport** — browser layout and visual viewports differ while toolbars animate. The wallpaper layer is pinned with `100dvh`, `transform:none` and `background-position:center bottom`, rescanned via `visualViewport`.
- **Route healing** — `?page=` routes plus browser bfcache could blank the page (or drop the whole script) on Back; `popstate` / `pageshow` now heal it, with a single reload only when the interface is genuinely not mounted.
- **Factory baseline** — one JSON (schema 39) is the single source of truth for first load, factory reset and "restore defaults". On upgrade, seeding steps aside so custom keys, theme and language are never overwritten.

**Verification**: Chromium-simulation regression suites plus on-device self-check entries all green; iOS / iPadOS iterate with feedback and screenshots from users, Android (Edge + Stay, Via) has been verified by the author, and desktop browsers are being adapted. **No claim of full developer-side on-device coverage.**

---

## Known limits

- **System volume is off-limits to web pages** on Apple devices — hardware keys and Control Center own it. The right-half bar adjusts the page volume layer.
- **True edge-to-edge is impossible** — browser address bar, tab bar and home indicator are system chrome. A portrait video cannot be both complete and edge-to-edge.
- **Main site first** — `www.bilibili.com` gets full functionality, `m.bilibili.com` gets partial functionality; on desktop use the userscript or the extension edition (see Install).
- **Automatic PiP** — Apple requires `AVPlayerViewController` for gesture-less PiP; the web layer has no such switch. Unsupported cases are reported honestly, never faked.
- **Language boundary** — site-UI strings and toast phrases are covered by the 11-language dictionaries; UGC such as video titles / uploader names / comments is not decided by the script, and URL language segments are never rewritten. The large site-UI dictionary for ko / th / vi / id remains an English copy.
- **Do not run two redesign scripts** — similar scripts will fight over the same DOM. Keep one.
- **The "Open in the Bilibili App" banner at the top of every shot** is a mobile browser Smart App Banner, drawn by the system from the page meta. The script cannot hide it.

### FAQ

**Nothing happens after install?** Check Request Desktop Website, `www.bilibili.com`, and the script switch in your manager; then run `__BP_UI_API__.deviceCheck()` and look at `fetchPatched` and `shadowRoots`.

**Dock vanished?** Your manager's script menu → Force-mount Dock. If it is still gone, check whether the URL carries a language segment like `/ja/` (old versions did that; current ones do not).

**Back to a fresh install?** Your manager's script menu → Factory reset wipes GM / localStorage / sessionStorage / language cookies / URL language segments and replays the first-run flow. **It erases custom settings** — export all settings first.

**Will upgrading re-show the language / support dialogs?** No. `langDone` / `donateDone` persist; only clearing script data or a factory reset replays them.

---

## Feedback

Search QQ for **1134860332** to join (feedback). No invite link is provided. A screenshot plus `__BP_UI_API__.deviceCheck()` output makes bug reports much faster.

---

## Credits

- [BewlyCat](https://github.com/keleus/BewlyCat) — reference for interface and interaction design.
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — reference for redesign language and interaction patterns, MIT.
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — reference for componentized design.
- Everyone who left B-station script notes on Greasy Fork.

---

## Disclaimer

A personal, self-use browsing-experience script, unrelated to Bilibili officially. It does not bypass paid content, does not crack anything, and collects or uploads no usage data; network requests only load page resources and call Bilibili's own endpoints. Use at your own risk and follow the platform terms.

## License & usage restrictions

[GPL-3.0](LICENSE) (switched from MIT on 2026-11-29).

**Usage restrictions (author's additional terms)**:

- **No commercial use** — do not sell the script, bundle it into paid services, or use it for any commercial purpose;
- **No redistribution** — share this repository or the Release page link directly; do not repackage, repost, or mirror it on other script sites.

> Note: GPL-3.0 itself permits free use and redistribution; the two restrictions above are the author's usage policy, running alongside the license. For the full license terms, see the [LICENSE](LICENSE) file.

Third-party license headers are kept with their respective code inside the script; the project license is [LICENSE](LICENSE).

---

> The character "Iris" — her written setting and artwork — is outside the code license; no reposting or derivative works without written permission. [docs/copyright.md](docs/copyright.md) —— [Iris project: ownership & licensing](https://github.com/ElioXBlaze/Iris-Aierlisi)

---

## Changelog

Full history: [Releases](https://github.com/ElioXBlaze/Ibili/releases). 3.x covered settings integration, languages, touch and on-device structural fixes; 4.0 unified everything into a single file. Highlights:

- **4.1.5** — **IP location**: the `__BP_IP__` module bridges the host's official IP-location info and its display toggle, with a dedicated `ip` settings card under Content governance and 11-language texts; playback-rate protection against fighting the player's native rate (`__IBILI_NATIVE_RATE__` 1.5-second truth window, native wins); danmaku toggle self-heals (previous-state record + retry on failure).
- **4.2.10.0** — **Stable · settings recovery & update-notice fix**: no longer overwrites user settings with defaults when the script manager storage is empty after an update or channel switch; snapshots legacy localStorage keys to `ib.recovery.*` and adds a "Restore last settings" maintenance action. The bottom-left version reminder no longer depends on the settings module being ready.
- **4.2.9.0** — **Stable · naming cleanup & asset relocation**: unified naming across the project (`assets/locales/`, `assets/scenes/{full,thumbs}/`, `assets/characters/{iris,figures}/`, `docs/`); all static assets and 11 language packs moved to the `main` stable branch, with `preview` keeping only the main script; asset root switched to `@main` with an immutable tag and GitHub contents as fallbacks; legacy asset URLs remapped transparently so settings never reset. Both channels ship from the same source, differing only in subscription URL.
- **4.2.7.0** — **Triple-tap playback parity / stable**: Triple-tap fullscreen no longer changes playback: the first tap records the original paused state, and after the fullscreen toggle one extra play/pause is applied only when needed — an even number of flips in total, so playback returns to exactly how it was. Three checks cover Bilibili’s delayed double-tap detection.
- **4.2.2.0** — **High-res moonlit art / stable**: both wallpaper assets replaced with the rights holder's new uploads at the original `.jpg` paths (2496×1664 / 1248×832). Because the CDN refuses to purge an existing tag, a fresh `v4.2.2.0-assets` tag is used so the wallpaper shown inside the script updates too. No base64 in the script; no feature changes.
- **4.2.1.0** — **Moonlit wallpaper / stable**: Iris's moonlit-water artwork joins the built-in wallpaper list for home & search and becomes the **search page default**; the project README shows it up front. Artwork is served from `assets/scenes/` via the repo cache — no base64 embedded in the script. No feature changes.
- **4.2.0.0** — **New artwork / stable**: both transparent cut-outs (crossed arms, surprised) redrawn to the new design, filenames unchanged; mascot copy synced across all 11 READMEs and the character profile; fixed the leftover `Study Mode` → `Focus Mode` English menu label; asset root pinned to the `v4.2.0.0-assets` tag to bypass stale CDN cache. No feature changes.
- **4.1.10.0** — **Gamma complete / stable**: 764 units reduced to A 5 · D 759, B/C cleared; far lower idle cost (self-feeding loop cut, sweep slowed, `--ib-vh` writes −77%), no unstyled flash on page switches, real-scroll long tasks passing at all three card counts; Focus mode in 11 languages with its Dock button, card-scan ceiling removed, three-level settings rebuilt, IP location in three places. main and preview ship together, zero feature regressions (15 suites, 996 PASS).
- **4.1.9.0** — **Iris named and protected**: assets folder renamed `assets/iris/`; ten languages transliterate from Chinese, marking (Iris) on first mention; a grand introduction in every README plus a [character profile](docs/iris.md) and [copyright notice](docs/copyright.md). The standalone [Iris repository](https://github.com/ElioXBlaze/Iris-Aierlisi) holds her setting, model sheets and licensing under a proprietary all-rights-reserved license — the code's GPL-3.0 does not extend to her. Redundant docs cleaned up.
- **4.1.8.0** — **Focus mode and two channels**: one name across all languages, rebuilt with a native Dock button, instant hiding, one-way no-flash-back decisions and customizable wording/artwork; four-segment `X.Y.Z.N` versions and separate main / preview releases landed, with tester onboarding and the QQ group in all 11 READMEs; a batch of real-device fixes for fullscreen, speed sync, misplaced card buttons and IP location.
- **4.1.7** — **Performance & cross-environment compatibility**: the Delta plan lands Δ1 / Δ7 / Δ8'' (32 lines), removing two self-feeding DOM loops and restoring full-box order self-healing. Settings-window steady CPU −73%, home −31%, playback page −38%, 60s cumulative CPU −69%, interaction −34%, background churn to zero, no leak or instance build-up. Six environments 6/6, 11 languages, 315-field legacy save, six-layer official API sentinel and zero new contract regressions all pass; QQ entry now a plain group number.
- **4.1.6** — **Every-device positioning and Android install guides**: script and project descriptions now cover phones, tablets and desktop browsers; Edge + Stay and Via install guides added, with a dedicated desktop edition planned. Also: unified brand icons, assets moved to the standalone `v4.1.6-assets` tag, neutral legacy-settings migration and missing `@connect` declarations.
- **4.1.5** — **IP region**: bridges the host's official IP-location info and its display switch, adds a standalone `ip` card under Content, syncs copy across 11 languages; guards playback-rate against the native player (1.5s truth window, native wins); self-heals the danmaku toggle state.
- **4.1.4** — **keyboard system convergence**: 22 official player actions folded into Ibili commands sharing one source of truth with native keys; conflict overview + one-tap avoidance, key guard (BP_KEY414) prevents double-firing; the two search-page switches merged into their feature card; factory defaults taken from a user-confirmed export snapshot.
- **4.1.3** — settings pages homed: the danmaku page keeps only danmaku items, 10 danmaku presets merged into card 0; triple-tap fullscreen / keyboard volume bar / smooth brightness moved to "Gestures" and "Playback & volume".
- **4.1.2** — danmaku presets / triple-tap fullscreen / keyboard volume bar / auto-pause added; smooth brightness: same-frame merged writes + removal of the 0.01 quantization ladder, with a switch to revert.
- **4.1.1** — portrait adaptation: portrait orientation renders "video width = screen width" with letterboxing top/bottom, no longer judged by landscape ratio alone.
- **4.1.0** — **purely Ibili**: version and naming globally synced to the single `__IBILI_VER__` source of truth, diagnostics detail restored; branding, identity, console prefixes and `current_contributors` all consolidated to Ibili (by Xi/ElioXBlaze); third-party credits, manifests and license texts at the tail of the script were removed by author decision — the script belongs to Ibili alone.
- **4.0.7** — unified version source of truth: every version readout now derives from a single `__IBILI_VER__` (one line per release; display, bookkeeping and backups sync automatically); the version-reminder dialog drops its Release-style layout and centers all elements; the help bar is removed — backup/restore lives only on the About page.
- **4.0.6** — official release (three batches of verifiable fixes folded in): Stay menu registration root-fixed, export auto-enumerates all storage keys, autoplay gesture finalized, About-page donation images restored.
- **4.0.5** — settings-page UI stacking root-fixed: nine legacy injection functions short-circuit when V5 is active; bewlycat leftover settings entries and the duplicate bottom-right icon removed; one search box in the settings window with results on real IA paths; 14 secondary pages forced visible, breadcrumbs unified to "Level › Sub-level"; center gesture HUD removed, only left-brightness / right-volume bars remain; the "Engineering" settings page deleted, entries live only in the Stay userscript menu.
- **4.0.0** — **single-file consolidation**: interface and settings unified into one file; settings rebuilt as a three-level IA (7 top categories / second level on the native sidebar / centered "Find settings" box); UI languages expanded from 9 to 11 (Korean, Thai, Vietnamese, Indonesian added).
- **3.1.0** — viewport convergence: one `--ibili-vh` source of truth, root-fixes recurring bottom white/black strips, ghost text and residue; adds `viewportState()`.
- **3.0.22** — bottom-right × becomes a real one-tap "Not interested"; uploader names read from redesign cards.
- **3.0.20** — five legacy panel render functions deleted; settings fully merged into the native window.
- **3.0.13** — factory baseline lands: one state for first load / factory reset / restore defaults.

## Version & release notes

**Performance, genuinely lighter** — Five Gamma cycles, 764 code units reduced to **A 5 · D 759** with B/C cleared. The self-feeding loop "DOM change → full style injection → observer fires again" is cut: steady-state 30s window improves **+0.4836** (variance passed), `--ib-vh` writes **−77%**; the layout sweep dropped from 1100ms to 2500ms; real-scroll long tasks at 60 / 120 / 240 cards **pass at all three sizes**; style-node self-heal came back from ~0.52s to **147 / 152ms**, so switching pages no longer flashes unstyled. No feature regressions: 15 historical suites 15/15, **996 PASS**.

**Focus mode** — One name across all 11 languages. The right Dock gains a native-cloned circular button (between Dark mode and Settings) with visibility, order, hover, tooltip, edit-mode frame and jump-to-settings all inherited. Cards hide immediately on enable, with one-way decisions that never flash back; the placeholder uses a neutral "Cleared away · stay focused", and both the wording and the illustration are customizable in settings. Zones + uploaders are blocked by a 15-zone factory list.

**Iris** — Our mascot: a dragon-mother / elf-father daughter with a low ponytail melting gold into crimson and mismatched round eyes, left ice-blue and right warm gold. Two transparent cut-outs live in `assets/characters/iris/`; English writes Iris, every other language transliterates from Chinese and marks (Iris) on first mention. The [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) repository is the sole authority for setting, sheets and licensing.

**Settings & UI** — Settings rebuilt into three levels: 6 top-level groups, 30 second-level entries each owning one block, third-level cards with one consistent line-icon set. "Interface language" is its own entry instead of sharing the membership page; setting search now runs on Enter or the magnifier, not on every keystroke. The classic layout, the top-bar switcher and a leftover third-party "About & License" page are gone for good; Ibili's own About (logo, engineering menu, support QR, project home, Bilibili space, group number) stays intact. In edit mode every button is frameable and jumps to its own settings page.

**IP location** — Video page, uploader hover card and user space show the province / country string Bilibili itself publishes; read-only from data already on the page, silently skipped when absent, never inventing a city or raw IP, zero extra requests.

**Two channels** — Versions are `X.Y.Z.N`: a final digit of 0 is the stable release of `X.Y.Z`; a non-zero final digit is beta N of the **next** stable release `X.Y.(Z+1).0`, so version numbers ascend in release order (see [Versioning](docs/versioning.md)). Stable builds ship to both `main` and `preview`; test builds ship to `preview` only. Each URL declares its own `@updateURL` / `@downloadURL`, so whichever you subscribe to is the only one you update from. Testers use the preview link and report in QQ group **1134860332**.

Still there, all of it: **35 speed steps** (1/180×–32×, one source of truth across the native menu, shortcuts, long-press and packaged controls), background PiP, zero-navigation search, one-tap triple, watermark-free MP4 links and `j` frame capture, full-site redesign with dark mode, app-grade touch gestures, 30 shortcuts, 11 UI languages, **0 telemetry**, settings stored on-device only.

> Historical release highlights (4.1.10). Current stable build: see the script `@version` and Releases. Full record: Releases. Version rules: docs/versioning.md.
