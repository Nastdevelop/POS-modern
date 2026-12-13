<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCartStore } from '@/modules/customer/stores/cart'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'
import AppButton from '@/shared/components/AppButton.vue'

const route = useRoute()
const cart = useCartStore()
const pos = usePosStore()

const tableToken = String(route.params['tableToken'] ?? '')
const table = computed(() => pos.tables.find((candidate) => candidate.token === tableToken))
const canCheckout = computed(() => Boolean(table.value?.active) && !cart.isEmpty)
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold">Keranjang</h1>
        <p class="text-sm text-muted">Meja {{ table?.number ?? '—' }}</p>
      </div>
      <RouterLink
        :to="{ name: 'customer-menu', params: { tableToken } }"
        class="text-sm font-semibold text-primary hover:no-underline"
      >
        + Tambah menu
      </RouterLink>
    </div>

    <div v-if="cart.isEmpty" class="card space-y-4 p-8 text-center">
      <p class="text-3xl" aria-hidden="true">🛒</p>
      <div class="space-y-1">
        <p class="font-semibold">Keranjang masih kosong</p>
        <p class="text-sm text-muted">Pilih menu terlebih dahulu dari halaman menu.</p>
      </div>
      <RouterLink :to="{ name: 'customer-menu', params: { tableToken } }">
        <AppButton>Lihat menu</AppButton>
      </RouterLink>
    </div>

    <template v-else>
      <ul class="space-y-3">
        <li v-for="line in cart.lines" :key="line.menuItemId" class="card flex gap-3 p-3">
          <div
            class="grid size-16 shrink-0 place-items-center rounded-lg bg-surface-muted text-3xl"
            aria-hidden="true"
          >
            {{ line.emoji }}
          </div>
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold">{{ line.name }}</p>
                <p class="text-xs text-muted">{{ formatMoney(line.price) }} / item</p>
              </div>
              <button
                type="button"
                class="text-sm text-muted hover:text-danger"
                :aria-label="`Hapus ${line.name}`"
                @click="cart.remove(line.menuItemId)"
              >
                Hapus
              </button>
            </div>
            <div class="mt-auto flex items-center justify-between gap-2">
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  class="grid size-8 place-items-center rounded-lg border border-line text-lg hover:bg-surface-muted"
                  :aria-label="`Kurangi ${line.name}`"
                  @click="cart.decrement(line.menuItemId)"
                >
                  −
                </button>
                <span class="w-8 text-center text-sm font-semibold">{{ line.quantity }}</span>
                <button
                  type="button"
                  class="grid size-8 place-items-center rounded-lg border border-line text-lg hover:bg-surface-muted"
                  :aria-label="`Tambah ${line.name}`"
                  @click="cart.increment(line.menuItemId)"
                >
                  +
                </button>
              </div>
              <p class="text-sm font-bold">{{ formatMoney(line.price * line.quantity) }}</p>
            </div>
          </div>
        </li>
      </ul>

      <section class="card space-y-3 p-4">
        <div class="flex items-center justify-between text-sm">
          <span class="text-muted">Subtotal ({{ cart.itemCount }} item)</span>
          <span class="font-semibold">{{ formatMoney(cart.subtotal) }}</span>
        </div>
        <div class="flex items-center justify-between border-t border-line pt-3">
          <span class="font-semibold">Total</span>
          <span class="text-lg font-bold">{{ formatMoney(cart.subtotal) }}</span>
        </div>
        <p class="text-xs text-muted">Total final dihitung ulang oleh server saat pesanan dibuat.</p>
        <RouterLink
          v-if="canCheckout"
          :to="{ name: 'customer-checkout', params: { tableToken } }"
          class="block"
        >
          <AppButton block>Lanjut ke checkout</AppButton>
        </RouterLink>
        <p v-else class="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">
          Meja tidak aktif. Checkout tidak tersedia.
        </p>
      </section>
    </template>
  </div>
</template>
