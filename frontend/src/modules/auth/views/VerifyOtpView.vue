<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CenteredPanel from '@ds/organisms/CenteredPanel.vue';
import OtpInput from '@ds/molecules/OtpInput.vue';
import FormField from '@ds/molecules/FormField.vue';
import AlertMessage from '@ds/molecules/AlertMessage.vue';
import CountdownAction from '@ds/molecules/CountdownAction.vue';
import BaseInput from '@ds/atoms/BaseInput.vue';
import BaseButton from '@ds/atoms/BaseButton.vue';
import BaseIcon from '@ds/atoms/BaseIcon.vue';
import { useAsyncAction } from '@shared/composables/useAsyncAction.js';
import { useAuthStore } from '../stores/authStore.js';

const router = useRouter();
const auth = useAuthStore();

const code = ref('');
const displayName = ref('');
const otpRef = ref(null);

const pending = computed(() => auth.pendingIdentifier);
const isNewAccount = computed(() => Boolean(pending.value?.isNewAccount));

const verify = useAsyncAction((payload) => auth.verifyOtp(payload));
const resend = useAsyncAction(() => auth.requestOtp(pending.value.value));

// Nama hanya diminta untuk akun baru — dan bahkan itu opsional. Backend sudah
// menyediakan nama tampilan bawaan yang masuk akal, jadi memaksa pengguna
// mengisi di sini hanya menambah gesekan pada langkah terakhir.
const canSubmit = computed(() => code.value.length === 6 && !verify.loading.value);

onMounted(() => {
  if (!pending.value) {
    router.replace({ name: 'auth.signIn' });
    return;
  }
  otpRef.value?.focusFirst();
});

async function onSubmit() {
  if (!canSubmit.value) return;
  const result = await verify.run({ code: code.value, displayName: displayName.value.trim() });
  if (result.ok) router.push({ name: 'home' });
}

function onComplete() {
  // Pengiriman otomatis saat digit keenam terisi — satu ketukan lebih sedikit.
  onSubmit();
}
</script>

<template>
  <CenteredPanel
    :title="isNewAccount ? 'Buat akun Invitium' : 'Masukkan kode'"
    :subtitle="`Kode 6 angka dikirim ke ${pending?.maskedDestination ?? ''}`"
  >
    <form class="flex flex-col gap-5" novalidate @submit.prevent="onSubmit">
      <AlertMessage
        v-if="verify.error.value"
        :message="verify.error.value.message"
        :action="verify.error.value.action"
        :trace-id="verify.error.value.traceId"
      />

      <OtpInput
        ref="otpRef"
        v-model="code"
        :invalid="Boolean(verify.error.value)"
        :disabled="verify.loading.value"
        @complete="onComplete"
        @update:model-value="verify.reset"
      />

      <FormField
        v-if="isNewAccount"
        v-slot="{ id, describedby }"
        label="Nama kamu"
        hint="Dipakai sebagai nama ruang kerja. Bisa diubah nanti."
      >
        <BaseInput
          :id="id"
          v-model="displayName"
          :describedby="describedby"
          autocomplete="name"
          placeholder="Sinta"
        />
      </FormField>

      <BaseButton type="submit" size="lg" block :loading="verify.loading.value" :disabled="!canSubmit">
        {{ isNewAccount ? 'Buat akun' : 'Masuk' }}
      </BaseButton>

      <div class="flex items-center justify-between">
        <BaseButton variant="ghost" size="sm" @click="router.push({ name: 'auth.signIn' })">
          <template #icon><BaseIcon name="arrowLeft" :size="16" /></template>
          Ganti nomor
        </BaseButton>

        <CountdownAction
          label="Kirim ulang kode"
          waiting-label="Kirim ulang dalam"
          :seconds="60"
          :loading="resend.loading.value"
          @trigger="resend.run()"
        />
      </div>
    </form>
  </CenteredPanel>
</template>
