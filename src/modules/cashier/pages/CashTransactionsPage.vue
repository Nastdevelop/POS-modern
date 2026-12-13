<script setup lang="ts">
import { computed, ref } from 'vue'
import { cashTotals, usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatDateTime, formatMoney } from '@/shared/utils/format'
import type { CashEntryType } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import StatusBadge from '@/shared/components/StatusBadge.vue'
import StatCard from '@/shared/components/StatCard.vue'

const pos = usePosStore()
const auth = useAuthStore()

const type = ref<CashEntryType>('Income')
const amount = ref('')
const note = ref('')
const error = ref('')
const success = ref('')

const entries = computed(() =>
  [...pos.cashEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
)
const totals = computed(() => cashTotals(pos.cashEntries))

function submit(): void {
  error.value = ''
  success.value = ''
  const value = Number(amount.value)
  if (!Number.isFinite(value) || value <= 0) {
    error.value = 'Nominal harus lebih dari nol.'
    return
  }
  if (!note.value.trim()) {
    error.value = 'Keterangan wajib diisi.'
    return
  }
  const entry = pos.addCashEntry({
    type: type.value,
    amount: value,
    note: note.value,
    createdBy: auth.user?.name ?? 'Cashier',
  })
  if (!entry) {
    error.value = 'Kas gagal dicatat.'
    return
  }
  success.value = `Kas ${type.value === 'Income' ? 'masuk' : 'keluar'} ${formatMoney(value)} berhasil dicatat.`
  amount.value = ''
  note.value = ''
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Kas Masuk/Keluar"
      description="Catatan kas operasional, bukan pembayaran order. Keterangan wajib diisi."
    />

    <section class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatCard label="Kas masuk" :value="formatMoney(totals.income)" icon="⬇️" tone="success" />
      <StatCard label="Kas keluar" :value="formatMoney(totals.expense)" icon="⬆️" tone="danger" />
      <StatCard label="Saldo kas" :value="formatMoney(totals.net)" icon="💰" tone="primary" />
    </section>

    <div class="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
      <section class="card h-fit space-y-4 p-4">
        <h2 class="text-sm font-bold">Catat kas baru</h2>

        <div>
          <span class="label">Jenis</span>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="option in (['Income', 'Expense'] as CashEntryType[])"
              :key="option"
              type="button"
              :class="[
                'rounded-lg border px-3 py-2 text-sm font-semibold transition-colors',
                type === option
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-line bg-surface text-muted hover:bg-surface-muted',
              ]"
              @click="type = option"
            >
              {{ option === 'Income' ? 'Income (masuk)' : 'Expense (keluar)' }}
            </button>
          </div>
        </div>

        <label class="block">
          <span class="label">Nominal</span>
          <input
            v-model="amount"
            class="input"
            type="number"
            min="1"
            step="1000"
            placeholder="Contoh: 50000"
          />
        </label>

        <label class="block">
          <span class="label">Keterangan</span>
          <textarea
            v-model="note"
            class="textarea"
            placeholder="Wajib diisi, misalnya: beli gas dan air minum"
          />
        </label>

        <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {{ error }}
        </p>
        <p v-if="success" class="rounded-lg bg-success-soft px-3 py-2 text-sm text-success" role="status">
          {{ success }}
        </p>

        <AppButton block @click="submit">Simpan catatan kas</AppButton>
        <p class="text-xs text-muted">
          Koreksi tidak dilakukan dengan menghapus jejak; gunakan penyesuaian yang tercatat.
        </p>
      </section>

      <section class="card overflow-hidden">
        <h2 class="border-b border-line px-4 py-3 text-sm font-bold">Riwayat kas</h2>
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th class="th">Waktu</th>
                <th class="th">Jenis</th>
                <th class="th">Nominal</th>
                <th class="th">Keterangan</th>
                <th class="th">Dibuat oleh</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in entries" :key="entry.id">
                <td class="td whitespace-nowrap text-muted">{{ formatDateTime(entry.createdAt) }}</td>
                <td class="td"><StatusBadge :status="entry.type" /></td>
                <td
                  :class="[
                    'td font-semibold',
                    entry.type === 'Income' ? 'text-success' : 'text-danger',
                  ]"
                >
                  {{ entry.type === 'Income' ? '+' : '−' }}{{ formatMoney(entry.amount) }}
                </td>
                <td class="td">{{ entry.note }}</td>
                <td class="td text-muted">{{ entry.createdBy }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="entries.length === 0" class="p-8 text-center text-sm text-muted">
          Belum ada catatan kas.
        </p>
      </section>
    </div>
  </div>
</template>
