# Docker

Tiga compose untuk tiga kebutuhan berbeda.

| Berkas | Kapan dipakai | Isi |
|---|---|---|
| `compose.dev.yml` | Pengembangan lokal | Postgres + Redis saja |
| `compose.prod.yml` | Produksi | Aplikasi, database, nginx, certbot |
| `compose.observability.yml` | Produksi | Prometheus, Grafana, Loki, exporter |

## Mengapa dev hanya berisi infrastruktur

Backend dan frontend dijalankan langsung di host saat pengembangan agar
hot-reload bekerja. Menjalankannya di kontainer menambah beberapa detik pada
setiap perubahan tanpa manfaat yang sepadan — siklus umpan balik yang lambat
adalah pajak yang dibayar setiap hari.

## Mengapa observabilitas terpisah dari produksi

Ia dapat dimatikan tanpa menyentuh aplikasi. Saat server kekurangan memori,
mematikan Grafana adalah tindakan pertama yang masuk akal — dan itu tidak boleh
mengharuskan menyunting compose yang menjalankan produk.

Keduanya berbagi jaringan Docker bernama `invitium`; compose observabilitas
menandainya `external: true` karena compose produksilah yang membuatnya.

## Menjalankan

```bash
make dev-up     # pengembangan
make up         # produksi + observabilitas
```

Jalankan dari akar repo, bukan dari direktori ini. Jalur bind mount di dalam
compose relatif terhadap `docker/`, dan Makefile sudah menanganinya.

## Batas sumber daya

Setiap layanan punya batas memori dan CPU eksplisit. Tanpa batas, satu kueri
analitik yang buruk dapat menghabiskan seluruh RAM dan membuat OOM killer
mematikan PostgreSQL — persis proses yang paling tidak boleh mati.
