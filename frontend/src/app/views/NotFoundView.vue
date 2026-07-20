<script setup>
import { useRouter } from 'vue-router';
import CenteredPanel from '@ds/organisms/CenteredPanel.vue';
import BaseButton from '@ds/atoms/BaseButton.vue';

const router = useRouter();
</script>

<template>
  <CenteredPanel
    title="Halaman ini tidak ada"
    subtitle="Mungkin tautannya salah ketik, atau halamannya sudah dipindahkan."
  >
    <BaseButton size="lg" block @click="router.push({ name: 'home' })">
      Kembali ke beranda
    </BaseButton>
  </CenteredPanel>
</template>
