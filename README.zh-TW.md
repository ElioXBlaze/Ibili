<div align="center">

# Ibili

**把手機、平板、桌面上的嗶哩嗶哩，重新做一遍。**

[简体中文](README.md)　·　**繁中(台)**　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**最新正式版見 `@version` 與 Releases** · 程式碼 GPL-3.0 · 虛擬形象 © ElioXBlaze，未經書面授權禁止轉載與二創 · 單一檔案使用者腳本

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## 我們的虛擬形象 · 艾爾麗絲（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> 艾爾麗絲 · 月夜水面（也是搜尋頁的預設桌布）


她不是一張貼圖，是這個專案一直想護住的那點溫柔。

煙銀色的低馬尾垂在肩背，髮根煙銀，往下漸融成熔金，尾梢轉緋；額前與鬢邊留著貼臉的碎髮，短而貼髮的尖耳從髮間露出。一雙顏色不同的人類圓瞳：左眼淺冰藍，右眼暖金，只在發動能力那一瞬右眼才收成豎瞳。白色短袖水手領上衣、淺藍百褶短裙、過膝襪與圓頭搭扣鞋，額前那枚淺藍髮夾小得幾乎看不見，卻一直在。

母親是龍，父親是精靈。母系那半落在髮尾的熔金轉緋、右眼那一汪暖金和肩背一點圓；父系精靈給她清冷的薄腰、短尖耳與煙銀髮根，兩樣都長在她身上，誰也沒壓過誰。她在我們世界的學院日常裡，是翻到番外那一頁會輕輕抬眼的一格：走廊、靠窗那一排、放學後還沒關的那盞燈。她有一堆人類的小缺點——怕生、別扭、愛躲、會崩潰；可人類最好的那部分也在她身上：溫柔、善良、純真的勇氣，和絕境裡還願意再試一次的執拗。所以她會在你不想被打擾的時候出現：專注模式的占位卡、搜尋框聚焦的那一瞬，安安靜靜地陪著。完整檔案在 [docs/iris.md](docs/iris.md)。

> © ElioXBlaze（晞 / Xi）· 角色設定、三視圖與全部插畫歸作者所有，未經書面授權不得轉載、改編或二次創作。詳見 [docs/copyright.md](docs/copyright.md)。
> 唯一權威設定、三視圖與授權條款：[Iris 艾爾麗絲](https://github.com/ElioXBlaze/Iris-Aierlisi)（專有授權 · 保留所有權利）。Ibili 內的形象使用，依著作權人出具的**完整書面許可**：含二次創作、再分發、向第三方再授權及商業性使用，不設品類與渠道限制。
## 一覽

| | | |
|---|---|---|
| **35 段**倍速，1/180× 到 32× | **11 種**介面語言 | **30 個**快捷鍵 |
| **不進系統全螢幕**，彈幕一個不少 | **1 個檔案**，無建置、無依賴 | **0** 數據回報 |
| **伽馬計畫** 穩態開銷大幅下降 | **A 5 · D 759**，B/C 清零 | **996** 項回歸零新 FAIL |

設定不是另開懸浮窗，而是**直接長在站點自己的設定視窗裡**，還附一個能搜全部設定項的搜尋框。

---

## 主要功能

### ① 播放：全鍵盤、全倍速，但不丟彈幕
自動起播先試著有聲，被瀏覽器擋下才靜音，第一次碰螢幕再把聲音還回來。**35 段擴展倍速**、長按臨時 2×、鎖定、逐檔與記憶都在。`F` 只轉發 B 站自己的「網頁全螢幕」按鈕，系統全螢幕一律攔下改道，否則彈幕與長按手勢會全丟。背景播放與畫中畫按能力探測開啟。

### ② 觸控：像 App，不像網頁
手勢全在網頁層實現，不把影片交給系統播放器：長按臨時 2×、按住鎖定、上滑逐檔 / 下滑解鎖、左半螢幕調亮度、右半螢幕調網頁音量，橫向滑動讓行給 B 站原生快進。0–100% 玻璃膠囊豎條 HUD 跟著主題變化，畫面中央不再被遮擋。

### ③ 首頁你說了算
卡片右下 **×** 一鍵「不感興趣」並向官方申報，當場消失；左下 **＋** 寫進自己的屏蔽名單，開啟專注模式後才真正屏蔽。`b` 一鍵三連、`g` 專注模式、`r` 刷新推薦並核對卡片真的變了才報成功。

### ④ 整站換皮，設定也能搜
首頁、搜尋頁、分區、動態、空間、稍後再看、收藏夾一起重排：頂欄與 Dock、卡片柵格、壁紙與毛玻璃、搜尋頁模式。主題色預設 `#22c55e`，亮色 / 深色可切。設定**全部併入站點原生設定視窗**，三級資訊架構，頂部「查找設定」搜尋框能搜全部設定項、點結果真跳過去。

### ⑤ 11 種語言，第一次打開就問你
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

首次啟動：問候輪播 → 選語言 → 一次性打賞彈窗 → 關閉後不再主動彈。設定裡隨時改，選完自動刷新一次並回到設定視窗。

> 這層只管 Ibili 的介面文案。B 站主站語言、影片標題 / UP 名 / 評論屬於內容與 B 站自己的設定，腳本不翻譯、不竄改。

### ⑥ 無浮水印直鏈與截幀
在播放頁列出目前影片的 MP4 無浮水印直鏈（只讀目前頁面有權播放的原始流），`c` 一鍵截幀（自動探測 canvas 污染，最長邊 1920）。

---

## 安裝

<!-- IB_INSTALL_CHOOSER -->

下面 8 個按鈕分為「原始碼 / 下載 / 複製連結 / 擴充套件包」幾類：原始碼按鈕開啟腳本原文，下載按鈕直接下載檔案，擴充包按鈕下載 `.crx` 或 `.zip`。

GitHub 不支援一鍵複製；點「複製連結」按鈕會開啟訂閱位址，可從網址列或長按 / 右鍵複製。

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"><img src="assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.4.0/Ibili.user.js"><img src="assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js" data-copy-url="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js" title="開啟訂閱連結後從網址列或右鍵複製"><img src="assets/badges/btn-preview-copy.svg" alt="btn-preview-copy.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js" data-copy-url="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js" title="開啟訂閱連結後從網址列或右鍵複製"><img src="assets/badges/btn-stable-copy.svg" alt="btn-stable-copy.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Ibili 有兩條安裝路線：**使用者腳本**（`.user.js`）涵蓋手機、平板、桌面；**擴充套件版**（CRX，Chromium MV3）只給桌面 Edge / Chrome。兩條路線互不依賴，選一條即可。請一律開啟 **`www.bilibili.com`**（主站桌面版），`m.bilibili.com` 只用到部分功能。

| 按鈕 / 格式 | 適用環境 | 看哪節教學 |
|---|---|---|
| `.user.js` 穩定版 | 手機 / 平板 / 桌面瀏覽器 + 使用者腳本管理器（Stay / Tampermonkey / Violentmonkey 等） | 使用者腳本教學：iOS / iPadOS、Android、桌面 |
| `.user.js` 先行版 | 同上；想先試新功能、幫忙測試 | 同上教學；測試說明見文末測試通道塊 |
| `.crx` 側載包 | 桌面 Windows / macOS 的 Edge / Chrome，需開啟開發人員模式 | 擴充套件教學：桌面 Edge / Chrome |
| `.zip` 商店提交包 | 擴充功能商店提交與審核用，不用於手動安裝 | 擴充套件教學：桌面（附件說明） |

### 教學：使用者腳本（按環境）

#### iOS / iPadOS：Stay + Safari
1. App Store 安裝 **Stay**，在「設定 → Safari → 延伸功能」啟用，允許在 `www.bilibili.com` 上執行；
2. Stay → 使用者腳本 → 右上角 `+` →「連結匯入」，貼上下方位址；**確認腳本開關已開啟**；
3. Safari 網址列左側「大小 / aA」→「請求桌面網站」，網域保持 `www.bilibili.com`；
4. 重新整理 B 站，第一次打開會先讓你選語言。

#### Android：Edge + Stay（推薦）／ Via（輕量）
**方案 A · Microsoft Edge + Stay**：安裝 Android 版 **Microsoft Edge** → `⋯` →「擴充功能」→ 進擴充功能商店搜尋並安裝 **Stay** 並啟用；打開 Stay → 使用者腳本 → `+` →「連結匯入」貼上網址；**確認腳本開關已開啟**，並在 Edge 選單開啟「桌面網站 / 桌面模式」；重新整理 B 站。

**方案 B · Via 瀏覽器**：安裝 **Via** → 設定 →「腳本」（部分版本叫「使用者腳本 / 擴充功能」）→ 新增 →「從連結匯入」貼上網址；啟用腳本並開啟「桌面模式 / 請求桌面網站」；重新整理 B 站。

> Via 提供的 `GM_*` 介面比 Stay 少。腳本會做能力探測：缺哪個介面就跳過對應能力，不會白屏；下載管理、跨站請求等少數能力在 Via 上可能不可用，其餘功能照常。

#### 桌面瀏覽器
目前單一檔案腳本在桌面 Chromium / Firefox 搭配使用者腳本管理器（Tampermonkey / Violentmonkey 等）也能執行，使用鍵盤滑鼠時觸控手勢不會觸發。桌面要用擴充套件版，見下一節。

### 教學：擴充套件版（按環境）

#### 桌面 Edge / Chrome：CRX

<!-- IB_CRX_INSTALL -->
擴充套件版是獨立的 MV3 包，從 `dist` 分支的 `dist-v<V>` Release 取得 `Ibili-<V>.crx`；`Ibili-<V>-Extension-Store.zip` 是商店提交包，不用於手動安裝。`<V>` 為 Release 頁顯示的四段版本號。

1. 開啟 `edge://extensions`（Edge）或 `chrome://extensions`（Chrome），打開右上「開發人員模式 / Developer mode」；
2. 穩妥做法：把 `.crx` 改名 `.zip` 解壓到固定資料夾，點「載入未封裝項目」，選到含 `manifest.json` 的那一層。新版 Chrome（116 起）與對應版本 Edge 在 Windows / macOS 已禁止直接拖曳本機 `.crx`；拖曳法只在舊版或個別平台仍可用，Edge 還需先開「允許來自其他商店的擴充功能」；
3. 確認後擴充套件卡片出現，重新整理 B 站。自簽 CRX 的 ID 與商店分配的 ID 不同，僅用於側載 / 自託管，不會自動更新；升級要重新下載並重新載入；
4. Chrome 每次啟動可能彈出「停用開發人員模式擴充功能」，點停用會關掉擴充套件，請選保留。Edge 對本機簽名 CRX 較寬容，重新啟動後通常保持啟用。

#### 行動版 Edge / Chrome：不支援

> **行動版 Edge 不要用 CRX。** 安卓穩定版 Edge 自 v134（2025 年 3 月）起支援擴充功能，但只開放微軟精選的少量擴充功能，本擴充功能不在其中；只有 Edge Canary / Beta 有隱藏開發者選項（設定 → 關於 Microsoft Edge → 連點版本號 → 開發者選項 →「Extension install by crx」）能側載 CRX。這條是實驗路徑：卡片可能出現、介面卻沒有變化，也就是「假安裝」。已知原因包括行動端不支援修改瀏覽器 UI、自訂工具列與快捷鍵，背景 service worker 易被系統回收，擴充功能權限與網站存取受限；本包約 19 MB（24 張素材 + 11 語包隨包內嵌），比行動擴充功能常見體量大，但「包太大」只是推測，未逐項確認。Android 版 Chrome 不支援擴充功能。**手機、平板請裝使用者腳本（Stay / Via），不要把 CRX 當行動安裝方案。**

### 連結與訂閱

連結都在上方按鈕裡，下方不再重複列出。穩定版與先行版各自宣告 `@updateURL` / `@downloadURL`，訂閱哪條就只從哪條更新，不會串版。

元資料：`@run-at document-start` 與腳本頭的 `@match` / `@connect` / `GM_*` 聲明，實際條目以腳本頭為準；管理器缺哪個 API 會自動降級，不會白屏。

<!-- IB_TEST_CHANNEL -->
> **自動更新已開啟**：穩定版與先行版各自宣告 `@updateURL` / `@downloadURL`，訂閱哪條就只從哪條檢查更新，不會串版。
> **想幫忙測試？** 測試人員請用上方「先行版」三個按鈕安裝（穩定版位址只收正式版）。
> 版本規則見 [docs/versioning.md](docs/versioning.md)；目前正式版以腳本 `@version` 與 Releases 為準，不在說明文字寫死版本號。
> 發現問題請加 QQ 群 **1134860332** 回報，附截圖與自檢輸出；正式版仍然只從 main 穩定版位址發佈。

---
## 鍵位速查

出廠預設 **30 項**，全部可在「設定 → 快捷鍵改鍵」修改，並有「快捷鍵獨佔」開關；播放器內 22 項官方動作也收編進同一套鍵位系統。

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

**播放**：自動起播（有聲優先 → 被拒靜音 → 首次手勢解除）、音量記憶、35 段倍速、倍速記憶、長按臨時 2×、背景播放與畫中畫、無浮水印 MP4 直鏈、`c` 截幀。
**觸控**：長按鎖定 / 上滑逐檔 / 下滑解鎖、左亮度右音量、豎條 HUD、橫向滑動讓行原生快進、閾值與時長可調。
**搜尋**：`s` 原生搜尋框、`Shift+S` 浮層（聯想詞、熱搜、分類、零導航）。
**內容治理**：一鍵三連、專注模式、15 個預設屏蔽分區與 UP 主名單、分區入口面板、右下 × 官方不感興趣、左下 ＋ 本地名單。
**介面**：整站美化、壁紙與遮罩、亮色 / 深色、主題色、右側 Dock、搜尋頁模式、毛玻璃與透明度可調、11 語介面、首次引導。
**工程與資料**：工程自檢一鍵產生診斷日誌並自動複製、強制掛載 Dock、清除快取恢復出廠、匯出 / 匯入全域設定（自動枚舉全部儲存鍵）、重選語言 / 重看問候。

---

### 功能補遺

- **大會員權益**：B 幣券領取提醒 / 自動領取、大會員每日經驗自動領取、會員狀態與通知（僅官方介面，可單項開關）。
- **播放器**：本地響度平衡、畫面旋轉 / 鏡像 / 音畫同步、隨畫面變化的環境光。
- **瀏覽**：評論區增強、原版動態頁模組與過濾、收藏夾按規則整理與三連後自動同步。
- **相容性**：原版首頁前進後退、搜尋去個人化、廣告攔截、連結淨化。
- **資源層**：零第三方 CDN、資源直連 `main`、容器級快取（localStorage / IndexedDB）、啟動靜默 ETag 校驗、34 個內嵌 SVG 統一。
- **倍速與鍵位**：35 檔 1/180×–32× 同一真值源；`c` 擷圖、`;` 專注模式、`,` 刷新推薦，鍵位以設定頁與腳本預設表為準。

## 已知邊界

- **系統音量網頁無權**：蘋果設備上音量由實體鍵與控制中心控制；右半螢幕那根豎條調的是網頁音量層。
- **真·鋪滿做不到**：瀏覽器網址列、標籤列、底部手勢條是系統外殼，網頁隱藏不了。
- **主站優先**：`www.bilibili.com` 提供完整功能，`m.bilibili.com` 只能部分使用；桌面瀏覽器可執行，獨立版本規劃中。
- **自動畫中畫**：沒有使用者手勢就想自動切 PiP，Apple 要求影片走 `AVPlayerViewController`，網頁層沒有對應開關——做不到的部分如實說明。
- **別同時開兩個美化腳本**：再裝其他首頁美化腳本會互搶 DOM，請只留一個。

### 常見問題

**裝了沒反應？** 先確認「請求桌面網站」、網域是 `www.bilibili.com`、管理器裡腳本開關是開的。**想回到剛裝好的狀態？** 腳本選單 →「恢復出廠設定（清快取）」，會清掉自訂設定，先匯出一份更穩妥。**升級會不會重彈語言 / 打賞？** 不會。

---

## 回饋

QQ 搜尋 **1134860332** 即可加入，不提供跳轉連結。提 bug 時貼一張截圖 + 工程自檢輸出，定位會快很多。

---

## 致謝

- [BewlyCat](https://github.com/keleus/BewlyCat) — 界面与交互设计参考项目。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式参考，MIT。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化设计思路参考。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## 免責聲明

個人自用的瀏覽體驗優化腳本，與嗶哩嗶哩官方無關。不繞過付費內容、不破解、不收集或回報任何使用資料；網路請求僅用於載入頁面資源與呼叫 B 站自己的介面。使用風險自負，請遵守平台條款。

## 許可使用限制

[GPL-3.0](LICENSE)（2026-11-29 起由 MIT 更換）。**作者附加限制**：禁止商用；禁止二次散佈——請直接分享本倉庫或 Release 頁面連結，勿重新打包、轉載至其他腳本站或鏡像。完整條款以 [LICENSE](LICENSE) 為準。

---

> 角色「艾爾麗絲（Iris）」的文字設定與插畫不在程式碼授權範圍內，未經書面授權不得轉載或二創 —— [docs/copyright.md](docs/copyright.md)。 —— [Iris 項目權屬與授權](https://github.com/ElioXBlaze/Iris-Aierlisi)

---

## 版本與更新記錄

**效能，真的輕了** — 伽馬計畫五個週期跑完，764 個程式碼單元二分收斂為 **A 5 · D 759**，B/C 清零。切斷「DOM 變動 → 全量樣式注入 → 再觸發監聽」的自激鏈，純穩態 30 秒視窗改善 **+0.4836**（方差通過），`--ib-vh` 寫入 **−77%**；版面巡檢 1100→2500ms 降頻；60 / 120 / 240 張卡片的真滾動 longtask **三檔全 PASS**；刪樣式節點的自癒從約 0.52 秒回到 **147 / 152ms**，切頁不再閃一下無樣式。功能零回歸：15 組歷史回歸 15/15、**996 PASS**。

**專注模式** — 統一叫法「專注模式」，11 語全同步。右側 Dock 多一枚和原生按鈕同源的圓形按鈕（夾在深色模式與設定之間），顯隱、順序、hover、tooltip、編輯模式綠框與跳轉全部通用；開啟即刻屏蔽，單向判定不閃回；占位卡用中性提示「已收起 · 保持專注」，提示詞與插畫都能在設定裡自訂。按黑名單分區 + UP 主屏蔽，出廠 15 個可勾選分區。

**艾爾麗絲（Iris）** — 我們的虛擬形象：龍（母）與精靈（父）的混血，煙銀低馬尾的髮尾熔金轉緋，左淺冰藍、右暖金的異色圓瞳。兩張透明切圖收進 `assets/characters/iris/`，縮圖網格裡隨選；英語寫 Iris，其餘十語按中文發音音譯、首次介紹標（Iris）。設定、三視圖與授權以獨立倉庫 [Iris 艾爾麗絲](https://github.com/ElioXBlaze/Iris-Aierlisi) 為唯一權威。

**設定與介面** — 設定重分三級：一級 6 組、二級 30 項每項只掛一個功能塊、三級卡片帶統一線性圖示；「介面語言」獨立成二級，不再和會員設定擠在一起；搜尋改成按 Enter 或點放大鏡才檢索，不再逐字打斷。經典版 UI、頂欄切換器與第三方「關於與許可」殘留整頁刪除；Ibili 自己的關於頁（logo、工程選單、打賞圖、專案首頁、B 站空間、群號）完整保留。編輯模式裡每顆按鈕都能框選並跳到對應設定頁。

**IP 屬地** — 影片播放頁、UP 主預覽卡、個人空間三處顯示官方下發的省 / 國家字串；只讀頁面已有資訊，拿不到就靜默跳過，絕不編造城市或原始 IP，零新增請求。

**雙通道訂閱** — 版本號 `X.Y.Z.N`：末位 0 是 `X.Y.Z` 的正式版，末位非 0 是**下一個正式版** `X.Y.(Z+1).0` 的第 N 個測試版，數字隨發佈順序嚴格升序（詳見 [版本規則](docs/versioning.md)）。正式版同時發佈到 main 與 preview、各自獨立訂閱；測試版只發佈到 preview。兩個地址各自宣告 `@updateURL` / `@downloadURL`，訂閱哪條就只從哪條更新，互不串版。測試人員走 preview 連結，加 QQ 群 **1134860332** 回報。

還有這些一直都在：**35 段倍速**（1/180×–32×，原生選單 / 快捷鍵 / 長按 / 打包區同一真值源）、背景子母畫面、零導航搜尋、一鍵三連、無水印 MP4 直鏈與 `j` 擷圖、全站美化與深色模式、App 級觸控手勢、30 個快捷鍵、11 語介面、**0 數據回報**，設定只存本機。

> 完整發佈記錄見 [Releases](https://github.com/ElioXBlaze/Ibili/releases)；版本規則見 [docs/versioning.md](docs/versioning.md)。

> 歷史版本要點（4.1.10）。目前正式版以腳本 `@version` 與 Releases 為準；完整記錄見 Releases；版本規則見 docs/versioning.md。
