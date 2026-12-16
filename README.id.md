<div align="center">

# Ibili

**Bilibili di ponsel, tablet, dan browser desktop, dibuat ulang dari awal.**

[简体中文](README.md)　·　[繁中(台)](README.zh-TW.md)　·　[繁中(港)](README.zh-HK.md)　·　[English](README.en.md)　·　[日本語](README.ja.md)　·　[한국어](README.ko.md)　·　[Español](README.es.md)　·　[ไทย](README.th.md)　·　[Tiếng Việt](README.vi.md)　·　**Bahasa Indonesia**　·　[Русский](README.ru.md)

**Xi/ElioXBlaze**　·　QQ **1134860332**

**Rilis stabil terbaru: lihat `@version` / Releases** · kode GPL-3.0 · maskot © ElioXBlaze, dilarang menyalin ulang atau membuat turunan tanpa izin tertulis · userscript satu berkas

> Formal versions ship on both `main` and `preview`; test builds ship on `preview` only. Each channel updates independently; see [Versioning](docs/versioning.md).

</div>

## Maskot kami · Aierlisi（Iris）

<p align="center"><img src="assets/scenes/full/moonlight.jpg" alt="Iris" width="720"></p>

> Aierlisi · Air di bawah rembulan (juga wallpaper bawaan halaman pencarian)


Ia bukan sekadar stiker. Ia adalah kelembutan kecil yang keras kepala untuk tetap tinggal di proyek ini sejak awal.

Kuda poni rendah warna perak asap jatuh di bahu, akar abu-abu, ujungnya meleleh dari emas menjadi merah padam. Beberapa helai pendek menempel di pipi, telinga runcing pendek rapat ke rambut. Matanya bulat seperti manusia tapi beda warna — kiri biru es, kanan emas hangat — dan hanya sesaat saat kemampuan aktif pupil kanan menyempit menjadi garis vertikal. Atasan kerah pelaut lengan pendek putih, rok lipit biru muda, kaus kaki panjang, sepatu gesper, dan jepit biru pucat yang hampir tak terlihat, namun selalu ada.

Ibunya naga, ayahnya elf. Separuh naga hidup di ujung rambut emas-merah, emas hangat di mata kanan, dan sedikit kebulatan bahu; separuh elf memberi pinggang ramping, telinga runcing pendek, dan akar rambut perak asap. Tak ada yang menang. Di dunia kami ia ada di halaman samping keseharian sekolah: koridor, deretan dekat jendela, lampu yang masih menyala sepulang sekolah; ia mengangkat mata sebentar lalu kembali ke buku. Ia punya semua kekurangan kecil manusia — pemalu, canggung, suka sembunyi, mudah patah — dan juga yang terbaik: kelembutan, kebaikan, keberanian polos, serta keras kepala untuk mencoba sekali lagi. Karena itu ia muncul saat kamu ingin dibiarkan sendiri: kartu pengganti mode fokus, saat bilah pencarian menyala. Profil lengkap: [docs/iris.md](docs/iris.md).

> © ElioXBlaze（晞 / Xi）· Seluruh setting, lembar model, dan ilustrasi milik penulis; dilarang menyalin, mengadaptasi, atau membuat karya turunan tanpa izin tertulis. [docs/copyright.md](docs/copyright.md)
> Satu-satunya sumber resmi untuk profil, lembar model, dan ketentuan lisensi: [Iris Aierlisi](https://github.com/ElioXBlaze/Iris-Aierlisi) (lisensi proprietari · semua hak dilindungi). Ibili memegang **izin tertulis penuh** dari pemegang hak cipta: penggunaan, adaptasi, turunan, redistribusi, sublicensi, dan penggunaan komersial, tanpa batas jumlah, kategori, maupun kanal.
## Sekilas

| | | |
|---|---|---|
| **35** tingkat kecepatan, 1/180×–32× | **11** bahasa | **30** pintasan |
| **Tanpa layar penuh sistem**, danmaku utuh | **Cari dalam halaman**: saran / tren / kategori | **0** data dikirim |
| **Mode gelap** dan tampilan tema | **Hak anggota** otomatis | **2 kanal** diperbarui terpisah |

Pengaturan bukan jendela mengambang terpisah: **hidup di dalam jendela pengaturan situs sendiri**, lengkap dengan kotak pencarian yang mencakup semua opsi. Wilayah IP dan peningkatan komentar bisa dinyalakan per konteks.

---

## Fitur utama

### ① Pemutaran: keyboard lengkap, semua kecepatan, danmaku tetap ada
Autoplay mencoba bersuara dulu; bila browser menolak, dibisukan lalu suara dikembalikan pada sentuhan pertama. **35 tingkat kecepatan**, tahan sebentar 2× sementara, kunci, naik-turun per tingkat, dan memori. `f` hanya meneruskan tombol «fullscreen web» milik Bilibili sendiri; fullscreen sistem selalu dicegah karena di sana danmaku, bilah kontrol, dan gestur tahan hilang semua. Putar latar belakang dan PiP aktif lewat deteksi kemampuan.

### ② Sentuh: terasa seperti aplikasi, bukan web
Semua gestur dibuat di lapisan web; video tidak pernah diserahkan ke pemutar sistem. Tahan 2× sementara, tahan untuk mengunci, geser naik untuk naik tingkat / turun untuk buka kunci, paruh kiri mengatur kecerahan, paruh kanan mengatur volume halaman; geser mendatar diserahkan ke percepatan bawaan Bilibili. HUD vertikal kapsul kaca 0–100% mengikuti tema dan tidak menutup tengah layar.

### ③ Beranda Anda yang menentukan
**×** kanan bawah = «tidak tertarik» satu ketuk + lapor resmi, kartu langsung hilang. **＋** kiri bawah masuk daftar blokir Anda dan **baru benar-benar memblokir saat mode belajar aktif**. `y` tiga aksi sekali ketuk, `l` mode belajar, `,` segarkan rekomendasi dan hanya lapor sukses bila kartu benar berubah.

### ④ Ganti seluruh situs, pengaturan pun bisa dicari
Beranda, pencarian, kategori, dinamika, space, tonton nanti, dan favorit ditata ulang bersama: bilah atas dan Dock, kisi kartu, wallpaper dan kaca buram, mode halaman pencarian. Warna tema bawaan `#22c55e`, terang / gelap bisa ganti. Pengaturan **sepenuhnya menyatu ke jendela pengaturan asli situs**, arsitektur tiga tingkat, kotak «Cari pengaturan» di atas benar-benar melompat ke hasil.

Mode gelap bukan sekadar sakelar seluruh situs: jam mode terang, gelap hanya di halaman video, warna dasar gelap dan latar gradien warna tema, serta wallpaper terpisah untuk terang / gelap. Cincin warna tema menurunkan seluruh palet kontrol, 34 ikon garis tersemat mengikuti warna tema; kaca buram dan kekuatan blur, indikator segmen cair, animasi / sembunyi otomatis ikon Dock, dan tipografi semuanya punya sakelar sendiri.

### ⑤ 11 bahasa, ditanya saat pertama dibuka
简体中文 · 繁體中文（香港）· 繁體中文（台灣）· English · 日本語 · 한국어 · Español · ไทย · Tiếng Việt · Bahasa Indonesia · Русский

Pertama kali: carousel sapa → pilih bahasa → dialog dukungan sekali → ditutup tak muncul lagi sendiri. Bisa diganti kapan saja di pengaturan; setelah memilih, halaman dimuat ulang sekali dan Anda kembali ke jendela pengaturan.

> Bahasa antarmuka tidak hanya mengatur teks Ibili: skrip juga menerjemahkan 151 string UI situs dan 118 frasa notifikasi, menjelajah 4 lapis DOM (dokumen utama, #ib shadow root, shadow root terbuka lain, iframe asal sama). Hanya konten buatan pengguna (judul video / nama UP / komentar) yang dikecualikan, tidak diterjemahkan atau diubah. Cookie preferensi bahasa dan `<html lang>` tetap ditulis. Kamus UI besar untuk ko / th / vi / id masih salinan bahasa Inggris; tidak memengaruhi halaman pengaturan dan menu.

### ⑥ Tautan langsung tanpa watermark dan tangkapan frame
Halaman pemutaran menampilkan tautan MP4 langsung tanpa watermark dari video saat ini (hanya aliran asli yang berhak diputar halaman itu). `j` menangkap frame sekali ketuk (mendeteksi kontaminasi canvas otomatis, sisi terpanjang 1920).

---

### ⑦ Hak anggota

**Pengingat kupon B-coin**, **klaim kupon otomatis**, **klaim pengalaman harian anggota otomatis**, status keanggotaan dan pemberitahuan, dikumpulkan di satu halaman «Hak anggota». Hanya memakai API resmi B 站; nyalakan yang perlu dan matikan sisanya satu per satu.

### ⑧ Pencarian, penyesuaian rinci dan data

`s` membuka kotak pencarian asli, `Shift+S` panel mengambang dengan saran / tren / kategori. Penyeimbang volume lokal, rotasi / cermin / sinkron gambar–suara, cahaya sekitar pemutar; peningkatan komentar, filter dinamika lama, favorit diatur sesuai aturan dan disinkronkan setelah triple-action; wilayah IP hanya membaca info yang sudah ada di halaman; ditambah pencarian tanpa personalisasi, blokir iklan, pembersihan tautan, kompatibilitas navigasi beranda lama, dan ekspor / impor / reset pengaturan. Semua punya sakelar sendiri, tidak digabung, tidak menyala semua secara bawaan.
## Pemasangan

<!-- IB_INSTALL_CHOOSER -->

Ibili punya dua jalur pemasangan karena dua paket ini dipasang berbeda: **userscript adalah satu berkas `.user.js`** yang dimuat lewat pengelola userscript (Tampermonkey / Stay / Via), sama seperti skrip油猴, dan jalan di ponsel, tablet, serta desktop; **ekstensi adalah paket MV3** (`.crx` / `.zip`) yang dimuat sebagai ekstensi browser di Edge / Chrome desktop. Keduanya tidak saling bergantung, pilih satu; fitur disesuaikan dengan kemampuan platform. Selalu buka **`www.bilibili.com`** (situs desktop); `m.bilibili.com` hanya menyediakan sebagian fitur.

| Tombol / format | Lingkungan | Panduan |
|---|---|---|
| `.user.js` stabil | Ponsel / tablet / browser desktop + pengelola userscript (Stay / Tampermonkey / Violentmonkey) | Panduan userscript: iOS / iPadOS, Android, desktop |
| `.user.js` pratinjau | Perangkat sama; untuk mencoba fitur lebih dulu dan ikut uji coba | Panduan yang sama; lihat blok kanal uji di akhir |
| `.crx` sideload | Edge / Chrome desktop di Windows / macOS, perlu Mode pengembang | Panduan ekstensi: Edge / Chrome desktop |
| `.zip` untuk toko | Hanya untuk kirim dan tinjau di toko, bukan pasang manual | Panduan ekstensi: desktop (catatan berkas) |

### Userscript (satu `.user.js`)

#### Tombol dan URL langganan

> **Pengembang dan yang ingin ikut uji coba: pilih PREVIEW.** Kanal stabil hanya berisi rilis resmi; versi uji hanya ada di preview. Dua kanal diperbarui terpisah dan tidak tercampur.

Ada tiga jenis kontrol: `SOURCE` membuka teks skrip (beberapa ekstensi browser bisa memasang skrip langsung dari sumber); `DOWNLOAD` mengambil `.user.js` untuk «Impor dari berkas» pengelola; dua kotak teks di bawah adalah URL langganan — klik tombol salin di pojok kanan atas, tempel ke «Impor dari tautan», lalu pengelola memeriksa `@updateURL` sendiri. Di setiap baris, kiri = pratinjau, kanan = stabil: pratinjau = resmi + uji coba, stabil = resmi saja.

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js"><img src="assets/badges/btn-preview-source.svg" alt="btn-preview-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/preview-v4.3.4.0/Ibili.user.js"><img src="assets/badges/btn-preview-download.svg" alt="btn-preview-download.svg" height="52"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js"><img src="assets/badges/btn-stable-source.svg" alt="btn-stable-source.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/latest/download/Ibili.user.js"><img src="assets/badges/btn-stable-download.svg" alt="btn-stable-download.svg" height="52"></a>
</p>

URL langganan stabil (disarankan)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/main/Ibili.user.js
```

URL langganan pratinjau (resmi + uji coba)

```
https://raw.githubusercontent.com/ElioXBlaze/Ibili/preview/Ibili.user.js
```

**Pilih sesuai tujuan** (tombol mana memasang versi apa)

1. **Versi resmi, pengelola bisa impor dari URL** → salin kotak «URL langganan stabil» → «Impor dari tautan»; selanjutnya diperbarui otomatis.
2. **Versi resmi, ingin berkasnya** → klik `STABLE · DOWNLOAD` → `Ibili.user.js` → «Impor dari berkas».
3. **Ekstensi bisa pasang dari sumber** → klik `STABLE · SOURCE` lalu serahkan sumber yang terbuka.
4. **Coba fitur baru atau bantu uji coba** → salin kotak «URL langganan pratinjau» atau klik `PREVIEW · DOWNLOAD`; versi uji hanya di kanal ini.
5. **Hanya ingin baca kode** → dua `SOURCE` adalah teks pratinjau dan stabil.

#### iOS / iPadOS: Stay + Safari

> Siapkan URL atau berkas lewat «Pilih sesuai tujuan» di atas dulu, lalu ikuti langkah di bawah.

1. Pasang **Stay** dari App Store, aktifkan di «Pengaturan → Safari → Ekstensi» dan izinkan di `www.bilibili.com`;
2. Stay → User Scripts → `+` kanan atas → «Impor dari tautan», tempel URL dari «Tombol dan URL langganan»; **pastikan sakelar skrip menyala**;
3. Di Safari, «Ukuran / aA» kiri bilah alamat → «Minta Situs Desktop», domain tetap `www.bilibili.com`;
4. Muat ulang Bilibili; pertama kali akan diminta memilih bahasa.

#### Android: Edge + Stay (disarankan) / Via (ringan)

> Siapkan URL atau berkas lewat «Pilih sesuai tujuan» di atas dulu, lalu ikuti langkah di bawah.

**Opsi A · Microsoft Edge + Stay**: pasang **Microsoft Edge** versi Android → `⋯` → «Ekstensi» → masuk toko ekstensi, cari dan pasang **Stay** lalu aktifkan. Buka Stay → User Scripts → `+` → «Impor dari tautan», tempel URL dari «Tombol dan URL langganan»; **cek sakelar skrip** dan nyalakan «Situs desktop / mode desktop» di menu Edge; muat ulang.

**Opsi B · Browser Via**: pasang **Via** → Pengaturan → «Skrip» (sebagian versi menyebut «User script / Ekstensi») → Tambah → «Impor dari tautan», tempel URL dari «Tombol dan URL langganan»; aktifkan skrip dan «Mode desktop / minta situs desktop»; muat ulang.

> Via menyediakan lebih sedikit API `GM_*` dibanding Stay. Skrip mendeteksi kemampuan: bila suatu API tidak ada, hanya kemampuan itu yang dilewati — tidak layar putih. Pengelola unduhan, permintaan lintas situs, dan beberapa kemampuan lain mungkin tidak tersedia di Via; sisanya berjalan normal.

#### Browser desktop

> Gunakan «Pilih sesuai tujuan» di atas dulu; di desktop juga bisa memakai ekstensi di bagian berikutnya.

Berkas tunggal ini juga jalan di Chromium / Firefox desktop bersama pengelola userscript (Tampermonkey / Violentmonkey, dll.);  Dengan keyboard dan mouse, gestur sentuh tidak aktif. Untuk versi terpaket, lihat bagian berikutnya.

### Ekstensi (paket MV3)

#### Tombol

<p align="center">
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0.crx"><img src="assets/badges/btn-crx-download.svg" alt="btn-crx-download.svg" height="52"></a>
  <a href="https://github.com/ElioXBlaze/Ibili/releases/download/dist-v4.3.4.0/Ibili-4.3.4.0-Extension-Store.zip"><img src="assets/badges/btn-zip-download.svg" alt="btn-zip-download.svg" height="52"></a>
</p>

Kedua tombol adalah tautan langsung ke berkas Release, klik langsung mengunduh: `CRX · DOWNLOAD` paket sideload, `ZIP · DOWNLOAD` paket kirim ke toko (**bukan untuk pasang manual**). Pasang manual hanya pakai CRX: unduh, aktifkan Mode pengembang, ubah `.crx` jadi `.zip`, ekstrak ke folder tetap, lalu «Muat ekstensi yang dibongkar» ke folder berisi `manifest.json`. CRX bertanda tangan sendiri tidak diperbarui otomatis; tiap versi baru harus diunduh dan dimuat ulang.

#### Edge / Chrome desktop: CRX

<!-- IB_CRX_INSTALL -->
Ekstensi adalah paket MV3 terpisah. Unduh `Ibili-<V>.crx` dari rilis `dist-v<V>` di cabang `dist`; `Ibili-<V>-Extension-Store.zip` adalah paket untuk toko, bukan untuk pasang manual. `<V>` adalah nomor versi empat bagian di halaman Release.

1. Buka `edge://extensions` (Edge) atau `chrome://extensions` (Chrome), lalu aktifkan **Mode pengembang**;
2. Cara paling andal: ubah `.crx` menjadi `.zip`, ekstrak ke folder tetap, pilih **Muat ekstensi yang dibongkar** dan arahkan ke folder berisi `manifest.json`. Chrome baru (116+) dan Edge yang sepadan di Windows / macOS memblokir menyeret `.crx` lokal ke halaman ekstensi; seret hanya berfungsi di versi lama atau sebagian platform, dan Edge juga perlu "Izinkan ekstensi dari toko lain";
3. Konfirmasi lalu muat ulang B 站. CRX bertanda tangan sendiri punya ID berbeda dari ID yang diberi toko: khusus sideload / hosting sendiri, tidak diperbarui otomatis, dan tiap versi baru harus diunduh serta dimuat ulang;
4. Chrome bisa menampilkan "Nonaktifkan ekstensi mode pengembang" setiap kali dibuka; menekan nonaktifkan akan mematikan ekstensi, jadi pilih tetap simpan. Edge lebih toleran terhadap CRX bertanda tangan lokal dan biasanya tetap aktif setelah restart.

#### Edge / Chrome seluler: tidak didukung

> **Jangan pakai CRX di Edge seluler.** Edge stabil Android mendukung ekstensi sejak v134 (Maret 2025), tetapi hanya sekumpulan kecil pilihan Microsoft; Ibili tidak termasuk. Hanya Edge Canary / Beta yang punya opsi pengembang tersembunyi (Setelan → Tentang Microsoft Edge → ketuk nomor build berulang kali → Opsi pengembang → "Extension install by crx") untuk sideload CRX. Jalur ini masih eksperimen: kartu bisa muncul sementara halaman tak berubah, sering disebut "pemasangan palsu". Penyebab yang diketahui antara lain tidak didukungnya perubahan UI browser, bilah alat khusus, atau pintasan; service worker latar yang sering dimatikan Android karena manajemen memori; serta izin dan akses situs yang dibatasi. Paket ini sekitar 19 MB (24 gambar dan 11 paket bahasa tertanam), lebih besar dari ekstensi seluler pada umumnya, tetapi "karena terlalu besar" baru dugaan dan belum diverifikasi per butir. Chrome untuk Android tidak mendukung ekstensi. **Di ponsel dan tablet, pasang userscript (Stay / Via); CRX bukan jalur pemasangan seluler.**

### Tautan dan langganan

URL langganan sudah ada di bagian yang sama dengan tombol userscript; di sini hanya aturan kanal: tiap kanal punya `@updateURL` / `@downloadURL` sendiri, jadi pengelola hanya memeriksa URL yang Anda langgan. Tautan tidak diulang di tempat lain.

Metadata: `@run-at document-start` serta deklarasi `@match` / `@connect` / `GM_*` di header skrip (lihat header untuk daftar terkini). Bila pengelola kekurangan API, otomatis turun kemampuan tanpa layar putih.

<!-- IB_TEST_CHANNEL -->
> **Pembaruan otomatis terpisah**: setiap kanal punya `@updateURL` / `@downloadURL` sendiri; pengelola hanya memeriksa URL yang Anda langgan, tidak tercampur.
> **Ingin ikut uji coba?** Penguji memakai dua tombol PREVIEW atau URL langganan pratinjau di «Tombol dan URL langganan» atas (URL stabil hanya menerima versi final).
> Aturan versi ada di [docs/versioning.md](docs/versioning.md); versi saat ini mengikuti `@version`, bukan angka yang ditulis tetap di sini.
> Laporkan masalah ke grup QQ **1134860332** dengan tangkapan layar dan hasil self-check.

---
## Ringkasan pintasan

Bawaan pabrik **30 pintasan**, semuanya bisa diubah di «Pengaturan → Ikatan tombol», plus sakelar «Pintasan eksklusif» (window capture + `stopImmediatePropagation`) agar tidak berebut tombol dengan skrip lain. 22 aksi bawaan pemutar juga masuk sistem yang sama — ubah pintasan, ringkasan konflik, dan hindari satu ketuk memakai satu sumber kebenaran.

| Tombol | Fungsi | Tombol | Fungsi |
|---|---|---|---|
| `Space` | Putar / jeda | `←` / `→` | Mundur / maju |
| `↑` / `↓` | Naik / turunkan volume | `m` | Bisukan |
| `-` / `=` | Turunkan / naikkan satu tingkat | `,` | Segarkan rekomendasi |
| `f` | Layar penuh web | `Shift+F` | Ganti mode isi layar |
| `Shift+R` | Atur ulang layar penuh | `t` | Mode lebar |
| `【` / `】` | Bagian sebelumnya / berikutnya | `Shift+!` / `Shift+@` | Preset kecepatan 1 / 2 |
| `d` | Nyala / matikan danmaku | `u` | Input danmaku / preset |
| `s` | Pencarian Bilibili | `Shift+S` | Pencarian mengambang |
| `y` | Tiga aksi sekaligus (konfirmasi / cadangan) | `r` | Tiga aksi tahan lama |
| `q` | Suka | `w` | Koin |
| `e` | Favorit | `g` | Ikuti |
| `j` | Tangkap frame | `x` | Buka jendela kecil |
| `l` | Mode fokus | | |

Panel `Shift+S` memuat saran, tren, dan kategori tanpa navigasi; `s` menyerahkan kursor ke kotak pencarian Bilibili. Ketuk tiga kali layar penuh, bilah volume keyboard, dan kecerahan mengikuti jari punya sakelar sendiri di «Gestur / Putar & volume»; mode mengikuti bisa kembali ke rasa lama kapan saja.

---

## Daftar fitur lengkap

**Pemutaran**: autoplay (bersuara dulu → ditolak jadi bisu → gestur pertama memulihkan), memori volume, 35 kecepatan, memori kecepatan, tahan 2× sementara, putar latar dan PiP, tautan MP4 tanpa watermark, tangkap frame dengan `j`.
**Sentuh**: tahan kunci / geser naik naik tingkat / geser turun buka kunci, kiri terang kanan volume, HUD vertikal, geser mendatar diserahkan ke percepatan bawaan, ambang dan durasi bisa diatur.
**Pencarian**: `s` kotak pencarian asli, `Shift+S` lapisan mengambang (saran, tren, kategori, tanpa navigasi).
**Kelola konten**: tiga aksi sekali ketuk, mode belajar, 15 kategori blokir bawaan dan daftar UP, panel kategori, × kanan bawah «tidak tertarik» resmi, ＋ kiri bawah daftar lokal.
**Antarmuka**: percantik seluruh situs, wallpaper dan lapisan, terang / gelap, warna tema, Dock kanan, mode halaman pencarian, kaca buram dan transparansi bisa diatur, 11 bahasa, panduan pertama.Mode gelap menambah jam terang, gelap hanya di halaman video, warna dasar dan wallpaper terpisah; cincin tema menurunkan warna kontrol, dengan blur, indikator cair, dan animasi Dock sebagai sakelar terpisah.
**Rekayasa dan data**: self-check menyusun log diagnostik dan menyalin otomatis, paksa pasang Dock, hapus cache kembali ke pabrik, ekspor / impor seluruh pengaturan (menghitung semua kunci), pilih ulang bahasa / ulang sapaan.

---

### Tambahan fitur

- **Keuntungan VIP**: pengingat / klaim otomatis kupon B-coin, klaim otomatis XP VIP harian, status keanggotaan dan notifikasi (hanya API resmi, dapat diaktifkan terpisah).
- **Pemutar**: penyeimbang keras suara lokal, rotasi / cermin / sinkron audio-video, cahaya ambient di sekitar pemutar mengikuti gambar.
- **Penjelajahan**: peningkatan komentar, modul dan filter halaman dinamika asli, pengatur folder favorit dengan sinkron otomatis setelah tiga aksi.
- **Kompatibilitas**: riwayat beranda asli, pencarian tanpa personalisasi, blokir iklan, pembersihan tautan.
- **Aset**: nol CDN pihak ketiga, aset langsung dari `main`, cache tingkat kontainer (localStorage / IndexedDB), satu pemeriksaan ETag senyap saat mulai, 34 SVG inline disatukan.
- **Kecepatan dan pintasan**: 35 tingkat 1/180×–32× dari satu sumber kebenaran; `j` tangkap bingkai, `l` mode fokus, `,` segarkan rekomendasi. Pintasan mengikuti halaman pengaturan dan tabel bawaan.

## Batas yang diketahui

- **Web tak bisa mengatur volume sistem**: di perangkat Apple volume dikendalikan tombol fisik dan Control Center; bilah kanan mengatur lapisan volume halaman.
- **Tidak bisa benar-benar memenuhi layar**: bilah alamat, bilah tab, dan bilah gestur bawah adalah cangkang sistem; web tidak bisa menyembunyikannya.
- **Utamakan situs utama**: `www.bilibili.com` lengkap, `m.bilibili.com` sebagian; di desktop pakai userscript atau edisi ekstensi (lihat Pemasangan).
- **Batas bahasa**: string UI situs dan frasa notifikasi ada di kamus 11 bahasa; konten pengguna (judul / nama UP / komentar) tidak ditentukan skrip dan segmen bahasa di URL tidak diubah. Kamus UI besar untuk ko / th / vi / id masih salinan bahasa Inggris.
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

---

## Versi dan catatan pembaruan

**Performa, benar-benar lebih ringan** — Lima siklus Gamma: 764 unit kode menyusut jadi **A 5 · D 759**, B/C nol. Rantai yang menyalakan dirinya sendiri «DOM berubah → inject seluruh style → observer terpicu lagi» diputus: jendela stabil 30 detik membaik **+0.4836** (lolos variansi), penulisan `--ib-vh` turun **−77%**; pemindaian layout dari 1100 jadi 2500ms; longtask saat scroll sungguhan dengan 60 / 120 / 240 kartu **lolos di ketiga ukuran**; pemulihan saat node style dihapus kembali dari ~0,52 detik ke **147 / 152ms**, berpindah halaman tak lagi berkedip tanpa style. Nol regresi: 15 suite historis 15/15, **996 PASS**.

**Mode fokus** — Satu nama di 11 bahasa. Dock kanan mendapat tombol bulat hasil klon tombol asli (di antara mode gelap dan Pengaturan), dengan visibilitas, urutan, hover, tooltip, bingkai mode edit dan lompat ke pengaturan yang semuanya ikut serta. Aktifkan langsung sembunyikan, keputusan satu arah tak pernah muncul lagi; kartu pengganti memakai kalimat netral «Sudah disingkirkan · tetap fokus», baik teks maupun ilustrasi bisa diganti di Pengaturan. Blokir per分区 dan UP, 15分区 bawaan.

**Aierlisi（Iris）** — Maskot kami: putri dari ibu naga dan ayah elf, kuda poni rendah yang ujungnya meleleh dari emas ke merah, mata bulat beda warna, kiri biru es dan kanan emas hangat. Dua potongan transparan ada di `assets/characters/iris/`; bahasa Inggris menulis Iris, bahasa lain mengalihaksara dari Mandarin dengan（Iris）pada perkenalan pertama. [Iris 艾尔丽丝](https://github.com/ElioXBlaze/Iris-Aierlisi) adalah satu-satunya rujukan untuk desain, lembar gambar, dan lisensi.

**Pengaturan & UI** — Pengaturan disusun ulang tiga tingkat: 6 grup tingkat satu, 30 entri tingkat dua yang masing-masing cuma satu blok, kartu tingkat tiga dengan ikon garis seragam. «Bahasa antarmuka» jadi entri sendiri, tak lagi berbagi halaman keanggotaan; pencarian baru jalan saat Enter atau ikon kaca pembesar ditekan, tak lagi memotong setiap ketikan. UI klasik, tombol pengalih bilah atas dan sisa halaman «Tentang & Lisensi» pihak ketiga dihapus seluruh halamannya; halaman Tentang milik Ibili sendiri (logo, menu rekayasa, kode dukungan, beranda proyek, ruang B站, nomor grup) tetap utuh. Di mode edit setiap tombol punya bingkai dan melompat ke halaman pengaturannya.

**Lokasi IP** — Halaman putar video, kartu pratinjau UP dan ruang pribadi menampilkan provinsi / negara yang dikirim resmi oleh B站; hanya membaca info yang sudah ada di halaman, kalau tak ada dilewati diam-diam, tak pernah mengarang kota atau IP mentah, nol request tambahan.

**Dua kanal** — Versi `X.Y.Z.N`: digit keempat 0 adalah rilis stabil `X.Y.Z`; digit keempat bukan 0 adalah beta N dari rilis stabil **berikutnya** `X.Y.(Z+1).0`, sehingga nomor versi naik sesuai urutan rilis (lihat [Versioning](docs/versioning.md)). Rilis stabil dikirim ke `main` dan `preview`; versi uji hanya ke `preview`. Tiap URL menyatakan `@updateURL` / `@downloadURL` sendiri, jadi pembaruan hanya dari URL yang Anda langgan. Penguji memakai tautan preview dan melapor ke grup QQ **1134860332**.

Dan semua ini tetap ada: **35 tingkat kecepatan** (0,0312×–32×, satu sumber kebenaran untuk menu asli, pintasan, tekan lama dan kontrol paketan), PiP latar, pencarian tanpa navigasi, tiga连 satu ketuk, tautan MP4 tanpa watermark dan tangkapan `j`, perombakan seluruh situs dengan mode gelap, gestur sentuh setingkat aplikasi, 30 pintasan, UI 11 bahasa, **0 telemetri**, pengaturan hanya tersimpan di perangkat.

> Riwayat rilis lengkap ada di [Releases](https://github.com/ElioXBlaze/Ibili/releases); aturan versi di [docs/versioning.md](docs/versioning.md).

> Ringkasan rilis lama (4.1.10). Versi stabil saat ini: `@version` skrip dan Releases. Riwayat lengkap: Releases. Aturan versi: docs/versioning.md.
