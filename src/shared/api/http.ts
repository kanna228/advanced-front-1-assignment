import { env } from '../config/env'
import type { ApiErrorBody } from './errors'

/** Ошибка HTTP с кодом статуса: её можно сериализовать в Redux через rejectWithValue. */
export class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
}

/** Тонкий fetch-клиент для thunk-ов (RTK Query использует свой fetchBaseQuery). */
export async function requestJson<T>(path: string, { method = 'GET', body, token }: RequestOptions = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${env.apiUrl}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new HttpError(0, 'Нет соединения с сервером')
  }
  const data = (await response.json().catch(() => ({}))) as T & Partial<ApiErrorBody>
  if (!response.ok) throw new HttpError(response.status, data.error ?? `Ошибка ${response.status}`)
  return data
}
