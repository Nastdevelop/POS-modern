import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CartLine, MenuItem } from '@/shared/types/domain'

export const useCartStore = defineStore('cart', () => {
  const lines = ref<CartLine[]>([])
  const tableToken = ref<string | null>(null)

  const itemCount = computed(() => lines.value.reduce((total, line) => total + line.quantity, 0))
  const subtotal = computed(() =>
    lines.value.reduce((total, line) => total + line.price * line.quantity, 0),
  )
  const isEmpty = computed(() => lines.value.length === 0)

  function syncTable(token: string): void {
    if (tableToken.value === token) return
    tableToken.value = token
    lines.value = []
  }

  function add(item: MenuItem): void {
    const existing = lines.value.find((line) => line.menuItemId === item.id)
    if (existing) {
      existing.quantity += 1
      return
    }
    lines.value.push({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      emoji: item.emoji,
      quantity: 1,
    })
  }

  function increment(menuItemId: string): void {
    const line = lines.value.find((candidate) => candidate.menuItemId === menuItemId)
    if (line) line.quantity += 1
  }

  function decrement(menuItemId: string): void {
    const line = lines.value.find((candidate) => candidate.menuItemId === menuItemId)
    if (!line) return
    if (line.quantity <= 1) {
      remove(menuItemId)
      return
    }
    line.quantity -= 1
  }

  function remove(menuItemId: string): void {
    lines.value = lines.value.filter((line) => line.menuItemId !== menuItemId)
  }

  function clear(): void {
    lines.value = []
  }

  return {
    lines,
    tableToken,
    itemCount,
    subtotal,
    isEmpty,
    syncTable,
    add,
    increment,
    decrement,
    remove,
    clear,
  }
})
