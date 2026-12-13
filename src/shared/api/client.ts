import { clearSession, getAccessToken } from '@/shared/utils/storage'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly code: string | undefined
  readonly details: unknown
  readonly requestId: string | undefined

  constructor(
    message: string,
    options: { status?: number; code?: string; details?: unknown; requestId?: string } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status ?? 0
    this.code = options.code
    this.details = options.details
    this.requestId = options.requestId
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  auth?: boolean
  headers?: HeadersInit
  signal?: AbortSignal
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, headers, signal } = options

  const finalHeaders = new Headers({ Accept: 'application/json' })
  if (body !== undefined) finalHeaders.set('Content-Type', 'application/json')

  const token = auth ? getAccessToken() : null
  if (token) finalHeaders.set('Authorization', `Bearer ${token}`)

  new Headers(headers).forEach((value, key) => finalHeaders.set(key, value))

  let response: Response
  try {
    response = await fetch(joinUrl(path), {
      method,
      headers: finalHeaders,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (cause) {
    throw new ApiError('Tidak dapat terhubung ke server.', { code: 'network_error', details: cause })
  }

  if (response.status === 401) clearSession()

  const data: unknown = await parsePayload(response)

  if (!response.ok) {
    const errorBody =
      data !== null && typeof data === 'object'
        ? (data as { code?: string; message?: string })
        : undefined

    throw new ApiError(errorBody?.message ?? `Permintaan gagal (HTTP ${response.status}).`, {
      status: response.status,
      code: errorBody?.code,
      details: data,
      requestId: response.headers.get('x-request-id') ?? undefined,
    })
  }

  return data as T
}

async function parsePayload(response: Response): Promise<unknown> {
  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

function joinUrl(path: string): string {
  return `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
}
