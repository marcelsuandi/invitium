<script setup>
/**
 * ORGANISM — kerangka halaman untuk alur satu tugas.
 *
 * Sengaja tanpa navigasi. Alur masuk dan alur tamu adalah tugas tunggal;
 * menambahkan menu hanya memberi pengguna kesempatan tersesat dari satu-satunya
 * hal yang perlu mereka lakukan.
 *
 * Lebar maksimum 448px bahkan di desktop — proporsi ponsel dipertahankan karena
 * ke sanalah seluruh alur ini dirancang.
 */
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
});
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center bg-surface-page px-4 py-10">
    <div class="w-full max-w-md">
      <div class="mb-6 text-center">
        <p class="text-h2 font-medium tracking-tight text-primary-700">Invitium</p>
      </div>

      <div class="rounded-lg border border-ink-200 bg-surface-card p-6">
        <header v-if="title" class="mb-5">
          <h1 class="text-h2 font-medium text-ink-900">{{ title }}</h1>
          <p v-if="subtitle" class="mt-1 text-body text-ink-600">{{ subtitle }}</p>
        </header>

        <slot />
      </div>

      <div class="mt-4 text-center">
        <slot name="footer" />
      </div>
    </div>
  </main>
</template>
