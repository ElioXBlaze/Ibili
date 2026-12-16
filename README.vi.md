<div align="center">

# Ibili

**Làm lại Bilibili trên điện thoại, máy tính bảng và trình duyệt máy tính.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　**Tiếng Việt**　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Bản ổn định mới nhất: xem `@version` / Releases** · mã nguồn GPL-3.0 · linh vật © ElioXBlaze, cấm đăng lại hay sáng tác phái sinh khi chưa có cho phép bằng văn bản · userscript một file

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## Linh vật của chúng tôi · Aierlisi（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Aierlisi · Mặt nước đêm trăng (cũng là hình nền mặc định của trang tìm kiếm)


Cô không phải một miếng dán. Cô là sự dịu dàng nhỏ bé mà bướng bỉnh ở lại cùng dự án này từ đầu.

Tóc đuôi ngựa thấp màu bạc khói phủ vai, chân tóc tro, đuôi tan từ vàng sang đỏ thắm. Vài lọn ngắn ôm má, tai nhọn ngắn ép sát tóc. Mắt người tròn nhưng khác màu — trái xanh băng, phải vàng ấm — và chỉ trong khoảnh khắc dùng năng lực, con ngươi bên phải mới hẹp thành đường dọc. Áo cổ thủy thủ tay ngắn màu trắng, chân váy xếp ly xanh nhạt, tất cao, giày có khóa và chiếc kẹp xanh nhạt bé đến mức khó thấy, nhưng luôn ở đó.

Mẹ là rồng, cha là elf. Nửa rồng nằm ở đuôi tóc vàng-đỏ, sắc vàng ấm của mắt phải và độ tròn rất nhẹ ở vai; nửa elf cho eo mảnh, tai nhọn ngắn và chân tóc bạc khói. Không bên nào thắng. Ở thế giới của chúng tôi cô thuộc một trang ngoại truyện đời thường ở trường: hành lang, dãy ghế cạnh cửa sổ, ngọn đèn chưa tắt sau giờ học; ngước lên một chút rồi lại cúi vào sách. Cô có mọi khuyết điểm nhỏ của con người — nhát, vụng, hay trốn, dễ gãy — và cũng có mọi phần tốt nhất: dịu dàng, lương thiện, can đảm ngây thơ và sự bướng bỉnh thử lại lần nữa. Vì thế cô xuất hiện khi bạn muốn được yên: thẻ giữ chỗ của chế độ tập trung, khoảnh khắc ô tìm kiếm sáng lên. Hồ sơ đầy đủ: [docs/iris.md](docs/iris.md).

> © ElioXBlaze（晞 / Xi）· Toàn bộ thiết lập, bản vẽ ba góc và minh họa thuộc về tác giả; cấm đăng lại, cải biên, sáng tác phái sinh khi chưa có cho phép bằng văn bản. [docs/copyright.md](docs/copyright.md)
> Nguồn chính thức duy nhất cho hồ sơ, bản vẽ ba góc và điều khoản cấp phép: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (giấy phép độc quyền · bảo lưu mọi quyền). Ibili có **giấy phép bằng văn bản đầy đủ** từ chủ sở hữu: sử dụng, cải biên, sáng tác phái sinh, phân phối lại, cấp phép lại và sử dụng thương mại, không giới hạn số lượng, hạng mục hay kênh.
## Tổng quan nhanh

| | | |
|---|---|---|
| **35** mức tốc độ, 1/180×–32× | **11** ngôn ngữ | **30** phím tắt |
| **Không vào toàn màn hình hệ thống**, danmaku đủ | **Tìm trong trang**: gợi ý / xu hướng / chuyên mục | **0** dữ liệu gửi đi |
| **Chế độ tối** và giao diện | **Quyền lợi hội viên** tự nhận | **2 kênh** cập nhật riêng |

Cài đặt không mở cửa sổ nổi riêng mà **nằm ngay trong cửa sổ cài đặt của chính trang**, kèm ô tìm kiếm bao phủ mọi mục. Vùng IP và cải thiện bình luận bật tắt theo ngữ cảnh.

---

## Tính năng chính

### ① Phát: đủ bàn phím, đủ tốc độ, không mất danmaku
Tự động phát thử bật tiếng trước; nếu trình duyệt chặn thì tắt tiếng và trả lại tiếng ở lần chạm đầu. **35 mức tốc độ mở rộng**, nhấn giữ 2× tạm thời, khóa, chỉnh từng nấc và ghi nhớ. `f` chỉ chuyển tiếp nút «toàn màn hình web» của chính Bilibili; fullscreen hệ thống luôn bị chặn vì vào đó là mất danmaku, thanh điều khiển và cử chỉ nhấn giữ. Phát nền và PiP bật theo dò năng lực.

### ② Cảm ứng: giống app, không giống web
Mọi cử chỉ làm ở tầng web, không giao video cho trình phát hệ thống. Nhấn giữ 2× tạm, giữ để khóa, vuốt lên tăng nấc / vuốt xuống mở khóa, nửa trái chỉnh độ sáng, nửa phải chỉnh âm lượng trang; vuốt ngang nhường cho tua nhanh gốc. Thanh HUD dọc dạng viên thủy tinh 0–100% đi theo chủ đề và không che giữa màn hình.

### ③ Trang chủ do bạn quyết
**×** góc phải dưới = «không quan tâm» một chạm + báo chính thức, thẻ biến mất ngay. **＋** góc trái dưới ghi vào danh sách chặn của bạn và **chỉ thực sự chặn khi bật chế độ học**. `y` ba tác vụ một chạm, `l` chế độ học, `,` làm mới gợi ý và chỉ báo thành công khi thẻ đổi thật.

### ④ Thay da toàn trang, cài đặt cũng tìm được
Trang chủ, tìm kiếm, chuyên mục, động thái, không gian, xem sau, yêu thích được xếp lại cùng lúc: thanh trên và Dock, lưới thẻ, hình nền và kính mờ, chế độ trang tìm kiếm. Màu chủ đề mặc định `#22c55e`, sáng / tối chuyển được. Cài đặt **gộp hoàn toàn vào cửa sổ cài đặt gốc của trang**, kiến trúc 3 cấp, ô «Tìm cài đặt» phía trên nhảy thật tới kết quả.

Chế độ tối không chỉ là một công tắc toàn trang: có giờ dùng chế độ sáng, tối chỉ ở trang phát, màu nền tối và nền gradient theo màu chủ đề, cùng hình nền riêng cho sáng / tối. Vòng màu chủ đề sinh toàn bộ bảng màu điều khiển, 34 icon nét tích hợp ăn theo màu chủ đề; kính mờ và độ mờ, chỉ báo segment lỏng, hiệu ứng / tự ẩn icon Dock và tùy chọn chữ đều có công tắc riêng.

### ⑤ 11 ngôn ngữ, hỏi ngay lần mở đầu
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

Khởi động đầu: carousel chào → chọn ngôn ngữ → hộp ủng hộ một lần → đóng đi không tự hiện lại. Đổi bất kỳ lúc nào trong cài đặt; chọn xong tự tải lại một lần và đưa bạn về cửa sổ cài đặt.

> Ngôn ngữ giao diện không chỉ áp dụng cho văn bản của Ibili: script còn dịch 151 chuỗi UI của trang và 118 cụm thông báo, quét 4 lớp DOM (tài liệu chính, #ib shadow root, các shadow root mở khác, iframe cùng nguồn). Chỉ loại trừ nội dung do người dùng tạo (tiêu đề video / tên UP / bình luận), không dịch không sửa. Cookie ưu tiên ngôn ngữ và `<html lang>` vẫn được ghi. Từ điển UI lớn của ko / th / vi / id hiện vẫn là bản tiếng Anh; không ảnh hưởng trang cài đặt và menu.

### ⑥ Link thẳng không watermark và chụp khung
Trang phát liệt kê link MP4 thẳng không watermark của video hiện tại (chỉ đọc luồng gốc mà trang có quyền phát). `j` chụp khung một chạm (tự dò nhiễm canvas, cạnh dài tối đa 1920).

---

### ⑦ Quyền lợi hội viên

**Nhắc phiếu B-coin**, **tự nhận phiếu B-coin**, **tự nhận kinh nghiệm hội viên hằng ngày**, trạng thái hội viên và thông báo, gom trong một trang «Quyền lợi hội viên». Chỉ dùng API chính thức của B 站; bật cái cần và tắt từng cái còn lại.

### ⑧ Tìm kiếm, tinh chỉnh và dữ liệu

`s` mở ô tìm kiếm gốc, `Shift+S` mở panel nổi với gợi ý / xu hướng / chuyên mục. Cân bằng âm lượng cục bộ, xoay / lật / đồng bộ hình–tiếng, ánh sáng nền quanh trình phát; cải thiện bình luận, lọc dynamic cũ, sắp yêu thích theo quy tắc và đồng bộ sau tam liên; vùng IP chỉ đọc thông tin trang đã có; thêm tìm kiếm không cá nhân hoá, chặn quảng cáo, làm sạch liên kết, tương thích điều hướng trang chủ cũ và xuất / nhập / đặt lại cài đặt. Mọi mục có công tắc riêng, không gói chung, không mặc định bật hết.
## Cài đặt

<!-- IB_INSTALL_CHOOSER -->

Ibili có hai cách cài vì hai gói cài khác nhau: **userscript là một file `.user.js` duy nhất**, nạp qua trình quản lý userscript (Tampermonkey / Stay / Via) đúng kiểu script油猴, dùng được trên điện thoại, máy tính bảng và máy tính; **tiện ích là gói MV3** (`.crx` / `.zip`) nạp như tiện ích trình duyệt trên Edge / Chrome máy tính. Hai đường không phụ thuộc nhau, chọn một; tính năng cắt theo khả năng nền tảng. Luôn mở **`www.bilibili.com`** (site máy tính); `m.bilibili.com` chỉ dùng được một phần.

| Nút / định dạng | Môi trường | Hướng dẫn |
|---|---|---|
| `.user.js` ổn định | Điện thoại / máy tính bảng / trình duyệt máy tính + trình quản lý userscript (Stay / Tampermonkey / Violentmonkey) | Hướng dẫn userscript: iOS / iPadOS, Android, máy tính |
| `.user.js` thử nghiệm | Cùng thiết bị; để thử tính năng sớm và giúp kiểm thử | Cùng hướng dẫn; xem khối kênh thử nghiệm ở cuối |
| `.crx` cài ngoài | Edge / Chrome trên máy tính Windows / macOS, cần bật chế độ nhà phát triển | Hướng dẫn tiện ích: Edge / Chrome trên máy tính |
| `.zip` nộp cửa hàng | Chỉ để nộp và duyệt trên cửa hàng, không dùng cài tay | Hướng dẫn tiện ích: máy tính (ghi chú tệp đính kèm) |

### Userscript (một file `.user.js`)

#### Nút và URL đăng ký

> **Nhà phát triển và người muốn giúp thử nghiệm: chọn PREVIEW.** Kênh ổn định chỉ nhận bản chính thức; bản thử nghiệm chỉ có trên preview. Hai kênh cập nhật riêng, không lẫn nhau.

Ba loại điều khiển: `SOURCE` mở văn bản script (một số tiện ích trình duyệt cài được script thẳng từ mã nguồn); `DOWNLOAD` tải `.user.js` để dùng «Nhập từ file» của trình quản lý; hai ô văn bản dưới là URL đăng ký — bấm nút sao chép góc trên bên phải, dán vào «Nhập từ liên kết», sau đó trình quản lý tự kiểm tra `@updateURL`. Mỗi hàng bên trái là thử nghiệm, bên phải là ổn định: thử nghiệm = chính thức + thử nghiệm, ổn định = chỉ chính thức.

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"><img src="assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.4.0/Ibili.user.js"><img src="assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
</p>

URL đăng ký bản ổn định (khuyến nghị)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

URL đăng ký bản tiên phong (chính thức + thử nghiệm)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```

**Chọn theo mục đích** (nút nào cài bản nào)

1. **Bản chính thức, trình quản lý nhập được từ URL** → copy ô «URL đăng ký bản ổn định» → «Nhập từ liên kết»; sau đó tự cập nhật.
2. **Bản chính thức, muốn lấy file** → bấm `STABLE · DOWNLOAD` → `Ibili.user.js` → «Nhập từ file».
3. **Tiện ích cài được từ mã nguồn** → bấm `STABLE · SOURCE` rồi đưa mã nguồn cho tiện ích.
4. **Thử tính năng mới hoặc giúp kiểm thử** → copy ô «URL đăng ký bản tiên phong» hoặc bấm `PREVIEW · DOWNLOAD`; bản thử nghiệm chỉ có ở kênh này.
5. **Chỉ đọc mã** → hai nút `SOURCE` là mã của bản tiên phong và ổn định.

#### iOS / iPadOS: Stay + Safari

> Trước hết lấy URL hoặc file theo «Chọn theo mục đích» ở trên, rồi làm theo các bước dưới.

1. Cài **Stay** từ App Store, bật trong «Cài đặt → Safari → Tiện ích mở rộng» và cho phép trên `www.bilibili.com`;
2. Stay → User scripts → `+` góc phải trên → «Nhập từ liên kết», dán URL trong «Nút và URL đăng ký»; **kiểm tra công tắc script đã bật**;
3. Trong Safari, «Kích cỡ / aA» bên trái thanh địa chỉ → «Yêu cầu trang web dành cho máy tính», giữ nguyên `www.bilibili.com`;
4. Tải lại Bilibili; lần đầu sẽ hỏi chọn ngôn ngữ.

#### Android: Edge + Stay (khuyến nghị) / Via (nhẹ)

> Trước hết lấy URL hoặc file theo «Chọn theo mục đích» ở trên, rồi làm theo các bước dưới.

**Cách A · Microsoft Edge + Stay**: cài **Microsoft Edge** bản Android → `⋯` → «Tiện ích mở rộng» → vào cửa hàng tiện ích, tìm và cài **Stay** rồi bật. Mở Stay → User scripts → `+` → «Nhập từ liên kết», dán URL trong «Nút và URL đăng ký»; **kiểm tra công tắc script** và bật «Trang web dành cho máy tính / chế độ desktop» trong menu Edge; tải lại.

**Cách B · Trình duyệt Via**: cài **Via** → Cài đặt → «Script» (một số bản gọi «User script / Tiện ích») → Thêm → «Nhập từ liên kết», dán URL trong «Nút và URL đăng ký»; bật script và «Chế độ desktop / yêu cầu trang web dành cho máy tính»; tải lại.

> Via cung cấp ít API `GM_*` hơn Stay. Script dò năng lực: thiếu API nào thì bỏ qua đúng năng lực đó, không màn hình trắng. Quản lý tải xuống, yêu cầu liên trang và vài năng lực khác có thể không dùng được trên Via; phần còn lại chạy bình thường.

#### Trình duyệt máy tính

> Dùng «Chọn theo mục đích» ở trên trước; trên máy tính cũng có thể dùng tiện ích ở mục tiếp theo.

File đơn này cũng chạy trên Chromium / Firefox máy tính cùng trình quản lý userscript (Tampermonkey / Violentmonkey, v.v.);  Với bàn phím và chuột, cử chỉ cảm ứng không kích hoạt. Bản đóng gói xem mục tiếp theo.

### Tiện ích (gói MV3)

#### Nút

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Cả hai nút là liên kết thẳng tới file đính kèm Release, bấm là tải ngay: `CRX · DOWNLOAD` là gói cài ngoài, `ZIP · DOWNLOAD` là gói nộp cửa hàng (**không dùng cài tay**). Cài tay chỉ dùng CRX: tải về, bật chế độ nhà phát triển, đổi `.crx` thành `.zip`, giải nén vào thư mục cố định, dùng «Tải tiện ích đã giải nén» chọn thư mục có `manifest.json`. CRX tự ký không tự cập nhật; mỗi bản mới phải tải lại và nạp lại.

#### Edge / Chrome trên máy tính: CRX

<!-- IB_CRX_INSTALL -->
Tiện ích là gói MV3 riêng. Tải `Ibili-<V>.crx` từ bản phát hành `dist-v<V>` trên nhánh `dist`; `Ibili-<V>-Extension-Store.zip` là gói nộp lên cửa hàng, không dùng để cài tay. `<V>` là số phiên bản bốn phần hiển thị trên trang Release.

1. Mở `edge://extensions` (Edge) hoặc `chrome://extensions` (Chrome) rồi bật **Chế độ nhà phát triển**;
2. Cách chắc chắn: đổi `.crx` thành `.zip`, giải nén vào một thư mục cố định, chọn **Tải tiện ích đã giải nén** và trỏ tới thư mục có `manifest.json`. Chrome mới (116 trở lên) và Edge tương ứng trên Windows / macOS chặn kéo thả `.crx` cục bộ vào trang tiện ích; kéo thả chỉ còn dùng được ở bản cũ hoặc một số nền tảng, và Edge cần bật thêm "Cho phép tiện ích từ cửa hàng khác";
3. Xác nhận rồi tải lại B 站. CRX tự ký có ID khác với ID do cửa hàng cấp: chỉ dùng để sideload / tự lưu trữ, không tự cập nhật, mỗi bản mới phải tải lại và nạp lại;
4. Chrome có thể hiện "Tắt tiện ích chế độ nhà phát triển" mỗi lần mở; bấm tắt sẽ làm tiện ích ngừng chạy, hãy chọn giữ lại. Edge dễ tính hơn với CRX ký cục bộ và thường giữ nguyên sau khi khởi động lại.

#### Edge / Chrome di động: không hỗ trợ

> **Đừng dùng CRX trên Edge di động.** Edge ổn định trên Android hỗ trợ tiện ích từ v134 (tháng 3/2025) nhưng chỉ với một tập nhỏ do Microsoft chọn, không có Ibili. Chỉ Edge Canary / Beta có tùy chọn nhà phát triển ẩn (Cài đặt → Giới thiệu về Microsoft Edge → chạm nhiều lần vào số bản dựng → Tùy chọn nhà phát triển → "Extension install by crx") để sideload CRX. Đây là đường thử nghiệm: thẻ có thể hiện ra mà trang vẫn không đổi, tức "cài giả". Nguyên nhân đã biết gồm không hỗ trợ sửa giao diện trình duyệt, thanh công cụ tùy chỉnh hay phím tắt, service worker nền bị Android dọn vì bộ nhớ, và quyền hoặc quyền truy cập trang bị giới hạn. Gói này khoảng 19 MB (24 ảnh và 11 gói ngôn ngữ nhúng sẵn), lớn hơn tiện ích di động thường gặp, nhưng "do quá lớn" mới chỉ là phỏng đoán, chưa kiểm chứng từng hạng mục. Chrome trên Android không hỗ trợ tiện ích. **Điện thoại và máy tính bảng hãy cài userscript (Stay / Via); CRX không phải cách cài trên di động.**

### Liên kết và đăng ký

URL đăng ký đã nằm cùng mục với nút userscript; ở đây chỉ ghi quy tắc kênh: mỗi kênh khai báo `@updateURL` / `@downloadURL` riêng nên trình quản lý chỉ kiểm tra URL bạn đăng ký. Liên kết không lặp lại ở nơi khác.

Siêu dữ liệu: `@run-at document-start` cùng các khai báo `@match` / `@connect` / `GM_*` ở đầu script (xem đầu script để có danh sách hiện hành). Trình quản lý thiếu API nào sẽ tự hạ cấp, không màn hình trắng.

<!-- IB_TEST_CHANNEL -->
> **Tự cập nhật riêng biệt**: mỗi kênh khai báo `@updateURL` / `@downloadURL` riêng; trình quản lý chỉ kiểm tra URL bạn đăng ký, hai kênh không lẫn nhau.
> **Muốn thử nghiệm?** Người thử nghiệm dùng hai nút PREVIEW hoặc URL đăng ký bản tiên phong trong «Nút và URL đăng ký» ở trên (URL ổn định chỉ nhận bản chính thức).
> Quy tắc phiên bản xem [docs/versioning.md](docs/versioning.md); phiên bản hiện tại theo `@version`, không ghi số cố định trong văn bản.
> Báo lỗi trong nhóm QQ **1134860332** kèm ảnh chụp và kết quả tự kiểm tra.

---
## Bảng phím tắt

Mặc định có **30 phím tắt**, đổi được hết trong «Cài đặt → Gán phím», kèm công tắc «Phím tắt độc quyền» (window capture + `stopImmediatePropagation`) để không giành phím với script khác. 22 thao tác gốc của trình phát cũng gộp vào cùng hệ thống — đổi phím, tổng quan xung đột và tránh chạm một lần dùng chung một nguồn sự thật.

| Phím | Chức năng | Phím | Chức năng |
|---|---|---|---|
| `Space` | Phát / tạm dừng | `←` / `→` | Tua lùi / tới |
| `↑` / `↓` | Tăng / giảm âm lượng | `m` | Tắt tiếng |
| `-` / `=` | Giảm / tăng một nấc tốc độ | `,` | Làm mới đề xuất |
| `f` | Toàn màn hình web | `Shift+F` | Đổi kiểu lấp đầy màn hình |
| `Shift+R` | Đặt lại toàn màn hình | `t` | Chế độ rộng |
| `【` / `】` | Phần trước / sau | `Shift+!` / `Shift+@` | Tốc độ định sẵn 1 / 2 |
| `d` | Bật / tắt danmaku | `u` | Nhập danmaku / preset |
| `s` | Tìm kiếm Bilibili | `Shift+S` | Tìm kiếm nổi |
| `y` | Ba tác vụ cùng lúc (xác nhận / thay thế) | `r` | Ba tác vụ nhấn giữ |
| `q` | Thích | `w` | Xu |
| `e` | Yêu thích | `g` | Theo dõi |
| `j` | Chụp khung hình | `x` | Mở cửa sổ nhỏ |
| `l` | Chế độ tập trung | | |

Panel `Shift+S` có gợi ý, tìm hot và chuyên mục, không điều hướng; `s` trả con trỏ về ô tìm kiếm của chính Bilibili. Chạm ba lần toàn màn hình, thanh âm lượng bằng phím và độ sáng mượt đều có công tắc riêng trong «Cử chỉ / Phát & âm lượng», và chế độ mượt có thể về cảm giác cũ bất kỳ lúc nào.

---

## Toàn bộ tính năng

**Phát**: tự phát (ưu tiên có tiếng → bị chặn thì tắt tiếng → cử chỉ đầu khôi phục), nhớ âm lượng, 35 tốc độ, nhớ tốc độ, nhấn giữ 2× tạm, phát nền và PiP, link MP4 không watermark, chụp khung bằng `j`.
**Cảm ứng**: nhấn giữ khóa / vuốt lên tăng nấc / vuốt xuống mở khóa, trái sáng phải âm lượng, HUD dọc, vuốt ngang nhường tua nhanh gốc, ngưỡng và thời gian chỉnh được.
**Tìm kiếm**: `s` ô tìm gốc, `Shift+S` lớp nổi (gợi ý, hot search, chuyên mục, không điều hướng).
**Quản trị nội dung**: ba tác vụ một chạm, chế độ học, 15 chuyên mục chặn mặc định và danh sách UP, bảng chuyên mục, × phải dưới «không quan tâm» chính thức, ＋ trái dưới danh sách cục bộ.
**Giao diện**: làm đẹp toàn trang, hình nền và lớp phủ, sáng / tối, màu chủ đề, Dock bên phải, chế độ trang tìm kiếm, chỉnh kính mờ và độ trong, 11 ngôn ngữ, hướng dẫn lần đầu.Chế độ tối thêm giờ sáng, tối chỉ ở trang phát, màu nền và hình nền riêng; vòng màu chủ đề sinh màu điều khiển, với độ mờ, chỉ báo lỏng và hiệu ứng Dock là công tắc riêng.
**Kỹ thuật và dữ liệu**: tự kiểm tra tạo log chẩn đoán và tự sao chép, ép gắn Dock, xóa cache về mặc định, xuất / nhập toàn bộ cài đặt (tự liệt kê mọi khóa lưu), chọn lại ngôn ngữ / xem lại lời chào.

---

### Bổ sung tính năng

- **Quyền lợi hội viên**: nhắc / tự nhận phiếu B-coin, tự nhận kinh nghiệm VIP hằng ngày, trạng thái hội viên và thông báo (chỉ API chính thức, bật tắt riêng).
- **Trình phát**: cân bằng âm lượng cục bộ, xoay / lật gương / đồng bộ âm-hình, ánh sáng môi trường quanh trình phát theo khung hình.
- **Duyệtweb**: tăng cường bình luận, module và bộ lọc trang động gốc, sắp xếp thư mục yêu thích và tự đồng bộ sau ba tác vụ.
- **Tương thích**: lịch sử trang chủ gốc, tìm kiếm không cá nhân hoá, chặn quảng cáo, làm sạch liên kết.
- **Tài nguyên**: không CDN bên thứ ba, tài nguyên trực tiếp từ `main`, bộ nhớ đệm cấp container (localStorage / IndexedDB), một lần kiểm tra ETag im lặng khi khởi động, 34 SVG nội tuyến thống nhất.
- **Tốc độ và phím tắt**: 35 mức 1/180×–32× từ một nguồn sự thật; `j` chụp khung, `l` chế độ tập trung, `,` làm mới gợi ý. Phím tắt theo trang cài đặt và bảng mặc định.

## Giới hạn đã biết

- **Web không chạm được âm lượng hệ thống**: trên thiết bị Apple âm lượng do phím cứng và Trung tâm điều khiển quản lý; thanh bên phải chỉnh tầng âm lượng của trang.
- **Không thể lấp đầy màn hình thật sự**: thanh địa chỉ, thanh tab, thanh cử chỉ dưới là vỏ hệ thống, web không giấu được.
- **Ưu tiên trang chính**: `www.bilibili.com` đủ tính năng, `m.bilibili.com` chỉ một phần; trên máy tính dùng bản userscript hoặc bản tiện ích (xem Cài đặt).
- **Giới hạn ngôn ngữ**: chuỗi UI trang và cụm thông báo nằm trong từ điển 11 ngôn ngữ; nội dung người dùng (tiêu đề / tên UP / bình luận) không do script quyết định và segment ngôn ngữ trong URL không bị sửa. Từ điển UI lớn của ko / th / vi / id vẫn là bản tiếng Anh.
- **PiP tự động**: không có cử chỉ người dùng mà tự chuyển PiP thì Apple yêu cầu video đi qua `AVPlayerViewController`, tầng web không có công tắc tương ứng — phần không làm được sẽ nói rõ.
- **Đừng bật hai script làm đẹp cùng lúc**: cài thêm script trang chủ khác sẽ giành DOM, chỉ giữ một.

### Câu hỏi thường gặp

**Cài rồi không phản ứng?** Kiểm tra «yêu cầu trang web dành cho máy tính», `www.bilibili.com` và công tắc script trong trình quản lý.**Muốn về trạng thái vừa cài?** Menu script → «Khôi phục mặc định (xóa cache)»: sẽ xóa cài đặt tùy chỉnh, nên xuất trước.**Nâng cấp không hỏi lại ngôn ngữ hay hộp ủng hộ.**

---

## Phản hồi

Tìm **1134860332** trong QQ để tham gia (không cung cấp link nhảy). Khi báo lỗi, đính kèm ảnh chụp màn hình và kết quả tự kiểm tra để định vị nhanh hơn.

---

## Lời cảm ơn

- [BewlyCat](https://github.com/keleus/BewlyCat) — 界面与交互设计参考项目。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式参考，MIT。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化设计思路参考。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## Miễn trừ trách nhiệm

Script tối ưu trải nghiệm duyệt web dùng cá nhân, không liên quan tới Bilibili chính thức. Không vượt nội dung trả phí, không crack, không thu thập hay gửi dữ liệu sử dụng. Yêu cầu mạng chỉ để tải tài nguyên trang và gọi API của chính Bilibili. Tự chịu rủi ro khi dùng và tuân thủ điều khoản nền tảng.

## Giấy phép và hạn chế

[GPL-3.0](LICENSE) (đổi từ MIT ngày 2026-11-29). **Hạn chế bổ sung của tác giả**: cấm dùng thương mại; cấm phân phối lại — hãy chia sẻ trực tiếp link repo này hoặc trang Releases, không đóng gói lại, đăng lên site script khác hoặc làm mirror. Toàn văn điều khoản theo [LICENSE](LICENSE).

---

> Nhân vật 「Aierlisi（Iris）」 — phần thiết lập và minh họa — nằm ngoài giấy phép mã nguồn; cấm đăng lại hay sáng tác phái sinh khi chưa có cho phép bằng văn bản. [docs/copyright.md](docs/copyright.md) —— [dự án Iris: quyền sở hữu và cấp phép](https://github.com/ElioXBlaze/Iris-Aierlisi)

---

## Phiên bản và nhật ký cập nhật

**Hiệu năng, nhẹ đi thật sự** — Năm chu kỳ Gamma: 764 đơn vị mã gom còn **A 5 · D 759**, B/C về 0. Cắt vòng tự khuếch đại «DOM đổi → inject toàn bộ style → Observer lại chạy»: cửa sổ ổn định 30 giây cải thiện **+0.4836** (qua kiểm định phương sai), ghi `--ib-vh` giảm **−77%**; quét layout từ 1100 xuống 2500ms; longtask khi cuộn thật với 60 / 120 / 240 thẻ **đạt cả ba mức**; tự hồi phục khi xóa node style từ ~0,52 giây về **147 / 152ms**, chuyển trang không còn chớp thiếu style. Không hồi quy: 15 bộ lịch sử 15/15, **996 PASS**.

**Chế độ tập trung** — Một tên gọi trên cả 11 ngôn ngữ. Dock bên phải có thêm nút tròn nhân bản từ nút gốc (nằm giữa chế độ tối và Cài đặt), dùng chung hiển thị/ẩn, thứ tự, hover, tooltip, khung xanh chế độ chỉnh sửa và nhảy tới trang cài đặt. Bật là ẩn ngay, quyết định một chiều không hiện lại; thẻ thay dùng câu trung tính «Đã cất đi · giữ tập trung», cả câu lẫn ảnh minh họa đều tùy biến trong Cài đặt. Chặn theo chuyên mục và UP, 15 chuyên mục mặc định.

**Aierlisi（Iris）** — Linh vật của chúng ta: con gái của mẹ rồng và cha elf, đuôi tóc thấp tan từ vàng sang đỏ, mắt tròn khác màu, trái xanh băng và phải vàng ấm. Hai ảnh cắt trong suốt nằm trong `assets/characters/iris/`; tiếng Anh viết Iris, các ngôn ngữ khác phiên âm từ tiếng Trung và thêm（Iris）ở lần giới thiệu đầu. [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) là nguồn duy nhất cho thiết kế, ảnh và cấp phép.

**Cài đặt & giao diện** — Cài đặt xếp lại ba cấp: cấp một 6 nhóm, cấp hai 30 mục mỗi mục chỉ một khối, cấp ba là thẻ với bộ icon nét thống nhất. «Ngôn ngữ giao diện» thành mục riêng, không còn chen trang hội viên; tìm kiếm chỉ chạy khi nhấn Enter hoặc kính lúp, không còn ngắt từng ký tự. Giao diện cổ điển, nút chuyển thanh trên cùng và trang «Giới thiệu & giấy phép» của bên thứ ba bị xóa cả trang; trang Giới thiệu của riêng Ibili (logo, menu kỹ thuật, mã ủng hộ, trang dự án, không gian B站, số nhóm) vẫn nguyên vẹn. Trong chế độ chỉnh sửa mọi nút đều có khung và nhảy đúng trang cài đặt.

**Địa điểm IP** — Trang phát video, thẻ xem trước UP và không gian cá nhân hiển thị tỉnh / quốc gia do chính B站 phát; chỉ đọc thông tin đã có trên trang, không có thì bỏ qua lặng lẽ, không bịa thành phố hay IP thô, không thêm request nào.

**Hai kênh** — Phiên bản `X.Y.Z.N`: chữ số thứ tư bằng 0 là bản ổn định của `X.Y.Z`; khác 0 là beta thứ N của bản ổn định **tiếp theo** `X.Y.(Z+1).0`, nên số tăng đúng thứ tự phát hành (xem [Versioning](docs/versioning.md)). Bản ổn định phát hành ở cả `main` và `preview`; bản thử nghiệm chỉ ở `preview`. Mỗi URL tự khai `@updateURL` / `@downloadURL`, nên chỉ cập nhật từ URL bạn đăng ký. Người thử nghiệm dùng liên kết preview và báo lỗi trong nhóm QQ **1134860332**.

Và vẫn còn đầy đủ: **35 mức tốc độ** (0,0312×–32×, một nguồn sự thật chung cho menu gốc, phím tắt, nhấn giữ và vùng đóng gói), PiP nền, tìm kiếm không điều hướng, ba连 một chạm, link MP4 không watermark và chụp khung `j`, làm đẹp toàn site với chế độ tối, cử chỉ chạm cấp app, 30 phím tắt, giao diện 11 ngôn ngữ, **0 dữ liệu gửi đi**, cài đặt chỉ lưu trên máy.

> Lịch sử phát hành đầy đủ xem [Releases](https://github.com/ElioXBlaze/Ibili/releases); quy tắc phiên bản xem [docs/versioning.md](docs/versioning.md).

> Tóm tắt phiên bản cũ (4.1.10). Bản ổn định hiện tại: `@version` của script và Releases. Lịch sử đầy đủ: Releases. Quy tắc phiên bản: docs/versioning.md.
