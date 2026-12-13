<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { staffNavigation } from '@/app/navigation'
import { useAuthStore } from '@/app/stores/auth'
import AppButton from '@/shared/components/AppButton.vue'
import ThemeToggle from '@/shared/components/ThemeToggle.vue'

const auth = useAuthStore()
const router = useRouter()

const navigation = computed(() => (auth.role ? staffNavigation[auth.role] : []))
const roleLabel = computed(() => (auth.role === 'manager' ? 'Manager' : 'Cashier'))

async function onLogout(): Promise<void> {
  auth.logout()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <div class="grid min-h-full grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside
      class="flex flex-col gap-6 border-b border-line bg-surface p-4 lg:border-b-0 lg:border-r lg:p-5"
    >
      <div class="flex items-center gap-3">
        <span
          class="grid size-9 place-items-center rounded-lg bg-primary text-[11px] font-extrabold text-white"
        >
          POS
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-bold">Restaurant POS</p>
          <p class="text-xs text-muted">{{ roleLabel }}</p>
        </div>
      </div>

      <nav class="flex flex-1 flex-row flex-wrap gap-1 lg:flex-col" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          :to="{ name: item.name }"
          class="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-muted hover:no-underline"
          active-class="bg-primary-soft font-semibold text-primary"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="flex flex-col gap-1 border-t border-line pt-4">
        <p class="truncate text-sm font-semibold">{{ auth.user?.name ?? 'Staf' }}</p>
        <p class="truncate text-xs text-muted">{{ auth.user?.email ?? '—' }}</p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <ThemeToggle />
          <AppButton variant="secondary" @click="onLogout">Keluar</AppButton>
        </div>
      </div>
    </aside>

    <main class="min-w-0 p-4 lg:p-8">
      <RouterView />
    </main>
  </div>
</template>
