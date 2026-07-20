# Database Design Document (DDD)
## Invitium — Platform Digital Event & Community

| Atribut | Nilai |
|---|---|
| **Dokumen** | Database Design Document |
| **Produk** | Invitium v1.0 |
| **DBMS** | PostgreSQL 16+ |
| **Versi** | 1.0 |
| **Tanggal** | Juli 2026 |
| **Disusun oleh** | Database Architect |
| **Dokumen Induk** | Invitium Business Analysis · SRS · Software Architecture v1.0 |
| **Horizon Desain** | 24 bulan (Fase 0–3), dengan jalur evolusi ke Fase 4 |

---

## Daftar Isi

1. [Ruang Lingkup & Kebutuhan yang Membentuk Desain](#1-ruang-lingkup--kebutuhan-yang-membentuk-desain)
2. [Keputusan Desain Database](#2-keputusan-desain-database)
3. [Konvensi & Tipe Data](#3-konvensi--tipe-data)
4. [Peta Schema](#4-peta-schema)
5. [Entity Relationship Diagram](#5-entity-relationship-diagram)
6. [Tenancy & Identity](#6-tenancy--identity)
7. [Event Core](#7-event-core)
8. [Guest & Invitation](#8-guest--invitation)
9. [RSVP & Guestbook](#9-rsvp--guestbook)
10. [Seating](#10-seating)
11. [Check-in](#11-check-in)
12. [Financial Core](#12-financial-core)
13. [Ticketing](#13-ticketing)
14. [Gift, Fundraising & Billing](#14-gift-fundraising--billing)
15. [Media, Certificate & Collaboration](#15-media-certificate--collaboration)
16. [Community](#16-community)
17. [Creator Marketplace](#17-creator-marketplace)
18. [Vendor Marketplace](#18-vendor-marketplace)
19. [AI Feature](#19-ai-feature)
20. [Notification, Outbox & Audit](#20-notification-outbox--audit)
21. [Multi-Tenancy & Row Level Security](#21-multi-tenancy--row-level-security)
22. [Index Strategy](#22-index-strategy)
23. [Constraint Catalog](#23-constraint-catalog)
24. [Partitioning](#24-partitioning)
25. [Data Relationship Summary](#25-data-relationship-summary)
26. [Operasional & Migrasi](#26-operasional--migrasi)
27. [Risiko & Anti-Pattern](#27-risiko--anti-pattern)

---

# 1. Ruang Lingkup & Kebutuhan yang Membentuk Desain

## 1.1 Tujuh Kapabilitas yang Diminta

| Kapabilitas | Bagaimana Didukung Skema | Bagian |
|---|---|---|
| **Multi Tenant** | Kolom `workspace_id` universal + Row Level Security di seluruh tabel bertenant | §6, §21 |
| **Multi Event** | `event` sebagai agregat pusat; seluruh data operasional bercakupan event | §7 |
| **Multi Organizer** | `workspace_member` + `event_role_assignment` bercakupan; satu pengguna dapat berperan berbeda di setiap event | §6 |
| **Multi User** | `user_account` global, terpisah dari keanggotaan workspace | §6 |
| **Marketplace** | Skema `marketplace` — kreator, template berversi, pembelian lisensi permanen, payout | §17 |
| **Vendor** | Dua tingkat: kolaborator per event (§15) dan marketplace vendor publik (§18) | §15, §18 |
| **AI Feature** | Skema `ai` — jejak generasi, persetujuan pelatihan, umpan balik, dan `pgvector` untuk rekomendasi | §19 |

## 1.2 Empat Kebutuhan yang Paling Membentuk Skema

Desain database ini didorong terutama oleh empat kebutuhan yang, bila diabaikan, akan memaksa penulisan ulang skema di kemudian hari.

| # | Kebutuhan | Sumber | Konsekuensi terhadap Skema |
|---|---|---|---|
| **DB-1** | Perangkat check-in membuat catatan **tanpa koneksi ke server** selama ≥ 8 jam | AD-1, BR-051 | Kunci primer wajib dapat dibuat di sisi klien tanpa koordinasi → memaksa UUID, bukan sekuens |
| **DB-2** | Tidak boleh ada kehilangan atau penggandaan transaksi keuangan; kelebihan penjualan tiket dilarang | AD-2, BR-063, BR-104 | Invarian kuota ditegakkan `CHECK` di lapisan penyimpanan, bukan hanya di aplikasi; buku transaksi hanya-tambah |
| **DB-3** | Isolasi data antar penyewa tanpa kebocoran dalam kondisi apa pun | NFR-SE-009 | RLS sebagai pertahanan terakhir, di bawah penyaringan aplikasi |
| **DB-4** | Data pribadi tamu tunduk pada hak hapus dan minimalisasi | NFR-PR-004/005, BR-003 | Kontak tamu dienkripsi; deduplikasi memakai hash deterministik terpisah agar tetap dapat diindeks |

DB-4 layak diperhatikan lebih awal karena ia menciptakan ketegangan nyata: BR-031 mewajibkan deteksi duplikat berdasarkan nomor telepon, sementara NFR-PR menuntut nomor telepon tidak tersimpan dalam bentuk yang mudah terbaca. Solusinya dibahas di §8.2 — kolom terenkripsi untuk penggunaan, kolom hash untuk pencarian.

---

# 2. Keputusan Desain Database

Setiap keputusan disertai alternatif yang ditolak dan kondisi peninjauan ulang.

| ID | Keputusan | Alternatif Ditolak | Alasan | Kondisi Pembatalan |
|---|---|---|---|---|
| **DDR-01** | **UUIDv7 sebagai kunci primer** pada seluruh tabel domain | `bigint` sekuens; UUIDv4 | DB-1 memaksa pembuatan ID di klien luring. UUIDv7 terurut waktu sehingga menjaga lokalitas B-tree — UUIDv4 acak menyebabkan fragmentasi indeks parah pada tabel bervolume tinggi | Tidak ada |
| **DDR-02** | **`workspace_id` sebagai kunci penyewa universal**, termasuk untuk pengguna B2C | Kolom tenant hanya pada tabel B2B; `user_id` sebagai tenant | Menyatukan model B2C dan B2B. Setiap pengguna baru otomatis memperoleh workspace personal. Satu aturan RLS berlaku di seluruh sistem | Tidak ada |
| **DDR-03** | **Row Level Security aktif** pada seluruh tabel bertenant | Hanya penyaringan di aplikasi | DB-3; penyaringan aplikasi gagal pada hari seorang engineer lupa satu klausa. RLS adalah jaring pengaman yang tidak bergantung kedisiplinan | Tidak ada |
| **DDR-04** | **Satu database, schema terpisah per modul** | Database per modul; satu schema untuk semua | Menegakkan batas modul (MR-1) tanpa kehilangan transaksi lintas agregat yang dituntut DB-2 | Modul dipisahkan menjadi layanan tersendiri (§6.5 SAD) |
| **DDR-05** | **`numeric(20,4)` untuk nilai uang** + kode mata uang eksplisit | `bigint` satuan minor; `float` | `numeric` bersifat desimal eksak. Satuan minor memaksa pelacakan eksponen per mata uang — sumber kesalahan yang tidak sepadan dengan penghematannya. `float` tidak pernah layak untuk uang | Tidak ada |
| **DDR-06** | **Buku transaksi hanya-tambah**; koreksi melalui catatan penyeimbang | Pembaruan status di tempat | BR-063; riwayat transaksi wajib dapat direkonstruksi seutuhnya | Tidak ada |
| **DDR-07** | **Invarian kuota tiket ditegakkan `CHECK` + penguncian baris** | Hanya logika aplikasi | BR-104; kelebihan penjualan adalah kerugian langsung. `CHECK` menolak transaksi bahkan bila logika aplikasi keliru | Tidak ada |
| **DDR-08** | **Kontak tamu terenkripsi; hash deterministik terpisah untuk deduplikasi** | Simpan teks biasa; enkripsi tanpa hash | DB-4; menyeimbangkan BR-031 dan NFR-PR-005 | Tidak ada |
| **DDR-09** | **`timestamptz` untuk seluruh waktu sistem; waktu lokal event disimpan terpisah** | `timestamp` tanpa zona | Event lintas zona waktu (BR-014); menyimpan tanpa zona menghasilkan bug yang muncul hanya pada sebagian pengguna | Tidak ada |
| **DDR-10** | **`CHECK` + tabel lookup untuk nilai berhingga**, bukan tipe `ENUM` native | `CREATE TYPE ... AS ENUM` | `ENUM` PostgreSQL sulit diubah — menghapus nilai memerlukan penulisan ulang tipe. Status event akan berkembang | Tidak ada |
| **DDR-11** | **`jsonb` hanya untuk data yang benar-benar tidak berbentuk** | `jsonb` untuk fleksibilitas umum | `jsonb` menghilangkan jaminan integritas referensial. Dibatasi pada: konfigurasi desain, payload jawaban RSVP kustom, dan metadata penyedia eksternal | Tidak ada |
| **DDR-12** | **Penghapusan lunak untuk data pengguna; penghapusan permanen melalui pekerjaan retensi** | Penghapusan langsung | BR-003; melindungi dari penghapusan tidak sengaja sekaligus memenuhi kewajiban hapus dalam 30 hari | Tidak ada |
| **DDR-13** | **Partitioning hanya pada empat tabel bervolume ekstrem** | Partitioning menyeluruh; tanpa partitioning | Partitioning menambah kompleksitas operasional nyata. Diterapkan hanya di mana ia benar-benar membayar dirinya sendiri (§24) | Volume tabel lain melampaui ambang |
| **DDR-14** | **`pgvector` untuk fitur AI, dalam database yang sama** | Basis data vektor terpisah | Volume pada horizon 24 bulan jauh di bawah titik di mana penyimpanan khusus memberi manfaat; satu sistem untuk dipelihara | Jumlah vektor melampaui puluhan juta |

### Catatan tentang DDR-01 — pembangkitan UUIDv7

PostgreSQL versi lama tidak menyediakan pembangkit UUIDv7 bawaan; versi terbaru menambahkannya. Karena DB-1 mengharuskan sebagian ID dibuat di perangkat klien, **pembangkitan dilakukan di lapisan aplikasi sebagai standar**, dan ketersediaan fungsi bawaan di database hanya menjadi kemudahan tambahan untuk penyisipan administratif. Seluruh DDL di dokumen ini menggunakan `gen_random_uuid()` sebagai nilai bawaan — tersedia di seluruh versi yang didukung — dengan catatan bahwa aplikasi **seharusnya** memasok UUIDv7 secara eksplisit untuk memperoleh manfaat lokalitas indeks.

---

# 3. Konvensi & Tipe Data

## 3.1 Konvensi Penamaan

| Objek | Pola | Contoh |
|---|---|---|
| Schema | `snake_case`, sesuai nama modul | `event_core`, `marketplace` |
| Tabel | `snake_case`, **tunggal** | `guest`, `ticket_order` |
| Kolom | `snake_case` | `published_at`, `workspace_id` |
| Kunci primer | selalu `id` | `id uuid` |
| Kunci asing | `<tabel_tujuan>_id` | `event_id`, `guest_id` |
| Boolean | berawalan `is_` / `has_` | `is_anonymous`, `has_watermark` |
| Waktu | berakhiran `_at` | `created_at`, `cancelled_at` |
| Jumlah | berawalan `count_` atau berakhiran `_count` | `guest_count` |
| Kunci utama constraint | `pk_<tabel>` | `pk_guest` |
| Kunci asing constraint | `fk_<tabel>__<tujuan>` | `fk_guest__event` |
| Unique constraint | `uq_<tabel>__<kolom>` | `uq_guest__event_phone_hash` |
| Check constraint | `ck_<tabel>__<makna>` | `ck_ticket_type__quota_not_exceeded` |
| Index | `ix_<tabel>__<kolom>` | `ix_guest__event_id` |
| Index unik parsial | `uxp_<tabel>__<makna>` | `uxp_event_role__single_owner` |

## 3.2 Tipe Data Standar

| Kebutuhan | Tipe | Alasan |
|---|---|---|
| Identitas | `uuid` | DDR-01 |
| Waktu sistem | `timestamptz` | DDR-09 |
| Tanggal & waktu lokal event | `date` + `time` + `text` zona | Waktu acara adalah waktu dinding lokal; menyimpannya sebagai `timestamptz` kehilangan niat pengguna saat zona berubah |
| Uang | `numeric(20,4)` | DDR-05 |
| Kode mata uang | `char(3)` | Kode standar tiga huruf |
| Nama & teks pendek | `text` + `CHECK` panjang | PostgreSQL tidak memberi keuntungan performa pada `varchar(n)`; `CHECK` lebih jelas dan lebih mudah diubah |
| Konten tak berbentuk | `jsonb` | DDR-11 |
| Hash deduplikasi | `bytea` | Hasil hash biner, bukan teks |
| Data terenkripsi | `bytea` | Ciphertext dari lapisan aplikasi |
| Nilai berhingga | `text` + `CHECK IN (...)` | DDR-10 |
| Vektor embedding | `vector(n)` | Ekstensi `pgvector` |

## 3.3 Kolom Standar

Setiap tabel domain memuat kolom berikut kecuali dinyatakan lain:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `uuid` | Kunci primer |
| `workspace_id` | `uuid` | Kunci penyewa; dasar RLS (DDR-02) |
| `created_at` | `timestamptz` | Bawaan `now()` |
| `updated_at` | `timestamptz` | Dikelola pemicu |
| `deleted_at` | `timestamptz` | `NULL` berarti aktif (DDR-12) |

**Catatan penting tentang `workspace_id` yang direplikasi.** Kolom ini muncul di hampir seluruh tabel, termasuk tabel yang sebenarnya dapat menurunkan penyewa melalui rantai kunci asing. Ini adalah denormalisasi yang disengaja. Alasannya: kebijakan RLS yang harus menelusuri tiga tingkat kunci asing untuk menentukan penyewa akan menjadi hambatan performa pada setiap kueri. Menyimpan `workspace_id` secara langsung membuat kebijakan RLS menjadi perbandingan satu kolom. Konsistensinya dijaga oleh kunci asing komposit yang dijelaskan di §21.3.

---

# 4. Peta Schema

```sql
CREATE SCHEMA tenancy;        -- workspace, pengguna, keanggotaan, peran
CREATE SCHEMA event_core;     -- event, sesi, pengaturan
CREATE SCHEMA guest_mgmt;     -- tamu, kelompok, impor
CREATE SCHEMA invitation;     -- token undangan, pengiriman
CREATE SCHEMA rsvp;           -- respons, pertanyaan kustom, buku tamu
CREATE SCHEMA seating;        -- denah, meja, penempatan
CREATE SCHEMA checkin;        -- perangkat, catatan kehadiran, konflik
CREATE SCHEMA finance;        -- buku transaksi, intent, refund, payout
CREATE SCHEMA ticketing;      -- jenis tiket, pesanan, tiket
CREATE SCHEMA billing;        -- paket, langganan, faktur, kuota pemakaian
CREATE SCHEMA media;          -- aset media, galeri
CREATE SCHEMA certification;  -- template & penerbitan sertifikat
CREATE SCHEMA collaboration;  -- vendor per event, tugas, rundown
CREATE SCHEMA community;      -- ruang komunitas, keanggotaan
CREATE SCHEMA marketplace;    -- kreator, template, pembelian, ulasan
CREATE SCHEMA vendor;         -- direktori vendor publik, prospek, ulasan
CREATE SCHEMA ai;             -- generasi AI, persetujuan, embedding
CREATE SCHEMA messaging;      -- notifikasi, preferensi, riwayat pengiriman
CREATE SCHEMA platform;       -- outbox, audit, konfigurasi, pekerjaan
CREATE SCHEMA analytics;      -- read model & materialized view
```

**Mengapa schema, bukan awalan nama tabel.** Schema memberikan tiga hal yang tidak diberikan awalan nama: kontrol hak akses per modul, ruang nama yang benar-benar terpisah, dan jalur pemisahan yang jelas bila suatu modul kelak dipindahkan ke database sendiri. Ini menjadikan MR-1 dalam dokumen arsitektur — larangan modul mengakses tabel modul lain — dapat ditegakkan melalui `GRANT`, bukan hanya melalui peninjauan kode.

## 4.1 Ekstensi yang Dibutuhkan

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;    -- gen_random_uuid(), digest()
CREATE EXTENSION IF NOT EXISTS citext;      -- surel case-insensitive
CREATE EXTENSION IF NOT EXISTS pg_trgm;     -- pencarian nama tamu (BR-053)
CREATE EXTENSION IF NOT EXISTS btree_gist;  -- constraint EXCLUDE pada seating
CREATE EXTENSION IF NOT EXISTS vector;      -- pgvector, fitur AI (DDR-14)
```

`pg_trgm` layak disorot: BR-053 mewajibkan pencarian tamu berdasarkan nama sebagai jalur cadangan saat check-in, dan pencarian itu harus toleran terhadap ejaan yang tidak persis. Indeks trigram menyediakan itu tanpa memerlukan mesin pencari terpisah.

---

# 5. Entity Relationship Diagram

## 5.1 ERD Tingkat Tinggi

```mermaid
erDiagram
    WORKSPACE ||--o{ WORKSPACE_MEMBER : "beranggotakan"
    USER_ACCOUNT ||--o{ WORKSPACE_MEMBER : "tergabung"
    USER_ACCOUNT ||--o| WORKSPACE : "memiliki personal"
    WORKSPACE ||--o{ EVENT : "menaungi"
    USER_ACCOUNT ||--o{ EVENT_ROLE_ASSIGNMENT : "diberi peran"
    EVENT ||--o{ EVENT_ROLE_ASSIGNMENT : "mendefinisikan peran"

    EVENT ||--o{ EVENT_SESSION : "terdiri atas"
    EVENT ||--o{ GUEST : "mengundang"
    EVENT ||--o{ TICKET_TYPE : "menjual"
    EVENT ||--o{ SEATING_TABLE : "menata"
    EVENT ||--o{ CHECKIN_DEVICE : "mengotorisasi"

    GUEST ||--o{ INVITATION_TOKEN : "diakses melalui"
    GUEST ||--o| RSVP_RESPONSE : "merespons"
    GUEST ||--o{ CHECKIN_RECORD : "hadir tercatat"
    GUEST ||--o| SEAT_ASSIGNMENT : "ditempatkan"

    TICKET_TYPE ||--o{ TICKET_ORDER_ITEM : "dipesan"
    TICKET_ORDER ||--o{ TICKET_ORDER_ITEM : "memuat"
    TICKET_ORDER_ITEM ||--o{ TICKET : "menerbitkan"
    TICKET ||--o{ CHECKIN_RECORD : "divalidasi"

    PAYMENT_INTENT ||--o{ LEDGER_ENTRY : "menghasilkan"
    TICKET_ORDER ||--o| PAYMENT_INTENT : "dibayar via"
    GIFT_CONTRIBUTION ||--o| PAYMENT_INTENT : "dibayar via"
    SUBSCRIPTION ||--o{ PAYMENT_INTENT : "ditagih via"

    WORKSPACE ||--o| SUBSCRIPTION : "berlangganan"
    PLAN ||--o{ SUBSCRIPTION : "mendasari"

    CREATOR_PROFILE ||--o{ TEMPLATE : "menerbitkan"
    TEMPLATE ||--o{ TEMPLATE_VERSION : "berversi"
    TEMPLATE_VERSION ||--o{ TEMPLATE_PURCHASE : "dibeli"
    EVENT ||--o| TEMPLATE_VERSION : "memakai"

    VENDOR_PROFILE ||--o{ VENDOR_LISTING : "menawarkan"
    VENDOR_LISTING ||--o{ VENDOR_LEAD : "menerima"
    EVENT ||--o{ EVENT_VENDOR : "berkolaborasi"

    EVENT ||--o| COMMUNITY : "melahirkan"
    COMMUNITY ||--o{ COMMUNITY_MEMBER : "beranggotakan"

    USER_ACCOUNT ||--o{ AI_GENERATION : "meminta"
    TEMPLATE_VERSION ||--o| TEMPLATE_EMBEDDING : "direpresentasikan"
```

## 5.2 ERD — Inti Event & Tamu

```mermaid
erDiagram
    EVENT {
        uuid id PK
        uuid workspace_id FK
        text vertical "12 jenis event"
        text status "draft published ongoing completed cancelled archived"
        date local_date
        text timezone
        timestamptz published_at
        timestamptz cancelled_at
    }
    GUEST {
        uuid id PK
        uuid workspace_id FK
        uuid event_id FK
        text display_name
        bytea phone_encrypted
        bytea phone_hash "dedup BR-031"
        int companion_quota
        boolean is_vip
    }
    GUEST_GROUP {
        uuid id PK
        uuid event_id FK
        text name
    }
    INVITATION_TOKEN {
        uuid id PK
        uuid guest_id FK
        bytea token_hash "unik global"
        timestamptz revoked_at
        timestamptz first_opened_at
    }
    INVITATION_DELIVERY {
        uuid id PK
        uuid guest_id FK
        text channel
        text status
        int attempt_count
    }
    RSVP_RESPONSE {
        uuid id PK
        uuid guest_id FK
        text attendance_status
        int party_size
        timestamptz responded_at
    }
    RSVP_QUESTION {
        uuid id PK
        uuid event_id FK
        text prompt
        boolean is_required
    }
    RSVP_ANSWER {
        uuid id PK
        uuid rsvp_response_id FK
        uuid question_id FK
        jsonb value
    }

    EVENT ||--o{ GUEST : ""
    EVENT ||--o{ GUEST_GROUP : ""
    GUEST_GROUP ||--o{ GUEST : ""
    GUEST ||--|| INVITATION_TOKEN : ""
    GUEST ||--o{ INVITATION_DELIVERY : ""
    GUEST ||--o| RSVP_RESPONSE : ""
    EVENT ||--o{ RSVP_QUESTION : ""
    RSVP_RESPONSE ||--o{ RSVP_ANSWER : ""
    RSVP_QUESTION ||--o{ RSVP_ANSWER : ""
```

## 5.3 ERD — Finansial

```mermaid
erDiagram
    PAYMENT_INTENT {
        uuid id PK
        uuid workspace_id FK
        uuid event_id FK
        text purpose "ticket gift contribution subscription"
        numeric gross_amount
        numeric fee_amount
        char currency
        text status
        text idempotency_key
        text provider_reference
    }
    LEDGER_ENTRY {
        uuid id PK
        uuid payment_intent_id FK
        text entry_type "charge fee refund payout adjustment"
        numeric amount "positif atau negatif"
        char currency
        timestamptz recorded_at
    }
    TICKET_TYPE {
        uuid id PK
        uuid event_id FK
        numeric price
        int quota_total
        int quota_reserved
        int quota_sold
    }
    TICKET_ORDER {
        uuid id PK
        uuid event_id FK
        uuid payment_intent_id FK
        text status
        timestamptz hold_expires_at
    }
    TICKET {
        uuid id PK
        uuid order_item_id FK
        bytea code_hash
        text status "issued used revoked transferred"
    }
    REFUND {
        uuid id PK
        uuid payment_intent_id FK
        numeric amount
        text reason
    }

    PAYMENT_INTENT ||--o{ LEDGER_ENTRY : ""
    PAYMENT_INTENT ||--o{ REFUND : ""
    TICKET_ORDER ||--o| PAYMENT_INTENT : ""
    TICKET_TYPE ||--o{ TICKET_ORDER_ITEM : ""
    TICKET_ORDER ||--o{ TICKET_ORDER_ITEM : ""
    TICKET_ORDER_ITEM ||--o{ TICKET : ""
```

## 5.4 ERD — Marketplace, Vendor & AI

```mermaid
erDiagram
    CREATOR_PROFILE {
        uuid id PK
        uuid user_id FK
        text verification_status
        numeric revenue_share_rate
    }
    TEMPLATE {
        uuid id PK
        uuid creator_id FK
        text vertical
        text status "draft in_review published withdrawn"
    }
    TEMPLATE_VERSION {
        uuid id PK
        uuid template_id FK
        int version_number
        numeric price
        jsonb design_manifest
    }
    TEMPLATE_PURCHASE {
        uuid id PK
        uuid workspace_id FK
        uuid template_version_id FK "lisensi permanen BR-161"
        uuid payment_intent_id FK
    }
    CREATOR_PAYOUT {
        uuid id PK
        uuid creator_id FK
        numeric amount
        text status
    }
    VENDOR_PROFILE {
        uuid id PK
        text business_name
        text verification_status
    }
    VENDOR_LISTING {
        uuid id PK
        uuid vendor_id FK
        text category
        text region_code
    }
    VENDOR_LEAD {
        uuid id PK
        uuid listing_id FK
        uuid event_id FK
        text status
    }
    VENDOR_REVIEW {
        uuid id PK
        uuid vendor_id FK
        uuid lead_id FK "wajib — BR-166"
        int rating
    }
    AI_GENERATION {
        uuid id PK
        uuid workspace_id FK
        text feature
        text model_reference
        boolean was_accepted
    }
    AI_TRAINING_CONSENT {
        uuid id PK
        uuid workspace_id FK
        boolean is_opted_out "BR-176"
    }
    TEMPLATE_EMBEDDING {
        uuid template_version_id PK
        vector embedding
    }

    CREATOR_PROFILE ||--o{ TEMPLATE : ""
    TEMPLATE ||--o{ TEMPLATE_VERSION : ""
    TEMPLATE_VERSION ||--o{ TEMPLATE_PURCHASE : ""
    CREATOR_PROFILE ||--o{ CREATOR_PAYOUT : ""
    VENDOR_PROFILE ||--o{ VENDOR_LISTING : ""
    VENDOR_LISTING ||--o{ VENDOR_LEAD : ""
    VENDOR_LEAD ||--o| VENDOR_REVIEW : ""
    VENDOR_PROFILE ||--o{ VENDOR_REVIEW : ""
    TEMPLATE_VERSION ||--o| TEMPLATE_EMBEDDING : ""
```

---

# 6. Tenancy & Identity

## 6.1 Model Penyewa

Keputusan paling menentukan di bagian ini: **setiap pengguna memiliki workspace, termasuk pengguna B2C perorangan.** Saat Sinta mendaftar untuk membuat undangan pernikahan, sistem membuat workspace personal untuknya secara otomatis.

**Mengapa demikian.** Alternatifnya adalah membuat `workspace_id` boleh kosong untuk data B2C, lalu menuliskan kebijakan RLS bercabang: "jika workspace kosong, bandingkan `user_id`; jika tidak, bandingkan `workspace_id`". Percabangan itu akan muncul di setiap kebijakan, setiap kueri, dan setiap pengujian — dan ia adalah tempat kebocoran antar penyewa akan lahir. Workspace personal menghilangkan seluruh percabangan itu dengan biaya satu baris tambahan per pengguna.

Manfaat lanjutannya nyata: ketika Sinta kelak menjadi panitia seminar kantor, jalur peningkatan dari workspace personal ke workspace organisasi tidak memerlukan migrasi data.

```sql
CREATE TABLE tenancy.user_account (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email               citext,
    phone_e164          text,
    email_verified_at   timestamptz,
    phone_verified_at   timestamptz,
    display_name        text NOT NULL,
    avatar_media_id     uuid,
    preferred_locale    text NOT NULL DEFAULT 'id-ID',
    status              text NOT NULL DEFAULT 'active',
    failed_login_count  smallint NOT NULL DEFAULT 0,
    locked_until        timestamptz,
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    deleted_at          timestamptz,

    CONSTRAINT ck_user_account__status
        CHECK (status IN ('active','suspended','pending_deletion')),
    CONSTRAINT ck_user_account__identifier_present
        CHECK (email IS NOT NULL OR phone_e164 IS NOT NULL),
    CONSTRAINT ck_user_account__display_name_length
        CHECK (char_length(display_name) BETWEEN 1 AND 120)
);

-- BR-001: satu surel/telepon hanya boleh terhubung ke satu akun AKTIF.
-- Unique parsial memungkinkan akun terhapus melepaskan kembali identifiernya.
CREATE UNIQUE INDEX uxp_user_account__email_active
    ON tenancy.user_account (email)
    WHERE deleted_at IS NULL AND email IS NOT NULL;

CREATE UNIQUE INDEX uxp_user_account__phone_active
    ON tenancy.user_account (phone_e164)
    WHERE deleted_at IS NULL AND phone_e164 IS NOT NULL;
```

```sql
CREATE TABLE tenancy.workspace (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind            text NOT NULL,
    name            text NOT NULL,
    owner_user_id   uuid NOT NULL,
    country_code    char(2) NOT NULL DEFAULT 'ID',
    data_region     text NOT NULL DEFAULT 'id-primary',
    brand_kit       jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_brand_locked boolean NOT NULL DEFAULT false,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    deleted_at      timestamptz,

    CONSTRAINT fk_workspace__owner
        FOREIGN KEY (owner_user_id) REFERENCES tenancy.user_account(id)
        ON DELETE RESTRICT,
    CONSTRAINT ck_workspace__kind
        CHECK (kind IN ('personal','organization')),
    CONSTRAINT ck_workspace__data_region
        CHECK (data_region IN ('id-primary','id-gov','sea-1'))
);

-- Satu pengguna hanya boleh memiliki satu workspace personal.
CREATE UNIQUE INDEX uxp_workspace__one_personal_per_user
    ON tenancy.workspace (owner_user_id)
    WHERE kind = 'personal' AND deleted_at IS NULL;
```

Kolom `data_region` adalah persiapan untuk AD-6 (residensi data pemerintahan). Ia belum digunakan pada Fase 0–2, tetapi keberadaannya sejak awal berarti pemisahan penempatan data di Fase 3 tidak memerlukan migrasi skema pada tabel yang sudah bervolume besar.

## 6.2 Keanggotaan & Peran

```sql
CREATE TABLE tenancy.workspace_member (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    user_id         uuid NOT NULL,
    workspace_role  text NOT NULL,
    invited_by      uuid,
    joined_at       timestamptz,
    revoked_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_workspace_member__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    CONSTRAINT fk_workspace_member__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    CONSTRAINT ck_workspace_member__role
        CHECK (workspace_role IN ('admin','member','billing','viewer')),
    CONSTRAINT uq_workspace_member__workspace_user
        UNIQUE (workspace_id, user_id)
);

-- BR-115: satu workspace WAJIB punya minimal satu admin aktif.
-- Ditegakkan lewat trigger (§23.2), karena CHECK tidak dapat melihat baris lain.
CREATE INDEX ix_workspace_member__active_admin
    ON tenancy.workspace_member (workspace_id)
    WHERE workspace_role = 'admin' AND revoked_at IS NULL;
```

```sql
CREATE TABLE tenancy.event_role_assignment (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    user_id       uuid NOT NULL,
    event_role    text NOT NULL,
    granted_by    uuid,
    granted_at    timestamptz NOT NULL DEFAULT now(),
    revoked_at    timestamptz,

    CONSTRAINT fk_event_role__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    CONSTRAINT ck_event_role__role
        CHECK (event_role IN ('owner','co_host','editor','viewer','usher','finance')),
    CONSTRAINT uq_event_role__event_user_role
        UNIQUE (event_id, user_id, event_role)
);

-- BR-021: satu event WAJIB punya tepat satu owner pada setiap saat.
CREATE UNIQUE INDEX uxp_event_role__single_owner
    ON tenancy.event_role_assignment (event_id)
    WHERE event_role = 'owner' AND revoked_at IS NULL;
```

`uxp_event_role__single_owner` adalah contoh terbaik mengapa index unik parsial layak dikuasai: BR-021 adalah aturan yang mudah dilanggar oleh kondisi balapan pada pemindahan kepemilikan, dan database menolaknya tanpa perlu satu baris pun kode aplikasi.

## 6.3 Sesi & Kredensial

```sql
CREATE TABLE tenancy.auth_credential (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         uuid NOT NULL,
    credential_type text NOT NULL,
    secret_hash     text,
    provider_key    text,
    provider_subject text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    last_used_at    timestamptz,

    CONSTRAINT fk_auth_credential__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    CONSTRAINT ck_auth_credential__type
        CHECK (credential_type IN ('password','oauth','sso_saml','totp')),
    CONSTRAINT ck_auth_credential__shape
        CHECK (
            (credential_type IN ('password','totp') AND secret_hash IS NOT NULL)
            OR
            (credential_type IN ('oauth','sso_saml') AND provider_key IS NOT NULL
                                                    AND provider_subject IS NOT NULL)
        )
);

CREATE UNIQUE INDEX uxp_auth_credential__provider_identity
    ON tenancy.auth_credential (provider_key, provider_subject)
    WHERE provider_key IS NOT NULL;
```

```sql
CREATE TABLE tenancy.user_session (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            uuid NOT NULL,
    refresh_token_hash bytea NOT NULL,
    device_fingerprint text,
    ip_first_seen      inet,
    issued_at          timestamptz NOT NULL DEFAULT now(),
    expires_at         timestamptz NOT NULL,
    revoked_at         timestamptz,
    rotated_from_id    uuid,

    CONSTRAINT fk_user_session__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_session__refresh_hash
        UNIQUE (refresh_token_hash),
    CONSTRAINT ck_user_session__expiry_after_issue
        CHECK (expires_at > issued_at)
);

CREATE INDEX ix_user_session__user_active
    ON tenancy.user_session (user_id)
    WHERE revoked_at IS NULL;
```

Token penyegar disimpan sebagai hash, bukan nilai asli — sehingga kebocoran basis data tidak langsung memberi penyerang sesi yang dapat dipakai. `rotated_from_id` memungkinkan deteksi penggunaan ulang token lama, yang merupakan sinyal pencurian token yang cukup andal.

---

# 7. Event Core

```sql
CREATE TABLE event_core.event (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL,
    created_by_user_id  uuid NOT NULL,

    vertical            text NOT NULL,
    title               text NOT NULL,
    slug                text,
    status              text NOT NULL DEFAULT 'draft',
    format              text NOT NULL DEFAULT 'onsite',
    visibility          text NOT NULL DEFAULT 'link',

    local_date          date,
    local_start_time    time,
    local_end_time      time,
    timezone            text NOT NULL DEFAULT 'Asia/Jakarta',
    starts_at           timestamptz,
    ends_at             timestamptz,

    venue_name          text,
    venue_address       text,
    venue_latitude      numeric(9,6),
    venue_longitude     numeric(9,6),
    online_access_url   text,

    template_version_id uuid,
    design_config       jsonb NOT NULL DEFAULT '{}'::jsonb,
    has_watermark       boolean NOT NULL DEFAULT true,

    rsvp_deadline_at    timestamptz,
    guest_count         integer NOT NULL DEFAULT 0,
    duplicated_from_id  uuid,

    published_at        timestamptz,
    cancelled_at        timestamptz,
    cancellation_reason text,
    completed_at        timestamptz,
    archived_at         timestamptz,

    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    deleted_at          timestamptz,

    CONSTRAINT fk_event__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE RESTRICT,
    CONSTRAINT fk_event__creator
        FOREIGN KEY (created_by_user_id) REFERENCES tenancy.user_account(id) ON DELETE RESTRICT,
    CONSTRAINT fk_event__duplicated_from
        FOREIGN KEY (duplicated_from_id) REFERENCES event_core.event(id) ON DELETE SET NULL,

    -- BR-010: 12 vertikal, tidak dapat diubah setelah publikasi (trigger §23.2)
    CONSTRAINT ck_event__vertical
        CHECK (vertical IN ('wedding','birthday','aqiqah','seminar','webinar','workshop',
                            'company_gathering','reunion','school','university',
                            'organization','government')),
    -- BR-012: himpunan status yang sah
    CONSTRAINT ck_event__status
        CHECK (status IN ('draft','published','ongoing','completed','cancelled','archived')),
    CONSTRAINT ck_event__format
        CHECK (format IN ('onsite','online','hybrid')),
    -- BR-020: tiga tingkat privasi
    CONSTRAINT ck_event__visibility
        CHECK (visibility IN ('private','link','public')),
    -- BR-013: event terpublikasi wajib punya judul, tanggal, dan lokasi/tautan
    CONSTRAINT ck_event__publishable_completeness
        CHECK (
            status = 'draft'
            OR (
                local_date IS NOT NULL
                AND local_start_time IS NOT NULL
                AND (
                    (format = 'online'  AND online_access_url IS NOT NULL)
                    OR (format = 'onsite' AND venue_name IS NOT NULL)
                    -- BR-016: hybrid wajib punya keduanya
                    OR (format = 'hybrid' AND venue_name IS NOT NULL
                                          AND online_access_url IS NOT NULL)
                )
            )
        ),
    CONSTRAINT ck_event__published_has_timestamp
        CHECK ((status = 'draft') OR (published_at IS NOT NULL)),
    -- BR-018: status cancelled wajib disertai waktu dan alasan
    CONSTRAINT ck_event__cancellation_complete
        CHECK (
            status <> 'cancelled'
            OR (cancelled_at IS NOT NULL AND cancellation_reason IS NOT NULL)
        ),
    CONSTRAINT ck_event__time_order
        CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at),
    CONSTRAINT ck_event__guest_count_non_negative
        CHECK (guest_count >= 0)
);

-- Slug publik hanya wajib unik untuk event yang dapat diakses publik.
CREATE UNIQUE INDEX uxp_event__public_slug
    ON event_core.event (slug)
    WHERE slug IS NOT NULL AND deleted_at IS NULL;

CREATE INDEX ix_event__workspace_status
    ON event_core.event (workspace_id, status)
    WHERE deleted_at IS NULL;

-- Mendukung "mode kesadaran event" pada pemantauan (§17.4 SAD)
CREATE INDEX ix_event__active_window
    ON event_core.event (starts_at, ends_at)
    WHERE status IN ('published','ongoing');

-- Pekerjaan arsip harian (BR-019)
CREATE INDEX ix_event__archival_candidate
    ON event_core.event (completed_at)
    WHERE status = 'completed' AND archived_at IS NULL;
```

**Catatan tentang `ck_event__publishable_completeness`.** Constraint ini adalah contoh konkret klaim dalam dokumen arsitektur bahwa invarian bisnis wajib ditegakkan di lapisan penyimpanan. BR-013 tidak bergantung pada satu pun jalur kode: mustahil menyisipkan atau memperbarui baris menjadi `published` tanpa data minimum, dari jalur mana pun — API, migrasi, maupun perbaikan manual seorang engineer pada malam insiden. Jalur terakhir itulah yang paling sering merusak data dan paling jarang diantisipasi.

```sql
CREATE TABLE event_core.event_session (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    event_id        uuid NOT NULL,
    title           text NOT NULL,
    sequence_no     smallint NOT NULL,
    local_date      date NOT NULL,
    local_start_time time NOT NULL,
    local_end_time  time,
    venue_name      text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_event_session__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_event_session__event_sequence
        UNIQUE (event_id, sequence_no),
    CONSTRAINT ck_event_session__time_order
        CHECK (local_end_time IS NULL OR local_end_time > local_start_time)
);

CREATE TABLE event_core.event_rundown_item (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    session_id    uuid,
    sequence_no   smallint NOT NULL,
    title         text NOT NULL,
    starts_at_local time,
    duration_minutes smallint,
    owner_note    text,

    CONSTRAINT fk_rundown__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_rundown__session
        FOREIGN KEY (session_id) REFERENCES event_core.event_session(id) ON DELETE CASCADE,
    CONSTRAINT ck_rundown__duration_positive
        CHECK (duration_minutes IS NULL OR duration_minutes > 0)
);
```

---

# 8. Guest & Invitation

## 8.1 Kelompok Tamu

```sql
CREATE TABLE guest_mgmt.guest_group (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    name          text NOT NULL,
    color_hint    text,
    created_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_guest_group__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_guest_group__event_name
        UNIQUE (event_id, name)
);
```

## 8.2 Tamu — dan Ketegangan Privasi vs Deduplikasi

Tabel ini adalah tempat DB-4 diselesaikan. BR-031 menuntut deteksi duplikat berdasarkan nomor telepon atau surel; NFR-PR-005 menuntut minimalisasi penyimpanan data pribadi. Keduanya dipenuhi dengan memisahkan dua kebutuhan yang berbeda:

- **Kolom terenkripsi** (`phone_encrypted`, `email_encrypted`) — untuk penggunaan nyata: mengirim undangan. Hanya dapat dibaca setelah dekripsi di lapisan aplikasi.
- **Kolom hash deterministik** (`phone_hash`, `email_hash`) — untuk pencarian dan deduplikasi. Dapat diindeks, tidak dapat dibalik.

Hash menggunakan kunci rahasia (HMAC) yang disimpan di luar database. Tanpa kunci itu, salinan basis data yang bocor tidak dapat diuji terhadap daftar nomor telepon yang diketahui — mitigasi terhadap serangan penebakan yang layak, mengingat ruang nomor telepon Indonesia cukup kecil untuk dijelajahi secara menyeluruh.

```sql
CREATE TABLE guest_mgmt.guest (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    guest_group_id    uuid,

    display_name      text NOT NULL,
    salutation        text,

    phone_encrypted   bytea,
    phone_hash        bytea,
    email_encrypted   bytea,
    email_hash        bytea,

    companion_quota   smallint NOT NULL DEFAULT 0,
    is_vip            boolean NOT NULL DEFAULT false,
    internal_note     text,

    source            text NOT NULL DEFAULT 'manual',
    import_batch_id   uuid,

    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),
    deleted_at        timestamptz,

    CONSTRAINT fk_guest__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_guest__group
        FOREIGN KEY (guest_group_id) REFERENCES guest_mgmt.guest_group(id) ON DELETE SET NULL,
    -- BR-030: nama wajib; kontak wajib bila undangan dikirim melalui sistem
    CONSTRAINT ck_guest__name_present
        CHECK (char_length(display_name) BETWEEN 1 AND 200),
    CONSTRAINT ck_guest__companion_quota_range
        CHECK (companion_quota BETWEEN 0 AND 50),
    CONSTRAINT ck_guest__source
        CHECK (source IN ('manual','import','walk_in','ticket','community')),
    -- Hash wajib ada bila nilai terenkripsi ada — menjaga dedup tetap dapat bekerja
    CONSTRAINT ck_guest__phone_hash_paired
        CHECK ((phone_encrypted IS NULL) = (phone_hash IS NULL)),
    CONSTRAINT ck_guest__email_hash_paired
        CHECK ((email_encrypted IS NULL) = (email_hash IS NULL))
);

-- BR-031: duplikat ditentukan oleh telepon ATAU surel, dalam SATU event.
-- Nama yang sama saja bukan duplikat — sengaja tidak diberi constraint.
CREATE UNIQUE INDEX uxp_guest__event_phone
    ON guest_mgmt.guest (event_id, phone_hash)
    WHERE phone_hash IS NOT NULL AND deleted_at IS NULL;

CREATE UNIQUE INDEX uxp_guest__event_email
    ON guest_mgmt.guest (event_id, email_hash)
    WHERE email_hash IS NOT NULL AND deleted_at IS NULL;

CREATE INDEX ix_guest__event_group
    ON guest_mgmt.guest (event_id, guest_group_id)
    WHERE deleted_at IS NULL;

-- BR-053: pencarian nama toleran-ejaan sebagai jalur cadangan check-in
CREATE INDEX ix_guest__name_trgm
    ON guest_mgmt.guest USING gin (display_name gin_trgm_ops);
```

## 8.3 Buku Kontak Lintas Event

BR-034 mengizinkan kontak tamu tersimpan untuk digunakan kembali. Data ini **milik pengguna, bukan milik platform**, dan karenanya dipisahkan dari tabel `guest` yang bercakupan event.

```sql
CREATE TABLE guest_mgmt.contact_book_entry (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    display_name     text NOT NULL,
    phone_encrypted  bytea,
    phone_hash       bytea,
    email_encrypted  bytea,
    email_hash       bytea,
    last_used_at     timestamptz,
    use_count        integer NOT NULL DEFAULT 0,
    created_at       timestamptz NOT NULL DEFAULT now(),
    deleted_at       timestamptz,

    CONSTRAINT fk_contact_book__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    CONSTRAINT ck_contact_book__use_count
        CHECK (use_count >= 0)
);

CREATE UNIQUE INDEX uxp_contact_book__workspace_phone
    ON guest_mgmt.contact_book_entry (workspace_id, phone_hash)
    WHERE phone_hash IS NOT NULL AND deleted_at IS NULL;
```

## 8.4 Pekerjaan Impor

```sql
CREATE TABLE guest_mgmt.guest_import_batch (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    requested_by      uuid NOT NULL,
    source_filename   text,
    status            text NOT NULL DEFAULT 'pending',
    total_rows        integer NOT NULL DEFAULT 0,
    processed_rows    integer NOT NULL DEFAULT 0,
    inserted_rows     integer NOT NULL DEFAULT 0,
    duplicate_rows    integer NOT NULL DEFAULT 0,
    failed_rows       integer NOT NULL DEFAULT 0,
    checkpoint_offset integer NOT NULL DEFAULT 0,
    error_report      jsonb NOT NULL DEFAULT '[]'::jsonb,
    started_at        timestamptz,
    finished_at       timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_import_batch__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT ck_import_batch__status
        CHECK (status IN ('pending','running','completed','failed','cancelled')),
    CONSTRAINT ck_import_batch__counts_consistent
        CHECK (processed_rows <= total_rows
               AND inserted_rows + duplicate_rows + failed_rows <= total_rows)
);
```

`checkpoint_offset` mengimplementasikan J3 dalam dokumen arsitektur: kegagalan pada baris ke-800 dari 1.000 tidak boleh berarti mengulang dari awal. Kolom ini dipertahankan bahkan saat status `failed`, sehingga pekerjaan dapat dilanjutkan.

## 8.5 Token Undangan

```sql
CREATE TABLE invitation.invitation_token (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    guest_id         uuid NOT NULL,
    token_hash       bytea NOT NULL,
    issued_at        timestamptz NOT NULL DEFAULT now(),
    revoked_at       timestamptz,
    first_opened_at  timestamptz,
    last_opened_at   timestamptz,
    open_count       integer NOT NULL DEFAULT 0,

    CONSTRAINT fk_invitation_token__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE CASCADE,
    -- NFR-SE-003: token wajib unik secara global
    CONSTRAINT uq_invitation_token__hash
        UNIQUE (token_hash),
    CONSTRAINT ck_invitation_token__open_count
        CHECK (open_count >= 0)
);

-- Satu tamu hanya boleh punya satu token aktif pada satu waktu.
CREATE UNIQUE INDEX uxp_invitation_token__guest_active
    ON invitation.invitation_token (guest_id)
    WHERE revoked_at IS NULL;
```

Token disimpan sebagai hash, bukan nilai asli. Ini adalah keputusan yang menuntut biaya nyata — pencarian saat tamu membuka undangan menjadi pencarian hash — tetapi konsekuensi kebocoran basis data tanpa hash sangat berat: seluruh undangan aktif akan dapat diakses penyerang, termasuk data pribadi setiap tamu di dalamnya.

## 8.6 Riwayat Pengiriman

```sql
CREATE TABLE invitation.invitation_delivery (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    guest_id         uuid NOT NULL,
    channel          text NOT NULL,
    provider_key     text,
    provider_message_id text,
    status           text NOT NULL DEFAULT 'queued',
    attempt_count    smallint NOT NULL DEFAULT 0,
    failure_reason   text,
    dispatched_at    timestamptz,
    delivered_at     timestamptz,
    created_at       timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_invitation_delivery__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE CASCADE,
    CONSTRAINT ck_invitation_delivery__channel
        CHECK (channel IN ('whatsapp','sms','email','manual_link')),
    CONSTRAINT ck_invitation_delivery__status
        CHECK (status IN ('queued','sent','delivered','failed','skipped')),
    CONSTRAINT ck_invitation_delivery__attempts
        CHECK (attempt_count BETWEEN 0 AND 10)
);

CREATE INDEX ix_invitation_delivery__event_status
    ON invitation.invitation_delivery (event_id, status);

-- FR-05-008: pengiriman ulang kepada yang belum membuka
CREATE INDEX ix_invitation_delivery__guest_recent
    ON invitation.invitation_delivery (guest_id, created_at DESC);
```

---

# 9. RSVP & Guestbook

```sql
CREATE TABLE rsvp.rsvp_response (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id       uuid NOT NULL,
    event_id           uuid NOT NULL,
    guest_id           uuid NOT NULL,

    attendance_status  text NOT NULL,
    party_size         smallint NOT NULL DEFAULT 1,

    responded_at       timestamptz NOT NULL DEFAULT now(),
    updated_count      smallint NOT NULL DEFAULT 0,
    recorded_by_user_id uuid,
    source             text NOT NULL DEFAULT 'guest',

    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_rsvp_response__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE CASCADE,
    CONSTRAINT fk_rsvp_response__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,

    -- FR-06-002: tiga pilihan respons
    CONSTRAINT ck_rsvp_response__status
        CHECK (attendance_status IN ('attending','not_attending','tentative')),
    -- FR-06-012: penyelenggara boleh mencatat manual atas nama tamu
    CONSTRAINT ck_rsvp_response__source
        CHECK (source IN ('guest','organizer_manual')),
    -- Party size hanya bermakna bila hadir
    CONSTRAINT ck_rsvp_response__party_size_semantics
        CHECK (
            (attendance_status = 'attending' AND party_size >= 1)
            OR (attendance_status <> 'attending' AND party_size = 0)
        ),
    CONSTRAINT ck_rsvp_response__manual_has_actor
        CHECK (source <> 'organizer_manual' OR recorded_by_user_id IS NOT NULL),

    -- Satu tamu tepat satu respons; perubahan memperbarui baris yang sama (BR-042)
    CONSTRAINT uq_rsvp_response__guest
        UNIQUE (guest_id)
);

CREATE INDEX ix_rsvp_response__event_status
    ON rsvp.rsvp_response (event_id, attendance_status);
```

**Mengapa `party_size = 0` untuk yang tidak hadir, bukan `NULL`.** Ini membuat perhitungan BR-044 — total perkiraan tamu — menjadi `SUM(party_size)` sederhana tanpa penanganan nilai kosong. Aturan kesetaraan dalam SQL membuat `NULL` menjadi sumber kesalahan agregasi yang sunyi; nol tidak.

Batas kuota pendamping (BR-033) **tidak** dapat dinyatakan sebagai `CHECK` karena melibatkan kolom di tabel lain. Ia ditegakkan oleh trigger yang didefinisikan di §23.2.

```sql
CREATE TABLE rsvp.rsvp_question (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    prompt        text NOT NULL,
    answer_type   text NOT NULL,
    options       jsonb,
    is_required   boolean NOT NULL DEFAULT false,
    sequence_no   smallint NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_rsvp_question__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT ck_rsvp_question__answer_type
        CHECK (answer_type IN ('text','single_choice','multi_choice','number','boolean')),
    CONSTRAINT ck_rsvp_question__choice_needs_options
        CHECK (answer_type NOT IN ('single_choice','multi_choice') OR options IS NOT NULL),
    CONSTRAINT uq_rsvp_question__event_sequence
        UNIQUE (event_id, sequence_no)
);

CREATE TABLE rsvp.rsvp_answer (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    rsvp_response_id  uuid NOT NULL,
    question_id       uuid NOT NULL,
    value             jsonb NOT NULL,

    CONSTRAINT fk_rsvp_answer__response
        FOREIGN KEY (rsvp_response_id) REFERENCES rsvp.rsvp_response(id) ON DELETE CASCADE,
    CONSTRAINT fk_rsvp_answer__question
        FOREIGN KEY (question_id) REFERENCES rsvp.rsvp_question(id) ON DELETE CASCADE,
    CONSTRAINT uq_rsvp_answer__response_question
        UNIQUE (rsvp_response_id, question_id)
);
```

`value` menggunakan `jsonb` karena bentuk jawaban benar-benar bervariasi mengikuti `answer_type` — inilah salah satu dari tiga penggunaan `jsonb` yang diizinkan DDR-11.

```sql
CREATE TABLE rsvp.guestbook_message (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL,
    event_id       uuid NOT NULL,
    guest_id       uuid,
    author_name    text NOT NULL,
    body           text NOT NULL,
    moderation_status text NOT NULL DEFAULT 'pending',
    moderated_by   uuid,
    moderated_at   timestamptz,
    flagged_terms  text[],
    created_at     timestamptz NOT NULL DEFAULT now(),
    deleted_at     timestamptz,

    CONSTRAINT fk_guestbook__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_guestbook__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE SET NULL,
    -- BR-047: bawaan adalah moderasi aktif
    CONSTRAINT ck_guestbook__moderation_status
        CHECK (moderation_status IN ('pending','approved','rejected','auto_held')),
    CONSTRAINT ck_guestbook__body_length
        CHECK (char_length(body) BETWEEN 1 AND 2000),
    CONSTRAINT ck_guestbook__moderated_has_actor
        CHECK (moderation_status IN ('pending','auto_held') OR moderated_by IS NOT NULL)
);

CREATE INDEX ix_guestbook__event_approved
    ON rsvp.guestbook_message (event_id, created_at DESC)
    WHERE moderation_status = 'approved' AND deleted_at IS NULL;

-- Antrean moderasi penyelenggara
CREATE INDEX ix_guestbook__pending_queue
    ON rsvp.guestbook_message (event_id, created_at)
    WHERE moderation_status IN ('pending','auto_held');
```

Status `auto_held` memisahkan konten yang tertahan oleh penyaring kata otomatis dari yang belum ditinjau sama sekali. Ini mengimplementasikan BR-048: penyaringan otomatis **menahan untuk ditinjau**, tidak menghapus.

---

# 10. Seating

```sql
CREATE TABLE seating.seating_layout (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    session_id    uuid,
    name          text NOT NULL,
    canvas_config jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_seating_layout__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_seating_layout__session
        FOREIGN KEY (session_id) REFERENCES event_core.event_session(id) ON DELETE CASCADE
);

CREATE TABLE seating.seating_table (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL,
    layout_id      uuid NOT NULL,
    event_id       uuid NOT NULL,
    label          text NOT NULL,
    capacity       smallint NOT NULL,
    occupied_count smallint NOT NULL DEFAULT 0,
    position_x     numeric(8,2),
    position_y     numeric(8,2),

    CONSTRAINT fk_seating_table__layout
        FOREIGN KEY (layout_id) REFERENCES seating.seating_layout(id) ON DELETE CASCADE,
    CONSTRAINT uq_seating_table__layout_label
        UNIQUE (layout_id, label),
    CONSTRAINT ck_seating_table__capacity_positive
        CHECK (capacity > 0),
    -- BR-076: tidak boleh melebihi kapasitas meja
    CONSTRAINT ck_seating_table__within_capacity
        CHECK (occupied_count >= 0 AND occupied_count <= capacity)
);

CREATE TABLE seating.seat_assignment (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    layout_id        uuid NOT NULL,
    seating_table_id uuid NOT NULL,
    guest_id         uuid NOT NULL,
    seat_number      smallint,
    assigned_at      timestamptz NOT NULL DEFAULT now(),
    assigned_by      uuid,

    CONSTRAINT fk_seat_assignment__table
        FOREIGN KEY (seating_table_id) REFERENCES seating.seating_table(id) ON DELETE CASCADE,
    CONSTRAINT fk_seat_assignment__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE CASCADE,
    -- BR-075: satu tamu hanya di satu meja, per layout (per sesi)
    CONSTRAINT uq_seat_assignment__layout_guest
        UNIQUE (layout_id, guest_id),
    CONSTRAINT uq_seat_assignment__table_seat
        UNIQUE (seating_table_id, seat_number)
);

CREATE INDEX ix_seat_assignment__event_guest
    ON seating.seat_assignment (event_id, guest_id);
```

`occupied_count` adalah denormalisasi yang disengaja: `CHECK (occupied_count <= capacity)` menjadikan BR-076 sebagai invarian penyimpanan, bukan sekadar validasi aplikasi. Konsistensinya dijaga trigger yang menaikkan dan menurunkan penghitung bersamaan dengan penyisipan dan penghapusan penempatan (§23.2). Alternatifnya — menghitung `COUNT(*)` setiap kali — tidak dapat dijadikan `CHECK` dan membuka celah kondisi balapan saat dua penempatan bersamaan.

---

# 11. Check-in

Bagian ini adalah tempat DB-1 diselesaikan, dan desainnya menyimpang dari kebiasaan umum secara sengaja.

## 11.1 Prinsip Skema Check-in

| Prinsip | Implementasi | Alasan |
|---|---|---|
| Server tidak pernah menolak catatan luring | Tidak ada `FOREIGN KEY` wajib ke `guest`; catatan tamu tak terdaftar tetap tersimpan | BR-054; menolak berarti kehilangan bukti kehadiran nyata |
| Idempotensi tanpa koordinasi | `client_record_id` dibuat perangkat, unik per event | BR-051; perangkat luring tidak dapat meminta ID ke server |
| Duplikasi disimpan, bukan dibuang | Kolom `conflict_group_id`, bukan penolakan `UNIQUE` | BR-055; sistem tidak tahu apakah dua catatan berarti satu tamu dipindai dua kali |
| Dua waktu, bukan satu | `device_recorded_at` dan `server_received_at` | Jam perangkat dapat menyimpang; keduanya diperlukan untuk rekonstruksi |
| Kehadiran dihitung dari catatan unik | Agregasi mengabaikan catatan berkonflik yang belum diselesaikan | BR-055; duplikasi tidak boleh menggelembungkan angka |

```sql
CREATE TABLE checkin.checkin_device (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    device_label     text NOT NULL,
    gate_label       text,
    registered_by    uuid NOT NULL,
    token_hash       bytea NOT NULL,
    expires_at       timestamptz NOT NULL,
    revoked_at       timestamptz,
    last_sync_at     timestamptz,
    pending_record_count integer NOT NULL DEFAULT 0,
    snapshot_version bigint,
    created_at       timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_checkin_device__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_checkin_device__token
        UNIQUE (token_hash),
    CONSTRAINT ck_checkin_device__pending_non_negative
        CHECK (pending_record_count >= 0)
);

-- Pemantauan: perangkat yang belum sinkron selama event aktif (§17.3 SAD)
CREATE INDEX ix_checkin_device__stale_sync
    ON checkin.checkin_device (event_id, last_sync_at)
    WHERE revoked_at IS NULL;
```

```sql
CREATE TABLE checkin.checkin_record (
    id                 uuid PRIMARY KEY,
    workspace_id       uuid NOT NULL,
    event_id           uuid NOT NULL,
    session_id         uuid,

    -- Idempotensi lintas perangkat luring
    client_record_id   uuid NOT NULL,
    device_id          uuid NOT NULL,

    -- Tamu boleh NULL: walk-in belum terdaftar (BR-054)
    guest_id           uuid,
    ticket_id          uuid,
    walk_in_name       text,

    entry_method       text NOT NULL,
    party_actual       smallint NOT NULL DEFAULT 1,

    device_recorded_at timestamptz NOT NULL,
    server_received_at timestamptz NOT NULL DEFAULT now(),

    conflict_group_id  uuid,
    conflict_status    text NOT NULL DEFAULT 'none',
    resolved_by        uuid,
    resolved_at        timestamptz,

    revoked_at         timestamptz,
    revoked_by         uuid,
    revocation_reason  text,

    CONSTRAINT fk_checkin_record__device
        FOREIGN KEY (device_id) REFERENCES checkin.checkin_device(id) ON DELETE RESTRICT,
    CONSTRAINT fk_checkin_record__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE SET NULL,

    -- Idempotensi: unggahan ulang batch yang sama tidak menggandakan catatan
    CONSTRAINT uq_checkin_record__event_client_id
        UNIQUE (event_id, client_record_id),

    CONSTRAINT ck_checkin_record__entry_method
        CHECK (entry_method IN ('qr_scan','manual_search','walk_in','kiosk','ticket_scan')),
    CONSTRAINT ck_checkin_record__conflict_status
        CHECK (conflict_status IN ('none','flagged','resolved_kept','resolved_discarded')),
    -- Identitas wajib ada dalam salah satu bentuk
    CONSTRAINT ck_checkin_record__identity_present
        CHECK (guest_id IS NOT NULL OR ticket_id IS NOT NULL OR walk_in_name IS NOT NULL),
    CONSTRAINT ck_checkin_record__party_positive
        CHECK (party_actual >= 1),
    -- BR-057: pembatalan wajib disertai alasan dan pelaku
    CONSTRAINT ck_checkin_record__revocation_complete
        CHECK (revoked_at IS NULL OR (revoked_by IS NOT NULL AND revocation_reason IS NOT NULL)),
    CONSTRAINT ck_checkin_record__resolution_complete
        CHECK (conflict_status NOT IN ('resolved_kept','resolved_discarded')
               OR (resolved_by IS NOT NULL AND resolved_at IS NOT NULL))
);

-- Statistik kehadiran langsung (FR-08-011)
CREATE INDEX ix_checkin_record__event_time
    ON checkin.checkin_record (event_id, server_received_at DESC);

-- Deteksi pemindaian ganda (BR-052) — pencarian jalur panas
CREATE INDEX ix_checkin_record__event_guest_active
    ON checkin.checkin_record (event_id, guest_id)
    WHERE guest_id IS NOT NULL AND revoked_at IS NULL;

-- Antrean penyelesaian konflik oleh penyelenggara
CREATE INDEX ix_checkin_record__unresolved_conflict
    ON checkin.checkin_record (event_id, conflict_group_id)
    WHERE conflict_status = 'flagged';

CREATE INDEX ix_checkin_record__device_batch
    ON checkin.checkin_record (device_id, server_received_at DESC);
```

## 11.2 Mengapa Tidak Ada `UNIQUE (event_id, guest_id)`

Ini adalah keputusan yang paling mungkin dipertanyakan dalam seluruh skema, dan karenanya layak dijelaskan secara eksplisit.

Naluri normal adalah menambahkan `UNIQUE (event_id, guest_id)` agar satu tamu tidak dapat tercatat hadir dua kali. Constraint itu **akan merusak sistem**. Skenarionya konkret: dua perangkat luring, keduanya memindai tamu yang sama karena tamu itu sempat keluar lalu masuk kembali melalui gerbang berbeda. Kedua catatan sah dan dibuat dengan itikad baik. Ketika keduanya diunggah, `UNIQUE` akan menolak salah satunya — dan catatan yang ditolak hilang selamanya, termasuk informasi bahwa telah terjadi anomali yang perlu ditinjau.

Yang dilakukan skema ini sebagai gantinya: **simpan keduanya, tandai keduanya sebagai satu grup konflik, dan hitung kehadiran hanya satu kali.** Penyelenggara kemudian melihat konflik itu dan memutuskan — karena hanya dia yang tahu apakah itu satu tamu yang masuk dua kali atau dua tamu bersaudara dengan nama serupa.

Prinsip umumnya, yang berlaku di seluruh desain sinkronisasi luring: **kehilangan data lebih buruk daripada duplikasi data.** Duplikasi dapat direkonsiliasi kemudian; kehadiran yang hilang tidak dapat direkonstruksi.

```sql
CREATE TABLE checkin.attendance_summary (
    event_id              uuid PRIMARY KEY,
    workspace_id          uuid NOT NULL,
    invited_count         integer NOT NULL DEFAULT 0,
    confirmed_count       integer NOT NULL DEFAULT 0,
    attended_unique_count integer NOT NULL DEFAULT 0,
    attended_party_total  integer NOT NULL DEFAULT 0,
    walk_in_count         integer NOT NULL DEFAULT 0,
    unresolved_conflicts  integer NOT NULL DEFAULT 0,
    refreshed_at          timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_attendance_summary__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT ck_attendance_summary__non_negative
        CHECK (invited_count >= 0 AND confirmed_count >= 0
               AND attended_unique_count >= 0 AND unresolved_conflicts >= 0)
);
```

Tabel ringkasan ini adalah read model yang diperbarui oleh konsumen domain event `guest.checked_in.v1`. Ia ada karena menghitung `COUNT(DISTINCT ...)` dengan pengecualian konflik pada setiap pemuatan dasbor akan menjadi kueri termahal dalam sistem, tepat pada saat sistem paling sibuk — selama acara berlangsung.

---

# 12. Financial Core

Skema `finance` menampung seluruh pergerakan uang. DDR-06 menetapkan buku transaksi bersifat hanya-tambah, dan seluruh modul finansial lain (tiket, hadiah, iuran, langganan) menulis melalui skema ini — bukan membuat buku transaksinya sendiri.

## 12.1 Payment Intent

```sql
CREATE TABLE finance.payment_intent (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid,

    purpose           text NOT NULL,
    gross_amount      numeric(20,4) NOT NULL,
    fee_amount        numeric(20,4) NOT NULL DEFAULT 0,
    net_amount        numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',

    status            text NOT NULL DEFAULT 'pending',

    -- Kunci idempotensi dari klien (A3 dokumen arsitektur)
    idempotency_key   text NOT NULL,
    provider_key      text,
    provider_reference text,
    provider_payload  jsonb,

    payer_user_id     uuid,
    payer_display     text,
    is_anonymous      boolean NOT NULL DEFAULT false,

    expires_at        timestamptz,
    succeeded_at      timestamptz,
    failed_at         timestamptz,
    failure_code      text,

    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_payment_intent__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE RESTRICT,
    CONSTRAINT fk_payment_intent__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE SET NULL,

    CONSTRAINT ck_payment_intent__purpose
        CHECK (purpose IN ('ticket','gift','contribution','subscription',
                           'template_purchase','vendor_commission')),
    CONSTRAINT ck_payment_intent__status
        CHECK (status IN ('pending','processing','succeeded','failed','cancelled','expired')),
    CONSTRAINT ck_payment_intent__amounts_non_negative
        CHECK (gross_amount >= 0 AND fee_amount >= 0 AND net_amount >= 0),
    -- BR-066: rincian biaya wajib konsisten dan transparan
    CONSTRAINT ck_payment_intent__amount_balance
        CHECK (net_amount = gross_amount - fee_amount),
    CONSTRAINT ck_payment_intent__succeeded_has_timestamp
        CHECK (status <> 'succeeded' OR succeeded_at IS NOT NULL),
    -- BR-067: kegagalan wajib punya kode agar pesan ke pengguna spesifik
    CONSTRAINT ck_payment_intent__failed_has_reason
        CHECK (status <> 'failed' OR failure_code IS NOT NULL),

    -- AD-2: permintaan berulang dengan kunci sama tidak boleh membuat transaksi baru
    CONSTRAINT uq_payment_intent__idempotency
        UNIQUE (workspace_id, idempotency_key)
);

CREATE UNIQUE INDEX uxp_payment_intent__provider_reference
    ON finance.payment_intent (provider_key, provider_reference)
    WHERE provider_reference IS NOT NULL;

-- Pekerjaan pemeriksa transaksi menggantung (§12.4 SAD)
CREATE INDEX ix_payment_intent__stale_pending
    ON finance.payment_intent (created_at)
    WHERE status IN ('pending','processing');

CREATE INDEX ix_payment_intent__event_succeeded
    ON finance.payment_intent (event_id, succeeded_at DESC)
    WHERE status = 'succeeded';
```

`uq_payment_intent__idempotency` adalah satu constraint yang menutup seluruh kelas kesalahan penggandaan pembayaran. Ketika penyedia mengirim notifikasi status dua kali, atau pengguna menekan tombol bayar berulang karena jaringan lambat, database menolak pembuatan transaksi kedua — tanpa bergantung pada logika aplikasi yang benar.

## 12.2 Buku Transaksi Hanya-Tambah

```sql
CREATE TABLE finance.ledger_entry (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    payment_intent_id uuid,

    entry_type        text NOT NULL,
    amount            numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',

    -- Referensi ke catatan yang dikoreksi; wajib untuk 'adjustment'
    reverses_entry_id uuid,

    description       text NOT NULL,
    recorded_at       timestamptz NOT NULL DEFAULT now(),
    recorded_by       uuid,

    CONSTRAINT fk_ledger_entry__intent
        FOREIGN KEY (payment_intent_id) REFERENCES finance.payment_intent(id) ON DELETE RESTRICT,
    CONSTRAINT fk_ledger_entry__reverses
        FOREIGN KEY (reverses_entry_id) REFERENCES finance.ledger_entry(id) ON DELETE RESTRICT,

    CONSTRAINT ck_ledger_entry__type
        CHECK (entry_type IN ('charge','platform_fee','provider_fee','refund',
                              'payout','adjustment','chargeback')),
    CONSTRAINT ck_ledger_entry__amount_non_zero
        CHECK (amount <> 0),
    -- DDR-06: koreksi WAJIB menunjuk catatan yang dikoreksi
    CONSTRAINT ck_ledger_entry__adjustment_has_reference
        CHECK (entry_type <> 'adjustment' OR reverses_entry_id IS NOT NULL),
    -- Satu catatan hanya boleh dikoreksi satu kali
    CONSTRAINT uq_ledger_entry__single_reversal
        UNIQUE (reverses_entry_id)
);

CREATE INDEX ix_ledger_entry__workspace_time
    ON finance.ledger_entry (workspace_id, recorded_at DESC);

CREATE INDEX ix_ledger_entry__intent
    ON finance.ledger_entry (payment_intent_id);
```

Sifat hanya-tambah ditegakkan pada dua tingkat — hak akses dan pemicu — karena satu tingkat saja tidak cukup:

```sql
-- Tingkat 1: cabut hak ubah dari peran aplikasi
REVOKE UPDATE, DELETE ON finance.ledger_entry FROM invitium_app;
GRANT  INSERT, SELECT ON finance.ledger_entry TO   invitium_app;

-- Tingkat 2: pemicu menolak perubahan bahkan dari peran istimewa
CREATE OR REPLACE FUNCTION finance.reject_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'ledger_entry bersifat hanya-tambah (DDR-06). Gunakan entry_type=adjustment.';
END;
$$;

CREATE TRIGGER trg_ledger_entry__no_update
    BEFORE UPDATE OR DELETE ON finance.ledger_entry
    FOR EACH ROW EXECUTE FUNCTION finance.reject_ledger_mutation();
```

Mengapa dua tingkat. Pencabutan hak akses melindungi dari kesalahan aplikasi, tetapi tidak melindungi dari seorang engineer yang terhubung sebagai superuser pada malam insiden dan bermaksud "memperbaiki satu baris". Pemicu menutup jalur itu. Pengalaman menunjukkan bahwa kerusakan data keuangan paling sering lahir dari perbaikan manual yang terburu-buru, bukan dari cacat kode.

## 12.3 Refund & Payout

```sql
CREATE TABLE finance.refund (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    payment_intent_id uuid NOT NULL,
    amount            numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',
    reason            text NOT NULL,
    trigger_source    text NOT NULL,
    status            text NOT NULL DEFAULT 'pending',
    requested_by      uuid,
    provider_reference text,
    completed_at      timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_refund__intent
        FOREIGN KEY (payment_intent_id) REFERENCES finance.payment_intent(id) ON DELETE RESTRICT,
    CONSTRAINT ck_refund__amount_positive
        CHECK (amount > 0),
    CONSTRAINT ck_refund__status
        CHECK (status IN ('pending','processing','completed','failed')),
    -- BR-102: pembatalan event memicu refund otomatis
    CONSTRAINT ck_refund__trigger_source
        CHECK (trigger_source IN ('manual','event_cancelled','quota_conflict','dispute')),
    -- BR-101: refund manual wajib punya pelaku berwenang
    CONSTRAINT ck_refund__manual_has_actor
        CHECK (trigger_source <> 'manual' OR requested_by IS NOT NULL)
);

CREATE INDEX ix_refund__intent ON finance.refund (payment_intent_id);
CREATE INDEX ix_refund__pending ON finance.refund (created_at) WHERE status <> 'completed';
```

```sql
CREATE TABLE finance.payout_account (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    account_holder    text NOT NULL,
    bank_code         text NOT NULL,
    account_number_encrypted bytea NOT NULL,
    account_number_last4     char(4) NOT NULL,
    verification_status text NOT NULL DEFAULT 'pending',
    verified_at       timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),
    deleted_at        timestamptz,

    CONSTRAINT fk_payout_account__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    -- BR-061: rekening wajib terverifikasi sebelum fitur hadiah aktif
    CONSTRAINT ck_payout_account__verification_status
        CHECK (verification_status IN ('pending','verified','rejected')),
    CONSTRAINT ck_payout_account__verified_has_timestamp
        CHECK (verification_status <> 'verified' OR verified_at IS NOT NULL)
);

CREATE TABLE finance.payout (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    payout_account_id uuid NOT NULL,
    amount            numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',
    period_start      date NOT NULL,
    period_end        date NOT NULL,
    status            text NOT NULL DEFAULT 'scheduled',
    scheduled_for     date NOT NULL,
    completed_at      timestamptz,
    provider_reference text,
    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_payout__account
        FOREIGN KEY (payout_account_id) REFERENCES finance.payout_account(id) ON DELETE RESTRICT,
    CONSTRAINT ck_payout__amount_positive
        CHECK (amount > 0),
    CONSTRAINT ck_payout__period_order
        CHECK (period_end >= period_start),
    CONSTRAINT ck_payout__status
        CHECK (status IN ('scheduled','processing','completed','failed','on_hold'))
);
```

## 12.4 Rekonsiliasi

BR-172 mewajibkan rekonsiliasi harian dengan selisih diselesaikan dalam 3 hari kerja. Tabel berikut menjadikannya kewajiban yang terlacak, bukan sekadar prosedur.

```sql
CREATE TABLE finance.reconciliation_run (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    business_date      date NOT NULL,
    provider_key       text NOT NULL,
    ledger_total       numeric(20,4) NOT NULL,
    provider_total     numeric(20,4) NOT NULL,
    variance_amount    numeric(20,4) NOT NULL,
    unmatched_count    integer NOT NULL DEFAULT 0,
    status             text NOT NULL DEFAULT 'open',
    resolved_at        timestamptz,
    resolution_note    text,
    created_at         timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT uq_reconciliation_run__date_provider
        UNIQUE (business_date, provider_key),
    CONSTRAINT ck_reconciliation_run__status
        CHECK (status IN ('open','investigating','resolved','escalated')),
    CONSTRAINT ck_reconciliation_run__variance_consistent
        CHECK (variance_amount = ledger_total - provider_total),
    CONSTRAINT ck_reconciliation_run__resolved_has_note
        CHECK (status <> 'resolved' OR (resolved_at IS NOT NULL AND resolution_note IS NOT NULL))
);

CREATE INDEX ix_reconciliation_run__open
    ON finance.reconciliation_run (business_date DESC)
    WHERE status <> 'resolved';
```

---

# 13. Ticketing

## 13.1 Kuota — Invarian Paling Penting dalam Skema

BR-104 menyatakan sistem wajib menjamin tidak terjadi kelebihan penjualan dalam kondisi permintaan bersamaan. Dokumen arsitektur mengklaim invarian ini ditegakkan di lapisan penyimpanan. Berikut wujud konkretnya.

```sql
CREATE TABLE ticketing.ticket_type (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    event_id        uuid NOT NULL,

    name            text NOT NULL,
    description     text,
    price           numeric(20,4) NOT NULL,
    currency        char(3) NOT NULL DEFAULT 'IDR',
    pricing_mode    text NOT NULL DEFAULT 'fixed',

    quota_total     integer NOT NULL,
    quota_reserved  integer NOT NULL DEFAULT 0,
    quota_sold      integer NOT NULL DEFAULT 0,

    sales_start_at  timestamptz,
    sales_end_at    timestamptz,
    max_per_order   smallint NOT NULL DEFAULT 10,

    is_active       boolean NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_ticket_type__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_ticket_type__event_name
        UNIQUE (event_id, name),

    -- FR-14-002: gratis, berbayar, atau donasi sukarela
    CONSTRAINT ck_ticket_type__pricing_mode
        CHECK (pricing_mode IN ('free','fixed','donation')),
    CONSTRAINT ck_ticket_type__free_has_zero_price
        CHECK (pricing_mode <> 'free' OR price = 0),
    CONSTRAINT ck_ticket_type__price_non_negative
        CHECK (price >= 0),
    CONSTRAINT ck_ticket_type__quota_non_negative
        CHECK (quota_total >= 0 AND quota_reserved >= 0 AND quota_sold >= 0),

    -- ★ BR-104 — invarian inti. Database MENOLAK kelebihan penjualan,
    --   terlepas dari benar atau salahnya logika aplikasi.
    CONSTRAINT ck_ticket_type__quota_not_exceeded
        CHECK (quota_reserved + quota_sold <= quota_total),

    -- BR-096: periode penjualan harus masuk akal
    CONSTRAINT ck_ticket_type__sales_window_order
        CHECK (sales_end_at IS NULL OR sales_start_at IS NULL OR sales_end_at > sales_start_at),
    CONSTRAINT ck_ticket_type__max_per_order_positive
        CHECK (max_per_order BETWEEN 1 AND 100)
);

CREATE INDEX ix_ticket_type__event_active
    ON ticketing.ticket_type (event_id)
    WHERE is_active = true;
```

**Cara kerja pengamanan kondisi balapan.** Alur pembelian mengunci baris `ticket_type` sebelum mengubah penghitung:

```sql
-- Dijalankan di dalam satu transaksi oleh use case PurchaseTicket
BEGIN;

SELECT quota_total, quota_reserved, quota_sold
  FROM ticketing.ticket_type
 WHERE id = $1
   FOR UPDATE;            -- serialisasi pembeli bersamaan pada jenis tiket yang sama

UPDATE ticketing.ticket_type
   SET quota_reserved = quota_reserved + $2
 WHERE id = $1;           -- CHECK menolak bila melampaui quota_total

COMMIT;
```

Dua lapis pertahanan bekerja bersamaan, dan masing-masing menutup celah yang berbeda. `FOR UPDATE` mencegah dua transaksi membaca sisa kuota yang sama lalu keduanya merasa berhak. `CHECK` menangkap kasus di mana seorang engineer di masa depan menulis jalur penulisan baru dan lupa mengunci baris — dan jalur baru semacam itu pasti akan ditulis, karena kode selalu bertambah. Constraint bertahan lebih lama daripada ingatan siapa pun tentang alasan penguncian itu ada.

## 13.2 Pesanan & Tiket

```sql
CREATE TABLE ticketing.ticket_order (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    payment_intent_id uuid,

    order_number      text NOT NULL,
    status            text NOT NULL DEFAULT 'held',

    buyer_name        text NOT NULL,
    buyer_email_encrypted bytea,
    buyer_email_hash  bytea,
    buyer_phone_encrypted bytea,

    subtotal_amount   numeric(20,4) NOT NULL,
    fee_amount        numeric(20,4) NOT NULL DEFAULT 0,
    discount_amount   numeric(20,4) NOT NULL DEFAULT 0,
    total_amount      numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',

    discount_code     text,
    hold_expires_at   timestamptz,
    paid_at           timestamptz,
    cancelled_at      timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_ticket_order__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE RESTRICT,
    CONSTRAINT fk_ticket_order__intent
        FOREIGN KEY (payment_intent_id) REFERENCES finance.payment_intent(id) ON DELETE SET NULL,
    CONSTRAINT uq_ticket_order__number
        UNIQUE (order_number),
    CONSTRAINT ck_ticket_order__status
        CHECK (status IN ('held','pending_payment','paid','cancelled','expired','refunded')),
    CONSTRAINT ck_ticket_order__amount_balance
        CHECK (total_amount = subtotal_amount + fee_amount - discount_amount),
    CONSTRAINT ck_ticket_order__amounts_non_negative
        CHECK (subtotal_amount >= 0 AND fee_amount >= 0
               AND discount_amount >= 0 AND total_amount >= 0),
    -- BR-097: penahanan wajib punya batas waktu
    CONSTRAINT ck_ticket_order__held_has_expiry
        CHECK (status NOT IN ('held','pending_payment') OR hold_expires_at IS NOT NULL),
    CONSTRAINT ck_ticket_order__paid_has_timestamp
        CHECK (status <> 'paid' OR paid_at IS NOT NULL)
);

-- BR-097: pekerjaan pelepas penahanan kedaluwarsa, berjalan tiap menit
CREATE INDEX ix_ticket_order__expiring_hold
    ON ticketing.ticket_order (hold_expires_at)
    WHERE status IN ('held','pending_payment');

CREATE INDEX ix_ticket_order__event_paid
    ON ticketing.ticket_order (event_id, paid_at DESC)
    WHERE status = 'paid';
```

```sql
CREATE TABLE ticketing.ticket_order_item (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    order_id        uuid NOT NULL,
    ticket_type_id  uuid NOT NULL,
    quantity        smallint NOT NULL,
    unit_price      numeric(20,4) NOT NULL,
    line_total      numeric(20,4) NOT NULL,

    CONSTRAINT fk_order_item__order
        FOREIGN KEY (order_id) REFERENCES ticketing.ticket_order(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item__ticket_type
        FOREIGN KEY (ticket_type_id) REFERENCES ticketing.ticket_type(id) ON DELETE RESTRICT,
    CONSTRAINT uq_order_item__order_type
        UNIQUE (order_id, ticket_type_id),
    CONSTRAINT ck_order_item__quantity_positive
        CHECK (quantity > 0),
    CONSTRAINT ck_order_item__line_total_consistent
        CHECK (line_total = unit_price * quantity)
);
```

```sql
CREATE TABLE ticketing.ticket (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    order_item_id     uuid NOT NULL,

    ticket_number     text NOT NULL,
    code_hash         bytea NOT NULL,

    -- BR-099: satu tiket = satu peserta, data per tiket
    attendee_name     text NOT NULL,
    attendee_email_encrypted bytea,
    attendee_phone_encrypted bytea,
    attendee_data     jsonb NOT NULL DEFAULT '{}'::jsonb,

    status            text NOT NULL DEFAULT 'issued',
    issued_at         timestamptz NOT NULL DEFAULT now(),
    used_at           timestamptz,
    revoked_at        timestamptz,
    transferred_from_id uuid,

    CONSTRAINT fk_ticket__order_item
        FOREIGN KEY (order_item_id) REFERENCES ticketing.ticket_order_item(id) ON DELETE RESTRICT,
    CONSTRAINT fk_ticket__transferred_from
        FOREIGN KEY (transferred_from_id) REFERENCES ticketing.ticket(id) ON DELETE SET NULL,
    -- BR-098: kode tiket unik secara global
    CONSTRAINT uq_ticket__code_hash
        UNIQUE (code_hash),
    CONSTRAINT uq_ticket__number
        UNIQUE (ticket_number),
    CONSTRAINT ck_ticket__status
        CHECK (status IN ('issued','used','revoked','transferred')),
    -- BR-098 + BR-052: tiket terpakai wajib punya waktu penggunaan
    CONSTRAINT ck_ticket__used_has_timestamp
        CHECK (status <> 'used' OR used_at IS NOT NULL)
);

-- Jalur panas: validasi tiket saat check-in
CREATE INDEX ix_ticket__event_status
    ON ticketing.ticket (event_id, status);
```

`uq_ticket__code_hash` menegakkan BR-098 pada tingkat yang tidak dapat dielakkan. Perhatikan bahwa pencegahan penggunaan ganda (BR-052) **tidak** dilakukan lewat constraint pada tabel ini, melainkan lewat pemeriksaan status saat check-in — karena perangkat luring tidak dapat berkonsultasi dengan database. Ini adalah contoh di mana invarian harus ditegakkan di lapisan berbeda karena kendala fisik, dan mengakuinya secara eksplisit lebih baik daripada berpura-pura database dapat menjaganya.

```sql
CREATE TABLE ticketing.discount_code (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    event_id        uuid NOT NULL,
    code            text NOT NULL,
    discount_type   text NOT NULL,
    discount_value  numeric(20,4) NOT NULL,
    max_redemptions integer,
    redemption_count integer NOT NULL DEFAULT 0,
    valid_from      timestamptz,
    valid_until     timestamptz,
    is_active       boolean NOT NULL DEFAULT true,

    CONSTRAINT fk_discount_code__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_discount_code__event_code
        UNIQUE (event_id, code),
    CONSTRAINT ck_discount_code__type
        CHECK (discount_type IN ('percentage','fixed_amount')),
    CONSTRAINT ck_discount_code__percentage_range
        CHECK (discount_type <> 'percentage' OR discount_value BETWEEN 0 AND 100),
    -- BR-092: kuota penggunaan tidak boleh terlampaui
    CONSTRAINT ck_discount_code__redemption_within_limit
        CHECK (max_redemptions IS NULL OR redemption_count <= max_redemptions)
);
```

---

# 14. Gift, Fundraising & Billing

## 14.1 Angpao Digital

```sql
CREATE TABLE finance.gift_contribution (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    payment_intent_id uuid NOT NULL,
    guest_id          uuid,

    -- BR-062: anonim menyembunyikan identitas dari penyelenggara,
    --         tetapi identitas TETAP tersimpan untuk kepatuhan
    is_anonymous      boolean NOT NULL DEFAULT false,
    giver_display_name text,
    message           text,

    amount            numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',
    thanked_at        timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_gift__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE RESTRICT,
    CONSTRAINT fk_gift__intent
        FOREIGN KEY (payment_intent_id) REFERENCES finance.payment_intent(id) ON DELETE RESTRICT,
    CONSTRAINT fk_gift__guest
        FOREIGN KEY (guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE SET NULL,
    CONSTRAINT uq_gift__intent
        UNIQUE (payment_intent_id),
    -- BR-068: batas nominal per transaksi
    CONSTRAINT ck_gift__amount_range
        CHECK (amount > 0 AND amount <= 500000000),
    CONSTRAINT ck_gift__message_length
        CHECK (message IS NULL OR char_length(message) <= 1000)
);

CREATE INDEX ix_gift__event_created
    ON finance.gift_contribution (event_id, created_at DESC);
```

**Catatan tentang BR-064.** Aturan bahwa nominal pemberian tidak boleh terlihat oleh tamu lain **tidak** ditegakkan oleh skema — tidak ada constraint yang dapat menyatakannya. Ia ditegakkan oleh kebijakan RLS dan oleh tidak adanya jalur API mana pun yang mengekspos tabel ini pada Guest API. Ini disebutkan di sini secara eksplisit agar tidak ada yang berasumsi keliru bahwa database menjaganya.

## 14.2 Kampanye Iuran

```sql
CREATE TABLE finance.contribution_campaign (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    event_id        uuid,
    title           text NOT NULL,
    purpose         text NOT NULL,
    target_amount   numeric(20,4),
    collected_amount numeric(20,4) NOT NULL DEFAULT 0,
    spent_amount    numeric(20,4) NOT NULL DEFAULT 0,
    currency        char(3) NOT NULL DEFAULT 'IDR',
    treasurer_user_id uuid NOT NULL,
    is_public_progress boolean NOT NULL DEFAULT true,
    status          text NOT NULL DEFAULT 'open',
    closed_at       timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_campaign__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE SET NULL,
    CONSTRAINT fk_campaign__treasurer
        FOREIGN KEY (treasurer_user_id) REFERENCES tenancy.user_account(id) ON DELETE RESTRICT,
    CONSTRAINT ck_campaign__status
        CHECK (status IN ('open','closed','cancelled')),
    CONSTRAINT ck_campaign__amounts_non_negative
        CHECK (collected_amount >= 0 AND spent_amount >= 0
               AND (target_amount IS NULL OR target_amount > 0)),
    -- BR-127: pengeluaran tidak boleh melampaui dana terkumpul
    CONSTRAINT ck_campaign__spending_within_collection
        CHECK (spent_amount <= collected_amount),
    CONSTRAINT ck_campaign__closed_has_timestamp
        CHECK (status <> 'closed' OR closed_at IS NOT NULL)
);

CREATE TABLE finance.campaign_expense (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    campaign_id   uuid NOT NULL,
    description   text NOT NULL,
    amount        numeric(20,4) NOT NULL,
    receipt_media_id uuid,
    recorded_by   uuid NOT NULL,
    recorded_at   timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_expense__campaign
        FOREIGN KEY (campaign_id) REFERENCES finance.contribution_campaign(id) ON DELETE RESTRICT,
    CONSTRAINT ck_expense__amount_positive
        CHECK (amount > 0)
);
```

BR-127 menyatakan laporan kampanye tidak dapat disunting setelah kampanye ditutup. Ini ditegakkan oleh pemicu yang menolak penyisipan pengeluaran baru pada kampanye berstatus `closed` (§23.2) — bukan oleh `CHECK`, karena constraint pada satu baris tidak dapat melihat status baris induknya.

## 14.3 Paket & Langganan

```sql
CREATE TABLE billing.plan (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code           text NOT NULL,
    name           text NOT NULL,
    audience       text NOT NULL,
    billing_period text NOT NULL,
    price          numeric(20,4) NOT NULL,
    currency       char(3) NOT NULL DEFAULT 'IDR',
    -- DDR-11 & FR-25-006: batas tier sebagai konfigurasi, bukan kode
    entitlements   jsonb NOT NULL DEFAULT '{}'::jsonb,
    is_active      boolean NOT NULL DEFAULT true,
    effective_from timestamptz NOT NULL DEFAULT now(),
    effective_to   timestamptz,

    CONSTRAINT uq_plan__code_effective
        UNIQUE (code, effective_from),
    CONSTRAINT ck_plan__audience
        CHECK (audience IN ('individual','organization')),
    CONSTRAINT ck_plan__billing_period
        CHECK (billing_period IN ('per_event','monthly','annual','perpetual_free')),
    CONSTRAINT ck_plan__price_non_negative
        CHECK (price >= 0)
);
```

Paket bersifat berversi melalui `effective_from`. Ini penting: ketika harga berubah, pelanggan lama tetap terikat pada syarat paket yang mereka beli. Menimpa baris paket akan mengubah syarat kontrak yang sudah berjalan secara retroaktif — masalah hukum sekaligus masalah kepercayaan.

```sql
CREATE TABLE billing.subscription (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    plan_id           uuid NOT NULL,
    -- BR-086: pembelian per-event terikat pada satu event tertentu
    event_id          uuid,
    status            text NOT NULL DEFAULT 'active',
    current_period_start timestamptz NOT NULL,
    current_period_end   timestamptz,
    grace_period_end  timestamptz,
    cancelled_at      timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_subscription__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    CONSTRAINT fk_subscription__plan
        FOREIGN KEY (plan_id) REFERENCES billing.plan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_subscription__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT ck_subscription__status
        CHECK (status IN ('active','past_due','cancelled','expired')),
    CONSTRAINT ck_subscription__period_order
        CHECK (current_period_end IS NULL OR current_period_end > current_period_start)
);

-- Satu workspace hanya boleh punya satu langganan berbasis waktu yang aktif
CREATE UNIQUE INDEX uxp_subscription__workspace_active_recurring
    ON billing.subscription (workspace_id)
    WHERE status = 'active' AND event_id IS NULL;

-- BR-086: satu event hanya boleh punya satu pembelian tier aktif
CREATE UNIQUE INDEX uxp_subscription__event_active
    ON billing.subscription (event_id)
    WHERE status = 'active' AND event_id IS NOT NULL;
```

```sql
CREATE TABLE billing.usage_counter (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid,
    metric        text NOT NULL,
    period_start  date NOT NULL,
    used_amount   integer NOT NULL DEFAULT 0,
    limit_amount  integer,

    CONSTRAINT ck_usage_counter__metric
        CHECK (metric IN ('guest_count','active_event_count','message_credit',
                          'storage_mb','team_member_count','certificate_count')),
    CONSTRAINT ck_usage_counter__used_non_negative
        CHECK (used_amount >= 0),
    CONSTRAINT uq_usage_counter__scope
        UNIQUE (workspace_id, event_id, metric, period_start)
);

CREATE INDEX ix_usage_counter__near_limit
    ON billing.usage_counter (workspace_id, metric)
    WHERE limit_amount IS NOT NULL;
```

Tabel ini menegakkan BR-023: kuota diperiksa **saat penambahan data**, bukan secara retroaktif. Ketika pengguna menurunkan tier, `limit_amount` berubah tetapi `used_amount` tidak — data yang sudah ada tidak terhapus, dan penambahan baru ditolak hingga pemakaian kembali di bawah batas. Ini juga wujud BR-090: berakhirnya langganan tidak pernah menghapus data pelanggan.

```sql
CREATE TABLE billing.invoice (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    subscription_id   uuid,
    payment_intent_id uuid,
    invoice_number    text NOT NULL,
    issued_at         timestamptz NOT NULL DEFAULT now(),
    due_at            timestamptz,
    subtotal_amount   numeric(20,4) NOT NULL,
    tax_amount        numeric(20,4) NOT NULL DEFAULT 0,
    total_amount      numeric(20,4) NOT NULL,
    currency          char(3) NOT NULL DEFAULT 'IDR',
    status            text NOT NULL DEFAULT 'issued',
    -- BR-088: faktur organisasi memuat identitas perpajakan
    tax_identifier    text,
    billing_name      text NOT NULL,
    billing_address   text,
    document_media_id uuid,

    CONSTRAINT fk_invoice__subscription
        FOREIGN KEY (subscription_id) REFERENCES billing.subscription(id) ON DELETE SET NULL,
    CONSTRAINT uq_invoice__number
        UNIQUE (invoice_number),
    CONSTRAINT ck_invoice__status
        CHECK (status IN ('issued','paid','void','uncollectible')),
    CONSTRAINT ck_invoice__amount_balance
        CHECK (total_amount = subtotal_amount + tax_amount)
);
```

---

# 15. Media, Certificate & Collaboration

## 15.1 Media

```sql
CREATE TABLE media.media_asset (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid,
    uploaded_by_user_id uuid,
    uploaded_by_guest_id uuid,

    storage_key      text NOT NULL,
    mime_type        text NOT NULL,
    byte_size        bigint NOT NULL,
    width_px         integer,
    height_px        integer,
    checksum         bytea,

    scan_status      text NOT NULL DEFAULT 'pending',
    processing_status text NOT NULL DEFAULT 'pending',
    variants         jsonb NOT NULL DEFAULT '{}'::jsonb,

    created_at       timestamptz NOT NULL DEFAULT now(),
    deleted_at       timestamptz,
    purge_after      timestamptz,

    CONSTRAINT fk_media_asset__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT uq_media_asset__storage_key
        UNIQUE (storage_key),
    CONSTRAINT ck_media_asset__byte_size_positive
        CHECK (byte_size > 0),
    -- NFR-SE-012: seluruh unggahan wajib divalidasi dan dipindai
    CONSTRAINT ck_media_asset__scan_status
        CHECK (scan_status IN ('pending','clean','infected','failed')),
    CONSTRAINT ck_media_asset__processing_status
        CHECK (processing_status IN ('pending','processing','ready','failed')),
    -- Salah satu pengunggah wajib teridentifikasi
    CONSTRAINT ck_media_asset__uploader_present
        CHECK (uploaded_by_user_id IS NOT NULL OR uploaded_by_guest_id IS NOT NULL)
);

-- BR-071: pekerjaan retensi memindai kandidat penghapusan
CREATE INDEX ix_media_asset__purge_candidate
    ON media.media_asset (purge_after)
    WHERE deleted_at IS NULL AND purge_after IS NOT NULL;

CREATE INDEX ix_media_asset__event_ready
    ON media.media_asset (event_id, created_at DESC)
    WHERE processing_status = 'ready' AND deleted_at IS NULL;
```

```sql
CREATE TABLE media.gallery_item (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    media_asset_id   uuid NOT NULL,
    caption          text,
    -- BR-070: moderasi aktif secara bawaan
    moderation_status text NOT NULL DEFAULT 'pending',
    moderated_by     uuid,
    moderated_at     timestamptz,
    display_order    integer,
    created_at       timestamptz NOT NULL DEFAULT now(),
    deleted_at       timestamptz,

    CONSTRAINT fk_gallery_item__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_gallery_item__asset
        FOREIGN KEY (media_asset_id) REFERENCES media.media_asset(id) ON DELETE CASCADE,
    CONSTRAINT uq_gallery_item__event_asset
        UNIQUE (event_id, media_asset_id),
    CONSTRAINT ck_gallery_item__moderation_status
        CHECK (moderation_status IN ('pending','approved','rejected'))
);

CREATE INDEX ix_gallery_item__event_approved
    ON media.gallery_item (event_id, display_order, created_at DESC)
    WHERE moderation_status = 'approved' AND deleted_at IS NULL;
```

## 15.2 Sertifikat

```sql
CREATE TABLE certification.certificate_template (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL,
    event_id       uuid,
    name           text NOT NULL,
    layout_config  jsonb NOT NULL DEFAULT '{}'::jsonb,
    field_mapping  jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at     timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_certificate_template__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE
);

CREATE TABLE certification.certificate_issuance (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    template_id       uuid NOT NULL,
    eligibility_rule  jsonb NOT NULL DEFAULT '{}'::jsonb,
    status            text NOT NULL DEFAULT 'pending',
    total_eligible    integer NOT NULL DEFAULT 0,
    issued_count      integer NOT NULL DEFAULT 0,
    failed_count      integer NOT NULL DEFAULT 0,
    checkpoint_offset integer NOT NULL DEFAULT 0,
    requested_by      uuid NOT NULL,
    started_at        timestamptz,
    finished_at       timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_issuance__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_issuance__template
        FOREIGN KEY (template_id) REFERENCES certification.certificate_template(id) ON DELETE RESTRICT,
    CONSTRAINT ck_issuance__status
        CHECK (status IN ('pending','running','completed','failed','cancelled')),
    CONSTRAINT ck_issuance__counts_consistent
        CHECK (issued_count + failed_count <= total_eligible)
);
```

```sql
CREATE TABLE certification.certificate (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    issuance_id       uuid NOT NULL,

    -- BR-107: nomor unik yang dapat diverifikasi publik
    certificate_number text NOT NULL,
    verification_code bytea NOT NULL,

    recipient_name    text NOT NULL,
    recipient_guest_id uuid,
    recipient_ticket_id uuid,
    recipient_email_encrypted bytea,

    media_asset_id    uuid,
    -- BR-110: kehadiran daring diukur terhadap ambang durasi
    attendance_minutes integer,

    status            text NOT NULL DEFAULT 'issued',
    revoked_at        timestamptz,
    revocation_reason text,
    superseded_by_id  uuid,

    issued_at         timestamptz NOT NULL DEFAULT now(),
    delivered_at      timestamptz,

    CONSTRAINT fk_certificate__issuance
        FOREIGN KEY (issuance_id) REFERENCES certification.certificate_issuance(id) ON DELETE RESTRICT,
    CONSTRAINT fk_certificate__superseded_by
        FOREIGN KEY (superseded_by_id) REFERENCES certification.certificate(id) ON DELETE SET NULL,
    CONSTRAINT uq_certificate__number
        UNIQUE (certificate_number),
    CONSTRAINT uq_certificate__verification_code
        UNIQUE (verification_code),
    CONSTRAINT ck_certificate__status
        CHECK (status IN ('issued','revoked','superseded')),
    -- BR-108: pembatalan bersifat permanen dan wajib beralasan
    CONSTRAINT ck_certificate__revocation_complete
        CHECK (status <> 'revoked' OR (revoked_at IS NOT NULL AND revocation_reason IS NOT NULL))
);

-- FR-15-006: halaman verifikasi publik — jalur baca tanpa autentikasi
CREATE INDEX ix_certificate__verification_lookup
    ON certification.certificate (verification_code)
    WHERE status = 'issued';

CREATE INDEX ix_certificate__event_recipient
    ON certification.certificate (event_id, recipient_guest_id);
```

Nomor sertifikat yang dibatalkan **tidak pernah dipakai ulang** — `uq_certificate__number` bersifat menyeluruh, tidak parsial. Ini mengimplementasikan BR-108 secara harfiah: nomor yang pernah terbit tetap dapat diverifikasi selamanya, dan hasil verifikasinya menyatakan pembatalan alih-alih "tidak ditemukan". Perbedaan ini penting bagi penerima yang perlu membuktikan bahwa sertifikatnya pernah sah.

## 15.3 Kolaborasi Vendor per Event

```sql
CREATE TABLE collaboration.event_vendor (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    vendor_profile_id uuid,
    contact_name     text NOT NULL,
    contact_email_encrypted bytea,
    category         text NOT NULL,
    -- BR-080: akses vendor dibatasi pada informasi yang relevan
    access_scope     text[] NOT NULL DEFAULT ARRAY['rundown','task'],
    invited_by       uuid NOT NULL,
    invitation_token_hash bytea,
    accepted_at      timestamptz,
    revoked_at       timestamptz,
    created_at       timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_event_vendor__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT ck_event_vendor__category
        CHECK (category IN ('catering','decoration','photography','makeup','music',
                            'venue','documentation','transport','other')),
    -- BR-080: 'guest_contact' sengaja TIDAK termasuk nilai yang sah
    CONSTRAINT ck_event_vendor__access_scope_allowed
        CHECK (access_scope <@ ARRAY['rundown','task','guest_count','seating','gallery'])
);

CREATE INDEX ix_event_vendor__event_active
    ON collaboration.event_vendor (event_id)
    WHERE revoked_at IS NULL;
```

`ck_event_vendor__access_scope_allowed` adalah penegakan BR-080 yang paling langsung: himpunan nilai yang sah **tidak memuat** akses ke kontak tamu. Bahkan bila kode aplikasi kelak keliru memberikan cakupan itu, database menolaknya. Data kontak tamu tidak pernah dapat dibagikan kepada vendor melalui jalur ini.

```sql
CREATE TABLE collaboration.event_task (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id     uuid NOT NULL,
    event_id         uuid NOT NULL,
    title            text NOT NULL,
    description      text,
    assigned_user_id uuid,
    assigned_vendor_id uuid,
    due_at           timestamptz,
    status           text NOT NULL DEFAULT 'open',
    completed_at     timestamptz,
    created_by       uuid NOT NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_event_task__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_event_task__vendor
        FOREIGN KEY (assigned_vendor_id) REFERENCES collaboration.event_vendor(id) ON DELETE SET NULL,
    CONSTRAINT ck_event_task__status
        CHECK (status IN ('open','in_progress','done','cancelled')),
    CONSTRAINT ck_event_task__done_has_timestamp
        CHECK (status <> 'done' OR completed_at IS NOT NULL)
);

CREATE INDEX ix_event_task__event_open
    ON collaboration.event_task (event_id, due_at)
    WHERE status IN ('open','in_progress');
```

---

# 16. Community

```sql
CREATE TABLE community.community (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    origin_event_id uuid,
    name            text NOT NULL,
    description     text,
    visibility      text NOT NULL DEFAULT 'private',
    member_count    integer NOT NULL DEFAULT 0,
    created_by      uuid NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    archived_at     timestamptz,

    CONSTRAINT fk_community__origin_event
        FOREIGN KEY (origin_event_id) REFERENCES event_core.event(id) ON DELETE SET NULL,
    CONSTRAINT ck_community__visibility
        CHECK (visibility IN ('private','invite_only','public')),
    CONSTRAINT ck_community__member_count_non_negative
        CHECK (member_count >= 0)
);

CREATE TABLE community.community_member (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    community_id    uuid NOT NULL,
    user_id         uuid,
    source_guest_id uuid,

    display_name    text NOT NULL,
    member_role     text NOT NULL DEFAULT 'member',

    -- BR-150 & BR-151: keanggotaan bersifat MEMILIH-MASUK, bukan memilih-keluar
    consent_granted_at timestamptz NOT NULL,
    consent_source  text NOT NULL,
    -- BR-152: visibilitas dikendalikan anggota, bukan moderator
    directory_visibility text NOT NULL DEFAULT 'members_only',
    -- BR-153: persetujuan terpisah untuk penggunaan data pada event baru
    allows_event_invite boolean NOT NULL DEFAULT false,

    joined_at       timestamptz NOT NULL DEFAULT now(),
    left_at         timestamptz,

    CONSTRAINT fk_community_member__community
        FOREIGN KEY (community_id) REFERENCES community.community(id) ON DELETE CASCADE,
    CONSTRAINT fk_community_member__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE SET NULL,
    CONSTRAINT ck_community_member__role
        CHECK (member_role IN ('member','moderator','admin')),
    CONSTRAINT ck_community_member__directory_visibility
        CHECK (directory_visibility IN ('hidden','members_only','public')),
    CONSTRAINT ck_community_member__consent_source
        CHECK (consent_source IN ('event_optin','direct_join','invitation')),
    CONSTRAINT uq_community_member__community_user
        UNIQUE (community_id, user_id)
);

CREATE INDEX ix_community_member__community_active
    ON community.community_member (community_id)
    WHERE left_at IS NULL;

-- BR-153: hanya anggota yang mengizinkan yang dapat ditarik ke event baru
CREATE INDEX ix_community_member__invitable
    ON community.community_member (community_id)
    WHERE left_at IS NULL AND allows_event_invite = true;
```

`consent_granted_at` dideklarasikan `NOT NULL` secara sengaja. Ini menjadikan BR-151 sebagai kemustahilan struktural: tidak ada cara menyisipkan anggota komunitas tanpa mencatat kapan persetujuannya diberikan. Skema yang membuat kolom ini boleh kosong akan mengizinkan konversi diam-diam peserta event menjadi anggota komunitas — persis pelanggaran yang hendak dicegah aturan tersebut.

---

# 17. Creator Marketplace

## 17.1 Kreator & Template

```sql
CREATE TABLE marketplace.creator_profile (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            uuid NOT NULL,
    display_name       text NOT NULL,
    bio                text,
    -- BR-155: verifikasi identitas sebelum dapat menerima pembayaran
    verification_status text NOT NULL DEFAULT 'pending',
    verified_at        timestamptz,
    payout_account_id  uuid,
    -- BR-158: 60/40 di awal, dapat disesuaikan per kreator
    revenue_share_rate numeric(5,4) NOT NULL DEFAULT 0.6000,
    total_sales_count  integer NOT NULL DEFAULT 0,
    lifetime_earnings  numeric(20,4) NOT NULL DEFAULT 0,
    suspended_at       timestamptz,
    created_at         timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_creator_profile__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE RESTRICT,
    CONSTRAINT fk_creator_profile__payout_account
        FOREIGN KEY (payout_account_id) REFERENCES finance.payout_account(id) ON DELETE SET NULL,
    CONSTRAINT uq_creator_profile__user
        UNIQUE (user_id),
    CONSTRAINT ck_creator_profile__verification_status
        CHECK (verification_status IN ('pending','verified','rejected','suspended')),
    CONSTRAINT ck_creator_profile__revenue_share_range
        CHECK (revenue_share_rate BETWEEN 0 AND 1),
    -- BR-155: hanya kreator terverifikasi yang boleh punya rekening payout
    CONSTRAINT ck_creator_profile__payout_requires_verification
        CHECK (payout_account_id IS NULL OR verification_status = 'verified')
);
```

```sql
CREATE TABLE marketplace.template (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id      uuid NOT NULL,
    slug            text NOT NULL,
    title           text NOT NULL,
    vertical        text NOT NULL,
    style_tags      text[] NOT NULL DEFAULT '{}',
    -- BR-156: kurasi sebelum publikasi
    status          text NOT NULL DEFAULT 'draft',
    published_at    timestamptz,
    withdrawn_at    timestamptz,
    withdrawal_reason text,
    purchase_count  integer NOT NULL DEFAULT 0,
    average_rating  numeric(3,2),
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_template__creator
        FOREIGN KEY (creator_id) REFERENCES marketplace.creator_profile(id) ON DELETE RESTRICT,
    CONSTRAINT uq_template__slug
        UNIQUE (slug),
    CONSTRAINT ck_template__vertical
        CHECK (vertical IN ('wedding','birthday','aqiqah','seminar','webinar','workshop',
                            'company_gathering','reunion','school','university',
                            'organization','government','universal')),
    CONSTRAINT ck_template__status
        CHECK (status IN ('draft','in_review','published','rejected','withdrawn','suspended')),
    CONSTRAINT ck_template__published_has_timestamp
        CHECK (status <> 'published' OR published_at IS NOT NULL),
    -- BR-160: penarikan wajib beralasan
    CONSTRAINT ck_template__withdrawal_complete
        CHECK (status NOT IN ('withdrawn','suspended')
               OR (withdrawn_at IS NOT NULL AND withdrawal_reason IS NOT NULL)),
    CONSTRAINT ck_template__rating_range
        CHECK (average_rating IS NULL OR average_rating BETWEEN 1 AND 5)
);

CREATE INDEX ix_template__published_browse
    ON marketplace.template (vertical, purchase_count DESC)
    WHERE status = 'published';

CREATE INDEX ix_template__style_tags
    ON marketplace.template USING gin (style_tags);

-- Antrean kurasi (BR-156)
CREATE INDEX ix_template__review_queue
    ON marketplace.template (created_at)
    WHERE status = 'in_review';
```

## 17.2 Versi Template — Kunci untuk BR-161

BR-161 menyatakan pengguna yang telah membeli template berhak memakainya secara permanen meski template ditarik dari marketplace. Ini adalah aturan yang mudah dilanggar oleh skema yang naif, dan penyelesaiannya bersifat struktural.

```sql
CREATE TABLE marketplace.template_version (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id     uuid NOT NULL,
    version_number  integer NOT NULL,
    price           numeric(20,4) NOT NULL,
    currency        char(3) NOT NULL DEFAULT 'IDR',
    design_manifest jsonb NOT NULL,
    preview_media_id uuid,
    changelog       text,
    is_current      boolean NOT NULL DEFAULT true,
    published_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_template_version__template
        FOREIGN KEY (template_id) REFERENCES marketplace.template(id) ON DELETE RESTRICT,
    CONSTRAINT uq_template_version__template_number
        UNIQUE (template_id, version_number),
    -- BR-157: harga dalam rentang yang ditentukan platform
    CONSTRAINT ck_template_version__price_range
        CHECK (price >= 0 AND price <= 1000000),
    CONSTRAINT ck_template_version__version_positive
        CHECK (version_number > 0)
);

CREATE UNIQUE INDEX uxp_template_version__single_current
    ON marketplace.template_version (template_id)
    WHERE is_current = true;
```

```sql
CREATE TABLE marketplace.template_purchase (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL,
    -- ★ BR-161: pembelian menunjuk VERSI, bukan template.
    --   Penarikan template tidak menghapus baris versi, sehingga
    --   lisensi pembeli tetap dapat diselesaikan selamanya.
    template_version_id uuid NOT NULL,
    creator_id          uuid NOT NULL,
    payment_intent_id   uuid,

    purchase_price      numeric(20,4) NOT NULL,
    creator_share       numeric(20,4) NOT NULL,
    platform_share      numeric(20,4) NOT NULL,
    currency            char(3) NOT NULL DEFAULT 'IDR',

    purchased_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_template_purchase__version
        FOREIGN KEY (template_version_id)
        REFERENCES marketplace.template_version(id) ON DELETE RESTRICT,
    CONSTRAINT fk_template_purchase__creator
        FOREIGN KEY (creator_id) REFERENCES marketplace.creator_profile(id) ON DELETE RESTRICT,
    CONSTRAINT fk_template_purchase__intent
        FOREIGN KEY (payment_intent_id) REFERENCES finance.payment_intent(id) ON DELETE SET NULL,
    -- Satu workspace membeli satu versi tepat satu kali
    CONSTRAINT uq_template_purchase__workspace_version
        UNIQUE (workspace_id, template_version_id),
    -- BR-158: bagi hasil wajib menjumlah tepat sama dengan harga
    CONSTRAINT ck_template_purchase__share_balance
        CHECK (creator_share + platform_share = purchase_price),
    CONSTRAINT ck_template_purchase__shares_non_negative
        CHECK (creator_share >= 0 AND platform_share >= 0)
);

CREATE INDEX ix_template_purchase__creator_period
    ON marketplace.template_purchase (creator_id, purchased_at DESC);
```

Dua keputusan bekerja bersama untuk menjamin BR-161. Pertama, `template_purchase` menunjuk `template_version_id`, bukan `template_id`. Kedua, kunci asing menuju versi menggunakan `ON DELETE RESTRICT`, dan penarikan template hanya mengubah kolom `status` — tidak pernah menghapus baris. Konsekuensinya, penarikan sebuah template dari marketplace secara struktural tidak dapat merusak event pelanggan yang sudah memakainya. Perlindungan ini tidak bergantung pada satu pun baris kode aplikasi.

```sql
CREATE TABLE marketplace.creator_payout (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id     uuid NOT NULL,
    payout_id      uuid,
    period_start   date NOT NULL,
    period_end     date NOT NULL,
    sales_count    integer NOT NULL DEFAULT 0,
    gross_amount   numeric(20,4) NOT NULL,
    amount         numeric(20,4) NOT NULL,
    currency       char(3) NOT NULL DEFAULT 'IDR',
    status         text NOT NULL DEFAULT 'accrued',
    created_at     timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_creator_payout__creator
        FOREIGN KEY (creator_id) REFERENCES marketplace.creator_profile(id) ON DELETE RESTRICT,
    CONSTRAINT fk_creator_payout__payout
        FOREIGN KEY (payout_id) REFERENCES finance.payout(id) ON DELETE SET NULL,
    CONSTRAINT uq_creator_payout__creator_period
        UNIQUE (creator_id, period_start, period_end),
    -- BR-159: pencairan berkala setelah ambang minimum
    CONSTRAINT ck_creator_payout__status
        CHECK (status IN ('accrued','below_threshold','scheduled','paid','on_hold')),
    CONSTRAINT ck_creator_payout__period_order
        CHECK (period_end >= period_start),
    CONSTRAINT ck_creator_payout__amount_non_negative
        CHECK (amount >= 0 AND gross_amount >= 0)
);
```

```sql
CREATE TABLE marketplace.template_review (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    template_id  uuid NOT NULL,
    purchase_id  uuid NOT NULL,
    rating       smallint NOT NULL,
    body         text,
    created_at   timestamptz NOT NULL DEFAULT now(),
    deleted_at   timestamptz,

    CONSTRAINT fk_template_review__template
        FOREIGN KEY (template_id) REFERENCES marketplace.template(id) ON DELETE CASCADE,
    -- Ulasan hanya dari pembeli terverifikasi — FK wajib, bukan opsional
    CONSTRAINT fk_template_review__purchase
        FOREIGN KEY (purchase_id) REFERENCES marketplace.template_purchase(id) ON DELETE CASCADE,
    CONSTRAINT uq_template_review__purchase
        UNIQUE (purchase_id),
    CONSTRAINT ck_template_review__rating_range
        CHECK (rating BETWEEN 1 AND 5)
);
```

```sql
CREATE TABLE marketplace.copyright_claim (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id   uuid NOT NULL,
    claimant_name text NOT NULL,
    claimant_contact text NOT NULL,
    claim_body    text NOT NULL,
    status        text NOT NULL DEFAULT 'open',
    resolved_at   timestamptz,
    resolution    text,
    created_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_copyright_claim__template
        FOREIGN KEY (template_id) REFERENCES marketplace.template(id) ON DELETE CASCADE,
    -- BR-160: template ditangguhkan sementara hingga sengketa selesai
    CONSTRAINT ck_copyright_claim__status
        CHECK (status IN ('open','investigating','upheld','dismissed'))
);
```

---

# 18. Vendor Marketplace

Perlu dibedakan dari §15.3. Ada dua konsep vendor yang berbeda dalam sistem:

| Konsep | Tabel | Cakupan | Fase |
|---|---|---|---|
| **Kolaborator per event** | `collaboration.event_vendor` | Satu event; diundang penyelenggara; mungkin tidak punya akun | 1 |
| **Vendor marketplace** | `vendor.vendor_profile` | Publik; terverifikasi; menerima prospek dari banyak penyelenggara | 4 |

Keduanya dapat terhubung — vendor marketplace yang diundang ke sebuah event akan memiliki baris di kedua tabel — tetapi menggabungkannya menjadi satu tabel akan memaksa vendor kecil yang hanya diundang sekali untuk melalui proses verifikasi marketplace. Pemisahan menjaga jalur undangan tetap tanpa gesekan.

```sql
CREATE TABLE vendor.vendor_profile (
    id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id      uuid NOT NULL,
    business_name      text NOT NULL,
    slug               text NOT NULL,
    description        text,
    -- BR-165: verifikasi sebelum listing dipublikasikan
    verification_status text NOT NULL DEFAULT 'pending',
    verified_at        timestamptz,
    business_document_media_id uuid,
    contact_phone_encrypted bytea,
    contact_email_encrypted bytea,
    average_rating     numeric(3,2),
    review_count       integer NOT NULL DEFAULT 0,
    suspended_at       timestamptz,
    created_at         timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_vendor_profile__owner
        FOREIGN KEY (owner_user_id) REFERENCES tenancy.user_account(id) ON DELETE RESTRICT,
    CONSTRAINT uq_vendor_profile__slug
        UNIQUE (slug),
    CONSTRAINT ck_vendor_profile__verification_status
        CHECK (verification_status IN ('pending','verified','rejected','suspended')),
    CONSTRAINT ck_vendor_profile__rating_range
        CHECK (average_rating IS NULL OR average_rating BETWEEN 1 AND 5),
    CONSTRAINT ck_vendor_profile__review_count_non_negative
        CHECK (review_count >= 0)
);
```

```sql
CREATE TABLE vendor.vendor_listing (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id      uuid NOT NULL,
    category       text NOT NULL,
    title          text NOT NULL,
    description    text,
    price_from     numeric(20,4),
    price_to       numeric(20,4),
    currency       char(3) NOT NULL DEFAULT 'IDR',
    region_code    text NOT NULL,
    coverage_areas text[] NOT NULL DEFAULT '{}',
    is_published   boolean NOT NULL DEFAULT false,
    created_at     timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_vendor_listing__vendor
        FOREIGN KEY (vendor_id) REFERENCES vendor.vendor_profile(id) ON DELETE CASCADE,
    CONSTRAINT ck_vendor_listing__category
        CHECK (category IN ('catering','decoration','photography','makeup','music',
                            'venue','documentation','transport','printing','other')),
    CONSTRAINT ck_vendor_listing__price_order
        CHECK (price_to IS NULL OR price_from IS NULL OR price_to >= price_from),
    CONSTRAINT ck_vendor_listing__prices_non_negative
        CHECK ((price_from IS NULL OR price_from >= 0) AND (price_to IS NULL OR price_to >= 0))
);

-- FR-24-002: pencarian berdasarkan kategori dan lokasi
CREATE INDEX ix_vendor_listing__browse
    ON vendor.vendor_listing (category, region_code)
    WHERE is_published = true;

CREATE INDEX ix_vendor_listing__coverage
    ON vendor.vendor_listing USING gin (coverage_areas);
```

```sql
CREATE TABLE vendor.vendor_lead (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    listing_id    uuid NOT NULL,
    vendor_id     uuid NOT NULL,
    event_id      uuid,
    requester_user_id uuid NOT NULL,
    message       text,
    budget_hint   numeric(20,4),
    status        text NOT NULL DEFAULT 'sent',
    responded_at  timestamptz,
    -- BR-167: komisi hanya atas transaksi yang difasilitasi platform
    booked_at     timestamptz,
    booking_amount numeric(20,4),
    commission_intent_id uuid,
    created_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_vendor_lead__listing
        FOREIGN KEY (listing_id) REFERENCES vendor.vendor_listing(id) ON DELETE CASCADE,
    CONSTRAINT fk_vendor_lead__vendor
        FOREIGN KEY (vendor_id) REFERENCES vendor.vendor_profile(id) ON DELETE CASCADE,
    CONSTRAINT fk_vendor_lead__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE SET NULL,
    CONSTRAINT fk_vendor_lead__commission
        FOREIGN KEY (commission_intent_id) REFERENCES finance.payment_intent(id) ON DELETE SET NULL,
    CONSTRAINT ck_vendor_lead__status
        CHECK (status IN ('sent','viewed','responded','booked','declined','expired')),
    CONSTRAINT ck_vendor_lead__booked_complete
        CHECK (status <> 'booked' OR (booked_at IS NOT NULL AND booking_amount IS NOT NULL))
);

CREATE INDEX ix_vendor_lead__vendor_status
    ON vendor.vendor_lead (vendor_id, created_at DESC);
```

```sql
CREATE TABLE vendor.vendor_review (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    vendor_id    uuid NOT NULL,
    -- ★ BR-166: ulasan HANYA dari pengguna yang terbukti bertransaksi.
    --   FK wajib ke lead yang berstatus 'booked' — ditegakkan trigger §23.2.
    lead_id      uuid NOT NULL,
    rating       smallint NOT NULL,
    body         text,
    vendor_reply text,
    created_at   timestamptz NOT NULL DEFAULT now(),
    deleted_at   timestamptz,

    CONSTRAINT fk_vendor_review__vendor
        FOREIGN KEY (vendor_id) REFERENCES vendor.vendor_profile(id) ON DELETE CASCADE,
    CONSTRAINT fk_vendor_review__lead
        FOREIGN KEY (lead_id) REFERENCES vendor.vendor_lead(id) ON DELETE CASCADE,
    -- Satu transaksi menghasilkan paling banyak satu ulasan
    CONSTRAINT uq_vendor_review__lead
        UNIQUE (lead_id),
    CONSTRAINT ck_vendor_review__rating_range
        CHECK (rating BETWEEN 1 AND 5)
);
```

`lead_id` dideklarasikan `NOT NULL` dengan kunci asing wajib. Ini membuat ulasan palsu menjadi kemustahilan struktural: tidak ada cara menyisipkan ulasan tanpa menunjuk prospek nyata yang tercatat di platform. Pemeriksaan tambahan bahwa prospek tersebut berstatus `booked` dilakukan trigger, karena `CHECK` tidak dapat membaca baris tabel lain.

---

# 19. AI Feature

## 19.1 Prinsip Data untuk Fitur AI

| Prinsip | Implementasi | Sumber |
|---|---|---|
| Keluaran otomatis wajib ditandai | Setiap generasi tercatat di `ai_generation` dengan referensi ke objek hasil | FR-27-004, BR-029 |
| Pengguna dapat menolak pemanfaatan data untuk pelatihan | `ai_training_consent` per workspace, bawaan menolak | FR-27-005, BR-176 |
| Data pribadi tidak masuk ke embedding | Embedding hanya atas konten template dan metadata publik | NFR-PR-005, EV-3 |
| Estimasi disajikan dengan ketidakpastian | `prediction` menyimpan rentang, bukan angka tunggal | BR-046 |
| Pemrosesan biometrik butuh persetujuan terpisah | `face_grouping_consent` per individu | BR-072 |

## 19.2 Jejak Generasi

```sql
CREATE TABLE ai.ai_generation (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid,
    requested_by      uuid NOT NULL,

    feature           text NOT NULL,
    model_reference   text NOT NULL,
    prompt_digest     bytea NOT NULL,

    -- FR-27-004: hasil wajib ditandai sebagai keluaran otomatis
    output_reference_table text,
    output_reference_id    uuid,

    -- BR-029: keluaran wajib melalui peninjauan pengguna
    was_reviewed      boolean NOT NULL DEFAULT false,
    was_accepted      boolean,
    reviewed_at       timestamptz,

    token_input_count  integer,
    token_output_count integer,
    latency_ms        integer,
    cost_amount       numeric(20,6),

    created_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_ai_generation__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    CONSTRAINT fk_ai_generation__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE SET NULL,
    CONSTRAINT ck_ai_generation__feature
        CHECK (feature IN ('invitation_copy','design_suggestion','template_recommendation',
                           'attendance_prediction','photo_grouping','summary')),
    CONSTRAINT ck_ai_generation__review_consistent
        CHECK ((was_reviewed = false AND was_accepted IS NULL)
               OR (was_reviewed = true AND was_accepted IS NOT NULL
                   AND reviewed_at IS NOT NULL)),
    CONSTRAINT ck_ai_generation__counts_non_negative
        CHECK ((token_input_count IS NULL OR token_input_count >= 0)
               AND (token_output_count IS NULL OR token_output_count >= 0))
);

CREATE INDEX ix_ai_generation__workspace_time
    ON ai.ai_generation (workspace_id, created_at DESC);

-- Analisis kualitas: berapa proporsi saran yang benar-benar dipakai
CREATE INDEX ix_ai_generation__feature_acceptance
    ON ai.ai_generation (feature, was_accepted)
    WHERE was_reviewed = true;
```

`prompt_digest` menyimpan hash, bukan teks prompt. Prompt dapat memuat nama pengantin, nama tamu, dan detail acara — data pribadi yang tidak seharusnya tersimpan dalam tabel operasional dengan retensi panjang. Hash tetap memungkinkan deteksi permintaan berulang untuk keperluan cache dan analisis biaya tanpa menyimpan isinya.

## 19.3 Persetujuan

```sql
CREATE TABLE ai.ai_training_consent (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    -- BR-176: menolak TIDAK boleh mengurangi akses fitur apa pun
    is_opted_out  boolean NOT NULL DEFAULT true,
    decided_by    uuid NOT NULL,
    decided_at    timestamptz NOT NULL DEFAULT now(),
    policy_version text NOT NULL,

    CONSTRAINT fk_ai_consent__workspace
        FOREIGN KEY (workspace_id) REFERENCES tenancy.workspace(id) ON DELETE CASCADE,
    CONSTRAINT uq_ai_consent__workspace
        UNIQUE (workspace_id)
);

CREATE TABLE ai.face_grouping_consent (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL,
    event_id      uuid NOT NULL,
    -- BR-072: persetujuan biometrik bersifat per individu, bukan per event
    subject_guest_id uuid,
    subject_user_id  uuid,
    is_granted    boolean NOT NULL DEFAULT false,
    granted_at    timestamptz,
    revoked_at    timestamptz,

    CONSTRAINT fk_face_consent__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_face_consent__guest
        FOREIGN KEY (subject_guest_id) REFERENCES guest_mgmt.guest(id) ON DELETE CASCADE,
    CONSTRAINT ck_face_consent__subject_present
        CHECK (subject_guest_id IS NOT NULL OR subject_user_id IS NOT NULL),
    CONSTRAINT ck_face_consent__granted_has_timestamp
        CHECK (is_granted = false OR granted_at IS NOT NULL)
);
```

Nilai bawaan `is_opted_out = true` adalah keputusan yang disengaja. BR-176 memberi pengguna hak menolak; menetapkan bawaan sebagai menolak berarti hak itu tidak bergantung pada pengguna mengetahui keberadaan pengaturan tersebut. Ini lebih ketat daripada yang diwajibkan aturan, dan itulah maksudnya.

## 19.4 Embedding & Rekomendasi

```sql
CREATE TABLE ai.template_embedding (
    template_version_id uuid PRIMARY KEY,
    -- Dimensi menyesuaikan model yang dipakai; nilai di sini contoh
    embedding           vector(1536) NOT NULL,
    model_reference     text NOT NULL,
    generated_at        timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_template_embedding__version
        FOREIGN KEY (template_version_id)
        REFERENCES marketplace.template_version(id) ON DELETE CASCADE
);

-- Pencarian kemiripan untuk rekomendasi template (FR-27-002)
CREATE INDEX ix_template_embedding__ann
    ON ai.template_embedding
    USING hnsw (embedding vector_cosine_ops);
```

```sql
CREATE TABLE ai.attendance_prediction (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL,
    event_id          uuid NOT NULL,
    generation_id     uuid,

    -- BR-046: estimasi WAJIB disertai rentang ketidakpastian,
    --         tidak pernah disajikan sebagai angka pasti
    predicted_low     integer NOT NULL,
    predicted_point   integer NOT NULL,
    predicted_high    integer NOT NULL,
    confidence_level  numeric(4,3) NOT NULL,

    feature_snapshot  jsonb NOT NULL DEFAULT '{}'::jsonb,
    actual_attendance integer,
    generated_at      timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_prediction__event
        FOREIGN KEY (event_id) REFERENCES event_core.event(id) ON DELETE CASCADE,
    CONSTRAINT fk_prediction__generation
        FOREIGN KEY (generation_id) REFERENCES ai.ai_generation(id) ON DELETE SET NULL,
    -- Rentang wajib benar-benar berupa rentang
    CONSTRAINT ck_prediction__range_order
        CHECK (predicted_low <= predicted_point AND predicted_point <= predicted_high),
    CONSTRAINT ck_prediction__non_negative
        CHECK (predicted_low >= 0),
    CONSTRAINT ck_prediction__confidence_range
        CHECK (confidence_level > 0 AND confidence_level < 1)
);

CREATE INDEX ix_prediction__event_recent
    ON ai.attendance_prediction (event_id, generated_at DESC);
```

`ck_prediction__range_order` menjadikan BR-046 sebagai invarian penyimpanan. Skema ini tidak memiliki kolom untuk menyimpan prediksi berupa angka tunggal — secara struktural, mustahil menyimpan estimasi tanpa rentang ketidakpastian. Kolom `actual_attendance` diisi setelah acara selesai, memberikan data kalibrasi yang diperlukan untuk mengevaluasi apakah model layak terus dipakai.

---

# 20. Notification, Outbox & Audit

## 20.1 Transactional Outbox

```sql
CREATE TABLE platform.outbox_message (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id_uuid  uuid NOT NULL DEFAULT gen_random_uuid(),
    workspace_id   uuid,

    topic          text NOT NULL,
    schema_version smallint NOT NULL DEFAULT 1,
    aggregate_type text NOT NULL,
    aggregate_id   uuid NOT NULL,
    payload        jsonb NOT NULL,
    trace_id       text,

    occurred_at    timestamptz NOT NULL DEFAULT now(),
    published_at   timestamptz,
    attempt_count  smallint NOT NULL DEFAULT 0,
    last_error     text,

    CONSTRAINT uq_outbox__event_uuid
        UNIQUE (event_id_uuid),
    CONSTRAINT ck_outbox__attempt_count
        CHECK (attempt_count BETWEEN 0 AND 20)
);

-- ★ Index paling kritis dalam skema platform.
--   Publisher worker berjalan berkelanjutan; index parsial menjaga
--   ukurannya tetap kecil karena baris terpublikasi keluar dari index.
CREATE INDEX ix_outbox__unpublished
    ON platform.outbox_message (occurred_at)
    WHERE published_at IS NULL;
```

Kunci primer di sini adalah `bigint` sekuens, menyimpang dari DDR-01. Alasannya: tabel ini tidak pernah menerima tulisan dari klien luring, dan urutan sisipan yang ketat justru diinginkan karena publisher membaca secara berurutan. `event_id_uuid` tetap disediakan sebagai pengenal yang dikirim ke broker, sehingga konsumen dapat menerapkan idempotensi (EV-5).

Baris yang telah dipublikasikan dihapus oleh pekerjaan pemeliharaan setelah masa tunggu singkat, bukan disimpan selamanya. Tabel outbox yang terus bertumbuh akan memperlambat pemindaian publisher — persis komponen yang paling tidak boleh melambat.

## 20.2 Notifikasi

```sql
CREATE TABLE messaging.notification_preference (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       uuid NOT NULL,
    category      text NOT NULL,
    channel       text NOT NULL,
    is_enabled    boolean NOT NULL DEFAULT true,
    updated_at    timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT fk_notification_preference__user
        FOREIGN KEY (user_id) REFERENCES tenancy.user_account(id) ON DELETE CASCADE,
    CONSTRAINT uq_notification_preference__user_category_channel
        UNIQUE (user_id, category, channel),
    CONSTRAINT ck_notification_preference__category
        CHECK (category IN ('rsvp_activity','payment','event_reminder','marketing',
                            'community','system')),
    CONSTRAINT ck_notification_preference__channel
        CHECK (channel IN ('whatsapp','sms','email','push','in_app'))
);
```

```sql
CREATE TABLE messaging.notification_delivery (
    id              uuid NOT NULL DEFAULT gen_random_uuid(),
    workspace_id    uuid,
    event_id        uuid,

    recipient_user_id  uuid,
    recipient_guest_id uuid,
    recipient_address_hash bytea NOT NULL,

    category        text NOT NULL,
    -- BR-136: hanya pesan non-transaksional yang tunduk pada preferensi
    is_transactional boolean NOT NULL DEFAULT false,
    channel         text NOT NULL,
    template_key    text NOT NULL,

    status          text NOT NULL DEFAULT 'queued',
    attempt_count   smallint NOT NULL DEFAULT 0,
    provider_key    text,
    provider_message_id text,
    failure_code    text,

    -- BR-137: batas 5 pesan per penerima per hari per event
    dedupe_bucket   date NOT NULL DEFAULT current_date,

    queued_at       timestamptz NOT NULL DEFAULT now(),
    sent_at         timestamptz,
    delivered_at    timestamptz,

    CONSTRAINT pk_notification_delivery
        PRIMARY KEY (id, queued_at),
    CONSTRAINT ck_notification_delivery__status
        CHECK (status IN ('queued','sent','delivered','failed','suppressed','skipped')),
    CONSTRAINT ck_notification_delivery__channel
        CHECK (channel IN ('whatsapp','sms','email','push','in_app')),
    CONSTRAINT ck_notification_delivery__recipient_present
        CHECK (recipient_user_id IS NOT NULL OR recipient_guest_id IS NOT NULL)
) PARTITION BY RANGE (queued_at);

CREATE TABLE messaging.notification_delivery_2026_07
    PARTITION OF messaging.notification_delivery
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

CREATE TABLE messaging.notification_delivery_2026_08
    PARTITION OF messaging.notification_delivery
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');

-- BR-137: penghitung batas harian per penerima per event
CREATE INDEX ix_notification_delivery__rate_limit
    ON messaging.notification_delivery
       (recipient_address_hash, event_id, dedupe_bucket);

-- FR-20-007: riwayat komunikasi per tamu
CREATE INDEX ix_notification_delivery__guest_history
    ON messaging.notification_delivery (recipient_guest_id, queued_at DESC);

CREATE INDEX ix_notification_delivery__failed
    ON messaging.notification_delivery (queued_at)
    WHERE status = 'failed';
```

Perhatikan `pk_notification_delivery` mencakup `queued_at`. PostgreSQL mewajibkan kunci partisi menjadi bagian dari kunci primer pada tabel terpartisi. Ini adalah konsekuensi nyata dari partitioning yang harus diketahui sejak awal — bukan detail yang dapat ditambahkan belakangan tanpa migrasi mahal.

Alamat penerima disimpan sebagai hash, bukan teks. Tabel ini adalah salah satu yang bervolume terbesar dan diretensi paling lama; menyimpan nomor telepon jutaan tamu di dalamnya akan menciptakan risiko yang tidak sebanding dengan manfaat operasionalnya.

## 20.3 Jejak Audit

```sql
CREATE TABLE platform.audit_log (
    id            bigint GENERATED ALWAYS AS IDENTITY,
    workspace_id  uuid,

    actor_user_id uuid,
    actor_type    text NOT NULL,
    actor_ip      inet,

    action        text NOT NULL,
    resource_type text NOT NULL,
    resource_id   uuid,

    before_state  jsonb,
    after_state   jsonb,

    -- BR-045: akses staf internal wajib disertai justifikasi tiket
    support_ticket_reference text,
    trace_id      text,
    occurred_at   timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT pk_audit_log PRIMARY KEY (id, occurred_at),
    CONSTRAINT ck_audit_log__actor_type
        CHECK (actor_type IN ('user','system','support_staff','platform_admin','device')),
    -- BR-045: akses internal tanpa justifikasi ditolak database
    CONSTRAINT ck_audit_log__staff_access_justified
        CHECK (actor_type NOT IN ('support_staff','platform_admin')
               OR support_ticket_reference IS NOT NULL)
) PARTITION BY RANGE (occurred_at);

CREATE TABLE platform.audit_log_2026_07
    PARTITION OF platform.audit_log
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');

CREATE INDEX ix_audit_log__workspace_time
    ON platform.audit_log (workspace_id, occurred_at DESC);

CREATE INDEX ix_audit_log__resource
    ON platform.audit_log (resource_type, resource_id, occurred_at DESC);

CREATE INDEX ix_audit_log__actor
    ON platform.audit_log (actor_user_id, occurred_at DESC);

-- BR-145: hanya-tambah, ditegakkan seperti pada ledger
REVOKE UPDATE, DELETE ON platform.audit_log FROM invitium_app;
GRANT  INSERT, SELECT ON platform.audit_log TO   invitium_app;
```

`ck_audit_log__staff_access_justified` layak disorot: ia menjadikan BR-045 sebagai kemustahilan struktural. Seorang staf dukungan tidak dapat mengakses data pengguna tanpa meninggalkan jejak yang menyebut nomor tiket dukungan — bukan karena kebijakan internal melarangnya, melainkan karena database menolak menulis barisnya.

---

# 21. Multi-Tenancy & Row Level Security

## 21.1 Model Tiga Lapis

DDR-03 menetapkan RLS sebagai pertahanan terakhir, bukan satu-satunya. Isolasi penyewa ditegakkan di tiga tempat, dan pelanggaran menuntut kegagalan simultan di ketiganya.

| Lapis | Mekanisme | Melindungi dari |
|---|---|---|
| Aplikasi | Konteks penyewa sebagai parameter wajib pada setiap use case | Kesalahan logika bisnis |
| Akses data | Abstraksi repositori yang selalu menyertakan penyaringan | Kelalaian menulis klausa penyaring |
| Database | Kebijakan RLS | Segala hal yang lolos dua lapis di atas — termasuk kueri ad hoc dan perbaikan manual |

## 21.2 Peran Database

```sql
-- Peran aplikasi: tunduk pada RLS
CREATE ROLE invitium_app LOGIN;

-- Peran worker: tunduk pada RLS, tetapi dapat menetapkan konteks penyewa mana pun
CREATE ROLE invitium_worker LOGIN;

-- Peran migrasi: pemilik skema, tidak untuk lalu lintas permintaan
CREATE ROLE invitium_migrator LOGIN;

-- Peran analitik: hanya-baca pada read model
CREATE ROLE invitium_analytics LOGIN;

GRANT USAGE ON SCHEMA tenancy, event_core, guest_mgmt, invitation, rsvp,
                      seating, checkin, finance, ticketing, billing, media,
                      certification, collaboration, community, marketplace,
                      vendor, ai, messaging, platform
   TO invitium_app, invitium_worker;
```

**Keputusan penting:** peran aplikasi **tidak** diberi atribut `BYPASSRLS`. Ini berarti sebuah cacat pada kode aplikasi tidak dapat menghasilkan kebocoran antar penyewa. Hanya `invitium_migrator` yang boleh melewati RLS, dan peran itu tidak pernah dipakai untuk melayani permintaan pengguna.

## 21.3 Menetapkan Konteks Penyewa

```sql
CREATE OR REPLACE FUNCTION platform.current_workspace_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
    SELECT nullif(current_setting('invitium.workspace_id', true), '')::uuid;
$$;
```

Konteks ditetapkan per transaksi, bukan per koneksi:

```sql
BEGIN;
SET LOCAL invitium.workspace_id = '018f3a2e-...';
-- seluruh kueri dalam transaksi ini terbatas pada workspace tersebut
COMMIT;
```

> ⚠️ **Jebakan yang wajib diketahui.** Penggunaan `SET` biasa alih-alih `SET LOCAL` adalah kesalahan yang berakibat fatal pada arsitektur dengan connection pooling. Nilai yang ditetapkan dengan `SET` bertahan pada koneksi setelah transaksi selesai; ketika koneksi itu kembali ke pool dan dipakai pengguna lain, konteks penyewa yang salah ikut terbawa — dan pengguna kedua membaca data penyewa pertama. `SET LOCAL` otomatis hilang saat transaksi berakhir. Ini bukan optimasi melainkan syarat kebenaran, dan layak dijadikan butir pemeriksaan wajib dalam peninjauan kode.

## 21.4 Kebijakan RLS

Pola yang sama diterapkan pada seluruh tabel bertenant:

```sql
ALTER TABLE event_core.event ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_core.event FORCE ROW LEVEL SECURITY;

CREATE POLICY rls_event__tenant_isolation
    ON event_core.event
    USING (workspace_id = platform.current_workspace_id())
    WITH CHECK (workspace_id = platform.current_workspace_id());
```

`FORCE ROW LEVEL SECURITY` layak diperhatikan: tanpanya, pemilik tabel dikecualikan dari kebijakan. Karena migrasi dijalankan oleh pemilik skema, ketiadaan `FORCE` akan menciptakan celah yang hanya muncul pada jalur tertentu — jenis celah yang paling sulit ditemukan.

Klausa `WITH CHECK` sama pentingnya dengan `USING`. Tanpanya, sebuah penyewa dapat **menulis** baris dengan `workspace_id` milik penyewa lain, meski tidak dapat membacanya kembali. Ini adalah kelalaian yang umum dan berbahaya.

### Tabel dengan Kebijakan Khusus

| Tabel | Kebijakan | Alasan |
|---|---|---|
| `tenancy.user_account` | Tidak bertenant; akses dibatasi lewat hak akses kolom | Pengguna dapat menjadi anggota banyak workspace |
| `marketplace.template` | Baca publik untuk status `published`; tulis terbatas kreator pemilik | Katalog marketplace memang bersifat publik |
| `vendor.vendor_listing` | Baca publik untuk yang terpublikasi | Direktori vendor bersifat publik |
| `certification.certificate` | Baca publik terbatas pada verifikasi kode | FR-15-006 menuntut verifikasi tanpa autentikasi |
| `invitation.invitation_token` | Diakses lewat fungsi khusus, bukan kebijakan penyewa | Tamu tidak memiliki konteks workspace |

Contoh kebijakan campuran pada marketplace:

```sql
ALTER TABLE marketplace.template ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace.template FORCE ROW LEVEL SECURITY;

CREATE POLICY rls_template__public_read
    ON marketplace.template
    FOR SELECT
    USING (status = 'published');

CREATE POLICY rls_template__creator_write
    ON marketplace.template
    FOR ALL
    USING (
        creator_id IN (
            SELECT cp.id FROM marketplace.creator_profile cp
            WHERE cp.user_id = nullif(current_setting('invitium.user_id', true), '')::uuid
        )
    );
```

## 21.5 Jalur Tamu

Tamu tidak memiliki `workspace_id`, sehingga kebijakan penyewa standar tidak berlaku. Alih-alih memberi tamu konteks penyewa — yang akan membuka akses jauh lebih luas dari yang dibutuhkan — akses tamu dilayani melalui fungsi dengan hak pemilik yang cakupannya sangat sempit:

```sql
CREATE OR REPLACE FUNCTION invitation.resolve_guest_context(p_token_hash bytea)
RETURNS TABLE (out_guest_id uuid, out_event_id uuid, out_workspace_id uuid)
SECURITY DEFINER
SET search_path = invitation, guest_mgmt, pg_temp
LANGUAGE sql
AS $$
    SELECT it.guest_id, it.event_id, it.workspace_id
      FROM invitation.invitation_token it
     WHERE it.token_hash = p_token_hash
       AND it.revoked_at IS NULL;
$$;
```

Fungsi ini mengembalikan tepat tiga kolom dan tidak menerima parameter selain hash token. Aplikasi kemudian menetapkan konteks penyewa berdasarkan hasilnya, sehingga sisa sesi tamu tunduk pada RLS normal — tetapi hanya untuk workspace event yang bersangkutan.

`SET search_path` pada fungsi `SECURITY DEFINER` bukan formalitas: tanpanya, fungsi dengan hak pemilik rentan terhadap manipulasi jalur pencarian skema. Ini adalah kelalaian keamanan yang sering terlewat.

## 21.6 Konsistensi `workspace_id` Terdenormalisasi

§3.3 menjelaskan bahwa `workspace_id` direplikasi ke hampir seluruh tabel demi performa RLS. Konsistensinya dijaga oleh kunci asing komposit, bukan oleh disiplin aplikasi:

```sql
-- Prasyarat: kunci unik komposit pada tabel induk
ALTER TABLE event_core.event
    ADD CONSTRAINT uq_event__id_workspace UNIQUE (id, workspace_id);

-- Anak wajib menunjuk pasangan (event, workspace) yang konsisten
ALTER TABLE guest_mgmt.guest
    ADD CONSTRAINT fk_guest__event_workspace
    FOREIGN KEY (event_id, workspace_id)
    REFERENCES event_core.event (id, workspace_id)
    ON DELETE CASCADE;
```

Dengan pola ini, secara struktural mustahil menyisipkan tamu yang `workspace_id`-nya berbeda dari `workspace_id` event induknya. Denormalisasi menjadi aman: ia tidak dapat menyimpang. Pola yang sama diterapkan pada seluruh tabel anak yang membawa `workspace_id`.

---

# 22. Index Strategy

## 22.1 Prinsip

| # | Prinsip | Alasan |
|---|---|---|
| IX-1 | Setiap kunci asing yang dipakai untuk penyaringan memperoleh indeks | PostgreSQL **tidak** membuat indeks otomatis pada kunci asing; ketiadaannya membuat `ON DELETE CASCADE` melakukan pemindaian penuh |
| IX-2 | Indeks parsial untuk kolom dengan distribusi miring | Sebagian besar tabel didominasi baris "selesai"; indeks yang hanya memuat baris aktif jauh lebih kecil dan tetap panas di memori |
| IX-3 | Indeks komposit mengikuti urutan kesetaraan lebih dahulu, rentang terakhir | Kolom yang dibandingkan dengan rentang menghentikan pemanfaatan kolom berikutnya |
| IX-4 | Indeks penutup hanya untuk kueri jalur panas yang terbukti | Setiap kolom tambahan memperbesar indeks dan memperlambat penulisan |
| IX-5 | Tidak menambah indeks tanpa kueri nyata yang membutuhkannya | Indeks tak terpakai membebani setiap operasi tulis tanpa memberi apa pun |
| IX-6 | Indeks pada `workspace_id` sendirian hampir selalu sia-sia | Selektivitasnya rendah; ia berguna sebagai kolom **pertama** dalam indeks komposit, bukan sebagai indeks tunggal |

IX-6 layak ditekankan karena naluri umum pada sistem multi-tenant adalah mengindeks kolom penyewa di mana-mana. Pada workspace besar dengan puluhan ribu baris, indeks itu tidak menyaring apa pun yang berguna. Yang bermanfaat adalah indeks seperti `(workspace_id, status)` atau `(event_id, created_at DESC)`.

## 22.2 Indeks Jalur Panas

Diurutkan berdasarkan dampak terhadap pengalaman pengguna.

| Prioritas | Indeks | Kueri yang Dilayani | NFR |
|---|---|---|---|
| 🔴 1 | `uq_invitation_token__hash` | Tamu membuka undangan — kueri paling sering dalam sistem | NFR-PF-001 |
| 🔴 2 | `ix_checkin_record__event_guest_active` | Deteksi pemindaian ganda saat check-in | NFR-PF-005 |
| 🔴 3 | `ix_guest__name_trgm` | Pencarian nama saat tamu lupa membawa kode | BR-053 |
| 🔴 4 | `ix_outbox__unpublished` | Publisher worker, berjalan berkelanjutan | ADR-05 |
| 🔴 5 | `uq_payment_intent__idempotency` | Pemeriksaan idempotensi setiap transaksi | AD-2 |
| 🟠 6 | `ix_ticket_order__expiring_hold` | Pelepas penahanan kuota, tiap menit | BR-097 |
| 🟠 7 | `uxp_guest__event_phone` | Deduplikasi saat impor 1.000 baris | AC-010-1 |
| 🟠 8 | `ix_rsvp_response__event_status` | Statistik dasbor RSVP | NFR-PF-007 |
| 🟠 9 | `ix_notification_delivery__rate_limit` | Penegakan batas 5 pesan/hari | BR-137 |
| 🟡 10 | `ix_event__active_window` | Pemantauan sadar event | §17.4 SAD |
| 🟡 11 | `ix_template__published_browse` | Penelusuran katalog marketplace | FR-23-002 |
| 🟡 12 | `ix_certificate__verification_lookup` | Verifikasi publik sertifikat | FR-15-006 |

## 22.3 Indeks Parsial — Mengapa Dipakai Luas

Skema ini menggunakan indeks parsial jauh lebih banyak daripada biasanya. Alasannya spesifik pada karakteristik data Invitium: **hampir seluruh tabel didominasi baris yang sudah tidak aktif.**

Setelah dua tahun, sebuah instalasi akan memuat ratusan ribu event yang sudah selesai dan jutaan catatan check-in dari acara yang sudah lewat. Kueri operasional hanya menyentuh yang aktif. Indeks parsial memastikan struktur yang dibaca jalur panas tetap kecil dan tetap berada di memori.

| Indeks Parsial | Kondisi | Perkiraan Rasio Ukuran |
|---|---|---|
| `ix_ticket_order__expiring_hold` | `status IN ('held','pending_payment')` | < 1% dari total pesanan |
| `ix_outbox__unpublished` | `published_at IS NULL` | < 0,1% dari total pesan |
| `ix_event__archival_candidate` | `status='completed' AND archived_at IS NULL` | < 5% dari total event |
| `ix_guestbook__pending_queue` | `moderation_status IN ('pending','auto_held')` | < 10% dari total ucapan |
| `ix_checkin_record__unresolved_conflict` | `conflict_status = 'flagged'` | < 1% dari total catatan |

`ix_outbox__unpublished` adalah contoh paling ekstrem dan paling penting. Tanpa klausa parsial, indeks itu akan tumbuh seukuran seluruh riwayat pesan yang pernah diterbitkan, dan publisher — komponen yang paling tidak boleh melambat — akan melambat secara bertahap tanpa penyebab yang jelas.

## 22.4 Indeks yang Sengaja Tidak Dibuat

| Indeks yang Tidak Dibuat | Alasan |
|---|---|
| `workspace_id` tunggal pada tabel besar | IX-6; selektivitas rendah, tidak dipakai perencana kueri |
| `created_at` tunggal tanpa penyaring | Jarang dikueri sendirian; hampir selalu bersama `event_id` atau `workspace_id` |
| Indeks pada kolom `deleted_at` | Selalu muncul sebagai klausa parsial pada indeks lain, bukan sebagai indeks tersendiri |
| Indeks teks lengkap pada `guestbook_message` | Belum ada kebutuhan pencarian; `pg_trgm` pada nama tamu sudah mencukupi kebutuhan yang ada |
| Indeks pada seluruh kolom `jsonb` | Indeks GIN pada `jsonb` mahal untuk ditulis; hanya ditambahkan bila ada kueri terbukti |

---

# 23. Constraint Catalog

## 23.1 Pemetaan Business Rule ke Penegakan Database

| Business Rule | Penegakan | Objek | Tingkat |
|---|---|---|---|
| BR-001 satu identitas satu akun aktif | Unique parsial | `uxp_user_account__email_active`, `uxp_user_account__phone_active` | ✅ Database |
| BR-010 vertikal tidak berubah setelah publikasi | Trigger | `trg_event__vertical_immutable` | ✅ Database |
| BR-012 transisi status sah | Trigger | `trg_event__status_transition` | ✅ Database |
| BR-013 kelengkapan sebelum publikasi | CHECK | `ck_event__publishable_completeness` | ✅ Database |
| BR-016 hybrid wajib dua lokasi | CHECK | `ck_event__publishable_completeness` | ✅ Database |
| BR-018 pembatalan wajib beralasan | CHECK | `ck_event__cancellation_complete` | ✅ Database |
| BR-021 satu owner per event | Unique parsial | `uxp_event_role__single_owner` | ✅ Database |
| BR-023 kuota tier | Tabel + aplikasi | `billing.usage_counter` | 🟡 Campuran |
| BR-030 nama tamu wajib | CHECK | `ck_guest__name_present` | ✅ Database |
| BR-031 dedup telepon/surel per event | Unique parsial | `uxp_guest__event_phone`, `uxp_guest__event_email` | ✅ Database |
| BR-033 kuota pendamping | Trigger | `trg_rsvp__companion_quota` | ✅ Database |
| BR-042 batas waktu RSVP | Trigger | `trg_rsvp__deadline` | ✅ Database |
| BR-047 moderasi aktif bawaan | DEFAULT + CHECK | `moderation_status` | ✅ Database |
| BR-052 tiket tidak dipakai dua kali | Status + aplikasi | Pemeriksaan saat check-in | 🟠 Aplikasi (kendala luring) |
| BR-054 walk-in tanpa pendaftaran | Nullable FK | `checkin_record.guest_id` | ✅ Database |
| BR-055 konflik disimpan, bukan ditolak | Ketiadaan unique | Disengaja | ✅ Database |
| BR-057 pembatalan check-in beralasan | CHECK | `ck_checkin_record__revocation_complete` | ✅ Database |
| BR-061 rekening terverifikasi | CHECK | `ck_payout_account__verified_has_timestamp` | ✅ Database |
| BR-063 buku transaksi hanya-tambah | REVOKE + Trigger | `trg_ledger_entry__no_update` | ✅ Database |
| BR-064 nominal hadiah tidak terlihat tamu | RLS + API | Tidak ada constraint | 🟠 Aplikasi |
| BR-066 rincian biaya konsisten | CHECK | `ck_payment_intent__amount_balance` | ✅ Database |
| BR-068 batas nominal | CHECK | `ck_gift__amount_range` | ✅ Database |
| BR-075 satu tamu satu meja | UNIQUE | `uq_seat_assignment__layout_guest` | ✅ Database |
| BR-076 kapasitas meja | CHECK + Trigger | `ck_seating_table__within_capacity` | ✅ Database |
| BR-080 vendor tanpa akses kontak tamu | CHECK array | `ck_event_vendor__access_scope_allowed` | ✅ Database |
| BR-092 kuota kode promo | CHECK | `ck_discount_code__redemption_within_limit` | ✅ Database |
| BR-097 penahanan wajib berbatas waktu | CHECK | `ck_ticket_order__held_has_expiry` | ✅ Database |
| BR-098 kode tiket unik global | UNIQUE | `uq_ticket__code_hash` | ✅ Database |
| **BR-104 cegah kelebihan penjualan** | **CHECK + FOR UPDATE** | `ck_ticket_type__quota_not_exceeded` | ✅ **Database** |
| BR-107 sertifikat dapat diverifikasi | UNIQUE | `uq_certificate__verification_code` | ✅ Database |
| BR-108 pembatalan sertifikat permanen | UNIQUE menyeluruh | `uq_certificate__number` | ✅ Database |
| BR-115 minimal satu admin workspace | Trigger | `trg_workspace_member__min_admin` | ✅ Database |
| BR-127 laporan kampanye terkunci | Trigger | `trg_campaign_expense__closed_guard` | ✅ Database |
| BR-137 batas pesan harian | Index + aplikasi | `ix_notification_delivery__rate_limit` | 🟡 Campuran |
| BR-145 audit hanya-tambah | REVOKE | `platform.audit_log` | ✅ Database |
| BR-151 komunitas memilih-masuk | NOT NULL | `consent_granted_at` | ✅ Database |
| BR-155 kreator terverifikasi sebelum payout | CHECK | `ck_creator_profile__payout_requires_verification` | ✅ Database |
| BR-158 bagi hasil berimbang | CHECK | `ck_template_purchase__share_balance` | ✅ Database |
| **BR-161 lisensi template permanen** | **FK ke versi + RESTRICT** | `fk_template_purchase__version` | ✅ **Database** |
| BR-166 ulasan hanya dari pembeli | FK wajib + Trigger | `fk_vendor_review__lead`, `trg_vendor_review__booked_only` | ✅ Database |
| BR-176 tolak pelatihan AI | DEFAULT true | `ai_training_consent.is_opted_out` | ✅ Database |

**Ringkasan cakupan.** Dari 44 aturan yang dipetakan, 39 ditegakkan sepenuhnya di database, 3 bersifat campuran, dan 2 sepenuhnya di aplikasi. Dua yang terakhir — BR-052 dan BR-064 — dicatat secara eksplisit karena kendalanya nyata dan bukan kelalaian: pencegahan tiket ganda harus bekerja pada perangkat luring yang tidak dapat menghubungi database, dan pembatasan visibilitas nominal hadiah adalah keputusan penyajian yang tidak dapat dinyatakan sebagai constraint.

## 23.2 Definisi Trigger

Trigger dipakai hemat — hanya ketika aturan melibatkan lebih dari satu baris atau lebih dari satu tabel, sehingga `CHECK` tidak mungkin diterapkan.

```sql
-- BR-010: vertikal event tidak dapat diubah setelah publikasi
CREATE OR REPLACE FUNCTION event_core.enforce_vertical_immutable()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.published_at IS NOT NULL AND NEW.vertical <> OLD.vertical THEN
        RAISE EXCEPTION
            'BR-010: jenis event tidak dapat diubah setelah dipublikasikan';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_event__vertical_immutable
    BEFORE UPDATE ON event_core.event
    FOR EACH ROW EXECUTE FUNCTION event_core.enforce_vertical_immutable();
```

```sql
-- BR-012: transisi status hanya boleh mengikuti alur yang sah
CREATE OR REPLACE FUNCTION event_core.enforce_status_transition()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_allowed text[];
BEGIN
    IF NEW.status = OLD.status THEN
        RETURN NEW;
    END IF;

    v_allowed := CASE OLD.status
        WHEN 'draft'     THEN ARRAY['published']
        WHEN 'published' THEN ARRAY['ongoing','cancelled']
        WHEN 'ongoing'   THEN ARRAY['completed','cancelled']
        WHEN 'completed' THEN ARRAY['archived']
        ELSE ARRAY[]::text[]
    END;

    IF NOT (NEW.status = ANY(v_allowed)) THEN
        RAISE EXCEPTION
            'BR-012: transisi status % -> % tidak diperbolehkan',
            OLD.status, NEW.status;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_event__status_transition
    BEFORE UPDATE OF status ON event_core.event
    FOR EACH ROW EXECUTE FUNCTION event_core.enforce_status_transition();
```

```sql
-- BR-033: jumlah orang tidak boleh melampaui kuota pendamping tamu
CREATE OR REPLACE FUNCTION rsvp.enforce_companion_quota()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_quota smallint;
BEGIN
    IF NEW.attendance_status <> 'attending' THEN
        RETURN NEW;
    END IF;

    SELECT companion_quota INTO v_quota
      FROM guest_mgmt.guest
     WHERE id = NEW.guest_id;

    -- party_size mencakup tamu itu sendiri, karena itu kuota + 1
    IF NEW.party_size > v_quota + 1 THEN
        RAISE EXCEPTION
            'BR-033: jumlah orang (%) melampaui kuota yang tersedia (%)',
            NEW.party_size, v_quota + 1;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_rsvp__companion_quota
    BEFORE INSERT OR UPDATE ON rsvp.rsvp_response
    FOR EACH ROW EXECUTE FUNCTION rsvp.enforce_companion_quota();
```

```sql
-- BR-042: RSVP tamu ditolak setelah batas waktu; penyelenggara tetap boleh mencatat
CREATE OR REPLACE FUNCTION rsvp.enforce_rsvp_deadline()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_deadline timestamptz;
BEGIN
    IF NEW.source = 'organizer_manual' THEN
        RETURN NEW;
    END IF;

    SELECT rsvp_deadline_at INTO v_deadline
      FROM event_core.event
     WHERE id = NEW.event_id;

    IF v_deadline IS NOT NULL AND now() > v_deadline THEN
        RAISE EXCEPTION 'BR-042: batas waktu RSVP telah terlampaui';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_rsvp__deadline
    BEFORE INSERT OR UPDATE ON rsvp.rsvp_response
    FOR EACH ROW EXECUTE FUNCTION rsvp.enforce_rsvp_deadline();
```

```sql
-- BR-076: penghitung kursi terisi dijaga konsisten dengan penempatan nyata
CREATE OR REPLACE FUNCTION seating.sync_table_occupancy()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE seating.seating_table
           SET occupied_count = occupied_count + 1
         WHERE id = NEW.seating_table_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE seating.seating_table
           SET occupied_count = occupied_count - 1
         WHERE id = OLD.seating_table_id;
    ELSIF TG_OP = 'UPDATE' AND NEW.seating_table_id <> OLD.seating_table_id THEN
        UPDATE seating.seating_table
           SET occupied_count = occupied_count - 1
         WHERE id = OLD.seating_table_id;
        UPDATE seating.seating_table
           SET occupied_count = occupied_count + 1
         WHERE id = NEW.seating_table_id;
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_seat_assignment__sync_occupancy
    AFTER INSERT OR UPDATE OR DELETE ON seating.seat_assignment
    FOR EACH ROW EXECUTE FUNCTION seating.sync_table_occupancy();
```

Perhatikan bahwa trigger ini tidak memeriksa kapasitas — pemeriksaan itu dilakukan `ck_seating_table__within_capacity` pada tabel `seating_table`. Ketika trigger mencoba menaikkan `occupied_count` melampaui `capacity`, `CHECK` menolak pembaruan dan seluruh transaksi dibatalkan. Pembagian tanggung jawab ini disengaja: trigger menjaga sinkronisasi, constraint menjaga invarian.

```sql
-- BR-115: satu workspace wajib punya minimal satu admin aktif
CREATE OR REPLACE FUNCTION tenancy.enforce_minimum_admin()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_remaining integer;
BEGIN
    SELECT count(*) INTO v_remaining
      FROM tenancy.workspace_member
     WHERE workspace_id = COALESCE(NEW.workspace_id, OLD.workspace_id)
       AND workspace_role = 'admin'
       AND revoked_at IS NULL
       AND id <> COALESCE(NEW.id, OLD.id);

    IF v_remaining = 0
       AND (TG_OP = 'DELETE'
            OR NEW.revoked_at IS NOT NULL
            OR NEW.workspace_role <> 'admin') THEN
        RAISE EXCEPTION
            'BR-115: workspace wajib memiliki minimal satu admin aktif';
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_workspace_member__min_admin
    BEFORE UPDATE OR DELETE ON tenancy.workspace_member
    FOR EACH ROW EXECUTE FUNCTION tenancy.enforce_minimum_admin();
```

```sql
-- BR-127: kampanye yang sudah ditutup tidak menerima pengeluaran baru
CREATE OR REPLACE FUNCTION finance.guard_closed_campaign()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_status text;
BEGIN
    SELECT status INTO v_status
      FROM finance.contribution_campaign
     WHERE id = NEW.campaign_id;

    IF v_status <> 'open' THEN
        RAISE EXCEPTION
            'BR-127: kampanye berstatus % tidak dapat menerima pengeluaran baru',
            v_status;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_campaign_expense__closed_guard
    BEFORE INSERT OR UPDATE ON finance.campaign_expense
    FOR EACH ROW EXECUTE FUNCTION finance.guard_closed_campaign();
```

```sql
-- BR-166: ulasan hanya sah bila prospeknya benar-benar berujung transaksi
CREATE OR REPLACE FUNCTION vendor.enforce_reviewed_booking_only()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    v_status text;
BEGIN
    SELECT status INTO v_status
      FROM vendor.vendor_lead
     WHERE id = NEW.lead_id;

    IF v_status <> 'booked' THEN
        RAISE EXCEPTION
            'BR-166: ulasan hanya dapat ditulis untuk transaksi yang terlaksana';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_vendor_review__booked_only
    BEFORE INSERT ON vendor.vendor_review
    FOR EACH ROW EXECUTE FUNCTION vendor.enforce_reviewed_booking_only();
```

```sql
-- Kolom updated_at dikelola database, bukan aplikasi
CREATE OR REPLACE FUNCTION platform.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_event__touch
    BEFORE UPDATE ON event_core.event
    FOR EACH ROW EXECUTE FUNCTION platform.touch_updated_at();
```

## 23.3 Batas Penggunaan Trigger

Trigger sengaja dibatasi pada delapan aturan di atas. Alasannya jujur: trigger adalah logika tersembunyi. Ia tidak terlihat saat membaca kode aplikasi, sulit ditelusuri saat debugging, dan mengejutkan engineer baru.

Kriteria yang dipakai untuk memutuskan sebuah aturan layak menjadi trigger:

1. Aturan melibatkan baris lain atau tabel lain, sehingga `CHECK` tidak mungkin
2. Konsekuensi pelanggarannya berat — kehilangan uang, kehilangan akses, atau pelanggaran kepatuhan
3. Aturan wajib berlaku pada **seluruh** jalur penulisan, termasuk perbaikan manual

Aturan yang tidak memenuhi ketiganya ditegakkan di lapisan aplikasi, dan itu adalah pilihan yang benar. Menggeser terlalu banyak logika ke trigger menghasilkan database yang berperilaku dengan cara yang tidak dapat diprediksi dari membaca kode.

---

# 24. Partitioning

## 24.1 Koreksi terhadap DDR-13

DDR-13 menyebutkan partitioning pada "empat tabel bervolume ekstrem". Setelah menghitung proyeksi volume untuk horizon 24 bulan, angka itu terlalu tinggi. **Hanya dua tabel yang benar-benar membenarkan biayanya sekarang.** Koreksi ini dicatat di sini alih-alih menyembunyikannya, karena partitioning yang diterapkan tanpa kebutuhan adalah beban operasional permanen.

## 24.2 Proyeksi Volume 24 Bulan

Berdasarkan target SOM dalam Business Analysis (±50.000 event pada tahun ketiga):

| Tabel | Estimasi Baris / 24 bulan | Partitioning? | Alasan |
|---|---|---|---|
| `messaging.notification_delivery` | 150–400 juta | ✅ **Ya** | Setiap undangan, pengingat, dan notifikasi menghasilkan baris. Retensi berbasis waktu membuat `DROP PARTITION` jauh lebih murah daripada `DELETE` massal |
| `platform.audit_log` | 80–200 juta | ✅ **Ya** | Setiap perubahan keadaan tercatat. Retensi ≥ 12 bulan dengan penghapusan berkala |
| `checkin.checkin_record` | 5–15 juta | ❌ Belum | Volume masih nyaman untuk tabel tunggal dengan indeks parsial |
| `finance.ledger_entry` | 3–10 juta | ❌ Belum | Volume moderat; partitioning akan memperumit kueri rekonsiliasi lintas periode |
| `guest_mgmt.guest` | 15–40 juta | ❌ Belum | Kueri hampir selalu bercakupan satu event; indeks komposit sudah memadai |
| `platform.outbox_message` | Tinggi, tetapi **dihapus berkala** | ❌ Tidak | Baris terpublikasi dihapus; tabel tetap kecil secara permanen |

## 24.3 Strategi

Kedua tabel dipartisi berdasarkan rentang waktu bulanan:

```sql
-- Pembuatan partisi bulan berikutnya, dijalankan pekerjaan terjadwal
CREATE TABLE messaging.notification_delivery_2026_09
    PARTITION OF messaging.notification_delivery
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');

CREATE TABLE platform.audit_log_2026_09
    PARTITION OF platform.audit_log
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');

-- Penghapusan retensi menjadi operasi metadata, bukan penghapusan baris
DROP TABLE messaging.notification_delivery_2025_07;
```

| Aspek | Keputusan | Alasan |
|---|---|---|
| Granularitas | Bulanan | Harian menghasilkan ratusan partisi dan memperlambat perencanaan kueri; tahunan membuat penghapusan retensi terlalu kasar |
| Pembuatan partisi | Otomatis, 3 bulan di muka | Kegagalan menyisipkan karena partisi belum ada adalah insiden produksi yang mudah dicegah dan memalukan |
| Partisi bawaan | **Tidak dipakai** | Partisi bawaan menyembunyikan kegagalan pembuatan partisi; lebih baik gagal keras dan terlihat |
| Penghapusan | `DROP TABLE` per partisi | Operasi metadata dalam hitungan milidetik, dibandingkan `DELETE` jutaan baris yang menghasilkan beban pembersihan besar |

## 24.4 Konsekuensi yang Wajib Diterima

Partitioning bukan keputusan gratis, dan konsekuensinya bersifat permanen:

| Konsekuensi | Dampak |
|---|---|
| Kunci partisi wajib masuk kunci primer | `pk_notification_delivery (id, queued_at)` — tidak dapat diubah tanpa migrasi besar |
| Unique constraint global menjadi tidak mungkin | Keunikan hanya dapat dijamin dalam satu partisi |
| Kunci asing menuju tabel terpartisi terbatas | Karena itu `notification_delivery` tidak menjadi tujuan kunci asing dari tabel mana pun |
| Kueri tanpa kunci partisi memindai seluruh partisi | Seluruh kueri operasional wajib menyertakan penyaring waktu |

Poin ketiga adalah alasan mengapa `checkin.checkin_record` **tidak** dipartisi meski volumenya cukup besar: ia perlu menjadi tujuan kunci asing dan memerlukan `uq_checkin_record__event_client_id` yang unik secara global untuk idempotensi. Memartisinya akan mengorbankan jaminan idempotensi demi keuntungan performa yang belum dibutuhkan — pertukaran yang jelas merugikan.

---

# 25. Data Relationship Summary

## 25.1 Kardinalitas Relasi Utama

| Induk | Anak | Kardinalitas | Aksi Hapus | Alasan Aksi |
|---|---|---|---|---|
| `user_account` | `workspace` (personal) | 1 : 0..1 | RESTRICT | Pengguna dengan workspace tidak boleh terhapus begitu saja |
| `workspace` | `workspace_member` | 1 : N | CASCADE | Keanggotaan tidak bermakna tanpa workspace |
| `workspace` | `event` | 1 : N | RESTRICT | Mencegah kehilangan event akibat penghapusan workspace tak sengaja |
| `event` | `event_session` | 1 : N | CASCADE | Sesi adalah bagian tak terpisahkan dari event |
| `event` | `guest` | 1 : N | CASCADE | Tamu bercakupan event |
| `guest` | `invitation_token` | 1 : 0..1 aktif | CASCADE | Token tidak bermakna tanpa tamu |
| `guest` | `rsvp_response` | 1 : 0..1 | CASCADE | Satu tamu satu respons |
| `guest` | `checkin_record` | 1 : N | **SET NULL** | ⚠️ Catatan kehadiran bertahan meski tamu dihapus |
| `event` | `ticket_type` | 1 : N | CASCADE | Jenis tiket bercakupan event |
| `ticket_type` | `ticket_order_item` | 1 : N | RESTRICT | Jenis tiket yang sudah terjual tidak boleh dihapus |
| `ticket_order` | `ticket_order_item` | 1 : N | CASCADE | Baris pesanan bagian dari pesanan |
| `ticket_order_item` | `ticket` | 1 : N | RESTRICT | Tiket terbit adalah bukti; tidak boleh hilang |
| `payment_intent` | `ledger_entry` | 1 : N | RESTRICT | Catatan keuangan tidak pernah dihapus |
| `payment_intent` | `refund` | 1 : N | RESTRICT | Sama |
| `template` | `template_version` | 1 : N | RESTRICT | **Kunci BR-161** |
| `template_version` | `template_purchase` | 1 : N | RESTRICT | Lisensi pembeli wajib bertahan |
| `creator_profile` | `template` | 1 : N | RESTRICT | Kreator dengan template tidak dapat dihapus |
| `vendor_listing` | `vendor_lead` | 1 : N | CASCADE | Prospek bercakupan listing |
| `vendor_lead` | `vendor_review` | 1 : 0..1 | CASCADE | Ulasan terikat transaksi |
| `event` | `community` | 1 : 0..1 | SET NULL | Komunitas hidup lebih lama dari event asalnya |
| `community` | `community_member` | 1 : N | CASCADE | Keanggotaan bagian dari komunitas |

## 25.2 Tiga Pola Aksi Hapus dan Maknanya

| Pola | Kapan Dipakai | Contoh |
|---|---|---|
| **CASCADE** | Anak tidak bermakna tanpa induk; menghapus induk memang berarti menghapus anak | `event` → `guest`, `community` → `community_member` |
| **RESTRICT** | Anak adalah bukti atau kewajiban; penghapusan induk harus gagal | `payment_intent` → `ledger_entry`, `template_version` → `template_purchase` |
| **SET NULL** | Anak tetap bermakna meski induk hilang | `guest` → `checkin_record`, `event` → `community` |

**`guest` → `checkin_record` menggunakan SET NULL, dan ini disengaja.** Ketika seorang tamu menggunakan haknya untuk dihapus (BR-003), catatan bahwa seseorang hadir di acara itu tetap ada — tanpa identitasnya. Ini menyeimbangkan dua kewajiban yang tampak bertentangan: hak penghapusan data pribadi, dan integritas laporan kehadiran yang mungkin sudah diserahkan untuk pertanggungjawaban. Menggunakan CASCADE di sini akan mengubah angka kehadiran historis secara retroaktif setiap kali seorang tamu meminta penghapusan.

## 25.3 Relasi Lintas Schema

Relasi yang menembus batas modul dijaga seminimal mungkin (MR-1). Yang ada:

| Dari | Ke | Alasan Diizinkan |
|---|---|---|
| Seluruh schema | `tenancy.workspace` | Kunci penyewa universal (DDR-02) |
| Seluruh schema | `tenancy.user_account` | Referensi aktor |
| `ticketing`, `marketplace`, `billing`, `vendor` | `finance.payment_intent` | MR-6: seluruh modul finansial menulis melalui `finance` |
| `marketplace.creator_profile` | `finance.payout_account` | Payout kreator memakai infrastruktur finansial bersama |
| `ai.template_embedding` | `marketplace.template_version` | Embedding adalah turunan template |
| `certification`, `media` | `event_core.event` | Bercakupan event |

Relasi lintas schema yang **dilarang** dan tidak ada dalam skema: `marketplace` → `guest_mgmt`, `vendor` → `guest_mgmt`, dan `ai` → `guest_mgmt`. Ketiganya akan membuka jalur akses ke data pribadi tamu dari modul yang tidak berhak menyentuhnya.

---

# 26. Operasional & Migrasi

## 26.1 Prinsip Migrasi

| # | Prinsip | Alasan |
|---|---|---|
| MG-1 | Migrasi selalu maju; tidak ada skrip mundur | Skrip mundur jarang diuji dan hampir selalu salah saat dibutuhkan |
| MG-2 | Perubahan yang merusak dipecah menjadi beberapa penerapan | Tambah kolom → tulis ganda → salin data → pindah baca → hapus kolom lama |
| MG-3 | Index dibuat dengan `CONCURRENTLY` di produksi | Pembuatan index biasa mengunci tabel terhadap penulisan |
| MG-4 | Constraint baru ditambahkan `NOT VALID` lebih dahulu, divalidasi terpisah | Menghindari pemindaian tabel penuh yang mengunci |
| MG-5 | Migrasi dijalankan `invitium_migrator`, bukan peran aplikasi | Pemisahan hak akses |
| MG-6 | Tidak ada migrasi selama jendela event aktif | NFR-RL-010 |

```sql
-- Pola MG-4: menambah constraint tanpa mengunci tabel besar
ALTER TABLE guest_mgmt.guest
    ADD CONSTRAINT ck_guest__companion_quota_range
    CHECK (companion_quota BETWEEN 0 AND 50) NOT VALID;

ALTER TABLE guest_mgmt.guest
    VALIDATE CONSTRAINT ck_guest__companion_quota_range;
```

## 26.2 Retensi Data

| Data | Retensi | Mekanisme | Sumber |
|---|---|---|---|
| Event terarsip | 24 bulan setelah arsip | Penghapusan lunak → penghapusan permanen | BR-019 |
| Media galeri | Sesuai tier, minimum 12 bulan | `purge_after` + pekerjaan pembersihan | BR-071 |
| Riwayat notifikasi | 6 bulan | `DROP PARTITION` | — |
| Jejak audit | 12 bulan minimum; Enterprise dapat lebih | `DROP PARTITION` | BR-145, BR-146 |
| Buku transaksi | Sesuai kewajiban pelaporan; tidak dihapus | Anonimisasi, bukan penghapusan | BR-003, BR-063 |
| Data pengguna terhapus | 30 hari masa tenggang | Penghapusan lunak → permanen | BR-003 |
| Catatan check-in | Mengikuti retensi event | Kaskade dari event | — |
| Jejak generasi AI | 12 bulan | Penghapusan berkala | — |

## 26.3 Pencadangan & Pemulihan

| Aspek | Target | Sumber |
|---|---|---|
| Titik pemulihan (RPO) | ≤ 5 menit | NFR-RL-006 |
| Waktu pemulihan (RTO) | ≤ 1 jam | NFR-RL-005 |
| Metode | Pencadangan dasar berkala + arsip WAL berkelanjutan | — |
| Pengujian pemulihan | Triwulanan, ke lingkungan terpisah | NFR-RL-007 |
| Verifikasi | Pemeriksaan integritas otomatis pasca-pemulihan | — |

Pengujian pemulihan triwulanan bukan formalitas kepatuhan. Pencadangan yang tidak pernah dipulihkan adalah pencadangan yang belum terbukti ada, dan satu-satunya cara memastikan RTO ≤ 1 jam dapat dipenuhi adalah dengan benar-benar mengukurnya sebelum keadaan darurat datang.

## 26.4 Beban Musiman

CON-04 menyatakan beban puncak mencapai 3× beban normal pada Juni–Agustus dan November–Desember.

| Persiapan | Waktu | Tindakan |
|---|---|---|
| Uji beban 3× | 6 minggu sebelum musim | Jalankan pada replika berukuran produksi |
| Tinjau kueri lambat | 4 minggu sebelum | Periksa statistik kueri, tambah indeks bila terbukti perlu |
| Naikkan kapasitas replika baca | 2 minggu sebelum | Jalur baca undangan mendominasi trafik musim puncak |
| Bekukan perubahan skema | Sepanjang musim | Hanya perbaikan darurat |
| Pra-buat partisi | 3 bulan di muka | Tidak boleh gagal sisip karena partisi belum ada |

---

# 27. Risiko & Anti-Pattern

## 27.1 Risiko Utama

| Kode | Risiko | Dampak | Mitigasi | Sinyal Dini |
|---|---|---|---|---|
| RD-01 | **`SET` dipakai alih-alih `SET LOCAL` pada konteks penyewa** | 🔴 Fatal — kebocoran data antar penyewa | Pemeriksaan wajib dalam peninjauan kode; uji integrasi yang menegaskan isolasi pada koneksi terkumpul | Uji isolasi lolos secara tidak konsisten |
| RD-02 | **`workspace_id` terdenormalisasi menyimpang dari induknya** | 🔴 Tinggi — RLS menyaring salah | Kunci asing komposit (§21.6) pada seluruh tabel anak | Ketidakcocokan terdeteksi pemeriksaan berkala |
| RD-03 | **Kondisi balapan kuota tiket** | 🔴 Tinggi — kerugian finansial langsung | `CHECK` + `FOR UPDATE`; uji beban permintaan bersamaan sebelum Fase 2 | Kelebihan penjualan pada pengujian |
| RD-04 | **Kunci HMAC untuk hash kontak hilang** | 🔴 Tinggi — deduplikasi rusak permanen | Kelola kunci di sistem manajemen rahasia dengan pencadangan; rotasi memerlukan penghitungan ulang seluruh hash | — |
| RD-05 | **Indeks tumbuh melampaui memori pada musim puncak** | 🟠 Sedang | Indeks parsial (§22.3); pantau rasio pemanfaatan cache | Rasio cache turun bertahap |
| RD-06 | **Tabel outbox membengkak karena pembersihan gagal** | 🟠 Sedang — publisher melambat, event tertunda | Pantau jumlah baris outbox; peringatan bila melampaui ambang | Keterlambatan publikasi naik |
| RD-07 | **Partisi tidak terbuat sebelum bulan berikutnya** | 🟠 Sedang — kegagalan sisip di produksi | Pra-buat 3 bulan di muka; peringatan bila partisi terjauh < 30 hari | — |
| RD-08 | **Trigger menjadi tempat logika tersembunyi bertumpuk** | 🟡 Rendah | Batas tegas §23.3; penambahan trigger memerlukan peninjauan | Jumlah trigger bertambah tiap sprint |

## 27.2 Anti-Pattern yang Dilarang

| Anti-pattern | Mengapa berbahaya | Sebagai gantinya |
|---|---|---|
| **Modul membaca tabel schema modul lain** | Membunuh modularitas seketika dan tanpa peringatan (MR-1) | Public API modul atau domain event |
| **`ENUM` native untuk status** | Menghapus atau mengubah nilai memerlukan penulisan ulang tipe | `text` + `CHECK` (DDR-10) |
| **`jsonb` sebagai pengganti kolom** | Menghilangkan integritas referensial dan validasi tipe | Kolom bertipe; `jsonb` hanya untuk tiga kasus yang diizinkan (DDR-11) |
| **`float` untuk uang** | Kesalahan pembulatan yang tidak dapat dipulihkan | `numeric(20,4)` (DDR-05) |
| **`UNIQUE (event_id, guest_id)` pada `checkin_record`** | Membuang catatan kehadiran sah dari perangkat luring | Grup konflik + penyelesaian manusia (§11.2) |
| **Menghapus baris buku transaksi** | Menghancurkan jejak audit keuangan | Catatan penyeimbang (DDR-06) |
| **Menghapus `template_version` saat template ditarik** | Merusak lisensi permanen pembeli | `status = withdrawn`; baris versi bertahan (BR-161) |
| **Mengandalkan RLS sebagai satu-satunya isolasi** | Kesalahan konteks penyewa langsung membuka data | Tiga lapis penegakan (§21.1) |
| **Menyimpan nomor telepon tamu dalam bentuk terbaca di tabel bervolume besar** | Memperbesar dampak kebocoran tanpa manfaat sepadan | Enkripsi + hash terpisah (DDR-08) |
| **Menambah indeks "untuk berjaga-jaga"** | Memperlambat setiap penulisan tanpa memberi apa pun | IX-5; hanya dengan kueri nyata |
| **`SECURITY DEFINER` tanpa `SET search_path`** | Rentan manipulasi jalur pencarian skema | Selalu sertakan `SET search_path` (§21.5) |

---

## Catatan Penutup dari Database Architect

Tiga hal yang ingin saya tekankan sebelum skema ini dieksekusi.

**Pertama, satu constraint dalam dokumen ini bernilai lebih dari seluruh sisanya digabungkan: `ck_ticket_type__quota_not_exceeded`.** Dokumen arsitektur mengklaim invarian bisnis ditegakkan di lapisan penyimpanan, dan constraint sembilan kata itulah wujud klaim tersebut. Ia bekerja bahkan ketika logika aplikasi keliru, ketika seorang engineer menulis jalur penulisan baru dan lupa mengunci baris, dan ketika seseorang memperbaiki data secara manual pada pukul dua pagi. Pola yang sama layak diterapkan pada setiap invarian yang menyentuh uang — dan bila ragu apakah suatu aturan layak menjadi constraint, pertanyaannya sederhana: apakah pelanggarannya akan merugikan secara finansial atau hukum? Bila ya, ia milik database.

**Kedua, keputusan yang paling mungkin dipertanyakan adalah ketiadaan `UNIQUE (event_id, guest_id)` pada catatan check-in, dan saya ingin mempertahankannya secara eksplisit.** Naluri setiap arsitek database adalah menambahkan constraint itu. Menambahkannya akan membuat sistem membuang catatan kehadiran yang sah dari perangkat luring kedua — dan kehilangan itu bersifat permanen serta tidak terdeteksi. Prinsip yang berlaku di seluruh desain sinkronisasi luring: kehilangan data lebih buruk daripada duplikasi data. Bila kelak seseorang mengusulkan menambahkan constraint tersebut karena "datanya kotor", bagian §11.2 ditulis untuk percakapan itu.

**Ketiga, risiko terbesar dalam dokumen ini bukan pada skema, melainkan pada satu kata dalam kode aplikasi.** RD-01 — penggunaan `SET` alih-alih `SET LOCAL` untuk konteks penyewa — adalah kesalahan yang tidak akan terdeteksi pengujian biasa, tidak akan muncul pada beban rendah, dan akan memunculkan dirinya sebagai kebocoran data antar penyewa pada hari trafik tinggi ketika koneksi benar-benar digunakan bersama. Seluruh arsitektur multi-tenant dalam dokumen ini bertumpu pada satu kata itu ditulis dengan benar. Saya sarankan menulis uji integrasi yang secara spesifik menegaskan isolasi bertahan pada koneksi yang dikembalikan ke pool, dan menjalankannya di setiap integrasi — bukan sekali saat pembangunan awal.

---

*Dokumen ini bersifat hidup. Setiap keputusan disertai kondisi pembatalan, dan §24.1 adalah contoh bahwa peninjauan ulang memang dijalankan, bukan sekadar dijanjikan.*
