<div align="center">

# Ibili

**Bilibili on every device, redesigned from scratch.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　**English**　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)　·　by **Xi/ElioXBlaze**　·　QQ group **1134860332**

**Current version 4.1.10.0** · code GPL-3.0 · mascot © ElioXBlaze, no reposting or derivative works without written permission · single-file userscript

</div>

## Our mascot · Iris

She is not a sticker. She is the small, stubborn gentleness this project was built to protect.

Silver-white hair past her knees, two thin braids at her temples, elven ears peeking through, and a pale-blue hairpin so tiny you almost miss it — it is always there. A white sailor collar, a light-blue pleated skirt, round ice-blue eyes, and a gaze that rests on the tip of your shoes instead of your face.

She is the child of a dragon mother and an elven father — the one between two kinds. The blood on her mother's side wants to rush toward a crowd; the blood on her father's side tucks its fingers back into a sleeve. Both live in her, and neither has won. The dragon shows nowhere: no horns, no tail, no scales, no wings, no change to her hair or eyes; the pointed ears, silver-white hair and pale ice-blue eyes are her father's, and both model sheets are untouched. In a human world she is filed under "demi-human", and that row is treated as a curse — an ill omen, a bringer of sickness, someone to walk around rather than toward. It was not her own kind who pushed her out; it was the whole human world that moved her one step to the side. Crowds frighten her, most likely because she grew up under exactly that kind of look. Praise makes her turn away with "I—I didn't!", and a very small thank-you follows a moment later.

She has all the small human flaws: shy, awkward, quick to hide, quick to fall apart, fingers slipping into her sleeves when she is looked at. And she has the best of human qualities too — gentleness, kindness, refusing to take her goodwill back even while she is frightened; a very young courage, the willingness to try once more when everything is against her, and a quiet, unshowy hope. No prophecy, no grand design to become someone: she simply carries those human things with her, every one of them.

That is why she is there when you want to be left alone: on the Focus mode placeholder, and for a moment above the search bar. Her full profile is in [艾尔丽丝.md](艾尔丽丝.md).

> © ElioXBlaze (晞 / Xi). The character's written setting, model sheets and all artwork belong to the author; no reposting, adaptation or derivative works without written permission. See [版权声明.md](版权声明.md).
> The single authoritative source for her setting, model sheets and licensing: [Iris](https://github.com/ElioXBlaze/Iris-Aierlisi) (proprietary · all rights reserved). Ibili's use of her likeness rests on the author's written in-house permission and is limited to rendering inside this project's UI.


Desktop Bilibili on the web has every feature and a real keyboard. The mobile app has gestures that feel right and an interface that looks right. **Ibili joins the two** — it keeps the whole web feature set, then gives it a modern interface and app-grade touch gestures.

Version 4.0 moved everything into a single file: the interface, playback enhancements and unified settings now ship together. One file, one install, and a language picker the first time you open it.

---

## Decide in 30 seconds

| | | |
|---|---|---|
| **41** speed steps, 0.0312×–32× | **11** UI languages | **30** shortcuts |
| **No system fullscreen**, danmaku intact | **1 file**, no build, no deps | **0** telemetry |
| **Gamma**: far lower idle cost | **A 5 · D 759**, no B/C left | **996** regression checks, zero new fails |

Settings are not a floating panel — they **live inside the site's own settings window**, with a search box that finds every setting. Videos you dislike disappear in one tap. Videos you want are always within reach.

---

## What 4.1.10 brings

**Performance, genuinely lighter** — Five Gamma cycles, 764 code units reduced to **A 5 · D 759** with B/C cleared. The self-feeding loop "DOM change → full style injection → observer fires again" is cut: steady-state 30s window improves **+0.4836** (variance passed), `--ib-vh` writes **−77%**; the layout sweep dropped from 1100ms to 2500ms; real-scroll long tasks at 60 / 120 / 240 cards **pass at all three sizes**; style-node self-heal came back from ~0.52s to **147 / 152ms**, so switching pages no longer flashes unstyled. No feature regressions: 15 historical suites 15/15, **996 PASS**.

**Focus mode** — One name across all 11 languages. The right Dock gains a native-cloned circular button (between Dark mode and Settings) with visibility, order, hover, tooltip, edit-mode frame and jump-to-settings all inherited. Cards hide immediately on enable, with one-way decisions that never flash back; the placeholder uses a neutral "Cleared away · stay focused", and both the wording and the illustration are customizable in settings. Zones + uploaders are blocked by a 15-zone factory list.

**Iris** — Our mascot: a dragon–elf hybrid, filed as "demi-human" and treated as a curse in a human world. Original model sheets and transparent artwork live in `assets/iris/`, pickable from a thumbnail grid; English says Iris, the other ten languages transliterate from Chinese and mark (Iris) on first mention. Her setting, model sheets and licensing have a single authority: the standalone [Iris repository](https://github.com/ElioXBlaze/Iris-Aierlisi) (proprietary · all rights reserved) — no reposting, adaptation or derivative works without written permission. Full profile in [艾尔丽丝.md](艾尔丽丝.md).

**Settings & UI** — Settings rebuilt into three levels: 6 top-level groups, 30 second-level entries each owning one block, third-level cards with one consistent line-icon set. "Interface language" is its own entry instead of sharing the membership page; setting search now runs on Enter or the magnifier, not on every keystroke. The classic layout, the top-bar switcher and a leftover third-party "About & License" page are gone for good; Ibili's own About (logo, engineering menu, support QR, project home, Bilibili space, group number) stays intact. In edit mode every button is frameable and jumps to its own settings page.

**IP location** — Video page, uploader hover card and user space show the province / country string Bilibili itself publishes; read-only from data already on the page, silently skipped when absent, never inventing a city or raw IP, zero extra requests.

**Two channels** — Versions are `X.Y.Z.N`: a fourth digit of 0 means stable, N>0 is beta N of X.Y.Z. main ships stable only, preview ships stable + test builds; each URL declares its own `@updateURL` / `@downloadURL`, so whichever you subscribe to is the only one you update from. Testers use the preview link and report in QQ group **1134860332**.

Still there, all of it: **41 speed steps** (0.0312×–32×, one source of truth across the native menu, shortcuts, long-press and packaged controls), background PiP, zero-navigation search, one-tap triple, watermark-free MP4 links and `j` frame capture, full-site redesign with dark mode, app-grade touch gestures, 30 shortcuts, 11 UI languages, **0 telemetry**, settings stored on-device only.

---

## The good stuff, first

### ① Playback: full keyboard, full speed range, danmaku intact

Autoplay tries with sound first, falls back to muted only when the browser refuses, and quietly restores audio on your first gesture. Volume is remembered. **41 extended speed steps** (full range on keyboard, touch hold capped at 6×), with hold, lock, step-through and memory.

`F` forwards to **Bilibili's own web-fullscreen button only**. System fullscreen / AVKit paths are intercepted and redirected, because that layer drops danmaku, the control bar and every long-press gesture. `Shift+F` adjusts picture fill: crop black bars in landscape, keep the whole frame (and faces) in portrait.

Background playback and PiP follow capability detection: enabled when supported, exited automatically when you return, media metadata wired into the system Control Center. What cannot be done is reported honestly, never faked.

### ② Touch: feels like an app, not a page

All gestures live in the web layer — the video is never handed to the native player: long-press for temporary 2×, hold to lock, slide up/down while holding to step or unlock, left half for visual brightness, right half for page volume, horizontal swipes yield to Bilibili's native seek. The 0–100% glass HUD inherits the theme, blur and opacity of the redesign layer. Since 4.0 the center-screen gesture HUD is gone — only the two side bars remain, so nothing covers the picture.

### ③ You control the feed

Bottom-right **×** = one-tap "Not interested": it runs the built-in "Not interested" entry, reports the official dislike, and the card disappears on the spot.
Bottom-left **＋** = your local blocklist, resolved by uploader name (never stores "unknown uploader"), and **only actually hides cards when Focus mode is on**. Two buttons, one visual language, two separate jobs.

Plus `b` one-tap triple (auto-substitutes like/favorite when coins run out), `g` Focus mode, and `r` refresh that **verifies the cards actually changed** before reporting success. The factory baseline ships 15 checkable blocked zones.

### ④ A full redesign — settings you can search

Home, search, zones, dynamics, spaces, Watch Later and favorites are all re-laid-out: top bar and Dock, card grid, wallpaper and glass, Search Page Mode (large logo + large search bar + 22-娘). Theme color defaults to `#22c55e`; light and dark modes included.

Ibili's settings are **merged into the site's native settings window**, organized as a three-level information architecture: 7 top-level categories (General / Playback / Pages / Appearance / Interaction / Content / About), second levels mounted on the native sidebar, and a centered "Find settings" search box on top — **it searches every setting, results really navigate there, breadcrumbs stay in sync**. After a category switch or a Vue rebuild the index rescans automatically; no reload needed.

### ⑤ Eleven languages, asked on first launch

简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

First run: hello carousel → language picker → a one-time support dialog → never prompted again. Change it any time in settings; the page reloads once and brings the settings window back. Settings text, first-run flow and the engineering menu all share one dictionary.

> Interface language applies to Ibili's own text only. Bilibili's own UI language and video titles / uploader names / comments are content owned by Bilibili — the script does not translate or alter them. It only writes language preference cookies and `<html lang>`.

### ⑥ Clean direct links and frame capture

On any playback page, Ibili lists the **watermark-free MP4 direct links** of the current video (read-only, only streams the page is allowed to play; the userscript manager's download capability takes over first), and `j` captures a frame (with a canvas-taint probe — if the canvas is untouchable, it says so instead of failing silently; max side 1920).

---

## Install

Ibili ships as **one userscript file**. Phones, tablets and desktop browsers can all run it — the only difference is which browser and which userscript manager you use. Always open **`www.bilibili.com`** (the desktop site); `m.bilibili.com` only gets partial functionality.

### iOS / iPadOS: Stay + Safari

1. Install **Stay** from the App Store, enable it under Settings → Safari → Extensions, and allow it on `www.bilibili.com`;
2. Stay → Userscripts → `+` → **Import from URL**, paste the address below (or save the file to the Files app and use *Import from file*, or paste the source directly). **Make sure the script switch is on**;
3. Safari address bar → "Size / aA" → **Request Desktop Website**, keep `www.bilibili.com`;
4. Reload Bilibili. The first run asks you to pick a language.

### Android: Edge + Stay (recommended) / Via (lightweight)

**Option A · Microsoft Edge + Stay**

1. Install **Microsoft Edge** for Android, open `⋯` → **Extensions** → open the extension store, search for and install **Stay**, then enable it;
2. Open Stay → Userscripts → `+` → **Import from URL**, paste the address below;
3. **Make sure the script switch is on** and turn on "Desktop site / Desktop mode" in Edge's menu;
4. Reload Bilibili. The first run asks you to pick a language.

**Option B · Via Browser**

1. Install **Via Browser**;
2. Settings → **Scripts** (some builds call it *Userscripts / Extensions*) → Add → **Import from URL**, paste the address below;
3. Enable the script and turn on "Desktop mode / Request desktop site";
4. Reload Bilibili.

> Via exposes fewer `GM_*` APIs than Stay. The script probes capabilities and skips whatever is missing instead of white-screening; a few features such as download management and cross-origin requests may be unavailable on Via, while everything else keeps working.

### Desktop browsers

The same single file also runs on desktop Chromium / Firefox with a userscript manager (Tampermonkey / Violentmonkey and friends). Touch-gesture features simply do not fire with a mouse. **A dedicated desktop edition for keyboard, mouse and wide layouts is planned** — it will be split out and published separately rather than folded into this file.

### Import URL

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

**Stable (recommended)**: the URL above carries released builds only, promoted after preview is verified.
**Preview**: released + test builds, for early adopters ↓
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```

You can also download the `Ibili.user.js` asset from the matching version on [Releases](https://github.com/ElioXBlaze/Ibili/releases) and install it via the *Import from file* path above.

Metadata: `@run-at document-start`, 11 `@match` patterns (search / messages / space / member / music subdomains included), 11 `@connect` entries (including `cdn.jsdelivr.net` and `picsum.photos`), 11 `GM_*` grants. Missing manager APIs degrade gracefully instead of white-screening.

<!-- IB_TEST_CHANNEL -->
> **Auto-update is on**: stable and preview builds each declare their own `@updateURL` / `@downloadURL`, so your manager checks only the URL you subscribed to — the two channels never cross-update.
> **Want to help test?** Testers install from the preview link below (the stable URL receives released builds only):
> `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
> Current stable build **4.1.10.0**. Version rule: `X.Y.Z.0` = stable, `X.Y.Z.N` = beta N.
> Report issues in QQ group **1134860332** with a screenshot + self-check output. Stable builds ship only on the main URL.
> This build: our mascot is officially named Iris and transliterated from Chinese in every other language; a [character profile](艾尔丽丝.md) and [copyright notice](版权声明.md) are added, and redundant docs are gone. Stable 4.1.10.0. Gamma project complete: lower idle cost, focus-mode i18n and card-scan fixes, no feature changes.


---

## Shortcut reference

**30** factory defaults, all editable in Settings → Shortcut remapping, plus a "Shortcut exclusivity" switch (window capture + `stopImmediatePropagation`, so other scripts on the page cannot fire on the same key); the 22 official player actions are folded into the same key system — remapping, conflict overview and one-tap avoidance share a single source of truth.

| Key | Action | Key | Action |
|---|---|---|---|
| `Space` | Play / pause | `←` / `→` | Seek back / forward |
| `↑` / `↓` | Volume up / down | `m` | Mute |
| `-` / `=` | Previous / next part | `,` | Refresh feed |
| `f` | Web fullscreen | `Shift+F` | Picture fill toggle |
| `Shift+R` | Fill reset | `t` | Wide mode |
| `[` / `]` | Speed down / up one step | `Shift+!` / `Shift+@` | Speed preset 1 / 2 |
| `d` | Danmaku toggle | `i` | Danmaku input / preset |
| `s` | Native search | `Shift+S` | Zero-nav search overlay |
| `b` | One-tap triple (confirm / fallback) | `r` | One-tap triple (official action) |
| `q` | Like | `w` | Coin |
| `e` | Favorite | `g` | Follow |
| `c` | Frame capture | `p` | Mini / PiP window |
| `;` | Focus mode | | |

The `Shift+S` overlay carries suggestions, hot searches and category navigation with zero navigation; `s` hands the cursor to Bilibili's own search box. Triple-tap fullscreen, keyboard volume bar and smooth brightness each have a one-tap switch under "Gestures / Playback & volume", and the smooth mode can revert to the legacy feel at any time.

---

## Full feature list

**Playback** — autoplay (sound first → muted on refusal → unmute on first gesture), remembered volume, 41 speed steps, remembered rate, temporary 2× on long-press and cancel, optional pitch preservation, background playback and PiP (capability-detected, auto-exit on return, MediaSession metadata, prewarm), watermark-free MP4 direct links (read-only, GM_download first), `j` frame capture (canvas taint probe, max side 1920).

**Touch** — hold-to-lock / slide-up stepping / slide-down unlock, left brightness (0–100%) and right volume, glass HUD, horizontal swipe yielding to native seek, rate lock, 160ms coalescing, 340ms hold threshold, 280ms / 10s / 44px touch parameters, all adjustable; the bottom-right 140px is reserved for tablet window-resize corner gestures.

**Search** — `s` native search box toggle (falls back to the overlay when no native box exists), `Shift+S` overlay (suggestions, hot searches, categories, zero navigation), a search guard that does not hijack official submissions; the overlay inherits the same design variables.

**Feed control** — one-tap triple, Focus mode, 15 default blocked zones and an uploader-mid blocklist, a zone entry panel (19 top-level zones with sub-zone mapping), verified refresh, bottom-right × official dislike + silent report, bottom-left ＋ local list.

**IP location** — the `__BP_IP__` module bridges the host's official IP-location info and its display toggle (since 4.1.5), with a dedicated `ip` settings card under Feed control and 11-language texts.

**Interface** — full redesign, wallpaper and mask (Rocky Mountains by default, 60% mask), light / dark modes, theme color `#22c55e`, right Dock, Search Page Mode (large logo + large search bar + 22-娘), adjustable glass and opacity, secondary navigation forced visible + unified "Level › Sub-level" breadcrumbs, eleven UI languages, first-run flow and support dialog (donation codes embedded in the script, no external image host).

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
- **Main site first** — `www.bilibili.com` gets full functionality, `m.bilibili.com` gets partial functionality; desktop browsers can run the script and a dedicated edition is planned.
- **Automatic PiP** — Apple requires `AVPlayerViewController` for gesture-less PiP; the web layer has no such switch. Unsupported cases are reported honestly, never faked.
- **Language boundary** — Bilibili's own UI language and video titles / uploader names / comments are not decided by the script; it writes preferences only and never rewrites URL language segments.
- **Do not run two redesign scripts** — similar scripts will fight over the same DOM. Keep one.
- **The "Open in the Bilibili App" banner at the top of every shot** is a mobile browser Smart App Banner, drawn by the system from the page meta. The script cannot hide it.

### FAQ

**Nothing happens after install?** Check Request Desktop Website, `www.bilibili.com`, and the script switch in your manager; then run `__BP_UI_API__.deviceCheck()` and look at `fetchPatched` and `shadowRoots`.

**Dock vanished?** Your manager's script menu → Force-mount Dock. If it is still gone, check whether the URL carries a language segment like `/ja/` (old versions did that; current ones do not).

**Back to a fresh install?** Your manager's script menu → Factory reset wipes GM / localStorage / sessionStorage / language cookies / URL language segments and replays the first-run flow. **It erases custom settings** — export all settings first.

**Will upgrading re-show the language / support dialogs?** No. `langDone` / `donateDone` persist; only clearing script data or a factory reset replays them.

---

## Changelog

Full history: [Releases](https://github.com/ElioXBlaze/Ibili/releases). 3.x covered settings integration, languages, touch and on-device structural fixes; 4.0 unified everything into a single file. Highlights:

- **4.1.5** — **IP location**: the `__BP_IP__` module bridges the host's official IP-location info and its display toggle, with a dedicated `ip` settings card under Content governance and 11-language texts; playback-rate protection against fighting the player's native rate (`__IBILI_NATIVE_RATE__` 1.5-second truth window, native wins); danmaku toggle self-heals (previous-state record + retry on failure).
- **4.1.10.0** — **Gamma complete / stable**: 764 units reduced to A 5 · D 759, B/C cleared; far lower idle cost (self-feeding loop cut, sweep slowed, `--ib-vh` writes −77%), no unstyled flash on page switches, real-scroll long tasks passing at all three card counts; Focus mode in 11 languages with its Dock button, card-scan ceiling removed, three-level settings rebuilt, IP location in three places. main and preview ship together, zero feature regressions (15 suites, 996 PASS).
- **4.1.9.0** — **Iris named and protected**: assets folder renamed `assets/iris/`; ten languages transliterate from Chinese, marking (Iris) on first mention; a grand introduction in every README plus a [character profile](艾尔丽丝.md) and [copyright notice](版权声明.md). The standalone [Iris repository](https://github.com/ElioXBlaze/Iris-Aierlisi) holds her setting, model sheets and licensing under a proprietary all-rights-reserved license — the code's GPL-3.0 does not extend to her. Redundant docs cleaned up.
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

> The character "Iris" — her written setting and artwork — is outside the code license; no reposting or derivative works without written permission. [版权声明.md](版权声明.md) —— [Iris project: ownership & licensing](https://github.com/ElioXBlaze/Iris-Aierlisi)
