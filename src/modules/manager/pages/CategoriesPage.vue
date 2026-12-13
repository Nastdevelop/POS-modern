<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import type { Category } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppModal from '@/shared/components/AppModal.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'

const pos = usePosStore()
const auth = useAuthStore()
const actor = computed(() => auth.user?.name ?? 'Manager')

const showForm = ref(false)
const editing = ref<Category | null>(null)
const deleteTarget = ref<Category | null>(null)
const error = ref('')

const form = reactive({ name: '', description: '' })

function openCreate(): void {
  editing.value = null
  error.value = ''
  form.name = ''
  form.description = ''
  showForm.value = true
}

function openEdit(category: Category): void {
  editing.value = category
  error.value = ''
  form.name = category.name
  form.description = category.description
  showForm.value = true
}

function save(): void {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'Nama kategori wajib diisi.'
    return
  }
  const payload = { name: form.name.trim(), description: form.description.trim() }
  if (editing.value) {
    pos.updateCategory(editing.value.id, payload, actor.value)
  } else {
    pos.addCategory(payload, actor.value)
  }
  showForm.value = false
}

function confirmDelete(): void {
  if (!deleteTarget.value) return
  const removed = pos.deleteCategory(deleteTarget.value.id, actor.value)
  if (!removed) error.value = 'Kategori masih memiliki menu dan tidak bisa dihapus.'
  deleteTarget.value = null
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Kelola Kategori"
      description="Kategori dipakai untuk mengelompokkan menu di halaman customer."
    >
      <template #actions>
        <AppButton @click="openCreate">+ Tambah kategori</AppButton>
      </template>
    </PageHeader>

    <p v-if="error" class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
      {{ error }}
    </p>

    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="category in pos.categories"
        :key="category.id"
        class="card flex flex-col gap-2 p-4"
      >
        <div class="flex items-start justify-between gap-2">
          <h2 class="text-sm font-bold">{{ category.name }}</h2>
          <span class="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-muted">
            {{ pos.categoryItemCount(category.id) }} menu
          </span>
        </div>
        <p class="text-sm text-muted">{{ category.description || 'Tanpa deskripsi' }}</p>
        <div class="mt-auto flex gap-1 pt-2">
          <AppButton variant="secondary" @click="openEdit(category)">Edit</AppButton>
          <AppButton
            variant="ghost"
            :disabled="pos.categoryItemCount(category.id) > 0"
            :title="pos.categoryItemCount(category.id) > 0 ? 'Kategori masih memiliki menu' : 'Hapus kategori'"
            @click="deleteTarget = category"
          >
            Hapus
          </AppButton>
        </div>
      </article>
    </section>

    <AppModal
      :open="showForm"
      :title="editing ? 'Edit kategori' : 'Tambah kategori'"
      @close="showForm = false"
    >
      <form class="space-y-3" @submit.prevent="save">
        <label class="block">
          <span class="label">Nama kategori</span>
          <input v-model="form.name" class="input" type="text" required />
        </label>
        <label class="block">
          <span class="label">Deskripsi</span>
          <textarea v-model="form.description" class="textarea" />
        </label>
      </form>

      <p v-if="error" class="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
        {{ error }}
      </p>

      <template #footer>
        <AppButton variant="secondary" @click="showForm = false">Batal</AppButton>
        <AppButton @click="save">{{ editing ? 'Simpan perubahan' : 'Tambah kategori' }}</AppButton>
      </template>
    </AppModal>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Hapus kategori"
      :message="`Hapus kategori ${deleteTarget?.name ?? ''}? Tindakan ini tercatat di audit log.`"
      confirm-label="Ya, hapus"
      danger
      @confirm="confirmDelete"
      @close="deleteTarget = null"
    />
  </div>
</template>
