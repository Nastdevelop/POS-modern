<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import { formatMoney } from '@/shared/utils/format'
import type { MenuItem } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppModal from '@/shared/components/AppModal.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'

const pos = usePosStore()
const auth = useAuthStore()
const actor = computed(() => auth.user?.name ?? 'Manager')

const search = ref('')
const categoryId = ref('all')
const showForm = ref(false)
const editing = ref<MenuItem | null>(null)
const deleteTarget = ref<MenuItem | null>(null)
const formError = ref('')

const form = reactive({
  name: '',
  categoryId: '',
  price: '',
  description: '',
  emoji: '🍽️',
  available: true,
})

const categories = computed(() => pos.categories)

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return pos.menuItems.filter((item) => {
    if (categoryId.value !== 'all' && item.categoryId !== categoryId.value) return false
    if (!keyword) return true
    return item.name.toLowerCase().includes(keyword)
  })
})

function openCreate(): void {
  editing.value = null
  formError.value = ''
  Object.assign(form, {
    name: '',
    categoryId: pos.categories[0]?.id ?? '',
    price: '',
    description: '',
    emoji: '🍽️',
    available: true,
  })
  showForm.value = true
}

function openEdit(item: MenuItem): void {
  editing.value = item
  formError.value = ''
  Object.assign(form, {
    name: item.name,
    categoryId: item.categoryId,
    price: String(item.price),
    description: item.description,
    emoji: item.emoji,
    available: item.available,
  })
  showForm.value = true
}

function save(): void {
  formError.value = ''
  const price = Number(form.price)
  if (!form.name.trim()) {
    formError.value = 'Nama menu wajib diisi.'
    return
  }
  if (!form.categoryId) {
    formError.value = 'Pilih kategori.'
    return
  }
  if (!Number.isFinite(price) || price <= 0) {
    formError.value = 'Harga harus lebih dari nol.'
    return
  }

  const payload = {
    name: form.name.trim(),
    categoryId: form.categoryId,
    price,
    description: form.description.trim(),
    emoji: form.emoji.trim() || '🍽️',
    available: form.available,
  }

  if (editing.value) {
    pos.updateMenuItem(editing.value.id, payload, actor.value)
  } else {
    pos.addMenuItem(payload, actor.value)
  }
  showForm.value = false
}

function confirmDelete(): void {
  if (!deleteTarget.value) return
  pos.deleteMenuItem(deleteTarget.value.id, actor.value)
  deleteTarget.value = null
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Kelola Menu"
      description="Tambah, ubah, dan atur ketersediaan menu. Perubahan langsung terlihat di halaman customer."
    >
      <template #actions>
        <AppButton @click="openCreate">+ Tambah menu</AppButton>
      </template>
    </PageHeader>

    <section class="card flex flex-wrap gap-2 p-4">
      <input v-model="search" class="input max-w-xs" type="search" placeholder="Cari menu…" />
      <select v-model="categoryId" class="select max-w-xs" aria-label="Filter kategori">
        <option value="all">Semua kategori</option>
        <option v-for="category in categories" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
      <p class="ml-auto self-center text-xs text-muted">{{ filtered.length }} menu</p>
    </section>

    <section class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="th">Menu</th>
              <th class="th">Kategori</th>
              <th class="th">Harga</th>
              <th class="th">Tersedia</th>
              <th class="th text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filtered" :key="item.id">
              <td class="td">
                <div class="flex items-center gap-2">
                  <span class="grid size-9 place-items-center rounded-lg bg-surface-muted text-lg">
                    {{ item.emoji }}
                  </span>
                  <span class="min-w-0">
                    <span class="block font-semibold">{{ item.name }}</span>
                    <span class="block max-w-xs truncate text-xs text-muted">
                      {{ item.description }}
                    </span>
                  </span>
                </div>
              </td>
              <td class="td text-muted">{{ pos.categoryName(item.categoryId) }}</td>
              <td class="td font-semibold">{{ formatMoney(item.price) }}</td>
              <td class="td">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="item.available"
                  :aria-label="`Ketersediaan ${item.name}`"
                  :class="[
                    'flex h-6 w-10 items-center rounded-full p-1 transition-colors',
                    item.available ? 'bg-success' : 'bg-line',
                  ]"
                  @click="pos.toggleMenuAvailability(item.id, actor)"
                >
                  <span
                    :class="[
                      'block size-4 rounded-full bg-white shadow transition-transform',
                      item.available ? 'translate-x-4' : 'translate-x-0',
                    ]"
                  />
                </button>
              </td>
              <td class="td">
                <div class="flex justify-end gap-1">
                  <AppButton variant="secondary" @click="openEdit(item)">Edit</AppButton>
                  <AppButton variant="ghost" @click="deleteTarget = item">Hapus</AppButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="filtered.length === 0" class="p-8 text-center text-sm text-muted">
        Tidak ada menu yang cocok.
      </p>
    </section>

    <AppModal
      :open="showForm"
      :title="editing ? 'Edit menu' : 'Tambah menu'"
      description="Harga dan ketersediaan dipakai saat customer membuat pesanan."
      @close="showForm = false"
    >
      <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="save">
        <label class="block sm:col-span-2">
          <span class="label">Nama menu</span>
          <input v-model="form.name" class="input" type="text" required />
        </label>
        <label class="block">
          <span class="label">Kategori</span>
          <select v-model="form.categoryId" class="select" required>
            <option value="" disabled>Pilih kategori</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="label">Harga</span>
          <input v-model="form.price" class="input" type="number" min="1" step="1000" required />
        </label>
        <label class="block">
          <span class="label">Emoji</span>
          <input v-model="form.emoji" class="input" type="text" maxlength="4" />
        </label>
        <label class="flex items-end gap-2 pb-2">
          <input v-model="form.available" class="size-4 accent-primary" type="checkbox" />
          <span class="text-sm font-medium">Tersedia untuk dipesan</span>
        </label>
        <label class="block sm:col-span-2">
          <span class="label">Deskripsi</span>
          <textarea v-model="form.description" class="textarea" />
        </label>
      </form>

      <p v-if="formError" class="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
        {{ formError }}
      </p>

      <template #footer>
        <AppButton variant="secondary" @click="showForm = false">Batal</AppButton>
        <AppButton @click="save">{{ editing ? 'Simpan perubahan' : 'Tambah menu' }}</AppButton>
      </template>
    </AppModal>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Hapus menu"
      :message="`Hapus ${deleteTarget?.name ?? 'menu ini'}? Riwayat order lama tetap menyimpan snapshot nama dan harga.`"
      confirm-label="Ya, hapus"
      danger
      @confirm="confirmDelete"
      @close="deleteTarget = null"
    />
  </div>
</template>
