import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '../api/authApi.js';
import { tokenStorage } from '@shared/api/tokenStorage.js';

/**
 * Store auth — sumber kebenaran tunggal untuk identitas pengguna.
 *
 * Yang TIDAK disimpan di sini: token akses. Token tinggal di tokenStorage
 * (memori), bukan di store. Alasannya, store Pinia mudah diinspeksi lewat
 * devtools dan mudah ikut ter-serialize bila kelak dipasang plugin persist —
 * dua jalur yang tidak seharusnya dilewati kredensial.
 *
 * Store menyimpan siapa penggunanya. Cara membuktikannya adalah urusan lain.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const workspace = ref(null);
  const pendingIdentifier = ref(null);

  const isAuthenticated = computed(() => Boolean(user.value));
  const displayName = computed(() => user.value?.displayName ?? '');

  async function requestOtp(identifier) {
    const result = await authApi.requestOtp({ identifier });
    pendingIdentifier.value = { value: identifier, ...result };
    return result;
  }

  async function verifyOtp({ code, displayName: name }) {
    if (!pendingIdentifier.value) {
      throw new Error('Tidak ada permintaan kode yang sedang berjalan.');
    }

    const session = await authApi.verifyOtp({
      identifier: pendingIdentifier.value.value,
      code,
      displayName: name,
    });

    tokenStorage.setAccessToken(session.accessToken);
    tokenStorage.setRefreshToken(session.refreshToken);

    user.value = session.user;
    workspace.value = session.workspace;
    pendingIdentifier.value = null;

    return session;
  }

  async function logout({ allDevices = false } = {}) {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      await authApi.logout({ refreshToken, allDevices });
    } catch {
      // Kegagalan di server tidak boleh menahan pengguna tetap "masuk" di klien.
      // Pengguna menekan Keluar; ia menginginkan satu hasil.
    } finally {
      clearSession();
    }
  }

  function clearSession() {
    tokenStorage.clear();
    user.value = null;
    workspace.value = null;
    pendingIdentifier.value = null;
  }

  return {
    user,
    workspace,
    pendingIdentifier,
    isAuthenticated,
    displayName,
    requestOtp,
    verifyOtp,
    logout,
    clearSession,
  };
});
