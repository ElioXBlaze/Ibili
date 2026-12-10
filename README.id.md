<div align="center">

# Ibili

**Bilibili di ponsel, tablet, dan browser desktop, dibuat ulang dari awal.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　**Bahasa Indonesia**　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Versi saat ini 4.2.10.0 (stable)** · kode GPL-3.0 · maskot © ElioXBlaze, dilarang menyalin ulang atau membuat turunan tanpa izin tertulis · userscript satu berkas

> Stable release **4.2.10.0** — shipped to both `main` (stable) and `preview` (early) channels; they differ only in update frequency.

</div>

## Maskot kami · Aierlisi（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Aierlisi · Air di bawah rembulan (juga wallpaper bawaan halaman pencarian)


Ia bukan sekadar stiker. Ia adalah kelembutan kecil yang keras kepala untuk tetap tinggal di proyek ini sejak awal.

Kuda poni rendah warna perak asap jatuh di bahu, akar abu-abu, ujungnya meleleh dari emas menjadi merah padam. Beberapa helai pendek menempel di pipi, telinga runcing pendek rapat ke rambut. Matanya bulat seperti manusia tapi beda warna — kiri biru es, kanan emas hangat — dan hanya sesaat saat kemampuan aktif pupil kanan menyempit menjadi garis vertikal. Atasan kerah pelaut lengan pendek putih, rok lipit biru muda, kaus kaki panjang, sepatu gesper, dan jepit biru pucat yang hampir tak terlihat, namun selalu ada.

Ibunya naga, ayahnya elf. Separuh naga hidup di ujung rambut emas-merah, emas hangat di mata kanan, dan sedikit kebulatan bahu; separuh elf memberi pinggang ramping, telinga runcing pendek, dan akar rambut perak asap. Tak ada yang menang. Di dunia kami ia ada di halaman samping keseharian sekolah: koridor, deretan dekat jendela, lampu yang masih menyala sepulang sekolah; ia mengangkat mata sebentar lalu kembali ke buku. Ia punya semua kekurangan kecil manusia — pemalu, canggung, suka sembunyi, mudah patah — dan juga yang terbaik: kelembutan, kebaikan, keberanian polos, serta keras kepala untuk mencoba sekali lagi. Karena itu ia muncul saat kamu ingin dibiarkan sendiri: kartu pengganti mode fokus, saat bilah pencarian menyala. Profil lengkap: [docs/iris.md](docs/iris.md).

> © ElioXBlaze（晞 / Xi）· Seluruh setting, lembar model, dan ilustrasi milik penulis; dilarang menyalin, mengadaptasi, atau membuat karya turunan tanpa izin tertulis. [docs/copyright.md](docs/copyright.md)
> Satu-satunya sumber resmi untuk profil, lembar model, dan ketentuan lisensi: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (lisensi proprietari · semua hak dilindungi). Ibili memegang **izin tertulis penuh** dari pemegang hak cipta: penggunaan, adaptasi, turunan, redistribusi, sublicensi, dan penggunaan komersial, tanpa batas jumlah, kategori, maupun kanal.
## Putuskan dalam 30 detik

| | | |
|---|---|---|
| **35 tingkat** kecepatan, 0.0312×–32× | **11 bahasa** antarmuka | **30 pintasan** keyboard |
| **Tak masuk fullscreen sistem**, danmaku utuh | **1 berkas**, tanpa build, tanpa dependensi | **0** data dikirim |
| **Proyek Gamma**: beban saat idle jauh turun | **A 5 · D 759**, tanpa B/C | **996** uji, nol FAIL baru |

Pengaturan bukan jendela mengambang terpisah: **hidup di dalam jendela pengaturan situs sendiri**, lengkap dengan kotak pencarian yang mencakup semua opsi.

---

## Apa yang kuat di 4.1.10

**Performa, benar-benar lebih ringan** — Lima siklus Gamma: 764 unit kode menyusut jadi **A 5 · D 759**, B/C nol. Rantai yang menyalakan dirinya sendiri «DOM berubah → inject seluruh style → observer terpicu lagi» diputus: jendela stabil 30 detik membaik **+0.4836** (lolos variansi), penulisan `--ib-vh` turun **−77%**; pemindaian layout dari 1100 jadi 2500ms; longtask saat scroll sungguhan dengan 60 / 120 / 240 kartu **lolos di ketiga ukuran**; pemulihan saat node style dihapus kembali dari ~0,52 detik ke **147 / 152ms**, berpindah halaman tak lagi berkedip tanpa style. Nol regresi: 15 suite historis 15/15, **996 PASS**.

**Mode fokus** — Satu nama di 11 bahasa. Dock kanan mendapat tombol bulat hasil klon tombol asli (di antara mode gelap dan Pengaturan), dengan visibilitas, urutan, hover, tooltip, bingkai mode edit dan lompat ke pengaturan yang semuanya ikut serta. Aktifkan langsung sembunyikan, keputusan satu arah tak pernah muncul lagi; kartu pengganti memakai kalimat netral «Sudah disingkirkan · tetap fokus», baik teks maupun ilustrasi bisa diganti di Pengaturan. Blokir per分区 dan UP, 15分区 bawaan.

**Aierlisi（Iris）** — Maskot kami: putri dari ibu naga dan ayah elf, kuda poni rendah yang ujungnya meleleh dari emas ke merah, mata bulat beda warna, kiri biru es dan kanan emas hangat. Dua potongan transparan ada di `assets/characters/iris/`; bahasa Inggris menulis Iris, bahasa lain mengalihaksara dari Mandarin dengan（Iris）pada perkenalan pertama. [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) adalah satu-satunya rujukan untuk desain, lembar gambar, dan lisensi.

**Pengaturan & UI** — Pengaturan disusun ulang tiga tingkat: 6 grup tingkat satu, 30 entri tingkat dua yang masing-masing cuma satu blok, kartu tingkat tiga dengan ikon garis seragam. «Bahasa antarmuka» jadi entri sendiri, tak lagi berbagi halaman keanggotaan; pencarian baru jalan saat Enter atau ikon kaca pembesar ditekan, tak lagi memotong setiap ketikan. UI klasik, tombol pengalih bilah atas dan sisa halaman «Tentang & Lisensi» pihak ketiga dihapus seluruh halamannya; halaman Tentang milik Ibili sendiri (logo, menu rekayasa, kode dukungan, beranda proyek, ruang B站, nomor grup) tetap utuh. Di mode edit setiap tombol punya bingkai dan melompat ke halaman pengaturannya.

**Lokasi IP** — Halaman putar video, kartu pratinjau UP dan ruang pribadi menampilkan provinsi / negara yang dikirim resmi oleh B站; hanya membaca info yang sudah ada di halaman, kalau tak ada dilewati diam-diam, tak pernah mengarang kota atau IP mentah, nol request tambahan.

**Dua kanal** — Versi `X.Y.Z.N`: digit keempat 0 berarti rilis, N>0 berarti beta ke-N dari X.Y.Z. main hanya merilis versi stabil, preview merilis stabil + uji coba; tiap URL menyatakan `@updateURL` / `@downloadURL` sendiri, jadi Anda hanya memperbarui dari link yang dipakai berlangganan, tak pernah tercampur. Penguji memakai link preview dan melapor ke grup QQ **1134860332**.

Dan semua ini tetap ada: **35 tingkat kecepatan** (0,0312×–32×, satu sumber kebenaran untuk menu asli, pintasan, tekan lama dan kontrol paketan), PiP latar, pencarian tanpa navigasi, tiga连 satu ketuk, tautan MP4 tanpa watermark dan tangkapan `j`, perombakan seluruh situs dengan mode gelap, gestur sentuh setingkat aplikasi, 30 pintasan, UI 11 bahasa, **0 telemetri**, pengaturan hanya tersimpan di perangkat.

### Tiga rilis stabil terakhir

- **4.2.10.0** — **Stable · settings recovery & update-notice fix**: no longer overwrites user settings with defaults when the script manager storage is empty after an update or channel switch; snapshots legacy localStorage keys to `ib.recovery.*` and adds a "Restore last settings" maintenance action. The bottom-left version reminder no longer depends on the settings module being ready.
- **4.2.9.0** — **正式版 · 命名统一与资源归位**：全项目按一套命名规范重整 （`assets/locales/` / `assets/scenes/{full,thumbs}/` / `assets/characters/{iris,figures}/` / `docs/`）；所有静态素材与 11 语语言包全部托管在 **main 稳定分支**，preview 先行分支只保留一个主脚本；资源主根改指 `@main`，另有不可变 tag 与 GitHub contents 双备根；旧存档素材 URL 由脚本内兼容层自动重定位，设置不会回退。main 与 preview 双通道同源发布，仅订阅地址不同。
- **4.2.7.0** — **Penyeimbangan status putar tiga ketuk / stabil**: Tiga ketuk layar penuh tak lagi mengubah status pemutaran: ketukan pertama mencatat keadaan semula, setelah perpindahan layar penuh ditambahkan satu play/jeda hanya bila perlu — total jumlah balikan genap sehingga pemutaran kembali seperti semula. Tiga pemeriksaan menutup deteksi ketuk ganda tertunda B站.
- **4.2.2.0** — **Malam berbulan resolusi tinggi / stabil**: kedua wallpaper diganti dengan unggahan baru pemilik hak pada path `.jpg` asli (2496×1664 / 1248×832). Karena CDN menolak menghapus cache tag lama, dipakai tag baru `v4.2.2.0-assets` agar wallpaper di dalam skrip ikut diperbarui. Tanpa base64 di skrip, tanpa perubahan fitur.
- **4.2.1.0** — **Wallpaper malam berbulan / stabil**: karya «Air di bawah rembulan» Aierlisi ditambahkan ke daftar wallpaper beranda & pencarian dan menjadi **bawaan halaman pencarian**; ditampilkan di awal README. Dimuat dari `assets/scenes/` lewat cache repo, tanpa base64 di skrip. Tanpa perubahan fitur.
- **4.2.0.0** — **Karya baru / stabil**: kedua potongan transparan digambar ulang sesuai desain baru (path dan nama berkas tetap), teks dan profil disinkronkan dalam 11 bahasa; label menu Inggris `Study Mode` → `Focus Mode` diperbaiki; root aset dikunci ke tag `v4.2.0.0-assets` untuk menghindari cache CDN lama. Tanpa perubahan fitur.
- **4.1.10.0** — Proyek Gamma selesai: beban idle jauh turun, tak ada jendela tanpa style saat pindah halaman, mode fokus 11 bahasa beserta tombol Dock, batas pemindaian kartu dihapus, pengaturan tiga tingkat disusun ulang, lokasi IP di tiga tempat. main dan preview selaras, 996 uji tanpa FAIL baru.
- **4.1.9.0** — Aierlisi（Iris）dinamai dan dilindungi: folder jadi `assets/iris/`, sepuluh bahasa dialihaksarakan, [profil karakter](docs/iris.md) dan [pemberitahuan hak cipta](docs/copyright.md) ditambahkan, gambar dilindungi lisensi proprietari di [repositori Iris](https://github.com/ElioXBlaze/Iris-Aierlisi).
- **4.1.8.0** — Mode fokus dinamai dan dibangun ulang (tombol Dock asli, sembunyi seketika, teks dan ilustrasi khusus), nomor versi empat segmen dan rilis terpisah main / preview, panduan penguji serta nomor grup masuk ke README 11 bahasa.

---

## Lihat yang ini dulu

### ① Pemutaran: keyboard lengkap, semua kecepatan, danmaku tetap ada
Autoplay mencoba bersuara dulu; bila browser menolak, dibisukan lalu suara dikembalikan pada sentuhan pertama. **35 tingkat kecepatan**, tahan sebentar 2× sementara, kunci, naik-turun per tingkat, dan memori. `F` hanya meneruskan tombol «fullscreen web» milik Bilibili sendiri; fullscreen sistem selalu dicegah karena di sana danmaku, bilah kontrol, dan gestur tahan hilang semua. Putar latar belakang dan PiP aktif lewat deteksi kemampuan.

### ② Sentuh: terasa seperti aplikasi, bukan web
Semua gestur dibuat di lapisan web; video tidak pernah diserahkan ke pemutar sistem. Tahan 2× sementara, tahan untuk mengunci, geser naik untuk naik tingkat / turun untuk buka kunci, paruh kiri mengatur kecerahan, paruh kanan mengatur volume halaman; geser mendatar diserahkan ke percepatan bawaan Bilibili. HUD vertikal kapsul kaca 0–100% mengikuti tema dan tidak menutup tengah layar.

### ③ Beranda Anda yang menentukan
**×** kanan bawah = «tidak tertarik» satu ketuk + lapor resmi, kartu langsung hilang. **＋** kiri bawah masuk daftar blokir Anda dan **baru benar-benar memblokir saat mode belajar aktif**. `b` tiga aksi sekali ketuk, `g` mode belajar, `r` segarkan rekomendasi dan hanya lapor sukses bila kartu benar berubah.

### ④ Ganti seluruh situs, pengaturan pun bisa dicari
Beranda, pencarian, kategori, dinamika, space, tonton nanti, dan favorit ditata ulang bersama: bilah atas dan Dock, kisi kartu, wallpaper dan kaca buram, mode halaman pencarian. Warna tema bawaan `#22c55e`, terang / gelap bisa ganti. Pengaturan **sepenuhnya menyatu ke jendela pengaturan asli situs**, arsitektur tiga tingkat, kotak «Cari pengaturan» di atas benar-benar melompat ke hasil.

### ⑤ 11 bahasa, ditanya saat pertama dibuka
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

Pertama kali: carousel sapa → pilih bahasa → dialog dukungan sekali → ditutup tak muncul lagi sendiri. Bisa diganti kapan saja di pengaturan; setelah memilih, halaman dimuat ulang sekali dan Anda kembali ke jendela pengaturan.

> Lapisan ini hanya mengatur teks antarmuka Ibili. Bahasa situs Bilibili, judul video / nama UP / komentar adalah konten dan pengaturan Bilibili sendiri; skrip tidak menerjemahkan atau mengubahnya.

### ⑥ Tautan langsung tanpa watermark dan tangkapan frame
Halaman pemutaran menampilkan tautan MP4 langsung tanpa watermark dari video saat ini (hanya aliran asli yang berhak diputar halaman itu). `j` menangkap frame sekali ketuk (mendeteksi kontaminasi canvas otomatis, sisi terpanjang 1920).

---

## Pemasangan

Ibili adalah **userscript satu berkas** yang bisa dipasang di ponsel, tablet, dan browser desktop; bedanya cuma «browser mana + pengelola skrip mana». Selalu buka **`www.bilibili.com`** (`m.bilibili.com` hanya sebagian fitur).

### iOS / iPadOS: Stay + Safari
1. Pasang **Stay** dari App Store, aktifkan di «Pengaturan → Safari → Ekstensi» dan izinkan di `www.bilibili.com`;
2. Stay → User Scripts → `+` kanan atas → «Impor dari tautan», tempel URL di bawah; **pastikan sakelar skrip menyala**;
3. Di Safari, «Ukuran / aA» kiri bilah alamat → «Minta Situs Desktop», domain tetap `www.bilibili.com`;
4. Muat ulang Bilibili; pertama kali akan diminta memilih bahasa.

### Android: Edge + Stay (disarankan) / Via (ringan)
**Opsi A · Microsoft Edge + Stay**: pasang **Microsoft Edge** versi Android → `⋯` → «Ekstensi» → masuk toko ekstensi, cari dan pasang **Stay** lalu aktifkan. Buka Stay → User Scripts → `+` → «Impor dari tautan», tempel URL; **cek sakelar skrip** dan nyalakan «Situs desktop / mode desktop» di menu Edge; muat ulang.

**Opsi B · Browser Via**: pasang **Via** → Pengaturan → «Skrip» (sebagian versi menyebut «User script / Ekstensi») → Tambah → «Impor dari tautan», tempel URL; aktifkan skrip dan «Mode desktop / minta situs desktop»; muat ulang.

> Via menyediakan lebih sedikit API `GM_*` dibanding Stay. Skrip mendeteksi kemampuan: bila suatu API tidak ada, hanya kemampuan itu yang dilewati — tidak layar putih. Pengelola unduhan, permintaan lintas situs, dan beberapa kemampuan lain mungkin tidak tersedia di Via; sisanya berjalan normal.

### Browser desktop
Berkas tunggal ini juga jalan di Chromium / Firefox desktop bersama pengelola userscript (Tampermonkey / Violentmonkey, dll.); dengan keyboard dan mouse, gestur sentuh tentu tidak terpicu. **Edisi desktop terpisah sedang direncanakan** untuk keyboard, mouse, dan layar lebar; akan dipisah dan dirilis tersendiri.

### URL impor
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

**Stabil (disarankan)**: URL di atas hanya berisi rilis resmi, dinaikkan setelah lulus uji preview.
**Pra-rilis**: resmi + uji coba, untuk mencoba lebih dulu ↓
```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```
Bisa juga mengunduh `Ibili.user.js` versi bersangkutan dari [Releases](https://github.com/ElioXBlaze/Ibili/releases) lalu impor sebagai berkas.

Metadata: `@run-at document-start`, 11 `@match`, 10 `@connect`, 11 izin `GM_*`; bila pengelola kekurangan API, otomatis turun kemampuan tanpa layar putih.

<!-- IB_TEST_CHANNEL -->
> **Pembaruan otomatis terpisah**: setiap kanal punya `@updateURL` / `@downloadURL` sendiri; pengelola hanya memeriksa URL yang Anda langgan, tidak tercampur.
> **Ingin ikut uji coba?** Penguji pasang dari tautan preview di bawah (URL stabil hanya menerima versi final):
> `https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js`
> Rilis stabil saat ini **4.2.10.0**. Aturan versi: `X.Y.Z.0` = stabil, `X.Y.Z.N` = beta N.
> Laporkan masalah ke grup QQ **1134860332** dengan tangkapan layar dan hasil self-check.
> Rilis ini: Tiga ketuk layar penuh tak lagi mengubah status pemutaran: ketukan pertama mencatat keadaan semula, setelah perpindahan layar penuh ditambahkan satu play/jeda hanya bila perlu — total jumlah balikan genap sehingga pemutaran kembali seperti semula. Tiga pemeriksaan menutup deteksi ketuk ganda tertunda B站. (stabil 4.2.10.0)

---

## Ringkasan pintasan

Bawaan pabrik ada **30 pintasan**, semuanya bisa diubah di «Pengaturan → Ubah pintasan», plus sakelar «pintasan eksklusif». 22 aksi resmi di dalam pemutar juga masuk ke sistem tombol yang sama.

| 键 | 作用 | 键 | 作用 |
|---|---|---|---|
| `Space` | 播放 / 暂停 | `←` / `→` | 快退 / 快进 |
| `↑` / `↓` | 音量升 / 降 | `m` | 静音 |
| `f` | 网页全屏 | `Shift+F` | 切换填充方式 |
| `[` / `]` | 倍速降 / 升一档 | `b` | 一键三连 |
| `s` | 官方搜索 | `Shift+S` | 浮层搜索 |
| `d` | 弹幕开关 | `c` | 截帧 |
| `g` | Mode fokus | `t` | 宽屏模式 |

---

## Daftar fitur lengkap

**Pemutaran**: autoplay (bersuara dulu → ditolak jadi bisu → gestur pertama memulihkan), memori volume, 35 kecepatan, memori kecepatan, tahan 2× sementara, putar latar dan PiP, tautan MP4 tanpa watermark, tangkap frame dengan `j`.
**Sentuh**: tahan kunci / geser naik naik tingkat / geser turun buka kunci, kiri terang kanan volume, HUD vertikal, geser mendatar diserahkan ke percepatan bawaan, ambang dan durasi bisa diatur.
**Pencarian**: `s` kotak pencarian asli, `Shift+S` lapisan mengambang (saran, tren, kategori, tanpa navigasi).
**Kelola konten**: tiga aksi sekali ketuk, mode belajar, 15 kategori blokir bawaan dan daftar UP, panel kategori, × kanan bawah «tidak tertarik» resmi, ＋ kiri bawah daftar lokal.
**Antarmuka**: percantik seluruh situs, wallpaper dan lapisan, terang / gelap, warna tema, Dock kanan, mode halaman pencarian, kaca buram dan transparansi bisa diatur, 11 bahasa, panduan pertama.
**Rekayasa dan data**: self-check menyusun log diagnostik dan menyalin otomatis, paksa pasang Dock, hapus cache kembali ke pabrik, ekspor / impor seluruh pengaturan (menghitung semua kunci), pilih ulang bahasa / ulang sapaan.

---

## Batas yang diketahui

- **Web tak bisa mengatur volume sistem**: di perangkat Apple volume dikendalikan tombol fisik dan Control Center; bilah kanan mengatur lapisan volume halaman.
- **Tidak bisa benar-benar memenuhi layar**: bilah alamat, bilah tab, dan bilah gestur bawah adalah cangkang sistem; web tidak bisa menyembunyikannya.
- **Utamakan situs utama**: `www.bilibili.com` lengkap, `m.bilibili.com` sebagian; jalan di desktop, edisi terpisah direncanakan.
- **PiP otomatis**: tanpa gestur pengguna, Apple mewajibkan video lewat `AVPlayerViewController`, lapisan web tidak punya sakelar itu — yang tidak bisa dilakukan dikatakan apa adanya.
- **Jangan jalankan dua skrip percantik bersamaan**: menambah skrip beranda lain akan berebut DOM, sisakan satu saja.

### Pertanyaan umum

**Sudah pasang tapi tak bereaksi?** Cek «minta situs desktop», `www.bilibili.com`, dan sakelar skrip di pengelola.**Ingin kembali ke keadaan awal?** Menu skrip → «Pulihkan pengaturan pabrik (hapus cache)»: pengaturan kustom hilang, sebaiknya ekspor dulu.**Naik versi tidak memunculkan ulang pilihan bahasa atau dialog dukungan.**

---

## Masukan

Cari **1134860332** di QQ untuk bergabung (tanpa tautan lompat). Saat melaporkan bug, lampirkan tangkapan layar dan keluaran self-check agar lebih cepat ditemukan.

---

## Ucapan terima kasih

- [BewlyCat](https://github.com/keleus/BewlyCat) — 界面与交互设计参考项目。
- [BewlyBewly](https://github.com/BewlyBewly/BewlyBewly) — 页面美化与交互范式参考，MIT。
- [Bilibili-Evolved](https://github.com/the1812/Bilibili-Evolved) — 组件化设计思路参考。
- 以及所有在 Greasy Fork 上留下踩坑记录的 B 站脚本作者。

---

## Penafian

Skrip optimalisasi pengalaman menjelajah untuk penggunaan pribadi, tidak berafiliasi dengan Bilibili resmi. Tidak memintas konten berbayar, tidak crack, tidak mengumpulkan atau mengirim data penggunaan. Permintaan jaringan hanya untuk memuat sumber daya halaman dan memanggil API milik Bilibili sendiri. Risiko ditanggung sendiri, patuhi ketentuan platform.

## Lisensi dan batasan

[GPL-3.0](LICENSE) (berubah dari MIT pada 2026-11-29). **Batasan tambahan penulis**: tanpa penggunaan komersial; tanpa redistribusi — bagikan langsung tautan repo ini atau halaman Releases, jangan kemas ulang, unggah ke situs skrip lain, atau buat mirror. Teks lengkap mengikuti [LICENSE](LICENSE).

---

> Karakter 「Aierlisi（Iris）」 — teks dan ilustrasinya — berada di luar lisensi kode; dilarang menyalin ulang atau membuat turunan tanpa izin tertulis. [docs/copyright.md](docs/copyright.md) —— [proyek Iris: kepemilikan & lisensi](https://github.com/ElioXBlaze/Iris-Aierlisi)
