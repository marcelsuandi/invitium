<script setup>
import { computed } from 'vue';

/**
 * Tinggi 44px memenuhi target sentuh minimum (NFR-AC-005).
 *
 * Placeholder memakai ink-600, bukan ink-500. ink-500 hanya mencapai 4,06:1 pada
 * latar putih — di bawah ambang AA 4,5:1 untuk teks normal. Placeholder terlalu
 * terang adalah kesalahan aksesibilitas paling umum di sistem desain mana pun,
 * jadi dikunci di sini alih-alih diserahkan ke setiap pemakaian.
 */
const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  invalid: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  inputmode: { type: String, default: undefined },
  autocomplete: { type: String, default: undefined },
  id: { type: String, default: undefined },
  describedby: { type: String, default: undefined },
});

defineEmits(['update:modelValue']);

const classes = computed(() => [
  'h-11 w-full rounded-md border bg-white px-3 text-body text-ink-900',
  'placeholder:text-ink-600',
  'transition-colors duration-100',
  'disabled:bg-ink-100 disabled:text-ink-600 disabled:cursor-not-allowed',
  props.invalid
    ? 'border-danger-600 focus:border-danger-600'
    : 'border-ink-300 hover:border-ink-400 focus:border-primary-500',
]);
</script>

<template>
  <input
    :id="id"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :inputmode="inputmode"
    :autocomplete="autocomplete"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedby"
    :class="classes"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>
