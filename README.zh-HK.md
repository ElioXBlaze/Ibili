<div align="center">

# Ibili

**把手機、平板、桌面上的嗶哩嗶哩，重新做一遍。**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　**繁中(港)**　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**最新正式版見 `@version` 與 Releases** · 程式碼 GPL-3.0 · 虛擬形象 © ElioXBlaze，未經書面授權禁止轉載同二創 · 單一檔案使用者腳本

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## 我哋嘅虛擬形象 · 艾爾麗絲（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> 艾爾麗絲 · 月夜水面（亦係搜尋頁嘅預設壁紙）


佢唔係一張貼圖，係呢個項目一路想護住嘅嗰少少溫柔。

煙銀色嘅低馬尾垂喺肩背，髮根煙銀，落去漸融成熔金，尾梢轉緋；額前同鬢邊留住貼面嘅碎髮，短而貼髮嘅尖耳喺髮間露出。一對顏色唔同嘅人類圓瞳：左眼淺冰藍，右眼暖金，只有發動能力嗰一瞬右眼先收成豎瞳。白色短袖水手領上衣、淺藍百褶短裙、過膝襪同圓頭搭扣鞋，額前嗰枚淺藍髮夾細到差啲睇唔到，但一直喺度。

阿媽係龍，阿爸係精靈。母系嗰半落喺髮尾嘅熔金轉緋、右眼嗰一汪暖金同肩背一啲圓；父系精靈畀佢清冷嘅薄腰、短尖耳同煙銀髮根，兩樣都喺佢身上，冇邊樣壓過邊樣。佢喺我哋世界嘅學院日常入面，係翻到番外嗰一頁會輕輕抬眼嘅一格：走廊、窗邊嗰排、放學後仲未關嘅嗰盞燈。佢有人類嘅小缺點——怕生、別扭、愛躲、會崩潰；但人類最好嗰部分亦喺佢身上：溫柔、善良、純真嘅勇氣，同絕境裡仲願意再試一次嘅執拗。所以佢會喺你唔想被打擾嗰陣出現：專注模式嘅占位卡、搜尋框聚焦嗰一瞬，靜靜陪住你。完整檔案喺 [docs/iris.md](docs/iris.md)。

> © ElioXBlaze（晞 / Xi）· 角色設定、三視圖同全部插畫歸作者所有，未經書面授權不得轉載、改編或二次創作。詳見 [docs/copyright.md](docs/copyright.md)。
> 唯一權威設定、三視圖同授權條款：[Iris 艾爾麗絲](https://github.com/ElioXBlaze/Iris-Aierlisi)（專有授權 · 保留所有權利）。Ibili 入面嘅形象使用，依著作權人出具嘅**完整書面許可**：含二次創作、再分發、向第三方再授權同商業性使用，唔設品類同渠道限制。
## 一覽

| | | |
|---|---|---|
| **35 段**倍速，1/180× 到 32× | **11 種**介面語言 | **30 個**快捷鍵 |
| **不進系統全螢幕**，彈幕一條不少 | **1 個檔案**，無建置、無依賴 | **0** 數據回報 |
| **伽馬計劃** 待機開銷大幅下降 | **A 5 · D 759**，B/C 清零 | **996** 項回歸零新 FAIL |

設定不是另開懸浮窗，而是**直接長在站點自己的設定視窗裡**，仲有個搵到全部設定項嘅搜尋框。

---

## 主要功能

### ① 播放：全鍵盤、全倍速，但唔丟彈幕
自動起播先試有聲，被瀏覽器擋先靜音，第一次掂螢幕再把聲音還返。**35 段擴展倍速**、長按臨時 2×、鎖定、逐檔同記憶都齊。`F` 只轉發 B 站自己嘅「網頁全螢幕」掣，系統全螢幕一律攔低改道，唔係咁彈幕同長按手勢會全丟。背景播放同畫中畫按能力探測開啟。

### ② 觸控：似 App，唔似網頁
手勢全部喺網頁層做，唔會將影片交畀系統播放器：長按臨時 2×、按住鎖定、上滑逐檔 / 下滑解鎖、左半螢幕調亮度、右半螢幕調網頁音量，橫向滑動讓行畀 B 站原生快進。0–100% 玻璃膠囊豎條 HUD 跟主題變化，畫面中央唔再被遮。

### ③ 首頁你話事
卡片右下 **×** 一鍵「不感興趣」並向官方申報，即刻消失；左下 **＋** 寫入自己嘅封鎖名單，開咗專注模式先真正封鎖。`b` 一鍵三連、`g` 專注模式、`r` 刷新推薦並核對卡片真係變咗先報成功。

### ④ 全站換皮，設定都搵到
首頁、搜尋頁、分區、動態、空間、稍後再看、收藏夾一齊重排：頂欄同 Dock、卡片柵格、壁紙同毛玻璃、搜尋頁模式。主題色預設 `#22c55e`，亮色 / 深色可切。設定**全部併入站點原生設定視窗**，三級資訊架構，頂部「查找設定」搜尋框搜到全部設定項、點結果真跳過去。

### ⑤ 11 種語言，第一次打開就問你
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

首次啟動：問候輪播 → 揀語言 → 一次性打賞彈窗 → 關閉後唔再主動彈。設定入面隨時改，揀完自動刷新一次並返去設定視窗。

> 呢層只管 Ibili 介面文案。B 站主站語言、影片標題 / UP 名 / 評論屬內容同 B 站自己設定，腳本唔翻譯、唔竄改。

### ⑥ 無浮水印直鏈同截圖
喺播放頁列出目前影片嘅 MP4 無浮水印直鏈（只讀目前頁面有權播放嘅原始流），`c` 一鍵截圖（自動探測 canvas 污染，最長邊 1920）。

---

## 安裝

<!-- IB_INSTALL_CHOOSER -->

下面 8 個按鈕分做「源碼 / 下載 / 複製連結 / 擴充套件包」幾類：源碼按鈕開腳本原文，下載按鈕直接下載檔案，擴充包按鈕下載 `.crx` 或 `.zip`。

GitHub 唔支援一鍵複製；撳「複製連結」按鈕會開訂閱地址，可以喺地址列或者長撳 / 右鍵複製。

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"><img src="assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.4.0/Ibili.user.js"><img src="assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js" data-copy-url="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js" title="開訂閱連結後喺地址列或右鍵複製"><img src="assets/badges/btn-preview-copy.svg" alt="btn-preview-copy.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js" data-copy-url="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js" title="開訂閱連結後喺地址列或右鍵複製"><img src="assets/badges/btn-stable-copy.svg" alt="btn-stable-copy.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Ibili 有兩條安裝路線：**使用者腳本**（`.user.js`）涵蓋手機、平板、桌面；**擴充套件版**（CRX，Chromium MV3）只給桌面 Edge / Chrome。兩條路線互不依賴，揀一條就得。請始終開啟 **`www.bilibili.com`**（主站桌面版），`m.bilibili.com` 只用到部分功能。

| 按鈕 / 格式 | 適用環境 | 睇邊節教學 |
|---|---|---|
| `.user.js` 穩定版 | 手機 / 平板 / 桌面瀏覽器 + 使用者腳本管理器（Stay / Tampermonkey / Violentmonkey 等） | 使用者腳本教學：iOS / iPadOS、Android、桌面 |
| `.user.js` 先行版 | 同上；想率先試新功能、幫手測試 | 同上教學；測試安排睇文末測試通道塊 |
| `.crx` 側載包 | 桌面 Windows / macOS 嘅 Edge / Chrome，要開開發人員模式 | 擴充套件教學：桌面 Edge / Chrome |
| `.zip` 商店提交包 | 擴充功能商店提交同審核用，唔用嚟手動安裝 | 擴充套件教學：桌面（附件說明） |

### 教學：使用者腳本（按環境）

#### iOS / iPadOS：Stay + Safari
1. App Store 裝 **Stay**，喺「設定 → Safari → 延伸功能」啟用，准許喺 `www.bilibili.com` 執行；
2. Stay → 使用者腳本 → 右上角 `+` →「連結匯入」，貼上下面的地址；**確認腳本開關已開**；
3. Safari 網址列左邊「大小 / aA」→「請求桌面網站」，域名保持 `www.bilibili.com`；
4. 重整 B 站，第一次打開會先叫你揀語言。

#### Android：Edge + Stay（推薦）／ Via（輕量）
**方案 A · Microsoft Edge + Stay**：裝 Android 版 **Microsoft Edge** → `⋯` →「擴充功能」→ 入擴充功能商店搜尋並安裝 **Stay** 兼啟用；開 Stay → 使用者腳本 → `+` →「連結匯入」貼上地址；**確認腳本開關已開**，並喺 Edge 選單開「桌面網站 / 桌面模式」；重整 B 站。

**方案 B · Via 瀏覽器**：裝 **Via** → 設定 →「腳本」（部分版本叫「使用者腳本 / 擴充功能」）→ 新增 →「從連結匯入」貼上地址；啟用腳本並開「桌面模式 / 請求桌面網站」；重整 B 站。

> Via 提供嘅 `GM_*` 介面比 Stay 少。腳本會做能力探測：缺邊個介面就跳過對應能力，唔會白屏；下載管理、跨站請求等少數能力喺 Via 上可能用唔到，其餘功能照常。

#### 桌面瀏覽器
目前單一檔案腳本喺桌面 Chromium / Firefox 配使用者腳本管理器（Tampermonkey / Violentmonkey 等）都行到，用鍵盤鼠標時觸控手勢唔會觸發。桌面要用擴充套件版，睇下一節。

### 教學：擴充套件版（按環境）

#### 桌面 Edge / Chrome：CRX

<!-- IB_CRX_INSTALL -->
擴充套件版係獨立嘅 MV3 包，由 `dist` 分支嘅 `dist-v<V>` Release 攞 `Ibili-<V>.crx`；`Ibili-<V>-Extension-Store.zip` 係商店提交包，唔用嚟手動安裝。`<V>` 係 Release 頁顯示嘅四段版本號。

1. 開 `edge://extensions`（Edge）或 `chrome://extensions`（Chrome），撳着右上「開發人員模式 / Developer mode」；
2. 穩陣做法：將 `.crx` 改名 `.zip` 解壓去固定資料夾，撳「載入已解壓嘅擴充功能」，揀到有 `manifest.json` 嗰層。新版 Chrome（116 起）同對應版本 Edge 喺 Windows / macOS 已經禁止直接拖本地 `.crx`；拖放淨係舊版或個別平台用到，Edge 仲要先開「允許來自其他商店嘅擴充功能」；
3. 確認之後擴充功能卡片出現，重整 B 站。自簽 CRX 嘅 ID 同商店分配嘅 ID 唔同，只用於側載 / 自託管，唔會自動更新；升級要重新下載再載入；
4. Chrome 每次啟動可能彈「停用開發人員模式擴充功能」，撳「停用」會閂走擴充功能，要揀「保留」。Edge 對本地簽名 CRX 寬容啲，重啟後通常保持啟用。

#### 手機版 Edge / Chrome：唔支援

> **手機版 Edge 唔好用 CRX。** 安卓穩定版 Edge 由 v134（2025 年 3 月）起支援擴充功能，但只開放 Microsoft 精選嘅少量擴充功能，本擴充功能唔喺入面；只有 Edge Canary / Beta 有隱藏開發者選項（設定 → 關於 Microsoft Edge → 連撳版本號 → 開發者選項 →「Extension install by crx」）可以側載 CRX。呢條係實驗路徑：卡片可能出咗、介面卻冇變化，即係「假安裝」。已知原因包括手機端唔支援改瀏覽器 UI、自訂工具列同快捷鍵，背景 service worker 易被系統回收，擴充功能權限同網站存取受限；本包約 19 MB（24 張素材 + 11 語包隨包內嵌），比手機擴充功能常見體量大，但「包太大」只係推測，未逐項確認。Android 版 Chrome 唔支援擴充功能。**手機、平板請裝使用者腳本（Stay / Via），唔好將 CRX 當手機安裝方案。**

### 連結同訂閱

連結全部喺上面按鈕度，下面唔再重複列出。穩定版同先行版各自宣告 `@updateURL` / `@downloadURL`，訂閱邊條就只由邊條更新，唔會串版。

元資料：`@run-at document-start` 同腳本頭嘅 `@match` / `@connect` / `GM_*` 聲明，實際條目以腳本頭為準；管理器缺邊個 API 會自動降級，唔會白屏。

<!-- IB_TEST_CHANNEL -->
> **自動更新已開啟**：穩定版同先行版各自宣告 `@updateURL` / `@downloadURL`，訂閱邊條就只由邊條檢查更新，唔會串版。
> **想幫手測試？** 測試人員請用上面「先行版」三個按鈕安裝（穩定版地址只收正式版）。
> 版本規則見 [docs/versioning.md](docs/versioning.md)；目前正式版以腳本 `@version` 同 Releases 為準，唔喺說明文字寫死版本號。
> 發現問題請加 QQ 群 **1134860332** 回報，附截圖同自檢輸出；正式版仍然只由 main 穩定版地址發佈。

---
## 鍵位速查

出廠預設 **30 項**，全部可喺「設定 → 快捷鍵改鍵」改，並有「快捷鍵獨佔」開關；播放器內 22 項官方動作都收編入同一套鍵位系統。

| 键 | 作用 | 键 | 作用 |
|---|---|---|---|
| `Space` | 播放 / 暂停 | `←` / `→` | 快退 / 快进 |
| `↑` / `↓` | 音量升 / 降 | `m` | 静音 |
| `f` | 网页全屏 | `Shift+F` | 切换填充方式 |
| `[` / `]` | 倍速降 / 升一档 | `b` | 一键三连 |
| `s` | 官方搜索 | `Shift+S` | 浮层搜索 |
| `d` | 弹幕开关 | `c` | 截帧 |
| `g` | 專注模式 | `t` | 宽屏模式 |

---

## 功能全量

**播放**：自動起播（有聲優先 → 被拒靜音 → 首次手勢解除）、音量記憶、35 段倍速、倍速記憶、長按臨時 2×、背景播放同畫中畫、無浮水印 MP4 直鏈、`c` 截圖。
**觸控**：長按鎖定 / 上滑逐檔 / 下滑解鎖、左亮度右音量、豎條 HUD、橫向滑動讓行原生快進、閾值同時長可調。
**搜尋**：`s` 原生搜尋框、`Shift+S` 浮層（聯想詞、熱搜、分類、零導航）。
**內容治理**：一鍵三連、專注模式、15 個預設封鎖分區同 UP 主名單、分區入口面板、右下 × 官方不感興趣、左下 ＋ 本地名單。
**介面**：全站美化、壁紙同遮罩、亮色 / 深色、主題色、右側 Dock、搜尋頁模式、毛玻璃同透明度可調、11 語介面、首次引導。
**工程同資料**：工程自檢一鍵產生診斷日誌並自動複製、強制掛載 Dock、清快取恢復出廠、匯出 / 匯入全域設定（自動枚舉全部儲存鍵）、重揀語言 / 重看問候。

---

### 功能補遺

- **大會員權益**：B 幣券領取提醒 / 自動領取、大會員每日經驗自動領取、會員狀態同通知（只行官方介面，可逐項開關）。
- **播放器**：本地響度平衡、畫面旋轉 / 鏡像 / 音畫同步、跟住畫面變化嘅環境光。
- **瀏覽**：評論區增強、原版動態頁模組同過濾、收藏夾按規則整理同三連後自動同步。
- **相容性**：原版首頁前進後退、搜尋去個人化、廣告攔截、連結淨化。
- **資源層**：零第三方 CDN、資源直連 `main`、容器級快取（localStorage / IndexedDB）、啟動靜默 ETag 校驗、34 個內嵌 SVG 統一。
- **倍速同鍵位**：35 檔 1/180×–32× 同一真值源；`c` 擷圖、`;` 專注模式、`,` 刷新推薦，鍵位以設定頁同腳本預設表為準。

## 已知邊界

- **系統音量網頁無權**：蘋果裝置上音量由實體鍵同控制中心控制；右半螢幕嗰條豎條調嘅係網頁音量層。
- **真·鋪滿做唔到**：瀏覽器網址列、標籤列、底部手勢條係系統外殼，網頁收唔到。
- **主站優先**：`www.bilibili.com` 有完整功能，`m.bilibili.com` 只用到部分；桌面瀏覽器可執行，獨立版本規劃中。
- **自動畫中畫**：無使用者手勢就想自動切 PiP，Apple 要求影片行 `AVPlayerViewController`，網頁層冇對應開關——做唔到嘅部分如實講。
- **唔好同時開兩個美化腳本**：再裝其他首頁美化腳本會互搶 DOM，請只留一個。

### 常見問題

**裝咗冇反應？** 先確認「請求桌面網站」、域名係 `www.bilibili.com`、管理器入面腳本開關開咗。**想返去啱裝好嘅狀態？** 腳本選單 →「恢復出廠設定（清快取）」，會清走自訂設定，先匯出一份穩陣啲。**升級會唔會重彈語言 / 打賞？** 唔會。

---

## 回饋

QQ 搜尋 **1134860332** 即可加入，唔提供跳轉連結。報 bug 時貼張截圖 + 工程自檢輸出，定位快好多。

---

## 致謝

- [BewlyCat](https://github.com/keleus/BewlyCat) — 界面与交互设计参考项目。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式参考，MIT。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化设计思路参考。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## 免責聲明

個人自用嘅瀏覽體驗優化腳本，同嗶哩嗶哩官方無關。唔繞過付費內容、唔破解、唔收集或回報任何使用資料；網絡請求只用於載入頁面資源同呼叫 B 站自己嘅介面。使用風險自負，請遵守平台條款。

## 許可使用限制

[GPL-3.0](LICENSE)（2026-11-29 起由 MIT 更換）。**作者附加限制**：禁止商用；禁止二次散佈——請直接分享本倉庫或 Release 頁面連結，唔好重新打包、轉載去其他腳本站或鏡像。完整條款以 [LICENSE](LICENSE) 為準。

---

> 角色「艾爾麗絲（Iris）」嘅文字設定同插畫唔喺程式碼授權範圍內，未經書面授權不得轉載或二創 —— [docs/copyright.md](docs/copyright.md)。 —— [Iris 項目權屬同授權](https://github.com/ElioXBlaze/Iris-Aierlisi)

---

## 版本同更新記錄

**效能，真係輕咗** — 伽馬計劃五個週期跑完，764 個程式碼單元二分收斂成 **A 5 · D 759**，B/C 清零。切斷「DOM 變動 → 全量樣式注入 → 再觸發監聽」嘅自激鏈，純穩態 30 秒視窗改善 **+0.4836**（方差通過），`--ib-vh` 寫入 **−77%**；版面巡檢 1100→2500ms 降頻；60 / 120 / 240 張卡片嘅真捲動 longtask **三檔全 PASS**；刪樣式節點嘅自癒由約 0.52 秒返到 **147 / 152ms**，轉頁唔再閃一下無樣式。功能零回歸：15 組歷史回歸 15/15、**996 PASS**。

**專注模式** — 統一叫法「專注模式」，11 語全同步。右側 Dock 多一粒同原生按鈕同源嘅圓形按鈕（夾喺深色模式同設定之間），顯隱、順序、hover、tooltip、編輯模式綠框同跳轉全部通用；一開即刻屏蔽，單向判定唔會閃返；占位卡用中性提示「已收起 · 保持專注」，提示詞同插畫都可以喺設定度自訂。按黑名單分區 + UP 主屏蔽，出廠 15 個可勾選分區。

**艾爾麗絲（Iris）** — 我哋嘅虛擬形象：龍（母）同精靈（父）嘅混血，煙銀低馬尾嘅髮尾熔金轉緋，左淺冰藍、右暖金嘅異色圓瞳。兩張透明切圖收進 `assets/characters/iris/`，縮圖網格度任揀；英文寫 Iris，其餘十語按中文發音音譯、首次介紹標（Iris）。設定、三視圖同授權以獨立倉庫 [Iris 艾爾麗絲](https://github.com/ElioXBlaze/Iris-Aierlisi) 為唯一權威。

**設定同介面** — 設定重分三級：一級 6 組、二級 30 項每項只掛一個功能塊、三級卡片帶統一線性圖示；「介面語言」獨立成二級，唔再同會員設定逼埋一齊；搜尋改成按 Enter 或撳放大鏡先檢索，唔再逐字打斷。經典版 UI、頂欄切換器同第三方「關於與許可」殘留成頁刪除；Ibili 自己嘅關於頁（logo、工程選單、打賞圖、項目主頁、B 站空間、群號）完整保留。編輯模式入面每粒按鈕都可以框選並跳去對應設定頁。

**IP 屬地** — 影片播放頁、UP 主預覽卡、個人空間三處顯示官方下發嘅省 / 國家字串；只讀頁面已有資訊，拎唔到就靜默跳過，絕不編造城市或原始 IP，零新增請求。

**雙通道訂閱** — 版本號 `X.Y.Z.N`：末位 0 係 `X.Y.Z` 嘅正式版，末位非 0 係**下一個正式版** `X.Y.(Z+1).0` 嘅第 N 個測試版，數字跟發佈順序嚴格升序（詳見 [版本規則](docs/versioning.md)）。正式版同時發到 main 同 preview、各自獨立訂閱；測試版只發到 preview。兩個地址各自聲明 `@updateURL` / `@downloadURL`，訂閱邊條就只由邊條更新，互不串版。測試人員行 preview 連結，加 QQ 群 **1134860332** 回報。

仲有呢啲一直都在：**35 段倍速**（1/180×–32×，原生選單 / 快捷鍵 / 長按 / 打包區同一真值源）、背景子母畫面、零導航搜尋、一鍵三連、無水印 MP4 直鏈同 `j` 擷圖、全站美化同深色模式、App 級觸控手勢、30 個快捷鍵、11 語介面、**0 數據回報**，設定只存本機。

> 完整發佈記錄見 [Releases](https://github.com/ElioXBlaze/Ibili/releases)；版本規則見 [docs/versioning.md](docs/versioning.md)。

> 歷史版本要點（4.1.10）。目前正式版以腳本 `@version` 同 Releases 為準；完整記錄見 Releases；版本規則見 docs/versioning.md。
