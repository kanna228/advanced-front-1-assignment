import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'

export interface ApiErrorBody {
  error: string
  details?: { field: string; message: string }[]
}

const statusMessages: Record<number, string> = {
  400: 'Запрос содержит некорректные данные',
  401: 'Требуется вход в систему',
  403: 'Недостаточно прав для этого действия',
  404: 'Запрошенные данные не найдены',
  409: 'Конфликт данных: запись уже существует',
  500: 'Внутренняя ошибка сервера',
  503: 'Сервис временно недоступен',
}

const isFetchError = (e: unknown): e is FetchBaseQueryError => typeof e === 'object' && e !== null && 'status' in e

/** Приводит любую ошибку RTK Query / thunk / сети к понятному русскому сообщению. */
export function getErrorMessage(error: unknown): string {
  if (!error) return 'Неизвестная ошибка'
  if (isFetchError(error)) {
    if (error.status === 'FETCH_ERROR') return 'Нет соединения с сервером'
    if (error.status === 'PARSING_ERROR') return 'Сервер вернул некорректный ответ'
    if (error.status === 'TIMEOUT_ERROR') return 'Сервер не ответил вовремя'
    const body = error.data as Partial<ApiErrorBody> | undefined
    if (body?.error) return body.error
    return typeof error.status === 'number' ? (statusMessages[error.status] ?? `Ошибка ${error.status}`) : 'Ошибка запроса'
  }
  const serialized = error as SerializedError
  return serialized.message ?? 'Неизвестная ошибка'
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!isFetchError(error)) return {}
  const body = error.data as Partial<ApiErrorBody> | undefined
  return Object.fromEntries((body?.details ?? []).map((d) => [d.field, d.message]))
}
