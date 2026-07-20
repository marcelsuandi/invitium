#!/usr/bin/env bash
# Backup terenkripsi ke object storage, dengan verifikasi berlapis.
set -Eeuo pipefail

cd /opt/invitium
# shellcheck disable=SC1091
source .env

LABEL="${1:-scheduled}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="invitium-${LABEL}-${STAMP}.dump"
LOCAL="/opt/invitium/backups/${FILE}"
COMPOSE="docker compose -f docker/compose.prod.yml"

log() { printf '==> %s\n' "$*"; }

log "Membuat dump: ${FILE}"
$COMPOSE exec -T postgres \
  pg_dump -U "${POSTGRES_MIGRATOR_USER}" -d "${POSTGRES_DB}" \
  --format=custom --compress=9 --no-owner --no-acl \
  > "${LOCAL}"

# Dump yang gagal sering menghasilkan berkas kecil yang tampak berhasil.
# Tanpa pemeriksaan ini, kegagalan baru ketahuan saat pemulihan.
SIZE="$(stat -c%s "${LOCAL}")"
if [[ "${SIZE}" -lt 10000 ]]; then
  echo "GAGAL: ukuran dump hanya ${SIZE} byte — mencurigakan." >&2
  rm -f "${LOCAL}"
  exit 1
fi
log "Ukuran: $((SIZE / 1024)) KiB"

log "Memverifikasi dump dapat dibaca"
$COMPOSE exec -T postgres pg_restore --list "/backups/${FILE}" > /dev/null

log "Mengenkripsi"
age -r "${BACKUP_AGE_PUBLIC_KEY}" -o "${LOCAL}.age" "${LOCAL}"
rm -f "${LOCAL}"

log "Mengunggah ke object storage"
rclone copy "${LOCAL}.age" "${RCLONE_REMOTE}/database/" --transfers=2 --retries=3

log "Membersihkan salinan lokal lebih dari 7 hari"
find /opt/invitium/backups -name '*.age' -mtime +7 -delete

# Metrik ini yang membuat Alertmanager berteriak bila backup diam-diam berhenti.
log "Menulis metrik"
cat > /var/lib/node_exporter/textfile/backup.prom <<EOF
# HELP invitium_backup_last_success_timestamp Waktu backup terakhir yang berhasil
# TYPE invitium_backup_last_success_timestamp gauge
invitium_backup_last_success_timestamp $(date +%s)
# HELP invitium_backup_size_bytes Ukuran backup terakhir
# TYPE invitium_backup_size_bytes gauge
invitium_backup_size_bytes ${SIZE}
EOF

log "Selesai: ${FILE}.age"
