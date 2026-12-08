import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { env } from '../config/env'
import { authExpired } from '../model/events'

/** Минимальный контракт состояния, который нужен слою доступа к данным (без импорта entities). */
interface StateWithSession {
  session: { token: string | null }
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${env.apiUrl}/api`,
  timeout: 15_000,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithSession).session.token
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

/** Обёртка: 401 на авторизованный запрос публикует событие authExpired — сессия очищается централизованно. */
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra)
  if (result.error?.status === 401 && (api.getState() as StateWithSession).session.token) {
    api.dispatch(authExpired())
  }
  return result
}

/**
 * Единый экземпляр RTK Query. Слой entities и фичи добавляют свои эндпоинты через injectEndpoints,
 * поэтому кэш, теги инвалидации и middleware общие, а код запросов живёт рядом с фичей.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Source', 'Run', 'Notification'],
  refetchOnReconnect: true,
  endpoints: () => ({}),
})
