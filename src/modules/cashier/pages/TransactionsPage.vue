<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatDateTime, formatMoney } from '@/shared/utils/format'
import type { Order, PaymentMethod } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppModal from '@/shared/components/AppModal.vue'
import ReceiptPreview from '@/shared/components/ReceiptPreview.vue'

const pos = usePosStore()
const auth = useAuthStore()

function dateInput(date: Date): string {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

const today = new Date()
const weekStart = new Date(today)
weekStart.setDate(weekStart.getDate() - 6)

const from = ref(dateInput(weekStart))
const to = ref(dateInput(today))
const search = ref('')
const method = ref<PaymentMethod | 'all'>('all')
const receiptOrder = ref<Order | null>(null)

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  const start = new Date(`${from.value}T00:00:00`).getTime()
  const end = new Date(`${to.value}T23:59:59`).getTime()
  return pos.orders
    .filter((order) => order.paymentStatus === 'Paid' || order.paymentStatus === 'Refunded')
    .filter((order) => {
      const created = new Date(order.createdAt).getTime()
      if (Number.isFinite(start) && created < start) return false
      if (Number.isFinite(end) && created > end) return false
      if (method.value !== 'all' && order.paymentMethod !== method.value) return false
      if (!keyword) return true
      return order.code.toLowerCase().includes(keyword)
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

const total = computed(() => filtered.value.reduce((sum, order) => sum + order.total, 0))

function openReceipt(order: Order): void {
  receiptOrder.value = order
}

function printReceipt(): void {
  if (!receiptOrder.value) return
  pos.recordReprint(receiptOrder.value.id, auth.user?.name ?? 'Cashier')
  window.print()
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Riwayat Transaksi"
      description="Transaksi lunas. Cari, filter tanggal, lalu cetak ulang struk bila perlu."
    />

    <section class="card grid gap-2 p-4 sm:grid-cols-2 xl:grid-cols-4">
      <label>
        <span class="label">Dari tanggal</span>
        <input v-model="from" class="input" type="date" />
      </label>
      <label>
        <span class="label">Sampai tanggal</span>
        <input v-model="to" class="input" type="date" />
      </label>
      <label>
        <span class="label">Metode</span>
        <select v-model="method" class="select">
          <option value="all">Semua metode</option>
          <option value="Cash">Cash</option>
          <option value="Payment Gateway">Payment Gateway</option>
        </select>
      </label>
      <label>
        <span class="label">Pencarian</span>
        <input v-model="search" class="input" type="search" placeholder="Kode transaksi…" />
      </label>
    </section>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-muted">{{ filtered.length }} transaksi</p>
      <p class="text-sm">
        Total: <span class="font-bold">{{ formatMoney(total) }}</span>
      </p>
    </div>

    <section class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="th">Kode</th>
              <th class="th">Waktu</th>
              <th class="th">Tipe</th>
              <th class="th">Metode</th>
              <th class="th">Status</th>
              <th class="th">Total</th>
              <th class="th text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in filtered" :key="order.id">
              <td class="td font-semibold">{{ order.code }}</td>
              <td class="td whitespace-nowrap text-muted">{{ formatDateTime(order.createdAt) }}</td>
              <td class="td">
                {{ order.type }}
                <span v-if="order.tableNumber" class="text-muted">· Meja {{ order.tableNumber }}</span>
              </td>
              <td class="td text-muted">{{ order.paymentMethod }}</td>
              <td class="td"><StatusBadge :status="order.paymentStatus" /></td>
              <td class="td font-semibold">{{ formatMoney(order.total) }}</td>
              <td class="td">
                <div class="flex justify-end gap-1">
                  <AppButton variant="secondary" @click="openReceipt(order)">Struk</AppButton>
                  <RouterLink :to="{ name: 'cashier-order-detail', params: { id: order.id } }">
                    <AppButton variant="ghost">Detail</AppButton>
                  </RouterLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="filtered.length === 0" class="p-8 text-center text-sm text-muted">
        Tidak ada transaksi pada periode ini.
      </p>
    </section>

    <AppModal
      :open="Boolean(receiptOrder)"
      title="Struk transaksi"
      description="Cetak ulang tercatat di audit log."
      @close="receiptOrder = null"
    >
      <ReceiptPreview v-if="receiptOrder" :order="receiptOrder" />
      <template #footer>
        <AppButton variant="secondary" @click="receiptOrder = null">Tutup</AppButton>
        <AppButton @click="printReceipt">Cetak ulang</AppButton>
      </template>
    </AppModal>
  </div>
</template>
