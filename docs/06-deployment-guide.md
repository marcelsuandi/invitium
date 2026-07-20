# Deployment Guide
## Invitium — Server Ubuntu Tunggal

| Atribut | Nilai |
|---|---|
| **Dokumen** | Deployment & Operations Guide |
| **Produk** | Invitium v1.0 |
| **Target** | Ubuntu Server 22.04 / 24.04 LTS, satu mesin |
| **Stack** | Docker · Docker Compose · Nginx · Let's Encrypt · Cloudflare · GitHub Actions |
| **Monitoring** | Prometheus · Grafana · Loki · Alertmanager (self-hosted) |
| **Backup** | PostgreSQL → object storage S3-compatible (offsite) |
| **Versi** | 1.0 · Juli 2026 |

---

## Daftar Isi

1. [Prinsip & Peringatan Awal](#1-prinsip--peringatan-awal)
2. [Spesifikasi Server](#2-spesifikasi-server)
3. [Persiapan & Hardening Server](#3-persiapan--hardening-server)
4. [Cloudflare](#4-cloudflare)
5. [Struktur Direktori Produksi](#5-struktur-direktori-produksi)
6. [Docker Compose Produksi](#6-docker-compose-produksi)
7. [Nginx & SSL](#7-nginx--ssl)
8. [CI/CD GitHub Actions](#8-cicd-github-actions)
9. [Backup & Pemulihan](#9-backup--pemulihan)
10. [Monitoring](#10-monitoring)
11. [Logging](#11-logging)
12. [Security](#12-security)
13. [Runbook Insiden](#13-runbook-insiden)
14. [Checklist Sebelum Produksi](#14-checklist-sebelum-produksi)

---

# 1. Prinsip & Peringatan Awal

## 1.1 Peringatan yang Harus Dibaca Lebih Dahulu

> ⚠️ **Satu server berarti satu titik kegagalan.**
>
> Dokumen SRS menetapkan ketersediaan ≥ 99,95% selama jendela event aktif
> (NFR-RL-002) dan RTO ≤ 1 jam (NFR-RL-005). **Arsitektur satu server tidak dapat
> memenuhi keduanya.** Reboot kernel saja sudah memakan 2–5 menit; kegagalan disk
> memakan berjam-jam.
>
> Ini bukan alasan untuk tidak memulai dengan satu server — untuk tahap awal, itu
> keputusan yang benar secara ekonomi. Tetapi konsekuensinya harus dinyatakan
> jujur, bukan disembunyikan di balik konfigurasi yang terlihat rapi:
>
> - Selama musim puncak (Juni–Agustus, November–Desember), setiap gangguan
>   bertepatan dengan pernikahan yang sedang berlangsung. Pernikahan tidak dapat
>   diulang.
> - Sebelum menerima pelanggan berbayar pada musim puncak, siapkan minimal
>   **replika baca di mesin kedua** dan **failover manual yang sudah dilatih**.
> - Backup offsite bukan opsional. Ia satu-satunya yang membedakan gangguan
>   beberapa jam dari kehilangan bisnis secara permanen.

## 1.2 Prinsip Operasional

| # | Prinsip | Konsekuensi |
|---|---|---|
| O1 | **Server disapu, bukan dirawat** | Seluruh keadaan ada di volume dan berkas konfigurasi; membangun ulang server dari nol harus selesai < 30 menit |
| O2 | **Rahasia tidak pernah masuk repositori** | Berkas `.env` hidup di server, dikelola di luar Git |
| O3 | **Penerapan tidak boleh menjatuhkan permintaan berjalan** | Penghentian tertib sudah ada di aplikasi; Nginx mengarahkan ulang saat kontainer berganti |
| O4 | **Tidak ada penerapan selama jendela event aktif** | NFR-RL-010; CI wajib memeriksanya |
| O5 | **Pemulihan diuji, bukan diasumsikan** | Backup yang belum pernah dipulihkan adalah backup yang belum terbukti ada |
| O6 | **Setiap peringatan punya runbook** | Peringatan tanpa prosedur hanya memindahkan kepanikan |

---

# 2. Spesifikasi Server

## 2.1 Rekomendasi Minimum

| Komponen | Minimum | Disarankan | Alasan |
|---|---|---|---|
| vCPU | 4 | 8 | Puncak musiman 3× (CON-04); Postgres + Node + observabilitas |
| RAM | 8 GB | 16 GB | Postgres 2–4 GB · Node 2× 512 MB · Grafana/Loki/Prometheus ~1,5 GB · sisa untuk page cache |
| Disk | 100 GB NVMe | 250 GB NVMe | Database + media + log + snapshot backup lokal |
| Bandwidth | 5 TB/bulan | Tak terbatas | Halaman undangan bervolume tinggi, tetapi Cloudflare menyerap sebagian besar |
| Lokasi | Indonesia atau Singapura | Indonesia | Latensi ke pengguna; relevan untuk residensi data segmen pemerintahan (AD-6) |

## 2.2 Alokasi Sumber Daya

Batas eksplisit per kontainer mencegah satu komponen mematikan seluruh mesin.
Tanpa batas, kueri analitik yang buruk dapat menghabiskan seluruh RAM dan membuat
OOM killer mematikan Postgres — persis proses yang paling tidak boleh mati.

| Layanan | Memori | CPU | Catatan |
|---|---|---|---|
| postgres | 4 GB | 2.0 | Terbesar; `shared_buffers` 25% dari batas |
| api | 768 MB | 1.5 | Stateless, dapat diskalakan ke 2 replika |
| worker | 512 MB | 1.0 | Diskalakan mengikuti kedalaman antrean |
| redis | 512 MB | 0.5 | `maxmemory-policy allkeys-lru` |
| nginx | 128 MB | 0.5 | — |
| prometheus | 512 MB | 0.5 | Retensi 15 hari |
| loki | 512 MB | 0.5 | Retensi 14 hari |
| grafana | 256 MB | 0.5 | — |

---

# 3. Persiapan & Hardening Server

## 3.1 Pengguna dan Akses SSH

```bash
# Sebagai root pada login pertama
adduser --disabled-password --gecos "" deploy
usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh
cp /root/.ssh/authorized_keys /home/deploy/.ssh/
chown -R deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh && chmod 600 /home/deploy/.ssh/authorized_keys
```

```bash
# /etc/ssh/sshd_config.d/99-invitium.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AuthenticationMethods publickey
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers deploy
```

```bash
sshd -t && systemctl restart ssh
```

> ⚠️ **Jangan tutup sesi SSH yang sedang berjalan sebelum menguji login baru dari
> terminal terpisah.** Kesalahan konfigurasi SSH pada server jarak jauh adalah cara
> paling umum kehilangan akses ke mesin sendiri.

## 3.2 Firewall

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
```

**Yang sengaja TIDAK dibuka:** 5432 (Postgres), 6379 (Redis), 3000 (API), 9090
(Prometheus), 3100 (Loki). Seluruhnya hanya dapat diakses lewat jaringan Docker
internal atau melalui terowongan SSH.

> ⚠️ **Docker menembus UFW.** Ini jebakan yang sangat sering menjatuhkan orang:
> `docker run -p 5432:5432` membuat port terbuka ke internet **meski UFW
> memblokirnya**, karena Docker menulis aturan langsung ke iptables di rantai yang
> dievaluasi lebih dahulu. Karena itu seluruh port internal di compose produksi
> diikat ke `127.0.0.1`, bukan `0.0.0.0`.

Verifikasi setelah semua berjalan:

```bash
ss -tulpn | grep -v '127.0.0.1' | grep LISTEN
# hanya 22, 80, 443 yang boleh muncul dengan alamat 0.0.0.0 atau ::
```

## 3.3 Pembaruan Otomatis & fail2ban

```bash
apt install -y unattended-upgrades fail2ban
dpkg-reconfigure -plow unattended-upgrades
```

```ini
# /etc/fail2ban/jail.local
[sshd]
enabled  = true
maxretry = 3
findtime = 600
bantime  = 3600

[nginx-limit-req]
enabled  = true
filter   = nginx-limit-req
logpath  = /opt/invitium/logs/nginx/error.log
maxretry = 10
bantime  = 600
```

## 3.4 Kernel & Batas Sistem

```bash
# /etc/sysctl.d/99-invitium.conf
vm.overcommit_memory = 1          # Redis mengeluh tanpa ini
vm.swappiness = 10
net.core.somaxconn = 4096
net.ipv4.tcp_max_syn_backlog = 4096
fs.file-max = 200000
```

```bash
sysctl --system
```

## 3.5 Docker

```bash
curl -fsSL https://get.docker.com | sh
usermod -aG docker deploy
```

```json
// /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "50m", "max-file": "3" },
  "live-restore": true,
  "default-address-pools": [{ "base": "172.20.0.0/16", "size": 24 }]
}
```

`live-restore` membuat kontainer tetap berjalan saat daemon Docker di-restart —
penting saat memperbarui Docker sendiri. `max-size` mencegah log kontainer
memenuhi disk, penyebab gangguan yang membosankan tetapi sangat umum.

---

# 4. Cloudflare

## 4.1 Peran Cloudflare dalam Arsitektur

| Fungsi | Manfaat bagi Invitium |
|---|---|
| Cache edge | Halaman undangan dilayani dari edge — langsung menopang NFR-PF-001 (≤ 2,5 detik) |
| Perlindungan DDoS | Server tunggal tidak dapat menyerap serangan volumetrik sendirian |
| WAF | Lapisan pertama sebelum permintaan menyentuh Nginx |
| Penyembunyian IP asal | Alamat server tidak pernah terekspos publik |
| SSL edge | Terminasi TLS tambahan di luar server |

## 4.2 Catatan DNS

| Tipe | Nama | Nilai | Proxy |
|---|---|---|---|
| A | `@` | IP server | 🟠 Proxied |
| A | `www` | IP server | 🟠 Proxied |
| A | `api` | IP server | 🟠 Proxied |
| A | `ops` | IP server | 🟠 Proxied |
| CAA | `@` | `0 issue "letsencrypt.org"` | — |

Catatan CAA membatasi otoritas sertifikat yang boleh menerbitkan sertifikat untuk
domain Anda. Tanpanya, penyerang yang berhasil memanipulasi validasi domain dapat
menerbitkan sertifikat dari CA mana pun.

## 4.3 Mode SSL — Keputusan Penting

**Gunakan Full (strict). Bukan Flexible.**

| Mode | Perilaku | Penilaian |
|---|---|---|
| Flexible | HTTPS ke Cloudflare, **HTTP polos** ke server | ❌ Berbahaya — lalu lintas antara Cloudflare dan server tidak terenkripsi; token dan data tamu lewat terbuka |
| Full | HTTPS ke server, sertifikat tidak diverifikasi | ⚠️ Lebih baik, tetapi rentan terhadap serangan orang di tengah |
| **Full (strict)** | HTTPS terverifikasi ujung ke ujung | ✅ **Wajib** |

Flexible sering dipilih karena "lebih mudah" dan tidak menimbulkan galat. Ia juga
membuat seluruh klaim keamanan dalam dokumen SRS menjadi tidak benar (NFR-SE-001).

## 4.4 Aturan Cache

| Pola | Kebijakan | Alasan |
|---|---|---|
| `/i/*` (halaman undangan) | Cache HTML 5 menit · edge TTL 1 jam | Volume tertinggi, konten hampir statis |
| `/assets/*` | Cache selamanya, immutable | Aset ber-hash dari Vite |
| `/api/*` | **Bypass cache** | Data dinamis dan bertenant — men-cache-nya berisiko menyajikan data penyewa lain |
| `/health/*` | Bypass cache | — |

> ⚠️ Aturan bypass untuk `/api/*` bukan optimasi melainkan pengaman. Cache pada
> jalur bertenant adalah salah satu cara paling cepat menghasilkan kebocoran data
> antar penyewa — dan kebocorannya tidak akan terlihat di log aplikasi sama sekali.

## 4.5 Aturan Keamanan

```
# WAF custom rules
1. (http.request.uri.path contains "/api/v1/auth/otp")
   and (rate > 10 per 10 minutes per IP)              → Managed Challenge

2. (http.request.uri.path contains "/ops")
   and (ip.src ne <IP kantor Anda>)                   → Block

3. (cf.threat_score gt 30)                            → Managed Challenge
```

Aturan 2 melindungi Grafana. Antarmuka operasional tidak seharusnya dapat diakses
publik meski dilindungi kata sandi.

## 4.6 Mengunci Akses ke IP Asal

Cloudflare tidak berguna bila penyerang dapat mengabaikan proxy dan menghubungi IP
server langsung. Nginx wajib menolak permintaan yang bukan berasal dari rentang
Cloudflare — dikonfigurasi di §7.3.

---

# 5. Struktur Direktori Produksi

```
/opt/invitium/
├── compose.prod.yml
├── compose.observability.yml
├── .env                      chmod 600, di luar Git
├── .env.observability
├── nginx/
│   ├── nginx.conf
│   ├── conf.d/
│   │   ├── invitium.conf
│   │   └── ops.conf
│   ├── snippets/
│   │   ├── ssl.conf
│   │   ├── security-headers.conf
│   │   └── cloudflare-realip.conf
│   └── certbot/
├── observability/
│   ├── prometheus/prometheus.yml
│   ├── prometheus/alerts.yml
│   ├── alertmanager/config.yml
│   ├── loki/loki-config.yml
│   ├── promtail/promtail-config.yml
│   └── grafana/provisioning/
├── scripts/
│   ├── backup-database.sh
│   ├── restore-database.sh
│   ├── verify-backup.sh
│   └── deploy.sh
├── backups/                  snapshot lokal sementara sebelum diunggah
└── logs/nginx/
```

**Mengapa di `/opt`, bukan di direktori home.** `/opt` adalah lokasi baku untuk
perangkat lunak pihak ketiga di Linux, dan ia tidak terhapus bila pengguna sistem
dihapus. Menaruh produksi di `/home/deploy` menautkan nasib aplikasi pada nasib
satu akun pengguna.

---

# 6. Docker Compose Produksi

```yaml
# /opt/invitium/compose.prod.yml
name: invitium

x-logging: &default-logging
  driver: json-file
  options:
    max-size: "50m"
    max-file: "3"
    tag: "{{.Name}}"

x-restart: &restart
  restart: unless-stopped

services:
  postgres:
    image: postgres:16-alpine
    <<: *restart
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_MIGRATOR_USER}
      POSTGRES_PASSWORD: ${POSTGRES_MIGRATOR_PASSWORD}
      # Locale Indonesia untuk pengurutan nama tamu yang benar
      POSTGRES_INITDB_ARGS: "--locale=id_ID.UTF-8 --encoding=UTF8"
    command:
      - postgres
      - -c=max_connections=100
      - -c=shared_buffers=1GB
      - -c=effective_cache_size=3GB
      - -c=work_mem=16MB
      - -c=maintenance_work_mem=256MB
      - -c=wal_level=replica
      - -c=archive_mode=on
      - -c=archive_command=/bin/true
      - -c=log_min_duration_statement=1000
      - -c=log_checkpoints=on
      - -c=log_lock_waits=on
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./backups:/backups
    ports:
      - "127.0.0.1:5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_MIGRATOR_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s
    deploy:
      resources:
        limits: { memory: 4G, cpus: "2.0" }
    logging: *default-logging

  redis:
    image: redis:7-alpine
    <<: *restart
    command:
      - redis-server
      - --requirepass
      - ${REDIS_PASSWORD}
      - --appendonly
      - "yes"
      - --maxmemory
      - 400mb
      - --maxmemory-policy
      - allkeys-lru
    volumes:
      - redisdata:/data
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits: { memory: 512M, cpus: "0.5" }
    logging: *default-logging

  migrate:
    image: ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG}
    command: ["node", "tools/migrate.mjs"]
    environment:
      DATABASE_URL: postgres://${POSTGRES_MIGRATOR_USER}:${POSTGRES_MIGRATOR_PASSWORD}@postgres:5432/${POSTGRES_DB}
    depends_on:
      postgres: { condition: service_healthy }
    restart: "no"
    logging: *default-logging

  api:
    image: ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG}
    <<: *restart
    env_file: [.env]
    environment:
      NODE_ENV: production
      DATABASE_URL: postgres://${POSTGRES_APP_USER}:${POSTGRES_APP_PASSWORD}@postgres:5432/${POSTGRES_DB}
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379
    expose: ["3000"]
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
      migrate: { condition: service_completed_successfully }
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://localhost:3000/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 20s
    deploy:
      replicas: 2
      resources:
        limits: { memory: 768M, cpus: "1.5" }
    stop_grace_period: 30s
    logging: *default-logging

  worker:
    image: ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG}
    <<: *restart
    command: ["node", "src/apps/worker/main.js"]
    env_file: [.env]
    environment:
      NODE_ENV: production
      DATABASE_URL: postgres://${POSTGRES_APP_USER}:${POSTGRES_APP_PASSWORD}@postgres:5432/${POSTGRES_DB}
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    deploy:
      resources:
        limits: { memory: 512M, cpus: "1.0" }
    stop_grace_period: 60s
    logging: *default-logging

  web:
    image: ghcr.io/${GITHUB_REPOSITORY}/frontend:${IMAGE_TAG}
    <<: *restart
    expose: ["80"]
    deploy:
      resources:
        limits: { memory: 128M, cpus: "0.5" }
    logging: *default-logging

  nginx:
    image: nginx:1.27-alpine
    <<: *restart
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./nginx/snippets:/etc/nginx/snippets:ro
      - ./nginx/certbot/conf:/etc/letsencrypt:ro
      - ./nginx/certbot/www:/var/www/certbot:ro
      - ./logs/nginx:/var/log/nginx
    depends_on: [api, web]
    healthcheck:
      test: ["CMD", "nginx", "-t"]
      interval: 30s
      timeout: 5s
      retries: 3
    deploy:
      resources:
        limits: { memory: 128M, cpus: "0.5" }
    logging: *default-logging

  certbot:
    image: certbot/certbot:latest
    volumes:
      - ./nginx/certbot/conf:/etc/letsencrypt
      - ./nginx/certbot/www:/var/www/certbot
    entrypoint: >
      /bin/sh -c 'trap exit TERM;
      while :; do certbot renew --webroot -w /var/www/certbot --quiet;
      sleep 12h & wait $${!}; done'
    logging: *default-logging

volumes:
  pgdata:
  redisdata:

networks:
  default:
    name: invitium
```

## 6.1 Catatan atas Beberapa Keputusan

| Keputusan | Alasan |
|---|---|
| `api` memakai 2 replika | Penerapan bergulir tanpa waktu henti; satu replika diganti sementara yang lain melayani |
| `stop_grace_period: 30s` pada api | Aplikasi punya penghentian tertib; 30 detik cukup menyelesaikan permintaan berjalan |
| `stop_grace_period: 60s` pada worker | Pekerjaan batch berdurasi lebih panjang |
| Kredensial migrasi berbeda dari kredensial aplikasi | MG-5 dalam dokumen database; peran aplikasi tidak boleh mengubah skema |
| `migrate` sebagai layanan sekali jalan | Migrasi berjalan sebelum API menerima lalu lintas |
| `log_min_duration_statement=1000` | Kueri > 1 detik tercatat; dasar penelusuran performa tanpa membanjiri log |
| Port internal diikat `127.0.0.1` | Docker menembus UFW (§3.2) |

---

# 7. Nginx & SSL

## 7.1 Konfigurasi Inti

```nginx
# /opt/invitium/nginx/nginx.conf
user nginx;
worker_processes auto;
worker_rlimit_nofile 65535;

events {
    worker_connections 4096;
    multi_accept on;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    sendfile      on;
    tcp_nopush    on;
    tcp_nodelay   on;
    server_tokens off;

    keepalive_timeout  65;
    client_max_body_size 25M;      # unggahan foto galeri
    client_body_timeout  30s;
    send_timeout         30s;

    # Format log JSON agar Loki dapat mengurainya tanpa regex rapuh.
    log_format json_combined escape=json '{'
      '"time":"$time_iso8601",'
      '"remote_addr":"$remote_addr",'
      '"request_method":"$request_method",'
      '"request_uri":"$request_uri",'
      '"status":$status,'
      '"body_bytes_sent":$body_bytes_sent,'
      '"request_time":$request_time,'
      '"upstream_response_time":"$upstream_response_time",'
      '"http_referer":"$http_referer",'
      '"http_user_agent":"$http_user_agent",'
      '"trace_id":"$http_x_request_id",'
      '"cf_ray":"$http_cf_ray"'
    '}';

    access_log /var/log/nginx/access.log json_combined;
    error_log  /var/log/nginx/error.log warn;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript
               text/xml application/xml image/svg+xml;

    # Zona pembatas laju. Lapisan kedua setelah Cloudflare —
    # pertahanan berlapis, bukan pengulangan sia-sia.
    limit_req_zone $binary_remote_addr zone=general:10m rate=30r/s;
    limit_req_zone $binary_remote_addr zone=auth:10m    rate=5r/m;
    limit_conn_zone $binary_remote_addr zone=perip:10m;

    include /etc/nginx/conf.d/*.conf;
}
```

## 7.2 Server Block Utama

```nginx
# /opt/invitium/nginx/conf.d/invitium.conf

upstream invitium_api {
    server api:3000 max_fails=3 fail_timeout=15s;
    keepalive 32;
}

upstream invitium_web {
    server web:80;
    keepalive 16;
}

# HTTP: hanya untuk tantangan ACME dan pengalihan
server {
    listen 80;
    server_name invitium.id www.invitium.id api.invitium.id;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    http2 on;
    server_name invitium.id www.invitium.id;

    include snippets/ssl.conf;
    include snippets/security-headers.conf;
    include snippets/cloudflare-realip.conf;

    limit_conn perip 20;

    # Halaman undangan tamu — jalur baca bervolume tertinggi.
    # Di-cache agresif; ia hanya membaca (AD-4).
    location /i/ {
        limit_req zone=general burst=50 nodelay;
        proxy_pass http://invitium_api;
        include snippets/proxy-common.conf;

        proxy_cache invitium_cache;
        proxy_cache_valid 200 5m;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503;
        proxy_cache_background_update on;
        proxy_cache_lock on;
        add_header X-Cache-Status $upstream_cache_status always;
    }

    # Endpoint autentikasi: batas jauh lebih ketat
    location ~ ^/api/v1/auth/(otp|session) {
        limit_req zone=auth burst=3 nodelay;
        proxy_pass http://invitium_api;
        include snippets/proxy-common.conf;
    }

    location /api/ {
        limit_req zone=general burst=20 nodelay;
        proxy_pass http://invitium_api;
        include snippets/proxy-common.conf;
    }

    # Sinkronisasi check-in: batas longgar dan timeout panjang.
    # Perangkat mengunggah ratusan catatan sekaligus setelah 8 jam luring (AD-1).
    location /sync/ {
        limit_req zone=general burst=100 nodelay;
        client_max_body_size 10M;
        proxy_read_timeout 120s;
        proxy_pass http://invitium_api;
        include snippets/proxy-common.conf;
    }

    location /health/ {
        access_log off;
        proxy_pass http://invitium_api;
        include snippets/proxy-common.conf;
    }

    # Aset ber-hash dari Vite — tidak pernah berubah isinya
    location /assets/ {
        proxy_pass http://invitium_web;
        include snippets/proxy-common.conf;
        expires 1y;
        add_header Cache-Control "public, immutable" always;
    }

    location / {
        proxy_pass http://invitium_web;
        include snippets/proxy-common.conf;
    }
}

proxy_cache_path /var/cache/nginx/invitium levels=1:2
                 keys_zone=invitium_cache:20m max_size=2g
                 inactive=60m use_temp_path=off;
```

```nginx
# /opt/invitium/nginx/snippets/proxy-common.conf
proxy_http_version 1.1;
proxy_set_header Connection "";
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Request-ID $http_x_request_id;
proxy_connect_timeout 5s;
proxy_send_timeout 30s;
proxy_read_timeout 30s;
proxy_buffering on;
```

## 7.3 IP Asli Cloudflare

Tanpa blok ini, seluruh permintaan tampak berasal dari alamat Cloudflare. Akibatnya
pembatas laju per-IP menjadi tidak bermakna, dan log kehilangan informasi asal.

```nginx
# /opt/invitium/nginx/snippets/cloudflare-realip.conf
# Perbarui berkala dari https://www.cloudflare.com/ips/
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
set_real_ip_from 103.22.200.0/22;
set_real_ip_from 103.31.4.0/22;
set_real_ip_from 141.101.64.0/18;
set_real_ip_from 108.162.192.0/18;
set_real_ip_from 190.93.240.0/20;
set_real_ip_from 188.114.96.0/20;
set_real_ip_from 197.234.240.0/22;
set_real_ip_from 198.41.128.0/17;
set_real_ip_from 162.158.0.0/15;
set_real_ip_from 104.16.0.0/13;
set_real_ip_from 104.24.0.0/14;
set_real_ip_from 172.64.0.0/13;
set_real_ip_from 131.0.72.0/22;
set_real_ip_from 2400:cb00::/32;
set_real_ip_from 2606:4700::/32;
set_real_ip_from 2803:f800::/32;
set_real_ip_from 2405:b500::/32;
set_real_ip_from 2405:8100::/32;
set_real_ip_from 2a06:98c0::/29;
set_real_ip_from 2c0f:f248::/32;

real_ip_header CF-Connecting-IP;
```

## 7.4 SSL

```nginx
# /opt/invitium/nginx/snippets/ssl.conf
ssl_certificate     /etc/letsencrypt/live/invitium.id/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/invitium.id/privkey.pem;

ssl_protocols TLSv1.2 TLSv1.3;
ssl_prefer_server_ciphers off;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;

ssl_session_timeout 1d;
ssl_session_cache shared:SSL:10m;
ssl_session_tickets off;

ssl_stapling on;
ssl_stapling_verify on;
ssl_trusted_certificate /etc/letsencrypt/live/invitium.id/chain.pem;
resolver 1.1.1.1 8.8.8.8 valid=300s;
resolver_timeout 5s;
```

### Penerbitan Pertama

Sertifikat harus ada sebelum Nginx dapat memuat konfigurasi SSL — masalah ayam dan
telur yang menjebak banyak orang. Urutannya:

```bash
cd /opt/invitium
mkdir -p nginx/certbot/{conf,www}

# 1. Jalankan Nginx dengan blok HTTP saja lebih dahulu
docker compose -f compose.prod.yml up -d nginx

# 2. Terbitkan sertifikat
docker compose -f compose.prod.yml run --rm certbot certonly \
  --webroot -w /var/www/certbot \
  -d invitium.id -d www.invitium.id -d api.invitium.id \
  --email ops@invitium.id --agree-tos --no-eff-email

# 3. Aktifkan blok HTTPS, lalu muat ulang
docker compose -f compose.prod.yml exec nginx nginx -s reload
```

> Saat menerbitkan sertifikat pertama kali, **nonaktifkan sementara proxy
> Cloudflare** (awan abu-abu) agar tantangan ACME mencapai server. Aktifkan kembali
> setelah berhasil.

## 7.5 Header Keamanan

```nginx
# /opt/invitium/nginx/snippets/security-headers.conf
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(self), microphone=(), geolocation=(self), payment=()" always;

add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'" always;
```

`camera=(self)` dipertahankan karena aplikasi check-in memerlukan akses kamera
untuk memindai kode QR. Menutupnya akan mematikan fitur paling kritis dalam produk.

---

# 8. CI/CD GitHub Actions

## 8.1 Filosofi Alur

| Prinsip | Penerapan |
|---|---|
| Gerbang kualitas sebelum membangun | `dependency-guard` dan tes wajib lolos sebelum image dibuat |
| Membangun sekali, terapkan berkali | Image ber-tag SHA commit; artefak yang sama naik ke produksi |
| Penerapan tidak mengunggah kode | Server menarik image dari registry; tidak ada `git pull` di produksi |
| Penerapan dapat dibatalkan | Tag lama tetap ada; pengembalian adalah mengganti `IMAGE_TAG` |
| Tidak menerapkan saat event aktif | Pemeriksaan otomatis sebelum penerapan (NFR-RL-010) |

## 8.2 Alur Utama

```yaml
# .github/workflows/deploy.yml
name: Build & Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      image_tag:
        description: "Tag image untuk diterapkan (kosongkan untuk commit terbaru)"
        required: false

concurrency:
  group: production-deploy
  cancel-in-progress: false

env:
  REGISTRY: ghcr.io
  IMAGE_BASE: ghcr.io/${{ github.repository }}

jobs:
  quality:
    name: Gerbang kualitas
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Backend — dependencies
        working-directory: backend
        run: npm ci

      - name: Backend — batas modul
        working-directory: backend
        run: npm run guard

      - name: Backend — tes
        working-directory: backend
        run: npm test

      - name: Frontend — dependencies
        working-directory: frontend
        run: npm ci

      - name: Frontend — batas struktur
        working-directory: frontend
        run: npm run guard

      - name: Frontend — build
        working-directory: frontend
        run: npm run build

  security:
    name: Pemindaian keamanan
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Audit dependensi
        run: |
          cd backend && npm audit --audit-level=high
          cd ../frontend && npm audit --audit-level=high

      - name: Pindai rahasia yang bocor
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  build:
    name: Bangun image
    needs: [quality, security]
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      tag: ${{ steps.meta.outputs.tag }}
    steps:
      - uses: actions/checkout@v4

      - id: meta
        run: echo "tag=${GITHUB_SHA::12}" >> "$GITHUB_OUTPUT"

      - uses: docker/setup-buildx-action@v3

      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Backend image
        uses: docker/build-push-action@v6
        with:
          context: ./backend
          push: true
          tags: |
            ${{ env.IMAGE_BASE }}/backend:${{ steps.meta.outputs.tag }}
            ${{ env.IMAGE_BASE }}/backend:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Frontend image
        uses: docker/build-push-action@v6
        with:
          context: ./frontend
          push: true
          tags: |
            ${{ env.IMAGE_BASE }}/frontend:${{ steps.meta.outputs.tag }}
            ${{ env.IMAGE_BASE }}/frontend:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Pindai kerentanan image
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${{ env.IMAGE_BASE }}/backend:${{ steps.meta.outputs.tag }}
          severity: HIGH,CRITICAL
          exit-code: "1"
          ignore-unfixed: true

  deploy:
    name: Terapkan ke produksi
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://invitium.id
    steps:
      - name: Periksa jendela event aktif
        # NFR-RL-010: dilarang menerapkan saat ada event pelanggan berlangsung.
        # Endpoint ini hanya dapat diakses dengan token operasional.
        run: |
          ACTIVE=$(curl -sf -H "Authorization: Bearer ${{ secrets.OPS_TOKEN }}" \
                   https://api.invitium.id/health/active-events | jq -r '.count')
          echo "Event aktif: $ACTIVE"
          if [ "$ACTIVE" -gt 0 ]; then
            echo "::error::Ada $ACTIVE event sedang berlangsung. Penerapan dibatalkan."
            exit 1
          fi

      - name: Terapkan lewat SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SSH_HOST }}
          username: deploy
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script_stop: true
          script: |
            cd /opt/invitium
            ./scripts/deploy.sh ${{ needs.build.outputs.tag }}

      - name: Verifikasi kesehatan pasca-penerapan
        run: |
          for i in $(seq 1 20); do
            if curl -sf https://api.invitium.id/health/ready | jq -e '.status == "healthy"'; then
              echo "Sehat setelah $i percobaan."
              exit 0
            fi
            sleep 6
          done
          echo "::error::Layanan tidak sehat setelah 2 menit."
          exit 1

      - name: Beri tahu tim
        if: always()
        run: |
          STATUS="${{ job.status }}"
          curl -sf -X POST "${{ secrets.ALERT_WEBHOOK }}" \
            -H 'content-type: application/json' \
            -d "{\"text\":\"Penerapan Invitium ${{ needs.build.outputs.tag }}: $STATUS\"}"
```

## 8.3 Skrip Penerapan

```bash
#!/usr/bin/env bash
# /opt/invitium/scripts/deploy.sh
set -Eeuo pipefail

TAG="${1:?Tag image wajib diisi}"
cd /opt/invitium

echo "==> Backup pra-penerapan"
./scripts/backup-database.sh pre-deploy

PREVIOUS_TAG=$(grep '^IMAGE_TAG=' .env | cut -d= -f2 || echo "")
echo "==> Tag sebelumnya: ${PREVIOUS_TAG:-tidak ada}"

echo "==> Menulis tag baru"
sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${TAG}|" .env

echo "==> Menarik image"
docker compose -f compose.prod.yml pull api worker web

echo "==> Menjalankan migrasi"
docker compose -f compose.prod.yml run --rm migrate

echo "==> Penerapan bergulir pada api"
# scale-up lebih dahulu, tunggu sehat, baru turunkan yang lama —
# ini yang membuat penerapan tidak menjatuhkan permintaan berjalan (O3).
docker compose -f compose.prod.yml up -d --no-deps --scale api=4 api
sleep 25
docker compose -f compose.prod.yml up -d --no-deps --scale api=2 api

echo "==> Memperbarui worker dan web"
docker compose -f compose.prod.yml up -d --no-deps worker web

echo "==> Memuat ulang nginx"
docker compose -f compose.prod.yml exec -T nginx nginx -s reload

echo "==> Memeriksa kesehatan"
for i in $(seq 1 15); do
  if curl -sf http://localhost/health/ready >/dev/null; then
    echo "==> Sehat. Membersihkan image lama."
    docker image prune -af --filter "until=168h"
    exit 0
  fi
  sleep 4
done

echo "==> GAGAL. Mengembalikan ke ${PREVIOUS_TAG}"
if [ -n "$PREVIOUS_TAG" ]; then
  sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${PREVIOUS_TAG}|" .env
  docker compose -f compose.prod.yml up -d --no-deps api worker web
fi
exit 1
```

> ⚠️ **Pengembalian otomatis hanya mengembalikan kode, bukan skema database.**
> Migrasi bersifat maju saja (MG-1). Karena itu MG-2 mewajibkan perubahan yang
> merusak dipecah menjadi beberapa penerapan — tambah kolom, tulis ganda, salin
> data, pindah baca, baru hapus kolom lama. Migrasi yang menghapus kolom dalam satu
> langkah akan membuat pengembalian mustahil, dan itu ditemukan pada saat paling
> buruk.

---

# 9. Backup & Pemulihan

## 9.1 Strategi

| Lapisan | Frekuensi | Retensi | Tujuan |
|---|---|---|---|
| Dump logis | Tiap 6 jam | 7 hari lokal · 30 hari offsite | Pemulihan cepat, dapat dipilih per tabel |
| Dump harian | Harian 02:00 WIB | 90 hari offsite | Pemulihan titik waktu kasar |
| Snapshot volume media | Harian | 30 hari offsite | Foto galeri pelanggan |
| Pra-penerapan | Setiap penerapan | 7 hari | Jaring pengaman migrasi |

> ⚠️ **Batas jujur dari pendekatan ini.** Dump tiap 6 jam berarti RPO nyata adalah
> **6 jam**, bukan 5 menit seperti yang ditetapkan NFR-RL-006. Memenuhi RPO 5 menit
> menuntut pengarsipan WAL berkelanjutan ke object storage — konfigurasinya lebih
> rumit dan sebaiknya ditambahkan sebelum menerima transaksi keuangan bervolume
> besar. Sampai saat itu, catat kesenjangan ini secara eksplisit alih-alih
> membiarkan dokumen menyiratkan jaminan yang tidak ada.

## 9.2 Skrip Backup

```bash
#!/usr/bin/env bash
# /opt/invitium/scripts/backup-database.sh
set -Eeuo pipefail

LABEL="${1:-scheduled}"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
FILE="invitium-${LABEL}-${STAMP}.dump"
LOCAL="/opt/invitium/backups/${FILE}"

source /opt/invitium/.env

echo "==> Membuat dump: ${FILE}"
docker compose -f /opt/invitium/compose.prod.yml exec -T postgres \
  pg_dump -U "${POSTGRES_MIGRATOR_USER}" -d "${POSTGRES_DB}" \
  --format=custom --compress=9 --no-owner --no-acl \
  > "${LOCAL}"

SIZE=$(stat -c%s "${LOCAL}")
if [ "${SIZE}" -lt 10000 ]; then
  echo "GAGAL: ukuran dump hanya ${SIZE} byte — mencurigakan." >&2
  rm -f "${LOCAL}"
  exit 1
fi

echo "==> Memverifikasi dump dapat dibaca"
docker compose -f /opt/invitium/compose.prod.yml exec -T postgres \
  pg_restore --list /backups/"${FILE}" > /dev/null

echo "==> Mengenkripsi"
age -r "${BACKUP_AGE_PUBLIC_KEY}" -o "${LOCAL}.age" "${LOCAL}"
rm -f "${LOCAL}"

echo "==> Mengunggah ke object storage"
rclone copy "${LOCAL}.age" "r2:invitium-backups/database/" \
  --s3-no-check-bucket --transfers=2

echo "==> Membersihkan salinan lokal > 7 hari"
find /opt/invitium/backups -name '*.age' -mtime +7 -delete

echo "==> Mencatat metrik untuk Prometheus"
cat > /var/lib/node_exporter/textfile/backup.prom <<EOF
invitium_backup_last_success_timestamp $(date +%s)
invitium_backup_size_bytes ${SIZE}
EOF

echo "==> Selesai: ${FILE}.age"
```

**Empat keputusan yang membedakan skrip ini dari backup yang hanya terlihat jalan:**

1. **Ukuran diverifikasi.** Dump yang gagal sering menghasilkan berkas kecil yang
   tampak berhasil. Tanpa pemeriksaan ini, kegagalan baru ketahuan saat pemulihan.
2. **Isi diverifikasi.** `pg_restore --list` membuktikan berkas benar-benar dapat
   dibaca, bukan sekadar ada.
3. **Dienkripsi sebelum diunggah.** Backup memuat data pribadi seluruh tamu. Bila
   kredensial object storage bocor, enkripsi adalah satu-satunya yang tersisa.
4. **Menulis metrik.** Backup yang diam-diam berhenti berjalan berbulan-bulan adalah
   skenario kegagalan paling umum sekaligus paling mahal. Metrik ini yang membuat
   Alertmanager berteriak saat backup terakhir terlalu tua.

## 9.3 Penjadwalan

```
# crontab -e sebagai deploy
0 */6 * * *  /opt/invitium/scripts/backup-database.sh scheduled >> /opt/invitium/logs/backup.log 2>&1
0 3 * * 0    /opt/invitium/scripts/verify-backup.sh          >> /opt/invitium/logs/verify.log 2>&1
30 2 * * *   /opt/invitium/scripts/backup-media.sh           >> /opt/invitium/logs/backup.log 2>&1
```

## 9.4 Verifikasi Pemulihan — Mingguan, Otomatis

```bash
#!/usr/bin/env bash
# /opt/invitium/scripts/verify-backup.sh
set -Eeuo pipefail

# NFR-RL-007 mewajibkan pengujian pemulihan berkala. Skrip ini menjalankannya
# otomatis tiap minggu, karena pengujian yang bergantung pada seseorang ingat
# melakukannya tidak akan pernah benar-benar rutin.

LATEST=$(rclone lsf r2:invitium-backups/database/ --include '*.age' | sort | tail -1)
echo "==> Menguji pemulihan dari: ${LATEST}"

rclone copy "r2:invitium-backups/database/${LATEST}" /tmp/
age -d -i /opt/invitium/.secrets/backup-key.txt \
    -o /tmp/verify.dump "/tmp/${LATEST}"

docker run -d --name verify-pg -e POSTGRES_PASSWORD=verify \
  -v /tmp:/restore postgres:16-alpine
sleep 15

docker exec verify-pg createdb -U postgres verify_db
docker exec verify-pg pg_restore -U postgres -d verify_db /restore/verify.dump

# Pemeriksaan kewarasan: tabel inti harus ada dan berisi
USERS=$(docker exec verify-pg psql -U postgres -d verify_db -tAc \
        'SELECT count(*) FROM tenancy.user_account')
echo "==> Baris user_account pada backup: ${USERS}"

docker rm -f verify-pg
rm -f /tmp/verify.dump "/tmp/${LATEST}"

if [ "${USERS}" -lt 1 ]; then
  echo "GAGAL: backup dapat dipulihkan tetapi kosong." >&2
  exit 1
fi

cat > /var/lib/node_exporter/textfile/backup_verify.prom <<EOF
invitium_backup_verify_last_success_timestamp $(date +%s)
invitium_backup_verify_row_count ${USERS}
EOF
echo "==> Verifikasi pemulihan berhasil."
```

## 9.5 Prosedur Pemulihan Darurat

```bash
# 1. Hentikan lalu lintas — biarkan Nginx menyajikan halaman pemeliharaan
docker compose -f compose.prod.yml stop api worker

# 2. Ambil dan dekripsi backup
rclone copy r2:invitium-backups/database/<berkas>.age /tmp/
age -d -i /opt/invitium/.secrets/backup-key.txt -o /tmp/restore.dump /tmp/<berkas>.age

# 3. Ganti nama database lama, jangan hapus.
#    Bila pemulihan gagal, data lama masih ada.
docker compose -f compose.prod.yml exec -T postgres psql -U "${POSTGRES_MIGRATOR_USER}" -d postgres <<'SQL'
ALTER DATABASE invitium RENAME TO invitium_rusak_20260720;
CREATE DATABASE invitium OWNER invitium_migrator;
SQL

# 4. Pulihkan
docker compose -f compose.prod.yml exec -T postgres \
  pg_restore -U "${POSTGRES_MIGRATOR_USER}" -d invitium --no-owner --no-acl /backups/restore.dump

# 5. Jalankan migrasi yang mungkin lebih baru dari backup
docker compose -f compose.prod.yml run --rm migrate

# 6. Nyalakan kembali
docker compose -f compose.prod.yml up -d api worker
curl -sf https://api.invitium.id/health/ready
```

Langkah 3 layak diperhatikan: mengganti nama jauh lebih aman daripada `DROP
DATABASE`. Pemulihan yang gagal setengah jalan pada database yang sudah dihapus
adalah situasi tanpa jalan kembali.

---

# 10. Monitoring

## 10.1 Compose Observabilitas

```yaml
# /opt/invitium/compose.observability.yml
name: invitium-observability

services:
  prometheus:
    image: prom/prometheus:latest
    restart: unless-stopped
    command:
      - --config.file=/etc/prometheus/prometheus.yml
      - --storage.tsdb.path=/prometheus
      - --storage.tsdb.retention.time=15d
      - --web.enable-lifecycle
    volumes:
      - ./observability/prometheus:/etc/prometheus:ro
      - promdata:/prometheus
    ports: ["127.0.0.1:9090:9090"]
    deploy:
      resources:
        limits: { memory: 512M, cpus: "0.5" }

  alertmanager:
    image: prom/alertmanager:latest
    restart: unless-stopped
    volumes:
      - ./observability/alertmanager:/etc/alertmanager:ro
    ports: ["127.0.0.1:9093:9093"]

  loki:
    image: grafana/loki:latest
    restart: unless-stopped
    command: -config.file=/etc/loki/loki-config.yml
    volumes:
      - ./observability/loki:/etc/loki:ro
      - lokidata:/loki
    ports: ["127.0.0.1:3100:3100"]
    deploy:
      resources:
        limits: { memory: 512M, cpus: "0.5" }

  promtail:
    image: grafana/promtail:latest
    restart: unless-stopped
    command: -config.file=/etc/promtail/promtail-config.yml
    volumes:
      - ./observability/promtail:/etc/promtail:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./logs/nginx:/var/log/nginx:ro

  grafana:
    image: grafana/grafana:latest
    restart: unless-stopped
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_ADMIN_PASSWORD}
      GF_USERS_ALLOW_SIGN_UP: "false"
      GF_SERVER_ROOT_URL: https://ops.invitium.id
      GF_ANALYTICS_REPORTING_ENABLED: "false"
    volumes:
      - ./observability/grafana/provisioning:/etc/grafana/provisioning:ro
      - grafanadata:/var/lib/grafana
    ports: ["127.0.0.1:3001:3000"]
    depends_on: [prometheus, loki]

  node-exporter:
    image: prom/node-exporter:latest
    restart: unless-stopped
    command:
      - --path.rootfs=/host
      - --collector.textfile.directory=/var/lib/node_exporter/textfile
    volumes:
      - /:/host:ro,rslave
      - /var/lib/node_exporter/textfile:/var/lib/node_exporter/textfile:ro
    pid: host

  postgres-exporter:
    image: prometheuscommunity/postgres-exporter:latest
    restart: unless-stopped
    environment:
      DATA_SOURCE_NAME: postgresql://${POSTGRES_MIGRATOR_USER}:${POSTGRES_MIGRATOR_PASSWORD}@postgres:5432/${POSTGRES_DB}?sslmode=disable

  redis-exporter:
    image: oliver006/redis_exporter:latest
    restart: unless-stopped
    environment:
      REDIS_ADDR: redis://redis:6379
      REDIS_PASSWORD: ${REDIS_PASSWORD}

  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    restart: unless-stopped
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro

volumes:
  promdata:
  lokidata:
  grafanadata:

networks:
  default:
    name: invitium
    external: true
```

## 10.2 Aturan Peringatan

```yaml
# /opt/invitium/observability/prometheus/alerts.yml
groups:
  - name: invitium-kritis
    rules:
      - alert: LayananMati
        expr: up{job=~"invitium-api|postgres|redis"} == 0
        for: 1m
        labels: { severity: critical }
        annotations:
          summary: "{{ $labels.job }} tidak merespons"
          runbook: "RB-07"

      - alert: BackupTerlaluTua
        # Backup yang diam-diam berhenti berjalan adalah kegagalan
        # paling umum sekaligus paling mahal.
        expr: time() - invitium_backup_last_success_timestamp > 28800
        for: 10m
        labels: { severity: critical }
        annotations:
          summary: "Backup terakhir lebih dari 8 jam lalu"
          runbook: "RB-04"

      - alert: VerifikasiBackupGagal
        expr: time() - invitium_backup_verify_last_success_timestamp > 864000
        for: 1h
        labels: { severity: warning }
        annotations:
          summary: "Pemulihan backup belum diverifikasi selama 10 hari"

      - alert: DiskHampirPenuh
        expr: (node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) < 0.15
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Sisa disk di bawah 15%"

      - alert: OutboxTertahan
        # ADR-05: event tertahan berarti notifikasi dan proyeksi berhenti.
        expr: invitium_outbox_unpublished_age_seconds > 60
        for: 2m
        labels: { severity: critical }
        annotations:
          summary: "Publikasi outbox tertunda lebih dari 60 detik"
          runbook: "RB-06"

      - alert: SelisihRekonsiliasi
        expr: invitium_reconciliation_variance_amount != 0
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Rekonsiliasi keuangan menemukan selisih"
          runbook: "RB-04"

  - name: invitium-hari-h
    rules:
      - alert: PerangkatCheckinTidakSinkron
        # Selama event aktif, perangkat yang berhenti sinkron adalah
        # risiko kehilangan data kehadiran (AD-1).
        expr: invitium_checkin_device_seconds_since_sync > 1800 and on() invitium_active_events > 0
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "Perangkat check-in tidak sinkron > 30 menit saat event berlangsung"
          runbook: "RB-03"

      - alert: LatensiTinggiSaatEventAktif
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1 and on() invitium_active_events > 0
        for: 3m
        labels: { severity: critical }
        annotations:
          summary: "Latensi p95 di atas 1 detik saat ada event berlangsung"

  - name: invitium-peringatan
    rules:
      - alert: AntreanSuratMatiBertambah
        expr: increase(invitium_dead_letter_total[1h]) > 0
        for: 5m
        labels: { severity: warning }
        annotations:
          summary: "Ada pekerjaan masuk antrean surat mati"
          runbook: "RB-05"

      - alert: TingkatKirimUndanganTurun
        expr: rate(invitium_invitation_delivered_total[30m]) / rate(invitium_invitation_dispatched_total[30m]) < 0.9
        for: 15m
        labels: { severity: warning }
        annotations:
          summary: "Tingkat keberhasilan pengiriman undangan di bawah 90%"
          runbook: "RB-02"

      - alert: SertifikatSSLSegeraKedaluwarsa
        expr: probe_ssl_earliest_cert_expiry - time() < 14 * 86400
        for: 1h
        labels: { severity: warning }
        annotations:
          summary: "Sertifikat SSL kedaluwarsa dalam < 14 hari"
```

**Yang membedakan set peringatan ini dari yang generik:** grup `invitium-hari-h`.
Kedua aturannya memakai `and on() invitium_active_events > 0` — peringatan hanya
menyala bila ada event pelanggan yang sedang berlangsung. Ini menerapkan "mode
kesadaran event" dari dokumen arsitektur: kegagalan sinkronisasi pada Selasa siang
adalah tiket, kegagalan yang sama pada Sabtu malam saat pernikahan berjalan adalah
panggilan darurat. Ambang statis memaksa memilih antara kelelahan peringatan atau
respons terlambat.

## 10.3 Dasbor Grafana

| Dasbor | Isi | Untuk siapa |
|---|---|---|
| **Ringkasan Produksi** | Uptime, RPS, latensi p50/p95/p99, tingkat kesalahan, saturasi sumber daya | Harian |
| **Mode Hari-H** | Event aktif, laju check-in, status sinkronisasi per perangkat, konflik belum selesai | Saat ada event |
| **Kesehatan Bisnis** | Undangan terkirim, tingkat konversi RSVP, transaksi menggantung, selisih rekonsiliasi | Mingguan |
| **Database** | Koneksi, kueri lambat, rasio cache, ukuran tabel, bloat | Saat menyelidiki |
| **Backup** | Umur backup terakhir, ukuran, hasil verifikasi | Mingguan |

---

# 11. Logging

## 11.1 Tiga Aliran, Tiga Perlakuan

Sesuai dokumen arsitektur §16 — menggabungkannya menghasilkan biaya tinggi
sekaligus kegunaan rendah.

| Aliran | Tujuan | Retensi | Alasan |
|---|---|---|---|
| Log aplikasi | Loki | 14 hari | Bervolume tinggi, bernilai rendah per baris |
| Log akses Nginx | Loki | 30 hari | Analisis lalu lintas dan keamanan |
| **Jejak audit** | **PostgreSQL** | **≥ 12 bulan** | **Fitur produk, bukan perkakas diagnostik** |

Jejak audit **tidak** masuk Loki. Pengguna dapat melihatnya (FR-02-019), auditor
bergantung padanya (FR-21-001), dan ia tidak boleh hilang karena kebijakan retensi
log. Menyimpannya di sistem log berarti mempertaruhkan kewajiban kepatuhan pada
infrastruktur yang dirancang untuk data sementara.

## 11.2 Promtail

```yaml
# /opt/invitium/observability/promtail/promtail-config.yml
server:
  http_listen_port: 9080

positions:
  filename: /tmp/positions.yaml

clients:
  - url: http://loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: docker
    docker_sd_configs:
      - host: unix:///var/run/docker.sock
        refresh_interval: 15s
    relabel_configs:
      - source_labels: ['__meta_docker_container_name']
        regex: '/(.*)'
        target_label: container
      - source_labels: ['__meta_docker_container_log_stream']
        target_label: stream
    pipeline_stages:
      - json:
          expressions:
            level: level
            trace_id: traceId
            msg: msg
      - labels:
          level:
      # trace_id TIDAK dijadikan label. Label berkardinalitas tinggi adalah
      # penyebab nomor satu Loki kehabisan memori — setiap nilai unik membuat
      # aliran baru. Ia tetap dapat dicari sebagai isi baris log.
      - timestamp:
          source: time
          format: RFC3339Nano

  - job_name: nginx
    static_configs:
      - targets: [localhost]
        labels:
          job: nginx
          __path__: /var/log/nginx/*.log
    pipeline_stages:
      - json:
          expressions:
            status: status
            request_time: request_time
            request_uri: request_uri
      - labels:
          status:
      - metrics:
          nginx_request_duration:
            type: Histogram
            source: request_time
            config:
              buckets: [0.1, 0.3, 0.5, 1, 2.5, 5]
```

## 11.3 Rotasi Log Nginx

```
# /etc/logrotate.d/invitium-nginx
/opt/invitium/logs/nginx/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    create 0640 root root
    sharedscripts
    postrotate
        docker compose -f /opt/invitium/compose.prod.yml exec -T nginx nginx -s reopen 2>/dev/null || true
    endscript
}
```

## 11.4 Aturan Isi Log

| Aturan | Alasan |
|---|---|
| Data pribadi tidak pernah masuk log | NFR-PR-005; log direplikasi luas dengan retensi yang tidak granular. Aplikasi sudah menyunting nomor telepon, email, dan kode OTP di `platform/logger` |
| Nilai uang dicatat, identitas pembayar tidak | Diagnostik keuangan butuh nominal, bukan identitas |
| Setiap baris membawa `trace_id` | Satu tindakan pengguna memicu efek asinkron; tanpa korelasi hubungannya hilang |
| `ERROR` hanya untuk yang butuh tindakan manusia | `ERROR` yang tidak perlu ditindaklanjuti melatih tim mengabaikan `ERROR` |

---

# 12. Security

## 12.1 Pengelolaan Rahasia

| Rahasia | Lokasi | Rotasi |
|---|---|---|
| Kata sandi database | `/opt/invitium/.env` (chmod 600) | 6 bulan |
| `JWT_ACCESS_SECRET` | `.env` | 3 bulan · rotasi memaksa masuk ulang |
| Kunci HMAC hash kontak | `/opt/invitium/.secrets/` | **Jangan pernah dirotasi tanpa rencana** |
| Kunci privat backup (age) | `.secrets/` + salinan luring | Tidak |
| Kunci SSH penerapan | GitHub Secrets | 6 bulan |
| Kredensial object storage | `.env` | 6 bulan |

> ⚠️ **Kunci HMAC untuk hash kontak tamu adalah rahasia paling berbahaya untuk
> hilang** (RD-04 dalam dokumen database). Tanpanya, deduplikasi tamu berdasarkan
> nomor telepon rusak secara permanen dan tidak dapat dipulihkan — seluruh hash yang
> ada menjadi tidak dapat dicocokkan. Rotasi menuntut penghitungan ulang seluruh
> hash di database. Simpan salinannya di luar server, luring.

```bash
chmod 600 /opt/invitium/.env
chmod 700 /opt/invitium/.secrets
chown -R deploy:deploy /opt/invitium
```

## 12.2 Pengerasan PostgreSQL

```sql
-- Cabut hak berlebihan yang diberikan bawaan
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON DATABASE invitium FROM PUBLIC;

-- Peran aplikasi tidak boleh melewati RLS.
-- Tanpa ini, seluruh isolasi penyewa runtuh (NFR-SE-009).
ALTER ROLE invitium_app NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE;
ALTER ROLE invitium_app SET statement_timeout = '30s';
ALTER ROLE invitium_app SET idle_in_transaction_session_timeout = '60s';
```

`idle_in_transaction_session_timeout` layak diperhatikan: transaksi yang dibuka lalu
ditinggalkan menahan kunci dan mencegah autovacuum membersihkan baris mati. Pada
sistem dengan `SELECT ... FOR UPDATE` pada kuota tiket (BR-104), satu transaksi
menggantung dapat memblokir seluruh penjualan untuk jenis tiket itu.

## 12.3 Pengerasan Kontainer

| Praktik | Status | Catatan |
|---|---|---|
| Berjalan sebagai non-root | ✅ | Sudah di Dockerfile backend |
| Sistem berkas hanya-baca | 🔵 Disarankan | Tambahkan `read_only: true` + `tmpfs` untuk `/tmp` |
| `no-new-privileges` | 🔵 Disarankan | `security_opt: [no-new-privileges:true]` |
| Buang seluruh capability | 🔵 Disarankan | `cap_drop: [ALL]` |
| Pemindaian image | ✅ | Trivy di CI, gagal pada HIGH/CRITICAL |
| Pin versi image | ⚠️ | Ganti `:latest` dengan digest sebelum produksi |

> `:latest` pada layanan observabilitas nyaman untuk memulai dan berbahaya untuk
> dipertahankan — pembaruan otomatis yang merusak akan terjadi pada waktu yang tidak
> Anda pilih. Pin ke digest sebelum menerima pelanggan berbayar.

## 12.4 Perlindungan Berlapis

| Lapis | Mekanisme | Yang dicegat |
|---|---|---|
| 1 | Cloudflare WAF + DDoS | Serangan volumetrik, bot |
| 2 | UFW | Port yang tidak seharusnya terbuka |
| 3 | Nginx `limit_req` | Penyalahgunaan endpoint |
| 4 | Aplikasi (Redis) | Pembatasan per pengguna |
| 5 | Aturan bisnis | Penguncian akun (BR-007) |
| 6 | RLS PostgreSQL | Kebocoran antar penyewa |

Lapis 6 adalah yang paling penting dan paling sering diabaikan. Lima lapis di
atasnya melindungi dari penyerang; lapis 6 melindungi dari kesalahan kode sendiri —
sumber kebocoran data yang jauh lebih umum.

---

# 13. Runbook Insiden

| Kode | Skenario | Langkah pertama |
|---|---|---|
| **RB-01** | Penyedia pembayaran tidak tersedia | Periksa status penyedia · aktifkan pesan degradasi di UI · pantau transaksi menggantung |
| **RB-02** | Pengiriman undangan gagal massal | Periksa kuota penyedia · periksa antrean · aktifkan kanal cadangan (BR-139) |
| **RB-03** | Perangkat check-in tidak sinkron saat event | Hubungi penyelenggara · pastikan mode luring berjalan · siapkan daftar cetak (BR-058) |
| **RB-04** | Selisih rekonsiliasi keuangan | **Jangan koreksi otomatis** · bandingkan buku transaksi dengan laporan penyedia · buat catatan penyeimbang (DDR-06) |
| **RB-05** | Antrean surat mati bertambah | Periksa pola kegagalan · pekerjaan sejenis biasanya menandakan masalah sistemik |
| **RB-06** | Publikasi outbox tertahan | Periksa proses worker · periksa koneksi database · outbox aman, event tidak hilang |
| **RB-07** | Basis data tidak merespons | Periksa koneksi & disk · periksa kueri panjang · restart hanya sebagai pilihan terakhir |
| **RB-08** | Dicurigai kebocoran antar penyewa | **Insiden tingkat tertinggi** · putuskan lalu lintas · periksa jejak audit · periksa `SET LOCAL` di kode |

## RB-08 — Prosedur Terperinci

Ini insiden paling serius yang mungkin terjadi. Dokumen database menandai
penyebabnya sebagai risiko nomor satu: penggunaan `SET` alih-alih `SET LOCAL`.

```bash
# 1. Hentikan lalu lintas segera
docker compose -f compose.prod.yml stop api

# 2. Bekukan bukti
docker compose -f compose.prod.yml exec -T postgres \
  pg_dump -U "${POSTGRES_MIGRATOR_USER}" -d "${POSTGRES_DB}" \
  -t platform.audit_log --format=custom > /opt/invitium/backups/insiden-audit.dump

# 3. Cari pola akses lintas penyewa dalam jejak audit
docker compose -f compose.prod.yml exec -T postgres psql -U "${POSTGRES_MIGRATOR_USER}" -d "${POSTGRES_DB}" <<'SQL'
SELECT actor_user_id, count(DISTINCT workspace_id) AS jumlah_workspace,
       array_agg(DISTINCT workspace_id) AS daftar
  FROM platform.audit_log
 WHERE occurred_at > now() - interval '48 hours'
 GROUP BY actor_user_id
HAVING count(DISTINCT workspace_id) > 1
 ORDER BY jumlah_workspace DESC;
SQL

# 4. Periksa penyebab paling mungkin di kode
grep -rn "SET invitium" backend/src/ | grep -v "SET LOCAL\|set_config"
```

Setelah dikendalikan: penilaian dampak, pemberitahuan kepada penyewa terdampak
sesuai ketentuan pelindungan data (NFR-SE-008), dan penambahan tes regresi.

---

# 14. Checklist Sebelum Produksi

## 14.1 Wajib

- [ ] `PermitRootLogin no` dan autentikasi kata sandi dinonaktifkan
- [ ] UFW aktif; `ss -tulpn` hanya menampilkan 22, 80, 443 terbuka publik
- [ ] Seluruh port internal terikat `127.0.0.1` di compose
- [ ] Cloudflare SSL **Full (strict)**, bukan Flexible
- [ ] Nginx menolak permintaan di luar rentang IP Cloudflare
- [ ] Sertifikat SSL terbit dan pembaruan otomatis teruji
- [ ] `.env` chmod 600, tidak ada rahasia di Git (dipindai gitleaks)
- [ ] `JWT_ACCESS_SECRET` diganti dari nilai contoh, ≥ 32 karakter acak
- [ ] Kunci HMAC hash kontak dicadangkan **luring**
- [ ] `invitium_app` berstatus `NOBYPASSRLS`
- [ ] Backup berjalan dan terunggah ke object storage
- [ ] **Pemulihan backup sudah diuji minimal satu kali secara manual**
- [ ] Kunci privat backup disimpan terpisah dari server
- [ ] Peringatan menyala ke kanal yang benar-benar dibaca manusia
- [ ] Runbook RB-01 s.d. RB-08 dapat diakses tanpa membuka server
- [ ] Pemeriksaan jendela event aktif berfungsi di CI

## 14.2 Sangat Disarankan

- [ ] Uji beban 3× beban normal sebelum musim puncak
- [ ] Digest image dipin, tidak memakai `:latest`
- [ ] `read_only: true` dan `cap_drop: [ALL]` pada kontainer aplikasi
- [ ] Pengarsipan WAL berkelanjutan untuk memenuhi RPO 5 menit
- [ ] Replika baca di mesin kedua sebelum musim puncak
- [ ] Grafana dibatasi IP lewat aturan Cloudflare
- [ ] Halaman status publik untuk pengumuman gangguan

## 14.3 Kesenjangan yang Diakui Terbuka

| Butir | Target dokumen | Keadaan sekarang | Kapan harus ditutup |
|---|---|---|---|
| RPO | ≤ 5 menit (NFR-RL-006) | 6 jam | Sebelum volume transaksi keuangan naik |
| RTO | ≤ 1 jam (NFR-RL-005) | 1–3 jam, bergantung ukuran data | Uji pemulihan berwaktu untuk mengukurnya |
| Ketersediaan hari-H | 99,95% (NFR-RL-002) | Tidak dapat dijamin di satu server | Sebelum musim puncak berbayar |
| Residensi data | Wilayah tertentu (AD-6) | Belum relevan | Sebelum penjualan B2G |

Menuliskan kesenjangan ini bukan kelemahan dokumen melainkan syaratnya. Panduan
penerapan yang menyiratkan jaminan yang tidak ada akan membuat seseorang mengambil
keputusan bisnis berdasarkan angka yang salah.

---

## Catatan Penutup dari DevOps Engineer

**Tiga hal yang paling ingin saya tekankan.**

Pertama, **backup yang belum pernah dipulihkan bukan backup.** Itu sebabnya
`verify-backup.sh` dijadwalkan mingguan dan menulis metrik yang memicu peringatan
bila berhenti berjalan. Verifikasi yang bergantung pada seseorang ingat melakukannya
tidak akan pernah rutin — dan kegagalannya baru ketahuan pada hari Anda benar-benar
membutuhkan backup itu.

Kedua, **satu server adalah keputusan ekonomi yang masuk akal hari ini dan menjadi
tidak masuk akal pada musim puncak pertama Anda.** Bulan Juni sampai Agustus, setiap
menit gangguan bertepatan dengan pernikahan yang sedang berlangsung. Saya sarankan
menetapkan pemicu yang jelas sekarang — misalnya "50 event berbayar terjadwal dalam
satu bulan" — sebagai tanda untuk memindahkan database ke mesin terpisah, sebelum
tekanannya datang bersamaan dengan pelanggan yang marah.

Ketiga, **grup peringatan `invitium-hari-h` adalah bagian yang membedakan
pemantauan ini dari templat generik mana pun.** Sistem yang sepenuhnya sehat secara
teknis tetap bisa gagal total bagi pelanggan bila perangkat check-in berhenti
sinkron di tengah acara. Pemantauan yang hanya mengukur CPU dan memori tidak akan
pernah melihatnya.
