#!/usr/bin/env bash
# Memperbarui daftar IP Cloudflare. Jalankan bulanan.
set -Eeuo pipefail
cd /opt/invitium

OUT=nginx/snippets/cloudflare-realip.conf
TMP="$(mktemp)"

{
  echo "# Dibuat otomatis $(date -u +%Y-%m-%d) oleh scripts/update-cloudflare-ips.sh"
  curl -fsSL https://www.cloudflare.com/ips-v4 | sed 's/^/set_real_ip_from /; s/$/;/'
  curl -fsSL https://www.cloudflare.com/ips-v6 | sed 's/^/set_real_ip_from /; s/$/;/'
  echo
  echo "real_ip_header CF-Connecting-IP;"
  echo "real_ip_recursive on;"
} > "${TMP}"

# Jangan timpa dengan berkas kosong bila unduhan gagal.
if [[ "$(wc -l < "${TMP}")" -lt 10 ]]; then
  echo "GAGAL: daftar IP terlalu pendek, kemungkinan unduhan gagal." >&2
  rm -f "${TMP}"
  exit 1
fi

mv "${TMP}" "${OUT}"
docker compose -f docker/compose.prod.yml exec -T nginx nginx -t
docker compose -f docker/compose.prod.yml exec -T nginx nginx -s reload
echo "Daftar IP Cloudflare diperbarui."
