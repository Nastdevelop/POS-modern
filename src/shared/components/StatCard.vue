<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: string
    hint?: string
    icon?: string
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  }>(),
  { tone: 'neutral' },
)

const accents = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-surface-muted text-muted',
} as const

const accent = computed(() => accents[props.tone])
</script>

<template>
  <div class="card flex items-start gap-3 p-4">
    <span
      v-if="icon"
      :class="['grid size-10 shrink-0 place-items-center rounded-lg text-lg', accent]"
      aria-hidden="true"
    >
      {{ icon }}
    </span>
    <div class="min-w-0">
      <p class="text-xs font-semibold uppercase tracking-wide text-muted">{{ label }}</p>
      <p class="truncate text-xl font-bold">{{ value }}</p>
      <p v-if="hint" class="truncate text-xs text-muted">{{ hint }}</p>
    </div>
  </div>
</template>
