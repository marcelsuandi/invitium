<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import CenteredPanel from '@ds/organisms/CenteredPanel.vue';
import FormField from '@ds/molecules/FormField.vue';
import AlertMessage from '@ds/molecules/AlertMessage.vue';
import BaseInput from '@ds/atoms/BaseInput.vue';
import BaseButton from '@ds/atoms/BaseButton.vue';
import { useAsyncAction } from '@shared/composables/useAsyncAction.js';
import { useAuthStore } from '../stores/authStore.js';

/**
 * Satu layar untuk daftar DAN masuk.
 *
 * Pengguna tidak pernah diminta memilih "sudah punya akun atau belum" —
 * pertanyaan yang sering dijawab salah dan selalu bisa disimpulkan sistem.
 * Backend mengembalikan isNewAccount; layar berikutnya yang menyesuaikan diri.
 */
const router = useRouter();
const auth = useAuthStore();

const identifier = ref('');
const { loading, error, run, reset } = useAsyncAction((value) => auth.requestOtp(value));

const fieldError = computed(() =>
  error.value?.field === 'identifier' ? error.value.message : '',
);
const generalError = computed(() =>
  error.value && error.value.field !== 'identifier' ? error.value : null,
);

async function onSubmit() {
  const trimmed = identifier.value.trim();
  if (!trimmed) return;

  const result = await run(trimmed);
  if (result.ok) router.push({ name: 'auth.verify' });
}
</script>

<template>
  <CenteredPanel
    title="Masuk ke Invitium"
    subtitle="Masukkan nomor WhatsApp atau email. Kami kirim kode untuk masuk."
  >
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <AlertMessage
        v-if="generalError"
        :message="generalError.message"
        :action="generalError.action"
        :trace-id="generalError.traceId"
      />

      <FormField
        v-slot="{ id, describedby, invalid }"
        label="Nomor WhatsApp atau email"
        hint="Contoh: 081234567890 atau nama@email.com"
        :error="fieldError"
        required
      >
        <BaseInput
          :id="id"
          v-model="identifier"
          :describedby="describedby"
          :invalid="invalid"
          type="text"
          inputmode="email"
          autocomplete="username"
          placeholder="081234567890"
          @update:model-value="reset"
        />
      </FormField>

      <BaseButton type="submit" size="lg" block :loading="loading">
        Kirim kode
      </BaseButton>
    </form>

    <template #footer>
      <p class="text-caption text-ink-600">
        Dengan melanjutkan, kamu setuju pada Syarat Layanan dan Kebijakan Privasi Invitium.
      </p>
    </template>
  </CenteredPanel>
</template>
