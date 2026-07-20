.DEFAULT_GOAL := help
SHELL        := /bin/bash
COMPOSE      := docker compose -f docker/compose.prod.yml
COMPOSE_DEV  := docker compose -f docker/compose.dev.yml
COMPOSE_OBS  := docker compose -f docker/compose.observability.yml

help: ## Tampilkan perintah yang tersedia
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	 | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-22s\033[0m %s\n", $$1, $$2}'

# ---------- Pengembangan ----------
dev-up: ## Jalankan Postgres & Redis untuk pengembangan lokal
	$(COMPOSE_DEV) up -d

dev-down: ## Hentikan infrastruktur pengembangan
	$(COMPOSE_DEV) down

dev-migrate: ## Jalankan migrasi ke database pengembangan
	cd backend && DATABASE_URL=postgres://invitium_migrator:migrator_password@localhost:5432/invitium \
	  MIGRATIONS_DIR=../database/migrations npm run migrate

install: ## Pasang dependensi backend & frontend
	cd backend && npm install
	cd frontend && npm install

verify: ## Jalankan seluruh gerbang kualitas
	cd backend && npm run guard && npm test
	cd frontend && npm run guard && npm run check:imports && npm run check:sfc

# ---------- Produksi ----------
up: ## Jalankan seluruh layanan produksi
	$(COMPOSE) up -d
	$(COMPOSE_OBS) up -d

down: ## Hentikan seluruh layanan
	$(COMPOSE_OBS) down
	$(COMPOSE) down

restart: ## Mulai ulang aplikasi saja
	$(COMPOSE) restart api worker

ps: ## Status kontainer
	@$(COMPOSE) ps
	@$(COMPOSE_OBS) ps

logs: ## Ikuti log aplikasi
	$(COMPOSE) logs -f --tail=100 api worker

logs-nginx: ## Ikuti log nginx
	$(COMPOSE) logs -f --tail=100 nginx

health: ## Periksa kesehatan
	@curl -sf http://localhost/health/ready | jq . || echo "TIDAK SEHAT"

migrate: ## Jalankan migrasi produksi
	$(COMPOSE) run --rm migrate

psql: ## Buka psql produksi
	$(COMPOSE) exec postgres psql -U $$(grep POSTGRES_MIGRATOR_USER .env | cut -d= -f2) -d $$(grep POSTGRES_DB .env | cut -d= -f2)

deploy: ## Terapkan tag tertentu — make deploy TAG=abc123
	@test -n "$(TAG)" || (echo "Pemakaian: make deploy TAG=<tag>" && exit 1)
	./script/deploy.sh $(TAG)

# ---------- Operasional ----------
backup: ## Backup manual sekarang
	./script/backup-database.sh manual

verify-backup: ## Uji pemulihan backup terakhir
	./script/verify-backup.sh

maintenance-on: ## Nyalakan halaman pemeliharaan
	./script/maintenance.sh on

maintenance-off: ## Matikan halaman pemeliharaan
	./script/maintenance.sh off

certs: ## Terbitkan sertifikat SSL pertama kali
	@echo "Nonaktifkan proxy Cloudflare (awan abu-abu) lebih dahulu, lalu tekan Enter."
	@read _
	mv nginx/templates/10-invitium.conf.template nginx/templates/10-invitium.conf.template.off 2>/dev/null || true
	mv nginx/templates/00-bootstrap.conf.template.disabled nginx/templates/00-bootstrap.conf.template
	$(COMPOSE) up -d nginx
	sleep 5
	$(COMPOSE) run --rm certbot certonly --webroot -w /var/www/certbot \
	  -d $$(grep '^DOMAIN=' .env | cut -d= -f2) \
	  -d www.$$(grep '^DOMAIN=' .env | cut -d= -f2) \
	  -d api.$$(grep '^DOMAIN=' .env | cut -d= -f2) \
	  -d ops.$$(grep '^DOMAIN=' .env | cut -d= -f2) \
	  --email $$(grep '^ACME_EMAIL=' .env | cut -d= -f2) --agree-tos --no-eff-email
	mv nginx/templates/00-bootstrap.conf.template nginx/templates/00-bootstrap.conf.template.disabled
	mv nginx/templates/10-invitium.conf.template.off nginx/templates/10-invitium.conf.template
	$(COMPOSE) restart nginx
	@echo "Sertifikat terbit. Aktifkan kembali proxy Cloudflare (awan oranye)."

nginx-test: ## Validasi konfigurasi nginx
	$(COMPOSE) exec -T nginx nginx -t

nginx-reload: ## Muat ulang nginx
	$(COMPOSE) exec -T nginx nginx -t && $(COMPOSE) exec -T nginx nginx -s reload

update-cf-ips: ## Perbarui daftar IP Cloudflare
	./script/update-cloudflare-ips.sh

audit-ports: ## Pastikan hanya 22/80/443 terbuka publik
	@echo "Port yang mendengar di alamat publik:"
	@ss -tulpn 2>/dev/null | grep LISTEN | grep -vE '127\.0\.0\.1|\[::1\]' || echo "  (tidak ada)"

.PHONY: help dev-up dev-down dev-migrate install verify up down restart ps logs \
        logs-nginx health migrate psql deploy backup verify-backup \
        maintenance-on maintenance-off certs nginx-test nginx-reload \
        update-cf-ips audit-ports
