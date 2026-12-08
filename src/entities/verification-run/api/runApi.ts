import { baseApi } from '@/shared/api'
import type { VerificationRun } from '../model/types'

export interface RunListResponse {
  items: VerificationRun[]
  total: number
}

/** Чтение истории проверок нужно и фиче verification, и дашборду — поэтому это слой entities. */
export const runApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getRuns: build.query<RunListResponse, { limit?: number } | void>({
      query: (arg) => ({ url: '/verification-runs', params: { limit: arg?.limit ?? 50 } }),
      providesTags: (result) => [{ type: 'Run' as const, id: 'LIST' }, ...(result?.items.map((r) => ({ type: 'Run' as const, id: r.id })) ?? [])],
    }),
    getRun: build.query<VerificationRun, string>({
      query: (id) => `/verification-runs/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Run', id }],
    }),
  }),
})

export const { useGetRunsQuery, useGetRunQuery } = runApi
