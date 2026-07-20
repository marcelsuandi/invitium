# Invitium Backend

Modular monolith · Node.js · Express · PostgreSQL · Redis · Docker

Increment 1 — fondasi platform + modul identity.

---

## Menjalankan

```bash
cp .env.example .env          # ganti JWT_ACCESS_SECRET sebelum produksi
docker compose up --build     # postgres, redis, migrate, api, worker
```

Verifikasi:

```bash
curl localhost:3000/health/ready
curl -X POST localhost:3000/api/v1/auth/otp/request \
     -H 'content-type: application/json' \
     -d '{"identifier":"081234567890"}'
# kode 6 digit muncul di log kontainer api (adapter dev)
curl -X POST localhost:3000/api/v1/auth/otp/verify \
     -H 'content-type: application/json' \
     -d '{"identifier":"081234567890","code":"123456","displayName":"Sinta"}'
```

Sebelum setiap commit:

```bash
npm run verify     # dependency-guard + test
```

---

## Struktur folder — dan alasan setiap keputusan

```
src/
├── apps/          titik masuk yang dapat diterapkan
├── platform/      kapabilitas teknis tanpa muatan domain
├── shared/kernel/ primitif domain lintas modul
└── modules/       bounded context — inti sistem
```

### Mengapa `modules/` sejajar dengan `platform/`, bukan di dalamnya

Struktur folder adalah dokumentasi arsitektur yang paling sering dibaca — lebih
sering daripada dokumen mana pun. Menempatkan modul domain sejajar dengan
kapabilitas teknis menyatakan bahwa keduanya warga kelas satu, dan bahwa modul
bukan detail implementasi sebuah kerangka kerja.

### Mengapa `apps/` terpisah dari `modules/`

Aplikasi adalah *komposisi* modul, bukan pemiliknya. Pemisahan inilah yang
memungkinkan API, worker, dan jalur baca publik berbagi kode yang sama dengan
konfigurasi berbeda (ADR-06) — tiga profil penerapan, satu basis kode.

`src/apps/container.js` adalah composition root: satu-satunya berkas di seluruh
sistem yang mengetahui daftar modul.

> Berkas ini semula saya taruh di `platform/container/`. `dependency-guard`
> menolaknya pada percobaan pertama dengan pelanggaran L-3 — `platform/` tidak
> boleh tahu modul bisnis apa yang ada. Guard-nya benar: composition root
> memang pekerjaannya mengetahui itu, jadi ia milik lapisan aplikasi. Ini contoh
> konkret mengapa batas yang ditegakkan mesin lebih berguna daripada batas yang
> hanya tertulis.

### Mengapa `platform/` dipisahkan dari `shared/`

`platform/` berisi kapabilitas teknis tanpa muatan domain — HTTP, pool koneksi,
Redis, log. `shared/kernel/` berisi konsep domain yang benar-benar universal —
identitas, waktu, hasil use case. Mencampur keduanya membuat modul domain
bergantung pada detail kerangka kerja, dan itu jalur satu arah menuju kekusutan.

`shared/kernel/` sengaja dijaga sangat kecil. Direktori bersama adalah tempat
modularitas paling sering mati. Aturan praktisnya: bila sesuatu terasa "hampir
cocok" untuk kernel, ia tidak cocok.

### Struktur di dalam satu modul

```
modules/identity/
├── domain/          aturan bisnis; tidak mengimpor apa pun di luar dirinya
├── application/     use case + port (kontrak keluar)
├── infrastructure/  adapter konkret yang mengimplementasikan port
├── interface/       penerjemah protokol (HTTP, job, subscriber)
├── contracts/       ← SATU-SATUNYA bagian yang boleh diimpor modul lain
└── module.js        titik rakit
```

Arah ketergantungan selalu menunjuk ke dalam. `domain/` tidak tahu apa pun
tentang PostgreSQL; `application/` mendefinisikan port, `infrastructure/`
mengimplementasikannya. Karena itu mengganti penyedia pesan kelak adalah
perubahan satu berkas, dan logika bisnisnya tidak tersentuh.

### `contracts/` — inti gagasan modularitas

Segala sesuatu di luar `contracts/` bersifat privat bagi modul.
`tools/dependency-guard` menegakkan tepat satu aturan: impor lintas modul hanya
sah bila menunjuk ke `contracts/`. Ia berjalan di CI dan menggagalkan proses
bila dilanggar.

Aturan yang ditegakkan:

| Kode | Aturan |
|---|---|
| MR-1 | Impor lintas modul hanya lewat `contracts/` |
| MR-4 | Ketergantungan melingkar antar modul dilarang |
| L-1 | `domain/` tidak boleh bergantung pada lapisan lain |
| L-2 | `application/` tidak boleh bergantung pada `infrastructure/` atau `interface/` |
| L-3 | `platform/` tidak boleh bergantung pada `modules/` |

---

## Bagian yang paling penting: `platform/persistence/unitOfWork.js`

Dokumen database menandai RD-01 sebagai risiko terbesar seluruh sistem —
memakai `SET` alih-alih `SET LOCAL` untuk konteks penyewa. Nilai yang ditetapkan
dengan `SET` bertahan pada koneksi setelah transaksi selesai; ketika koneksi itu
kembali ke pool dan dipakai pengguna lain, konteks penyewa yang salah ikut
terbawa.

Kebocoran ini tidak muncul pada beban rendah dan tidak tertangkap tes unit. Ia
menampakkan diri pada hari trafik tinggi, ketika koneksi benar-benar dipakai
bergantian.

Mitigasinya struktural: modul tidak pernah memegang klien `pg` secara langsung.
Satu-satunya jalan mendapatkan klien adalah lewat `withTenantTransaction`, dan
fungsi itu selalu menerbitkan `SET LOCAL` di dalam transaksi. Tidak ada jalur di
mana seorang engineer bisa lupa.

`tests/integration/tenantIsolation.test.js` memaksa dua transaksi berbagi
koneksi fisik yang sama, lalu membuktikan konteks pertama tidak terbawa ke yang
kedua. Jalankan dengan database sungguhan.

---

## Yang ada di Increment 1

| Bagian | Isi |
|---|---|
| Platform | config tervalidasi, log terstruktur + redaksi PII, taksonomi kesalahan, pool Postgres, Unit of Work, Redis, pembatas laju, konteks permintaan, penghentian tertib |
| Modul `identity` | OTP request/verify, sesi + rotasi token penyegar, penguncian akun BR-007, workspace personal otomatis DDR-02 |
| Modul `health` | liveness & readiness terpisah |
| Perkakas | `dependency-guard`, runner migrasi, 13 unit test, 1 tes isolasi penyewa |
| Infra | Dockerfile non-root, compose dengan healthcheck & urutan boot |

## Yang belum ada — sengaja

Outbox publisher, antrean, modul `event`, RLS untuk tabel bisnis, otorisasi
berbasis peran, faktor kedua, adapter penyedia pesan sungguhan. Menyusul di
increment berikutnya.
