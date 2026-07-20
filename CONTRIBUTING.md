# Berkontribusi

## Sebelum menulis kode

Baca [`docs/03-software-architecture.md`](docs/03-software-architecture.md) §5
tentang batas modul. Aturan di sana ditegakkan mesin, bukan konvensi — pekerjaan
yang melanggarnya akan digagalkan CI, bukan ditolak saat peninjauan.

## Gerbang kualitas

```bash
make verify     # jalankan sebelum setiap commit
```

Yang diperiksa:

| Perkakas | Menegakkan |
|---|---|
| `backend/tools/dependency-guard` | MR-1 · MR-4 · batas lapisan Clean Architecture |
| `frontend/tools/structure-guard` | Arah komposisi Atomic Design · batas modul |
| `frontend/tools/import-check` | Seluruh impor internal terselesaikan |
| `frontend/tools/sfc-check` | Seluruh komponen Vue dapat dikompilasi |
| `node --test` | Unit test backend |

## Aturan yang paling mudah dilanggar

**Backend — jangan pernah menyentuh klien `pg` langsung.** Satu-satunya jalan
menuju database adalah `withTenantTransaction`, yang selalu menerbitkan
`SET LOCAL`. Memakai `SET` biasa membocorkan konteks penyewa lewat connection
pool — kebocoran yang tidak muncul di beban rendah dan tidak tertangkap tes unit.

**Backend — impor lintas modul hanya lewat `contracts/`.** Batas ini yang
membedakan modular monolith yang bertahan dari monolit kusut.

**Frontend — design system tidak boleh tahu domain.** Kalau sebuah komponen tahu
apa itu "event" atau "RSVP", ia milik modul, bukan `design-system/`.

**Database — migrasi selalu maju.** Perubahan merusak dipecah beberapa
penerapan. Migrasi yang menghapus kolom dalam satu langkah membuat pengembalian
mustahil, dan itu ditemukan pada saat paling buruk.

## Penamaan cabang & commit

```
feat/modul-nama-singkat
fix/deskripsi-singkat
docs/bagian-yang-diubah
```

Rujuk kode requirement bila relevan: `feat(rsvp): tegakkan kuota pendamping BR-033`

## Menambah modul baru

1. Buat `backend/src/modules/<nama>/` dengan lima subdirektori standar
2. Ekspos kontraknya di `contracts/public-api.js`
3. Daftarkan di `backend/src/apps/container.js`
4. Jalankan `npm run guard` — ia akan memberi tahu bila ada batas yang dilanggar
