<div align="center">

# Ibili

**Làm lại Bilibili trên điện thoại, máy tính bảng và trình duyệt máy tính.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　**Tiếng Việt**　·　[Bahasa Indonesia](README.id.md)　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Phiên bản hiện tại 4.2.10.0 (stable)** · mã nguồn GPL-3.0 · linh vật © ElioXBlaze, cấm đăng lại hay sáng tác phái sinh khi chưa có cho phép bằng văn bản · userscript một file

> Stable release **4.2.10.0** — shipped to both `main` (stable) and `preview` (early) channels; they differ only in update frequency.

</div>

## Linh vật của chúng tôi · Aierlisi（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Aierlisi · Mặt nước đêm trăng (cũng là hình nền mặc định của trang tìm kiếm)


Cô không phải một miếng dán. Cô là sự dịu dàng nhỏ bé mà bướng bỉnh ở lại cùng dự án này từ đầu.

Tóc đuôi ngựa thấp màu bạc khói phủ vai, chân tóc tro, đuôi tan từ vàng sang đỏ thắm. Vài lọn ngắn ôm má, tai nhọn ngắn ép sát tóc. Mắt người tròn nhưng khác màu — trái xanh băng, phải vàng ấm — và chỉ trong khoảnh khắc dùng năng lực, con ngươi bên phải mới hẹp thành đường dọc. Áo cổ thủy thủ tay ngắn màu trắng, chân váy xếp ly xanh nhạt, tất cao, giày có khóa và chiếc kẹp xanh nhạt bé đến mức khó thấy, nhưng luôn ở đó.

Mẹ là rồng, cha là elf. Nửa rồng nằm ở đuôi tóc vàng-đỏ, sắc vàng ấm của mắt phải và độ tròn rất nhẹ ở vai; nửa elf cho eo mảnh, tai nhọn ngắn và chân tóc bạc khói. Không bên nào thắng. Ở thế giới của chúng tôi cô thuộc một trang ngoại truyện đời thường ở trường: hành lang, dãy ghế cạnh cửa sổ, ngọn đèn chưa tắt sau giờ học; ngước lên một chút rồi lại cúi vào sách. Cô có mọi khuyết điểm nhỏ của con người — nhát, vụng, hay trốn, dễ gãy — và cũng có mọi phần tốt nhất: dịu dàng, lương thiện, can đảm ngây thơ và sự bướng bỉnh thử lại lần nữa. Vì thế cô xuất hiện khi bạn muốn được yên: thẻ giữ chỗ của chế độ tập trung, khoảnh khắc ô tìm kiếm sáng lên. Hồ sơ đầy đủ: [docs/iris.md](docs/iris.md).

> © ElioXBlaze（晞 / Xi）· Toàn bộ thiết lập, bản vẽ ba góc và minh họa thuộc về tác giả; cấm đăng lại, cải biên, sáng tác phái sinh khi chưa có cho phép bằng văn bản. [docs/copyright.md](docs/copyright.md)
> Nguồn chính thức duy nhất cho hồ sơ, bản vẽ ba góc và điều khoản cấp phép: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (giấy phép độc quyền · bảo lưu mọi quyền). Ibili có **giấy phép bằng văn bản đầy đủ** từ chủ sở hữu: sử dụng, cải biên, sáng tác phái sinh, phân phối lại, cấp phép lại và sử dụng thương mại, không giới hạn số lượng, hạng mục hay kênh.
## Quyết định trong 30 giây

| | | |
|---|---|---|
| **35 mức** tốc độ, 0.0312×–32× | **11 ngôn ngữ** giao diện | **30 phím tắt** |
| **Không vào fullscreen hệ thống**, danmaku còn nguyên | **1 file**, không build, không phụ thuộc | **0** dữ liệu gửi đi |
| **Dự án Gamma**: giảm mạnh tải khi rảnh | **A 5 · D 759**, hết B/C | **996** kiểm tra, không FAIL mới |

Cài đặt không mở cửa sổ nổi riêng mà **nằm ngay trong cửa sổ cài đặt của chính trang**, kèm ô tìm kiếm bao phủ mọi mục.

---

## 4.1.10 mạnh ở đâu

**Hiệu năng, nhẹ đi thật sự** — Năm chu kỳ Gamma: 764 đơn vị mã gom còn **A 5 · D 759**, B/C về 0. Cắt vòng tự khuếch đại «DOM đổi → inject toàn bộ style → Observer lại chạy»: cửa sổ ổn định 30 giây cải thiện **+0.4836** (qua kiểm định phương sai), ghi `--ib-vh` giảm **−77%**; quét layout từ 1100 xuống 2500ms; longtask khi cuộn thật với 60 / 120 / 240 thẻ **đạt cả ba mức**; tự hồi phục khi xóa node style từ ~0,52 giây về **147 / 152ms**, chuyển trang không còn chớp thiếu style. Không hồi quy: 15 bộ lịch sử 15/15, **996 PASS**.

**Chế độ tập trung** — Một tên gọi trên cả 11 ngôn ngữ. Dock bên phải có thêm nút tròn nhân bản từ nút gốc (nằm giữa chế độ tối và Cài đặt), dùng chung hiển thị/ẩn, thứ tự, hover, tooltip, khung xanh chế độ chỉnh sửa và nhảy tới trang cài đặt. Bật là ẩn ngay, quyết định một chiều không hiện lại; thẻ thay dùng câu trung tính «Đã cất đi · giữ tập trung», cả câu lẫn ảnh minh họa đều tùy biến trong Cài đặt. Chặn theo chuyên mục và UP, 15 chuyên mục mặc định.

**Aierlisi（Iris）** — Linh vật của chúng ta: con gái của mẹ rồng và cha elf, đuôi tóc thấp tan từ vàng sang đỏ, mắt tròn khác màu, trái xanh băng và phải vàng ấm. Hai ảnh cắt trong suốt nằm trong `assets/characters/iris/`; tiếng Anh viết Iris, các ngôn ngữ khác phiên âm từ tiếng Trung và thêm（Iris）ở lần giới thiệu đầu. [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) là nguồn duy nhất cho thiết kế, ảnh và cấp phép.

**Cài đặt & giao diện** — Cài đặt xếp lại ba cấp: cấp một 6 nhóm, cấp hai 30 mục mỗi mục chỉ một khối, cấp ba là thẻ với bộ icon nét thống nhất. «Ngôn ngữ giao diện» thành mục riêng, không còn chen trang hội viên; tìm kiếm chỉ chạy khi nhấn Enter hoặc kính lúp, không còn ngắt từng ký tự. Giao diện cổ điển, nút chuyển thanh trên cùng và trang «Giới thiệu & giấy phép» của bên thứ ba bị xóa cả trang; trang Giới thiệu của riêng Ibili (logo, menu kỹ thuật, mã ủng hộ, trang dự án, không gian B站, số nhóm) vẫn nguyên vẹn. Trong chế độ chỉnh sửa mọi nút đều có khung và nhảy đúng trang cài đặt.

**Địa điểm IP** — Trang phát video, thẻ xem trước UP và không gian cá nhân hiển thị tỉnh / quốc gia do chính B站 phát; chỉ đọc thông tin đã có trên trang, không có thì bỏ qua lặng lẽ, không bịa thành phố hay IP thô, không thêm request nào.

**Hai kênh** — Phiên bản `X.Y.Z.N`: chữ số thứ tư bằng 0 là bản chính thức, N>0 là beta thứ N của X.Y.Z. main chỉ phát bản chính thức, preview phát cả chính thức lẫn thử nghiệm; mỗi URL tự khai `@updateURL` / `@downloadURL`, đăng ký link nào thì chỉ cập nhật từ link đó, không lẫn kênh. Người thử nghiệm dùng link preview và báo lỗi trong nhóm QQ **1134860332**.

Và vẫn còn đầy đủ: **35 mức tốc độ** (0,0312×–32×, một nguồn sự thật chung cho menu gốc, phím tắt, nhấn giữ và vùng đóng gói), PiP nền, tìm kiếm không điều hướng, ba连 một chạm, link MP4 không watermark và chụp khung `j`, làm đẹp toàn site với chế độ tối, cử chỉ chạm cấp app, 30 phím tắt, giao diện 11 ngôn ngữ, **0 dữ liệu gửi đi**, cài đặt chỉ lưu trên máy.

### Ba bản chính thức gần nhất

- **4.2.10.0** — **Stable · settings recovery & update-notice fix**: no longer overwrites user settings with defaults when the script manager storage is empty after an update or channel switch; snapshots legacy localStorage keys to `ib.recovery.*` and adds a "Restore last settings" maintenance action. The bottom-left version reminder no longer depends on the settings module being ready.
- **4.2.9.0** — **正式版 · 命名统一与资源归位**：全项目按一套命名规范重整 （`assets/locales/` / `assets/scenes/{full,thumbs}/` / `assets/characters/{iris,figures}/` / `docs/`）；所有静态素材与 11 语语言包全部托管在 **main 稳定分支**，preview 先行分支只保留一个主脚本；资源主根改指 `@main`，另有不可变 tag 与 GitHub contents 双备根；旧存档素材 URL 由脚本内兼容层自动重定位，设置不会回退。main 与 preview 双通道同源发布，仅订阅地址不同。
- **4.2.7.0** — **Cân bằng trạng thái phát chạm ba lần / chính thức**: Chạm ba lần toàn màn hình không còn làm đổi trạng thái phát: lần chạm đầu ghi lại trạng thái gốc, sau khi chuyển toàn màn hình chỉ bù thêm một lần phát/tạm dừng khi cần — tổng số lần lật chẵn nên trạng thái phát trở về nguyên dạng. Ba lần kiểm tra phù hợp với cú đúp có độ trễ của B站.
- **4.2.2.0** — **Đêm trăng độ phân giải cao / chính thức**: thay cả hai ảnh nền bằng bản tải lại của chủ sở hữu tại đường dẫn `.jpg` gốc (2496×1664 / 1248×832). Vì CDN từ chối xóa bộ nhớ đệm của tag cũ, dùng tag mới `v4.2.2.0-assets` để ảnh nền trong script cũng được cập nhật. Không nhúng base64, không đổi tính năng.
- **4.2.1.0** — **Ảnh nền đêm trăng / chính thức**: tác phẩm «Mặt nước đêm trăng» của Aierlisi được thêm vào danh sách nền trang chủ & tìm kiếm vàlà **mặc định của trang tìm kiếm**; hiển thị đầu README. Tải từ `assets/scenes/` qua bộ nhớ đệm repo, không nhúng base64. Không đổi tính năng.
- **4.2.0.0** — **Ảnh mới / chính thức**: vẽ lại cả hai ảnh cắt trong suốt theo tạo hình mới (giữ nguyên đường dẫn và tên tệp), đồng bộ giới thiệu 11 ngôn ngữ và hồ sơ nhân vật; sửa nhãn tiếng Anh `Study Mode` → `Focus Mode`; gốc tài nguyên ghim vào tag `v4.2.0.0-assets` để tránh cache ảnh cũ của CDN. Không đổi tính năng.
- **4.1.10.0** — Kết thúc dự án Gamma: giảm mạnh tải khi rảnh, hết cửa sổ thiếu style khi chuyển trang, chế độ tập trung 11 ngôn ngữ cùng nút Dock, bỏ giới hạn quét thẻ, cài đặt ba cấp làm lại, địa điểm IP ở ba nơi. main và preview đồng bộ, 996 kiểm tra không FAIL mới.
- **4.1.9.0** — Đặt tên và bảo vệ Aierlisi（Iris）: đổi thư mục `assets/iris/`, phiên âm mười ngôn ngữ, thêm [hồ sơ nhân vật](docs/iris.md) và [thông báo bản quyền](docs/copyright.md), bảo vệ hình ảnh bằng giấy phép độc quyền tại [kho Iris](https://github.com/ElioXBlaze/Iris-Aierlisi).
- **4.1.8.0** — Đặt tên và làm lại chế độ tập trung (nút Dock gốc, ẩn tức thì, tùy biến câu chữ và ảnh), số phiên bản bốn đoạn và phát riêng main / preview, thêm hướng dẫn người thử nghiệm và số nhóm vào README 11 ngôn ngữ.

---

## Xem cái này trước

### ① Phát: đủ bàn phím, đủ tốc độ, không mất danmaku
Tự động phát thử bật tiếng trước; nếu trình duyệt chặn thì tắt tiếng và trả lại tiếng ở lần chạm đầu. **35 mức tốc độ mở rộng**, nhấn giữ 2× tạm thời, khóa, chỉnh từng nấc và ghi nhớ. `F` chỉ chuyển tiếp nút «toàn màn hình web» của chính Bilibili; fullscreen hệ thống luôn bị chặn vì vào đó là mất danmaku, thanh điều khiển và cử chỉ nhấn giữ. Phát nền và PiP bật theo dò năng lực.

### ② Cảm ứng: giống app, không giống web
Mọi cử chỉ làm ở tầng web, không giao video cho trình phát hệ thống. Nhấn giữ 2× tạm, giữ để khóa, vuốt lên tăng nấc / vuốt xuống mở khóa, nửa trái chỉnh độ sáng, nửa phải chỉnh âm lượng trang; vuốt ngang nhường cho tua nhanh gốc. Thanh HUD dọc dạng viên thủy tinh 0–100% đi theo chủ đề và không che giữa màn hình.

### ③ Trang chủ do bạn quyết
**×** góc phải dưới = «không quan tâm» một chạm + báo chính thức, thẻ biến mất ngay. **＋** góc trái dưới ghi vào danh sách chặn của bạn và **chỉ thực sự chặn khi bật chế độ học**. `b` ba tác vụ một chạm, `g` chế độ học, `r` làm mới gợi ý và chỉ báo thành công khi thẻ đổi thật.

### ④ Thay da toàn trang, cài đặt cũng tìm được
Trang chủ, tìm kiếm, chuyên mục, động thái, không gian, xem sau, yêu thích được xếp lại cùng lúc: thanh trên và Dock, lưới thẻ, hình nền và kính mờ, chế độ trang tìm kiếm. Màu chủ đề mặc định `#22c55e`, sáng / tối chuyển được. Cài đặt **gộp hoàn toàn vào cửa sổ cài đặt gốc của trang**, kiến trúc 3 cấp, ô «Tìm cài đặt» phía trên nhảy thật tới kết quả.

### ⑤ 11 ngôn ngữ, hỏi ngay lần mở đầu
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

Khởi động đầu: carousel chào → chọn ngôn ngữ → hộp ủng hộ một lần → đóng đi không tự hiện lại. Đổi bất kỳ lúc nào trong cài đặt; chọn xong tự tải lại một lần và đưa bạn về cửa sổ cài đặt.

> Tầng này chỉ quản lý văn bản giao diện của Ibili. Ngôn ngữ trang Bilibili, tiêu đề video / tên UP / bình luận là nội dung và cài đặt riêng của Bilibili; script không dịch, không sửa.

### ⑥ Link thẳng không watermark và chụp khung
Trang phát liệt kê link MP4 thẳng không watermark của video hiện tại (chỉ đọc luồng gốc mà trang có quyền phát). `j` chụp khung một chạm (tự dò nhiễm canvas, cạnh dài tối đa 1920).

---

## Cài đặt

Ibili là **userscript một file duy nhất**, cài được trên điện thoại, máy tính bảng và trình duyệt máy tính; khác nhau chỉ ở «trình duyệt nào + trình quản lý script nào». Hãy luôn vào **`www.bilibili.com`** (`m.bilibili.com` chỉ dùng được một phần).

### iOS / iPadOS: Stay + Safari
1. Cài **Stay** từ App Store, bật trong «Cài đặt → Safari → Tiện ích mở rộng» và cho phép trên `www.bilibili.com`;
2. Stay → User scripts → `+` góc phải trên → «Nhập từ liên kết», dán URL bên dưới; **kiểm tra công tắc script đã bật**;
3. Trong Safari, «Kích cỡ / aA» bên trái thanh địa chỉ → «Yêu cầu trang web dành cho máy tính», giữ nguyên `www.bilibili.com`;
4. Tải lại Bilibili; lần đầu sẽ hỏi chọn ngôn ngữ.

### Android: Edge + Stay (khuyến nghị) / Via (nhẹ)
**Cách A · Microsoft Edge + Stay**: cài **Microsoft Edge** bản Android → `⋯` → «Tiện ích mở rộng» → vào cửa hàng tiện ích, tìm và cài **Stay** rồi bật. Mở Stay → User scripts → `+` → «Nhập từ liên kết», dán URL; **kiểm tra công tắc script** và bật «Trang web dành cho máy tính / chế độ desktop» trong menu Edge; tải lại.

**Cách B · Trình duyệt Via**: cài **Via** → Cài đặt → «Script» (một số bản gọi «User script / Tiện ích») → Thêm → «Nhập từ liên kết», dán URL; bật script và «Chế độ desktop / yêu cầu trang web dành cho máy tính»; tải lại.

> Via cung cấp ít API `GM_*` hơn Stay. Script dò năng lực: thiếu API nào thì bỏ qua đúng năng lực đó, không màn hình trắng. Quản lý tải xuống, yêu cầu liên trang và vài năng lực khác có thể không dùng được trên Via; phần còn lại chạy bình thường.

### Trình duyệt máy tính
File đơn này cũng chạy trên Chromium / Firefox máy tính cùng trình quản lý userscript (Tampermonkey / Violentmonkey, v.v.); với chuột và bàn phím, cử chỉ chạm đương nhiên không kích hoạt. **Đang lên kế hoạch bản desktop độc lập** cho chuột, bàn phím và màn hình rộng, sẽ tách ra và phát hành riêng.

### URL nhập
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

**Bản ổn định (khuyến nghị)**: URL trên chỉ chứa bản chính thức, sau khi bản thử nghiệm được kiểm chứng.
**Bản tiên phong**: chính thức + thử nghiệm, muốn thử sớm ↓
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```
Cũng có thể tải `Ibili.user.js` của bản tương ứng từ [Releases](https://github.com/ElioXBlaze/Ibili/releases) rồi nhập dạng file.

Siêu dữ liệu: `@run-at document-start`, 11 `@match`, 10 `@connect`, 11 quyền `GM_*`; trình quản lý thiếu API nào sẽ tự hạ cấp, không màn hình trắng.

<!-- IB_TEST_CHANNEL -->
> **Tự cập nhật riêng biệt**: mỗi kênh khai báo `@updateURL` / `@downloadURL` riêng; trình quản lý chỉ kiểm tra URL bạn đăng ký, hai kênh không lẫn nhau.
> **Muốn thử nghiệm?** Người thử nghiệm cài từ liên kết preview bên dưới (URL ổn định chỉ nhận bản chính thức):
> `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
> Bản ổn định hiện tại **4.2.10.0**. Quy tắc: `X.Y.Z.0` = ổn định, `X.Y.Z.N` = beta N.
> Báo lỗi trong nhóm QQ **1134860332** kèm ảnh chụp và kết quả tự kiểm tra.
> Bản này: Chạm ba lần toàn màn hình không còn làm đổi trạng thái phát: lần chạm đầu ghi lại trạng thái gốc, sau khi chuyển toàn màn hình chỉ bù thêm một lần phát/tạm dừng khi cần — tổng số lần lật chẵn nên trạng thái phát trở về nguyên dạng. Ba lần kiểm tra phù hợp với cú đúp có độ trễ của B站. (chính thức 4.2.10.0)

---

## Bảng phím tắt

Mặc định từ nhà máy có **30 phím tắt**, sửa được hết trong «Cài đặt → Đổi phím tắt», kèm công tắc «phím tắt độc quyền». 22 hành động gốc trong trình phát cũng gộp chung một hệ phím.

| 键 | 作用 | 键 | 作用 |
|---|---|---|---|
| `Space` | 播放 / 暂停 | `←` / `→` | 快退 / 快进 |
| `↑` / `↓` | 音量升 / 降 | `m` | 静音 |
| `f` | 网页全屏 | `Shift+F` | 切换填充方式 |
| `[` / `]` | 倍速降 / 升一档 | `b` | 一键三连 |
| `s` | 官方搜索 | `Shift+S` | 浮层搜索 |
| `d` | 弹幕开关 | `c` | 截帧 |
| `g` | Chế độ tập trung | `t` | 宽屏模式 |

---

## Toàn bộ tính năng

**Phát**: tự phát (ưu tiên có tiếng → bị chặn thì tắt tiếng → cử chỉ đầu khôi phục), nhớ âm lượng, 35 tốc độ, nhớ tốc độ, nhấn giữ 2× tạm, phát nền và PiP, link MP4 không watermark, chụp khung bằng `j`.
**Cảm ứng**: nhấn giữ khóa / vuốt lên tăng nấc / vuốt xuống mở khóa, trái sáng phải âm lượng, HUD dọc, vuốt ngang nhường tua nhanh gốc, ngưỡng và thời gian chỉnh được.
**Tìm kiếm**: `s` ô tìm gốc, `Shift+S` lớp nổi (gợi ý, hot search, chuyên mục, không điều hướng).
**Quản trị nội dung**: ba tác vụ một chạm, chế độ học, 15 chuyên mục chặn mặc định và danh sách UP, bảng chuyên mục, × phải dưới «không quan tâm» chính thức, ＋ trái dưới danh sách cục bộ.
**Giao diện**: làm đẹp toàn trang, hình nền và lớp phủ, sáng / tối, màu chủ đề, Dock bên phải, chế độ trang tìm kiếm, chỉnh kính mờ và độ trong, 11 ngôn ngữ, hướng dẫn lần đầu.
**Kỹ thuật và dữ liệu**: tự kiểm tra tạo log chẩn đoán và tự sao chép, ép gắn Dock, xóa cache về mặc định, xuất / nhập toàn bộ cài đặt (tự liệt kê mọi khóa lưu), chọn lại ngôn ngữ / xem lại lời chào.

---

## Giới hạn đã biết

- **Web không chạm được âm lượng hệ thống**: trên thiết bị Apple âm lượng do phím cứng và Trung tâm điều khiển quản lý; thanh bên phải chỉnh tầng âm lượng của trang.
- **Không thể lấp đầy màn hình thật sự**: thanh địa chỉ, thanh tab, thanh cử chỉ dưới là vỏ hệ thống, web không giấu được.
- **Ưu tiên trang chính**: `www.bilibili.com` đủ tính năng, `m.bilibili.com` chỉ một phần; chạy được trên máy tính, bản độc lập đang lên kế hoạch.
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
