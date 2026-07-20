# Design System & User Flow
## Invitium — Platform Digital Event & Community

| Atribut | Nilai |
|---|---|
| **Dokumen** | Design System & User Flow |
| **Produk** | Invitium v1.0 |
| **Versi** | 1.0 |
| **Tanggal** | Juli 2026 |
| **Disusun oleh** | Senior UI/UX Designer |
| **Dokumen Induk** | Business Analysis · SRS · Software Architecture · Database Design |
| **Arah Visual** | Netral-hangat; konten pengguna yang berwarna |

---

## Daftar Isi

**Bagian A — Design System**

1. [Prinsip Desain](#1-prinsip-desain)
2. [Color Palette](#2-color-palette)
3. [Typography](#3-typography)
4. [Grid & Spacing](#4-grid--spacing)
5. [Component](#5-component)
6. [Navigation](#6-navigation)
7. [Dashboard](#7-dashboard)
8. [Responsive Design](#8-responsive-design)
9. [Aksesibilitas](#9-aksesibilitas)
10. [Motion](#10-motion)
11. [Voice & Tone](#11-voice--tone)

**Bagian B — User Flow**

12. [Register](#12-user-flow--register)
13. [Login](#13-user-flow--login)
14. [Membuat Event](#14-user-flow--membuat-event)
15. [Mengirim Undangan](#15-user-flow--mengirim-undangan)
16. [RSVP](#16-user-flow--rsvp)
17. [Check-in](#17-user-flow--check-in)
18. [Dashboard](#18-user-flow--dashboard)
19. [Catatan Serah Terima](#19-catatan-serah-terima)

---

# BAGIAN A — DESIGN SYSTEM

# 1. Prinsip Desain

## 1.1 Prinsip Utama: Chrome Mundur, Karya Maju

> **Antarmuka Invitium adalah bingkai, bukan lukisan.**

Ini adalah prinsip yang menentukan seluruh keputusan visual berikutnya, dan ia berasal langsung dari posisi produk sebagai "Canva-nya event". Undangan buatan Sinta akan penuh warna, foto prewedding, dan ornamen. Sertifikat seminar Rina akan membawa logo perusahaan. Undangan protokoler Bu Dewi akan mengikuti format resmi instansi.

Bila antarmuka platform juga berwarna kuat, ia akan bertabrakan dengan setiap karya pengguna. Karena itu palet Invitium bersifat **netral-hangat dengan kroma rendah** — cukup hangat agar tidak terasa dingin dan korporat, cukup netral agar tidak pernah bersaing dengan konten.

Konsekuensi praktisnya tegas: warna jenuh hanya muncul pada tiga tempat — aksi utama, status semantik, dan momen perayaan. Selebihnya adalah netral.

## 1.2 Tujuh Prinsip Turunan

| # | Prinsip | Konsekuensi Desain | Sumber |
|---|---|---|---|
| **P1** | **Mobile-first, bukan sekadar responsif** | Setiap layar dirancang pada lebar 360px lebih dahulu; versi desktop adalah perluasan, bukan pengurangan | NFR-US-003 |
| **P2** | **Tamu tidak pernah diminta mendaftar** | Alur tamu tidak memiliki satu pun dinding registrasi; RSVP selesai dalam ≤ 3 ketukan | NFR-US-004, BR-041 |
| **P3** | **Hasil terlihat sebelum komitmen diminta** | Pengguna melihat undangan dengan namanya sendiri sebelum diminta membayar atau bahkan mendaftar | AC-003-1, AC-003-3 |
| **P4** | **Tidak ada pekerjaan yang hilang** | Penyimpanan otomatis di mana-mana; tidak ada dialog "yakin ingin keluar?" yang menakuti | NFR-US-009 |
| **P5** | **Hari-H dirancang untuk kondisi terburuk** | Antarmuka check-in mengasumsikan cahaya silau, satu tangan, tergesa, tanpa sinyal | AD-1, NFR-PF-005 |
| **P6** | **Batas paket adalah tawaran, bukan penolakan** | Kegagalan entitlement menampilkan peluang, bukan jalan buntu — berbeda tegas dari kegagalan izin | §10.1 SAD |
| **P7** | **Bahasa Indonesia yang natural, bukan terjemahan** | Tidak ada "Submit", "Cancel", atau istilah teknis di alur B2C | NFR-US-006 |

## 1.3 Prinsip Kompensasi Merek

Business Analysis mencatat bahwa nama "Invitium" kehilangan kehangatan yang dibawa nama sebelumnya, dan menyatakan bahwa **kompensasinya harus datang dari nada komunikasi, bukan dari nama**.

Design system ini memikul kewajiban itu secara langsung. Kehangatan disuntikkan melalui empat jalur konkret:

1. **Netral hangat, bukan netral dingin** — seluruh abu-abu memiliki undertone amber, bukan biru
2. **Bahasa yang berbicara seperti manusia** — §11 mengatur ini secara rinci
3. **Momen perayaan yang diakui** — publikasi event dan RSVP pertama mendapat perlakuan visual khusus
4. **Ilustrasi bernapas manusia** — keadaan kosong menampilkan orang dan momen, bukan ikon geometris

---

# 2. Color Palette

## 2.1 Filosofi Warna

Palet dibangun dari netral hangat sebagai mayoritas mutlak. Dalam layar tipikal, komposisinya kira-kira:

| Proporsi | Peran | Warna |
|---|---|---|
| ~75% | Permukaan dan latar | Netral 0–100 |
| ~15% | Teks dan ikon | Netral 600–900 |
| ~7% | Aksi dan navigasi aktif | Primary |
| ~3% | Status dan perayaan | Semantik & Accent |

## 2.2 Primary — Indigo Tenang

Indigo bermuatan rendah dipilih karena ia satu-satunya keluarga warna yang terbaca kredibel di kedua ujung spektrum pengguna: cukup lembut untuk undangan pernikahan, cukup serius untuk portal instansi. Biru murni terasa terlalu korporat untuk aqiqah; merah muda atau emas terasa salah tempat untuk rapat dinas.

| Token | Hex | Kontras pada Putih | Penggunaan |
|---|---|---|---|
| `primary-50` | `#F2F1F9` | — | Latar terpilih, sorotan lembut |
| `primary-100` | `#E4E2F3` | — | Latar chip aktif, hover ringan |
| `primary-200` | `#C9C5E8` | — | Batas komponen aktif |
| `primary-300` | `#A69FD6` | — | Ikon dekoratif, mode gelap |
| `primary-400` | `#8078C0` | — | Keadaan nonaktif tombol utama |
| `primary-500` | `#5F55A6` | **6,29:1** ✅ AA | Warna merek, ikon besar |
| `primary-600` | `#4A4189` | **8,72:1** ✅ AAA | **Tombol utama, tautan** |
| `primary-700` | `#393270` | **11,26:1** ✅ AAA | Tekan, teks pada latar terang |
| `primary-800` | `#2B2655` | — | Aksen mode gelap |
| `primary-900` | `#1E1A3C` | — | Latar mode gelap dalam |

**Keputusan:** tombol utama memakai `primary-600`, bukan `primary-500`. Rasio 8,72:1 memberi ruang aman untuk teks putih di atasnya sekaligus melampaui standar AAA — penting karena tombol utama juga dipakai pada aplikasi check-in yang dioperasikan di bawah cahaya silau.

## 2.3 Neutral — Abu Hangat

| Token | Hex | Kontras pada Putih | Penggunaan |
|---|---|---|---|
| `neutral-0` | `#FFFFFF` | — | Permukaan kartu, modal |
| `neutral-50` | `#FAF9F7` | — | **Latar halaman** |
| `neutral-100` | `#F4F2EF` | — | Latar sekunder, baris berselang |
| `neutral-200` | `#E8E5E0` | — | **Garis pemisah, batas** |
| `neutral-300` | `#D6D1CA` | — | Batas input, pemisah tegas |
| `neutral-400` | `#B0A9A0` | 2,33:1 ❌ | **Hanya dekoratif — dilarang untuk teks** |
| `neutral-500` | `#857D73` | 4,06:1 ⚠️ | Teks besar ≥ 24px saja; ikon nonaktif |
| `neutral-600` | `#635C54` | **6,58:1** ✅ AA | **Teks sekunder, label** |
| `neutral-700` | `#47423C` | **9,94:1** ✅ AAA | Teks isi |
| `neutral-800` | `#2E2A26` | — | Judul |
| `neutral-900` | `#1A1714` | **17,85:1** ✅ AAA | **Teks utama, judul besar** |

> ⚠️ **Dua larangan yang wajib dipatuhi.** `neutral-400` gagal seluruh ambang kontras teks (2,33:1) — ia hanya boleh dipakai untuk batas, pemisah, dan ikon dekoratif. `neutral-500` hanya lolos untuk teks berukuran besar (4,06:1, di bawah ambang AA 4,5:1 untuk teks normal). Placeholder input **wajib** memakai `neutral-600`, bukan `neutral-500` — kesalahan yang sangat umum dan langsung melanggar NFR-AC-002.

## 2.4 Semantik

Seluruh nilai di bawah telah diverifikasi memenuhi ambang AA pada latar putih.

| Peran | Token | Hex | Kontras | Penggunaan |
|---|---|---|---|---|
| **Sukses** | `success-600` | `#1F6B4D` | **6,42:1** ✅ | Teks & ikon konfirmasi |
| | `success-500` | `#2E7D5B` | 5,00:1 ✅ | Isian tombol, badge |
| | `success-50` | `#EAF5EF` | — | Latar notifikasi |
| **Peringatan** | `warning-700` | `#8A5200` | **6,39:1** ✅ | **Teks peringatan** |
| | `warning-500` | `#B26A00` | 4,24:1 ⚠️ | Ikon & batas saja, bukan teks kecil |
| | `warning-50` | `#FBF3E7` | — | Latar peringatan |
| **Bahaya** | `danger-600` | `#B3261E` | **6,54:1** ✅ | Teks kesalahan, aksi destruktif |
| | `danger-50` | `#FBEDEC` | — | Latar kesalahan |
| **Informasi** | `info-600` | `#1F6FA8` | **5,39:1** ✅ | Pesan informasional |
| | `info-50` | `#EAF2F8` | — | Latar informasi |

## 2.5 Accent — Emas Perayaan

Satu-satunya warna hangat jenuh dalam sistem, dan penggunaannya dibatasi ketat.

| Token | Hex | Kontras | Aturan |
|---|---|---|---|
| `accent-500` | `#C9922E` | 2,75:1 ❌ | **Isian dan dekorasi saja — dilarang untuk teks** |
| `accent-700` | `#8A6420` | **5,35:1** ✅ | Teks pada momen perayaan |
| `accent-50` | `#FAF3E4` | — | Latar kartu perayaan |

**Momen yang berhak memakai accent — daftar tertutup:**

1. Event berhasil dipublikasikan
2. RSVP pertama masuk
3. Target kehadiran tercapai
4. Sertifikat berhasil diterbitkan massal
5. Event selesai dengan laporan siap

Di luar lima momen ini, accent tidak digunakan. Batasan ini disengaja: warna perayaan yang muncul di mana-mana berhenti terasa seperti perayaan.

## 2.6 Warna Khusus Check-in

Aplikasi check-in memiliki kebutuhan yang tidak dimiliki permukaan lain: dibaca dalam sekejap, di bawah cahaya matahari, oleh petugas yang tergesa.

| Keadaan | Latar | Teks | Kontras | Alasan |
|---|---|---|---|---|
| **Berhasil** | `#0F5132` | `#FFFFFF` | 9,36:1 | Konfirmasi harus terbaca dari sudut mata |
| **Sudah dipindai** | `#8A5200` | `#FFFFFF` | 6,39:1 | Peringatan, bukan kesalahan — perlu dibedakan tegas |
| **Tidak dikenali** | `#B3261E` | `#FFFFFF` | 6,54:1 | Kesalahan sebenarnya |
| **Mode luring** | `#2E2A26` | `#E8B563` | 7,61:1 | Indikator persisten, tidak mengganggu tetapi tidak dapat diabaikan |

Nilai amber mode luring dinaikkan dari `#E0A64D` ke `#E8B563` khusus untuk konteks ini agar melampaui ambang 7:1 — indikator sinkronisasi wajib terbaca di bawah cahaya matahari, dan 6,60:1 tidak cukup.

Ketiga keadaan utama menggunakan **latar penuh layar**, bukan sekadar badge. Petugas harus dapat membaca hasil tanpa memfokuskan pandangan — dan pada antrean 20 tamu per menit, itu bukan kemewahan.

## 2.7 Mode Gelap

Diprioritaskan untuk aplikasi check-in (acara malam hari adalah mayoritas pernikahan Indonesia), opsional untuk permukaan lain.

| Token | Hex | Kontras | Penggunaan |
|---|---|---|---|
| `dark-bg` | `#141210` | — | Latar dasar |
| `dark-surface` | `#211E1B` | — | Kartu |
| `dark-border` | `#3A3531` | — | Pemisah |
| `dark-text` | `#FAF9F7` | **17,76:1** ✅ AAA | Teks utama |
| `dark-primary` | `#A69FD6` | **7,61:1** ✅ AAA | Aksi utama |
| `dark-success` | `#6FCF9A` | **9,85:1** ✅ AAA | Konfirmasi |
| `dark-warning` | `#E0A64D` | **8,66:1** ✅ AAA | Peringatan |
| `dark-danger` | `#F2857C` | **7,49:1** ✅ AAA | Kesalahan |

Mode gelap **tidak** dibuat dengan membalik warna terang. Warna jenuh diringankan dan dikurangi kromanya agar tidak bergetar pada latar gelap — masalah nyata yang muncul bila palet terang dipakai apa adanya.

---

# 3. Typography

## 3.1 Pilihan Typeface

| Peran | Typeface | Alasan |
|---|---|---|
| **Antarmuka** | Inter | Cakupan Latin lengkap, tinggi-x besar (penting untuk keterbacaan mobile), tersedia variabel, netral tanpa terasa dingin |
| **Angka data** | Inter (tabular figures) | Angka lebar sama agar kolom statistik tidak bergoyang saat diperbarui langsung |
| **Konten undangan** | Ditentukan kreator | Ini wilayah karya pengguna — sistem tidak memaksakan (P1) |
| **Cadangan sistem** | Sans-serif sistem | Halaman undangan wajib terbaca sebelum font kustom termuat (NFR-PF-001) |

## 3.2 Skala Tipografi

Rasio 1,2 (minor third) — cukup untuk hierarki jelas tanpa lompatan yang membuat layar mobile terasa sesak.

| Token | Ukuran | Tinggi Baris | Bobot | Jarak Huruf | Penggunaan |
|---|---|---|---|---|---|
| `display` | 40px | 48px | 600 | −0,02em | Angka besar dasbor, layar sambutan |
| `h1` | 32px | 40px | 600 | −0,015em | Judul halaman |
| `h2` | 24px | 32px | 600 | −0,01em | Judul bagian |
| `h3` | 20px | 28px | 600 | 0 | Judul kartu |
| `h4` | 18px | 26px | 600 | 0 | Sub-judul |
| `body-lg` | 17px | 26px | 400 | 0 | Teks utama alur tamu |
| `body` | 15px | 24px | 400 | 0 | Teks utama antarmuka |
| `body-sm` | 13px | 20px | 400 | 0 | Teks bantu |
| `caption` | 12px | 16px | 500 | 0,01em | Label, metadata |
| `overline` | 11px | 16px | 600 | 0,08em | Label bagian (huruf besar) |

**Penyesuaian mobile:** `display` turun ke 32px, `h1` ke 26px, `h2` ke 21px. Ukuran di bawah `h3` tidak berubah — mengecilkannya merugikan keterbacaan tanpa memberi ruang yang berarti.

## 3.3 Tiga Keputusan Tipografi yang Perlu Dijelaskan

**Teks isi antarmuka 15px, bukan 14px.** Ukuran 14px adalah bawaan banyak sistem desain, dan ia terlalu kecil untuk basis pengguna Invitium. Pak Budi berusia 48 tahun; Bu Dewi 44. Mereka bukan pengecualian melainkan segmen inti. Satu piksel tambahan berbiaya hampir nol dan meningkatkan keterbacaan secara nyata bagi mata di atas 40 tahun.

**Alur tamu memakai 17px, bukan 15px.** Tamu membaca undangan di ponsel, sering sambil berjalan, sering dengan satu tangan, dan hampir selalu hanya sekali. Mereka tidak akan belajar antarmuka ini. Teks yang lebih besar mengurangi beban.

**Bahasa Indonesia menuntut toleransi lebar 20%.** Teks Indonesia rata-rata 15–20% lebih panjang daripada padanan Inggrisnya — "Konfirmasi Kehadiran" versus "RSVP" adalah contoh ekstrem. Konsekuensi desain yang wajib dipatuhi: tombol tidak pernah berlebar tetap, label tidak pernah dipotong dengan elipsis pada aksi utama, dan setiap komponen diuji dengan label terpanjang yang mungkin, bukan yang terpendek.

## 3.4 Aturan Penerapan

| Aturan | Ketentuan |
|---|---|
| Panjang baris | 45–75 karakter untuk teks isi; keras dibatasi pada 640px |
| Hierarki | Maksimal 3 tingkat ukuran per layar; lebih dari itu menghilangkan hierarki |
| Bobot | Hanya 400, 500, dan 600; bobot 700 hanya untuk angka dasbor |
| Huruf besar semua | Hanya `overline`; dilarang untuk kalimat |
| Miring | Dilarang untuk antarmuka; diizinkan untuk kutipan ucapan tamu |
| Angka data | Selalu tabular figures agar tidak bergeser saat diperbarui |

---

# 4. Grid & Spacing

## 4.1 Basis 4px

Seluruh jarak, ukuran, dan radius adalah kelipatan 4. Ritme utama adalah 8.

| Token | Nilai | Penggunaan |
|---|---|---|
| `space-0` | 0 | — |
| `space-1` | 4px | Jarak ikon ke label |
| `space-2` | 8px | Jarak dalam komponen padat |
| `space-3` | 12px | Padding tombol vertikal |
| `space-4` | 16px | **Padding kartu, margin mobile** |
| `space-5` | 20px | — |
| `space-6` | 24px | **Jarak antar kartu, padding desktop** |
| `space-8` | 32px | Jarak antar bagian |
| `space-10` | 40px | — |
| `space-12` | 48px | Jarak antar blok besar |
| `space-16` | 64px | Margin atas halaman desktop |

## 4.2 Breakpoint & Kolom

| Breakpoint | Lebar | Kolom | Margin | Gutter | Perangkat Sasaran |
|---|---|---|---|---|---|
| `xs` | 360–599px | 4 | 16px | 16px | **Titik desain utama** |
| `sm` | 600–904px | 8 | 24px | 16px | Ponsel besar, tablet potret |
| `md` | 905–1239px | 12 | 32px | 24px | Tablet lanskap |
| `lg` | 1240–1439px | 12 | 40px | 24px | Laptop |
| `xl` | ≥ 1440px | 12 | auto | 24px | Monitor besar |

**Lebar kontainer maksimum:**

| Jenis Konten | Maksimum | Alasan |
|---|---|---|
| Halaman undangan tamu | 480px | Meniru proporsi ponsel bahkan di desktop — undangan memang dirancang untuk mobile |
| Formulir dan pengaturan | 640px | Panjang baris terbaca |
| Dasbor dan tabel | 1440px | Butuh lebar untuk data |
| Editor desain | Penuh | Kanvas memerlukan seluruh ruang |

Halaman undangan yang dibatasi 480px di desktop layak dijelaskan: undangan dirancang kreator untuk proporsi ponsel. Meregangkannya ke lebar layar akan merusak komposisi setiap template. Membatasinya menjaga karya kreator tampil sebagaimana dirancang — penerapan langsung prinsip P1.

## 4.3 Radius & Elevasi

| Token | Nilai | Penggunaan |
|---|---|---|
| `radius-sm` | 6px | Chip, badge, input kecil |
| `radius-md` | 10px | **Tombol, input, kartu kecil** |
| `radius-lg` | 14px | Kartu, panel |
| `radius-xl` | 20px | Modal, lembar bawah |
| `radius-full` | 9999px | Avatar, pil, tombol melingkar |

Elevasi memakai bayangan hangat (undertone amber), bukan hitam murni — bayangan abu-kebiruan pada latar hangat terlihat kotor.

| Token | Spesifikasi | Penggunaan |
|---|---|---|
| `elev-0` | Tanpa bayangan, batas `neutral-200` | Kartu bawaan — **paling sering dipakai** |
| `elev-1` | `0 1px 2px rgba(26,23,20,0.06)` | Kartu terangkat |
| `elev-2` | `0 4px 12px rgba(26,23,20,0.08)` | Menu tarik-turun, popover |
| `elev-3` | `0 12px 32px rgba(26,23,20,0.12)` | Modal, lembar bawah |
| `elev-4` | `0 20px 48px rgba(26,23,20,0.16)` | Overlay hasil pemindaian |

**Bawaan adalah `elev-0` dengan batas, bukan bayangan.** Antarmuka yang penuh bayangan terasa berat dan membuat konten pengguna tenggelam. Bayangan disimpan untuk elemen yang benar-benar mengambang di atas konten.

---

# 5. Component

## 5.1 Struktur Library

| Tingkat | Isi | Jumlah |
|---|---|---|
| **Primitif** | Tombol, input, label, ikon, avatar, badge, chip, spinner | 8 |
| **Komposit** | Kartu, tabel, modal, lembar bawah, tab, tarik-turun, tooltip, banner, langkah | 9 |
| **Pola** | Keadaan kosong, keadaan memuat, keadaan kesalahan, konfirmasi, penomoran halaman | 5 |
| **Khas Invitium** | Delapan komponen di §5.4 | 8 |

## 5.2 Tombol

| Varian | Isian | Teks | Penggunaan |
|---|---|---|---|
| **Primary** | `primary-600` | Putih | Satu per layar — aksi utama |
| **Secondary** | `neutral-0` + batas `neutral-300` | `neutral-800` | Aksi pendamping |
| **Tertiary** | Transparan | `primary-600` | Aksi tersier, tautan-seperti-tombol |
| **Danger** | `danger-600` | Putih | Hapus, batalkan event |
| **Ghost** | Transparan | `neutral-700` | Ikon toolbar |

| Ukuran | Tinggi | Padding H | Teks | Penggunaan |
|---|---|---|---|---|
| `sm` | 32px | 12px | 13px | Toolbar padat, tabel |
| `md` | 40px | 16px | 15px | **Bawaan** |
| `lg` | 48px | 24px | 17px | **Aksi utama mobile** |
| `xl` | 56px | 32px | 17px | **Check-in — target sentuh besar** |

**Keadaan wajib untuk setiap varian:** normal, hover, tekan, fokus (cincin 2px `primary-400` dengan celah 2px), nonaktif, memuat.

Aturan yang mengikat: **tombol tidak pernah mengecil saat memuat.** Menggantikan label dengan spinner mengubah lebar tombol dan menggeser tata letak — pengguna yang hendak menekan lagi malah menekan hal lain. Spinner muncul di dalam tombol, label tetap ada dengan opasitas dikurangi.

## 5.3 Input

| Komponen | Tinggi | Catatan |
|---|---|---|
| Teks | 44px | Target sentuh minimum terpenuhi |
| Area teks | Min 88px | Dapat diperbesar vertikal |
| Pilihan | 44px | Lembar bawah asli di mobile, bukan tarik-turun kustom |
| Tanggal | 44px | Kalender penuh di mobile |
| Telepon | 44px | Pemilih kode negara terpisah, bawaan +62 |
| Kotak centang / Radio | 24px kotak, target 44px | Area sentuh lebih besar dari visual |
| Sakelar | 32×20px, target 44px | — |

**Anatomi label kesalahan** — mengimplementasikan NFR-US-005:

| Bagian | Isi | Contoh |
|---|---|---|
| Apa yang salah | Kalimat pertama | "Nomor telepon ini sudah terdaftar untuk tamu lain." |
| Apa yang harus dilakukan | Kalimat kedua | "Gunakan nomor lain, atau buka data tamu yang sudah ada." |
| Jalan keluar | Tautan aksi | "Lihat tamu tersebut →" |

Pesan kesalahan yang hanya menyatakan masalah tanpa jalan keluar dianggap cacat, bukan sekadar kurang sempurna.

## 5.4 Komponen Khas Invitium

Delapan komponen berikut tidak ada di sistem desain umum dan lahir langsung dari kebutuhan produk.

### K1 — Kartu RSVP Tamu

Komponen paling penting dalam alur tamu. Dipakai pada halaman undangan.

| Aspek | Spesifikasi |
|---|---|
| Lebar | Penuh dikurangi margin 16px; maksimal 448px |
| Keadaan | Belum merespons · Hadir · Tidak hadir · Ragu · Terkunci (lewat batas waktu) |
| Aksi utama | Tiga tombol besar berdampingan pada layar ≥ 360px |
| Ukuran tombol | Tinggi 56px — sengaja lebih besar dari bawaan |
| Umpan balik | Perubahan keadaan seketika, tanpa memuat ulang halaman |
| Keadaan terkunci | Menampilkan respons sebelumnya dalam mode baca dengan penjelasan singkat |

Tiga tombol ditampilkan bersamaan, bukan sebagai tarik-turun. Ini menghemat satu ketukan dan langsung memenuhi target ≤ 3 ketukan pada P2.

### K2 — Kartu Hasil Pemindaian

Umpan balik check-in. Menempati seluruh layar.

| Aspek | Spesifikasi |
|---|---|
| Waktu tampil | ≤ 1,5 detik dari pemindaian (NFR-PF-005) |
| Latar | Warna keadaan penuh layar (§2.6) |
| Hierarki | Nama tamu 32px → nomor meja 40px → kelompok 15px |
| Durasi | 1,8 detik lalu kembali otomatis ke mode pindai |
| Interupsi | Ketukan di mana saja mempercepat kembali |
| Haptik | Getar pendek untuk berhasil, ganda untuk peringatan |

Nomor meja ditampilkan **lebih besar** dari nama tamu. Alasannya operasional: petugas sudah tahu siapa yang berdiri di depannya; yang perlu ia sampaikan adalah ke mana tamu harus pergi.

### K3 — Indikator Sinkronisasi

Persisten pada aplikasi check-in. Tidak pernah dapat disembunyikan.

| Keadaan | Tampilan | Perilaku |
|---|---|---|
| Tersinkron | Titik hijau + "Tersinkron" | Diam |
| Luring, antrean kosong | Titik amber + "Mode luring" | Diam |
| Luring, ada antrean | Titik amber + "Luring · 47 belum terkirim" | Angka diperbarui langsung |
| Sedang sinkron | Titik berputar + "Mengirim 47…" | — |
| Gagal sinkron | Titik merah + "Gagal — ketuk untuk coba lagi" | Dapat diketuk |

Ini adalah penerapan langsung AC-031-4. Petugas harus dapat mengetahui status tanpa bertanya, karena satu-satunya hal yang lebih buruk daripada kehilangan data adalah tidak mengetahui bahwa data sedang berisiko.

### K4 — Penyelesai Konflik

Muncul ketika sinkronisasi mendeteksi catatan bertabrakan (BR-055).

| Aspek | Spesifikasi |
|---|---|
| Penempatan | Dasbor penyelenggara, bukan aplikasi petugas |
| Isi | Kedua catatan berdampingan: waktu, gerbang, petugas, jumlah orang |
| Aksi | "Ini orang yang sama" · "Ini dua orang berbeda" |
| Bawaan | Tidak ada — pengguna wajib memilih |
| Bahasa | Tidak pernah menyebut kata "kesalahan" |

Tidak adanya pilihan bawaan adalah keputusan sadar. Sistem memang tidak tahu jawabannya, dan berpura-pura tahu dengan memilih bawaan akan menghasilkan angka kehadiran yang salah secara diam-diam.

### K5 — Gerbang Entitlement

Muncul ketika pengguna menyentuh batas paket. Berbeda tegas dari penolakan izin (P6).

| Aspek | Gerbang Entitlement | Penolakan Izin |
|---|---|---|
| Nada | Menawarkan | Menjelaskan |
| Warna | `primary-50` dengan aksen | `neutral-100` |
| Isi | Manfaat fitur + harga + tombol | Alasan + siapa yang dapat membantu |
| Aksi | "Tingkatkan paket" | Tidak ada |
| Fitur terlihat? | **Ya** — terlihat dan dijelaskan | Tersembunyi seluruhnya |

Fitur berbayar tetap terlihat oleh pengguna gratis. Menyembunyikannya berarti pengguna tidak pernah tahu alasan untuk membayar — mengimplementasikan AC-060-4.

### K6 — Meter Kuota

Menampilkan pemakaian terhadap batas paket.

| Ambang | Warna | Perilaku |
|---|---|---|
| 0–74% | `neutral-400` | Diam |
| 75–89% | `warning-500` | Diam |
| 90–99% | `warning-700` | Banner muncul di dasbor |
| 100% | `danger-600` | Aksi penambahan diblokir dengan K5 |

Peringatan pada 90% memenuhi FR-13-006. Ambang 75% tetap tenang secara visual — memperingatkan terlalu dini melatih pengguna mengabaikan peringatan.

### K7 — Pelacak Kemajuan Pekerjaan

Untuk operasi berdurasi panjang: impor tamu, penyebaran undangan, penerbitan sertifikat.

| Aspek | Spesifikasi |
|---|---|
| Tampil | Segera setelah pekerjaan diantrekan |
| Isi | Bar kemajuan + "412 dari 1.000" + estimasi sisa waktu |
| Dapat ditinggalkan | **Ya** — pengguna dapat menutup halaman (AC-056-2) |
| Notifikasi | Saat selesai, melalui dalam-aplikasi dan surel |
| Hasil parsial | Selalu ditampilkan: berhasil, dilewati, gagal |
| Kegagalan | Tautan unduh laporan baris gagal (AC-010-3) |

### K8 — Kartu Momen Perayaan

Satu-satunya komponen yang memakai accent. Muncul pada lima momen di §2.5.

| Aspek | Spesifikasi |
|---|---|
| Latar | `accent-50` |
| Batas | `accent-500` 1px |
| Teks | `accent-700` |
| Animasi | Muncul lembut 240ms; tanpa konfeti, tanpa suara |
| Bertahan | Sampai ditutup pengguna |

Animasi sengaja ditahan. Konfeti terasa menyenangkan pada demo dan melelahkan pada penggunaan kelima. Kehangatan datang dari kata-katanya — "Undangan kamu sudah siap dibagikan" — bukan dari gerakan.

---

# 6. Navigation

## 6.1 Empat Permukaan, Empat Model Navigasi

| Permukaan | Pengguna | Model Navigasi | Alasan |
|---|---|---|---|
| **Web Penyelenggara** | ROLE-03 s.d. 06, 10 | Sidebar (desktop) / bilah bawah (mobile) | Banyak bagian, kunjungan berulang |
| **Halaman Undangan** | ROLE-01 Tamu | Gulir tunggal, tanpa navigasi | Sekali pakai; navigasi hanya menambah beban |
| **Aplikasi Check-in** | ROLE-07 Petugas | Layar tunggal, mode penuh | Satu tugas; segala hal lain adalah gangguan |
| **Konsol Admin** | ROLE-16 s.d. 18 | Sidebar + pencarian global | Padat data, dipakai ahli |

Perbedaan paling tajam ada pada dua permukaan tengah: **halaman undangan dan aplikasi check-in sengaja tidak memiliki navigasi sama sekali.** Keduanya adalah alur tugas tunggal, dan menambahkan menu hanya memberi pengguna kesempatan untuk tersesat dari satu-satunya hal yang perlu mereka lakukan.

## 6.2 Arsitektur Informasi — Web Penyelenggara

```
Invitium
├── Beranda                         Daftar event + aksi cepat
├── Event
│   └── [Event Terpilih]
│       ├── Ringkasan               Dasbor event (§7.2)
│       ├── Undangan
│       │   ├── Desain
│       │   └── Pengiriman
│       ├── Tamu
│       │   ├── Daftar Tamu
│       │   ├── Kelompok
│       │   └── Impor
│       ├── Konfirmasi              RSVP + pertanyaan tambahan
│       ├── Tempat Duduk
│       ├── Hari-H                  Check-in, cadangan cetak, konflik
│       ├── Tiket                   (bila diaktifkan)
│       ├── Hadiah                  (bila diaktifkan)
│       ├── Galeri
│       ├── Sertifikat              (bila diaktifkan)
│       ├── Vendor
│       └── Laporan
├── Kontak                          Buku kontak lintas event
├── Template                        Milik saya + marketplace
├── Komunitas                       (Fase 3)
└── Pengaturan
    ├── Profil
    ├── Workspace & Tim
    ├── Merek
    ├── Paket & Tagihan
    └── Notifikasi
```

**Aturan yang menentukan:** bagian yang belum diaktifkan **tidak ditampilkan sebagai item nonaktif** — ia tidak muncul sama sekali. Penyelenggara aqiqah tidak perlu melihat "Tiket" dan "Sertifikat" berwarna abu sepanjang waktu. Item muncul ketika modulnya diaktifkan, dan pengaktifan tersedia dari satu tempat: Ringkasan → "Tambah kemampuan".

Ini berbeda dari K5 (gerbang entitlement). K5 dipakai ketika fitur **ada di paket lain**; penyembunyian di sini dipakai ketika fitur **tidak relevan untuk jenis event ini** (BR-011).

## 6.3 Navigasi Desktop

| Aspek | Spesifikasi |
|---|---|
| Sidebar | Lebar 264px, dapat diciutkan ke 72px |
| Pemilih event | Di puncak sidebar, dengan pencarian |
| Penanda aktif | Batang 3px `primary-600` + latar `primary-50` |
| Bagian | Dikelompokkan dengan `overline` |
| Pengguna | Pojok kiri bawah, dengan pemilih workspace |

## 6.4 Navigasi Mobile

Bilah bawah dengan **empat item**, bukan lima. Item kelima hampir selalu menjadi tempat pembuangan.

| Item | Ikon | Tujuan |
|---|---|---|
| Beranda | Rumah | Daftar event |
| Tamu | Orang | Tamu event aktif |
| **Hari-H** | Pemindai | **Check-in — menonjol** |
| Lainnya | Menu | Sisa bagian dalam lembar |

Tab "Hari-H" mendapat perlakuan visual menonjol (lingkaran terangkat, `primary-600`) karena ia adalah tugas dengan tekanan waktu tertinggi. Ketika seorang penyelenggara membuka aplikasi pada hari acara dalam keadaan panik, tombol yang ia butuhkan tidak boleh perlu dicari.

## 6.5 Pola Pendukung

| Pola | Ketentuan |
|---|---|
| Remah roti | Hanya ≥ `md`; mobile memakai tombol kembali |
| Pencarian global | `md` ke atas; mobile lewat ikon di beranda |
| Kembali | Selalu ke tingkat induk, tidak pernah ke riwayat peramban |
| Kedalaman | Maksimum 3 tingkat; lebih dalam berarti IA salah |
| Perubahan belum tersimpan | Tidak ada dialog cegatan — semua tersimpan otomatis (P4) |

---

# 7. Dashboard

## 7.1 Tiga Dasbor Berbeda

| Dasbor | Pertanyaan yang Dijawab | Pengguna |
|---|---|---|
| **Beranda Workspace** | "Apa yang perlu perhatian saya hari ini?" | Semua |
| **Ringkasan Event** | "Bagaimana kesiapan acara ini?" | Owner, Co-Host |
| **Mode Hari-H** | "Apa yang sedang terjadi sekarang?" | Owner, Usher |

## 7.2 Ringkasan Event — Anatomi

Urutan blok mengikuti satu logika: **paling mendesak di atas**, bukan paling mudah dihitung.

```
┌────────────────────────────────────────────────────────┐
│ Pernikahan Sinta & Adit          [Terpublikasi]        │
│ Sabtu, 12 September 2026 · 18 hari lagi                │
├────────────────────────────────────────────────────────┤
│ ▸ BLOK 1 — Perlu Perhatian          (muncul bersyarat) │
│   ⚠ 43 tamu belum dikirimi undangan   [Kirim →]        │
│   ⚠ Kuota tamu 92% terpakai           [Tingkatkan →]   │
├────────────────────────────────────────────────────────┤
│ ▸ BLOK 2 — Angka Utama                                 │
│   ┌──────────┬──────────┬──────────┬──────────┐        │
│   │   340    │   187    │    23    │   210    │        │
│   │ Diundang │  Hadir   │  Tidak   │ Estimasi │        │
│   │          │  ▲ 12    │          │  tamu    │        │
│   └──────────┴──────────┴──────────┴──────────┘        │
│   Tingkat respons 61%  ▓▓▓▓▓▓░░░░                      │
├────────────────────────────────────────────────────────┤
│ ▸ BLOK 3 — Kesiapan                                    │
│   ✓ Undangan dirancang    ✓ Tamu diimpor               │
│   ✓ Undangan disebar      ○ Tempat duduk diatur        │
│   ○ Perangkat check-in disiapkan                       │
├────────────────────────────────────────────────────────┤
│ ▸ BLOK 4 — Aktivitas Terbaru                           │
│   Budi Santoso mengonfirmasi hadir · 2 menit lalu      │
│   Angpao Rp500.000 diterima · 15 menit lalu            │
├────────────────────────────────────────────────────────┤
│ ▸ BLOK 5 — Ringkasan Hadiah          (bila aktif)      │
│   Rp12.450.000 dari 34 pemberi        [Rincian →]      │
└────────────────────────────────────────────────────────┘
```

**Keputusan yang membentuk anatomi ini:**

| Keputusan | Alasan |
|---|---|
| Blok "Perlu Perhatian" muncul bersyarat | Blok yang selalu ada dan sering kosong akan diabaikan; blok yang hanya muncul saat ada isi akan dibaca |
| Hitung mundur berupa hari, bukan tanggal saja | "18 hari lagi" memicu tindakan; "12 September" tidak |
| "Estimasi tamu" adalah angka keempat | Ini angka yang menentukan pesanan katering — biaya terbesar acara (BR-044) |
| Checklist kesiapan, bukan persentase | "78% siap" tidak memberi tahu apa yang harus dikerjakan; daftar memberi tahu |
| Aktivitas terbaru diperbarui langsung | RSVP masuk adalah momen menyenangkan; menampilkannya langsung membuat produk terasa hidup |

## 7.3 Mode Hari-H

Aktif otomatis pada hari pelaksanaan. Dasbor berubah bentuk sepenuhnya.

```
┌────────────────────────────────────────────────────────┐
│  ● LANGSUNG        Pernikahan Sinta & Adit    18:42    │
├────────────────────────────────────────────────────────┤
│                                                        │
│              142 / 210                                 │
│              tamu telah hadir                          │
│              ▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░  68%                 │
│                                                        │
├────────────────────────────────────────────────────────┤
│  Gerbang Utama    98 tamu    ● tersinkron              │
│  Gerbang Timur    44 tamu    ● luring · 7 antre        │
├────────────────────────────────────────────────────────┤
│  ⚠ 2 konflik perlu ditinjau          [Tinjau →]        │
├────────────────────────────────────────────────────────┤
│  Laju kedatangan                                       │
│  ▁▂▄▆█▇▅▃▂  puncak 18:15                               │
└────────────────────────────────────────────────────────┘
```

| Aspek | Spesifikasi | Alasan |
|---|---|---|
| Aktivasi | Otomatis pada hari acara | Penyelenggara tidak boleh perlu mencari mode ini |
| Angka utama | 56px, satu-satunya fokus | Dilihat sekilas dari jauh |
| Pembaruan | Langsung, tanpa muat ulang | — |
| Status per gerbang | Selalu terlihat | Perangkat yang berhenti sinkron adalah risiko kehilangan data |
| Konflik | Menonjol, dapat ditindaklanjuti | BR-055 |
| Sesuatu yang lain | **Tidak ada** | Segala hal lain dapat menunggu sampai besok |

Kesediaan menghapus hampir seluruh isi dasbor pada hari acara adalah inti dari prinsip P5. Pada hari-H, penyelenggara tidak butuh laporan — ia butuh mengetahui bahwa semuanya berjalan.

## 7.4 Beranda Workspace

| Blok | Isi | Kondisi |
|---|---|---|
| Aksi cepat | "Buat event baru" menonjol | Selalu |
| Event mendatang | Kartu dengan hitung mundur, diurutkan tanggal terdekat | Ada event aktif |
| Perlu perhatian | Agregasi lintas event | Ada isu |
| Event terbaru selesai | Dengan tautan laporan | Ada event selesai |
| Kuota paket | Meter K6 | Pemakaian > 75% |
| Keadaan kosong | Ilustrasi + tiga template disarankan | Pengguna baru |

Keadaan kosong bagi pengguna baru **tidak** menampilkan tur berpandu. Ia menampilkan tiga template menarik dan satu tombol. Cara tercepat memahami Invitium adalah membuat sesuatu, bukan membaca penjelasan tentang cara membuat sesuatu — dan ini yang menopang target 10 menit pada NFR-US-001.

---

# 8. Responsive Design

## 8.1 Strategi

Bukan "responsif" dalam arti tata letak yang meregang, melainkan **adaptif**: komponen berganti bentuk mengikuti konteks perangkat.

| Elemen | `xs` Mobile | `md` Tablet | `lg` Desktop |
|---|---|---|---|
| Navigasi utama | Bilah bawah 4 item | Sidebar ciut | Sidebar penuh |
| Daftar tamu | Kartu bertumpuk | Tabel 4 kolom | Tabel 7 kolom + panel |
| Editor undangan | Pratinjau penuh + lembar alat | Terbagi 40/60 | Terbagi 30/70 + panel |
| Dasbor | Satu kolom | Dua kolom | Tiga kolom |
| Formulir | Satu kolom | Satu kolom, maks 640px | Dua kolom bila logis |
| Modal | Lembar bawah | Modal terpusat | Modal terpusat |
| Tabel | Kartu | Tabel gulir | Tabel penuh |
| Denah tempat duduk | Baca + panel edit | Kanvas + alat | Kanvas penuh |

## 8.2 Keputusan Mobile yang Menentukan

| Keputusan | Alasan |
|---|---|
| Aksi utama di bagian bawah layar | Zona jangkauan ibu jari; bagian atas adalah wilayah tersulit pada perangkat besar |
| Lembar bawah menggantikan modal | Muncul dari tempat ibu jari berada, dapat ditutup dengan gestur |
| Tabel menjadi kartu, bukan tabel bergulir | Tabel yang digulir horizontal pada ponsel praktis tidak terbaca |
| Kontrol asli untuk tanggal dan pilihan | Pengguna sudah mengenal kontrol perangkatnya; kontrol kustom selalu terasa asing |
| Target sentuh minimum 44px | NFR-AC-005 |
| Jarak antar target minimum 8px | Mencegah salah tekan pada situasi tergesa |

## 8.3 Aturan Per Permukaan

**Halaman undangan tamu** — dirancang hanya untuk mobile. Pada desktop, kontainer dibatasi 480px dan dipusatkan dengan latar netral. Tidak ada tata letak desktop terpisah, karena tidak ada template yang dirancang untuknya.

**Aplikasi check-in** — mobile eksklusif, potret terkunci. Petugas memegang perangkat satu tangan sambil menyapa tamu; lanskap tidak pernah terjadi dalam praktik. Elemen kunci ditempatkan di sepertiga bawah layar.

**Editor desain** — memerlukan minimum 768px untuk pengeditan penuh. Di bawah itu, pengguna memperoleh pengeditan konten (teks, foto, tanggal) tanpa manipulasi tata letak. Ini adalah keterbatasan yang dinyatakan jujur, bukan disembunyikan: pesan yang ditampilkan adalah "Buka di layar lebih besar untuk mengatur tata letak", bukan menu yang membuat pengguna mencari fitur yang tidak ada.

**Dasbor** — berfungsi penuh di seluruh ukuran. Ini tidak dapat ditawar: penyelenggara memantau RSVP dari ponsel jauh lebih sering daripada dari laptop.

## 8.4 Kondisi Nyata yang Wajib Diuji

Pengujian tidak dilakukan hanya pada ukuran layar, melainkan pada kondisi penggunaan sebenarnya:

| Kondisi | Konsekuensi Desain |
|---|---|
| Cahaya matahari langsung | Kontras check-in ≥ 7:1; §2.6 |
| Satu tangan, perangkat besar | Aksi kunci di sepertiga bawah |
| Jaringan lambat | Kerangka pemuatan, bukan spinner kosong |
| Tanpa jaringan | Keadaan luring terdefinisi untuk setiap layar check-in |
| Baterai lemah | Mode gelap mengurangi konsumsi pada layar OLED |
| Ukuran teks sistem 200% | Tata letak tidak boleh rusak |
| Layar retak / sarung tangan | Target sentuh besar, tanpa gestur presisi |

---

# 9. Aksesibilitas

Target: **WCAG 2.1 Level AA** untuk seluruh permukaan; halaman undangan dan alur tamu diperlakukan paling ketat (NFR-AC-001).

| Aspek | Ketentuan | Sumber |
|---|---|---|
| Kontras teks normal | ≥ 4,5:1 — diverifikasi, lihat §2 | NFR-AC-002 |
| Kontras teks besar | ≥ 3:1 | NFR-AC-002 |
| Kontras komponen | ≥ 3:1 untuk batas input dan ikon bermakna | — |
| Target sentuh | ≥ 44×44px | NFR-AC-005 |
| Fokus papan ketik | Terlihat pada seluruh elemen interaktif; cincin 2px | NFR-AC-003 |
| Urutan fokus | Mengikuti urutan visual | — |
| Pembaca layar | Alur tamu diuji penuh | NFR-AC-004 |
| Warna sebagai satu-satunya penanda | **Dilarang** — selalu disertai ikon atau teks | — |
| Gerakan | Dihormati bila pengguna meminta pengurangan gerak | — |
| Zoom | Berfungsi hingga 200% tanpa gulir horizontal | — |

**Aturan yang paling sering dilanggar dan paling penting:** status RSVP tidak pernah dibedakan hanya oleh warna. "Hadir" selalu disertai ikon centang, "Tidak hadir" disertai ikon silang. Sekitar 8% pria memiliki keterbatasan penglihatan warna, dan pada daftar 300 tamu, membedakan hijau dari merah tanpa penanda lain adalah kegagalan fungsional, bukan sekadar ketidaknyamanan.

---

# 10. Motion

| Token | Durasi | Kurva | Penggunaan |
|---|---|---|---|
| `motion-instant` | 100ms | ease-out | Hover, tekan |
| `motion-fast` | 160ms | ease-out | Tarik-turun, tooltip |
| `motion-base` | 240ms | ease-in-out | Modal, lembar, transisi kartu |
| `motion-slow` | 400ms | ease-in-out | Transisi halaman |
| `motion-celebrate` | 600ms | spring lembut | K8 saja |

| Prinsip | Ketentuan |
|---|---|
| Gerakan menjelaskan asal | Lembar bawah naik dari bawah; modal membesar dari pemicunya |
| Tidak ada gerakan tanpa makna | Animasi dekoratif dilarang |
| Angka beranimasi lembut | Statistik RSVP berhitung naik, tidak melompat |
| Hari-H tanpa animasi | Aplikasi check-in memakai perubahan seketika — 1,5 detik terlalu berharga |
| Hormati preferensi | Pengurangan gerak menghilangkan seluruh transisi non-esensial |

---

# 11. Voice & Tone

Bagian ini memikul kewajiban kompensasi merek dari §1.3, dan ia sama mengikatnya dengan spesifikasi warna.

## 11.1 Prinsip Bahasa

| Prinsip | Ya | Tidak |
|---|---|---|
| Berbicara seperti manusia | "Undangan kamu sudah siap dibagikan" | "Undangan berhasil dipublikasikan" |
| Sebut jalan keluar | "Nomornya sudah dipakai tamu lain. Coba nomor lain?" | "Duplikasi data terdeteksi" |
| Hindari istilah teknis di alur B2C | "Daftar tamu" | "Import data guest" |
| Gunakan "kamu" untuk B2C, "Anda" untuk B2B/B2G | Menyesuaikan konteks | Satu sapaan untuk semua |
| Jujur saat gagal | "Pengirimannya gagal. Kami coba lagi otomatis dalam 5 menit." | "Terjadi kesalahan" |
| Ringkas | "12 tamu belum konfirmasi" | "Terdapat 12 orang tamu yang belum memberikan konfirmasi kehadiran" |

## 11.2 Kosakata Baku

| Konsep | Istilah Invitium | Bukan |
|---|---|---|
| Event | Acara (B2C) / Event (B2B) | Kegiatan |
| Guest | Tamu | Undangan, peserta |
| RSVP | Konfirmasi kehadiran | RSVP, respon |
| Check-in | Daftar hadir | Check-in, absensi |
| Gift | Hadiah / Angpao | Gift, sumbangan |
| Template | Desain | Template |
| Workspace | Ruang kerja | Workspace |
| Dashboard | Ringkasan | Dashboard |

Istilah bahasa Inggris dipertahankan hanya bila padanan Indonesianya justru lebih membingungkan bagi pengguna sasaran.

---

# BAGIAN B — USER FLOW

# 12. User Flow — Register

## 12.1 Prinsip Alur

Registrasi adalah gesekan murni — pengguna tidak menginginkannya, ia hanya menginginkan hasilnya. Karena itu alur ini dirancang dengan satu tujuan: **menundanya selama mungkin dan menyelesaikannya secepat mungkin.**

Pengguna dapat menjelajah template, membuka pratinjau, bahkan mulai menyunting sebelum diminta mendaftar (AC-003-3). Permintaan mendaftar baru muncul pada saat menyimpan — ketika pengguna sudah memiliki sesuatu yang layak diselamatkan.

## 12.2 Diagram

```mermaid
flowchart TD
    START([Pengguna ingin menyimpan karya]) --> A1["Layar: Simpan pekerjaan kamu<br/>Pratinjau karya tetap terlihat"]
    A1 --> A2{"Pilih metode"}

    A2 -->|Google| B1["Otorisasi penyedia"]
    B1 --> B2{"Berhasil?"}
    B2 -->|Tidak| B3["Kembali ke pilihan<br/>+ pesan ramah"] --> A2
    B2 -->|Ya| E1

    A2 -->|Nomor telepon| C1["Input nomor · bawaan +62"]
    C1 --> C2["Kirim kode 6 digit"]
    C2 --> C3["Layar kode<br/>tempel otomatis dari SMS"]
    C3 --> C4{"Kode benar?"}
    C4 -->|Salah| C5["Pesan + sisa percobaan"] --> C3
    C4 -->|Kedaluwarsa| C6["Kirim ulang<br/>hitung mundur 60 detik"] --> C3
    C4 -->|Ya| E1

    A2 -->|Email| D1["Input email"]
    D1 --> D2["Kirim tautan verifikasi"]
    D2 --> D3["Layar: Cek email kamu<br/>+ tombol kirim ulang"]
    D3 --> D4{"Tautan dibuka?"}
    D4 -->|Ya| E1
    D4 -->|Belum, 60 detik| D5["Tawarkan ganti ke nomor telepon"] --> C1

    E1["Buat akun + workspace personal<br/>otomatis · DDR-02"] --> E2["Nama tampilan<br/>pra-isi dari penyedia"]
    E2 --> E3["Persetujuan syarat<br/>tercatat + versi · BR-005"]
    E3 --> E4["Karya yang tadi dibuat<br/>otomatis tersimpan"]
    E4 --> END([Kembali ke titik semula<br/>tanpa kehilangan konteks])

    style A1 fill:#F2F1F9
    style END fill:#EAF5EF
```

## 12.3 Rincian Layar

| Layar | Elemen Kunci | Keputusan Desain |
|---|---|---|
| **Ajakan simpan** | Pratinjau karya + 3 tombol metode | Karya tetap terlihat — menegaskan apa yang akan hilang bila pergi |
| **Input nomor** | Kode negara +62 terpilih, papan angka | Papan angka langsung terbuka; satu ketukan lebih sedikit |
| **Input kode** | 6 kotak, tempel otomatis, hitung mundur | Tempel otomatis dari SMS menghemat 6 ketukan |
| **Nama tampilan** | Pra-isi bila tersedia | Bila dari Google, langkah ini otomatis dilewati |
| **Persetujuan** | Kotak centang + tautan dokumen | Tidak pernah dicentang otomatis (BR-005) |

## 12.4 Keadaan Kesalahan

| Kesalahan | Pesan | Jalan Keluar |
|---|---|---|
| Nomor sudah terdaftar | "Nomor ini sudah punya akun." | "Masuk saja →" |
| Kode salah 3× | "Kode belum cocok. Sisa 2 percobaan." | Kirim ulang |
| Akun terkunci (BR-007) | "Terlalu banyak percobaan. Coba lagi dalam 15 menit." | Ganti metode |
| SMS tidak sampai | "Belum menerima kode?" muncul setelah 30 detik | Kirim ulang · ganti ke email |

## 12.5 Ukuran Keberhasilan

| Metrik | Target | Sumber |
|---|---|---|
| Penyelesaian registrasi | ≥ 85% dari yang memulai | — |
| Waktu registrasi | Median ≤ 45 detik | — |
| Kontribusi ke waktu-ke-publikasi | ≤ 1 menit dari 10 menit total | NFR-US-001 |

---

# 13. User Flow — Login

## 13.1 Diagram

```mermaid
flowchart TD
    START([Buka Invitium]) --> A1{"Sesi masih aktif?"}
    A1 -->|Ya| A2{"Token akses valid?"}
    A2 -->|Ya| DASH([Langsung ke Beranda])
    A2 -->|Kedaluwarsa| A3["Perbarui diam-diam<br/>dengan token penyegar"]
    A3 --> A4{"Sesi masih sah?"}
    A4 -->|Ya| DASH
    A4 -->|Dicabut| B1

    A1 -->|Tidak| B1["Layar Masuk"]
    B1 --> B2{"Metode"}
    B2 -->|Google / SSO| C1["Otorisasi penyedia"] --> C2{"Berhasil?"}
    C2 -->|Ya| D5
    C2 -->|Tidak| B3["Pesan + kembali"] --> B1

    B2 -->|Telepon / Email| D1["Input identitas"]
    D1 --> D2{"Akun terkunci? BR-007"}
    D2 -->|Ya| D3["Sisa waktu kunci<br/>+ tawaran pulihkan akun"] --> END2([Berhenti])
    D2 -->|Tidak| D4["Kirim kode sekali pakai"]
    D4 --> D6["Input kode"]
    D6 --> D7{"Benar?"}
    D7 -->|Tidak| D8["Naikkan hitungan gagal<br/>tampilkan sisa percobaan"] --> D6
    D7 -->|Ya| D5["Terbitkan sesi baru<br/>catat sidik perangkat"]

    D5 --> E1{"Perlu faktor kedua?"}
    E1 -->|Ya| E2["Input kode autentikator"] --> E3{"Benar?"}
    E3 -->|Tidak| E2
    E3 -->|Ya| F1
    E1 -->|Tidak| F1{"Ada konteks tertunda?"}

    F1 -->|Ya| F2["Lanjutkan ke tujuan semula"] --> END1([Selesai])
    F1 -->|Tidak| DASH
```

## 13.2 Keputusan Desain

| Keputusan | Alasan |
|---|---|
| **Kode sekali pakai sebagai metode utama, bukan kata sandi** | Pengguna Invitium masuk beberapa kali per tahun. Kata sandi yang jarang dipakai akan dilupakan, dan pemulihan kata sandi adalah alur paling menyakitkan dalam produk apa pun |
| Perbaruan token berlangsung diam-diam | Pengguna tidak pernah melihat layar masuk hanya karena token 15 menit kedaluwarsa |
| Konteks tertunda dipertahankan | Pengguna yang membuka tautan undangan lalu diminta masuk kembali ke tautan itu, bukan ke beranda |
| Akun terkunci menampilkan sisa waktu | "Coba lagi nanti" tanpa angka membuat pengguna mencoba berulang dan memperpanjang penguncian |
| Kata sandi tetap tersedia | Sebagian pengguna organisasi mensyaratkannya; ia tersedia tetapi bukan bawaan |

---

# 14. User Flow — Membuat Event

Alur yang paling menentukan keberhasilan produk. Target: **median 10 menit dari awal sampai terpublikasi** (NFR-US-001, AC-003-4).

## 14.1 Diagram

```mermaid
flowchart TD
    START([Buat Event Baru]) --> A1["Langkah 1 dari 3<br/>Pilih jenis acara"]
    A1 --> A2["12 kartu vertikal bergambar<br/>· BR-010"]
    A2 --> A3["Sistem memuat bidang & modul<br/>sesuai jenis · BR-011"]

    A3 --> B1["Langkah 2 dari 3<br/>Data dasar"]
    B1 --> B2["Nama acara · tanggal · waktu · lokasi"]
    B2 --> B3{"Tanggal di masa lalu?<br/>BR-014"}
    B3 -->|Ya| B4["Koreksi inline, tanpa modal"] --> B2
    B3 -->|Tidak| B5["Simpan otomatis sebagai Draft"]

    B5 --> C1["Langkah 3 dari 3<br/>Pilih desain"]
    C1 --> C2["Galeri template terfilter<br/>sesuai jenis acara"]
    C2 --> C3["★ Pratinjau langsung dengan<br/>nama acara pengguna · AC-003-1"]
    C3 --> C4{"Template berbayar?"}
    C4 -->|Ya, tier tidak mencakup| C5["Gerbang entitlement K5<br/>fitur tetap terlihat"] --> C2
    C4 -->|Tidak| D1

    D1["Editor Undangan"] --> D2["Sunting teks · foto · blok konten"]
    D2 --> D3["Pratinjau langsung ≤ 200ms<br/>NFR-PF-002"]
    D3 --> D4["Simpan otomatis tiap perubahan<br/>P4 · NFR-US-009"]
    D4 --> D5{"Pengguna siap?"}
    D5 -->|Belum| D2

    D5 -->|Ya| E1["Tekan Publikasikan"]
    E1 --> E2{"Kuota event tier cukup?<br/>BR-023"}
    E2 -->|Tidak| E3["K5 gerbang entitlement<br/>event tetap tersimpan"] --> END2([Tetap Draft])
    E2 -->|Ya| E4{"Kelengkapan lolos?<br/>BR-013"}
    E4 -->|Tidak| E5["Daftar bidang kurang<br/>+ tautan langsung ke tiap bidang"] --> B2
    E4 -->|Ya| F1["Terapkan tanda air bila<br/>tier gratis · BR-027"]

    F1 --> F2["★ Kartu perayaan K8<br/>'Undangan kamu sudah siap'"]
    F2 --> F3["Tampilkan tautan + tombol salin"]
    F3 --> F4["Langkah berikutnya disarankan:<br/>Tambah daftar tamu →"]
    F4 --> END1([Terpublikasi])

    style C3 fill:#F2F1F9
    style F2 fill:#FAF3E4
    style END1 fill:#EAF5EF
```

## 14.2 Anggaran Waktu 10 Menit

Target NFR-US-001 dipecah menjadi anggaran per langkah. Ini menjadikannya sasaran yang dapat diuji, bukan aspirasi.

| Langkah | Anggaran | Cara Mencapainya |
|---|---|---|
| Pilih jenis acara | 15 detik | 12 kartu bergambar, tanpa gulir di desktop |
| Data dasar | 90 detik | 4 bidang; pemilih tanggal asli; lokasi dengan saran otomatis |
| Pilih desain | 120 detik | Sudah terfilter sesuai jenis; pratinjau seketika |
| Sunting konten | 300 detik | Template sudah terisi contoh yang masuk akal; pengguna mengganti, bukan mengisi dari kosong |
| Publikasikan | 15 detik | Satu tombol; validasi jelas |
| **Total** | **± 9 menit** | Menyisakan margin |

Baris keempat memuat keputusan paling berpengaruh: **template datang terisi konten contoh, bukan kosong.** Mengganti "Sinta & Adit" dengan nama sendiri jauh lebih cepat — dan jauh kurang menakutkan — daripada menghadapi bidang kosong. Kanvas kosong adalah penyebab pengabaian terbesar pada alat kreatif.

## 14.3 Keadaan Penting

| Keadaan | Perilaku |
|---|---|
| Pengguna menutup di tengah | Semua tersimpan; saat kembali, dilanjutkan dari titik terakhir (AC-003, alur A3) |
| Koneksi terputus | Perubahan ditahan lokal; indikator "belum tersimpan"; kirim ulang otomatis |
| Validasi gagal | Daftar bidang kurang, masing-masing tertaut langsung — bukan pesan umum |
| Kuota habis | Event tetap sebagai draft; tidak ada pekerjaan yang hilang |

---

# 15. User Flow — Mengirim Undangan

## 15.1 Diagram

```mermaid
flowchart TD
    START([Bagian Undangan]) --> A1{"Sudah ada tamu?"}
    A1 -->|Belum| A2["Keadaan kosong:<br/>Impor Excel · Dari kontak · Manual"]
    A2 --> B1

    B1["IMPOR: unggah berkas"] --> B2{"Format dikenali?"}
    B2 -->|Tidak| B3["Tampilkan format didukung<br/>+ unduh berkas contoh"] --> B1
    B2 -->|Ya| B4["Pemetaan kolom<br/>tebakan otomatis, dapat dikoreksi"]
    B4 --> B5["Pratinjau 10 baris pertama"]
    B5 --> B6["Deteksi duplikat · BR-031"]
    B6 --> B7["Ringkasan: 940 valid ·<br/>48 duplikat · 12 bermasalah"]
    B7 --> B8{"Ada duplikat?"}
    B8 -->|Ya| B9["Pilihan: lewati atau perbarui"] --> B10
    B8 -->|Tidak| B10{"Kuota tamu cukup?<br/>BR-023"}
    B10 -->|Tidak| B11["Impor sampai batas +<br/>K5 gerbang · AC-010-6"] --> C1
    B10 -->|Ya| B12["Proses · K7 pelacak kemajuan"]
    B12 --> B13["Hasil + unduh laporan<br/>12 baris gagal · AC-010-3"]

    B13 --> C1["Siapkan pengiriman"]
    C1 --> C2["Pilih penerima:<br/>semua · per kelompok · belum dikirim"]
    C2 --> C3["Susun pesan<br/>variabel {nama} dengan pratinjau nyata"]
    C3 --> C4{"Kuota pesan cukup?<br/>BR-038"}
    C4 -->|Tidak| C5["Sisa kuota + tawaran kredit"] --> END2([Berhenti])
    C4 -->|Ya| C6["Layar konfirmasi:<br/>'Kirim ke 940 tamu?'"]

    C6 --> D1["Antrekan · K7 pelacak"]
    D1 --> D2["Tautan unik per tamu<br/>dibuat · BR-035"]
    D2 --> D3["Kirim bertahap"]
    D3 --> D4{"Status per tamu"}
    D4 -->|Terkirim| D5["Tandai terkirim"]
    D4 -->|Gagal sementara| D6["Coba ulang otomatis<br/>BR-138"] --> D3
    D4 -->|Nomor tidak valid| D7["Tandai untuk dikoreksi<br/>tidak menghentikan sisanya"]

    D5 --> E1["Ringkasan: 921 terkirim ·<br/>19 gagal"]
    D7 --> E1
    E1 --> E2["Aksi lanjutan:<br/>Perbaiki 19 nomor →"]
    E2 --> END1([Selesai])

    style B7 fill:#F2F1F9
    style E1 fill:#EAF5EF
```

## 15.2 Keputusan Desain

| Keputusan | Alasan |
|---|---|
| Pemetaan kolom ditebak otomatis, dapat dikoreksi | Sebagian besar berkas memakai nama kolom yang dapat dikenali; menebak menghemat langkah bagi mayoritas tanpa menghalangi minoritas |
| Ringkasan sebelum konfirmasi | Impor 1.000 tamu tidak dapat dibatalkan dengan mudah; pengguna berhak melihat konsekuensinya lebih dahulu |
| Baris gagal diunduh, bukan ditampilkan | 12 baris muat di layar; 200 baris tidak. Berkas dapat dibuka di alat yang sudah dikenal pengguna |
| Pratinjau pesan memakai data tamu nyata | Melihat "Halo Budi Santoso" jauh lebih meyakinkan daripada "Halo {nama}" |
| Kegagalan tidak menghentikan sisanya | BR-032; nomor bermasalah adalah kondisi normal pada data nyata |
| Aksi lanjutan setelah selesai | "19 gagal" tanpa cara memperbaikinya hanyalah kabar buruk |

---

# 16. User Flow — RSVP

Alur dengan volume tertinggi dalam sistem, dan satu-satunya yang dijalankan pengguna yang tidak memiliki akun.

## 16.1 Diagram

```mermaid
flowchart TD
    START([Tamu ketuk tautan di WhatsApp]) --> A1["Muat halaman ≤ 2,5 detik<br/>NFR-PF-001"]
    A1 --> A2{"Token valid?"}
    A2 -->|Tidak / dicabut| A3["Halaman netral<br/>tanpa bocorkan info · BR-039"] --> END2([Berhenti])
    A2 -->|Ya| A4["Catat pembukaan · BR-037"]

    A4 --> A5{"Event dibatalkan?"}
    A5 -->|Ya| A6["Pemberitahuan pembatalan<br/>menggantikan undangan"] --> END2
    A5 -->|Tidak| B1["★ Undangan tampil<br/>'Kepada Budi Santoso'"]

    B1 --> B2["Tamu menggulir:<br/>sambutan · profil · lokasi ·<br/>rundown · galeri"]
    B2 --> B3["Tombol Konfirmasi mengambang<br/>selalu terlihat di bawah"]

    B3 --> C1{"Batas waktu lewat?<br/>BR-042"}
    C1 -->|Ya| C2["Mode baca + penjelasan singkat"] --> END3([Baca saja])
    C1 -->|Tidak| C3{"Sudah pernah merespons?"}
    C3 -->|Ya| C4["Tampilkan respons sebelumnya<br/>+ opsi ubah"] --> D1
    C3 -->|Tidak| D1["★ KETUKAN 1<br/>Kartu RSVP K1 terbuka"]

    D1 --> D2["★ KETUKAN 2<br/>Pilih: Hadir · Tidak · Ragu"]
    D2 --> E1{"Pilihan?"}

    E1 -->|Tidak hadir| E2["Tawarkan kirim ucapan"] --> F1
    E1 -->|Hadir| E3["Jumlah orang<br/>bawaan 1, stepper"]
    E3 --> E4{"Dalam kuota?<br/>BR-033"}
    E4 -->|Tidak| E5["Tampilkan kuota tersedia<br/>koreksi inline"] --> E3
    E4 -->|Ya| E6{"Ada pertanyaan tambahan?"}
    E6 -->|Ya| E7["Formulir singkat"] --> F1
    E6 -->|Tidak| F1

    F1["★ KETUKAN 3<br/>Kirim"] --> F2{"Koneksi ada?"}
    F2 -->|Tidak| F3["Tahan lokal<br/>kirim saat pulih"] --> F4
    F2 -->|Ya| F4["Simpan respons"]

    F4 --> G1["Konfirmasi + opsi:<br/>Tambah ke kalender ·<br/>Lihat lokasi · Kirim hadiah"]
    G1 --> G2["Dasbor penyelenggara<br/>diperbarui ≤ 5 detik · AC-020-6"]
    G2 --> END1([Selesai])

    style B1 fill:#F2F1F9
    style D1 fill:#FAF3E4
    style D2 fill:#FAF3E4
    style F1 fill:#FAF3E4
    style END1 fill:#EAF5EF
```

## 16.2 Anggaran Tiga Ketukan

NFR-US-004 menetapkan RSVP selesai dalam ≤ 3 ketukan. Alokasinya:

| Ketukan | Aksi | Cara Menjaganya |
|---|---|---|
| 1 | Buka kartu RSVP | Tombol mengambang selalu terlihat — tidak perlu menggulir mencari |
| 2 | Pilih status kehadiran | Tiga tombol berdampingan, bukan tarik-turun |
| 3 | Kirim | Jumlah orang bawaan 1 — mayoritas tamu tidak mengubahnya |

Pertanyaan tambahan (FR-06-006) menambah ketukan, dan karena itu antarmuka penyusunnya memperingatkan penyelenggara: *"Setiap pertanyaan tambahan menurunkan tingkat respons. Tanyakan hanya yang benar-benar dibutuhkan."* Ini adalah desain yang melindungi pengguna dari keputusan penyelenggaranya sendiri.

## 16.3 Detail yang Menentukan

| Detail | Spesifikasi | Alasan |
|---|---|---|
| Nama tamu di puncak | 24px, `neutral-900` | AC-014-1; personalisasi adalah alasan tamu merasa dihargai |
| Tombol mengambang | Muncul setelah gulir 200px | Tidak menutupi sambutan pembuka |
| Ukuran tombol pilihan | Tinggi 56px | Ditekan sekali seumur hidup — tidak boleh meleset |
| Stepper jumlah orang | Tombol +/− besar, bukan input angka | Papan angka menutupi setengah layar |
| Tanpa registrasi | Nol dinding | BR-041 — tidak dapat ditawar |
| Ucapan opsional | Setelah konfirmasi, bukan sebelum | Menempatkannya sebelum menurunkan penyelesaian RSVP |

---

# 17. User Flow — Check-in

Alur paling kritis. Dirancang untuk kondisi terburuk: silau, tergesa, satu tangan, tanpa sinyal.

## 17.1 Diagram

```mermaid
flowchart TD
    PREP([H-1: Persiapan]) --> P1["Petugas buka aplikasi<br/>+ koneksi tersedia"]
    P1 --> P2["Unduh snapshot data tamu"]
    P2 --> P3["Simpan lokal terenkripsi"]
    P3 --> P4["★ Unduh daftar cetak cadangan<br/>BR-058"]
    P4 --> READY([Siap])

    READY --> START([Hari-H: tamu tiba])
    START --> A1["Layar pindai<br/>indikator sinkron K3 di atas"]
    A1 --> A2{"Kamera berfungsi?"}
    A2 -->|Tidak| A3["Input kode manual"] --> B1
    A2 -->|Ya| A4["Pindai QR"]

    A4 --> B1{"Kode dikenali<br/>di data lokal? BR-050"}
    B1 -->|Tidak| C1{"Cari nama?"}
    C1 -->|Ketemu| C2["Pilih dari hasil<br/>pencarian trigram · BR-053"] --> D1
    C1 -->|Tidak ada| C3["Catat tamu walk-in<br/>nama saja · BR-054"] --> D1
    B1 -->|Ya| B2{"Sudah dipindai? BR-052"}

    B2 -->|Ya| B3["★ Layar amber penuh<br/>'Sudah check-in 19:24<br/>di Gerbang Utama'"]
    B3 --> B4{"Petugas setujui manual?"}
    B4 -->|Tidak| A1
    B4 -->|Ya| D1
    B2 -->|Tidak| D1

    D1["★ Layar hijau penuh<br/>Nama 32px<br/>MEJA 12 — 40px<br/>Keluarga Mempelai Wanita"]
    D1 --> D2{"Jumlah sesuai konfirmasi?"}
    D2 -->|Tidak| D3["Stepper koreksi jumlah"] --> D4
    D2 -->|Ya| D4["Catat: waktu · petugas ·<br/>gerbang · jumlah"]

    D4 --> D5["Simpan lokal<br/>tandai belum tersinkron"]
    D5 --> D6["Getar + kembali otomatis<br/>1,8 detik"]
    D6 --> E1{"Koneksi ada?"}
    E1 -->|Tidak| E2["Tetap luring<br/>K3 tampilkan antrean"] --> A1
    E1 -->|Ya| E3["Sinkron batch ke server"]
    E3 --> E4{"Konflik? BR-055"}
    E4 -->|Ya| E5["Simpan semua ·<br/>tandai · hitung sekali"] --> E6
    E4 -->|Tidak| E6["Perbarui dasbor hari-H"]
    E6 --> A1

    A1 -.->|"Semua gagal"| Z1["★ Daftar cetak cadangan<br/>jalur darurat terakhir"]

    style D1 fill:#EAF5EF
    style B3 fill:#FBF3E7
    style P4 fill:#F2F1F9
    style Z1 fill:#FBEDEC
```

## 17.2 Anatomi Layar Pindai

```
┌─────────────────────────────────┐
│ ● Luring · 47 belum terkirim    │  ← K3, persisten, tidak dapat ditutup
├─────────────────────────────────┤
│                                 │
│                                 │
│      ┌───────────────┐          │
│      │               │          │
│      │   viewfinder  │          │  ← 280×280px, ditengahkan
│      │               │          │
│      └───────────────┘          │
│                                 │
│    Arahkan ke kode QR tamu      │
│                                 │
├─────────────────────────────────┤
│  142 hadir     Gerbang Utama    │  ← konteks minimum
├─────────────────────────────────┤
│  ┌───────────┐   ┌───────────┐  │
│  │ Cari Nama │   │ Tamu Baru │  │  ← tinggi 56px, zona ibu jari
│  └───────────┘   └───────────┘  │
└─────────────────────────────────┘
```

| Keputusan | Alasan |
|---|---|
| Indikator sinkron di puncak, permanen | AC-031-4; petugas harus tahu status tanpa bertanya |
| Viewfinder besar dan ditengahkan | Mengurangi upaya membidik pada kondisi tergesa |
| Dua tombol cadangan selalu terlihat | BR-053 dan BR-054 adalah jalur normal, bukan pengecualian — menyembunyikannya di menu adalah kesalahan |
| Tombol di sepertiga bawah | Zona jangkauan ibu jari satu tangan |
| Hitungan hadir kecil | Informasi konteks, bukan fokus |
| Tanpa navigasi | Layar ini adalah satu-satunya layar |

## 17.3 Layar Hasil

| Keadaan | Latar | Isi | Durasi |
|---|---|---|---|
| **Berhasil** | Hijau `#0F5132` | Nama 32px · **MEJA 12** 40px · kelompok 15px | 1,8 detik |
| **Sudah dipindai** | Amber `#8A5200` | Nama · "Sudah check-in 19:24 di Gerbang Utama" · dua tombol | Sampai dipilih |
| **Tidak dikenali** | Merah `#B3261E` | "Kode tidak dikenali" · "Cari nama" · "Catat tamu baru" | Sampai dipilih |

Keadaan berhasil kembali otomatis; dua keadaan lain menunggu keputusan petugas. Perbedaan ini disengaja: keberhasilan tidak memerlukan pemikiran, anomali memerlukannya.

## 17.4 Prinsip yang Tidak Dapat Ditawar

| Prinsip | Konsekuensi |
|---|---|
| **Tidak pernah menolak** | Setiap tamu yang berdiri di depan petugas dapat dicatat, dengan cara apa pun |
| **Tidak pernah menyalahkan tamu** | Bahasa tidak pernah menyiratkan kesalahan tamu; "Kode tidak dikenali", bukan "Kode tidak valid" |
| **Tidak pernah menyembunyikan status** | Indikator sinkronisasi permanen |
| **Tidak pernah kehilangan catatan** | Semua tersimpan lokal lebih dahulu, disinkronkan kemudian |
| **Selalu ada jalur cadangan** | Cari nama → tamu baru → daftar cetak |

Rantai jalur cadangan berlapis tiga ini adalah wujud AD-1 di lapisan antarmuka. Pernikahan terjadi sekali; sistem yang menyerah pada kegagalan pertama tidak dapat diterima.

---

# 18. User Flow — Dashboard

## 18.1 Diagram

```mermaid
flowchart TD
    START([Masuk / buka aplikasi]) --> A1{"Ada event hari ini?"}

    A1 -->|Ya| B1["★ Mode Hari-H aktif otomatis<br/>§7.3"]
    B1 --> B2["Angka besar: 142/210 hadir"]
    B2 --> B3["Status per gerbang"]
    B3 --> B4{"Ada konflik?"}
    B4 -->|Ya| B5["Banner: 2 konflik perlu ditinjau"]
    B5 --> B6["Penyelesai konflik K4<br/>dua catatan berdampingan"]
    B6 --> B7["Pilih: sama / berbeda"] --> B3
    B4 -->|Tidak| B8["Pantau · perbarui langsung"] --> END1([Selesai])

    A1 -->|Tidak| C1{"Punya event?"}
    C1 -->|Belum| C2["Keadaan kosong:<br/>3 template + satu tombol"] --> END2([Buat event])

    C1 -->|Ya| D1["Beranda Workspace"]
    D1 --> D2{"Ada yang perlu perhatian?"}
    D2 -->|Ya| D3["Blok Perlu Perhatian<br/>muncul di puncak"]
    D3 --> D4["Setiap butir punya aksi langsung"]
    D2 -->|Tidak| D5["Blok disembunyikan"]

    D4 --> E1["Daftar event mendatang<br/>diurutkan tanggal terdekat"]
    D5 --> E1
    E1 --> E2["Pilih event"]

    E2 --> F1["Ringkasan Event §7.2"]
    F1 --> F2["Blok 1: Perlu perhatian"]
    F2 --> F3["Blok 2: 4 angka utama"]
    F3 --> F4["Blok 3: Checklist kesiapan"]
    F4 --> F5["Blok 4: Aktivitas langsung"]
    F5 --> F6["Blok 5: Hadiah bila aktif"]

    F6 --> G1{"Aksi pengguna"}
    G1 -->|Klik angka| G2["Turun ke daftar terfilter"]
    G1 -->|Klik checklist| G3["Langsung ke tugas terkait"]
    G1 -->|Klik peringatan| G4["Langsung ke penyelesaian"]
    G2 --> END1
    G3 --> END1
    G4 --> END1

    style B1 fill:#FBF3E7
    style F3 fill:#F2F1F9
```

## 18.2 Prinsip Dasbor

| Prinsip | Penerapan |
|---|---|
| **Setiap angka dapat diklik** | Angka "187 hadir" membawa ke daftar 187 tamu tersebut. Angka yang tidak membawa ke mana-mana adalah dekorasi |
| **Peringatan membawa aksi** | Setiap butir "perlu perhatian" memiliki tombol yang menyelesaikannya |
| **Blok kosong disembunyikan** | Blok yang selalu ada dan sering kosong akan berhenti dibaca |
| **Konteks waktu selalu terlihat** | "18 hari lagi" lebih memicu tindakan daripada tanggal |
| **Mode berubah, bukan bertambah** | Hari-H mengganti dasbor, tidak menambahkan bagian baru |

## 18.3 Adaptasi Peran

| Peran | Yang Terlihat | Yang Tidak |
|---|---|---|
| Owner / Co-Host | Seluruh blok | — |
| Editor | Blok 1–4 | Hadiah, keuangan |
| Viewer | Blok 2–4, baca saja | Aksi, keuangan |
| Finance | Blok 2, 5, laporan keuangan | Data kontak tamu |
| Usher | Hanya Mode Hari-H | Seluruh dasbor perencanaan |

Petugas hanya melihat Mode Hari-H — dan itu berlaku bahkan di luar hari acara, ketika ia melihat layar "Belum ada acara hari ini". Memberi petugas akses ke dasbor perencanaan tidak memberinya manfaat apa pun dan memperluas paparan data tamu tanpa alasan.

---

# 19. Catatan Serah Terima

## 19.1 Prioritas Pembangunan Komponen

| Fase | Komponen | Alasan |
|---|---|---|
| **0** | Tombol, input, kartu, modal/lembar, K1 Kartu RSVP, K7 Pelacak Pekerjaan | Alur inti tidak dapat berjalan tanpanya |
| **1** | K2 Hasil Pemindaian, K3 Indikator Sinkron, K4 Penyelesai Konflik, K5 Gerbang Entitlement, K6 Meter Kuota, K8 Perayaan | Hari-H dan monetisasi |
| **2** | Tabel lanjutan, grafik, kanvas seating | Analitik dan fitur organisasi |
| **3** | Komponen komunitas & marketplace | Ekosistem |

## 19.2 Yang Belum Diselesaikan Dokumen Ini

Dinyatakan terbuka agar tidak dianggap lengkap:

| Butir | Status | Kapan Dibutuhkan |
|---|---|---|
| Ikonografi | Belum dipilih | Sebelum Fase 0 selesai |
| Ilustrasi keadaan kosong | Belum dirancang | Fase 0 |
| Sistem template undangan | Terpisah dari sistem ini | Fase 0 |
| Nada mikrokopi lengkap | Prinsip ada, katalog belum | Fase 1 |
| Spesifikasi mode gelap non-check-in | Token ada, penerapan belum | Fase 2 |
| Panduan lokalisasi selain Indonesia | Belum | Fase 4 |

## 19.3 Tiga Hal yang Paling Mudah Dirusak

| Risiko | Cara Merusaknya | Penjagaan |
|---|---|---|
| **Netralitas palet** | Menambahkan warna merek berjenuh tinggi ke antarmuka karena "terasa membosankan" | Antarmuka memang harus terasa tenang — karya penggunalah yang menarik perhatian |
| **Anggaran tiga ketukan RSVP** | Menambah satu langkah "kecil" — verifikasi, unggah foto, atau pertanyaan wajib | Setiap tambahan langkah wajib menyertakan pengukuran dampak pada tingkat respons |
| **Kesederhanaan layar check-in** | Menambahkan statistik, menu, atau pengaturan ke layar pindai | Layar itu punya satu tugas; setiap tambahan memperlambat 20 tamu per menit |

---

## Catatan Penutup dari UI/UX Designer

**Keputusan terpenting dalam dokumen ini adalah menahan diri.** Palet netral, animasi yang ditahan, accent yang dibatasi pada lima momen, layar check-in yang hampir kosong — semuanya adalah keputusan untuk tidak menambahkan. Ini akan terasa berlawanan dengan naluri saat tim melihat pesaing dengan antarmuka yang lebih berwarna. Tetapi Invitium menjual kemampuan pengguna membuat sesuatu yang indah; antarmuka yang ikut berteriak akan bersaing dengan produk yang dijualnya sendiri.

**Satu bagian dokumen ini memikul beban yang tidak biasa: §11 Voice & Tone.** Business Analysis mencatat bahwa nama "Invitium" kehilangan kehangatan yang dibawa nama sebelumnya, dan menyatakan kompensasinya harus datang dari nada komunikasi. Itu berarti mikrokopi bukan pekerjaan penyelesaian akhir yang dapat ditunda — ia adalah komponen merek yang setara pentingnya dengan palet warna. Saya sarankan seorang penulis konten dilibatkan pada Fase 0, bukan Fase 2.

**Yang paling saya khawatirkan adalah alur check-in, dan alasannya bukan desain.** Layar pindai adalah bagian termudah dalam dokumen ini — satu viewfinder, dua tombol, tiga keadaan hasil. Yang sulit adalah semua yang berada di belakangnya: sinkronisasi luring, penyelesaian konflik, dan jaminan tidak ada catatan yang hilang. Dokumen arsitektur dan dokumen database sama-sama menandainya sebagai risiko terbesar. Desain antarmukanya sudah siap; yang perlu dibuktikan adalah bahwa fondasi di bawahnya dapat menopangnya.

---

*Dokumen ini bersifat hidup. Seluruh nilai kontras telah diverifikasi terhadap WCAG 2.1; bila palet diubah, verifikasi wajib diulang sebelum perubahan diterapkan.*
