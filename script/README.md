# Script

Skrip operasional. Seluruhnya dijalankan dari akar repo, bukan dari direktori ini.

| Skrip | Fungsi | Kapan |
|---|---|---|
| `bootstrap-server.sh` | Siapkan server Ubuntu dari nol | Sekali, sebagai root |
| `deploy.sh` | Penerapan bergulir + pengembalian otomatis | Setiap rilis (dipanggil CI) |
| `backup-database.sh` | Backup terenkripsi ke object storage | Tiap 6 jam (cron) |
| `verify-backup.sh` | Uji pemulihan backup terakhir | Mingguan (cron) |
| `restore-database.sh` | Pemulihan darurat | Saat insiden |
| `maintenance.sh` | Nyalakan/matikan halaman pemeliharaan | Sesuai kebutuhan |
| `update-cloudflare-ips.sh` | Perbarui daftar IP Cloudflare | Bulanan (cron) |

`systemd/` berisi crontab dan konfigurasi logrotate untuk dipasang di server.

## Yang layak diperhatikan

**`backup-database.sh` memverifikasi tiga hal, bukan sekadar membuat berkas.**
Ukuran dump diperiksa (dump gagal sering menghasilkan berkas kecil yang tampak
berhasil), isinya diuji dengan `pg_restore --list`, lalu metrik ditulis untuk
Prometheus. Metrik terakhir itulah yang membuat Alertmanager berteriak bila
backup diam-diam berhenti berjalan — skenario kegagalan paling umum sekaligus
paling mahal.

**`verify-backup.sh` dijadwalkan mingguan dengan sengaja.** Backup yang belum
pernah dipulihkan bukan backup. Verifikasi yang bergantung pada seseorang ingat
melakukannya tidak akan pernah benar-benar rutin.

**`restore-database.sh` mengganti nama database lama, bukan menghapusnya.**
Pemulihan yang gagal setengah jalan pada database yang sudah dihapus adalah
situasi tanpa jalan kembali.

**`deploy.sh` memakai `trap rollback ERR`.** Kegagalan di langkah mana pun
mengembalikan `IMAGE_TAG` ke versi sebelumnya. Perlu diingat: ini mengembalikan
kode, bukan skema — migrasi bersifat maju saja.
