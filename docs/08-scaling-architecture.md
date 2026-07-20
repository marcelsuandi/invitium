# Scaling Architecture
## Invitium — Evolusi Arsitektur dari 100 hingga 1.000.000 Pengguna

| Atribut | Nilai |
|---|---|
| **Dokumen** | Scaling Architecture & Capacity Plan |
| **Produk** | Invitium v1.0 |
| **Versi** | 1.0 · Juli 2026 |
| **Disusun oleh** | CTO |
| **Dokumen Induk** | 01 Business Analysis · 02 SRS · 03 Software Architecture · 04 Database Design · 06 Deployment Guide · 07 AI Architecture |

---

## Daftar Isi

1. [Peringatan: "Pengguna" Bukan Satuan Beban](#1-peringatan-pengguna-bukan-satuan-beban)
2. [Model Beban Invitium](#2-model-beban-invitium)
3. [Temuan yang Mengubah Segalanya](#3-temuan-yang-mengubah-segalanya)
4. [Ringkasan Lima Tahap](#4-ringkasan-lima-tahap)
5. [Tahap 1 — 100 Pengguna](#5-tahap-1--100-pengguna)
6. [Tahap 2 — 1.000 Pengguna](#6-tahap-2--1000-pengguna)
7. [Tahap 3 — 10.000 Pengguna](#7-tahap-3--10000-pengguna)
8. [Tahap 4 — 100.000 Pengguna](#8-tahap-4--100000-pengguna)
9. [Tahap 5 — 1.000.000 Pengguna](#9-tahap-5--1000000-pengguna)
10. [Database](#10-database)
11. [Cache](#11-cache)
12. [CDN](#12-cdn)
13. [Object Storage](#13-object-storage)
14. [Queue](#14-queue)
15. [Search Engine](#15-search-engine)
16. [AI Server](#16-ai-server)
17. [Monitoring](#17-monitoring)
18. [Cost Optimization](#18-cost-optimization)
19. [Pemicu Migrasi](#19-pemicu-migrasi)
20. [Yang Tidak Pernah Berubah](#20-yang-tidak-pernah-berubah)

---

# 1. Peringatan: "Pengguna" Bukan Satuan Beban

Sebelum satu pun keputusan arsitektur dibuat, satu hal harus diluruskan:
**jumlah pengguna terdaftar hampir tidak berkorelasi dengan beban sistem
Invitium.**

Tiga alasan, dan ketiganya spesifik pada produk ini.

## 1.1 Setiap pengguna membawa ratusan orang lain

Satu penyelenggara mengundang rata-rata **250 tamu**. Tamu tidak mendaftar, tidak
punya akun, dan tidak terhitung dalam metrik "pengguna" — tetapi merekalah yang
menghasilkan mayoritas mutlak lalu lintas.

Pengalinya sekitar **150×**. Seribu penyelenggara berarti ratusan ribu sesi tamu.
Merancang kapasitas berdasarkan angka penyelenggara akan meleset dua digit.

## 1.2 Beban terkonsentrasi pada beberapa jam dalam setahun

Pernikahan Indonesia menumpuk pada Juni–Agustus dan November–Desember (CON-04),
mayoritas jatuh di hari Sabtu, dan tamu membuka undangan pada malam menjelang
acara.

Konsekuensinya, rasio puncak terhadap rata-rata jauh melampaui 3× yang tertulis
di dokumen deployment. Sasaran kapasitas yang benar bukan "rata-rata tahunan",
melainkan **Sabtu malam di bulan Juli, pukul 17.00–21.00**.

## 1.3 Ada tiga profil beban yang sangat berbeda

| Profil | Bentuk | Menekan | Waktu |
|---|---|---|---|
| **Penyebaran undangan** | Ledakan tulis + panggilan eksternal | Antrean, penyedia pesan | H-30 sampai H-7, siang hari |
| **Pembacaan undangan** | Banjir baca, sangat dapat di-cache | CDN, jalur baca | H-7 sampai H, malam hari |
| **Check-in** | Ledakan tulis pendek, latensi ketat | Sinkronisasi, bukan server | Hari-H, 2 jam |

Sistem yang dioptimalkan untuk salah satunya akan gagal pada dua lainnya.
Inilah alasan arsitektur memisahkan jalur baca publik dari aplikasi penyelenggara
(ADR-07) dan menjadikan check-in offline-first (ADR-08) sejak hari pertama.

---

# 2. Model Beban Invitium

## 2.1 Asumsi

Seluruh angka dalam dokumen ini diturunkan dari asumsi berikut. Bila asumsi
berubah, angkanya berubah — jadi mereka dinyatakan terbuka, bukan disembunyikan.

| Parameter | Nilai | Sumber |
|---|---|---|
| Tamu per event | 250 | Rata-rata pernikahan Indonesia menengah |
| Event per pengguna per tahun | 1,2 | BA: retensi rendah, ~15% membuat event kedua |
| Pembukaan undangan per tamu | 2,5 | Tamu membuka ulang untuk lokasi dan waktu |
| Tingkat RSVP | 60% | Target NFR |
| Tingkat kehadiran | 72% dari diundang | Estimasi industri |
| Pesan per tamu | 1,8 | Undangan + rata-rata pengingat |
| Pangsa bulan puncak | 14% event setahun | Juli |
| Pangsa Sabtu | 55% event bulan itu | Pengelompokan akhir pekan |
| Puncak malam | 40% pembacaan dalam 4 jam | Perilaku tamu |

## 2.2 Beban Baca — Sabtu Puncak

| Pengguna | Event/tahun | Event Sabtu puncak | Tamu | Pembacaan | Permintaan/detik |
|---:|---:|---:|---:|---:|---:|
| 100 | 120 | 2 | 537 | 1.343 | ~0,04 |
| 1.000 | 1.200 | 21 | 5.372 | 13.430 | 0,4 |
| 10.000 | 12.000 | 215 | 53.721 | 134.302 | 3,7 |
| 100.000 | 120.000 | 2.149 | 537.209 | 1.343.023 | 37 |
| 1.000.000 | 1.200.000 | 21.488 | 5.372.093 | 13.430.233 | **373** |

## 2.3 Beban Tulis — Sabtu Puncak

| Pengguna | RSVP | Catatan check-in | Pesan terkirim | Tulis/detik saat check-in |
|---:|---:|---:|---:|---:|
| 100 | 322 | 387 | 967 | 0,1 |
| 1.000 | 3.223 | 3.868 | 9.670 | 0,5 |
| 10.000 | 32.233 | 38.679 | 96.698 | 5,4 |
| 100.000 | 322.326 | 386.791 | 966.977 | 54 |
| 1.000.000 | 3.223.256 | 3.867.907 | 9.669.767 | **537** |

## 2.4 Volume Data Kumulatif — 3 Tahun

| Pengguna | Baris tamu | Catatan check-in | Riwayat notifikasi | Media |
|---:|---:|---:|---:|---:|
| 100 | 90 rb | 65 rb | 162 rb | 0,1 TB |
| 1.000 | 900 rb | 648 rb | 1,6 jt | 1,3 TB |
| 10.000 | 9 jt | 6,5 jt | 16 jt | 12,6 TB |
| 100.000 | 90 jt | 65 jt | 162 jt | **126 TB** |
| 1.000.000 | 900 jt | 648 jt | 1,6 miliar | **1,26 PB** |

## 2.5 Uji Realitas Pasar

| Pengguna | Event/tahun | Sebagai % seluruh pernikahan Indonesia |
|---:|---:|---:|
| 100.000 | 120.000 | 8,1% |
| 1.000.000 | 1.200.000 | **81,1%** |

BPS mencatat 1,48 juta pernikahan di Indonesia pada 2024, dan angkanya menurun.

**Satu juta pengguna penyelenggara pernikahan di Indonesia secara matematis tidak
mungkin.** Delapan puluh satu persen pangsa pasar seluruh pernikahan nasional
bukan target, itu fantasi.

Karena itu Tahap 5 dalam dokumen ini **hanya dapat terjadi melalui dua jalur**:
multi-vertikal yang sungguh-sungguh (seminar, workshop, gathering korporat —
volumenya jauh lebih besar dan berulang), dan ekspansi regional. Merancang Tahap 5
sebagai "Invitium yang lebih besar" adalah kesalahan; ia adalah **produk yang
berbeda dengan bauran beban yang berbeda.**

---

# 3. Temuan yang Mengubah Segalanya

Setelah menghitung beban, satu temuan muncul yang lebih penting daripada seluruh
keputusan infrastruktur dalam dokumen ini.

## 3.1 Biaya pesan mengerdilkan biaya infrastruktur

| Pengguna | Infrastruktur/bulan | Pesan/bulan @Rp400 | Rasio |
|---:|---:|---:|---:|
| 100 | Rp685 rb | Rp1,8 jt | 2,6× |
| 1.000 | Rp1,6 jt | Rp18 jt | 11× |
| 10.000 | Rp10,4 jt | Rp180 jt | **17×** |
| 100.000 | Rp76,6 jt | Rp1,8 M | **23×** |
| 1.000.000 | Rp645 jt | Rp18 M | **28×** |

Seluruh perdebatan tentang basis data, cache, dan sharding menyangkut komponen
biaya yang **kurang dari 5%** dari struktur biaya variabel Invitium.

## 3.2 Dan pada harga tertentu, setiap event berbayar merugi

Membandingkan biaya pesan dengan harga tier di Business Analysis:

| Tier | Kuota tamu | Pesan dibutuhkan | Harga | Margin @Rp150 | Margin @Rp400 |
|---|---:|---:|---:|---:|---:|
| Gratis | 50 | 90 | Rp0 | −Rp13.500 | −Rp36.000 |
| Basic | 200 | 360 | Rp99.000 | +Rp45.000 | **−Rp45.000** |
| Pro | 500 | 900 | Rp249.000 | +Rp114.000 | **−Rp111.000** |
| Premium | 1.500 | 2.700 | Rp599.000 | +Rp194.000 | **−Rp481.000** |

**Harga pesan maksimum agar tier tetap bermargin 60%:**

| Tier | Batas harga per pesan |
|---|---:|
| Basic | Rp110 |
| Pro | Rp111 |
| Premium | Rp89 |

> ⚠️ **Ini adalah risiko terbesar yang dihadapi Invitium, dan ia bukan risiko
> teknis.** SRS mencatatnya sebagai OI-01 — tarif penyedia pesan belum
> dikonfirmasi. Dokumen ini mengubah statusnya dari "isu terbuka" menjadi
> **prasyarat kelayakan bisnis**. Bila tarif efektif melebihi sekitar Rp110 per
> pesan, model harga di Business Analysis tidak dapat dijalankan apa adanya, dan
> tidak ada optimasi infrastruktur yang dapat menyelamatkannya.

## 3.3 Tiga konsekuensi arsitektural

**Pertama, kredit pesan wajib menjadi satuan tagihan tersendiri**, bukan fasilitas
yang disertakan tanpa batas dalam tier. FR-13-014 sudah menyediakan kerangkanya;
temuan ini menaikkannya dari "sebaiknya" menjadi "wajib".

**Kedua, tier gratis tidak boleh mengirim pesan lewat sistem sama sekali.**
Pengguna gratis memperoleh tautan untuk disalin dan disebar sendiri lewat aplikasi
pesan mereka. FR-05-004 sudah mencantumkan "penyalinan tautan manual" sebagai
kanal — ternyata itu bukan sekadar kenyamanan, melainkan **katup penyelamat
ekonomi**.

**Ketiga, mendorong penyebaran manual adalah optimasi biaya terbesar yang
tersedia**, dan ia berbiaya nol secara teknis. Setiap tautan yang disalin dan
dikirim sendiri oleh penyelenggara adalah pesan yang tidak perlu dibayar.

## 3.4 Data terbesar bukan basis data, melainkan media

Pada 100.000 pengguna, basis data transaksional berukuran puluhan gigabyte —
sepenuhnya nyaman. Pada waktu yang sama, media mencapai **126 TB**, dan pada
1.000.000 pengguna menjadi **1,26 PB**.

| Pengguna | Media 3 tahun | Panas seluruhnya | 80% dipindah ke dingin | Penghematan |
|---:|---:|---:|---:|---:|
| 10.000 | 12,6 TB | $189/bln | $78/bln | 59% |
| 100.000 | 126 TB | $1.890/bln | $781/bln | 59% |
| 1.000.000 | 1,26 PB | $18.900/bln | $7.812/bln | 59% |

Retensi berjenjang (BR-071) bukan fitur kepatuhan yang bagus untuk dimiliki — ia
adalah pengendali biaya terbesar kedua setelah pesan.

---

# 4. Ringkasan Lima Tahap

| | 100 | 1.000 | 10.000 | 100.000 | 1.000.000 |
|---|---|---|---|---|---|
| **Bentuk** | 1 server | 1 server | App + DB terpisah | Multi-node | Multi-region |
| **Database** | 1 Postgres | 1 Postgres | + replika baca | + partisi, pooler | + shard per wilayah |
| **Cache** | Redis bersama | Redis bersama | Redis khusus | Redis cluster | Cluster + edge KV |
| **CDN** | Cloudflare gratis | Cloudflare gratis | Cloudflare Pro | Enterprise + edge cache | Multi-CDN |
| **Object Storage** | S3-compatible | + retensi berjenjang | + CDN di depan | + lifecycle otomatis | + multi-region |
| **Queue** | Redis | Redis | Redis + jalur prioritas | Broker khusus | Broker terpartisi |
| **Search** | Postgres FTS | Postgres FTS | Postgres + pgvector | Mesin khusus | Mesin terdistribusi |
| **AI** | API provider | API provider | API + cache agresif | API + embedding lokal | Hibrida |
| **Monitoring** | Self-hosted | Self-hosted | + eksternal | Terkelola | Terkelola + on-call |
| **Tim engineering** | 1–3 | 3–5 | 6–12 | 20–40 | 80+ |
| **Infra/bulan** | Rp685 rb | Rp1,6 jt | Rp10,4 jt | Rp76,6 jt | Rp645 jt |
| **Modular monolith?** | ✅ | ✅ | ✅ | 🟡 sebagian pecah | ❌ layanan terpisah |

---

# 5. Tahap 1 — 100 Pengguna

## 5.1 Beban Nyata

0,04 permintaan per detik pada puncak. Dua event pada Sabtu tersibuk. Basis data
berukuran ratusan megabyte.

## 5.2 Arsitektur

Persis seperti yang tertulis di dokumen 06. Satu server, `compose.prod.yml`,
tanpa perubahan.

```mermaid
graph LR
    U["Pengguna & Tamu"] --> CF["Cloudflare"]
    CF --> N["Nginx"]
    N --> A["API × 2"]
    N --> W["Web statis"]
    A --> P[("PostgreSQL")]
    A --> R[("Redis")]
    A --> O["Object Storage"]
    WK["Worker"] --> P
    WK --> R
```

## 5.3 Yang Harus Dikerjakan

**Bukan infrastruktur.** Pada tahap ini seluruh waktu engineering seharusnya masuk
ke produk: modul event, tamu, undangan, RSVP. Server menganggur 99% waktu.

Satu-satunya pekerjaan operasional yang benar-benar penting adalah **membuktikan
backup dapat dipulihkan** (`make verify-backup`). Bila ini belum pernah dijalankan
sungguhan, itu risiko yang jauh lebih besar daripada apa pun yang berkaitan
dengan skala.

## 5.4 Yang Tidak Boleh Dikerjakan

| Godaan | Mengapa ditolak |
|---|---|
| Kubernetes | Menambah kompleksitas operasional besar untuk beban yang muat di satu laptop |
| Memisahkan layanan | Batas domain belum stabil; ADR-01 |
| Replika baca | Tidak ada beban baca yang perlu dipisah |
| Mesin pencari | Postgres menangani ini dengan sangat baik pada skala ini |
| Auto-scaling | Tidak ada yang perlu diskalakan |

---

# 6. Tahap 2 — 1.000 Pengguna

## 6.1 Beban Nyata

0,4 permintaan per detik. Dua puluh satu event pada Sabtu puncak. Basis data
beberapa gigabyte. Media 1,3 TB setelah tiga tahun.

## 6.2 Apa yang Berubah

**Secara teknis, hampir tidak ada.** Satu server masih sangat memadai. Yang
berubah adalah **konsekuensi kegagalan**: dua puluh satu pernikahan pada satu
Sabtu berarti gangguan dua jam menyentuh dua puluh satu keluarga yang acaranya
tidak dapat diulang.

## 6.3 Yang Harus Dikerjakan

| Prioritas | Pekerjaan | Alasan |
|---|---|---|
| 🔴 | **Naikkan RAM/CPU server** (vertikal) | Termurah, tercepat, tanpa perubahan arsitektur |
| 🔴 | **Pengarsipan WAL berkelanjutan** | Menutup kesenjangan RPO 6 jam → 5 menit (NFR-RL-006) |
| 🔴 | **Uji beban 3× sebelum musim puncak** | Sebelum Juni, bukan saat Juni |
| 🟠 | Retensi media berjenjang | Mulai sebelum volumenya menyakitkan |
| 🟠 | Peringatan eksternal (di luar server) | Bila server mati, Alertmanager ikut mati |
| 🟡 | Halaman status publik | Mengurangi beban dukungan saat gangguan |

## 6.4 Keputusan Penting: Kapan Memisahkan Database

Belum. Tetapi **tetapkan pemicunya sekarang**, saat kepala masih dingin:

> Pisahkan PostgreSQL ke mesin sendiri ketika **salah satu** terpenuhi:
> - Pemakaian CPU basis data melebihi 60% selama lebih dari 15 menit pada puncak
> - Terdapat ≥ 50 event berbayar terjadwal dalam satu bulan
> - Gangguan pernah menyentuh event pelanggan yang sedang berlangsung

Menetapkan pemicu di depan mencegah keputusan diambil di tengah insiden, ketika
penilaian paling buruk.

---

# 7. Tahap 3 — 10.000 Pengguna

## 7.1 Beban Nyata

3,7 permintaan baca per detik, 5,4 tulis per detik saat check-in. 215 event pada
Sabtu puncak. Basis data puluhan gigabyte, media 12,6 TB.

Angka permintaan masih kecil. **Yang menjadi masalah bukan throughput, melainkan
ketersediaan dan biaya.**

## 7.2 Apa yang Pecah Lebih Dahulu

| Urutan | Yang pecah | Gejala |
|---|---|---|
| 1 | **Ketersediaan satu server** | 215 pernikahan Sabtu; satu reboot menyentuh semuanya |
| 2 | **Biaya pesan** | Rp180 jt/bulan pada Rp400/pesan — 17× biaya infrastruktur |
| 3 | Kontensi koneksi basis data | Puncak bersamaan menghabiskan pool |
| 4 | Beban analitik mengganggu transaksional | Laporan berjalan saat check-in |

## 7.3 Arsitektur Sasaran

```mermaid
graph TB
    U["Pengguna & Tamu"] --> CF["Cloudflare Pro<br/>cache /i/ agresif"]
    CF --> LB["Nginx"]

    subgraph APP["Node aplikasi"]
        A1["API × 3"]
        A2["Jalur baca publik × 2"]
        W1["Worker realtime"]
        W2["Worker bulk"]
    end

    LB --> A1
    LB --> A2

    subgraph DATA["Node data terpisah"]
        PP[("Postgres primer")]
        PR[("Replika baca")]
        RD[("Redis khusus")]
    end

    A1 --> PP
    A2 --> PR
    A1 --> RD
    W1 --> PP
    W2 --> PP
    PP -.->|"replikasi"| PR

    W2 --> MSG["Penyedia pesan"]
    A1 --> OS["Object Storage<br/>+ lifecycle"]

    style PR fill:#1a4d2e,color:#fff
```

## 7.4 Perubahan Utama

| Komponen | Dari | Menjadi | Alasan |
|---|---|---|---|
| Basis data | Bersama dengan app | Mesin sendiri + replika baca | Isolasi sumber daya; laporan tidak mengganggu transaksi |
| Worker | Satu kumpulan | Dipisah realtime vs bulk | Penyebaran 50.000 undangan tidak boleh menunda notifikasi check-in |
| Redis | Bersama | Instans khusus | Antrean dan cache mulai bersaing |
| CDN | Gratis | Pro + aturan cache | `/i/` menjadi lalu lintas dominan |
| Media | Panas seluruhnya | Lifecycle otomatis | Menghemat 59% biaya penyimpanan |

## 7.5 Yang Masih Tidak Perlu

Microservice, Kubernetes, mesin pencari khusus, sharding, multi-region. Modular
monolith masih pilihan yang benar — tim 6–12 orang belum menghadapi hambatan
koordinasi rilis yang menjadi alasan sesungguhnya memecah layanan.

---

# 8. Tahap 4 — 100.000 Pengguna

## 8.1 Beban Nyata

37 permintaan baca per detik, 54 tulis per detik saat check-in puncak. 2.149 event
pada Sabtu puncak — setengah juta tamu dalam satu akhir pekan.

Data: 90 juta baris tamu, 65 juta catatan check-in, 162 juta riwayat notifikasi,
**126 TB media**.

## 8.2 Apa yang Pecah Lebih Dahulu

| Urutan | Yang pecah | Mengapa |
|---|---|---|
| 1 | **Biaya pesan** | Rp1,8 miliar/bulan — mengancam kelayakan bisnis, bukan sistem |
| 2 | **Tabel notifikasi & audit** | 162 juta baris; partisi menjadi wajib, bukan opsional |
| 3 | **Penulis tunggal Postgres** | 54 tulis/detik masih aman, tetapi ledakan check-in bersamaan tidak |
| 4 | Biaya penyimpanan media | 126 TB |
| 5 | Koordinasi rilis | 20–40 engineer dalam satu basis kode |

## 8.3 Arsitektur Sasaran

```mermaid
graph TB
    U["Tamu"] --> CDN["CDN + edge cache<br/>halaman undangan"]
    O["Penyelenggara"] --> LB["Load balancer"]
    CDN -.->|"cache miss"| LB

    subgraph APP["Lapisan aplikasi — auto-scale"]
        A["API"]
        RP["Jalur baca publik"]
        WR["Worker realtime"]
        WB["Worker bulk"]
        WM["Worker media"]
    end

    LB --> A
    LB --> RP

    subgraph DATA["Lapisan data"]
        PGP[("Postgres primer<br/>terpartisi")]
        PGR1[("Replika 1")]
        PGR2[("Replika 2")]
        POOL["Connection pooler"]
        RC[("Redis Cluster")]
        AN[("Gudang analitik")]
    end

    A --> POOL --> PGP
    RP --> PGR1
    WB --> PGR2
    PGP -.-> PGR1
    PGP -.-> PGR2
    PGP -.->|"CDC"| AN

    subgraph ASYNC["Asinkron"]
        BR["Broker antrean khusus"]
    end
    A --> BR --> WR
    BR --> WB
    BR --> WM

    WM --> OS["Object Storage<br/>berjenjang + CDN"]
    SE["Mesin pencari<br/>template & vendor"]
    A --> SE

    style PGP fill:#7f1d1d,color:#fff
```

## 8.4 Perubahan Utama

| Komponen | Perubahan | Pemicu |
|---|---|---|
| **Partisi tabel** | `notification_delivery`, `audit_log`, dan kini `checkin_record` | Melewati ~50 juta baris |
| **Connection pooler** | Ditambahkan di depan Postgres | Ratusan koneksi aplikasi |
| **Replika baca ganda** | Satu untuk jalur publik, satu untuk pekerjaan bulk | Pemisahan beban |
| **Broker antrean khusus** | Menggantikan Redis untuk antrean | Ketahanan dan pengamatan |
| **Mesin pencari** | Template dan vendor pindah keluar Postgres | Relevansi, bukan volume |
| **Gudang analitik** | Terpisah via CDC | Kueri analitik tidak menyentuh produksi |
| **Pemisahan layanan pertama** | `notification` dan `media` keluar | Ini yang sudah paling siap (SAD §6.5) |

## 8.5 Batas Modular Monolith Tercapai

ADR-01 mencantumkan kondisi pembatalan: **tim melampaui 15 engineer dan koordinasi
rilis menjadi hambatan terukur.** Pada 20–40 engineer, kondisi itu terpenuhi.

Urutan pemisahan mengikuti yang sudah ditetapkan di dokumen arsitektur:
`notification` → `media` → `analytics` → `payment`. Ketiganya sudah terpisah
sebagai worker, sehingga yang tersisa hanyalah memisahkan penyimpanannya.

Ini adalah bukti bahwa investasi pada `dependency-guard` sejak Increment 1 terbayar:
modul dengan batas bersih dapat dipisahkan dalam hitungan minggu.

---

# 9. Tahap 5 — 1.000.000 Pengguna

## 9.1 Peringatan Pasar

Sebagaimana dihitung di §2.5, satu juta pengguna penyelenggara pernikahan
Indonesia berarti 81% pangsa seluruh pernikahan nasional — angka yang tidak akan
pernah tercapai.

**Tahap ini hanya nyata bila Invitium menjadi dua hal sekaligus:** platform
multi-vertikal yang sungguh-sungguh (seminar, workshop, dan gathering korporat
punya volume jauh lebih besar dan berulang beberapa kali setahun), dan pemain
regional Asia Tenggara.

Konsekuensinya bagi arsitektur tidak sepele: bauran bebannya berubah. Event
korporat lebih sering, lebih kecil, lebih terprediksi, dan lebih banyak memakai
ticketing. Puncak Sabtu malam melunak; beban menjadi lebih merata sepanjang pekan.

## 9.2 Beban Nyata

373 permintaan baca per detik, 537 tulis per detik pada puncak. 900 juta baris
tamu, 1,6 miliar riwayat notifikasi, **1,26 PB media**.

**Perlu dicatat jujur: 373 permintaan per detik bukan angka yang besar.** Satu
node Postgres yang disetel baik menanganinya. Yang menjadi sulit pada tahap ini
adalah **volume data, biaya, distribusi geografis, dan organisasi** — bukan
throughput.

## 9.3 Yang Benar-Benar Sulit

| Masalah | Mengapa sulit |
|---|---|
| **1,26 PB media** | Biaya, replikasi, dan pemulihan bencana pada skala ini |
| **Residensi data** | AD-6; pelanggan pemerintahan menuntut wilayah tertentu |
| **Multi-region dengan konsistensi** | Data bertenant memudahkan; penyewa tidak berpindah wilayah |
| **Biaya pesan Rp18 miliar/bulan** | Menuntut kesepakatan volume dan kanal alternatif |
| **80+ engineer** | Hukum Conway; arsitektur akan mengikuti struktur tim, disadari atau tidak |

## 9.4 Arsitektur Sasaran

```mermaid
graph TB
    subgraph EDGE["Edge global"]
        CDN["Multi-CDN"]
        EKV["Edge KV<br/>metadata undangan"]
    end

    subgraph ID["Wilayah Indonesia"]
        IDA["Layanan aplikasi"]
        IDP[("Postgres shard ID")]
        IDR[("Redis Cluster")]
        IDO["Object Storage ID"]
    end

    subgraph SEA["Wilayah SEA"]
        SEAA["Layanan aplikasi"]
        SEAP[("Postgres shard SEA")]
        SEAR[("Redis Cluster")]
        SEAO["Object Storage SEA"]
    end

    subgraph GOV["Wilayah kedaulatan"]
        GA["Layanan aplikasi"]
        GP[("Postgres terisolasi")]
    end

    subgraph GLOBAL["Layanan lintas wilayah"]
        SRCH["Pencarian terdistribusi"]
        AI["Gateway AI"]
        DW[("Gudang data")]
        OBS["Observabilitas"]
    end

    CDN --> IDA
    CDN --> SEAA
    EKV -.-> CDN
    IDA --> IDP
    SEAA --> SEAP
    GA --> GP
    IDA --> SRCH
    SEAA --> SRCH
    IDA --> AI
    IDP -.->|CDC| DW
    SEAP -.->|CDC| DW

    style GOV fill:#7f1d1d,color:#fff
```

## 9.5 Strategi Sharding

Kunci sharding adalah **`workspace_id`** — dan pilihan ini sudah dibuat di
dokumen database (DDR-02) tanpa menyebut sharding sama sekali.

Alasannya bekerja dengan sangat baik di sini: seluruh data bertenant sudah membawa
`workspace_id`, penyewa tidak pernah membutuhkan kueri lintas penyewa, dan sebuah
workspace tidak berpindah wilayah. Sharding menjadi pemisahan yang bersih, bukan
pembedahan.

| Aspek | Keputusan |
|---|---|
| Kunci shard | `workspace_id` |
| Penempatan | Berdasarkan `data_region` — kolom yang sudah ada sejak Increment 1 |
| Kueri lintas shard | Tidak ada dalam alur produk; hanya untuk analitik lewat gudang data |
| Rebalancing | Per workspace; jarang dan dapat dijadwalkan |

Kolom `data_region` di tabel `workspace` ditambahkan pada Increment 1 dengan
catatan "belum digunakan pada Fase 0–2". Inilah momen ia terpakai — dan karena ia
sudah ada, tidak ada migrasi pada tabel bervolume besar yang perlu dilakukan.

---

# 10. Database

## 10.1 Evolusi

| Tahap | Bentuk | Perubahan kunci |
|---|---|---|
| 100 | Satu Postgres bersama app | — |
| 1.000 | Satu Postgres bersama app | Pengarsipan WAL berkelanjutan |
| 10.000 | Mesin sendiri + 1 replika baca | Isolasi sumber daya |
| 100.000 | Primer + 2 replika + pooler | Partisi tabel besar |
| 1.000.000 | Shard per wilayah | Sharding berbasis `workspace_id` |

## 10.2 Kapan Partisi Diperlukan

Dokumen database (§24) sudah mempartisi dua tabel. Berikut kapan sisanya menyusul:

| Tabel | Partisi pada | Alasan |
|---|---|---|
| `notification_delivery` | Sejak awal | Volume tertinggi; retensi berbasis waktu |
| `audit_log` | Sejak awal | Retensi 12 bulan; `DROP PARTITION` murah |
| `checkin_record` | ~50 juta baris (Tahap 4) | Perlu tetap unik global untuk idempotensi — tunda selama mungkin |
| `guest` | ~200 juta baris (Tahap 5) | Kueri hampir selalu bercakupan satu event |
| `ledger_entry` | Mungkin tidak pernah | Volume moderat; partisi memperumit rekonsiliasi lintas periode |

## 10.3 Yang Tidak Berubah

Tiga hal ini tetap sama dari 100 hingga 1.000.000 pengguna:

**Row Level Security tetap aktif.** Sharding tidak menggantikannya. Shard berisi
banyak penyewa, dan isolasi tetap dibutuhkan.

**`SET LOCAL`, bukan `SET`.** RD-01 justru menjadi lebih berbahaya seiring skala:
lebih banyak koneksi, lebih banyak pemakaian bersama, lebih besar peluang
kebocoran terjadi dan lebih luas dampaknya.

**Invarian keuangan tetap `CHECK` di lapisan penyimpanan.** BR-104 tidak
dilonggarkan demi performa. Kelebihan penjualan tiket pada satu juta pengguna
berbiaya jauh lebih besar daripada pada seratus.

---

# 11. Cache

## 11.1 Evolusi

| Tahap | Bentuk | Isi utama |
|---|---|---|
| 100 | Satu Redis, bersama antrean | Sesi, OTP, pembatas laju |
| 1.000 | Sama | + entitlement, statistik RSVP |
| 10.000 | Redis khusus, terpisah dari antrean | + halaman undangan yang dirender |
| 100.000 | Redis Cluster | + read model dasbor |
| 1.000.000 | Cluster per wilayah + edge KV | Metadata undangan di edge |

## 11.2 Apa yang Layak Di-cache

| Data | Masa berlaku | Alasan |
|---|---|---|
| Halaman undangan terender | 5 menit | Berubah jarang, dibaca ribuan kali |
| Entitlement tier | 5 menit | Dibaca setiap permintaan, berubah jarang |
| Statistik RSVP dasbor | 15 detik | Cukup segar untuk terasa langsung |
| Katalog template | 1 jam | Berubah saat kurasi saja |
| Izin efektif peran | 30 detik | Harus pendek — BR-119 menuntut pencabutan seketika |

## 11.3 Yang Tidak Boleh Di-cache

| Data | Alasan |
|---|---|
| Kuota tiket | BR-104; keputusan penjualan tidak boleh berdasar data usang |
| Saldo dan transaksi | Konsistensi keuangan |
| Keputusan otorisasi lintas penyewa | Risiko kebocoran |
| Apa pun di jalur `/api/` melalui CDN | Cache bertenant = kebocoran data |

## 11.4 Peringatan yang Menjadi Lebih Penting Seiring Skala

Cache halaman undangan **wajib memakai kunci yang menyertakan token tamu**, bukan
hanya pengenal event. Kekeliruan di sini menyajikan undangan berisi nama tamu lain
— kesalahan yang pada seratus pengguna terlihat lucu, dan pada seratus ribu
pengguna menjadi insiden pelindungan data.

---

# 12. CDN

## 12.1 Mengapa CDN Sangat Berharga untuk Invitium

Rasio bacanya ekstrem. Satu event menghasilkan sekitar 625 pembacaan undangan
terhadap sekitar 150 penulisan RSVP — **lebih dari 4:1**, dan bacaannya nyaris
identik untuk seluruh tamu pada event yang sama.

Ini adalah profil beban yang paling cocok untuk cache edge yang bisa dibayangkan.

## 12.2 Evolusi

| Tahap | Konfigurasi | Sasaran hit rate |
|---|---|---|
| 100 | Cloudflare gratis, cache aset | — |
| 1.000 | + cache HTML `/i/` 5 menit | 60% |
| 10.000 | Pro; aturan cache diperhalus | 80% |
| 100.000 | + rendering di edge untuk bagian statis undangan | 90% |
| 1.000.000 | Multi-CDN + edge KV untuk metadata | 93% |

## 12.3 Dampak Ekonomi

Pada 100.000 pengguna, 1,34 juta pembacaan per Sabtu puncak. Setiap kenaikan hit
rate 10% menghilangkan sekitar 134.000 permintaan dari server asal pada hari
tersibuk — dan hari tersibuk itulah yang menentukan ukuran seluruh armada.

**Menaikkan hit rate lebih murah daripada menambah node.** Ini optimasi biaya
infrastruktur dengan pengembalian terbesar pada setiap tahap.

## 12.4 Batas yang Tidak Dilewati

`/api/*` tidak pernah di-cache di CDN, pada tahap mana pun. Aturan bypass ini
sudah ada di dokumen deployment §4.4 dan tidak pernah dilonggarkan demi performa.

---

# 13. Object Storage

## 13.1 Evolusi

| Tahap | Volume 3 tahun | Strategi |
|---|---|---|
| 100 | 0,1 TB | Satu bucket, seluruhnya panas |
| 1.000 | 1,3 TB | + aturan lifecycle |
| 10.000 | 12,6 TB | + CDN di depan media |
| 100.000 | 126 TB | + berjenjang otomatis, penghapusan retensi ditegakkan |
| 1.000.000 | 1,26 PB | + multi-region, arsip dalam |

## 13.2 Kebijakan Berjenjang

| Umur | Tingkat | Alasan |
|---|---|---|
| 0–90 hari | Panas | Event baru selesai; galeri masih sering dibuka |
| 90 hari–1 tahun | Sejuk | Sesekali dibuka |
| > 1 tahun | Dingin/arsip | Nyaris tidak pernah dibuka |
| Setelah masa retensi tier | Dihapus | BR-071, dengan pemberitahuan 30 hari |

Penghematan terukur: **59%** pada setiap tahap.

## 13.3 Yang Sering Terlewat

**Penghapusan retensi harus benar-benar berjalan.** Pada 100.000 pengguna, satu
tahun pekerjaan pembersihan yang diam-diam gagal berarti puluhan terabita yang
seharusnya sudah hilang tetap dibayar. Metrik untuk ini layak diperlakukan sama
seriusnya dengan metrik backup.

**Unggahan langsung dari klien wajib sejak Tahap 2.** Aplikasi tidak boleh menjadi
perantara aliran berkas — pada 126 TB, memindahkan seluruh byte melalui server
aplikasi adalah pemborosan bandwidth dan memori yang tidak perlu.

---

# 14. Queue

## 14.1 Evolusi

| Tahap | Teknologi | Topologi |
|---|---|---|
| 100 | Redis | Satu antrean |
| 1.000 | Redis | 5 antrean prioritas (SAD §13) |
| 10.000 | Redis khusus | + kumpulan worker terpisah |
| 100.000 | Broker khusus | + partisi per jenis pekerjaan |
| 1.000.000 | Broker terdistribusi | + partisi per wilayah |

## 14.2 Pemisahan Prioritas Adalah Kuncinya

Skenario yang menjadi nyata sejak Tahap 3: seorang penyelenggara menyebarkan
50.000 undangan pada Sabtu pagi. Bila seluruh pekerjaan berbagi satu antrean,
notifikasi check-in untuk pernikahan yang sedang berlangsung mengantre di belakang
50.000 pesan tersebut.

Lima antrean yang sudah ditetapkan di dokumen arsitektur (`realtime`,
`interactive`, `bulk`, `scheduled`, `maintenance`) tetap sama dari Tahap 2 hingga
Tahap 5. Yang berubah hanya jumlah worker dan teknologi brokernya.

## 14.3 Kapan Pindah dari Redis

| Sinyal | Tahap perkiraan |
|---|---|
| Kedalaman antrean puncak > 100.000 pekerjaan | 4 |
| Kehilangan pekerjaan saat restart Redis menjadi tidak dapat diterima | 4 |
| Perlu replay pekerjaan untuk investigasi | 4 |
| Perlu partisi lintas wilayah | 5 |

Sebelum sinyal itu muncul, Redis sepenuhnya memadai — dan jauh lebih sederhana
untuk dirawat.

---

# 15. Search Engine

## 15.1 Kebenaran yang Tidak Populer

**Invitium tidak membutuhkan mesin pencari sampai Tahap 4.**

Ada dua kebutuhan pencarian dalam produk, dan keduanya kecil:

| Kebutuhan | Cakupan | Mengapa kecil |
|---|---|---|
| Cari nama tamu saat check-in (BR-053) | **Satu event** | 250 baris. Indeks trigram menyelesaikannya dalam mikrodetik |
| Cari template & vendor | Katalog global | Ribuan baris, bukan jutaan |

Pencarian nama tamu — yang terasa paling "seperti pencarian" — adalah yang paling
tidak membutuhkan mesin pencari, karena cakupannya selalu satu event.

## 15.2 Evolusi

| Tahap | Teknologi |
|---|---|
| 100–1.000 | `pg_trgm` + Postgres FTS |
| 10.000 | + `pgvector` untuk rekomendasi template |
| 100.000 | Mesin khusus untuk katalog template & vendor |
| 1.000.000 | Mesin terdistribusi, indeks per wilayah |

## 15.3 Pemicu Sesungguhnya

Yang mendorong perpindahan ke mesin khusus **bukan volume**, melainkan
**kebutuhan relevansi**: pencarian salah eja, sinonim Bahasa Indonesia, penyaringan
berfaset, dan peringkat berbasis perilaku. Postgres dapat melakukan sebagian,
tetapi menyetelnya menjadi pekerjaan penuh waktu.

Ketika saatnya tiba, mulai dari mesin pencari ringan (Meilisearch atau Typesense),
bukan Elasticsearch. Klaster Elasticsearch adalah sistem yang memerlukan
perawatannya sendiri, dan pada Tahap 4 tim belum tentu punya kapasitas untuk itu.

---

# 16. AI Server

## 16.1 Evolusi

| Tahap | Pendekatan | Biaya bulanan (estimasi) |
|---|---|---|
| 100 | API provider, gateway sudah ada | < Rp1 jt |
| 1.000 | + cache eksak agresif | Rp3–8 jt |
| 10.000 | + cache semantik, routing tier model | Rp25–60 jt |
| 100.000 | + embedding di-host sendiri | Rp150–400 jt |
| 1.000.000 | Hibrida: API untuk generasi, lokal untuk embedding | Rp800 jt–2 M |

## 16.2 Mengapa Tetap API sampai Sangat Lama

Dokumen AI sudah memutuskan API provider. Skala tidak mengubahnya sampai Tahap 5,
karena tiga alasan:

**Kualitas Bahasa Indonesia.** Model self-hosted yang tersedia secara terbuka masih
tertinggal jauh untuk Bahasa Indonesia yang natural — dan nada bahasa adalah
inti nilai fitur AI Invitium.

**Biaya GPU bersifat tetap, biaya API bersifat variabel.** Sampai pemakaian sangat
tinggi dan sangat merata, biaya tetap kalah secara ekonomi.

**Cache mengubah persamaannya.** Permintaan pengguna Invitium jauh lebih seragam
daripada yang terlihat — "pernikahan, nada formal, 300 tamu" berulang ribuan kali.
Dengan nama disisipkan setelah generasi, tingkat hit cache tinggi dan biaya per
pengguna turun drastis seiring skala.

## 16.3 Yang Pertama Dipindahkan ke Lokal

**Embedding, bukan generasi.** Embedding bervolume tinggi, komputasinya ringan,
modelnya kecil, dan kualitasnya tidak jauh berbeda antara model terbuka dan
berbayar. Generasi teks adalah kebalikannya di setiap dimensi.

## 16.4 Yang Tidak Berubah

Anggaran harian global sebagai pemutus arus tetap ada pada setiap tahap. Biaya AI
adalah satu-satunya komponen yang dapat naik sepuluh kali lipat dalam semalam
tanpa perubahan kode.

---

# 17. Monitoring

## 17.1 Evolusi

| Tahap | Bentuk | Tambahan kunci |
|---|---|---|
| 100 | Self-hosted di server yang sama | — |
| 1.000 | + peringatan eksternal | Bila server mati, Alertmanager ikut mati |
| 10.000 | + pemantauan sintetis | Deteksi sebelum pengguna melapor |
| 100.000 | Terkelola; retensi lebih panjang | Volume metrik melampaui kenyamanan self-hosted |
| 1.000.000 | Terkelola + rotasi on-call formal | Organisasi, bukan perkakas |

## 17.2 Yang Tetap Sama: Mode Kesadaran Event

Grup peringatan `invitium-hari-h` tetap menjadi pembeda pada setiap tahap.
Ambang diperketat hanya ketika ada event pelanggan yang sedang berlangsung.

Nilainya justru **meningkat** seiring skala: pada Tahap 4, ada event yang sedang
berlangsung hampir setiap akhir pekan, sehingga pembedaan antara "Selasa siang"
dan "Sabtu malam" menjadi jauh lebih sering relevan.

## 17.3 Metrik yang Bertambah Penting Seiring Skala

| Metrik | Menjadi kritis pada |
|---|---|
| Rasio hit CDN | Tahap 3 — penentu ukuran armada |
| Biaya pesan per event | Tahap 2 — penentu kelayakan bisnis |
| Lag replikasi | Tahap 3 |
| Kedalaman antrean per prioritas | Tahap 3 |
| Biaya penyimpanan per penyewa | Tahap 4 |
| Biaya AI per fitur | Tahap 3 |
| Distribusi ukuran shard | Tahap 5 |

## 17.4 Yang Sering Dilupakan

Pada Tahap 4 ke atas, **observabilitas sendiri menjadi beban yang signifikan.**
Menyimpan setiap metrik pada granularitas penuh selama setahun berbiaya nyata.
Pengambilan sampel pada log bervolume tinggi dan retensi berjenjang untuk metrik
menjadi bagian dari optimasi biaya, bukan kompromi kualitas.

---

# 18. Cost Optimization

## 18.1 Urutan Pengungkit Berdasarkan Dampak

Diurutkan dari yang paling berpengaruh. Urutan ini mengejutkan bagi kebanyakan
tim engineering, karena tiga teratas bukan pekerjaan infrastruktur.

| # | Pengungkit | Dampak | Tahap |
|---|---|---|---|
| **1** | **Kurangi pesan yang dikirim sistem** | Sampai 28× biaya infrastruktur | 1 |
| **2** | **Negosiasi tarif pesan berbasis volume** | Berlipat | 3 |
| **3** | **Retensi media berjenjang** | 59% biaya penyimpanan | 2 |
| 4 | Naikkan rasio hit CDN | Menentukan ukuran armada | 3 |
| 5 | Cache AI (eksak + semantik) | 60–80% biaya AI | 3 |
| 6 | Routing tier model AI | 3–5× pada fitur tertentu | 3 |
| 7 | Instans terpesan/berkomitmen | 30–50% biaya komputasi | 3 |
| 8 | Kompresi dan sampling log | 40% biaya observabilitas | 4 |
| 9 | Ukuran instans yang tepat | 15–25% | 3 |

## 18.2 Pengungkit Nomor Satu, Diperinci

Setiap tautan undangan yang **disalin dan disebar sendiri** oleh penyelenggara
lewat aplikasi pesannya adalah pesan yang tidak dibayar Invitium.

Cara mendorongnya tanpa memburukkan produk:

| Taktik | Dampak pada pengguna |
|---|---|
| Tier gratis: hanya salin tautan manual | Netral — mereka memang tidak membayar |
| Tampilkan sisa kredit pesan secara jelas | Positif — transparansi |
| Tawarkan "salin semua tautan" sebagai fitur setara | Netral; sebagian pengguna justru lebih suka |
| Kirim ulang otomatis dibatasi 2×, bukan 3× | Netral; BR-040 mengizinkan sampai 3 |
| Kelompokkan pengingat, bukan per tamu per acara | Positif — mengurangi gangguan |

Menariknya, hampir seluruh taktik ini **netral atau positif** bagi pengalaman
pengguna. Ini situasi yang jarang: pengungkit biaya terbesar tidak menuntut
pengorbanan kualitas.

## 18.3 Biaya per Pengguna Menurun Seiring Skala

| Pengguna | Infra/bulan | Per pengguna |
|---:|---:|---:|
| 100 | Rp685 rb | Rp6.846 |
| 1.000 | Rp1,6 jt | Rp1.630 |
| 10.000 | Rp10,4 jt | Rp1.043 |
| 100.000 | Rp76,6 jt | Rp766 |
| 1.000.000 | Rp645 jt | Rp645 |

Biaya infrastruktur per pengguna turun sepuluh kali lipat dari Tahap 1 ke Tahap 5.
**Biaya pesan per pengguna tidak turun sama sekali** — ia linear terhadap jumlah
tamu, dan itulah mengapa ia mendominasi.

## 18.4 Aturan yang Berlaku pada Setiap Tahap

| # | Aturan |
|---|---|
| C1 | Optimasi biaya hanya setelah ada pengukuran; tebakan menghasilkan optimasi yang salah sasaran |
| C2 | Jangan optimasi biaya yang belum menjadi 10% dari total |
| C3 | Waktu engineering lebih mahal daripada server sampai Tahap 3 |
| C4 | Anggaran per komponen dengan peringatan otomatis, bukan tinjauan bulanan |
| C5 | Biaya per penyewa dilacak sejak Tahap 3 — sebagian pelanggan mungkin merugi |

---

# 19. Pemicu Migrasi

Perubahan arsitektur dipicu **sinyal**, bukan jadwal maupun jumlah pengguna.
Menetapkannya di depan mencegah keputusan diambil di tengah insiden.

| Perubahan | Pemicu | Bukan pemicu |
|---|---|---|
| Naikkan spesifikasi server | CPU > 70% selama 15 menit pada puncak | "Rasanya lambat" |
| Pisahkan database | CPU DB > 60% pada puncak, **atau** ≥ 50 event berbayar/bulan | Jumlah pengguna |
| Tambah replika baca | Lag > 5 detik, **atau** laporan mengganggu transaksi | Kelengkapan arsitektur |
| Partisi tabel | Tabel melewati 50 juta baris | Antisipasi |
| Broker antrean khusus | Kedalaman puncak > 100 rb, **atau** kehilangan pekerjaan tak dapat diterima | Preferensi teknologi |
| Mesin pencari | Kebutuhan relevansi, bukan volume | Ukuran data |
| Pisahkan modul jadi layanan | Tim > 15 engineer **dan** koordinasi rilis terukur menghambat | "Microservice itu modern" |
| Multi-region | Kewajiban residensi data, **atau** latensi > 200 ms bagi segmen bermakna | Ambisi global |
| Sharding | Satu node tidak lagi menampung beban tulis | Perencanaan jauh ke depan |
| Self-host model AI | Biaya API > biaya GPU **dan** pemakaian merata | Kekhawatiran biaya saja |

## 19.1 Tanda Bahwa Anda Melakukan Skala Terlalu Dini

| Gejala | Artinya |
|---|---|
| Menambah komponen tanpa metrik yang menunjukkan kebutuhannya | Skala prematur |
| Waktu operasional > waktu produk pada Tahap 1–2 | Salah prioritas |
| Diskusi arsitektur lebih sering daripada percakapan pengguna | Salah fokus |
| Optimasi komponen < 10% biaya total | Pengungkit salah |

Pada Tahap 1 dan 2, **jawaban yang benar untuk hampir setiap pertanyaan skala
adalah "belum".** Waktu engineering yang dihabiskan untuk mengantisipasi Tahap 4
adalah waktu yang tidak dihabiskan untuk membangun modul event — dan tanpa modul
event, Tahap 4 tidak akan pernah terjadi.

---

# 20. Yang Tidak Pernah Berubah

Enam keputusan berlaku identik dari 100 hingga 1.000.000 pengguna. Bila salah satu
tergoda untuk dilanggar demi performa, itu tanda ada yang keliru pada
analisisnya — bukan pada aturannya.

| # | Keputusan | Mengapa tidak pernah dilonggarkan |
|---|---|---|
| 1 | **Isolasi penyewa lewat RLS** | Sharding tidak menggantikannya; shard tetap berisi banyak penyewa |
| 2 | **`SET LOCAL`, bukan `SET`** | Risikonya justru tumbuh seiring skala |
| 3 | **Invarian keuangan sebagai `CHECK`** | Kelebihan penjualan pada 1 juta pengguna berbiaya jauh lebih besar |
| 4 | **Buku transaksi hanya-tambah** | Auditabilitas tidak dinegosiasikan |
| 5 | **Check-in offline-first** | Jaringan di lokasi acara tidak membaik seiring skala perusahaan |
| 6 | **Batas modul ditegakkan mesin** | Ia justru menjadi lebih penting saat tim membesar |

## 20.1 Catatan tentang Nomor 6

`dependency-guard` mungkin terlihat berlebihan pada tim tiga orang. Ia adalah
investasi yang terbayar pada Tahap 4, ketika modul harus dipisahkan menjadi
layanan tersendiri.

Modul dengan batas bersih dapat dipisahkan dalam hitungan minggu. Modul yang
saling menembus tidak dapat dipisahkan sama sekali, berapa pun anggarannya —
dan pada titik itu satu-satunya jalan adalah penulisan ulang.

---

## Catatan Penutup dari CTO

**Temuan terpenting dalam dokumen ini bukan temuan arsitektur.** Setelah menghitung
beban pada lima tahap, biaya pesan ternyata 17 sampai 28 kali lipat biaya
infrastruktur — dan pada tarif tertentu, setiap event berbayar merugi. Batas atas
harga pesan agar model tier di Business Analysis tetap layak adalah sekitar Rp110.
Ini menaikkan OI-01 dari isu terbuka menjadi prasyarat kelayakan bisnis, dan
sebaiknya diselesaikan sebelum satu pun keputusan infrastruktur diambil.

**Temuan kedua: Invitium bukan masalah skala.** Pada satu juta pengguna, beban
puncaknya hanya 373 permintaan baca dan 537 tulis per detik — angka yang ditangani
satu node database yang disetel baik. Yang sulit adalah volume media 1,26 petabita,
distribusi geografis, dan organisasi 80 engineer. Tim yang menghabiskan Tahap 1
dan 2 mengkhawatirkan throughput akan mengoptimalkan hal yang tidak pernah
menjadi masalah.

**Ketiga, dan ini yang paling ingin saya tekankan: pada Tahap 1 dan 2, jawaban
yang benar untuk hampir setiap pertanyaan skala adalah "belum".** Seratus pengguna
menghasilkan 0,04 permintaan per detik. Seribu menghasilkan 0,4. Server menganggur
99% waktu. Setiap jam yang dihabiskan untuk Kubernetes, microservice, atau
sharding pada tahap itu adalah jam yang tidak dihabiskan untuk modul event — dan
tanpa modul event, tidak ada Tahap 3.

Yang benar-benar layak dikerjakan sekarang hanya tiga: **buktikan backup dapat
dipulihkan, konfirmasi tarif penyedia pesan, dan bangun modul event.**
