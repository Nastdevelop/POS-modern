<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import ReceiptPreview from '@/shared/components/ReceiptPreview.vue'

const route = useRoute()
const pos = usePosStore()

const tableToken = String(route.params['tableToken'] ?? '')
const order = computed(() => pos.findOrder(String(route.params['id'] ?? '')))
const canView = computed(() => order.value?.paymentStatus === 'Paid')

function printReceipt(): void {
  window.print()
}

function downloadReceipt(): void {
  if (!order.value) return
  const lines = [
    'RESTAURANT POS',
    'Jl. Melati No. 12, Jakarta',
    'Telp 021-555-0100',
    '',
    `No. Struk : ${order.value.code}`,
    `Tipe      : ${order.value.type}${order.value.tableNumber ? ` · Meja ${order.value.tableNumber}` : ''}`,
    '',
    ...order.value.items.map(
      (item) =>
        `${item.quantity}x ${item.name} — ${formatMoney(item.price * item.quantity)}`,
    ),
    '',
    `Subtotal  : ${formatMoney(order.value.subtotal)}`,
    `TOTAL     : ${formatMoney(order.value.total)}`,
    `Metode    : ${order.value.paymentMethod}`,
    `Status    : ${order.value.paymentStatus}`,
    '',
    'Terima kasih atas kunjungan Anda',
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `struk-${order.value.code}.txt`
  anchor.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div v-if="order" class="space-y-5">
    <div class="no-print flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold">Struk Digital</h1>
        <p class="text-sm text-muted">Meja {{ order.tableNumber ?? '—' }} · {{ order.type }}</p>
      </div>
      <RouterLink
        :to="{ name: 'customer-menu', params: { tableToken } }"
        class="text-sm font-semibold text-primary hover:no-underline"
      >
        Kembali ke menu
      </RouterLink>
    </div>

    <template v-if="canView">
      <ReceiptPreview :order="order" />

      <div class="no-print grid gap-2 sm:grid-cols-2">
        <AppButton variant="secondary" @click="printReceipt">Cetak struk</AppButton>
        <AppButton variant="secondary" @click="downloadReceipt">Unduh struk</AppButton>
      </div>
      <p class="no-print text-center text-xs text-muted">
        Pembayaran {{ order.paymentMethod }} · {{ order.paymentStatus }}
      </p>
    </template>

    <section v-else class="no-print card space-y-4 p-8 text-center">
      <p class="text-3xl" aria-hidden="true">🔒</p>
      <div class="space-y-1">
        <p class="font-semibold">Struk belum tersedia</p>
        <p class="text-sm text-muted">
          Struk hanya dapat dibuka setelah pembayaran terkonfirmasi.
        </p>
      </div>
      <RouterLink
        :to="{ name: 'customer-payment', params: { tableToken, id: order.id } }"
      >
        <AppButton>Lihat status pembayaran</AppButton>
      </RouterLink>
    </section>
  </div>

  <div v-else class="card space-y-4 p-8 text-center">
    <p class="font-semibold">Struk tidak ditemukan</p>
    <RouterLink :to="{ name: 'customer-menu', params: { tableToken } }">
      <AppButton>Kembali ke menu</AppButton>
    </RouterLink>
  </div>
</template>
