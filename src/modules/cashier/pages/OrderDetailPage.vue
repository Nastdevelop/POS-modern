<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatDateTime, formatMoney } from '@/shared/utils/format'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import ReceiptPreview from '@/shared/components/ReceiptPreview.vue'
import AppModal from '@/shared/components/AppModal.vue'
import { ref } from 'vue'

const route = useRoute()
const pos = usePosStore()
const auth = useAuthStore()

const order = computed(() => pos.findOrder(String(route.params['id'] ?? '')))
const actor = computed(() => auth.user?.name ?? 'Cashier')

const showConfirmCash = ref(false)
const showCancel = ref(false)
const showReceipt = ref(false)

const timeline = computed(() => {
  if (!order.value) return []
  const status = order.value.status
  return [
    { label: 'Order dibuat', time: formatDateTime(order.value.createdAt), done: true },
    {
      label: 'Pembayaran dikonfirmasi',
      time: order.value.paidAt ? formatDateTime(order.value.paidAt) : 'Menunggu',
      done: order.value.paymentStatus === 'Paid',
    },
    { label: 'Cooking', time: 'Dapur menyiapkan', done: ['Cooking', 'Ready', 'Completed'].includes(status) },
    { label: 'Ready', time: 'Siap disajikan', done: ['Ready', 'Completed'].includes(status) },
    { label: 'Completed', time: 'Selesai', done: status === 'Completed' },
  ]
})

function confirmCash(): void {
  if (!order.value) return
  pos.confirmCashPayment(order.value.id, actor.value)
  showConfirmCash.value = false
}

function cancelOrder(): void {
  if (!order.value) return
  pos.cancelOrder(order.value.id, actor.value)
  showCancel.value = false
}

function advance(): void {
  if (!order.value) return
  const next = order.value.status === 'Cooking' ? 'Ready' : 'Completed'
  pos.setOrderStatus(order.value.id, next, actor.value)
}

function printReceipt(): void {
  if (!order.value) return
  pos.recordReprint(order.value.id, actor.value)
  window.print()
}
</script>

<template>
  <div v-if="order" class="space-y-5">
    <PageHeader :title="`Detail ${order.code}`" :description="`${order.source} · ${order.type}${order.tableNumber ? ` · Meja ${order.tableNumber}` : ''}`">
      <template #actions>
        <RouterLink :to="{ name: 'cashier-orders' }" class="text-sm font-semibold text-primary">
          Kembali
        </RouterLink>
        <AppButton
          v-if="order.paymentStatus === 'Paid'"
          variant="secondary"
          @click="showReceipt = true"
        >
          Cetak struk
        </AppButton>
      </template>
    </PageHeader>

    <section class="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <StatusBadge :status="order.paymentStatus" label="Pembayaran" />
        <StatusBadge :status="order.status" label="Pesanan" />
        <span class="text-xs text-muted">{{ formatDateTime(order.createdAt) }}</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <AppButton
          v-if="order.paymentMethod === 'Cash' && order.paymentStatus === 'Pending'"
          @click="showConfirmCash = true"
        >
          Konfirmasi pembayaran Cash
        </AppButton>
        <AppButton
          v-if="['Cooking', 'Ready'].includes(order.status)"
          variant="secondary"
          @click="advance"
        >
          {{ order.status === 'Cooking' ? 'Tandai siap' : 'Selesaikan pesanan' }}
        </AppButton>
        <AppButton
          v-if="!['Completed', 'Cancelled'].includes(order.status)"
          variant="danger"
          @click="showCancel = true"
        >
          Batalkan
        </AppButton>
      </div>
    </section>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div class="space-y-4">
        <section class="card overflow-hidden">
          <h2 class="border-b border-line px-4 py-3 text-sm font-bold">Item pesanan</h2>
          <div class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th class="th">Item</th>
                  <th class="th">Harga</th>
                  <th class="th">Qty</th>
                  <th class="th text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.id">
                  <td class="td">
                    <span class="mr-2" aria-hidden="true">{{ item.emoji }}</span>
                    {{ item.name }}
                  </td>
                  <td class="td text-muted">{{ formatMoney(item.price) }}</td>
                  <td class="td">{{ item.quantity }}</td>
                  <td class="td text-right font-semibold">
                    {{ formatMoney(item.price * item.quantity) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-between border-t border-line px-4 py-3">
            <span class="text-sm text-muted">Total</span>
            <span class="text-lg font-bold">{{ formatMoney(order.total) }}</span>
          </div>
        </section>

        <section class="card p-4">
          <h2 class="mb-3 text-sm font-bold">Riwayat status</h2>
          <ol class="space-y-3">
            <li v-for="step in timeline" :key="step.label" class="flex items-start gap-3">
              <span
                :class="[
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold',
                  step.done
                    ? 'border-success bg-success-soft text-success'
                    : 'border-line text-muted',
                ]"
                aria-hidden="true"
              >
                {{ step.done ? '✓' : '•' }}
              </span>
              <div>
                <p :class="['text-sm', step.done ? 'font-semibold' : 'text-muted']">{{ step.label }}</p>
                <p class="text-xs text-muted">{{ step.time }}</p>
              </div>
            </li>
          </ol>
        </section>
      </div>

      <aside class="space-y-4">
        <section class="card space-y-2 p-4">
          <h2 class="text-sm font-bold">Pembayaran</h2>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Metode</span>
            <span class="font-semibold">{{ order.paymentMethod }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Status</span>
            <StatusBadge :status="order.paymentStatus" />
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Dibayar</span>
            <span class="font-semibold">{{ order.paidAt ? formatDateTime(order.paidAt) : '—' }}</span>
          </div>
          <div v-if="order.cashierName" class="flex items-center justify-between text-sm">
            <span class="text-muted">Kasir</span>
            <span class="font-semibold">{{ order.cashierName }}</span>
          </div>
          <p
            v-if="order.paymentMethod === 'Payment Gateway' && order.paymentStatus === 'Pending'"
            class="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning"
          >
            Menunggu webhook gateway yang valid. Redirect browser bukan bukti pembayaran.
          </p>
        </section>

        <section class="card space-y-2 p-4">
          <h2 class="text-sm font-bold">Info pesanan</h2>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Sumber</span>
            <span class="font-semibold">{{ order.source }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Tipe</span>
            <span class="font-semibold">{{ order.type }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Meja</span>
            <span class="font-semibold">{{ order.tableNumber ?? '—' }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-muted">Order ID</span>
            <span class="font-mono text-xs">{{ order.id }}</span>
          </div>
        </section>
      </aside>
    </div>

    <ConfirmDialog
      :open="showConfirmCash"
      title="Konfirmasi pembayaran Cash"
      :message="`Konfirmasi pembayaran Cash sebesar ${formatMoney(order.total)} untuk ${order.code}? Tindakan ini tercatat di audit log.`"
      confirm-label="Ya, sudah dibayar"
      @confirm="confirmCash"
      @close="showConfirmCash = false"
    />

    <ConfirmDialog
      :open="showCancel"
      title="Batalkan pesanan"
      :message="`Batalkan ${order.code}? Jika sudah dibayar, status pembayaran menjadi Refunded.`"
      confirm-label="Ya, batalkan"
      danger
      @confirm="cancelOrder"
      @close="showCancel = false"
    />

    <AppModal
      :open="showReceipt"
      title="Struk"
      description="Cetak ulang akan dicatat di audit log."
      @close="showReceipt = false"
    >
      <ReceiptPreview :order="order" />
      <template #footer>
        <AppButton variant="secondary" @click="showReceipt = false">Tutup</AppButton>
        <AppButton @click="printReceipt">Cetak struk</AppButton>
      </template>
    </AppModal>
  </div>

  <div v-else class="card space-y-4 p-8 text-center">
    <p class="font-semibold">Pesanan tidak ditemukan</p>
    <RouterLink :to="{ name: 'cashier-orders' }">
      <AppButton>Kembali ke daftar</AppButton>
    </RouterLink>
  </div>
</template>
