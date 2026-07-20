# Dokumentasi Invitium

Tujuh dokumen, disusun berurutan. Masing-masing dibangun di atas yang sebelumnya —
membaca dari atas memberi konteks yang membuat keputusan di dokumen berikutnya
masuk akal.

| # | Dokumen | Peran | Untuk siapa |
|---|---|---|---|
| 01 | [Business Analysis](01-business-analysis.md) | Visi, pasar, kompetitor, model bisnis, roadmap | Pendiri, investor |
| 02 | [Software Requirement Specification](02-software-requirement-specification.md) | 292 FR, 71 NFR, 137 business rule, use case | Produk, engineering, QA |
| 03 | [Software Architecture](03-software-architecture.md) | Clean Architecture, modular monolith, EDA, queue | Engineering |
| 04 | [Database Design](04-database-design.md) | 74 tabel, RLS, index, constraint | Engineering, DBA |
| 05 | [Design System & User Flow](05-design-system-and-user-flow.md) | Token, komponen, 7 alur pengguna | Desain, frontend |
| 06 | [Deployment Guide](06-deployment-guide.md) | Server, Docker, Nginx, SSL, backup, monitoring | DevOps |
| 07 | [AI Architecture](07-ai-architecture.md) | 10 fitur AI, guardrail, biaya | Engineering |

## Cara membaca cepat

| Kalau Anda ingin tahu… | Baca |
|---|---|
| Mengapa produk ini ada | 01 §1–4 |
| Apa yang harus dibangun | 02 §4 (functional requirements) |
| Mengapa monolit, bukan microservice | 03 §6 |
| Mengapa UUID, bukan sekuens | 04 §2 (DDR-01) |
| Mengapa palet warnanya netral | 05 §1.1 |
| Apa yang belum siap produksi | 06 §14.3 |
| Fitur AI mana yang sebaiknya tanpa AI | 07 §2 |

## Konvensi penomoran

Referensi silang antar dokumen memakai kode yang stabil:

| Prefiks | Arti | Sumber |
|---|---|---|
| `FR-XX-NNN` | Functional requirement | 02 |
| `NFR-CC-NNN` | Non-functional requirement | 02 |
| `BR-NNN` | Business rule | 02 |
| `UC-NNN` / `US-NNN` / `AC-NNN` | Use case / user story / acceptance criteria | 02 |
| `AD-N` / `ADR-NN` | Architecture driver / decision record | 03 |
| `MR-N` | Module rule | 03 |
| `DDR-NN` | Database design record | 04 |
| `RD-NN` | Risiko database | 04 |
| `RB-NN` | Runbook insiden | 06 |

Kode-kode ini juga muncul sebagai komentar di dalam kode sumber. Bila menemukan
`// BR-104` di `backend/`, aturan lengkapnya ada di dokumen 02.

## Catatan kejujuran

Setiap dokumen memuat bagian yang menyatakan **apa yang belum selesai atau belum
terbukti** — asumsi yang belum divalidasi, kesenjangan terhadap target, dan
keputusan yang perlu ditinjau ulang. Bagian itu sengaja tidak dihapus. Dokumen
yang hanya memuat rencana yang rapi akan membuat seseorang mengambil keputusan
bisnis berdasarkan jaminan yang tidak ada.
