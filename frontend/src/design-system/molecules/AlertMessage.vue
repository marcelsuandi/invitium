<script setup>
import { computed } from 'vue';
import BaseIcon from '../atoms/BaseIcon.vue';

/**
 * Anatomi pesan kesalahan Invitium (NFR-US-005).
 *
 * Setiap pesan memuat tiga bagian: apa yang salah, apa yang harus dilakukan, dan
 * jalan keluar bila ada. Backend sudah mengembalikan ketiganya sebagai
 * { message, action, field } — komponen ini menampilkannya apa adanya alih-alih
 * membiarkan setiap layar menyusun kalimatnya sendiri.
 *
 * Pesan yang hanya menyatakan masalah tanpa jalan keluar dianggap cacat.
 */
const props = defineProps({
  tone: { type: String, default: 'danger' },
  message: { type: String, required: true },
  action: { type: String, default: '' },
  traceId: { type: String, default: '' },
});

const TONE = {
  danger: { box: 'bg-danger-50 text-danger-600', icon: 'alert' },
  warning: { box: 'bg-warning-50 text-warning-700', icon: 'alert' },
  success: { box: 'bg-success-50 text-success-600', icon: 'check' },
  info: { box: 'bg-info-50 text-info-600', icon: 'info' },
};

const style = computed(() => TONE[props.tone] ?? TONE.danger);
</script>

<template>
  <div :class="['flex gap-2.5 rounded-md p-3', style.box]" role="alert">
    <BaseIcon :name="style.icon" :size="18" class="mt-0.5 shrink-0" />
    <div class="min-w-0 flex-1">
      <p class="text-body-sm font-medium">{{ message }}</p>
      <p v-if="action" class="mt-0.5 text-body-sm opacity-90">{{ action }}</p>
      <slot />
      <p v-if="traceId" class="mt-1.5 font-mono text-caption opacity-60">
        Kode rujukan: {{ traceId }}
      </p>
    </div>
  </div>
</template>
