# Database

Skema PostgreSQL Invitium. Rancangan lengkap beserta alasan setiap keputusan ada
di [`docs/04-database-design.md`](../docs/04-database-design.md).

## Mengapa migrasi tinggal di sini, bukan di `backend/`

Skema adalah milik sistem, bukan milik satu aplikasi. Worker, perkakas analitik,
dan kelak layanan yang dipisahkan akan membaca tabel yang sama. Menempatkan
migrasi di dalam `backend/` menyiratkan kepemilikan yang tidak benar dan membuat
perubahan skema terasa seperti urusan internal satu komponen — padahal ia
menyentuh kontrak bersama.

Kontainer `migrate` memasang direktori ini sebagai volume hanya-baca, sehingga
image backend tetap ramping.

## Menjalankan migrasi

```bash
# Pengembangan
cd backend && MIGRATIONS_DIR=../database/migrations npm run migrate

# Produksi
make migrate
```

## Aturan

| # | Aturan | Alasan |
|---|---|---|
| MG-1 | Migrasi selalu maju; tidak ada skrip mundur | Skrip mundur jarang diuji dan hampir selalu salah saat dibutuhkan |
| MG-2 | Perubahan merusak dipecah beberapa penerapan | Tambah kolom → tulis ganda → salin data → pindah baca → hapus kolom lama |
| MG-3 | Index dibuat `CONCURRENTLY` di produksi | Pembuatan index biasa mengunci tabel terhadap penulisan |
| MG-4 | Constraint ditambahkan `NOT VALID` lalu divalidasi terpisah | Menghindari pemindaian tabel penuh yang mengunci |
| MG-5 | Dijalankan peran `invitium_migrator`, bukan peran aplikasi | Pemisahan hak akses |
| MG-6 | Tidak ada migrasi selama jendela event aktif | NFR-RL-010 |

Penamaan: `NNNN_deskripsi_singkat.sql`, nomor urut empat digit.

## Status

| Berkas | Isi |
|---|---|
| `0001_extensions_roles_schemas.sql` | Ekstensi, peran, schema, fungsi konteks penyewa |
| `0002_tenancy.sql` | `user_account`, `workspace`, `workspace_member`, `user_session` |
| `0003_rls_workspace.sql` | Kebijakan Row Level Security |

Skema penuh (74 tabel) dirancang di `docs/04-database-design.md`; migrasi
ditambahkan bertahap mengikuti modul yang dibangun.
