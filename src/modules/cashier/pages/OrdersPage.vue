<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatTime, formatMoney } from '@/shared/utils/format'
import type { Order, OrderSource, OrderStatus, OrderType } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'

const pos = usePosStore()
const auth = useAuthStore()

const search = ref('')
const status = ref<OrderStatus | 'all'>('all')
const source = ref<OrderSource | 'all'>('all')
const type = ref<OrderType | 'all'>('all')

const statuses: Array<OrderStatus | 'all'> = ['all', 'Pending', 'Cooking', 'Ready', 'Completed', 'Cancelled']

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return [...pos.orders]
    .filter((order) => {
      if (status.value !== 'all' && order.status !== status.value) return false
      if (source.value !== 'all' && order.source !== source.value) return false
      if (type.value !== 'all' && order.type !== type.value) return false
      if (!keyword) return true
      return (
        order.code.toLowerCase().includes(keyword) ||
        String(order.tableNumber ?? '').includes(keyword)
      )
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

function nextStatus(order: Order): { label: string; value: OrderStatus } | null {
  if (order.status === 'Cooking') return { label: 'Tandai siap', value: 'Ready' }
  if (order.status === 'Ready') return { label: 'Selesaikan', value: 'Completed' }
  return null
}

function advance(order: Order): void {
  const next = nextStatus(order)
  if (!next) return
  pos.setOrderStatus(order.id, next.value, auth.user?.name ?? 'Cashier')
}

function resetFilters(): void {
  search.value = ''
  status.value = 'all'
  source.value = 'all'
  type.value = 'all'
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Daftar Pesanan"
      description="Pesanan QR dan manual. Status pembayaran dan status pesanan dipisah."
    >
      <template #actions>
        <RouterLink :to="{ name: 'cashier-order-new' }">
          <AppButton>+ Input pesanan</AppButton>
        </RouterLink>
      </template>
    </PageHeader>

    <section class="card space-y-3 p-4">
      <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <input v-model="search" class="input" type="search" placeholder="Cari kode / meja…" />

        <select v-model="status" class="select" aria-label="Filter status pesanan">
          <option v-for="option in statuses" :key="option" :value="option">
            {{ option === 'all' ? 'Semua status' : option }}
          </option>
        </select>

        <select v-model="source" class="select" aria-label="Filter sumber">
          <option value="all">Semua sumber</option>
          <option value="QR">QR</option>
          <option value="Manual">Manual</option>
        </select>

        <select v-model="type" class="select" aria-label="Filter tipe order">
          <option value="all">Semua tipe</option>
          <option value="Dine-in">Dine-in</option>
          <option value="Takeaway">Takeaway</option>
        </select>
      </div>
      <div class="flex items-center justify-between gap-2">
        <p class="text-xs text-muted">{{ filtered.length }} pesanan ditemukan</p>
        <button type="button" class="text-xs font-semibold text-primary" @click="resetFilters">
          Reset filter
        </button>
      </div>
    </section>

    <section class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="th">Order</th>
              <th class="th">Waktu</th>
              <th class="th">Sumber</th>
              <th class="th">Tipe</th>
              <th class="th">Total</th>
              <th class="th">Metode</th>
              <th class="th">Pembayaran</th>
              <th class="th">Status</th>
              <th class="th text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in filtered" :key="order.id" class="hover:bg-surface-muted/60">
              <td class="td font-semibold">{{ order.code }}</td>
              <td class="td text-muted">{{ formatTime(order.createdAt) }}</td>
              <td class="td">
                <span
                  :class="[
                    'rounded-full px-2 py-0.5 text-xs font-semibold',
                    order.source === 'QR' ? 'bg-info-soft text-info' : 'bg-surface-muted text-muted',
                  ]"
                >
                  {{ order.source }}
                </span>
              </td>
              <td class="td">
                {{ order.type }}
                <span v-if="order.tableNumber" class="text-muted">· Meja {{ order.tableNumber }}</span>
              </td>
              <td class="td font-semibold">{{ formatMoney(order.total) }}</td>
              <td class="td text-muted">{{ order.paymentMethod }}</td>
              <td class="td"><StatusBadge :status="order.paymentStatus" /></td>
              <td class="td"><StatusBadge :status="order.status" /></td>
              <td class="td">
                <div class="flex justify-end gap-1">
                  <AppButton
                    v-if="nextStatus(order)"
                    variant="secondary"
                    @click="advance(order)"
                  >
                    {{ nextStatus(order)?.label }}
                  </AppButton>
                  <RouterLink :to="{ name: 'cashier-order-detail', params: { id: order.id } }">
                    <AppButton variant="ghost">Detail</AppButton>
                  </RouterLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="filtered.length === 0" class="px-4 py-10 text-center text-sm text-muted">
        Tidak ada pesanan yang cocok dengan filter.
      </p>
    </section>
  </div>
</template>
