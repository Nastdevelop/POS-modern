<script setup lang="ts">
import { computed } from 'vue'
import { useThemeStore, type ThemeMode } from '@/app/stores/theme'

const theme = useThemeStore()

const labels: Record<ThemeMode, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
}

const label = computed(() => labels[theme.mode])
</script>

<template>
  <button
    type="button"
    class="inline-flex min-h-[34px] items-center rounded-full border border-line bg-surface px-3 text-xs font-semibold text-muted transition-colors hover:bg-surface-muted"
    :aria-label="`Tema ${label}. Klik untuk ganti tema.`"
    :title="`Tema: ${label}`"
    @click="theme.cycle()"
  >
    <span aria-hidden="true">{{ label }}</span>
  </button>
</template>
