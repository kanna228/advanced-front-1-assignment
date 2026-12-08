import { baseApi } from '@/shared/api'
import type { Source } from '@/entities/source'
import type { NewVerificationRun, VerificationRun } from '@/entities/verification-run'

export interface RetrieveRequest {
  query: string
  topK: number
  category?: string
}

export interface RetrieveResponse {
  query: string
  candidates: { source: Source; score: number }[]
  tookMs: number
}

export const verificationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Шаг 1 конвейера: retriever RAG-системы возвращает кандидатов без учёта времени. */
    retrieveCandidates: build.mutation<RetrieveResponse, RetrieveRequest>({
      query: (body) => ({ url: '/rag/retrieve', method: 'POST', body }),
    }),
    /** Шаг 3: сохранение снимка проверки. Инвалидация обновит историю и дашборд. */
    saveRun: build.mutation<VerificationRun, NewVerificationRun>({
      query: (body) => ({ url: '/verification-runs', method: 'POST', body }),
      invalidatesTags: [{ type: 'Run', id: 'LIST' }],
    }),
  }),
})
