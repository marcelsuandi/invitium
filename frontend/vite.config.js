import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      // Alias bukan sekadar kenyamanan. Impor relatif dalam ('../../../shared/...')
      // menyamarkan pelanggaran batas — sulit dilihat saat peninjauan kode.
      // Dengan alias, setiap impor lintas lapisan terbaca eksplisit dan
      // tools/structure-guard dapat memeriksanya.
      '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
      '@ds': fileURLToPath(new URL('./src/design-system', import.meta.url)),
      '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
      '@modules': fileURLToPath(new URL('./src/modules', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Menghindari CORS saat pengembangan; di produksi ini urusan reverse proxy.
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
});
