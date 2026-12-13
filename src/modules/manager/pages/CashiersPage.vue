<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatDateTime } from '@/shared/utils/format'
import type { CashierAccount } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppModal from '@/shared/components/AppModal.vue'
import StatCard from '@/shared/components/StatCard.vue'

const pos = usePosStore()
const auth = useAuthStore()
const actor = computed(() => auth.user?.name ?? 'Manager')

const showForm = ref(false)
const editing = ref<CashierAccount | null>(null)
const error = ref('')
const form = reactive({ name: '', email: '' })

const activeCount = computed(() => pos.cashiers.filter((cashier) => cashier.active).length)

function openCreate(): void {
  editing.value = null
  error.value = ''
  form.name = ''
  form.email = ''
  showForm.value = true
}

function openEdit(cashier: CashierAccount): void {
  editing.value = cashier
  error.value = ''
  form.name = cashier.name
  form.email = cashier.email
  showForm.value = true
}

function save(): void {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'Nama wajib diisi.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    error.value = 'Format email tidak valid.'
    return
  }
  const payload = { name: form.name.trim(), email: form.email.trim().toLowerCase() }
  if (editing.value) {
    pos.updateCashier(editing.value.id, payload, actor.value)
  } else {
    pos.addCashier(payload, actor.value)
  }
  showForm.value = false
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Kelola Akun Cashier"
      description="Akun cashier dipakai untuk login ke dashboard operasional."
    >
      <template #actions>
        <AppButton @click="openCreate">+ Tambah akun</AppButton>
      </template>
    </PageHeader>

    <section class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatCard label="Total akun" :value="String(pos.cashiers.length)" icon="👥" tone="primary" />
      <StatCard label="Akun aktif" :value="String(activeCount)" icon="✅" tone="success" />
      <StatCard
        label="Akun nonaktif"
        :value="String(pos.cashiers.length - activeCount)"
        icon="⏸️"
        tone="neutral"
      />
    </section>

    <section class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="th">Nama</th>
              <th class="th">Email</th>
              <th class="th">Dibuat</th>
              <th class="th">Status</th>
              <th class="th text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cashier in pos.cashiers" :key="cashier.id">
              <td class="td font-semibold">{{ cashier.name }}</td>
              <td class="td text-muted">{{ cashier.email }}</td>
              <td class="td whitespace-nowrap text-muted">
                {{ formatDateTime(cashier.createdAt) }}
              </td>
              <td class="td">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="cashier.active"
                  :aria-label="`Status akun ${cashier.name}`"
                  :class="[
                    'flex h-6 w-10 items-center rounded-full p-1 transition-colors',
                    cashier.active ? 'bg-success' : 'bg-line',
                  ]"
                  @click="pos.toggleCashier(cashier.id, actor)"
                >
                  <span
                    :class="[
                      'block size-4 rounded-full bg-white shadow transition-transform',
                      cashier.active ? 'translate-x-4' : 'translate-x-0',
                    ]"
                  />
                </button>
              </td>
              <td class="td">
                <div class="flex justify-end gap-1">
                  <AppButton variant="secondary" @click="openEdit(cashier)">Edit</AppButton>
                  <AppButton variant="ghost" @click="pos.toggleCashier(cashier.id, actor)">
                    {{ cashier.active ? 'Nonaktifkan' : 'Aktifkan' }}
                  </AppButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <AppModal
      :open="showForm"
      :title="editing ? 'Edit akun cashier' : 'Tambah akun cashier'"
      description="Password tidak ditampilkan dan tidak disimpan pada mode demo."
      @close="showForm = false"
    >
      <form class="space-y-3" @submit.prevent="save">
        <label class="block">
          <span class="label">Nama lengkap</span>
          <input v-model="form.name" class="input" type="text" required />
        </label>
        <label class="block">
          <span class="label">Email</span>
          <input v-model="form.email" class="input" type="email" required />
        </label>
        <label v-if="!editing" class="block">
          <span class="label">Password awal</span>
          <input class="input" type="password" placeholder="Demo: tidak disimpan" />
        </label>
      </form>

      <p v-if="error" class="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
        {{ error }}
      </p>

      <template #footer>
        <AppButton variant="secondary" @click="showForm = false">Batal</AppButton>
        <AppButton @click="save">{{ editing ? 'Simpan perubahan' : 'Tambah akun' }}</AppButton>
      </template>
    </AppModal>
  </div>
</template>
