<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'
import PageHeader from '@/shared/components/PageHeader.vue'
import StatCard from '@/shared/components/StatCard.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'

const pos = usePosStore()

const today = new Date()

const todayOrders = computed(() => pos.ordersForDay(today))
const paidToday = computed(() => todayOrders.value.filter((order) => order.paymentStatus === 'Paid'))
const revenueToday = computed(() => paidToday.value.reduce((sum, order) => sum + order.total, 0))
const averageToday = computed(() =>
  paidToday.value.length === 0 ? 0 : Math.round(revenueToday.value / paidToday.value.length),
)

const dailySales = computed(() =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(date.getDate() - (6 - index))
    const orders = pos
      .ordersForDay(date)
      .filter((order) => order.paymentStatus === 'Paid')
    return {
      label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
      full: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date),
      total: orders.reduce((sum, order) => sum + order.total, 0),
    }
  }),
)
const maxDaily = computed(() => Math.max(1, ...dailySales.value.map((day) => day.total)))

const weekStart = new Date(today)
weekStart.setHours(0, 0, 0, 0)
weekStart.setDate(weekStart.getDate() - 6)
const weekPaid = computed(() =>
  pos.orders.filter(
    (order) =>
      (order.paymentStatus === 'Paid' || order.paymentStatus === 'Refunded') &&
      new Date(order.createdAt).getTime() >= weekStart.getTime(),
  ),
)
const cashRevenue = computed(() =>
  weekPaid.value
    .filter((order) => order.paymentMethod === 'Cash')
    .reduce((sum, order) => sum + order.total, 0),
)
const gatewayRevenue = computed(() =>
  weekPaid.value
    .filter((order) => order.paymentMethod === 'Payment Gateway')
    .reduce((sum, order) => sum + order.total, 0),
)
const weekTotal = computed(() => cashRevenue.value + gatewayRevenue.value)
const cashShare = computed(() =>
  weekTotal.value === 0 ? 0 : Math.round((cashRevenue.value / weekTotal.value) * 100),
)

const recentTransactions = computed(() =>
  [...paidToday.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
)

const quickLinks = [
  { label: 'Kelola Menu', name: 'manager-menus', icon: '🍽️' },
  { label: 'Kategori', name: 'manager-categories', icon: '🗂️' },
  { label: 'Meja & QR', name: 'manager-tables', icon: '📱' },
  { label: 'Akun Cashier', name: 'manager-cashiers', icon: '👤' },
  { label: 'Laporan', name: 'manager-reports', icon: '📊' },
  { label: 'Audit Log', name: 'manager-audit-logs', icon: '🧾' },
]

function barHeight(total: number): string {
  return `${Math.max(total === 0 ? 2 : 8, Math.round((total / maxDaily.value) * 100))}%`
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Dashboard Manager"
      description="Ringkasan penjualan, pembayaran, dan akses cepat ke pengelolaan."
    >
      <template #actions>
        <RouterLink :to="{ name: 'manager-reports' }">
          <span class="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-strong">
            Lihat laporan
          </span>
        </RouterLink>
      </template>
    </PageHeader>

    <section class="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard label="Penjualan hari ini" :value="formatMoney(revenueToday)" icon="💰" tone="primary" />
      <StatCard
        label="Transaksi hari ini"
        :value="String(paidToday.length)"
        :hint="`Dari ${todayOrders.length} order`"
        icon="🧾"
        tone="info"
      />
      <StatCard label="Rata-rata / transaksi" :value="formatMoney(averageToday)" icon="📈" tone="success" />
      <StatCard
        label="Meja aktif"
        :value="`${pos.activeTables.length} / ${pos.tables.length}`"
        hint="QR siap dipakai"
        icon="🪑"
        tone="neutral"
      />
    </section>

    <section class="card p-4">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-bold">Penjualan 7 hari terakhir</h2>
          <p class="text-xs text-muted">Hanya transaksi berstatus Paid.</p>
        </div>
        <p class="text-sm font-bold">{{ formatMoney(weekTotal) }}</p>
      </div>
      <div class="flex h-44 items-end gap-2">
        <div
          v-for="day in dailySales"
          :key="day.full"
          class="flex h-full flex-1 flex-col items-center justify-end gap-1"
        >
          <span class="text-[10px] font-semibold text-muted">
            {{ day.total === 0 ? '—' : formatMoney(day.total) }}
          </span>
          <div
            class="w-full max-w-12 rounded-t-md bg-primary/80 transition-all hover:bg-primary"
            :style="{ height: barHeight(day.total) }"
            :title="`${day.full}: ${formatMoney(day.total)}`"
          />
          <span class="text-xs text-muted">{{ day.label }}</span>
        </div>
      </div>
    </section>

    <section class="grid gap-4 xl:grid-cols-3">
      <div class="card p-4">
        <h2 class="mb-3 text-sm font-bold">Metode pembayaran (7 hari)</h2>
        <div class="space-y-3">
          <div>
            <div class="mb-1 flex items-center justify-between text-sm">
              <span class="text-muted">Cash</span>
              <span class="font-semibold">{{ formatMoney(cashRevenue) }}</span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div class="h-full rounded-full bg-success" :style="{ width: `${cashShare}%` }" />
            </div>
          </div>
          <div>
            <div class="mb-1 flex items-center justify-between text-sm">
              <span class="text-muted">Payment Gateway</span>
              <span class="font-semibold">{{ formatMoney(gatewayRevenue) }}</span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div class="h-full rounded-full bg-info" :style="{ width: `${100 - cashShare}%` }" />
            </div>
          </div>
        </div>
        <p class="mt-3 text-xs text-muted">
          Total {{ weekPaid.length }} transaksi lunas dalam 7 hari.
        </p>
      </div>

      <div class="card p-4 xl:col-span-2">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-sm font-bold">Transaksi terbaru hari ini</h2>
          <RouterLink
            :to="{ name: 'manager-reports' }"
            class="text-xs font-semibold text-primary hover:no-underline"
          >
            Semua laporan
          </RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th class="th">Kode</th>
                <th class="th">Metode</th>
                <th class="th">Status</th>
                <th class="th text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentTransactions" :key="order.id">
                <td class="td font-semibold">{{ order.code }}</td>
                <td class="td text-muted">{{ order.paymentMethod }}</td>
                <td class="td"><StatusBadge :status="order.paymentStatus" /></td>
                <td class="td text-right font-semibold">{{ formatMoney(order.total) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="recentTransactions.length === 0" class="py-6 text-center text-sm text-muted">
          Belum ada transaksi lunas hari ini.
        </p>
      </div>
    </section>

    <section>
      <h2 class="mb-3 text-sm font-bold">Pengelolaan</h2>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <RouterLink
          v-for="link in quickLinks"
          :key="link.name"
          :to="{ name: link.name }"
          class="card flex flex-col items-start gap-2 p-4 hover:border-primary hover:no-underline"
        >
          <span class="text-2xl" aria-hidden="true">{{ link.icon }}</span>
          <span class="text-sm font-semibold">{{ link.label }}</span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
