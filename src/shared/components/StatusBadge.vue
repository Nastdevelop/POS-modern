<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

const props = defineProps<{
  status: string
  label?: string
}>()

const tones: Record<string, Tone> = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
  expired: 'neutral',
  refunded: 'info',
  cooking: 'info',
  ready: 'success',
  completed: 'neutral',
  cancelled: 'danger',
  income: 'success',
  expense: 'danger',
}

const classes: Record<Tone, string> = {
  neutral: 'bg-surface-muted text-muted',
  info: 'bg-info-soft text-info',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
}

const tone = computed<Tone>(() => tones[props.status.toLowerCase()] ?? 'neutral')
</script>

<template>
  <span
    :class="[
      'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize',
      classes[tone],
    ]"
  >
    {{ label ?? status }}
  </span>
</template>
