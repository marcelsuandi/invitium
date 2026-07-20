import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router/index.js';
import { setSessionLostHandler } from '@shared/api/httpClient.js';
import { useAuthStore } from '@modules/auth/stores/authStore.js';
import '@ds/tokens.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

/**
 * Menghubungkan lapisan HTTP ke store tanpa membuat keduanya saling mengimpor.
 *
 * httpClient TIDAK boleh mengimpor authStore: ia lapisan di bawah, dan
 * ketergantungan melingkar antara keduanya adalah salah satu simpul yang paling
 * sulit diurai belakangan. Sebagai gantinya httpClient mengekspos sebuah kait,
 * dan composition root inilah yang menyambungkannya — pola yang sama dengan
 * container di backend.
 */
setSessionLostHandler(() => {
  const auth = useAuthStore(pinia);
  auth.clearSession();
  router.replace({ name: 'auth.signIn', query: { alasan: 'sesi-berakhir' } });
});

app.mount('#app');
