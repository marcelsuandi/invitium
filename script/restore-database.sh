#!/usr/bin/env bash
# Pemulihan darurat. Meminta konfirmasi eksplisit — ini operasi berbahaya.
set -Eeuo pipefail

cd /opt/invitium
# shellcheck disable=SC1091
source .env

BACKUP_FILE="${1:?Nama berkas backup wajib diisi (mis. invitium-scheduled-2026....dump.age)}"
COMPOSE="docker compose -f docker/compose.prod.yml"
STAMP="$(date -u +%Y%m%d%H%M)"

cat <<WARN

  ============================================================
   PEMULIHAN DATABASE PRODUKSI
   Berkas   : ${BACKUP_FILE}
   Database : ${POSTGRES_DB}

   Database saat ini akan DIGANTI NAMA menjadi
   ${POSTGRES_DB}_rusak_${STAMP}, bukan dihapus.

   Ketik: PULIHKAN
  ============================================================

WARN
read -r CONFIRM
[[ "${CONFIRM}" == "PULIHKAN" ]] || { echo "Dibatalkan."; exit 1; }

echo "==> Menghentikan aplikasi"
$COMPOSE stop api worker

echo "==> Mengambil dan mendekripsi backup"
rclone copy "${RCLONE_REMOTE}/database/${BACKUP_FILE}" /opt/invitium/backups/
age -d -i /opt/invitium/.secrets/backup-key.txt \
    -o "/opt/invitium/backups/restore.dump" \
    "/opt/invitium/backups/${BACKUP_FILE}"

# Mengganti nama jauh lebih aman daripada DROP DATABASE. Pemulihan yang gagal
# setengah jalan pada database yang sudah dihapus adalah situasi tanpa jalan kembali.
echo "==> Mengganti nama database lama"
$COMPOSE exec -T postgres psql -U "${POSTGRES_MIGRATOR_USER}" -d postgres <<SQL
SELECT pg_terminate_backend(pid) FROM pg_stat_activity
 WHERE datname = '${POSTGRES_DB}' AND pid <> pg_backend_pid();
ALTER DATABASE ${POSTGRES_DB} RENAME TO ${POSTGRES_DB}_rusak_${STAMP};
CREATE DATABASE ${POSTGRES_DB} OWNER ${POSTGRES_MIGRATOR_USER};
SQL

echo "==> Memulihkan"
$COMPOSE exec -T postgres \
  pg_restore -U "${POSTGRES_MIGRATOR_USER}" -d "${POSTGRES_DB}" \
  --no-owner --no-acl /backups/restore.dump

echo "==> Menjalankan migrasi yang mungkin lebih baru dari backup"
$COMPOSE run --rm migrate

echo "==> Menyalakan kembali"
$COMPOSE up -d api worker

sleep 10
curl -sf http://localhost/health/ready && echo "==> Pemulihan selesai."
echo "    Database lama tersimpan sebagai ${POSTGRES_DB}_rusak_${STAMP}"
