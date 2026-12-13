<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCartStore } from '@/modules/customer/stores/cart'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'
import type { PaymentMethod } from '@/shared/types/domain'
import AppButton from '@/shared/components/AppButton.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const pos = usePosStore()

const tableToken = String(route.params['tableToken'] ?? '')
const table = computed(() => pos.tables.find((candidate) => candidate.token === tableToken))
const paymentMethod = ref<PaymentMethod>('Cash')
const showConfirm = ref(false)
const error = ref('')

const methods: Array<{ value: PaymentMethod; title: string; description: string; icon: string }> = [
  {
    value: 'Cash',
    title: 'Cash',
    description: 'Bayar di kasir. Pesanan diproses setelah pembayaran dikonfirmasi.',
    icon: '💵',
  },
  {
    value: 'Payment Gateway',
    title: 'Payment Gateway',
    description: 'Bayar online. Status diperbarui setelah webhook pembayaran valid.',
    icon: '💳',
  },
]

function submit(): void {
  error.value = ''
  if (!table.value || !table.value.active) {
    error.value = 'Meja tidak aktif. Pesanan tidak dapat dibuat.'
    return
  }
  const order = pos.createOrder({
    source: 'QR',
    type: 'Dine-in',
    tableId: table.value.id,
    items: cart.lines,
    paymentMethod: paymentMethod.value,
    actor: 'Customer',
  })
  if (!order) {
    error.value = 'Keranjang kosong atau meja tidak valid.'
    return
  }
  cart.clear()
  void router.push({
    name: 'customer-payment',
    params: { tableToken, id: order.id },
  })
}
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold">Checkout</h1>
      <p class="text-sm text-muted">Meja {{ table?.number ?? '—' }} · Dine-in</p>
    </div>

    <div v-if="cart.isEmpty" class="card space-y-4 p-8 text-center">
      <p class="font-semibold">Tidak ada item untuk di-checkout</p>
      <p class="text-sm text-muted">Keranjang kosong. Pilih menu terlebih dahulu.</p>
      <RouterLink :to="{ name: 'customer-menu', params: { tableToken } }">
        <AppButton>Kembali ke menu</AppButton>
      </RouterLink>
    </div>

    <template v-else>
      <section class="card p-4">
        <h2 class="mb-3 text-sm font-bold">Ringkasan pesanan</h2>
        <ul class="space-y-2">
          <li
            v-for="line in cart.lines"
            :key="line.menuItemId"
            class="flex items-start justify-between gap-3 text-sm"
          >
            <span class="min-w-0">
              <span class="font-medium">{{ line.quantity }}× {{ line.name }}</span>
            </span>
            <span class="shrink-0 font-semibold">
              {{ formatMoney(line.price * line.quantity) }}
            </span>
          </li>
        </ul>
        <div class="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span class="font-semibold">Total</span>
          <span class="text-lg font-bold">{{ formatMoney(cart.subtotal) }}</span>
        </div>
      </section>

      <section class="space-y-2">
        <h2 class="text-sm font-bold">Metode pembayaran</h2>
        <label
          v-for="method in methods"
          :key="method.value"
          :class="[
            'card flex cursor-pointer items-start gap-3 p-4 transition-colors',
            paymentMethod === method.value ? 'border-primary bg-primary-soft/40' : '',
          ]"
        >
          <input
            v-model="paymentMethod"
            class="mt-1 size-4 accent-primary"
            type="radio"
            name="payment-method"
            :value="method.value"
          />
          <span class="min-w-0">
            <span class="flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden="true">{{ method.icon }}</span>
              {{ method.title }}
            </span>
            <span class="mt-0.5 block text-xs text-muted">{{ method.description }}</span>
          </span>
        </label>
      </section>

      <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
        {{ error }}
      </p>

      <AppButton block @click="showConfirm = true">Buat pesanan</AppButton>
      <p class="text-center text-xs text-muted">
        Dengan membuat pesanan, total dihitung ulang oleh server.
      </p>
    </template>

    <ConfirmDialog
      :open="showConfirm"
      title="Konfirmasi pesanan"
      :message="`Buat pesanan Dine-in meja ${table?.number ?? '—'} sebesar ${formatMoney(cart.subtotal)} dengan metode ${paymentMethod}?`"
      confirm-label="Ya, buat pesanan"
      @confirm="showConfirm = false; submit()"
      @close="showConfirm = false"
    />
  </div>
</template>
