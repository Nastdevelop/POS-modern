<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { cashTotals, usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatMoney } from '@/shared/utils/format'
import PageHeader from '@/shared/components/PageHeader.vue'
import StatCard from '@/shared/components/StatCard.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'

const pos = usePosStore()
const auth = useAuthStore()

const today = computed(() => pos.ordersForDay(new Date()))
const cashToday = computed(() => pos.cashForDay(new Date()))
const totals = computed(() => cashTotals(cashToday.value))

const paidToday = computed(() => today.value.filter((order) => order.paymentStatus === 'Paid'))
const salesToday = computed(() =>
  paidToday.value.reduce((total, order) => total + order.total, 0),
)
const needsAction = computed(() => today.value.filter(
  (order) => order.paymentMethod === 'Cash' && order.paymentStatus === 'Pending',
))
const cooking = computed(() => today.value.filter((order) => order.status === 'Cooking'))
const ready = computed(() => today.value.filter((order) => order.status === 'Ready'))

const recentOrders = computed(() =>
  [...today.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
)
</script>

<template>
  <div class="space-y-6">
    <PageHeader
      :title="`Halo, ${auth.user?.name ?? 'Cashier'}`"
      description="Ringkasan operasional hari ini. Fokus ke pesanan yang perlu tindakan."
    >
      <template #actions>
        <RouterLink :to="{ name: 'cashier-order-new' }">
          <AppButton>+ Input pesanan</AppButton>
        </RouterLink>
        <RouterLink :to="{ name: 'cashier-cash-transactions' }">
          <AppButton variant="secondary">Catat kas</AppButton>
        </RouterLink>
      </template>
    </PageHeader>

    <section class="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard
        label="Perlu tindakan"
        :value="String(needsAction.length)"
        hint="Cash menunggu konfirmasi"
        icon="⏳"
        tone="warning"
      />
      <StatCard
        label="Sedang diproses"
        :value="String(cooking.length)"
        hint="Status Cooking"
        icon="🍳"
        tone="info"
      />
      <StatCard
        label="Siap disajikan"
        :value="String(ready.length)"
        hint="Status Ready"
        icon="✅"
        tone="success"
      />
      <StatCard
        label="Penjualan hari ini"
        :value="formatMoney(salesToday)"
        :hint="`${paidToday.length} transaksi lunas`"
        icon="💰"
        tone="primary"
      />
    </section>

    <section class="grid gap-4 xl:grid-cols-3">
      <div class="card overflow-hidden xl:col-span-2">
        <div class="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 class="text-sm font-bold">Pesanan terbaru</h2>
          <RouterLink
            :to="{ name: 'cashier-orders' }"
            class="text-xs font-semibold text-primary hover:no-underline"
          >
            Lihat semua
          </RouterLink>
        </div>
        <ul class="divide-y divide-line">
          <li v-for="order in recentOrders" :key="order.id">
            <RouterLink
              :to="{ name: 'cashier-order-detail', params: { id: order.id } }"
              class="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-muted hover:no-underline"
            >
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold">
                  {{ order.code }}
                  <span class="font-normal text-muted">
                    · {{ order.source }} · {{ order.type }}{{ order.tableNumber ? ` · Meja ${order.tableNumber}` : '' }}
                  </span>
                </p>
                <div class="mt-1 flex flex-wrap items-center gap-1.5">
                  <StatusBadge :status="order.paymentStatus" />
                  <StatusBadge :status="order.status" />
                </div>
              </div>
              <p class="shrink-0 text-sm font-bold">{{ formatMoney(order.total) }}</p>
            </RouterLink>
          </li>
        </ul>
        <p v-if="recentOrders.length === 0" class="px-4 py-8 text-center text-sm text-muted">
          Belum ada pesanan hari ini.
        </p>
      </div>

      <div class="card space-y-3 p-4">
        <h2 class="text-sm font-bold">Kas hari ini</h2>
        <dl class="space-y-2 text-sm">
          <div class="flex items-center justify-between">
            <dt class="text-muted">Kas masuk</dt>
            <dd class="font-semibold text-success">{{ formatMoney(totals.income) }}</dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="text-muted">Kas keluar</dt>
            <dd class="font-semibold text-danger">{{ formatMoney(totals.expense) }}</dd>
          </div>
          <div class="flex items-center justify-between border-t border-line pt-2">
            <dt class="font-semibold">Saldo kas</dt>
            <dd class="font-bold">{{ formatMoney(totals.net) }}</dd>
          </div>
        </dl>
        <RouterLink :to="{ name: 'cashier-cash-transactions' }">
          <AppButton variant="secondary" block>Kelola kas</AppButton>
        </RouterLink>
      </div>
    </section>

    <section class="card p-4">
      <h2 class="mb-3 text-sm font-bold">Perlu tindakan cepat</h2>
      <div class="grid gap-2 md:grid-cols-2">
        <div
          v-for="order in needsAction"
          :key="order.id"
          class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/40 bg-warning-soft/50 px-3 py-2"
        >
          <div class="min-w-0 text-sm">
            <p class="font-semibold">{{ order.code }} · {{ formatMoney(order.total) }}</p>
            <p class="text-xs text-muted">
              {{ order.type }}{{ order.tableNumber ? ` · Meja ${order.tableNumber}` : '' }}
            </p>
          </div>
          <RouterLink :to="{ name: 'cashier-order-detail', params: { id: order.id } }">
            <AppButton variant="secondary">Konfirmasi</AppButton>
          </RouterLink>
        </div>
        <p v-if="needsAction.length === 0" class="text-sm text-muted">
          Tidak ada pembayaran Cash yang menunggu. Kerja bagus.
        </p>
      </div>
    </section>
  </div>
</template>
