import { baseApi } from '@/shared/api'

export const demoApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** Сброс демо-данных mock API: после него инвалидируются все кэшированные данные. */
    resetDemoData: build.mutation<{ reset: boolean }, void>({
      query: () => ({ url: '/demo/reset', method: 'POST' }),
      invalidatesTags: ['Source', 'Run', 'Notification'],
    }),
  }),
})

export const { useResetDemoDataMutation } = demoApi
