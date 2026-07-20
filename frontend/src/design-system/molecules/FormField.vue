<script setup>
import { computed, useId } from 'vue';

/**
 * MOLEKUL — gabungan beberapa atom yang membentuk satu unit fungsional.
 *
 * FormField menyatukan label, kontrol, teks bantu, dan pesan kesalahan menjadi
 * satu komponen agar tiga hal yang mudah terlupa selalu benar: label terkait ke
 * kontrol lewat id, pesan kesalahan terhubung lewat aria-describedby, dan
 * perubahan kesalahan diumumkan pembaca layar lewat role="alert".
 *
 * Mengandalkan setiap formulir mengingat ketiganya adalah cara pasti untuk
 * membuat sebagian di antaranya salah.
 */
const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
});

const uid = useId();
const controlId = computed(() => `field-${uid}`);
const hintId = computed(() => `hint-${uid}`);
const errorId = computed(() => `error-${uid}`);

const describedBy = computed(() => {
  const ids = [];
  if (props.hint) ids.push(hintId.value);
  if (props.error) ids.push(errorId.value);
  return ids.length ? ids.join(' ') : undefined;
});
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="controlId" class="text-body-sm font-medium text-ink-700">
      {{ label }}
      <span v-if="required" class="text-danger-600" aria-hidden="true">*</span>
    </label>

    <slot :id="controlId" :describedby="describedBy" :invalid="Boolean(error)" />

    <p v-if="hint && !error" :id="hintId" class="text-caption text-ink-600">
      {{ hint }}
    </p>

    <p v-if="error" :id="errorId" role="alert" class="text-caption text-danger-600">
      {{ error }}
    </p>
  </div>
</template>
