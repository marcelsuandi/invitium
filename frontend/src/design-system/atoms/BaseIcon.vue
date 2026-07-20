<script setup>
/**
 * Ikon inline sebagai path, bukan pustaka ikon.
 *
 * Alasannya bukan ideologis: sistem ini hanya membutuhkan segelintir ikon di
 * Increment 1, dan menambahkan pustaka ikon berarti menambahkan ratusan kilobyte
 * untuk memakai lima di antaranya. Bila jumlahnya kelak melewati sekitar dua
 * puluh, berpindah ke pustaka menjadi pertukaran yang benar.
 */
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 20 },
});

const PATHS = {
  check: 'M20 6 9 17l-5-5',
  x: 'M18 6 6 18M6 6l12 12',
  arrowLeft: 'M19 12H5m0 0 7 7m-7-7 7-7',
  arrowRight: 'M5 12h14m0 0-7-7m7 7-7 7',
  alert: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
  info: 'M12 16v-4m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  mail: 'M4 4h16v16H4zM4 7l8 6 8-6',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z',
};
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="PATHS[name]" />
  </svg>
</template>
