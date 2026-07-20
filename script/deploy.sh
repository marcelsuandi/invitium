#!/usr/bin/env bash
# Penerapan bergulir tanpa waktu henti, dengan pengembalian otomatis.
set -Eeuo pipefail

cd /opt/invitium
TAG="${1:?Tag image wajib diisi}"
COMPOSE="docker compose -f docker/compose.prod.yml"

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31m!!! %s\033[0m\n' "$*" >&2; }

log "Backup pra-penerapan"
./script/backup-database.sh pre-deploy

PREVIOUS_TAG="$(grep '^IMAGE_TAG=' .env | cut -d= -f2 || true)"
log "Tag sebelumnya: ${PREVIOUS_TAG:-tidak ada}  →  tag baru: ${TAG}"

rollback() {
  fail "Penerapan gagal. Mengembalikan ke ${PREVIOUS_TAG:-tag sebelumnya}"
  if [[ -n "${PREVIOUS_TAG}" ]]; then
    sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${PREVIOUS_TAG}|" .env
    $COMPOSE up -d --no-deps api worker web
  fi
  exit 1
}
trap rollback ERR

sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${TAG}|" .env

log "Menarik image"
$COMPOSE pull api worker web

log "Menjalankan migrasi"
$COMPOSE run --rm migrate

# Scale-up dulu, tunggu sehat, baru turunkan yang lama.
# Inilah yang membuat penerapan tidak menjatuhkan permintaan berjalan.
log "Penerapan bergulir pada api"
$COMPOSE up -d --no-deps --scale api=4 api
sleep 25
$COMPOSE up -d --no-deps --scale api=2 api

log "Memperbarui worker dan web"
$COMPOSE up -d --no-deps worker web

log "Memuat ulang nginx"
$COMPOSE exec -T nginx nginx -t
$COMPOSE exec -T nginx nginx -s reload

log "Memeriksa kesehatan"
for i in $(seq 1 15); do
  if curl -sf http://localhost/health/ready >/dev/null 2>&1; then
    trap - ERR
    log "Sehat setelah ${i} percobaan. Membersihkan image lama."
    docker image prune -af --filter "until=168h" >/dev/null
    log "Penerapan ${TAG} selesai."
    exit 0
  fi
  sleep 4
done

rollback
