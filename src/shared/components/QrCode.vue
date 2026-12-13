<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'

const props = withDefaults(defineProps<{ value: string; size?: number }>(), { size: 168 })

const canvas = ref<HTMLCanvasElement | null>(null)

async function render(): Promise<void> {
  if (!canvas.value) return
  await QRCode.toCanvas(canvas.value, props.value, {
    width: props.size,
    margin: 1,
    color: { dark: '#171923', light: '#ffffff' },
  })
}

onMounted(render)
watch(() => [props.value, props.size], render)
</script>

<template>
  <canvas
    ref="canvas"
    class="rounded-lg bg-white"
    :style="{ width: `${size}px`, height: `${size}px` }"
    :aria-label="`QR code untuk ${value}`"
  />
</template>
