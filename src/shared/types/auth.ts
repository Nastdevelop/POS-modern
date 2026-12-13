export type StaffRole = 'cashier' | 'manager'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: StaffRole
}

export interface LoginCredentials {
  email: string
  password: string
}
