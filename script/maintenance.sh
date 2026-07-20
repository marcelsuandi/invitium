#!/usr/bin/env bash
# Menyalakan/mematikan halaman pemeliharaan tanpa menghentikan layanan.
set -Eeuo pipefail
cd /opt/invitium

FLAG=nginx/html/maintenance.on
case "${1:-}" in
  on)  touch "$FLAG";  echo "Halaman pemeliharaan AKTIF" ;;
  off) rm -f "$FLAG";  echo "Halaman pemeliharaan NONAKTIF" ;;
  *)   echo "Pemakaian: $0 {on|off}" >&2; exit 1 ;;
esac

docker compose -f docker/compose.prod.yml exec -T nginx nginx -s reload
