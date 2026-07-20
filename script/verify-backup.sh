#!/usr/bin/env bash
# NFR-RL-007: pengujian pemulihan berkala.
# Dijalankan otomatis mingguan — pengujian yang bergantung pada seseorang
# ingat melakukannya tidak akan pernah benar-benar rutin.
set -Eeuo pipefail

cd /opt/invitium
# shellcheck disable=SC1091
source .env

log() { printf '==> %s\n' "$*"; }
cleanup() {
  docker rm -f invitium-verify-pg >/dev/null 2>&1 || true
  rm -f /tmp/verify.dump /tmp/*.age
}
trap cleanup EXIT

LATEST="$(rclone lsf "${RCLONE_REMOTE}/database/" --include '*.age' | sort | tail -1)"
[[ -n "${LATEST}" ]] || { echo "Tidak ada backup ditemukan." >&2; exit 1; }
log "Menguji pemulihan dari: ${LATEST}"

rclone copy "${RCLONE_REMOTE}/database/${LATEST}" /tmp/
age -d -i /opt/invitium/.secrets/backup-key.txt -o /tmp/verify.dump "/tmp/${LATEST}"

log "Menjalankan PostgreSQL sementara"
docker run -d --name invitium-verify-pg \
  -e POSTGRES_PASSWORD=verify \
  -v /tmp:/restore \
  postgres:16.4-alpine >/dev/null

for _ in $(seq 1 30); do
  docker exec invitium-verify-pg pg_isready -U postgres >/dev/null 2>&1 && break
  sleep 2
done

docker exec invitium-verify-pg createdb -U postgres verify_db
docker exec invitium-verify-pg pg_restore -U postgres -d verify_db /restore/verify.dump

USERS="$(docker exec invitium-verify-pg psql -U postgres -d verify_db -tAc \
         'SELECT count(*) FROM tenancy.user_account')"
log "Baris user_account pada backup: ${USERS}"

if [[ "${USERS}" -lt 1 ]]; then
  echo "GAGAL: backup dapat dipulihkan tetapi kosong." >&2
  exit 1
fi

cat > /var/lib/node_exporter/textfile/backup_verify.prom <<EOF
# HELP invitium_backup_verify_last_success_timestamp Verifikasi pemulihan terakhir
# TYPE invitium_backup_verify_last_success_timestamp gauge
invitium_backup_verify_last_success_timestamp $(date +%s)
# HELP invitium_backup_verify_row_count Jumlah baris pada backup terverifikasi
# TYPE invitium_backup_verify_row_count gauge
invitium_backup_verify_row_count ${USERS}
EOF

log "Verifikasi pemulihan berhasil."
