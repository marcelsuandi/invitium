# Software Architecture Document (SAD)
## Invitium — Platform Digital Event & Community

| Atribut | Nilai |
|---|---|
| **Dokumen** | Software Architecture Document |
| **Produk** | Invitium v1.0 |
| **Versi** | 1.0 |
| **Tanggal** | Juli 2026 |
| **Status** | Draft for Review |
| **Disusun oleh** | Software Architect |
| **Dokumen Induk** | Invitium Business Analysis v1.0 · Invitium SRS v1.0 |
| **Konteks Tim** | 1–5 engineer (early stage) |
| **Platform** | Cloud-agnostic |

---

## Daftar Isi

1. [Ringkasan Arsitektur](#1-ringkasan-arsitektur)
2. [Architecture Drivers](#2-architecture-drivers)
3. [Ringkasan Keputusan Arsitektur](#3-ringkasan-keputusan-arsitektur)
4. [Clean Architecture](#4-clean-architecture)
5. [Modular Architecture](#5-modular-architecture)
6. [Microservice vs Modular Monolith](#6-microservice-vs-modular-monolith)
7. [Folder Structure](#7-folder-structure)
8. [API Structure](#8-api-structure)
9. [Authentication](#9-authentication)
10. [Authorization](#10-authorization)
11. [Event-Driven Architecture](#11-event-driven-architecture)
12. [Background Job](#12-background-job)
13. [Queue](#13-queue)
14. [Notification](#14-notification)
15. [Storage](#15-storage)
16. [Logging](#16-logging)
17. [Monitoring](#17-monitoring)
18. [Arsitektur Offline-First Check-in](#18-arsitektur-offline-first-check-in)
19. [Evolusi Arsitektur per Fase](#19-evolusi-arsitektur-per-fase)
20. [Risiko Arsitektural & Anti-Pattern](#20-risiko-arsitektural--anti-pattern)

---

# 1. Ringkasan Arsitektur

## 1.1 Pernyataan Arsitektur

> **Invitium dibangun sebagai modular monolith berbasis Clean Architecture, dengan komunikasi antar-modul melalui domain event, dan satu-satunya komponen yang dipisahkan sejak awal adalah yang benar-benar menuntut karakteristik operasional berbeda: worker asinkron dan aplikasi check-in offline-first.**

Kalimat itu memuat empat keputusan yang saling menopang. Sisa dokumen ini menjelaskan mengapa masing-masing dipilih, dan — sama pentingnya — kapan keputusan tersebut sebaiknya dibatalkan.

## 1.2 Diagram Arsitektur Tingkat Tinggi

```mermaid
graph TB
    subgraph CLIENT["Lapisan Klien"]
        C1["Web App<br/>Penyelenggara"]
        C2["Halaman Undangan<br/>Publik — Tamu"]
        C3["Aplikasi Check-in<br/>Offline-First"]
        C4["Admin Console<br/>Internal"]
    end

    subgraph EDGE["Lapisan Edge"]
        E1["CDN + Cache<br/>Halaman Undangan"]
        E2["API Gateway<br/>Rate Limit · TLS · WAF"]
    end

    subgraph APP["Invitium Modular Monolith"]
        A1["Interface Layer<br/>REST · Webhook · Sync API"]
        A2["Application Layer<br/>Use Case per Modul"]
        A3["Domain Layer<br/>Entity · Business Rule"]
        A4["Infrastructure Layer<br/>Adapter ke Dunia Luar"]
    end

    subgraph ASYNC["Lapisan Asinkron"]
        Q1["Message Broker<br/>Topic + Queue"]
        W1["Worker: Notification"]
        W2["Worker: Media & Document"]
        W3["Worker: Sync & Reconcile"]
        W4["Scheduler<br/>Cron & Delayed Job"]
    end

    subgraph DATA["Lapisan Data"]
        D1[("Primary DB<br/>Relational")]
        D2[("Cache<br/>In-Memory")]
        D3["Object Storage<br/>Media & Dokumen"]
        D4[("Analytics Store<br/>Read Model")]
    end

    subgraph EXT["Sistem Eksternal"]
        X1["Payment Provider"]
        X2["Messaging Provider"]
        X3["Identity Provider"]
        X4["Observability Platform"]
    end

    C1 --> E2
    C2 --> E1 --> E2
    C3 -.->|"sinkronisasi berkala"| E2
    C4 --> E2
    E2 --> A1
    A1 --> A2 --> A3
    A2 --> A4
    A4 --> D1
    A4 --> D2
    A4 --> D3
    A4 --> X1
    A4 --> X3
    A2 -->|"publish domain event"| Q1
    Q1 --> W1 --> X2
    Q1 --> W2 --> D3
    Q1 --> W3 --> D1
    W4 --> Q1
    W1 --> D1
    Q1 --> D4
    APP --> X4
    ASYNC --> X4
```

## 1.3 Prinsip Arsitektur

| # | Prinsip | Konsekuensi Praktis |
|---|---|---|
| P1 | **Batas modul lebih penting daripada batas proses** | Modularitas ditegakkan di dalam satu deployable; pemisahan proses bukan syarat modularitas |
| P2 | **Uang dan hari-H tidak boleh gagal diam-diam** | Idempotensi, outbox, dan jejak audit bersifat wajib, bukan opsional |
| P3 | **Optimalkan untuk kecepatan perubahan, bukan skala hipotetis** | Tim 1–5 orang; arsitektur yang benar adalah yang paling sedikit menghabiskan waktu mereka |
| P4 | **Halaman undangan adalah komponen paling kritis bagi persepsi pengguna** | Dilayani terpisah dari jalur aplikasi utama, dioptimalkan agresif untuk pembacaan |
| P5 | **Kegagalan pihak ketiga adalah kepastian, bukan kemungkinan** | Setiap integrasi eksternal wajib punya perilaku terdegradasi yang terdefinisi |
| P6 | **Keputusan arsitektur wajib dapat dibatalkan** | Setiap keputusan besar disertai kondisi pemicu peninjauan ulang |

---

# 2. Architecture Drivers

Arsitektur tidak ditentukan oleh tren, melainkan oleh sejumlah kecil kebutuhan yang benar-benar memaksa bentuk sistem. Berikut penyaringan dari 71 NFR dalam SRS menjadi tujuh pendorong yang benar-benar membentuk arsitektur.

| # | Driver | Sumber | Bentuk yang Dipaksakan |
|---|---|---|---|
| **AD-1** | **Check-in wajib berfungsi penuh tanpa jaringan selama ≥ 8 jam** | NFR-RL-004, BR-051 | Aplikasi klien dengan penyimpanan lokal otoritatif dan sinkronisasi rekonsiliatif — bukan sekadar cache. Ini adalah driver paling mahal dan paling menentukan. |
| **AD-2** | **Tidak boleh ada kehilangan atau penggandaan transaksi keuangan** | NFR-RL-009, BR-063, BR-104 | Idempotensi menyeluruh, transactional outbox, dan penguncian kuota yang tak terbagi. Mendorong penggunaan satu basis data transaksional untuk domain uang. |
| **AD-3** | **Beban musiman 3× tanpa intervensi manual** | NFR-SC-003, CON-04 | Pemisahan jalur baca dan tulis; komponen stateless dan dapat diskalakan horizontal; antrean sebagai peredam lonjakan. |
| **AD-4** | **Halaman undangan ≤ 2,5 detik di 4G, ketersediaan ≥ 99,9%** | NFR-PF-001, NFR-RL-003 | Jalur baca publik terpisah dengan caching agresif di edge; tidak boleh berbagi nasib dengan aplikasi penyelenggara. |
| **AD-5** | **Isolasi data antar organisasi tanpa kebocoran** | NFR-SE-009 | Multi-tenancy dengan penegakan di lapisan data, bukan hanya di lapisan aplikasi. |
| **AD-6** | **Residensi data untuk segmen pemerintahan** | CON-06, FR-21-003 | Batas modul wajib memungkinkan penempatan data per wilayah tanpa menulis ulang aplikasi. |
| **AD-7** | **Tim 1–5 orang dengan runway 18–24 bulan** | Business Analysis | Biaya kognitif dan operasional adalah kendala utama. Setiap komponen tambahan wajib membayar biayanya sendiri. |

## 2.1 Driver yang Sengaja Diabaikan

Sama pentingnya untuk menyatakan apa yang **tidak** membentuk arsitektur:

| Non-driver | Alasan diabaikan |
|---|---|
| Skala jutaan pengguna serentak | Tidak akan terjadi dalam 24 bulan. Merancang untuknya sekarang membeli masalah hari ini demi manfaat yang mungkin tidak pernah datang. |
| Kemandirian rilis antar tim | Tidak relevan pada tim 1–5 orang. Ini adalah pendorong utama microservice yang belum berlaku di sini. |
| Fleksibilitas multi-bahasa pemrograman | Keuntungannya kecil, biaya operasionalnya besar untuk tim kecil. |
| Portabilitas cloud sempurna | Cloud-agnostic dicapai lewat abstraksi kapabilitas, bukan lewat penolakan menggunakan layanan terkelola. |

---

# 3. Ringkasan Keputusan Arsitektur

Setiap keputusan disajikan dengan format ringkas ala ADR, lengkap dengan **kondisi pembatalan** — yaitu sinyal yang, bila muncul, mewajibkan peninjauan ulang.

| ID | Keputusan | Alternatif Ditolak | Alasan Utama | Kondisi Pembatalan |
|---|---|---|---|---|
| **ADR-01** | Modular monolith sebagai deployable utama | Microservice sejak awal | Tim 1–5 orang; batas domain belum stabil; biaya operasional microservice tidak terbayar (AD-7) | Tim > 15 engineer, atau satu modul menuntut penskalaan 10× berbeda dari sisanya |
| **ADR-02** | Clean Architecture dengan 4 lapisan | Arsitektur berlapis konvensional | 137 business rule dalam SRS perlu tempat tinggal yang tidak tercampur detail teknis | Tidak ada — ini fondasi, bukan optimasi |
| **ADR-03** | Basis data relasional tunggal, satu skema per modul | Basis data per modul sejak awal | AD-2 menuntut transaksi lintas agregat; pemisahan prematur menghancurkan jaminan itu | Satu modul menjadi hambatan penulisan yang terukur |
| **ADR-04** | Komunikasi antar-modul via domain event, bukan pemanggilan langsung | Pemanggilan fungsi lintas modul | Menyiapkan jalur pemisahan di masa depan tanpa membayar biaya jaringan hari ini | Tidak ada |
| **ADR-05** | Transactional outbox untuk publikasi event | Publikasi langsung ke broker | AD-2: menulis basis data lalu menerbitkan event bukan operasi tak terbagi; kegagalan di antaranya menyebabkan kehilangan event | Tidak ada |
| **ADR-06** | Worker asinkron sebagai proses terpisah sejak Fase 0 | Worker dalam proses yang sama | Profil beban sangat berbeda; pengiriman 50.000 pesan tidak boleh membuat antarmuka penyelenggara melambat (AD-3) | Tidak ada |
| **ADR-07** | Jalur baca undangan publik dipisahkan dan di-cache di edge | Dilayani aplikasi utama | AD-4: tamu adalah pengguna terbanyak dan paling tidak toleran; mereka hanya membaca | Tidak ada |
| **ADR-08** | Aplikasi check-in sebagai klien offline-first dengan penyimpanan lokal otoritatif | Aplikasi daring dengan cache | AD-1: cache gagal saat tidak ada jaringan; ini bukan optimasi melainkan syarat fungsional | Tidak ada |
| **ADR-09** | Multi-tenancy berbagi basis data dengan penegakan di lapisan data | Basis data per penyewa | Biaya operasional per penyewa terlalu tinggi untuk B2C bervolume besar | Pelanggan Enterprise mensyaratkan isolasi fisik atau residensi wilayah (AD-6) |
| **ADR-10** | Entitlement tier dipisahkan dari permission peran | Digabung dalam satu mekanisme otorisasi | Keduanya berubah dengan alasan berbeda: harga vs struktur organisasi | Tidak ada |
| **ADR-11** | Satu bahasa dan satu tumpukan teknologi untuk seluruh backend | Poliglot per modul | AD-7: tim kecil tidak mampu memelihara beberapa ekosistem | Tim > 15 engineer dengan kebutuhan komputasi khusus yang terbukti |
| **ADR-12** | Layanan terkelola untuk kapabilitas non-diferensiasi | Membangun sendiri | Waktu tim adalah sumber daya paling langka; antrean dan penyimpanan objek bukan keunggulan kompetitif | Biaya layanan terkelola melampaui ambang yang ditetapkan |

---

# 4. Clean Architecture

## 4.1 Mengapa Clean Architecture

SRS Invitium memuat **137 business rule**. Angka itu sendiri sudah menjadi argumen. Dalam arsitektur berlapis konvensional, aturan sebanyak itu akan tersebar di pengendali HTTP, kueri basis data, dan pemicu di lapisan data — sehingga tidak ada satu tempat pun yang dapat dijadikan sumber kebenaran. Ketika BR-104 tentang pencegahan kelebihan penjualan tiket harus diubah, tidak ada yang tahu pasti di mana saja aturan itu terimplementasi.

Clean Architecture menyelesaikan satu masalah spesifik: **memberi aturan bisnis tempat tinggal yang tidak terkontaminasi detail teknis.** Manfaat lain — kemudahan pengujian, kemandirian dari kerangka kerja — adalah bonus, bukan alasan utama.

> ⚠️ **Peringatan jujur.** Clean Architecture menambah lapisan tidak langsung dan pemetaan objek yang, pada operasi CRUD sederhana, terasa seperti pekerjaan sia-sia. Ini biaya nyata. Bagian 4.5 mengatur di mana lapisan ini boleh dipersingkat, karena menerapkannya secara dogmatis pada seluruh sistem akan memperlambat tim kecil tanpa imbalan sepadan.

## 4.2 Struktur Lapisan

```mermaid
graph TB
    subgraph L4["4 · Infrastructure — paling tidak stabil"]
        I1["Persistence Adapter"]
        I2["Payment Provider Adapter"]
        I3["Messaging Provider Adapter"]
        I4["Object Storage Adapter"]
        I5["Cache Adapter"]
        I6["Event Publisher Adapter"]
    end

    subgraph L3["3 · Interface — pintu masuk & keluar"]
        F1["REST Controller"]
        F2["Webhook Handler"]
        F3["Job Handler"]
        F4["Event Subscriber"]
        F5["Sync Endpoint"]
    end

    subgraph L2["2 · Application — orkestrasi use case"]
        U1["Use Case / Command Handler"]
        U2["Query Handler"]
        U3["Port — kontrak keluar"]
        U4["Application Service"]
    end

    subgraph L1["1 · Domain — paling stabil"]
        DM1["Entity & Aggregate"]
        DM2["Value Object"]
        DM3["Domain Service"]
        DM4["Business Rule / Policy"]
        DM5["Domain Event"]
    end

    F1 --> U1
    F2 --> U1
    F3 --> U1
    F4 --> U1
    F5 --> U1
    U1 --> DM1
    U2 --> DM1
    U1 --> U3
    I1 -.->|"mengimplementasikan"| U3
    I2 -.->|"mengimplementasikan"| U3
    I3 -.->|"mengimplementasikan"| U3
    I4 -.->|"mengimplementasikan"| U3
    I6 -.->|"mengimplementasikan"| U3

    style L1 fill:#1a4d2e,color:#fff
    style L2 fill:#2d6a4f,color:#fff
    style L3 fill:#40916c,color:#fff
    style L4 fill:#74c69d,color:#000
```

**Aturan ketergantungan:** panah ketergantungan selalu mengarah ke dalam. Lapisan Domain tidak mengetahui apa pun tentang lapisan di luarnya. Lapisan Infrastructure mengimplementasikan kontrak yang **didefinisikan** oleh lapisan Application — inilah inversi ketergantungan yang membuat basis data dan penyedia pembayaran menjadi detail yang dapat diganti.

## 4.3 Isi Setiap Lapisan

### Lapisan 1 — Domain

Berisi pengetahuan bisnis yang tetap benar meski Invitium tidak pernah menjadi perangkat lunak.

| Elemen | Contoh dari SRS |
|---|---|
| **Aggregate** | `Event`, `GuestList`, `TicketInventory`, `Transaction`, `Workspace` |
| **Entity** | `Guest`, `Ticket`, `CheckInRecord`, `Certificate` |
| **Value Object** | `EventSchedule`, `GuestQuota`, `Money`, `InvitationToken`, `SeatAssignment` |
| **Domain Service** | `AttendanceCalculator`, `SeatingValidator`, `FeeCalculator` |
| **Policy** | `EventPublicationPolicy` (BR-013), `RsvpDeadlinePolicy` (BR-042), `TicketQuotaPolicy` (BR-104) |
| **Domain Event** | `EventPublished`, `RsvpSubmitted`, `GuestCheckedIn`, `PaymentSucceeded` |

**Aturan lapisan ini:** tidak boleh mengimpor apa pun dari kerangka kerja web, pustaka basis data, maupun klien HTTP. Bila sebuah kelas Domain perlu tahu bentuk tabel, batas lapisan telah dilanggar.

**Mengapa aturan seketat itu penting:** BR-104 menyatakan sistem wajib menjamin tidak terjadi kelebihan penjualan. Aturan ini adalah invarian `TicketInventory` — ia benar terlepas dari apakah kuota disimpan di basis data relasional atau di tempat lain. Menempatkannya di Domain berarti ada tepat satu tempat yang menjaganya. Menempatkannya di kueri basis data berarti setiap jalur penulisan baru berpotensi melanggarnya tanpa disadari.

### Lapisan 2 — Application

Mengorkestrasi use case. Satu use case setara dengan satu UC dalam SRS.

| Elemen | Peran |
|---|---|
| **Command Handler** | `PublishEvent`, `ImportGuestList`, `SubmitRsvp`, `CheckInGuest`, `PurchaseTicket` |
| **Query Handler** | `GetEventDashboard`, `GetRsvpStatistics`, `GetGuestList` |
| **Port** | `GuestRepository`, `PaymentGateway`, `MessageSender`, `FileStorage`, `EventPublisher` |
| **Application Service** | Koordinasi lintas agregat dalam satu transaksi |

Lapisan ini mengetahui *urutan langkah*, tetapi tidak mengetahui *cara teknis* setiap langkah dijalankan. `PublishEvent` tahu bahwa kuota tier harus diperiksa sebelum validasi kelengkapan (SD-01), tetapi tidak tahu bahwa kuota disimpan di basis data mana.

### Lapisan 3 — Interface

Menerjemahkan protokol luar menjadi pemanggilan use case. Sengaja tipis.

Penting: **Job Handler dan Event Subscriber berada di lapisan yang sama dengan REST Controller.** Ketiganya adalah pintu masuk yang berbeda menuju use case yang sama. Konsekuensinya, `SendInvitation` yang dipanggil dari permintaan HTTP dan dari pekerjaan latar belakang menjalankan kode inti yang identik — tidak ada duplikasi logika antara jalur sinkron dan asinkron.

### Lapisan 4 — Infrastructure

Implementasi konkret seluruh port. Lapisan paling tidak stabil dan paling sering berubah — dan justru karena itu ia diletakkan paling luar.

**Nilai konkret dari susunan ini:** OI-01 dalam SRS mencatat bahwa kebijakan dan tarif penyedia pesan belum final. Bila penyedia harus diganti, yang berubah hanyalah satu adapter di lapisan Infrastructure. Logika BR-137 tentang batas 5 pesan per penerima per hari tidak tersentuh sama sekali, karena ia tinggal di Domain.

## 4.4 Alur Data Melintasi Lapisan

```mermaid
sequenceDiagram
    participant HTTP as Interface<br/>REST Controller
    participant UC as Application<br/>PurchaseTicket
    participant DOM as Domain<br/>TicketInventory
    participant PORT as Port<br/>PaymentGateway
    participant INFRA as Infrastructure<br/>Provider Adapter
    participant OUT as Outbox

    HTTP->>UC: Perintah pembelian (DTO tervalidasi)
    UC->>DOM: Muat agregat kuota tiket
    DOM->>DOM: Terapkan invarian BR-104<br/>cegah kelebihan penjualan
    alt Invarian dilanggar
        DOM-->>UC: Tolak — kuota tidak mencukupi
        UC-->>HTTP: Kesalahan domain terstruktur
    else Invarian terpenuhi
        DOM->>DOM: Tahan kuota, hasilkan<br/>domain event TicketHeld
        UC->>PORT: Minta pembayaran (kontrak abstrak)
        PORT->>INFRA: Panggilan konkret ke penyedia
        INFRA-->>PORT: Hasil ternormalisasi
        PORT-->>UC: Status pembayaran
        UC->>DOM: Konfirmasi penjualan
        UC->>OUT: Simpan domain event<br/>dalam transaksi yang sama
        UC-->>HTTP: Hasil use case
    end
```

Perhatikan bahwa lapisan Domain tidak pernah bersentuhan dengan penyedia pembayaran, dan lapisan Interface tidak pernah bersentuhan dengan aturan kuota. Setiap lapisan hanya mengetahui tetangga di sebelah dalamnya.

## 4.5 Di Mana Clean Architecture Boleh Dipersingkat

Menerapkan seluruh lapisan pada setiap operasi adalah dogmatisme yang merugikan tim kecil. Berikut aturan yang berlaku di Invitium:

| Jenis Operasi | Kedalaman Lapisan | Alasan |
|---|---|---|
| **Perintah yang mengubah keadaan bisnis** (publikasi event, pembelian tiket, check-in) | Seluruh 4 lapisan, tanpa pengecualian | Di sinilah business rule hidup dan di sinilah kesalahan berbiaya mahal |
| **Kueri baca untuk dasbor dan laporan** | Interface → Query Handler → langsung ke model baca | Kueri tidak memiliki invarian untuk dijaga. Memaksanya melalui agregat Domain memperlambat tanpa manfaat |
| **Operasi pengaturan sederhana** (ubah nama profil, preferensi notifikasi) | Interface → Application → Persistence | Tidak ada aturan bisnis bermakna yang terlibat |
| **Halaman undangan publik** | Jalur baca terpisah sepenuhnya, tanpa lapisan Domain | AD-4 menuntut kecepatan; tidak ada keputusan bisnis yang diambil saat tamu membaca undangan |

**Prinsip penentu:** kedalaman lapisan berbanding lurus dengan kepadatan aturan bisnis. Operasi tanpa invarian tidak memerlukan agregat.

---

# 5. Modular Architecture

## 5.1 Prinsip Pembagian Modul

Modul dibagi berdasarkan **bounded context** — kesatuan bahasa dan aturan bisnis — bukan berdasarkan lapisan teknis. Tidak ada modul bernama "Controllers" atau "Services"; yang ada adalah modul bernama `ticketing`, `guest`, dan `checkin`.

Pembagian ini mengikuti peta modul SRS (MOD-01 s.d. MOD-27) dengan penggabungan di beberapa tempat. Penggabungan dilakukan bila dua modul SRS berbagi agregat yang sama dan selalu berubah bersamaan — memisahkannya hanya menghasilkan biaya koordinasi tanpa manfaat.

## 5.2 Peta Modul Arsitektur

```mermaid
graph TB
    subgraph CORE["Core Domain — keunggulan kompetitif"]
        M_EVT["event<br/>MOD-02"]
        M_GST["guest<br/>MOD-04"]
        M_INV["invitation<br/>MOD-05"]
        M_RSV["rsvp<br/>MOD-06, 07"]
        M_CHK["checkin<br/>MOD-08, 11"]
    end

    subgraph SUPPORT["Supporting Domain"]
        M_DSN["design<br/>MOD-03"]
        M_MED["media<br/>MOD-10"]
        M_CRT["certificate<br/>MOD-15"]
        M_VND["collaboration<br/>MOD-12"]
        M_CMT["community<br/>MOD-22"]
    end

    subgraph MONEY["Financial Domain — ketegasan tertinggi"]
        M_PAY["payment<br/>inti transaksi"]
        M_TKT["ticketing<br/>MOD-14"]
        M_GFT["gift<br/>MOD-09"]
        M_FND["fundraising<br/>MOD-18"]
        M_BIL["billing<br/>MOD-13"]
    end

    subgraph PLATFORM["Platform / Generic"]
        M_IDN["identity<br/>MOD-01"]
        M_ORG["workspace<br/>MOD-16"]
        M_NOT["notification<br/>MOD-20"]
        M_ANA["analytics<br/>MOD-19"]
        M_ADM["admin<br/>MOD-25"]
        M_AUD["audit<br/>MOD-21"]
    end

    M_EVT -.->|event| M_GST
    M_GST -.->|event| M_INV
    M_INV -.->|event| M_RSV
    M_RSV -.->|event| M_CHK
    M_TKT -.->|event| M_CHK
    M_TKT --> M_PAY
    M_GFT --> M_PAY
    M_FND --> M_PAY
    M_BIL --> M_PAY
    M_EVT -.->|event| M_NOT
    M_RSV -.->|event| M_NOT
    M_PAY -.->|event| M_NOT
    M_CHK -.->|event| M_ANA
    M_RSV -.->|event| M_ANA

    style CORE fill:#1a4d2e,color:#fff
    style MONEY fill:#7f1d1d,color:#fff
    style SUPPORT fill:#40916c,color:#fff
    style PLATFORM fill:#374151,color:#fff
```

## 5.3 Klasifikasi Modul dan Konsekuensinya

| Kelas | Modul | Karakteristik | Standar yang Diterapkan |
|---|---|---|---|
| **Core** | event, guest, invitation, rsvp, checkin | Sumber diferensiasi produk | Clean Architecture penuh · cakupan pengujian tertinggi · perubahan wajib melalui peninjauan |
| **Financial** | payment, ticketing, gift, fundraising, billing | Menyentuh uang | Seluruh standar Core · **ditambah** idempotensi wajib, buku transaksi hanya-tambah, rekonsiliasi harian, pengujian kondisi balapan |
| **Supporting** | design, media, certificate, collaboration, community | Diperlukan tetapi bukan pembeda | Clean Architecture disederhanakan · pengujian pada jalur utama |
| **Platform** | identity, workspace, notification, analytics, admin, audit | Generik, kandidat penggantian oleh layanan pihak ketiga | Abstraksi kuat di lapisan port agar mudah diganti |

**Mengapa klasifikasi ini penting secara praktis:** ia menjadi dasar alokasi upaya. Tim 1–5 orang tidak dapat menerapkan standar tertinggi ke 22 modul. Klasifikasi ini menyatakan secara eksplisit bahwa modul `payment` layak memperoleh pengujian kondisi balapan yang melelahkan, sementara modul `design` tidak.

## 5.4 Kontrak Antar-Modul

Setiap modul mengekspos tepat tiga hal, dan menyembunyikan sisanya:

| Yang Diekspos | Bentuk | Contoh |
|---|---|---|
| **Public API modul** | Antarmuka use case yang eksplisit | `GuestModule.getGuestSummary(eventId)` |
| **Domain event** | Kontrak berversi yang dipublikasikan | `guest.imported.v1` |
| **Read model** | Proyeksi khusus baca untuk konsumsi modul lain | `EventSummaryView` |

Yang **tidak pernah** diekspos: entitas domain internal, tabel basis data, dan struktur penyimpanan.

### Aturan Ketergantungan Antar-Modul

| # | Aturan | Alasan |
|---|---|---|
| MR-1 | Modul dilarang mengakses tabel milik modul lain secara langsung | Ini adalah pelanggaran batas yang paling sering terjadi dan paling merusak. Sekali terjadi, modularitas berakhir |
| MR-2 | Komunikasi lintas modul default adalah domain event asinkron | Menjaga penggandengan longgar dan menyiapkan jalur pemisahan di masa depan |
| MR-3 | Pemanggilan sinkron lintas modul hanya diizinkan melalui public API modul, dan hanya bila konsistensi langsung benar-benar dibutuhkan | Pengecualian yang dibatasi lebih baik daripada larangan yang dilanggar diam-diam |
| MR-4 | Ketergantungan melingkar antar modul dilarang tanpa pengecualian | Siklus adalah tanda batas modul salah ditarik |
| MR-5 | Modul Core dilarang bergantung pada modul Supporting | Menjaga inti tetap dapat berdiri sendiri |
| MR-6 | Seluruh modul finansial menulis ke buku transaksi bersama melalui modul `payment` | Satu sumber kebenaran untuk uang (AD-2) |

**Cara menegakkan aturan ini:** aturan yang hanya tertulis di dokumen akan dilanggar dalam tiga bulan. Penegakan wajib bersifat otomatis melalui pemeriksaan ketergantungan dalam alur integrasi berkelanjutan, yang menggagalkan proses bila ada impor lintas batas modul yang tidak sah. Ini adalah investasi kecil di awal yang menentukan apakah modularitas bertahan.

## 5.5 Struktur Internal Sebuah Modul

Setiap modul mereplikasi struktur Clean Architecture secara mandiri. Modul adalah aplikasi kecil yang lengkap.

```
modules/ticketing/
├── domain/                 # Lapisan 1 — tidak bergantung apa pun
│   ├── entities/           # TicketType, Ticket, Order
│   ├── value-objects/      # Price, QuotaAllocation, TicketCode
│   ├── policies/           # QuotaPolicy (BR-104), SalesPeriodPolicy (BR-096)
│   ├── events/             # TicketPurchased, QuotaExhausted
│   └── errors/             # Kesalahan domain terstruktur
├── application/            # Lapisan 2
│   ├── commands/           # PurchaseTicket, RefundTicket, IssueTicket
│   ├── queries/            # GetSalesReport, GetTicketAvailability
│   └── ports/              # Kontrak keluar yang diimplementasi Infrastructure
├── infrastructure/         # Lapisan 4
│   ├── persistence/        # Implementasi repository
│   ├── providers/          # Adapter penyedia eksternal
│   └── projections/        # Pembangun read model
├── interface/              # Lapisan 3
│   ├── http/               # Rute dan pengendali REST
│   ├── jobs/               # Penangan pekerjaan latar belakang
│   └── subscribers/        # Penangan event dari modul lain
├── contracts/              # ⚠️ SATU-SATUNYA bagian yang boleh diimpor modul lain
│   ├── public-api.ts       # Antarmuka publik modul
│   ├── events.v1.ts        # Skema domain event berversi
│   └── read-models.ts      # Bentuk proyeksi baca
└── module.ts               # Titik registrasi dan konfigurasi modul
```

Direktori `contracts/` adalah inti gagasan modularitas di sini. Segala sesuatu di luar direktori itu bersifat privat bagi modul. Pemeriksa ketergantungan otomatis menegakkan tepat satu aturan: **impor lintas modul hanya sah bila menunjuk ke `contracts/`.**

---

# 6. Microservice vs Modular Monolith

## 6.1 Keputusan

> **Invitium dibangun sebagai modular monolith.** Dua komponen dipisahkan sebagai proses tersendiri sejak awal — *worker asinkron* dan *jalur baca undangan publik* — bukan karena alasan domain, melainkan karena keduanya memiliki karakteristik operasional yang secara fundamental berbeda.

## 6.2 Analisis Perbandingan

| Dimensi | Microservice | Modular Monolith | Kondisi Invitium | Pemenang |
|---|---|---|---|---|
| **Beban operasional** | Tinggi — orkestrasi, service mesh, penelusuran terdistribusi, banyak alur penerapan | Rendah — satu artefak, satu alur | Tim 1–5 orang tanpa personel operasional khusus | 🏆 Monolith |
| **Kecepatan pengembangan awal** | Lambat — biaya integrasi lintas layanan | Cepat — refactor lintas modul bersifat lokal | Batas domain **belum** stabil; SRS mencatat 7 isu terbuka | 🏆 Monolith |
| **Integritas transaksi** | Sulit — memerlukan saga dan kompensasi | Alami — satu transaksi basis data | AD-2 menuntut jaminan absolut atas uang | 🏆 Monolith |
| **Penskalaan independen** | Unggul | Terbatas — seluruh aplikasi diskalakan bersama | Beban puncak musiman terkonsentrasi pada pengiriman pesan, bukan pada seluruh aplikasi | 🏆 Monolith (dengan worker terpisah) |
| **Isolasi kegagalan** | Unggul | Lemah — satu modul rusak dapat menjatuhkan proses | Dimitigasi lewat pemisahan jalur baca publik dan worker | 🤝 Seri |
| **Kemandirian rilis tim** | Unggul | Tidak relevan pada tim tunggal | 1–5 orang dalam satu tim | 🏆 Monolith |
| **Kebebasan teknologi** | Unggul | Terbatas | Tidak dibutuhkan; poliglot justru membebani tim kecil | 🏆 Monolith |
| **Kesiapan residensi data** | Unggul | Perlu perencanaan | AD-6 baru relevan di Fase 3 | 🏆 Monolith untuk saat ini |
| **Biaya infrastruktur** | Tinggi | Rendah | Runway 18–24 bulan | 🏆 Monolith |

## 6.3 Argumen Terkuat untuk Microservice — dan Mengapa Ditolak

Argumen paling serius untuk memecah sistem sejak awal adalah ini: **modul `checkin` memiliki profil beban yang sama sekali berbeda dari sistem lainnya.** Ia melonjak tajam pada jam tertentu di hari tertentu, menuntut latensi paling ketat dalam sistem (≤ 1,5 detik, NFR-PF-005), dan kegagalannya bersifat tidak dapat dipulihkan.

Argumen ini valid dan layak dipertimbangkan serius. Ia ditolak karena satu alasan yang menentukan: **beban check-in tidak berada di server.** AD-1 mensyaratkan aplikasi check-in beroperasi penuh dari penyimpanan lokal perangkat selama ≥ 8 jam tanpa jaringan. Konsekuensinya, jalur kritis check-in sama sekali tidak menyentuh server saat acara berlangsung. Yang tersisa di sisi server hanyalah sinkronisasi rekonsiliatif — operasi yang bersifat asinkron, toleran terhadap keterlambatan, dan sudah ditangani oleh worker terpisah.

Dengan kata lain, masalah yang hendak dipecahkan microservice di sini telah lebih dahulu dipecahkan oleh keputusan offline-first. Memisahkan `checkin` menjadi layanan tersendiri akan membeli isolasi untuk beban yang tidak pernah datang.

## 6.4 Yang Dipisahkan Sejak Awal

Meski secara umum monolitik, tiga proses terpisah sejak Fase 0:

| Proses | Alasan Pemisahan | Karakteristik |
|---|---|---|
| **Aplikasi utama** | — | Stateless, dapat diskalakan horizontal, melayani permintaan sinkron |
| **Worker asinkron** | Profil beban sangat berbeda; pengiriman 50.000 pesan tidak boleh membuat antarmuka penyelenggara melambat (AD-3) | Berumur panjang, intensif I/O, diskalakan mengikuti kedalaman antrean |
| **Jalur baca undangan publik** | AD-4; tamu adalah pengguna terbanyak dan paling tidak toleran, dan mereka hanya membaca | Hanya-baca, di-cache agresif di edge, tidak berbagi nasib dengan aplikasi penyelenggara |

Ketiganya berbagi basis kode yang sama dan diterapkan dari artefak yang sama dengan konfigurasi berbeda. Ini memberikan isolasi operasional tanpa membayar biaya kompleksitas terdistribusi.

```mermaid
graph LR
    subgraph "Satu Basis Kode · Tiga Profil Penerapan"
        BC["Kode Invitium"]
    end
    BC -->|"mode: api"| P1["Proses Aplikasi Utama<br/>2-10 instans"]
    BC -->|"mode: worker"| P2["Proses Worker<br/>1-20 instans elastis"]
    BC -->|"mode: public-read"| P3["Proses Baca Publik<br/>2-6 instans + CDN"]

    P1 --> DB[("Basis Data Utama")]
    P2 --> DB
    P3 --> RC[("Replika Baca / Cache")]
    RC -.->|replikasi| DB
```

## 6.5 Jalur Evolusi Menuju Pemisahan

Modular monolith bukan tujuan akhir, melainkan titik awal yang tepat. Berikut urutan pemisahan bila dan ketika dibutuhkan:

| Urutan | Kandidat | Pemicu Pemisahan | Kesiapan |
|---|---|---|---|
| 1 | **Notification** | Volume pengiriman menjadi hambatan; kebutuhan penskalaan berbeda ekstrem | ✅ Sudah terpisah sebagai worker — tinggal memisahkan penyimpanan |
| 2 | **Media processing** | Beban pemrosesan berkas mengganggu jalur permintaan | ✅ Sudah terpisah sebagai worker |
| 3 | **Analytics** | Kueri analitik mengganggu beban transaksional | 🟡 Perlu pemisahan penyimpanan lebih dahulu |
| 4 | **Payment** | Kebutuhan sertifikasi atau isolasi kepatuhan | 🟡 Batas modul sudah bersih; memerlukan strategi saga |
| 5 | **Identity** | Kebutuhan SSO enterprise yang kompleks | 🟡 Kandidat penggantian oleh layanan pihak ketiga |

**Sinyal yang benar-benar menjustifikasi pemisahan** — bukan sekadar preferensi:

1. Tim melampaui 15 engineer dan koordinasi rilis menjadi hambatan terukur
2. Satu modul membutuhkan penskalaan 10× berbeda dari sisanya secara konsisten
3. Kebutuhan kepatuhan mengharuskan isolasi fisik data suatu modul
4. Satu modul menjadi sumber kegagalan yang berulang dan mengancam modul lain

**Sinyal yang sering disalahartikan sebagai justifikasi, tetapi bukan:**

- "Basis kode terasa besar" — ukuran bukan masalah; keterjeratan yang menjadi masalah, dan itu diselesaikan dengan batas modul, bukan batas proses
- "Microservice adalah praktik modern" — ini adalah argumen tren, bukan argumen teknis
- "Kami ingin siap untuk skala" — kesiapan datang dari batas modul yang bersih, bukan dari pemisahan prematur

> **Investasi yang membuat pemisahan di masa depan menjadi murah** bukanlah memisahkan sekarang, melainkan menegakkan MR-1 s.d. MR-6 secara disiplin sejak hari pertama. Modul dengan batas bersih dapat dipisahkan dalam hitungan minggu. Modul yang saling menembus tidak dapat dipisahkan sama sekali, berapa pun anggarannya.

---

# 7. Folder Structure

## 7.1 Struktur Tingkat Akar

```
invitium/
├── apps/                          # Titik masuk yang dapat diterapkan
│   ├── api/                       # Aplikasi utama — permintaan sinkron
│   ├── worker/                    # Pemroses pekerjaan asinkron
│   ├── public-read/               # Jalur baca undangan publik
│   └── admin/                     # Konsol administrasi internal
│
├── modules/                       # Bounded context — inti sistem
│   ├── identity/
│   ├── workspace/
│   ├── event/
│   ├── design/
│   ├── guest/
│   ├── invitation/
│   ├── rsvp/
│   ├── checkin/
│   ├── seating/
│   ├── payment/                   # Inti finansial bersama
│   ├── ticketing/
│   ├── gift/
│   ├── fundraising/
│   ├── billing/
│   ├── media/
│   ├── certificate/
│   ├── collaboration/
│   ├── community/
│   ├── notification/
│   ├── analytics/
│   ├── audit/
│   └── admin/
│
├── shared/                        # Dibagi lintas modul — dijaga ketat
│   ├── kernel/                    # Primitif domain bersama
│   │   ├── money/                 # Representasi nilai uang
│   │   ├── identifiers/           # Tipe pengenal
│   │   ├── time/                  # Waktu & zona waktu
│   │   └── result/                # Tipe hasil & kesalahan
│   ├── contracts/                 # Kontrak lintas modul
│   │   ├── events/                # Registri domain event berversi
│   │   └── errors/                # Taksonomi kesalahan platform
│   └── policy/                    # Kebijakan lintas domain
│       ├── tenancy/               # Aturan isolasi penyewa
│       └── entitlement/           # Definisi batas tier
│
├── platform/                      # Kapabilitas teknis — bukan domain
│   ├── http/                      # Kerangka server & middleware
│   ├── persistence/               # Koneksi, migrasi, unit of work
│   ├── messaging/                 # Abstraksi broker & outbox
│   ├── jobs/                      # Kerangka penjadwalan & pekerjaan
│   ├── storage/                   # Abstraksi penyimpanan objek
│   ├── cache/                     # Abstraksi cache
│   ├── observability/             # Log, metrik, penelusuran
│   ├── security/                  # Token, enkripsi, hashing
│   └── config/                    # Konfigurasi & feature flag
│
├── clients/                       # Aplikasi sisi klien
│   ├── web-organizer/             # Antarmuka penyelenggara
│   ├── web-invitation/            # Halaman undangan tamu
│   ├── mobile-checkin/            # Aplikasi check-in offline-first
│   └── design-system/             # Komponen antarmuka bersama
│
├── tools/                         # Perkakas pengembangan
│   ├── dependency-guard/          # Penegak batas modul otomatis
│   ├── event-catalog/             # Pembangkit dokumentasi event
│   └── migration/                 # Perkakas migrasi data
│
├── docs/
│   ├── adr/                       # Architecture Decision Record
│   ├── runbook/                   # Prosedur operasional
│   └── event-catalog/             # Katalog domain event
│
└── infra/                         # Infrastructure as code
    ├── environments/
    └── observability/
```

## 7.2 Alasan Setiap Keputusan Struktural

| Keputusan | Alasan |
|---|---|
| **`modules/` berada di akar, bukan di dalam `src/`** | Menegaskan bahwa modul domain adalah warga kelas utama, bukan detail implementasi sebuah aplikasi. Struktur folder adalah dokumentasi arsitektur yang paling sering dibaca |
| **`apps/` terpisah dari `modules/`** | Aplikasi adalah *komposisi* modul, bukan pemilik modul. Ini yang memungkinkan tiga profil penerapan berbagi kode yang sama (Bagian 6.4) |
| **`shared/kernel/` sengaja dibuat sangat kecil** | Direktori bersama adalah tempat modularitas paling sering mati. Isinya dibatasi pada primitif yang benar-benar universal — representasi uang, waktu, pengenal. Aturan praktisnya: bila sesuatu terasa "hampir cocok" untuk kernel, ia tidak cocok |
| **`platform/` dipisahkan dari `shared/`** | `platform/` berisi kapabilitas teknis tanpa muatan domain; `shared/` berisi konsep domain lintas modul. Mencampur keduanya menyebabkan modul domain bergantung pada detail kerangka kerja |
| **`clients/` berada di repositori yang sama** | Pada tim 1–5 orang, biaya koordinasi lintas repositori jauh melebihi manfaat pemisahannya. Kontrak antara klien dan server berubah bersamaan, sehingga sebaiknya berpindah bersamaan pula |
| **`tools/dependency-guard/` adalah perkakas kelas utama** | Aturan MR-1 s.d. MR-6 tidak akan bertahan tanpa penegakan otomatis. Menempatkannya sebagai perkakas resmi menandakan bahwa ini bukan opsional |
| **`docs/adr/` berada di dalam repositori** | Keputusan arsitektur yang tersimpan di luar repositori akan kehilangan konteks dan tidak pernah dibaca ulang |

## 7.3 Aturan Penempatan Kode

Ketika ragu di mana sesuatu harus ditempatkan, urutan pertanyaan berikut menyelesaikan hampir seluruh kasus:

| # | Pertanyaan | Bila "ya" |
|---|---|---|
| 1 | Apakah ini aturan bisnis yang tetap benar tanpa perangkat lunak? | `modules/<nama>/domain/` |
| 2 | Apakah ini orkestrasi langkah-langkah sebuah use case? | `modules/<nama>/application/` |
| 3 | Apakah ini penerjemahan protokol luar ke use case? | `modules/<nama>/interface/` |
| 4 | Apakah ini implementasi konkret sebuah port? | `modules/<nama>/infrastructure/` |
| 5 | Apakah ini konsep domain yang dipakai ≥ 3 modul dan tidak mungkin berbeda antar modul? | `shared/kernel/` |
| 6 | Apakah ini kapabilitas teknis tanpa muatan domain? | `platform/` |
| 7 | Tidak ada yang cocok? | Kemungkinan besar batas modul salah ditarik — tinjau ulang sebelum menambah folder baru |

Pertanyaan ke-7 adalah yang paling berharga. Kesulitan menempatkan kode hampir selalu merupakan gejala batas modul yang keliru, bukan gejala struktur folder yang kurang lengkap.

---

# 8. API Structure

## 8.1 Segmentasi API

Invitium mengekspos **empat permukaan API yang berbeda**, masing-masing dengan model ancaman, pola beban, dan jaminan yang berbeda. Menggabungkannya menjadi satu permukaan adalah kesalahan yang mahal.

| Permukaan | Basis Jalur | Konsumen | Autentikasi | Karakteristik |
|---|---|---|---|---|
| **Organizer API** | `/api/v1/...` | Web penyelenggara, aplikasi mobile | Sesi pengguna | Padat tulis, otorisasi kompleks |
| **Guest API** | `/i/{token}/...` | Halaman undangan publik | Token undangan | Padat baca, volume sangat tinggi, tanpa akun |
| **Sync API** | `/sync/v1/...` | Aplikasi check-in offline | Token perangkat | Berbasis batch, idempoten, toleran keterlambatan |
| **Partner API** | `/partner/v1/...` | Integrasi Enterprise | Kredensial klien | Kuota ketat, kontrak stabil |

**Mengapa Guest API dipisahkan sepenuhnya:** ia menerima lalu lintas terbesar dalam sistem, dari pengguna tanpa akun, melalui token yang tersebar luas di percakapan. Menyatukannya dengan Organizer API berarti setiap lonjakan tamu membuka undangan berpotensi menjatuhkan antarmuka penyelenggara — pelanggaran langsung terhadap AD-4. Pemisahan ini juga menyederhanakan model ancaman: Guest API tidak memiliki satu pun operasi yang dapat membaca data event lain.

## 8.2 Prinsip Desain API

| # | Prinsip | Penerapan |
|---|---|---|
| A1 | **Berorientasi sumber daya, dengan pengecualian untuk aksi** | `POST /events/{id}/publish` lebih jujur daripada memaksakan semantik pembaruan sumber daya. Aksi bisnis yang bukan operasi CRUD diberi jalur aksi eksplisit |
| A2 | **Versi pada jalur, bukan pada header** | Lebih mudah diamati dalam log dan lebih mudah dipahami mitra integrasi. Versi baru hanya untuk perubahan yang merusak |
| A3 | **Idempotensi wajib untuk seluruh operasi tulis yang menyentuh uang** | Klien mengirim kunci idempotensi; permintaan berulang dengan kunci sama mengembalikan hasil pertama, bukan memproses ulang (AD-2) |
| A4 | **Kesalahan terstruktur dan dapat ditindaklanjuti** | Setiap kesalahan memuat kode mesin, pesan manusia berbahasa Indonesia, dan bila relevan, bidang yang bermasalah (NFR-US-005) |
| A5 | **Penomoran halaman berbasis kursor untuk seluruh daftar** | Daftar tamu dapat mencapai 50.000 baris (NFR-SC-001); penomoran berbasis offset mengalami degradasi dan inkonsistensi pada data yang berubah |
| A6 | **Operasi berdurasi panjang bersifat asinkron dengan sumber daya status** | Impor 1.000 tamu dan penerbitan 1.000 sertifikat mengembalikan pengenal pekerjaan, bukan menahan koneksi |
| A7 | **Guest API tidak pernah menerima pengenal event secara langsung** | Konteks event diturunkan dari token. Ini menutup seluruh kelas kerentanan akses objek langsung |

## 8.3 Struktur Sumber Daya Utama

```
Organizer API — /api/v1
├── /auth
│   ├── POST   /register
│   ├── POST   /login
│   ├── POST   /token/refresh
│   └── POST   /logout
├── /me
│   ├── GET    /                       # Profil
│   ├── GET    /entitlements           # Batas tier yang berlaku
│   └── GET    /sessions
├── /workspaces/{workspaceId}
│   ├── /members
│   └── /brand-kit
├── /events
│   ├── POST   /                       # Buat event
│   ├── GET    /{id}
│   ├── PATCH  /{id}
│   ├── POST   /{id}/publish           # Aksi — bukan CRUD
│   ├── POST   /{id}/cancel            # Aksi — memicu efek berantai
│   ├── POST   /{id}/duplicate
│   └── /{id}
│       ├── /guests
│       │   ├── GET    /               # Kursor + filter
│       │   ├── POST   /
│       │   ├── POST   /import         # Asinkron → job
│       │   └── GET    /export
│       ├── /invitations
│       │   ├── POST   /dispatch       # Asinkron → job
│       │   └── GET    /delivery-status
│       ├── /rsvp
│       │   ├── GET    /statistics
│       │   └── POST   /manual-entry
│       ├── /seating
│       ├── /checkin
│       │   ├── GET    /statistics
│       │   ├── GET    /backup-list    # Cadangan cetak (BR-058)
│       │   └── POST   /revoke
│       ├── /tickets
│       │   ├── /types
│       │   ├── /orders
│       │   └── /refunds
│       ├── /gifts
│       ├── /gallery
│       ├── /certificates
│       │   ├── POST   /issue          # Asinkron → job
│       │   └── POST   /revoke
│       └── /reports
├── /jobs/{jobId}                      # Status operasi asinkron
└── /billing
    ├── /subscription
    └── /invoices

Guest API — /i/{token}
├── GET    /                           # Undangan — sangat di-cache
├── GET    /rsvp                       # Status RSVP saat ini
├── POST   /rsvp                       # Kirim atau ubah RSVP
├── POST   /wishes                     # Kirim ucapan
├── POST   /gallery/upload             # Unggah foto
├── POST   /gift/intent                # Mulai transaksi hadiah
└── GET    /calendar                   # Berkas kalender

Sync API — /sync/v1
├── POST   /device/register            # Daftarkan perangkat check-in
├── GET    /events/{id}/snapshot       # Unduh data lengkap sebelum acara
├── POST   /events/{id}/checkins       # Unggah batch catatan luring
└── GET    /events/{id}/delta          # Perubahan sejak penanda waktu
```

## 8.4 Keputusan Kritis pada Sync API

`POST /sync/v1/events/{id}/checkins` adalah titik paling rawan dalam keseluruhan permukaan API. Ia menerima catatan yang dibuat luring, berpotensi dari beberapa perangkat, berpotensi tumpang tindih, berpotensi tertunda berjam-jam.

| Keputusan | Alasan |
|---|---|
| **Menerima batch, bukan satu catatan** | Perangkat dapat mengunggah 500 catatan sekaligus setelah koneksi pulih |
| **Setiap catatan membawa pengenal yang dibuat klien** | Memungkinkan idempotensi tanpa koordinasi antar perangkat |
| **Server tidak pernah menolak catatan luring** | Menolak berarti kehilangan bukti kehadiran yang nyata. Catatan yang bertentangan disimpan seluruhnya dan ditandai konflik (BR-055) |
| **Respons memuat daftar konflik, bukan kegagalan** | Konflik adalah kondisi normal, bukan kesalahan. Penyelenggara yang menyelesaikannya, bukan sistem |
| **Waktu kejadian berasal dari perangkat, waktu penerimaan dari server** | Keduanya disimpan. Selisihnya adalah informasi diagnostik yang berharga saat menelusuri sengketa |

Prinsip yang menyatukan seluruh keputusan di atas: **dalam sinkronisasi luring, kehilangan data lebih buruk daripada duplikasi data.** Duplikasi dapat direkonsiliasi kemudian; kehadiran yang hilang tidak dapat direkonstruksi.

## 8.5 Format Kesalahan Terpadu

Seluruh kesalahan mengikuti bentuk yang sama, memuat empat informasi: kode mesin yang stabil, pesan yang dapat dibaca pengguna dalam Bahasa Indonesia, bidang yang bermasalah bila berlaku, dan pengenal penelusuran yang menghubungkan kesalahan dengan log.

**Taksonomi kode kesalahan:**

| Awalan | Makna | Contoh |
|---|---|---|
| `AUTH_` | Autentikasi gagal | `AUTH_TOKEN_EXPIRED`, `AUTH_INVALID_INVITATION_TOKEN` |
| `PERM_` | Autentikasi berhasil, otorisasi ditolak | `PERM_ROLE_INSUFFICIENT` |
| `ENTL_` | Ditolak karena batas tier — **berbeda dari `PERM_`** | `ENTL_GUEST_LIMIT_EXCEEDED` |
| `RULE_` | Pelanggaran business rule | `RULE_RSVP_DEADLINE_PASSED`, `RULE_QUOTA_EXHAUSTED` |
| `VALID_` | Masukan tidak valid | `VALID_MISSING_REQUIRED_FIELD` |
| `CONF_` | Konflik keadaan | `CONF_ALREADY_CHECKED_IN` |
| `EXT_` | Kegagalan sistem eksternal | `EXT_PAYMENT_PROVIDER_UNAVAILABLE` |
| `SYS_` | Kegagalan internal | `SYS_UNEXPECTED` |

**Mengapa `ENTL_` dipisahkan dari `PERM_`:** keduanya menghasilkan penolakan, tetapi menuntut respons antarmuka yang berlawanan. `PERM_` berarti "Anda tidak berhak" — jalan buntu. `ENTL_` berarti "paket Anda belum mencakup ini" — peluang konversi, dan antarmuka wajib menampilkan penawaran peningkatan (FR-13-006). Menggabungkan keduanya menghasilkan pengalaman yang buruk sekaligus kehilangan pendapatan.

---

# 9. Authentication

## 9.1 Empat Kelas Identitas

Invitium memiliki empat kelas identitas yang secara fundamental berbeda. Memaksakan satu mekanisme untuk keempatnya adalah kesalahan yang menghasilkan sistem yang lemah sekaligus merepotkan.

| Kelas | Subjek | Mekanisme | Masa Berlaku | Alasan Perbedaan |
|---|---|---|---|---|
| **Pengguna terdaftar** | Penyelenggara, anggota tim, kreator | Token akses berumur pendek + token penyegar berumur panjang | Akses 15 menit · Penyegar 30 hari | Keseimbangan antara keamanan dan kenyamanan; pencabutan cepat saat dibutuhkan |
| **Tamu anonim** | Penerima undangan | Token undangan bertanda tangan, terikat pada satu tamu-event | Sepanjang siklus hidup event | ROLE-01 wajib dapat RSVP tanpa akun (BR-041); registrasi adalah pembunuh konversi |
| **Perangkat check-in** | Perangkat petugas di lokasi | Token perangkat berumur panjang, terikat event dan dapat dicabut | Jendela event + 7 hari | Perangkat wajib berfungsi 8 jam luring; token berumur pendek tidak dapat diperbarui tanpa jaringan |
| **Klien mesin** | Integrasi mitra, layanan internal | Kredensial klien dengan cakupan | Pendek, diperbarui otomatis | Tidak ada manusia yang dapat menangani permintaan masuk ulang |

## 9.2 Autentikasi Pengguna

```mermaid
sequenceDiagram
    actor U as Pengguna
    participant C as Klien
    participant API as API Gateway
    participant IDN as Modul Identity
    participant SESS as Penyimpanan Sesi
    participant AUD as Modul Audit

    U->>C: Masukkan kredensial
    C->>API: Permintaan masuk
    API->>IDN: Verifikasi kredensial
    IDN->>IDN: Periksa penguncian akun (BR-007)
    alt Akun terkunci
        IDN-->>C: AUTH_ACCOUNT_LOCKED + sisa waktu
    else Kredensial salah
        IDN->>IDN: Catat percobaan gagal
        IDN->>AUD: Catat kegagalan masuk
        IDN-->>C: AUTH_INVALID_CREDENTIALS
    else Kredensial benar
        IDN->>IDN: Terbitkan token akses (15 menit)
        IDN->>SESS: Simpan sesi penyegar + sidik perangkat
        IDN->>AUD: Catat masuk berhasil
        IDN-->>C: Token akses + token penyegar
        C->>C: Simpan penyegar di penyimpanan aman
    end

    Note over C,API: Setelah 15 menit
    C->>API: Permintaan dengan token kedaluwarsa
    API-->>C: AUTH_TOKEN_EXPIRED
    C->>IDN: Perbarui dengan token penyegar
    IDN->>SESS: Validasi sesi masih aktif
    alt Sesi dicabut
        SESS-->>IDN: Tidak ditemukan
        IDN-->>C: AUTH_SESSION_REVOKED — masuk ulang
    else Sesi aktif
        IDN->>SESS: Putar token penyegar
        IDN-->>C: Token akses baru
    end
```

**Keputusan dan alasannya:**

| Keputusan | Alasan |
|---|---|
| **Token akses berumur 15 menit** | Cukup pendek untuk membatasi dampak kebocoran, cukup panjang untuk tidak membebani jalur penyegaran |
| **Token penyegar disimpan di sisi server, bukan sepenuhnya mandiri** | FR-01-009 menuntut kemampuan mencabut sesi. Token yang sepenuhnya mandiri tidak dapat dicabut sebelum kedaluwarsa — ini kelemahan yang tidak dapat diterima untuk akun yang mengendalikan uang |
| **Rotasi token penyegar pada setiap penggunaan** | Penggunaan ulang token lama menjadi sinyal pencurian yang jelas dan memicu pencabutan seluruh sesi |
| **Sidik perangkat disimpan bersama sesi** | Memungkinkan tampilan sesi aktif yang bermakna bagi pengguna dan deteksi anomali |
| **Autentikasi multi-faktor wajib untuk peran internal** | NFR-SE-006; akun internal dapat mengakses data seluruh penyewa |

## 9.3 Token Undangan — Komponen Paling Terekspos

Token undangan adalah kredensial paling banyak beredar dalam sistem. Ia dikirim melalui percakapan, diteruskan antar tamu, dan tersimpan di riwayat perangkat yang tidak terkendali.

| Properti | Keputusan | Alasan |
|---|---|---|
| **Entropi** | Acak kriptografis dengan panjang memadai | NFR-SE-003; penebakan wajib tidak layak secara komputasi |
| **Isi** | Tidak memuat informasi yang dapat dibaca | Token tidak boleh membocorkan pengenal event, nama tamu, atau tanggal |
| **Cakupan** | Terikat pada satu pasangan tamu-event | Satu token bocor tidak boleh membuka akses ke tamu lain |
| **Kewenangan** | Hanya operasi yang terdefinisi pada Guest API | Token tidak dapat digunakan pada Organizer API dalam kondisi apa pun |
| **Pencabutan** | Dapat dicabut per tamu (FR-05-010) | Diperlukan saat undangan salah kirim |
| **Perilaku saat dicabut** | Halaman kesalahan netral tanpa mengungkap keberadaan event | BR-039; mencegah penggunaan token sebagai alat penyelidikan |
| **Pembatasan laju** | Berdasarkan alamat sumber dan pola token | Membatasi upaya penebakan sistematis |

> **Yang sengaja tidak dilakukan:** token undangan **tidak** dienkripsi menjadi pengenal yang dapat diterjemahkan kembali. Ia adalah pengenal buram yang dicari di penyimpanan. Pendekatan mandiri akan menghilangkan kemampuan pencabutan seketika — dan pencabutan lebih berharga daripada penghematan satu operasi pencarian.

## 9.4 Token Perangkat Check-in

Konteksnya unik: perangkat wajib beroperasi 8 jam tanpa jaringan, sehingga tidak dapat memperbarui token di tengah acara.

| Keputusan | Alasan |
|---|---|
| **Masa berlaku mencakup jendela event ditambah 7 hari** | Perangkat tidak boleh kehilangan otorisasi di tengah acara karena alasan apa pun |
| **Token terikat pada satu event** | Perangkat yang hilang tidak membuka akses ke event lain |
| **Pendaftaran perangkat memerlukan tindakan penyelenggara** | Mencegah pendaftaran perangkat asing |
| **Pencabutan berlaku pada sinkronisasi berikutnya, bukan seketika** | Konsekuensi jujur dari operasi luring — dimitigasi dengan cakupan token yang sempit |
| **Data lokal terenkripsi di perangkat** | Perangkat hilang berisi data pribadi ratusan tamu (NFR-SE-002) |

## 9.5 SSO Enterprise

Untuk tier Enterprise (FR-01-010, BR-006). Keputusan penting: **SSO diperlakukan sebagai penyedia identitas alternatif, bukan sebagai jalur autentikasi paralel.** Setelah pertukaran identitas selesai, sesi Invitium yang dihasilkan identik dengan sesi biasa. Ini mencegah munculnya dua model otorisasi yang harus dipelihara sekaligus — sumber kerentanan yang sering terjadi pada sistem yang menambahkan SSO belakangan.

---

# 10. Authorization

## 10.1 Tiga Sumbu Otorisasi yang Terpisah

Ini adalah bagian yang paling sering dirancang keliru pada platform SaaS. Invitium memisahkan tiga pertanyaan yang sering dicampur menjadi satu:

| Sumbu | Pertanyaan | Ditentukan oleh | Berubah karena |
|---|---|---|---|
| **Tenancy** | Apakah subjek berada dalam batas data ini? | Keanggotaan workspace / kepemilikan event | Struktur organisasi |
| **Permission** | Apakah peran subjek mengizinkan aksi ini? | RBAC bercakupan (ROLE-01 s.d. 18) | Penugasan peran |
| **Entitlement** | Apakah paket langganan mencakup kapabilitas ini? | Tier berlangganan | Keputusan harga |

**Mengapa pemisahan ini penting secara praktis.** Ketiganya menghasilkan penolakan, tetapi menuntut penanganan yang sama sekali berbeda:

- Kegagalan **tenancy** adalah insiden keamanan potensial — wajib dicatat dan diperingatkan
- Kegagalan **permission** adalah kondisi normal — cukup ditampilkan sebagai antarmuka yang tidak tersedia
- Kegagalan **entitlement** adalah peluang komersial — wajib memicu penawaran peningkatan

Sistem yang menggabungkan ketiganya akan menampilkan "Akses ditolak" saat seharusnya menampilkan "Tingkatkan paket untuk membuka fitur ini" — sekaligus menenggelamkan sinyal keamanan nyata di antara ribuan penolakan rutin.

## 10.2 Alur Evaluasi Otorisasi

```mermaid
flowchart TD
    REQ([Permintaan masuk]) --> A1["Ekstrak konteks subjek<br/>dari token"]
    A1 --> A2{"Identitas<br/>valid?"}
    A2 -->|Tidak| R1["401 · AUTH_*"]
    A2 -->|Ya| A3["Tentukan cakupan sumber daya:<br/>workspace / event / global"]
    A3 --> A4{"Subjek berada dalam<br/>batas penyewa?"}
    A4 -->|Tidak| R2["404 · Sengaja bukan 403<br/>agar tidak membocorkan keberadaan"]
    A4 --> |Ya| A5["Muat peran efektif<br/>pada cakupan ini"]
    A5 --> A6{"Peran mengizinkan<br/>aksi ini?"}
    A6 -->|Tidak| R3["403 · PERM_*<br/>Log tingkat informasi"]
    A6 -->|Ya| A7{"Aksi memerlukan<br/>kapabilitas berbayar?"}
    A7 -->|Tidak| A9
    A7 -->|Ya| A8{"Tier mencakup<br/>kapabilitas ini?"}
    A8 -->|Tidak| R4["402 · ENTL_*<br/>+ penawaran peningkatan"]
    A8 -->|Ya| A9{"Kuota tier<br/>masih tersedia?"}
    A9 -->|Tidak| R5["402 · ENTL_*_LIMIT<br/>+ penawaran peningkatan"]
    A9 -->|Ya| A10["Terapkan penyaringan<br/>tingkat baris"]
    A10 --> OK([Lanjutkan ke use case])

    style R2 fill:#7f1d1d,color:#fff
    style R4 fill:#78350f,color:#fff
    style R5 fill:#78350f,color:#fff
```

**Keputusan halus yang penting:** pelanggaran batas penyewa menghasilkan `404`, bukan `403`. Mengembalikan "terlarang" mengonfirmasi bahwa sumber daya tersebut ada — kebocoran informasi yang memungkinkan pemetaan sistematis atas event milik orang lain. Mengembalikan "tidak ditemukan" tidak mengungkapkan apa pun.

## 10.3 RBAC Bercakupan

Peran di Invitium **tidak bersifat global.** Seorang pengguna dapat menjadi Owner pada event A, Viewer pada event B, dan Workspace Admin pada organisasi C secara bersamaan (AUTH-02 dalam SRS).

```mermaid
graph TB
    U["Pengguna"] --> RA["Penugasan Peran"]
    RA --> S1["Cakupan: Global<br/>Peran platform internal"]
    RA --> S2["Cakupan: Workspace<br/>Admin / Member"]
    RA --> S3["Cakupan: Event<br/>Owner / Co-Host / Editor /<br/>Viewer / Usher / Finance"]

    S2 -.->|"mewariskan akses dasar<br/>ke event dalam workspace"| S3

    S1 --> PERM["Kumpulan Izin Efektif"]
    S2 --> PERM
    S3 --> PERM
    PERM --> DEC["Keputusan Otorisasi"]
```

**Aturan resolusi peran efektif:**

| # | Aturan | Alasan |
|---|---|---|
| RZ-1 | Peran tingkat event mengungguli peran warisan dari workspace | Memungkinkan pembatasan spesifik pada event sensitif |
| RZ-2 | Bila subjek memiliki beberapa peran pada satu cakupan, izin digabungkan secara permisif | Menghindari perilaku mengejutkan; peran tambahan tidak pernah mengurangi akses |
| RZ-3 | Peran finansial (ROLE-08) tidak pernah diwariskan secara otomatis | AUTH-04; pemisahan tugas atas akses keuangan wajib eksplisit |
| RZ-4 | Perubahan peran berlaku pada permintaan berikutnya, bukan pada perpanjangan token | BR-119 menuntut pencabutan seketika |
| RZ-5 | Setiap perubahan peran dicatat dalam jejak audit | AUTH-06 |

**Implikasi RZ-4 terhadap performa:** izin efektif harus dievaluasi per permintaan, bukan disematkan dalam token. Ini menambah pencarian di jalur panas. Mitigasinya adalah cache berumur sangat pendek dengan invalidasi berbasis event saat peran berubah — cukup untuk menghindari beban, cukup singkat untuk memenuhi tuntutan pencabutan seketika.

## 10.4 Penegakan Multi-Tenancy

Otorisasi yang hanya ditegakkan di lapisan aplikasi akan gagal pada hari seorang engineer lupa menambahkan satu klausa penyaringan. NFR-SE-009 tidak mengizinkan kegagalan itu.

**Penegakan berlapis:**

| Lapisan | Mekanisme | Peran |
|---|---|---|
| **Interface** | Middleware mengekstrak dan menetapkan konteks penyewa dari token | Titik masuk tunggal |
| **Application** | Use case menerima konteks penyewa sebagai parameter wajib, bukan opsional | Membuat kelalaian menjadi kesalahan yang terlihat, bukan kelalaian diam-diam |
| **Persistence** | Seluruh kueri melewati abstraksi yang secara otomatis menyertakan penyaringan penyewa | Jaring pengaman utama |
| **Data store** | Penegakan tingkat baris di lapisan penyimpanan | Pertahanan terakhir; melindungi bahkan dari kesalahan di seluruh lapisan di atasnya |

Prinsipnya: **isolasi penyewa tidak boleh bergantung pada kedisiplinan manusia.** Empat lapisan ini berarti pelanggaran memerlukan kegagalan simultan di empat tempat, bukan satu kelalaian.

## 10.5 Entitlement sebagai Data, Bukan Kode

Definisi batas tier disimpan sebagai konfigurasi, bukan tertanam dalam kode (FR-25-006, NFR-MT-006).

| Aspek | Keputusan | Alasan |
|---|---|---|
| **Bentuk** | Data terkonfigurasi per tier | Harga berubah jauh lebih sering daripada kode; perubahan harga tidak boleh memerlukan penerapan ulang |
| **Jenis batas** | Kapabilitas (ya/tidak) dan kuota (angka) | Dua bentuk pembatasan yang berbeda perilakunya |
| **Titik penegakan kuota** | Saat penambahan data, bukan retroaktif | BR-023; menurunkan tier tidak boleh menghapus data yang sudah ada |
| **Perilaku saat langganan berakhir** | Turun ke mode baca; data tidak dihapus | BR-090; menghapus data pelanggan yang berhenti membayar adalah pelanggaran kepercayaan yang tidak dapat dipulihkan |
| **Ambang peringatan** | Peringatan pada 90% kuota | FR-13-006; pengguna tidak boleh terkejut oleh batas di tengah pekerjaan |

---

# 11. Event-Driven Architecture

## 11.1 Peran Event dalam Arsitektur

Domain event di Invitium melayani tiga tujuan berbeda, dan mencampuradukkan ketiganya menghasilkan sistem yang membingungkan:

| Tujuan | Contoh | Sifat |
|---|---|---|
| **Memicu efek samping** | `rsvp.submitted` → kirim notifikasi ke penyelenggara | Asinkron, dapat diulang, toleran keterlambatan |
| **Menjaga konsistensi lintas modul** | `event.cancelled` → hentikan pengiriman, proses pengembalian dana | Asinkron dengan konsistensi eventual, wajib akhirnya terjadi |
| **Membangun read model** | `guest.checked_in` → perbarui statistik kehadiran | Proyeksi, dapat dibangun ulang dari riwayat |

**Yang secara tegas bukan tujuan event:** menggantikan pemanggilan sinkron yang membutuhkan jawaban segera. Pemeriksaan kuota tiket sebelum penjualan wajib sinkron dan transaksional (BR-104) — menjadikannya berbasis event akan menghancurkan invarian yang justru paling penting untuk dijaga.

## 11.2 Transactional Outbox

Ini adalah keputusan yang secara langsung melindungi AD-2.

**Masalah yang diselesaikan:** menulis perubahan ke basis data dan menerbitkan event ke broker adalah dua operasi terpisah. Bila proses gagal di antara keduanya, sistem berada dalam keadaan tidak konsisten — pembayaran tercatat berhasil, tetapi notifikasi dan pembaruan statistik tidak pernah terjadi. Pada domain uang, ini tidak dapat diterima.

```mermaid
sequenceDiagram
    participant UC as Use Case
    participant DB as Basis Data
    participant OBX as Tabel Outbox
    participant PUB as Publisher Worker
    participant BRK as Message Broker
    participant SUB as Modul Konsumen

    rect rgb(30,60,40)
    Note over UC,OBX: Satu transaksi tak terbagi
    UC->>DB: Simpan perubahan keadaan bisnis
    UC->>OBX: Simpan domain event
    DB-->>UC: Komit berhasil
    end

    Note over PUB,BRK: Proses terpisah, berjalan berkelanjutan
    PUB->>OBX: Ambil event belum terpublikasi
    OBX-->>PUB: Kumpulan event
    PUB->>BRK: Terbitkan
    alt Publikasi berhasil
        BRK-->>PUB: Diterima
        PUB->>OBX: Tandai terpublikasi
    else Publikasi gagal
        BRK-->>PUB: Gagal
        Note over PUB: Tidak ditandai —<br/>akan dicoba ulang
    end

    BRK->>SUB: Kirim event
    SUB->>SUB: Periksa idempotensi<br/>berdasarkan ID event
    alt Sudah diproses
        SUB-->>BRK: Konfirmasi tanpa efek
    else Belum diproses
        SUB->>SUB: Proses event
        SUB-->>BRK: Konfirmasi
    end
```

**Jaminan yang dihasilkan:** pengiriman minimal satu kali. Event tidak akan hilang, tetapi dapat terkirim lebih dari sekali. Konsekuensinya, **seluruh konsumen wajib idempoten** — ini bukan anjuran melainkan syarat kebenaran sistem.

**Mengapa bukan pengiriman tepat satu kali:** jaminan itu tidak dapat dicapai secara nyata pada sistem terdistribusi tanpa biaya yang tidak sebanding. Pengiriman minimal satu kali ditambah konsumen idempoten menghasilkan hasil akhir yang setara dengan kompleksitas jauh lebih rendah.

## 11.3 Katalog Domain Event

Penamaan mengikuti pola `<modul>.<peristiwa lampau>.<versi>`. Bentuk lampau bersifat disengaja: event menyatakan sesuatu yang **telah terjadi** dan tidak dapat ditolak konsumen.

| Event | Penerbit | Konsumen | Tujuan |
|---|---|---|---|
| `event.published.v1` | event | notification, analytics, audit | Aktifkan jalur undangan, mulai pelacakan |
| `event.cancelled.v1` | event | notification, ticketing, invitation, billing | Hentikan pengiriman, picu pengembalian dana (BR-018, BR-102) |
| `guest.imported.v1` | guest | analytics, billing | Perbarui hitungan kuota tier |
| `invitation.dispatched.v1` | invitation | analytics | Lacak jangkauan pengiriman |
| `invitation.opened.v1` | invitation | analytics, notification | Hentikan pengingat bagi tamu ini (BR-040) |
| `rsvp.submitted.v1` | rsvp | notification, analytics, seating | Beri tahu penyelenggara, perbarui statistik |
| `rsvp.changed.v1` | rsvp | notification, analytics, collaboration | Perbarui angka bagi vendor katering (BR-082) |
| `guest.checked_in.v1` | checkin | analytics, certificate | Perbarui kehadiran langsung, tandai kelayakan sertifikat |
| `checkin.conflict_detected.v1` | checkin | notification, admin | Minta penyelesaian oleh penyelenggara (BR-055) |
| `payment.succeeded.v1` | payment | ticketing, gift, fundraising, billing, notification | Terbitkan tiket, catat hadiah, aktifkan langganan |
| `payment.failed.v1` | payment | ticketing, notification | Lepaskan penahanan kuota (BR-097) |
| `ticket.issued.v1` | ticketing | notification, checkin | Kirim tiket, siapkan data check-in |
| `refund.completed.v1` | payment | notification, analytics | Beri tahu pembeli |
| `certificate.issued.v1` | certificate | notification | Kirim sertifikat |
| `subscription.tier_changed.v1` | billing | seluruh modul | Perbarui entitlement yang berlaku |
| `event.completed.v1` | event | analytics, certificate, community | Picu laporan, buka penerbitan sertifikat |

## 11.4 Aturan Kontrak Event

| # | Aturan | Alasan |
|---|---|---|
| EV-1 | Event berversi; perubahan yang merusak menghasilkan versi baru, bukan mengubah versi lama | Konsumen tidak boleh rusak karena penerbit berubah |
| EV-2 | Event memuat pengenal, bukan seluruh objek | Objek lengkap menjadi usang dan mendorong penggandengan pada struktur internal penerbit |
| EV-3 | Event tidak pernah memuat data pribadi tamu | NFR-PR-005; event tersimpan lebih lama dan tersebar lebih luas daripada data aslinya |
| EV-4 | Penerbit tidak mengetahui konsumennya | Prinsip dasar penggandengan longgar |
| EV-5 | Konsumen wajib idempoten | Konsekuensi langsung dari pengiriman minimal satu kali |
| EV-6 | Kegagalan konsumen tidak memengaruhi penerbit | Kegagalan pengiriman notifikasi tidak boleh menggagalkan transaksi pembayaran |
| EV-7 | Event yang gagal berulang dipindahkan ke antrean surat mati untuk peninjauan manual | Kegagalan senyap adalah hal terburuk yang dapat terjadi pada sistem berbasis event |

**Catatan tentang EV-3.** Ini sering diabaikan dan berbiaya mahal. Event tersimpan di broker, tercatat di log, dan direplikasi ke sistem analitik. Menyertakan nomor telepon tamu dalam event `rsvp.submitted` berarti data pribadi itu tersebar ke seluruh sistem dengan masa retensi yang tidak terkendali — melanggar prinsip minimalisasi data dan menyulitkan pemenuhan hak penghapusan (BR-003).

## 11.5 Batas Konsistensi Eventual

Konsistensi eventual dapat diterima **kecuali** pada kasus berikut, yang wajib sinkron dan transaksional:

| Operasi | Alasan wajib sinkron |
|---|---|
| Pemeriksaan dan penahanan kuota tiket | BR-104; kelebihan penjualan adalah kerugian finansial langsung |
| Pencatatan transaksi pembayaran | BR-063; buku transaksi wajib konsisten seketika |
| Pemeriksaan otorisasi | Keputusan akses tidak boleh berdasarkan data usang |
| Validasi kuota tier saat penambahan data | BR-023; penegakan setelah fakta tidak bermakna |
| Validasi kuota pendamping saat RSVP | BR-033 |

Di luar daftar ini, keterlambatan beberapa detik dapat diterima dan tidak perlu dihindari.

---

# 12. Background Job

## 12.1 Klasifikasi Pekerjaan

| Kelas | Contoh | Sifat | Toleransi Keterlambatan |
|---|---|---|---|
| **Reaktif** | Kirim notifikasi RSVP, terbitkan tiket setelah pembayaran | Dipicu domain event | Detik |
| **Batch** | Impor 1.000 tamu, terbitkan 1.000 sertifikat, sebar 50.000 undangan | Dipicu pengguna, berdurasi panjang | Menit |
| **Terjadwal** | Pengingat RSVP, arsip event, rekonsiliasi harian | Dipicu waktu | Jam |
| **Rekonsiliasi** | Sinkronisasi catatan check-in, pemeriksaan status pembayaran tertunda | Menjaga konsistensi | Menit |
| **Pemeliharaan** | Pembersihan retensi, pembangunan ulang proyeksi | Operasional | Hari |

## 12.2 Prinsip Perancangan Pekerjaan

| # | Prinsip | Alasan |
|---|---|---|
| J1 | **Seluruh pekerjaan idempoten** | Percobaan ulang adalah kepastian; pekerjaan yang tidak idempoten akan mengirim undangan ganda atau memotong dana dua kali |
| J2 | **Pekerjaan menerima pengenal, bukan objek lengkap** | Data dapat berubah antara penjadwalan dan eksekusi; pekerjaan wajib membaca keadaan terkini |
| J3 | **Pekerjaan batch besar dipecah menjadi bagian dengan penanda kemajuan** | Kegagalan pada tamu ke-800 dari 1.000 tidak boleh berarti mengulang seluruhnya (AC-056-2) |
| J4 | **Kemajuan pekerjaan dapat diamati pengguna** | Operasi berdurasi menit tanpa umpan balik menghasilkan pengguna yang mengulang berkali-kali |
| J5 | **Pekerjaan memiliki batas waktu dan batas percobaan yang eksplisit** | Pekerjaan yang mencoba selamanya menyumbat antrean bagi pekerjaan lain |
| J6 | **Kegagalan permanen selalu terlihat** | Antrean surat mati wajib dipantau dan diperingatkan; kegagalan senyap tidak dapat diterima |
| J7 | **Pekerjaan tidak boleh memanggil pekerjaan lain secara berantai tanpa batas** | Rantai yang dalam menyulitkan penelusuran dan pemulihan |

## 12.3 Pola Pekerjaan Batch dengan Penanda Kemajuan

Impor 1.000 tamu (AC-010-1) dan penerbitan 1.000 sertifikat (AC-056-1) mengikuti pola yang sama:

```mermaid
flowchart LR
    A["Pengguna memicu operasi"] --> B["Buat catatan pekerjaan<br/>status: antre"]
    B --> C["Kembalikan ID pekerjaan<br/>segera ke pengguna"]
    C --> D["Worker mengambil pekerjaan"]
    D --> E["Bagi menjadi potongan<br/>~100 item"]
    E --> F["Proses satu potongan"]
    F --> G["Perbarui penanda kemajuan<br/>secara transaksional"]
    G --> H{"Masih ada<br/>potongan?"}
    H -->|Ya| F
    H -->|Tidak| I["Tandai selesai +<br/>laporan hasil"]
    I --> J["Beri tahu pengguna"]

    F -.->|"gagal"| K["Catat kegagalan pada<br/>tingkat item"]
    K --> L{"Kegagalan<br/>fatal?"}
    L -->|Tidak| F
    L -->|Ya| M["Tandai gagal +<br/>pertahankan kemajuan"]
    M --> N["Dapat dilanjutkan dari<br/>penanda terakhir"]
```

**Keputusan penting:** kegagalan pada satu item tidak menggagalkan seluruh pekerjaan. Baris tamu yang tidak valid dicatat dan dilewati; sisanya tetap diproses (AC-010-3, BR-032). Ini mencerminkan realitas data pengguna yang jarang sempurna — sistem yang menuntut kesempurnaan akan menolak sebagian besar berkas nyata.

## 12.4 Pekerjaan Terjadwal Kritis

| Pekerjaan | Frekuensi | Kekritisan | Perilaku bila terlewat |
|---|---|---|---|
| Pengingat RSVP | Harian | 🟡 Sedang | Kirim pada siklus berikutnya |
| Publikasi outbox | Berkelanjutan | 🔴 Tinggi | Event tertahan — peringatan bila tertunda > 1 menit |
| Rekonsiliasi pembayaran | Harian | 🔴 Tinggi | BR-172; selisih wajib terdeteksi dalam 24 jam |
| Pemeriksaan pembayaran tertunda | Tiap 5 menit | 🔴 Tinggi | Transaksi menggantung tanpa resolusi |
| Pelepasan penahanan kuota kedaluwarsa | Tiap menit | 🔴 Tinggi | BR-097; kuota terkunci tanpa pembeli |
| Laporan pasca-acara | Dipicu event | 🟡 Sedang | BR-130; batas 24 jam |
| Pembersihan retensi | Mingguan | 🟠 Tinggi | Kewajiban kepatuhan (NFR-PR-006) |
| Pengarsipan event | Harian | 🟢 Rendah | Tidak berdampak pengguna |

---

# 13. Queue

## 13.1 Topologi Antrean

Antrean tunggal adalah kesalahan yang tampak sederhana di awal dan menjadi bencana pada musim puncak. Skenarionya konkret: seorang penyelenggara menyebarkan 50.000 undangan pada Sabtu pagi. Bila seluruh pekerjaan berbagi satu antrean, notifikasi check-in untuk pernikahan yang sedang berlangsung akan mengantre di belakang 50.000 pesan tersebut.

**Pemisahan antrean berdasarkan kekritisan waktu, bukan berdasarkan jenis pekerjaan:**

```mermaid
graph TB
    PROD["Penerbit Pekerjaan"] --> ROUTER{"Perutean berdasarkan<br/>kelas prioritas"}

    ROUTER -->|"kritis-waktu"| Q1["Antrean: realtime<br/>Notifikasi hari-H, penerbitan tiket<br/>Target: &lt; 5 detik"]
    ROUTER -->|"interaktif"| Q2["Antrean: interactive<br/>Impor, ekspor, sertifikat<br/>Target: &lt; 2 menit"]
    ROUTER -->|"massal"| Q3["Antrean: bulk<br/>Sebar undangan, pengingat<br/>Target: &lt; 30 menit"]
    ROUTER -->|"terjadwal"| Q4["Antrean: scheduled<br/>Cron, rekonsiliasi<br/>Target: sesuai jadwal"]
    ROUTER -->|"pemeliharaan"| Q5["Antrean: maintenance<br/>Pembersihan, proyeksi ulang<br/>Target: tidak mendesak"]

    Q1 --> W1["Kumpulan worker khusus<br/>Kapasitas dijamin"]
    Q2 --> W2["Kumpulan worker<br/>Elastis"]
    Q3 --> W3["Kumpulan worker<br/>Dibatasi laju"]
    Q4 --> W4["Kumpulan worker"]
    Q5 --> W5["Kumpulan worker<br/>Prioritas terendah"]

    W1 -.->|"gagal permanen"| DLQ["Antrean Surat Mati<br/>Dipantau & diperingatkan"]
    W2 -.-> DLQ
    W3 -.-> DLQ
    W4 -.-> DLQ

    style Q1 fill:#7f1d1d,color:#fff
    style DLQ fill:#78350f,color:#fff
```

## 13.2 Alasan Setiap Keputusan Antrean

| Keputusan | Alasan |
|---|---|
| **Antrean `realtime` memiliki kumpulan worker khusus yang tidak dibagi** | Kapasitasnya wajib dijamin. Berbagi worker berarti beban massal dapat menghabiskan kapasitas yang dibutuhkan operasi hari-H (AD-3) |
| **Antrean `bulk` dibatasi lajunya secara sengaja** | Bukan karena keterbatasan sistem, melainkan karena penyedia pesan eksternal memiliki batas laju. Membatasi di sisi kita menghasilkan kegagalan yang terkendali, bukan penolakan massal dari penyedia |
| **Percobaan ulang menggunakan jeda bertambah dengan variasi acak** | BR-138. Variasi acak mencegah seluruh percobaan ulang menghantam penyedia yang baru pulih secara bersamaan |
| **Antrean surat mati dipantau dan diperingatkan, bukan sekadar ada** | J6; antrean surat mati yang tidak dipantau adalah tempat kegagalan menghilang tanpa jejak |
| **Kedalaman antrean adalah metrik penskalaan utama** | Lebih akurat daripada penggunaan prosesor untuk beban yang didominasi I/O |
| **Pekerjaan membawa konteks penelusuran** | Memungkinkan menghubungkan tindakan pengguna dengan efek asinkronnya dalam satu jejak |

## 13.3 Perilaku pada Beban Puncak

Musim puncak menghasilkan beban 3× (CON-04). Perilaku yang dirancang:

| Kondisi | Perilaku Sistem | Alasan |
|---|---|---|
| Kedalaman antrean `realtime` > ambang | Skala worker secara agresif, peringatkan tim | Tidak boleh ada penundaan pada operasi hari-H |
| Kedalaman antrean `bulk` > ambang | Skala moderat, biarkan mengantre | Keterlambatan penyebaran undangan dapat diterima; penyelenggara diberi tahu estimasinya |
| Penyedia eksternal membatasi laju | Kurangi laju konsumsi, bukan tingkatkan percobaan ulang | Menambah tekanan pada penyedia yang kewalahan memperburuk keadaan |
| Antrean surat mati bertambah cepat | Peringatan tingkat halaman | Menandakan masalah sistemik, bukan kegagalan individual |

---

# 14. Notification

## 14.1 Posisi Arsitektural

Notifikasi adalah modul dengan permukaan integrasi eksternal terbesar dan sekaligus paling rentan terhadap keluhan pengguna. Dua kesalahan yang paling sering terjadi: mengirim terlalu banyak, dan gagal mengirim tanpa disadari.

```mermaid
graph TB
    subgraph SUMBER["Sumber Pemicu"]
        S1["Domain event"]
        S2["Pekerjaan terjadwal"]
        S3["Aksi langsung pengguna"]
    end

    subgraph INTI["Modul Notification"]
        N1["Resolusi Penerima<br/>siapa yang perlu tahu"]
        N2["Gerbang Preferensi<br/>BR-135"]
        N3["Penekan Duplikat<br/>BR-137, BR-140"]
        N4["Penyusun Konten<br/>templat + data"]
        N5["Pemilih Kanal<br/>+ strategi cadangan"]
        N6["Buku Besar Pengiriman<br/>riwayat lengkap"]
    end

    subgraph KANAL["Abstraksi Kanal"]
        C1["Kanal Pesan"]
        C2["Surel"]
        C3["Dalam Aplikasi"]
        C4["Push Mobile"]
    end

    subgraph PENYEDIA["Penyedia — dapat diganti"]
        P1["Penyedia Pesan Utama"]
        P2["Penyedia Pesan Cadangan"]
        P3["Penyedia Surel"]
    end

    S1 --> N1
    S2 --> N1
    S3 --> N1
    N1 --> N2 --> N3 --> N4 --> N5
    N5 --> C1 --> P1
    C1 -.->|"gagal · BR-139"| P2
    N5 --> C2 --> P3
    N5 --> C3
    N5 --> C4
    C1 --> N6
    C2 --> N6
    C3 --> N6
    P1 -.->|"webhook status"| N6
```

## 14.2 Keputusan Desain

| Keputusan | Alasan |
|---|---|
| **Penyedia berada di balik abstraksi kanal** | OI-01 mencatat kebijakan penyedia pesan belum final. Bila penyedia harus diganti, hanya satu adapter yang berubah — logika pembatasan dan preferensi tidak tersentuh |
| **Gerbang preferensi dievaluasi sebelum penyusunan konten** | Menyusun pesan yang kemudian dibuang adalah pemborosan; lebih penting lagi, ini mencegah kebocoran melalui log |
| **Penekanan duplikat berlaku lintas sumber pemicu** | BR-137 membatasi 5 pesan per penerima per hari per event. Batas ini wajib berlaku menyeluruh, tidak per jenis notifikasi |
| **Buku besar pengiriman menyimpan riwayat lengkap per tamu** | FR-20-007; ketika penyelenggara bertanya "apakah tamu ini sudah dihubungi", jawabannya wajib pasti |
| **Notifikasi transaksional dikecualikan dari preferensi** | Pemberitahuan pembatalan event dan konfirmasi pembayaran wajib terkirim; ini adalah kewajiban, bukan pemasaran (BR-136 hanya berlaku untuk non-transaksional) |
| **Jam senyap dihormati kecuali untuk pembatalan** | BR-140; pembatalan event bersifat mendesak dan pengecualiannya dibenarkan |
| **Status pengiriman diterima melalui webhook, bukan hanya diasumsikan** | "Terkirim ke penyedia" tidak sama dengan "diterima penerima". Perbedaan ini penting untuk FR-05-007 |

## 14.3 Strategi Kanal Cadangan

Kanal cadangan tidak diaktifkan pada kegagalan pertama. Berpindah terlalu cepat menghasilkan pesan ganda ketika kegagalan sebenarnya bersifat sementara.

| Tahap | Kondisi | Tindakan |
|---|---|---|
| 1 | Kegagalan sementara | Coba ulang pada kanal yang sama dengan jeda bertambah (BR-138) |
| 2 | Gagal setelah batas percobaan | Beralih ke penyedia alternatif pada kanal yang sama |
| 3 | Seluruh penyedia kanal gagal | Beralih ke kanal berbeda (BR-139) |
| 4 | Seluruh kanal gagal | Catat sebagai gagal permanen, tampilkan kepada penyelenggara, sediakan tautan untuk disebar manual |

Tahap 4 mencerminkan prinsip penting: **sistem wajib memiliki perilaku terdefinisi saat seluruh otomasi gagal.** Penyelenggara selalu dapat kembali menyalin tautan secara manual (FR-05-004) — jalur ini tidak pernah ditutup.

---

# 15. Storage

## 15.1 Pemetaan Penyimpanan

| Jenis Data | Penyimpanan | Alasan Pemilihan |
|---|---|---|
| **Data transaksional inti** (event, tamu, RSVP, transaksi, tiket) | Basis data relasional | AD-2 menuntut transaksi tak terbagi dan invarian yang ditegakkan di lapisan penyimpanan. Ini adalah kekuatan utama basis data relasional dan tidak ada alasan kuat untuk menyimpang |
| **Media** (foto, video, sertifikat, ekspor) | Penyimpanan objek | Berkas besar tidak boleh berada di basis data; penyimpanan objek jauh lebih murah dan terintegrasi dengan pengiriman edge |
| **Cache & sesi** | Penyimpanan dalam memori | Latensi rendah untuk data yang sering dibaca dan boleh hilang |
| **Read model analitik** | Skema terpisah atau penyimpanan analitik | Kueri agregasi tidak boleh bersaing dengan beban transaksional (AD-3) |
| **Data lokal perangkat check-in** | Penyimpanan tertanam di perangkat | AD-1; wajib otoritatif saat luring, bukan sekadar cache |
| **Log & metrik** | Platform observabilitas | Retensi dan pola kueri sangat berbeda dari data bisnis |
| **Jejak audit** | Tabel hanya-tambah, terpisah | BR-145 melarang penyuntingan; pemisahan memudahkan penerapan kebijakan retensi berbeda |

## 15.2 Keputusan Skema Multi-Tenancy

**Keputusan:** berbagi basis data dengan pemisahan berbasis pengenal penyewa dan penegakan tingkat baris (ADR-09).

| Alternatif | Kelebihan | Kekurangan | Keputusan |
|---|---|---|---|
| Basis data per penyewa | Isolasi terkuat, residensi mudah | Biaya operasional per penyewa tinggi; mustahil untuk ratusan ribu pengguna B2C | ❌ Ditolak untuk umum |
| Skema per penyewa | Isolasi baik | Migrasi menjadi mimpi buruk pada skala | ❌ Ditolak |
| **Berbagi dengan penegakan tingkat baris** | Efisien, migrasi tunggal | Menuntut disiplin dan penegakan berlapis | ✅ **Dipilih** |
| Hibrida | Fleksibel | Dua model untuk dipelihara | 🔵 Untuk Enterprise di Fase 3 |

**Jalur untuk AD-6 (residensi data).** Pelanggan pemerintahan yang mensyaratkan penempatan data wilayah tertentu dilayani melalui penerapan terpisah dari basis kode yang sama, bukan melalui logika kondisional dalam aplikasi. Ini menjaga kompleksitas tetap di lapisan infrastruktur alih-alih meresap ke seluruh kode. Keputusan ini baru dieksekusi di Fase 3, tetapi batas modul yang bersih sejak sekarang adalah yang membuatnya mungkin nanti.

## 15.3 Strategi Penyimpanan Objek

| Aspek | Keputusan | Alasan |
|---|---|---|
| **Unggahan langsung dari klien** | Klien mengunggah langsung ke penyimpanan objek dengan izin bertanda tangan berumur pendek | Aplikasi tidak boleh menjadi perantara aliran berkas besar — memboroskan memori dan kapasitas jaringan |
| **Pemrosesan asinkron** | Validasi, pemindaian, dan pembuatan ukuran alternatif dilakukan worker | NFR-SE-012; pengguna tidak menunggu pemrosesan selesai |
| **Akses melalui tautan bertanda tangan** | Tidak ada berkas yang dapat diakses publik tanpa tanda tangan, kecuali aset undangan yang memang publik | Foto galeri berisi wajah tamu — data pribadi |
| **Retensi berjenjang** | Berkas aktif di penyimpanan panas; event terarsip dipindahkan ke penyimpanan dingin | BR-071; biaya penyimpanan menumpuk karena event tidak pernah benar-benar berakhir |
| **Pemberitahuan sebelum penghapusan** | 30 hari sebelum penghapusan otomatis | BR-071; kehilangan foto pernikahan tanpa peringatan adalah kegagalan yang tidak dapat dimaafkan |

## 15.4 Kebijakan Data Kritis

| Kebijakan | Aturan | Sumber |
|---|---|---|
| **Buku transaksi hanya-tambah** | Catatan transaksi tidak pernah diubah; koreksi melalui catatan penyeimbang | BR-063 |
| **Jejak audit hanya-tambah** | Tidak ada peran yang dapat menyunting atau menghapus | BR-145 |
| **Penghapusan lunak untuk data pengguna** | Penghapusan menandai, bukan menghilangkan seketika; penghapusan permanen setelah masa tenggang | BR-003; melindungi dari penghapusan tidak sengaja |
| **Anonimisasi menggantikan penghapusan pada data keuangan** | Data yang wajib disimpan menurut ketentuan dianonimkan, bukan dihapus | BR-003 |
| **Enkripsi data pribadi saat disimpan** | Wajib untuk data kontak dan keuangan | NFR-SE-002 |
| **Titik pemulihan ≤ 5 menit** | Pencadangan berkelanjutan dengan pengujian pemulihan triwulanan | NFR-RL-006, 007 |

> **Catatan tentang pengujian pemulihan.** Pencadangan yang tidak pernah diuji pemulihannya adalah pencadangan yang belum terbukti ada. Pengujian triwulanan bukan formalitas kepatuhan melainkan satu-satunya cara memastikan RTO ≤ 1 jam (NFR-RL-005) dapat dipenuhi ketika benar-benar dibutuhkan.

---

# 16. Logging

## 16.1 Tiga Aliran yang Terpisah

Menggabungkan ketiga aliran berikut adalah kesalahan umum yang menghasilkan biaya tinggi sekaligus kegunaan rendah.

| Aliran | Isi | Konsumen | Retensi | Sifat |
|---|---|---|---|---|
| **Log aplikasi** | Kejadian teknis, kesalahan, diagnostik | Engineer | 30 hari | Bervolume tinggi, bernilai rendah per baris |
| **Jejak audit** | Aksi bisnis yang mengubah keadaan | Pengguna, auditor, kepatuhan | ≥ 12 bulan | Bervolume rendah, bernilai sangat tinggi |
| **Log akses** | Permintaan masuk, latensi, kode status | Operasional, keamanan | 90 hari | Bervolume sangat tinggi, teragregasi |

**Mengapa jejak audit bukan log:** ia adalah **fitur produk**, bukan perkakas diagnostik. Pengguna dapat melihatnya (FR-02-019), auditor bergantung padanya (FR-21-001), dan ia tidak boleh hilang karena kebijakan retensi log. Menyimpannya di sistem log berarti mempertaruhkan kewajiban kepatuhan pada infrastruktur yang dirancang untuk data sementara.

## 16.2 Prinsip Log Aplikasi

| # | Prinsip | Alasan |
|---|---|---|
| L1 | **Log terstruktur, bukan teks bebas** | Log yang tidak dapat dikueri hanya berguna saat sudah tahu apa yang dicari |
| L2 | **Setiap log memuat pengenal korelasi** | Satu tindakan pengguna memicu efek asinkron; tanpa korelasi, hubungannya hilang |
| L3 | **Data pribadi tidak pernah masuk log** | NFR-PR-005; log direplikasi luas dan diretensi tanpa kendali granular |
| L4 | **Nilai uang dicatat, identitas pembayar tidak** | Diagnostik keuangan memerlukan nominal, bukan identitas |
| L5 | **Tingkat log bermakna dan konsisten** | `ERROR` yang tidak memerlukan tindakan melatih tim untuk mengabaikan `ERROR` |
| L6 | **Kesalahan mencatat konteks, bukan hanya jejak tumpukan** | Jejak tumpukan menjawab "di mana", konteks menjawab "mengapa" |

**Panduan tingkat log:**

| Tingkat | Digunakan untuk | Contoh |
|---|---|---|
| `ERROR` | Memerlukan tindakan manusia | Rekonsiliasi pembayaran gagal, antrean surat mati bertambah |
| `WARN` | Anomali yang ditangani otomatis | Penyedia gagal, beralih ke cadangan |
| `INFO` | Kejadian bisnis penting | Event dipublikasikan, pekerjaan batch selesai |
| `DEBUG` | Diagnostik terperinci | Nonaktif di produksi kecuali diaktifkan sementara |

## 16.3 Jejak Audit

| Aspek | Keputusan | Alasan |
|---|---|---|
| **Struktur** | Aktor, aksi, sumber daya, waktu, nilai sebelum-sesudah, konteks permintaan | Menjawab pertanyaan "siapa mengubah apa, kapan, dari apa menjadi apa" |
| **Sifat** | Hanya-tambah, tanpa pengecualian | BR-145 |
| **Cakupan** | Seluruh aksi yang mengubah keadaan bisnis, seluruh perubahan peran, seluruh akses staf internal ke data pengguna | AUTH-06, BR-045 |
| **Keterlihatan bagi pengguna** | Pengguna dapat melihat jejak audit atas datanya sendiri | BR-045; transparansi atas akses internal |
| **Penulisan** | Dalam transaksi yang sama dengan aksi yang dicatat | Aksi berhasil tanpa jejak audit adalah kegagalan kepatuhan |

Poin terakhir menuntut biaya nyata pada jalur panas, dan itu diterima secara sadar. Jejak audit yang ditulis secara asinkron dapat hilang saat kegagalan — tepat pada momen ketika ia paling dibutuhkan.

---

# 17. Monitoring

## 17.1 Filosofi

Pemantauan Invitium dibangun di sekitar satu kenyataan yang membedakannya dari kebanyakan SaaS: **kegagalan tidak terdistribusi merata sepanjang waktu.** Gangguan pada Selasa pukul 3 pagi bersifat merepotkan. Gangguan pada Sabtu pukul 10 pagi terjadi bersamaan dengan ratusan pernikahan dan bersifat tidak dapat dipulihkan.

Konsekuensinya, pemantauan wajib **sadar konteks event**, bukan sekadar sadar sistem.

## 17.2 Service Level Objective

SLO diturunkan langsung dari NFR dalam SRS, bukan dikarang terpisah.

| SLO | Target | Sumber | Kekritisan |
|---|---|---|---|
| Ketersediaan halaman undangan | 99,9% | NFR-RL-003 | 🔴 Tertinggi |
| Ketersediaan selama jendela event aktif | 99,95% | NFR-RL-002 | 🔴 Tertinggi |
| Ketersediaan umum | 99,5% | NFR-RL-001 | 🟠 Tinggi |
| Latensi halaman undangan (p75, 4G) | ≤ 2,5 detik | NFR-PF-001 | 🔴 Tertinggi |
| Latensi respons penyunting (p95) | ≤ 200 ms | NFR-PF-002 | 🟡 Sedang |
| Waktu penerbitan tiket setelah pembayaran | ≤ 60 detik | NFR-PF-010 | 🔴 Tertinggi |
| Keterlambatan publikasi outbox | ≤ 60 detik | ADR-05 | 🔴 Tertinggi |
| Waktu sinkronisasi check-in setelah koneksi pulih | ≤ 60 detik | AC-031-3 | 🔴 Tertinggi |
| Tingkat keberhasilan pengiriman notifikasi | ≥ 95% | — | 🟠 Tinggi |
| Selisih rekonsiliasi keuangan | 0 | BR-172 | 🔴 Tertinggi |

## 17.3 Metrik Bisnis yang Wajib Dipantau

Pemantauan yang hanya mengukur kesehatan teknis akan melewatkan kegagalan yang paling merugikan. Sistem dapat sepenuhnya sehat secara teknis sementara tidak ada satu pun undangan yang benar-benar sampai.

| Metrik | Mengapa penting | Ambang peringatan |
|---|---|---|
| Tingkat keberhasilan pengiriman undangan | Kanal distribusi utama produk | Turun > 10% dari garis dasar |
| Tingkat konversi RSVP | Indikator kesehatan produk inti | Turun > 20% dari garis dasar |
| Transaksi pembayaran menggantung | Uang dalam keadaan tidak pasti | Ada yang > 15 menit |
| Konflik check-in belum terselesaikan | Menunjukkan masalah sinkronisasi | > 5% dari total check-in |
| Perangkat check-in tidak tersinkron | Risiko kehilangan data kehadiran | Ada yang > 30 menit selama event aktif |
| Selisih rekonsiliasi harian | Kebocoran finansial | Nilai apa pun ≠ 0 |
| Kedalaman antrean surat mati | Kegagalan senyap | Bertambah dalam 1 jam |

## 17.4 Mode Kesadaran Event

Kapabilitas yang membedakan pemantauan Invitium dari pemantauan SaaS umum.

**Cara kerjanya:** sistem mengetahui event mana yang sedang berlangsung pada suatu waktu. Selama jendela event aktif, ambang peringatan untuk event tersebut diperketat secara otomatis, dan kegagalan yang menyentuhnya dieskalasi lebih agresif.

| Perilaku | Di luar jendela event | Selama jendela event aktif |
|---|---|---|
| Ambang latensi check-in | Longgar | Ketat |
| Eskalasi kegagalan sinkronisasi | Tiket | Peringatan tingkat halaman |
| Jendela pemeliharaan | Diizinkan | Dilarang mutlak (NFR-RL-010) |
| Prioritas penerapan | Normal | Hanya perbaikan darurat |
| Prioritas dukungan | Antrean normal | Jalur cepat |

**Alasan:** kegagalan sinkronisasi pada perangkat check-in yang sedang melayani pernikahan menuntut respons dalam hitungan menit. Kegagalan yang sama pada Selasa siang dapat ditangani esok hari. Ambang peringatan statis memaksa memilih antara kelelahan peringatan atau respons yang terlambat — kesadaran konteks menghilangkan pilihan palsu itu.

## 17.5 Observabilitas

| Pilar | Penerapan | Fokus |
|---|---|---|
| **Metrik** | Kesehatan teknis dan bisnis, dasbor per modul | Deteksi cepat, tren |
| **Log** | Terstruktur dan terkorelasi (Bagian 16) | Diagnostik akar masalah |
| **Penelusuran terdistribusi** | Mencakup jalur asinkron, bukan hanya HTTP | Memahami alur lintas antrean dan worker |
| **Pemantauan sintetis** | Uji berkala jalur kritis: buka undangan, kirim RSVP, pindai check-in | Deteksi kegagalan sebelum pengguna melaporkannya |
| **Pemantauan pengguna nyata** | Metrik performa halaman undangan dari perangkat nyata | NFR-PF-001 diukur di 4G nyata, bukan di jaringan kantor |

Pemantauan sintetis pada jalur check-in patut ditekankan: ia adalah satu-satunya cara mendeteksi kerusakan pada modul yang jarang digunakan tetapi berkonsekuensi fatal. Tanpa itu, kerusakan baru terdeteksi ketika seorang petugas menghadapi antrean tamu di lokasi.

## 17.6 Runbook Wajib

Peringatan tanpa prosedur penanganan hanya memindahkan kepanikan. Runbook berikut wajib tersedia sebelum peluncuran:

| Runbook | Skenario |
|---|---|
| RB-01 | Penyedia pembayaran tidak tersedia saat penjualan tiket berlangsung |
| RB-02 | Penyedia pesan menolak pengiriman massal |
| RB-03 | Perangkat check-in gagal sinkronisasi selama event aktif |
| RB-04 | Selisih rekonsiliasi keuangan terdeteksi |
| RB-05 | Antrean surat mati bertambah cepat |
| RB-06 | Publikasi outbox tertahan |
| RB-07 | Basis data mencapai batas kapasitas pada musim puncak |
| RB-08 | Kebocoran data antar penyewa terdeteksi atau dicurigai |

---

# 18. Arsitektur Offline-First Check-in

Bagian ini dipisahkan karena AD-1 adalah pendorong arsitektur paling mahal dalam sistem, dan SRS menandainya sebagai risiko teknis terbesar (OI-04).

## 18.1 Pergeseran Model Mental

| Model konvensional | Model Invitium |
|---|---|
| Server adalah sumber kebenaran; klien menampilkan | Selama event berlangsung, **perangkat adalah sumber kebenaran** |
| Klien menyimpan cache; cache boleh basi | Perangkat menyimpan catatan otoritatif yang belum pernah dilihat server |
| Sinkronisasi memperbarui klien | Sinkronisasi **merekonsiliasi** dua sumber yang sama-sama sah |
| Konflik adalah kesalahan | Konflik adalah kondisi normal yang diselesaikan manusia |

Pergeseran ini adalah inti kesulitannya. Sistem tidak sedang menyinkronkan cache; ia sedang menggabungkan catatan yang dibuat secara independen oleh beberapa perangkat yang tidak dapat saling berkomunikasi.

## 18.2 Siklus Hidup Data

```mermaid
sequenceDiagram
    participant SRV as Server
    participant D1 as Perangkat 1
    participant D2 as Perangkat 2

    Note over SRV,D2: H-1 — Persiapan, koneksi tersedia
    D1->>SRV: Minta snapshot event
    SRV-->>D1: Data tamu lengkap + kode + penanda versi
    D2->>SRV: Minta snapshot event
    SRV-->>D2: Data yang sama

    Note over SRV,D2: Hari-H — Tanpa koneksi
    Note over D1: Check-in 150 tamu<br/>Tersimpan lokal, ID dibuat klien
    Note over D2: Check-in 120 tamu<br/>Termasuk 2 tamu yang sama dengan D1

    Note over SRV,D2: Koneksi pulih
    D1->>SRV: Unggah batch 150 catatan
    SRV->>SRV: Terapkan idempoten berdasarkan ID klien
    SRV-->>D1: Diterima, 0 konflik
    D2->>SRV: Unggah batch 120 catatan
    SRV->>SRV: Deteksi 2 tamu sudah tercatat
    SRV->>SRV: Simpan seluruh catatan,<br/>tandai 2 sebagai konflik (BR-055)
    SRV-->>D2: Diterima, 2 konflik untuk ditinjau
    SRV->>SRV: Hitung kehadiran unik = 268,<br/>bukan 270
    Note over SRV: Konflik ditampilkan kepada<br/>penyelenggara untuk diselesaikan
```

## 18.3 Keputusan Teknis Inti

| Keputusan | Alasan |
|---|---|
| **Pengenal catatan dibuat di perangkat, bukan di server** | Perangkat luring tidak dapat meminta pengenal ke server. Pengenal yang dibuat klien memungkinkan idempotensi tanpa koordinasi |
| **Server tidak pernah menolak catatan luring** | Menolak berarti kehilangan bukti kehadiran nyata. Seluruh catatan disimpan; yang bertentangan ditandai |
| **Kehadiran dihitung dari catatan unik, bukan dari jumlah catatan** | Duplikasi antar perangkat tidak boleh menggelembungkan angka kehadiran |
| **Penyelesaian konflik dilakukan manusia, bukan otomatis** | Sistem tidak dapat mengetahui apakah dua catatan berarti satu tamu dipindai dua kali atau dua tamu bernama sama. Penyelenggara tahu |
| **Waktu perangkat dan waktu server keduanya disimpan** | Jam perangkat dapat menyimpang. Menyimpan keduanya memungkinkan rekonstruksi urutan sebenarnya |
| **Snapshot memiliki penanda versi** | Perubahan daftar tamu setelah snapshot diunduh wajib terdeteksi saat sinkronisasi |
| **Data lokal terenkripsi** | Perangkat berisi data pribadi ratusan tamu dan mudah hilang |

## 18.4 Mengapa Ini Layak Dibangun Sendiri

Godaan untuk menggunakan pustaka sinkronisasi siap pakai cukup kuat, dan sebagian besar tidak cocok untuk kasus ini. Alasannya: pustaka umum menyelesaikan konflik secara otomatis, biasanya dengan aturan "penulisan terakhir menang". Untuk catatan kehadiran, aturan itu **secara aktif keliru** — ia membuang catatan sah dari perangkat lain.

Kebutuhan Invitium spesifik dan sederhana: tambahkan catatan, jangan pernah buang, tandai yang bertentangan, biarkan manusia memutuskan. Logika ini jauh lebih sederhana daripada sinkronisasi umum, dan menuliskannya sendiri lebih murah daripada melawan asumsi pustaka yang tidak sesuai.

**Rekomendasi konkret:** bangun prototipe komponen ini lebih dahulu, sebelum menetapkan jadwal Fase 1. Uji dengan skenario paling buruk yang realistis — tiga perangkat, delapan jam luring, jam perangkat tidak sinkron, daftar tamu yang berubah setelah snapshot diunduh. Ini menyelesaikan OI-04 dan mengubah estimasi paling tidak pasti dalam SRS menjadi estimasi yang berdasar.

---

# 19. Evolusi Arsitektur per Fase

| Fase | Fokus Arsitektural | Yang Dibangun | Yang Sengaja Ditunda |
|---|---|---|---|
| **Fase 0**<br/>Bulan 1–3 | Fondasi yang benar | Kerangka Clean Architecture · batas modul + penegak otomatis · outbox · antrean dasar · jalur baca publik terpisah · observabilitas dasar | Segala bentuk pembayaran · offline sync · multi-region |
| **Fase 1**<br/>Bulan 4–9 | Uang dan keandalan hari-H | Modul payment dengan idempotensi menyeluruh · arsitektur offline-first · pemantauan sadar event · rekonsiliasi harian · kanal notifikasi cadangan | Workspace multi-pengguna · analitik lanjutan |
| **Fase 2**<br/>Bulan 10–18 | Skala dan multi-pengguna | Read model analitik terpisah · kuota tier lengkap · RBAC workspace penuh · penskalaan elastis worker · pemrosesan batch besar | Pemisahan layanan · residensi data |
| **Fase 3**<br/>Bulan 19–30 | Kesiapan enterprise | SSO · jejak audit menyeluruh · kebijakan retensi terkonfigurasi · opsi penerapan regional · pemisahan modul notification bila terjustifikasi | Ekspansi multi-negara penuh |
| **Fase 4**<br/>Bulan 31–48 | Platform dan regional | Multi-wilayah · multi-mata uang · antarmuka mitra · pemisahan layanan lanjutan bila sinyal terpenuhi | — |

**Prinsip yang berlaku sepanjang evolusi:** setiap fase hanya membangun kapabilitas arsitektural yang dibutuhkan fase tersebut ditambah *satu langkah persiapan* untuk fase berikutnya. Membangun lebih jauh dari itu adalah spekulasi yang membayar bunga setiap hari dalam bentuk kompleksitas yang harus dipelihara.

---

# 20. Risiko Arsitektural & Anti-Pattern

## 20.1 Risiko Utama

| Kode | Risiko | Dampak | Mitigasi | Sinyal Dini |
|---|---|---|---|---|
| RA-01 | **Batas modul terkikis diam-diam** | 🔴 Fatal — modularitas hilang dan tidak dapat dipulihkan tanpa penulisan ulang | Penegak ketergantungan otomatis di alur integrasi sejak hari pertama | Permintaan pengecualian pada pemeriksa ketergantungan |
| RA-02 | **Sinkronisasi luring lebih sulit dari perkiraan** | 🔴 Tinggi — menggeser seluruh jadwal Fase 1 | Prototipe lebih dahulu; uji skenario terburuk (OI-04) | Estimasi berubah > 50% setelah eksplorasi awal |
| RA-03 | **Kondisi balapan pada kuota tiket** | 🔴 Tinggi — kerugian finansial langsung dan sulit dipulihkan | Penguncian tak terbagi di lapisan basis data; pengujian beban dengan permintaan bersamaan | Kelebihan penjualan pada pengujian |
| RA-04 | **Ketergantungan penyedia pesan tunggal** | 🟠 Sedang | Abstraksi kanal + penyedia kedua sejak Fase 1 (OI-01) | Perubahan kebijakan atau tarif penyedia |
| RA-05 | **Biaya observabilitas melebihi anggaran** | 🟡 Rendah | Pengambilan sampel pada log bervolume tinggi; retensi berjenjang | Biaya tumbuh lebih cepat dari trafik |
| RA-06 | **Basis data menjadi hambatan pada musim puncak** | 🟠 Sedang | Replika baca; pemisahan beban analitik; uji beban 3× sebelum musim | Latensi kueri naik pada beban tinggi |
| RA-07 | **Direktori `shared/` menggelembung** | 🟠 Sedang — menjadi penggandengan tersembunyi antar modul | Peninjauan wajib untuk setiap penambahan ke `shared/kernel/` | Ukuran kernel tumbuh setiap sprint |

## 20.2 Anti-Pattern yang Dilarang

| Anti-pattern | Mengapa berbahaya | Yang dilakukan sebagai gantinya |
|---|---|---|
| **Basis data bersama sebagai titik integrasi** | Modul membaca tabel modul lain — modularitas berakhir seketika dan tanpa peringatan | Public API modul atau domain event (MR-1) |
| **Model domain anemik** | Entitas tanpa perilaku menyebabkan aturan bisnis tersebar ke lapisan layanan; 137 business rule akan hilang jejaknya | Invarian tinggal di dalam agregat |
| **Transaksi terdistribusi lintas modul** | Kompleksitas ekstrem dengan manfaat yang tidak sebanding pada tahap ini | Satu transaksi basis data selama masih monolit |
| **Event sebagai pengganti pemanggilan sinkron** | Operasi yang butuh jawaban segera menjadi tidak dapat diprediksi | Event untuk efek samping; pemanggilan langsung untuk keputusan |
| **Antrean tunggal untuk seluruh pekerjaan** | Pekerjaan massal memblokir pekerjaan kritis-waktu tepat saat paling dibutuhkan | Pemisahan antrean berdasarkan kekritisan waktu |
| **Otorisasi hanya di lapisan aplikasi** | Satu kelalaian menghasilkan kebocoran antar penyewa | Penegakan berlapis hingga lapisan data |
| **Menyimpan data pribadi dalam event dan log** | Menyebar tak terkendali; menyulitkan pemenuhan hak penghapusan | Event memuat pengenal; log tidak memuat data pribadi |
| **Pekerjaan tidak idempoten** | Percobaan ulang mengirim undangan ganda atau memotong dana dua kali | Idempotensi wajib pada seluruh pekerjaan |
| **Memisahkan menjadi microservice untuk terlihat modern** | Membeli seluruh biaya sistem terdistribusi tanpa satu pun manfaatnya | Tunggu sinyal nyata pada Bagian 6.5 |

---

## Catatan Penutup dari Software Architect

Tiga hal yang ingin saya tekankan sebelum dokumen ini dieksekusi.

**Pertama, keputusan paling penting dalam dokumen ini adalah yang paling tidak terlihat: penegak batas modul otomatis.** Modular monolith yang berhasil dan monolit besar yang kusut dibedakan oleh satu hal saja — apakah batas modul ditegakkan mesin atau hanya dituliskan di dokumen. Batas yang bergantung pada kedisiplinan manusia akan runtuh dalam tiga bulan, biasanya pada malam menjelang tenggat, oleh orang yang sedang terburu-buru dan bermaksud baik. Bangun `tools/dependency-guard/` pada minggu pertama, sebelum modul kedua ditulis. Ini adalah investasi beberapa hari yang menentukan apakah arsitektur ini bertahan atau hanya menjadi dokumen.

**Kedua, saya merekomendasikan modular monolith dengan keyakinan tinggi, tetapi ingin menyampaikan trade-off-nya secara jujur.** Bila tim tumbuh jauh lebih cepat dari perkiraan — katakanlah 20 engineer dalam 12 bulan — keputusan ini akan terasa membatasi, dan pemisahan akan menjadi pekerjaan nyata yang memakan waktu. Saya tetap merekomendasikannya karena skenario tersebut jauh lebih kecil kemungkinannya daripada skenario kehabisan runway akibat kompleksitas operasional yang tidak perlu. Namun keputusan ini dibuat berdasarkan probabilitas, bukan kepastian, dan ADR-01 mencantumkan kondisi pembatalannya secara eksplisit agar dapat ditinjau ulang tanpa perdebatan.

**Ketiga, arsitektur offline-first pada check-in adalah bagian yang paling saya khawatirkan, dan saya menyarankan Anda memperlakukannya demikian juga.** Ia bukan sekadar fitur yang sulit; ia mengubah model mental dasar tentang di mana kebenaran berada. Rekomendasi konkret saya: bangun prototipe komponen ini sebelum menetapkan jadwal Fase 1, dan uji dengan tiga perangkat, delapan jam luring, dan daftar tamu yang berubah di tengah jalan. Bila prototipe itu selesai dan berperilaku benar, sisa Fase 1 relatif dapat diprediksi. Bila tidak, Anda mengetahuinya pada bulan keempat — bukan pada hari pernikahan seorang pelanggan.

---

*Dokumen ini bersifat hidup. Setiap keputusan di dalamnya disertai kondisi pembatalan, dan peninjauan ulang saat kondisi itu terpenuhi bukanlah kegagalan perencanaan melainkan mekanisme yang memang dirancang.*
