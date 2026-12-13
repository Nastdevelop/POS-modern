<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
    type?: 'button' | 'submit' | 'reset'
    block?: boolean
    disabled?: boolean
  }>(),
  {
    variant: 'primary',
    type: 'button',
    block: false,
    disabled: false,
  },
)

const variants = {
  primary: 'bg-primary text-white border-transparent hover:bg-primary-strong',
  secondary: 'bg-surface text-content border-line hover:bg-surface-muted',
  danger: 'bg-danger text-white border-transparent hover:opacity-90',
  ghost: 'bg-transparent text-content border-transparent hover:bg-surface-muted',
} as const
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="[
      'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      variants[variant],
      { 'w-full': block },
    ]"
  >
    <slot />
  </button>
</template>
