<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePosStore } from '@/app/stores/pos'
import { formatDateTime } from '@/shared/utils/format'
import PageHeader from '@/shared/components/PageHeader.vue'

const pos = usePosStore()

const search = ref('')
const entity = ref('all')

const entityTypes = computed(() => [
  'all',
  ...new Set(pos.auditLogs.map((entry) => entry.entityType)),
])

const filtered = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return [...pos.auditLogs]
    .filter((entry) => {
      if (entity.value !== 'all' && entry.entityType !== entity.value) return false
      if (!keyword) return true
      return (
        entry.actor.toLowerCase().includes(keyword) ||
        entry.action.toLowerCase().includes(keyword) ||
        entry.entityId.toLowerCase().includes(keyword) ||
        entry.summary.toLowerCase().includes(keyword)
      )
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})
</script>

<template>
  <div class="space-y-5">
    <PageHeader
      title="Audit Log"
      description="Jejak aktivitas penting: actor, aksi, objek, ringkasan, dan waktu server."
    />

    <section class="card flex flex-wrap gap-2 p-4">
      <input
        v-model="search"
        class="input max-w-sm"
        type="search"
        placeholder="Cari actor, aksi, atau objek…"
      />
      <select v-model="entity" class="select max-w-xs" aria-label="Filter tipe objek">
        <option v-for="type in entityTypes" :key="type" :value="type">
          {{ type === 'all' ? 'Semua objek' : type }}
        </option>
      </select>
      <p class="ml-auto self-center text-xs text-muted">{{ filtered.length }} entri</p>
    </section>

    <section class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table">
          <thead>
            <tr>
              <th class="th">Waktu</th>
              <th class="th">Actor</th>
              <th class="th">Aksi</th>
              <th class="th">Objek</th>
              <th class="th">Ringkasan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in filtered" :key="entry.id">
              <td class="td whitespace-nowrap text-muted">{{ formatDateTime(entry.createdAt) }}</td>
              <td class="td font-medium">{{ entry.actor }}</td>
              <td class="td">
                <code class="rounded bg-surface-muted px-1.5 py-0.5 text-xs text-muted">
                  {{ entry.action }}
                </code>
              </td>
              <td class="td">
                <span class="text-xs font-semibold">{{ entry.entityType }}</span>
                <span class="block font-mono text-[11px] text-muted">{{ entry.entityId }}</span>
              </td>
              <td class="td text-muted">{{ entry.summary }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="filtered.length === 0" class="p-8 text-center text-sm text-muted">
        Tidak ada aktivitas yang cocok.
      </p>
    </section>
  </div>
</template>
