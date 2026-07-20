# Build
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# Serve — nginx ramping khusus aset statis.
# Nginx utama di depan menangani TLS, cache, dan pembatas laju;
# yang ini hanya menyajikan berkas.
FROM nginx:1.27-alpine AS runtime
RUN rm /etc/nginx/conf.d/default.conf
COPY docker/spa.conf /etc/nginx/conf.d/spa.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
