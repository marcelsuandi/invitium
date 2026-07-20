# Invitium Frontend

Vue 3 · Vite · Tailwind v4 · Pinia · Vue Router · Axios

Increment 1 — fondasi, design system dasar, dan modul auth.

---

## Menjalankan

```bash
cp .env.example .env
npm install
npm run dev            # http://localhost:5173, proxy /api ke localhost:3000
```

Backend harus berjalan lebih dahulu (`docker compose up` di `invitium-backend`).
Kode OTP muncul di log kontainer `api`.

Sebelum commit:

```bash
npm run verify         # structure-guard + build
```

---

## Struktur folder — dan alasan setiap keputusan

```
src/
├── app/            bootstrapping: main, App, router, halaman global
├── design-system/  atoms, molecules, organisms — bebas domain
├── shared/         lapisan lintas modul: http, composable, util
└── modules/        fitur: auth, home (event menyusul)
```

### Atomic Design, tetapi tidak secara harfiah

Atomic Design versi buku menempatkan lima folder di akar: atoms, molecules,
organisms, templates, pages. Pada aplikasi nyata itu memecah satu fitur ke lima
tempat berbeda — untuk mengubah alur masuk, seorang engineer harus membuka lima
folder dan menebak berkas mana yang saling terkait.

Yang dipakai di sini adalah pembelahan berdasarkan **domain-agnostik atau tidak**:

| Tingkat Atomic | Lokasi | Alasan |
|---|---|---|
| Atom, molekul, organisme | `design-system/` | Tidak tahu apa pun tentang Invitium; dapat dipakai ulang di produk lain |
| Template, page | `modules/*/views/` | Terikat fitur; hidup bersama store dan API-nya |

Ujinya sederhana: **kalau sebuah komponen tahu apa itu "event" atau "RSVP", ia
milik modul, bukan design system.** `OtpInput` tinggal di design system karena ia
hanya tahu tentang enam kotak berisi angka; `VerifyOtpView` tinggal di modul auth
karena ia tahu apa arti kode itu.

`tools/structure-guard` menegakkan arah komposisi satu arah — atom tidak boleh
menyusun molekul, molekul tidak boleh menyusun organisme — karena begitu arahnya
melingkar, "dapat dipakai ulang" berhenti bermakna.

### Mengapa modul mendaftarkan rutenya sendiri

`modules/auth/routes.js` mengekspor rutenya; `app/router/index.js` mengumpulkan.
Menambah modul tidak pernah berarti menyunting berkas router pusat. Pola yang
sama dengan composition root di backend, dan alasan yang sama: graf
ketergantungan tetap berbentuk pohon.

### Mengapa alias, bukan impor relatif

`../../../shared/api/httpClient.js` menyamarkan pelanggaran batas — sulit dilihat
saat peninjauan kode dan tidak bisa dipola oleh perkakas. `@shared/api/...`
terbaca eksplisit dan dapat diperiksa mesin.

---

## Bagian paling kritis: `shared/api/httpClient.js`

Backend memutar token penyegar pada setiap penggunaan, dan memperlakukan
pemakaian ulang token lama sebagai sinyal pencurian — responsnya mencabut
seluruh sesi pengguna.

Konsekuensinya bagi frontend: bila lima permintaan berjalan bersamaan lalu token
akses kedaluwarsa, penanganan naif memicu lima pembaruan sekaligus. Yang pertama
berhasil dan memutar token; empat sisanya mengirim token usang — dan backend
membacanya sebagai pencurian, lalu mengeluarkan pengguna dari semua perangkat.

Pengguna melaporkannya sebagai "tiba-tiba logout sendiri". Bug ini hanya muncul
saat beberapa permintaan kebetulan bersamaan: sangat sulit direproduksi, sangat
mudah dicegah.

Pencegahannya adalah pembaruan **single-flight** — satu Promise dibagi seluruh
permintaan yang menemui 401, lalu semuanya diulang setelah token baru tersedia.

---

## Utang teknis yang dicatat terbuka

| Butir | Keadaan sekarang | Yang seharusnya |
|---|---|---|
| Penyimpanan token penyegar | `localStorage` | Cookie `httpOnly` yang ditetapkan server — perlu perubahan backend |
| Ikon | Path inline di `BaseIcon` | Pindah ke pustaka ikon bila jumlahnya melewati ~20 |
| Pengujian | Belum ada | Vitest untuk `OtpInput` dan antrean pembaruan token |
| Mode gelap | Token belum didefinisikan | Menyusul bersama aplikasi check-in |

## Yang ada di Increment 1

Token design system Tailwind v4 · 5 atom · 4 molekul · 1 organisme ·
klien HTTP dengan pembaruan single-flight · pemetaan kesalahan backend termasuk
pembedaan `PERM_` dan `ENTL_` · store auth · guard router bawaan tertutup ·
alur masuk OTP dua layar · structure-guard.

## Yang belum ada — sengaja

Modul event, halaman undangan tamu, RSVP, aplikasi check-in, gerbang
entitlement (K5), meter kuota (K6), dan seluruh komponen dasbor.
