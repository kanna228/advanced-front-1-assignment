import { baseApi } from '@/shared/api'
import type { Source } from '../model/types'

export interface SourceListResponse {
  items: Source[]
  total: number
}

/**
 * Чтение источников — общая потребность нескольких фич (каталог, дашборд, верификация),
 * поэтому эндпоинты живут в слое entities. Изменение источников — в фиче sources.
 * API возвращает «сырые» метаданные; временной статус вычисляет клиент методом verifyTemporal,
 * поэтому смена даты оценки не требует нового запроса к серверу.
 */
export const sourceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSources: build.query<SourceListResponse, void>({
      query: () => '/sources',
      providesTags: (result) => [
        { type: 'Source' as const, id: 'LIST' },
        ...(result?.items.map((s) => ({ type: 'Source' as const, id: s.id })) ?? []),
      ],
    }),
    getSource: build.query<Source, string>({
      query: (id) => `/sources/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Source', id }],
    }),
  }),
})

export const { useGetSourcesQuery, useGetSourceQuery } = sourceApi
