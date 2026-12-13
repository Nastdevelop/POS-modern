import type { AuthUser } from '@/shared/types/auth'

const TOKEN_KEY = 'pos.auth.token'
const USER_KEY = 'pos.auth.user'
const THEME_KEY = 'pos.theme'

function storage(): Storage | null {
  return typeof window === 'undefined' ? null : window.localStorage
}

export function readString(key: string): string | null {
  try {
    return storage()?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function writeString(key: string, value: string): void {
  try {
    storage()?.setItem(key, value)
  } catch {
    /* storage penuh atau diblokir; abaikan */
  }
}

export function removeKey(key: string): void {
  try {
    storage()?.removeItem(key)
  } catch {
    /* abaikan */
  }
}

function readJson<T>(key: string): T | null {
  const raw = readString(key)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  writeString(key, JSON.stringify(value))
}

export function getAccessToken(): string | null {
  return readString(TOKEN_KEY)
}

export function setAccessToken(token: string): void {
  writeString(TOKEN_KEY, token)
}

export function getStoredUser(): AuthUser | null {
  return readJson<AuthUser>(USER_KEY)
}

export function setStoredUser(user: AuthUser): void {
  writeJson(USER_KEY, user)
}

export function clearSession(): void {
  removeKey(TOKEN_KEY)
  removeKey(USER_KEY)
}

export function getStoredTheme(): string | null {
  return readString(THEME_KEY)
}

export function setStoredTheme(theme: string): void {
  writeString(THEME_KEY, theme)
}
