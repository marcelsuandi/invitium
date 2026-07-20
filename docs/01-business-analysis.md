# Invitium — Business Analysis Document

**Platform Digital Event & Community**
Versi 1.0 · Juli 2026 · Disusun dari perspektif Senior Product Manager
Fokus pasar: Indonesia (fase 1) → Asia Tenggara (fase 3)

---

## Ringkasan Eksekutif

Invitium adalah platform end-to-end untuk merancang, menjalankan, dan menganalisis event — dari pernikahan sampai konferensi pemerintahan. Posisi yang dituju: **"Canva-nya Event"** — mudah dipakai orang awam, cukup kuat untuk tim profesional, dan ditopang mesin distribusi template komunitas.

Tesis inti: pasar Indonesia hari ini terfragmentasi menjadi dua kutub yang tidak saling bicara.

- Kutub **konsumen** (undangan digital: Satumomen, Wedew, Katsudoto) — murah, cantik, tapi berhenti di halaman undangan. Tidak ada RSVP analytics serius, tidak ada manajemen vendor, tidak ada check-in.
- Kutub **korporat** (ticketing: Loket, Tiket.com, Eventbrite) — kuat di ticketing dan check-in, tapi terlalu berat, mahal, dan tidak relevan untuk event non-tiket (aqiqah, reuni, wisuda, rapat dinas).

Di antara keduanya ada lubang besar: **event berbasis undangan dan komunitas dengan kebutuhan operasional nyata** — RSVP, seating, buku tamu digital, angpao digital, dokumentasi, absensi, sertifikat. Itulah wedge Invitium.

**Angka kunci yang mendasari dokumen ini:**

| Metrik | Nilai | Sumber |
|---|---|---|
| Pernikahan Indonesia 2024 | ~1,48 juta peristiwa | BPS |
| Tren pernikahan 10 tahun | −28,6% (menurun) | BPS |
| Pasar MICE Indonesia 2025 | ±USD 1,5–3,5 miliar (estimasi bervariasi) | Astute Analytica / 6Wresearch |
| Proyeksi MICE 2032 | USD 7,4 miliar, CAGR 13,8% | Astute Analytica |
| Fee standar ticketing lokal | 3,5% + minimum komisi Rp500.000 | Loket |

> ⚠️ **Catatan penting sejak awal:** jumlah pernikahan di Indonesia **menurun** (−6,27% YoY di 2024). Strategi yang hanya bertumpu pada wedding adalah strategi di atas pasar yang menyusut. Ini justru memperkuat argumen multi-vertikal Invitium — tapi juga berarti wedding harus diperlakukan sebagai *acquisition wedge*, bukan *growth engine*.

---

## 1. Vision

> **"Setiap momen berharga di Indonesia layak dikelola dengan mudah, indah, dan berkesan — tanpa perlu jadi ahli event."**

Visi 10 tahun: Invitium menjadi **infrastruktur default untuk event di Asia Tenggara** — lapisan tempat undangan dibuat, tamu dikelola, pembayaran mengalir, dan kenangan tersimpan. Ketika seseorang di Indonesia memikirkan "saya mau bikin acara", nama pertama yang muncul adalah Invitium, sebagaimana "saya mau bikin desain" memunculkan Canva.

**Tiga pilar visi:**

1. **Demokratisasi** — kualitas event organizer profesional tersedia untuk siapa saja, dari hajatan di desa sampai konferensi kementerian.
2. **Ekosistem** — bukan hanya tools, tapi marketplace tempat desainer, vendor, dan penyelenggara bertemu.
3. **Memori** — event berakhir, tapi datanya (foto, ucapan, kontak, komunitas) hidup terus di Invitium.

---

## 2. Mission

**Misi utama:**
Menyediakan satu platform terpadu yang menyederhanakan seluruh siklus hidup event — dari perencanaan, undangan, registrasi, eksekusi hari-H, hingga pasca-acara — dengan pengalaman yang cukup sederhana untuk pengguna pertama kali.

**Misi turunan yang dapat diukur:**

| # | Misi | Indikator Keberhasilan (3 tahun) |
|---|---|---|
| M1 | Membuat pembuatan event pertama selesai < 10 menit | Median time-to-first-publish < 10 menit |
| M2 | Menyatukan tools yang hari ini terpisah-pisah | Rata-rata ≥ 3 modul aktif per event |
| M3 | Membangun ekosistem kreator template | ≥ 5.000 template, ≥ 30% dari kontributor pihak ketiga |
| M4 | Menjangkau seluruh 12 segmen target | Tidak ada segmen > 40% dari total revenue |
| M5 | Menjadi platform tepercaya untuk institusi | ≥ 200 klien B2B/B2G aktif berlangganan |
| M6 | Mengubah event menjadi komunitas | ≥ 20% event menghasilkan community space aktif > 30 hari |

---

## 3. Problem Statement

### 3.1 Masalah Inti

> **Menyelenggarakan event di Indonesia hari ini berarti menjahit sendiri 6–10 alat yang tidak saling terhubung, dan mengelola data tamu secara manual di spreadsheet yang berakhir kacau.**

### 3.2 Peta Masalah per Aktor

**A. Individu (Wedding, Birthday, Aqiqah)**

| Masalah | Realitas hari ini | Dampak |
|---|---|---|
| Data tamu berantakan | Nama tamu di Excel, konfirmasi di WhatsApp, seating di kertas | Salah kirim undangan, tamu terlewat, duplikasi |
| Undangan berhenti di "cantik" | Platform undangan hanya jual template | RSVP tidak akurat → salah estimasi katering (biaya terbesar) |
| Buku tamu manual | Antre panjang di meja penerima tamu | Pengalaman tamu buruk, data tulis tangan tidak terbaca |
| Angpao & kado tidak tercatat | Amplop fisik, transfer manual | Sulit rekonsiliasi, sulit kirim ucapan terima kasih |
| Dokumentasi tersebar | Foto tamu di HP masing-masing | Kenangan hilang |
| Vendor tidak terkoordinasi | Grup WA berisi 8 vendor + keluarga | Miskomunikasi, informasi tenggelam |

**B. Organisasi (Seminar, Webinar, Workshop, Gathering)**

| Masalah | Realitas hari ini | Dampak |
|---|---|---|
| Registrasi manual | Google Form → Excel → email blast manual | Tim kehabisan waktu di pekerjaan administratif |
| Sertifikat dibuat satu per satu | Desain di Canva, isi nama manual, kirim satu-satu | 500 peserta = mimpi buruk 2 hari kerja |
| Absensi tidak reliabel | Tanda tangan kertas / form manual | Tidak bisa buktikan kehadiran untuk audit/akreditasi |
| Tidak ada data pasca-acara | Survei terpisah, respons rendah | Tidak ada bukti ROI untuk manajemen |
| Event berbayar butuh gateway | Setup payment sendiri atau bayar fee ticketing mahal | Fee 3,5% + minimum Rp500rb tidak masuk akal untuk event kecil |

**C. Institusi (Sekolah, Universitas, Organisasi, Pemerintahan)**

| Masalah | Realitas hari ini | Dampak |
|---|---|---|
| Event berulang, dibuat ulang tiap kali | Wisuda, MPLS, rapat kerja — semua dari nol | Pemborosan waktu tahunan |
| Kebutuhan pertanggungjawaban | Laporan kehadiran dan dokumentasi untuk SPJ | Kerja administratif berlipat |
| Kebutuhan kedaulatan data | Data warga/mahasiswa tidak boleh keluar | Platform asing sulit dipakai |
| Alumni & komunitas terputus | Setelah acara, kontak hilang | Reuni berikutnya mulai dari nol |

### 3.3 Mengapa Masalah Ini Belum Terpecahkan

1. **Pemain undangan digital terjebak di harga rendah.** Model bisnis one-off Rp50–300rb tidak menghasilkan margin untuk membangun modul operasional. Mereka bersaing di desain, bukan di kapabilitas.
2. **Pemain ticketing tidak tertarik pada event tanpa tiket.** Model revenue mereka adalah persentase transaksi tiket; event undangan tidak menghasilkan uang bagi mereka.
3. **Pemain global tidak memahami konteks lokal.** Angpao digital, susunan acara adat, undangan via WhatsApp, aqiqah, tahlilan — tidak ada di roadmap Eventbrite.
4. **Tidak ada yang memperlakukan event sebagai data.** Semua berhenti di hari-H. Padahal nilai jangka panjang ada di kontak, komunitas, dan event berikutnya.

---

## 4. Value Proposition

### 4.1 Positioning Statement

> Untuk **siapa pun yang menyelenggarakan acara di Indonesia** — dari calon pengantin sampai panitia konferensi nasional —
> yang **kewalahan menjahit banyak alat terpisah dan mengelola tamu secara manual**,
> **Invitium** adalah **platform event & community all-in-one**
> yang **menyatukan undangan, RSVP, ticketing, check-in, dokumentasi, dan komunitas dalam satu tempat**.
> Berbeda dengan **platform undangan digital yang berhenti di desain** dan **platform ticketing yang terlalu berat dan mahal**,
> Invitium **memberi kekuatan tools profesional dengan kemudahan setingkat Canva, dan tumbuh bersama skala acara Anda.**

### 4.2 Value Proposition Canvas

**Customer Jobs**
- *Functional:* mengundang tamu, tahu siapa yang datang, mengatur tempat duduk, menerima pembayaran, mencatat kehadiran, membagikan dokumentasi
- *Emotional:* tampil rapi dan berkelas di depan tamu, merasa acara "terkendali", bebas dari kecemasan hari-H
- *Social:* dianggap modern dan profesional, membanggakan keluarga/institusi

**Pains → Pain Relievers**

| Pain | Pain Reliever Invitium |
|---|---|
| Estimasi tamu meleset → katering rugi | RSVP real-time + prediksi kehadiran berbasis pola konfirmasi |
| Antre di meja tamu | Check-in QR mandiri, < 5 detik per tamu |
| Data tersebar di banyak alat | Satu dashboard, satu sumber kebenaran |
| Sertifikat 500 peserta | Generate & kirim massal otomatis |
| Tidak paham teknologi | Template siap pakai, editor drag-and-drop |
| Anggaran terbatas | Freemium — event kecil gratis selamanya |
| Vendor tidak sinkron | Ruang kolaborasi vendor + timeline bersama |

**Gains → Gain Creators**

| Gain yang diinginkan | Gain Creator Invitium |
|---|---|
| Acara terlihat mahal tanpa biaya mahal | Template kelas desainer, gratis di tier dasar |
| Hemat waktu | Otomasi reminder, follow-up, sertifikat |
| Bukti keberhasilan acara | Laporan pasca-acara otomatis (kehadiran, engagement, feedback) |
| Kenangan tersimpan | Galeri kolaboratif + buku ucapan digital permanen |
| Acara berikutnya lebih mudah | Duplikasi event + database kontak tersimpan |
| Relasi berlanjut | Community space pasca-acara |

### 4.3 Diferensiasi yang Sulit Ditiru (Moat)

| Moat | Penjelasan | Kekuatan |
|---|---|---|
| **Marketplace template** | Kreator desain lokal mendapat revenue share; makin banyak kreator → makin banyak template → makin banyak pengguna | ⭐⭐⭐⭐⭐ Network effect dua sisi (sama seperti Canva) |
| **Graf kontak event** | Setiap event menambah data relasi; pengguna kedua kali tinggal impor | ⭐⭐⭐⭐ Data moat, switching cost tinggi |
| **Lokalisasi mendalam** | Adat, bahasa daerah, angpao, WhatsApp-first, QRIS | ⭐⭐⭐⭐ Sulit ditiru pemain global |
| **Multi-vertikal dalam satu akun** | Pengguna wedding hari ini = panitia seminar tahun depan | ⭐⭐⭐ Menurunkan CAC seiring waktu |
| **Kepercayaan institusi** | Sertifikasi keamanan & kepatuhan untuk B2G | ⭐⭐⭐⭐ Barrier tinggi, siklus panjang |

---

## 5. User Persona

### Persona 1 — Sinta, "Calon Pengantin Perfeksionis"

| Atribut | Detail |
|---|---|
| Usia / Lokasi | 27 tahun, Bandung |
| Pekerjaan | Marketing Executive |
| Segmen | Wedding |
| Tech-savvy | Tinggi — pengguna aktif Canva, Pinterest, Instagram |
| Anggaran platform | Rp150.000 – Rp750.000 |
| Trigger | Lamaran diterima, mulai riset 6–9 bulan sebelum hari-H |

**Goals:** undangan yang "aesthetic" dan personal · tahu persis berapa tamu yang datang · tidak repot saat hari-H · dokumentasi lengkap.

**Frustrations:** template terlalu generik · WhatsApp penuh konfirmasi tamu yang harus dicatat manual · takut katering kurang atau berlebih · terlalu banyak vendor yang harus dikoordinasi.

**Watering hole:** Instagram (@weddingideas), TikTok, rekomendasi teman, Pinterest.

> *"Aku mau semua orang bilang undanganku bagus — tapi aku juga nggak mau H-1 masih ngitung tamu di Excel."*

---

### Persona 2 — Pak Budi, "Ketua Panitia Reuni"

| Atribut | Detail |
|---|---|
| Usia / Lokasi | 48 tahun, Surabaya |
| Pekerjaan | Wiraswasta, alumni SMA angkatan '96 |
| Segmen | Reuni, Organisasi |
| Tech-savvy | Menengah — nyaman dengan WhatsApp dan Google Form, tidak lebih |
| Anggaran | Rp500.000 – Rp3.000.000 (kas panitia) |
| Trigger | Grup WA alumni ramai, muncul ide reuni akbar |

**Goals:** menjangkau 400 alumni yang kontaknya tersebar · mengumpulkan iuran secara transparan · mencatat siapa yang bayar dan siapa yang hadir · laporan keuangan yang bisa dipertanggungjawabkan.

**Frustrations:** transfer masuk tanpa keterangan · harus mencocokkan mutasi rekening manual · alumni tidak merespons · dicurigai tidak transparan.

**Watering hole:** grup WhatsApp, Facebook, rekomendasi antar panitia.

> *"Yang paling capek itu bukan bikin acaranya, tapi nagih dan nyatetin siapa yang udah bayar."*

---

### Persona 3 — Rina, "Event Officer Korporat"

| Atribut | Detail |
|---|---|
| Usia / Lokasi | 31 tahun, Jakarta |
| Pekerjaan | HR & Internal Comms, perusahaan 800 karyawan |
| Segmen | Company Gathering, Seminar, Workshop |
| Tech-savvy | Tinggi — pengguna Notion, Slack, Zoom |
| Anggaran | Rp10 juta – Rp60 juta/tahun (budget departemen) |
| Trigger | Rencana kerja tahunan, direktif manajemen |

**Goals:** eksekusi profesional yang mencerminkan brand perusahaan · data kehadiran akurat untuk laporan · integrasi dengan tools kerja yang sudah ada · efisiensi (dia mengurus 15+ event per tahun).

**Frustrations:** setiap event dimulai dari nol · vendor eksternal mahal untuk acara internal · sulit membuktikan ROI acara ke manajemen · branding perusahaan tidak konsisten antar acara.

**Watering hole:** LinkedIn, komunitas HR, referral antar perusahaan, webinar vendor.

> *"Saya butuh angka. Kalau saya nggak bisa tunjukkan attendance rate dan feedback score, budget tahun depan dipotong."*

---

### Persona 4 — Bu Dewi, "Kabag Humas Instansi"

| Atribut | Detail |
|---|---|
| Usia / Lokasi | 44 tahun, kota tingkat II |
| Pekerjaan | ASN, bagian humas & protokol |
| Segmen | Pemerintahan, Sekolah, Universitas |
| Tech-savvy | Menengah-rendah, tapi ada staf IT |
| Anggaran | Rp15 juta – Rp150 juta/tahun (pengadaan) |
| Trigger | Agenda kedinasan, program kerja, akreditasi |

**Goals:** dokumentasi kehadiran untuk SPJ · undangan resmi dengan format protokoler · data tersimpan di dalam negeri · proses pengadaan yang bisa dipertanggungjawabkan.

**Frustrations:** daftar hadir tanda tangan basah yang lalu discan · undangan dicetak dan diantar kurir · tidak ada rekap digital · vendor teknologi tidak paham alur birokrasi.

**Watering hole:** LPSE/e-katalog, rekomendasi antar instansi, asosiasi profesi, forum ASN.

> *"Yang penting bisa dipertanggungjawabkan waktu diperiksa. Kalau tidak ada bukti hadir, saya yang repot."*

---

### Persona 5 — Alif, "Kreator Template" *(sisi supply)*

| Atribut | Detail |
|---|---|
| Usia / Lokasi | 24 tahun, Yogyakarta |
| Pekerjaan | Desainer grafis freelance |
| Segmen | Ekosistem / supply-side |
| Motivasi | Passive income, portofolio, eksposur |
| Ekspektasi pendapatan | Rp2–15 juta/bulan dari royalti |

**Goals:** menghasilkan uang dari desain tanpa mencari klien satu per satu · membangun nama · alat yang tidak membatasi kreativitas.

**Frustrations:** klien freelance rewel dan minta revisi tak berujung · platform luar negeri sulit menerima pembayaran · tidak ada marketplace lokal yang serius.

> *"Kalau satu desain bisa dibeli 500 orang, kenapa saya harus ngerjain 500 klien?"*

**Mengapa persona ini penting:** Alif adalah kunci moat. Canva menang bukan karena editornya, tapi karena kontennya. Tanpa supply kreator, Invitium hanya jadi tool.

---

## 6. Customer Journey

### 6.1 Journey Map — Sinta (Wedding, B2C)

| Fase | Aktivitas | Pikiran & Perasaan | Touchpoint | Peluang Produk | Risiko Drop-off |
|---|---|---|---|---|---|
| **Awareness** (H-270) | Melihat undangan digital teman di WA; mencari inspirasi | "Bagus juga ya, tapi bikinnya gimana?" | IG Ads, TikTok, watermark undangan teman | Watermark "Dibuat dengan Invitium" di setiap undangan gratis | Rendah |
| **Consideration** (H-180) | Membandingkan 3–4 platform, cek harga & template | "Mana yang paling bagus tapi nggak mahal?" | Landing page, galeri template, review | Preview interaktif tanpa daftar; galeri publik SEO-friendly | 🔴 **Tinggi** — paywall terlalu cepat |
| **Onboarding** (H-150) | Daftar, pilih template, isi data mempelai | "Semoga nggak ribet" | Web app, mobile | Wizard 3 langkah; auto-save; hasil terlihat dalam < 3 menit | 🔴 **Tinggi** — form panjang membunuh konversi |
| **Creation** (H-120) | Kustomisasi, unggah foto prewedding, atur susunan acara | "Ini mulai kelihatan bagus!" | Editor | Editor drag-and-drop; saran AI untuk copywriting undangan | Sedang |
| **Guest Setup** (H-90) | Impor daftar tamu, buat link personal per tamu | "Datanya banyak banget..." | Import tool | Impor dari kontak HP/Excel; deteksi duplikat otomatis | 🔴 **Tinggi** — pekerjaan data yang membosankan |
| **Distribution** (H-60) | Sebar undangan via WhatsApp | "Deg-degan, semoga responsnya bagus" | Blast WA, link | Pesan terpersonalisasi otomatis; jadwal pengiriman bertahap | Sedang |
| **Tracking** (H-60→H-7) | Memantau RSVP, mengirim pengingat | "Kok yang konfirmasi baru 40%?" | Dashboard | Notifikasi real-time; auto-reminder; prediksi kehadiran final | Rendah — fase paling melekat |
| **Pre-Event** (H-7) | Finalisasi seating, koordinasi vendor | "Semoga nggak ada yang terlewat" | Dashboard, ruang vendor | Checklist otomatis; seating chart visual; rundown bersama | Sedang |
| **Event Day** (H) | Check-in tamu, terima angpao digital, foto | "Alhamdulillah lancar" | QR scanner, app | Check-in QR; angpao QRIS; galeri live | 🔴 **Kritis** — kegagalan di sini = churn permanen |
| **Post-Event** (H+7) | Bagikan galeri, kirim ucapan terima kasih | "Senang lihat semua fotonya" | Email, WA | Galeri kolaboratif; kartu terima kasih otomatis; rekap angpao | Rendah |
| **Advocacy** (H+30) | Merekomendasikan ke teman | "Kemarin aku pakai Invitium, gampang" | Word of mouth | Program referral; testimoni; tamu jadi calon pengguna | — |

**Momen kebenaran (Moments of Truth):**
1. **3 menit pertama** — pengguna harus melihat undangannya sendiri, dengan namanya, sebelum diminta apa pun.
2. **Impor daftar tamu** — titik gesekan terbesar. Jika ini menyakitkan, pengguna kembali ke Excel.
3. **Check-in hari-H** — nol toleransi kesalahan. Butuh mode offline.

---

### 6.2 Journey Map — Rina (Korporat, B2B)

| Fase | Aktivitas | Kebutuhan Utama | Peluang Produk |
|---|---|---|---|
| **Trigger** | Ditugaskan menyelenggarakan gathering 800 orang | Kepastian bahwa platform sanggup | Studi kasus, halaman "untuk perusahaan", SLA jelas |
| **Evaluation** | Membandingkan vendor, meminta demo | Bukti keamanan, referensi, harga jelas | Demo terjadwal, sandbox trial, dokumen keamanan |
| **Procurement** | Approval atasan, proses pengadaan | Invoice, NPWP, kontrak, PKS | Tim sales B2B, dokumen legal siap pakai |
| **Setup** | Konfigurasi branding, undang tim | Kolaborasi multi-user, brand kit | Workspace tim, role & permission, brand kit terkunci |
| **Execution** | Registrasi, reminder, check-in | Skalabilitas, reliabilitas | Check-in multi-gate, mode offline, dukungan hari-H |
| **Reporting** | Laporan ke manajemen | Data yang bisa dipresentasikan | Export laporan otomatis, dashboard eksekutif |
| **Renewal** | Event berikutnya | Efisiensi pengulangan | Duplikasi event, template organisasi, kontrak tahunan |

**Perbedaan kunci B2C vs B2B:**

| Dimensi | B2C (Sinta) | B2B/B2G (Rina, Bu Dewi) |
|---|---|---|
| Siklus keputusan | 1–3 hari | 3 minggu – 6 bulan |
| Pengambil keputusan | 1–2 orang | 3–7 orang (user, atasan, procurement, IT) |
| Sensitivitas harga | Sangat tinggi | Rendah (yang penting anggaran ada) |
| Kriteria utama | Estetika | Keandalan & kepatuhan |
| Frekuensi | Sekali seumur hidup | 5–30x per tahun |
| LTV | Rendah, satu kali | Tinggi, berulang |
| Kanal akuisisi | Organik, viral, iklan | Sales, referral, pengadaan |

---

## 7. Business Model Canvas

### 7.1 Customer Segments

| Tier | Segmen | Karakteristik | Prioritas |
|---|---|---|---|
| **Beachhead** | Wedding, Birthday, Aqiqah | Volume tinggi, viral, sensitif harga, sekali pakai | 🥇 Fase 1 |
| **Expansion** | Seminar, Webinar, Workshop, Company Gathering, Reuni | Berulang, mau bayar, butuh operasional | 🥈 Fase 2 |
| **Enterprise** | Sekolah, Universitas, Organisasi, Pemerintahan | Kontrak besar, siklus panjang, sticky | 🥉 Fase 3 |
| **Supply-side** | Desainer, EO, vendor, fotografer | Penggerak ekosistem | Paralel sejak Fase 1 |

### 7.2 Value Propositions
Ringkas per segmen:
- **Individu:** "Acara terlihat mewah, tanpa ribet, tanpa mahal."
- **Organisasi:** "Semua kebutuhan event dalam satu langganan — lebih murah dari satu EO."
- **Institusi:** "Terdokumentasi, terpercaya, dan bisa dipertanggungjawabkan."
- **Kreator:** "Desainmu menghasilkan, tanpa cari klien."

### 7.3 Channels

| Channel | Segmen | Peran | Biaya | Prioritas |
|---|---|---|---|---|
| **Viral loop undangan** | B2C | Setiap tamu melihat watermark → calon pengguna | Sangat rendah | ⭐⭐⭐⭐⭐ |
| **SEO / galeri template** | B2C | Trafik "undangan digital [tema]" | Rendah, lambat | ⭐⭐⭐⭐⭐ |
| **Instagram & TikTok** | B2C | Konten visual, kreator wedding | Menengah | ⭐⭐⭐⭐ |
| **Program reseller/afiliasi** | B2C | Model terbukti di pasar lokal | Bagi hasil | ⭐⭐⭐⭐ |
| **Kemitraan vendor & EO** | B2C/B2B | Bundling dengan paket wedding | Bagi hasil | ⭐⭐⭐ |
| **Inside sales** | B2B | Demo & closing | Tinggi | ⭐⭐⭐⭐ |
| **LinkedIn & komunitas HR** | B2B | Lead generation | Menengah | ⭐⭐⭐ |
| **E-katalog / pengadaan** | B2G | Wajib untuk instansi | Tinggi, lambat | ⭐⭐⭐ Fase 3 |
| **Program kampus & sekolah** | B2G | Gratis untuk kegiatan mahasiswa → adopsi institusi | Rendah | ⭐⭐⭐⭐ |

### 7.4 Customer Relationships

- **Self-service** (B2C) — onboarding tanpa sentuhan manusia, help center, komunitas pengguna.
- **Assisted** (B2C berbayar) — dukungan chat, prioritas di hari-H.
- **Dedicated** (B2B/B2G) — account manager, onboarding terpandu, dukungan hari-H standby.
- **Community** — forum kreator, program ambassador kampus, showcase event.
- **Automated** — email lifecycle, reminder berbasis tanggal event, rekomendasi template.

### 7.5 Key Activities

1. Pengembangan produk & desain pengalaman pengguna
2. Kurasi dan akuisisi kreator template
3. Growth marketing & optimasi viral loop
4. Penjualan & manajemen akun B2B/B2G
5. Keandalan operasional hari-H (dukungan, kapasitas, mode offline)
6. Kepatuhan, keamanan, dan sertifikasi

### 7.6 Key Resources

| Jenis | Resource |
|---|---|
| **Manusia** | Tim produk & desain, engineering, growth, sales B2B, community manager |
| **Intelektual** | Merek Invitium, pustaka template, graf kontak & data event |
| **Finansial** | Modal untuk 18–24 bulan runway, cadangan untuk aliran dana pembayaran |
| **Relasional** | Jaringan kreator, kemitraan vendor & EO, mitra pembayaran |
| **Kepercayaan** | Sertifikasi keamanan, kepatuhan perlindungan data pribadi |

### 7.7 Key Partners

| Mitra | Peran | Nilai bagi Invitium |
|---|---|---|
| Penyedia pembayaran (QRIS, VA, e-wallet) | Pemrosesan transaksi | Membuka revenue transaksional |
| Penyedia pesan WhatsApp resmi | Distribusi undangan | Kanal utama di Indonesia |
| Kreator & studio desain | Suplai template | Moat konten |
| Wedding organizer & vendor | Distribusi & bundling | Akuisisi berbiaya rendah |
| Percetakan | Cetak undangan fisik, name tag, sertifikat | Revenue tambahan, jembatan online-offline |
| Venue & hotel | Bundling paket acara | Akses ke segmen MICE |
| Kampus & asosiasi | Program adopsi | Pintu masuk institusi |
| Platform meeting online | Integrasi webinar | Melengkapi vertikal hybrid |

### 7.8 Cost Structure

| Kategori | Estimasi proporsi (steady state) | Sifat |
|---|---|---|
| Tim (produk, engineering, desain) | 40–45% | Tetap |
| Sales & marketing | 20–25% | Semi-variabel |
| Infrastruktur & hosting | 8–12% | Variabel (memuncak di musim event) |
| Biaya pesan (WhatsApp/SMS) | 5–8% | Variabel per pengiriman |
| Biaya pemrosesan pembayaran | 5–7% | Variabel per transaksi |
| Bagi hasil kreator | 5–10% | Variabel per penjualan template |
| Dukungan pelanggan | 4–6% | Semi-variabel |
| Legal, kepatuhan, administrasi | 3–5% | Tetap |

**Karakteristik biaya yang perlu diwaspadai:**
- **Musiman ekstrem.** Puncak event di Indonesia: Juni–Agustus dan November–Desember. Biaya infrastruktur dan dukungan bisa 3x lipat di puncak.
- **Biaya pesan bisa memakan margin.** Setiap undangan yang dikirim ke 500 tamu = 500 pesan berbayar. Ini harus dibatasi di tier gratis atau dibebankan.
- **Marginal cost mendekati nol untuk template.** Sekali dibuat, dijual tanpa batas — inilah sumber leverage margin.

### 7.9 Revenue Streams
Dibahas mendalam di Bagian 8.

---

## 8. Revenue Stream

### 8.1 Arsitektur Revenue — 6 Aliran

```
┌─────────────────────────────────────────────────────────┐
│  R1. SUBSCRIPTION (B2C)      — Freemium → Pro           │
│  R2. SUBSCRIPTION (B2B/B2G)  — Per organisasi/tahun      │
│  R3. TRANSACTION FEE         — Tiket, iuran, angpao      │
│  R4. MARKETPLACE             — Template & aset premium   │
│  R5. VENDOR ECOSYSTEM        — Listing, lead, komisi     │
│  R6. VALUE-ADDED SERVICES    — Cetak, kredit pesan, dll  │
└─────────────────────────────────────────────────────────┘
```

### 8.2 R1 — Langganan B2C (Individu)

| Tier | Harga | Batasan | Fitur Utama |
|---|---|---|---|
| **Gratis** | Rp0 | 1 event aktif, 50 tamu, watermark Invitium | Template dasar, RSVP, link undangan |
| **Basic** | Rp99.000 / event | 200 tamu | Tanpa watermark, semua template standar, galeri, buku tamu |
| **Pro** | Rp249.000 / event | 500 tamu | Check-in QR, angpao digital, seating chart, domain kustom, blast WA |
| **Premium** | Rp599.000 / event | Tanpa batas | Semua fitur, template eksklusif, dukungan prioritas hari-H, video undangan |

**Logika penetapan harga:** harga per-event (bukan bulanan) karena B2C bersifat episodik. Pengguna tidak akan berlangganan bulanan untuk acara yang terjadi sekali. Angka disandarkan pada kisaran harga pasar undangan digital lokal saat ini, dengan Pro/Premium diposisikan di atas kompetitor karena membawa modul operasional yang tidak mereka miliki.

**Strategi tier gratis:** gratis harus benar-benar berguna (bukan trial) — inilah mesin viral. Setiap undangan gratis membawa watermark yang dilihat 50–200 orang.

### 8.3 R2 — Langganan B2B / B2G (Organisasi)

| Tier | Harga | Target | Isi |
|---|---|---|---|
| **Team** | Rp3,5 juta / tahun | UKM, komunitas, sekolah | 10 event/tahun, 3 anggota tim, branding dasar |
| **Business** | Rp15 juta / tahun | Perusahaan menengah, universitas | Event tanpa batas, 15 anggota tim, brand kit, analitik, sertifikat massal |
| **Enterprise** | Rp50 juta+ / tahun (custom) | Korporat besar, pemerintahan | SSO, kontrol akses, SLA, account manager, opsi residensi data, dukungan on-site |

**Mengapa ini penting:** B2B menyumbang proporsi revenue yang jauh lebih besar per akun dan bersifat berulang. Target: B2B ≥ 45% dari revenue di tahun ke-3, meski hanya ~3% dari jumlah pengguna.

### 8.4 R3 — Biaya Transaksi

| Jenis transaksi | Fee Invitium | Catatan |
|---|---|---|
| Penjualan tiket berbayar | 2,5% + Rp2.500 per tiket | Diposisikan **di bawah** fee pasar (3,5% + minimum komisi Rp500rb di Loket) — tanpa minimum komisi, sehingga masuk akal untuk event kecil |
| Iuran / patungan komunitas | 1,5% | Reuni, arisan, kegiatan organisasi |
| Angpao / kado digital | 1% (dibebankan ke pengirim, opsional) | Volume tinggi, sensitivitas rendah |
| Booking vendor via platform | 5–10% komisi | Marketplace vendor |

> **Ini adalah senjata kompetitif utama melawan pemain ticketing.** Menghapus minimum komisi membuka seluruh segmen event kecil (workshop 30 orang, seminar kampus) yang hari ini tidak terlayani.

### 8.5 R4 — Marketplace Template

- Template premium: Rp25.000 – Rp150.000 per aset
- Bagi hasil kreator: **60% kreator / 40% Invitium** (agresif di awal untuk menarik suplai; dapat disesuaikan ke 50/50 setelah likuiditas tercapai)
- Aset tambahan: musik latar berlisensi, animasi, filter foto, template sertifikat

**Peran strategis:** aliran ini kecil di awal (< 5% revenue) tapi merupakan **fondasi moat**. Perlakukan sebagai investasi ekosistem, bukan pusat laba.

### 8.6 R5 — Ekosistem Vendor

| Produk | Model | Target |
|---|---|---|
| Listing vendor terverifikasi | Rp2–10 juta / tahun | Katering, dekorasi, fotografi, MUA |
| Lead generation | Bayar per lead berkualitas | Vendor wedding |
| Penempatan iklan tertarget | CPM / CPC | Vendor & brand |
| Sponsorship acara komunitas | Paket custom | Brand konsumen |

**Peringatan:** jangan aktifkan aliran ini sebelum ada volume pengguna yang bermakna. Iklan prematur merusak pengalaman dan kepercayaan.

### 8.7 R6 — Layanan Bernilai Tambah

- Cetak undangan fisik, name tag, sertifikat, standing banner (margin 30–40%)
- Kredit pesan WhatsApp tambahan
- Layanan desain kustom (dikerjakan kreator, Invitium ambil komisi)
- Sewa perangkat check-in untuk event besar
- Sertifikat digital berverifikasi untuk institusi pendidikan

### 8.8 Proyeksi Bauran Revenue

| Aliran | Tahun 1 | Tahun 2 | Tahun 3 |
|---|---|---|---|
| R1 — Langganan B2C | 65% | 45% | 30% |
| R2 — Langganan B2B/B2G | 10% | 30% | 45% |
| R3 — Biaya transaksi | 12% | 13% | 13% |
| R4 — Marketplace | 3% | 5% | 5% |
| R5 — Vendor & iklan | 2% | 3% | 4% |
| R6 — Layanan tambahan | 8% | 4% | 3% |

**Pergeseran yang dituju:** dari revenue episodik bervolume tinggi (B2C) menuju revenue berulang bernilai tinggi (B2B). B2C tetap dipertahankan sebagai mesin akuisisi dan kesadaran merek, bukan sebagai sumber laba utama.

### 8.9 Unit Economics (Asumsi Kerja)

| Metrik | B2C | B2B |
|---|---|---|
| CAC (target) | Rp25.000 – Rp60.000 | Rp4 juta – Rp15 juta |
| ARPU | Rp120.000 (per event) | Rp18 juta / tahun |
| LTV | Rp180.000 (1,5 event seumur hidup) | Rp54 juta (retensi 3 tahun) |
| Rasio LTV:CAC | ~3–4x | ~4–6x |
| Payback period | Langsung (bayar di muka) | 4–8 bulan |
| Margin kotor | 80–85% | 75–80% |

> ⚠️ Angka-angka ini adalah **asumsi kerja untuk perencanaan, bukan proyeksi tervalidasi.** Harus diuji dan direvisi dengan data 100 pelanggan pertama. Asumsi paling rapuh: LTV B2C (apakah pengguna wedding benar-benar kembali untuk event lain?) — ini adalah hipotesis inti yang harus divalidasi paling awal.

---

## 9. SWOT Analysis

### 9.1 Strengths

| # | Kekuatan | Mengapa penting |
|---|---|---|
| S1 | **Cakupan 12 vertikal dalam satu platform** | Mendiversifikasi risiko musiman & pasar yang menyusut; tidak ada kompetitor lokal yang melakukannya |
| S2 | **Konteks lokal mendalam** | Angpao, adat, WhatsApp-first, QRIS — hambatan alami bagi pemain global |
| S3 | **Struktur biaya transaksi lebih ramah** | Tanpa minimum komisi → membuka segmen event kecil yang tidak terlayani |
| S4 | **Viral loop bawaan** | Produk mendistribusikan dirinya sendiri; setiap tamu adalah calon pengguna |
| S5 | **Fleksibilitas sebagai pendatang baru** | Tidak terbebani utang teknis atau model bisnis lama |
| S6 | **Potensi network effect dua sisi** | Kreator ↔ pengguna, vendor ↔ penyelenggara |

### 9.2 Weaknesses

| # | Kelemahan | Mitigasi |
|---|---|---|
| W1 | **Merek belum dikenal sama sekali** | Fokus pada satu vertikal dulu; manfaatkan viral loop; kemitraan EO |
| W2 | **Ruang lingkup sangat luas → risiko produk dangkal** | Disiplin roadmap; menangkan wedding dulu, jangan sebar tenaga |
| W3 | **Sumber daya terbatas vs ambisi besar** | Prioritas kejam; bangun hanya modul yang divalidasi |
| W4 | **Belum ada kepercayaan institusional** | Mulai dari kampus & sekolah sebagai batu loncatan ke pemerintahan |
| W5 | **Ketergantungan pada pihak ketiga** (WhatsApp, payment gateway) | Multi-vendor sejak awal; jangan bergantung pada satu penyedia |
| W6 | **Belum ada pustaka template** | Investasi awal di akuisisi kreator; kompetisi desain berhadiah |
| W7 | **Musiman kas** | Dorong B2B untuk meratakan arus kas; kontrak tahunan dibayar di muka |

### 9.3 Opportunities

| # | Peluang | Ukuran/Bukti |
|---|---|---|
| O1 | **Pasar MICE tumbuh kuat** | Proyeksi USD 7,4 miliar pada 2032, CAGR 13,8% |
| O2 | **Volume peristiwa hidup yang besar** | ~1,48 juta pernikahan/tahun, ditambah ulang tahun, aqiqah, wisuda |
| O3 | **Digitalisasi pemerintahan** | Dorongan e-government membuka anggaran untuk solusi digital |
| O4 | **Fragmentasi kompetitor** | Tidak ada pemain yang menguasai lebih dari satu kutub pasar |
| O5 | **Event hybrid menjadi normal** | Kebutuhan platform yang menangani fisik + daring sekaligus |
| O6 | **Ekspansi Asia Tenggara** | Malaysia, Filipina, Vietnam punya pola budaya event serupa |
| O7 | **Ekonomi kreator lokal berkembang** | Suplai desainer siap dimonetisasi |
| O8 | **AI untuk personalisasi** | Copywriting undangan, saran desain, prediksi kehadiran |

### 9.4 Threats

| # | Ancaman | Tingkat | Respons |
|---|---|---|---|
| T1 | **Canva memasuki vertikal event secara serius** | 🔴 Tinggi | Menangkan dengan kedalaman operasional & lokalisasi yang tidak akan mereka bangun |
| T2 | **Pasar pernikahan menyusut** (−28,6% dalam 10 tahun) | 🔴 Tinggi | Justru alasan utama multi-vertikal; jangan bergantung pada wedding |
| T3 | **Perang harga di undangan digital** | 🟡 Sedang | Jangan bersaing di harga; bersaing di kapabilitas operasional |
| T4 | **Pemain ticketing bergerak ke bawah pasar** | 🟡 Sedang | Bangun keunggulan di event non-tiket yang tidak menarik bagi mereka |
| T5 | **Kompetitor meniru fitur dengan cepat** | 🟡 Sedang | Moat ada di ekosistem & data, bukan di fitur |
| T6 | **Regulasi perlindungan data pribadi** | 🟡 Sedang | Bangun kepatuhan sejak awal — ini justru jadi keunggulan di B2G |
| T7 | **Kegagalan teknis di hari-H** | 🔴 Tinggi | Mode offline wajib; uji beban; dukungan standby di musim puncak |
| T8 | **Ketergantungan kebijakan WhatsApp** | 🟡 Sedang | Diversifikasi kanal: SMS, email, link langsung |

### 9.5 Matriks Strategi TOWS

| | **Opportunities** | **Threats** |
|---|---|---|
| **Strengths** | **SO — Agresif:** Gunakan cakupan multi-vertikal (S1) untuk menangkap pertumbuhan MICE (O1) sambil memanfaatkan volume wedding (O2) sebagai mesin akuisisi. Manfaatkan viral loop (S4) untuk pertumbuhan berbiaya rendah. | **ST — Defensif:** Perdalam lokalisasi (S2) sebagai benteng terhadap Canva (T1). Diversifikasi vertikal (S1) melindungi dari penyusutan pasar wedding (T2). |
| **Weaknesses** | **WO — Perbaikan:** Atasi kekosongan template (W6) dengan merekrut kreator lokal (O7). Bangun kepercayaan institusional (W4) lewat jalur kampus menuju pemerintahan (O3). | **WA — Bertahan:** Hindari perang harga (T3) dengan tidak bersaing di segmen komoditas. Jangan sebar sumber daya terbatas (W3) — menangkan satu vertikal sebelum membuka yang lain. |

---

## 10. Market Opportunity

### 10.1 Sizing — TAM / SAM / SOM

**TAM (Total Addressable Market)**
Seluruh belanja terkait penyelenggaraan event di Indonesia — MICE korporat, pernikahan, acara institusi, dan perayaan pribadi. Pasar MICE saja diproyeksikan mencapai **USD 7,4 miliar pada 2032** (CAGR 13,8%), belum termasuk belanja pernikahan dan acara sosial yang mayoritas terjadi di luar sektor formal.

**SAM (Serviceable Available Market)**
Bagian dari belanja tersebut yang dapat diambil oleh platform perangkat lunak: undangan digital, registrasi, ticketing, manajemen tamu, dan layanan sekitarnya. Estimasi konservatif: **1,5–3% dari total belanja event** adalah komponen yang dapat didigitalisasi menjadi produk berlangganan atau biaya transaksi.

**SOM (Serviceable Obtainable Market) — target 3 tahun**

| Segmen | Volume peristiwa/tahun (estimasi) | Target penetrasi Th-3 | Pengguna |
|---|---|---|---|
| Wedding | ~1,48 juta | 1,5% | ~22.000 |
| Birthday & Aqiqah | Jutaan (sulit diukur presisi) | 0,05% | ~15.000 |
| Seminar/Workshop/Webinar | Ratusan ribu | 1% | ~8.000 |
| Company Gathering | Puluhan ribu | 2% | ~2.000 |
| Reuni & Organisasi | Puluhan ribu | 1,5% | ~3.000 |
| Sekolah/Universitas/Pemerintahan | Ribuan institusi | 3% | ~500 institusi |

> **Semua angka penetrasi di atas adalah target perencanaan, bukan prediksi.** Data granular per segmen (jumlah seminar, gathering, aqiqah per tahun) tidak tersedia secara publik dan harus divalidasi lewat riset primer di kuartal pertama.

### 10.2 Pendorong Pertumbuhan Pasar

1. **Penetrasi internet dan smartphone yang tinggi** — WhatsApp adalah kanal komunikasi default, memudahkan distribusi undangan digital.
2. **Adopsi pembayaran digital (QRIS)** — memungkinkan angpao digital dan iuran online yang beberapa tahun lalu mustahil.
3. **Pertumbuhan MICE dengan dukungan pemerintah** — insentif dan kemitraan untuk menjadikan Indonesia destinasi MICE regional.
4. **Kesadaran lingkungan** — undangan digital dipersepsikan lebih ramah lingkungan.
5. **Normalisasi event hybrid** — kebutuhan platform yang menangani peserta fisik dan daring sekaligus.
6. **Digitalisasi birokrasi** — anggaran instansi bergeser ke solusi digital.

### 10.3 Angin Sakal yang Harus Diakui Jujur

| Hambatan | Data | Implikasi Strategis |
|---|---|---|
| **Pernikahan menurun** | −6,27% YoY (2024); −28,6% dalam 10 tahun | Wedding adalah pasar yang menyusut. Perlakukan sebagai pintu masuk, bukan tujuan akhir. |
| **Kesediaan membayar rendah di B2C** | Kompetitor menawarkan paket gratis dan harga rendah | Margin B2C akan tipis. Profitabilitas harus datang dari B2B. |
| **Musiman ekstrem** | Puncak Juni–Agustus & November–Desember | Arus kas tidak merata; butuh revenue berulang untuk menyeimbangkan |
| **Literasi digital tidak merata** | Segmen di luar kota besar | Butuh onboarding sangat sederhana + dukungan berbahasa lokal |

### 10.4 Konsentrasi Geografis

Empat provinsi menyumbang porsi dominan volume pernikahan nasional: **Jawa Barat (292.969), Jawa Timur (271.406), Jawa Tengah (233.204), dan Sumatera Utara (66.682)** — total lebih dari 860.000 peristiwa, atau ~58% dari nasional.

**Implikasi:** fokuskan akuisisi awal di Jawa. Efisiensi biaya akuisisi jauh lebih tinggi dibanding pendekatan nasional yang tersebar.

---

## 11. Competitor Analysis

### 11.1 Peta Lanskap Kompetitif

```
                    KEDALAMAN FITUR OPERASIONAL
                              TINGGI
                                │
        Loket ●                 │                 ○ INVITIUM
        Eventbrite ●            │                   (target)
                                │
   KHUSUS ─────────────────────┼───────────────────── SERBAGUNA
   (satu jenis event)           │              (semua jenis event)
                                │
        Satumomen ●             │              ● Canva
        Wedew ●                 │              ● Google Forms
        Katsudoto ●             │
                              RENDAH
```

**Ruang kosong:** kuadran kanan-atas — serbaguna *dan* dalam secara operasional. Tidak ada pemain yang menempatinya di Indonesia.

### 11.2 Kompetitor Langsung — Undangan Digital

| Aspek | Satumomen | Wedew | Katsudoto | Sang Mempelai |
|---|---|---|---|---|
| Fokus | Undangan multi-acara (wedding, ultah, aqiqah, korporat) | Website & undangan pernikahan | Pernikahan | Undangan kustom |
| Model | Freemium — coba gratis 12 jam, lalu paket berbayar | Gratis untuk fitur dasar, bayar untuk fitur tambahan | Berbayar per paket | Berbayar per paket |
| Kekuatan | Sudah multi-acara, brand awareness lokal, freemium efektif | Program partner/reseller aktif, harga kompetitif | Rekam jejak 8 tahun, kepercayaan pelanggan | Layanan desain kustom |
| Kelemahan | Berhenti di undangan — tidak ada modul operasional event | Fokus sempit di pernikahan saja | Tidak berkembang ke luar wedding | Skalabilitas rendah (kustom manual) |
| Ancaman bagi Invitium | 🔴 Tinggi — paling dekat secara positioning | 🟡 Sedang | 🟢 Rendah | 🟢 Rendah |

**Kesimpulan:** kutub ini padat, bersaing di harga dan desain, dan **tidak ada yang bergerak ke arah operasional event.** Ini adalah ruang yang Invitium ambil.

> ⚠️ **Satumomen adalah kompetitor paling berbahaya** — mereka sudah multi-acara (wedding, birthday, aqiqah, korporat) dengan positioning yang mirip niat awal Invitium. Diferensiasi harus jelas: mereka jual *undangan*, Invitium jual *pengelolaan event*.

### 11.3 Kompetitor Langsung — Manajemen Event & Ticketing

| Aspek | Loket | Eventbrite | Tiket.com (event) |
|---|---|---|---|
| Positioning | "Platform ticketing & event management No. 1 di Indonesia" | Platform event global | OTA dengan lini event |
| Kekuatan | Distribusi luas, integrasi pembayaran lengkap, check-in, analitik, brand kuat | Merek global, ekosistem matang, jangkauan internasional | Basis pengguna besar, integrasi travel |
| Struktur biaya | 3,5% service fee, **minimum komisi Rp500.000** | Fee per tiket + persentase | Fee per transaksi |
| Kelemahan | Minimum komisi membuat event kecil tidak ekonomis; tidak melayani event tanpa tiket sama sekali | Tidak terlokalisasi; tidak relevan untuk event undangan Indonesia | Fokus pada event besar/komersial |
| Celah yang bisa dieksploitasi | Event undangan, event gratis, event kecil, event institusi | Konteks budaya lokal | Event non-komersial |

**Kesimpulan:** kutub ini kuat di segmennya tetapi **secara struktural tidak tertarik** pada event tanpa tiket dan event kecil. Minimum komisi Rp500.000 adalah tanda jelas bahwa mereka tidak menargetkan workshop 30 orang atau reuni sekolah.

### 11.4 Kompetitor Tidak Langsung

| Kompetitor | Digunakan untuk | Mengapa berbahaya | Cara mengalahkan |
|---|---|---|---|
| **Canva** | Desain undangan, sertifikat, banner | Sudah dikenal semua orang; jika mereka menambahkan RSVP, ini masalah serius | Kedalaman operasional yang tidak akan mereka bangun; lokalisasi |
| **Google Forms + Sheets** | Registrasi & data tamu | Gratis, familiar, "cukup baik" | Tunjukkan biaya tersembunyi dari kerja manual |
| **WhatsApp Group** | Koordinasi & undangan | Nol biaya, nol friksi, sudah ada di HP semua orang | Jangan lawan — integrasikan |
| **Wedding Organizer** | Layanan lengkap | Menyerahkan semua urusan ke manusia | Jadikan mitra, bukan lawan — jual platform ke mereka |
| **Excel** | Daftar tamu, anggaran | Kebiasaan yang mendarah daging | Impor Excel harus mulus tanpa cela |

> **Kompetitor sebenarnya bukan Satumomen atau Loket. Kompetitor sebenarnya adalah kombinasi WhatsApp + Excel + Canva** — dan mereka gratis. Setiap fitur Invitium harus menjawab: "mengapa ini lebih baik daripada spreadsheet yang sudah saya punya?"

### 11.5 Matriks Perbandingan Fitur

| Fitur | Invitium (target) | Undangan Digital | Ticketing | Canva | WA+Excel |
|---|---|---|---|---|---|
| Undangan desain menarik | ✅ | ✅ | ❌ | ✅ | ❌ |
| Undangan personal per tamu | ✅ | ✅ | ⚠️ | ❌ | ❌ |
| RSVP terstruktur & analitik | ✅ | ⚠️ Dasar | ✅ | ❌ | ⚠️ Manual |
| Ticketing berbayar | ✅ | ❌ | ✅ | ❌ | ❌ |
| Check-in QR | ✅ | ❌ | ✅ | ❌ | ❌ |
| Seating chart | ✅ | ❌ | ⚠️ | ❌ | ⚠️ Manual |
| Angpao / kado digital | ✅ | ⚠️ Sebagian | ❌ | ❌ | ⚠️ Manual |
| Sertifikat massal | ✅ | ❌ | ⚠️ | ⚠️ Manual | ❌ |
| Galeri kolaboratif | ✅ | ⚠️ | ❌ | ❌ | ⚠️ |
| Koordinasi vendor | ✅ | ❌ | ❌ | ❌ | ⚠️ |
| Community space pasca-acara | ✅ | ❌ | ❌ | ❌ | ✅ |
| Multi-jenis event | ✅ | ⚠️ Sebagian | ⚠️ | ✅ | ✅ |
| Kolaborasi tim | ✅ | ❌ | ✅ | ✅ | ⚠️ |
| Biaya untuk event kecil | ✅ Gratis | ✅ Murah | ❌ Mahal | ✅ Gratis | ✅ Gratis |

✅ Kuat · ⚠️ Terbatas/manual · ❌ Tidak ada

### 11.6 Strategi Kompetitif

**Melawan platform undangan digital:**
Jangan bersaing di harga atau jumlah template. Menang di apa yang terjadi *setelah* undangan dikirim — RSVP, check-in, seating, dokumentasi. Pesan: *"Undangan cuma awal. Acaranya gimana?"*

**Melawan platform ticketing:**
Jangan menyerang segmen konser dan festival — itu benteng mereka. Ambil seluruh segmen di bawahnya: event gratis, event undangan, event institusi, workshop kecil. Pesan: *"Tanpa minimum komisi. Event 30 orang pun masuk akal."*

**Melawan Canva:**
Akui bahwa Canva lebih baik dalam desain, lalu integrasikan. Pesan: *"Desain di mana pun. Kelola acaranya di Invitium."*

**Melawan WhatsApp + Excel:**
Jangan melawan — serap. Impor Excel harus mulus, distribusi via WhatsApp harus native. Pesan: *"Tetap pakai WhatsApp. Cuma datanya nggak berantakan lagi."*

---

## 12. Product Roadmap

### 12.1 Prinsip Roadmap

1. **Menangkan satu vertikal sepenuhnya sebelum membuka vertikal berikutnya.** Kesalahan paling umum platform "semua-untuk-semua" adalah menyebar terlalu tipis dan tidak menjadi pilihan utama bagi siapa pun.
2. **Setiap fase harus memvalidasi satu hipotesis bisnis.** Jika hipotesis gagal, roadmap berubah — bukan dilanjutkan karena sudah direncanakan.
3. **Kedalaman sebelum keluasan.** Lebih baik menjadi satu-satunya pilihan untuk wedding daripada pilihan kedua untuk 12 vertikal.

### 12.2 Fase 0 — Foundation (Bulan 1–3)

**Hipotesis:** *Orang bersedia menggunakan platform baru untuk undangan jika hasilnya terlihat lebih baik dan pembuatannya lebih cepat.*

| Prioritas | Deliverable |
|---|---|
| P0 | Editor undangan dengan 30 template kurasi |
| P0 | RSVP dengan link personal per tamu |
| P0 | Impor daftar tamu dari Excel/kontak |
| P0 | Distribusi via WhatsApp |
| P0 | Dashboard sederhana: siapa dibuka, siapa konfirmasi |
| P1 | Buku ucapan digital |
| P1 | Tier gratis dengan watermark (viral loop) |

**Target keluar fase:** 1.000 event dibuat · time-to-publish < 10 menit · ≥ 40% event berasal dari referral organik.

---

### 12.3 Fase 1 — Win the Wedding (Bulan 4–9)

**Hipotesis:** *Pengguna bersedia membayar premium untuk fitur operasional hari-H, bukan hanya undangan.*

| Prioritas | Deliverable |
|---|---|
| P0 | Check-in QR (**dengan mode offline** — non-negotiable) |
| P0 | Angpao digital via QRIS + rekap otomatis |
| P0 | Galeri kolaboratif (tamu unggah foto) |
| P0 | Tier berbayar Basic/Pro/Premium |
| P1 | Seating chart visual |
| P1 | Ruang koordinasi vendor |
| P1 | Marketplace template — gelombang kreator pertama (target 100 kreator) |
| P2 | Undangan berbasis video |

**Target keluar fase:** 15.000 event · konversi berbayar ≥ 8% · NPS ≥ 45 · 500 template · ≥ 60% pengguna Pro menggunakan check-in.

---

### 12.4 Fase 2 — Expand Verticals (Bulan 10–18)

**Hipotesis:** *Mesin yang sama dapat melayani event organisasi, dan organisasi bersedia berlangganan tahunan.*

| Prioritas | Deliverable |
|---|---|
| P0 | Ticketing berbayar + berbagai jenis tiket |
| P0 | Generator & pengiriman sertifikat massal |
| P0 | Workspace tim (multi-user, role & permission) |
| P0 | Tier langganan B2B (Team & Business) |
| P0 | Modul webinar/event daring & hybrid |
| P1 | Brand kit organisasi |
| P1 | Absensi & laporan kehadiran |
| P1 | Modul iuran & patungan komunitas |
| P1 | Survei pasca-acara + laporan otomatis |
| P2 | Template event berulang (duplikasi) |

**Target keluar fase:** 200 pelanggan B2B · B2B ≥ 30% revenue · net revenue retention ≥ 100%.

---

### 12.5 Fase 3 — Institution & Community (Bulan 19–30)

**Hipotesis:** *Institusi akan mempercayakan event resmi mereka pada platform, dan event dapat berubah menjadi komunitas berkelanjutan.*

| Prioritas | Deliverable |
|---|---|
| P0 | Tier Enterprise: SSO, kontrol akses, audit trail |
| P0 | Kepatuhan & sertifikasi keamanan untuk B2G |
| P0 | Community space pasca-acara |
| P0 | Direktori alumni & manajemen keanggotaan |
| P1 | Modul khusus pendidikan (wisuda, MPLS, akreditasi) |
| P1 | Modul protokoler untuk instansi pemerintahan |
| P1 | Marketplace vendor terverifikasi |
| P2 | Analitik lanjutan & dashboard eksekutif |

**Target keluar fase:** 500 klien institusi · ≥ 20% event menghasilkan komunitas aktif > 30 hari · logo referensi di 3 kementerian/universitas besar.

---

### 12.6 Fase 4 — Platform & Regional (Bulan 31–48)

**Hipotesis:** *Invitium dapat menjadi platform tempat pihak lain membangun, dan model ini dapat direplikasi lintas negara.*

| Prioritas | Deliverable |
|---|---|
| P0 | Program kreator berskala penuh (target 5.000 template) |
| P0 | Ekspansi Malaysia & Filipina (kesamaan budaya event tertinggi) |
| P0 | Multi-bahasa & multi-mata uang |
| P1 | Marketplace integrasi pihak ketiga |
| P1 | Program white-label untuk EO besar |
| P1 | Fitur berbasis AI: saran desain, prediksi kehadiran, copywriting |
| P2 | Program mitra & reseller regional |

**Target keluar fase:** kehadiran di 3 negara · ≥ 25% revenue dari luar Indonesia · ekosistem kreator swasembada.

---

### 12.7 Ringkasan Roadmap

| Fase | Periode | Fokus | Segmen | Metrik Utama |
|---|---|---|---|---|
| 0 — Foundation | Bln 1–3 | Undangan & RSVP | Wedding | Event dibuat |
| 1 — Win Wedding | Bln 4–9 | Operasional hari-H | Wedding, Birthday, Aqiqah | Konversi berbayar |
| 2 — Expand | Bln 10–18 | Ticketing & tim | Seminar, Workshop, Gathering, Reuni | Pelanggan B2B |
| 3 — Institution | Bln 19–30 | Kepatuhan & komunitas | Sekolah, Universitas, Organisasi, Pemerintahan | Kontrak institusi |
| 4 — Platform | Bln 31–48 | Ekosistem & regional | Semua + internasional | Revenue regional |

### 12.8 Yang Sengaja TIDAK Dibangun (Anti-Roadmap)

Sama pentingnya dengan apa yang dibangun:

- ❌ **Editor desain dari nol yang menyaingi Canva** — kalah sebelum mulai. Integrasikan saja.
- ❌ **Layanan wedding organizer** — bisnis jasa, bukan produk; tidak dapat diskalakan.
- ❌ **Aplikasi chat sendiri** — WhatsApp sudah menang. Jangan lawan.
- ❌ **Live streaming sendiri** — komoditas, mahal; integrasikan penyedia yang ada.
- ❌ **Ekspansi ke pasar Barat lebih awal** — keunggulan Invitium adalah lokalisasi; hilang di pasar Barat.
- ❌ **Marketplace vendor sebelum ada volume** — dua sisi kosong = platform mati.

---

## 13. Product Positioning

### 13.1 Positioning Statement

> **Invitium adalah platform event & community all-in-one untuk siapa pun di Indonesia yang menyelenggarakan acara — menyatukan undangan, tamu, pembayaran, dan kenangan dalam satu tempat yang semudah Canva.**

### 13.2 Tagline

**Utama:** *"Satu Platform, Semua Acara."*

**Alternatif per segmen:**
- Wedding: *"Dari undangan sampai hari bahagia."*
- Korporat: *"Event profesional, tanpa tim event."*
- Institusi: *"Acara resmi, terdokumentasi rapi."*
- Komunitas: *"Acaranya selesai, komunitasnya jalan terus."*

### 13.3 Positioning Map

**Sumbu: Kemudahan Penggunaan × Kelengkapan Kapabilitas**

```
       KELENGKAPAN KAPABILITAS (TINGGI)
                    │
      Loket ●       │        ○ INVITIUM
   Eventbrite ●     │           ★ target
                    │
  SULIT ────────────┼──────────── MUDAH
                    │
      Excel ●       │      ● Canva
   Google Form ●    │      ● Satumomen
                    │      ● Wedew
                    │      ● WhatsApp
              (RENDAH)
```

**Kuadran target: kanan-atas — mudah *dan* lengkap.** Inilah tepatnya posisi yang ditempati Canva di kategori desain, dan posisi yang kosong di kategori event Indonesia.

### 13.4 Analogi "Canva untuk Event" — Dibedah

| Prinsip Canva | Padanan di Invitium | Status |
|---|---|---|
| Template mengalahkan kanvas kosong | Pustaka template event lengkap | 🎯 Inti |
| Gratis yang benar-benar berguna | Tier gratis untuk event kecil, selamanya | 🎯 Inti |
| Sederhana di permukaan, kuat di dalam | Wizard untuk pemula, kontrol penuh untuk profesional | 🎯 Inti |
| Ekosistem kreator | Marketplace template dengan bagi hasil | 🎯 Inti |
| Kolaborasi tim | Workspace multi-user | 🎯 Inti |
| Bottom-up ke enterprise | Individu → tim → institusi | 🎯 Inti |
| Karya dibagikan = pemasaran gratis | Undangan dibagikan ke ratusan tamu | 🎯 **Bahkan lebih kuat** dari Canva |

> **Di mana analogi ini menyesatkan:** desain Canva bersifat berulang dan sering (pengguna kembali mingguan). Event bersifat episodik dan jarang. Frekuensi rendah adalah tantangan struktural yang tidak dihadapi Canva.
>
> **Konsekuensi strategis:** Invitium **harus** membangun alasan untuk kembali. Itulah fungsi sesungguhnya dari *community space* dan strategi multi-vertikal — mengubah pengguna sekali-seumur-hidup menjadi pengguna berulang. Ini bukan fitur tambahan; ini adalah syarat kelangsungan model bisnis.

### 13.5 Arsitektur Merek

| Elemen | Definisi |
|---|---|
| **Kepribadian merek** | Hangat, membantu, dapat diandalkan, modern tanpa berjarak |
| **Nada komunikasi** | Bahasa Indonesia yang natural dan tidak kaku; jelas, bukan korporat |
| **Nilai inti** | Kemudahan · Keindahan · Keandalan · Kebersamaan |
| **Simbol** | Akar kata *invitare* (mengundang) — undangan sebagai titik awal setiap kebersamaan |
| **Janji merek** | "Acaramu akan berjalan lancar, dan kamu bisa menikmatinya." |

**Mengapa nama "Invitium" bekerja:** berakar pada *invitare* (mengundang) — menautkan merek langsung ke titik masuk produk, yaitu undangan. Nama ini distingtif, mudah dilindungi secara hukum, dan tidak terikat satu bahasa sehingga siap dibawa ke ekspansi regional pada Fase 4.

> ⚠️ **Trade-off yang perlu diakui.** Nama sebelumnya membawa kata "kita" yang secara budaya hangat dan komunal. "Invitium" kehilangan kehangatan itu dan terdengar lebih formal serta kebarat-baratan — kerugian nyata pada segmen B2C di luar kota besar, tempat nama berbahasa Indonesia terasa lebih dekat. Kompensasinya harus datang dari **nada komunikasi**, bukan dari nama: seluruh copy produk wajib menggunakan Bahasa Indonesia yang natural dan personal untuk mengimbangi jarak yang diciptakan nama. Tagline "Satu Platform, Semua Acara" menjadi lebih penting justru karena nama merek tidak lagi mengerjakan tugas itu.

### 13.6 Pesan Kunci per Segmen

| Segmen | Pesan Utama | Bukti Pendukung |
|---|---|---|
| **Wedding** | "Bukan cuma undangan cantik — semua tamumu terkelola." | Check-in 5 detik, RSVP akurat, angpao tercatat |
| **Birthday & Aqiqah** | "Bikin acara spesial dalam 10 menit." | Template siap pakai, gratis untuk acara kecil |
| **Seminar & Workshop** | "Registrasi sampai sertifikat, otomatis." | Sertifikat 500 peserta dalam satu klik |
| **Webinar** | "Fisik, daring, atau keduanya — satu platform." | Modul hybrid terintegrasi |
| **Company Gathering** | "Event profesional tanpa perlu tim event." | Brand kit, kolaborasi tim, laporan eksekutif |
| **Reuni** | "Kumpul lagi, dan tetap terhubung setelahnya." | Iuran transparan, direktori alumni, community space |
| **Sekolah & Universitas** | "Dari MPLS sampai wisuda, satu sistem." | Absensi terverifikasi, sertifikat resmi |
| **Organisasi** | "Kelola anggota dan acara sekaligus." | Manajemen keanggotaan + event |
| **Pemerintahan** | "Acara resmi yang bisa dipertanggungjawabkan." | Audit trail, laporan kehadiran, kepatuhan data |

### 13.7 Prinsip Perbedaan (Points of Difference)

| # | Klaim | Bukti | Sulit ditiru? |
|---|---|---|---|
| POD1 | Satu-satunya platform yang menangani seluruh siklus event | Modul dari perencanaan sampai komunitas | ⭐⭐⭐⭐ |
| POD2 | Melayani 12 vertikal dari satu akun | Template & modul per vertikal | ⭐⭐⭐ |
| POD3 | Tanpa minimum komisi untuk event berbayar | Struktur biaya 2,5% tanpa minimum | ⭐⭐⭐⭐ |
| POD4 | Dibangun untuk konteks Indonesia | Angpao, adat, WhatsApp-first, QRIS | ⭐⭐⭐⭐⭐ |
| POD5 | Event berlanjut menjadi komunitas | Community space & direktori pasca-acara | ⭐⭐⭐⭐ |

---

## 14. Metrik Keberhasilan & Rekomendasi

### 14.1 North Star Metric

> **Jumlah "Successfully Completed Events" per bulan**
> — event yang dipublikasikan, memiliki ≥ 20 tamu terkonfirmasi, dan menggunakan ≥ 1 modul di hari-H.

**Mengapa metrik ini:** ia menangkap nilai nyata yang tersampaikan, bukan sekadar pendaftaran. Pengguna yang mendaftar tapi tidak menyelesaikan event tidak menghasilkan nilai bagi siapa pun.

### 14.2 Metrik Pendukung

| Kategori | Metrik | Target Th-1 |
|---|---|---|
| **Akuisisi** | Event baru dibuat/bulan | 3.000 |
| **Aktivasi** | % daftar → publikasi event | ≥ 45% |
| **Retensi** | % pengguna membuat event ke-2 dalam 12 bulan | ≥ 15% |
| **Revenue** | Konversi gratis → berbayar | ≥ 8% |
| **Referral** | Tamu → pengguna baru | ≥ 2% dari total tamu |
| **Kualitas** | NPS | ≥ 45 |
| **Ekosistem** | Kreator aktif | 100 |
| **Keandalan** | Uptime di hari-H event | ≥ 99,9% |

### 14.3 Tiga Rekomendasi Paling Penting

**1. Menangkan wedding sepenuhnya sebelum menyentuh vertikal lain.**
Godaan terbesar adalah membangun untuk 12 segmen sekaligus karena visinya besar. Ini adalah cara paling pasti untuk gagal. Canva memulai dengan desain presentasi sederhana, bukan dengan 100 kategori. Jadilah pilihan yang jelas untuk satu hal dulu.

**2. Validasi hipotesis retensi sedini mungkin.**
Seluruh model bisnis bergantung pada asumsi bahwa pengguna wedding akan kembali untuk event lain. Jika asumsi ini salah, Invitium adalah bisnis akuisisi berbiaya tinggi dengan LTV rendah — model yang tidak berkelanjutan. **Uji ini di bulan ke-6, bukan tahun ke-2.** Cara menguji: lacak apakah pengguna Fase 0 kembali membuat event non-wedding dalam 6 bulan.

**3. Perlakukan keandalan hari-H sebagai fitur utama, bukan urusan teknis.**
Pernikahan terjadi sekali. Jika check-in gagal, tidak ada kesempatan kedua — dan kegagalan itu akan diceritakan ke 300 tamu. Mode offline bukan opsi tambahan; ia adalah syarat untuk masuk pasar ini.

### 14.4 Risiko Terbesar yang Harus Dipantau

| Risiko | Sinyal peringatan dini | Rencana kontinjensi |
|---|---|---|
| Retensi B2C terlalu rendah | < 10% pengguna membuat event kedua dalam 12 bulan | Percepat pivot ke B2B; ubah B2C jadi murni kanal akuisisi |
| Canva masuk kategori event | Pengumuman fitur RSVP/undangan di Canva | Percepat kedalaman operasional & kunci segmen institusi |
| CAC melampaui LTV di B2C | CAC berbayar > Rp80.000 | Kurangi iklan berbayar; fokus penuh pada viral loop & SEO |
| Ekosistem kreator tidak terbentuk | < 50 kreator aktif setelah 12 bulan | Produksi template in-house; tunda strategi marketplace |
| Musiman menekan kas | Revenue kuartal sepi < 40% kuartal puncak | Prioritaskan kontrak B2B tahunan dibayar di muka |

---

## Lampiran — Sumber Data

Data pasar yang dikutip dalam dokumen ini berasal dari:

- **BPS (Badan Pusat Statistik)** — data nikah dan cerai menurut provinsi, 2024
- **Astute Analytica** — Indonesia MICE Market Size, Growth & Forecast to 2032
- **6Wresearch** — Indonesia MICE Industry Market 2025–2031
- **Loket.com** — struktur biaya layanan publik
- **Satumomen, Wedew, Katsudoto, Sang Mempelai** — halaman harga dan fitur publik

**Keterbatasan data yang harus diakui:**
Tidak tersedia data publik yang kredibel mengenai ukuran pasar undangan digital Indonesia dalam nilai rupiah. Estimasi TAM/SAM/SOM dalam dokumen ini dibangun dari volume peristiwa (jumlah pernikahan) dikalikan asumsi harga, bukan dari riset pasar primer. **Angka-angka tersebut adalah kerangka perencanaan, bukan proyeksi tervalidasi**, dan harus dikonfirmasi melalui riset primer sebelum digunakan dalam materi penggalangan dana.

---

*Dokumen ini adalah dokumen hidup. Setiap asumsi di dalamnya adalah hipotesis yang menunggu diuji, bukan kebenaran yang menunggu dieksekusi.*
