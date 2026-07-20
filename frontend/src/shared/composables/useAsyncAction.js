import { ref } from 'vue';

/**
 * Membungkus satu aksi asinkron beserta keadaan memuat dan kesalahannya.
 *
 * Tanpa ini, setiap komponen menulis ulang tiga ref yang sama (loading, error,
 * data) dan blok try/catch/finally yang sama. Pengulangan itu bukan sekadar
 * membosankan — ia tempat keadaan memuat lupa direset saat kesalahan, dan
 * tombol tersangkut berputar selamanya.
 */
export function useAsyncAction(action) {
  const loading = ref(false);
  const error = ref(null);

  async function run(...args) {
    loading.value = true;
    error.value = null;
    try {
      return { ok: true, value: await action(...args) };
    } catch (err) {
      error.value = err;
      return { ok: false, error: err };
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    error.value = null;
  }

  return { loading, error, run, reset };
}
