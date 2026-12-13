<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import ThemeToggle from '@/shared/components/ThemeToggle.vue'

const route = useRoute()
const tableToken = computed(() => String(route.params['tableToken'] ?? ''))
</script>

<template>
  <div class="flex min-h-full flex-col">
    <header
      class="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3"
    >
      <div class="min-w-0">
        <p class="truncate text-sm font-bold">Restaurant POS</p>
        <p class="text-xs text-muted">Meja {{ tableToken }}</p>
      </div>
      <ThemeToggle />
    </header>

    <main class="mx-auto w-full max-w-3xl flex-1 p-4">
      <RouterView />
    </main>
  </div>
</template>
