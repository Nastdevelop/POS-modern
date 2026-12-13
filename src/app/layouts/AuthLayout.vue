<script setup lang="ts">
import { RouterView } from 'vue-router'
import ThemeToggle from '@/shared/components/ThemeToggle.vue'
</script>

<template>
  <div class="flex min-h-full flex-col items-center p-5">
    <div class="mb-6 flex items-center gap-2">
      <span
        class="grid size-8 place-items-center rounded-lg bg-primary text-[10px] font-extrabold text-white"
      >
        POS
      </span>
      <span class="font-bold">Restaurant POS</span>
    </div>

    <main class="grid w-full max-w-md flex-1 place-items-start justify-center">
      <RouterView />
    </main>

    <footer class="mt-6">
      <ThemeToggle />
    </footer>
  </div>
</template>
