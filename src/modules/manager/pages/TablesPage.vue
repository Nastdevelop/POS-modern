<script setup lang="ts">
import { computed, ref } from 'vue'
import QRCode from 'qrcode'
import { usePosStore } from '@/app/stores/pos'
import { useAuthStore } from '@/app/stores/auth'
import type { CafeTable } from '@/shared/types/domain'
import PageHeader from '@/shared/components/PageHeader.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppModal from '@/shared/components/AppModal.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import QrCode from '@/shared/components/QrCode.vue'

const pos = usePosStore()
const auth = useAuthStore()
const actor = computed(() => auth.user?.name ?? 'Manager')

const preview = ref<CafeTable | null>(null)
const deleteTarget = ref<CafeTable | null>(null)
const copiedId = ref<string | null>(null)

function orderUrl(table: CafeTable): string {
  return `${window.location.origin}/order/${table.token}`
}

async function download(table: CafeTable): Promise<void> {
  const dataUrl = await QRCode.toDataURL(orderUrl(table), {
    width: 512,
    margin: 2,
    color: { dark: '#171923', light: '#ffffff' },
  })
  const anchor = document.createElement('a')
  anchor.href = dataUrl
  anchor.download = `qr-meja-${String(table.number).padStart(2, '0')}.png`
  anchor.click()
}

async function copyLink(table: CafeTable): Promise<void> {
  try {
    await navigator.clipboard.writeText(orderUrl(table))
    copiedId.value = table.id
    window.setTimeout(() => {
      if (copiedId.value === table.id) copiedId.value = null
    }, 1500)
  } catch {
    copiedId.value = null
  }
}

function addTable(): void {
  pos.addTable(actor.value)
}

function confirmDelete(): void {
  if (!deleteTarget.value) return
  pos.deleteTable(deleteTarget.value.id, actor.value)
  deleteTarget.value = null
}

function printQr(): void {
  window.print()
}
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Kelola Meja & QR"
      description="Setiap meja punya QR unik. QR mengarah ke halaman menu dengan token meja."
    >
      <template #actions>
        <AppButton @click="addTable">+ Tambah meja</AppButton>
      </template>
    </PageHeader>

    <section class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="table in pos.tables" :key="table.id" class="card flex flex-col gap-3 p-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-sm font-bold">Meja {{ table.number }}</h2>
            <p class="font-mono text-xs text-muted">{{ table.token }}</p>
          </div>
          <span
            :class="[
              'rounded-full px-2 py-0.5 text-xs font-semibold',
              table.active ? 'bg-success-soft text-success' : 'bg-surface-muted text-muted',
            ]"
          >
            {{ table.active ? 'Aktif' : 'Nonaktif' }}
          </span>
        </div>

        <div class="mx-auto rounded-lg border border-line bg-white p-2">
          <QrCode :value="orderUrl(table)" :size="132" />
        </div>

        <p class="truncate font-mono text-[11px] text-muted" :title="orderUrl(table)">
          {{ orderUrl(table) }}
        </p>

        <div class="flex flex-wrap gap-1">
          <AppButton variant="secondary" @click="preview = table">Preview</AppButton>
          <AppButton variant="secondary" @click="download(table)">Unduh PNG</AppButton>
          <AppButton variant="ghost" @click="copyLink(table)">
            {{ copiedId === table.id ? 'Tersalin!' : 'Salin link' }}
          </AppButton>
        </div>

        <div class="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
          <button
            type="button"
            role="switch"
            :aria-checked="table.active"
            :aria-label="`Status meja ${table.number}`"
            :class="[
              'flex h-6 w-10 items-center rounded-full p-1 transition-colors',
              table.active ? 'bg-success' : 'bg-line',
            ]"
            @click="pos.toggleTable(table.id, actor)"
          >
            <span
              :class="[
                'block size-4 rounded-full bg-white shadow transition-transform',
                table.active ? 'translate-x-4' : 'translate-x-0',
              ]"
            />
          </button>
          <button
            type="button"
            class="text-xs font-semibold text-danger"
            @click="deleteTarget = table"
          >
            Hapus meja
          </button>
        </div>
      </article>
    </section>

    <AppModal
      :open="Boolean(preview)"
      :title="`QR Meja ${preview?.number ?? ''}`"
      :description="preview ? orderUrl(preview) : undefined"
      @close="preview = null"
    >
      <div v-if="preview" class="flex flex-col items-center gap-3">
        <div class="print-area rounded-xl border border-line bg-white p-4">
          <p class="mb-2 text-center text-sm font-bold text-neutral-900">Restaurant POS</p>
          <QrCode :value="orderUrl(preview)" :size="220" />
          <p class="mt-2 text-center text-sm font-semibold text-neutral-900">
            Meja {{ preview.number }}
          </p>
          <p class="text-center text-xs text-neutral-500">Scan untuk melihat menu</p>
        </div>
        <p class="text-xs text-muted">Tempel QR ini di meja. Cetak atau unduh sesuai kebutuhan.</p>
      </div>
      <template #footer>
        <AppButton variant="secondary" @click="preview = null">Tutup</AppButton>
        <AppButton v-if="preview" variant="secondary" @click="download(preview)">
          Unduh PNG
        </AppButton>
        <AppButton @click="printQr">Cetak QR</AppButton>
      </template>
    </AppModal>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Hapus meja"
      :message="`Hapus meja ${deleteTarget?.number ?? ''}? Meja dengan pesanan aktif tidak dapat dihapus.`"
      confirm-label="Ya, hapus"
      danger
      @confirm="confirmDelete"
      @close="deleteTarget = null"
    />
  </div>
</template>
