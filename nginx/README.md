# Nginx

Reverse proxy, terminasi TLS, cache, dan pembatas laju.

```
nginx/
├── nginx.conf              konfigurasi inti + format log JSON
├── templates/              diproses envsubst saat kontainer start
│   ├── 00-bootstrap...     HTTP saja — hanya untuk penerbitan sertifikat pertama
│   ├── 10-invitium...      server utama
│   └── 20-ops...           Grafana di ops.<domain>
├── snippets/               potongan yang dipakai berulang
└── html/                   halaman pemeliharaan
```

## Mengapa `templates/`, bukan `conf.d/`

Nginx **tidak** melakukan substitusi variabel env pada berkas di `conf.d/` —
`server_name ${DOMAIN}` akan diperlakukan sebagai teks literal. Image resmi Nginx
menjalankan `envsubst` atas `/etc/nginx/templates/*.template` lalu menulis
hasilnya ke `conf.d/`.

`NGINX_ENVSUBST_FILTER: DOMAIN` membatasi substitusi hanya pada variabel itu,
sehingga variabel Nginx sendiri (`$host`, `$scheme`, `$request_uri`) tidak ikut
tersubstitusi menjadi kosong.

## Yang perlu diketahui

**Blok `default_server` mengembalikan 444.** Permintaan yang datang langsung ke
IP server — melewati Cloudflare — diputus tanpa respons. Tanpa ini, Cloudflare
dapat dilewati begitu alamat asal diketahui.

**`cloudflare-realip.conf` wajib diperbarui berkala.** Tanpanya seluruh permintaan
tampak berasal dari Cloudflare, sehingga pembatas laju per-IP tidak bermakna dan
log kehilangan asal sebenarnya. `make update-cf-ips` memperbaruinya.

**`camera=(self)` sengaja dipertahankan** di `Permissions-Policy`. Aplikasi
check-in memindai kode QR; menutupnya mematikan fitur paling kritis dalam produk.

**Jalur `/i/` di-cache agresif, `/api/` tidak pernah.** Halaman undangan adalah
lalu lintas terbesar dan hampir statis. Men-cache jalur bertenant adalah salah
satu cara tercepat menghasilkan kebocoran data antar penyewa.
