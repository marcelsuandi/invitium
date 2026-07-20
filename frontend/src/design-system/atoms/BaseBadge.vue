<script setup>
import { computed } from 'vue';

const props = defineProps({
  tone: { type: String, default: 'neutral' },
});

const TONE = {
  neutral: 'bg-ink-100 text-ink-700',
  primary: 'bg-primary-50 text-primary-700',
  success: 'bg-success-50 text-success-600',
  warning: 'bg-warning-50 text-warning-700',
  danger: 'bg-danger-50 text-danger-600',
  accent: 'bg-accent-50 text-accent-700',
};

const classes = computed(() => [
  'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-caption font-medium',
  TONE[props.tone] ?? TONE.neutral,
]);
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
