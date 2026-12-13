<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'
import PageHeader from '@/shared/components/PageHeader.vue'
import StatCard from '@/shared/components/StatCard.vue'
import AppButton from '@/shared/components/AppButton.vue'

const pos = usePosStore()

function dateInput(date: Date): string {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

const today = new Date()
const startDate = new Date(today)
startDate.setDate(startDate.getDate() - 6)

const from = ref(dateInput(startDate))
const to = ref(dateInput(today))

function rangeBounds(): { start: number; end: number } {
  const start = new Date(`${from.value}T00:00:00`).getTime()
  const end = new Date(`${to.value}T23:59:59.999`).getTime()
  return {
    start: Number.isFinite(start) ? start : 0,
    end: Number.isFinite(end) ? end : Number.MAX_SAFE_INTEGER,
  }
}

const paidOrders = computed(() => {
  const { start, end } = rangeBounds()
  return pos.orders.filter((order) => {
    const created = new Date(order.createdAt).getTime()
    return order.paymentStatus === 'Paid' && created >= start && created <= end
  })
})

const revenue = computed(() => paidOrders.value.reduce((sum, order) => sum + order.total, 0))
const average = computed(() =>
  paidOrders.value.length === 0 ? 0 : Math.round(revenue.value / paidOrders.value.length),
)
const itemsSold = computed(() =>
  paidOrders.value.reduce(
    (sum, order) => sum + order.items.reduce((count, item) => count + item.quantity, 0),
    0,
  ),
)

const dailySeries = computed(() => {
  const start = new Date(`${from.value}T00:00:00`)
  const end = new Date(`${to.value}T00:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return []
  if (end.getTime() < start.getTime()) return []

  const days: Array<{ label: string; full: string; total: number; count: number }> = []
  const cursor = new Date(start)
  let guard = 0
  while (cursor.getTime() <= end.getTime() && guard < 31) {
    const key = dateInput(cursor)
    const orders = pos.orders.filter(
      (order) =>
        order.paymentStatus === 'Paid' && dateInput(new Date(order.createdAt)) === key,
    )
    days.push({
      label: new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(cursor),
      full: key,
      total: orders.reduce((sum, order) => sum + order.total, 0),
      count: orders.length,
    })
    cursor.setDate(cursor.getDate() + 1)
    guard += 1
  }
  return days
})

const maxDaily = computed(() => Math.max(1, ...dailySeries.value.map((day) => day.total)))

const cashTotal = computed(() =>
  paidOrders.value
    .filter((order) => order.paymentMethod === 'Cash')
    .reduce((sum, order) => sum + order.total, 0),
)
const gatewayTotal = computed(() =>
  paidOrders.value
    .filter((order) => order.paymentMethod === 'Payment Gateway')
    .reduce((sum, order) => sum + order.total, 0),
)
const cashShare = computed(() =>
  revenue.value === 0 ? 0 : Math.round((cashTotal.value / revenue.value) * 100),
)

const topItems = computed(() => {
  const map = new Map<string, { name: string; quantity: number; total: number }>()
  for (const order of paidOrders.value) {
    for (const item of order.items) {
      const entry = map.get(item.menuItemId) ?? { name: item.name, quantity: 0, total: 0 }
      entry.quantity += item.quantity
      entry.total += item.price * item.quantity
      map.set(item.menuItemId, entry)
    }
  }
  return [...map.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 8)
})

const cashFlow = computed(() => {
  const { start, end } = rangeBounds()
  const entries = pos.cashEntries.filter((entry) => {
    const created = new Date(entry.createdAt).getTime()
    return created >= start && created <= end
  })
  const income = entries
    .filter((entry) => entry.type === 'Income')
    .reduce((sum, entry) => sum + entry.amount, 0)
  const expense = entries
    .filter((entry) => entry.type === 'Expense')
    .reduce((sum, entry) => sum + entry.amount, 0)
  return { income, expense, net: income - expense }
})

function barHeight(total: number): string {
  return `${Math.max(total === 0 ? 2 : 8, Math.round((total / maxDaily.value) * 100))}%`
}

function exportCsv(): void {
  const rows = [
    ['Tanggal', 'Transaksi', 'Total'],
    ...dailySeries.value.map((day) => [day.full, String(day.count), String(day.total)]),
    ['TOTAL', String(paidOrders.value.length), String(revenue.value)],
  ]
  const csv = rows.map((row) => row.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `laporan-${from.value}-${to.value}.csv`
  anchor.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Laporan"
      description="Penjualan dan kas per periode. Waktu ditampilkan dalam zona Asia/Jakarta."
    >
      <template #actions>
        <AppButton variant="secondary" @click="exportCsv">Unduh CSV</AppButton>
      </template>
    </PageHeader>

    <section class="card flex flex-wrap items-end gap-3 p-4">
      <label>
        <span class="label">Dari tanggal</span>
        <input v-model="from" class="input" type="date" />
      </label>
      <label>
        <span class="label">Sampai tanggal</span>
        <input v-model="to" class="input" type="date" />
      </label>
      <p class="ml-auto text-xs text-muted">
        Maksimal grafik 31 hari. Rentang lebih panjang tetap dihitung pada ringkasan.
      </p>
    </section>

    <section class="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard label="Pendapatan" :value="formatMoney(revenue)" icon="💰" tone="primary" />
      <StatCard label="Transaksi lunas" :value="String(paidOrders.length)" icon="🧾" tone="info" />
      <StatCard label="Rata-rata / transaksi" :value="formatMoney(average)" icon="📈" tone="success" />
      <StatCard label="Item terjual" :value="String(itemsSold)" icon="🍽️" tone="neutral" />
    </section>

    <section class="card p-4">
      <h2 class="mb-4 text-sm font-bold">Penjualan harian</h2>
      <div v-if="dailySeries.length > 0" class="flex h-48 items-end gap-1.5 overflow-x-auto">
        <div
          v-for="day in dailySeries"
          :key="day.full"
          class="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-1"
        >
          <span class="text-[9px] font-semibold text-muted">
            {{ day.total === 0 ? '—' : formatMoney(day.total) }}
          </span>
          <div
            class="w-full max-w-10 rounded-t bg-primary/80 hover:bg-primary"
            :style="{ height: barHeight(day.total) }"
            :title="`${day.full}: ${formatMoney(day.total)} (${day.count} transaksi)`"
          />
          <span class="whitespace-nowrap text-[10px] text-muted">{{ day.label }}</span>
        </div>
      </div>
      <p v-else class="py-8 text-center text-sm text-muted">Rentang tanggal tidak valid.</p>
    </section>

    <div class="grid gap-4 xl:grid-cols-3">
      <section class="card space-y-3 p-4">
        <h2 class="text-sm font-bold">Metode pembayaran</h2>
        <div>
          <div class="mb-1 flex items-center justify-between text-sm">
            <span class="text-muted">Cash ({{ cashShare }}%)</span>
            <span class="font-semibold">{{ formatMoney(cashTotal) }}</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-surface-muted">
            <div class="h-full rounded-full bg-success" :style="{ width: `${cashShare}%` }" />
          </div>
        </div>
        <div>
          <div class="mb-1 flex items-center justify-between text-sm">
            <span class="text-muted">Payment Gateway ({{ 100 - cashShare }}%)</span>
            <span class="font-semibold">{{ formatMoney(gatewayTotal) }}</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-surface-muted">
            <div class="h-full rounded-full bg-info" :style="{ width: `${100 - cashShare}%` }" />
          </div>
        </div>

        <div class="space-y-1 border-t border-line pt-3 text-sm">
          <h3 class="mb-1 text-sm font-bold">Arus kas periode</h3>
          <div class="flex justify-between">
            <span class="text-muted">Masuk</span>
            <span class="font-semibold text-success">{{ formatMoney(cashFlow.income) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-muted">Keluar</span>
            <span class="font-semibold text-danger">{{ formatMoney(cashFlow.expense) }}</span>
          </div>
          <div class="flex justify-between border-t border-line pt-1">
            <span class="font-semibold">Net</span>
            <span class="font-bold">{{ formatMoney(cashFlow.net) }}</span>
          </div>
        </div>
      </section>

      <section class="card overflow-hidden xl:col-span-2">
        <h2 class="border-b border-line px-4 py-3 text-sm font-bold">Menu terlaris</h2>
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th class="th">Menu</th>
                <th class="th">Terjual</th>
                <th class="th text-right">Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in topItems" :key="item.name">
                <td class="td font-medium">{{ item.name }}</td>
                <td class="td">{{ item.quantity }}</td>
                <td class="td text-right font-semibold">{{ formatMoney(item.total) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="topItems.length === 0" class="p-8 text-center text-sm text-muted">
          Belum ada penjualan pada periode ini.
        </p>
      </section>
    </div>
  </div>
</template>
