/** Bentuk error standar dari backend. Sesuaikan saat kontrak API final. */
export interface ApiErrorBody {
  code?: string
  message?: string
  details?: unknown
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}
