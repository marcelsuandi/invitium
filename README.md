# Invitium

**Platform Digital Event & Community** — satu tempat untuk merancang, menjalankan,
dan menganalisis acara. Dari pernikahan sampai konferensi pemerintahan.

> Bukan sekadar undangan digital. Undangan hanyalah pintu masuknya.

---

## Status

Proyek ini berada pada tahap **fondasi**. Perancangan lengkap; implementasi baru
increment pertama.

| Bagian | Status | Isi |
|---|---|---|
| 📄 Dokumentasi | ✅ Lengkap | 7 dokumen: bisnis, SRS, arsitektur, database, desain, deployment, AI |
| ⚙️ Backend | 🟡 Increment 1 | Fondasi platform + modul identity (OTP, sesi, workspace) |
| 🎨 Frontend | 🟡 Increment 1 | Fondasi + design system + alur masuk |
| 🗄️ Database | 🟡 Increment 1 | 3 migrasi dari 74 tabel yang dirancang |
| 🚀 Deployment | ✅ Siap pakai | Docker, Nginx, SSL, CI/CD, backup, monitoring |

Rencana increment berikutnya ada di bagian [Roadmap](#roadmap).

---

## Struktur

```
invitium/
├── backend/        Node.js · Express · modular monolith, Clean Architecture
├── frontend/       Vue 3 · Vite · Tailwind v4 · Pinia · Atomic Design
├── database/       Migrasi PostgreSQL — sumber kebenaran skema
├── docker/         Compose: dev, produksi, observabilitas
├── nginx/          Reverse proxy, TLS, cache, pembatas laju
├── script/         Bootstrap server, deploy, backup, pemulihan
├── docs/           Tujuh dokumen perancangan
└── .github/        CI/CD GitHub Actions
```

Setiap direktori punya `README.md` sendiri yang menjelaskan alasan strukturnya.

---

## Mulai cepat

```bash
git clone https://github.com/marcelsuandi/invitium.git
cd invitium

cp .env.example .env          # ganti JWT_ACCESS_SECRET sebelum apa pun
make install                  # dependensi backend & frontend
make dev-up                   # Postgres + Redis
make dev-migrate              # jalankan migrasi

cd backend  && npm run dev    # http://localhost:3000
cd frontend && npm run dev    # http://localhost:5173
```

Coba alurnya:

```bash
curl -X POST localhost:3000/api/v1/auth/otp/request \
     -H 'content-type: application/json' \
     -d '{"identifier":"081234567890"}'
# kode 6 angka muncul di log backend (adapter pengembangan)
```

Sebelum setiap commit: `make verify`

---

## Arsitektur singkat

**Modular monolith, bukan microservice.** Tim 1–5 orang, batas domain belum
stabil, dan integritas transaksi keuangan menuntut satu database transaksional.
Microservice akan membeli seluruh biaya sistem terdistribusi tanpa satu pun
manfaatnya. Alasan lengkap beserta kondisi pembatalannya ada di
[`docs/03`](docs/03-software-architecture.md) §6.

**Batas modul ditegakkan mesin.** `dependency-guard` menggagalkan CI bila ada
impor lintas modul yang tidak lewat `contracts/`. Ini keputusan terpenting
sekaligus paling tidak terlihat dalam repo ini — batas yang hanya tertulis di
dokumen akan dilanggar dalam tiga bulan.

**Tiga profil penerapan, satu basis kode.** `api`, `worker`, dan jalur baca
publik berbagi kode yang sama dengan konfigurasi berbeda.

```
Klien → Cloudflare → Nginx → API (2 replika) ─┬─ PostgreSQL (RLS multi-tenant)
                                              ├─ Redis (cache, antrean, OTP)
                                              └─ Worker (outbox, notifikasi)
```

---

## Keputusan yang perlu diketahui sebelum menyentuh kode

| Keputusan | Alasan singkat | Rujukan |
|---|---|---|
| **UUIDv7, bukan sekuens** | Perangkat check-in luring membuat ID tanpa bertanya ke server | `docs/04` DDR-01 |
| **`SET LOCAL`, bukan `SET`** | `SET` membocorkan konteks penyewa lewat connection pool | `docs/04` RD-01 |
| **Setiap pengguna punya workspace** | Termasuk pengguna B2C — menghilangkan percabangan di setiap kebijakan RLS | `docs/04` DDR-02 |
| **Buku transaksi hanya-tambah** | Koreksi lewat catatan penyeimbang, bukan penyuntingan | `docs/04` DDR-06 |
| **Kuota tiket dijaga `CHECK`** | Database menolak kelebihan penjualan meski logika aplikasi keliru | `docs/02` BR-104 |
| **Check-in offline-first** | Perangkat adalah sumber kebenaran selama acara berlangsung | `docs/03` AD-1 |
| **Konflik check-in disimpan, bukan ditolak** | Kehilangan data lebih buruk daripada duplikasi data | `docs/04` §11.2 |

---

## Yang paling berisiko

Tiga hal ini ditandai di beberapa dokumen dan layak diperhatikan sejak awal.

**Sinkronisasi check-in luring.** Perangkat beroperasi 8 jam tanpa jaringan, lalu
merekonsiliasi. Ini bukan cache — perangkat memegang catatan otoritatif yang belum
pernah dilihat server. Buat prototipe komponen ini sebelum menetapkan jadwal.

**Konteks penyewa lewat connection pool.** Memakai `SET` alih-alih `SET LOCAL`
membocorkan data antar penyewa. Tidak muncul di beban rendah, tidak tertangkap tes
unit. `backend/tests/integration/tenantIsolation.test.js` ada khusus untuk ini.

**Kondisi balapan kuota tiket.** Dijaga `CHECK` di lapisan penyimpanan plus
penguncian baris. Uji beban dengan permintaan bersamaan sebelum menerima
pembayaran sungguhan.

---

## Roadmap

| Increment | Backend | Frontend | Database |
|---|---|---|---|
| **1** ✅ | Fondasi + identity | Fondasi + auth | Tenancy + RLS |
| **2** | Modul `event` | Wizard buat acara | Skema event |
| **3** | `guest` + `invitation` | Impor tamu, penyebaran | Tamu, token |
| **4** | `rsvp` | Halaman undangan tamu | RSVP, buku tamu |
| **5** | `checkin` offline-first | Aplikasi check-in | Catatan & konflik |
| **6** | `payment` + `ticketing` | Ticketing, angpao | Buku transaksi |

Fase produk selengkapnya di [`docs/01`](docs/01-business-analysis.md) §12.

---

## Dokumentasi

| # | Dokumen | Isi |
|---|---|---|
| 01 | [Business Analysis](docs/01-business-analysis.md) | Visi, pasar, kompetitor, model bisnis |
| 02 | [SRS](docs/02-software-requirement-specification.md) | 292 FR · 71 NFR · 137 business rule |
| 03 | [Software Architecture](docs/03-software-architecture.md) | Clean Architecture, EDA, queue, monitoring |
| 04 | [Database Design](docs/04-database-design.md) | 74 tabel · RLS · index · constraint |
| 05 | [Design System & User Flow](docs/05-design-system-and-user-flow.md) | Token, komponen, 7 alur |
| 06 | [Deployment Guide](docs/06-deployment-guide.md) | Server, Docker, SSL, backup, monitoring |
| 07 | [AI Architecture](docs/07-ai-architecture.md) | 10 fitur AI, guardrail, biaya |

Indeks dan cara membaca cepat: [`docs/README.md`](docs/README.md)

---

## Penerapan produksi

```bash
# Di server Ubuntu, sekali saja
sudo bash script/bootstrap-server.sh

# Lalu
cp .env.example .env && chmod 600 .env
make certs
make up
make verify-backup     # buktikan backup dapat dipulihkan
```

Prosedur lengkap: [`docs/06`](docs/06-deployment-guide.md)

> ⚠️ Arsitektur satu server tidak dapat memenuhi target ketersediaan 99,95% saat
> event berlangsung. Kesenjangan ini dicatat terbuka di `docs/06` §14.3 —
> tutup sebelum musim puncak berbayar pertama.

---

## Kontribusi

Baca [CONTRIBUTING.md](CONTRIBUTING.md). Ringkasnya: jalankan `make verify`
sebelum commit, dan jangan melewati batas modul — CI akan menolaknya.

---

## Lisensi

Hak cipta © 2026 MST-INVITIUM. Seluruh hak dilindungi.
