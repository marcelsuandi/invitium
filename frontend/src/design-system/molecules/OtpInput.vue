<script setup>
import { ref, nextTick, watch } from 'vue';

/**
 * Enam kotak kode sekali pakai.
 *
 * Tiga perilaku yang menentukan apakah komponen ini terasa cepat atau menyiksa:
 *
 *  1. Tempel otomatis — menempel "482913" mengisi keenam kotak sekaligus. Tanpa
 *     ini pengguna menempel di kotak pertama lalu bingung karena hanya satu
 *     angka masuk.
 *  2. Backspace pada kotak kosong memindahkan fokus mundur. Tanpa ini pengguna
 *     terjebak menekan backspace tanpa hasil apa pun.
 *  3. Pengiriman otomatis saat digit keenam terisi. Menekan tombol setelah
 *     mengetik 6 angka adalah ketukan yang tidak perlu.
 *
 * Ketiganya juga membuat kode dari SMS autofill bekerja apa adanya di iOS dan
 * Android lewat autocomplete="one-time-code".
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  length: { type: Number, default: 6 },
  invalid: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue', 'complete']);

const boxes = ref(Array.from({ length: props.length }, () => ''));
const refs = ref([]);

watch(
  () => props.modelValue,
  (value) => {
    if (value === boxes.value.join('')) return;
    const chars = String(value ?? '').slice(0, props.length).split('');
    boxes.value = Array.from({ length: props.length }, (_, i) => chars[i] ?? '');
  },
);

function publish() {
  const joined = boxes.value.join('');
  emit('update:modelValue', joined);
  if (joined.length === props.length) emit('complete', joined);
}

function onInput(index, event) {
  const digits = event.target.value.replace(/\D/g, '');

  if (digits.length > 1) {
    fill(digits, index);
    return;
  }

  boxes.value[index] = digits;
  publish();
  if (digits && index < props.length - 1) focus(index + 1);
}

function onKeydown(index, event) {
  if (event.key === 'Backspace' && !boxes.value[index] && index > 0) {
    event.preventDefault();
    boxes.value[index - 1] = '';
    publish();
    focus(index - 1);
  }
  if (event.key === 'ArrowLeft' && index > 0) focus(index - 1);
  if (event.key === 'ArrowRight' && index < props.length - 1) focus(index + 1);
}

function onPaste(event) {
  event.preventDefault();
  const digits = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
  if (digits) fill(digits, 0);
}

function fill(digits, startIndex) {
  const chars = digits.slice(0, props.length - startIndex).split('');
  chars.forEach((char, offset) => {
    boxes.value[startIndex + offset] = char;
  });
  publish();
  focus(Math.min(startIndex + chars.length, props.length - 1));
}

async function focus(index) {
  await nextTick();
  refs.value[index]?.focus();
  refs.value[index]?.select();
}

defineExpose({ focusFirst: () => focus(0) });
</script>

<template>
  <div class="flex justify-between gap-2" role="group" aria-label="Kode 6 angka">
    <input
      v-for="(_, index) in length"
      :key="index"
      :ref="(el) => (refs[index] = el)"
      :value="boxes[index]"
      type="text"
      inputmode="numeric"
      maxlength="1"
      :autocomplete="index === 0 ? 'one-time-code' : 'off'"
      :disabled="disabled"
      :aria-label="`Angka ke-${index + 1}`"
      :aria-invalid="invalid || undefined"
      :class="[
        'h-14 w-full min-w-0 rounded-md border text-center text-h3 font-medium text-ink-900',
        'transition-colors duration-100',
        'disabled:bg-ink-100 disabled:cursor-not-allowed',
        invalid
          ? 'border-danger-600'
          : 'border-ink-300 focus:border-primary-500',
      ]"
      @input="onInput(index, $event)"
      @keydown="onKeydown(index, $event)"
      @paste="onPaste"
    />
  </div>
</template>
