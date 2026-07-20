<script setup>
import { computed } from 'vue';
import BaseSpinner from './BaseSpinner.vue';

/**
 * ATOM — tidak dapat dipecah lebih kecil tanpa kehilangan makna.
 *
 * Aturan yang dijaga komponen ini: tombol TIDAK PERNAH mengecil saat memuat.
 * Mengganti label dengan spinner mengubah lebar tombol dan menggeser tata letak;
 * pengguna yang hendak menekan lagi malah menekan hal lain. Label tetap di
 * tempatnya, opasitasnya dikurangi, spinner diletakkan di atasnya.
 */
const props = defineProps({
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  type: { type: String, default: 'button' },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
});

const VARIANT = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800',
  secondary: 'bg-white text-ink-800 border border-ink-300 hover:bg-ink-50 active:bg-ink-100',
  tertiary: 'bg-transparent text-primary-600 hover:bg-primary-50 active:bg-primary-100',
  danger: 'bg-danger-600 text-white hover:brightness-95 active:brightness-90',
  ghost: 'bg-transparent text-ink-700 hover:bg-ink-100',
};

// Ukuran xl khusus check-in: target sentuh besar untuk kondisi tergesa (P5).
const SIZE = {
  sm: 'h-8 px-3 text-body-sm',
  md: 'h-10 px-4 text-body',
  lg: 'h-12 px-6 text-body-lg',
  xl: 'h-14 px-8 text-body-lg',
};

const isInert = computed(() => props.disabled || props.loading);

const classes = computed(() => [
  'relative inline-flex items-center justify-center gap-2 rounded-md font-medium',
  'transition-colors duration-100',
  'disabled:cursor-not-allowed disabled:opacity-50',
  VARIANT[props.variant] ?? VARIANT.primary,
  SIZE[props.size] ?? SIZE.md,
  props.block ? 'w-full' : '',
]);
</script>

<template>
  <button :type="type" :class="classes" :disabled="isInert" :aria-busy="loading">
    <span :class="['inline-flex items-center gap-2', loading ? 'opacity-0' : '']">
      <slot name="icon" />
      <slot />
    </span>
    <span v-if="loading" class="absolute inset-0 flex items-center justify-center">
      <BaseSpinner :size="size === 'sm' ? 14 : 18" />
    </span>
  </button>
</template>
