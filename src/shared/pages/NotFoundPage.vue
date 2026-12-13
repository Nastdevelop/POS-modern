<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppButton from '@/shared/components/AppButton.vue'
</script>

<template>
  <main class="grid min-h-full place-items-center p-6">
    <div class="card flex w-full max-w-md flex-col items-center gap-3 p-8 text-center">
      <p class="text-4xl font-extrabold text-primary">404</p>
      <h1 class="text-xl font-bold">Halaman tidak ditemukan</h1>
      <p class="text-sm text-muted">Periksa URL, atau kembali ke halaman awal.</p>
      <RouterLink :to="{ name: 'root' }">
        <AppButton>Kembali</AppButton>
      </RouterLink>
    </div>
  </main>
</template>
