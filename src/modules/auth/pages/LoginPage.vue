<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { roleHome } from '@/app/navigation'
import { useAuthStore } from '@/app/stores/auth'
import type { StaffRole } from '@/shared/types/auth'
import AppButton from '@/shared/components/AppButton.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function onSubmit(): Promise<void> {
  error.value = ''
  submitting.value = true
  try {
    await auth.login({ email: email.value, password: password.value })
    await router.replace(readRedirect() ?? { name: roleHome(auth.role) })
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Login gagal.'
  } finally {
    submitting.value = false
  }
}

function loginAs(role: StaffRole): void {
  auth.loginDemo(role)
  void router.replace(readRedirect() ?? { name: roleHome(role) })
}

function readRedirect(): string | null {
  const redirect = route.query['redirect']
  if (typeof redirect !== 'string') return null
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return null
  return redirect
}
</script>

<template>
  <section class="card mt-2 w-full space-y-6 p-6">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold">Login Staff</h1>
      <p class="text-sm text-muted">Masuk untuk mengakses dashboard cashier atau manager.</p>
    </div>

    <form class="space-y-4" @submit.prevent="onSubmit">
      <label class="block">
        <span class="label">Email</span>
        <input v-model="email" class="input" type="email" autocomplete="username" required />
      </label>

      <label class="block">
        <span class="label">Password</span>
        <input
          v-model="password"
          class="input"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>

      <p
        v-if="error"
        class="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
        role="alert"
      >
        {{ error }}
      </p>

      <AppButton type="submit" block :disabled="submitting">
        {{ submitting ? 'Memproses…' : 'Masuk' }}
      </AppButton>
    </form>

    <div class="space-y-3 border-t border-line pt-5">
      <div>
        <p class="text-sm font-semibold">Mode demo</p>
        <p class="text-xs text-muted">
          Backend belum terhubung. Masuk sebagai demo untuk menjelajahi seluruh UI.
        </p>
      </div>
      <div class="grid gap-2 sm:grid-cols-2">
        <AppButton variant="secondary" @click="loginAs('cashier')">Masuk sebagai Cashier</AppButton>
        <AppButton variant="secondary" @click="loginAs('manager')">Masuk sebagai Manager</AppButton>
      </div>
    </div>
  </section>
</template>
