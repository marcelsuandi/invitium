<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import BaseButton from '../atoms/BaseButton.vue';

/**
 * Tombol yang terkunci selama hitung mundur.
 *
 * Dipakai untuk "Kirim ulang kode". Menampilkan sisa detik, bukan sekadar tombol
 * mati — pengguna yang tidak tahu berapa lama harus menunggu akan menekan
 * berulang kali dan menganggap produknya rusak.
 */
const props = defineProps({
  seconds: { type: Number, default: 60 },
  label: { type: String, required: true },
  waitingLabel: { type: String, default: 'Tunggu' },
  loading: { type: Boolean, default: false },
});

const emit = defineEmits(['trigger']);

const remaining = ref(props.seconds);
let timer = null;

function tick() {
  remaining.value = Math.max(0, remaining.value - 1);
  if (remaining.value === 0) stop();
}

function start() {
  stop();
  remaining.value = props.seconds;
  timer = setInterval(tick, 1000);
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

function onClick() {
  if (remaining.value > 0) return;
  emit('trigger');
  start();
}

onMounted(start);
onUnmounted(stop);
watch(() => props.seconds, start);

defineExpose({ restart: start });
</script>

<template>
  <BaseButton
    variant="tertiary"
    size="sm"
    :loading="loading"
    :disabled="remaining > 0"
    @click="onClick"
  >
    {{ remaining > 0 ? `${waitingLabel} ${remaining} detik` : label }}
  </BaseButton>
</template>
