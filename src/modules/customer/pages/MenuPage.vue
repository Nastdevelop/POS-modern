<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCartStore } from '@/modules/customer/stores/cart'
import { usePosStore } from '@/app/stores/pos'
import { formatMoney } from '@/shared/utils/format'

const route = useRoute()
const cart = useCartStore()
const pos = usePosStore()

const tableToken = String(route.params['tableToken'] ?? '')
cart.syncTable(tableToken)

const search = ref('')
const categoryId = ref('all')

const table = computed(() => pos.tables.find((candidate) => candidate.token === tableToken))
const canOrder = computed(() => Boolean(table.value?.active))
const categories = computed(() => pos.categories.filter((category) => category.active))

const menuItems = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return pos.menuItems.filter((item) => {
    const category = pos.categories.find((candidate) => candidate.id === item.categoryId)
    if (!category?.active) return false
    if (categoryId.value !== 'all' && item.categoryId !== categoryId.value) return false
    if (!keyword) return true
    return (
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)
    )
  })
})
</script>

<template>
  <div class="space-y-5 pb-28">
    <section class="rounded-2xl bg-gradient-to-br from-primary to-primary-strong p-5 text-white">
      <p class="text-xs font-semibold uppercase tracking-wider text-white/70">Scan berhasil</p>
      <h1 class="mt-1 text-2xl font-extrabold">Meja {{ table?.number ?? '—' }}</h1>
      <p class="mt-1 text-sm text-white/80">
        Silakan pilih menu favorit Anda. Pesanan akan dikirim ke kasir.
      </p>
    </section>

    <p
      v-if="!canOrder"
      class="rounded-xl bg-warning-soft px-4 py-3 text-sm font-medium text-warning"
    >
      Meja ini sedang tidak aktif. Hubungi kasir untuk bantuan.
    </p>

    <label class="block">
      <span class="sr-only">Cari menu</span>
      <input v-model="search" class="input" type="search" placeholder="Cari menu…" />
    </label>

    <div class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      <button
        type="button"
        :class="[
          'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
          categoryId === 'all'
            ? 'border-primary bg-primary-soft text-primary'
            : 'border-line bg-surface text-muted hover:bg-surface-muted',
        ]"
        @click="categoryId = 'all'"
      >
        Semua
      </button>
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        :class="[
          'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
          categoryId === category.id
            ? 'border-primary bg-primary-soft text-primary'
            : 'border-line bg-surface text-muted hover:bg-surface-muted',
        ]"
        @click="categoryId = category.id"
      >
        {{ category.name }}
      </button>
    </div>

    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <article
        v-for="item in menuItems"
        :key="item.id"
        class="card flex flex-col overflow-hidden"
      >
        <div
          :class="[
            'grid aspect-[4/3] place-items-center text-4xl',
            item.available ? 'bg-surface-muted' : 'bg-surface-muted/60 grayscale',
          ]"
          aria-hidden="true"
        >
          {{ item.emoji }}
        </div>
        <div class="flex flex-1 flex-col gap-1 p-3">
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-sm font-semibold leading-snug">{{ item.name }}</h2>
            <span
              v-if="!item.available"
              class="shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-muted"
            >
              Habis
            </span>
          </div>
          <p class="line-clamp-2 text-xs text-muted">{{ item.description }}</p>
          <div class="mt-auto flex items-center justify-between gap-2 pt-2">
            <span class="text-sm font-bold">{{ formatMoney(item.price) }}</span>
            <button
              type="button"
              class="grid size-8 place-items-center rounded-lg bg-primary text-lg font-bold text-white transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="!item.available || !canOrder"
              :aria-label="`Tambah ${item.name} ke keranjang`"
              @click="cart.add(item)"
            >
              +
            </button>
          </div>
        </div>
      </article>
    </div>

    <p v-if="menuItems.length === 0" class="card p-6 text-center text-sm text-muted">
      Menu tidak ditemukan. Coba kata kunci lain.
    </p>

    <div
      v-if="!cart.isEmpty"
      class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur"
    >
      <div class="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <div>
          <p class="text-xs text-muted">{{ cart.itemCount }} item</p>
          <p class="text-base font-bold">{{ formatMoney(cart.subtotal) }}</p>
        </div>
        <RouterLink
          :to="{ name: 'customer-cart', params: { tableToken } }"
          class="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-strong hover:no-underline"
        >
          Lihat keranjang
        </RouterLink>
      </div>
    </div>
  </div>
</template>
