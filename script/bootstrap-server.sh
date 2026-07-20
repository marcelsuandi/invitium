#!/usr/bin/env bash
# Menyiapkan server Ubuntu dari nol. Jalankan SEKALI sebagai root.
set -Eeuo pipefail

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

[[ $EUID -eq 0 ]] || { echo "Jalankan sebagai root." >&2; exit 1; }

log "Memperbarui paket"
apt-get update -qq
apt-get upgrade -y -qq

log "Memasang paket dasar"
apt-get install -y -qq \
  ca-certificates curl gnupg ufw fail2ban unattended-upgrades \
  jq age rclone logrotate

log "Membuat pengguna deploy"
if ! id deploy &>/dev/null; then
  adduser --disabled-password --gecos "" deploy
  usermod -aG sudo deploy
  mkdir -p /home/deploy/.ssh
  [[ -f /root/.ssh/authorized_keys ]] && cp /root/.ssh/authorized_keys /home/deploy/.ssh/
  chown -R deploy:deploy /home/deploy/.ssh
  chmod 700 /home/deploy/.ssh
  chmod 600 /home/deploy/.ssh/authorized_keys 2>/dev/null || true
fi

log "Mengeraskan SSH"
cat > /etc/ssh/sshd_config.d/99-invitium.conf <<'CONF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AuthenticationMethods publickey
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers deploy
CONF
sshd -t
echo "    SSH tervalidasi. JANGAN tutup sesi ini sebelum login baru diuji."

log "Mengaktifkan firewall"
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

log "Mengonfigurasi fail2ban"
cat > /etc/fail2ban/jail.local <<'CONF'
[sshd]
enabled  = true
maxretry = 3
findtime = 600
bantime  = 3600
CONF
systemctl enable --now fail2ban

log "Menyetel kernel"
cat > /etc/sysctl.d/99-invitium.conf <<'CONF'
vm.overcommit_memory = 1
vm.swappiness = 10
net.core.somaxconn = 4096
net.ipv4.tcp_max_syn_backlog = 4096
fs.file-max = 200000
CONF
sysctl --system -q

log "Memasang Docker"
if ! command -v docker &>/dev/null; then
  curl -fsSL https://get.docker.com | sh
fi
usermod -aG docker deploy

mkdir -p /etc/docker
cat > /etc/docker/daemon.json <<'CONF'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "50m", "max-file": "3" },
  "live-restore": true,
  "default-address-pools": [{ "base": "172.20.0.0/16", "size": 24 }]
}
CONF
systemctl restart docker

log "Menyiapkan direktori"
mkdir -p /opt/invitium/{backups,logs/nginx,certbot/{conf,www},.secrets}
mkdir -p /var/lib/node_exporter/textfile
chown -R deploy:deploy /opt/invitium /var/lib/node_exporter/textfile
chmod 700 /opt/invitium/.secrets

log "Selesai"
cat <<'NEXT'

Langkah berikutnya:
  1. UJI login SSH sebagai deploy dari terminal LAIN sebelum menutup sesi ini.
  2. Salin isi repo deploy ke /opt/invitium/
  3. cp .env.example .env && chmod 600 .env  → isi seluruh nilai GANTI
  4. make certs      (penerbitan sertifikat pertama)
  5. make up
NEXT
