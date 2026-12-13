import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/app/stores/auth'
import { roleHome } from '@/app/navigation'
import type { StaffRole } from '@/shared/types/auth'

import CustomerLayout from '@/app/layouts/CustomerLayout.vue'
import StaffLayout from '@/app/layouts/StaffLayout.vue'
import AuthLayout from '@/app/layouts/AuthLayout.vue'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    roles?: StaffRole[]
  }
}

const CASHIER_ONLY: StaffRole[] = ['cashier']
const MANAGER_ONLY: StaffRole[] = ['manager']

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'root',
    redirect: () => {
      const auth = useAuthStore()
      return auth.isAuthenticated ? { name: roleHome(auth.role) } : { name: 'login' }
    },
  },
  {
    path: '/order/:tableToken',
    component: CustomerLayout,
    children: [
      {
        path: '',
        name: 'customer-menu',
        component: () => import('@/modules/customer/pages/MenuPage.vue'),
        meta: { title: 'Menu' },
      },
      {
        path: 'cart',
        name: 'customer-cart',
        component: () => import('@/modules/customer/pages/CartPage.vue'),
        meta: { title: 'Keranjang' },
      },
      {
        path: 'checkout',
        name: 'customer-checkout',
        component: () => import('@/modules/customer/pages/CheckoutPage.vue'),
        meta: { title: 'Checkout' },
      },
      {
        path: 'payment/:id',
        name: 'customer-payment',
        component: () => import('@/modules/customer/pages/PaymentPage.vue'),
        meta: { title: 'Pembayaran' },
      },
      {
        path: 'receipt/:id',
        name: 'customer-receipt',
        component: () => import('@/modules/customer/pages/ReceiptPage.vue'),
        meta: { title: 'Struk' },
      },
    ],
  },
  {
    path: '/login',
    component: AuthLayout,
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/modules/auth/pages/LoginPage.vue'),
        meta: { title: 'Login Staff' },
      },
    ],
  },
  {
    path: '/cashier',
    component: StaffLayout,
    meta: { requiresAuth: true, roles: CASHIER_ONLY },
    children: [
      {
        path: '',
        name: 'cashier-dashboard',
        component: () => import('@/modules/cashier/pages/DashboardPage.vue'),
        meta: { title: 'Dashboard Cashier' },
      },
      {
        path: 'orders',
        name: 'cashier-orders',
        component: () => import('@/modules/cashier/pages/OrdersPage.vue'),
        meta: { title: 'Daftar Pesanan' },
      },
      {
        path: 'orders/new',
        name: 'cashier-order-new',
        component: () => import('@/modules/cashier/pages/OrderNewPage.vue'),
        meta: { title: 'Input Pesanan' },
      },
      {
        path: 'orders/:id',
        name: 'cashier-order-detail',
        component: () => import('@/modules/cashier/pages/OrderDetailPage.vue'),
        meta: { title: 'Detail Pesanan' },
      },
      {
        path: 'cash-transactions',
        name: 'cashier-cash-transactions',
        component: () => import('@/modules/cashier/pages/CashTransactionsPage.vue'),
        meta: { title: 'Kas Masuk/Keluar' },
      },
      {
        path: 'transactions',
        name: 'cashier-transactions',
        component: () => import('@/modules/cashier/pages/TransactionsPage.vue'),
        meta: { title: 'Riwayat Transaksi' },
      },
    ],
  },
  {
    path: '/manager',
    component: StaffLayout,
    meta: { requiresAuth: true, roles: MANAGER_ONLY },
    children: [
      {
        path: '',
        name: 'manager-dashboard',
        component: () => import('@/modules/manager/pages/DashboardPage.vue'),
        meta: { title: 'Dashboard Manager' },
      },
      {
        path: 'menus',
        name: 'manager-menus',
        component: () => import('@/modules/manager/pages/MenusPage.vue'),
        meta: { title: 'Kelola Menu' },
      },
      {
        path: 'categories',
        name: 'manager-categories',
        component: () => import('@/modules/manager/pages/CategoriesPage.vue'),
        meta: { title: 'Kelola Kategori' },
      },
      {
        path: 'tables',
        name: 'manager-tables',
        component: () => import('@/modules/manager/pages/TablesPage.vue'),
        meta: { title: 'Kelola Meja & QR' },
      },
      {
        path: 'cashiers',
        name: 'manager-cashiers',
        component: () => import('@/modules/manager/pages/CashiersPage.vue'),
        meta: { title: 'Kelola Akun Cashier' },
      },
      {
        path: 'reports',
        name: 'manager-reports',
        component: () => import('@/modules/manager/pages/ReportsPage.vue'),
        meta: { title: 'Laporan' },
      },
      {
        path: 'audit-logs',
        name: 'manager-audit-logs',
        component: () => import('@/modules/manager/pages/AuditLogsPage.vue'),
        meta: { title: 'Audit Log' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/shared/pages/NotFoundPage.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  if (requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: roleHome(auth.role) }
  }

  const requiredRoles = to.matched.flatMap((record) => record.meta.roles ?? [])
  if (requiredRoles.length > 0 && (!auth.role || !requiredRoles.includes(auth.role))) {
    return auth.isAuthenticated ? { name: roleHome(auth.role) } : { name: 'login' }
  }

  return true
})

router.afterEach((to) => {
  const title = to.meta.title
  document.title = title ? `${title} · Restaurant POS` : 'Restaurant POS'
})
