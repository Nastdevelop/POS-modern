import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  AuditEntry,
  CafeTable,
  CartLine,
  CashEntry,
  CashEntryType,
  CashierAccount,
  Category,
  CreateOrderInput,
  MenuItem,
  Order,
  OrderSource,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/types/domain'

interface SeedOrder {
  code: string
  source: OrderSource
  type: OrderType
  table?: number
  lines: Array<[string, number]>
  method: PaymentMethod
  paymentStatus: PaymentStatus
  status: OrderStatus
  createdAt: string
  paidAt?: string
  cashierName?: string
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

function daysAgo(days: number, hour = 12, minute = 0): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

let sequence = 2000
function nextId(prefix: string): string {
  sequence += 1
  return `${prefix}-${sequence}`
}

let orderCounter = 1060
function nextOrderCode(): string {
  orderCounter += 1
  return `A-${orderCounter}`
}

export const usePosStore = defineStore('pos', () => {
  /* ------------------------------- Master data ------------------------------ */

  const categories = ref<Category[]>([
    { id: 'cat-coffee', name: 'Coffee', description: 'Espresso based & manual brew', active: true },
    { id: 'cat-noncoffee', name: 'Non-Coffee', description: 'Tea, chocolate, dan lainnya', active: true },
    { id: 'cat-main', name: 'Main Course', description: 'Makanan utama', active: true },
    { id: 'cat-snack', name: 'Snack & Dessert', description: 'Camilan dan hidangan penutup', active: true },
  ])

  const menuItems = ref<MenuItem[]>([
    { id: 'menu-espresso', categoryId: 'cat-coffee', name: 'Espresso', description: 'Double shot, 30 ml', price: 22000, emoji: '☕', available: true },
    { id: 'menu-americano', categoryId: 'cat-coffee', name: 'Americano', description: 'Espresso + air panas', price: 25000, emoji: '☕', available: true },
    { id: 'menu-cappuccino', categoryId: 'cat-coffee', name: 'Cappuccino', description: 'Espresso, susu, foam tebal', price: 32000, emoji: '☕', available: true },
    { id: 'menu-latte', categoryId: 'cat-coffee', name: 'Caffè Latte', description: 'Espresso + susu steamed', price: 33000, emoji: '🥛', available: true },
    { id: 'menu-v60', categoryId: 'cat-coffee', name: 'V60 Manual Brew', description: 'Single origin, pilih beans', price: 38000, emoji: '🫖', available: true },
    { id: 'menu-kopsu', categoryId: 'cat-coffee', name: 'Kopi Susu Gula Aren', description: 'Signature, es batu', price: 28000, emoji: '🧋', available: true },
    { id: 'menu-matcha', categoryId: 'cat-noncoffee', name: 'Matcha Latte', description: 'Matcha Jepang + susu', price: 35000, emoji: '🍵', available: true },
    { id: 'menu-choco', categoryId: 'cat-noncoffee', name: 'Chocolate', description: 'Dark chocolate hangat/dingin', price: 30000, emoji: '🍫', available: true },
    { id: 'menu-lemontea', categoryId: 'cat-noncoffee', name: 'Lemon Tea', description: 'Teh + lemon segar', price: 22000, emoji: '🍋', available: true },
    { id: 'menu-nasgor', categoryId: 'cat-main', name: 'Nasi Goreng Kampung', description: 'Telur, ayam, kerupuk', price: 45000, emoji: '🍚', available: true },
    { id: 'menu-miegor', categoryId: 'cat-main', name: 'Mie Goreng Spesial', description: 'Sayur, telur, ayam', price: 42000, emoji: '🍜', available: true },
    { id: 'menu-geprek', categoryId: 'cat-main', name: 'Ayam Geprek Sambal Matah', description: 'Ayam crispy + sambal matah', price: 48000, emoji: '🍗', available: false },
    { id: 'menu-burger', categoryId: 'cat-main', name: 'Beef Burger', description: 'Patty sapi, keju, kentang', price: 55000, emoji: '🍔', available: true },
    { id: 'menu-fries', categoryId: 'cat-snack', name: 'Kentang Goreng', description: 'Saus tomat & mayo', price: 25000, emoji: '🍟', available: true },
    { id: 'menu-pisang', categoryId: 'cat-snack', name: 'Pisang Goreng Keju', description: 'Pisang, keju, susu', price: 28000, emoji: '🍌', available: true },
    { id: 'menu-croissant', categoryId: 'cat-snack', name: 'Croissant Butter', description: 'Butter Prancis', price: 26000, emoji: '🥐', available: true },
  ])

  const tables = ref<CafeTable[]>(
    Array.from({ length: 8 }, (_, index) => {
      const number = index + 1
      return {
        id: `table-${number}`,
        number,
        token: `table-0${number}`,
        active: number !== 8,
      }
    }),
  )

  const cashiers = ref<CashierAccount[]>([
    { id: 'cashier-1', name: 'Siti Rahma', email: 'siti@resto.id', active: true, createdAt: daysAgo(120) },
    { id: 'cashier-2', name: 'Budi Santoso', email: 'budi@resto.id', active: true, createdAt: daysAgo(90) },
    { id: 'cashier-3', name: 'Rina Marlina', email: 'rina@resto.id', active: false, createdAt: daysAgo(60) },
  ])

  /* --------------------------------- Orders --------------------------------- */

  function tableByNumber(number: number): CafeTable | undefined {
    return tables.value.find((table) => table.number === number)
  }

  function buildOrder(seed: SeedOrder): Order {
    const items = seed.lines.flatMap(([menuItemId, quantity]) => {
      const menu = menuItems.value.find((item) => item.id === menuItemId)
      if (!menu) return []
      return [
        {
          id: nextId('oi'),
          menuItemId: menu.id,
          name: menu.name,
          price: menu.price,
          quantity,
          emoji: menu.emoji,
        },
      ]
    })

    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
    const table = seed.table ? tableByNumber(seed.table) : undefined

    return {
      id: nextId('order'),
      code: seed.code,
      source: seed.source,
      type: seed.type,
      tableId: table?.id,
      tableNumber: table?.number,
      items,
      subtotal,
      total: subtotal,
      paymentMethod: seed.method,
      paymentStatus: seed.paymentStatus,
      status: seed.status,
      createdAt: seed.createdAt,
      paidAt: seed.paidAt,
      cashierName: seed.cashierName,
    }
  }

  const orders = ref<Order[]>([
    buildOrder({ code: 'A-1051', source: 'QR', type: 'Dine-in', table: 3, lines: [['menu-cappuccino', 2], ['menu-croissant', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Cooking', createdAt: hoursAgo(1.2), paidAt: hoursAgo(1.1), cashierName: 'Siti Rahma' }),
    buildOrder({ code: 'A-1052', source: 'QR', type: 'Dine-in', table: 5, lines: [['menu-matcha', 1], ['menu-fries', 1]], method: 'Payment Gateway', paymentStatus: 'Pending', status: 'Pending', createdAt: hoursAgo(0.6) }),
    buildOrder({ code: 'A-1053', source: 'Manual', type: 'Takeaway', lines: [['menu-nasgor', 2], ['menu-lemontea', 2]], method: 'Cash', paymentStatus: 'Paid', status: 'Ready', createdAt: hoursAgo(0.9), paidAt: hoursAgo(0.85), cashierName: 'Budi Santoso' }),
    buildOrder({ code: 'A-1054', source: 'Manual', type: 'Dine-in', table: 2, lines: [['menu-kopsu', 2], ['menu-pisang', 2]], method: 'Cash', paymentStatus: 'Pending', status: 'Pending', createdAt: hoursAgo(0.4), cashierName: 'Siti Rahma' }),
    buildOrder({ code: 'A-1055', source: 'QR', type: 'Dine-in', table: 1, lines: [['menu-latte', 1], ['menu-croissant', 1]], method: 'Payment Gateway', paymentStatus: 'Paid', status: 'Completed', createdAt: hoursAgo(3.2), paidAt: hoursAgo(3.1) }),
    buildOrder({ code: 'A-1056', source: 'Manual', type: 'Takeaway', lines: [['menu-americano', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Cooking', createdAt: hoursAgo(0.3), paidAt: hoursAgo(0.28), cashierName: 'Budi Santoso' }),
    buildOrder({ code: 'A-1050', source: 'QR', type: 'Dine-in', table: 6, lines: [['menu-nasgor', 1], ['menu-espresso', 2]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(1, 19, 20), paidAt: daysAgo(1, 19, 25), cashierName: 'Siti Rahma' }),
    buildOrder({ code: 'A-1049', source: 'Manual', type: 'Takeaway', lines: [['menu-burger', 1], ['menu-fries', 1]], method: 'Payment Gateway', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(1, 12, 40), paidAt: daysAgo(1, 12, 42) }),
    buildOrder({ code: 'A-1048', source: 'QR', type: 'Dine-in', table: 4, lines: [['menu-v60', 2], ['menu-choco', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(2, 15, 10), paidAt: daysAgo(2, 15, 14), cashierName: 'Budi Santoso' }),
    buildOrder({ code: 'A-1047', source: 'Manual', type: 'Takeaway', lines: [['menu-miegor', 1]], method: 'Payment Gateway', paymentStatus: 'Expired', status: 'Cancelled', createdAt: daysAgo(2, 11, 5) }),
    buildOrder({ code: 'A-1046', source: 'QR', type: 'Dine-in', table: 2, lines: [['menu-geprek', 1], ['menu-lemontea', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(3, 18, 30), paidAt: daysAgo(3, 18, 33), cashierName: 'Siti Rahma' }),
    buildOrder({ code: 'A-1045', source: 'Manual', type: 'Dine-in', table: 7, lines: [['menu-kopsu', 3]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(3, 13, 15), paidAt: daysAgo(3, 13, 18), cashierName: 'Budi Santoso' }),
    buildOrder({ code: 'A-1044', source: 'QR', type: 'Dine-in', table: 6, lines: [['menu-latte', 2], ['menu-croissant', 2]], method: 'Payment Gateway', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(4, 10, 0), paidAt: daysAgo(4, 10, 3) }),
    buildOrder({ code: 'A-1043', source: 'Manual', type: 'Takeaway', lines: [['menu-nasgor', 1], ['menu-americano', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(5, 20, 10), paidAt: daysAgo(5, 20, 12), cashierName: 'Siti Rahma' }),
    buildOrder({ code: 'A-1042', source: 'QR', type: 'Dine-in', table: 3, lines: [['menu-matcha', 2], ['menu-fries', 1]], method: 'Payment Gateway', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(6, 16, 45), paidAt: daysAgo(6, 16, 47) }),
    buildOrder({ code: 'A-1041', source: 'Manual', type: 'Takeaway', lines: [['menu-burger', 1], ['menu-choco', 1]], method: 'Cash', paymentStatus: 'Paid', status: 'Completed', createdAt: daysAgo(6, 12, 20), paidAt: daysAgo(6, 12, 22), cashierName: 'Budi Santoso' }),
  ])

  /* --------------------------------- Cash ---------------------------------- */

  const cashEntries = ref<CashEntry[]>([
    { id: nextId('cash'), type: 'Income', amount: 300_000, note: 'Modal awal kas pagi', createdBy: 'Siti Rahma', createdAt: hoursAgo(8) },
    { id: nextId('cash'), type: 'Expense', amount: 45_000, note: 'Beli gas dan air minum', createdBy: 'Siti Rahma', createdAt: hoursAgo(5) },
    { id: nextId('cash'), type: 'Income', amount: 150_000, note: 'Setoran kasir shift pagi', createdBy: 'Budi Santoso', createdAt: hoursAgo(2) },
    { id: nextId('cash'), type: 'Expense', amount: 25_000, note: 'Parkir dan kebersihan', createdBy: 'Budi Santoso', createdAt: hoursAgo(1) },
  ])

  /* --------------------------------- Audit --------------------------------- */

  const auditLogs = ref<AuditEntry[]>([
    { id: nextId('audit'), actor: 'Siti Rahma', action: 'payment.confirmed', entityType: 'Order', entityId: 'A-1051', summary: 'Pembayaran Cash dikonfirmasi untuk order A-1051', createdAt: hoursAgo(1.1) },
    { id: nextId('audit'), actor: 'Budi Santoso', action: 'order.created', entityType: 'Order', entityId: 'A-1056', summary: 'Order manual Takeaway dibuat', createdAt: hoursAgo(0.3) },
    { id: nextId('audit'), actor: 'Siti Rahma', action: 'cash.created', entityType: 'CashEntry', entityId: 'cash-2002', summary: 'Kas keluar Rp45.000 (beli gas dan air minum)', createdAt: hoursAgo(5) },
    { id: nextId('audit'), actor: 'Manager Demo', action: 'menu.updated', entityType: 'MenuItem', entityId: 'menu-geprek', summary: 'Ketersediaan Ayam Geprek Sambal Matah dinonaktifkan', createdAt: hoursAgo(6) },
    { id: nextId('audit'), actor: 'Manager Demo', action: 'cashier.created', entityType: 'CashierAccount', entityId: 'cashier-3', summary: 'Akun cashier Rina Marlina dibuat', createdAt: daysAgo(60) },
  ])

  /* -------------------------------- Helpers -------------------------------- */

  function pushAudit(
    actor: string,
    action: string,
    entityType: string,
    entityId: string,
    summary: string,
  ): void {
    auditLogs.value.unshift({
      id: nextId('audit'),
      actor,
      action,
      entityType,
      entityId,
      summary,
      createdAt: new Date().toISOString(),
    })
  }

  function findOrder(id: string): Order | undefined {
    return orders.value.find((order) => order.id === id || order.code === id)
  }

  /* ------------------------------ Order actions ---------------------------- */

  function createOrder(input: CreateOrderInput): Order | null {
    if (input.items.length === 0) return null
    if (input.type === 'Dine-in' && !input.tableId) return null

    const table = input.tableId
      ? tables.value.find((candidate) => candidate.id === input.tableId)
      : undefined

    const items = input.items.map((line) => ({
      id: nextId('oi'),
      menuItemId: line.menuItemId,
      name: line.name,
      price: line.price,
      quantity: line.quantity,
      emoji: line.emoji,
    }))

    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)

    const order: Order = {
      id: nextId('order'),
      code: nextOrderCode(),
      source: input.source,
      type: input.type,
      tableId: table?.id,
      tableNumber: table?.number,
      items,
      subtotal,
      total: subtotal,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'Pending',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }

    orders.value.unshift(order)
    pushAudit(
      input.actor,
      'order.created',
      'Order',
      order.code,
      `Order ${input.source} ${input.type} dibuat (${input.paymentMethod})`,
    )
    return order
  }

  function confirmCashPayment(orderId: string, actor: string): void {
    const order = findOrder(orderId)
    if (!order || order.paymentMethod !== 'Cash' || order.paymentStatus !== 'Pending') return

    order.paymentStatus = 'Paid'
    order.status = 'Cooking'
    order.paidAt = new Date().toISOString()
    order.cashierName = actor
    pushAudit(actor, 'payment.confirmed', 'Order', order.code, `Pembayaran Cash dikonfirmasi untuk ${order.code}`)
  }

  function markGatewayPaid(orderId: string): void {
    const order = findOrder(orderId)
    if (!order || order.paymentMethod !== 'Payment Gateway' || order.paymentStatus !== 'Pending') return

    order.paymentStatus = 'Paid'
    order.status = 'Cooking'
    order.paidAt = new Date().toISOString()
    pushAudit('Gateway Webhook (demo)', 'payment.paid', 'Order', order.code, `Webhook demo menandai ${order.code} Paid`)
  }

  function setOrderStatus(orderId: string, status: OrderStatus, actor: string): void {
    const order = findOrder(orderId)
    if (!order) return
    order.status = status
    pushAudit(actor, 'order.status_changed', 'Order', order.code, `Status ${order.code} menjadi ${status}`)
  }

  function cancelOrder(orderId: string, actor: string): void {
    const order = findOrder(orderId)
    if (!order || order.status === 'Completed' || order.status === 'Cancelled') return
    order.status = 'Cancelled'
    if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded'
    pushAudit(actor, 'order.cancelled', 'Order', order.code, `Order ${order.code} dibatalkan`)
  }

  function recordReprint(orderId: string, actor: string): void {
    const order = findOrder(orderId)
    if (!order) return
    pushAudit(actor, 'receipt.reprinted', 'Order', order.code, `Struk ${order.code} dicetak ulang`)
  }

  /* ------------------------------ Cash actions ----------------------------- */

  function addCashEntry(input: {
    type: CashEntryType
    amount: number
    note: string
    createdBy: string
  }): CashEntry | null {
    if (!Number.isFinite(input.amount) || input.amount <= 0) return null
    if (!input.note.trim()) return null
    const entry: CashEntry = {
      id: nextId('cash'),
      type: input.type,
      amount: input.amount,
      note: input.note.trim(),
      createdBy: input.createdBy,
      createdAt: new Date().toISOString(),
    }
    cashEntries.value.unshift(entry)
    pushAudit(
      entry.createdBy,
      'cash.created',
      'CashEntry',
      entry.id,
      `Kas ${entry.type === 'Income' ? 'masuk' : 'keluar'} ${formatCashAmount(entry.amount)} (${entry.note})`,
    )
    return entry
  }

  function formatCashAmount(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  /* ------------------------------- Master CRUD ----------------------------- */

  function addCategory(input: Pick<Category, 'name' | 'description'>, actor: string): Category {
    const category: Category = { id: nextId('cat'), active: true, ...input }
    categories.value.push(category)
    pushAudit(actor, 'category.created', 'Category', category.id, `Kategori ${category.name} dibuat`)
    return category
  }

  function updateCategory(id: string, input: Pick<Category, 'name' | 'description'>, actor: string): void {
    const category = categories.value.find((candidate) => candidate.id === id)
    if (!category) return
    category.name = input.name
    category.description = input.description
    pushAudit(actor, 'category.updated', 'Category', category.id, `Kategori ${category.name} diubah`)
  }

  function deleteCategory(id: string, actor: string): boolean {
    if (menuItems.value.some((item) => item.categoryId === id)) return false
    const category = categories.value.find((candidate) => candidate.id === id)
    if (!category) return false
    categories.value = categories.value.filter((candidate) => candidate.id !== id)
    pushAudit(actor, 'category.deleted', 'Category', category.id, `Kategori ${category.name} dihapus`)
    return true
  }

  function addMenuItem(input: Omit<MenuItem, 'id'>, actor: string): MenuItem {
    const item: MenuItem = { id: nextId('menu'), ...input }
    menuItems.value.push(item)
    pushAudit(actor, 'menu.created', 'MenuItem', item.id, `Menu ${item.name} ditambahkan`)
    return item
  }

  function updateMenuItem(id: string, input: Omit<MenuItem, 'id'>, actor: string): void {
    const item = menuItems.value.find((candidate) => candidate.id === id)
    if (!item) return
    Object.assign(item, input)
    pushAudit(actor, 'menu.updated', 'MenuItem', item.id, `Menu ${item.name} diubah`)
  }

  function toggleMenuAvailability(id: string, actor: string): void {
    const item = menuItems.value.find((candidate) => candidate.id === id)
    if (!item) return
    item.available = !item.available
    pushAudit(
      actor,
      'menu.availability_changed',
      'MenuItem',
      item.id,
      `Ketersediaan ${item.name} ${item.available ? 'diaktifkan' : 'dinonaktifkan'}`,
    )
  }

  function deleteMenuItem(id: string, actor: string): void {
    const item = menuItems.value.find((candidate) => candidate.id === id)
    if (!item) return
    menuItems.value = menuItems.value.filter((candidate) => candidate.id !== id)
    pushAudit(actor, 'menu.deleted', 'MenuItem', item.id, `Menu ${item.name} dihapus`)
  }

  function addTable(actor: string): CafeTable | null {
    const nextNumber = Math.max(0, ...tables.value.map((table) => table.number)) + 1
    if (tables.value.some((table) => table.number === nextNumber)) return null
    const table: CafeTable = {
      id: nextId('table'),
      number: nextNumber,
      token: `table-${String(nextNumber).padStart(2, '0')}`,
      active: true,
    }
    tables.value.push(table)
    pushAudit(actor, 'table.created', 'CafeTable', table.id, `Meja ${table.number} ditambahkan`)
    return table
  }

  function toggleTable(id: string, actor: string): void {
    const table = tables.value.find((candidate) => candidate.id === id)
    if (!table) return
    table.active = !table.active
    pushAudit(actor, 'table.updated', 'CafeTable', table.id, `Meja ${table.number} ${table.active ? 'diaktifkan' : 'dinonaktifkan'}`)
  }

  function deleteTable(id: string, actor: string): void {
    const table = tables.value.find((candidate) => candidate.id === id)
    if (!table) return
    if (orders.value.some((order) => order.tableId === id && order.status !== 'Completed' && order.status !== 'Cancelled')) return
    tables.value = tables.value.filter((candidate) => candidate.id !== id)
    pushAudit(actor, 'table.deleted', 'CafeTable', table.id, `Meja ${table.number} dihapus`)
  }

  function addCashier(input: { name: string; email: string }, actor: string): CashierAccount {
    const cashier: CashierAccount = {
      id: nextId('cashier'),
      name: input.name,
      email: input.email,
      active: true,
      createdAt: new Date().toISOString(),
    }
    cashiers.value.push(cashier)
    pushAudit(actor, 'cashier.created', 'CashierAccount', cashier.id, `Akun cashier ${cashier.name} dibuat`)
    return cashier
  }

  function updateCashier(id: string, input: { name: string; email: string }, actor: string): void {
    const cashier = cashiers.value.find((candidate) => candidate.id === id)
    if (!cashier) return
    cashier.name = input.name
    cashier.email = input.email
    pushAudit(actor, 'cashier.updated', 'CashierAccount', cashier.id, `Akun cashier ${cashier.name} diubah`)
  }

  function toggleCashier(id: string, actor: string): void {
    const cashier = cashiers.value.find((candidate) => candidate.id === id)
    if (!cashier) return
    cashier.active = !cashier.active
    pushAudit(actor, 'cashier.updated', 'CashierAccount', cashier.id, `Akun ${cashier.name} ${cashier.active ? 'diaktifkan' : 'dinonaktifkan'}`)
  }

  /* -------------------------------- Computed ------------------------------- */

  const categoryName = computed(() => (categoryId: string) => {
    return categories.value.find((category) => category.id === categoryId)?.name ?? 'Tanpa kategori'
  })

  const categoryItemCount = computed(() => (categoryId: string) => {
    return menuItems.value.filter((item) => item.categoryId === categoryId).length
  })

  const activeTables = computed(() => tables.value.filter((table) => table.active))

  function ordersForDay(day: Date): Order[] {
    return orders.value.filter((order) => {
      const created = new Date(order.createdAt)
      return (
        created.getFullYear() === day.getFullYear() &&
        created.getMonth() === day.getMonth() &&
        created.getDate() === day.getDate()
      )
    })
  }

  function cashForDay(day: Date): CashEntry[] {
    return cashEntries.value.filter((entry) => {
      const created = new Date(entry.createdAt)
      return (
        created.getFullYear() === day.getFullYear() &&
        created.getMonth() === day.getMonth() &&
        created.getDate() === day.getDate()
      )
    })
  }

  return {
    categories,
    menuItems,
    tables,
    cashiers,
    orders,
    cashEntries,
    auditLogs,
    categoryName,
    categoryItemCount,
    activeTables,
    findOrder,
    createOrder,
    confirmCashPayment,
    markGatewayPaid,
    setOrderStatus,
    cancelOrder,
    recordReprint,
    addCashEntry,
    addCategory,
    updateCategory,
    deleteCategory,
    addMenuItem,
    updateMenuItem,
    toggleMenuAvailability,
    deleteMenuItem,
    addTable,
    toggleTable,
    deleteTable,
    addCashier,
    updateCashier,
    toggleCashier,
    ordersForDay,
    cashForDay,
    pushAudit,
  }
})

export type PosStore = ReturnType<typeof usePosStore>

export function todayOrders(store: PosStore): Order[] {
  return store.ordersForDay(new Date())
}

export function cashTotals(entries: CashEntry[]): { income: number; expense: number; net: number } {
  const income = entries
    .filter((entry) => entry.type === ('Income' satisfies CashEntryType))
    .reduce((total, entry) => total + entry.amount, 0)
  const expense = entries
    .filter((entry) => entry.type === 'Expense')
    .reduce((total, entry) => total + entry.amount, 0)
  return { income, expense, net: income - expense }
}
