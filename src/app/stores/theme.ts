import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getStoredTheme, setStoredTheme } from '@/shared/utils/storage'

export type ThemeMode = 'light' | 'dark' | 'system'

const MODES: ThemeMode[] = ['light', 'dark', 'system']
const DEFAULT_MODE: ThemeMode = 'system'

const mediaQuery =
  typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)')

function parseMode(value: string | null): ThemeMode {
  return MODES.includes(value as ThemeMode) ? (value as ThemeMode) : DEFAULT_MODE
}

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(parseMode(getStoredTheme()))
  const systemPrefersDark = ref(mediaQuery?.matches ?? false)

  const resolvedMode = computed<'light' | 'dark'>(() =>
    mode.value === 'system' ? (systemPrefersDark.value ? 'dark' : 'light') : mode.value,
  )

  function apply(): void {
    if (typeof document === 'undefined') return
    document.documentElement.dataset['theme'] = resolvedMode.value
  }

  function setMode(next: ThemeMode): void {
    mode.value = next
    setStoredTheme(next)
    apply()
  }

  function cycle(): void {
    const index = MODES.indexOf(mode.value)
    setMode(MODES[(index + 1) % MODES.length] ?? DEFAULT_MODE)
  }

  /** Dipanggil sekali saat bootstrap: terapkan tema + ikuti perubahan system. */
  function install(): void {
    apply()
    setStoredTheme(mode.value)
    mediaQuery?.addEventListener('change', (event) => {
      systemPrefersDark.value = event.matches
      if (mode.value === 'system') apply()
    })
  }

  return { mode, resolvedMode, setMode, cycle, install }
})
