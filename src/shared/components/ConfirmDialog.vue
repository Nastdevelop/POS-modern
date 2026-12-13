<script setup lang="ts">
import AppButton from '@/shared/components/AppButton.vue'
import AppModal from '@/shared/components/AppModal.vue'

withDefaults(
  defineProps<{
    open: boolean
    title?: string
    message: string
    confirmLabel?: string
    danger?: boolean
  }>(),
  { title: 'Konfirmasi', confirmLabel: 'Ya, lanjutkan', danger: false },
)

const emit = defineEmits<{ confirm: []; close: [] }>()
</script>

<template>
  <AppModal :open="open" :title="title" @close="emit('close')">
    <p class="text-sm text-muted">{{ message }}</p>
    <template #footer>
      <AppButton variant="secondary" @click="emit('close')">Batal</AppButton>
      <AppButton :variant="danger ? 'danger' : 'primary'" @click="emit('confirm')">
        {{ confirmLabel }}
      </AppButton>
    </template>
  </AppModal>
</template>
