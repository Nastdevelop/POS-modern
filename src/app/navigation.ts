import type { StaffRole } from '@/shared/types/auth'

export interface NavItem {
  label: string
  name: string
}

export const staffNavigation: Record<StaffRole, NavItem[]> = {
  cashier: [
    { label: 'Ringkasan', name: 'cashier-dashboard' },
    { label: 'Pesanan', name: 'cashier-orders' },
    { label: 'Input Manual', name: 'cashier-order-new' },
    { label: 'Kas Masuk/Keluar', name: 'cashier-cash-transactions' },
    { label: 'Riwayat Transaksi', name: 'cashier-transactions' },
  ],
  manager: [
    { label: 'Dashboard', name: 'manager-dashboard' },
    { label: 'Menu', name: 'manager-menus' },
    { label: 'Kategori', name: 'manager-categories' },
    { label: 'Meja & QR', name: 'manager-tables' },
    { label: 'Akun Cashier', name: 'manager-cashiers' },
    { label: 'Laporan', name: 'manager-reports' },
    { label: 'Audit Log', name: 'manager-audit-logs' },
  ],
}

export function roleHome(role: StaffRole | null): string {
  return role === 'manager' ? 'manager-dashboard' : 'cashier-dashboard'
}
