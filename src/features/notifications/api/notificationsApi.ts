import { baseApi } from '@/shared/api'

export interface AppNotification {
  id: string
  kind: 'verification' | 'source' | 'system'
  severity: 'info' | 'success' | 'warning'
  title: string
  message: string
  link: string | null
  read: boolean
  createdAt: string
}

export type NewNotification = Pick<AppNotification, 'kind' | 'severity' | 'title' | 'message' | 'link'>

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<{ items: AppNotification[]; unread: number }, void>({
      query: () => '/notifications',
      providesTags: [{ type: 'Notification', id: 'LIST' }],
    }),
    createNotification: build.mutation<AppNotification, NewNotification>({
      query: (body) => ({ url: '/notifications', method: 'POST', body }),
      invalidatesTags: [{ type: 'Notification', id: 'LIST' }],
    }),
    markRead: build.mutation<AppNotification, string>({
      query: (id) => ({ url: `/notifications/${id}`, method: 'PATCH', body: { read: true } }),
      // Оптимистично: бейдж непрочитанных уменьшается сразу, при ошибке — откат
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          notificationsApi.util.updateQueryData('getNotifications', undefined, (draft) => {
            const n = draft.items.find((x) => x.id === id)
            if (n && !n.read) {
              n.read = true
              draft.unread = Math.max(0, draft.unread - 1)
            }
          }),
        )
        queryFulfilled.catch(patch.undo)
      },
    }),
    markAllRead: build.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          notificationsApi.util.updateQueryData('getNotifications', undefined, (draft) => {
            draft.items.forEach((n) => (n.read = true))
            draft.unread = 0
          }),
        )
        queryFulfilled.catch(patch.undo)
      },
    }),
    deleteNotification: build.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Notification', id: 'LIST' }],
    }),
  }),
})

export const { useGetNotificationsQuery, useMarkReadMutation, useMarkAllReadMutation, useDeleteNotificationMutation } = notificationsApi
