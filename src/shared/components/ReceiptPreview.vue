<script setup lang="ts">
import { computed } from 'vue'
import type { Order } from '@/shared/types/domain'
import { formatDateTime, formatMoney } from '@/shared/utils/format'

const props = defineProps<{
  order: Order
}>()

const createdAt = computed(() => formatDateTime(props.order.createdAt))
</script>

<template>
  <article class="print-area receipt mx-auto w-full max-w-xs rounded-lg border border-neutral-300 bg-white p-5 font-mono text-[11px] leading-relaxed text-neutral-900 shadow-sm">
    <header class="text-center">
      <p class="text-sm font-bold tracking-wide">RESTAURANT POS</p>
      <p>Jl. Melati No. 12, Jakarta</p>
      <p>Telp 021-555-0100</p>
    </header>

    <div class="my-3 border-t border-dashed border-neutral-400" />

    <dl class="space-y-0.5">
      <div class="flex justify-between gap-3">
        <dt>No. Struk</dt>
        <dd class="font-semibold">{{ order.code }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt>Waktu</dt>
        <dd>{{ createdAt }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt>Tipe</dt>
        <dd>{{ order.type }}{{ order.tableNumber ? ` · Meja ${order.tableNumber}` : '' }}</dd>
      </div>
      <div class="flex justify-between gap-3">
        <dt>Sumber</dt>
        <dd>{{ order.source }}</dd>
      </div>
      <div v-if="order.cashierName" class="flex justify-between gap-3">
        <dt>Kasir</dt>
        <dd>{{ order.cashierName }}</dd>
      </div>
    </dl>

    <div class="my-3 border-t border-dashed border-neutral-400" />

    <ul class="space-y-1.5">
      <li v-for="item in order.items" :key="item.id">
        <p>{{ item.name }}</p>
        <div class="flex justify-between gap-3">
          <span>{{ item.quantity }} × {{ formatMoney(item.price) }}</span>
          <span>{{ formatMoney(item.price * item.quantity) }}</span>
        </div>
      </li>
    </ul>

    <div class="my-3 border-t border-dashed border-neutral-400" />

    <div class="space-y-0.5">
      <div class="flex justify-between gap-3">
        <span>Subtotal</span>
        <span>{{ formatMoney(order.subtotal) }}</span>
      </div>
      <div class="flex justify-between gap-3 text-sm font-bold">
        <span>TOTAL</span>
        <span>{{ formatMoney(order.total) }}</span>
      </div>
      <div class="flex justify-between gap-3">
        <span>Metode</span>
        <span>{{ order.paymentMethod }}</span>
      </div>
      <div class="flex justify-between gap-3">
        <span>Status</span>
        <span>{{ order.paymentStatus }}</span>
      </div>
    </div>

    <div class="my-3 border-t border-dashed border-neutral-400" />

    <p class="text-center">Terima kasih atas kunjungan Anda</p>
    <p class="text-center">Simpan struk ini sebagai bukti pembayaran</p>
  </article>
</template>
