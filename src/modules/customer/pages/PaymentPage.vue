<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { formatDateTime, formatMoney } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const route = useRoute()
const pos = usePosStore()

const tableToken = String(route.params['tableToken'] ?? '')
const order = computed(() => pos.findOrder(String(route.params['id'] ?? '')))

const steps = computed(() => {
  if (!order.value) return []
  const status = order.value.status
  return [
    { label: 'Pesanan dibuat', done: true },
    { label: 'Pembayaran terkonfirmasi', done: order.value.paymentStatus === 'Paid' },
    { label: 'Sedang dimasak', done: ['Cooking', 'Ready', 'Completed'].includes(status) },
    { label: 'Siap disajikan', done: ['Ready', 'Completed'].includes(status) },
    { label: 'Selesai', done: status === 'Completed' },
  ]
})

function simulatePayment(): void {
  if (!order.value) return
  pos.markGatewayPaid(order.value.id)
}
</script>

<template>
  <div v-if="order" class="space-y-5">
    <div>
      <h1 class="text-xl font-bold">Status Pembayaran</h1>
      <p class="text-sm text-muted">
        {{ order.code }} · {{ formatDateTime(order.createdAt) }}
      </p>
    </div>

    <section class="card space-y-3 p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-muted">Total tagihan</p>
          <p class="text-2xl font-extrabold">{{ formatMoney(order.total) }}</p>
        </div>
        <div class="flex flex-col items-end gap-1">
          <StatusBadge :status="order.paymentStatus" label="Pembayaran" />
          <StatusBadge :status="order.status" label="Pesanan" />
        </div>
      </div>

      <div class="flex items-center justify-between border-t border-line pt-3 text-sm">
        <span class="text-muted">Metode</span>
        <span class="font-semibold">{{ order.paymentMethod }}</span>
      </div>
      <div class="flex items-center justify-between text-sm">
        <span class="text-muted">Meja</span>
        <span class="font-semibold">{{ order.tableNumber ?? '—' }}</span>
      </div>
    </section>

    <section
      v-if="order.paymentStatus === 'Pending' && order.paymentMethod === 'Cash'"
      class="card space-y-2 p-5"
    >
      <h2 class="text-sm font-bold">Menunggu konfirmasi kasir</h2>
      <p class="text-sm text-muted">
        Tunjukkan halaman ini ke kasir dan bayar tunai. Pesanan masuk dapur setelah kasir
        mengonfirmasi pembayaran.
      </p>
    </section>

    <section
      v-else-if="order.paymentStatus === 'Pending'"
      class="card space-y-3 p-5"
    >
      <h2 class="text-sm font-bold">Menunggu pembayaran gateway</h2>
      <p class="text-sm text-muted">
        Status tidak berubah hanya karena Anda kembali ke halaman ini. Sistem menunggu webhook
        provider yang valid.
      </p>
      <div class="rounded-lg border border-dashed border-line bg-surface-muted p-3">
        <p class="text-xs font-semibold uppercase tracking-wide text-muted">Mode demo</p>
        <p class="mt-1 text-xs text-muted">
          Backend belum terhubung. Simulasikan webhook sukses untuk melihat status Paid dan struk.
        </p>
        <AppButton class="mt-2" variant="secondary" @click="simulatePayment">
          Simulasikan pembayaran berhasil
        </AppButton>
      </div>
    </section>

    <section v-else-if="order.paymentStatus === 'Paid'" class="card space-y-3 p-5">
      <h2 class="text-sm font-bold">Pembayaran berhasil</h2>
      <p class="text-sm text-muted">
        Pesanan sedang diproses. Struk digital tersedia dan dapat dicetak atau diunduh.
      </p>
      <RouterLink :to="{ name: 'customer-receipt', params: { tableToken, id: order.id } }">
        <AppButton block>Lihat struk</AppButton>
      </RouterLink>
    </section>

    <section v-else class="card space-y-2 p-5">
      <h2 class="text-sm font-bold">Pembayaran tidak berhasil</h2>
      <p class="text-sm text-muted">
        Status pembayaran: {{ order.paymentStatus }}. Silakan hubungi kasir untuk bantuan.
      </p>
    </section>

    <section class="card p-5">
      <h2 class="mb-4 text-sm font-bold">Progres pesanan</h2>
      <ol class="space-y-3">
        <li v-for="(step, index) in steps" :key="step.label" class="flex items-start gap-3">
          <span
            :class="[
              'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold',
              step.done
                ? 'border-success bg-success-soft text-success'
                : 'border-line bg-surface text-muted',
            ]"
            aria-hidden="true"
          >
            {{ step.done ? '✓' : index + 1 }}
          </span>
          <span :class="['text-sm', step.done ? 'font-semibold' : 'text-muted']">
            {{ step.label }}
          </span>
        </li>
      </ol>
    </section>

    <RouterLink
      :to="{ name: 'customer-menu', params: { tableToken } }"
      class="block text-center text-sm font-semibold text-primary hover:no-underline"
    >
      Kembali ke menu
    </RouterLink>
  </div>

  <div v-else class="card space-y-4 p-8 text-center">
    <p class="font-semibold">Pesanan tidak ditemukan</p>
    <p class="text-sm text-muted">Periksa kembali tautan pembayaran Anda.</p>
    <RouterLink :to="{ name: 'customer-menu', params: { tableToken } }">
      <AppButton>Kembali ke menu</AppButton>
    </RouterLink>
  </div>
</template>
