# Software Requirement Specification (SRS)
## Invitium — Platform Digital Event & Community

| Atribut | Nilai |
|---|---|
| **Dokumen** | Software Requirement Specification |
| **Produk** | Invitium v1.0 |
| **Versi Dokumen** | 1.0 |
| **Tanggal** | Juli 2026 |
| **Status** | Draft for Review |
| **Disusun oleh** | Senior System Analyst |
| **Cakupan** | Seluruh platform, Fase 0–4 |
| **Dokumen Induk** | Invitium Business Analysis v1.0 |

---

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
2. [Deskripsi Umum Sistem](#2-deskripsi-umum-sistem)
3. [User Role & Matriks Hak Akses](#3-user-role--matriks-hak-akses)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [User Story](#6-user-story)
7. [Use Case](#7-use-case)
8. [Acceptance Criteria](#8-acceptance-criteria)
9. [Feature Priority — MoSCoW](#9-feature-priority--moscow)
10. [Activity Diagram](#10-activity-diagram)
11. [Sequence Diagram](#11-sequence-diagram)
12. [Business Rule](#12-business-rule)
13. [Traceability Matrix](#13-traceability-matrix)
14. [Out of Scope & Open Issues](#14-out-of-scope--open-issues)

---

# 1. Pendahuluan

## 1.1 Tujuan Dokumen

Dokumen ini mendefinisikan kebutuhan fungsional dan non-fungsional platform Invitium secara lengkap untuk Fase 0 hingga Fase 4 sebagaimana ditetapkan dalam Business Analysis v1.0. Dokumen ini menjadi acuan bersama bagi:

| Pemangku Kepentingan | Penggunaan Dokumen |
|---|---|
| Product Manager | Validasi cakupan, prioritisasi backlog |
| Tim Engineering | Dasar perancangan teknis dan estimasi |
| Tim QA | Sumber kasus uji dan kriteria penerimaan |
| Tim UX/UI | Konteks alur dan aturan interaksi |
| Manajemen & Investor | Bukti kematangan perencanaan produk |
| Vendor / Mitra Integrasi | Definisi antarmuka dan tanggung jawab |

## 1.2 Cakupan Produk

**Termasuk dalam cakupan SRS ini:**

- Seluruh modul fungsional Fase 0–4: undangan, tamu, RSVP, ticketing, pembayaran, check-in, dokumentasi, sertifikat, kolaborasi tim, komunitas, marketplace, analitik, administrasi, dan kepatuhan.
- Dukungan 12 vertikal event: Wedding, Birthday, Aqiqah, Seminar, Webinar, Workshop, Company Gathering, Reuni, Sekolah, Universitas, Organisasi, Pemerintahan.
- Antarmuka pengguna web (responsif) dan aplikasi mobile untuk operasional hari-H.
- Segmen B2C, B2B, dan B2G.

**Tidak termasuk dalam cakupan:** lihat [Bagian 14](#14-out-of-scope--open-issues).

> ⚠️ **Catatan kedalaman.** Dokumen ini mencakup Fase 0–4 sesuai permintaan. Konsekuensinya, modul Fase 0–2 dispesifikasikan pada tingkat *implementation-ready*, sedangkan modul Fase 3–4 dispesifikasikan pada tingkat *intent-level* — cukup untuk perencanaan arsitektur dan estimasi kasar, tetapi **belum cukup untuk langsung dieksekusi**. Requirement berlabel `[INTENT]` wajib dielaborasi menjadi SRS turunan sebelum masuk sprint planning. Ini disengaja: menuliskan detail eksekusi untuk fitur yang baru dibangun 3 tahun lagi menghasilkan spesifikasi yang sudah usang sebelum dipakai.

## 1.3 Definisi, Akronim, dan Singkatan

| Istilah | Definisi |
|---|---|
| **Event** | Entitas utama sistem; satu penyelenggaraan acara dengan tanggal, lokasi, dan daftar tamu |
| **Event Owner** | Pengguna yang membuat dan memiliki otoritas penuh atas sebuah event |
| **Guest** | Individu yang diundang ke sebuah event; dapat memiliki atau tidak memiliki akun |
| **Invitation Link** | Tautan unik per tamu yang menampilkan undangan terpersonalisasi |
| **RSVP** | Konfirmasi kehadiran tamu (*Répondez s'il vous plaît*) |
| **Check-in** | Proses verifikasi kehadiran fisik tamu di lokasi acara |
| **Angpao Digital** | Pemberian uang dari tamu kepada penyelenggara melalui kanal pembayaran digital |
| **Workspace** | Ruang kerja organisasi yang menaungi beberapa event dan anggota tim |
| **Template** | Rancangan undangan/sertifikat siap pakai yang dapat dikustomisasi |
| **Creator** | Desainer pihak ketiga yang memasok template ke marketplace |
| **Community Space** | Ruang interaksi berkelanjutan yang lahir dari sebuah event |
| **Tier** | Tingkat langganan (Gratis, Basic, Pro, Premium, Team, Business, Enterprise) |
| **RBAC** | *Role-Based Access Control* — kontrol akses berbasis peran |
| **SSO** | *Single Sign-On* |
| **SLA** | *Service Level Agreement* |
| **FR / NFR** | *Functional / Non-Functional Requirement* |
| **AC** | *Acceptance Criteria* |
| **BR** | *Business Rule* |
| **UC** | *Use Case* |
| **US** | *User Story* |

## 1.4 Konvensi Penomoran

| Prefiks | Arti | Contoh |
|---|---|---|
| `FR-XX-NNN` | Functional Requirement, modul XX | `FR-06-003` |
| `NFR-CC-NNN` | Non-Functional Requirement, kategori CC | `NFR-PF-002` |
| `US-XXX` | User Story | `US-014` |
| `UC-XXX` | Use Case | `UC-007` |
| `AC-XXX-N` | Acceptance Criteria | `AC-014-3` |
| `BR-XXX` | Business Rule | `BR-021` |
| `ROLE-XX` | User Role | `ROLE-02` |

**Kata kunci tingkat kewajiban** mengikuti RFC 2119:

| Kata | Arti |
|---|---|
| **WAJIB** (*shall/must*) | Kebutuhan absolut; sistem tidak dapat dirilis tanpanya |
| **SEBAIKNYA** (*should*) | Sangat dianjurkan; penyimpangan harus dijustifikasi tertulis |
| **DAPAT** (*may*) | Opsional; bergantung pada ketersediaan sumber daya |

## 1.5 Referensi

| Ref | Dokumen |
|---|---|
| REF-01 | Invitium Business Analysis v1.0 (Juli 2026) |
| REF-02 | IEEE 830-1998 — Recommended Practice for SRS |
| REF-03 | UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi |
| REF-04 | WCAG 2.1 Level AA — Web Content Accessibility Guidelines |
| REF-05 | Ketentuan penyelenggara sistem pembayaran (QRIS/BI) |

---

# 2. Deskripsi Umum Sistem

## 2.1 Perspektif Produk

Invitium adalah sistem baru yang berdiri sendiri (*greenfield*), bukan pengganti sistem lama. Sistem berinteraksi dengan sejumlah pihak eksternal sebagaimana digambarkan pada diagram konteks berikut.

### Diagram Konteks — Mermaid

```mermaid
graph TB
    subgraph EXT_USER["Aktor Manusia"]
        A1["Event Owner"]
        A2["Guest"]
        A3["Team Member"]
        A4["Creator"]
        A5["Vendor"]
        A6["Platform Admin"]
    end

    SYS(("INVITIUM<br/>Platform"))

    subgraph EXT_SYS["Sistem Eksternal"]
        E1["Payment Gateway<br/>QRIS / VA / E-Wallet"]
        E2["Messaging Provider<br/>WhatsApp / SMS / Email"]
        E3["Identity Provider<br/>Google / SSO Korporat"]
        E4["Meeting Platform<br/>Webinar Hybrid"]
        E5["Print Partner<br/>Cetak Fisik"]
        E6["Maps Provider<br/>Lokasi & Rute"]
    end

    A1 -->|kelola event| SYS
    A2 -->|RSVP, check-in, angpao| SYS
    A3 -->|kolaborasi| SYS
    A4 -->|unggah template| SYS
    A5 -->|kelola listing| SYS
    A6 -->|moderasi, konfigurasi| SYS

    SYS <-->|transaksi & settlement| E1
    SYS -->|kirim undangan & notifikasi| E2
    SYS <-->|autentikasi| E3
    SYS <-->|jadwal & kehadiran daring| E4
    SYS -->|order cetak| E5
    SYS -->|geocoding & peta| E6
```

### Diagram Konteks — PlantUML

```plantuml
@startuml
!define RECTANGLE class
left to right direction
skinparam packageStyle rectangle

actor "Event Owner"   as A1
actor "Guest"         as A2
actor "Team Member"   as A3
actor "Creator"       as A4
actor "Vendor"        as A5
actor "Platform Admin" as A6

rectangle "INVITIUM PLATFORM" as SYS

rectangle "Payment Gateway"    as E1
rectangle "Messaging Provider" as E2
rectangle "Identity Provider"  as E3
rectangle "Meeting Platform"   as E4
rectangle "Print Partner"      as E5
rectangle "Maps Provider"      as E6

A1 --> SYS : kelola event
A2 --> SYS : RSVP, check-in, angpao
A3 --> SYS : kolaborasi
A4 --> SYS : unggah template
A5 --> SYS : kelola listing
A6 --> SYS : moderasi, konfigurasi

SYS <--> E1 : transaksi & settlement
SYS --> E2  : kirim undangan & notifikasi
SYS <--> E3 : autentikasi
SYS <--> E4 : jadwal & kehadiran daring
SYS --> E5  : order cetak
SYS --> E6  : geocoding & peta
@enduml
```

## 2.2 Peta Modul Sistem

| Kode | Modul | Fase | Tingkat Spesifikasi |
|---|---|---|---|
| MOD-01 | Account & Identity | 0 | Implementation-ready |
| MOD-02 | Event Management | 0 | Implementation-ready |
| MOD-03 | Template & Design Studio | 0 | Implementation-ready |
| MOD-04 | Guest Management | 0 | Implementation-ready |
| MOD-05 | Invitation & Distribution | 0 | Implementation-ready |
| MOD-06 | RSVP | 0 | Implementation-ready |
| MOD-07 | Guestbook & Wishes | 0 | Implementation-ready |
| MOD-08 | Check-in & On-site Operations | 1 | Implementation-ready |
| MOD-09 | Digital Gift (Angpao) | 1 | Implementation-ready |
| MOD-10 | Gallery & Documentation | 1 | Implementation-ready |
| MOD-11 | Seating Management | 1 | Implementation-ready |
| MOD-12 | Vendor Collaboration | 1 | Implementation-ready |
| MOD-13 | Subscription & Billing | 1 | Implementation-ready |
| MOD-14 | Ticketing & Payment | 2 | Implementation-ready |
| MOD-15 | Certificate & Attendance | 2 | Implementation-ready |
| MOD-16 | Team Workspace (B2B) | 2 | Implementation-ready |
| MOD-17 | Hybrid & Online Event | 2 | Implementation-ready |
| MOD-18 | Contribution & Fundraising | 2 | Implementation-ready |
| MOD-19 | Analytics & Reporting | 2 | Implementation-ready |
| MOD-20 | Notification & Communication | 0–2 | Implementation-ready |
| MOD-21 | Enterprise & Compliance | 3 | `[INTENT]` |
| MOD-22 | Community Space & Membership | 3 | `[INTENT]` |
| MOD-23 | Creator Marketplace | 3–4 | `[INTENT]` |
| MOD-24 | Vendor Marketplace | 3–4 | `[INTENT]` |
| MOD-25 | Platform Administration | 0–4 | Implementation-ready |
| MOD-26 | Localization & Regional | 4 | `[INTENT]` |
| MOD-27 | AI Assistance | 4 | `[INTENT]` |

## 2.3 Karakteristik Pengguna

| Karakteristik | Implikasi Requirement |
|---|---|
| Sebagian besar pengguna B2C adalah **pengguna sekali pakai** tanpa pelatihan | Antarmuka wajib *self-explanatory*; tidak boleh mengasumsikan pengetahuan sebelumnya |
| Literasi digital sangat beragam | Wajib tersedia alur terpandu (*wizard*) selain alur bebas |
| Mayoritas akses melalui perangkat mobile | Desain wajib *mobile-first*, bukan sekadar responsif |
| Tamu mengakses undangan **tanpa akun** | Alur tamu wajib bebas registrasi |
| Kondisi jaringan di lokasi acara sering buruk | Operasional hari-H wajib berfungsi *offline* |
| Pengguna B2G bekerja dalam kerangka pertanggungjawaban formal | Wajib tersedia jejak audit dan laporan yang dapat dicetak |

## 2.4 Batasan (Constraints)

| Kode | Batasan | Dampak |
|---|---|---|
| CON-01 | Pengiriman pesan WhatsApp tunduk pada kebijakan dan tarif penyedia resmi | Biaya variabel; wajib ada kanal alternatif |
| CON-02 | Transaksi pembayaran tunduk pada regulasi penyelenggara sistem pembayaran | Wajib rekonsiliasi dan pelaporan sesuai ketentuan |
| CON-03 | Data pribadi tunduk pada UU PDP | Wajib persetujuan eksplisit, hak hapus, dan retensi terbatas |
| CON-04 | Beban puncak musiman (Juni–Agustus, November–Desember) | Arsitektur wajib elastis; uji beban wajib pada 3× beban normal |
| CON-05 | Event bersifat *irreversible* — tidak ada kesempatan kedua | Toleransi kegagalan hari-H mendekati nol |
| CON-06 | Instansi pemerintah dapat mensyaratkan residensi data di dalam negeri | Arsitektur wajib mendukung penempatan data regional |

## 2.5 Asumsi dan Ketergantungan

| Kode | Asumsi | Risiko jika salah |
|---|---|---|
| ASM-01 | Penyedia pesan resmi tetap dapat diakses dengan tarif yang layak | Kanal distribusi utama hilang → dampak fatal |
| ASM-02 | Tamu bersedia membuka tautan undangan digital | Adopsi rendah → nilai produk runtuh |
| ASM-03 | Penyelenggara memiliki daftar kontak tamu dalam bentuk digital | Beban input manual tinggi → *drop-off* di onboarding |
| ASM-04 | Pembayaran digital diterima luas oleh tamu | Modul angpao & ticketing kurang termanfaatkan |
| ASM-05 | Perangkat panitia di lokasi memiliki kamera untuk pemindaian | Perlu alternatif check-in manual |

---

# 3. User Role & Matriks Hak Akses

## 3.1 Daftar Peran

| Kode | Peran | Deskripsi | Autentikasi | Segmen |
|---|---|---|---|---|
| ROLE-01 | **Guest (Anonim)** | Penerima undangan tanpa akun; mengakses via tautan unik | Token tautan | Semua |
| ROLE-02 | **Registered User** | Pengguna terdaftar; dapat membuat event | Akun | B2C |
| ROLE-03 | **Event Owner** | Pemilik penuh sebuah event | Akun | Semua |
| ROLE-04 | **Event Co-Host** | Mitra penyelenggara dengan hak setara kecuali penghapusan & penagihan | Akun | Semua |
| ROLE-05 | **Event Editor** | Menyunting konten dan data tamu; tidak dapat mempublikasikan atau mengakses keuangan | Akun | B2B |
| ROLE-06 | **Event Viewer** | Akses baca saja atas dashboard event | Akun | B2B |
| ROLE-07 | **Usher / Panitia Lapangan** | Melakukan check-in tamu di lokasi | Akun atau kode perangkat | Semua |
| ROLE-08 | **Finance Officer** | Mengakses data transaksi, angpao, tiket, dan laporan keuangan | Akun | B2B/B2G |
| ROLE-09 | **Vendor Collaborator** | Vendor yang diundang ke satu event; akses terbatas pada tugas dan rundown | Undangan terbatas | B2C/B2B |
| ROLE-10 | **Workspace Admin** | Mengelola organisasi, anggota, penagihan, dan brand kit | Akun / SSO | B2B/B2G |
| ROLE-11 | **Workspace Member** | Anggota organisasi; membuat event dalam workspace | Akun / SSO | B2B/B2G |
| ROLE-12 | **Creator** | Pemasok template ke marketplace | Akun terverifikasi | Ekosistem |
| ROLE-13 | **Vendor Merchant** | Penyedia jasa dengan listing di marketplace | Akun terverifikasi | Ekosistem |
| ROLE-14 | **Community Member** | Anggota ruang komunitas pasca-acara | Akun | Fase 3 |
| ROLE-15 | **Community Moderator** | Mengelola konten dan keanggotaan komunitas | Akun | Fase 3 |
| ROLE-16 | **Platform Support** | Tim dukungan; akses baca data pengguna untuk troubleshooting | Akun internal + MFA | Internal |
| ROLE-17 | **Platform Admin** | Administrasi penuh, moderasi, konfigurasi sistem | Akun internal + MFA | Internal |
| ROLE-18 | **Compliance Auditor** | Akses baca jejak audit; tidak dapat mengubah data | Akun internal + MFA | Internal |

## 3.2 Matriks Hak Akses (RBAC)

Legenda: **C** = Create · **R** = Read · **U** = Update · **D** = Delete · **X** = Execute · **—** = Tidak ada akses

| Objek / Aksi | 01 Guest | 03 Owner | 04 Co-Host | 05 Editor | 06 Viewer | 07 Usher | 08 Finance | 09 Vendor | 10 WS Admin | 17 Plat. Admin |
|---|---|---|---|---|---|---|---|---|---|---|
| Event (metadata) | — | CRUD | RU | RU | R | R | R | R | CRUD | RUD |
| Publikasi event | — | X | X | — | — | — | — | — | X | X |
| Hapus event | — | D | — | — | — | — | — | — | D | D |
| Desain undangan | R | CRUD | CRUD | CRUD | R | — | — | — | CRUD | R |
| Daftar tamu | — | CRUD | CRUD | CRUD | R | R | R | — | CRUD | R* |
| Data pribadi tamu | Milik sendiri | CRUD | CRUD | RU | — | R | — | — | CRUD | R* |
| Kirim undangan | — | X | X | — | — | — | — | — | X | — |
| RSVP | CU (milik sendiri) | RU | RU | RU | R | R | — | — | RU | R |
| Check-in | — | X | X | — | R | X | — | — | X | — |
| Angpao / transaksi | C | R | R | — | — | — | RX | — | R | R* |
| Tiket & harga | R | CRUD | CRUD | — | R | R | R | — | CRUD | R |
| Refund | — | X | — | — | — | — | X | — | X | X |
| Laporan keuangan | — | R | R | — | — | — | RX | — | R | R* |
| Galeri & dokumentasi | CR | CRUD | CRUD | CRUD | R | — | — | R | CRUD | RD* |
| Buku tamu / ucapan | C | RUD | RUD | RUD | R | — | — | — | RUD | RD* |
| Seating chart | R (milik sendiri) | CRUD | CRUD | CRUD | R | R | — | — | CRUD | — |
| Rundown & tugas vendor | — | CRUD | CRUD | CRUD | R | R | — | RU | CRUD | — |
| Sertifikat | R (milik sendiri) | CRUD | CRUD | CRUD | R | — | — | — | CRUD | — |
| Anggota workspace | — | — | — | — | — | — | — | — | CRUD | RUD |
| Brand kit organisasi | — | R | R | R | R | — | — | — | CRUD | — |
| Langganan & penagihan | — | RX | — | — | — | — | R | — | RX | RUX |
| Jejak audit | — | R | — | — | — | — | R | — | R | R |
| Moderasi konten platform | — | — | — | — | — | — | — | — | — | X |

\* Akses Platform Admin ke data pengguna **WAJIB** tercatat dalam jejak audit dan memerlukan justifikasi tiket dukungan (lihat BR-045).

## 3.3 Prinsip Otorisasi

| Kode | Prinsip |
|---|---|
| AUTH-01 | Sistem **WAJIB** menerapkan *least privilege* — peran hanya memperoleh hak minimum yang dibutuhkan |
| AUTH-02 | Peran **WAJIB** dievaluasi dalam konteks event, bukan global; satu pengguna dapat menjadi Owner di event A dan Viewer di event B |
| AUTH-03 | Hak akses Guest **WAJIB** terikat pada token tautan yang unik, tidak dapat ditebak, dan dapat dicabut |
| AUTH-04 | Peran finansial (ROLE-08) **WAJIB** terpisah dari peran konten untuk menjaga pemisahan tugas |
| AUTH-05 | Peran internal (ROLE-16 s.d. 18) **WAJIB** menggunakan autentikasi multi-faktor |
| AUTH-06 | Setiap perubahan peran **WAJIB** tercatat dalam jejak audit dengan aktor, waktu, dan nilai sebelum-sesudah |

---

# 4. Functional Requirements

**Format:** setiap requirement memuat ID, deskripsi, prioritas MoSCoW, fase, dan referensi aturan bisnis terkait.

Legenda prioritas: **M** = Must · **S** = Should · **C** = Could · **W** = Won't (fase ini)

---

## MOD-01 — Account & Identity

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-01-001 | Sistem **WAJIB** memungkinkan registrasi menggunakan nomor telepon atau alamat email | M | 0 | BR-001 |
| FR-01-002 | Sistem **WAJIB** menyediakan registrasi/masuk melalui penyedia identitas pihak ketiga | M | 0 | — |
| FR-01-003 | Sistem **WAJIB** memverifikasi kepemilikan nomor telepon atau email melalui kode sekali pakai | M | 0 | BR-002 |
| FR-01-004 | Sistem **WAJIB** memungkinkan pengguna memulihkan akses akun tanpa bantuan dukungan | M | 0 | — |
| FR-01-005 | Sistem **WAJIB** memungkinkan pengguna menyunting profil (nama, foto, kontak, preferensi bahasa) | M | 0 | — |
| FR-01-006 | Sistem **WAJIB** memungkinkan pengguna menghapus akun beserta seluruh data pribadinya | M | 0 | BR-003, BR-004 |
| FR-01-007 | Sistem **WAJIB** mencatat persetujuan pengguna atas syarat layanan dan kebijakan privasi beserta versi dan waktunya | M | 0 | BR-005 |
| FR-01-008 | Sistem **SEBAIKNYA** memungkinkan pengguna mengaktifkan autentikasi dua faktor | S | 1 | — |
| FR-01-009 | Sistem **WAJIB** menampilkan daftar sesi aktif dan memungkinkan pencabutan sesi | S | 2 | — |
| FR-01-010 | Sistem **WAJIB** mendukung SSO korporat untuk organisasi tier Enterprise | M | 3 | BR-006 |
| FR-01-011 | Sistem **WAJIB** memungkinkan pengguna mengunduh seluruh datanya dalam format portabel | M | 2 | BR-004 |
| FR-01-012 | Sistem **WAJIB** mengunci akun sementara setelah sejumlah percobaan masuk gagal berturut-turut | M | 0 | BR-007 |

---

## MOD-02 — Event Management

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-02-001 | Sistem **WAJIB** memungkinkan pengguna membuat event baru dengan memilih salah satu dari 12 jenis vertikal | M | 0 | BR-010 |
| FR-02-002 | Sistem **WAJIB** menyesuaikan bidang isian, template, dan modul yang ditawarkan berdasarkan jenis event yang dipilih | M | 0 | BR-011 |
| FR-02-003 | Sistem **WAJIB** menyediakan alur terpandu bertahap untuk pembuatan event pertama | M | 0 | — |
| FR-02-004 | Sistem **WAJIB** menyimpan perubahan secara otomatis tanpa aksi eksplisit dari pengguna | M | 0 | — |
| FR-02-005 | Sistem **WAJIB** mendukung status event: Draft, Published, Ongoing, Completed, Archived, Cancelled | M | 0 | BR-012 |
| FR-02-006 | Sistem **WAJIB** memvalidasi kelengkapan data minimum sebelum event dapat dipublikasikan | M | 0 | BR-013 |
| FR-02-007 | Sistem **WAJIB** memungkinkan pengaturan tanggal, waktu mulai-selesai, dan zona waktu event | M | 0 | BR-014 |
| FR-02-008 | Sistem **WAJIB** mendukung event dengan beberapa sesi/rangkaian acara dalam satu event induk | M | 1 | BR-015 |
| FR-02-009 | Sistem **WAJIB** memungkinkan penetapan lokasi berupa alamat, titik peta, dan tautan rute | M | 0 | — |
| FR-02-010 | Sistem **WAJIB** mendukung format event: Onsite, Online, dan Hybrid | M | 2 | BR-016 |
| FR-02-011 | Sistem **WAJIB** memungkinkan penyusunan rundown/susunan acara | S | 1 | — |
| FR-02-012 | Sistem **WAJIB** memungkinkan duplikasi event beserta seluruh konfigurasinya | M | 2 | BR-017 |
| FR-02-013 | Sistem **WAJIB** memungkinkan penyimpanan event sebagai template organisasi | S | 2 | — |
| FR-02-014 | Sistem **WAJIB** memungkinkan pembatalan event dan pemberitahuan otomatis kepada seluruh tamu terdaftar | M | 1 | BR-018 |
| FR-02-015 | Sistem **WAJIB** mengarsipkan event secara otomatis setelah periode tertentu pasca pelaksanaan | S | 1 | BR-019 |
| FR-02-016 | Sistem **WAJIB** menampilkan dasbor ringkasan event: jumlah tamu, tingkat konfirmasi, dan hitung mundur | M | 0 | — |
| FR-02-017 | Sistem **WAJIB** memungkinkan pengaturan privasi event: publik, tertaut, atau privat | M | 0 | BR-020 |
| FR-02-018 | Sistem **WAJIB** memungkinkan penambahan kolaborator dengan peran tertentu | M | 1 | BR-021 |
| FR-02-019 | Sistem **WAJIB** memelihara riwayat perubahan event beserta pelakunya | S | 2 | BR-022 |
| FR-02-020 | Sistem **WAJIB** memberlakukan batas jumlah event aktif dan tamu sesuai tier langganan | M | 1 | BR-023 |

---

## MOD-03 — Template & Design Studio

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-03-001 | Sistem **WAJIB** menyediakan galeri template yang dapat difilter berdasarkan jenis event, gaya, warna, dan tier | M | 0 | — |
| FR-03-002 | Sistem **WAJIB** memungkinkan pratinjau template dengan data contoh tanpa memerlukan registrasi | M | 0 | BR-025 |
| FR-03-003 | Sistem **WAJIB** menyediakan penyunting visual untuk mengubah teks, warna, foto, dan tata letak | M | 0 | — |
| FR-03-004 | Sistem **WAJIB** menampilkan pratinjau langsung yang merepresentasikan hasil akhir secara akurat | M | 0 | — |
| FR-03-005 | Sistem **WAJIB** memungkinkan unggah media (foto, video pendek, audio latar) dengan batas ukuran per tier | M | 0 | BR-026 |
| FR-03-006 | Sistem **WAJIB** menerapkan tanda air platform pada undangan yang dibuat pada tier gratis | M | 0 | BR-027 |
| FR-03-007 | Sistem **WAJIB** menyediakan blok konten modular: sambutan, profil, galeri, lokasi, rundown, hitung mundur, RSVP, hadiah | M | 0 | — |
| FR-03-008 | Sistem **WAJIB** memungkinkan pengguna mengaktifkan atau menonaktifkan setiap blok konten | M | 0 | — |
| FR-03-009 | Sistem **WAJIB** memastikan hasil desain tampil dengan benar pada perangkat mobile dan desktop | M | 0 | NFR-US-003 |
| FR-03-010 | Sistem **SEBAIKNYA** menyediakan riwayat versi desain dan kemampuan mengembalikan ke versi sebelumnya | S | 1 | — |
| FR-03-011 | Sistem **WAJIB** memungkinkan penerapan brand kit organisasi (logo, palet warna, tipografi) secara terkunci | M | 2 | BR-028 |
| FR-03-012 | Sistem **WAJIB** mendukung template sertifikat dengan bidang data dinamis | M | 2 | — |
| FR-03-013 | Sistem **DAPAT** menyediakan saran desain berbasis kecerdasan buatan `[INTENT]` | C | 4 | — |
| FR-03-014 | Sistem **DAPAT** menyediakan bantuan penulisan naskah undangan berbasis kecerdasan buatan `[INTENT]` | C | 4 | BR-029 |

---

## MOD-04 — Guest Management

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-04-001 | Sistem **WAJIB** memungkinkan penambahan tamu satu per satu secara manual | M | 0 | — |
| FR-04-002 | Sistem **WAJIB** memungkinkan impor massal daftar tamu dari berkas lembar sebar | M | 0 | BR-030 |
| FR-04-003 | Sistem **WAJIB** memandu pemetaan kolom saat impor dan menampilkan pratinjau sebelum konfirmasi | M | 0 | — |
| FR-04-004 | Sistem **WAJIB** mendeteksi dan menandai duplikasi tamu berdasarkan nomor telepon atau email | M | 0 | BR-031 |
| FR-04-005 | Sistem **WAJIB** melaporkan baris yang gagal diimpor beserta alasannya, tanpa membatalkan baris yang berhasil | M | 0 | BR-032 |
| FR-04-006 | Sistem **WAJIB** memungkinkan pengelompokan tamu berdasarkan kategori yang ditentukan pengguna | M | 0 | — |
| FR-04-007 | Sistem **WAJIB** memungkinkan penetapan jumlah kuota pendamping per tamu | M | 0 | BR-033 |
| FR-04-008 | Sistem **WAJIB** memungkinkan pencarian dan penyaringan tamu berdasarkan nama, kelompok, dan status RSVP | M | 0 | — |
| FR-04-009 | Sistem **WAJIB** memungkinkan penyuntingan dan penghapusan data tamu | M | 0 | — |
| FR-04-010 | Sistem **WAJIB** memungkinkan ekspor daftar tamu beserta status terkini | M | 0 | — |
| FR-04-011 | Sistem **WAJIB** menyimpan kontak tamu ke dalam buku kontak pengguna untuk digunakan kembali pada event berikutnya | M | 1 | BR-034 |
| FR-04-012 | Sistem **WAJIB** memungkinkan impor tamu dari event sebelumnya milik pengguna yang sama | M | 1 | — |
| FR-04-013 | Sistem **WAJIB** menandai tamu VIP atau prioritas dengan penanda khusus | S | 1 | — |
| FR-04-014 | Sistem **WAJIB** memungkinkan penambahan catatan internal per tamu yang tidak terlihat oleh tamu | S | 1 | — |
| FR-04-015 | Sistem **WAJIB** memberlakukan batas jumlah tamu sesuai tier langganan dan memberi peringatan saat mendekati batas | M | 1 | BR-023 |

---

## MOD-05 — Invitation & Distribution

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-05-001 | Sistem **WAJIB** menghasilkan tautan undangan yang unik dan tidak dapat ditebak untuk setiap tamu | M | 0 | BR-035 |
| FR-05-002 | Sistem **WAJIB** menampilkan nama tamu secara terpersonalisasi pada undangan yang dibuka | M | 0 | — |
| FR-05-003 | Sistem **WAJIB** menyediakan penyunting naskah pesan pengiriman dengan variabel dinamis | M | 0 | — |
| FR-05-004 | Sistem **WAJIB** memungkinkan pengiriman undangan melalui kanal pesan, surel, dan penyalinan tautan manual | M | 0 | BR-036 |
| FR-05-005 | Sistem **WAJIB** memungkinkan pengiriman massal maupun per kelompok tamu | M | 0 | — |
| FR-05-006 | Sistem **WAJIB** memungkinkan penjadwalan pengiriman pada waktu tertentu | S | 1 | — |
| FR-05-007 | Sistem **WAJIB** mencatat status pengiriman per tamu: terkirim, gagal, dibuka | M | 0 | BR-037 |
| FR-05-008 | Sistem **WAJIB** memungkinkan pengiriman ulang kepada tamu yang belum membuka undangan | M | 0 | — |
| FR-05-009 | Sistem **WAJIB** membatasi jumlah pengiriman per periode sesuai tier untuk mencegah penyalahgunaan | M | 1 | BR-038 |
| FR-05-010 | Sistem **WAJIB** memungkinkan pencabutan tautan undangan tertentu | S | 1 | BR-039 |
| FR-05-011 | Sistem **WAJIB** menghasilkan kode QR yang memuat tautan undangan untuk keperluan cetak | S | 1 | — |
| FR-05-012 | Sistem **SEBAIKNYA** menyediakan pemesanan cetak undangan fisik melalui mitra | C | 2 | — |
| FR-05-013 | Sistem **WAJIB** menyediakan pengingat otomatis kepada tamu yang belum merespons menjelang hari-H | M | 1 | BR-040 |
| FR-05-014 | Sistem **WAJIB** menghentikan seluruh pengiriman otomatis apabila event dibatalkan | M | 1 | BR-018 |

---

## MOD-06 — RSVP

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-06-001 | Sistem **WAJIB** memungkinkan tamu mengonfirmasi kehadiran tanpa membuat akun | M | 0 | BR-041 |
| FR-06-002 | Sistem **WAJIB** menyediakan pilihan respons: Hadir, Tidak Hadir, dan Belum Pasti | M | 0 | — |
| FR-06-003 | Sistem **WAJIB** memungkinkan tamu menyatakan jumlah orang yang akan hadir dalam batas kuota | M | 0 | BR-033 |
| FR-06-004 | Sistem **WAJIB** memungkinkan tamu mengubah responsnya hingga batas waktu yang ditetapkan | M | 0 | BR-042 |
| FR-06-005 | Sistem **WAJIB** memungkinkan penyelenggara menetapkan batas waktu RSVP | M | 0 | BR-042 |
| FR-06-006 | Sistem **WAJIB** memungkinkan penyelenggara menambahkan pertanyaan tambahan pada formulir RSVP | S | 0 | BR-043 |
| FR-06-007 | Sistem **WAJIB** memperbarui dasbor penyelenggara secara langsung saat RSVP masuk | M | 0 | — |
| FR-06-008 | Sistem **WAJIB** memberi notifikasi kepada penyelenggara atas setiap RSVP baru, dengan opsi meredam notifikasi | M | 0 | — |
| FR-06-009 | Sistem **WAJIB** menampilkan statistik RSVP: total diundang, terkonfirmasi hadir, tidak hadir, belum merespons, dan tingkat respons | M | 0 | — |
| FR-06-010 | Sistem **WAJIB** menghitung total perkiraan tamu termasuk pendamping | M | 0 | BR-044 |
| FR-06-011 | Sistem **SEBAIKNYA** menyediakan estimasi kehadiran akhir berbasis pola respons historis | C | 2 | BR-046 |
| FR-06-012 | Sistem **WAJIB** memungkinkan penyelenggara mencatat RSVP secara manual atas nama tamu | M | 0 | — |
| FR-06-013 | Sistem **WAJIB** menutup penerimaan RSVP secara otomatis setelah batas waktu terlampaui | M | 0 | BR-042 |
| FR-06-014 | Sistem **WAJIB** memungkinkan ekspor data RSVP untuk keperluan koordinasi vendor | M | 0 | — |

---

## MOD-07 — Guestbook & Wishes

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-07-001 | Sistem **WAJIB** memungkinkan tamu mengirim ucapan atau pesan kepada penyelenggara | M | 0 | — |
| FR-07-002 | Sistem **WAJIB** menampilkan ucapan pada halaman undangan sesuai pengaturan penyelenggara | M | 0 | BR-047 |
| FR-07-003 | Sistem **WAJIB** memungkinkan penyelenggara memoderasi ucapan sebelum ditampilkan | M | 0 | BR-047 |
| FR-07-004 | Sistem **WAJIB** menyaring konten yang mengandung kata terlarang secara otomatis | S | 1 | BR-048 |
| FR-07-005 | Sistem **WAJIB** memungkinkan penyelenggara menghapus ucapan tertentu | M | 0 | — |
| FR-07-006 | Sistem **WAJIB** memungkinkan ekspor seluruh ucapan sebagai arsip kenangan | S | 1 | — |
| FR-07-007 | Sistem **DAPAT** menampilkan ucapan dalam tampilan layar besar untuk ditayangkan di lokasi acara | C | 1 | — |

---

## MOD-08 — Check-in & On-site Operations

> **Modul paling kritis dalam sistem.** Kegagalan di sini bersifat *irreversible* dan berdampak reputasi permanen. Seluruh requirement bertanda M pada modul ini tidak dapat dinegosiasikan.

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-08-001 | Sistem **WAJIB** menghasilkan kode QR unik per tamu yang tervalidasi | M | 1 | BR-050 |
| FR-08-002 | Sistem **WAJIB** menyediakan antarmuka pemindaian kode QR bagi petugas | M | 1 | — |
| FR-08-003 | Sistem **WAJIB** menampilkan identitas tamu, kelompok, dan nomor meja segera setelah pemindaian berhasil | M | 1 | — |
| FR-08-004 | Sistem **WAJIB** berfungsi penuh dalam kondisi tanpa koneksi jaringan dan menyinkronkan data saat koneksi pulih | M | 1 | BR-051, NFR-RL-004 |
| FR-08-005 | Sistem **WAJIB** menolak pemindaian kode yang telah digunakan dan menampilkan peringatan yang jelas | M | 1 | BR-052 |
| FR-08-006 | Sistem **WAJIB** menyediakan pencarian tamu secara manual berdasarkan nama sebagai jalur cadangan | M | 1 | BR-053 |
| FR-08-007 | Sistem **WAJIB** memungkinkan check-in tamu yang tidak terdaftar sebelumnya (*walk-in*) | M | 1 | BR-054 |
| FR-08-008 | Sistem **WAJIB** mendukung pemindaian dari beberapa perangkat secara bersamaan tanpa konflik data | M | 1 | BR-055 |
| FR-08-009 | Sistem **WAJIB** mencatat waktu dan petugas untuk setiap check-in | M | 1 | BR-056 |
| FR-08-010 | Sistem **WAJIB** memungkinkan pencatatan jumlah pendamping aktual yang berbeda dari konfirmasi awal | M | 1 | — |
| FR-08-011 | Sistem **WAJIB** menampilkan statistik kehadiran secara langsung kepada penyelenggara | M | 1 | — |
| FR-08-012 | Sistem **WAJIB** memungkinkan pembatalan check-in yang keliru oleh petugas berwenang | M | 1 | BR-057 |
| FR-08-013 | Sistem **WAJIB** menyediakan mode pemindaian berkelanjutan tanpa perlu aksi tambahan antar tamu | M | 1 | NFR-PF-005 |
| FR-08-014 | Sistem **SEBAIKNYA** mendukung check-in mandiri oleh tamu melalui perangkat kiosk | C | 2 | — |
| FR-08-015 | Sistem **WAJIB** memungkinkan pencetakan label nama saat check-in melalui perangkat pendukung | C | 2 | — |
| FR-08-016 | Sistem **WAJIB** mendukung beberapa titik/gerbang check-in dengan pelaporan terpisah | S | 2 | — |
| FR-08-017 | Sistem **WAJIB** menyediakan berkas cadangan daftar tamu yang dapat dicetak sebagai jalur darurat terakhir | M | 1 | BR-058 |

---

## MOD-09 — Digital Gift (Angpao)

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-09-001 | Sistem **WAJIB** memungkinkan penyelenggara mengaktifkan fitur hadiah digital dan mendaftarkan rekening tujuan | M | 1 | BR-060 |
| FR-09-002 | Sistem **WAJIB** memverifikasi kepemilikan rekening tujuan sebelum fitur diaktifkan | M | 1 | BR-061 |
| FR-09-003 | Sistem **WAJIB** menampilkan kanal pembayaran yang tersedia kepada tamu pada halaman undangan | M | 1 | — |
| FR-09-004 | Sistem **WAJIB** memungkinkan tamu menyertakan pesan bersama pemberian hadiah | M | 1 | — |
| FR-09-005 | Sistem **WAJIB** memungkinkan tamu memberi secara anonim | M | 1 | BR-062 |
| FR-09-006 | Sistem **WAJIB** mencatat setiap transaksi lengkap dengan pengirim, nominal, waktu, dan status | M | 1 | BR-063 |
| FR-09-007 | Sistem **WAJIB** menampilkan rekapitulasi hadiah kepada penyelenggara secara terperinci dan teragregasi | M | 1 | — |
| FR-09-008 | Sistem **WAJIB** menyembunyikan nominal pemberian dari tamu lain dalam segala kondisi | M | 1 | BR-064 |
| FR-09-009 | Sistem **WAJIB** memungkinkan pencairan dana ke rekening penyelenggara sesuai jadwal penyelesaian | M | 1 | BR-065 |
| FR-09-010 | Sistem **WAJIB** menampilkan rincian biaya layanan secara transparan sebelum transaksi dikonfirmasi | M | 1 | BR-066 |
| FR-09-011 | Sistem **WAJIB** menangani kegagalan pembayaran dengan pesan yang jelas dan tanpa pemotongan dana | M | 1 | BR-067 |
| FR-09-012 | Sistem **WAJIB** memungkinkan ekspor rekapitulasi hadiah untuk keperluan ucapan terima kasih | M | 1 | — |
| FR-09-013 | Sistem **SEBAIKNYA** menyediakan daftar keinginan hadiah barang sebagai alternatif uang | C | 2 | — |
| FR-09-014 | Sistem **WAJIB** menerapkan batas nominal transaksi dan pemantauan pola mencurigakan | M | 1 | BR-068 |

---

## MOD-10 — Gallery & Documentation

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-10-001 | Sistem **WAJIB** menyediakan galeri bersama tempat tamu dapat mengunggah foto | M | 1 | BR-070 |
| FR-10-002 | Sistem **WAJIB** memungkinkan unggahan oleh tamu tanpa akun melalui tautan undangan | M | 1 | — |
| FR-10-003 | Sistem **WAJIB** memungkinkan penyelenggara memoderasi unggahan sebelum ditampilkan | M | 1 | BR-070 |
| FR-10-004 | Sistem **WAJIB** menerapkan batas kapasitas penyimpanan sesuai tier langganan | M | 1 | BR-026 |
| FR-10-005 | Sistem **WAJIB** memungkinkan pengunduhan seluruh isi galeri dalam satu berkas terkompresi | M | 1 | — |
| FR-10-006 | Sistem **WAJIB** memungkinkan penyelenggara menghapus konten tertentu | M | 1 | — |
| FR-10-007 | Sistem **WAJIB** menetapkan masa retensi galeri dan memberi tahu sebelum penghapusan otomatis | M | 1 | BR-071 |
| FR-10-008 | Sistem **SEBAIKNYA** menampilkan galeri secara langsung selama acara berlangsung | S | 1 | — |
| FR-10-009 | Sistem **DAPAT** menyediakan pengelompokan foto berdasarkan pengenalan wajah `[INTENT]` | C | 4 | BR-072 |

---

## MOD-11 — Seating Management

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-11-001 | Sistem **WAJIB** memungkinkan penyelenggara mendefinisikan denah meja atau blok kursi | M | 1 | — |
| FR-11-002 | Sistem **WAJIB** memungkinkan penempatan tamu ke meja secara manual | M | 1 | BR-075 |
| FR-11-003 | Sistem **WAJIB** mencegah penempatan melebihi kapasitas meja | M | 1 | BR-076 |
| FR-11-004 | Sistem **WAJIB** menampilkan daftar tamu yang belum ditempatkan | M | 1 | — |
| FR-11-005 | Sistem **SEBAIKNYA** menyediakan penempatan otomatis berdasarkan kelompok tamu | S | 2 | — |
| FR-11-006 | Sistem **WAJIB** menampilkan nomor meja kepada tamu pada undangan dan saat check-in | M | 1 | — |
| FR-11-007 | Sistem **WAJIB** memungkinkan pencetakan denah dan daftar penempatan | S | 1 | — |
| FR-11-008 | Sistem **WAJIB** memungkinkan perubahan penempatan pada hari pelaksanaan | M | 1 | — |

---

## MOD-12 — Vendor Collaboration

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-12-001 | Sistem **WAJIB** memungkinkan penyelenggara mengundang vendor ke dalam satu event dengan akses terbatas | M | 1 | BR-080 |
| FR-12-002 | Sistem **WAJIB** membatasi akses vendor hanya pada informasi yang relevan dengan tugasnya | M | 1 | BR-080 |
| FR-12-003 | Sistem **WAJIB** menyediakan daftar tugas dengan penanggung jawab dan tenggat waktu | M | 1 | — |
| FR-12-004 | Sistem **WAJIB** menyediakan rundown bersama yang dapat dilihat seluruh pihak terkait | M | 1 | — |
| FR-12-005 | Sistem **WAJIB** memberi notifikasi kepada vendor atas perubahan yang memengaruhi tugasnya | M | 1 | BR-081 |
| FR-12-006 | Sistem **WAJIB** menyediakan ruang diskusi per event untuk koordinasi | S | 1 | — |
| FR-12-007 | Sistem **WAJIB** membagikan angka perkiraan kehadiran kepada vendor katering secara otomatis | S | 1 | BR-082 |
| FR-12-008 | Sistem **SEBAIKNYA** menyediakan pelacakan anggaran dan pembayaran vendor | C | 2 | — |

---

## MOD-13 — Subscription & Billing

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-13-001 | Sistem **WAJIB** menyediakan tier gratis yang berfungsi permanen dengan batasan tertentu | M | 1 | BR-085 |
| FR-13-002 | Sistem **WAJIB** menampilkan perbandingan tier secara transparan sebelum pembelian | M | 1 | — |
| FR-13-003 | Sistem **WAJIB** memungkinkan peningkatan tier per event untuk segmen individu | M | 1 | BR-086 |
| FR-13-004 | Sistem **WAJIB** memungkinkan langganan tahunan untuk segmen organisasi | M | 2 | BR-087 |
| FR-13-005 | Sistem **WAJIB** menerapkan pembatasan fitur secara otomatis sesuai tier aktif | M | 1 | BR-023 |
| FR-13-006 | Sistem **WAJIB** memberi tahu pengguna saat mendekati batas kuota tier | M | 1 | — |
| FR-13-007 | Sistem **WAJIB** menerbitkan bukti pembayaran dan faktur yang dapat diunduh | M | 1 | BR-088 |
| FR-13-008 | Sistem **WAJIB** menerbitkan faktur dengan identitas perpajakan untuk pelanggan organisasi | M | 2 | BR-088 |
| FR-13-009 | Sistem **WAJIB** menangani kegagalan pembayaran berulang dengan percobaan ulang dan pemberitahuan | M | 2 | BR-089 |
| FR-13-010 | Sistem **WAJIB** mempertahankan akses baca atas data setelah langganan berakhir | M | 2 | BR-090 |
| FR-13-011 | Sistem **WAJIB** memungkinkan pembatalan langganan secara mandiri tanpa menghubungi dukungan | M | 2 | — |
| FR-13-012 | Sistem **WAJIB** menerapkan kebijakan pengembalian dana sesuai ketentuan yang dipublikasikan | M | 1 | BR-091 |
| FR-13-013 | Sistem **WAJIB** mendukung kode promosi dan program rujukan | S | 1 | BR-092 |
| FR-13-014 | Sistem **SEBAIKNYA** mendukung penagihan berbasis pemakaian untuk kredit pesan tambahan | S | 2 | — |

---

## MOD-14 — Ticketing & Payment

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-14-001 | Sistem **WAJIB** memungkinkan pembuatan beberapa jenis tiket dengan harga dan kuota berbeda | M | 2 | BR-095 |
| FR-14-002 | Sistem **WAJIB** mendukung tiket gratis, berbayar, dan berbasis donasi sukarela | M | 2 | — |
| FR-14-003 | Sistem **WAJIB** mendukung penetapan periode penjualan per jenis tiket | M | 2 | BR-096 |
| FR-14-004 | Sistem **WAJIB** menghentikan penjualan secara otomatis saat kuota habis atau periode berakhir | M | 2 | BR-096 |
| FR-14-005 | Sistem **WAJIB** menyediakan halaman pemesanan publik yang dapat diakses tanpa akun | M | 2 | — |
| FR-14-006 | Sistem **WAJIB** menahan ketersediaan tiket selama proses pembayaran berlangsung dalam batas waktu tertentu | M | 2 | BR-097 |
| FR-14-007 | Sistem **WAJIB** melepaskan tiket yang tertahan apabila pembayaran tidak diselesaikan | M | 2 | BR-097 |
| FR-14-008 | Sistem **WAJIB** menerbitkan tiket elektronik berkode QR setelah pembayaran terkonfirmasi | M | 2 | BR-098 |
| FR-14-009 | Sistem **WAJIB** mengirimkan tiket melalui surel dan kanal pesan | M | 2 | — |
| FR-14-010 | Sistem **WAJIB** mendukung pembelian beberapa tiket dalam satu transaksi dengan data peserta per tiket | M | 2 | BR-099 |
| FR-14-011 | Sistem **WAJIB** menampilkan rincian biaya layanan sebelum pembayaran dikonfirmasi | M | 2 | BR-066 |
| FR-14-012 | Sistem **WAJIB** menerapkan struktur biaya layanan tanpa nilai komisi minimum | M | 2 | BR-100 |
| FR-14-013 | Sistem **WAJIB** mendukung pengembalian dana penuh maupun sebagian oleh pihak berwenang | M | 2 | BR-101 |
| FR-14-014 | Sistem **WAJIB** memproses pengembalian dana otomatis kepada seluruh pembeli apabila event dibatalkan | M | 2 | BR-102 |
| FR-14-015 | Sistem **WAJIB** menyediakan laporan penjualan dan rekonsiliasi bagi penyelenggara | M | 2 | — |
| FR-14-016 | Sistem **WAJIB** menjadwalkan pencairan dana sesuai ketentuan penyelesaian | M | 2 | BR-065 |
| FR-14-017 | Sistem **WAJIB** mendukung kode diskon dan harga khusus periode awal | S | 2 | — |
| FR-14-018 | Sistem **SEBAIKNYA** mendukung pemindahan kepemilikan tiket kepada pihak lain | C | 3 | BR-103 |
| FR-14-019 | Sistem **WAJIB** mencegah penggunaan ganda satu tiket pada saat check-in | M | 2 | BR-052 |
| FR-14-020 | Sistem **WAJIB** memastikan tidak terjadi penjualan melebihi kuota dalam kondisi permintaan bersamaan | M | 2 | BR-104 |

---

## MOD-15 — Certificate & Attendance

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-15-001 | Sistem **WAJIB** memungkinkan perancangan sertifikat dengan bidang data dinamis | M | 2 | — |
| FR-15-002 | Sistem **WAJIB** menghasilkan sertifikat secara massal berdasarkan data kehadiran | M | 2 | BR-105 |
| FR-15-003 | Sistem **WAJIB** menerbitkan sertifikat hanya kepada peserta yang memenuhi syarat kehadiran | M | 2 | BR-106 |
| FR-15-004 | Sistem **WAJIB** mengirimkan sertifikat secara otomatis kepada peserta | M | 2 | — |
| FR-15-005 | Sistem **WAJIB** menyematkan nomor unik dan sarana verifikasi keaslian pada setiap sertifikat | M | 2 | BR-107 |
| FR-15-006 | Sistem **WAJIB** menyediakan halaman verifikasi publik untuk memeriksa keaslian sertifikat | M | 2 | BR-107 |
| FR-15-007 | Sistem **WAJIB** memungkinkan penerbitan ulang dan pembatalan sertifikat | M | 2 | BR-108 |
| FR-15-008 | Sistem **WAJIB** menghasilkan laporan kehadiran resmi yang dapat dicetak dan ditandatangani | M | 2 | BR-109 |
| FR-15-009 | Sistem **WAJIB** mencatat durasi kehadiran untuk event daring | S | 2 | BR-110 |
| FR-15-010 | Sistem **SEBAIKNYA** mendukung penerbitan lencana digital untuk institusi pendidikan | C | 3 | — |

---

## MOD-16 — Team Workspace (B2B)

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-16-001 | Sistem **WAJIB** memungkinkan pembuatan ruang kerja organisasi yang menaungi banyak event | M | 2 | BR-115 |
| FR-16-002 | Sistem **WAJIB** memungkinkan pengundangan anggota tim dengan penetapan peran | M | 2 | BR-116 |
| FR-16-003 | Sistem **WAJIB** menerapkan kontrol akses berbasis peran pada seluruh objek dalam ruang kerja | M | 2 | AUTH-01 |
| FR-16-004 | Sistem **WAJIB** memungkinkan pemindahan kepemilikan event antar anggota | M | 2 | BR-117 |
| FR-16-005 | Sistem **WAJIB** menyediakan brand kit organisasi yang dapat dikunci agar tidak diubah anggota | M | 2 | BR-028 |
| FR-16-006 | Sistem **WAJIB** menyediakan dasbor gabungan seluruh event dalam ruang kerja | M | 2 | — |
| FR-16-007 | Sistem **WAJIB** menyediakan pustaka template internal organisasi | S | 2 | — |
| FR-16-008 | Sistem **WAJIB** memusatkan penagihan pada tingkat organisasi | M | 2 | BR-118 |
| FR-16-009 | Sistem **WAJIB** mencatat aktivitas anggota dalam jejak audit ruang kerja | M | 2 | BR-022 |
| FR-16-010 | Sistem **WAJIB** menonaktifkan akses anggota yang dikeluarkan secara langsung | M | 2 | BR-119 |
| FR-16-011 | Sistem **WAJIB** mempertahankan data event ketika anggota pembuatnya keluar dari organisasi | M | 2 | BR-117 |

---

## MOD-17 — Hybrid & Online Event

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-17-001 | Sistem **WAJIB** memungkinkan penetapan tautan akses untuk event daring | M | 2 | BR-120 |
| FR-17-002 | Sistem **WAJIB** membagikan tautan akses hanya kepada peserta terverifikasi | M | 2 | BR-120 |
| FR-17-003 | Sistem **WAJIB** mendukung event dengan peserta luring dan daring sekaligus | M | 2 | — |
| FR-17-004 | Sistem **WAJIB** mencatat kehadiran peserta daring | M | 2 | BR-110 |
| FR-17-005 | Sistem **WAJIB** mengirim pengingat berjenjang menjelang waktu mulai event daring | M | 2 | — |
| FR-17-006 | Sistem **SEBAIKNYA** menyediakan integrasi dengan penyedia konferensi daring pihak ketiga | S | 2 | BR-121 |
| FR-17-007 | Sistem **DAPAT** menyediakan sesi tanya jawab dan pemungutan suara selama acara | C | 3 | — |

---

## MOD-18 — Contribution & Fundraising

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-18-001 | Sistem **WAJIB** memungkinkan penyelenggara membuat kampanye iuran dengan target nominal | M | 2 | BR-125 |
| FR-18-002 | Sistem **WAJIB** menampilkan kemajuan pengumpulan secara transparan kepada seluruh anggota | M | 2 | BR-126 |
| FR-18-003 | Sistem **WAJIB** mencatat setiap kontribusi lengkap dengan identitas dan waktu | M | 2 | BR-063 |
| FR-18-004 | Sistem **WAJIB** menyediakan pengingat otomatis kepada anggota yang belum berkontribusi | M | 2 | — |
| FR-18-005 | Sistem **WAJIB** menghasilkan laporan keuangan kampanye yang dapat dipertanggungjawabkan | M | 2 | BR-127 |
| FR-18-006 | Sistem **WAJIB** memungkinkan pencatatan pengeluaran terhadap dana terkumpul | S | 2 | BR-127 |
| FR-18-007 | Sistem **WAJIB** membatasi akses pencairan dana hanya kepada peran keuangan yang ditunjuk | M | 2 | AUTH-04 |

---

## MOD-19 — Analytics & Reporting

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-19-001 | Sistem **WAJIB** menyediakan laporan pasca-acara otomatis bagi setiap event | M | 2 | BR-130 |
| FR-19-002 | Sistem **WAJIB** menampilkan metrik: undangan terkirim, dibuka, RSVP, kehadiran aktual, dan tingkat konversi | M | 2 | — |
| FR-19-003 | Sistem **WAJIB** menampilkan perbandingan antara jumlah konfirmasi dan kehadiran aktual | M | 2 | — |
| FR-19-004 | Sistem **WAJIB** menyediakan ringkasan keuangan event bagi peran berwenang | M | 2 | — |
| FR-19-005 | Sistem **WAJIB** memungkinkan ekspor laporan dalam format dokumen dan lembar sebar | M | 2 | — |
| FR-19-006 | Sistem **WAJIB** menyediakan survei kepuasan pasca-acara | S | 2 | — |
| FR-19-007 | Sistem **WAJIB** menyediakan dasbor lintas-event bagi organisasi | M | 2 | — |
| FR-19-008 | Sistem **SEBAIKNYA** menyediakan pembandingan kinerja antar event dalam satu organisasi | S | 3 | — |
| FR-19-009 | Sistem **WAJIB** memastikan laporan tidak memuat data pribadi tamu yang tidak diperlukan | M | 2 | BR-131 |

---

## MOD-20 — Notification & Communication

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-20-001 | Sistem **WAJIB** mendukung notifikasi melalui kanal pesan, surel, dan dalam aplikasi | M | 0 | — |
| FR-20-002 | Sistem **WAJIB** memungkinkan pengguna mengatur preferensi kanal dan jenis notifikasi | M | 1 | BR-135 |
| FR-20-003 | Sistem **WAJIB** menyediakan mekanisme berhenti berlangganan pada setiap pesan non-transaksional | M | 0 | BR-136 |
| FR-20-004 | Sistem **WAJIB** membatasi frekuensi pengiriman kepada satu penerima dalam periode tertentu | M | 1 | BR-137 |
| FR-20-005 | Sistem **WAJIB** menerapkan mekanisme percobaan ulang atas kegagalan pengiriman | M | 1 | BR-138 |
| FR-20-006 | Sistem **WAJIB** beralih ke kanal cadangan apabila kanal utama gagal | S | 1 | BR-139 |
| FR-20-007 | Sistem **WAJIB** mencatat riwayat seluruh komunikasi per tamu | M | 1 | — |
| FR-20-008 | Sistem **WAJIB** menghormati jam senyap pada pengiriman non-mendesak | S | 1 | BR-140 |
| FR-20-009 | Sistem **WAJIB** menyediakan templat pesan standar untuk setiap jenis kejadian | M | 1 | — |

---

## MOD-21 — Enterprise & Compliance `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-21-001 | Sistem **WAJIB** menyediakan jejak audit menyeluruh atas seluruh aksi yang mengubah data | M | 3 | BR-145 |
| FR-21-002 | Sistem **WAJIB** memungkinkan pengaturan kebijakan retensi data pada tingkat organisasi | M | 3 | BR-146 |
| FR-21-003 | Sistem **WAJIB** mendukung penempatan data pada wilayah tertentu bagi pelanggan yang mensyaratkannya | M | 3 | CON-06 |
| FR-21-004 | Sistem **WAJIB** menyediakan perjanjian tingkat layanan yang terukur dan dapat dipantau | M | 3 | BR-147 |
| FR-21-005 | Sistem **WAJIB** mendukung penetapan kebijakan keamanan pada tingkat organisasi | M | 3 | — |
| FR-21-006 | Sistem **WAJIB** menyediakan laporan kepatuhan yang dapat diserahkan kepada auditor | M | 3 | — |
| FR-21-007 | Sistem **WAJIB** mendukung alur persetujuan berjenjang sebelum publikasi event | S | 3 | BR-148 |
| FR-21-008 | Sistem **WAJIB** mendukung format undangan protokoler resmi bagi instansi | S | 3 | BR-149 |
| FR-21-009 | Sistem **WAJIB** menyediakan laporan kehadiran yang memenuhi kebutuhan pertanggungjawaban administratif | M | 3 | BR-109 |

---

## MOD-22 — Community Space & Membership `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-22-001 | Sistem **WAJIB** memungkinkan konversi peserta event menjadi anggota ruang komunitas | M | 3 | BR-150 |
| FR-22-002 | Sistem **WAJIB** memperoleh persetujuan eksplisit peserta sebelum data dipindahkan ke komunitas | M | 3 | BR-151 |
| FR-22-003 | Sistem **WAJIB** menyediakan direktori anggota dengan kendali privasi per anggota | M | 3 | BR-152 |
| FR-22-004 | Sistem **WAJIB** menyediakan sarana pengumuman kepada anggota komunitas | M | 3 | — |
| FR-22-005 | Sistem **WAJIB** memungkinkan pembuatan event baru langsung dari komunitas dengan pra-isi daftar anggota | M | 3 | BR-153 |
| FR-22-006 | Sistem **WAJIB** menyediakan peran moderator dengan kewenangan mengelola konten dan keanggotaan | M | 3 | — |
| FR-22-007 | Sistem **WAJIB** memungkinkan anggota keluar dari komunitas dan menghapus datanya | M | 3 | BR-003 |
| FR-22-008 | Sistem **SEBAIKNYA** mendukung iuran keanggotaan berkala | S | 3 | — |

---

## MOD-23 — Creator Marketplace `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-23-001 | Sistem **WAJIB** menyediakan proses pendaftaran dan verifikasi kreator | M | 3 | BR-155 |
| FR-23-002 | Sistem **WAJIB** memungkinkan kreator mengunggah template beserta metadatanya | M | 3 | — |
| FR-23-003 | Sistem **WAJIB** menerapkan proses kurasi sebelum template dipublikasikan | M | 3 | BR-156 |
| FR-23-004 | Sistem **WAJIB** memungkinkan kreator menetapkan harga dalam rentang yang ditentukan platform | M | 3 | BR-157 |
| FR-23-005 | Sistem **WAJIB** menghitung dan mencatat bagi hasil atas setiap penjualan | M | 3 | BR-158 |
| FR-23-006 | Sistem **WAJIB** menyediakan dasbor pendapatan dan statistik bagi kreator | M | 3 | — |
| FR-23-007 | Sistem **WAJIB** memproses pencairan pendapatan kreator secara berkala | M | 3 | BR-159 |
| FR-23-008 | Sistem **WAJIB** menyediakan mekanisme pelaporan pelanggaran hak cipta dan penurunan konten | M | 3 | BR-160 |
| FR-23-009 | Sistem **WAJIB** menjamin pengguna yang telah membeli template tetap dapat menggunakannya meski template ditarik | M | 3 | BR-161 |
| FR-23-010 | Sistem **SEBAIKNYA** menyediakan sistem ulasan dan penilaian template | S | 4 | — |

---

## MOD-24 — Vendor Marketplace `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-24-001 | Sistem **WAJIB** menyediakan proses pendaftaran dan verifikasi vendor | M | 4 | BR-165 |
| FR-24-002 | Sistem **WAJIB** menyediakan direktori vendor yang dapat dicari berdasarkan kategori dan lokasi | M | 4 | — |
| FR-24-003 | Sistem **WAJIB** memungkinkan penyelenggara mengirim permintaan penawaran kepada vendor | M | 4 | — |
| FR-24-004 | Sistem **WAJIB** menyediakan sistem ulasan yang hanya dapat diisi oleh pengguna yang benar-benar bertransaksi | M | 4 | BR-166 |
| FR-24-005 | Sistem **WAJIB** mencatat komisi atas transaksi yang difasilitasi platform | M | 4 | BR-167 |
| FR-24-006 | Sistem **SEBAIKNYA** menyediakan mekanisme penyelesaian sengketa | S | 4 | — |

---

## MOD-25 — Platform Administration

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-25-001 | Sistem **WAJIB** menyediakan antarmuka administrasi untuk pengelolaan pengguna dan event | M | 0 | — |
| FR-25-002 | Sistem **WAJIB** memungkinkan penangguhan akun yang melanggar ketentuan layanan | M | 0 | BR-170 |
| FR-25-003 | Sistem **WAJIB** menyediakan antrean moderasi untuk konten yang dilaporkan | M | 1 | BR-171 |
| FR-25-004 | Sistem **WAJIB** mencatat seluruh aksi administratif dalam jejak audit yang tidak dapat diubah | M | 0 | BR-045 |
| FR-25-005 | Sistem **WAJIB** menyediakan pemantauan kesehatan sistem dan peringatan dini | M | 0 | NFR-RL-001 |
| FR-25-006 | Sistem **WAJIB** menyediakan sarana konfigurasi tier, harga, dan batasan tanpa perubahan kode | M | 1 | — |
| FR-25-007 | Sistem **WAJIB** menyediakan sarana pengaktifan bertahap fitur baru pada sebagian pengguna | S | 1 | — |
| FR-25-008 | Sistem **WAJIB** menyediakan mekanisme pengambilalihan akun sementara untuk dukungan, dengan persetujuan pengguna dan pencatatan audit | S | 2 | BR-045 |
| FR-25-009 | Sistem **WAJIB** menyediakan rekonsiliasi transaksi harian bagi tim keuangan | M | 2 | BR-172 |

---

## MOD-26 — Localization & Regional `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-26-001 | Sistem **WAJIB** mendukung antarmuka dalam beberapa bahasa | M | 4 | — |
| FR-26-002 | Sistem **WAJIB** mendukung beberapa mata uang beserta konversinya | M | 4 | BR-175 |
| FR-26-003 | Sistem **WAJIB** mendukung format tanggal, waktu, dan angka sesuai wilayah | M | 4 | — |
| FR-26-004 | Sistem **WAJIB** mendukung kanal pembayaran spesifik per negara | M | 4 | — |
| FR-26-005 | Sistem **WAJIB** menyesuaikan template dan istilah dengan konteks budaya setempat | M | 4 | — |
| FR-26-006 | Sistem **WAJIB** mematuhi ketentuan perlindungan data yang berlaku di setiap wilayah operasi | M | 4 | — |

---

## MOD-27 — AI Assistance `[INTENT]`

| ID | Requirement | Prio | Fase | BR |
|---|---|---|---|---|
| FR-27-001 | Sistem **DAPAT** menyediakan bantuan penyusunan naskah undangan | C | 4 | BR-029 |
| FR-27-002 | Sistem **DAPAT** menyediakan rekomendasi template berdasarkan preferensi pengguna | C | 4 | — |
| FR-27-003 | Sistem **DAPAT** menyediakan estimasi kehadiran akhir berbasis pola data historis | C | 4 | BR-046 |
| FR-27-004 | Sistem **WAJIB** menandai secara jelas setiap keluaran yang dihasilkan secara otomatis | M | 4 | BR-029 |
| FR-27-005 | Sistem **WAJIB** memungkinkan pengguna menolak pemanfaatan datanya untuk pelatihan model | M | 4 | BR-176 |

---

# 5. Non-Functional Requirements

## 5.1 Performance (NFR-PF)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-PF-001 | Waktu muat halaman undangan bagi tamu | ≤ 2,5 detik pada jaringan seluler 4G, persentil ke-75 | M |
| NFR-PF-002 | Waktu respons antarmuka penyunting desain | ≤ 200 ms untuk aksi penyuntingan, persentil ke-95 | M |
| NFR-PF-003 | Waktu proses impor daftar tamu | ≤ 30 detik untuk 1.000 baris | M |
| NFR-PF-004 | Waktu penyimpanan otomatis | ≤ 1 detik, tidak memblokir antarmuka | M |
| NFR-PF-005 | Waktu proses satu pemindaian check-in | ≤ 1,5 detik dari pemindaian hingga konfirmasi visual | M |
| NFR-PF-006 | Kapasitas pemindaian per gerbang | ≥ 20 tamu per menit per perangkat | M |
| NFR-PF-007 | Waktu pembaruan dasbor RSVP | ≤ 5 detik sejak RSVP diterima | S |
| NFR-PF-008 | Waktu pembuatan sertifikat massal | ≤ 5 menit untuk 1.000 sertifikat, diproses di latar belakang | M |
| NFR-PF-009 | Waktu muat galeri | Pemuatan bertahap; 20 item pertama ≤ 2 detik | S |
| NFR-PF-010 | Waktu penerbitan tiket setelah pembayaran terkonfirmasi | ≤ 60 detik | M |

## 5.2 Scalability (NFR-SC)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-SC-001 | Kapasitas tamu per event | Hingga 50.000 tamu tanpa penurunan kinerja signifikan | M |
| NFR-SC-002 | Kapasitas akses bersamaan pada satu undangan | ≥ 5.000 pengunjung serentak | M |
| NFR-SC-003 | Kapasitas beban puncak musiman | Arsitektur wajib menangani 3× beban rata-rata tanpa intervensi manual | M |
| NFR-SC-004 | Kapasitas pemrosesan transaksi | ≥ 500 transaksi per menit pada puncak penjualan tiket | M |
| NFR-SC-005 | Kapasitas event bersamaan | ≥ 10.000 event dalam status aktif secara bersamaan | M |
| NFR-SC-006 | Penskalaan elastis | Penambahan kapasitas otomatis berdasarkan beban, tanpa waktu henti | M |

## 5.3 Reliability & Availability (NFR-RL)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-RL-001 | Ketersediaan layanan umum | ≥ 99,5% per bulan | M |
| NFR-RL-002 | Ketersediaan pada hari pelaksanaan event | ≥ 99,95% selama jendela waktu event | M |
| NFR-RL-003 | Ketersediaan halaman undangan bagi tamu | ≥ 99,9% — komponen paling kritis bagi persepsi pengguna | M |
| NFR-RL-004 | Kemampuan operasi luring pada modul check-in | Berfungsi penuh ≥ 8 jam tanpa koneksi, sinkronisasi otomatis saat pulih | M |
| NFR-RL-005 | Tujuan waktu pemulihan (RTO) | ≤ 1 jam | M |
| NFR-RL-006 | Tujuan titik pemulihan (RPO) | ≤ 5 menit | M |
| NFR-RL-007 | Frekuensi pencadangan data | Berkelanjutan, dengan pengujian pemulihan minimal triwulanan | M |
| NFR-RL-008 | Penanganan kegagalan sistem eksternal | Sistem tetap berfungsi dengan kapabilitas berkurang, tidak gagal total | M |
| NFR-RL-009 | Konsistensi data transaksi keuangan | Tidak boleh terjadi kehilangan atau penggandaan transaksi dalam kondisi apa pun | M |
| NFR-RL-010 | Jendela pemeliharaan | Dilarang pada periode puncak musiman dan hari pelaksanaan event pelanggan | M |

## 5.4 Security (NFR-SE)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-SE-001 | Enkripsi data saat transit | Seluruh komunikasi wajib terenkripsi | M |
| NFR-SE-002 | Enkripsi data saat disimpan | Data pribadi dan keuangan wajib terenkripsi | M |
| NFR-SE-003 | Ketahanan tautan undangan terhadap penebakan | Token wajib acak dengan entropi memadai; percobaan berulang wajib dibatasi | M |
| NFR-SE-004 | Pembatasan laju permintaan | Wajib diterapkan pada seluruh titik akses publik | M |
| NFR-SE-005 | Penyimpanan kredensial | Wajib menggunakan fungsi hash modern; kredensial tidak boleh dapat dipulihkan | M |
| NFR-SE-006 | Autentikasi multi-faktor untuk peran internal | Wajib tanpa pengecualian | M |
| NFR-SE-007 | Uji penetrasi | Minimal setahun sekali oleh pihak ketiga independen | M |
| NFR-SE-008 | Penanganan insiden keamanan | Prosedur terdokumentasi; pemberitahuan sesuai ketentuan yang berlaku | M |
| NFR-SE-009 | Isolasi data antar organisasi | Tidak boleh terjadi kebocoran data antar penyewa dalam kondisi apa pun | M |
| NFR-SE-010 | Penanganan data pembayaran | Data kartu tidak disimpan pada sistem; wajib melalui penyedia bersertifikat | M |
| NFR-SE-011 | Pemindaian kerentanan dependensi | Otomatis dan berkelanjutan | M |
| NFR-SE-012 | Perlindungan terhadap unggahan berbahaya | Seluruh berkas unggahan wajib divalidasi dan dipindai | M |

## 5.5 Privacy & Compliance (NFR-PR)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-PR-001 | Kepatuhan terhadap ketentuan pelindungan data pribadi | Wajib penuh sebelum peluncuran publik | M |
| NFR-PR-002 | Persetujuan pengumpulan data | Eksplisit, terpisah per tujuan, dan tercatat | M |
| NFR-PR-003 | Hak akses dan portabilitas data | Dipenuhi dalam ≤ 30 hari sejak permintaan | M |
| NFR-PR-004 | Hak penghapusan data | Dipenuhi dalam ≤ 30 hari, kecuali data yang wajib disimpan menurut ketentuan | M |
| NFR-PR-005 | Minimalisasi data | Hanya mengumpulkan data yang diperlukan untuk fungsi yang berjalan | M |
| NFR-PR-006 | Retensi data tamu | Dihapus atau dianonimkan setelah periode retensi yang ditetapkan | M |
| NFR-PR-007 | Transparansi penggunaan data | Kebijakan privasi wajib tersedia dalam bahasa yang mudah dipahami | M |
| NFR-PR-008 | Pemrosesan data oleh pihak ketiga | Wajib diatur dalam perjanjian pemrosesan data | M |

## 5.6 Usability (NFR-US)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-US-001 | Waktu penyelesaian event pertama | Median ≤ 10 menit dari registrasi hingga publikasi | M |
| NFR-US-002 | Tingkat keberhasilan tugas inti tanpa bantuan | ≥ 90% pada pengujian dengan pengguna baru | M |
| NFR-US-003 | Dukungan perangkat | Berfungsi penuh pada perangkat mobile; desain wajib mobile-first | M |
| NFR-US-004 | Alur tamu tanpa hambatan | Tamu wajib dapat menyelesaikan RSVP tanpa registrasi, dalam ≤ 3 ketukan | M |
| NFR-US-005 | Kejelasan pesan kesalahan | Seluruh pesan wajib menjelaskan penyebab dan tindakan yang harus diambil | M |
| NFR-US-006 | Bahasa antarmuka | Bahasa Indonesia yang natural; istilah teknis dihindari pada alur B2C | M |
| NFR-US-007 | Konsistensi antarmuka | Wajib mengikuti sistem desain tunggal di seluruh modul | M |
| NFR-US-008 | Bantuan kontekstual | Tersedia pada setiap langkah yang berpotensi membingungkan | S |
| NFR-US-009 | Pencegahan kehilangan pekerjaan | Tidak boleh ada kondisi di mana pekerjaan pengguna hilang tanpa peringatan | M |

## 5.7 Accessibility (NFR-AC)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-AC-001 | Standar aksesibilitas | WCAG 2.1 Level AA untuk halaman undangan dan alur tamu | M |
| NFR-AC-002 | Rasio kontras warna | Memenuhi ambang minimum standar aksesibilitas | M |
| NFR-AC-003 | Navigasi papan ketik | Seluruh fungsi dapat diakses tanpa tetikus | S |
| NFR-AC-004 | Kompatibilitas pembaca layar | Alur tamu wajib dapat digunakan dengan pembaca layar | S |
| NFR-AC-005 | Ukuran target sentuh | Memenuhi ambang minimum untuk penggunaan mobile | M |

## 5.8 Maintainability & Observability (NFR-MT)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-MT-001 | Pencatatan log terstruktur | Seluruh kejadian penting wajib tercatat dan dapat ditelusuri | M |
| NFR-MT-002 | Penelusuran permintaan lintas layanan | Wajib tersedia untuk diagnosis masalah | M |
| NFR-MT-003 | Pemantauan metrik bisnis dan teknis | Dasbor wajib tersedia bagi tim operasional | M |
| NFR-MT-004 | Peringatan dini | Wajib dipicu sebelum pengguna merasakan dampak | M |
| NFR-MT-005 | Dokumentasi antarmuka internal | Wajib terpelihara dan mutakhir | S |
| NFR-MT-006 | Kemampuan konfigurasi tanpa penerapan ulang | Tier, batasan, dan parameter bisnis wajib dapat diubah melalui konfigurasi | M |

## 5.9 Interoperability (NFR-IN)

| ID | Requirement | Target Terukur | Prio |
|---|---|---|---|
| NFR-IN-001 | Kemandirian dari penyedia tunggal | Kanal pesan dan pembayaran wajib mendukung lebih dari satu penyedia | M |
| NFR-IN-002 | Ekspor data | Seluruh data milik pengguna wajib dapat diekspor dalam format standar | M |
| NFR-IN-003 | Antarmuka terbuka untuk mitra | Tersedia bagi pelanggan tier Enterprise | S |
| NFR-IN-004 | Integrasi kalender | Undangan wajib dapat ditambahkan ke aplikasi kalender pengguna | S |
| NFR-IN-005 | Penanganan kegagalan integrasi | Kegagalan pihak ketiga tidak boleh menyebabkan kehilangan data | M |

---

# 6. User Story

## 6.1 Struktur Epic

| Epic | Nama | Modul Terkait | Fase |
|---|---|---|---|
| EP-01 | Membuat & Mempublikasikan Event | MOD-02, MOD-03 | 0 |
| EP-02 | Mengelola & Mengundang Tamu | MOD-04, MOD-05 | 0 |
| EP-03 | Mengumpulkan & Memantau Konfirmasi | MOD-06, MOD-07 | 0 |
| EP-04 | Menjalankan Operasional Hari-H | MOD-08, MOD-11 | 1 |
| EP-05 | Menerima Pembayaran & Hadiah | MOD-09, MOD-14, MOD-18 | 1–2 |
| EP-06 | Mengabadikan & Membagikan Kenangan | MOD-10 | 1 |
| EP-07 | Berkolaborasi dalam Tim & Vendor | MOD-12, MOD-16 | 1–2 |
| EP-08 | Menerbitkan Sertifikat & Laporan | MOD-15, MOD-19 | 2 |
| EP-09 | Mengelola Langganan | MOD-13 | 1 |
| EP-10 | Membangun Komunitas Berkelanjutan | MOD-22 | 3 |
| EP-11 | Memenuhi Kebutuhan Institusi | MOD-21 | 3 |
| EP-12 | Menumbuhkan Ekosistem | MOD-23, MOD-24 | 3–4 |

## 6.2 User Story — EP-01: Membuat & Mempublikasikan Event

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-001 | Sebagai **calon pengantin**, saya ingin memilih jenis acara saat memulai, agar sistem menampilkan pilihan yang relevan dan saya tidak kebingungan | Sinta | M | FR-02-001, FR-02-002 |
| US-002 | Sebagai **pengguna pertama kali**, saya ingin dipandu langkah demi langkah, agar saya tidak perlu memahami seluruh sistem sebelum mulai | Sinta | M | FR-02-003 |
| US-003 | Sebagai **calon pengantin**, saya ingin melihat undangan dengan nama saya dalam hitungan menit, agar saya yakin platform ini sepadan dengan waktu saya | Sinta | M | FR-03-004, NFR-US-001 |
| US-004 | Sebagai **pengguna**, saya ingin pekerjaan saya tersimpan otomatis, agar saya tidak kehilangan apa pun ketika koneksi terputus | Sinta | M | FR-02-004, NFR-US-009 |
| US-005 | Sebagai **penyelenggara**, saya ingin diperingatkan jika ada data penting yang belum diisi sebelum publikasi, agar tidak ada informasi yang terlewat | Rina | M | FR-02-006 |
| US-006 | Sebagai **panitia seminar**, saya ingin membuat event dengan beberapa sesi, agar peserta memahami rangkaian acara | Rina | M | FR-02-008 |
| US-007 | Sebagai **event officer**, saya ingin menggandakan event tahun lalu, agar tidak menyusun ulang dari nol | Rina | M | FR-02-012 |
| US-008 | Sebagai **penyelenggara**, saya ingin membatalkan event dan seluruh tamu diberi tahu otomatis, agar tidak ada yang datang sia-sia | Pak Budi | M | FR-02-014 |

## 6.3 User Story — EP-02: Mengelola & Mengundang Tamu

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-010 | Sebagai **penyelenggara**, saya ingin mengunggah daftar tamu dari lembar sebar yang sudah saya punya, agar tidak mengetik ulang ratusan nama | Sinta | M | FR-04-002 |
| US-011 | Sebagai **penyelenggara**, saya ingin sistem memberi tahu baris mana yang bermasalah saat impor, agar saya dapat memperbaikinya tanpa mengulang seluruh proses | Sinta | M | FR-04-005 |
| US-012 | Sebagai **penyelenggara**, saya ingin duplikasi tamu terdeteksi otomatis, agar tidak ada yang menerima undangan dua kali | Sinta | M | FR-04-004 |
| US-013 | Sebagai **penyelenggara**, saya ingin mengelompokkan tamu, agar dapat mengirim pesan yang berbeda untuk kelompok yang berbeda | Pak Budi | M | FR-04-006 |
| US-014 | Sebagai **penyelenggara**, saya ingin setiap tamu menerima undangan yang menyebut namanya, agar terasa personal dan dihargai | Sinta | M | FR-05-001, FR-05-002 |
| US-015 | Sebagai **penyelenggara**, saya ingin menyebar undangan melalui kanal pesan yang sudah biasa saya gunakan, agar tamu benar-benar membacanya | Sinta | M | FR-05-004 |
| US-016 | Sebagai **penyelenggara**, saya ingin mengetahui siapa yang sudah membuka undangan, agar dapat menindaklanjuti yang belum | Sinta | M | FR-05-007 |
| US-017 | Sebagai **penyelenggara**, saya ingin pengingat terkirim otomatis kepada yang belum merespons, agar saya tidak perlu menagih satu per satu | Pak Budi | M | FR-05-013 |
| US-018 | Sebagai **penyelenggara berulang**, saya ingin mengambil daftar tamu dari event sebelumnya, agar persiapan jauh lebih cepat | Pak Budi | M | FR-04-012 |

## 6.4 User Story — EP-03: Mengumpulkan & Memantau Konfirmasi

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-020 | Sebagai **tamu**, saya ingin mengonfirmasi kehadiran tanpa membuat akun, agar tidak merepotkan | Tamu | M | FR-06-001 |
| US-021 | Sebagai **tamu**, saya ingin menyatakan jumlah orang yang ikut, agar penyelenggara dapat menyiapkan tempat dengan tepat | Tamu | M | FR-06-003 |
| US-022 | Sebagai **tamu**, saya ingin mengubah konfirmasi jika rencana berubah, agar data penyelenggara tetap akurat | Tamu | M | FR-06-004 |
| US-023 | Sebagai **penyelenggara**, saya ingin melihat jumlah konfirmasi terkini kapan saja, agar dapat mengambil keputusan katering tepat waktu | Sinta | M | FR-06-007, FR-06-009 |
| US-024 | Sebagai **penyelenggara**, saya ingin menambahkan pertanyaan sendiri pada formulir konfirmasi, agar dapat menanyakan preferensi makanan atau kebutuhan khusus | Rina | S | FR-06-006 |
| US-025 | Sebagai **penyelenggara**, saya ingin mencatat konfirmasi tamu yang menghubungi saya lewat telepon, agar seluruh data terpusat di satu tempat | Pak Budi | M | FR-06-012 |
| US-026 | Sebagai **tamu**, saya ingin mengirim ucapan kepada penyelenggara, agar dapat menyampaikan doa meski tidak dapat hadir | Tamu | M | FR-07-001 |
| US-027 | Sebagai **penyelenggara**, saya ingin menyaring ucapan sebelum tampil, agar tidak ada konten yang tidak pantas terlihat tamu lain | Sinta | M | FR-07-003 |

## 6.5 User Story — EP-04: Menjalankan Operasional Hari-H

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-030 | Sebagai **petugas penerima tamu**, saya ingin memindai kode tamu dengan cepat, agar tidak terjadi antrean | Usher | M | FR-08-002, NFR-PF-005 |
| US-031 | Sebagai **petugas**, saya ingin aplikasi tetap berfungsi meski tidak ada sinyal, agar acara tidak terganggu oleh masalah jaringan | Usher | M | FR-08-004 |
| US-032 | Sebagai **petugas**, saya ingin diberi tahu jika satu kode dipindai dua kali, agar dapat menangani situasi dengan tepat | Usher | M | FR-08-005 |
| US-033 | Sebagai **petugas**, saya ingin mencari tamu berdasarkan nama, agar tetap dapat melayani tamu yang lupa membawa kode | Usher | M | FR-08-006 |
| US-034 | Sebagai **petugas**, saya ingin mencatat tamu yang datang tanpa undangan, agar data kehadiran tetap lengkap | Usher | M | FR-08-007 |
| US-035 | Sebagai **penyelenggara**, saya ingin melihat jumlah tamu yang sudah hadir secara langsung, agar dapat mengatur waktu acara | Sinta | M | FR-08-011 |
| US-036 | Sebagai **penyelenggara**, saya ingin tamu langsung mengetahui nomor mejanya saat check-in, agar tidak kebingungan mencari tempat duduk | Sinta | M | FR-08-003, FR-11-006 |
| US-037 | Sebagai **penyelenggara**, saya ingin memiliki daftar tamu cetak sebagai cadangan, agar tetap ada jalan keluar jika seluruh sistem gagal | Rina | M | FR-08-017 |

## 6.6 User Story — EP-05: Menerima Pembayaran & Hadiah

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-040 | Sebagai **tamu**, saya ingin memberi hadiah secara digital, agar tidak perlu membawa amplop | Tamu | M | FR-09-003 |
| US-041 | Sebagai **tamu**, saya ingin memberi secara anonim, agar tidak merasa dibanding-bandingkan | Tamu | M | FR-09-005 |
| US-042 | Sebagai **penyelenggara**, saya ingin melihat rekapitulasi hadiah yang rapi, agar dapat mengirim ucapan terima kasih kepada setiap pemberi | Sinta | M | FR-09-007, FR-09-012 |
| US-043 | Sebagai **tamu**, saya ingin nominal pemberian saya tidak terlihat orang lain, agar privasi saya terjaga | Tamu | M | FR-09-008 |
| US-044 | Sebagai **panitia seminar**, saya ingin menjual tiket dengan beberapa kategori harga, agar dapat memberi harga khusus untuk mahasiswa | Rina | M | FR-14-001 |
| US-045 | Sebagai **peserta**, saya ingin menerima tiket segera setelah membayar, agar merasa tenang bahwa transaksi berhasil | Peserta | M | FR-14-008, NFR-PF-010 |
| US-046 | Sebagai **panitia**, saya ingin biaya layanan tidak memberatkan untuk acara kecil, agar acara 30 peserta tetap masuk akal secara ekonomi | Rina | M | FR-14-012 |
| US-047 | Sebagai **peserta**, saya ingin uang saya kembali otomatis jika acara dibatalkan, agar tidak perlu menuntut pengembalian | Peserta | M | FR-14-014 |
| US-048 | Sebagai **ketua panitia reuni**, saya ingin iuran tercatat transparan dan dapat dilihat semua anggota, agar tidak ada kecurigaan | Pak Budi | M | FR-18-002, FR-18-005 |

## 6.7 User Story — EP-06 s.d. EP-09

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-050 | Sebagai **tamu**, saya ingin mengunggah foto ke galeri bersama, agar kenangan terkumpul di satu tempat | Tamu | M | FR-10-001, FR-10-002 |
| US-051 | Sebagai **penyelenggara**, saya ingin memeriksa foto sebelum tampil, agar hanya konten yang pantas yang terlihat | Sinta | M | FR-10-003 |
| US-052 | Sebagai **penyelenggara**, saya ingin mengunduh seluruh foto sekaligus, agar dapat menyimpannya sendiri | Sinta | M | FR-10-005 |
| US-053 | Sebagai **penyelenggara**, saya ingin mengatur penempatan meja secara visual, agar dapat memikirkan siapa duduk dengan siapa | Sinta | M | FR-11-001, FR-11-002 |
| US-054 | Sebagai **penyelenggara**, saya ingin mengundang vendor dengan akses terbatas, agar mereka melihat yang relevan saja tanpa akses ke data pribadi tamu | Sinta | M | FR-12-001, FR-12-002 |
| US-055 | Sebagai **vendor katering**, saya ingin menerima angka perkiraan tamu secara otomatis, agar dapat menyiapkan porsi dengan tepat | Vendor | S | FR-12-007 |
| US-056 | Sebagai **panitia workshop**, saya ingin sertifikat terbit otomatis untuk seluruh peserta, agar tidak menghabiskan dua hari kerja | Rina | M | FR-15-002 |
| US-057 | Sebagai **peserta**, saya ingin dapat membuktikan keaslian sertifikat saya, agar dapat menggunakannya untuk keperluan profesional | Peserta | M | FR-15-005, FR-15-006 |
| US-058 | Sebagai **event officer**, saya ingin laporan pasca-acara otomatis, agar dapat mempertanggungjawabkan anggaran kepada manajemen | Rina | M | FR-19-001 |
| US-059 | Sebagai **workspace admin**, saya ingin mengunci brand kit, agar seluruh event tim tampil konsisten | Rina | M | FR-16-005 |
| US-060 | Sebagai **pengguna**, saya ingin mencoba platform secara gratis dengan hasil yang benar-benar dapat dipakai, agar dapat menilai sebelum membayar | Sinta | M | FR-13-001 |

## 6.8 User Story — EP-10 s.d. EP-12 `[INTENT]`

| ID | User Story | Persona | Prio | FR |
|---|---|---|---|---|
| US-070 | Sebagai **ketua alumni**, saya ingin peserta reuni menjadi anggota komunitas, agar tidak kehilangan kontak sampai reuni berikutnya | Pak Budi | M | FR-22-001 |
| US-071 | Sebagai **peserta**, saya ingin dimintai persetujuan sebelum data saya masuk komunitas, agar saya memegang kendali atas data pribadi saya | Peserta | M | FR-22-002 |
| US-072 | Sebagai **kabag humas**, saya ingin laporan kehadiran yang dapat dicetak dan ditandatangani, agar memenuhi kebutuhan pertanggungjawaban | Bu Dewi | M | FR-21-009 |
| US-073 | Sebagai **kabag humas**, saya ingin ada persetujuan atasan sebelum event dipublikasikan, agar sesuai alur birokrasi | Bu Dewi | S | FR-21-007 |
| US-074 | Sebagai **desainer**, saya ingin menjual template dan menerima bagi hasil, agar memperoleh penghasilan tanpa mencari klien | Alif | M | FR-23-002, FR-23-005 |
| US-075 | Sebagai **pengguna**, saya ingin template yang sudah saya beli tetap dapat dipakai meski ditarik dari marketplace, agar acara saya tidak terganggu | Sinta | M | FR-23-009 |

---

# 7. Use Case

## 7.1 Diagram Use Case Tingkat Tinggi

```mermaid
graph LR
    subgraph Aktor
        EO["Event Owner"]
        GU["Guest"]
        US["Usher"]
        FI["Finance Officer"]
        WA["Workspace Admin"]
    end

    subgraph "Use Case Utama"
        UC1["UC-001<br/>Membuat & Publikasi Event"]
        UC2["UC-002<br/>Impor Daftar Tamu"]
        UC3["UC-003<br/>Menyebar Undangan"]
        UC4["UC-004<br/>Mengirim RSVP"]
        UC5["UC-005<br/>Check-in Tamu"]
        UC6["UC-006<br/>Memberi Angpao Digital"]
        UC7["UC-007<br/>Membeli Tiket"]
        UC8["UC-008<br/>Menerbitkan Sertifikat"]
        UC9["UC-009<br/>Membatalkan Event"]
        UC10["UC-010<br/>Mengelola Tim Workspace"]
    end

    EO --> UC1
    EO --> UC2
    EO --> UC3
    EO --> UC8
    EO --> UC9
    GU --> UC4
    GU --> UC6
    GU --> UC7
    US --> UC5
    FI --> UC7
    WA --> UC10
```

---

## UC-001 — Membuat dan Mempublikasikan Event

| Atribut | Nilai |
|---|---|
| **ID** | UC-001 |
| **Nama** | Membuat dan Mempublikasikan Event |
| **Aktor Utama** | Event Owner (ROLE-03) |
| **Aktor Sekunder** | — |
| **Prioritas** | Must |
| **Fase** | 0 |
| **Prakondisi** | Pengguna telah terautentikasi; tier langganan masih memiliki kuota event aktif |
| **Postkondisi Sukses** | Event berstatus *Published*; tautan undangan aktif dan dapat diakses |
| **Postkondisi Gagal** | Event tetap berstatus *Draft*; tidak ada tautan yang aktif |
| **Pemicu** | Pengguna memilih "Buat Event Baru" |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Memilih "Buat Event Baru" | Menampilkan pilihan 12 jenis event |
| 2 | Memilih jenis event | Memuat konfigurasi bidang dan modul sesuai jenis (BR-011) |
| 3 | Mengisi data dasar: nama, tanggal, waktu, lokasi | Memvalidasi tanggal tidak berada di masa lalu (BR-014); menyimpan otomatis |
| 4 | Memilih template undangan | Menampilkan pratinjau dengan data yang telah diisi |
| 5 | Menyesuaikan desain dan konten | Memperbarui pratinjau secara langsung; menyimpan otomatis |
| 6 | Memilih "Publikasikan" | Menjalankan validasi kelengkapan (BR-013) |
| 7 | — | Menghasilkan tautan publik event |
| 8 | — | Mengubah status menjadi *Published* dan mencatat jejak audit |
| 9 | — | Menampilkan konfirmasi beserta tautan dan langkah berikutnya |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Validasi kelengkapan gagal | Sistem menampilkan daftar bidang yang belum lengkap disertai tautan langsung ke setiap bidang; publikasi dibatalkan |
| A2 | Kuota event tier terlampaui | Sistem menampilkan informasi batas dan menawarkan peningkatan tier (BR-023); event tetap tersimpan sebagai draft |
| A3 | Pengguna menutup halaman di tengah proses | Sistem telah menyimpan seluruh perubahan; saat kembali, pengguna dilanjutkan dari titik terakhir |
| A4 | Tanggal event berada di masa lalu | Sistem menolak dan meminta koreksi (BR-014) |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Kegagalan penyimpanan | Sistem menahan perubahan secara lokal, menampilkan indikator "belum tersimpan", dan mencoba ulang secara berkala |
| E2 | Sesi berakhir saat proses berlangsung | Sistem meminta autentikasi ulang dan mengembalikan pengguna ke titik terakhir tanpa kehilangan data |

**Requirement terkait:** FR-02-001 s.d. FR-02-006, FR-02-016, FR-03-001 s.d. FR-03-004
**Business rule terkait:** BR-010, BR-011, BR-013, BR-014, BR-023

---

## UC-002 — Mengimpor Daftar Tamu

| Atribut | Nilai |
|---|---|
| **ID** | UC-002 |
| **Aktor Utama** | Event Owner (ROLE-03), Event Editor (ROLE-05) |
| **Prioritas** | Must |
| **Fase** | 0 |
| **Prakondisi** | Event telah dibuat; pengguna memiliki hak Create pada objek daftar tamu |
| **Postkondisi Sukses** | Tamu yang valid tercatat; laporan hasil impor tersedia |
| **Pemicu** | Pengguna memilih "Impor Daftar Tamu" |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Memilih "Impor Daftar Tamu" | Menampilkan panduan format dan berkas contoh |
| 2 | Mengunggah berkas | Memvalidasi format dan ukuran berkas |
| 3 | — | Membaca baris dan menampilkan antarmuka pemetaan kolom |
| 4 | Menyesuaikan pemetaan kolom | Menampilkan pratinjau 10 baris pertama hasil pemetaan |
| 5 | — | Memeriksa duplikasi internal dan terhadap data yang sudah ada (BR-031) |
| 6 | — | Menampilkan ringkasan: jumlah valid, duplikat, dan bermasalah |
| 7 | Menentukan tindakan atas duplikat: lewati atau perbarui | Menerapkan pilihan pengguna |
| 8 | Mengonfirmasi impor | Memproses seluruh baris valid (BR-032) |
| 9 | — | Menampilkan hasil akhir dan menyediakan unduhan laporan baris gagal |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Format berkas tidak dikenali | Sistem menolak dan menampilkan daftar format yang didukung |
| A2 | Sebagian baris tidak valid | Sistem tetap memproses baris yang valid dan melaporkan yang gagal beserta alasan spesifik per baris (BR-032) |
| A3 | Jumlah tamu melebihi kuota tier | Sistem mengimpor hingga batas kuota, menghentikan sisanya, dan menawarkan peningkatan tier (BR-023) |
| A4 | Seluruh baris duplikat | Sistem memberi tahu bahwa tidak ada data baru yang ditambahkan |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Proses terhenti di tengah jalan | Sistem memastikan tidak ada data separuh jadi; impor bersifat menyeluruh atau dibatalkan (BR-032) |
| E2 | Berkas melebihi batas ukuran | Sistem menolak dan menyarankan pemecahan berkas |

**Requirement terkait:** FR-04-002 s.d. FR-04-005, FR-04-015
**Business rule terkait:** BR-030, BR-031, BR-032, BR-023

---

## UC-003 — Menyebarkan Undangan

| Atribut | Nilai |
|---|---|
| **ID** | UC-003 |
| **Aktor Utama** | Event Owner (ROLE-03) |
| **Aktor Sekunder** | Messaging Provider |
| **Prioritas** | Must |
| **Fase** | 0 |
| **Prakondisi** | Event berstatus *Published*; terdapat minimal satu tamu terdaftar |
| **Postkondisi Sukses** | Undangan terkirim; status pengiriman tercatat per tamu |
| **Pemicu** | Pengguna memilih "Kirim Undangan" |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Memilih "Kirim Undangan" | Menampilkan daftar tamu dan pilihan kanal pengiriman |
| 2 | Memilih penerima (seluruhnya atau per kelompok) | Menampilkan jumlah penerima terpilih |
| 3 | Menyusun naskah pesan dengan variabel dinamis | Menampilkan pratinjau pesan dengan data tamu pertama |
| 4 | — | Memeriksa sisa kuota pengiriman sesuai tier (BR-038) |
| 5 | Mengonfirmasi pengiriman | Menghasilkan tautan unik per tamu (BR-035) |
| 6 | — | Mengantrekan pesan dan mengirim secara bertahap |
| 7 | — | Memperbarui status pengiriman per tamu secara berkala |
| 8 | — | Menampilkan ringkasan: terkirim, gagal, dan alasan kegagalan |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Kuota pengiriman tidak mencukupi | Sistem menampilkan sisa kuota dan menawarkan pembelian kredit tambahan atau peningkatan tier |
| A2 | Sebagian nomor tidak valid | Sistem melewati nomor tersebut, menandainya, dan melaporkan agar dapat dikoreksi |
| A3 | Pengguna memilih penjadwalan | Sistem menyimpan jadwal dan mengirim pada waktu yang ditentukan |
| A4 | Pengguna memilih salin tautan manual | Sistem menyediakan daftar tautan per tamu untuk disebar sendiri |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Penyedia pesan tidak tersedia | Sistem mengantrekan pesan, mencoba ulang secara bertahap, dan memberi tahu pengguna tentang penundaan (BR-138) |
| E2 | Penyedia utama gagal berulang | Sistem beralih ke kanal cadangan bila tersedia (BR-139) |
| E3 | Event dibatalkan saat antrean masih berjalan | Sistem menghentikan seluruh pengiriman yang tertunda (BR-018) |

**Requirement terkait:** FR-05-001 s.d. FR-05-009, FR-05-014
**Business rule terkait:** BR-035, BR-036, BR-037, BR-038, BR-138, BR-139

---

## UC-004 — Mengirim RSVP

| Atribut | Nilai |
|---|---|
| **ID** | UC-004 |
| **Aktor Utama** | Guest (ROLE-01) |
| **Prioritas** | Must |
| **Fase** | 0 |
| **Prakondisi** | Tamu memiliki tautan undangan yang valid dan belum dicabut; batas waktu RSVP belum terlampaui |
| **Postkondisi Sukses** | Respons tamu tercatat; dasbor penyelenggara diperbarui |
| **Pemicu** | Tamu membuka tautan undangan dan memilih untuk merespons |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Membuka tautan undangan | Memvalidasi token; mencatat kejadian pembukaan (BR-037) |
| 2 | — | Menampilkan undangan dengan nama tamu terpersonalisasi |
| 3 | Menelusuri isi undangan | Menampilkan blok konten yang diaktifkan penyelenggara |
| 4 | Memilih "Konfirmasi Kehadiran" | Menampilkan formulir RSVP tanpa memerlukan registrasi (BR-041) |
| 5 | Memilih status kehadiran | Menampilkan bidang jumlah orang bila status "Hadir" |
| 6 | Mengisi jumlah orang | Memvalidasi terhadap kuota pendamping (BR-033) |
| 7 | Mengisi pertanyaan tambahan bila ada | Memvalidasi bidang wajib |
| 8 | Mengirim respons | Menyimpan respons dan mencatat waktunya |
| 9 | — | Menampilkan konfirmasi dan opsi menambahkan ke kalender |
| 10 | — | Memberi notifikasi kepada penyelenggara (FR-06-008) |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Tamu telah merespons sebelumnya | Sistem menampilkan respons terdahulu dan memungkinkan perubahan (BR-042) |
| A2 | Batas waktu RSVP telah lewat | Sistem menampilkan undangan dalam mode baca saja disertai penjelasan |
| A3 | Jumlah orang melebihi kuota | Sistem menolak, menampilkan kuota yang tersedia, dan meminta koreksi |
| A4 | Tamu memilih "Tidak Hadir" | Sistem melewati bidang jumlah orang dan menawarkan pengiriman ucapan |
| A5 | Event telah dibatalkan | Sistem menampilkan pemberitahuan pembatalan, bukan formulir RSVP |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Token tidak valid atau telah dicabut | Sistem menampilkan halaman kesalahan yang ramah tanpa mengungkapkan informasi event (BR-039) |
| E2 | Koneksi terputus saat pengiriman | Sistem menahan respons secara lokal dan mengirim ulang saat koneksi pulih |

**Requirement terkait:** FR-06-001 s.d. FR-06-008, FR-06-013
**Business rule terkait:** BR-033, BR-041, BR-042, BR-039

---

## UC-005 — Melakukan Check-in Tamu

| Atribut | Nilai |
|---|---|
| **ID** | UC-005 |
| **Aktor Utama** | Usher (ROLE-07) |
| **Aktor Sekunder** | Guest (ROLE-01) |
| **Prioritas** | Must |
| **Fase** | 1 |
| **Prakondisi** | Event berstatus *Ongoing*; petugas terautentikasi; data tamu telah tersinkronisasi ke perangkat |
| **Postkondisi Sukses** | Kehadiran tamu tercatat; statistik diperbarui |
| **Pemicu** | Tamu tiba di titik penerimaan |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Membuka modul check-in | Memuat data tamu dari penyimpanan lokal perangkat |
| 2 | — | Menampilkan indikator status koneksi dan waktu sinkronisasi terakhir |
| 3 | Memindai kode QR tamu | Memvalidasi kode terhadap data lokal (BR-050) |
| 4 | — | Menampilkan nama, kelompok, nomor meja, dan kuota pendamping |
| 5 | Mengonfirmasi jumlah orang yang hadir | Mencatat kehadiran beserta waktu dan identitas petugas (BR-056) |
| 6 | — | Menampilkan konfirmasi visual dan kembali ke mode pemindaian |
| 7 | — | Menyinkronkan data ke server saat koneksi tersedia (BR-051) |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Kode telah dipindai sebelumnya | Sistem menampilkan peringatan disertai waktu dan lokasi check-in sebelumnya; petugas dapat menyetujui secara manual dengan pencatatan (BR-052) |
| A2 | Tamu tidak membawa kode | Petugas mencari berdasarkan nama dan melakukan check-in manual (BR-053) |
| A3 | Tamu tidak terdaftar | Petugas mencatat sebagai tamu tak terdaftar dengan data minimum (BR-054) |
| A4 | Jumlah hadir berbeda dari konfirmasi | Sistem mencatat jumlah aktual dan menandai selisihnya |
| A5 | Petugas salah melakukan check-in | Petugas berwenang membatalkan; sistem mencatat pembatalan beserta alasan (BR-057) |
| A6 | Beberapa perangkat memindai kode yang sama bersamaan | Sistem menerapkan penyelesaian konflik berbasis waktu; hanya satu yang berlaku (BR-055) |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Tidak ada koneksi jaringan | Sistem beroperasi sepenuhnya dari data lokal; menandai catatan sebagai belum tersinkron (BR-051) |
| E2 | Kamera perangkat tidak berfungsi | Sistem menyediakan input kode manual sebagai alternatif |
| E3 | Perangkat kehabisan daya atau rusak | Petugas beralih ke perangkat lain; data yang telah tersinkron tetap tersedia |
| E4 | Seluruh sistem tidak dapat diakses | Petugas menggunakan daftar tamu cetak yang disiapkan sebelumnya (BR-058) |
| E5 | Konflik data saat sinkronisasi | Sistem mempertahankan seluruh catatan, menandai konflik, dan meminta penyelesaian oleh penyelenggara |

**Requirement terkait:** FR-08-001 s.d. FR-08-013, FR-08-017
**Business rule terkait:** BR-050 s.d. BR-058
**NFR terkait:** NFR-PF-005, NFR-PF-006, NFR-RL-004

---

## UC-006 — Memberi Angpao Digital

| Atribut | Nilai |
|---|---|
| **ID** | UC-006 |
| **Aktor Utama** | Guest (ROLE-01) |
| **Aktor Sekunder** | Payment Gateway |
| **Prioritas** | Must |
| **Fase** | 1 |
| **Prakondisi** | Fitur hadiah digital aktif; rekening tujuan telah terverifikasi |
| **Postkondisi Sukses** | Transaksi tercatat dengan status berhasil; penyelenggara diberi tahu |
| **Pemicu** | Tamu memilih "Kirim Hadiah" pada halaman undangan |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Memilih "Kirim Hadiah" | Menampilkan kanal pembayaran yang tersedia |
| 2 | Memilih kanal dan memasukkan nominal | Memvalidasi terhadap batas minimum dan maksimum (BR-068) |
| 3 | Menuliskan pesan dan memilih anonimitas | Menyimpan preferensi (BR-062) |
| 4 | — | Menampilkan rincian nominal dan biaya layanan secara transparan (BR-066) |
| 5 | Mengonfirmasi | Membuat catatan transaksi berstatus *Pending* |
| 6 | — | Meneruskan ke antarmuka pembayaran penyedia |
| 7 | Menyelesaikan pembayaran | Menerima notifikasi status dari penyedia |
| 8 | — | Memperbarui status transaksi menjadi *Success* (BR-063) |
| 9 | — | Menampilkan konfirmasi kepada tamu dan memberi notifikasi kepada penyelenggara |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Nominal di bawah batas minimum | Sistem menolak dan menampilkan batas yang berlaku |
| A2 | Nominal melampaui batas maksimum | Sistem menolak dan menyarankan pemecahan transaksi (BR-068) |
| A3 | Tamu membatalkan sebelum pembayaran | Sistem menandai transaksi sebagai *Cancelled*; tidak ada dana yang berpindah |
| A4 | Tamu memilih anonim | Sistem menyembunyikan identitas dari tampilan penyelenggara namun tetap menyimpannya untuk kepatuhan (BR-062) |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Pembayaran gagal di sisi penyedia | Sistem menandai *Failed*, menampilkan alasan, dan menegaskan tidak ada dana yang terpotong (BR-067) |
| E2 | Notifikasi status tidak diterima | Sistem melakukan pemeriksaan status secara berkala hingga batas waktu tertentu |
| E3 | Status ganda dari penyedia | Sistem menerapkan idempotensi; satu transaksi hanya tercatat satu kali (NFR-RL-009) |
| E4 | Dana masuk tanpa catatan transaksi | Sistem menandai untuk rekonsiliasi manual oleh tim keuangan (BR-172) |

**Requirement terkait:** FR-09-001 s.d. FR-09-011, FR-09-014
**Business rule terkait:** BR-060 s.d. BR-068
**NFR terkait:** NFR-RL-009, NFR-SE-010

---

## UC-007 — Membeli Tiket Event

| Atribut | Nilai |
|---|---|
| **ID** | UC-007 |
| **Aktor Utama** | Guest / Peserta (ROLE-01) |
| **Aktor Sekunder** | Payment Gateway |
| **Prioritas** | Must |
| **Fase** | 2 |
| **Prakondisi** | Event berstatus *Published*; terdapat jenis tiket dengan kuota tersedia dan dalam periode penjualan |
| **Postkondisi Sukses** | Tiket elektronik diterbitkan dan terkirim kepada pembeli |
| **Pemicu** | Calon peserta membuka halaman pemesanan |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Membuka halaman pemesanan | Menampilkan jenis tiket, harga, dan sisa kuota |
| 2 | Memilih jenis dan jumlah tiket | Memvalidasi ketersediaan kuota (BR-104) |
| 3 | — | Menahan kuota selama batas waktu tertentu (BR-097) |
| 4 | Mengisi data pemesan dan data per peserta | Memvalidasi kelengkapan (BR-099) |
| 5 | — | Menampilkan rincian total dan biaya layanan (BR-066, BR-100) |
| 6 | Memilih kanal pembayaran dan mengonfirmasi | Membuat pesanan berstatus *Pending* |
| 7 | Menyelesaikan pembayaran | Menerima notifikasi status |
| 8 | — | Mengubah status pesanan menjadi *Paid* |
| 9 | — | Menerbitkan tiket elektronik berkode QR unik (BR-098) |
| 10 | — | Mengirim tiket melalui surel dan kanal pesan |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Kuota habis saat proses berlangsung | Sistem memberi tahu dan menawarkan jenis tiket lain atau daftar tunggu |
| A2 | Batas waktu penahanan terlampaui | Sistem melepaskan kuota dan membatalkan pesanan (BR-097) |
| A3 | Tiket gratis | Sistem melewati langkah pembayaran dan langsung menerbitkan tiket |
| A4 | Pembeli menggunakan kode diskon | Sistem memvalidasi dan menerapkan potongan sebelum konfirmasi |
| A5 | Pembelian beberapa tiket | Sistem meminta data setiap peserta dan menerbitkan tiket terpisah per peserta (BR-099) |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Pembayaran gagal | Sistem melepaskan penahanan kuota dan memberi tahu pembeli |
| E2 | Permintaan bersamaan melebihi kuota | Sistem menjamin tidak terjadi kelebihan penjualan (BR-104) |
| E3 | Pembayaran berhasil namun tiket gagal terbit | Sistem mencoba ulang penerbitan; jika tetap gagal, dieskalasi otomatis untuk penanganan manual (NFR-RL-009) |
| E4 | Event dibatalkan setelah pembelian | Sistem memproses pengembalian dana otomatis kepada seluruh pembeli (BR-102) |

**Requirement terkait:** FR-14-001 s.d. FR-14-014, FR-14-020
**Business rule terkait:** BR-095 s.d. BR-104

---

## UC-008 — Menerbitkan Sertifikat Massal

| Atribut | Nilai |
|---|---|
| **ID** | UC-008 |
| **Aktor Utama** | Event Owner (ROLE-03) |
| **Prioritas** | Must |
| **Fase** | 2 |
| **Prakondisi** | Event berstatus *Completed*; data kehadiran tersedia; rancangan sertifikat telah disiapkan |
| **Postkondisi Sukses** | Sertifikat terbit dan terkirim kepada peserta yang memenuhi syarat |
| **Pemicu** | Penyelenggara memilih "Terbitkan Sertifikat" |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Membuka modul sertifikat | Menampilkan rancangan dan daftar peserta |
| 2 | Menetapkan syarat kelayakan | Menghitung jumlah peserta yang memenuhi syarat (BR-106) |
| 3 | Memetakan bidang dinamis ke data peserta | Menampilkan pratinjau dengan data peserta pertama |
| 4 | Mengonfirmasi penerbitan | Memulai proses di latar belakang (NFR-PF-008) |
| 5 | — | Menghasilkan sertifikat dengan nomor unik per peserta (BR-107) |
| 6 | — | Mengirim sertifikat kepada setiap peserta |
| 7 | — | Menampilkan ringkasan: terbit, terkirim, dan gagal |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Sebagian peserta tidak memenuhi syarat | Sistem melewati peserta tersebut dan melaporkan alasannya |
| A2 | Data peserta tidak lengkap | Sistem menandai dan meminta koreksi sebelum penerbitan |
| A3 | Penyelenggara perlu menerbitkan ulang | Sistem menerbitkan versi baru dan membatalkan nomor lama (BR-108) |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Proses gagal di tengah jalan | Sistem melanjutkan dari titik terakhir tanpa menerbitkan sertifikat ganda |
| E2 | Pengiriman gagal untuk sebagian peserta | Sistem mencoba ulang dan menyediakan unduhan manual sebagai alternatif |

**Requirement terkait:** FR-15-001 s.d. FR-15-007
**Business rule terkait:** BR-105 s.d. BR-108

---

## UC-009 — Membatalkan Event

| Atribut | Nilai |
|---|---|
| **ID** | UC-009 |
| **Aktor Utama** | Event Owner (ROLE-03) |
| **Prioritas** | Must |
| **Fase** | 1 |
| **Prakondisi** | Event berstatus *Published* atau *Ongoing* |
| **Postkondisi Sukses** | Event berstatus *Cancelled*; seluruh tamu diberi tahu; pengembalian dana diproses bila berlaku |
| **Pemicu** | Penyelenggara memilih "Batalkan Event" |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Memilih "Batalkan Event" | Menampilkan dampak pembatalan: jumlah tamu terdampak dan nilai transaksi yang akan dikembalikan |
| 2 | Mengisi alasan pembatalan | Menyimpan alasan untuk keperluan audit |
| 3 | Mengonfirmasi dengan verifikasi tambahan | Memvalidasi identitas pengguna |
| 4 | — | Mengubah status menjadi *Cancelled* |
| 5 | — | Menghentikan seluruh pengiriman terjadwal (BR-018) |
| 6 | — | Mengirim pemberitahuan kepada seluruh tamu terdaftar |
| 7 | — | Memulai proses pengembalian dana bila terdapat transaksi tiket (BR-102) |
| 8 | — | Mengubah halaman undangan menjadi pemberitahuan pembatalan |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Terdapat transaksi hadiah digital | Sistem menampilkan peringatan bahwa pengembalian hadiah tidak otomatis dan memerlukan tindakan manual penyelenggara |
| A2 | Event ditunda, bukan dibatalkan | Sistem menyediakan opsi perubahan jadwal sebagai alternatif dengan pemberitahuan otomatis |

### Alur Pengecualian

| Kode | Kondisi | Penanganan |
|---|---|---|
| E1 | Sebagian pengembalian dana gagal | Sistem mencatat kegagalan dan mengeskalasi ke tim keuangan untuk penanganan manual |
| E2 | Event telah selesai dilaksanakan | Sistem menolak pembatalan dan menyarankan pengarsipan |

**Requirement terkait:** FR-02-014, FR-05-014, FR-14-014
**Business rule terkait:** BR-018, BR-102

---

## UC-010 — Mengelola Anggota Workspace

| Atribut | Nilai |
|---|---|
| **ID** | UC-010 |
| **Aktor Utama** | Workspace Admin (ROLE-10) |
| **Prioritas** | Must |
| **Fase** | 2 |
| **Prakondisi** | Ruang kerja organisasi telah dibuat; langganan aktif |
| **Postkondisi Sukses** | Anggota ditambahkan atau dikeluarkan; hak akses diterapkan |
| **Pemicu** | Admin membuka pengaturan anggota |

### Alur Utama

| # | Aktor | Sistem |
|---|---|---|
| 1 | Membuka pengaturan anggota | Menampilkan daftar anggota beserta peran dan status |
| 2 | Memilih "Undang Anggota" | Menampilkan formulir undangan |
| 3 | Memasukkan identitas dan memilih peran | Memvalidasi kuota anggota sesuai tier (BR-116) |
| 4 | Mengirim undangan | Mengirim tautan undangan bergranularitas peran |
| 5 | — | Mencatat perubahan dalam jejak audit (AUTH-06) |

### Alur Alternatif

| Kode | Kondisi | Penanganan |
|---|---|---|
| A1 | Kuota anggota terlampaui | Sistem menawarkan peningkatan tier |
| A2 | Admin mengeluarkan anggota | Sistem mencabut akses secara langsung dan mempertahankan event yang dibuat anggota tersebut (BR-117, BR-119) |
| A3 | Admin mengubah peran anggota | Sistem menerapkan perubahan pada sesi aktif tanpa perlu masuk ulang |
| A4 | Anggota yang dikeluarkan adalah satu-satunya admin | Sistem menolak dan meminta penunjukan admin pengganti terlebih dahulu (BR-115) |

**Requirement terkait:** FR-16-001 s.d. FR-16-004, FR-16-010, FR-16-011
**Business rule terkait:** BR-115 s.d. BR-119

---

# 8. Acceptance Criteria

Kriteria penerimaan ditulis dalam format **Given–When–Then** agar dapat langsung dijadikan dasar kasus uji.

## AC-003 — Pratinjau Undangan Cepat (US-003)

| # | Kriteria |
|---|---|
| AC-003-1 | **Given** pengguna baru telah memilih jenis event dan mengisi nama acara, **When** pengguna memilih sebuah template, **Then** pratinjau undangan menampilkan nama acara tersebut dalam ≤ 2 detik |
| AC-003-2 | **Given** pengguna sedang menyunting teks pada penyunting, **When** pengguna mengetik, **Then** pratinjau diperbarui dalam ≤ 200 ms tanpa kedipan tampilan |
| AC-003-3 | **Given** pengguna belum melakukan registrasi, **When** pengguna membuka galeri template, **Then** pengguna dapat melihat pratinjau lengkap tanpa diminta mendaftar |
| AC-003-4 | **Given** pengguna baru memulai dari halaman utama, **When** pengguna menyelesaikan alur terpandu, **Then** waktu median hingga publikasi tidak melebihi 10 menit pada pengujian dengan minimal 20 pengguna |

## AC-010 — Impor Daftar Tamu (US-010)

| # | Kriteria |
|---|---|
| AC-010-1 | **Given** berkas berisi 1.000 baris valid, **When** pengguna mengonfirmasi impor, **Then** seluruh 1.000 tamu tercatat dalam ≤ 30 detik |
| AC-010-2 | **Given** berkas dengan urutan kolom berbeda dari format contoh, **When** pengguna mengunggah berkas, **Then** sistem menampilkan antarmuka pemetaan kolom dan tidak menolak berkas |
| AC-010-3 | **Given** berkas berisi 50 baris valid dan 5 baris tanpa nomor kontak, **When** impor dijalankan, **Then** 50 baris tercatat dan sistem menyediakan laporan berisi 5 baris gagal beserta nomor baris dan alasannya |
| AC-010-4 | **Given** berkas berisi tamu dengan nomor telepon yang sudah terdaftar pada event yang sama, **When** sistem memeriksa duplikasi, **Then** baris tersebut ditandai sebagai duplikat dan pengguna diminta memilih tindakan sebelum impor dilanjutkan |
| AC-010-5 | **Given** proses impor terhenti karena kegagalan sistem, **When** pengguna memeriksa daftar tamu, **Then** tidak terdapat data separuh jadi — impor tercatat seluruhnya atau tidak sama sekali |
| AC-010-6 | **Given** pengguna pada tier dengan kuota 200 tamu dan telah memiliki 180 tamu, **When** pengguna mengimpor 50 tamu baru, **Then** sistem mengimpor 20 tamu, menghentikan sisanya, dan menampilkan penawaran peningkatan tier |

## AC-014 — Undangan Terpersonalisasi (US-014)

| # | Kriteria |
|---|---|
| AC-014-1 | **Given** tamu bernama "Budi Santoso" terdaftar, **When** tamu membuka tautan undangannya, **Then** halaman menampilkan "Budi Santoso" pada bagian sapaan |
| AC-014-2 | **Given** dua tamu berbeda pada event yang sama, **When** keduanya membuka undangan, **Then** masing-masing melihat namanya sendiri dan tautan keduanya berbeda |
| AC-014-3 | **Given** seseorang memperoleh tautan undangan milik tamu lain, **When** tautan dibuka, **Then** sistem menampilkan undangan atas nama tamu asli — bukan celah untuk mengakses data event lain |
| AC-014-4 | **Given** penyelenggara mencabut tautan seorang tamu, **When** tautan tersebut dibuka, **Then** sistem menampilkan halaman kesalahan tanpa mengungkapkan informasi apa pun tentang event |
| AC-014-5 | **Given** token undangan, **When** dilakukan percobaan penebakan berulang dari satu sumber, **Then** sistem membatasi laju permintaan setelah ambang tertentu |

## AC-020 — RSVP Tanpa Registrasi (US-020)

| # | Kriteria |
|---|---|
| AC-020-1 | **Given** tamu membuka undangan tanpa akun, **When** tamu memilih "Konfirmasi Kehadiran", **Then** formulir tampil langsung tanpa permintaan registrasi atau masuk |
| AC-020-2 | **Given** tamu berada pada halaman undangan, **When** tamu menyelesaikan RSVP, **Then** proses selesai dalam maksimal 3 ketukan |
| AC-020-3 | **Given** tamu telah mengirim RSVP, **When** tamu membuka kembali tautan yang sama, **Then** sistem menampilkan respons sebelumnya dan memungkinkan perubahan |
| AC-020-4 | **Given** batas waktu RSVP adalah tanggal tertentu, **When** tamu membuka undangan setelah tanggal tersebut, **Then** formulir tampil dalam mode baca saja disertai penjelasan |
| AC-020-5 | **Given** kuota pendamping seorang tamu adalah 2, **When** tamu memasukkan jumlah 4 orang, **Then** sistem menolak, menampilkan kuota yang tersedia, dan tidak menyimpan data |
| AC-020-6 | **Given** tamu mengirim RSVP, **When** penyimpanan berhasil, **Then** dasbor penyelenggara menampilkan pembaruan dalam ≤ 5 detik |

## AC-030 — Check-in Cepat (US-030)

| # | Kriteria |
|---|---|
| AC-030-1 | **Given** petugas berada pada mode pemindaian, **When** kode QR tamu dipindai, **Then** identitas tamu tampil dalam ≤ 1,5 detik |
| AC-030-2 | **Given** petugas telah menyelesaikan satu check-in, **When** proses selesai, **Then** sistem kembali ke mode pemindaian secara otomatis tanpa aksi tambahan |
| AC-030-3 | **Given** satu perangkat dan satu petugas, **When** diuji dengan antrean berkelanjutan, **Then** sistem memproses ≥ 20 tamu per menit |
| AC-030-4 | **Given** kode tamu telah dipindai sebelumnya, **When** kode dipindai kembali, **Then** sistem menampilkan peringatan jelas beserta waktu check-in sebelumnya, dan tidak mencatat kehadiran ganda secara diam-diam |

## AC-031 — Check-in Mode Luring (US-031)

| # | Kriteria |
|---|---|
| AC-031-1 | **Given** perangkat telah menyinkronkan data tamu, **When** koneksi jaringan diputus sepenuhnya, **Then** seluruh fungsi check-in tetap berjalan normal |
| AC-031-2 | **Given** perangkat dalam kondisi luring, **When** 300 tamu di-check-in, **Then** seluruh catatan tersimpan secara lokal tanpa kehilangan satu pun |
| AC-031-3 | **Given** terdapat catatan luring yang belum tersinkron, **When** koneksi jaringan pulih, **Then** seluruh catatan tersinkronisasi otomatis dalam ≤ 60 detik tanpa aksi petugas |
| AC-031-4 | **Given** perangkat dalam kondisi luring, **When** petugas membuka aplikasi, **Then** sistem menampilkan indikator status luring dan waktu sinkronisasi terakhir secara jelas |
| AC-031-5 | **Given** dua perangkat luring melakukan check-in tamu yang sama, **When** keduanya tersinkronisasi, **Then** sistem mempertahankan kedua catatan, menandai konflik, dan menghitung kehadiran hanya satu kali |
| AC-031-6 | **Given** perangkat dalam kondisi luring selama 8 jam berturut-turut, **When** digunakan terus-menerus, **Then** sistem tetap berfungsi tanpa penurunan kinerja |

## AC-040 — Angpao Digital (US-040, US-043)

| # | Kriteria |
|---|---|
| AC-040-1 | **Given** fitur hadiah aktif, **When** tamu membuka halaman undangan, **Then** opsi pemberian hadiah tampil dengan kanal pembayaran yang tersedia |
| AC-040-2 | **Given** tamu memasukkan nominal, **When** tamu melanjutkan, **Then** sistem menampilkan nominal, biaya layanan, dan total secara terpisah sebelum konfirmasi |
| AC-040-3 | **Given** tamu memilih anonim, **When** penyelenggara membuka rekapitulasi, **Then** identitas tamu tidak ditampilkan namun transaksi tetap tercatat |
| AC-040-4 | **Given** tamu lain membuka halaman undangan, **When** halaman ditampilkan, **Then** tidak terdapat informasi nominal pemberian dari tamu mana pun |
| AC-040-5 | **Given** pembayaran gagal di sisi penyedia, **When** tamu kembali ke halaman undangan, **Then** sistem menampilkan status gagal dengan pernyataan tegas bahwa tidak ada dana yang terpotong |
| AC-040-6 | **Given** penyedia mengirim notifikasi status yang sama dua kali, **When** sistem memproses notifikasi, **Then** transaksi tercatat tepat satu kali |

## AC-045 — Penerbitan Tiket (US-045)

| # | Kriteria |
|---|---|
| AC-045-1 | **Given** pembayaran tiket terkonfirmasi, **When** sistem memproses, **Then** tiket elektronik diterbitkan dan terkirim dalam ≤ 60 detik |
| AC-045-2 | **Given** sisa kuota tiket adalah 1, **When** dua pembeli menyelesaikan pembayaran secara bersamaan, **Then** hanya satu yang berhasil dan yang lain memperoleh pengembalian dana otomatis disertai pemberitahuan |
| AC-045-3 | **Given** pembeli membeli 3 tiket, **When** tiket diterbitkan, **Then** dihasilkan 3 kode QR berbeda dengan data peserta masing-masing |
| AC-045-4 | **Given** kuota tiket ditahan untuk sebuah pesanan, **When** batas waktu penahanan terlampaui tanpa pembayaran, **Then** kuota dilepaskan kembali dan tersedia bagi pembeli lain |
| AC-045-5 | **Given** satu tiket telah digunakan untuk check-in, **When** kode yang sama dipindai kembali, **Then** sistem menolak dan menampilkan peringatan |

## AC-056 — Sertifikat Massal (US-056)

| # | Kriteria |
|---|---|
| AC-056-1 | **Given** 1.000 peserta memenuhi syarat kehadiran, **When** penyelenggara menerbitkan sertifikat, **Then** seluruh sertifikat dihasilkan dalam ≤ 5 menit di latar belakang |
| AC-056-2 | **Given** proses penerbitan berjalan, **When** penyelenggara meninggalkan halaman, **Then** proses tetap berlanjut dan penyelenggara diberi tahu setelah selesai |
| AC-056-3 | **Given** seorang peserta tidak memenuhi syarat kehadiran minimum, **When** penerbitan dijalankan, **Then** peserta tersebut dilewati dan tercantum dalam laporan beserta alasannya |
| AC-056-4 | **Given** sebuah sertifikat telah diterbitkan, **When** nomor uniknya dimasukkan pada halaman verifikasi publik, **Then** sistem menampilkan keabsahan sertifikat beserta nama peserta dan nama event |
| AC-056-5 | **Given** sertifikat dibatalkan oleh penyelenggara, **When** nomornya diverifikasi, **Then** sistem menyatakan sertifikat tidak berlaku |

## AC-060 — Tier Gratis Berfungsi (US-060)

| # | Kriteria |
|---|---|
| AC-060-1 | **Given** pengguna pada tier gratis, **When** pengguna membuat dan mempublikasikan event, **Then** event berfungsi penuh untuk hingga 50 tamu tanpa batas waktu percobaan |
| AC-060-2 | **Given** event dibuat pada tier gratis, **When** tamu membuka undangan, **Then** tanda air platform tampil pada posisi yang terlihat namun tidak mengganggu keterbacaan konten |
| AC-060-3 | **Given** pengguna gratis telah mencapai 45 tamu, **When** pengguna menambahkan tamu, **Then** sistem menampilkan peringatan mendekati batas beserta opsi peningkatan |
| AC-060-4 | **Given** pengguna gratis mencoba mengakses fitur berbayar, **When** fitur dipilih, **Then** sistem menjelaskan manfaat fitur dan menawarkan peningkatan, tanpa menyembunyikan keberadaan fitur |

---

# 9. Feature Priority — MoSCoW

## 9.1 Prinsip Prioritisasi

| Prinsip | Penjelasan |
|---|---|
| P1 | **Must** hanya untuk fitur yang tanpanya rilis fase tersebut tidak dapat dilakukan |
| P2 | Proporsi Must dalam satu fase tidak melebihi 60% dari total kapasitas — menyisakan ruang untuk ketidakpastian |
| P3 | Fitur yang menyentuh uang atau operasional hari-H secara otomatis menjadi Must — kegagalannya bersifat *irreversible* |
| P4 | Fitur ekosistem (marketplace) tidak pernah Must sebelum ada volume pengguna — dua sisi yang kosong adalah kegagalan yang mahal |

## 9.2 MoSCoW per Fase

### Fase 0 — Foundation (Bulan 1–3)

| Prioritas | Fitur |
|---|---|
| **MUST** | Registrasi & autentikasi (MOD-01) · Pembuatan event 12 vertikal (FR-02-001, 002) · Alur terpandu (FR-02-003) · Penyimpanan otomatis (FR-02-004) · Galeri & penyunting template (MOD-03) · Impor daftar tamu (FR-04-002 s.d. 005) · Tautan undangan unik (FR-05-001, 002) · Distribusi via kanal pesan (FR-05-004) · RSVP tanpa akun (MOD-06) · Dasbor RSVP (FR-06-007, 009) · Buku ucapan (MOD-07) · Tier gratis dengan tanda air (FR-03-006) |
| **SHOULD** | Pertanyaan tambahan RSVP (FR-06-006) · Riwayat versi desain (FR-03-010) · Pengelompokan tamu (FR-04-006) |
| **COULD** | Penjadwalan pengiriman (FR-05-006) · Tampilan ucapan layar besar (FR-07-007) |
| **WON'T** | Segala bentuk pembayaran · Check-in · Kolaborasi tim · Analitik |

### Fase 1 — Win the Wedding (Bulan 4–9)

| Prioritas | Fitur |
|---|---|
| **MUST** | Check-in QR dengan mode luring (MOD-08 — seluruh butir M) · Daftar tamu cetak cadangan (FR-08-017) · Angpao digital (MOD-09) · Galeri kolaboratif (MOD-10) · Tier berbayar & penagihan (MOD-13) · Notifikasi & pengingat otomatis (MOD-20) · Buku kontak lintas event (FR-04-011, 012) |
| **SHOULD** | Denah tempat duduk (MOD-11) · Kolaborasi vendor (MOD-12) · Kode promo & rujukan (FR-13-013) · Penyaringan konten otomatis (FR-07-004) |
| **COULD** | Undangan video · Pesanan cetak fisik (FR-05-012) · Galeri langsung (FR-10-008) |
| **WON'T** | Ticketing berbayar · Sertifikat · Workspace organisasi · Marketplace |

### Fase 2 — Expand Verticals (Bulan 10–18)

| Prioritas | Fitur |
|---|---|
| **MUST** | Ticketing & pembayaran (MOD-14) · Sertifikat & kehadiran (MOD-15) · Workspace tim (MOD-16) · Event hybrid & daring (MOD-17) · Langganan organisasi (FR-13-004) · Analitik & laporan (MOD-19) · Duplikasi event (FR-02-012) · Brand kit (FR-03-011, FR-16-005) |
| **SHOULD** | Iuran & penggalangan dana (MOD-18) · Survei pasca-acara (FR-19-006) · Penempatan meja otomatis (FR-11-005) · Kiosk check-in mandiri (FR-08-014) |
| **COULD** | Estimasi kehadiran prediktif (FR-06-011) · Pelacakan anggaran vendor (FR-12-008) · Daftar keinginan hadiah (FR-09-013) |
| **WON'T** | Marketplace kreator · Ruang komunitas · Multi-bahasa · Fitur enterprise |

### Fase 3 — Institution & Community (Bulan 19–30)

| Prioritas | Fitur |
|---|---|
| **MUST** | SSO & kontrol akses enterprise (FR-01-010, MOD-21) · Jejak audit menyeluruh (FR-21-001) · Kebijakan retensi (FR-21-002) · Laporan kehadiran resmi (FR-21-009) · Ruang komunitas (MOD-22) · Marketplace kreator dasar (MOD-23) |
| **SHOULD** | Alur persetujuan berjenjang (FR-21-007) · Format protokoler (FR-21-008) · Residensi data (FR-21-003) · Iuran keanggotaan (FR-22-008) |
| **COULD** | Lencana digital (FR-15-010) · Tanya jawab & pemungutan suara (FR-17-007) · Pemindahan tiket (FR-14-018) |
| **WON'T** | Ekspansi regional · Fitur berbasis kecerdasan buatan |

### Fase 4 — Platform & Regional (Bulan 31–48)

| Prioritas | Fitur |
|---|---|
| **MUST** | Multi-bahasa & multi-mata uang (MOD-26) · Marketplace kreator berskala penuh (MOD-23) · Kanal pembayaran per negara (FR-26-004) |
| **SHOULD** | Marketplace vendor (MOD-24) · Antarmuka terbuka untuk mitra (NFR-IN-003) · Program white-label |
| **COULD** | Bantuan berbasis kecerdasan buatan (MOD-27) · Pengelompokan foto otomatis (FR-10-009) · Pembandingan kinerja antar event (FR-19-008) |
| **WON'T** | Ekspansi ke pasar Barat · Penyunting desain penuh yang menyaingi pemain desain umum · Aplikasi pesan mandiri · Layanan penyelenggaraan event |

## 9.3 Matriks Nilai vs Kompleksitas

```mermaid
quadrantChart
    title Prioritisasi Fitur — Nilai Bisnis vs Kompleksitas
    x-axis Kompleksitas Rendah --> Kompleksitas Tinggi
    y-axis Nilai Rendah --> Nilai Tinggi
    quadrant-1 Proyek Besar
    quadrant-2 Kemenangan Cepat
    quadrant-3 Isian
    quadrant-4 Pertimbangkan Ulang
    "RSVP tanpa akun": [0.25, 0.92]
    "Impor daftar tamu": [0.35, 0.88]
    "Tautan personal": [0.20, 0.85]
    "Tanda air tier gratis": [0.10, 0.80]
    "Check-in luring": [0.85, 0.95]
    "Angpao digital": [0.70, 0.82]
    "Ticketing berbayar": [0.80, 0.78]
    "Sertifikat massal": [0.45, 0.75]
    "Workspace tim": [0.65, 0.70]
    "Denah tempat duduk": [0.50, 0.55]
    "Marketplace kreator": [0.90, 0.60]
    "Ruang komunitas": [0.75, 0.65]
    "Bantuan AI": [0.70, 0.35]
    "Pengelompokan wajah": [0.88, 0.30]
    "Pemindahan tiket": [0.55, 0.25]
```

## 9.4 Catatan Prioritisasi yang Perlu Diperdebatkan

| # | Isu | Argumen |
|---|---|---|
| 1 | **Check-in luring berkompleksitas tinggi namun tetap Must** | Ini adalah satu-satunya butir dengan kompleksitas tinggi yang tidak dapat diturunkan prioritasnya. Sinkronisasi dua arah dengan penyelesaian konflik adalah pekerjaan berat, tetapi kegagalannya bersifat permanen dan akan diceritakan kepada ratusan tamu. Alternatif "daring saja" bukan pilihan yang layak. |
| 2 | **Marketplace kreator ditunda hingga Fase 3** | Business Analysis menempatkan marketplace sebagai moat utama, sehingga godaan untuk membangunnya lebih awal sangat kuat. Namun marketplace tanpa permintaan hanya menghasilkan kreator yang kecewa dan pergi. Suplai template Fase 0–2 sebaiknya diproduksi secara internal. |
| 3 | **Fitur kecerdasan buatan berada di Could, bukan Must** | Fitur ini menarik untuk dipresentasikan namun tidak menyelesaikan masalah utama pengguna. Tidak ada pengguna yang beralih platform karena saran desain otomatis; mereka beralih karena kehilangan data tamu di lembar sebar. |
| 4 | **Tanda air tier gratis berkompleksitas rendah namun bernilai sangat tinggi** | Ini adalah fitur dengan rasio nilai terhadap upaya tertinggi dalam keseluruhan sistem — ia adalah mesin distribusi produk. Harus dikerjakan pada Fase 0 tanpa penundaan. |

---

# 10. Activity Diagram

## AD-01 — Pembuatan dan Publikasi Event

### Mermaid

```mermaid
flowchart TD
    START([Mulai]) --> A1["Pilih 'Buat Event Baru'"]
    A1 --> A2["Pilih jenis event<br/>dari 12 vertikal"]
    A2 --> A3["Sistem memuat konfigurasi<br/>bidang & modul sesuai jenis"]
    A3 --> A4["Isi data dasar:<br/>nama, tanggal, waktu, lokasi"]
    A4 --> D1{"Tanggal valid?<br/>BR-014"}
    D1 -->|Tidak| A5["Tampilkan pesan koreksi"] --> A4
    D1 -->|Ya| A6["Simpan otomatis sebagai Draft"]
    A6 --> A7["Pilih template undangan"]
    A7 --> A8["Sesuaikan desain & konten"]
    A8 --> A9["Simpan otomatis"]
    A9 --> D2{"Pengguna memilih<br/>Publikasikan?"}
    D2 -->|Belum| A8
    D2 -->|Ya| D3{"Kuota event tier<br/>mencukupi? BR-023"}
    D3 -->|Tidak| A10["Tawarkan peningkatan tier"] --> END2([Tetap Draft])
    D3 -->|Ya| D4{"Validasi kelengkapan<br/>lolos? BR-013"}
    D4 -->|Tidak| A11["Tampilkan daftar bidang<br/>yang belum lengkap"] --> A4
    D4 -->|Ya| A12["Terapkan tanda air<br/>bila tier gratis BR-027"]
    A12 --> A13["Hasilkan tautan publik event"]
    A13 --> A14["Ubah status menjadi Published"]
    A14 --> A15["Catat jejak audit"]
    A15 --> END1([Event Terpublikasi])
```

### PlantUML

```plantuml
@startuml
start
:Pilih "Buat Event Baru";
:Pilih jenis event dari 12 vertikal;
:Sistem memuat konfigurasi bidang & modul;
repeat
  :Isi data dasar (nama, tanggal, lokasi);
  if (Tanggal valid? BR-014) then (tidak)
    :Tampilkan pesan koreksi;
  else (ya)
    break
  endif
repeat while (ulangi)
:Simpan otomatis sebagai Draft;
:Pilih template undangan;
repeat
  :Sesuaikan desain & konten;
  :Simpan otomatis;
repeat while (belum publikasi?) is (ya) not (tidak)
if (Kuota event tier mencukupi? BR-023) then (tidak)
  :Tawarkan peningkatan tier;
  stop
else (ya)
endif
if (Validasi kelengkapan lolos? BR-013) then (tidak)
  :Tampilkan bidang belum lengkap;
  stop
else (ya)
endif
:Terapkan tanda air bila tier gratis (BR-027);
:Hasilkan tautan publik event;
:Ubah status menjadi Published;
:Catat jejak audit;
stop
@enduml
```

---

## AD-02 — Impor Tamu dan Distribusi Undangan

### Mermaid

```mermaid
flowchart TD
    START([Mulai]) --> B1["Unggah berkas daftar tamu"]
    B1 --> D1{"Format berkas<br/>dikenali?"}
    D1 -->|Tidak| B2["Tolak & tampilkan<br/>format yang didukung"] --> END3([Gagal])
    D1 -->|Ya| B3["Baca baris & tampilkan<br/>antarmuka pemetaan kolom"]
    B3 --> B4["Pengguna menyesuaikan pemetaan"]
    B4 --> B5["Tampilkan pratinjau 10 baris"]
    B5 --> B6["Periksa duplikasi BR-031"]
    B6 --> B7["Tampilkan ringkasan:<br/>valid / duplikat / bermasalah"]
    B7 --> D2{"Ada duplikat?"}
    D2 -->|Ya| B8["Pengguna pilih:<br/>lewati atau perbarui"] --> B9
    D2 -->|Tidak| B9["Konfirmasi impor"]
    B9 --> D3{"Kuota tamu tier<br/>mencukupi? BR-023"}
    D3 -->|Tidak| B10["Impor hingga batas kuota<br/>+ tawarkan peningkatan"] --> B11
    D3 -->|Ya| B11["Proses seluruh baris valid<br/>secara menyeluruh BR-032"]
    B11 --> B12["Laporkan hasil +<br/>unduhan baris gagal"]
    B12 --> B13["Susun naskah pesan<br/>dengan variabel dinamis"]
    B13 --> B14["Pilih penerima:<br/>seluruh / per kelompok"]
    B14 --> D4{"Kuota pengiriman<br/>mencukupi? BR-038"}
    D4 -->|Tidak| B15["Tawarkan kredit tambahan"] --> END3
    D4 -->|Ya| B16["Hasilkan tautan unik<br/>per tamu BR-035"]
    B16 --> B17["Antrekan & kirim bertahap"]
    B17 --> D5{"Pengiriman berhasil?"}
    D5 -->|Gagal| B18["Coba ulang bertahap BR-138"]
    B18 --> D6{"Masih gagal setelah<br/>batas percobaan?"}
    D6 -->|Ya| B19["Beralih ke kanal cadangan BR-139"] --> B20
    D6 -->|Tidak| B17
    D5 -->|Berhasil| B20["Perbarui status per tamu BR-037"]
    B20 --> END1([Undangan Tersebar])
```

### PlantUML

```plantuml
@startuml
start
:Unggah berkas daftar tamu;
if (Format dikenali?) then (tidak)
  :Tolak & tampilkan format didukung;
  stop
else (ya)
endif
:Baca baris & tampilkan pemetaan kolom;
:Pengguna menyesuaikan pemetaan;
:Tampilkan pratinjau 10 baris;
:Periksa duplikasi (BR-031);
:Tampilkan ringkasan valid/duplikat/bermasalah;
if (Ada duplikat?) then (ya)
  :Pengguna pilih lewati atau perbarui;
endif
:Konfirmasi impor;
if (Kuota tamu mencukupi? BR-023) then (tidak)
  :Impor hingga batas + tawarkan peningkatan;
else (ya)
  :Proses seluruh baris valid (BR-032);
endif
:Laporkan hasil + unduhan baris gagal;
:Susun naskah pesan dengan variabel dinamis;
:Pilih penerima;
if (Kuota pengiriman mencukupi? BR-038) then (tidak)
  :Tawarkan kredit tambahan;
  stop
else (ya)
endif
:Hasilkan tautan unik per tamu (BR-035);
:Antrekan & kirim bertahap;
if (Pengiriman berhasil?) then (gagal)
  :Coba ulang bertahap (BR-138);
  if (Masih gagal?) then (ya)
    :Beralih ke kanal cadangan (BR-139);
  endif
endif
:Perbarui status pengiriman per tamu (BR-037);
stop
@enduml
```

---

## AD-03 — Alur RSVP Tamu

### Mermaid

```mermaid
flowchart TD
    START([Tamu membuka tautan]) --> D1{"Token valid &<br/>belum dicabut?"}
    D1 -->|Tidak| C1["Tampilkan halaman kesalahan<br/>tanpa bocorkan info event BR-039"] --> END3([Selesai])
    D1 -->|Ya| C2["Catat kejadian pembukaan BR-037"]
    C2 --> D2{"Event dibatalkan?"}
    D2 -->|Ya| C3["Tampilkan pemberitahuan<br/>pembatalan"] --> END3
    D2 -->|Tidak| C4["Tampilkan undangan<br/>terpersonalisasi"]
    C4 --> D3{"Batas waktu RSVP<br/>terlampaui? BR-042"}
    D3 -->|Ya| C5["Tampilkan mode baca saja<br/>+ penjelasan"] --> END3
    D3 -->|Tidak| C6["Tamu pilih<br/>'Konfirmasi Kehadiran'"]
    C6 --> D4{"Sudah pernah<br/>merespons?"}
    D4 -->|Ya| C7["Tampilkan respons<br/>sebelumnya untuk diubah"] --> C8
    D4 -->|Tidak| C8["Tampilkan formulir RSVP<br/>tanpa registrasi BR-041"]
    C8 --> C9["Pilih status kehadiran"]
    C9 --> D5{"Status = Hadir?"}
    D5 -->|Tidak| C13["Tawarkan kirim ucapan"] --> C14
    D5 -->|Ya| C10["Isi jumlah orang"]
    C10 --> D6{"Jumlah dalam<br/>kuota? BR-033"}
    D6 -->|Tidak| C11["Tolak & tampilkan<br/>kuota tersedia"] --> C10
    D6 -->|Ya| C12["Isi pertanyaan tambahan"]
    C12 --> C14["Kirim respons"]
    C14 --> D7{"Koneksi tersedia?"}
    D7 -->|Tidak| C15["Tahan lokal &<br/>kirim ulang saat pulih"] --> C16
    D7 -->|Ya| C16["Simpan respons + waktu"]
    C16 --> C17["Perbarui dasbor penyelenggara<br/>NFR-PF-007"]
    C17 --> C18["Notifikasi penyelenggara"]
    C18 --> C19["Tampilkan konfirmasi +<br/>opsi tambah ke kalender"]
    C19 --> END1([RSVP Tercatat])
```

### PlantUML

```plantuml
@startuml
start
:Tamu membuka tautan undangan;
if (Token valid & belum dicabut?) then (tidak)
  :Tampilkan halaman kesalahan (BR-039);
  stop
else (ya)
endif
:Catat kejadian pembukaan (BR-037);
if (Event dibatalkan?) then (ya)
  :Tampilkan pemberitahuan pembatalan;
  stop
else (tidak)
endif
:Tampilkan undangan terpersonalisasi;
if (Batas waktu RSVP terlampaui? BR-042) then (ya)
  :Tampilkan mode baca saja;
  stop
else (tidak)
endif
:Tamu pilih "Konfirmasi Kehadiran";
if (Sudah pernah merespons?) then (ya)
  :Tampilkan respons sebelumnya;
endif
:Tampilkan formulir RSVP tanpa registrasi (BR-041);
:Pilih status kehadiran;
if (Status = Hadir?) then (ya)
  repeat
    :Isi jumlah orang;
  repeat while (Melebihi kuota? BR-033) is (ya) not (tidak)
  :Isi pertanyaan tambahan;
else (tidak)
  :Tawarkan kirim ucapan;
endif
:Kirim respons;
if (Koneksi tersedia?) then (tidak)
  :Tahan lokal & kirim ulang saat pulih;
endif
:Simpan respons + waktu;
:Perbarui dasbor penyelenggara;
:Notifikasi penyelenggara;
:Tampilkan konfirmasi + opsi kalender;
stop
@enduml
```

---

## AD-04 — Check-in dengan Mode Luring `[KRITIS]`

> Diagram ini menggambarkan alur paling kritis dalam sistem. Setiap cabang kegagalan **wajib** memiliki jalur pemulihan yang tidak bergantung pada koneksi jaringan.

### Mermaid

```mermaid
flowchart TD
    START([Petugas buka modul check-in]) --> E1["Muat data tamu dari<br/>penyimpanan lokal perangkat"]
    E1 --> E2["Tampilkan indikator koneksi<br/>& waktu sinkronisasi terakhir"]
    E2 --> E3["Mode pemindaian aktif"]
    E3 --> D1{"Kamera berfungsi?"}
    D1 -->|Tidak| E4["Sediakan input kode manual"] --> E6
    D1 -->|Ya| E5["Pindai kode QR tamu"]
    E5 --> D2{"Kode dikenali<br/>di data lokal? BR-050"}
    D2 -->|Tidak| D3{"Tamu ada di<br/>daftar nama?"}
    D3 -->|Ya| E7["Check-in manual<br/>berdasarkan nama BR-053"] --> E10
    D3 -->|Tidak| E8["Catat sebagai tamu<br/>tak terdaftar BR-054"] --> E10
    D2 -->|Ya| E6["Validasi status kode"]
    E6 --> D4{"Kode sudah<br/>dipindai? BR-052"}
    D4 -->|Ya| E9["Tampilkan peringatan +<br/>waktu check-in sebelumnya"]
    E9 --> D5{"Petugas setujui<br/>secara manual?"}
    D5 -->|Tidak| E3
    D5 -->|Ya| E10["Tampilkan nama, kelompok,<br/>nomor meja"]
    D4 -->|Tidak| E10
    E10 --> E11["Konfirmasi jumlah orang hadir"]
    E11 --> E12["Catat kehadiran + waktu +<br/>identitas petugas BR-056"]
    E12 --> E13["Simpan ke penyimpanan lokal<br/>tandai belum tersinkron"]
    E13 --> E14["Konfirmasi visual<br/>&le; 1,5 detik NFR-PF-005"]
    E14 --> D6{"Koneksi tersedia?"}
    D6 -->|Tidak| E15["Tetap luring<br/>lanjut melayani BR-051"] --> E3
    D6 -->|Ya| E16["Sinkronkan catatan ke server"]
    E16 --> D7{"Konflik data<br/>antar perangkat? BR-055"}
    D7 -->|Ya| E17["Pertahankan seluruh catatan,<br/>tandai konflik, hitung sekali"] --> E18
    D7 -->|Tidak| E18["Perbarui statistik kehadiran<br/>secara langsung"]
    E18 --> E3
    E3 -.->|"Seluruh sistem gagal"| E19["Gunakan daftar tamu cetak<br/>BR-058 — jalur darurat terakhir"]
```

### PlantUML

```plantuml
@startuml
start
:Petugas buka modul check-in;
:Muat data tamu dari penyimpanan lokal;
:Tampilkan indikator koneksi & sinkronisasi terakhir;
repeat
  :Mode pemindaian aktif;
  if (Kamera berfungsi?) then (tidak)
    :Sediakan input kode manual;
  else (ya)
    :Pindai kode QR tamu;
  endif
  if (Kode dikenali di data lokal? BR-050) then (tidak)
    if (Tamu ada di daftar nama?) then (ya)
      :Check-in manual berdasarkan nama (BR-053);
    else (tidak)
      :Catat sebagai tamu tak terdaftar (BR-054);
    endif
  else (ya)
    if (Kode sudah dipindai? BR-052) then (ya)
      :Tampilkan peringatan + waktu sebelumnya;
      if (Petugas setujui manual?) then (tidak)
        :Kembali ke mode pemindaian;
      endif
    endif
  endif
  :Tampilkan nama, kelompok, nomor meja;
  :Konfirmasi jumlah orang hadir;
  :Catat kehadiran + waktu + petugas (BR-056);
  :Simpan lokal, tandai belum tersinkron;
  :Konfirmasi visual <= 1,5 detik;
  if (Koneksi tersedia?) then (ya)
    :Sinkronkan catatan ke server;
    if (Konflik antar perangkat? BR-055) then (ya)
      :Pertahankan semua catatan, tandai konflik, hitung sekali;
    endif
    :Perbarui statistik kehadiran;
  else (tidak)
    :Tetap luring, lanjut melayani (BR-051);
  endif
repeat while (Masih ada tamu?) is (ya) not (tidak)
note right: Jalur darurat terakhir —\nbila seluruh sistem gagal,\ngunakan daftar tamu cetak (BR-058)
stop
@enduml
```

---

## AD-05 — Pembelian Tiket dan Pembayaran

### Mermaid

```mermaid
flowchart TD
    START([Buka halaman pemesanan]) --> F1["Tampilkan jenis tiket,<br/>harga, sisa kuota"]
    F1 --> F2["Pilih jenis & jumlah tiket"]
    F2 --> D1{"Kuota tersedia?<br/>BR-104"}
    D1 -->|Tidak| F3["Tawarkan jenis lain<br/>atau daftar tunggu"] --> END3([Selesai])
    D1 -->|Ya| F4["Tahan kuota selama<br/>batas waktu BR-097"]
    F4 --> F5["Isi data pemesan &<br/>data per peserta BR-099"]
    F5 --> F6["Tampilkan rincian total &<br/>biaya layanan BR-066, BR-100"]
    F6 --> D2{"Tiket gratis?"}
    D2 -->|Ya| F11["Terbitkan tiket langsung"]
    D2 -->|Tidak| F7["Pilih kanal pembayaran"]
    F7 --> F8["Buat pesanan status Pending"]
    F8 --> F9["Alihkan ke antarmuka<br/>pembayaran penyedia"]
    F9 --> D3{"Pembayaran selesai<br/>dalam batas waktu?"}
    D3 -->|Tidak| F10["Lepaskan penahanan kuota<br/>batalkan pesanan BR-097"] --> END3
    D3 -->|Ya| D4{"Notifikasi status<br/>diterima?"}
    D4 -->|Tidak| F12["Periksa status berkala<br/>hingga batas waktu"] --> D4
    D4 -->|Ya| D5{"Status berhasil?"}
    D5 -->|Tidak| F13["Tandai Failed, lepaskan kuota,<br/>beri tahu pembeli BR-067"] --> END3
    D5 -->|Ya| F14["Terapkan idempotensi —<br/>cegah pencatatan ganda"]
    F14 --> F15["Ubah status pesanan<br/>menjadi Paid"]
    F15 --> F11["Terbitkan tiket elektronik<br/>berkode QR unik BR-098"]
    F11 --> D6{"Penerbitan berhasil?"}
    D6 -->|Tidak| F16["Coba ulang; bila gagal,<br/>eskalasi otomatis NFR-RL-009"] --> D6
    D6 -->|Ya| F17["Kirim tiket via surel<br/>& kanal pesan &le; 60 detik"]
    F17 --> END1([Tiket Diterbitkan])
```

### PlantUML

```plantuml
@startuml
start
:Buka halaman pemesanan;
:Tampilkan jenis tiket, harga, sisa kuota;
:Pilih jenis & jumlah tiket;
if (Kuota tersedia? BR-104) then (tidak)
  :Tawarkan jenis lain atau daftar tunggu;
  stop
else (ya)
endif
:Tahan kuota selama batas waktu (BR-097);
:Isi data pemesan & data per peserta (BR-099);
:Tampilkan rincian total & biaya layanan (BR-066, BR-100);
if (Tiket gratis?) then (tidak)
  :Pilih kanal pembayaran;
  :Buat pesanan status Pending;
  :Alihkan ke antarmuka pembayaran;
  if (Pembayaran selesai dalam batas waktu?) then (tidak)
    :Lepaskan kuota, batalkan pesanan (BR-097);
    stop
  else (ya)
  endif
  while (Notifikasi status diterima?) is (belum)
    :Periksa status berkala;
  endwhile (ya)
  if (Status berhasil?) then (tidak)
    :Tandai Failed, lepaskan kuota, beri tahu (BR-067);
    stop
  else (ya)
  endif
  :Terapkan idempotensi;
  :Ubah status pesanan menjadi Paid;
endif
repeat
  :Terbitkan tiket elektronik berkode QR (BR-098);
repeat while (Penerbitan gagal?) is (ya) not (tidak)
:Kirim tiket via surel & kanal pesan (<= 60 detik);
stop
@enduml
```

---

# 11. Sequence Diagram

## SD-01 — Publikasi Event

### Mermaid

```mermaid
sequenceDiagram
    actor EO as Event Owner
    participant UI as Antarmuka Web
    participant EVT as Layanan Event
    participant SUB as Layanan Langganan
    participant AUD as Layanan Audit

    EO->>UI: Pilih "Publikasikan"
    UI->>EVT: Permintaan publikasi event
    EVT->>SUB: Periksa kuota tier (BR-023)
    alt Kuota tidak mencukupi
        SUB-->>EVT: Kuota habis
        EVT-->>UI: Tolak + tawarkan peningkatan
        UI-->>EO: Tampilkan penawaran tier
    else Kuota mencukupi
        SUB-->>EVT: Kuota tersedia
        EVT->>EVT: Validasi kelengkapan (BR-013)
        alt Validasi gagal
            EVT-->>UI: Daftar bidang belum lengkap
            UI-->>EO: Tampilkan bidang bermasalah
        else Validasi lolos
            EVT->>EVT: Terapkan tanda air bila tier gratis (BR-027)
            EVT->>EVT: Hasilkan tautan publik
            EVT->>EVT: Ubah status menjadi Published
            EVT->>AUD: Catat aksi publikasi
            AUD-->>EVT: Tercatat
            EVT-->>UI: Berhasil + tautan event
            UI-->>EO: Tampilkan konfirmasi & langkah berikutnya
        end
    end
```

### PlantUML

```plantuml
@startuml
actor "Event Owner" as EO
participant "Antarmuka Web" as UI
participant "Layanan Event" as EVT
participant "Layanan Langganan" as SUB
participant "Layanan Audit" as AUD

EO -> UI : Pilih "Publikasikan"
UI -> EVT : Permintaan publikasi event
EVT -> SUB : Periksa kuota tier (BR-023)

alt Kuota tidak mencukupi
    SUB --> EVT : Kuota habis
    EVT --> UI : Tolak + tawarkan peningkatan
    UI --> EO : Tampilkan penawaran tier
else Kuota mencukupi
    SUB --> EVT : Kuota tersedia
    EVT -> EVT : Validasi kelengkapan (BR-013)
    alt Validasi gagal
        EVT --> UI : Daftar bidang belum lengkap
        UI --> EO : Tampilkan bidang bermasalah
    else Validasi lolos
        EVT -> EVT : Terapkan tanda air bila tier gratis (BR-027)
        EVT -> EVT : Hasilkan tautan publik
        EVT -> EVT : Ubah status menjadi Published
        EVT -> AUD : Catat aksi publikasi
        AUD --> EVT : Tercatat
        EVT --> UI : Berhasil + tautan event
        UI --> EO : Tampilkan konfirmasi
    end
end
@enduml
```

---

## SD-02 — Distribusi Undangan Massal

### Mermaid

```mermaid
sequenceDiagram
    actor EO as Event Owner
    participant UI as Antarmuka Web
    participant INV as Layanan Undangan
    participant QUE as Antrean Pengiriman
    participant MSG as Penyedia Pesan Utama
    participant FBK as Kanal Cadangan
    participant NOT as Layanan Notifikasi

    EO->>UI: Konfirmasi kirim ke 300 tamu
    UI->>INV: Permintaan distribusi
    INV->>INV: Periksa kuota pengiriman (BR-038)
    INV->>INV: Hasilkan token unik per tamu (BR-035)
    INV->>QUE: Antrekan 300 pesan
    INV-->>UI: Diterima, diproses di latar belakang
    UI-->>EO: Tampilkan indikator proses

    loop Untuk setiap pesan dalam antrean
        QUE->>MSG: Kirim pesan terpersonalisasi
        alt Pengiriman berhasil
            MSG-->>QUE: Status terkirim
            QUE->>INV: Perbarui status tamu (BR-037)
        else Pengiriman gagal sementara
            MSG-->>QUE: Kesalahan sementara
            QUE->>QUE: Jadwalkan percobaan ulang (BR-138)
            QUE->>MSG: Coba ulang
        else Penyedia tidak tersedia
            MSG-->>QUE: Layanan tidak merespons
            QUE->>FBK: Alihkan ke kanal cadangan (BR-139)
            FBK-->>QUE: Status terkirim
            QUE->>INV: Perbarui status + catat kanal
        end
    end

    QUE->>NOT: Proses selesai
    NOT->>EO: Notifikasi ringkasan: terkirim / gagal
```

### PlantUML

```plantuml
@startuml
actor "Event Owner" as EO
participant "Antarmuka Web" as UI
participant "Layanan Undangan" as INV
participant "Antrean Pengiriman" as QUE
participant "Penyedia Pesan Utama" as MSG
participant "Kanal Cadangan" as FBK
participant "Layanan Notifikasi" as NOT

EO -> UI : Konfirmasi kirim ke 300 tamu
UI -> INV : Permintaan distribusi
INV -> INV : Periksa kuota pengiriman (BR-038)
INV -> INV : Hasilkan token unik per tamu (BR-035)
INV -> QUE : Antrekan 300 pesan
INV --> UI : Diterima, diproses di latar belakang
UI --> EO : Tampilkan indikator proses

loop Untuk setiap pesan
    QUE -> MSG : Kirim pesan terpersonalisasi
    alt Berhasil
        MSG --> QUE : Status terkirim
        QUE -> INV : Perbarui status tamu (BR-037)
    else Gagal sementara
        MSG --> QUE : Kesalahan sementara
        QUE -> QUE : Jadwalkan percobaan ulang (BR-138)
        QUE -> MSG : Coba ulang
    else Penyedia tidak tersedia
        MSG --> QUE : Tidak merespons
        QUE -> FBK : Alihkan ke kanal cadangan (BR-139)
        FBK --> QUE : Status terkirim
        QUE -> INV : Perbarui status + catat kanal
    end
end

QUE -> NOT : Proses selesai
NOT -> EO : Notifikasi ringkasan
@enduml
```

---

## SD-03 — Pengiriman RSVP oleh Tamu

### Mermaid

```mermaid
sequenceDiagram
    actor G as Tamu
    participant PG as Halaman Undangan
    participant TOK as Layanan Token
    participant RSV as Layanan RSVP
    participant GST as Layanan Tamu
    participant DSH as Dasbor Penyelenggara
    participant NOT as Layanan Notifikasi

    G->>PG: Buka tautan undangan
    PG->>TOK: Validasi token
    alt Token tidak valid / dicabut
        TOK-->>PG: Ditolak
        PG-->>G: Halaman kesalahan tanpa info event (BR-039)
    else Token valid
        TOK-->>PG: Valid + identitas tamu
        PG->>GST: Catat kejadian pembukaan (BR-037)
        PG-->>G: Tampilkan undangan terpersonalisasi
        G->>PG: Pilih "Konfirmasi Kehadiran"
        PG->>RSV: Ambil status RSVP saat ini
        RSV-->>PG: Respons sebelumnya (bila ada)
        PG-->>G: Tampilkan formulir tanpa registrasi (BR-041)
        G->>PG: Kirim: Hadir, 3 orang
        PG->>RSV: Simpan respons
        RSV->>RSV: Validasi kuota pendamping (BR-033)
        alt Melebihi kuota
            RSV-->>PG: Tolak + kuota tersedia
            PG-->>G: Tampilkan koreksi
        else Dalam kuota
            RSV->>GST: Perbarui status tamu
            RSV->>DSH: Perbarui statistik (NFR-PF-007)
            RSV->>NOT: Picu notifikasi penyelenggara
            RSV-->>PG: Berhasil disimpan
            PG-->>G: Konfirmasi + opsi tambah ke kalender
        end
    end
```

### PlantUML

```plantuml
@startuml
actor "Tamu" as G
participant "Halaman Undangan" as PG
participant "Layanan Token" as TOK
participant "Layanan RSVP" as RSV
participant "Layanan Tamu" as GST
participant "Dasbor Penyelenggara" as DSH
participant "Layanan Notifikasi" as NOT

G -> PG : Buka tautan undangan
PG -> TOK : Validasi token
alt Token tidak valid
    TOK --> PG : Ditolak
    PG --> G : Halaman kesalahan (BR-039)
else Token valid
    TOK --> PG : Valid + identitas tamu
    PG -> GST : Catat kejadian pembukaan (BR-037)
    PG --> G : Undangan terpersonalisasi
    G -> PG : Pilih "Konfirmasi Kehadiran"
    PG -> RSV : Ambil status RSVP
    RSV --> PG : Respons sebelumnya
    PG --> G : Formulir tanpa registrasi (BR-041)
    G -> PG : Kirim: Hadir, 3 orang
    PG -> RSV : Simpan respons
    RSV -> RSV : Validasi kuota pendamping (BR-033)
    alt Melebihi kuota
        RSV --> PG : Tolak + kuota tersedia
        PG --> G : Tampilkan koreksi
    else Dalam kuota
        RSV -> GST : Perbarui status tamu
        RSV -> DSH : Perbarui statistik
        RSV -> NOT : Picu notifikasi penyelenggara
        RSV --> PG : Berhasil
        PG --> G : Konfirmasi + opsi kalender
    end
end
@enduml
```

---

## SD-04 — Check-in Luring dan Sinkronisasi `[KRITIS]`

### Mermaid

```mermaid
sequenceDiagram
    actor U as Petugas
    participant APP as Aplikasi Check-in
    participant LOC as Penyimpanan Lokal
    participant SYN as Layanan Sinkronisasi
    participant CHK as Layanan Check-in
    participant DSH as Dasbor Penyelenggara

    Note over APP,LOC: Persiapan sebelum acara — koneksi tersedia
    APP->>CHK: Unduh data tamu event
    CHK-->>APP: Data lengkap + kode tamu
    APP->>LOC: Simpan ke penyimpanan lokal

    Note over U,LOC: Hari-H — koneksi terputus
    U->>APP: Pindai kode QR tamu
    APP->>LOC: Cari kode (BR-050)
    LOC-->>APP: Data tamu + status
    alt Kode sudah dipindai (BR-052)
        APP-->>U: Peringatan + waktu check-in sebelumnya
        U->>APP: Setujui secara manual
    end
    APP->>LOC: Catat kehadiran + waktu + petugas (BR-056)
    LOC-->>APP: Tersimpan, ditandai belum tersinkron
    APP-->>U: Konfirmasi visual (<= 1,5 detik)

    Note over APP,SYN: Koneksi pulih
    APP->>SYN: Kirim antrean catatan luring
    SYN->>CHK: Terapkan catatan secara idempoten
    alt Konflik antar perangkat (BR-055)
        CHK->>CHK: Selesaikan berbasis waktu, hitung sekali
        CHK-->>SYN: Tersimpan + konflik ditandai
        SYN-->>APP: Berhasil, ada konflik untuk ditinjau
    else Tanpa konflik
        CHK-->>SYN: Tersimpan
        SYN-->>APP: Berhasil
    end
    APP->>LOC: Tandai catatan sebagai tersinkron
    CHK->>DSH: Perbarui statistik kehadiran
```

### PlantUML

```plantuml
@startuml
actor "Petugas" as U
participant "Aplikasi Check-in" as APP
database "Penyimpanan Lokal" as LOC
participant "Layanan Sinkronisasi" as SYN
participant "Layanan Check-in" as CHK
participant "Dasbor Penyelenggara" as DSH

== Persiapan — koneksi tersedia ==
APP -> CHK : Unduh data tamu event
CHK --> APP : Data lengkap + kode tamu
APP -> LOC : Simpan ke penyimpanan lokal

== Hari-H — koneksi terputus ==
U -> APP : Pindai kode QR tamu
APP -> LOC : Cari kode (BR-050)
LOC --> APP : Data tamu + status
alt Kode sudah dipindai (BR-052)
    APP --> U : Peringatan + waktu sebelumnya
    U -> APP : Setujui secara manual
end
APP -> LOC : Catat kehadiran + waktu + petugas (BR-056)
LOC --> APP : Tersimpan, belum tersinkron
APP --> U : Konfirmasi visual (<= 1,5 detik)

== Koneksi pulih ==
APP -> SYN : Kirim antrean catatan luring
SYN -> CHK : Terapkan secara idempoten
alt Konflik antar perangkat (BR-055)
    CHK -> CHK : Selesaikan berbasis waktu, hitung sekali
    CHK --> SYN : Tersimpan + konflik ditandai
    SYN --> APP : Berhasil, ada konflik
else Tanpa konflik
    CHK --> SYN : Tersimpan
    SYN --> APP : Berhasil
end
APP -> LOC : Tandai sebagai tersinkron
CHK -> DSH : Perbarui statistik kehadiran
@enduml
```

---

## SD-05 — Transaksi Angpao Digital dengan Idempotensi

### Mermaid

```mermaid
sequenceDiagram
    actor G as Tamu
    participant PG as Halaman Undangan
    participant PAY as Layanan Pembayaran
    participant LED as Buku Transaksi
    participant EXT as Penyedia Pembayaran
    participant NOT as Layanan Notifikasi
    actor EO as Event Owner

    G->>PG: Pilih "Kirim Hadiah", nominal, pesan
    PG->>PAY: Buat permintaan transaksi
    PAY->>PAY: Validasi batas nominal (BR-068)
    PAY->>LED: Catat transaksi status Pending (BR-063)
    LED-->>PAY: ID transaksi
    PAY-->>PG: Rincian nominal + biaya layanan (BR-066)
    PG-->>G: Tampilkan rincian sebelum konfirmasi
    G->>PG: Konfirmasi
    PG->>EXT: Alihkan ke antarmuka pembayaran
    G->>EXT: Selesaikan pembayaran

    alt Pembayaran berhasil
        EXT-->>PAY: Notifikasi status berhasil
        PAY->>PAY: Periksa idempotensi berdasarkan ID transaksi
        alt Notifikasi duplikat
            PAY-->>EXT: Diterima, sudah diproses sebelumnya
        else Notifikasi pertama
            PAY->>LED: Ubah status menjadi Success
            PAY->>NOT: Picu notifikasi
            NOT->>EO: Pemberitahuan hadiah masuk
            PAY-->>G: Tampilkan konfirmasi
        end
    else Pembayaran gagal
        EXT-->>PAY: Notifikasi status gagal
        PAY->>LED: Ubah status menjadi Failed
        PAY-->>G: Tampilkan kegagalan + penegasan dana tidak terpotong (BR-067)
    else Notifikasi tidak diterima
        PAY->>EXT: Periksa status secara berkala
        EXT-->>PAY: Status akhir
        PAY->>LED: Perbarui status sesuai hasil
    end
```

### PlantUML

```plantuml
@startuml
actor "Tamu" as G
participant "Halaman Undangan" as PG
participant "Layanan Pembayaran" as PAY
database "Buku Transaksi" as LED
participant "Penyedia Pembayaran" as EXT
participant "Layanan Notifikasi" as NOT
actor "Event Owner" as EO

G -> PG : Pilih "Kirim Hadiah", nominal, pesan
PG -> PAY : Buat permintaan transaksi
PAY -> PAY : Validasi batas nominal (BR-068)
PAY -> LED : Catat transaksi Pending (BR-063)
LED --> PAY : ID transaksi
PAY --> PG : Rincian nominal + biaya layanan (BR-066)
PG --> G : Tampilkan rincian
G -> PG : Konfirmasi
PG -> EXT : Alihkan ke pembayaran
G -> EXT : Selesaikan pembayaran

alt Pembayaran berhasil
    EXT --> PAY : Notifikasi berhasil
    PAY -> PAY : Periksa idempotensi
    alt Notifikasi duplikat
        PAY --> EXT : Sudah diproses sebelumnya
    else Notifikasi pertama
        PAY -> LED : Status menjadi Success
        PAY -> NOT : Picu notifikasi
        NOT -> EO : Pemberitahuan hadiah masuk
        PAY --> G : Konfirmasi
    end
else Pembayaran gagal
    EXT --> PAY : Notifikasi gagal
    PAY -> LED : Status menjadi Failed
    PAY --> G : Kegagalan + dana tidak terpotong (BR-067)
else Notifikasi tidak diterima
    PAY -> EXT : Periksa status berkala
    EXT --> PAY : Status akhir
    PAY -> LED : Perbarui status
end
@enduml
```

---

## SD-06 — Pembelian Tiket dengan Penahanan Kuota

### Mermaid

```mermaid
sequenceDiagram
    actor B as Pembeli
    participant ORD as Layanan Pemesanan
    participant INV as Pengelola Kuota
    participant PAY as Layanan Pembayaran
    participant EXT as Penyedia Pembayaran
    participant TKT as Layanan Tiket
    participant NOT as Layanan Notifikasi

    B->>ORD: Pilih 3 tiket kategori Reguler
    ORD->>INV: Minta penahanan 3 kuota
    alt Kuota tidak mencukupi (BR-104)
        INV-->>ORD: Ditolak, sisa kuota
        ORD-->>B: Tawarkan kategori lain
    else Kuota tersedia
        INV->>INV: Kunci 3 kuota, mulai penghitung waktu (BR-097)
        INV-->>ORD: Penahanan berhasil + batas waktu
        ORD-->>B: Formulir data peserta (BR-099)
        B->>ORD: Isi data 3 peserta
        ORD->>PAY: Buat pesanan Pending
        PAY-->>B: Rincian total + biaya layanan (BR-100)
        B->>EXT: Selesaikan pembayaran

        alt Pembayaran dalam batas waktu
            EXT-->>PAY: Status berhasil
            PAY->>ORD: Konfirmasi pembayaran
            ORD->>INV: Ubah penahanan menjadi terjual
            ORD->>TKT: Terbitkan 3 tiket dengan kode unik (BR-098)
            TKT-->>ORD: 3 kode QR
            ORD->>NOT: Kirim tiket
            NOT->>B: Tiket via surel & pesan (<= 60 detik)
        else Batas waktu terlampaui
            INV->>INV: Lepaskan penahanan (BR-097)
            ORD-->>B: Pesanan dibatalkan, kuota dilepaskan
        else Pembayaran berhasil namun penerbitan gagal
            ORD->>TKT: Coba ulang penerbitan
            TKT-->>ORD: Tetap gagal
            ORD->>NOT: Eskalasi otomatis ke tim operasional (NFR-RL-009)
            ORD-->>B: Pembayaran diterima, tiket menyusul
        end
    end
```

### PlantUML

```plantuml
@startuml
actor "Pembeli" as B
participant "Layanan Pemesanan" as ORD
participant "Pengelola Kuota" as INV
participant "Layanan Pembayaran" as PAY
participant "Penyedia Pembayaran" as EXT
participant "Layanan Tiket" as TKT
participant "Layanan Notifikasi" as NOT

B -> ORD : Pilih 3 tiket Reguler
ORD -> INV : Minta penahanan 3 kuota
alt Kuota tidak mencukupi (BR-104)
    INV --> ORD : Ditolak, sisa kuota
    ORD --> B : Tawarkan kategori lain
else Kuota tersedia
    INV -> INV : Kunci 3 kuota, mulai penghitung waktu (BR-097)
    INV --> ORD : Penahanan berhasil + batas waktu
    ORD --> B : Formulir data peserta (BR-099)
    B -> ORD : Isi data 3 peserta
    ORD -> PAY : Buat pesanan Pending
    PAY --> B : Rincian total + biaya layanan (BR-100)
    B -> EXT : Selesaikan pembayaran

    alt Pembayaran dalam batas waktu
        EXT --> PAY : Status berhasil
        PAY -> ORD : Konfirmasi pembayaran
        ORD -> INV : Ubah penahanan menjadi terjual
        ORD -> TKT : Terbitkan 3 tiket kode unik (BR-098)
        TKT --> ORD : 3 kode QR
        ORD -> NOT : Kirim tiket
        NOT -> B : Tiket via surel & pesan
    else Batas waktu terlampaui
        INV -> INV : Lepaskan penahanan (BR-097)
        ORD --> B : Pesanan dibatalkan
    else Penerbitan gagal
        ORD -> TKT : Coba ulang
        TKT --> ORD : Tetap gagal
        ORD -> NOT : Eskalasi ke tim operasional
        ORD --> B : Pembayaran diterima, tiket menyusul
    end
end
@enduml
```

---

# 12. Business Rule

Aturan bisnis bersifat mengikat dan berlaku lintas modul. Perubahan atas aturan ini memerlukan persetujuan Product Manager dan pencatatan versi.

## 12.1 Akun & Identitas

| ID | Aturan |
|---|---|
| BR-001 | Satu nomor telepon atau alamat surel hanya dapat terhubung dengan satu akun aktif |
| BR-002 | Kode verifikasi berlaku maksimal 10 menit dan hanya dapat digunakan satu kali |
| BR-003 | Permintaan penghapusan akun diproses maksimal 30 hari; data keuangan yang wajib disimpan menurut ketentuan dikecualikan dan dianonimkan |
| BR-004 | Pengguna berhak memperoleh salinan seluruh datanya dalam format terbuka, maksimal 30 hari sejak permintaan |
| BR-005 | Persetujuan atas syarat layanan dicatat beserta versi dokumen dan waktu persetujuan; perubahan material memerlukan persetujuan ulang |
| BR-006 | Organisasi tier Enterprise yang mengaktifkan SSO dapat mewajibkan seluruh anggotanya masuk melalui SSO |
| BR-007 | Akun dikunci sementara selama 15 menit setelah 5 percobaan masuk gagal berturut-turut dari sumber yang sama |

## 12.2 Event

| ID | Aturan |
|---|---|
| BR-010 | Setiap event wajib memiliki tepat satu jenis vertikal yang tidak dapat diubah setelah publikasi |
| BR-011 | Konfigurasi bidang, modul, dan template yang ditawarkan ditentukan oleh jenis vertikal event |
| BR-012 | Transisi status event hanya diperbolehkan mengikuti alur: Draft → Published → Ongoing → Completed → Archived. Cancelled dapat dicapai dari Published atau Ongoing. Transisi mundur dilarang |
| BR-013 | Event hanya dapat dipublikasikan bila memiliki nama, tanggal, waktu, dan lokasi (atau tautan daring untuk event daring) |
| BR-014 | Tanggal event tidak boleh berada di masa lalu pada saat publikasi; zona waktu wajib ditetapkan eksplisit |
| BR-015 | Event bersesi ganda mewarisi pengaturan tamu dari event induk kecuali ditetapkan berbeda per sesi |
| BR-016 | Event berformat Hybrid wajib memiliki lokasi fisik dan tautan daring sekaligus |
| BR-017 | Duplikasi event menyalin konfigurasi, desain, dan struktur — tetapi tidak menyalin data tamu, RSVP, maupun transaksi |
| BR-018 | Pembatalan event menghentikan seluruh pengiriman terjadwal, menutup RSVP, dan memicu pemberitahuan kepada seluruh tamu terdaftar dalam 1 jam |
| BR-019 | Event diarsipkan otomatis 90 hari setelah tanggal pelaksanaan; data tetap dapat diakses dalam mode baca |
| BR-020 | Event privat hanya dapat diakses melalui tautan tamu; event tertaut dapat diakses siapa pun yang memiliki tautan; event publik dapat terindeks mesin pencari |
| BR-021 | Satu event wajib memiliki tepat satu Owner pada setiap saat; Co-Host tidak dapat menghapus event atau mengubah kepemilikan |
| BR-022 | Riwayat perubahan event disimpan minimal 12 bulan dan tidak dapat diubah maupun dihapus oleh pengguna |
| BR-023 | Batas kuota tier (jumlah event aktif, tamu, anggota tim, penyimpanan, kredit pesan) diberlakukan pada saat penambahan data, bukan secara retroaktif atas data yang sudah ada |

## 12.3 Template & Desain

| ID | Aturan |
|---|---|
| BR-025 | Pratinjau template tersedia tanpa registrasi; penyimpanan hasil kustomisasi memerlukan akun |
| BR-026 | Batas ukuran berkas dan total penyimpanan media ditentukan per tier; unggahan yang melebihi batas ditolak sebelum proses dimulai |
| BR-027 | Tanda air platform wajib tampil pada seluruh keluaran tier gratis, ditempatkan agar terlihat namun tidak menutupi konten utama |
| BR-028 | Brand kit yang dikunci Workspace Admin tidak dapat diubah oleh anggota dengan peran di bawahnya |
| BR-029 | Setiap keluaran yang dihasilkan secara otomatis wajib ditandai dan wajib melalui peninjauan pengguna sebelum dipublikasikan |

## 12.4 Tamu

| ID | Aturan |
|---|---|
| BR-030 | Impor daftar tamu wajib memuat minimal nama; nomor telepon atau surel wajib ada bila undangan akan dikirim melalui sistem |
| BR-031 | Duplikasi ditentukan berdasarkan kecocokan nomor telepon atau alamat surel dalam satu event; kecocokan nama saja tidak dianggap duplikat |
| BR-032 | Impor bersifat menyeluruh per batch: baris valid tetap diproses meski sebagian baris gagal, namun tidak boleh menghasilkan data separuh jadi per baris |
| BR-033 | Jumlah orang yang dikonfirmasi tidak boleh melebihi kuota pendamping yang ditetapkan penyelenggara untuk tamu tersebut |
| BR-034 | Kontak tamu tersimpan ke buku kontak pengguna hanya bila tamu tidak menyatakan keberatan; kontak tetap milik pengguna, bukan platform |

## 12.5 Undangan & Distribusi

| ID | Aturan |
|---|---|
| BR-035 | Token undangan wajib bersifat acak dengan entropi memadai, unik secara global, dan tidak boleh memuat informasi yang dapat ditebak |
| BR-036 | Pengiriman undangan melalui sistem hanya diperbolehkan kepada kontak yang dimasukkan penyelenggara; platform tidak memfasilitasi pengiriman ke daftar yang dibeli atau dikumpulkan tanpa persetujuan |
| BR-037 | Kejadian pembukaan undangan dicatat sekali per tamu per hari untuk menghindari penghitungan ganda |
| BR-038 | Kuota pengiriman pesan dihitung per event per tier; percobaan ulang atas kegagalan tidak mengurangi kuota |
| BR-039 | Tautan yang dicabut wajib menampilkan halaman kesalahan netral tanpa mengungkapkan keberadaan atau detail event |
| BR-040 | Pengingat otomatis dikirim maksimal 3 kali kepada satu tamu, dengan jeda minimal 3 hari, dan berhenti setelah tamu merespons |

## 12.6 RSVP

| ID | Aturan |
|---|---|
| BR-041 | RSVP wajib dapat diselesaikan tanpa registrasi akun dalam kondisi apa pun |
| BR-042 | Tamu dapat mengubah respons sampai batas waktu RSVP; setelah batas waktu, formulir menjadi baca saja dan perubahan hanya dapat dilakukan penyelenggara |
| BR-043 | Pertanyaan tambahan pada formulir RSVP tidak boleh meminta data sensitif di luar keperluan penyelenggaraan acara |
| BR-044 | Total perkiraan tamu dihitung sebagai jumlah tamu yang menyatakan hadir ditambah pendamping yang dikonfirmasi |
| BR-045 | Akses staf internal terhadap data pengguna wajib disertai justifikasi tiket dukungan dan tercatat dalam jejak audit yang dapat ditinjau pengguna atas permintaan |
| BR-046 | Estimasi kehadiran berbasis pola historis wajib disajikan sebagai perkiraan disertai rentang ketidakpastian, tidak pernah sebagai angka pasti |
| BR-047 | Ucapan tamu tidak ditampilkan publik sebelum disetujui bila moderasi diaktifkan; pengaturan bawaan adalah moderasi aktif |
| BR-048 | Penyaringan kata terlarang bersifat membantu, bukan menggantikan moderasi manusia; konten yang tersaring ditahan untuk ditinjau, tidak dihapus otomatis |

## 12.7 Check-in

| ID | Aturan |
|---|---|
| BR-050 | Kode check-in wajib unik per tamu per event dan tidak dapat digunakan lintas event |
| BR-051 | Modul check-in wajib berfungsi penuh tanpa koneksi jaringan; ketiadaan koneksi tidak boleh menjadi alasan kegagalan layanan |
| BR-052 | Pemindaian ganda wajib ditolak secara bawaan; penerimaan hanya dapat dilakukan melalui persetujuan manual petugas yang tercatat |
| BR-053 | Pencarian manual berdasarkan nama wajib selalu tersedia sebagai jalur cadangan, tanpa pengecualian |
| BR-054 | Tamu tak terdaftar dapat di-check-in dengan data minimum berupa nama; catatan ditandai khusus dan dipisahkan dalam laporan |
| BR-055 | Dalam kondisi konflik antar perangkat, sistem wajib mempertahankan seluruh catatan mentah dan menghitung kehadiran tepat satu kali; tidak ada catatan yang boleh dibuang secara diam-diam |
| BR-056 | Setiap catatan check-in wajib memuat waktu, identitas petugas, dan titik gerbang |
| BR-057 | Pembatalan check-in hanya dapat dilakukan Owner, Co-Host, atau Workspace Admin, disertai alasan yang tercatat |
| BR-058 | Berkas cadangan daftar tamu yang dapat dicetak wajib tersedia untuk diunduh sejak 7 hari sebelum pelaksanaan |

## 12.8 Pembayaran & Hadiah

| ID | Aturan |
|---|---|
| BR-060 | Fitur hadiah digital hanya dapat diaktifkan setelah rekening tujuan terdaftar dan terverifikasi |
| BR-061 | Verifikasi rekening wajib memastikan kesesuaian identitas pemilik rekening dengan pemilik akun |
| BR-062 | Pemberian anonim menyembunyikan identitas dari penyelenggara, namun identitas tetap tersimpan untuk keperluan kepatuhan dan penanganan sengketa |
| BR-063 | Setiap transaksi wajib memiliki catatan tunggal yang tidak dapat diubah; koreksi dilakukan melalui catatan penyeimbang, bukan penyuntingan |
| BR-064 | Nominal pemberian tidak boleh ditampilkan kepada pihak mana pun selain pemberi, penyelenggara, dan peran keuangan yang berwenang |
| BR-065 | Pencairan dana dilakukan sesuai jadwal penyelesaian yang dipublikasikan, setelah dikurangi biaya layanan |
| BR-066 | Seluruh biaya wajib ditampilkan secara terpisah dan eksplisit sebelum pengguna mengonfirmasi transaksi; tidak diperkenankan biaya tersembunyi |
| BR-067 | Kegagalan pembayaran tidak boleh mengakibatkan pemotongan dana; pesan kegagalan wajib menyatakan hal ini secara tegas |
| BR-068 | Berlaku batas nominal minimum dan maksimum per transaksi serta pemantauan pola tidak wajar; transaksi mencurigakan ditahan untuk peninjauan |

## 12.9 Galeri & Dokumentasi

| ID | Aturan |
|---|---|
| BR-070 | Unggahan tamu ditahan untuk moderasi secara bawaan; penyelenggara dapat menonaktifkan moderasi atas tanggung jawabnya sendiri |
| BR-071 | Galeri disimpan sesuai masa retensi tier; pemberitahuan wajib dikirim minimal 30 hari sebelum penghapusan otomatis |
| BR-072 | Pemrosesan biometrik hanya dapat dilakukan atas persetujuan eksplisit dan terpisah dari setiap individu yang terdampak |

## 12.10 Tempat Duduk

| ID | Aturan |
|---|---|
| BR-075 | Satu tamu hanya dapat ditempatkan pada satu meja dalam satu sesi |
| BR-076 | Jumlah tamu pada satu meja tidak boleh melebihi kapasitas yang ditetapkan |

## 12.11 Vendor & Kolaborasi

| ID | Aturan |
|---|---|
| BR-080 | Vendor hanya memperoleh akses terhadap informasi yang relevan dengan tugasnya; data kontak pribadi tamu tidak pernah dibagikan kepada vendor |
| BR-081 | Perubahan pada rundown, jumlah tamu, atau lokasi wajib memicu pemberitahuan kepada vendor terdampak dalam 1 jam |
| BR-082 | Angka yang dibagikan kepada vendor katering adalah agregat jumlah tamu, bukan data individual |

## 12.12 Langganan & Penagihan

| ID | Aturan |
|---|---|
| BR-085 | Tier gratis berlaku permanen dan bukan masa percobaan; fitur inti wajib tetap berfungsi |
| BR-086 | Pembelian tier per event berlaku untuk satu event tertentu dan tidak dapat dipindahkan |
| BR-087 | Langganan organisasi berlaku pada tingkat ruang kerja, bukan per pengguna |
| BR-088 | Bukti pembayaran diterbitkan untuk setiap transaksi; faktur dengan identitas perpajakan disediakan untuk pelanggan organisasi |
| BR-089 | Kegagalan pembayaran berulang memicu percobaan ulang terjadwal disertai pemberitahuan; penurunan tier hanya dilakukan setelah masa tenggang berakhir |
| BR-090 | Berakhirnya langganan tidak menghapus data; pengguna tetap memiliki akses baca dan kemampuan mengekspor |
| BR-091 | Pengembalian dana tunduk pada kebijakan yang dipublikasikan; pengembalian tidak diberikan untuk event yang telah dipublikasikan dan undangannya telah tersebar |
| BR-092 | Kode promosi memiliki masa berlaku, kuota penggunaan, dan tidak dapat digabungkan kecuali dinyatakan sebaliknya |

## 12.13 Ticketing

| ID | Aturan |
|---|---|
| BR-095 | Setiap jenis tiket memiliki kuota, harga, dan periode penjualan yang independen |
| BR-096 | Penjualan berhenti otomatis pada saat kuota habis atau periode berakhir, mana yang lebih dahulu tercapai |
| BR-097 | Penahanan kuota berlaku maksimal 15 menit; setelah itu kuota dilepaskan secara otomatis |
| BR-098 | Kode tiket wajib unik secara global dan hanya berlaku untuk satu kali check-in |
| BR-099 | Pembelian beberapa tiket wajib menyertakan data peserta per tiket; satu kode tidak boleh mewakili beberapa peserta |
| BR-100 | Struktur biaya layanan tidak memberlakukan nilai komisi minimum, sehingga event bervolume kecil tetap ekonomis |
| BR-101 | Pengembalian dana hanya dapat dilakukan oleh Event Owner, Finance Officer, atau Platform Admin |
| BR-102 | Pembatalan event memicu pengembalian dana penuh secara otomatis kepada seluruh pembeli tiket dalam 7 hari kerja |
| BR-103 | Pemindahan kepemilikan tiket membatalkan kode lama dan menerbitkan kode baru |
| BR-104 | Sistem wajib menjamin tidak terjadi penjualan melebihi kuota dalam kondisi permintaan bersamaan; ketersediaan diperiksa dan dikunci dalam satu operasi tak terbagi |

## 12.14 Sertifikat & Kehadiran

| ID | Aturan |
|---|---|
| BR-105 | Sertifikat hanya dapat diterbitkan setelah event berstatus Completed |
| BR-106 | Syarat kelayakan sertifikat ditetapkan penyelenggara dan wajib diberitahukan kepada peserta sebelum acara |
| BR-107 | Setiap sertifikat memiliki nomor unik yang dapat diverifikasi publik tanpa mengungkapkan data pribadi selain nama peserta dan nama event |
| BR-108 | Pembatalan sertifikat bersifat permanen; nomor yang dibatalkan tidak dapat digunakan kembali |
| BR-109 | Laporan kehadiran resmi wajib memuat waktu pembuatan, identitas pembuat, dan sarana verifikasi keaslian |
| BR-110 | Kehadiran daring dihitung berdasarkan durasi partisipasi terhadap ambang minimum yang ditetapkan penyelenggara |

## 12.15 Workspace Organisasi

| ID | Aturan |
|---|---|
| BR-115 | Satu ruang kerja wajib memiliki minimal satu Workspace Admin pada setiap saat |
| BR-116 | Jumlah anggota ruang kerja dibatasi sesuai tier langganan |
| BR-117 | Event yang dibuat dalam ruang kerja adalah milik organisasi, bukan milik individu pembuatnya |
| BR-118 | Penagihan dipusatkan pada tingkat organisasi; anggota individu tidak dapat melakukan pembelian atas nama organisasi |
| BR-119 | Pencabutan keanggotaan berlaku seketika pada seluruh sesi aktif anggota tersebut |

## 12.16 Event Daring & Hybrid

| ID | Aturan |
|---|---|
| BR-120 | Tautan akses event daring hanya dibagikan kepada peserta terverifikasi dan tidak boleh ditampilkan pada halaman publik |
| BR-121 | Kegagalan penyedia konferensi pihak ketiga tidak boleh menyebabkan kehilangan data kehadiran yang telah tercatat |

## 12.17 Iuran & Penggalangan Dana

| ID | Aturan |
|---|---|
| BR-125 | Kampanye iuran wajib memiliki tujuan, target nominal, dan penanggung jawab yang jelas |
| BR-126 | Kemajuan pengumpulan wajib dapat dilihat seluruh anggota yang berkontribusi |
| BR-127 | Laporan keuangan kampanye wajib memuat seluruh pemasukan dan pengeluaran yang tercatat, dan tidak dapat disunting setelah kampanye ditutup |

## 12.18 Analitik & Laporan

| ID | Aturan |
|---|---|
| BR-130 | Laporan pasca-acara dihasilkan otomatis maksimal 24 jam setelah event berstatus Completed |
| BR-131 | Laporan agregat tidak boleh memuat data pribadi tamu kecuali diminta secara eksplisit oleh peran berwenang |

## 12.19 Notifikasi

| ID | Aturan |
|---|---|
| BR-135 | Preferensi notifikasi pengguna wajib dihormati untuk seluruh pesan non-transaksional |
| BR-136 | Setiap pesan non-transaksional wajib memuat sarana berhenti berlangganan yang berfungsi |
| BR-137 | Satu penerima tidak boleh menerima lebih dari 5 pesan sistem per hari dari satu event |
| BR-138 | Percobaan ulang pengiriman dilakukan dengan jeda bertambah, maksimal 5 kali dalam 24 jam |
| BR-139 | Peralihan ke kanal cadangan hanya dilakukan setelah kanal utama gagal melewati ambang percobaan |
| BR-140 | Pengiriman non-mendesak dihindari pada pukul 21.00–07.00 waktu penerima; pemberitahuan pembatalan dikecualikan |

## 12.20 Enterprise & Kepatuhan

| ID | Aturan |
|---|---|
| BR-145 | Jejak audit bersifat hanya-tambah; tidak ada peran mana pun yang dapat menyunting atau menghapus entri audit |
| BR-146 | Kebijakan retensi organisasi tidak boleh lebih longgar dari kebijakan minimum platform |
| BR-147 | Perhitungan pemenuhan tingkat layanan mengecualikan jendela pemeliharaan terjadwal yang telah diberitahukan minimal 7 hari sebelumnya |
| BR-148 | Event yang memerlukan persetujuan berjenjang tidak dapat dipublikasikan sebelum seluruh tingkat persetujuan terpenuhi |
| BR-149 | Format undangan protokoler mengikuti ketentuan instansi dan tidak dapat diubah oleh peran di bawah Workspace Admin |

## 12.21 Komunitas

| ID | Aturan |
|---|---|
| BR-150 | Peserta event hanya menjadi anggota komunitas setelah menyatakan persetujuan secara eksplisit |
| BR-151 | Persetujuan bergabung komunitas wajib bersifat memilih-masuk, bukan memilih-keluar |
| BR-152 | Visibilitas data anggota dalam direktori dikendalikan oleh masing-masing anggota, bukan oleh moderator |
| BR-153 | Event yang dibuat dari komunitas hanya mengambil data anggota yang telah menyetujui penggunaan datanya untuk keperluan tersebut |

## 12.22 Marketplace

| ID | Aturan |
|---|---|
| BR-155 | Kreator wajib melalui verifikasi identitas sebelum dapat menerima pembayaran |
| BR-156 | Seluruh template wajib melalui kurasi sebelum dipublikasikan; kurasi mencakup pemeriksaan kualitas dan orisinalitas |
| BR-157 | Harga template ditetapkan kreator dalam rentang yang ditentukan platform |
| BR-158 | Bagi hasil dihitung atas nilai transaksi setelah dikurangi biaya pemrosesan pembayaran |
| BR-159 | Pencairan pendapatan kreator dilakukan secara berkala setelah mencapai ambang minimum |
| BR-160 | Laporan pelanggaran hak cipta ditindaklanjuti dengan penangguhan sementara template hingga sengketa diselesaikan |
| BR-161 | Pengguna yang telah membeli template berhak menggunakannya secara permanen meski template ditarik dari marketplace |
| BR-165 | Vendor wajib terverifikasi sebelum listing dipublikasikan |
| BR-166 | Ulasan hanya dapat ditulis oleh pengguna yang terbukti bertransaksi dengan vendor tersebut melalui platform |
| BR-167 | Komisi hanya dikenakan atas transaksi yang difasilitasi dan tercatat di platform |

## 12.23 Administrasi Platform

| ID | Aturan |
|---|---|
| BR-170 | Penangguhan akun wajib disertai alasan tertulis dan pemberitahuan kepada pengguna, kecuali dalam kasus yang sedang diselidiki pihak berwenang |
| BR-171 | Konten yang dilaporkan ditinjau dalam 24 jam kerja; konten yang berpotensi membahayakan ditahan lebih dahulu |
| BR-172 | Rekonsiliasi transaksi dilakukan harian; selisih wajib diselesaikan dalam 3 hari kerja |
| BR-175 | Konversi mata uang menggunakan kurs pada saat transaksi dan wajib ditampilkan kepada pengguna |
| BR-176 | Pengguna berhak menolak pemanfaatan datanya untuk pelatihan model tanpa kehilangan akses fitur apa pun |

---

# 13. Traceability Matrix

## 13.1 Pemetaan Kebutuhan Bisnis → Requirement

| Kebutuhan Bisnis (dari Business Analysis) | Modul | FR Utama | US | UC | AC |
|---|---|---|---|---|---|
| Data tamu berantakan di lembar sebar | MOD-04 | FR-04-002 s.d. 005 | US-010 s.d. 012 | UC-002 | AC-010 |
| Undangan berhenti di "cantik", RSVP tidak akurat | MOD-06 | FR-06-001 s.d. 010 | US-020 s.d. 023 | UC-004 | AC-020 |
| Buku tamu manual, antre panjang | MOD-08 | FR-08-001 s.d. 013 | US-030 s.d. 036 | UC-005 | AC-030, AC-031 |
| Angpao & kado tidak tercatat | MOD-09 | FR-09-001 s.d. 012 | US-040 s.d. 043 | UC-006 | AC-040 |
| Dokumentasi tersebar | MOD-10 | FR-10-001 s.d. 007 | US-050 s.d. 052 | — | — |
| Vendor tidak terkoordinasi | MOD-12 | FR-12-001 s.d. 007 | US-054, US-055 | — | — |
| Registrasi manual di organisasi | MOD-14 | FR-14-001 s.d. 010 | US-044 s.d. 047 | UC-007 | AC-045 |
| Sertifikat dibuat satu per satu | MOD-15 | FR-15-001 s.d. 008 | US-056, US-057 | UC-008 | AC-056 |
| Tidak ada data pasca-acara | MOD-19 | FR-19-001 s.d. 007 | US-058 | — | — |
| Fee ticketing tidak masuk akal untuk event kecil | MOD-14 | FR-14-012 | US-046 | UC-007 | — |
| Event berulang dibuat ulang tiap kali | MOD-02, MOD-16 | FR-02-012, FR-16-007 | US-007 | — | — |
| Kebutuhan pertanggungjawaban institusi | MOD-21 | FR-21-001, 009 | US-072, US-073 | — | — |
| Alumni & komunitas terputus | MOD-22 | FR-22-001 s.d. 005 | US-070, US-071 | — | — |
| Viral loop sebagai mesin akuisisi | MOD-03, MOD-13 | FR-03-006, FR-13-001 | US-060 | — | AC-060 |
| Moat ekosistem kreator | MOD-23 | FR-23-001 s.d. 009 | US-074, US-075 | — | — |

## 13.2 Cakupan Persona

| Persona | User Story Terkait | Cakupan |
|---|---|---|
| Sinta (Wedding) | US-001 s.d. 005, 010 s.d. 016, 023, 027, 035, 036, 042, 051 s.d. 054, 060 | ✅ Menyeluruh |
| Pak Budi (Reuni) | US-008, 013, 017, 018, 025, 048, 070 | ✅ Memadai |
| Rina (Korporat) | US-005 s.d. 007, 024, 037, 044, 046, 056, 058, 059 | ✅ Memadai |
| Bu Dewi (Institusi) | US-072, US-073 | ⚠️ **Kurang** — perlu elaborasi pada SRS turunan Fase 3 |
| Alif (Kreator) | US-074, US-075 | ⚠️ **Kurang** — perlu elaborasi pada SRS turunan Fase 3 |
| Tamu / Peserta | US-020 s.d. 022, 026, 040, 041, 043, 045, 047, 050, 057, 071 | ✅ Menyeluruh |

> Kekurangan cakupan pada persona Bu Dewi dan Alif adalah konsekuensi langsung dari keputusan menandai modul Fase 3–4 sebagai `[INTENT]`. Ini disengaja dan tercatat sebagai isu terbuka OI-03.

## 13.3 Cakupan NFR terhadap Modul Kritis

| Modul | NFR Terkait | Tingkat Ketegasan |
|---|---|---|
| MOD-08 Check-in | NFR-PF-005, 006 · NFR-RL-002, 004 | 🔴 Tertinggi — nol toleransi |
| MOD-09 Angpao | NFR-RL-009 · NFR-SE-010 | 🔴 Tertinggi — menyangkut dana |
| MOD-14 Ticketing | NFR-RL-009 · NFR-SC-004 · NFR-PF-010 | 🔴 Tertinggi — menyangkut dana |
| MOD-05 Undangan | NFR-PF-001 · NFR-RL-003 · NFR-SE-003 | 🟠 Tinggi — wajah produk bagi tamu |
| MOD-06 RSVP | NFR-US-004 · NFR-PF-007 | 🟠 Tinggi — titik konversi utama |
| MOD-03 Desain | NFR-PF-002 · NFR-US-001 | 🟡 Sedang |
| MOD-21 Enterprise | NFR-PR-001 s.d. 008 · NFR-SE-009 | 🟠 Tinggi — syarat masuk segmen |

---

# 14. Out of Scope & Open Issues

## 14.1 Di Luar Cakupan Sistem

Ditetapkan secara eksplisit agar tidak muncul kembali sebagai permintaan di tengah pengembangan:

| Kode | Item | Alasan |
|---|---|---|
| OOS-01 | Penyunting desain umum yang menyaingi pemain desain mapan | Pertempuran yang tidak dapat dimenangkan; strategi adalah integrasi, bukan penggantian |
| OOS-02 | Layanan penyelenggaraan event oleh manusia | Bisnis jasa, bukan produk; tidak dapat diskalakan |
| OOS-03 | Aplikasi pesan mandiri | Kanal pesan yang ada telah menang secara mutlak di pasar sasaran |
| OOS-04 | Infrastruktur siaran langsung sendiri | Komoditas berbiaya tinggi; integrasi penyedia adalah pilihan rasional |
| OOS-05 | Sistem manajemen venue dan inventaris fisik | Domain berbeda dengan kebutuhan operasional yang jauh lebih kompleks |
| OOS-06 | Pemrosesan pembayaran mandiri tanpa penyedia berlisensi | Beban regulasi dan risiko yang tidak sebanding |
| OOS-07 | Ekspansi ke pasar Barat pada horizon SRS ini | Keunggulan kompetitif produk adalah lokalisasi, yang tidak berlaku di sana |
| OOS-08 | Aplikasi desktop native | Web responsif telah memadai untuk seluruh kasus penggunaan yang teridentifikasi |

## 14.2 Isu Terbuka

| Kode | Isu | Dampak | Penanggung Jawab | Tenggat |
|---|---|---|---|---|
| OI-01 | Kebijakan dan tarif penyedia pesan belum dikonfirmasi secara final | 🔴 Tinggi — memengaruhi struktur biaya dan kelayakan tier gratis | Product & Partnership | Sebelum Fase 0 dimulai |
| OI-02 | Ambang batas nominal transaksi belum ditetapkan bersama tim kepatuhan | 🟠 Sedang — memengaruhi BR-068 | Finance & Legal | Sebelum Fase 1 |
| OI-03 | Modul Fase 3–4 masih berstatus `[INTENT]` | 🟠 Sedang — belum dapat diestimasi secara andal | System Analyst | Sebelum Fase 2 berakhir |
| OI-04 | Strategi penyelesaian konflik sinkronisasi luring belum diuji pada skala nyata | 🔴 Tinggi — risiko terbesar pada modul paling kritis | Engineering | Sebelum Fase 1 dirilis |
| OI-05 | Persyaratan residensi data untuk segmen pemerintahan belum diverifikasi per instansi | 🟠 Sedang — memengaruhi arsitektur Fase 3 | Legal & Architecture | Sebelum penjualan B2G dimulai |
| OI-06 | Ambang kehadiran daring untuk kelayakan sertifikat belum disepakati | 🟡 Rendah — memengaruhi BR-110 | Product | Sebelum Fase 2 |
| OI-07 | Kebijakan pengembalian dana belum difinalisasi bersama tim legal | 🟠 Sedang — memengaruhi BR-091, BR-102 | Legal | Sebelum monetisasi dimulai |

## 14.3 Asumsi yang Perlu Divalidasi Sebelum Pembangunan

| # | Asumsi | Cara Validasi |
|---|---|---|
| 1 | Penyelenggara memiliki daftar tamu dalam bentuk digital | Wawancara 20 calon pengguna; periksa bentuk data yang benar-benar mereka miliki |
| 2 | Tamu bersedia membuka tautan undangan dari nomor tak dikenal | Uji lapangan pada 3 event nyata; ukur tingkat pembukaan aktual |
| 3 | Petugas di lokasi memiliki perangkat yang memadai untuk pemindaian | Survei kondisi perangkat pada 10 penyelenggara |
| 4 | Batas 15 menit untuk penahanan kuota tiket sesuai perilaku pembeli | Analisis durasi pembayaran aktual setelah Fase 2 berjalan |
| 5 | Moderasi bawaan aktif tidak menghambat adopsi galeri | Uji A/B pada Fase 1 |

---

## Catatan Penutup dari System Analyst

Tiga hal yang perlu mendapat perhatian sebelum dokumen ini masuk ke perencanaan sprint:

**Pertama, mode luring pada check-in adalah risiko teknis terbesar dalam keseluruhan sistem.** Sinkronisasi dua arah dengan penyelesaian konflik antar perangkat adalah masalah yang sulit diselesaikan dengan benar, dan kegagalannya bersifat permanen — pernikahan tidak dapat diulang. Estimasi untuk MOD-08 sebaiknya diperlakukan sebagai estimasi paling tidak pasti dalam dokumen ini, dan prototipe teknis sebaiknya dibuat lebih dahulu sebelum komitmen jadwal ditetapkan (OI-04).

**Kedua, dokumen ini mencakup 27 modul, dan itu bukan hal yang sepenuhnya baik.** Cakupan seluas ini diminta secara eksplisit dan telah dipenuhi, tetapi konsekuensinya nyata: modul Fase 3–4 belum cukup terperinci untuk dieksekusi. Rekomendasi saya adalah memperlakukan Bagian 4 modul MOD-01 s.d. MOD-20 sebagai kontrak pengembangan yang mengikat, dan MOD-21 s.d. MOD-27 sebagai pernyataan arah yang wajib direvisi ulang saat waktunya tiba.

**Ketiga, aturan bisnis adalah bagian dokumen yang paling sering diabaikan dan paling mahal bila salah.** BR-104 tentang pencegahan kelebihan penjualan, BR-055 tentang konflik check-in, dan BR-063 tentang catatan transaksi yang tidak dapat diubah adalah tiga aturan yang bila diimplementasikan secara keliru akan menimbulkan kerugian finansial langsung dan sulit dipulihkan. Ketiganya layak memperoleh perhatian arsitektural khusus, bukan sekadar diperlakukan sebagai validasi biasa.

---

*Dokumen ini bersifat hidup dan akan direvisi seiring hasil validasi asumsi serta penyelesaian isu terbuka.*
