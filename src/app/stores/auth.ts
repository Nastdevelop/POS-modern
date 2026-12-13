import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { AuthUser, LoginCredentials, StaffRole } from '@/shared/types/auth'
import {
  clearSession,
  getAccessToken,
  getStoredUser,
  setAccessToken,
  setStoredUser,
} from '@/shared/utils/storage'

/** Scaffold: endpoint auth belum tersedia. Ganti isi fungsi ini saat API siap. */
const AUTH_NOT_READY =
  'Auth API belum terhubung. Hubungkan endpoint /auth/login sebelum memakai login.'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getAccessToken())
  const user = ref<AuthUser | null>(getStoredUser())

  if (token.value && !user.value) {
    token.value = null
    clearSession()
  }

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const role = computed<StaffRole | null>(() => user.value?.role ?? null)

  async function login(credentials: LoginCredentials): Promise<void> {
    void credentials
    throw new Error(AUTH_NOT_READY)
  }

  /** Mode demo: masuk tanpa backend agar seluruh UI bisa dijelajahi. */
  function loginDemo(role: StaffRole): void {
    const user: AuthUser =
      role === 'manager'
        ? { id: 'demo-manager', name: 'Manager Demo', email: 'manager@resto.id', role }
        : { id: 'demo-cashier', name: 'Siti Rahma', email: 'siti@resto.id', role }
    setSession('demo-session', user)
  }

  function setSession(nextToken: string, nextUser: AuthUser): void {
    token.value = nextToken
    user.value = nextUser
    setAccessToken(nextToken)
    setStoredUser(nextUser)
  }

  function logout(): void {
    token.value = null
    user.value = null
    clearSession()
  }

  return { token, user, isAuthenticated, role, login, loginDemo, setSession, logout }
})
