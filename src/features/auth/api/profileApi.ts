import { baseApi } from '@/shared/api'
import { userUpdated } from '@/entities/session'
import type { User } from '@/entities/session'

export const profileApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    updateProfile: build.mutation<User, Partial<Pick<User, 'name' | 'interests'>>>({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      // После успешного ответа сервер — источник истины: обновляем пользователя в сессии
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const { data } = await queryFulfilled
        dispatch(userUpdated(data))
      },
    }),
  }),
})

export const { useUpdateProfileMutation } = profileApi
