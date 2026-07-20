<script setup>
import { useRouter } from 'vue-router';
import BaseButton from '@ds/atoms/BaseButton.vue';
import BaseBadge from '@ds/atoms/BaseBadge.vue';
import { useAuthStore } from '@modules/auth/stores/authStore.js';

/**
 * Beranda sementara.
 *
 * Sengaja minimal — ia ada untuk membuktikan bahwa sesi benar-benar terbentuk
 * dan guard router bekerja. Beranda workspace yang sesungguhnya, beserta daftar
 * event dan blok "perlu perhatian", menyusul bersama modul event.
 */
const auth = useAuthStore();
const router = useRouter();

async function onLogout() {
  await auth.logout();
  router.replace({ name: 'auth.signIn' });
}
</script>

<template>
  <main class="mx-auto min-h-dvh w-full max-w-3xl px-4 py-10">
    <header class="mb-8 flex items-start justify-between gap-4">
      <div>
        <h1 class="text-h1 font-medium tracking-tight text-ink-900">
          Halo, {{ auth.displayName }}
        </h1>
        <p class="mt-1 text-body text-ink-600">Belum ada acara di sini.</p>
      </div>
      <BaseButton variant="secondary" size="sm" @click="onLogout">Keluar</BaseButton>
    </header>

    <section class="rounded-lg border border-ink-200 bg-surface-card p-6">
      <div class="mb-4 flex items-center gap-2">
        <p class="text-body-sm font-medium text-ink-700">Ruang kerja</p>
        <BaseBadge tone="primary">{{ auth.workspace?.kind }}</BaseBadge>
      </div>
      <p class="text-h3 font-medium text-ink-900">{{ auth.workspace?.name }}</p>
      <p class="mt-1 font-mono text-caption text-ink-600">{{ auth.workspace?.id }}</p>
    </section>

    <section class="mt-6 rounded-lg border border-dashed border-ink-300 p-8 text-center">
      <p class="text-body text-ink-600">
        Modul event menyusul di increment berikutnya.
      </p>
    </section>
  </main>
</template>
