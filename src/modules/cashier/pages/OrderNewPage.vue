<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatMoney } from '@/shared/utils/format'
import type {
  CartLine,
  MenuItem,
  OrderType,
  PaymentMethod,
} from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'

const pos = usePosStore()
const auth = useAuthStore()
const router = useRouter()

const orderType = ref<OrderType>('Dine-in')
const tableId = ref('')
const paymentMethod = ref<PaymentMethod>('Cash')
const search = ref('')
const categoryId = ref('all')
const lines = ref<CartLine[]>([])
const error = ref('')

const tables = computed(() => pos.tables.filter((table) => table.active))
const categories = computed(() => pos.categories.filter((category) => category.active))

const menuItems = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return pos.menuItems.filter((item) => {
    const category = pos.categories.find((candidate) => candidate.id === item.categoryId)
    if (!category?.active) return false
    if (categoryId.value !== 'all' && item.categoryId !== categoryId.value) return false
    if (!keyword) return true
    return item.name.toLowerCase().includes(keyword)
  })
})

const subtotal = computed(() =>
  lines.value.reduce((total, line) => total + line.price * line.quantity, 0),
)
const itemCount = computed(() => lines.value.reduce((total, line) => total + line.quantity, 0))

function add(item: MenuItem): void {
  if (!item.available) return
  const existing = lines.value.find((line) => line.menuItemId === item.id)
  if (existing) {
    existing.quantity += 1
    return
  }
  lines.value.push({
    menuItemId: item.id,
    name: item.name,
    price: item.price,
    emoji: item.emoji,
    quantity: 1,
  })
}

function decrement(menuItemId: string): void {
  const line = lines.value.find((candidate) => candidate.menuItemId === menuItemId)
  if (!line) return
  if (line.quantity <= 1) {
    lines.value = lines.value.filter((candidate) => candidate.menuItemId !== menuItemId)
    return
  }
  line.quantity -= 1
}

function increment(menuItemId: string): void {
  const item = pos.menuItems.find((candidate) => candidate.id === menuItemId)
  if (item) add(item)
}

function remove(menuItemId: string): void {
  lines.value = lines.value.filter((line) => line.menuItemId !== menuItemId)
}

function submit(): void {
  error.value = ''
  if (lines.value.length === 0) {
    error.value = 'Tambahkan minimal satu menu.'
    return
  }
  if (orderType.value === 'Dine-in' && !tableId.value) {
    error.value = 'Pilih meja untuk pesanan Dine-in.'
    return
  }
  const order = pos.createOrder({
    source: 'Manual',
    type: orderType.value,
    tableId: orderType.value === 'Dine-in' ? tableId.value : undefined,
    items: lines.value,
    paymentMethod: paymentMethod.value,
    actor: auth.user?.name ?? 'Cashier',
  })
  if (!order) {
    error.value = 'Pesanan gagal dibuat. Periksa meja dan item.'
    return
  }
  void router.push({ name: 'cashier-order-detail', params: { id: order.id } })
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Input Pesanan Manual"
      description="Untuk customer yang tidak scan QR. Backend tetap menghitung ulang total."
    >
      <template #actions>
        <RouterLink :to="{ name: 'cashier-orders' }" class="text-sm font-semibold text-primary">
          Kembali ke daftar
        </RouterLink>
      </template>
    </PageHeader>

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section class="card space-y-4 p-4">
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <span class="label">Tipe pesanan</span>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="option in (['Dine-in', 'Takeaway'] as OrderType[])"
                :key="option"
                type="button"
                :class="[
                  'rounded-lg border px-3 py-2 text-sm font-semibold transition-colors',
                  orderType === option
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-line bg-surface text-muted hover:bg-surface-muted',
                ]"
                @click="orderType = option"
              >
                {{ option }}
              </button>
            </div>
          </div>

          <label>
            <span class="label">Meja {{ orderType === 'Takeaway' ? '(tidak perlu)' : '' }}</span>
            <select
              v-model="tableId"
              class="select"
              :disabled="orderType === 'Takeaway'"
              aria-label="Pilih meja"
            >
              <option value="">Pilih meja…</option>
              <option v-for="table in tables" :key="table.id" :value="table.id">
                Meja {{ table.number }}
              </option>
            </select>
          </label>
        </div>

        <div class="space-y-3">
          <div class="flex flex-wrap gap-2">
            <input
              v-model="search"
              class="input max-w-xs"
              type="search"
              placeholder="Cari menu…"
            />
            <select v-model="categoryId" class="select max-w-xs" aria-label="Filter kategori">
              <option value="all">Semua kategori</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>

          <div class="grid gap-2 sm:grid-cols-2">
            <button
              v-for="item in menuItems"
              :key="item.id"
              type="button"
              :disabled="!item.available"
              class="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5 text-left transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
              @click="add(item)"
            >
              <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-muted text-xl">
                {{ item.emoji }}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ item.name }}</span>
                <span class="block text-xs text-muted">
                  {{ item.available ? formatMoney(item.price) : 'Habis' }}
                </span>
              </span>
              <span class="text-lg font-bold text-primary" aria-hidden="true">+</span>
            </button>
          </div>
        </div>
      </section>

      <aside class="card flex h-fit flex-col gap-3 p-4 xl:sticky xl:top-6">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold">Keranjang pesanan</h2>
          <span class="text-xs text-muted">{{ itemCount }} item</span>
        </div>

        <div v-if="lines.length === 0" class="rounded-lg border border-dashed border-line p-6 text-center text-sm text-muted">
          Belum ada item. Pilih menu di sebelah kiri.
        </div>

        <ul v-else class="space-y-2">
          <li v-for="line in lines" :key="line.menuItemId" class="flex items-center gap-2">
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-medium">{{ line.name }}</span>
              <span class="block text-xs text-muted">{{ formatMoney(line.price) }}</span>
            </span>
            <div class="flex items-center gap-1">
              <button
                type="button"
                class="grid size-7 place-items-center rounded border border-line text-sm hover:bg-surface-muted"
                :aria-label="`Kurangi ${line.name}`"
                @click="decrement(line.menuItemId)"
              >
                −
              </button>
              <span class="w-6 text-center text-sm font-semibold">{{ line.quantity }}</span>
              <button
                type="button"
                class="grid size-7 place-items-center rounded border border-line text-sm hover:bg-surface-muted"
                :aria-label="`Tambah ${line.name}`"
                @click="increment(line.menuItemId)"
              >
                +
              </button>
            </div>
            <button
              type="button"
              class="text-xs text-muted hover:text-danger"
              :aria-label="`Hapus ${line.name}`"
              @click="remove(line.menuItemId)"
            >
              ×
            </button>
          </li>
        </ul>

        <div class="mt-auto space-y-3 border-t border-line pt-3">
          <label class="block">
            <span class="label">Metode pembayaran</span>
            <select v-model="paymentMethod" class="select">
              <option value="Cash">Cash</option>
              <option value="Payment Gateway">Payment Gateway</option>
            </select>
          </label>

          <div class="flex items-center justify-between">
            <span class="text-sm text-muted">Total</span>
            <span class="text-lg font-bold">{{ formatMoney(subtotal) }}</span>
          </div>

          <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
            {{ error }}
          </p>

          <AppButton block @click="submit">Buat pesanan</AppButton>
        </div>
      </aside>
    </div>
  </div>
</template>
