export type StaffRole = 'cashier' | 'manager'

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Refunded'
export type OrderStatus = 'Pending' | 'Cooking' | 'Ready' | 'Completed' | 'Cancelled'
export type OrderSource = 'QR' | 'Manual'
export type OrderType = 'Dine-in' | 'Takeaway'
export type PaymentMethod = 'Cash' | 'Payment Gateway'
export type CashEntryType = 'Income' | 'Expense'

export interface Category {
  id: string
  name: string
  description: string
  active: boolean
}

export interface MenuItem {
  id: string
  categoryId: string
  name: string
  description: string
  price: number
  emoji: string
  available: boolean
}

export interface CafeTable {
  id: string
  number: number
  token: string
  active: boolean
}

export interface OrderItem {
  id: string
  menuItemId: string
  name: string
  price: number
  quantity: number
  emoji: string
}

export interface Order {
  id: string
  code: string
  source: OrderSource
  type: OrderType
  tableId?: string
  tableNumber?: number
  items: OrderItem[]
  subtotal: number
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  status: OrderStatus
  createdAt: string
  paidAt?: string
  cashierName?: string
}

export interface CartLine {
  menuItemId: string
  name: string
  price: number
  emoji: string
  quantity: number
}

export interface CashEntry {
  id: string
  type: CashEntryType
  amount: number
  note: string
  createdBy: string
  createdAt: string
}

export interface CashierAccount {
  id: string
  name: string
  email: string
  active: boolean
  createdAt: string
}

export interface AuditEntry {
  id: string
  actor: string
  action: string
  entityType: string
  entityId: string
  summary: string
  createdAt: string
}

export interface CreateOrderInput {
  source: OrderSource
  type: OrderType
  tableId?: string
  items: CartLine[]
  paymentMethod: PaymentMethod
  actor: string
}
